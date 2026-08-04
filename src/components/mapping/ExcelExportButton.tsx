"use client";

import React, { useState } from "react";
import * as XLSX from "xlsx";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

interface ExcelExportButtonProps {
  disabled?: boolean;
}

export function ExcelExportButton({ disabled }: ExcelExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const supabase = createClient();
      
      // Fetch all active budget codes
      const { data: codes, error } = await supabase
        .from("budget_codes")
        .select("id, code, title_fr, category")
        .eq("is_active", true)
        .order("code", { ascending: true });

      if (error) throw error;
      if (!codes || codes.length === 0) {
        toast.error("Aucun code budgétaire trouvé.");
        return;
      }

      // One budget code belongs to one SDG. The coefficient is edited at code level.
      const excelData = codes.map(c => ({
        CODE_ID: c.id,
        CODE: c.code,
        LIBELLE: c.title_fr,
        CATEGORIE: c.category || "",
        ODD: "",
        COEFF: "1",
        SIGNE: "1",
        JUSTIFICATION: ""
      }));

      const ws = XLSX.utils.json_to_sheet(excelData);
      
      // Auto-size columns
      const colWidths = [
        { wch: 36 }, // CODE_ID
        { wch: 10 }, // CODE
        { wch: 60 }, // LIBELLE
        { wch: 20 }, // CATEGORIE
        { wch: 8 },  // ODD
        { wch: 10 }, // COEFF
        { wch: 8 },  // SIGNE
        { wch: 40 }, // JUSTIFICATION
      ];
      ws["!cols"] = colWidths;

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Matrice Mapping ODD");

      XLSX.writeFile(wb, "matrice_mapping_odd.xlsx");
      
      toast.success("Matrice vierge téléchargée avec succès");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Erreur lors de l'export Excel");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={disabled || isExporting}
      className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50 text-sm font-medium"
      title="Télécharger une matrice Excel vierge pour faire le mapping hors-ligne"
    >
      {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
      <span className="hidden sm:inline">Export Matrice</span>
    </button>
  );
}
