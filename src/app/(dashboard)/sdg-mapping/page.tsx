"use client";

import { ExcelExportButton } from "@/components/mapping/ExcelExportButton";
import { ExcelImportButton } from "@/components/mapping/ExcelImportButton";
import { BatchAIMappingModal } from "@/components/mapping/BatchAIMappingModal";


import DashboardShell from "@/components/layout/DashboardShell";
import { createClient } from "@/lib/supabase/client";
import {
  Baby,
  BookOpen,
  Boxes,
  Building2,
  CheckCircle2,
  CircleEqual,
  Droplets,
  Fish,
  HeartPulse,
  Infinity,
  Leaf,
  Link2,
  Loader2,
  Network,
  Pencil,
  Scale,
  Sprout,
  Sun,
  Trash2,
  TrendingUp,
  Utensils,
  Waves,
  Sparkles,
  AlertTriangle,
  X,
  Check,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

type BudgetCode = {
  id: string;
  code: string;
  title_fr: string;
  title_ar?: string | null;
  category?: string | null;
  line_type: string | null;
  is_active: boolean;
};

type Sdg = {
  id: number;
  number: number;
  title_fr: string;
  color_hex: string | null;
  icon_url?: string | null;
};

type MappingRow = {
  id: string;
  budget_code_id: string;
  sdg_id: number;
  sign: 1 | -1;
  weight: number;
  status: "draft" | "validated" | "rejected";
  justification: string | null;
  budget_codes?: { code: string; title_fr: string } | null;
  sdgs?: { number: number; title_fr: string; color_hex: string | null; icon_url?: string | null } | null;
};

type SyncableBudgetCode = {
  code: string;
  title?: string;
  title_fr?: string;
  description?: string;
  category?: string;
  type?: string | null;
  line_type?: string | null;
  isActive?: boolean;
  is_active?: boolean;
};

const emptyForm = {
  sdgId: "",
  sign: "1",
  weight: "1",
  justification: "",
};
const localBudgetCodesStorageKey = "odd-budget-tracker.budget-codes";

const referenceBudgetCodes: BudgetCode[] = [
  {
    id: "demo-1",
    code: "231",
    title_fr: "Amenagement des espaces verts",
    title_ar: null,
    category: "Environnement",
    line_type: "investment",
    is_active: true,
  },
  {
    id: "demo-2",
    code: "245",
    title_fr: "Gestion des dechets",
    title_ar: null,
    category: "Proprete",
    line_type: "expense",
    is_active: true,
  },
  {
    id: "demo-3",
    code: "310",
    title_fr: "Depenses energetiques",
    title_ar: null,
    category: "Energie",
    line_type: "expense",
    is_active: false,
  },
  {
    id: "demo-4",
    code: "220",
    title_fr: "Entretien des etablissements educatifs",
    title_ar: null,
    category: "Education",
    line_type: "investment",
    is_active: true,
  },
  {
    id: "demo-5",
    code: "120",
    title_fr: "Taxes et recettes locales",
    title_ar: null,
    category: "Fiscalite",
    line_type: "revenue",
    is_active: true,
  },
];

export default function SdgMappingPage() {
  const [budgetCodes, setBudgetCodes] = useState<BudgetCode[]>(referenceBudgetCodes);
  const [sdgs, setSdgs] = useState<Sdg[]>([]);
  const [mappings, setMappings] = useState<MappingRow[]>([]);
  const [profile, setProfile] = useState<{ id: string; role: string } | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [selectedBudgetCodeIds, setSelectedBudgetCodeIds] = useState<string[]>([]);
  const [codeSearch, setCodeSearch] = useState("");
  const [codeListMode, setCodeListMode] = useState<"available" | "selected" | "all">("available");
  const [showAdvancedMappingOptions, setShowAdvancedMappingOptions] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);

  const [selectedMappingSdgId, setSelectedMappingSdgId] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"form" | "list">("form");
  const [isSaving, setIsSaving] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [appliedSdgNumbers, setAppliedSdgNumbers] = useState<Set<number>>(new Set());
  const [aiSourceCode, setAiSourceCode] = useState<string>("");

  const isAdmin = profile?.role === "admin";
  const canEdit = profile?.role === "admin" || profile?.role === "analyst";

  const filteredMappings = useMemo(() => {
    const normalizedSearch = search.toLowerCase();
    return mappings.filter((mapping) => {
      const code = mapping.budget_codes?.code ?? "";
      const title = mapping.budget_codes?.title_fr ?? "";
      const sdg = mapping.sdgs?.title_fr ?? "";
      return (
        code.toLowerCase().includes(normalizedSearch) ||
        title.toLowerCase().includes(normalizedSearch) ||
        sdg.toLowerCase().includes(normalizedSearch)
      );
    });
  }, [mappings, search]);

  const visibleMappings = useMemo(() => {
    if (selectedMappingSdgId === "all") return filteredMappings;
    return filteredMappings.filter((mapping) => mapping.sdg_id === Number(selectedMappingSdgId));
  }, [filteredMappings, selectedMappingSdgId]);

  const mappingCountsBySdg = useMemo(() => {
    const counts = new Map<number, number>();
    mappings.forEach((mapping) => {
      counts.set(mapping.sdg_id, (counts.get(mapping.sdg_id) ?? 0) + 1);
    });
    return counts;
  }, [mappings]);

  const selectedMappingSdg = sdgs.find((sdg) => sdg.id === Number(selectedMappingSdgId));
  const formSdg = sdgs.find((sdg) => sdg.id === Number(formData.sdgId));

  const mappedCodeIdsForFormSdg = useMemo(() => {
    if (!formData.sdgId) return new Set<string>();
    return new Set(
      mappings
        .filter((mapping) => mapping.sdg_id === Number(formData.sdgId))
        .map((mapping) => mapping.budget_code_id)
    );
  }, [formData.sdgId, mappings]);

  const filteredBudgetCodes = useMemo(() => {
    const normalizedSearch = codeSearch.toLowerCase();
    return budgetCodes.filter((code) => {
      const matchesSearch =
        code.code.toLowerCase().includes(normalizedSearch) ||
        code.title_fr.toLowerCase().includes(normalizedSearch);
      const isSelected = selectedBudgetCodeIds.includes(code.id);
      const isAlreadyMapped = mappedCodeIdsForFormSdg.has(code.id);

      if (!matchesSearch) return false;
      if (codeListMode === "selected") return isSelected;
      if (codeListMode === "available") return !isAlreadyMapped || isSelected;
      return true;
    });
  }, [budgetCodes, codeListMode, codeSearch, mappedCodeIdsForFormSdg, selectedBudgetCodeIds]);

  const codeModeCounts = useMemo(() => {
    const normalizedSearch = codeSearch.toLowerCase();
    const matchingCodes = budgetCodes.filter(
      (code) =>
        code.code.toLowerCase().includes(normalizedSearch) ||
        code.title_fr.toLowerCase().includes(normalizedSearch)
    );

    return {
      available: matchingCodes.filter(
        (code) => !mappedCodeIdsForFormSdg.has(code.id) || selectedBudgetCodeIds.includes(code.id)
      ).length,
      selected: matchingCodes.filter((code) => selectedBudgetCodeIds.includes(code.id)).length,
      all: matchingCodes.length,
    };
  }, [budgetCodes, codeSearch, mappedCodeIdsForFormSdg, selectedBudgetCodeIds]);

  const mappingPreview = useMemo(() => {
    const selectedCodes = budgetCodes.filter((code) => selectedBudgetCodeIds.includes(code.id));
    const coefficient = Number(formData.weight) || 0;
    const impact = formData.sign === "-1" ? "Negatif" : "Positif";
    const categories = new Set(selectedCodes.map((code) => code.category?.trim() || "Non classe")).size;

    return {
      selectedCount: selectedCodes.length,
      coefficient,
      impact,
      categories,
    };
  }, [budgetCodes, formData.sign, formData.weight, selectedBudgetCodeIds]);

  // --- Overload detection: total weight per budget code across ALL SDGs ---
  const weightPerBudgetCode = useMemo(() => {
    const totals = new Map<string, number>();
    for (const m of mappings) {
      // Skip the mapping being edited (its weight will be replaced)
      if (editingId && m.id === editingId) continue;
      const prev = totals.get(m.budget_code_id) ?? 0;
      totals.set(m.budget_code_id, prev + Number(m.weight));
    }
    return totals;
  }, [mappings, editingId]);

  const overloadedCodes = useMemo(() => {
    const newWeight = Number(formData.weight) || 0;
    const result = new Map<string, { existing: number; projected: number }>();
    for (const codeId of selectedBudgetCodeIds) {
      const existing = weightPerBudgetCode.get(codeId) ?? 0;
      const projected = existing + newWeight;
      if (projected > 1.0001) { // small epsilon for float precision
        result.set(codeId, { existing, projected });
      }
    }
    return result;
  }, [selectedBudgetCodeIds, formData.weight, weightPerBudgetCode]);

  const hasOverload = overloadedCodes.size > 0;

  const loadData = async () => {
    setIsLoading(true);
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const [profileResponse, codesResponse, sdgsResponse, mappingsResponse] = await Promise.all([
      user
        ? supabase.from("user_profiles").select("id, role").eq("user_id", user.id).maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      supabase
        .from("budget_codes")
        .select("id, code, title_fr, title_ar, category, line_type, is_active")
        .order("code"),
      supabase.from("sdgs").select("id, number, title_fr, color_hex, icon_url").order("number"),
      supabase
        .from("budget_code_sdg_mapping")
        .select(
          "id, budget_code_id, sdg_id, sign, weight, status, justification, budget_codes(code, title_fr), sdgs(number, title_fr, color_hex, icon_url)"
        )
        .order("updated_at", { ascending: false }),
    ]);

    if (profileResponse.error) toast.error(profileResponse.error.message);
    if (codesResponse.error) toast.error(codesResponse.error.message);
    if (sdgsResponse.error) toast.error(sdgsResponse.error.message);
    if (mappingsResponse.error) toast.error(mappingsResponse.error.message);

    setProfile(profileResponse.data as { id: string; role: string } | null);
    const syncedCodes = await syncLocalBudgetCodesToSupabase(codesResponse.data ?? []);
    setBudgetCodes(syncedCodes as unknown as BudgetCode[]);
    setSdgs((sdgsResponse.data ?? []) as unknown as Sdg[]);
    setMappings((mappingsResponse.data ?? []) as unknown as MappingRow[]);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setFormData(emptyForm);
    setSelectedBudgetCodeIds([]);
    setCodeSearch("");
    setCodeListMode("available");
    setEditingId(null);
  };

  const recalculateBudgetsForCodes = async (budgetCodeIds: string[]) => {
    const uniqueCodeIds = Array.from(new Set(budgetCodeIds.filter(Boolean)));
    if (!uniqueCodeIds.length) return;

    const supabase = createClient();
    const { data, error } = await supabase
      .from("budget_lines")
      .select("municipality_id, year")
      .in("budget_code_id", uniqueCodeIds);

    if (error) {
      toast.warning(`Mapping enregistré, mais recalcul automatique impossible : ${error.message}`);
      return;
    }

    const targets = Array.from(
      new Map(
        ((data ?? []) as Array<{ municipality_id: string; year: number }>).map((line) => [
          `${line.municipality_id}:${line.year}`,
          line,
        ])
      ).values()
    );

    if (!targets.length) return;

    const responses = await Promise.all(
      targets.map((target) =>
        fetch("/api/calculations/run", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            municipality_id: target.municipality_id,
            year: target.year,
            method: "weighted",
          }),
        })
      )
    );

    const failedCount = responses.filter((response) => !response.ok).length;
    if (failedCount) {
      toast.warning(`${failedCount} recalcul(s) ODD n'ont pas pu etre termines.`);
      return;
    }

    toast.success(`${targets.length} budget(s) recalcule(s) pour la vue citoyen.`);
  };

  const toggleBudgetCode = (id: string) => {
    if (mappedCodeIdsForFormSdg.has(id) && !editingId) return;
    setSelectedBudgetCodeIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const selectVisibleCodes = () => {
    const selectableIds = filteredBudgetCodes
      .filter((code) => !mappedCodeIdsForFormSdg.has(code.id))
      .map((code) => code.id);
    setSelectedBudgetCodeIds(Array.from(new Set([...selectedBudgetCodeIds, ...selectableIds])));
  };

  const handleFormSdgChange = (sdgId: string) => {
    setFormData({ ...formData, sdgId });
    setSelectedBudgetCodeIds([]);
    if (sdgId) setSelectedMappingSdgId(sdgId);
  };

  const selectMappingSdg = (sdgId: string) => {
    setSelectedMappingSdgId(sdgId);
    if (sdgId !== "all" && !editingId) {
      setFormData({ ...formData, sdgId });
      setSelectedBudgetCodeIds([]);
    }
  };

  const submitMapping = async () => {
    if (!canEdit || !profile) {
      toast.error("Vous n'avez pas les droits pour modifier le mapping.");
      return;
    }
    if (!formData.sdgId || selectedBudgetCodeIds.length === 0) {
      toast.error("Selectionnez un ODD et au moins un code budgetaire.");
      return;
    }

    const weight = Number(formData.weight);
    if (!Number.isFinite(weight) || weight <= 0 || weight > 1) {
      toast.error("Le coefficient doit etre entre 0.001 et 1.");
      return;
    }

    // Block save if any selected code would exceed 100%
    if (hasOverload) {
      const overloadedNames = Array.from(overloadedCodes.entries())
        .map(([codeId, { projected }]) => {
          const code = budgetCodes.find(c => c.id === codeId);
          return `${code?.code ?? codeId} (${(projected * 100).toFixed(1)}%)`;
        });
      toast.error(`Surcharge détectée ! Les codes suivants dépassent 100% : ${overloadedNames.join(", ")}`);
      return;
    }

    setIsSaving(true);
    const supabase = createClient();
    const payloads = selectedBudgetCodeIds.map((budgetCodeId) => ({
      budget_code_id: budgetCodeId,
      sdg_id: Number(formData.sdgId),
      sign: Number(formData.sign) as 1 | -1,
      weight,
      status: isAdmin ? "validated" : "draft",
      justification: formData.justification.trim() || null,
      created_by: profile.id,
      updated_at: new Date().toISOString(),
    }));

    const response = editingId
      ? await (supabase as any)
          .from("budget_code_sdg_mapping")
          .update(payloads[0])
          .eq("id", editingId)
      : await (supabase as any).from("budget_code_sdg_mapping").insert(payloads);

    setIsSaving(false);
    if (response.error) {
      toast.error(
        response.error.code === "23505"
          ? "Ce mapping existe déjà ! Pour le modifier, utilisez le bouton ✏️ dans le tableau, ou supprimez-le d'abord."
          : response.error.message
      );
      return;
    }

    toast.success(
      editingId
        ? "Mapping mis a jour."
        : `${selectedBudgetCodeIds.length} code(s) associe(s) a l'ODD${!isAdmin ? ' (en attente de validation)' : ''}.`
    );

    // Mark this SDG as applied in AI suggestions panel
    if (formData.sdgId && aiSuggestions.length > 0) {
      const appliedSdg = sdgs.find(s => s.id === Number(formData.sdgId));
      if (appliedSdg) {
        markSuggestionApplied(appliedSdg.number);
      }
    }

    if (isAdmin) {
      await recalculateBudgetsForCodes(selectedBudgetCodeIds);
    }

    resetForm();
    loadData();
  };

  const suggestWithAI = async () => {
    if (selectedBudgetCodeIds.length !== 1) {
      toast.error("Veuillez sélectionner exactement un code budgétaire pour l'IA.");
      return;
    }

    const selectedCode = budgetCodes.find((c) => c.id === selectedBudgetCodeIds[0]);
    if (!selectedCode) return;

    setIsSuggesting(true);
    setAiSuggestions([]);
    setAppliedSdgNumbers(new Set());
    setAiSourceCode(selectedCode.code + " — " + selectedCode.title_fr);
    const toastId = toast.loading("L'IA analyse le code budgétaire et identifie tous les ODD pertinents...");

    try {
      const response = await fetch("/api/ai/suggest-sdg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: selectedCode.title_fr,
          description: selectedCode.category,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erreur lors de la suggestion");
      }

      if (data.suggestions && data.suggestions.length > 0) {
        setAiSuggestions(data.suggestions);
        toast.success(`L'IA a identifié ${data.suggestions.length} ODD pertinents !`, { id: toastId });
      } else {
        toast.error("Aucune suggestion trouvée.", { id: toastId });
      }
    } catch (error: any) {
      toast.error(error.message, { id: toastId });
    } finally {
      setIsSuggesting(false);
    }
  };

  const applySuggestion = (suggestion: any) => {
    const targetSdg = sdgs.find((s) => s.number === suggestion.sdgNumber);
    if (!targetSdg) {
      toast.error("ODD introuvable dans la base de données.");
      return;
    }

    setFormData({
      sdgId: String(targetSdg.id),
      sign: String(suggestion.sign),
      weight: String(suggestion.suggestedWeight),
      justification: suggestion.reasoning || "",
    });
    setSelectedMappingSdgId(String(targetSdg.id));
    toast.info(`ODD ${suggestion.sdgNumber} appliqué au formulaire. Vérifiez et cliquez "Proposer".`);
  };

  const markSuggestionApplied = (sdgNumber: number) => {
    setAppliedSdgNumbers((prev) => new Set([...prev, sdgNumber]));
  };

  const editMapping = (mapping: MappingRow) => {
    setEditingId(mapping.id);
    setSelectedBudgetCodeIds([mapping.budget_code_id]);
    setFormData({
      sdgId: String(mapping.sdg_id),
      sign: String(mapping.sign),
      weight: String(mapping.weight),
      justification: mapping.justification ?? "",
    });
  };

  const deleteMapping = async (id: string) => {
    if (!canEdit) return;
    if (!window.confirm("Voulez-vous vraiment supprimer ce mapping ?")) return;

    const mapping = mappings.find((item) => item.id === id);
    const supabase = createClient();
    const { error } = await supabase.from("budget_code_sdg_mapping").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Mapping supprime.");
    if (mapping?.budget_code_id) {
      await recalculateBudgetsForCodes([mapping.budget_code_id]);
    }
    loadData();
  };

  const updateStatus = async (id: string, status: "validated" | "rejected") => {
    if (!isAdmin) return;
    const mapping = mappings.find((item) => item.id === id);
    const supabase = createClient();
    const { error } = await (supabase.from("budget_code_sdg_mapping") as any).update({ status }).eq("id", id);

    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Mapping ${status === "validated" ? "validé" : "rejeté"}.`);
    if (mapping?.budget_code_id) {
      await recalculateBudgetsForCodes([mapping.budget_code_id]);
    }
    loadData();
  };

  return (
    <DashboardShell
      active="sdg-mapping"
      title="Mapping Code -> ODD"
      subtitle="Associer les codes budgetaires aux ODD avec coefficient, signe et justification"
      role={profile?.role === "analyst" ? "analyst" : "admin"}
    >
      <div className="module-stack">
        <section className="module-hero flex justify-between items-center">
          <div>
            <p className="module-stat-label">Moteur ODD</p>
            <h2 className="module-hero-title">Regles de contribution budgetaire</h2>
            <p className="module-hero-text">
              Selectionnez un ODD, puis associez-lui plusieurs codes budgetaires avec un coefficient, un signe et une justification.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-4">
              <ExcelExportButton disabled={!canEdit} />
              <ExcelImportButton onImportComplete={loadData} disabled={!canEdit} />
              <button
                type="button"
                onClick={() => setIsBatchModalOpen(true)}
                disabled={!canEdit}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-xs rounded-xl shadow-md flex items-center gap-2 transition disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                Mapping IA par Municipalité
              </button>
            </div>
          </div>
          <div className="module-hero-mark hidden md:block">
            <Link2 className="w-8 h-8" />
          </div>
        </section>

        <BatchAIMappingModal
          isOpen={isBatchModalOpen}
          onClose={() => setIsBatchModalOpen(false)}
          onSuccess={loadData}
          sdgs={sdgs}
          userRole={isAdmin ? "admin" : profile?.role === "analyst" ? "analyst" : "reader"}
        />


        <div className="module-stats-grid">
          <StatCard label="Codes actifs" value={budgetCodes.filter((code) => code.is_active).length.toString()} />
          <StatCard label="ODD disponibles" value={sdgs.length.toString()} />
          <StatCard label="Mappings" value={mappings.length.toString()} />
          <StatCard label="Mode" value={isAdmin ? "Edition" : "Lecture"} />
        </div>

        <section className="simple-workflow-card">
          <div>
            <p className="module-stat-label">Parcours simple</p>
            <h3>Pour chaque code budgetaire, choisis l'ODD correspondant puis publie.</h3>
          </div>
          <ol>
            <li><strong>1</strong><span>Choisir un ODD</span></li>
            <li><strong>2</strong><span>Cocher les codes</span></li>
            <li><strong>3</strong><span>Enregistrer et recalculer</span></li>
          </ol>
        </section>

        {/* Mobile Tabs */}
        <div className="flex lg:hidden bg-slate-100 p-1 rounded-lg shrink-0">
          <button 
            onClick={() => setActiveTab("form")} 
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${activeTab === "form" ? "bg-white shadow text-slate-900" : "text-slate-600 hover:text-slate-900"}`}
          >
            Nouveau Mapping
          </button>
          <button 
            onClick={() => setActiveTab("list")} 
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${activeTab === "list" ? "bg-white shadow text-slate-900" : "text-slate-600 hover:text-slate-900"}`}
          >
            Historique ({mappings.length})
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Form & AI */}
          <div className={`lg:col-span-7 flex flex-col gap-6 ${activeTab === "form" ? "flex" : "hidden lg:flex"}`}>
            <section className="module-card module-form-card">
          <div className="module-card-header">
            <div>
              <p className="module-stat-label">{editingId ? "Modification" : "Nouveau mapping"}</p>
              <h3>{editingId ? "Modifier l'association" : "Ajouter une association"}</h3>
            </div>
            {editingId && (
              <button type="button" className="module-secondary-button" onClick={resetForm}>
                Annuler
              </button>
            )}
          </div>

          {!canEdit && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              Consultation seule: vous n'avez pas les droits pour modifier.
            </div>
          )}

          <div className="module-form-grid">
            <Field label="ODD">
              <select
                value={formData.sdgId}
                onChange={(event) => handleFormSdgChange(event.target.value)}
                disabled={!canEdit}
                className="module-input"
              >
                <option value="">Selectionner un ODD</option>
                {sdgs.map((sdg) => (
                  <option key={sdg.id} value={sdg.id}>
                    ODD {sdg.number} - {sdg.title_fr}
                  </option>
                ))}
              </select>
            </Field>
            <div className="simple-defaults-box">
              <span>Regle par defaut</span>
              <strong>Contribution positive a 100%</strong>
              <button
                type="button"
                onClick={() => setShowAdvancedMappingOptions((current) => !current)}
                disabled={!canEdit}
              >
                {showAdvancedMappingOptions ? "Masquer les options" : "Modifier signe / coefficient"}
              </button>
            </div>
          </div>
          {showAdvancedMappingOptions && (
            <div className="module-form-grid">
              <Field label="Signe">
                <select
                  value={formData.sign}
                  onChange={(event) => setFormData({ ...formData, sign: event.target.value })}
                  disabled={!canEdit}
                  className="module-input"
                >
                  <option value="1">Positif</option>
                  <option value="-1">Negatif</option>
                </select>
              </Field>
              <Field label="Coefficient">
                <input
                  type="number"
                  min="0.001"
                  max="1"
                  step="0.001"
                  value={formData.weight}
                  onChange={(event) => setFormData({ ...formData, weight: event.target.value })}
                  disabled={!canEdit}
                  className="module-input"
                />
              </Field>
            </div>
          )}
          {formSdg && (
            <div className="mapping-selected-sdg">
              <SdgVisual sdg={formSdg} size="large" />
              <div>
                <p className="module-stat-label">ODD selectionne</p>
                <h4>ODD {formSdg.number} - {formSdg.title_fr}</h4>
              </div>
            </div>
          )}
          <div className="module-field">
            <div className="mapping-picker-head">
              <span>Codes budgetaires a associer a cet ODD</span>
              <div className="mapping-picker-actions">
                <button type="button" onClick={selectVisibleCodes} disabled={!canEdit || Boolean(editingId) || !formData.sdgId}>
                  Tout selectionner
                </button>
                <button type="button" onClick={() => setSelectedBudgetCodeIds([])} disabled={!canEdit || Boolean(editingId)}>
                  Vider
                </button>
              </div>
            </div>
            <div className="mapping-picker-toolbar">
              <input
                value={codeSearch}
                onChange={(event) => setCodeSearch(event.target.value)}
                disabled={!canEdit}
                className="module-input"
                placeholder="Rechercher un code ou un libelle"
              />
              <div className="mapping-filter-tabs">
                {[
                  ["available", "Disponibles", codeModeCounts.available],
                  ["selected", "Selectionnes", codeModeCounts.selected],
                  ["all", "Tous", codeModeCounts.all],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    className={codeListMode === value ? "active" : ""}
                    onClick={() => setCodeListMode(value as "available" | "selected" | "all")}
                  >
                    {label} <strong>{value === "available" ? codeModeCounts.available : value === "selected" ? codeModeCounts.selected : codeModeCounts.all}</strong>
                  </button>
                ))}
              </div>
            </div>
            <div className="mapping-preview-strip">
              <span>
                Impact <strong>{mappingPreview.impact}</strong>
              </span>
              <span>
                Coefficient <strong>{mappingPreview.coefficient || "-"}</strong>
              </span>
              <span>
                Codes choisis <strong>{mappingPreview.selectedCount}</strong>
              </span>
              <span>
                Categories <strong>{mappingPreview.categories}</strong>
              </span>
            </div>
            <div className="mapping-code-list">
              {filteredBudgetCodes.map((code) => {
                const isSelected = selectedBudgetCodeIds.includes(code.id);
                const isAlreadyMapped = mappedCodeIdsForFormSdg.has(code.id);
                const existingWeight = weightPerBudgetCode.get(code.id) ?? 0;
                const newWeight = Number(formData.weight) || 0;
                const projectedWeight = isSelected ? existingWeight + newWeight : existingWeight;
                const isOverloaded = isSelected && projectedWeight > 1.0001;
                const projectedPercent = Math.min(projectedWeight * 100, 120); // allow visual overflow

                return (
                  <label
                    key={code.id}
                    className={`mapping-code-option ${isSelected ? "selected" : ""} ${isAlreadyMapped ? "mapped" : ""} ${isOverloaded ? "overloaded" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      disabled={!canEdit || Boolean(editingId) || isAlreadyMapped}
                      onChange={() => toggleBudgetCode(code.id)}
                    />
                    <strong className="mapping-code-value">{code.code}</strong>
                    <span>
                      <small title={code.title_fr}>{code.title_fr}</small>
                    </span>
                    <em>{code.category?.trim() || "Non classe"}</em>
                    {isAlreadyMapped && (
                      <b title="Ce code est déjà associé à cet ODD. Pour modifier, utilisez le bouton ✏️ dans le tableau ci-dessous, ou supprimez le mapping existant.">
                        ✓ Déjà mappé — Modifier ou supprimer ci-dessous
                      </b>
                    )}
                    {isSelected && existingWeight > 0 && (
                      <div className="code-weight-bar">
                        <div className="code-weight-track">
                          <div
                            className={`code-weight-fill existing`}
                            style={{ width: `${Math.min(existingWeight * 100, 100)}%` }}
                          />
                          <div
                            className={`code-weight-fill-new ${projectedPercent > 100 ? 'overloaded' : projectedPercent > 80 ? 'warning' : ''}`}
                            style={{
                              left: `${Math.min(existingWeight * 100, 100)}%`,
                              width: `${Math.min(newWeight * 100, 100 - Math.min(existingWeight * 100, 100))}%`,
                            }}
                          />
                        </div>
                        <span className={`code-weight-label ${isOverloaded ? 'text-red-600 font-bold' : ''}`}>
                          {(existingWeight * 100).toFixed(0)}% + {(newWeight * 100).toFixed(0)}% = {projectedPercent.toFixed(0)}%
                        </span>
                        {isOverloaded && (
                          <span className="code-overload-badge">
                            <AlertTriangle className="w-3 h-3" /> Surcharge
                          </span>
                        )}
                      </div>
                    )}
                  </label>
                );
              })}
              {!filteredBudgetCodes.length && (
                <div className="module-empty-state">Aucun code budgetaire trouve.</div>
              )}
            </div>
            <p className="mapping-selection-summary">
              {editingId
                ? "En modification, le code reste fixe. Changez le signe, le coefficient ou la justification."
                : `${selectedBudgetCodeIds.length} code(s) selectionne(s) sur ${filteredBudgetCodes.length} visible(s).`}
            </p>
          </div>
          <div className="mapping-footer-grid">
            {showAdvancedMappingOptions ? (
              <Field label="Justification">
                <textarea
                  value={formData.justification}
                  onChange={(event) => setFormData({ ...formData, justification: event.target.value })}
                  disabled={!canEdit}
                  className="module-input mapping-justification-input"
                  placeholder="Pourquoi ce code est lie a cet ODD ?"
                />
              </Field>
            ) : (
              <div className="simple-publish-note">
                <CheckCircle2 className="w-5 h-5" />
                <span>
                  Le recalcul se fait automatiquement apres l'enregistrement. Le citoyen verra les montants par ODD.
                </span>
              </div>
            )}
            <div className="sticky bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-xl border-t border-slate-200 lg:static lg:p-0 lg:bg-transparent lg:border-t-0 flex flex-col gap-2 justify-end z-20 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] lg:shadow-none -mx-4 lg:mx-0">
              {hasOverload && (
                <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    <strong>{overloadedCodes.size} code(s)</strong> dépasse(nt) 100% de coefficient total.
                    Réduisez le coefficient ou retirez des codes.
                  </span>
                </div>
              )}
              {canEdit && !editingId && (
                <button
                  type="button"
                  className="flex items-center justify-center gap-2 px-4 py-3 lg:py-2 bg-indigo-50 text-indigo-600 rounded-xl font-medium border border-indigo-100 hover:bg-indigo-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={suggestWithAI}
                  disabled={isSuggesting || selectedBudgetCodeIds.length !== 1}
                  title={selectedBudgetCodeIds.length !== 1 ? "Sélectionnez exactement 1 code pour utiliser l'IA" : "Demander à l'IA de suggérer un ODD"}
                >
                  {isSuggesting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  Suggérer avec l'IA
                </button>
              )}
              <button
                type="button"
                className={`module-primary-button w-full py-3 lg:py-2 ${hasOverload ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={submitMapping}
                disabled={!canEdit || isSaving || hasOverload}
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                {editingId ? "Enregistrer et recalculer" : (isAdmin ? "Publier pour le citoyen" : "Proposer a l'admin")}
              </button>
            </div>
          </div>
        </section>

        {/* AI Suggestions Panel */}
        {aiSuggestions.length > 0 && (
          <section className="module-card" style={{ borderColor: '#818cf8', borderWidth: 2 }}>
            <div className="module-card-header">
              <div>
                <p className="module-stat-label" style={{ color: '#6366f1' }}>
                  <Sparkles className="w-4 h-4 inline-block mr-1" />
                  Suggestions de l'IA pour : {aiSourceCode}
                </p>
                <h3>Distribution ODD proposée ({aiSuggestions.length} ODD identifiés)</h3>
              </div>
              <button
                type="button"
                className="module-secondary-button"
                onClick={() => setAiSuggestions([])}
              >
                <X className="w-4 h-4" /> Fermer
              </button>
            </div>

            {/* Stacked bar showing total distribution */}
            <div className="ai-distribution-bar">
              {aiSuggestions.map((s) => {
                const sdg = sdgs.find((g) => g.number === s.sdgNumber);
                return (
                  <div
                    key={s.sdgNumber}
                    className="ai-distribution-segment"
                    style={{
                      width: `${s.suggestedWeight * 100}%`,
                      background: sdg?.color_hex || '#6366f1',
                    }}
                    title={`ODD ${s.sdgNumber}: ${(s.suggestedWeight * 100).toFixed(0)}%`}
                  >
                    {s.suggestedWeight >= 0.08 && <span>{s.sdgNumber}</span>}
                  </div>
                );
              })}
            </div>

            {/* List of suggestions */}
            <div className="ai-suggestions-list">
              {aiSuggestions.map((s) => {
                const sdg = sdgs.find((g) => g.number === s.sdgNumber);
                const isApplied = appliedSdgNumbers.has(s.sdgNumber);

                return (
                  <div
                    key={s.sdgNumber}
                    className={`ai-suggestion-card ${isApplied ? 'applied' : ''}`}
                  >
                    <div className="ai-suggestion-header">
                      <div className="ai-suggestion-sdg">
                        <div
                          className="ai-suggestion-dot"
                          style={{ background: sdg?.color_hex || '#6366f1' }}
                        />
                        <strong>ODD {s.sdgNumber}</strong>
                        <span className="ai-suggestion-title">{sdg?.title_fr || ''}</span>
                      </div>
                      <div className="ai-suggestion-meta">
                        <span className="ai-suggestion-weight">{(s.suggestedWeight * 100).toFixed(0)}%</span>
                        <span className={`ai-suggestion-confidence ${s.confidence >= 0.8 ? 'high' : s.confidence >= 0.5 ? 'mid' : 'low'}`}>
                          {(s.confidence * 100).toFixed(0)}% confiance
                        </span>
                      </div>
                    </div>
                    <p className="ai-suggestion-reasoning">{s.reasoning}</p>
                    <div className="ai-suggestion-actions">
                      {isApplied ? (
                        <span className="ai-suggestion-applied-badge">
                          <Check className="w-3.5 h-3.5" /> Proposé
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => applySuggestion(s)}
                          className="ai-suggestion-apply-btn"
                        >
                          Appliquer au formulaire →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="ai-suggestions-hint">
              Cliquez sur «&nbsp;Appliquer au formulaire&nbsp;» pour remplir le formulaire ci-dessus, puis vérifiez et cliquez «&nbsp;Proposer le mapping&nbsp;» pour chaque ODD.
            </p>
          </section>
        )}
          </div>

          {/* Right Column: Existing Mappings */}
          <div className={`lg:col-span-5 ${activeTab === "list" ? "block" : "hidden lg:block"}`}>
            <section className="module-card">
              <div className="module-card-header">
            <div>
              <p className="module-stat-label">Associations existantes</p>
              <h3>Mappings Code {"->"} ODD</h3>
            </div>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="module-input max-w-xs"
              placeholder="Recherche code ou ODD"
            />
          </div>

          {isLoading ? (
            <div className="module-empty-state">Chargement des mappings...</div>
          ) : filteredMappings.length ? (
            <div className="mapping-browser">
              <aside className="mapping-sdg-sidebar">
                <button
                  type="button"
                  className={`mapping-sdg-item ${selectedMappingSdgId === "all" ? "active" : ""}`}
                  onClick={() => selectMappingSdg("all")}
                >
                  <span>Tous les ODD</span>
                  <strong>{filteredMappings.length}</strong>
                </button>
                {sdgs.map((sdg) => {
                  const count = mappingCountsBySdg.get(sdg.id) ?? 0;
                  return (
                    <button
                      key={sdg.id}
                      type="button"
                      className={`mapping-sdg-item ${selectedMappingSdgId === String(sdg.id) ? "active" : ""}`}
                      onClick={() => selectMappingSdg(String(sdg.id))}
                    >
                      <SdgVisual sdg={sdg} size="small" />
                      <span>ODD {sdg.number}</span>
                      <strong>{count}</strong>
                    </button>
                  );
                })}
              </aside>

              <div className="mapping-detail-panel">
                <div className="mapping-detail-header">
                  <div>
                    <p className="module-stat-label">
                      {selectedMappingSdgId === "all" ? "Vue globale" : `ODD ${selectedMappingSdg?.number}`}
                    </p>
                    <div className="mapping-detail-title">
                      {selectedMappingSdg && selectedMappingSdgId !== "all" && (
                        <SdgVisual sdg={selectedMappingSdg} size="medium" />
                      )}
                      <h4>{selectedMappingSdgId === "all" ? "Tous les mappings" : selectedMappingSdg?.title_fr}</h4>
                    </div>
                  </div>
                  <div className="mapping-detail-actions">
                    <span className="score-chip">{visibleMappings.length} code(s)</span>
                    {selectedMappingSdgId !== "all" && canEdit && (
                      <button type="button" onClick={() => handleFormSdgChange(selectedMappingSdgId)}>
                        Ajouter ici
                      </button>
                    )}
                  </div>
                </div>

                <div className="mapping-card-list">
                  {visibleMappings.map((mapping) => (
                    <article key={mapping.id} className="mapping-mini-card">
                      <div className="mapping-mini-main">
                        {mapping.sdgs && selectedMappingSdgId === "all" && (
                          <SdgVisual sdg={mapping.sdgs} size="medium" />
                        )}
                        <span className="code-chip">{mapping.budget_codes?.code}</span>
                        <div>
                          <p className="table-main-text">{mapping.budget_codes?.title_fr}</p>
                          {selectedMappingSdgId === "all" && (
                            <p className="table-sub-text">ODD {mapping.sdgs?.number} - {mapping.sdgs?.title_fr}</p>
                          )}
                        </div>
                      </div>
                      <div className="mapping-mini-meta">
                        <span className={mapping.sign === 1 ? "status-chip active" : "status-chip inactive"}>
                          {mapping.sign === 1 ? "Positif" : "Negatif"}
                        </span>
                        <strong>{Number(mapping.weight).toFixed(3)}</strong>
                        {mapping.status === "draft" && <span className="status-chip" style={{ background: '#fef3c7', color: '#92400e', borderColor: '#fde68a' }}>Brouillon</span>}
                        {mapping.status === "validated" && <span className="status-chip active">Validé</span>}
                        {mapping.status === "rejected" && <span className="status-chip inactive">Rejeté</span>}
                      </div>
                      <p className="mapping-mini-note" title={mapping.justification || ""}>
                        {mapping.justification || "Sans justification"}
                      </p>
                      <div className="table-actions">
                        {isAdmin && mapping.status === "draft" && (
                          <>
                            <button type="button" title="Valider" onClick={() => updateStatus(mapping.id, "validated")} className="text-green-600 hover:bg-green-50 p-1 rounded">
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                            <button type="button" title="Rejeter" onClick={() => updateStatus(mapping.id, "rejected")} className="text-red-600 hover:bg-red-50 p-1 rounded">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button type="button" title="Modifier" onClick={() => editMapping(mapping)} disabled={!canEdit || (!isAdmin && mapping.status !== "draft")}>
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button type="button" title="Supprimer" onClick={() => deleteMapping(mapping.id)} disabled={!canEdit || (!isAdmin && mapping.status !== "draft")}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </article>
                  ))}
                  {visibleMappings.length === 0 && (
                    <div className="mapping-empty-state">
                      <p>Aucun mapping trouve pour cette recherche ou cet ODD.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="module-empty-state">Aucun mapping trouve.</div>
          )}
        </section>
        </div>
        </div>
      </div>
    </DashboardShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="module-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function SdgVisual({
  sdg,
  size = "medium",
}: {
  sdg: Pick<Sdg, "number" | "title_fr" | "color_hex" | "icon_url">;
  size?: "small" | "medium" | "large";
}) {
  const color = sdg.color_hex || "#005596";
  const Icon = sdgIcons[sdg.number] ?? Sprout;
  const shortTitle = sdgShortTitles[sdg.number] ?? sdg.title_fr;

  return (
    <div
      className={`sdg-visual ${size}`}
      style={{ "--sdg-color": color } as React.CSSProperties}
      title={`ODD ${sdg.number} - ${sdg.title_fr}`}
    >
      {sdg.icon_url ? (
        <img src={sdg.icon_url} alt={`ODD ${sdg.number}`} />
      ) : (
        <div className="sdg-tile-content">
          <div className="sdg-tile-head">
            <strong>{sdg.number}</strong>
            <span>{shortTitle}</span>
          </div>
          <Icon className="sdg-tile-icon" />
        </div>
      )}
    </div>
  );
}

const sdgShortTitles: Record<number, string> = {
  1: "Pas de pauvrete",
  2: "Faim zero",
  3: "Bonne sante",
  4: "Education",
  5: "Egalite",
  6: "Eau propre",
  7: "Energie propre",
  8: "Travail decent",
  9: "Industrie",
  10: "Inegalites",
  11: "Villes durables",
  12: "Consommation",
  13: "Climat",
  14: "Vie aquatique",
  15: "Vie terrestre",
  16: "Paix justice",
  17: "Partenariats",
};

const sdgIcons: Record<number, React.ComponentType<{ className?: string }>> = {
  1: Baby,
  2: Utensils,
  3: HeartPulse,
  4: BookOpen,
  5: CircleEqual,
  6: Droplets,
  7: Sun,
  8: TrendingUp,
  9: Boxes,
  10: CircleEqual,
  11: Building2,
  12: Infinity,
  13: Leaf,
  14: Fish,
  15: Waves,
  16: Scale,
  17: Network,
};

function mapUiTypeToDb(type?: string | null) {
  if (type === "Recette") return "revenue";
  if (type === "Investissement") return "investment";
  return "expense";
}

async function syncLocalBudgetCodesToSupabase(dbCodes: any[]) {
  const savedCodes = window.localStorage.getItem(localBudgetCodesStorageKey);
  const localCodes = savedCodes ? (JSON.parse(savedCodes) as SyncableBudgetCode[]) : [];
  const fallbackCodes: SyncableBudgetCode[] = referenceBudgetCodes.map((code) => ({
    code: code.code,
    title: code.title_fr,
    description: "",
    category: "Reference",
    type: code.line_type,
    isActive: code.is_active,
  }));
  const candidateCodes = [...localCodes, ...fallbackCodes];

  const dbCodeSet = new Set((dbCodes ?? []).map((code) => String(code.code).toLowerCase()));
  const uniqueCandidates = Array.from(
    new Map(candidateCodes.map((code) => [code.code.toLowerCase(), code])).values()
  );
  const missingCodes = uniqueCandidates.filter((code) => !dbCodeSet.has(code.code.toLowerCase()));

  if (!missingCodes.length) return dbCodes;

  const supabase = createClient();
  const payload = missingCodes.map((code) => ({
    code: code.code,
    title_fr: code.title_fr ?? code.title ?? code.code,
    description: code.description ?? "",
    category: code.category ?? "Reference",
    line_type: code.line_type ?? mapUiTypeToDb(code.type),
    is_active: code.is_active ?? code.isActive ?? true,
  }));

  const { data, error } = await (supabase as any)
    .from("budget_codes")
    .insert(payload)
    .select("id, code, title_fr, title_ar, line_type, is_active");

  if (error) {
    toast.error(error.code === "23505" ? "Certains codes existent deja dans Supabase." : error.message);
    return dbCodes.length ? dbCodes : referenceBudgetCodes;
  }

  toast.success(`${missingCodes.length} code(s) local(aux) ajoute(s) dans Supabase.`);
  return [...(data ?? []), ...dbCodes];
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <article className="module-stat-card">
      <CheckCircle2 className="w-6 h-6" />
      <div>
        <p className="module-stat-label">{label}</p>
        <strong>{value}</strong>
      </div>
    </article>
  );
}
