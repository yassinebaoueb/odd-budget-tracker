"use client";

import DashboardShell from "@/components/layout/DashboardShell";
import { PageTransition } from "@/components/ui/PageTransition";
import { AnimatedCard } from "@/components/ui/AnimatedCard";
import { Eye, Info, Scale, Trophy } from "lucide-react";
import { motion } from "framer-motion";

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
      <PageTransition className="module-stack">
        <section className="module-hero">
          <div>
            <p className="module-stat-label">Transparence locale</p>
            <h2 className="module-hero-title">Lire le budget municipal sans complexite</h2>
            <p className="module-hero-text">
              Cette interface publique montre comment les budgets publies sont orientes vers les
              Objectifs de Developpement Durable.
            </p>
          </div>
          <AnimatedCard delay={0.1} className="flex flex-col items-center justify-center p-6 bg-white min-w-[200px]" noHover>
            <Eye className="w-8 h-8 text-[#005596] mb-2" />
            <span className="text-xl font-bold text-slate-900 tracking-tight">Public</span>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">Consultation</span>
          </AnimatedCard>
        </section>

        <section className="dashboard-grid">
          <AnimatedCard delay={0.2} className="module-panel" noHover>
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
          </AnimatedCard>

          <AnimatedCard delay={0.3} className="module-panel" noHover>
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
          </AnimatedCard>
        </section>

        <AnimatedCard delay={0.4} className="module-panel" noHover>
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
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${value * 2}%` }}
                    transition={{ duration: 1, delay: 0.4 }}
                    className="evolution-bar"
                  />
                </div>
                <span>{publicResults[index].municipality}</span>
              </div>
            ))}
          </div>
        </AnimatedCard>
      </PageTransition>
    </DashboardShell>
  );
}
