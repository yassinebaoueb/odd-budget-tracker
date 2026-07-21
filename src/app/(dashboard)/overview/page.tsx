"use client";

import DashboardShell from "@/components/layout/DashboardShell";
import { createClient } from "@/lib/supabase/client";
import type { AppRole } from "@/lib/roles";
import { BarChart3, Building2, CircleDollarSign, Target, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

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
    const totalBudget = Math.max(...filteredResults.map((result) => Number(result.total_budget)), 0);
    const netAmount = filteredResults.reduce((total, result) => total + Number(result.net_amount), 0);
    const averageScore = filteredResults.length
      ? Math.round(filteredResults.reduce((total, result) => total + Number(result.score), 0) / filteredResults.length)
      : 0;
    const municipalitiesCovered = new Set(filteredResults.map((result) => result.municipality_id)).size;

    return { totalBudget, netAmount, averageScore, municipalitiesCovered };
  }, [filteredResults]);

  const topSdgs = useMemo(() => {
    const bySdg = new Map<number, { label: string; amount: number; score: number; count: number }>();
    filteredResults.forEach((result) => {
      const current = bySdg.get(result.sdg_id) ?? {
        label: `ODD ${result.sdgs?.number ?? result.sdg_id} - ${result.sdgs?.title_fr ?? ""}`,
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
    const byMunicipality = new Map<string, { name: string; budget: number; score: number; count: number }>();
    filteredResults.forEach((result) => {
      const current = byMunicipality.get(result.municipality_id) ?? {
        name: result.municipalities?.name_fr ?? "Municipalite",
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
            "municipality_id, year, sdg_id, net_amount, total_budget, percentage_of_budget, score, sdgs(number, title_fr, color_hex), municipalities(name_fr, governorates(name_fr))"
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
      title="Tableau de bord ODD"
      subtitle="Suivi, comparaison et visualisation des engagements budgetaires"
      role={role}
    >
      <div className="module-stack">
        <section className="module-hero">
          <div>
            <p className="module-stat-label">Analyse budgetaire ODD</p>
            <h2 className="module-hero-title">Vue globale des engagements municipaux</h2>
            <p className="module-hero-text">
              Les indicateurs sont alimentes par les resultats calcules et enregistres dans Supabase.
            </p>
          </div>
          <div className="module-hero-mark">
            <BarChart3 className="w-8 h-8" />
          </div>
        </section>

        <section className="module-card module-form-card">
          <div className="module-form-grid">
            <label className="module-field">
              <span>Municipalite</span>
              <select
                value={selectedMunicipality}
                onChange={(event) => setSelectedMunicipality(event.target.value)}
                className="module-input"
              >
                <option value="Toutes">Toutes</option>
                {municipalities.map((municipality) => (
                  <option key={municipality.id} value={municipality.id}>
                    {municipality.name_fr}
                  </option>
                ))}
              </select>
            </label>
            <label className="module-field">
              <span>Annee</span>
              <select
                value={selectedYear}
                onChange={(event) => setSelectedYear(event.target.value)}
                className="module-input"
              >
                <option value="Toutes">Toutes</option>
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <div className="module-stats-grid">
          <StatCard title="Budget analyse" value={`${formatter.format(summary.totalBudget)} TND`} icon={<CircleDollarSign className="w-6 h-6" />} />
          <StatCard title="Contribution nette" value={`${formatter.format(summary.netAmount)} TND`} icon={<TrendingUp className="w-6 h-6" />} />
          <StatCard title="Score moyen" value={`${summary.averageScore}%`} icon={<Target className="w-6 h-6" />} />
          <StatCard title="Communes couvertes" value={summary.municipalitiesCovered.toString()} icon={<Building2 className="w-6 h-6" />} />
        </div>

        <section className="module-card">
          <div className="module-card-header">
            <div>
              <p className="module-stat-label">Repartition ODD</p>
              <h3>ODD les plus finances</h3>
            </div>
          </div>
          {isLoading ? (
            <div className="module-empty-state">Chargement...</div>
          ) : topSdgs.length ? (
            <div className="space-y-3">
              {topSdgs.map((item) => (
                <div key={item.label} className="dashboard-alert-row">
                  <div>
                    <p className="table-main-text">{item.label}</p>
                    <p className="table-sub-text">Score moyen {item.score.toFixed(1)}%</p>
                  </div>
                  <strong>{formatter.format(item.amount)} TND</strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="module-empty-state">Aucun resultat calcule. Lancez un calcul depuis le module Calculs.</div>
          )}
        </section>

        <section className="module-card">
          <div className="module-card-header">
            <div>
              <p className="module-stat-label">Comparaison</p>
              <h3>Scores par commune</h3>
            </div>
          </div>
          <div className="module-table-wrap">
            <table className="module-table">
              <thead>
                <tr>
                  <th>Commune</th>
                  <th>Budget</th>
                  <th>Score moyen</th>
                  <th>Tendance</th>
                </tr>
              </thead>
              <tbody>
                {municipalityScores.map((item) => (
                  <tr key={item.name}>
                    <td>{item.name}</td>
                    <td>{formatter.format(item.budget)} TND</td>
                    <td><span className="score-chip">{item.score}%</span></td>
                    <td>{item.score >= summary.averageScore ? <TrendingUp className="w-4 h-4 text-green-600" /> : <TrendingDown className="w-4 h-4 text-red-600" />}</td>
                  </tr>
                ))}
                {!municipalityScores.length && (
                  <tr>
                    <td colSpan={4}>
                      <div className="module-empty-state">Aucune commune a comparer.</div>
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

function StatCard({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) {
  return (
    <article className="module-stat-card">
      {icon}
      <div>
        <p className="module-stat-label">{title}</p>
        <strong>{value}</strong>
      </div>
    </article>
  );
}
