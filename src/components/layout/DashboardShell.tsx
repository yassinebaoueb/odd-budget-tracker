"use client";

import React, { useMemo, useState } from "react";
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
  Home,
  Database,
  Cpu,
  PieChart,
  ChevronRight,
  Search
} from "lucide-react";
import { roleLabels, type AppRole } from "@/lib/roles";
import { motion, AnimatePresence } from "framer-motion";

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

// Define the Category structure
type CategoryId = "home" | "data" | "engine" | "analytics";

const categoriesMeta: Record<CategoryId, { label: string; icon: React.ElementType }> = {
  home: { label: "Accueil", icon: Home },
  data: { label: "Données", icon: Database },
  engine: { label: "Moteur ODD", icon: Cpu },
  analytics: { label: "Analytique", icon: PieChart },
};

const navItemsByRole = {
  admin: [
    { href: "/admin", label: "Pilotage admin", key: "admin-home", icon: ShieldCheck, category: "home" as CategoryId },
    { href: "/municipalities", label: "Municipalités", key: "municipalities", icon: Building2, category: "data" as CategoryId },
    { href: "/imports", label: "Imports Excel", key: "imports", icon: FileSpreadsheet, category: "data" as CategoryId },
    { href: "/budget-codes", label: "Codes budgétaires", key: "budget-codes", icon: Code2, category: "data" as CategoryId },
    { href: "/sdg-mapping", label: "Mapping ODD", key: "sdg-mapping", icon: Target, category: "engine" as CategoryId },
    { href: "/results", label: "Calculs", key: "results", icon: LineChart, category: "engine" as CategoryId },
    { href: "/overview", label: "Dashboard global", key: "overview", icon: BarChart3, category: "analytics" as CategoryId },
    { href: "/reports", label: "Rapports", key: "reports", icon: FileDown, category: "analytics" as CategoryId },
  ],
  analyst: [
    { href: "/analyste", label: "Espace analyste", key: "analyst-home", icon: BarChart3, category: "home" as CategoryId },
    { href: "/imports", label: "Imports Excel", key: "imports", icon: FileSpreadsheet, category: "data" as CategoryId },
    { href: "/sdg-mapping", label: "Mapping ODD", key: "sdg-mapping", icon: Target, category: "engine" as CategoryId },
    { href: "/results", label: "Calculs", key: "results", icon: LineChart, category: "engine" as CategoryId },
    { href: "/overview", label: "Analyse ODD", key: "overview", icon: BarChart3, category: "analytics" as CategoryId },
    { href: "/reports", label: "Rapports", key: "reports", icon: FileDown, category: "analytics" as CategoryId },
  ],
  decision_maker: [
    { href: "/decideur", label: "Décision locale", key: "decision-home", icon: UsersRound, category: "home" as CategoryId },
    { href: "/overview", label: "Dashboard public", key: "overview", icon: BarChart3, category: "analytics" as CategoryId },
    { href: "/reports", label: "Rapports publics", key: "reports", icon: FileDown, category: "analytics" as CategoryId },
  ],
  reader: [
    { href: "/citoyen", label: "Espace citoyen", key: "citizen-home", icon: Eye, category: "home" as CategoryId },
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
  const resolvedBadge = badge ?? roleLabels[role];

  const activeItem = navItems.find((item) => item.key === active) || navItems[0];
  const activeCategory = activeItem.category;

  const [hoveredCategory, setHoveredCategory] = useState<CategoryId | null>(null);

  // Unique categories for the primary sidebar
  const uniqueCategories = useMemo(() => {
    const cats = new Set(navItems.map(item => item.category));
    return Array.from(cats);
  }, [navItems]);

  return (
    <div className="h-screen w-full bg-[#f8fafc] text-slate-900 flex overflow-hidden font-sans">
      
      {/* 1. SIDEBAR CONTAINER (Handles MouseLeave to close flyout) */}
      <div 
        className="relative flex h-full z-40"
        onMouseLeave={() => setHoveredCategory(null)}
      >
        {/* PRIMARY SIDEBAR (DARK) */}
        <aside className="w-20 md:w-64 h-full bg-[#1A1F2B] text-slate-300 flex flex-col transition-all duration-300 relative z-40 border-r border-[#2A3143] shadow-2xl">
          {/* Logo Area */}
          <div className="h-32 flex items-center justify-center border-b border-[#2A3143] shrink-0 relative overflow-hidden">
            {/* Enhanced blue glow effect - Updated to match login page blue #005596 vibe */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-[#005596]/40 blur-3xl rounded-full pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-[#005596]/30 blur-2xl rounded-full pointer-events-none" />
            
            <Link href="/admin" className="relative z-10 block transition-transform hover:scale-105">
              <img 
                src="/logo.png" 
                alt="BUDGET Tracker" 
                className="h-16 md:h-20 w-auto object-contain drop-shadow-[0_0_15px_rgba(0,85,150,0.5)] brightness-0 invert" 
              />
            </Link>
          </div>

          {/* Primary Navigation */}
          <div className="flex-1 overflow-visible py-6">
            <div className="px-5 mb-3 hidden md:block">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Modules</p>
            </div>
            <nav className="space-y-1.5 px-3 md:px-4">
              {uniqueCategories.map((catKey) => {
                const meta = categoriesMeta[catKey];
                const Icon = meta.icon;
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
                          ? "bg-[#2A3143] text-white shadow-inner"
                          : "hover:bg-[#2A3143]/40 hover:text-slate-100"
                      }`}
                    >
                      <Icon className={`w-5 h-5 shrink-0 transition-transform duration-300 ${isHovered ? 'scale-110 text-[#005596]' : ''}`} />
                      <span className="hidden md:block text-sm font-medium">{meta.label}</span>
                      {isActiveCategory && (
                        <motion.div 
                          layoutId="primary-active"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#005596] rounded-r-full shadow-[0_0_10px_rgba(0,85,150,0.5)]"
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
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{meta.label}</span>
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
                                    <span className="truncate">{item.label}</span>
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
          <div className="p-4 border-t border-[#2A3143] shrink-0">
            <form action="/auth/signout" method="post" className="w-full">
              <button
                type="submit"
                className="w-full flex items-center justify-center md:justify-start gap-3 px-3 py-3 rounded-xl hover:bg-[#2A3143]/50 text-slate-400 hover:text-red-400 transition-colors"
              >
                <LogOut className="w-5 h-5 shrink-0" />
                <span className="hidden md:block text-sm font-medium">Déconnexion</span>
              </button>
            </form>
          </div>
        </aside>
      </div>

      {/* 3. MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col h-full bg-[#f8fafc] relative min-w-0 z-10">
        
        {/* Top Header */}
        <header className="h-16 flex items-center justify-between px-8 bg-white border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span className="hidden md:inline">{categoriesMeta[activeCategory].label}</span>
            <span className="hidden md:inline text-slate-300">/</span>
            <span className="font-semibold text-slate-900">{activeItem.label}</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Rechercher..." 
                className="pl-9 pr-4 py-2 bg-slate-50/50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#005596] focus:border-[#005596] transition-all w-64 shadow-sm"
              />
            </div>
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
              <h1 className="text-3xl font-semibold text-slate-900 tracking-tight">{title}</h1>
              {subtitle && <p className="text-slate-500 mt-2 text-sm">{subtitle}</p>}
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
