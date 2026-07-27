"use client";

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
  FileText,
  MapPin,
  Calendar
} from "lucide-react";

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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  return (
    <DashboardShell
      active="imports"
      title="Importation des données"
      subtitle="Module 3 - Nettoyage et validation des fichiers budgétaires"
      role={profile?.role === "admin" ? "admin" : "analyst"}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Upload Form */}
        <div className="space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"
          >
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-blue-500" />
              Nouveau fichier
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  Municipalité
                </label>
                <select
                  value={municipalityId}
                  onChange={(e) => setMunicipalityId(e.target.value)}
                  disabled={status === "cleaning" || status === "confirming" || status === "success"}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-2.5 disabled:opacity-50"
                >
                  <option value="">Sélectionnez une municipalité</option>
                  {municipalities.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name_fr} {m.name_ar ? `(${m.name_ar})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  Année
                </label>
                <input
                  type="number"
                  value={year}
                  onChange={(e) => setYear(parseInt(e.target.value))}
                  min={2000}
                  max={2035}
                  disabled={status === "cleaning" || status === "confirming" || status === "success"}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-2.5 disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Type de budget
                </label>
                <select
                  value={budgetType}
                  onChange={(e) => setBudgetType(e.target.value as any)}
                  disabled={status === "cleaning" || status === "confirming" || status === "success"}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-2.5 disabled:opacity-50"
                >
                  <option value="">Détection automatique</option>
                  <option value="expense">Dépenses (Depenses)</option>
                  <option value="revenue">Recettes (Recettes)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Fichier (Excel ou CSV)
                </label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-xl hover:border-blue-400 hover:bg-blue-50/50 transition-colors cursor-pointer relative group">
                  <div className="space-y-2 text-center">
                    <FileSpreadsheet className="mx-auto h-8 w-8 text-slate-400 group-hover:text-blue-500" />
                    <div className="text-sm text-slate-600">
                      <span className="font-semibold text-blue-600 hover:text-blue-500">
                        {file ? file.name : "Cliquez pour sélectionner"}
                      </span>
                      {!file && <p className="text-xs text-slate-500 mt-1">XLSX, XLS ou CSV jusqu'à 10MB</p>}
                    </div>
                  </div>
                  <input
                    type="file"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                    accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                    onChange={handleFileChange}
                    disabled={status === "cleaning" || status === "confirming" || status === "success"}
                  />
                </div>
              </div>

              {status !== "success" && (
                <button
                  onClick={handleClean}
                  disabled={!file || !municipalityId || !year || status === "cleaning" || status === "confirming"}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {status === "cleaning" ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Nettoyage en cours...
                    </>
                  ) : (
                    <>Nettoyer et analyser</>
                  )}
                </button>
              )}
            </div>
            
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0, marginTop: 0 }}
                  animate={{ opacity: 1, height: "auto", marginTop: 16 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-4 bg-red-50 text-red-800 text-sm rounded-xl border border-red-100 flex items-start gap-3 shadow-sm">
                    <AlertCircle className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
                    <div className="flex-1 overflow-hidden">
                      <p className="break-words font-medium">{error}</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Right Column: Validation Report & Preview */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div 
                key="report"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="space-y-6"
              >
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-green-300 transition-colors">
                    <div>
                      <p className="text-sm font-medium text-slate-500">Lignes valides</p>
                      <p className="text-2xl font-bold text-slate-900 mt-1">{result.validation?.valid_rows || 0}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    </div>
                  </div>
                  
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-amber-300 transition-colors">
                    <div>
                      <p className="text-sm font-medium text-slate-500">Avertissements</p>
                      <p className="text-2xl font-bold text-amber-600 mt-1">{result.validation?.total_warnings || 0}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center">
                      <AlertTriangle className="w-5 h-5 text-amber-500" />
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-red-300 transition-colors">
                    <div>
                      <p className="text-sm font-medium text-slate-500">Erreurs bloquantes</p>
                      <p className="text-2xl font-bold text-red-600 mt-1">{result.validation?.total_errors || 0}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                      <AlertCircle className="w-5 h-5 text-red-500" />
                    </div>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-blue-500" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        Aperçu validé (Année {year})
                      </h3>
                      <p className="text-sm text-slate-500">
                        Type détecté: {result.file_profile?.budget_type}
                      </p>
                    </div>
                  </div>
                  
                  {status === "success" ? (
                    <button
                      onClick={reset}
                      className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 font-medium transition-colors"
                    >
                      Nouvel import
                    </button>
                  ) : (
                    <button
                      onClick={handleConfirm}
                      disabled={status === "confirming" || (result.validation?.total_errors || 0) > 0 || (result.validation?.valid_rows || 0) === 0}
                      className="flex items-center justify-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {status === "confirming" ? (
                        <><Loader2 className="w-5 h-5 animate-spin" /> Importation...</>
                      ) : (
                        <>Confirmer l'importation</>
                      )}
                    </button>
                  )}
                </div>

                {/* Progress Bar Overlay */}
                <AnimatePresence>
                  {status === "confirming" && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: "auto" }}
                      exit={{ opacity: 0, y: -10, height: 0 }}
                      className="bg-white p-5 rounded-2xl border border-blue-200 shadow-sm overflow-hidden"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                          <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                          Création des codes et insertion des lignes en cours...
                        </span>
                        <span className="text-sm font-bold text-blue-600">{importProgress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                        <motion.div 
                          className="bg-blue-600 h-2.5 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${importProgress}%` }}
                          transition={{ duration: 0.5 }}
                        />
                      </div>
                      <p className="text-xs text-slate-500 mt-2 text-right">
                        Cette opération peut prendre jusqu'à 30 secondes pour créer les nouveaux codes.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Success Message Overlay */}
                <AnimatePresence>
                  {status === "success" && (
                    <motion.div 
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 text-green-800"
                    >
                      <CheckCircle2 className="w-6 h-6 text-green-600 shrink-0" />
                      <div>
                        <p className="font-bold">Import réussi !</p>
                        <p className="text-sm">Les données ont été enregistrées avec succès dans la base de données.</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Preview Table */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[500px]">
                  <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h3 className="font-bold text-slate-800">Données extraites</h3>
                    <span className="text-xs font-medium text-slate-500 bg-slate-200 px-2 py-1 rounded-md">
                      100 premières lignes
                    </span>
                  </div>
                  <div className="overflow-auto flex-1">
                    <table className="w-full text-sm text-left text-slate-500">
                      <thead className="text-xs text-slate-700 uppercase bg-slate-50 sticky top-0 shadow-sm">
                        <tr>
                          <th className="px-4 py-3">Code Mun.</th>
                          <th className="px-4 py-3">Municipalité</th>
                          <th className="px-4 py-3">Code Budg.</th>
                          <th className="px-4 py-3 max-w-[200px]">Titre</th>
                          <th className="px-4 py-3 text-right">Prévu (TND)</th>
                          <th className="px-4 py-3 text-right">Réalisé (TND)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(result.rows || []).slice(0, 100).map((row, i) => (
                          <tr key={i} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                            <td className="px-4 py-2 font-medium text-slate-900">{row.municipality_code}</td>
                            <td className="px-4 py-2">{row.municipality_name_ar}</td>
                            <td className="px-4 py-2 font-mono text-xs text-blue-600 bg-blue-50/50 rounded inline-block mt-1.5">{row.budget_code}</td>
                            <td className="px-4 py-2 truncate max-w-[200px]" title={row.budget_title}>{row.budget_title}</td>
                            <td className="px-4 py-2 text-right">{row.amount_planned?.toLocaleString('fr-FR', { minimumFractionDigits: 3, maximumFractionDigits: 3 })}</td>
                            <td className="px-4 py-2 text-right font-medium text-slate-700">{row.amount_realized?.toLocaleString('fr-FR', { minimumFractionDigits: 3, maximumFractionDigits: 3 })}</td>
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
                className="h-full min-h-[400px] bg-white rounded-2xl border border-slate-200 border-dashed flex items-center justify-center p-8"
              >
                <div className="text-center max-w-sm">
                  <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileSpreadsheet className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">Aucun fichier analysé</h3>
                  <p className="text-sm text-slate-500">
                    Sélectionnez la municipalité, l'année et un fichier Excel, puis cliquez sur "Nettoyer et analyser" pour générer un aperçu des données.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </DashboardShell>
  );
}
