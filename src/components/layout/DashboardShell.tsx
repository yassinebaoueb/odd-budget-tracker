"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import LanguageToggle from "@/components/LanguageToggle";
import { NotificationBell } from "@/components/ui/NotificationBell";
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
  Home,
  Database,
  Cpu,
  PieChart,
  ChevronRight,
  Search,
  Moon,
  Network,
  Sun,
} from "lucide-react";
import { roleLabels, type AppRole } from "@/lib/roles";
import { useI18n } from "@/lib/i18n";
import { motion, AnimatePresence } from "framer-motion";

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
  title: string;
  subtitle: string;
  badge?: string;
  role?: AppRole;
  children: React.ReactNode;
};

// Define the Category structure
type CategoryId = "home" | "data" | "engine" | "analytics";

const categoriesMeta: Record<CategoryId, { label: string; icon: React.ElementType }> = {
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

const navItemsByRole = {
  admin: [
    { href: "/admin", label: "Pilotage admin", key: "admin-home", icon: ShieldCheck, category: "home" as CategoryId },
    { href: "/admin/users", label: "Utilisateurs", key: "admin-users", icon: UsersRound, category: "home" as CategoryId },
    { href: "/municipalities", label: "Municipalités", key: "municipalities", icon: Building2, category: "data" as CategoryId },
    { href: "/imports", label: "Imports Excel", key: "imports", icon: FileSpreadsheet, category: "data" as CategoryId },
    { href: "/budget-codes", label: "Codes budgétaires", key: "budget-codes", icon: Code2, category: "data" as CategoryId },
    { href: "/sdg-mapping", label: "Mapping ODD", key: "sdg-mapping", icon: Target, category: "engine" as CategoryId },
    { href: "/results", label: "Calculs", key: "results", icon: LineChart, category: "engine" as CategoryId },
    { href: "/cartographie", label: "Cartographie", key: "cartographie", icon: Network, category: "analytics" as CategoryId },
    { href: "/overview", label: "Dashboard global", key: "overview", icon: BarChart3, category: "analytics" as CategoryId },
    { href: "/reports", label: "Rapports", key: "reports", icon: FileDown, category: "analytics" as CategoryId },
  ],
  analyst: [
    { href: "/analyste", label: "Espace analyste", key: "analyst-home", icon: BarChart3, category: "home" as CategoryId },
    { href: "/imports", label: "Imports Excel", key: "imports", icon: FileSpreadsheet, category: "data" as CategoryId },
    { href: "/sdg-mapping", label: "Mapping ODD", key: "sdg-mapping", icon: Target, category: "engine" as CategoryId },
    { href: "/results", label: "Calculs", key: "results", icon: LineChart, category: "engine" as CategoryId },
    { href: "/cartographie", label: "Cartographie", key: "cartographie", icon: Network, category: "analytics" as CategoryId },
    { href: "/overview", label: "Analyse ODD", key: "overview", icon: BarChart3, category: "analytics" as CategoryId },
    { href: "/reports", label: "Rapports", key: "reports", icon: FileDown, category: "analytics" as CategoryId },
  ],
  decision_maker: [
    { href: "/decideur", label: "Décision locale", key: "decision-home", icon: UsersRound, category: "home" as CategoryId },
    { href: "/cartographie", label: "Cartographie", key: "cartographie", icon: Network, category: "analytics" as CategoryId },
    { href: "/overview", label: "Dashboard public", key: "overview", icon: BarChart3, category: "analytics" as CategoryId },
    { href: "/reports", label: "Rapports publics", key: "reports", icon: FileDown, category: "analytics" as CategoryId },
  ],
  reader: [
    { href: "/citoyen", label: "Espace citoyen", key: "citizen-home", icon: Eye, category: "home" as CategoryId },
    { href: "/cartographie", label: "Cartographie", key: "cartographie", icon: Network, category: "analytics" as CategoryId },
    { href: "/overview", label: "Dashboard public", key: "overview", icon: BarChart3, category: "analytics" as CategoryId },
    { href: "/reports", label: "Rapports publics", key: "reports", icon: FileDown, category: "analytics" as CategoryId },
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
  const { t, dir } = useI18n();
  const resolvedBadge = badge ?? t(`roles.${role}`, roleLabels[role]);

  const activeItem = navItems.find((item) => item.key === active) || navItems[0];
  const activeCategory = activeItem.category;
  const activeLabel = t(`nav.${activeItem.key}`, activeItem.label);
  const activeCategoryLabel = t(categoryTranslationKeys[activeCategory], categoriesMeta[activeCategory].label);
  const pageTitle = t(`pages.${active}.title`, title);
  const pageSubtitle = t(`pages.${active}.subtitle`, subtitle);

  const [hoveredCategory, setHoveredCategory] = useState<CategoryId | null>(null);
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

  // Unique categories for the primary sidebar
  const uniqueCategories = useMemo(() => {
    const cats = new Set(navItems.map(item => item.category));
    return Array.from(cats);
  }, [navItems]);

  return (
    <div
      data-dashboard-theme={theme}
      className={`h-screen w-full flex overflow-hidden font-sans transition-colors ${
        isDark ? "bg-[#111827] text-slate-100" : "bg-[#f8fafc] text-slate-900"
      }`}
    >
      
      {/* 1. SIDEBAR CONTAINER (Handles MouseLeave to close flyout) */}
      <div 
        className="relative flex h-full z-40"
        onMouseLeave={() => setHoveredCategory(null)}
      >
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
            className={`h-32 flex items-center justify-center border-b shrink-0 relative overflow-hidden ${
              isDark ? "border-[#2A3143]" : "border-slate-100"
            }`}
          >
            {/* Enhanced blue glow effect - Updated to match login page blue #005596 vibe */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-[#005596]/40 blur-3xl rounded-full pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-[#005596]/30 blur-2xl rounded-full pointer-events-none" />
            
            <Link href="/admin" className="relative z-10 block transition-transform hover:scale-105">
              <img 
                src="/logo.png" 
                alt="BUDGET Tracker" 
                className={`h-16 md:h-20 w-auto object-contain drop-shadow-sm ${isDark ? "brightness-0 invert" : ""}`}
              />
            </Link>
          </div>

          {/* Primary Navigation */}
          <div className="flex-1 overflow-visible py-6">
            <div className="px-5 mb-3 hidden md:block">
              <p className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? "text-slate-500" : "text-slate-400"}`}>{t("nav.modules")}</p>
            </div>
            <nav className="space-y-1.5 px-3 md:px-4">
              {uniqueCategories.map((catKey) => {
                const meta = categoriesMeta[catKey];
                const Icon = meta.icon;
                const categoryLabel = t(categoryTranslationKeys[catKey], meta.label);
                const isActiveCategory = activeCategory === catKey;
                const isHovered = hoveredCategory === catKey;
                
                const firstItemInCategory = navItems.find(i => i.category === catKey);
                if (!firstItemInCategory) return null;

                // Items to show in the popup
                const categoryItems = navItems.filter(i => i.category === catKey);

                return (
                  <div 
                    key={catKey}
                    onMouseEnter={() => setHoveredCategory(catKey)}
                    className="relative group cursor-pointer"
                  >
                    <Link
                      href={firstItemInCategory.href}
                      onClick={() => setHoveredCategory(null)}
                      className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 relative z-10 ${
                        isActiveCategory
                          ? isDark
                            ? "bg-[#2A3143] text-white shadow-inner"
                            : "bg-blue-50 text-[#005596] shadow-sm"
                          : isDark
                            ? "hover:bg-[#2A3143]/40 hover:text-slate-100"
                            : "hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      <Icon className={`w-5 h-5 shrink-0 transition-transform duration-300 ${isHovered ? 'scale-110 text-[#005596]' : ''}`} />
                      <span className="hidden md:block text-sm font-medium">{categoryLabel}</span>
                      {isActiveCategory && (
                        <motion.div 
                          layoutId="primary-active"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#005596] rounded-r-full shadow-[0_0_10px_rgba(0,85,150,0.35)]"
                        />
                      )}
                    </Link>

                    {/* CREATIVE PRO FLOATING MENU */}
                    <AnimatePresence>
                      {isHovered && categoryItems.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, x: -10, scale: 0.95, filter: 'blur(4px)' }}
                          animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
                          exit={{ opacity: 0, x: -10, scale: 0.95, filter: 'blur(4px)' }}
                          transition={{ duration: 0.2, type: "spring", stiffness: 300, damping: 25 }}
                          className="absolute left-full top-0 ml-4 w-56 bg-white/95 backdrop-blur-xl border border-slate-200/60 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.15)] rounded-2xl overflow-hidden z-50 p-2 hidden md:block"
                        >
                          <div className="px-3 pb-2 pt-1 mb-2 border-b border-slate-100/80">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{categoryLabel}</span>
                          </div>
                          
                          <div className="flex flex-col gap-1">
                            {categoryItems.map((item, index) => {
                              const isActive = item.key === active;
                              return (
                                <motion.div
                                  key={item.key}
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ duration: 0.2, delay: index * 0.04 }}
                                >
                                  <Link
                                    href={item.href}
                                    onClick={() => setHoveredCategory(null)}
                                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium ${
                                      isActive
                                        ? "bg-blue-50 text-[#005596] shadow-sm"
                                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                    }`}
                                  >
                                    <span className="truncate">{t(`nav.${item.key}`, item.label)}</span>
                                    {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-50 text-[#005596]" />}
                                  </Link>
                                </motion.div>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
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
        
        {/* Top Header */}
        <header className={`h-16 flex items-center justify-between px-8 border-b shrink-0 transition-colors ${isDark ? "bg-[#172033] border-[#273248]" : "bg-white border-slate-200"}`}>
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
            {(role === "admin" || role === "analyst") && <NotificationBell role={role} />}
            <div className="px-3 py-1.5 bg-blue-50 text-[#005596] rounded-full text-xs font-semibold border border-blue-100 flex items-center gap-2 shadow-sm">
              <div className="w-1.5 h-1.5 rounded-full bg-[#005596]" />
              {resolvedBadge}
            </div>
          </div>
        </header>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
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
