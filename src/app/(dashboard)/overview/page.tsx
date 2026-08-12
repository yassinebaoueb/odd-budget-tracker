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
  Compass,
  PieChart,
  Eye,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

type Municipality = { id: string; name_fr: string; governorates?: { name_fr: string } | null };

type ResultRow = {
  municipality_id: string;
  year: number;
  sdg_id: number;
  net_amount: number;
  total_positive_amount: number;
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
    // total_budget is duplicated across a commune's SDG rows, so dedupe by
    // (municipality, year) before summing — otherwise a single commune's budget
    // would be counted 17× (once per SDG). Using the sum (not max) makes the
    // budget total cover every commune, so it stays ≥ the ODD contribution.
    const budgetByMuniYear = new Map<string, number>();
    filteredResults.forEach((result) => {
      const key = `${result.municipality_id}-${result.year}`;
      if (!budgetByMuniYear.has(key)) budgetByMuniYear.set(key, Number(result.total_budget));
    });
    const totalBudget = Array.from(budgetByMuniYear.values()).reduce((sum, value) => sum + value, 0);
    const netAmount = filteredResults.reduce((total, result) => total + Number(result.net_amount), 0);
    // CCH §15 global engagement score = Σ(positive ODD amounts) / total budget × 100.
    const totalPositive = filteredResults.reduce(
      (total, result) => total + Number(result.total_positive_amount ?? 0),
      0
    );
    const globalScore = totalBudget > 0 ? Math.round((totalPositive / totalBudget) * 100) : 0;
    const municipalitiesCovered = new Set(filteredResults.map((result) => result.municipality_id)).size;

    return { totalBudget, netAmount, globalScore, averageScore: globalScore, municipalitiesCovered };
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
      { id: string; name: string; gov: string; budget: number; score: number; count: number }
    >();

    filteredResults.forEach((result) => {
      const current = byMunicipality.get(result.municipality_id) ?? {
        id: result.municipality_id,
        name: result.municipalities?.name_fr ?? "Municipalité",
        gov: result.municipalities?.governorates?.name_fr ?? "Tunisie",
        budget: Number(result.total_budget),
        score: 0,
        count: 0,
      };
      current.score += Number(result.score);
      current.count += 1;
      byMunicipality.set(result.municipality_id, current);
    });

    return Array.from(byMunicipality.values())
      .map((item) => ({ ...item, score: item.count ? Math.round(item.score / item.count) : 0 }))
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
            "municipality_id, year, sdg_id, net_amount, total_positive_amount, total_budget, percentage_of_budget, score, sdgs(number, title_fr, color_hex), municipalities(name_fr, governorates(name_fr))"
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

  // Role-aware quick actions: the AI/analysis tools are admin/analyst-only, so
  // citizens (and decision-makers) get public links they can actually open.
  const isPro = role === "admin" || role === "analyst";
  const quickActions = isPro
    ? [
        { href: "/sdg-mapping", label: "Mapping IA par Municipalité", icon: Sparkles },
        { href: "/results", label: "Calculateur ODD", icon: Calculator },
        { href: "/cartographie", label: "Réseau 3D", icon: Compass },
      ]
    : [
        { href: "/citoyen", label: "Transparence citoyenne", icon: Eye },
        { href: "/reports", label: "Rapports publics", icon: FileText },
      ];

  return (
    <DashboardShell
      active="overview"
      title="Tableau de Bord Global ODD"
      subtitle="Plateforme d'analyse et de pilotage de l'engagement budgétaire des municipalités tunisiennes"
      role={role}
      badge="Executive Dashboard"
    >
      <div className="space-y-6 pb-12">
        {/* Hero Header Card - Designed for WOW effect in both White and Dark mode */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative rounded-3xl overflow-hidden border border-white/10 p-8 shadow-2xl text-white"
          style={{
            background:
              "radial-gradient(120% 120% at 82% -10%, rgba(43,127,212,0.50), transparent 55%), radial-gradient(90% 120% at 0% 115%, rgba(138,107,255,0.30), transparent 52%), linear-gradient(135deg, #0b3062 0%, #082247 46%, #04102a 100%)",
          }}
        >
          {/* animated aurora glow blobs */}
          <div className="absolute -top-24 -right-16 w-80 h-80 bg-cyan-400/25 rounded-full blur-3xl animate-blob pointer-events-none" />
          <div className="absolute -top-10 right-1/3 w-72 h-72 bg-violet-500/25 rounded-full blur-3xl animate-blob animation-delay-2000 pointer-events-none" />
          <div className="absolute -bottom-28 -left-16 w-80 h-80 bg-blue-500/25 rounded-full blur-3xl animate-blob [animation-delay:4s] pointer-events-none" />
          {/* subtle dot-grid texture fading to the right */}
          <div
            className="absolute inset-0 opacity-[0.18] pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(rgba(255,255,255,0.55) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
              WebkitMaskImage: "linear-gradient(to right, #000 0%, transparent 72%)",
              maskImage: "linear-gradient(to right, #000 0%, transparent 72%)",
            }}
          />
          {/* thin cyan accent line along the top edge */}
          <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent pointer-events-none" />

          <div className="relative z-10 grid gap-8 lg:grid-cols-[minmax(0,auto)_minmax(0,1fr)_minmax(0,auto)] lg:items-center">
            {/* Live global engagement score */}
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-[11px] font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                Alignement ODD global{selectedYear !== "Toutes" ? ` · ${selectedYear}` : ""}
              </div>
              <div className="flex items-end gap-2">
                <span className="text-6xl lg:text-7xl font-black tracking-tighter leading-none font-mono">
                  <CountUp value={isLoading ? 0 : summary.globalScore} />
                  <span className="text-3xl align-top">%</span>
                </span>
              </div>
              <p className="text-sm text-blue-100/80">
                {summary.municipalitiesCovered} municipalité{summary.municipalitiesCovered > 1 ? "s" : ""} ·{" "}
                <span className="font-semibold text-white">{formatter.format(summary.netAmount)} TND</span> alignés
              </p>
            </div>

            {/* Auto-generated insights from the live data */}
            <div className="grid sm:grid-cols-2 gap-3">
              <InsightChip
                label="ODD le plus financé"
                value={topSdgs[0] ? `ODD ${topSdgs[0].sdgNumber} · ${topSdgs[0].title}` : "—"}
                sub={topSdgs[0] ? `${formatter.format(topSdgs[0].amount)} TND` : "En attente de données"}
                dot={topSdgs[0]?.color ?? "#45e0e6"}
              />
              <InsightChip
                label="Commune la mieux alignée"
                value={municipalityScores[0] ? municipalityScores[0].name : "—"}
                sub={municipalityScores[0] ? `${municipalityScores[0].score}% · ${municipalityScores[0].gov}` : "En attente de données"}
                dot="#8a6bff"
              />
            </div>

            {/* Role-aware quick actions */}
            <div className="flex lg:flex-col items-stretch gap-2.5 flex-wrap">
              {quickActions.map((action, i) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className={
                      i === 0
                        ? "px-4 py-2.5 rounded-xl bg-white text-blue-900 hover:bg-blue-50 font-bold text-xs shadow-lg shadow-black/10 hover:shadow-[0_0_22px_rgba(69,224,230,0.45)] flex items-center gap-2 transition whitespace-nowrap"
                        : "px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-md font-medium text-xs flex items-center gap-2 transition whitespace-nowrap"
                    }
                  >
                    <Icon className={i === 0 ? "w-4 h-4 text-amber-500" : "w-4 h-4 text-blue-200"} />
                    {action.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Dynamic Filters Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white border border-slate-200/80 dark:bg-slate-900/80 dark:border-slate-800/80 backdrop-blur-xl rounded-2xl p-4 shadow-md dark:shadow-xl flex flex-col md:flex-row items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-600 dark:text-blue-400 shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Filtres Généraux
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Restreindre l&apos;analyse par commune et par année
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full md:w-auto md:min-w-[400px]">
            <div>
              <select
                value={selectedMunicipality}
                onChange={(e) => setSelectedMunicipality(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-800/90 dark:border-slate-700/80 dark:text-slate-100 text-xs rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none font-medium"
              >
                <option value="Toutes">Toutes les municipalités</option>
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
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-800/90 dark:border-slate-700/80 dark:text-slate-100 text-xs rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none font-medium"
              >
                <option value="Toutes">Toutes les années</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    Année {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>

        {/* 4 Premium Stat KPI Cards - Crisp White Card in Light Mode, Dark Glass in Dark Mode */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Budget Total Analysé"
            value={`${formatter.format(summary.totalBudget)} TND`}
            subtitle="Engagements budgétaires évalués"
            badge="+100% calculé"
            icon={<CircleDollarSign className="w-6 h-6 text-cyan-600 dark:text-cyan-400" />}
            accentBg="bg-cyan-50 border-cyan-200 dark:bg-cyan-500/10 dark:border-cyan-500/20"
            delay={0.1}
          />
          <StatCard
            title="Contribution Nette ODD"
            value={`${formatter.format(summary.netAmount)} TND`}
            subtitle="Montants alignés favorablement"
            badge="Impact Positif"
            icon={<TrendingUp className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />}
            accentBg="bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20"
            delay={0.2}
          />
          <StatCard
            title="Score Moyen ODD"
            value={`${summary.globalScore}%`}
            subtitle="Moyenne d'alignement ODD"
            badge="Conforme"
            icon={<Target className="w-6 h-6 text-amber-600 dark:text-amber-400" />}
            accentBg="bg-amber-50 border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/20"
            delay={0.3}
          />
          <StatCard
            title="Communes Couvertes"
            value={summary.municipalitiesCovered.toString()}
            subtitle="Municipalités actives"
            badge="Données Vérifiées"
            icon={<Building2 className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />}
            accentBg="bg-indigo-50 border-indigo-200 dark:bg-indigo-500/10 dark:border-indigo-500/20"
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
            className="lg:col-span-7 bg-white border border-slate-200/80 dark:bg-slate-900/80 dark:border-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg dark:shadow-2xl space-y-4 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <PieChart className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Top 6 ODD les plus Financés
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Objectifs recevant la plus forte contribution
                  </p>
                </div>
              </div>
              <span className="text-xs text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 px-2.5 py-1 rounded-full">
                Classement Général
              </span>
            </div>

            {isLoading ? (
              <div className="py-12 text-center text-xs text-slate-400">Chargement des données ODD...</div>
            ) : topSdgs.length > 0 ? (
              <div className="space-y-3">
                {topSdgs.map((item, idx) => (
                  <div
                    key={item.sdgNumber}
                    className="p-3.5 bg-slate-50 border border-slate-200/80 dark:bg-slate-800/40 dark:border-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600 rounded-xl transition flex items-center justify-between gap-4 group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center font-bold text-white shadow-md text-xs"
                        style={{ backgroundColor: item.color }}
                      >
                        {item.sdgNumber}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                          {item.title}
                        </p>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          <span>
                            Score moyen : <strong className="text-emerald-600 dark:text-emerald-400">{item.score.toFixed(1)}%</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm font-mono font-bold text-slate-900 dark:text-white">
                        {formatter.format(item.amount)} TND
                      </div>
                      <div className="text-[10px] text-slate-400">Rang #{idx + 1}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-500">
                Aucun résultat calculé. Lancez un calcul depuis le module Moteur ODD.
              </div>
            )}
          </motion.div>

          {/* Leaderboard Municipalities (5 cols) */}
          <motion.div
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="lg:col-span-5 bg-white border border-slate-200/80 dark:bg-slate-900/80 dark:border-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg dark:shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Performance par Commune
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Classement d&apos;alignement budgétaire
                  </p>
                </div>
              </div>
            </div>

            {isLoading ? (
              <div className="py-12 text-center text-xs text-slate-400">Chargement...</div>
            ) : municipalityScores.length > 0 ? (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {municipalityScores.map((muni, index) => {
                  const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : `#${index + 1}`;
                  return (
                    <div
                      key={muni.id}
                      className="p-3 bg-slate-50 border border-slate-200/80 dark:bg-slate-800/40 dark:border-slate-700/40 rounded-xl flex items-center justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-600 transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-sm font-bold w-6 text-center shrink-0">{medal}</span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{muni.name}</p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{muni.gov}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            {muni.score}%
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400">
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

// Eased count-up for the hero's live global score.
function CountUp({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 1200;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setDisplay(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{display}</>;
}

// Glass insight chip used in the hero to surface live, auto-derived highlights.
function InsightChip({ label, value, sub, dot }: { label: string; value: string; sub: string; dot: string }) {
  return (
    <div className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md px-4 py-3 min-w-0">
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: dot, boxShadow: `0 0 10px ${dot}` }} />
        <p className="text-[10px] font-bold uppercase tracking-wider text-blue-100/70 truncate">{label}</p>
      </div>
      <p className="mt-1.5 text-sm font-bold text-white leading-tight truncate">{value}</p>
      <p className="text-[11px] text-blue-100/70 truncate">{sub}</p>
    </div>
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
      className="bg-white border border-slate-200/90 dark:bg-slate-900/80 dark:border-slate-800/80 backdrop-blur-xl rounded-2xl p-5 shadow-md hover:shadow-xl dark:shadow-xl space-y-3 transition-all duration-300 group hover:-translate-y-0.5"
    >
      <div className="flex items-center justify-between">
        <div className={`p-2.5 rounded-xl border ${accentBg} shadow-sm`}>
          {icon}
        </div>
        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
          {badge}
        </span>
      </div>

      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {title}
        </p>
        <h3 className="text-xl lg:text-2xl font-black text-slate-900 dark:text-white tracking-tight font-mono mt-0.5">
          {value}
        </h3>
        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>
      </div>
    </motion.div>
  );
}
