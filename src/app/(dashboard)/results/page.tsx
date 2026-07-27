"use client";

import DashboardShell from "@/components/layout/DashboardShell";
import SDGRadarChart from "@/components/charts/SDGRadarChart";
import { createClient } from "@/lib/supabase/client";
import { AlertTriangle, BarChart3, Calculator, CheckCircle2, History, Loader2, Play, Radar as RadarIcon, RefreshCcw, Table2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

type Municipality = {
  id: string;
  name_fr: string;
  municipality_code: string | null;
};

type ResultRow = {
  id: string;
  municipality_id: string;
  year: number;
  sdg_id: number;
  total_positive_amount: number;
  total_negative_amount: number;
  net_amount: number;
  total_budget: number;
  percentage_of_budget: number;
  score: number;
  calculated_at: string;
  sdgs?: { number: number; title_fr: string; color_hex: string | null } | null;
};

type Profile = { role: "admin" | "analyst" | "decision_maker" | "reader" };

type QualityReport = {
  totalLines: number;
  mappedLines: number;
  missingCodeLines: number;
  missingAmountLines: number;
  unmappedCodeCount: number;
  coveredSdgCount: number;
  score: number;
};

type CalculationLog = {
  id: string;
  year: number;
  status: "started" | "completed" | "failed";
  total_lines_processed: number;
  total_lines_mapped: number;
  total_budget_amount: number;
  calculation_method: string;
  error_message: string | null;
  started_at: string;
  completed_at: string | null;
  user_profiles?: { full_name: string } | null;
};

const formatter = new Intl.NumberFormat("fr-FR");

export default function ResultsPage() {
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [years, setYears] = useState<number[]>([]);
  const [municipalityId, setMunicipalityId] = useState("");
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [results, setResults] = useState<ResultRow[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [qualityReport, setQualityReport] = useState<QualityReport | null>(null);
  const [calculationLogs, setCalculationLogs] = useState<CalculationLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingQuality, setIsLoadingQuality] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [viewMode, setViewMode] = useState<"chart" | "table">("chart");

  const role = profile?.role === "admin" ? "admin" : "analyst";
  const selectedMunicipality = municipalities.find((item) => item.id === municipalityId);

  const totals = useMemo(() => {
    const totalBudget = results[0]?.total_budget ?? 0;
    const net = results.reduce((sum, item) => sum + Number(item.net_amount), 0);
    const averageScore = results.length
      ? Math.round(results.reduce((sum, item) => sum + Number(item.score), 0) / results.length)
      : 0;

    return { totalBudget, net, averageScore };
  }, [results]);

  const loadInitialData = async () => {
    setIsLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const [profileResponse, municipalitiesResponse, importsResponse] = await Promise.all([
      user
        ? supabase.from("user_profiles").select("role").eq("user_id", user.id).maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      supabase.from("municipalities").select("id, name_fr, municipality_code").eq("is_active", true).order("name_fr"),
      supabase.from("budget_imports").select("municipality_id, year").order("year", { ascending: false }),
    ]);

    if (profileResponse.error) toast.error(profileResponse.error.message);
    if (municipalitiesResponse.error) toast.error(municipalitiesResponse.error.message);
    if (importsResponse.error) toast.error(importsResponse.error.message);

    const nextMunicipalities = (municipalitiesResponse.data ?? []) as unknown as Municipality[];
    const nextYears = Array.from(
      new Set(((importsResponse.data ?? []) as { year: number }[]).map((item) => item.year))
    ).sort((a, b) => b - a);

    setProfile(profileResponse.data as Profile | null);
    setMunicipalities(nextMunicipalities);
    setYears(nextYears.length ? nextYears : [new Date().getFullYear()]);
    setMunicipalityId(nextMunicipalities[0]?.id ?? "");
    setYear(nextYears[0] ?? new Date().getFullYear());
    setIsLoading(false);
  };

  const loadResults = async (targetMunicipalityId = municipalityId, targetYear = year) => {
    if (!targetMunicipalityId || !targetYear) {
      setResults([]);
      return;
    }

    const supabase = createClient();
    const { data, error } = await supabase
      .from("sdg_results")
      .select(
        "id, municipality_id, year, sdg_id, total_positive_amount, total_negative_amount, net_amount, total_budget, percentage_of_budget, score, calculated_at, sdgs(number, title_fr, color_hex)"
      )
      .eq("municipality_id", targetMunicipalityId)
      .eq("year", targetYear)
      .order("score", { ascending: false });

    if (error) {
      toast.error(error.message);
      return;
    }

    setResults((data ?? []) as unknown as ResultRow[]);
  };

  const loadQualityReport = async (targetMunicipalityId = municipalityId, targetYear = year) => {
    if (!targetMunicipalityId || !targetYear) {
      setQualityReport(null);
      return;
    }

    setIsLoadingQuality(true);
    const supabase = createClient();
    const { data: linesData, error: linesError } = await supabase
      .from("budget_lines")
      .select("id, budget_code_id, amount_planned, amount_realized")
      .eq("municipality_id", targetMunicipalityId)
      .eq("year", targetYear);

    if (linesError) {
      toast.error(linesError.message);
      setIsLoadingQuality(false);
      return;
    }

    const lines = (linesData ?? []) as Array<{
      id: string;
      budget_code_id: string | null;
      amount_planned: number | null;
      amount_realized: number | null;
    }>;
    const codeIds = Array.from(new Set(lines.map((line) => line.budget_code_id).filter(Boolean) as string[]));

    let mappedCodeIds = new Set<string>();
    let coveredSdgIds = new Set<number>();

    if (codeIds.length) {
      const { data: mappingData, error: mappingError } = await supabase
        .from("budget_code_sdg_mapping")
        .select("budget_code_id, sdg_id")
        .in("budget_code_id", codeIds);

      if (mappingError) {
        toast.error(mappingError.message);
      } else {
        mappedCodeIds = new Set(((mappingData ?? []) as { budget_code_id: string }[]).map((item) => item.budget_code_id));
        coveredSdgIds = new Set(((mappingData ?? []) as { sdg_id: number }[]).map((item) => item.sdg_id));
      }
    }

    const missingCodeLines = lines.filter((line) => !line.budget_code_id).length;
    const missingAmountLines = lines.filter(
      (line) => line.amount_planned == null && line.amount_realized == null
    ).length;
    const mappedLines = lines.filter((line) => line.budget_code_id && mappedCodeIds.has(line.budget_code_id)).length;
    const unmappedCodeCount = codeIds.filter((codeId) => !mappedCodeIds.has(codeId)).length;
    const qualityBase = lines.length || 1;
    const score = Math.max(
      0,
      Math.round(((mappedLines - missingAmountLines * 0.5) / qualityBase) * 100)
    );

    setQualityReport({
      totalLines: lines.length,
      mappedLines,
      missingCodeLines,
      missingAmountLines,
      unmappedCodeCount,
      coveredSdgCount: coveredSdgIds.size,
      score,
    });
    setIsLoadingQuality(false);
  };

  const loadCalculationLogs = async (targetMunicipalityId = municipalityId, targetYear = year) => {
    if (!targetMunicipalityId || !targetYear) {
      setCalculationLogs([]);
      return;
    }

    const supabase = createClient();
    const { data, error } = await supabase
      .from("calculation_logs")
      .select(
        "id, year, status, total_lines_processed, total_lines_mapped, total_budget_amount, calculation_method, error_message, started_at, completed_at, user_profiles(full_name)"
      )
      .eq("municipality_id", targetMunicipalityId)
      .eq("year", targetYear)
      .order("started_at", { ascending: false })
      .limit(8);

    if (error) {
      toast.error(error.message);
      return;
    }

    setCalculationLogs((data ?? []) as unknown as CalculationLog[]);
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      loadResults();
      loadQualityReport();
      loadCalculationLogs();
    }
  }, [municipalityId, year, isLoading]);

  const runCalculation = async () => {
    if (!municipalityId || !year) {
      toast.error("Selectionnez une municipalite et une annee.");
      return;
    }

    setIsCalculating(true);
    const response = await fetch("/api/calculations/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ municipality_id: municipalityId, year, method: "weighted" }),
    });
    const data = await response.json();
    setIsCalculating(false);

    if (!response.ok || data.status === "error") {
      toast.error(data.message || "Erreur pendant le calcul.");
      return;
    }

    toast.success("Calcul ODD termine.");
    await loadResults();
    await loadQualityReport();
    await loadCalculationLogs();
  };

  return (
    <DashboardShell
      active="results"
      title="Calculs et resultats ODD"
      subtitle="Lancer les calculs reels depuis les lignes budgetaires et enregistrer les scores"
      role={role}
    >
      <div className="module-stack">
        <section className="module-hero">
          <div>
            <p className="module-stat-label">Moteur de calcul</p>
            <h2 className="module-hero-title">Scores ODD par municipalite</h2>
            <p className="module-hero-text">
              Les montants importes sont regroupes par ODD selon le mapping, le coefficient et le signe.
            </p>
          </div>
          <div className="module-hero-mark">
            <Calculator className="w-8 h-8" />
          </div>
        </section>

        <div className="module-stats-grid">
          <StatCard title="Budget analyse" value={`${formatter.format(totals.totalBudget)} TND`} />
          <StatCard title="Contribution nette" value={`${formatter.format(totals.net)} TND`} />
          <StatCard title="Score moyen" value={`${totals.averageScore}%`} />
          <StatCard title="ODD couverts" value={results.length.toString()} />
        </div>

        <section className="module-card">
          <div className="module-card-header">
            <div>
              <p className="module-stat-label">Qualite des donnees</p>
              <h3>Diagnostic avant calcul</h3>
            </div>
            {qualityReport && (
              <span className={`quality-score ${qualityReport.score >= 70 ? "good" : qualityReport.score >= 40 ? "warn" : "bad"}`}>
                {qualityReport.score}%
              </span>
            )}
          </div>

          {isLoadingQuality ? (
            <div className="module-empty-state">Analyse de la qualite...</div>
          ) : qualityReport ? (
            <div className="quality-grid">
              <QualityItem icon={<CheckCircle2 className="w-5 h-5" />} label="Lignes importees" value={qualityReport.totalLines} />
              <QualityItem icon={<CheckCircle2 className="w-5 h-5" />} label="Lignes mappees" value={qualityReport.mappedLines} />
              <QualityItem icon={<AlertTriangle className="w-5 h-5" />} label="Codes non mappes" value={qualityReport.unmappedCodeCount} tone="warn" />
              <QualityItem icon={<AlertTriangle className="w-5 h-5" />} label="Sans code" value={qualityReport.missingCodeLines} tone="bad" />
              <QualityItem icon={<AlertTriangle className="w-5 h-5" />} label="Sans montant" value={qualityReport.missingAmountLines} tone="bad" />
              <QualityItem icon={<BarChart3 className="w-5 h-5" />} label="ODD couverts" value={qualityReport.coveredSdgCount} />
            </div>
          ) : (
            <div className="module-empty-state">Selectionnez une municipalite et une annee.</div>
          )}
        </section>

        <section className="module-card module-form-card">
          <div className="module-card-header">
            <div>
              <p className="module-stat-label">Parametres</p>
              <h3>Lancer ou consulter un calcul</h3>
            </div>
            <button type="button" className="module-secondary-button" onClick={() => loadResults()}>
              <RefreshCcw className="w-4 h-4" />
              Actualiser
            </button>
          </div>

          <div className="module-form-grid">
            <label className="module-field">
              <span>Municipalite</span>
              <select
                value={municipalityId}
                onChange={(event) => setMunicipalityId(event.target.value)}
                className="module-input"
              >
                {municipalities.map((municipality) => (
                  <option key={municipality.id} value={municipality.id}>
                    {municipality.name_fr} {municipality.municipality_code ? `(${municipality.municipality_code})` : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="module-field">
              <span>Annee</span>
              <select
                value={year}
                onChange={(event) => setYear(Number(event.target.value))}
                className="module-input"
              >
                {years.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <button type="button" className="module-primary-button" onClick={runCalculation} disabled={isCalculating}>
            {isCalculating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            Lancer le calcul
          </button>
        </section>

        <section className="module-card">
          <div className="module-card-header">
            <div>
              <p className="module-stat-label">{selectedMunicipality?.name_fr ?? "Resultats"}</p>
              <h3>Resultats enregistres dans sdg_results</h3>
            </div>
            <div className="results-view-toggle">
              <button
                type="button"
                className={viewMode === "chart" ? "active" : ""}
                onClick={() => setViewMode("chart")}
              >
                <RadarIcon className="w-4 h-4" />
                Graphique
              </button>
              <button
                type="button"
                className={viewMode === "table" ? "active" : ""}
                onClick={() => setViewMode("table")}
              >
                <Table2 className="w-4 h-4" />
                Tableau
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="module-empty-state">Chargement...</div>
          ) : viewMode === "chart" ? (
            <SDGRadarChart results={results} />
          ) : (
            <div className="module-table-wrap">
              <table className="module-table">
                <thead>
                  <tr>
                    <th>ODD</th>
                    <th>Positif</th>
                    <th>Negatif</th>
                    <th>Net</th>
                    <th>% budget</th>
                    <th>Score</th>
                    <th>Calcul</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((result) => (
                    <tr key={result.id}>
                      <td>
                        <p className="table-main-text">ODD {result.sdgs?.number}</p>
                        <p className="table-sub-text">{result.sdgs?.title_fr}</p>
                      </td>
                      <td>{formatter.format(Number(result.total_positive_amount))}</td>
                      <td>{formatter.format(Number(result.total_negative_amount))}</td>
                      <td>{formatter.format(Number(result.net_amount))}</td>
                      <td>{Number(result.percentage_of_budget).toFixed(2)}%</td>
                      <td>
                        <span className="score-chip">{Number(result.score).toFixed(1)}%</span>
                      </td>
                      <td>{new Date(result.calculated_at).toLocaleString("fr-FR")}</td>
                    </tr>
                  ))}
                  {!results.length && (
                    <tr>
                      <td colSpan={7}>
                        <div className="module-empty-state">
                          Aucun resultat. Lancez un calcul apres avoir importe un budget et configure le mapping.
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="module-card">
          <div className="module-card-header">
            <div>
              <p className="module-stat-label">Historique</p>
              <h3>Derniers calculs lances</h3>
            </div>
            <History className="w-5 h-5 text-slate-400" />
          </div>

          <div className="module-table-wrap">
            <table className="module-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Utilisateur</th>
                  <th>Statut</th>
                  <th>Lignes</th>
                  <th>Mappees</th>
                  <th>Budget</th>
                  <th>Methode</th>
                </tr>
              </thead>
              <tbody>
                {calculationLogs.map((log) => (
                  <tr key={log.id}>
                    <td>{new Date(log.completed_at ?? log.started_at).toLocaleString("fr-FR")}</td>
                    <td>{log.user_profiles?.full_name ?? "-"}</td>
                    <td><span className={`status-chip ${log.status}`}>{log.status}</span></td>
                    <td>{formatter.format(log.total_lines_processed)}</td>
                    <td>{formatter.format(log.total_lines_mapped)}</td>
                    <td>{formatter.format(Number(log.total_budget_amount))} TND</td>
                    <td>{log.calculation_method}</td>
                  </tr>
                ))}
                {!calculationLogs.length && (
                  <tr>
                    <td colSpan={7}>
                      <div className="module-empty-state">Aucun calcul lance pour cette selection.</div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}

function QualityItem({
  icon,
  label,
  value,
  tone = "good",
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  tone?: "good" | "warn" | "bad";
}) {
  return (
    <article className={`quality-item ${tone}`}>
      <div className="quality-item-icon">{icon}</div>
      <div>
        <p>{label}</p>
        <strong>{formatter.format(value)}</strong>
      </div>
    </article>
  );
}

function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <article className="module-stat-card">
      <BarChart3 className="w-6 h-6" />
      <div>
        <p className="module-stat-label">{title}</p>
        <strong>{value}</strong>
      </div>
    </article>
  );
}
