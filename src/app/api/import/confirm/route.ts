import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Cleaned row format from the Python pipeline
 */
interface CleanedRow {
  row_number: number;
  municipality_code: string;
  municipality_name_ar: string;
  governorate_code: string;
  governorate_name_ar: string;
  year: number;
  budget_code: string;
  budget_title: string;
  line_type: "expense" | "revenue";
  amount_planned: number;
  amount_realized: number;
}

/**
 * POST /api/import/confirm
 * 
 * After admin reviews the cleaned data preview, this endpoint:
 * 1. Creates budget_imports records (one per municipality)
 * 2. Batch inserts budget_lines
 * 3. Updates import status to 'validated'
 * 
 * Body JSON:
 *   - rows: CleanedRow[] (from the cleaning pipeline output)
 *   - file_name: string
 *   - file_url: string (Supabase Storage URL)
 *   - file_size_bytes: number
 */
export async function POST(request: NextRequest) {
  try {
    // 1. Auth check — only admin can confirm imports
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { status: "error", message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { data: rawProfile } = await supabase
      .from("user_profiles")
      .select("id, role")
      .eq("user_id", user.id)
      .single();
      
    const profile = rawProfile as unknown as { id: string; role: string } | null;

    if (!profile || !["admin", "analyst"].includes(profile.role)) {
      return NextResponse.json(
        { status: "error", message: "Admin or Analyst access required" },
        { status: 403 }
      );
    }

    // 2. Parse request body
    const body = await request.json();
    const {
      rows,
      municipality_id,
      year: selected_year,
      file_name,
      file_url,
      file_size_bytes,
    } = body as {
      rows: CleanedRow[];
      municipality_id?: string;
      year?: number;
      file_name: string;
      file_url: string;
      file_size_bytes: number;
    };

    if (!rows || !Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(
        { status: "error", message: "No rows to import" },
        { status: 400 }
      );
    }

    // 3. Use admin client for bulk operations (bypasses RLS for performance)
    const adminClient = createAdminClient();

    // 4. Group rows by municipality
    const rowsByMunicipality = new Map<string, CleanedRow[]>();
    for (const row of rows) {
      const key = municipality_id || row.municipality_code;
      if (!rowsByMunicipality.has(key)) {
        rowsByMunicipality.set(key, []);
      }
      rowsByMunicipality.get(key)!.push({
        ...row,
        year: selected_year || row.year,
      });
    }

    // 5. Resolve municipality UUIDs from codes (auto-create missing ones)
    const municipalityCodes = municipality_id ? [] : [...rowsByMunicipality.keys()];
    const { data: rawMunicipalities, error: muniError } = municipality_id
      ? { data: [], error: null }
      : await adminClient
          .from("municipalities")
          .select("id, municipality_code")
          .in("municipality_code", municipalityCodes);
      
    const municipalities = rawMunicipalities as unknown as { id: string; municipality_code: string }[] | null;

    if (muniError) {
      return NextResponse.json(
        { status: "error", message: `Failed to resolve municipalities: ${muniError.message}` },
        { status: 500 }
      );
    }

    const muniCodeToId = new Map<string, string>();
    if (municipality_id) {
      muniCodeToId.set(municipality_id, municipality_id);
    }
    for (const m of municipalities || []) {
      if (m.municipality_code) {
        muniCodeToId.set(m.municipality_code, m.id);
      }
    }

    // 5b. Auto-create missing governorates and municipalities from CSV data
    const unresolvedCodes = municipalityCodes.filter(c => !muniCodeToId.has(c));
    if (unresolvedCodes.length > 0) {
      // Build lookup: municipality_code -> { name, governorate_code, governorate_name }
      const muniInfoMap = new Map<string, {
        name_ar: string;
        gov_code: string;
        gov_name_ar: string;
      }>();
      for (const row of rows) {
        if (unresolvedCodes.includes(row.municipality_code) && !muniInfoMap.has(row.municipality_code)) {
          muniInfoMap.set(row.municipality_code, {
            name_ar: row.municipality_name_ar || `بلدية ${row.municipality_code}`,
            gov_code: row.governorate_code || "0",
            gov_name_ar: row.governorate_name_ar || `ولاية ${row.governorate_code || "0"}`,
          });
        }
      }

      // Auto-create governorates first
      const uniqueGovs = new Map<string, string>();
      for (const info of muniInfoMap.values()) {
        if (!uniqueGovs.has(info.gov_code)) {
          uniqueGovs.set(info.gov_code, info.gov_name_ar);
        }
      }

      // Fetch existing governorates
      const govCodes = [...uniqueGovs.keys()];
      const { data: existingGovs } = await adminClient
        .from("governorates")
        .select("id, code")
        .in("code", govCodes);

      const govCodeToId = new Map<string, number>();
      for (const g of (existingGovs as unknown as { id: number; code: string }[]) || []) {
        govCodeToId.set(g.code, g.id);
      }

      // Create missing governorates
      const missingGovCodes = govCodes.filter(c => !govCodeToId.has(c));
      if (missingGovCodes.length > 0) {
        const newGovs = missingGovCodes.map(code => ({
          code,
          name_ar: uniqueGovs.get(code) || `ولاية ${code}`,
          name_fr: uniqueGovs.get(code) || `Gouvernorat ${code}`,
        }));

        for (const gov of newGovs) {
          const { data: insertedGov, error: govErr } = await adminClient
            .from("governorates")
            .upsert(gov as any, { onConflict: "code" })
            .select("id, code")
            .single();

          if (!govErr && insertedGov) {
            const ig = insertedGov as unknown as { id: number; code: string };
            govCodeToId.set(ig.code, ig.id);
          }
        }
      }

      // Now create missing municipalities
      const newMunis = unresolvedCodes.map(code => {
        const info = muniInfoMap.get(code)!;
        const govId = govCodeToId.get(info.gov_code) || 1;
        return {
          municipality_code: code,
          name_ar: info.name_ar,
          name_fr: info.name_ar, // Use Arabic name as French fallback
          governorate_id: govId,
          is_active: true,
        };
      });

      const MUNI_BATCH = 200;
      for (let i = 0; i < newMunis.length; i += MUNI_BATCH) {
        const batch = newMunis.slice(i, i + MUNI_BATCH);
        const { data: inserted, error: insertErr } = await adminClient
          .from("municipalities")
          .upsert(batch as any, { onConflict: "municipality_code", ignoreDuplicates: true })
          .select("id, municipality_code");

        if (!insertErr && inserted) {
          for (const im of inserted as unknown as { id: string; municipality_code: string }[]) {
            muniCodeToId.set(im.municipality_code, im.id);
          }
        }
      }

      // Re-fetch any still missing (ignoreDuplicates edge case)
      const stillMissing = unresolvedCodes.filter(c => !muniCodeToId.has(c));
      if (stillMissing.length > 0) {
        const { data: refetched } = await adminClient
          .from("municipalities")
          .select("id, municipality_code")
          .in("municipality_code", stillMissing);

        for (const rm of (refetched as unknown as { id: string; municipality_code: string }[]) || []) {
          muniCodeToId.set(rm.municipality_code, rm.id);
        }
      }
    }

    // 6. Resolve budget_code IDs for matching
    const budgetCodes = [...new Set(rows.map(r => r.budget_code))];
    const { data: rawDbBudgetCodes } = await adminClient
      .from("budget_codes")
      .select("id, code")
      .in("code", budgetCodes);
      
    const dbBudgetCodes = rawDbBudgetCodes as unknown as { id: string; code: string }[] | null;

    const codeToId = new Map<string, string>();
    for (const bc of dbBudgetCodes || []) {
      codeToId.set(bc.code, bc.id);
    }

    // 6b. Auto-create missing budget codes from the imported data
    const missingCodes = budgetCodes.filter(c => !codeToId.has(c));
    if (missingCodes.length > 0) {
      // Build a map of code -> title from the imported rows (take the first title found)
      const codeTitleMap = new Map<string, { title: string; lineType: string }>();
      for (const row of rows) {
        if (missingCodes.includes(row.budget_code) && !codeTitleMap.has(row.budget_code)) {
          codeTitleMap.set(row.budget_code, {
            title: row.budget_title || `Code ${row.budget_code}`,
            lineType: row.line_type || "expense",
          });
        }
      }

      const newCodes = missingCodes.map(code => {
        const info = codeTitleMap.get(code);
        return {
          code,
          title_fr: info?.title || `Code ${code}`,
          title_ar: info?.title || null,
          line_type: info?.lineType || "expense",
          is_active: true,
          created_by: profile.id,
        };
      });

      // Batch insert in chunks of 500
      const CODE_BATCH = 500;
      for (let i = 0; i < newCodes.length; i += CODE_BATCH) {
        const batch = newCodes.slice(i, i + CODE_BATCH);
        const { data: insertedCodes, error: insertCodesError } = await adminClient
          .from("budget_codes")
          .upsert(batch as any, { onConflict: "code", ignoreDuplicates: true })
          .select("id, code");

        if (insertCodesError) {
          console.error("[Auto-create codes error]", insertCodesError.message);
        } else if (insertedCodes) {
          for (const ic of insertedCodes as unknown as { id: string; code: string }[]) {
            codeToId.set(ic.code, ic.id);
          }
        }
      }

      // Re-fetch any codes that were upserted but not returned (ignoreDuplicates edge case)
      const stillMissing = missingCodes.filter(c => !codeToId.has(c));
      if (stillMissing.length > 0) {
        const { data: refetchedCodes } = await adminClient
          .from("budget_codes")
          .select("id, code")
          .in("code", stillMissing);
        
        for (const rc of (refetchedCodes as unknown as { id: string; code: string }[]) || []) {
          codeToId.set(rc.code, rc.id);
        }
      }
    }

    // 7. Create budget_imports + budget_lines for each municipality
    const year = selected_year || rows[0].year;
    const results = {
      imports_created: 0,
      lines_inserted: 0,
      lines_matched: 0,
      codes_created: missingCodes.length,
      errors: [] as string[],
    };

    for (const [muniCode, muniRows] of rowsByMunicipality) {
      const municipalityId = muniCodeToId.get(muniCode);
      if (!municipalityId) continue;

      // Create budget_import record
      const { data: rawImportRecord, error: importError } = await adminClient
        .from("budget_imports")
        .upsert(
          {
            municipality_id: municipalityId,
            year,
            file_name,
            file_url,
            file_size_bytes,
            status: "validated" as const,
            total_lines_extracted: muniRows.length,
            imported_by: profile.id,
            validated_by: profile!.id,
            validated_at: new Date().toISOString(),
          } as unknown as any,
          {
            onConflict: "municipality_id,year",
          }
        )
        .select("id")
        .single();
        
      const importRecord = rawImportRecord as unknown as { id: string } | null;

      if (importError) {
        results.errors.push(`Import error for ${muniCode}: ${importError.message}`);
        continue;
      }

      results.imports_created++;

      await adminClient
        .from("budget_lines")
        .delete()
        .eq("budget_import_id", importRecord!.id);

      // Prepare budget_lines for batch insert
      const budgetLines = muniRows.map((row, idx) => {
        const budgetCodeId = codeToId.get(row.budget_code) || null;
        return {
          budget_import_id: importRecord!.id,
          municipality_id: municipalityId,
          year: row.year,
          budget_code: row.budget_code,
          budget_code_id: budgetCodeId,
          budget_title: row.budget_title,
          line_type: row.line_type as "expense" | "revenue",
          amount_planned: row.amount_planned,
          amount_realized: row.amount_realized,
          is_matched: budgetCodeId !== null,
          row_number: row.row_number || idx + 1,
        };
      });

      const BATCH_SIZE = 500;
      for (let i = 0; i < budgetLines.length; i += BATCH_SIZE) {
        const batch = budgetLines.slice(i, i + BATCH_SIZE);
        // @ts-ignore: Supabase type inference bug with batch insert
        const { error: insertError } = await adminClient
          .from("budget_lines")
          .insert(batch as unknown as never[]);

        if (insertError) {
          results.errors.push(
            `Insert error for ${muniCode} (batch ${i / BATCH_SIZE + 1}): ${insertError.message}`
          );
        } else {
          results.lines_inserted += batch.length;
          results.lines_matched += batch.filter(l => l.is_matched).length;
        }
      }
    }

    return NextResponse.json({
      status: results.errors.length === 0 ? "success" : "partial",
      message: `Imported ${results.lines_inserted} budget lines across ${results.imports_created} municipalities. ${results.codes_created > 0 ? `${results.codes_created} nouveaux codes budgétaires créés automatiquement.` : ""}`,
      results,
    });

  } catch (error) {
    console.error("[Import Confirm Error]", error);
    return NextResponse.json(
      {
        status: "error",
        message: error instanceof Error ? error.message : "Unknown error occurred",
      },
      { status: 500 }
    );
  }
}
