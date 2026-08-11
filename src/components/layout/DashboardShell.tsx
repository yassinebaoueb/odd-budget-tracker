"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AppLogo } from "@/components/ui/AppLogo";
import LanguageToggle from "@/components/LanguageToggle";


import { NotificationBell } from "@/components/ui/NotificationBell";
import {
  BarChart3,
  Building2,
  Code2,
  FileDown,
  FileSpreadsheet,
  LogOut,
  LineChart,
  Target,
  UsersRound,
  Home,
  Database,
  Cpu,
  PieChart,
  Search,
  Moon,
  Network,
  Sun,
} from "lucide-react";
import { normalizeRole, roleLabels, type AppRole } from "@/lib/roles";
import { useAuth } from "@/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { motion } from "framer-motion";

type DashboardShellProps = {
  active:
    | "admin-home"
    | "admin-users"
    | "analyst-home"
    | "decision-home"
    | "citizen-home"
    | "overview"
    | "municipalities"
    | "budget-codes"
    | "imports"
    | "sdg-mapping"
    | "results"
    | "reports"
    | "cartographie";
  title?: string;
  subtitle?: string;
  badge?: string;
  role?: AppRole;
  children: React.ReactNode;
};

// Define the Category structure
type CategoryId = "home" | "data" | "engine" | "analytics";

const categoriesMeta: Record<CategoryId, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  home: { label: "Accueil", icon: Home },
  data: { label: "Données", icon: Database },
  engine: { label: "Moteur ODD", icon: Cpu },
  analytics: { label: "Analytique", icon: PieChart },
};

const categoryTranslationKeys: Record<CategoryId, string> = {
  home: "nav.home",
  data: "nav.data",
  engine: "nav.engine",
  analytics: "nav.analytics",
};

// Sidebar section title shown above the module list, per role. Replaces the
// generic "Modules" label: each role's identity (its former home page) becomes
// a plain title here rather than a separate clickable module.
const sectionTitleByRole: Record<AppRole, { key: string; label: string }> = {
  admin: { key: "nav.admin-home", label: "Pilotage admin" },
  analyst: { key: "nav.analyst-home", label: "Espace analyste" },
  decision_maker: { key: "nav.decision-home", label: "Décision locale" },
  reader: { key: "nav.citizen-home", label: "Transparence citoyenne" },
};

const navItemsByRole = {
  admin: [
    { href: "/overview", label: "Dashboard global", key: "overview", icon: BarChart3, category: "home" as CategoryId },
    { href: "/municipalities", label: "Municipalités", key: "municipalities", icon: Building2, category: "data" as CategoryId },
    { href: "/imports", label: "Imports Excel", key: "imports", icon: FileSpreadsheet, category: "data" as CategoryId },
    { href: "/budget-codes", label: "Codes budgétaires", key: "budget-codes", icon: Code2, category: "data" as CategoryId },
    { href: "/sdg-mapping", label: "Mapping ODD", key: "sdg-mapping", icon: Target, category: "engine" as CategoryId },
    { href: "/results", label: "Calculs", key: "results", icon: LineChart, category: "engine" as CategoryId },
    { href: "/cartographie", label: "Cartographie", key: "cartographie", icon: Network, category: "analytics" as CategoryId },
    { href: "/reports", label: "Rapports", key: "reports", icon: FileDown, category: "analytics" as CategoryId },
    { href: "/admin/users", label: "Utilisateurs", key: "admin-users", icon: UsersRound, category: "home" as CategoryId },
  ],
  analyst: [
    { href: "/overview", label: "Dashboard global", key: "overview", icon: BarChart3, category: "home" as CategoryId },
    { href: "/imports", label: "Imports Excel", key: "imports", icon: FileSpreadsheet, category: "data" as CategoryId },
    { href: "/sdg-mapping", label: "Mapping ODD", key: "sdg-mapping", icon: Target, category: "engine" as CategoryId },
    { href: "/results", label: "Calculs", key: "results", icon: LineChart, category: "engine" as CategoryId },
    { href: "/cartographie", label: "Cartographie", key: "cartographie", icon: Network, category: "analytics" as CategoryId },
    { href: "/reports", label: "Rapports", key: "reports", icon: FileDown, category: "analytics" as CategoryId },
  ],
  decision_maker: [
    { href: "/overview", label: "Dashboard global", key: "overview", icon: BarChart3, category: "home" as CategoryId },
    { href: "/cartographie", label: "Cartographie", key: "cartographie", icon: Network, category: "analytics" as CategoryId },
    { href: "/reports", label: "Rapports publics", key: "reports", icon: FileDown, category: "analytics" as CategoryId },
  ],
  reader: [
    { href: "/overview", label: "Dashboard global", key: "overview", icon: BarChart3, category: "home" as CategoryId },
    { href: "/cartographie", label: "Cartographie", key: "cartographie", icon: Network, category: "analytics" as CategoryId },
    { href: "/reports", label: "Rapports publics", key: "reports", icon: FileDown, category: "analytics" as CategoryId },
  ],
} as const;

export default function DashboardShell({
  active,
  title = "",
  subtitle = "",
  badge,
  role = "analyst",
  children,
}: DashboardShellProps) {
  // Single source of truth for the sidebar: the signed-in user's real role from
  // Supabase Auth — never the per-page `role` prop, which pages pass
  // inconsistently (some hardcode it, some omit it and fall back to a default).
  // The prop is only an initial hint until the session-backed role resolves.
  const { profile } = useAuth();
  const effectiveRole: AppRole = profile?.role ? normalizeRole(profile.role) : role;

  const navItems = navItemsByRole[effectiveRole];
  const { t, dir } = useI18n();
  const resolvedBadge = badge ?? t(`roles.${effectiveRole}`, roleLabels[effectiveRole]);

  const activeItem = navItems.find((item) => item.key === active) || navItems[0];
  const activeCategory = activeItem.category;
  const activeLabel = t(`nav.${activeItem.key}`, activeItem.label);
  const activeCategoryLabel = t(categoryTranslationKeys[activeCategory], categoriesMeta[activeCategory].label);
  const pageTitle = t(`pages.${active}.title`, title);
  const pageSubtitle = t(`pages.${active}.subtitle`, subtitle);

  const [theme, setTheme] = useState<"light" | "dark">("light");
  const isDark = theme === "dark";

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("odd-budget-tracker.theme");
    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
    }
  }, []);

  const toggleTheme = () => {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      window.localStorage.setItem("odd-budget-tracker.theme", next);
      return next;
    });
  };


  return (
    <div
      data-dashboard-theme={theme}
      data-dashboard-active={active}
      className={`h-screen w-full flex overflow-hidden font-sans transition-colors ${
        isDark ? "bg-[#111827] text-slate-100" : "bg-[#f8fafc] text-slate-900"
      }`}
    >
      
      <div className="relative flex h-full z-40">
        {/* PRIMARY SIDEBAR (DARK) */}
        <aside
          className={`w-20 md:w-64 h-full flex flex-col transition-all duration-300 relative z-40 border-r shadow-xl ${
            isDark
              ? "bg-[#1A1F2B] text-slate-300 border-[#2A3143]"
              : "bg-white text-slate-600 border-slate-200"
          }`}
        >
          {/* Logo Area */}
          <div
            className={`h-32 flex items-center justify-center border-b shrink-0 relative py-3 ${
              isDark ? "border-[#2A3143]" : "border-slate-100"
            }`}
          >
            <Link href="/overview" className="flex items-center justify-center transition-transform hover:scale-105 px-2">
              <AppLogo size={92} showText={false} />
            </Link>
          </div>

          {/* Primary Navigation — scrolls internally so the logout button
              below stays pinned and visible even when the list is long (admin). */}
          <div className="flex-1 min-h-0 overflow-y-auto py-6">
            <div className="px-5 mb-3 hidden md:block">
              <p className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? "text-slate-300" : "text-slate-600"}`}>{t(sectionTitleByRole[effectiveRole].key, sectionTitleByRole[effectiveRole].label)}</p>
            </div>
            <nav className="space-y-1.5 px-3 md:px-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.key === active;

                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    title={t(`nav.${item.key}`, item.label)}
                    className={`dashboard-nav-link ${isActive ? "dashboard-nav-link-active" : ""} flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 relative ${
                      isActive
                        ? isDark
                          ? "bg-[#2A3143] text-white shadow-inner"
                          : "bg-blue-50 text-[#005596] shadow-sm"
                        : isDark
                          ? "hover:bg-[#2A3143]/40 hover:text-slate-100"
                          : "hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="hidden md:block text-sm font-medium truncate">
                      {t(`nav.${item.key}`, item.label)}
                    </span>
                    {isActive && (
                      <motion.div
                        layoutId="primary-active"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#005596] rounded-r-full shadow-[0_0_10px_rgba(0,85,150,0.35)]"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Bottom Area (User / Logout) */}
          <div className={`p-4 border-t shrink-0 ${isDark ? "border-[#2A3143]" : "border-slate-100"}`}>
            <form action="/auth/signout" method="post" className="w-full">
              <button
                type="submit"
                className={`w-full flex items-center justify-center md:justify-start gap-3 px-3 py-3 rounded-xl transition-colors ${
                  isDark
                    ? "hover:bg-[#2A3143]/50 text-slate-400 hover:text-red-400"
                    : "hover:bg-red-50 text-slate-500 hover:text-red-600"
                }`}
              >
                <LogOut className="w-5 h-5 shrink-0" />
                <span className="hidden md:block text-sm font-medium">{t("common.logout")}</span>
              </button>
            </form>
          </div>
        </aside>
      </div>

      {/* 3. MAIN CONTENT AREA */}
      <main className={`flex-1 flex flex-col h-full relative min-w-0 z-10 transition-colors ${isDark ? "bg-[#111827]" : "bg-[#f8fafc]"}`}>
        <img
          src="/logo-watermark-transparent.png"
          alt=""
          aria-hidden="true"
          className={`pointer-events-none absolute right-8 bottom-8 w-[360px] max-w-[45vw] select-none object-contain ${
            isDark ? "opacity-[0.045] invert" : "opacity-[0.05]"
          }`}
        />
        
        {/* Top Header */}
        <header className={`relative z-10 h-16 flex items-center justify-between px-8 border-b shrink-0 transition-colors ${isDark ? "bg-[#172033] border-[#273248]" : "bg-white border-slate-200"}`}>
          <div className={`flex items-center gap-2 text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}>
            <span className="hidden md:inline">{activeCategoryLabel}</span>
            <span className={`hidden md:inline ${isDark ? "text-slate-600" : "text-slate-300"}`}>/</span>
            <span className={`font-semibold ${isDark ? "text-slate-100" : "text-slate-900"}`}>{activeLabel}</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder={t("common.search")}
                dir={dir}
                className={`pl-9 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#005596] focus:border-[#005596] transition-all w-64 shadow-sm ${
                  isDark
                    ? "bg-[#111827] border-[#273248] text-slate-100 placeholder:text-slate-500"
                    : "bg-slate-50/50 border-slate-200 text-slate-900"
                }`}
              />
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? t("theme.light") : t("theme.dark")}
              className={`h-9 w-9 grid place-items-center rounded-full border shadow-sm transition-colors ${
                isDark
                  ? "bg-[#111827] border-[#273248] text-amber-300 hover:bg-[#1f2937]"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <LanguageToggle compact />
            {(effectiveRole === "admin" || effectiveRole === "analyst") && <NotificationBell role={effectiveRole} />}
            <div className="px-3 py-1.5 bg-blue-50 text-[#005596] rounded-full text-xs font-semibold border border-blue-100 flex items-center gap-2 shadow-sm">
              <div className="w-1.5 h-1.5 rounded-full bg-[#005596]" />
              {resolvedBadge}
            </div>
          </div>
        </header>

        {/* Content Body */}
        <div className="relative z-10 flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Page Header Area */}
            <div className="mb-6">
              <h1 className={`text-3xl font-semibold tracking-tight ${isDark ? "text-slate-100" : "text-slate-900"}`}>{pageTitle}</h1>
              {pageSubtitle && <p className={`mt-2 text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}>{pageSubtitle}</p>}
            </div>

            {/* Actual Page Content */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              {children}
            </motion.div>
          </div>
        </div>
      </main>

    </div>
  );
}
