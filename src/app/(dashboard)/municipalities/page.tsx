"use client";

import DashboardShell from "@/components/layout/DashboardShell";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  BarChart3,
  Building2,
  CheckCircle2,
  Download,
  Eye,
  MapPinned,
  Pencil,
  Plus,
  Power,
  RotateCcw,
  Save,
  Search,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type Municipality = {
  id: string;
  nameFr: string;
  nameAr: string;
  governorate: string;
  code: string;
  population: number;
  years: string;
  isActive: boolean;
  budgetImports: number;
  budgetTotal: number;
  sdgScore: number;
  budgetLineCount: number;
  lastImportAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

type GovernorateRecord = {
  id: number;
  name_fr: string;
};

type MunicipalityForm = {
  nameFr: string;
  nameAr: string;
  governorate: string;
  code: string;
  population: string;
  years: string;
};

const emptyForm: MunicipalityForm = {
  nameFr: "",
  nameAr: "",
  governorate: "Tunis",
  code: "",
  population: "",
  years: "",
};

const initialMunicipalities: Municipality[] = [
  {
    id: "demo-1",
    nameFr: "Municipalite de Tunis",
    nameAr: "-",
    governorate: "Tunis",
    code: "MUN-001",
    population: 638845,
    years: "2022, 2023, 2024",
    isActive: true,
    budgetImports: 3,
    budgetTotal: 1600000,
    sdgScore: 42,
    budgetLineCount: 128,
    lastImportAt: "2024-05-10T10:30:00Z",
    createdAt: "2024-01-15T09:00:00Z",
    updatedAt: "2024-05-10T10:30:00Z",
  },
  {
    id: "demo-2",
    nameFr: "La Marsa",
    nameAr: "-",
    governorate: "Tunis",
    code: "MUN-002",
    population: 92987,
    years: "2023, 2024",
    isActive: true,
    budgetImports: 2,
    budgetTotal: 720000,
    sdgScore: 33,
    budgetLineCount: 74,
    lastImportAt: "2024-04-18T08:00:00Z",
    createdAt: "2024-01-18T09:00:00Z",
    updatedAt: "2024-04-18T08:00:00Z",
  },
  {
    id: "demo-3",
    nameFr: "Municipalite de Sousse",
    nameAr: "-",
    governorate: "Sousse",
    code: "MUN-031",
    population: 221530,
    years: "2021, 2022, 2023",
    isActive: true,
    budgetImports: 3,
    budgetTotal: 940000,
    sdgScore: 36,
    budgetLineCount: 96,
    lastImportAt: "2023-12-02T11:00:00Z",
    createdAt: "2024-01-20T09:00:00Z",
    updatedAt: "2023-12-02T11:00:00Z",
  },
  {
    id: "demo-4",
    nameFr: "Municipalite de Sfax",
    nameAr: "-",
    governorate: "Sfax",
    code: "MUN-061",
    population: 330440,
    years: "2022, 2023",
    isActive: false,
    budgetImports: 2,
    budgetTotal: 1110000,
    sdgScore: 31,
    budgetLineCount: 82,
    lastImportAt: "2023-11-14T14:00:00Z",
    createdAt: "2024-01-22T09:00:00Z",
    updatedAt: "2023-11-14T14:00:00Z",
  },
];

const governorates = [
  "Tous",
  "Tunis",
  "Ariana",
  "Ben Arous",
  "Manouba",
  "Nabeul",
  "Sousse",
  "Sfax",
  "Monastir",
  "Mahdia",
];

const editableGovernorates = governorates.filter((item) => item !== "Tous");
const storageKey = "odd-budget-tracker.municipalities";
const budgetYearOptions = ["2020", "2021", "2022", "2023", "2024", "2025"];
const pageSizeOptions = [5, 10, 20, 50];

export default function MunicipalitiesPage() {
  const [municipalities, setMunicipalities] = useState(initialMunicipalities);
  const [search, setSearch] = useState("");
  const [governorate, setGovernorate] = useState("Tous");
  const [statusFilter, setStatusFilter] = useState("Tous");
  const [yearFilter, setYearFilter] = useState("Toutes");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(initialMunicipalities[0].id);
  const [formData, setFormData] = useState<MunicipalityForm>(emptyForm);
  const [error, setError] = useState("");
  const [bulkImportText, setBulkImportText] = useState("");
  const [bulkImportError, setBulkImportError] = useState("");
  const [governorateRecords, setGovernorateRecords] = useState<GovernorateRecord[]>([]);
  const [isLoadingDb, setIsLoadingDb] = useState(true);
  const [dbStatus, setDbStatus] = useState("");

  useEffect(() => {
    const loadMunicipalitiesFromDb = async () => {
      const supabase = createClient();

      const { data: governoratesData, error: governoratesError } = await (supabase as any)
        .from("governorates")
        .select("id, name_fr")
        .order("name_fr");

      if (governoratesError || !governoratesData?.length) {
        const savedMunicipalities = window.localStorage.getItem(storageKey);

        if (savedMunicipalities) {
          setMunicipalities(
            (JSON.parse(savedMunicipalities) as Municipality[]).map(normalizeMunicipality)
          );
        }

        setDbStatus("Lecture Supabase indisponible, affichage local.");
        setIsLoadingDb(false);
        return;
      }

      setGovernorateRecords(governoratesData);

      const { data: municipalitiesData, error: municipalitiesError } = await (supabase as any)
        .from("municipalities")
        .select(
          "id, name_fr, name_ar, governorate_id, municipality_code, population, is_active, created_at, updated_at, years_available, budget_total, sdg_score, governorates(name_fr)"
        )
        .order("created_at", { ascending: false });

      if (municipalitiesError) {
        const { data: fallbackData, error: fallbackError } = await (supabase as any)
          .from("municipalities")
          .select(
            "id, name_fr, name_ar, governorate_id, municipality_code, population, is_active, created_at, updated_at, governorates(name_fr)"
          )
          .order("created_at", { ascending: false });

        if (fallbackError) {
          setDbStatus(`Erreur lecture Supabase: ${fallbackError.message}`);
          setIsLoadingDb(false);
          return;
        }

        setMunicipalities(mapMunicipalitiesFromDb(fallbackData ?? [], governoratesData));
        setDbStatus("Donnees synchronisees avec Supabase. Lancez la migration 017 pour enregistrer annees/score/budget.");
        setIsLoadingDb(false);
        return;
      }

      const municipalityIds = (municipalitiesData ?? []).map((municipality: any) => municipality.id);
      const metrics = await loadMunicipalityMetrics(supabase, municipalityIds);

      setMunicipalities(mapMunicipalitiesFromDb(municipalitiesData ?? [], governoratesData, metrics));

      setDbStatus("Donnees synchronisees avec Supabase.");
      setIsLoadingDb(false);
    };

    loadMunicipalitiesFromDb();
  }, []);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(municipalities));
  }, [municipalities]);

  const availableYears = useMemo(() => {
    const years = municipalities.flatMap((municipality) =>
      municipality.years.match(/\d{4}/g) ?? []
    );

    return Array.from(new Set(years)).sort();
  }, [municipalities]);

  const filteredMunicipalities = useMemo(() => {
    return municipalities.filter((municipality) => {
      const normalizedSearch = search.toLowerCase();
      const matchesSearch =
        municipality.nameFr.toLowerCase().includes(normalizedSearch) ||
        municipality.code.toLowerCase().includes(normalizedSearch) ||
        municipality.governorate.toLowerCase().includes(normalizedSearch);
      const matchesGovernorate =
        governorate === "Tous" || municipality.governorate === governorate;
      const matchesStatus =
        statusFilter === "Tous" ||
        (statusFilter === "Actives" && municipality.isActive) ||
        (statusFilter === "Inactives" && !municipality.isActive);
      const matchesYear = yearFilter === "Toutes" || municipality.years.includes(yearFilter);

      return matchesSearch && matchesGovernorate && matchesStatus && matchesYear;
    });
  }, [municipalities, search, governorate, statusFilter, yearFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, governorate, statusFilter, yearFilter, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredMunicipalities.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStart = filteredMunicipalities.length
    ? (safeCurrentPage - 1) * pageSize + 1
    : 0;
  const pageEnd = Math.min(safeCurrentPage * pageSize, filteredMunicipalities.length);
  const paginatedMunicipalities = filteredMunicipalities.slice(
    (safeCurrentPage - 1) * pageSize,
    safeCurrentPage * pageSize
  );
  const paginationPages = Array.from({ length: Math.min(totalPages, 3) }, (_, index) => index + 1);

  const totalPopulation = municipalities.reduce(
    (total, municipality) => total + municipality.population,
    0
  );
  const activeCount = municipalities.filter((municipality) => municipality.isActive).length;
  const governorateCount = new Set(municipalities.map((municipality) => municipality.governorate))
    .size;
  const totalBudgetImports = municipalities.reduce(
    (total, municipality) => total + municipality.budgetImports,
    0
  );
  const selectedMunicipality =
    municipalities.find((municipality) => municipality.id === selectedDetailId) ??
    paginatedMunicipalities[0] ??
    municipalities[0];

  const resetForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setError("");
  };

  const selectedYears: string[] = formData.years.match(/\d{4}/g) ?? [];

  const updateSelectedYears = (years: string[]) => {
    setFormData({ ...formData, years: years.sort().join(", ") });
  };

  const addBudgetYear = (year: string) => {
    if (!year || selectedYears.includes(year)) {
      return;
    }

    updateSelectedYears([...selectedYears, year]);
  };

  const removeBudgetYear = (year: string) => {
    updateSelectedYears(selectedYears.filter((item) => item !== year));
  };

  const validateForm = () => {
    if (!formData.nameFr.trim()) {
      return "Le nom de la municipalite est obligatoire.";
    }

    if (!formData.code.trim()) {
      return "Le code administratif est obligatoire.";
    }

    if (formData.population && Number(formData.population) < 0) {
      return "La population doit etre positive.";
    }

    if (!selectedYears.length) {
      return "Selectionnez au moins une annee budgetaire.";
    }

    const duplicatedCode = municipalities.some(
      (municipality) =>
        municipality.code.toLowerCase() === formData.code.trim().toLowerCase() &&
        municipality.id !== editingId
    );

    if (duplicatedCode) {
      return "Ce code administratif existe deja.";
    }

    return "";
  };

  const getGovernorateId = (governorateName: string) => {
    return (
      governorateRecords.find((record) => record.name_fr === governorateName)?.id ??
      governorateRecords.find((record) => record.name_fr === "Tunis")?.id ??
      1
    );
  };

  const mapSavedMunicipality = (
    savedMunicipality: any,
    sourceMunicipality: Partial<Municipality>
  ): Municipality => {
    return normalizeMunicipality({
      id: savedMunicipality.id,
      nameFr: savedMunicipality.name_fr,
      nameAr: savedMunicipality.name_ar || "-",
      governorate:
        governorateRecords.find((record) => record.id === savedMunicipality.governorate_id)
          ?.name_fr ??
        sourceMunicipality.governorate ??
        "Tunis",
      code: savedMunicipality.municipality_code ?? "",
      population: savedMunicipality.population ?? 0,
      years: sourceMunicipality.years ?? "2025",
      isActive: Boolean(savedMunicipality.is_active),
      budgetImports: sourceMunicipality.budgetImports ?? 1,
      budgetTotal: sourceMunicipality.budgetTotal ?? 350000,
      sdgScore: sourceMunicipality.sdgScore ?? 26,
      budgetLineCount: sourceMunicipality.budgetLineCount ?? 0,
      lastImportAt: sourceMunicipality.lastImportAt ?? null,
      createdAt: savedMunicipality.created_at ?? sourceMunicipality.createdAt ?? null,
      updatedAt: savedMunicipality.updated_at ?? sourceMunicipality.updatedAt ?? null,
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      toast.error(validationError);
      return;
    }

    const nextMunicipality: Omit<
      Municipality,
      "id" | "isActive" | "budgetLineCount" | "lastImportAt" | "createdAt" | "updatedAt"
    > = {
      nameFr: formData.nameFr.trim(),
      nameAr: formData.nameAr.trim() || "-",
      governorate: formData.governorate,
      code: formData.code.trim(),
      population: Number(formData.population) || 0,
      years: formData.years.trim() || "Non renseigne",
      budgetImports: selectedYears.length,
      budgetTotal: selectedYears.length * 350000,
      sdgScore: Math.min(75, 20 + selectedYears.length * 6),
    };

    const supabase = createClient();
    const payload = {
      name_fr: nextMunicipality.nameFr,
      name_ar: nextMunicipality.nameAr,
      governorate_id: getGovernorateId(nextMunicipality.governorate),
      municipality_code: nextMunicipality.code,
      population: nextMunicipality.population,
      updated_at: new Date().toISOString(),
    };
    const payloadWithMetrics = {
      ...payload,
      years_available: nextMunicipality.years,
      budget_total: nextMunicipality.budgetTotal,
      sdg_score: nextMunicipality.sdgScore,
    };

    if (editingId) {
      let { data, error: updateError } = await (supabase as any)
        .from("municipalities")
        .update(payloadWithMetrics as any)
        .eq("id", editingId)
        .select("id, name_fr, name_ar, governorate_id, municipality_code, population, is_active, created_at, updated_at")
        .single();

      if (updateError && updateError.message?.includes("years_available")) {
        const fallbackResult = await (supabase as any)
          .from("municipalities")
          .update(payload as any)
          .eq("id", editingId)
          .select("id, name_fr, name_ar, governorate_id, municipality_code, population, is_active, created_at, updated_at")
          .single();
        data = fallbackResult.data;
        updateError = fallbackResult.error;
      }

      if (updateError) {
        const message = formatSupabaseMutationError(updateError);
        setError(message);
        toast.error(message);
        return;
      }

      const saved = mapSavedMunicipality(data, nextMunicipality);
      setMunicipalities((current) =>
        current.map((municipality) => (municipality.id === editingId ? saved : municipality))
      );
      setSelectedDetailId(saved.id);
      toast.success("Commune modifiee avec succes.");
    } else {
      let { data, error: insertError } = await (supabase as any)
        .from("municipalities")
        .insert({ ...payloadWithMetrics, is_active: true } as any)
        .select("id, name_fr, name_ar, governorate_id, municipality_code, population, is_active, created_at, updated_at")
        .single();

      if (insertError && insertError.message?.includes("years_available")) {
        const fallbackResult = await (supabase as any)
          .from("municipalities")
          .insert({ ...payload, is_active: true } as any)
          .select("id, name_fr, name_ar, governorate_id, municipality_code, population, is_active, created_at, updated_at")
          .single();
        data = fallbackResult.data;
        insertError = fallbackResult.error;
      }

      if (insertError) {
        const message = formatSupabaseMutationError(insertError);
        setError(message);
        toast.error(message);
        return;
      }

      const saved = mapSavedMunicipality(data, { ...nextMunicipality, isActive: true });
      setMunicipalities((current) => [saved, ...current]);
      setSelectedDetailId(saved.id);
      toast.success("Commune ajoutee avec succes.");
    }

    setDbStatus("Modification enregistree dans Supabase.");
    resetForm();
  };

  const editMunicipality = (municipality: Municipality) => {
    setEditingId(municipality.id);
    setError("");
    setFormData({
      nameFr: municipality.nameFr,
      nameAr: municipality.nameAr === "-" ? "" : municipality.nameAr,
      governorate: municipality.governorate,
      code: municipality.code,
      population: municipality.population ? String(municipality.population) : "",
      years: municipality.years === "Non renseigne" ? "" : municipality.years,
    });
  };

  const toggleMunicipalityStatus = async (id: string) => {
    const municipality = municipalities.find((item) => item.id === id);
    if (!municipality) {
      return;
    }

    const supabase = createClient();
    const { error: updateError } = await (supabase as any)
      .from("municipalities")
      .update({ is_active: !municipality.isActive, updated_at: new Date().toISOString() } as any)
      .eq("id", id);

    if (updateError) {
      const message = formatSupabaseMutationError(updateError);
      setError(message);
      toast.error(message);
      return;
    }

    setMunicipalities((current) =>
      current.map((municipality) =>
        municipality.id === id
          ? { ...municipality, isActive: !municipality.isActive }
          : municipality
      )
    );
    setDbStatus("Statut enregistre dans Supabase.");
    toast.success(municipality.isActive ? "Commune desactivee avec succes." : "Commune activee avec succes.");
  };

  const deleteMunicipality = async (id: string) => {
    const municipality = municipalities.find((item) => item.id === id);
    if (!municipality) {
      return;
    }

    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer cette municipalite ?\n\n${municipality.nameFr} sera desactivee, pas supprimee definitivement.`
    );

    if (!confirmed) {
      return;
    }

    const supabase = createClient();
    const { error: deleteError } = await (supabase as any)
      .from("municipalities")
      .update({ is_active: false, updated_at: new Date().toISOString() } as any)
      .eq("id", id);

    if (deleteError) {
      const message = formatSupabaseMutationError(deleteError);
      setError(message);
      toast.error(message);
      return;
    }

    setMunicipalities((current) =>
      current.map((municipality) =>
        municipality.id === id ? { ...municipality, isActive: false } : municipality
      )
    );
    if (editingId === id) {
      resetForm();
    }
    setDbStatus("Commune desactivee dans Supabase.");
    toast.success("Commune desactivee avec succes.");
  };

  const resetDemoData = () => {
    setMunicipalities(initialMunicipalities);
    setSearch("");
    setGovernorate("Tous");
    setStatusFilter("Tous");
    setYearFilter("Toutes");
    setSelectedDetailId(initialMunicipalities[0].id);
    resetForm();
  };

  const showMunicipalityDetail = (id: string) => {
    setSelectedDetailId(id);
    window.requestAnimationFrame(() => {
      document
        .getElementById("municipality-detail")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleCsvUpload = (file: File | null) => {
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setBulkImportText(String(reader.result ?? ""));
      setBulkImportError("");
      toast.success("Fichier CSV charge. Verifiez le contenu puis cliquez sur Importer.");
    };
    reader.onerror = () => {
      toast.error("Impossible de lire le fichier CSV.");
    };
    reader.readAsText(file, "utf-8");
  };

  const importMunicipalities = async () => {
    const rows = bulkImportText
      .split(/\r?\n/)
      .map((row) => row.trim())
      .filter(Boolean);

    if (!rows.length) {
      setBulkImportError("Collez au moins une ligne a importer.");
      return;
    }

    const existingCodes = new Set(municipalities.map((municipality) => municipality.code.toLowerCase()));
    const imported: Municipality[] = [];
    const errors: string[] = [];

    rows.forEach((row, index) => {
      const [nameFr, governorateName, code, population = "0", years = "2025"] = row
        .split(";")
        .map((cell) => cell.trim());

      if (!nameFr || !governorateName || !code) {
        errors.push(`Ligne ${index + 1}: nom, gouvernorat et code sont obligatoires.`);
        return;
      }

      if (existingCodes.has(code.toLowerCase())) {
        errors.push(`Ligne ${index + 1}: code ${code} deja existant.`);
        return;
      }

      existingCodes.add(code.toLowerCase());
      const parsedYears = years.match(/\d{4}/g) ?? [];

      imported.push({
        id: `pending-${Date.now()}-${index}`,
        nameFr,
        nameAr: "-",
        governorate: governorateName,
        code,
        population: Number(population) || 0,
        years: parsedYears.length ? parsedYears.join(", ") : "2025",
        isActive: true,
        budgetImports: Math.max(1, parsedYears.length),
        budgetTotal: Math.max(1, parsedYears.length) * 350000,
        sdgScore: Math.min(75, 20 + Math.max(1, parsedYears.length) * 6),
        budgetLineCount: 0,
        lastImportAt: null,
        createdAt: null,
        updatedAt: null,
      });
    });

    if (errors.length) {
      setBulkImportError(errors.slice(0, 3).join(" "));
      return;
    }

    const supabase = createClient();
    const basePayload = imported.map((municipality) => ({
      name_fr: municipality.nameFr,
      name_ar: municipality.nameAr,
      governorate_id: getGovernorateId(municipality.governorate),
      municipality_code: municipality.code,
      population: municipality.population,
      is_active: true,
      updated_at: new Date().toISOString(),
    }));
    const payloadWithMetrics = basePayload.map((payload, index) => ({
      ...payload,
      years_available: imported[index].years,
      budget_total: imported[index].budgetTotal,
      sdg_score: imported[index].sdgScore,
    }));

    let { data, error: insertError } = await (supabase as any)
      .from("municipalities")
      .insert(payloadWithMetrics as any)
      .select("id, name_fr, name_ar, governorate_id, municipality_code, population, is_active, created_at, updated_at");

    if (insertError && insertError.message?.includes("years_available")) {
      const fallbackResult = await (supabase as any)
        .from("municipalities")
        .insert(basePayload as any)
        .select("id, name_fr, name_ar, governorate_id, municipality_code, population, is_active, created_at, updated_at");
      data = fallbackResult.data;
      insertError = fallbackResult.error;
    }

    if (insertError) {
      const message = formatSupabaseMutationError(insertError);
      setBulkImportError(message);
      toast.error(message);
      return;
    }

    const savedMunicipalities = (data ?? []).map((savedMunicipality: any, index: number) =>
      mapSavedMunicipality(savedMunicipality, imported[index])
    );

    setMunicipalities((current) => [...savedMunicipalities, ...current]);
    setSelectedDetailId(savedMunicipalities[0]?.id ?? selectedDetailId);
    setBulkImportText("");
    setBulkImportError("");
    setDbStatus(`${savedMunicipalities.length} commune(s) importee(s) dans Supabase.`);
    toast.success(`${savedMunicipalities.length} commune(s) importee(s) avec succes.`);
  };

  const exportCsv = () => {
    const header = [
      "Nom FR",
      "Nom AR",
      "Gouvernorat",
      "Code administratif",
      "Population",
      "Annees budgetaires",
      "Budgets importes",
      "Budget total",
      "Score ODD",
      "Statut",
    ];
    const rows = filteredMunicipalities.map((municipality) => [
      municipality.nameFr,
      municipality.nameAr,
      municipality.governorate,
      municipality.code,
      String(municipality.population),
      municipality.years,
      String(municipality.budgetImports),
      String(municipality.budgetTotal),
      `${municipality.sdgScore}%`,
      municipality.isActive ? "Actif" : "Inactif",
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "municipalites.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardShell
      active="municipalities"
      title="Gestion des municipalites"
      subtitle="Module 2 - Ajouter, modifier et suivre les communes tunisiennes"
      role="admin"
    >
      <div className="module-stack">
        <section className="module-hero">
          <div>
            <p className="module-stat-label">Referentiel territorial</p>
            <h2 className="module-hero-title">Base des communes tunisiennes</h2>
            <p className="module-hero-text">
              Ce module centralise les informations des municipalites: nom,
              gouvernorat, code administratif, population et annees budgetaires
              disponibles.
            </p>
            <p className="module-sync-status">
              {isLoadingDb ? "Chargement depuis Supabase..." : dbStatus}
            </p>
          </div>
          <div className="module-hero-mark">
            <MapPinned className="w-8 h-8" />
          </div>
        </section>

        <div className="module-stats-grid">
          <StatCard
            title="Municipalites"
            value={municipalities.length.toString()}
            icon={<Building2 className="w-6 h-6" />}
          />
          <StatCard
            title="Communes actives"
            value={activeCount.toString()}
            icon={<CheckCircle2 className="w-6 h-6" />}
          />
          <StatCard
            title="Gouvernorats"
            value={governorateCount.toString()}
            icon={<Users className="w-6 h-6" />}
          />
          <StatCard
            title="Budgets importes"
            value={totalBudgetImports.toString()}
            icon={<Upload className="w-6 h-6" />}
          />
        </div>

        <div className="module-grid">
          <section className="module-card">
            <div className="module-card-header">
              <div>
                <h2 className="module-card-title">Liste des communes</h2>
                <p className="module-card-subtitle">
                  {filteredMunicipalities.length} resultat(s) sur {municipalities.length}
                </p>
              </div>
              <div className="module-toolbar">
                <div className="module-search">
                  <Search />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Rechercher..."
                    className="module-control"
                  />
                </div>
                <select
                  value={governorate}
                  onChange={(event) => setGovernorate(event.target.value)}
                  className="module-control"
                >
                  {governorates.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="module-control"
                >
                  <option value="Tous">Tous les statuts</option>
                  <option value="Actives">Actives</option>
                  <option value="Inactives">Inactives</option>
                </select>
                <select
                  value={yearFilter}
                  onChange={(event) => setYearFilter(event.target.value)}
                  className="module-control"
                >
                  <option value="Toutes">Toutes les annees</option>
                  {availableYears.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
                <button type="button" className="module-icon-button" title="Exporter CSV" onClick={exportCsv}>
                  <Download className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  className="module-icon-button"
                  title="Reinitialiser les donnees demo"
                  onClick={resetDemoData}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="module-table-wrap">
              <table className="module-table">
                <thead>
                  <tr>
                    <th>Commune</th>
                    <th>Gouvernorat</th>
                    <th>Code</th>
                    <th>Population</th>
                    <th>Annees</th>
                    <th>Budgets</th>
                    <th>Score</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedMunicipalities.map((municipality) => (
                    <tr key={municipality.id}>
                      <td>
                        <p className="table-main-text">{municipality.nameFr}</p>
                        <p className="table-muted-text">{municipality.nameAr}</p>
                      </td>
                      <td>{municipality.governorate}</td>
                      <td>
                        <span className="code-chip">{municipality.code}</span>
                      </td>
                      <td>{new Intl.NumberFormat("fr-FR").format(municipality.population)}</td>
                      <td>
                        <YearBadges years={municipality.years} />
                      </td>
                      <td>{municipality.budgetImports}</td>
                      <td>
                        <span className="score-chip">{municipality.sdgScore}%</span>
                      </td>
                      <td>
                        <span
                          className={`status-chip ${
                            municipality.isActive ? "active" : "inactive"
                          }`}
                        >
                          {municipality.isActive ? "Actif" : "Inactif"}
                        </span>
                      </td>
                      <td>
                        <div className="module-actions">
                          <button
                            type="button"
                            className="module-icon-button"
                            title="Voir la fiche"
                            onClick={() => showMunicipalityDetail(municipality.id)}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <Link
                            href={`/overview?municipality=${encodeURIComponent(municipality.nameFr)}`}
                            className="module-icon-button"
                            title="Voir dashboard"
                          >
                            <BarChart3 className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            className="module-icon-button"
                            title="Modifier"
                            onClick={() => editMunicipality(municipality)}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            className="module-icon-button"
                            title={municipality.isActive ? "Desactiver" : "Activer"}
                            onClick={() => toggleMunicipalityStatus(municipality.id)}
                          >
                            <Power className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            className="module-icon-button danger"
                            title="Desactiver avec confirmation"
                            onClick={() => deleteMunicipality(municipality.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="module-pagination">
              <p>
                Affichage de {pageStart} a {pageEnd} sur {filteredMunicipalities.length} entrees
              </p>
              <div className="module-pagination-controls">
                <button
                  type="button"
                  className="module-page-button"
                  disabled={safeCurrentPage === 1}
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {paginationPages.map((page) => (
                  <button
                    key={page}
                    type="button"
                    className={`module-page-button ${safeCurrentPage === page ? "active" : ""}`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}
                {totalPages > 4 && <span className="module-page-ellipsis">...</span>}
                {totalPages > 3 && (
                  <button
                    type="button"
                    className={`module-page-button ${
                      safeCurrentPage === totalPages ? "active" : ""
                    }`}
                    onClick={() => setCurrentPage(totalPages)}
                  >
                    {totalPages}
                  </button>
                )}
                <button
                  type="button"
                  className="module-page-button"
                  disabled={safeCurrentPage === totalPages}
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <select
                value={pageSize}
                onChange={(event) => setPageSize(Number(event.target.value))}
                className="module-page-size"
              >
                {pageSizeOptions.map((size) => (
                  <option key={size} value={size}>
                    {size} / page
                  </option>
                ))}
              </select>
            </div>
          </section>

          <section id="municipality-detail" className="module-card module-form-card">
            <div className="module-form-intro">
              <div className="module-form-icon">
                {editingId ? <Pencil className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              </div>
              <div>
                <h2 className="module-card-title">
                  {editingId ? "Modifier la commune" : "Ajouter une commune"}
                </h2>
                <p className="module-card-subtitle">
                  {editingId ? "Mise a jour locale." : "Creation locale avant connexion Supabase."}
                </p>
              </div>
            </div>

            {error && <p className="module-error">{error}</p>}

            <form onSubmit={handleSubmit} className="module-form">
              <Field label="Nom en francais">
                <input
                  value={formData.nameFr}
                  onChange={(event) => setFormData({ ...formData, nameFr: event.target.value })}
                  className={fieldClassName}
                  placeholder="Municipalite de ..."
                />
              </Field>
              <Field label="Nom en arabe">
                <input
                  value={formData.nameAr}
                  onChange={(event) => setFormData({ ...formData, nameAr: event.target.value })}
                  className={fieldClassName}
                  placeholder="Nom arabe"
                />
              </Field>
              <Field label="Gouvernorat">
                <select
                  value={formData.governorate}
                  onChange={(event) =>
                    setFormData({ ...formData, governorate: event.target.value })
                  }
                  className={fieldClassName}
                >
                  {editableGovernorates.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Code administratif">
                <input
                  value={formData.code}
                  onChange={(event) => setFormData({ ...formData, code: event.target.value })}
                  className={fieldClassName}
                  placeholder="MUN-000"
                />
              </Field>
              <Field label="Population">
                <input
                  type="number"
                  min="0"
                  value={formData.population}
                  onChange={(event) =>
                    setFormData({ ...formData, population: event.target.value })
                  }
                  className={fieldClassName}
                  placeholder="0"
                />
              </Field>
              <Field label="Annees budgetaires disponibles">
                <div className="module-year-select">
                  <div className="module-year-tags">
                    {selectedYears.length ? (
                      selectedYears.map((year) => (
                        <button
                          key={year}
                          type="button"
                          className="module-year-tag"
                          onClick={() => removeBudgetYear(year)}
                        >
                          {year}
                          <X className="w-3 h-3" />
                        </button>
                      ))
                    ) : (
                      <span className="module-year-placeholder">Selectionner les annees</span>
                    )}
                  </div>
                  <select
                    value=""
                    onChange={(event) => addBudgetYear(event.target.value)}
                    className="module-year-dropdown"
                  >
                    <option value="">Ajouter</option>
                    {budgetYearOptions
                      .filter((year) => !selectedYears.includes(year))
                      .map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                  </select>
                </div>
              </Field>

              <button type="submit" className="module-primary-button">
                {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {editingId ? "Enregistrer" : "Ajouter la commune"}
              </button>

              {editingId && (
                <button type="button" className="module-secondary-button" onClick={resetForm}>
                  <X className="w-4 h-4" />
                  Annuler la modification
                </button>
              )}
            </form>
          </section>
        </div>

        <div className="municipality-detail-grid">
          <section className="module-card module-form-card">
            <div className="module-card-header compact-card-header">
              <div>
                <h2 className="module-card-title">Fiche detail municipalite</h2>
                <p className="module-card-subtitle">
                  Population, gouvernorat, budget total, score ODD et annees disponibles.
                </p>
              </div>
              {selectedMunicipality && (
                <Link
                  href={`/overview?municipality=${encodeURIComponent(selectedMunicipality.nameFr)}`}
                  className="module-secondary-button"
                >
                  <BarChart3 className="w-4 h-4" />
                  Voir dashboard
                </Link>
              )}
            </div>

            {selectedMunicipality ? (
              <div className="municipality-profile">
                <div className="municipality-profile-main">
                  <div className="module-hero-mark">
                    <Building2 className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="module-stat-label">{selectedMunicipality.code}</p>
                    <h3>{selectedMunicipality.nameFr}</h3>
                    <p>{selectedMunicipality.governorate}</p>
                  </div>
                </div>
                <div className="municipality-profile-stats">
                  <MiniStat label="Population" value={new Intl.NumberFormat("fr-FR").format(selectedMunicipality.population)} />
                  <MiniStat label="Budget total" value={`${new Intl.NumberFormat("fr-FR").format(selectedMunicipality.budgetTotal)} TND`} />
                  <MiniStat label="Score ODD" value={`${selectedMunicipality.sdgScore}%`} />
                  <MiniStat label="Budgets importes" value={selectedMunicipality.budgetImports.toString()} />
                  <MiniStat label="Lignes budgetaires" value={selectedMunicipality.budgetLineCount.toString()} />
                  <MiniStat label="Dernier import" value={formatDate(selectedMunicipality.lastImportAt)} />
                  <MiniStat label="Cree le" value={formatDate(selectedMunicipality.createdAt)} />
                  <MiniStat label="Mis a jour" value={formatDate(selectedMunicipality.updatedAt)} />
                </div>
                <div>
                  <p className="module-field-label">Dernieres annees disponibles</p>
                  <YearBadges years={selectedMunicipality.years} />
                </div>
              </div>
            ) : (
              <p className="module-card-subtitle">Selectionnez une commune dans le tableau.</p>
            )}
          </section>

          <section className="module-card module-form-card">
            <div className="module-form-intro">
              <div className="module-form-icon">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <h2 className="module-card-title">Import rapide</h2>
                <p className="module-card-subtitle">
                  Une commune par ligne: Nom; Gouvernorat; Code; Population; Annees
                </p>
              </div>
            </div>

            {bulkImportError && <p className="module-error">{bulkImportError}</p>}

            <label className="csv-upload-zone">
              <Upload className="w-5 h-5" />
              <span>Importer un fichier CSV</span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={(event) => handleCsvUpload(event.target.files?.[0] ?? null)}
              />
            </label>

            <textarea
              value={bulkImportText}
              onChange={(event) => {
                setBulkImportText(event.target.value);
                setBulkImportError("");
              }}
              className="module-control"
              placeholder={"Municipalite de Nabeul; Nabeul; MUN-021; 70625; 2023, 2024\nMunicipalite de Monastir; Monastir; MUN-041; 104535; 2022, 2023, 2024"}
            />
            <button type="button" className="module-primary-button bulk-import-button" onClick={importMunicipalities}>
              <Upload className="w-4 h-4" />
              Importer la liste
            </button>
          </section>
        </div>
      </div>
    </DashboardShell>
  );
}

function YearBadges({ years }: { years: string }) {
  const parsedYears = years.match(/\d{4}/g) ?? [];

  if (!parsedYears.length) {
    return <span className="table-muted-text">Non renseigne</span>;
  }

  return (
    <div className="module-year-badges">
      {parsedYears.map((year) => (
        <span key={year} className="module-year-badge">
          {year}
        </span>
      ))}
    </div>
  );
}

const fieldClassName = "module-control";

function formatDate(value: string | null) {
  if (!value) {
    return "Non renseigne";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

function formatSupabaseMutationError(error: { message?: string; code?: string }) {
  const message = error.message ?? "Erreur Supabase.";

  if (
    error.code === "23505" ||
    message.toLowerCase().includes("duplicate") ||
    message.toLowerCase().includes("municipality_code")
  ) {
    return "Cette municipalite existe deja: le code administratif est deja present.";
  }

  return `Erreur Supabase: ${message}`;
}

type MunicipalityMetric = {
  years: Set<string>;
  budgetImports: number;
  budgetLineCount: number;
  lastImportAt: string | null;
  budgetTotal: number;
  scoreSum: number;
  scoreCount: number;
};

async function loadMunicipalityMetrics(supabase: any, municipalityIds: string[]) {
  const metricsByMunicipality = new Map<string, MunicipalityMetric>();

  municipalityIds.forEach((id) => {
    metricsByMunicipality.set(id, {
      years: new Set<string>(),
      budgetImports: 0,
      budgetLineCount: 0,
      lastImportAt: null,
      budgetTotal: 0,
      scoreSum: 0,
      scoreCount: 0,
    });
  });

  if (!municipalityIds.length) {
    return metricsByMunicipality;
  }

  const { data: importData } = await supabase
    .from("budget_imports")
    .select("municipality_id, year, total_lines_extracted, created_at")
    .in("municipality_id", municipalityIds);

  const { data: resultData } = await supabase
    .from("sdg_results")
    .select("municipality_id, total_budget, score")
    .in("municipality_id", municipalityIds);

  (importData ?? []).forEach((item: any) => {
    const metrics = metricsByMunicipality.get(item.municipality_id);
    if (!metrics) return;

    metrics.budgetImports += 1;
    metrics.budgetLineCount += Number(item.total_lines_extracted) || 0;
    if (item.year) metrics.years.add(String(item.year));
    if (!metrics.lastImportAt || new Date(item.created_at) > new Date(metrics.lastImportAt)) {
      metrics.lastImportAt = item.created_at;
    }
  });

  (resultData ?? []).forEach((item: any) => {
    const metrics = metricsByMunicipality.get(item.municipality_id);
    if (!metrics) return;

    metrics.budgetTotal = Math.max(metrics.budgetTotal, Number(item.total_budget) || 0);
    metrics.scoreSum += Number(item.score) || 0;
    metrics.scoreCount += 1;
  });

  return metricsByMunicipality;
}

function mapMunicipalitiesFromDb(
  municipalities: any[],
  governoratesData: GovernorateRecord[],
  metricsByMunicipality = new Map<string, MunicipalityMetric>()
) {
  return municipalities.map((municipality: any) => {
    const metrics = metricsByMunicipality.get(municipality.id);
    const savedYears = municipality.years_available?.match(/\d{4}/g) ?? [];
    const metricYears = Array.from(metrics?.years ?? new Set<string>()).sort();

    return normalizeMunicipality({
      id: municipality.id,
      nameFr: municipality.name_fr,
      nameAr: municipality.name_ar || "-",
      governorate:
        municipality.governorates?.name_fr ??
        governoratesData.find((record) => record.id === municipality.governorate_id)?.name_fr ??
        "Tunis",
      code: municipality.municipality_code ?? "",
      population: municipality.population ?? 0,
      years: metricYears.join(", ") || savedYears.join(", ") || "2025",
      isActive: Boolean(municipality.is_active),
      budgetImports: metrics?.budgetImports || savedYears.length || 0,
      budgetTotal:
        metrics?.budgetTotal ||
        Number(municipality.budget_total) ||
        Math.max(1, savedYears.length) * 350000,
      sdgScore:
        metrics?.scoreCount
          ? Math.round(metrics.scoreSum / metrics.scoreCount)
          : Number(municipality.sdg_score) || 26,
      budgetLineCount: metrics?.budgetLineCount ?? 0,
      lastImportAt: metrics?.lastImportAt ?? null,
      createdAt: municipality.created_at ?? null,
      updatedAt: municipality.updated_at ?? null,
    });
  });
}

function normalizeMunicipality(municipality: Municipality): Municipality {
  const parsedYears = municipality.years?.match(/\d{4}/g) ?? [];
  const budgetImports = municipality.budgetImports ?? parsedYears.length;

  return {
    ...municipality,
    budgetImports,
    budgetTotal: municipality.budgetTotal ?? Math.max(1, budgetImports) * 350000,
    sdgScore: municipality.sdgScore ?? Math.min(75, 20 + Math.max(1, budgetImports) * 6),
    budgetLineCount: municipality.budgetLineCount ?? 0,
    lastImportAt: municipality.lastImportAt ?? null,
    createdAt: municipality.createdAt ?? null,
    updatedAt: municipality.updatedAt ?? null,
  };
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="module-stat-card">
      <div className="module-stat-icon">{icon}</div>
      <div>
        <p className="module-stat-label">{title}</p>
        <p className="module-stat-value">{value}</p>
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="mini-stat">
      <p>{label}</p>
      <strong>{value}</strong>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="module-field-label">{label}</span>
      {children}
    </label>
  );
}
