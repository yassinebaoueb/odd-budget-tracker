"use client";

import DashboardShell from "@/components/layout/DashboardShell";
import { createClient } from "@/lib/supabase/client";
import type { AppRole } from "@/lib/roles";
import { BarChart3, Building2, Download, FileDown, Printer, RefreshCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

type ReportType = "Synthese communale" | "Comparaison communes";
type Municipality = { id: string; name_fr: string; governorates?: { name_fr: string } | null };
type ResultRow = {
  municipality_id: string;
  year: number;
  net_amount: number;
  total_budget: number;
  score: number;
  sdgs?: { number: number; title_fr: string } | null;
  municipalities?: { name_fr: string; governorates?: { name_fr: string } | null } | null;
};

const reportTypes: ReportType[] = ["Synthese communale", "Comparaison communes"];
const formatter = new Intl.NumberFormat("fr-FR");

export default function ReportsPage() {
  const [reportType, setReportType] = useState<ReportType>("Synthese communale");
  const [municipalityId, setMunicipalityId] = useState("");
  const [year, setYear] = useState("Toutes");
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [results, setResults] = useState<ResultRow[]>([]);
  const [role, setRole] = useState<AppRole>("reader");
  const [isLoading, setIsLoading] = useState(true);

  const years = useMemo(() => {
    return Array.from(new Set(results.map((item) => item.year))).sort((a, b) => b - a);
  }, [results]);

  const reportRows = useMemo(() => {
    return results.filter((item) => {
      const matchesYear = year === "Toutes" || item.year === Number(year);
      const matchesMunicipality =
        reportType === "Comparaison communes" || !municipalityId || item.municipality_id === municipalityId;
      return matchesYear && matchesMunicipality;
    });
  }, [municipalityId, reportType, results, year]);

  const totalBudget = Math.max(...reportRows.map((item) => Number(item.total_budget)), 0);
  const averageScore = reportRows.length
    ? Math.round(reportRows.reduce((total, item) => total + Number(item.score), 0) / reportRows.length)
    : 0;

  const topSdg = [...reportRows].sort((a, b) => Number(b.net_amount) - Number(a.net_amount))[0];
  const weakSdg = [...reportRows].sort((a, b) => Number(a.net_amount) - Number(b.net_amount))[0];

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
          "municipality_id, year, net_amount, total_budget, score, sdgs(number, title_fr), municipalities(name_fr, governorates(name_fr))"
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
    setMunicipalityId(nextMunicipalities[0]?.id ?? "");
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
      "Contribution nette",
      "Budget analyse",
      "Score",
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
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = reportType === "Comparaison communes" ? "rapport-comparatif.csv" : "fiche-commune.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardShell
      active="reports"
      title="Export des rapports"
      subtitle="PDF, CSV et fiches synthetiques alimentees par Supabase"
      role={role}
    >
      <div className="module-stack">
        <section className="module-hero reports-no-print">
          <div>
            <p className="module-stat-label">Generation de rapports</p>
            <h2 className="module-hero-title">Rapports communaux et comparatifs</h2>
            <p className="module-hero-text">
              Les exports reprennent les resultats calcules dans sdg_results.
            </p>
          </div>
          <div className="module-hero-mark">
            <FileDown className="w-8 h-8" />
          </div>
        </section>

        <div className="module-stats-grid reports-no-print">
          <StatCard title="Lignes rapport" value={reportRows.length.toString()} icon={<FileDown className="w-6 h-6" />} />
          <StatCard title="Communes" value={new Set(reportRows.map((row) => row.municipality_id)).size.toString()} icon={<Building2 className="w-6 h-6" />} />
          <StatCard title="Score moyen" value={`${averageScore}%`} icon={<BarChart3 className="w-6 h-6" />} />
          <StatCard title="Budget" value={`${formatter.format(totalBudget)} TND`} icon={<Download className="w-6 h-6" />} />
        </div>

        <section className="module-card module-form-card reports-no-print">
          <div className="module-card-header">
            <div>
              <p className="module-stat-label">Filtres</p>
              <h3>Configurer le rapport</h3>
            </div>
            <button type="button" className="module-secondary-button" onClick={loadData}>
              <RefreshCcw className="w-4 h-4" />
              Actualiser
            </button>
          </div>

          <div className="module-form-grid">
            <label className="module-field">
              <span>Type</span>
              <select value={reportType} onChange={(event) => setReportType(event.target.value as ReportType)} className="module-input">
                {reportTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <label className="module-field">
              <span>Municipalite</span>
              <select
                value={municipalityId}
                onChange={(event) => setMunicipalityId(event.target.value)}
                disabled={reportType === "Comparaison communes"}
                className="module-input"
              >
                {municipalities.map((municipality) => (
                  <option key={municipality.id} value={municipality.id}>
                    {municipality.name_fr}
                  </option>
                ))}
              </select>
            </label>
            <label className="module-field">
              <span>Annee</span>
              <select value={year} onChange={(event) => setYear(event.target.value)} className="module-input">
                <option value="Toutes">Toutes</option>
                {years.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex gap-3 flex-wrap">
            <button type="button" className="module-primary-button" onClick={() => window.print()}>
              <Printer className="w-4 h-4" />
              Imprimer PDF
            </button>
            <button type="button" className="module-secondary-button" onClick={exportCsv}>
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </section>

        <section className="module-card report-print-area">
          <div className="module-card-header">
            <div>
              <p className="module-stat-label">{reportType}</p>
              <h3>Resultats ODD</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <MiniCard label="ODD le plus finance" value={topSdg ? `ODD ${topSdg.sdgs?.number} - ${topSdg.sdgs?.title_fr}` : "-"} />
            <MiniCard label="ODD le moins finance" value={weakSdg ? `ODD ${weakSdg.sdgs?.number} - ${weakSdg.sdgs?.title_fr}` : "-"} />
          </div>

          {isLoading ? (
            <div className="module-empty-state">Chargement...</div>
          ) : (
            <div className="module-table-wrap">
              <table className="module-table">
                <thead>
                  <tr>
                    <th>Commune</th>
                    <th>Annee</th>
                    <th>ODD</th>
                    <th>Contribution</th>
                    <th>Budget</th>
                    <th>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {reportRows.map((item, index) => (
                    <tr key={`${item.municipality_id}-${item.year}-${item.sdgs?.number}-${index}`}>
                      <td>
                        <p className="table-main-text">{item.municipalities?.name_fr}</p>
                        <p className="table-sub-text">{item.municipalities?.governorates?.name_fr}</p>
                      </td>
                      <td>{item.year}</td>
                      <td>ODD {item.sdgs?.number} - {item.sdgs?.title_fr}</td>
                      <td>{formatter.format(Number(item.net_amount))} TND</td>
                      <td>{formatter.format(Number(item.total_budget))} TND</td>
                      <td><span className="score-chip">{Number(item.score).toFixed(1)}%</span></td>
                    </tr>
                  ))}
                  {!reportRows.length && (
                    <tr>
                      <td colSpan={6}>
                        <div className="module-empty-state">Aucun resultat disponible pour ce rapport.</div>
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

function MiniCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <p className="module-stat-label">{label}</p>
      <strong className="text-slate-900">{value}</strong>
    </div>
  );
}
