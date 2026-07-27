import { NextRequest, NextResponse } from "next/server";
import { getAIProvider } from "@/lib/ai/config";
import { createClient } from "@/lib/supabase/server";
import { BatchCodeInput, BatchCodeSDGSuggestion } from "@/lib/ai/types";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("user_id", user.id)
      .single();

    if (!profile || !["admin", "analyst"].includes((profile as any).role)) {
      return NextResponse.json(
        { error: "Seuls l'administrateur et les analystes peuvent utiliser la suggestion IA." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as {
      municipality_id?: string;
      year?: number;
      codes?: BatchCodeInput[];
      only_unmapped?: boolean;
    };

    let targetCodes: BatchCodeInput[] = body.codes || [];
    let isFallbackToGlobal = false;

    // If municipality_id and year are provided, extract codes from municipality budget lines
    if (body.municipality_id && body.year && targetCodes.length === 0) {
      const { data: linesData } = await supabase
        .from("budget_lines")
        .select("budget_code_id")
        .eq("municipality_id", body.municipality_id)
        .eq("year", body.year);

      const rawLines = (linesData ?? []) as any[];
      const codeIds = Array.from(
        new Set(rawLines.map((line) => line.budget_code_id).filter(Boolean) as string[])
      );

      const onlyUnmapped = body.only_unmapped !== false;

      if (codeIds.length > 0) {
        let filterCodeIds = codeIds;
        if (onlyUnmapped) {
          const { data: existingMappings } = await supabase
            .from("budget_code_sdg_mapping")
            .select("budget_code_id")
            .in("budget_code_id", codeIds);

          const rawExisting = (existingMappings ?? []) as any[];
          const mappedSet = new Set(rawExisting.map((m) => m.budget_code_id));
          filterCodeIds = codeIds.filter((id) => !mappedSet.has(id));
        }

        if (filterCodeIds.length > 0) {
          const { data: budgetCodesData } = await supabase
            .from("budget_codes")
            .select("id, code, title_fr, category, line_type")
            .in("id", filterCodeIds);

          const rawCodes = (budgetCodesData ?? []) as any[];
          targetCodes = rawCodes.map((bc) => ({
            codeId: bc.id,
            code: bc.code,
            title: bc.title_fr,
            category: bc.category,
            line_type: bc.line_type,
          }));
        }
      }

      // Fallback: If no budget lines exist or all municipality lines are mapped, load unmapped codes from global budget_codes table
      if (targetCodes.length === 0) {
        isFallbackToGlobal = true;
        const { data: allCodesData } = await supabase
          .from("budget_codes")
          .select("id, code, title_fr, category, line_type")
          .eq("is_active", true)
          .limit(50);

        const rawAllCodes = (allCodesData ?? []) as any[];
        const allCodeIds = rawAllCodes.map((bc) => bc.id);

        if (allCodeIds.length > 0 && onlyUnmapped) {
          const { data: existingMappings } = await supabase
            .from("budget_code_sdg_mapping")
            .select("budget_code_id")
            .in("budget_code_id", allCodeIds);

          const rawExisting = (existingMappings ?? []) as any[];
          const mappedSet = new Set(rawExisting.map((m) => m.budget_code_id));
          targetCodes = rawAllCodes
            .filter((bc) => !mappedSet.has(bc.id))
            .map((bc) => ({
              codeId: bc.id,
              code: bc.code,
              title: bc.title_fr,
              category: bc.category,
              line_type: bc.line_type,
            }));
        } else {
          targetCodes = rawAllCodes.map((bc) => ({
            codeId: bc.id,
            code: bc.code,
            title: bc.title_fr,
            category: bc.category,
            line_type: bc.line_type,
          }));
        }
      }
    }

    if (targetCodes.length === 0) {
      return NextResponse.json(
        { error: "Tous les codes budgétaires du référentiel sont déjà mappés !" },
        { status: 200 }
      );
    }

    const provider = getAIProvider();

    let suggestions: BatchCodeSDGSuggestion[] = [];
    if (provider.suggestBatchSDGs) {
      suggestions = await provider.suggestBatchSDGs(targetCodes);
    } else {
      suggestions = await Promise.all(
        targetCodes.map(async (item) => {
          try {
            const sdgSuggestions = await provider.suggestSDGs(item.title, item.category || item.code);
            return {
              codeId: item.codeId,
              code: item.code,
              title: item.title,
              suggestions: sdgSuggestions,
            };
          } catch (_err: any) {
            return {
              codeId: item.codeId,
              code: item.code,
              title: item.title,
              suggestions: [],
            };
          }
        })
      );
    }

    return NextResponse.json({
      success: true,
      provider: provider.name,
      totalAnalyzed: targetCodes.length,
      isFallbackToGlobal,
      suggestions,
    });
  } catch (error: any) {
    console.error("Erreur API IA Batch:", error);
    return NextResponse.json(
      { error: error.message || "Erreur lors du traitement IA par lots" },
      { status: 500 }
    );
  }
}
