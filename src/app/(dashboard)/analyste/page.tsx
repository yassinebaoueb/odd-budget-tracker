import Link from "next/link";
import DashboardShell from "@/components/layout/DashboardShell";
import { BarChart3, Calculator, FileDown, FileSpreadsheet, TableProperties } from "lucide-react";

const analystCards = [
  {
    title: "Analyse ODD detaillee",
    text: "Comparer les municipalites, annees et objectifs avec une lecture technique des contributions.",
    href: "/overview",
    icon: BarChart3,
  },
  {
    title: "Import budgetaire",
    text: "Importer un fichier Excel, verifier la preview et valider les lignes budgetaires.",
    href: "/imports",
    icon: FileSpreadsheet,
  },
  {
    title: "Calculs ODD",
    text: "Lancer une analyse et verifier les scores enregistres par commune et par annee.",
    href: "/results",
    icon: Calculator,
  },
  {
    title: "Exports analytiques",
    text: "Produire des fiches communales, rapports comparatifs et exports exploitables.",
    href: "/reports",
    icon: FileDown,
  },
  {
    title: "Lecture methodologique",
    text: "Consulter les regles de calcul, coefficients, signes et justifications de mapping.",
    href: "/sdg-mapping",
    icon: TableProperties,
  },
];

export default function AnalystHomePage() {
  return (
    <DashboardShell
      active="analyst-home"
      title="Espace analyste"
      subtitle="Analyse avancee, controle des resultats et generation de rapports"
      role="analyst"
    >
      <div className="module-stack">
        <section className="module-hero">
          <div>
            <p className="module-stat-label">Exploitation des donnees</p>
            <h2 className="module-hero-title">Transformer les budgets en lecture analytique</h2>
            <p className="module-hero-text">
              L'analyste consulte les resultats valides, repere les ecarts et prepare les rapports
              pour les communes et les decideurs.
            </p>
          </div>
        </section>

        <section className="role-card-grid">
          {analystCards.map((card) => {
            const Icon = card.icon;

            return (
              <Link key={card.title} href={card.href} className="module-card role-card">
                <Icon className="w-6 h-6 text-[#005596]" />
                <h3>{card.title}</h3>
                <p>{card.text}</p>
              </Link>
            );
          })}
        </section>
      </div>
    </DashboardShell>
  );
}
