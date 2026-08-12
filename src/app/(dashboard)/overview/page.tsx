"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardShell from "@/components/layout/DashboardShell";
import { createClient } from "@/lib/supabase/client";
import type { AppRole } from "@/lib/roles";
import SDGRadarChart from "@/components/charts/SDGRadarChart";
import { motion } from "framer-motion";
import {
  Building2,
  CircleDollarSign,
  Target,
  TrendingUp,
  Sparkles,
  Award,
  Layers,
  ArrowUpRight,
  Calculator,
  PieChart,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

type Municipality = { id: string; name_fr: string; governorates?: { name_fr: string } | null };

type ResultRow = {
  municipality_id: string;
  year: number;
  sdg_id: number;
  total_positive_amount: number;
  total_negative_amount: number;
  net_amount: number;
  total_budget: number;
  percentage_of_budget: number;
  score: number;
  sdgs?: { number: number; title_fr: string; color_hex: string | null } | null;
  municipalities?: { name_fr: string; governorates?: { name_fr: string } | null } | null;
};

/** Official UN SDG colors */
const SDG_COLORS: Record<number, string> = {
  1: "#E5243B",
  2: "#DDA63A",
  3: "#4C9F38",
  4: "#C5192D",
  5: "#FF3A21",
  6: "#26BDE2",
  7: "#FCC30B",
  8: "#A21942",
  9: "#FD6925",
  10: "#DD1367",
  11: "#FD9D24",
  12: "#BF8B2E",
  13: "#3F7E44",
  14: "#0A97D9",
  15: "#56C02B",
  16: "#00689D",
  17: "#19486A",
};

const formatter = new Intl.NumberFormat("fr-FR");

export default function OverviewPage() {
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [results, setResults] = useState<ResultRow[]>([]);
  const [selectedMunicipality, setSelectedMunicipality] = useState("Toutes");
  const [selectedYear, setSelectedYear] = useState("Toutes");
  const [role, setRole] = useState<AppRole>("reader");
  const [isLoading, setIsLoading] = useState(true);

  const years = useMemo(() => {
    return Array.from(new Set(results.map((result) => result.year))).sort((a, b) => b - a);
  }, [results]);

  const filteredResults = useMemo(() => {
    return results.filter((result) => {
      const matchesMunicipality =
        selectedMunicipality === "Toutes" || result.municipality_id === selectedMunicipality;
      const matchesYear = selectedYear === "Toutes" || result.year === Number(selectedYear);
      return matchesMunicipality && matchesYear;
    });
  }, [results, selectedMunicipality, selectedYear]);

  const summary = useMemo(() => {
    const byMunicipalityYear = new Map<
      string,
      { totalBudget: number; linkedOddBudget: number }
    >();

    filteredResults.forEach((result) => {
      const key = `${result.municipality_id}-${result.year}`;
      const current = byMunicipalityYear.get(key) ?? {
        totalBudget: 0,
        linkedOddBudget: 0,
      };

      current.totalBudget = Math.max(current.totalBudget, Number(result.total_budget) || 0);
      current.linkedOddBudget += Math.max(0, Number(result.total_positive_amount) || 0);
      byMunicipalityYear.set(key, current);
    });

    const groups = Array.from(byMunicipalityYear.values());
    const totalBudget = groups.reduce((total, group) => total + group.totalBudget, 0);
    const linkedOddBudget = groups.reduce(
      (total, group) => total + Math.min(group.linkedOddBudget, group.totalBudget),
      0
    );
    const globalScore = totalBudget > 0 ? Math.round((linkedOddBudget / totalBudget) * 100) : 0;
    const municipalitiesCovered = new Set(filteredResults.map((result) => result.municipality_id)).size;

    return { totalBudget, linkedOddBudget, globalScore, municipalitiesCovered };
  }, [filteredResults]);

  const topSdgs = useMemo(() => {
    const bySdg = new Map<
      number,
      { sdgNumber: number; title: string; color: string; amount: number; score: number; count: number }
    >();

    filteredResults.forEach((result) => {
      const sdgNum = result.sdgs?.number ?? result.sdg_id;
      const current = bySdg.get(result.sdg_id) ?? {
        sdgNumber: sdgNum,
        title: result.sdgs?.title_fr ?? `ODD ${sdgNum}`,
        color: SDG_COLORS[sdgNum] || "#3b82f6",
        amount: 0,
        score: 0,
        count: 0,
      };
      current.amount += Number(result.net_amount);
      current.score += Number(result.score);
      current.count += 1;
      bySdg.set(result.sdg_id, current);
    });

    return Array.from(bySdg.values())
      .map((item) => ({ ...item, score: item.count ? item.score / item.count : 0 }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 6);
  }, [filteredResults]);

  const municipalityScores = useMemo(() => {
    const byMunicipality = new Map<
      string,
      {
        id: string;
        name: string;
        gov: string;
        budgetsByYear: Map<number, number>;
        linkedOddBudgetByYear: Map<number, number>;
      }
    >();

    filteredResults.forEach((result) => {
      const current = byMunicipality.get(result.municipality_id) ?? {
        id: result.municipality_id,
        name: result.municipalities?.name_fr ?? "Municipalite",
        gov: result.municipalities?.governorates?.name_fr ?? "Tunisie",
        budgetsByYear: new Map<number, number>(),
        linkedOddBudgetByYear: new Map<number, number>(),
      };
      const currentYearBudget = current.budgetsByYear.get(result.year) ?? 0;
      current.budgetsByYear.set(result.year, Math.max(currentYearBudget, Number(result.total_budget) || 0));
      const currentLinkedBudget = current.linkedOddBudgetByYear.get(result.year) ?? 0;
      current.linkedOddBudgetByYear.set(
        result.year,
        currentLinkedBudget + Math.max(0, Number(result.total_positive_amount) || 0)
      );
      byMunicipality.set(result.municipality_id, current);
    });

    return Array.from(byMunicipality.values())
      .map((item) => {
        const budget = Array.from(item.budgetsByYear.values()).reduce((total, value) => total + value, 0);
        const linkedOddBudget = Array.from(item.linkedOddBudgetByYear.entries()).reduce(
          (total, [year, value]) => total + Math.min(value, item.budgetsByYear.get(year) ?? 0),
          0
        );

        return {
          ...item,
          budget,
          score: budget > 0 ? Math.round((linkedOddBudget / budget) * 100) : 0,
        };
      })
      .sort((a, b) => b.score - a.score);
  }, [filteredResults]);

  useEffect(() => {
    const loadData = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const [profileResponse, municipalitiesResponse, resultsResponse] = await Promise.all([
        user
          ? supabase.from("user_profiles").select("role").eq("user_id", user.id).maybeSingle()
          : Promise.resolve({ data: null, error: null }),
        supabase.from("municipalities").select("id, name_fr, governorates(name_fr)").order("name_fr"),
        supabase
          .from("sdg_results")
          .select(
            "municipality_id, year, sdg_id, total_positive_amount, total_negative_amount, net_amount, total_budget, percentage_of_budget, score, sdgs(number, title_fr, color_hex), municipalities(name_fr, governorates(name_fr))"
          )
          .order("year", { ascending: false }),
      ]);

      if (profileResponse.error) toast.error(profileResponse.error.message);
      if (municipalitiesResponse.error) toast.error(municipalitiesResponse.error.message);
      if (resultsResponse.error) toast.error(resultsResponse.error.message);

      const profileData = profileResponse.data as { role?: AppRole } | null;
      setRole(profileData?.role ?? "reader");
      setMunicipalities((municipalitiesResponse.data ?? []) as unknown as Municipality[]);
      setResults((resultsResponse.data ?? []) as unknown as ResultRow[]);
      setIsLoading(false);
    };

    loadData();
  }, []);

  return (
    <DashboardShell
      active="overview"
      title="Dashboard global"
      subtitle="Suivi simple des budgets municipaux par ODD"
      role={role}
      badge="Dashboard"
    >
      <div className="space-y-5 pb-10">
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2 max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                Suivi ODD
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 lg:text-3xl">
                Dashboard des budgets municipaux
              </h1>
              <p className="text-sm leading-6 text-slate-600">
                Suivez les montants calcules par ODD, les communes couvertes et les priorites budgetaires publiees.
              </p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <Link
                href="/sdg-mapping"
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <Sparkles className="w-4 h-4" />
                Associer codes ODD
              </Link>
              <Link
                href="/results"
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <Calculator className="w-4 h-4 text-blue-600" />
                Recalculer
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Dynamic Filters Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between"
        >
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="shrink-0 rounded-xl border border-blue-100 bg-blue-50 p-2.5 text-blue-600">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Filtres
              </h3>
              <p className="text-[11px] text-slate-500">
                Commune et annee
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full md:w-auto md:min-w-[400px]">
            <div>
              <select
                value={selectedMunicipality}
                onChange={(e) => setSelectedMunicipality(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs font-medium text-slate-800 outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
              >
                <option value="Toutes">Toutes les municipalites</option>
                {municipalities.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name_fr} {m.governorates ? `(${m.governorates.name_fr})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs font-medium text-slate-800 outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
              >
                <option value="Toutes">Toutes les annees</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    Annee {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Budget total analyse"
            value={`${formatter.format(summary.totalBudget)} TND`}
            subtitle="Engagements budgetaires evalues"
            badge="+100% calcule"
            icon={<CircleDollarSign className="w-5 h-5 text-cyan-600" />}
            accentBg="bg-cyan-50 border-cyan-200"
            delay={0.1}
          />
          <StatCard
            title="Budget lie aux ODD"
            value={`${formatter.format(summary.linkedOddBudget)} TND`}
            subtitle="Part du budget classee par ODD"
            badge="Sans doublon"
            icon={<TrendingUp className="w-5 h-5 text-emerald-600" />}
            accentBg="bg-emerald-50 border-emerald-200"
            delay={0.2}
          />
          <StatCard
            title="Score global ODD"
            value={`${summary.globalScore}%`}
            subtitle="Budget ODD / budget total"
            badge="Conforme"
            icon={<Target className="w-5 h-5 text-amber-600" />}
            accentBg="bg-amber-50 border-amber-200"
            delay={0.3}
          />
          <StatCard
            title="Communes couvertes"
            value={summary.municipalitiesCovered.toString()}
            subtitle="Municipalites actives"
            badge="Donnees verifiees"
            icon={<Building2 className="w-5 h-5 text-indigo-600" />}
            accentBg="bg-indigo-50 border-indigo-200"
            delay={0.4}
          />
        </div>

        {/* Embedded Interactive SDG Visualisation Suite */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <SDGRadarChart results={filteredResults} />
        </motion.div>

        {/* Grid Section: Top 6 SDGs + Municipality Leaderboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Top 6 SDGs Column (7 cols) */}
          <motion.div
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <PieChart className="w-5 h-5 text-indigo-600" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    ODD les plus finances
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Objectifs recevant la plus forte contribution
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-600">
                Classement general
              </span>
            </div>

            {isLoading ? (
              <div className="py-12 text-center text-xs text-slate-400">Chargement des donnees ODD...</div>
            ) : topSdgs.length > 0 ? (
              <div className="space-y-3">
                {topSdgs.map((item, idx) => (
                  <div
                    key={item.sdgNumber}
                    className="group flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3 transition hover:border-slate-300"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center font-bold text-white shadow-md text-xs"
                        style={{ backgroundColor: item.color }}
                      >
                        {item.sdgNumber}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-900 transition group-hover:text-blue-600">
                          {item.title}
                        </p>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                          <span>
                            Score moyen : <strong className="text-emerald-600">{item.score.toFixed(1)}%</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono text-sm font-bold text-slate-900">
                        {formatter.format(item.amount)} TND
                      </div>
                      <div className="text-[10px] text-slate-400">Rang #{idx + 1}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-500">
                Aucun resultat calcule. Lancez un calcul depuis le module Moteur ODD.
              </div>
            )}
          </motion.div>

          {/* Leaderboard Municipalities (5 cols) */}
          <motion.div
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Performance par commune
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Classement d&apos;alignement budgetaire
                  </p>
                </div>
              </div>
            </div>

            {isLoading ? (
              <div className="py-12 text-center text-xs text-slate-400">Chargement...</div>
            ) : municipalityScores.length > 0 ? (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {municipalityScores.map((muni, index) => {
                  const medal = `#${index + 1}`;
                  return (
                    <div
                      key={muni.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 transition hover:border-slate-300"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-sm font-bold w-6 text-center shrink-0">{medal}</span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900">{muni.name}</p>
                          <p className="truncate text-[10px] text-slate-500">{muni.gov}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <div className="text-xs font-bold text-emerald-600">
                            {muni.score}%
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {formatter.format(muni.budget)} TND
                          </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-slate-400" />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-500">
                Aucune commune disponible.
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </DashboardShell>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  badge,
  icon,
  accentBg,
  delay = 0,
}: {
  title: string;
  value: string;
  subtitle: string;
  badge: string;
  icon: React.ReactNode;
  accentBg: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <div className={`rounded-xl border p-2.5 ${accentBg}`}>
          {icon}
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
          {badge}
        </span>
      </div>

      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          {title}
        </p>
        <h3 className="mt-0.5 font-mono text-xl font-bold tracking-tight text-slate-900 lg:text-2xl">
          {value}
        </h3>
        <p className="mt-1 text-[10px] text-slate-500">{subtitle}</p>
      </div>
    </motion.div>
  );
}
