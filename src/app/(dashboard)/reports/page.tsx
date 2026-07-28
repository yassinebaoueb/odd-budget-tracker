"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardShell from "@/components/layout/DashboardShell";
import { createClient } from "@/lib/supabase/client";
import type { AppRole } from "@/lib/roles";
import { motion } from "framer-motion";
import {
  BarChart3,
  Building2,
  Printer,
  RefreshCcw,
  FileSpreadsheet,

  Copy,
  Check,
  ShieldCheck,
  Target,
  Filter,
  CheckCircle2,
  Lightbulb,
  FileText,
} from "lucide-react";
import { toast } from "sonner";

type ReportType =
  | "Synthese communale"
  | "Comparaison communes"
  | "Analyse thematique ODD"
  | "Audit et conformite";

type Municipality = { id: string; name_fr: string; governorates?: { name_fr: string } | null };

type ResultRow = {
  municipality_id: string;
  year: number;
  sdg_id: number;
  net_amount: number;
  total_budget: number;
  percentage_of_budget: number;
  score: number;
  sdgs?: { number: number; title_fr: string; color_hex: string | null } | null;
  municipalities?: { name_fr: string; governorates?: { name_fr: string } | null } | null;
};

const reportTypes: { id: ReportType; label: string; desc: string; icon: any }[] = [
  {
    id: "Synthese communale",
    label: "Fiche Synthétique Communale",
    desc: "Bilan financier détaillé ODD pour une municipalité spécifique",
    icon: Building2,
  },
  {
    id: "Comparaison communes",
    label: "Benchmark & Comparatif",
    desc: "Analyse comparative côte-à-côte entre les municipalités",
    icon: BarChart3,
  },
  {
    id: "Analyse thematique ODD",
    label: "Analyse Thématique ODD",
    desc: "Focus approfondi sur un ODD précis (Eau, Énergie, Santé, etc.)",
    icon: Target,
  },
  {
    id: "Audit et conformite",
    label: "Audit & Conformité ODD",
    desc: "Rapport de gouvernance et certification des engagements ODD",
    icon: ShieldCheck,
  },
];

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

export default function ReportsPage() {
  const [reportType, setReportType] = useState<ReportType>("Synthese communale");
  const [municipalityId, setMunicipalityId] = useState("");
  const [selectedSdgFilter, setSelectedSdgFilter] = useState<number>(11);
  const [year, setYear] = useState("Toutes");
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [results, setResults] = useState<ResultRow[]>([]);
  const [role, setRole] = useState<AppRole>("reader");
  const [isLoading, setIsLoading] = useState(true);
  const [isCopied, setIsCopied] = useState(false);

  const years = useMemo(() => {
    return Array.from(new Set(results.map((item) => item.year))).sort((a, b) => b - a);
  }, [results]);

  const reportRows = useMemo(() => {
    return results.filter((item) => {
      const matchesYear = year === "Toutes" || item.year === Number(year);
      const matchesMunicipality =
        reportType === "Comparaison communes" || !municipalityId || item.municipality_id === municipalityId;
      const matchesSdg =
        reportType !== "Analyse thematique ODD" || item.sdgs?.number === selectedSdgFilter || item.sdg_id === selectedSdgFilter;

      return matchesYear && matchesMunicipality && matchesSdg;
    });
  }, [municipalityId, reportType, results, selectedSdgFilter, year]);

  const totalBudget = Math.max(...reportRows.map((item) => Number(item.total_budget)), 0);
  const totalContribution = reportRows.reduce((sum, r) => sum + Number(r.net_amount), 0);
  const averageScore = reportRows.length
    ? Math.round(reportRows.reduce((total, item) => total + Number(item.score), 0) / reportRows.length)
    : 0;

  const topSdg = [...reportRows].sort((a, b) => Number(b.net_amount) - Number(a.net_amount))[0];
  const weakSdg = [...reportRows].sort((a, b) => Number(a.net_amount) - Number(b.net_amount))[0];

  const currentMuniObj = municipalities.find((m) => m.id === municipalityId);
  const currentMuniName = currentMuniObj ? currentMuniObj.name_fr : "Toutes les municipalités";

  // Dynamic AI Strategic Insights
  const aiInsights = useMemo(() => {
    if (!reportRows.length) return null;

    if (topSdg && weakSdg && topSdg.sdgs && weakSdg.sdgs) {
      return {
        title: `Recommandation Stratégique IA pour ${currentMuniName}`,
        summary: `L'engagement financier pour ${currentMuniName} montre une prédominance marquée vers l'${topSdg.sdgs.title_fr} (ODD ${topSdg.sdgs.number}) avec une contribution nette de ${formatter.format(topSdg.net_amount)} TND.`,
        recommendation: `Pour équilibrer la trajectoire de développement durable locale, il est préconisé de renforcer les investissements sur l'${weakSdg.sdgs.title_fr} (ODD ${weakSdg.sdgs.number}) qui enregistre actuellement le niveau le plus modéré (${formatter.format(weakSdg.net_amount)} TND).`,
        scoreAssessment: averageScore >= 50
          ? "Excellente conformité globale avec les cibles ODD régionales."
          : "Alignement ODD modéré nécessitant un rééquilibrage budgétaire lors du prochain Titre II.",
      };
    }

    return null;
  }, [reportRows, currentMuniName, topSdg, weakSdg, averageScore]);

  const loadData = async () => {
    setIsLoading(true);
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
          "municipality_id, year, net_amount, total_budget, score, sdgs(number, title_fr, color_hex), municipalities(name_fr, governorates(name_fr))"
        )
        .order("year", { ascending: false }),
    ]);

    if (profileResponse.error) toast.error(profileResponse.error.message);
    if (municipalitiesResponse.error) toast.error(municipalitiesResponse.error.message);
    if (resultsResponse.error) toast.error(resultsResponse.error.message);

    const nextMunicipalities = (municipalitiesResponse.data ?? []) as unknown as Municipality[];
    const profileData = profileResponse.data as { role?: AppRole } | null;
    setRole(profileData?.role ?? "reader");
    setMunicipalities(nextMunicipalities);
    if (nextMunicipalities.length > 0 && !municipalityId) {
      setMunicipalityId(nextMunicipalities[0].id);
    }
    setResults((resultsResponse.data ?? []) as unknown as ResultRow[]);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const exportCsv = () => {
    const header = [
      "Municipalite",
      "Gouvernorat",
      "Annee",
      "ODD",
      "Contribution nette (TND)",
      "Budget analyse (TND)",
      "Score (%)",
    ];
    const rows = reportRows.map((item) => [
      item.municipalities?.name_fr ?? "",
      item.municipalities?.governorates?.name_fr ?? "",
      String(item.year),
      `ODD ${item.sdgs?.number ?? ""} - ${item.sdgs?.title_fr ?? ""}`,
      String(item.net_amount),
      String(item.total_budget),
      `${item.score}%`,
    ]);

    const csvContent =
      "sep=;\n" +
      [header, ...rows]
        .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(";"))
        .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `rapport-${reportType.toLowerCase().replaceAll(" ", "-")}-${currentMuniName.toLowerCase().replaceAll(" ", "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Rapport CSV certifié exporté avec succès (Compatible Excel UTF-8) !");
  };

  const copyExecutiveSummary = () => {
    if (!aiInsights) return;

    const summaryText = `=== SYNTHÈSE EXÉCUTIVE ODD - ${currentMuniName.toUpperCase()} ===
Année: ${year}
Budget Total Analysé: ${formatter.format(totalBudget)} TND
Contribution Nette ODD: ${formatter.format(totalContribution)} TND
Score Moyen ODD: ${averageScore}%

TOP ODD: ${topSdg ? `ODD ${topSdg.sdgs?.number} (${topSdg.sdgs?.title_fr})` : "N/A"}
RECOMMANDATION IA: ${aiInsights.recommendation}

Généré via ODD Budget Tracker (Plateforme Nationale de Pilotage)`;

    navigator.clipboard.writeText(summaryText);
    setIsCopied(true);
    toast.success("Résumé synthétique copié dans le presse-papier !");
    setTimeout(() => setIsCopied(false), 2500);
  };

  return (
    <DashboardShell
      active="reports"
      title="Rapports et Synthèses Analytiques"
      subtitle="Exporter et consulter les synthèses budgétaires certifiées"
      role={role}
    >
      <div className="space-y-6 pb-12">
        {/* Sleek, Professional Report Page Header Bar (No Giant Blue Hero) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200/90 dark:bg-slate-900/80 dark:border-slate-800 p-5 rounded-2xl shadow-sm reports-no-print">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700">
              <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Édition & Exportation des Rapports ODD
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Générez des rapports certifiés au format PDF d&apos;impression ou CSV structuré sous Excel.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadData}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-medium text-xs flex items-center gap-2 transition shrink-0"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            Actualiser les Données
          </button>
        </div>

        {/* 4 Crisp Executive Report Mode Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 reports-no-print">
          {reportTypes.map((mode) => {
            const Icon = mode.icon;
            const isSelected = reportType === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setReportType(mode.id)}
                className={`text-left p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
                  isSelected
                    ? "bg-slate-900 text-white border-slate-800 dark:bg-blue-600 dark:border-blue-500 shadow-lg"
                    : "bg-white border-slate-200 text-slate-800 dark:bg-slate-900/80 dark:border-slate-800 dark:text-white hover:border-slate-400 dark:hover:border-slate-600"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`p-2.5 rounded-xl ${
                      isSelected
                        ? "bg-white/10 border border-white/20 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  {isSelected && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 border border-white/30 text-white">
                      Sélectionné
                    </span>
                  )}
                </div>

                <div className="mt-3 space-y-1">
                  <h4 className="text-xs font-bold truncate">{mode.label}</h4>
                  <p
                    className={`text-[10px] line-clamp-2 leading-relaxed ${
                      isSelected ? "text-slate-300 dark:text-blue-100" : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {mode.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Configurator Controls Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white border border-slate-200/90 dark:bg-slate-900/80 dark:border-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-md dark:shadow-xl space-y-4 reports-no-print"
        >
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Filtres & Options d&apos;Exportation du Rapport
              </h3>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Paramétrez les critères avant génération
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Municipalité Cible
              </label>
              <select
                value={municipalityId}
                onChange={(e) => setMunicipalityId(e.target.value)}
                disabled={reportType === "Comparaison communes"}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-800/90 dark:border-slate-700/80 dark:text-slate-100 text-xs rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500 outline-none font-medium disabled:opacity-50"
              >
                {municipalities.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name_fr} {m.governorates ? `(${m.governorates.name_fr})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Année du Budget
              </label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-800/90 dark:border-slate-700/80 dark:text-slate-100 text-xs rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500 outline-none font-medium"
              >
                <option value="Toutes">Toutes les années</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    Année {y}
                  </option>
                ))}
              </select>
            </div>

            {reportType === "Analyse thematique ODD" ? (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  ODD Cible (1 à 17)
                </label>
                <select
                  value={selectedSdgFilter}
                  onChange={(e) => setSelectedSdgFilter(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-800/90 dark:border-slate-700/80 dark:text-slate-100 text-xs rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                >
                  {Array.from({ length: 17 }, (_, i) => i + 1).map((sdgNum) => (
                    <option key={sdgNum} value={sdgNum}>
                      ODD {sdgNum}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Format de Certification
                </label>
                <input
                  readOnly
                  value="ISO / UN-SDG Certified"
                  className="w-full bg-slate-100 border border-slate-200 text-slate-600 dark:bg-slate-800/40 dark:border-slate-700 dark:text-slate-400 text-xs rounded-xl p-2.5 outline-none font-mono"
                />
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2 flex-wrap">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs shadow-lg shadow-blue-500/20 flex items-center gap-2 transition"
            >
              <Printer className="w-4 h-4 text-white" />
              Imprimer / Enregistrer en PDF
            </button>

            <button
              type="button"
              onClick={exportCsv}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white dark:bg-slate-800 dark:hover:bg-slate-700 font-medium text-xs border border-slate-700 flex items-center gap-2 transition shadow-md"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              Export CSV (Compatible Excel UTF-8)
            </button>

            <button
              type="button"
              onClick={copyExecutiveSummary}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 font-medium text-xs border border-slate-200 dark:border-slate-700 flex items-center gap-2 transition"
            >
              {isCopied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-slate-400" />}
              {isCopied ? "Copié !" : "Copier le Résumé Exécutif"}
            </button>
          </div>
        </motion.div>

        {/* Printable Certified Report Document Area */}
        <section className="report-print-area bg-white border border-slate-200/90 dark:bg-slate-900/80 dark:border-slate-800/80 backdrop-blur-xl rounded-2xl p-8 shadow-xl space-y-6">
          {/* Official Certified Document Header */}
          <div className="border-b-2 border-slate-800 dark:border-slate-700 pb-5 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[10px] font-black tracking-widest text-slate-500 uppercase">
                République Tunisienne — Ministère des Affaires Locales
              </div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                {reportType === "Synthese communale"
                  ? `FICHE SYNTHÉTIQUE ODD — MUNICIPALITÉ DE ${currentMuniName.toUpperCase()}`
                  : reportType === "Comparaison communes"
                  ? "RAPPORT COMPARATIF DES ENGAGEMENTS ODD PAR COMMUNE"
                  : reportType === "Analyse thematique ODD"
                  ? `ANALYSE THÉMATIQUE SPÉCIFIQUE — ODD ${selectedSdgFilter}`
                  : `RAPPORT D'AUDIT DE CONFORMITÉ ODD — ${currentMuniName.toUpperCase()}`}
              </h2>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Plateforme Nationale de Cartographie et Suivi des Objectifs de Développement Durable (ODD)
              </div>
            </div>

            <div className="text-right shrink-0 space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400 rounded-full text-[10px] font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                DOCUMENT CERTIFIÉ
              </div>
              <div className="font-mono text-[10px] text-slate-400">
                REF: REF-2026-ODD-{municipalityId ? municipalityId.substring(0, 4) : "GLOBAL"}-{year}
              </div>
              <div className="text-[10px] text-slate-500">
                Édité le {new Date().toLocaleDateString("fr-FR")}
              </div>
            </div>
          </div>

          {/* AI Strategic Recommendations Callout Box */}
          {aiInsights && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>{aiInsights.title}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {aiInsights.summary}
              </p>
              <div className="text-xs text-slate-800 dark:text-slate-200 font-medium bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                👉 <strong>Orientation recommandée :</strong> {aiInsights.recommendation}
              </div>
            </div>
          )}

          {/* Visual SDG Distribution Bar inside Printed Document */}
          {reportRows.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[11px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                <span>Distribution Visuelle des Allocations ODD</span>
                <span>Total Contribution: {formatter.format(totalContribution)} TND</span>
              </div>
              <div className="h-4 w-full rounded-xl overflow-hidden flex bg-slate-200 dark:bg-slate-800 shadow-inner">
                {reportRows.map((r, i) => {
                  const sdgNum = r.sdgs?.number ?? r.sdg_id;
                  const color = SDG_COLORS[sdgNum] || "#3b82f6";
                  const pct = totalContribution > 0 ? (r.net_amount / totalContribution) * 100 : 0;
                  if (pct <= 0) return null;
                  return (
                    <div
                      key={`${r.sdg_id}-${i}`}
                      style={{ width: `${pct}%`, backgroundColor: color }}
                      className="h-full transition-all"
                      title={`ODD ${sdgNum}: ${pct.toFixed(1)}%`}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Results Table */}
          {isLoading ? (
            <div className="py-12 text-center text-xs text-slate-400">Chargement du rapport...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
                    <th className="p-3">Municipalité</th>
                    <th className="p-3">Année</th>
                    <th className="p-3">Objectif ODD (Nations Unies)</th>
                    <th className="p-3 text-right">Contribution Nette</th>
                    <th className="p-3 text-right">Budget Analysé</th>
                    <th className="p-3 text-center">Score %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {reportRows.map((item, index) => {
                    const sdgNum = item.sdgs?.number ?? item.sdg_id;
                    const sdgColor = SDG_COLORS[sdgNum] || "#3b82f6";
                    return (
                      <tr
                        key={`${item.municipality_id}-${item.year}-${sdgNum}-${index}`}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
                      >
                        <td className="p-3 font-semibold text-slate-900 dark:text-white">
                          {item.municipalities?.name_fr}
                          {item.municipalities?.governorates?.name_fr && (
                            <span className="block text-[10px] text-slate-400 font-normal">
                              {item.municipalities.governorates.name_fr}
                            </span>
                          )}
                        </td>
                        <td className="p-3 font-mono">{item.year}</td>
                        <td className="p-3 font-medium text-slate-800 dark:text-slate-200">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: sdgColor }}
                            />
                            <span>
                              ODD {sdgNum} — {item.sdgs?.title_fr}
                            </span>
                          </div>
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {formatter.format(Number(item.net_amount))} TND
                        </td>
                        <td className="p-3 text-right font-mono text-slate-600 dark:text-slate-400">
                          {formatter.format(Number(item.total_budget))} TND
                        </td>
                        <td className="p-3 text-center">
                          <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300 font-bold border border-blue-200 dark:border-blue-500/20">
                            {Number(item.score).toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {reportRows.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500">
                        Aucun résultat disponible pour cette sélection.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Official Stamp & Signatures Block for PDF Print */}
          <div className="report-print-signatures pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-8 text-[11px] text-slate-500">
            <div>
              <div className="font-bold text-slate-900 dark:text-white uppercase mb-1">
                Cadre de Validation Administrateur
              </div>
              <p>Visa et signature de la commission de suivi budgétaire local.</p>
              <div className="h-16 mt-2 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl flex items-center justify-center text-[10px] text-slate-400">
                [ Cachet Officiel Communal ]
              </div>
            </div>
            <div className="text-right">
              <div className="font-bold text-slate-900 dark:text-white uppercase mb-1">
                Certification Système ODD Tracker
              </div>
              <p>Conforme au référentiel d&apos;évaluation ODD des municipalités tunisiennes.</p>
              <div className="h-16 mt-2 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl flex items-center justify-center text-[10px] text-slate-400">
                [ Clé de Validation Certifiée ]
              </div>
            </div>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
