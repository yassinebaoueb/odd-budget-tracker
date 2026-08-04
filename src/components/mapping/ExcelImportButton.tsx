"use client";

import React, { useState, useRef } from "react";
import * as XLSX from "xlsx";
import { Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ExcelImportButtonProps {
  onImportComplete: () => void;
  disabled?: boolean;
}

export function ExcelImportButton({ onImportComplete, disabled }: ExcelImportButtonProps) {
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];

      // Parse one mapping per budget code. The coefficient belongs to the code.
      const mappingsToInsert: any[] = [];
      let errors = 0;

      for (const row of jsonData) {
        if (!row.CODE_ID) continue; // Skip if missing vital info

        const oddStr = row.ODD ?? row.ODD_1;
        const coeffStr = row.COEFF ?? row.COEFF_1;
        const signStr = row.SIGNE ?? "1";
        const justif = row.JUSTIFICATION || "";

        if (oddStr) {
          const sdg_number = Number(oddStr);
          const weight = Number(coeffStr) || 1.0;
          const sign = String(signStr) === "-1" ? "-1" : "1";

          if (isNaN(sdg_number) || sdg_number < 1 || sdg_number > 17 || weight <= 0 || weight > 1) {
            errors++;
            continue;
          }

          mappingsToInsert.push({
            budget_code_id: row.CODE_ID,
            sdg_number,
            weight,
            justification: justif,
            sign,
          });
        }
      }

      if (mappingsToInsert.length === 0) {
        if (errors > 0) {
          toast.error(`Aucun mapping valide trouvé. ${errors} erreur(s) détectée(s).`);
        } else {
          toast.warning("Le fichier ne contient aucun mapping.");
        }
        setIsImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      // Send to API route
      const response = await fetch("/api/mappings/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ mappings: mappingsToInsert }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Erreur lors de l'import");
      }

      toast.success(`${result.inserted} mapping(s) importe(s) avec succes !`, {
        description: "Un seul ODD est conserve par code budgetaire.",
      });

      onImportComplete(); // Refresh the parent page
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Erreur lors de la lecture du fichier Excel");
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".xlsx, .xls"
        className="hidden"
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled || isImporting}
        className="flex items-center gap-2 px-3 py-1.5 bg-[#005596] text-white rounded-lg hover:bg-[#00447a] transition-colors shadow-sm disabled:opacity-50 text-sm font-medium"
        title="Importer une matrice remplie pour générer les mappings"
      >
        {isImporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
        <span className="hidden sm:inline">Importer Mapping</span>
      </button>
    </>
  );
}
