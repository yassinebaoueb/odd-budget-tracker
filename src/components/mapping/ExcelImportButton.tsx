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

      // Parse one or many ODD mappings per budget code.
      const mappingsToInsert: any[] = [];
      let errors = 0;

      for (const row of jsonData) {
        if (!row.CODE_ID) continue; // Skip if missing vital info

        const justif = row.JUSTIFICATION || "";
        const mappingSlots = [
          { odd: row.ODD ?? row.ODD_1, coeff: row.COEFF ?? row.COEFF_1, sign: row.SIGNE ?? row.SIGNE_1 },
          { odd: row.ODD_2, coeff: row.COEFF_2, sign: row.SIGNE_2 },
          { odd: row.ODD_3, coeff: row.COEFF_3, sign: row.SIGNE_3 },
          { odd: row.ODD_4, coeff: row.COEFF_4, sign: row.SIGNE_4 },
          { odd: row.ODD_5, coeff: row.COEFF_5, sign: row.SIGNE_5 },
        ];
        const seenSdgs = new Set<number>();
        let totalWeight = 0;
        const rowMappings: any[] = [];

        for (const slot of mappingSlots) {
          const oddStr = slot.odd;
          if (!oddStr) continue;

          const sdg_number = Number(oddStr);
          const weight = Number(slot.coeff) || 1.0;
          const sign = String(slot.sign ?? "1") === "-1" ? "-1" : "1";

          if (
            isNaN(sdg_number) ||
            sdg_number < 1 ||
            sdg_number > 17 ||
            seenSdgs.has(sdg_number) ||
            weight <= 0 ||
            weight > 1
          ) {
            errors++;
            continue;
          }

          seenSdgs.add(sdg_number);
          totalWeight += weight;
          rowMappings.push({
            budget_code_id: row.CODE_ID,
            sdg_number,
            weight,
            justification: justif,
            sign,
          });
        }

        if (totalWeight > 1.0001) {
          errors += rowMappings.length || 1;
          continue;
        }

        mappingsToInsert.push(...rowMappings);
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
        description: "Plusieurs ODD peuvent etre conserves par code budgetaire.",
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
