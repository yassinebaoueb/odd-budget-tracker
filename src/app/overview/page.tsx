"use client";

import DashboardShell from "@/components/layout/DashboardShell";
import {
  BarChart3,
  Building2,
  CalendarDays,
  CircleDollarSign,
  LineChart,
  Target,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useMemo, useState } from "react";

type SdgResult = {
  sdg: string;
  title: string;
  amount: number;
  percentage: number;
  trend: "En hausse" | "Stable" | "En baisse";
};

type MunicipalityScore = {
  name: string;
  governorate: string;
  score: number;
  budget: number;
};

const sdgResults: SdgResult[] = [
  { sdg: "ODD 11", title: "Villes durables", amount: 450000, percentage: 28, trend: "En hausse" },
  { sdg: "ODD 6", title: "Eau et assainissement", amount: 220000, percentage: 14, trend: "Stable" },
  { sdg: "ODD 13", title: "Climat", amount: 90000, percentage: 6, trend: "Stable" },
  { sdg: "ODD 4", title: "Education", amount: 70000, percentage: 4, trend: "En baisse" },
  { sdg: "ODD 12", title: "Consommation responsable", amount: 62000, percentage: 3.8, trend: "En hausse" },
  { sdg: "ODD 7", title: "Energie propre", amount: 35000, percentage: 2.2, trend: "En baisse" },
];

const municipalityScores: MunicipalityScore[] = [
  { name: "Municipalite de Tunis", governorate: "Tunis", score: 42, budget: 1600000 },
  { name: "Municipalite de Sousse", governorate: "Sousse", score: 36, budget: 940000 },
  { name: "Municipalite de Sfax", governorate: "Sfax", score: 31, budget: 1110000 },
  { name: "Municipalite de Bizerte", governorate: "Bizerte", score: 26, budget: 680000 },
  { name: "Municipalite de Gabes", governorate: "Gabes", score: 21, budget: 520000 },
];

const yearlyEvolution = [
  { year: "2020", score: 18 },
  { year: "2021", score: 22 },
  { year: "2022", score: 29 },
  { year: "2023", score: 34 },
  { year: "2024", score: 39 },
  { year: "2025", score: 42 },
];

const municipalities = ["Toutes", ...municipalityScores.map((municipality) => municipality.name)];
const years = ["2025", "2024", "2023", "2022", "2021", "2020"];
const formatter = new Intl.NumberFormat("fr-FR");

export default function OverviewPage() {
  const [selectedMunicipality, setSelectedMunicipality] = useState("Toutes");
  const [selectedYear, setSelectedYear] = useState("2025");

  const filteredScores = useMemo(() => {
    if (selectedMunicipality === "Toutes") {
      return municipalityScores;
    }

    return municipalityScores.filter((score) => score.name === selectedMunicipality);
  }, [selectedMunicipality]);

  const totalBudget = filteredScores.reduce((total, score) => total + score.budget, 0);
  const averageScore = Math.round(
    filteredScores.reduce((total, score) => total + score.score, 0) / filteredScores.length
  );
  const topSdgs = [...sdgResults].sort((a, b) => b.amount - a.amount).slice(0, 4);
  const weakSdgs = [...sdgResults].sort((a, b) => a.amount - b.amount).slice(0, 3);

  return (
    <DashboardShell
      active="overview"
      title="Tableau de bord ODD"
      subtitle="Module 7 - Suivi, comparaison et visualisation des engagements budgetaires"
      badge="Analyste"
    >
      <div className="module-stack">
        <section className="module-hero">
          <div>
            <p className="module-stat-label">Analyse budgetaire ODD</p>
            <h2 className="module-hero-title">Vue globale des engagements municipaux</h2>
            <p className="module-hero-text">
              Ce tableau de bord synthétise les scores, les ODD les plus finances, les
              objectifs moins couverts et la comparaison entre municipalites.
            </p>
          </div>
          <div className="dashboard-filters">
            <select
              value={selectedMunicipality}
              onChange={(event) => setSelectedMunicipality(event.target.value)}
              className="module-control"
            >
              {municipalities.map((municipality) => (
                <option key={municipality} value={municipality}>
                  {municipality}
                </option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={(event) => setSelectedYear(event.target.value)}
              className="module-control"
            >
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </section>

        <div className="module-stats-grid">
          <StatCard
            title="Budget analyse"
            value={`${formatter.format(totalBudget)} TND`}
            icon={<CircleDollarSign className="w-6 h-6" />}
          />
          <StatCard
            title="Score global"
            value={`${averageScore}%`}
            icon={<Target className="w-6 h-6" />}
          />
          <StatCard
            title="Municipalites"
            value={filteredScores.length.toString()}
            icon={<Building2 className="w-6 h-6" />}
          />
        </div>

        <div className="dashboard-grid">
          <section className="module-card dashboard-panel">
            <div className="module-card-header">
              <div>
                <h2 className="module-card-title">Top ODD finances</h2>
                <p className="module-card-subtitle">Repartition par montant associe</p>
              </div>
              <BarChart3 className="w-5 h-5 text-[#005596]" />
            </div>
            <div className="dashboard-list">
              {topSdgs.map((item) => (
                <SdgBar key={item.sdg} item={item} />
              ))}
            </div>
          </section>

          <section className="module-card dashboard-panel">
            <div className="module-card-header">
              <div>
                <h2 className="module-card-title">Score par municipalite</h2>
                <p className="module-card-subtitle">Classement comparatif</p>
              </div>
              <Target className="w-5 h-5 text-[#005596]" />
            </div>
            <div className="dashboard-list">
              {filteredScores.map((municipality) => (
                <MunicipalityRank key={municipality.name} item={municipality} />
              ))}
            </div>
          </section>

          <section className="module-card dashboard-panel">
            <div className="module-card-header">
              <div>
                <h2 className="module-card-title">Evolution annuelle</h2>
                <p className="module-card-subtitle">Score global sur plusieurs annees</p>
              </div>
              <LineChart className="w-5 h-5 text-[#005596]" />
            </div>
            <div className="dashboard-evolution">
              {yearlyEvolution.map((point) => (
                <div key={point.year} className="evolution-item">
                  <div className="evolution-bar-track">
                    <div className="evolution-bar" style={{ height: `${point.score * 2}%` }} />
                  </div>
                  <span>{point.year}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="module-card dashboard-panel">
            <div className="module-card-header">
              <div>
                <h2 className="module-card-title">ODD les moins finances</h2>
                <p className="module-card-subtitle">Points faibles a surveiller</p>
              </div>
              <TrendingDown className="w-5 h-5 text-red-500" />
            </div>
            <div className="dashboard-list">
              {weakSdgs.map((item) => (
                <div key={item.sdg} className="dashboard-alert-row">
                  <div>
                    <p className="table-main-text">{item.sdg} - {item.title}</p>
                    <p className="table-muted-text">{formatter.format(item.amount)} TND</p>
                  </div>
                  <span className="status-chip inactive">{item.percentage}%</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="module-card">
          <div className="module-card-header">
            <div>
              <h2 className="module-card-title">Lecture strategique</h2>
              <p className="module-card-subtitle">
                Resume automatique base sur les indicateurs de {selectedYear}
              </p>
            </div>
            <CalendarDays className="w-5 h-5 text-[#005596]" />
          </div>
          <div className="dashboard-insight">
            <TrendingUp className="w-5 h-5" />
            <p>
              Les donnees montrent une orientation forte vers l'ODD 11, principalement a
              travers les depenses d'infrastructure, d'amenagement urbain et de proprete.
              Les objectifs lies a l'energie durable et au climat restent moins finances
              et peuvent devenir des priorites dans les prochains budgets.
            </p>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="module-stat-card">
      <div className="module-stat-icon">{icon}</div>
      <div>
        <p className="module-stat-label">{title}</p>
        <p className="module-stat-value dashboard-stat-value">{value}</p>
      </div>
    </div>
  );
}

function SdgBar({ item }: { item: SdgResult }) {
  return (
    <div className="dashboard-bar-row">
      <div className="dashboard-row-heading">
        <div>
          <p className="table-main-text">{item.sdg} - {item.title}</p>
          <p className="table-muted-text">{formatter.format(item.amount)} TND</p>
        </div>
        <span className="status-chip active">{item.percentage}%</span>
      </div>
      <div className="dashboard-progress-track">
        <div className="dashboard-progress-fill" style={{ width: `${item.percentage * 3}%` }} />
      </div>
    </div>
  );
}

function MunicipalityRank({ item }: { item: MunicipalityScore }) {
  return (
    <div className="dashboard-bar-row">
      <div className="dashboard-row-heading">
        <div>
          <p className="table-main-text">{item.name}</p>
          <p className="table-muted-text">{item.governorate}</p>
        </div>
        <span className="code-chip">{item.score}%</span>
      </div>
      <div className="dashboard-progress-track">
        <div className="dashboard-progress-fill green" style={{ width: `${item.score}%` }} />
      </div>
    </div>
  );
}
