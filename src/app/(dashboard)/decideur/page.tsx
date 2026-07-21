"use client";

import DashboardShell from "@/components/layout/DashboardShell";
import { PageTransition } from "@/components/ui/PageTransition";
import { AnimatedCard } from "@/components/ui/AnimatedCard";
import { AnimatedKPI } from "@/components/ui/AnimatedKPI";
import { AlertTriangle, Building2, LineChart, Target, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

const priorities = [
  { label: "ODD 11", title: "Villes durables", value: "28%", status: "Priorite forte" },
  { label: "ODD 6", title: "Eau et assainissement", value: "14%", status: "Stable" },
  { label: "ODD 13", title: "Climat", value: "6%", status: "A renforcer" },
];

export default function DecisionMakerPage() {
  return (
    <DashboardShell
      active="decision-home"
      title="Espace decideur local"
      subtitle="Lecture strategique des priorites budgetaires de votre municipalite"
      role="decision_maker"
    >
      <PageTransition className="module-stack">
        <section className="module-hero">
          <div>
            <p className="module-stat-label">Aide a la decision</p>
            <h2 className="module-hero-title">Comprendre les priorites ODD de la commune</h2>
            <p className="module-hero-text">
              Cette interface resume les scores, les tendances et les points faibles pour orienter
              les arbitrages budgetaires locaux.
            </p>
          </div>
          <AnimatedKPI
            title="Score ODD global"
            value={42}
            suffix="%"
            icon={<TrendingUp className="w-5 h-5" />}
            trend="up"
            trendValue="+3%"
          />
        </section>

        <section className="dashboard-grid">
          <AnimatedCard delay={0.2} className="module-panel" noHover>
            <div className="module-panel-header">
              <div>
                <p className="module-stat-label">Municipalite suivie</p>
                <h3>Municipalite de Tunis</h3>
              </div>
              <Building2 className="w-5 h-5 text-[#005596]" />
            </div>
            <p className="module-hero-text">
              Engagement fort envers les infrastructures urbaines, la proprete et les services de
              proximite. Les axes climat et energie durable restent a consolider.
            </p>
          </AnimatedCard>

          <AnimatedCard delay={0.3} className="module-panel" noHover>
            <div className="module-panel-header">
              <div>
                <p className="module-stat-label">Point d'attention</p>
                <h3>ODD faibles</h3>
              </div>
              <AlertTriangle className="w-5 h-5 text-amber-500" />
            </div>
            <p className="module-hero-text">
              Les depenses liees au climat, a l'energie propre et a l'inclusion sociale sont encore
              limitees dans la structure budgetaire analysee.
            </p>
          </AnimatedCard>
        </section>

        <AnimatedCard delay={0.4} className="module-panel" noHover>
          <div className="module-panel-header">
            <div>
              <p className="module-stat-label">Priorites budgetaires</p>
              <h3>ODD principaux et tendances</h3>
            </div>
            <Target className="w-5 h-5 text-[#005596]" />
          </div>
          <div className="module-table-wrap">
            <table className="module-table">
              <thead>
                <tr>
                  <th>ODD</th>
                  <th>Objectif</th>
                  <th>Part budgetaire</th>
                  <th>Lecture</th>
                </tr>
              </thead>
              <tbody>
                {priorities.map((priority) => (
                  <tr key={priority.label}>
                    <td>{priority.label}</td>
                    <td>{priority.title}</td>
                    <td>{priority.value}</td>
                    <td>{priority.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AnimatedCard>

        <AnimatedCard delay={0.5} className="module-panel" noHover>
          <div className="module-panel-header">
            <div>
              <p className="module-stat-label">Evolution</p>
              <h3>Progression annuelle</h3>
            </div>
            <LineChart className="w-5 h-5 text-[#005596]" />
          </div>
          <div className="dashboard-evolution">
            {[18, 22, 29, 34, 39, 42].map((value, index) => (
              <div key={index} className="evolution-item">
                <div className="evolution-bar-track">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${value * 2}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="evolution-bar"
                  />
                </div>
                <span>{2020 + index}</span>
              </div>
            ))}
          </div>
        </AnimatedCard>
      </PageTransition>
    </DashboardShell>
  );
}
