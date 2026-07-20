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
      file_name,
      file_url,
      file_size_bytes,
    } = body as {
      rows: CleanedRow[];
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
      const key = row.municipality_code;
      if (!rowsByMunicipality.has(key)) {
        rowsByMunicipality.set(key, []);
      }
      rowsByMunicipality.get(key)!.push(row);
    }

    // 5. Resolve municipality UUIDs from codes
    const municipalityCodes = [...rowsByMunicipality.keys()];
    const { data: rawMunicipalities, error: muniError } = await adminClient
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
    for (const m of municipalities || []) {
      if (m.municipality_code) {
        muniCodeToId.set(m.municipality_code, m.id);
      }
    }

    // Check for unresolved municipalities
    const unresolvedCodes = municipalityCodes.filter(c => !muniCodeToId.has(c));
    if (unresolvedCodes.length > 0) {
      return NextResponse.json(
        {
          status: "error",
          message: `${unresolvedCodes.length} municipality codes not found in database`,
          unresolved_codes: unresolvedCodes.slice(0, 20),
        },
        { status: 400 }
      );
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

    // 7. Create budget_imports + budget_lines for each municipality
    const year = rows[0].year;
    const results = {
      imports_created: 0,
      lines_inserted: 0,
      lines_matched: 0,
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
      message: `Imported ${results.lines_inserted} budget lines across ${results.imports_created} municipalities`,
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
