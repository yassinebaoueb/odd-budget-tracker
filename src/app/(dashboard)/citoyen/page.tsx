import DashboardShell from "@/components/layout/DashboardShell";
import { Eye, Info, Scale, Trophy } from "lucide-react";

const publicResults = [
  { municipality: "Tunis", score: "42%", top: "ODD 11", note: "Forte orientation urbaine" },
  { municipality: "Sousse", score: "36%", top: "ODD 6", note: "Services publics stables" },
  { municipality: "Sfax", score: "31%", top: "ODD 11", note: "Infrastructure prioritaire" },
];

export default function CitizenPage() {
  return (
    <DashboardShell
      active="citizen-home"
      title="Espace citoyen"
      subtitle="Consultation publique simple des engagements budgetaires ODD"
      role="reader"
    >
      <div className="module-stack">
        <section className="module-hero">
          <div>
            <p className="module-stat-label">Transparence locale</p>
            <h2 className="module-hero-title">Lire le budget municipal sans complexite</h2>
            <p className="module-hero-text">
              Cette interface publique montre comment les budgets publies sont orientes vers les
              Objectifs de Developpement Durable.
            </p>
          </div>
          <div className="module-stat-card">
            <Eye className="w-7 h-7 text-[#005596]" />
            <span className="module-stat-value">Public</span>
            <span className="module-stat-label">Consultation</span>
          </div>
        </section>

        <section className="dashboard-grid">
          <article className="module-card module-panel">
            <div className="module-panel-header">
              <div>
                <p className="module-stat-label">Classement simplifie</p>
                <h3>Municipalites publiees</h3>
              </div>
              <Trophy className="w-5 h-5 text-[#005596]" />
            </div>
            <div className="module-table-wrap">
              <table className="module-table">
                <thead>
                  <tr>
                    <th>Commune</th>
                    <th>Score</th>
                    <th>ODD principal</th>
                    <th>Lecture</th>
                  </tr>
                </thead>
                <tbody>
                  {publicResults.map((result) => (
                    <tr key={result.municipality}>
                      <td>{result.municipality}</td>
                      <td>{result.score}</td>
                      <td>{result.top}</td>
                      <td>{result.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="module-card module-panel">
            <div className="module-panel-header">
              <div>
                <p className="module-stat-label">Methode</p>
                <h3>Ce que mesure le score</h3>
              </div>
              <Info className="w-5 h-5 text-[#005596]" />
            </div>
            <p className="module-hero-text">
              Le score mesure l'orientation budgetaire vers les ODD. Il ne prouve pas directement
              l'impact reel sur le terrain.
            </p>
          </article>
        </section>

        <section className="module-card module-panel">
          <div className="module-panel-header">
            <div>
              <p className="module-stat-label">Comparaison citoyenne</p>
              <h3>Lecture rapide</h3>
            </div>
            <Scale className="w-5 h-5 text-[#005596]" />
          </div>
          <div className="dashboard-evolution">
            {[42, 36, 31].map((value, index) => (
              <div key={index} className="evolution-item">
                <div className="evolution-bar-track">
                  <div className="evolution-bar" style={{ height: `${value * 2}%` }} />
                </div>
                <span>{publicResults[index].municipality}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
