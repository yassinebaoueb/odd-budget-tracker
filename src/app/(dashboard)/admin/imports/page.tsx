"use client";

import DashboardShell from "@/components/layout/DashboardShell";
import { useState } from "react";
import { 
  FileSpreadsheet, 
  UploadCloud, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  AlertTriangle,
  FileText
} from "lucide-react";

type ValidationResult = {
  status: "success" | "error" | "partial";
  message?: string;
  file_profile: {
    format: string;
    budget_type: string;
  };
  validation: {
    total_raw_rows: number;
    valid_rows: number;
    error_rows: number;
    total_errors: number;
    total_warnings: number;
    errors: { row: number; field: string; message: string }[];
    warnings: { row: number | "multiple"; field: string; message: string }[];
  };
  stats: {
    municipalities_found: number;
    governorates_found: number;
    years: number[];
    unique_budget_codes: number;
    total_amount_planned: number;
    total_amount_realized: number;
  };
  rows: any[];
};

export default function ImportsPage() {
  const [file, setFile] = useState<File | null>(null);
  const [budgetType, setBudgetType] = useState<"expense" | "revenue" | "">("");
  const [isCleaning, setIsCleaning] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResult(null);
      setError(null);
    }
  };

  const handleClean = async () => {
    if (!file) return;

    setIsCleaning(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);
    if (budgetType) {
      formData.append("type", budgetType);
    }

    try {
      const response = await fetch("/api/import/clean", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || data.status === "error") {
        throw new Error(data.message || "Failed to process the file");
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsCleaning(false);
    }
  };

  const handleConfirm = async () => {
    if (!result || !result.rows || result.rows.length === 0) return;

    setIsConfirming(true);
    setError(null);

    try {
      const response = await fetch("/api/import/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rows: result.rows,
          file_name: file?.name || "import.xlsx",
          file_url: "temporary-storage-url", // Note: A real app would upload to Supabase Storage first
          file_size_bytes: file?.size || 0,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.status === "error") {
        throw new Error(data.message || "Failed to import the data");
      }

      alert("Import réussi! " + data.message);
      
      // Reset after success
      setFile(null);
      setResult(null);
      setBudgetType("");
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <DashboardShell
      active="imports"
      role="admin"
      title="Importation des données"
      subtitle="Module 3 - Nettoyage et validation des fichiers budgétaires"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Upload Form */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-blue-500" />
              Nouveau fichier
            </h2>

            <div className="space-y-4">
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
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                    onChange={handleFileChange}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Type de budget
                </label>
                <select
                  value={budgetType}
                  onChange={(e) => setBudgetType(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block p-2.5"
                >
                  <option value="">Détection automatique</option>
                  <option value="expense">Dépenses (Depenses)</option>
                  <option value="revenue">Recettes (Recettes)</option>
                </select>
              </div>

              <button
                onClick={handleClean}
                disabled={!file || isCleaning}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isCleaning ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Nettoyage en cours...
                  </>
                ) : (
                  <>Nettoyer et analyser</>
                )}
              </button>
            </div>
            
            {error && (
              <div className="mt-4 p-4 bg-red-50 text-red-800 text-sm rounded-xl border border-red-100 flex items-start gap-3 shadow-sm">
                <AlertCircle className="w-5 h-5 shrink-0 text-red-500 mt-0.5" />
                <div className="flex-1 overflow-hidden">
                  {(() => {
                    if (error.includes("Missing required columns")) {
                      const missingMatch = error.match(/Missing required columns after mapping:\s*\[(.*?)\]/);
                      if (missingMatch) {
                        const missingCols = missingMatch[1].replace(/['"]/g, '').split(', ');
                        return (
                          <div className="space-y-2">
                            <p className="font-bold text-red-900">Format de fichier invalide</p>
                            <p>Votre fichier Excel ne correspond pas au modèle standard attendu. Nous n'avons pas pu trouver les colonnes obligatoires suivantes :</p>
                            <ul className="list-disc pl-5 font-mono text-xs text-red-700 space-y-1">
                              {missingCols.map((col, i) => (
                                <li key={i}>{col}</li>
                              ))}
                            </ul>
                            <p className="pt-2 border-t border-red-200/60 mt-2 text-xs">
                              Veuillez vérifier les entêtes de votre fichier ou utiliser le modèle standard d'importation.
                            </p>
                          </div>
                        );
                      }
                    }
                    if (error.includes("Unsupported file extension")) {
                      return (
                        <div className="space-y-1">
                          <p className="font-bold text-red-900">Type de fichier non supporté</p>
                          <p>Veuillez utiliser uniquement des fichiers Excel (.xlsx, .xls) ou CSV (.csv).</p>
                        </div>
                      );
                    }
                    return <p className="break-words">{error}</p>;
                  })()}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Validation Report & Preview */}
        <div className="lg:col-span-2 space-y-6">
          {result ? (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Lignes valides</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{result.validation?.valid_rows || 0}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  </div>
                </div>
                
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">Avertissements</p>
                    <p className="text-2xl font-bold text-amber-600 mt-1">{result.validation?.total_warnings || 0}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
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
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {result.stats?.municipalities_found || 0} municipalités trouvées
                    </h3>
                    <p className="text-sm text-slate-500">
                      Année {(result.stats?.years || []).join(', ')} • Type: {result.file_profile?.budget_type}
                    </p>
                  </div>
                </div>
                
                <button
                  onClick={handleConfirm}
                  disabled={isConfirming || (result.validation?.total_errors || 0) > 0 || (result.validation?.valid_rows || 0) === 0}
                  className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isConfirming ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Importation...</>
                  ) : (
                    <>Confirmer l'importation</>
                  )}
                </button>
              </div>

              {/* Preview Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[500px]">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <h3 className="font-bold text-slate-800">Aperçu des données nettoyées</h3>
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
                        <tr key={i} className="border-b border-slate-100 hover:bg-slate-50/50">
                          <td className="px-4 py-2 font-medium text-slate-900">{row.municipality_code}</td>
                          <td className="px-4 py-2">{row.municipality_name_ar}</td>
                          <td className="px-4 py-2 font-mono text-xs">{row.budget_code}</td>
                          <td className="px-4 py-2 truncate max-w-[200px]" title={row.budget_title}>{row.budget_title}</td>
                          <td className="px-4 py-2 text-right">{row.amount_planned?.toLocaleString('fr-FR', { minimumFractionDigits: 3, maximumFractionDigits: 3 })}</td>
                          <td className="px-4 py-2 text-right">{row.amount_realized?.toLocaleString('fr-FR', { minimumFractionDigits: 3, maximumFractionDigits: 3 })}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div className="h-full min-h-[400px] bg-white rounded-2xl border border-slate-200 border-dashed flex items-center justify-center p-8">
              <div className="text-center max-w-sm">
                <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileSpreadsheet className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Aucun fichier analysé</h3>
                <p className="text-sm text-slate-500">
                  Sélectionnez un fichier Excel ou CSV sur la gauche, puis cliquez sur "Nettoyer et analyser" pour générer un aperçu des données.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </DashboardShell>
  );
}
