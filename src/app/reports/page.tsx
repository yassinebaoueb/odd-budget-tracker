"use client";

import DashboardShell from "@/components/layout/DashboardShell";
import {
  BarChart3,
  Building2,
  Download,
  FileDown,
  FileSpreadsheet,
  Printer,
  RefreshCcw,
} from "lucide-react";
import { useMemo, useState } from "react";

type ReportType = "Synthese communale" | "Comparaison communes";

type ReportMunicipality = {
  name: string;
  governorate: string;
  year: string;
  budget: number;
  score: number;
  topSdg: string;
  weakSdg: string;
};

const reportMunicipalities: ReportMunicipality[] = [
  {
    name: "Municipalite de Tunis",
    governorate: "Tunis",
    year: "2025",
    budget: 1600000,
    score: 42,
    topSdg: "ODD 11 - Villes durables",
    weakSdg: "ODD 7 - Energie propre",
  },
  {
    name: "Municipalite de Sousse",
    governorate: "Sousse",
    year: "2025",
    budget: 940000,
    score: 36,
    topSdg: "ODD 6 - Eau et assainissement",
    weakSdg: "ODD 13 - Climat",
  },
  {
    name: "Municipalite de Sfax",
    governorate: "Sfax",
    year: "2025",
    budget: 1110000,
    score: 31,
    topSdg: "ODD 11 - Villes durables",
    weakSdg: "ODD 4 - Education",
  },
  {
    name: "Municipalite de Bizerte",
    governorate: "Bizerte",
    year: "2024",
    budget: 680000,
    score: 26,
    topSdg: "ODD 12 - Consommation responsable",
    weakSdg: "ODD 7 - Energie propre",
  },
];

const reportTypes: ReportType[] = ["Synthese communale", "Comparaison communes"];
const years = ["2025", "2024", "2023", "2022"];
const formatter = new Intl.NumberFormat("fr-FR");

export default function ReportsPage() {
  const [reportType, setReportType] = useState<ReportType>("Synthese communale");
  const [municipality, setMunicipality] = useState("Municipalite de Tunis");
  const [year, setYear] = useState("2025");

  const reportRows = useMemo(() => {
    if (reportType === "Comparaison communes") {
      return reportMunicipalities.filter((item) => item.year === year);
    }

    return reportMunicipalities.filter(
      (item) => item.name === municipality && item.year === year
    );
  }, [municipality, reportType, year]);

  const totalBudget = reportRows.reduce((total, item) => total + item.budget, 0);
  const averageScore = reportRows.length
    ? Math.round(reportRows.reduce((total, item) => total + item.score, 0) / reportRows.length)
    : 0;

  const exportCsv = () => {
    const header = [
      "Municipalite",
      "Gouvernorat",
      "Annee",
      "Budget analyse",
      "Score ODD",
      "Top ODD",
      "ODD faible",
    ];
    const rows = reportRows.map((item) => [
      item.name,
      item.governorate,
      item.year,
      String(item.budget),
      `${item.score}%`,
      item.topSdg,
      item.weakSdg,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = reportType === "Comparaison communes" ? "rapport-comparatif.csv" : "fiche-commune.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const printReport = () => {
    window.print();
  };

  const resetFilters = () => {
    setReportType("Synthese communale");
    setMunicipality("Municipalite de Tunis");
    setYear("2025");
  };

  return (
    <DashboardShell
      active="reports"
      title="Export des rapports"
      subtitle="Module 8 - PDF, Excel et fiches synthetiques"
      badge="Analyste"
    >
      <div className="module-stack">
        <section className="module-hero reports-no-print">
          <div>
            <p className="module-stat-label">Generation de rapports</p>
            <h2 className="module-hero-title">Rapports communaux et comparatifs</h2>
            <p className="module-hero-text">
              Preparez une fiche synthetique par commune ou un rapport comparatif entre
              communes, puis exportez les donnees en CSV ou imprimez en PDF.
            </p>
          </div>
          <div className="module-hero-mark">
            <FileDown className="w-8 h-8" />
          </div>
        </section>

        <div className="module-stats-grid reports-no-print">
          <StatCard
            title="Rapports generes"
            value="12"
            icon={<FileDown className="w-6 h-6" />}
          />
          <StatCard
            title="Communes incluses"
            value={reportRows.length.toString()}
            icon={<Building2 className="w-6 h-6" />}
          />
          <StatCard
            title="Score moyen"
            value={`${averageScore}%`}
            icon={<BarChart3 className="w-6 h-6" />}
          />
        </div>

        <div className="reports-grid">
          <section className="module-card module-form-card reports-no-print">
            <div className="module-form-intro">
              <div className="module-form-icon">
                <FileDown className="w-5 h-5" />
              </div>
              <div>
                <h2 className="module-card-title">Parametres du rapport</h2>
                <p className="module-card-subtitle">Choisir le type, la commune et l'annee.</p>
              </div>
            </div>

            <div className="module-form">
              <Field label="Type de rapport">
                <select
                  value={reportType}
                  onChange={(event) => setReportType(event.target.value as ReportType)}
                  className="module-control"
                >
                  {reportTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Municipalite">
                <select
                  value={municipality}
                  onChange={(event) => setMunicipality(event.target.value)}
                  className="module-control"
                  disabled={reportType === "Comparaison communes"}
                >
                  {reportMunicipalities.map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Annee">
                <select
                  value={year}
                  onChange={(event) => setYear(event.target.value)}
                  className="module-control"
                >
                  {years.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </Field>

              <button type="button" className="module-primary-button" onClick={printReport}>
                <Printer className="w-4 h-4" />
                Imprimer / PDF
              </button>
              <button type="button" className="module-secondary-button" onClick={exportCsv}>
                <FileSpreadsheet className="w-4 h-4" />
                Export CSV
              </button>
              <button type="button" className="module-secondary-button" onClick={resetFilters}>
                <RefreshCcw className="w-4 h-4" />
                Reinitialiser
              </button>
            </div>
          </section>

          <section className="module-card report-preview" id="report-preview">
            <div className="report-document">
              <div className="report-header">
                <div>
                  <p className="module-stat-label">ODD Budget Tracker</p>
                  <h2>{reportType}</h2>
                  <p>
                    Exercice {year} - Rapport genere localement pour la phase de
                    prototypage.
                  </p>
                </div>
                <img src="/logo.png" alt="BUDGET" />
              </div>

              <div className="report-summary-grid">
                <ReportSummary label="Budget analyse" value={`${formatter.format(totalBudget)} TND`} />
                <ReportSummary label="Score moyen" value={`${averageScore}%`} />
                <ReportSummary label="Communes" value={reportRows.length.toString()} />
              </div>

              <div className="module-table-wrap">
                <table className="module-table">
                  <thead>
                    <tr>
                      <th>Municipalite</th>
                      <th>Gouvernorat</th>
                      <th>Budget</th>
                      <th>Score</th>
                      <th>Top ODD</th>
                      <th>ODD faible</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportRows.map((item) => (
                      <tr key={`${item.name}-${item.year}`}>
                        <td>
                          <p className="table-main-text">{item.name}</p>
                          <p className="table-muted-text">Exercice {item.year}</p>
                        </td>
                        <td>{item.governorate}</td>
                        <td>{formatter.format(item.budget)} TND</td>
                        <td>
                          <span className="status-chip active">{item.score}%</span>
                        </td>
                        <td>{item.topSdg}</td>
                        <td>{item.weakSdg}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="report-insight">
                <Download className="w-5 h-5" />
                <p>
                  Ce rapport mesure l'orientation budgetaire envers les ODD. Il ne
                  remplace pas une evaluation d'impact reel sur le terrain, mais il
                  fournit une base de transparence et de comparaison entre communes.
                </p>
              </div>
            </div>
          </section>
        </div>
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

function ReportSummary({ label, value }: { label: string; value: string }) {
  return (
    <div className="report-summary-card">
      <p>{label}</p>
      <strong>{value}</strong>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="module-field-label">{label}</span>
      {children}
    </label>
  );
}
