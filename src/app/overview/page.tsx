import React from 'react';
import Link from 'next/link';

export default function OverviewPage() {
  // MOCK DATA: Bypassing Supabase for the UI Demo
  const user = { email: "analyste@municipalite.tn" };
  const profile = { full_name: "Yassine Baoueb", role: "Analyste" };

  return (
    <div className="min-h-screen bg-[#f6f9fc] text-slate-900 flex">
      {/* SIDEBAR */}
      <aside className="w-64 border-r border-slate-200 bg-white p-6 hidden md:flex flex-col shadow-sm relative z-10">
        <div className="mb-10 flex justify-center lg:justify-start">
          <img src="/logo.png" alt="BUDGET" className="h-10 w-auto object-contain" />
        </div>

        <nav className="space-y-2 flex-1">
          <p className="px-3 text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Menu Principal</p>
          <a href="/overview" className="block text-white font-medium bg-[#005596] px-3 py-2.5 rounded-xl shadow-sm shadow-[#005596]/20">
            Tableau de bord
          </a>
          <a href="#" className="block text-slate-500 hover:text-slate-900 hover:bg-slate-50 px-3 py-2.5 rounded-xl transition-colors font-medium">
            Données (Excel)
          </a>
          <a href="#" className="block text-slate-500 hover:text-slate-900 hover:bg-slate-50 px-3 py-2.5 rounded-xl transition-colors font-medium">
            Mapping ODD
          </a>
          <a href="#" className="block text-slate-500 hover:text-slate-900 hover:bg-slate-50 px-3 py-2.5 rounded-xl transition-colors font-medium">
            Rapports
          </a>
        </nav>

        <div className="pt-6 border-t border-slate-100">
          <Link href="/">
            <button className="w-full text-left text-sm text-slate-500 hover:text-red-600 font-medium transition-colors flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-red-50">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
              Déconnexion
            </button>
          </Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-8 overflow-auto relative">
        {/* Background Accent */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400/5 rounded-full blur-3xl pointer-events-none -z-10" />

        <header className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Vue d'ensemble</h1>
            <p className="text-slate-500 mt-1">
              Bienvenue, <span className="font-medium text-slate-700">{profile.full_name}</span>
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="px-4 py-2 bg-blue-50 text-[#005596] rounded-full text-sm font-semibold border border-blue-100 shadow-sm flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              {profile.role}
            </div>
          </div>
        </header>

        {/* METRICS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm shadow-slate-200/50 relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
              <svg className="w-16 h-16 text-[#005596]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
            </div>
            <h3 className="text-xs text-slate-500 mb-2 font-bold uppercase tracking-wider relative z-10">Budgets Analysés</h3>
            <p className="text-4xl font-extrabold text-slate-900 relative z-10">0</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm shadow-slate-200/50 relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
              <svg className="w-16 h-16 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" /></svg>
            </div>
            <h3 className="text-xs text-slate-500 mb-2 font-bold uppercase tracking-wider relative z-10">Total Dépenses (ODD)</h3>
            <p className="text-3xl font-extrabold text-slate-900 relative z-10">0.00 <span className="text-lg text-slate-400 font-medium">TND</span></p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm shadow-slate-200/50 relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
              <svg className="w-16 h-16 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            </div>
            <h3 className="text-xs text-slate-500 mb-2 font-bold uppercase tracking-wider relative z-10">Total Recettes (ODD)</h3>
            <p className="text-3xl font-extrabold text-slate-900 relative z-10">0.00 <span className="text-lg text-slate-400 font-medium">TND</span></p>
          </div>
        </div>

        {/* EMPTY STATE AREA */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm shadow-slate-200/50 p-12 min-h-[400px] flex items-center justify-center text-center">
          <div className="max-w-md mx-auto">
            <div className="w-20 h-20 bg-blue-50 text-[#005596] rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-3">Aucune donnée importée</h2>
            <p className="text-slate-500 leading-relaxed mb-8">
              L'interface d'importation Excel sera bientôt disponible. Importez vos fichiers budgétaires pour commencer l'analyse ODD.
            </p>
            <button className="px-6 py-3 bg-[#005596] text-white rounded-xl hover:bg-[#00447a] transition-colors font-medium shadow-md shadow-[#005596]/20 flex items-center gap-2 mx-auto">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
              Nouvel Import
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
