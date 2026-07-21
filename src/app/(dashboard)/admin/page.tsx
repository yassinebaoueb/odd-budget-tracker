import Link from "next/link";
import DashboardShell from "@/components/layout/DashboardShell";
import { Building2, Code2, FileSpreadsheet, LineChart, Link2, ShieldCheck } from "lucide-react";

const adminCards = [
  {
    title: "Municipalites",
    text: "Creer et maintenir la base des communes, gouvernorats, codes administratifs et annees disponibles.",
    href: "/municipalities",
    icon: Building2,
  },
  {
    title: "Donnees Excel",
    text: "Importer les budgets, verifier les lignes extraites, corriger les anomalies et valider les imports.",
    href: "/imports",
    icon: FileSpreadsheet,
  },
  {
    title: "Codes budgetaires",
    text: "Gerer les codes, categories, statuts et references utilisees pour le mapping ODD.",
    href: "/budget-codes",
    icon: Code2,
  },
  {
    title: "Mapping ODD",
    text: "Associer les codes budgetaires aux ODD avec signe, coefficient et justification.",
    href: "/sdg-mapping",
    icon: Link2,
  },
  {
    title: "Calculs et resultats",
    text: "Lancer les calculs reels et controler les scores enregistres.",
    href: "/results",
    icon: LineChart,
  },
];

export default function AdminHomePage() {
  return (
    <DashboardShell
      active="admin-home"
      title="Espace administrateur"
      subtitle="Gestion complete des donnees, des imports, des codes budgetaires et des validations ODD"
      role="admin"
    >
      <div className="module-stack">
        <section className="module-hero">
          <div>
            <p className="module-stat-label">Controle de la plateforme</p>
            <h2 className="module-hero-title">Construire la grille d'analyse ODD</h2>
            <p className="module-hero-text">
              L'administrateur prepare les donnees, configure les references et valide les resultats
              avant leur consultation par les autres profils.
            </p>
          </div>
          <div className="module-stat-card">
            <ShieldCheck className="w-7 h-7 text-[#005596]" />
            <span className="module-stat-value">Acces complet</span>
            <span className="module-stat-label">Administration</span>
          </div>
        </section>

        <section className="role-card-grid">
          {adminCards.map((card) => {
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
