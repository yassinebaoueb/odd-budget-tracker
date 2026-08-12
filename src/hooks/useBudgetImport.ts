import { useState, useEffect } from "react";
import { createBrowserClient } from "@supabase/ssr";

export type ValidationResult = {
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

export function useBudgetImport() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [file, setFile] = useState<File | null>(null);
  const [budgetType, setBudgetType] = useState<"expense" | "revenue" | "">("");
  
  // Required by BUSINESS_RULES.md
  const [municipalityId, setMunicipalityId] = useState<string>("");
  const [year, setYear] = useState<number>(new Date().getFullYear());
  
  const [municipalities, setMunicipalities] = useState<{ id: string; name_fr: string; name_ar: string | null }[]>([]);
  
  const [status, setStatus] = useState<"idle" | "cleaning" | "confirming" | "success" | "error">("idle");
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [importProgress, setImportProgress] = useState<number>(0);

  useEffect(() => {
    const fetchMunicipalities = async () => {
      const { data, error } = await supabase
        .from("municipalities")
        .select("id, name_fr, name_ar")
        .order("name_fr");
      if (!error && data) {
        setMunicipalities(data as unknown as { id: string; name_fr: string; name_ar: string | null }[]);
      }
    };
    fetchMunicipalities();
  }, [supabase]);

  const handleClean = async () => {
    if (!file || !municipalityId || !year) {
      setError("Veuillez remplir tous les champs obligatoires (Fichier, Municipalité, Année).");
      return;
    }

    setStatus("cleaning");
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

      data.rows = data.rows.map((row: any) => ({
        ...row,
        year: year,
      }));

      setResult(data);
      setStatus("idle");
    } catch (err: any) {
      setError(err.message);
      setStatus("error");
    }
  };

  const handleConfirm = async () => {
    if (!result || !result.rows || result.rows.length === 0) return;

    setStatus("confirming");
    setError(null);
    setImportProgress(0);

    const progressInterval = setInterval(() => {
      setImportProgress(prev => {
        if (prev >= 95) return prev;
        const increment = prev < 40 ? 10 : prev < 70 ? 5 : 2;
        return prev + increment;
      });
    }, 1000);

    try {
      const fileUrl = `budget_files/${municipalityId}/${year}/${file?.name || "import.xlsx"}`;

      const response = await fetch("/api/import/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rows: result.rows,
          municipality_id: municipalityId,
          year,
          file_name: file?.name || "import.xlsx",
          file_url: fileUrl,
          file_size_bytes: file?.size || 0,
        }),
      });

      const data = await response.json();

      clearInterval(progressInterval);

      if (!response.ok || data.status === "error") {
        throw new Error(data.message || "Failed to import the data");
      }

      setImportProgress(100);
      setStatus("success");
      setFile(null);
      setResult(null);
      setBudgetType("");
      
    } catch (err: any) {
      clearInterval(progressInterval);
      setError(err.message);
      setStatus("error");
    }
  };

  const reset = () => {
    setFile(null);
    setResult(null);
    setError(null);
    setStatus("idle");
  };

  return {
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
  };
}
