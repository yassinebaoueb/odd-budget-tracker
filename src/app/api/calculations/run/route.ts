import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type BudgetLine = {
  id: string;
  budget_code_id: string | null;
  amount_planned: number | null;
  amount_realized: number | null;
};

type Mapping = {
  budget_code_id: string;
  sdg_id: number;
  sign: 1 | -1;
  weight: number;
};

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ status: "error", message: "Unauthorized" }, { status: 401 });
    }

    const { data: profileData } = await supabase
      .from("user_profiles")
      .select("id, role")
      .eq("user_id", user.id)
      .single();

    const profile = profileData as { id: string; role: string } | null;
    if (!profile || !["admin", "analyst"].includes(profile.role)) {
      return NextResponse.json(
        { status: "error", message: "Admin or Analyst access required" },
        { status: 403 }
      );
    }

    const body = (await request.json()) as {
      municipality_id?: string;
      year?: number;
      method?: "simple" | "weighted";
    };

    if (!body.municipality_id || !body.year) {
      return NextResponse.json(
        { status: "error", message: "Municipality and year are required" },
        { status: 400 }
      );
    }

    const adminClient = createAdminClient();
    const method = body.method ?? "weighted";

    const { data: linesData, error: linesError } = await adminClient
      .from("budget_lines")
      .select("id, budget_code_id, amount_planned, amount_realized")
      .eq("municipality_id", body.municipality_id)
      .eq("year", body.year);

    if (linesError) {
      return NextResponse.json(
        { status: "error", message: `Failed to load budget lines: ${linesError.message}` },
        { status: 500 }
      );
    }

    const lines = (linesData ?? []) as unknown as BudgetLine[];
    const codeIds = Array.from(
      new Set(lines.map((line) => line.budget_code_id).filter(Boolean) as string[])
    );

    if (!lines.length || !codeIds.length) {
      return NextResponse.json(
        { status: "error", message: "No matched budget lines found for this municipality/year" },
        { status: 400 }
      );
    }

    const { data: mappingsData, error: mappingsError } = await adminClient
      .from("budget_code_sdg_mapping")
      .select("budget_code_id, sdg_id, sign, weight")
      .in("budget_code_id", codeIds)
      .eq("status", "validated");

    if (mappingsError) {
      return NextResponse.json(
        { status: "error", message: `Failed to load mappings: ${mappingsError.message}` },
        { status: 500 }
      );
    }

    const mappings = (mappingsData ?? []) as unknown as Mapping[];
    const mappingsByCode = new Map<string, Mapping[]>();
    mappings.forEach((mapping) => {
      const current = mappingsByCode.get(mapping.budget_code_id) ?? [];
      current.push(mapping);
      mappingsByCode.set(mapping.budget_code_id, current);
    });

    const totalBudget = lines.reduce((total, line) => {
      const amount = Number(line.amount_realized ?? line.amount_planned ?? 0);
      return total + Math.max(0, amount);
    }, 0);

    const totalsBySdg = new Map<
      number,
      { positive: number; negative: number; mappedLines: Set<string> }
    >();
    const uniqueMappedLineIds = new Set<string>();

    lines.forEach((line) => {
      if (!line.budget_code_id) return;
      const lineMappings = mappingsByCode.get(line.budget_code_id) ?? [];
      const baseAmount = Math.max(0, Number(line.amount_realized ?? line.amount_planned ?? 0));

      lineMappings.forEach((mapping) => {
        const totals = totalsBySdg.get(mapping.sdg_id) ?? {
          positive: 0,
          negative: 0,
          mappedLines: new Set<string>(),
        };
        const coefficient = method === "simple" ? 1 : Number(mapping.weight || 1);
        const weightedAmount = baseAmount * coefficient;

        if (mapping.sign === -1) {
          totals.negative += weightedAmount;
        } else {
          totals.positive += weightedAmount;
        }

        totals.mappedLines.add(line.id);
        uniqueMappedLineIds.add(line.id);
        totalsBySdg.set(mapping.sdg_id, totals);
      });
    });

    if (!totalsBySdg.size) {
      return NextResponse.json(
        { status: "error", message: "No ODD mappings found for the imported budget codes" },
        { status: 400 }
      );
    }

    const calculatedAt = new Date().toISOString();
    const rows = Array.from(totalsBySdg.entries()).map(([sdgId, totals]) => {
      const netAmount = totals.positive - totals.negative;
      const percentage = totalBudget > 0 ? (netAmount / totalBudget) * 100 : 0;

      return {
        municipality_id: body.municipality_id!,
        year: body.year!,
        sdg_id: sdgId,
        total_positive_amount: Number(totals.positive.toFixed(3)),
        total_negative_amount: Number(totals.negative.toFixed(3)),
        net_amount: Number(netAmount.toFixed(3)),
        total_budget: Number(totalBudget.toFixed(3)),
        percentage_of_budget: Number(percentage.toFixed(3)),
        score: Number(Math.max(0, Math.min(100, percentage)).toFixed(3)),
        calculation_method: method,
        calculated_by: profile.id,
        calculated_at: calculatedAt,
      };
    });

    const { error: upsertError } = await adminClient
      .from("sdg_results")
      .upsert(rows as any, { onConflict: "municipality_id,year,sdg_id" });

    if (upsertError) {
      return NextResponse.json(
        { status: "error", message: `Failed to save results: ${upsertError.message}` },
        { status: 500 }
      );
    }

    await adminClient.from("calculation_logs").insert({
      municipality_id: body.municipality_id,
      year: body.year,
      status: "completed",
      total_lines_processed: lines.length,
      total_lines_mapped: uniqueMappedLineIds.size,
      total_budget_amount: Number(totalBudget.toFixed(3)),
      calculation_method: method,
      triggered_by: profile.id,
      completed_at: calculatedAt,
    } as any);

    return NextResponse.json({
      status: "success",
      message: "Calculation completed",
      summary: {
        total_lines_processed: lines.length,
        total_lines_mapped: uniqueMappedLineIds.size,
        total_sdgs: rows.length,
        total_budget: Number(totalBudget.toFixed(3)),
      },
      results: rows,
    });
  } catch (error) {
    console.error("[Calculation Run Error]", error);
    return NextResponse.json(
      { status: "error", message: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
