import Link from "next/link";
import {
  BarChart3,
  Building2,
  Code2,
  Eye,
  FileDown,
  FileSpreadsheet,
  LogOut,
  ShieldCheck,
  LineChart,
  Target,
  UsersRound,
} from "lucide-react";
import { roleLabels, type AppRole } from "@/lib/roles";

type DashboardShellProps = {
  active:
    | "admin-home"
    | "analyst-home"
    | "decision-home"
    | "citizen-home"
    | "overview"
    | "municipalities"
    | "budget-codes"
    | "imports"
    | "sdg-mapping"
    | "results"
    | "reports";
  title: string;
  subtitle: string;
  badge?: string;
  role?: AppRole;
  children: React.ReactNode;
};

const navItemsByRole = {
  admin: [
    { href: "/admin", label: "Pilotage admin", key: "admin-home", icon: ShieldCheck },
    { href: "/municipalities", label: "Municipalites", key: "municipalities", icon: Building2 },
    { href: "/budget-codes", label: "Codes budgetaires", key: "budget-codes", icon: Code2 },
    { href: "/imports", label: "Donnees Excel", key: "imports", icon: FileSpreadsheet },
    { href: "/sdg-mapping", label: "Mapping ODD", key: "sdg-mapping", icon: Target },
    { href: "/results", label: "Calculs", key: "results", icon: LineChart },
    { href: "/overview", label: "Dashboard global", key: "overview", icon: BarChart3 },
    { href: "/reports", label: "Rapports", key: "reports", icon: FileDown },
  ],
  analyst: [
    { href: "/analyste", label: "Espace analyste", key: "analyst-home", icon: BarChart3 },
    { href: "/imports", label: "Donnees Excel", key: "imports", icon: FileSpreadsheet },
    { href: "/sdg-mapping", label: "Mapping ODD", key: "sdg-mapping", icon: Target },
    { href: "/results", label: "Calculs", key: "results", icon: LineChart },
    { href: "/overview", label: "Analyse ODD", key: "overview", icon: BarChart3 },
    { href: "/reports", label: "Rapports", key: "reports", icon: FileDown },
  ],
  decision_maker: [
    { href: "/decideur", label: "Decision locale", key: "decision-home", icon: UsersRound },
    { href: "/overview", label: "Dashboard public", key: "overview", icon: BarChart3 },
    { href: "/reports", label: "Rapports publics", key: "reports", icon: FileDown },
  ],
  reader: [
    { href: "/citoyen", label: "Espace citoyen", key: "citizen-home", icon: Eye },
    { href: "/overview", label: "Dashboard public", key: "overview", icon: BarChart3 },
    { href: "/reports", label: "Rapports publics", key: "reports", icon: FileDown },
  ],
} as const;

export default function DashboardShell({
  active,
  title,
  subtitle,
  badge,
  role = "analyst",
  children,
}: DashboardShellProps) {
  const navItems = navItemsByRole[role];
  const resolvedBadge = badge ?? roleLabels[role];

  return (
    <div className="min-h-screen bg-[#f6f9fc] text-slate-900 flex">
      <aside className="w-64 border-r border-slate-200 bg-white p-6 hidden md:flex flex-col shadow-sm relative z-10">
        <div className="mb-10 flex justify-center border-b border-slate-100 pb-6">
          <img src="/logo.png" alt="BUDGET" className="h-16 w-auto max-w-[190px] object-contain" />
        </div>

        <nav className="space-y-2 flex-1">
          <p className="px-3 text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
            Menu Principal
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.key === active;

            return (
              <Link
                key={item.key}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors font-medium ${
                  isActive
                    ? "text-white bg-[#005596] shadow-sm shadow-[#005596]/20"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="pt-6 border-t border-slate-100">
          <form action="/auth/signout" method="post" className="w-full">
            <button
              type="submit"
              className="w-full text-left text-sm text-slate-500 hover:text-red-600 font-medium transition-colors flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-red-50"
            >
              <LogOut className="w-4 h-4" />
              Deconnexion
            </button>
          </form>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-8 overflow-auto relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400/5 rounded-full blur-3xl pointer-events-none -z-10" />

        <header className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
            <p className="text-slate-500 mt-1">{subtitle}</p>
          </div>
          <div className="px-4 py-2 bg-blue-50 text-[#005596] rounded-full text-sm font-semibold border border-blue-100 shadow-sm flex items-center gap-2 w-fit">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            {resolvedBadge}
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}
