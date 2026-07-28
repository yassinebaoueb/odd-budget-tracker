"use client";

import { useEffect, useMemo, useState } from "react";
import DashboardShell from "@/components/layout/DashboardShell";
import { useAuth } from "@/hooks/useAuth";
import { useBudgetImport } from "@/hooks/useBudgetImport";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileSpreadsheet,
  UploadCloud,
  AlertCircle,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  MapPin,
  Calendar,
  Sparkles,
  RefreshCcw,
  Search,
  Database,
  ShieldCheck,
  Building2,
  Check,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";


type ImportHistoryRow = {
  id: string;
  municipality_id: string;
  year: number;
  filename: string;
  status: string;
  created_at: string;
  municipalities?: { name_fr: string } | null;
};

const formatter = new Intl.NumberFormat("fr-FR", {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});

export default function ImportsPage() {
  const { profile } = useAuth();
  const {
    file,
    setFile,
    budgetType,
    setBudgetType,
    municipalityId,
    setMunicipalityId,
    year,
    setYear,
    municipalities,
    status,
    result,
    error,
    importProgress,
    handleClean,
    handleConfirm,
    reset,
  } = useBudgetImport();

  const [previewSearch, setPreviewSearch] = useState("");
  const [historyRows, setHistoryRows] = useState<ImportHistoryRow[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);

  // Load past imports history from Supabase
  const loadHistory = async () => {
    setIsLoadingHistory(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("budget_imports")
      .select("id, municipality_id, year, filename, status, created_at, municipalities(name_fr)")
      .order("created_at", { ascending: false })
      .limit(10);

    if (!error && data) {
      setHistoryRows(data as unknown as ImportHistoryRow[]);
    }
    setIsLoadingHistory(false);
  };

  useEffect(() => {
    loadHistory();
  }, [status]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const filteredPreviewRows = useMemo(() => {
    if (!result?.rows) return [];
    if (!previewSearch.trim()) return result.rows;
    const q = previewSearch.toLowerCase();
    return result.rows.filter(
      (r: any) =>
        String(r.budget_code || "").toLowerCase().includes(q) ||
        String(r.budget_title || "").toLowerCase().includes(q) ||
        String(r.municipality_name_ar || "").toLowerCase().includes(q)
    );
  }, [result, previewSearch]);

  const selectedMuni = municipalities.find((m) => m.id === municipalityId);

  return (
    <DashboardShell
      active="imports"
      title="Centre d'Importation & Validation Budgétaire"
      subtitle="Chargez, nettoyez, contrôlez et enregistrez les fichiers Excel/CSV dans Supabase"
      role={profile?.role === "admin" ? "admin" : "analyst"}
      badge="Import Engine v2"
    >
      <div className="space-y-6 pb-12">
        {/* Executive Clean Toolbar Header (NO Giant Blue Hero Banner) */}
        <div className="bg-white border border-slate-200/90 dark:bg-slate-900/80 dark:border-slate-800/80 backdrop-blur-xl rounded-2xl p-4 shadow-md flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Importation et Validation des Fichiers Excel
                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 text-[10px] font-bold">
                  Module 3
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Nettoyage, contrôle de structure et enregistrement dans Supabase
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadHistory}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-medium text-xs flex items-center gap-2 transition"
          >
            <RefreshCcw className="w-4 h-4 text-blue-500" />
            Actualiser l&apos;Historique
          </button>
        </div>


        {/* Main Grid: Upload Form (Left 1 col) + Preview/Report (Right 2 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Upload Form (5 cols) */}
          <motion.div
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-5 bg-white border border-slate-200/90 dark:bg-slate-900/80 dark:border-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl space-y-5 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <UploadCloud className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Paramètres du Fichier Budgétaire
                  </h3>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                  Étape 1
                </span>
              </div>

              {/* Form Controls */}
              <div className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-500" />
                    Municipalité Cible *
                  </label>
                  <select
                    value={municipalityId}
                    onChange={(e) => setMunicipalityId(e.target.value)}
                    disabled={status === "cleaning" || status === "confirming" || status === "success"}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 text-xs rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500 outline-none font-medium disabled:opacity-50"
                  >
                    <option value="">Sélectionnez une municipalité</option>
                    {municipalities.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name_fr} {m.name_ar ? `(${m.name_ar})` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                      Année *
                    </label>
                    <input
                      type="number"
                      value={year}
                      onChange={(e) => setYear(parseInt(e.target.value))}
                      min={2000}
                      max={2035}
                      disabled={status === "cleaning" || status === "confirming" || status === "success"}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 text-xs rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500 outline-none font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Type de Budget
                    </label>
                    <select
                      value={budgetType}
                      onChange={(e) => setBudgetType(e.target.value as any)}
                      disabled={status === "cleaning" || status === "confirming" || status === "success"}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 text-xs rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500 outline-none font-medium disabled:opacity-50"
                    >
                      <option value="">Détection automatique</option>
                      <option value="expense">Dépenses (Titre II / Titre I)</option>
                      <option value="revenue">Recettes</option>
                    </select>
                  </div>
                </div>

                {/* Drag and Drop Dropzone */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Fichier Excel / CSV *
                  </label>
                  <div className="relative border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-400 bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-6 text-center transition cursor-pointer group">
                    <input
                      type="file"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10"
                      accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                      onChange={handleFileChange}
                      disabled={status === "cleaning" || status === "confirming" || status === "success"}
                    />
                    <div className="space-y-2 pointer-events-none">
                      <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto group-hover:scale-110 transition duration-300">
                        <FileSpreadsheet className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          {file ? file.name : "Cliquez ou glissez-déposez le fichier"}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "Formats acceptés : .XLSX, .XLS, .CSV (jusqu'à 10MB)"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Action */}
            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              {status !== "success" ? (
                <button
                  type="button"
                  onClick={handleClean}
                  disabled={!file || !municipalityId || !year || status === "cleaning" || status === "confirming"}
                  className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {status === "cleaning" ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analyse et Nettoyage en cours...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      Nettoyer et Analyser le Fichier
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={reset}
                  className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition"
                >
                  <RefreshCcw className="w-4 h-4 text-blue-400" />
                  Charger un autre fichier
                </button>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300 border border-red-200 dark:border-red-500/20 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
            </div>
          </motion.div>

          {/* Right Column: Validation Report & Interactive Data Preview (7 cols) */}
          <motion.div
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-7 bg-white border border-slate-200/90 dark:bg-slate-900/80 dark:border-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl space-y-5"
          >
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  key="report"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="space-y-5"
                >
                  {/* Validation Stats Header */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 bg-emerald-50 border border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20 rounded-xl space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                          Lignes Valides
                        </span>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <p className="text-xl font-black font-mono text-emerald-900 dark:text-emerald-300">
                        {result.validation?.valid_rows || 0}
                      </p>
                    </div>

                    <div className="p-3.5 bg-amber-50 border border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/20 rounded-xl space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">
                          Avertissements
                        </span>
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      </div>
                      <p className="text-xl font-black font-mono text-amber-900 dark:text-amber-300">
                        {result.validation?.total_warnings || 0}
                      </p>
                    </div>

                    <div className="p-3.5 bg-red-50 border border-red-200 dark:bg-red-500/10 dark:border-red-500/20 rounded-xl space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase text-red-700 dark:text-red-400">
                          Erreurs Bloquantes
                        </span>
                        <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                      </div>
                      <p className="text-xl font-black font-mono text-red-900 dark:text-red-300">
                        {result.validation?.total_errors || 0}
                      </p>
                    </div>
                  </div>

                  {/* Summary & Confirm Action Bar */}
                  <div className="p-4 bg-slate-50 border border-slate-200 dark:bg-slate-800/60 dark:border-slate-700 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-blue-500" />
                        {selectedMuni?.name_fr || "Commune"} — Année {year}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Montant Total Détecté :{" "}
                        <strong className="text-slate-900 dark:text-white font-mono">
                          {formatter.format(result.stats?.total_amount_planned || 0)} TND
                        </strong>
                      </p>
                    </div>

                    {status !== "success" && (
                      <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={
                          status === "confirming" ||
                          (result.validation?.total_errors || 0) > 0 ||
                          (result.validation?.valid_rows || 0) === 0
                        }
                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition shrink-0 disabled:opacity-50"
                      >
                        {status === "confirming" ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Importation en cours...
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-4 h-4 text-white" />
                            Confirmer l&apos;importation dans Supabase
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {/* Progress Overlay */}
                  {status === "confirming" && (
                    <div className="p-4 bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 rounded-xl space-y-2">
                      <div className="flex justify-between items-center text-xs font-bold text-blue-700 dark:text-blue-300">
                        <span>Insertion des lignes budgétaires dans Supabase...</span>
                        <span className="font-mono">{importProgress}%</span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-blue-600 h-full transition-all duration-300"
                          style={{ width: `${importProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Success State Alert */}
                  {status === "success" && (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20 rounded-xl flex items-center gap-3 text-emerald-800 dark:text-emerald-300">
                      <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                      <div className="text-xs">
                        <strong className="block font-bold text-emerald-900 dark:text-emerald-200">
                          Importation réussie !
                        </strong>
                        <span>Les lignes budgétaires ont été insérées avec succès dans Supabase.</span>
                      </div>
                    </div>
                  )}

                  {/* Extracted Preview Data Table */}
                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden space-y-2">
                    <div className="p-3 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
                      <div className="relative flex-1 max-w-xs">
                        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Filtrer l'aperçu..."
                          value={previewSearch}
                          onChange={(e) => setPreviewSearch(e.target.value)}
                          className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs rounded-lg outline-none"
                        />
                      </div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        {filteredPreviewRows.length} Lignes Extraites
                      </span>
                    </div>

                    <div className="max-h-[360px] overflow-y-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 font-bold sticky top-0 border-b border-slate-200 dark:border-slate-800">
                          <tr>
                            <th className="p-2.5">Code Budgétaire</th>
                            <th className="p-2.5">Libellé</th>
                            <th className="p-2.5 text-right">Prévu (TND)</th>
                            <th className="p-2.5 text-right">Réalisé (TND)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                          {filteredPreviewRows.slice(0, 50).map((r: any, idx: number) => (
                            <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                              <td className="p-2.5 font-mono text-blue-600 dark:text-blue-400 font-bold">
                                {r.budget_code}
                              </td>
                              <td className="p-2.5 font-medium text-slate-800 dark:text-slate-200 truncate max-w-[200px]">
                                {r.budget_title}
                              </td>
                              <td className="p-2.5 text-right font-mono text-slate-700 dark:text-slate-300">
                                {formatter.format(Number(r.amount_planned) || 0)}
                              </td>
                              <td className="p-2.5 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                {formatter.format(Number(r.amount_realized) || 0)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full min-h-[380px] border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center flex flex-col items-center justify-center space-y-4"
                >
                  <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <FileSpreadsheet className="w-8 h-8" />
                  </div>
                  <div className="space-y-1 max-w-sm">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Aucun fichier analysé pour le moment
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Sélectionnez une municipalité et une année à gauche, glissez-déposez votre fichier Excel/CSV, puis cliquez sur &quot;Nettoyer et Analyser&quot;.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Bottom Section: Recent Imports History Table */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white border border-slate-200/90 dark:bg-slate-900/80 dark:border-slate-800/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Historique des Dernières Importations Budgétaires
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Dernières entrées enregistrées dans Supabase
            </span>
          </div>

          {isLoadingHistory ? (
            <div className="py-8 text-center text-xs text-slate-400">Chargement de l&apos;historique...</div>
          ) : historyRows.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
                    <th className="p-3">Municipalité</th>
                    <th className="p-3">Année</th>
                    <th className="p-3">Nom du Fichier</th>
                    <th className="p-3 text-center">Statut</th>
                    <th className="p-3 text-right">Date d&apos;Importation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {historyRows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                      <td className="p-3 font-semibold text-slate-900 dark:text-white">
                        {row.municipalities?.name_fr || "Commune"}
                      </td>
                      <td className="p-3 font-mono">{row.year}</td>
                      <td className="p-3 font-mono text-slate-600 dark:text-slate-400">
                        {row.filename || "budget.xlsx"}
                      </td>
                      <td className="p-3 text-center">
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 font-bold border border-emerald-200 dark:border-emerald-500/20 text-[10px]">
                          {row.status || "Succès"}
                        </span>
                      </td>
                      <td className="p-3 text-right text-slate-500 dark:text-slate-400">
                        {new Date(row.created_at).toLocaleDateString("fr-FR")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-slate-500">
              Aucune importation enregistrée dans la base de données.
            </div>
          )}
        </motion.div>
      </div>
    </DashboardShell>
  );
}
