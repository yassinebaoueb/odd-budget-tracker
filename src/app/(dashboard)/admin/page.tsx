import Link from "next/link";
import DashboardShell from "@/components/layout/DashboardShell";
import { PageTransition } from "@/components/ui/PageTransition";
import { AnimatedCard } from "@/components/ui/AnimatedCard";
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
      <PageTransition className="module-stack">
        <section className="module-hero">
          <div>
            <p className="module-stat-label">Controle de la plateforme</p>
            <h2 className="module-hero-title">Construire la grille d'analyse ODD</h2>
            <p className="module-hero-text">
              L'administrateur prepare les donnees, configure les references et valide les resultats
              avant leur consultation par les autres profils.
            </p>
          </div>
          <AnimatedCard delay={0.1} className="flex flex-col items-center justify-center p-6 bg-white min-w-[200px]" noHover>
            <ShieldCheck className="w-8 h-8 text-[#005596] mb-2" />
            <span className="text-xl font-bold text-slate-900 tracking-tight">Acces complet</span>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">Administration</span>
          </AnimatedCard>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {adminCards.map((card, index) => {
            const Icon = card.icon;

            return (
              <Link key={card.title} href={card.href} className="block group outline-none">
                <AnimatedCard delay={0.2 + (index * 0.1)} className="h-full flex flex-col gap-3 group-hover:border-[#005596]/30">
                  <div className="p-3 bg-blue-50 text-[#005596] w-fit rounded-xl mb-2">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{card.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{card.text}</p>
                </AnimatedCard>
              </Link>
            );
          })}
        </section>
      </PageTransition>
    </DashboardShell>
  );
}
