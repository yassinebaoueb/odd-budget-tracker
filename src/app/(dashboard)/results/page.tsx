"use client";

import DashboardShell from "@/components/layout/DashboardShell";
import { createClient } from "@/lib/supabase/client";
import { BarChart3, Calculator, Loader2, Play, RefreshCcw } from "lucide-react";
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

const formatter = new Intl.NumberFormat("fr-FR");

export default function ResultsPage() {
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [years, setYears] = useState<number[]>([]);
  const [municipalityId, setMunicipalityId] = useState("");
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [results, setResults] = useState<ResultRow[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCalculating, setIsCalculating] = useState(false);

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

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (!isLoading) loadResults();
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
          </div>

          {isLoading ? (
            <div className="module-empty-state">Chargement...</div>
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
      </div>
    </DashboardShell>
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
