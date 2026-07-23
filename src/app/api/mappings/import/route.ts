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
      .select("role")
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
    if (sdgError) throw sdgError;

    const sdgMap = new Map<number, number>();
    sdgs.forEach(s => sdgMap.set(s.number, s.id));

    // 2. Prepare the rows for insertion
    const rowsToInsert = [];
    const budgetCodeIdsToClean = new Set<string>();

    for (const m of mappings) {
      const sdg_id = sdgMap.get(m.sdg_number);
      if (!sdg_id) continue;

      budgetCodeIdsToClean.add(m.budget_code_id);
      
      rowsToInsert.push({
        budget_code_id: m.budget_code_id,
        sdg_id: sdg_id,
        weight: m.weight,
        sign: m.sign || "1",
        justification: m.justification || "Importé via Excel",
        status: "suggested", // Keep it as suggested so humans can validate it
        created_by: user.id
      });
    }

    if (rowsToInsert.length === 0) {
      return NextResponse.json({ error: "No valid mappings could be mapped to SDGs" }, { status: 400 });
    }

    // 3. Optional: Clean existing "suggested" mappings for these codes so we don't duplicate them
    // It's safer to just delete all existing mappings for these codes if they are being re-imported, 
    // or just the suggested ones. We'll delete existing ones for these specific codes to prevent conflicts.
    // The user's question: "Que faire si un mapping existe déjà ?" 
    // Usually, bulk import implies overwriting. We will delete all existing mappings for the affected codes.
    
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
      .insert(rowsToInsert)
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
