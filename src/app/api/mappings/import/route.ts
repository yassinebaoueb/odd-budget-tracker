import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Auth Check
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("user_profiles")
      .select("id, role")
      .eq("user_id", user.id)
      .single();

    if (!profile || !["admin", "analyst"].includes((profile as any).role)) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const body = await request.json();
    const { mappings } = body;

    if (!Array.isArray(mappings) || mappings.length === 0) {
      return NextResponse.json({ error: "No mappings provided" }, { status: 400 });
    }

    // 1. Get all SDGs to map sdg_number to sdg_id
    const { data: sdgs, error: sdgError } = await supabase.from("sdgs").select("id, number");
    if (sdgError || !sdgs) throw sdgError || new Error("Failed to fetch SDGs");

    const sdgMap = new Map<number, number>();
    (sdgs as Array<{ id: number; number: number }>).forEach((s) => sdgMap.set(s.number, s.id));

    // 2. Prepare the rows for insertion
    const rowsToInsert: Array<{
      budget_code_id: string;
      sdg_id: number;
      weight: number;
      sign: 1 | -1;
      justification: string;
      status: string;
      created_by: string;
    }> = [];
    const budgetCodeIdsToClean = new Set<string>();
    const totalWeightByCode = new Map<string, number>();
    const seenCodeSdgPairs = new Set<string>();

    for (const m of mappings) {
      const sdg_id = sdgMap.get(m.sdg_number);
      if (!sdg_id) continue;

      const budgetCodeId = String(m.budget_code_id || "");
      const weight = Number(m.weight);
      const pairKey = `${budgetCodeId}:${sdg_id}`;

      if (
        !budgetCodeId ||
        !Number.isFinite(weight) ||
        weight <= 0 ||
        weight > 1 ||
        seenCodeSdgPairs.has(pairKey)
      ) {
        continue;
      }

      const projectedWeight = (totalWeightByCode.get(budgetCodeId) ?? 0) + weight;
      if (projectedWeight > 1.0001) {
        return NextResponse.json(
          { error: `Total coefficient exceeds 1 for budget code ${budgetCodeId}` },
          { status: 400 }
        );
      }

      seenCodeSdgPairs.add(pairKey);
      totalWeightByCode.set(budgetCodeId, projectedWeight);
      budgetCodeIdsToClean.add(budgetCodeId);
      
      const parsedSign: 1 | -1 = Number(m.sign) === -1 ? -1 : 1;
      rowsToInsert.push({
        budget_code_id: budgetCodeId,
        sdg_id: sdg_id,
        weight,
        sign: parsedSign,
        justification: m.justification || "Importé via Excel",
        status: (profile as any).role === "admin" ? "validated" : "draft",
        created_by: (profile as any).id,
      });
    }

    if (rowsToInsert.length === 0) {
      return NextResponse.json({ error: "No valid mappings could be mapped to SDGs" }, { status: 400 });
    }

    // 3. Clean existing mappings for affected budget codes
    const affectedCodes = Array.from(budgetCodeIdsToClean);
    const { error: deleteError } = await supabase
      .from("budget_code_sdg_mapping")
      .delete()
      .in("budget_code_id", affectedCodes);

    if (deleteError) {
      console.error("Error deleting old mappings:", deleteError);
      return NextResponse.json({ error: "Failed to clean old mappings" }, { status: 500 });
    }

    // 4. Insert the new ones
    const { data, error: insertError } = await supabase
      .from("budget_code_sdg_mapping")
      .insert(rowsToInsert as any)
      .select();

    if (insertError) {
      console.error("Error inserting mappings:", insertError);
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      inserted: data.length 
    });

  } catch (error: any) {
    console.error("Import error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
