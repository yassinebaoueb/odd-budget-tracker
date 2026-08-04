"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { motion } from "framer-motion";
import {
  Sparkles,
  X,
  Loader2,
  CheckCircle2,
  Building2,
  Calendar,
  Trash2,
  Plus,
  ShieldCheck,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import { SDGSuggestion } from "@/lib/ai/types";

type Sdg = {
  id: number;
  number: number;
  title_fr: string;
  color_hex: string | null;
};

type Municipality = {
  id: string;
  name_fr: string;
  name_ar?: string | null;
};

type ProposedMappingItem = {
  codeId: string;
  code: string;
  title: string;
  suggestions: SDGSuggestion[];
};

interface BatchAIMappingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  sdgs: Sdg[];
  userRole: "admin" | "analyst" | "reader";
}

export function BatchAIMappingModal({
  isOpen,
  onClose,
  onSuccess,
  sdgs,
  userRole,
}: BatchAIMappingModalProps) {
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [years, setYears] = useState<number[]>([]);
  const [selectedMunicipalityId, setSelectedMunicipalityId] = useState<string>("");
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  const [isLoadingMeta, setIsLoadingMeta] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [proposals, setProposals] = useState<ProposedMappingItem[]>([]);
  const [unmappedCount, setUnmappedCount] = useState<number | null>(null);
  const [isGlobalFallback, setIsGlobalFallback] = useState<boolean>(false);
  const [onlyUnmapped, setOnlyUnmapped] = useState<boolean>(false);


  const supabase = createClient();

  useEffect(() => {
    if (isOpen) {
      loadMetadata();
    }
  }, [isOpen]);

  const loadMetadata = async () => {
    setIsLoadingMeta(true);
    try {
      const [muniRes, importsRes] = await Promise.all([
        supabase
          .from("municipalities")
          .select("id, name_fr, name_ar")
          .eq("is_active", true)
          .order("name_fr"),
        supabase.from("budget_imports").select("municipality_id, year").order("year", { ascending: false }),
      ]);

      if (muniRes.error) throw muniRes.error;
      const mList = (muniRes.data || []) as Municipality[];
      setMunicipalities(mList);

      const yList = Array.from(
        new Set(((importsRes.data || []) as { year: number }[]).map((i) => i.year))
      ).sort((a, b) => b - a);

      setYears(yList.length > 0 ? yList : [new Date().getFullYear()]);

      if (mList.length > 0 && !selectedMunicipalityId) {
        setSelectedMunicipalityId(mList[0].id);
      }
      if (yList.length > 0 && !selectedYear) {
        setSelectedYear(yList[0]);
      }
    } catch (err: any) {
      toast.error("Erreur lors du chargement des municipalités : " + err.message);
    } finally {
      setIsLoadingMeta(false);
    }
  };

  const checkUnmappedCount = async (muniId: string, yr: number) => {
    if (!muniId || !yr) return;
    try {
      const { data: lines } = await supabase
        .from("budget_lines")
        .select("budget_code_id")
        .eq("municipality_id", muniId)
        .eq("year", yr);

      const rawLines = (lines || []) as any[];
      const codeIds = Array.from(
        new Set(rawLines.map((l) => l.budget_code_id).filter(Boolean) as string[])
      );

      if (codeIds.length > 0) {
        setIsGlobalFallback(false);
        const { data: existing } = await supabase
          .from("budget_code_sdg_mapping")
          .select("budget_code_id")
          .in("budget_code_id", codeIds);

        const rawExisting = (existing || []) as any[];
        const mappedSet = new Set(rawExisting.map((m) => m.budget_code_id));
        const unmapped = codeIds.filter((id) => !mappedSet.has(id));
        setUnmappedCount(unmapped.length);
      } else {
        setIsGlobalFallback(true);
        const { data: allCodes } = await supabase
          .from("budget_codes")
          .select("id")
          .eq("is_active", true);

        const rawAllCodes = (allCodes || []) as any[];
        const allCodeIds = rawAllCodes.map((c) => c.id);

        if (allCodeIds.length > 0) {
          const { data: existing } = await supabase
            .from("budget_code_sdg_mapping")
            .select("budget_code_id")
            .in("budget_code_id", allCodeIds);

          const rawExisting = (existing || []) as any[];
          const mappedSet = new Set(rawExisting.map((m) => m.budget_code_id));
          const unmapped = allCodeIds.filter((id) => !mappedSet.has(id));
          setUnmappedCount(unmapped.length);
        } else {
          setUnmappedCount(0);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (selectedMunicipalityId && selectedYear) {
      checkUnmappedCount(selectedMunicipalityId, selectedYear);
    }
  }, [selectedMunicipalityId, selectedYear]);

  const [progressText, setProgressText] = useState<string>("");

  const handleGenerateProposals = async () => {
    if (!selectedMunicipalityId || !selectedYear) {
      toast.error("Veuillez sélectionner une municipalité et une année.");
      return;
    }

    setIsGenerating(true);
    setProposals([]);
    setProgressText("Préparation de l'analyse des codes...");

    try {
      // Step 1: Initial call to get target codes
      const res = await fetch("/api/ai/batch-suggest-sdg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          municipality_id: selectedMunicipalityId,
          year: selectedYear,
          only_unmapped: onlyUnmapped,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erreur de génération des suggestions IA");
      }

      if (!data.suggestions || data.suggestions.length === 0) {
        toast.info(data.message || "Tous les codes sont déjà mappés ou aucun code trouvé.");
        setProposals([]);
      } else {
        setProposals(data.suggestions);
        if (data.isFallbackToGlobal) {
          toast.info(
            `Aucun import spécifique pour cette municipalité. ${data.suggestions.length} codes de la nomenclature générale analysés.`
          );
        } else {
          toast.success(
            `✨ ${data.suggestions.length} propositions de mapping générées par l'IA !`
          );
        }
      }
    } catch (err: any) {
      toast.error(
        err.message?.includes("Failed to fetch")
          ? "Le serveur IA local n'a pas répondu à temps. Assurez-vous qu'Ollama est démarré sur http://localhost:11434."
          : err.message || "Erreur lors de la génération par l'IA"
      );
    } finally {
      setIsGenerating(false);
      setProgressText("");
    }
  };


  const handleUpdateSuggestion = (
    codeIndex: number,
    sdgIndex: number,
    field: keyof SDGSuggestion,
    value: any
  ) => {
    setProposals((prev) => {
      const next = [...prev];
      const targetItem = { ...next[codeIndex] };
      const nextSugg = [...targetItem.suggestions];
      nextSugg[sdgIndex] = { ...nextSugg[sdgIndex], [field]: value };
      targetItem.suggestions = nextSugg;
      next[codeIndex] = targetItem;
      return next;
    });
  };

  const handleRemoveSuggestion = (codeIndex: number, sdgIndex: number) => {
    setProposals((prev) => {
      const next = [...prev];
      const targetItem = { ...next[codeIndex] };
      targetItem.suggestions = targetItem.suggestions.filter((_, idx) => idx !== sdgIndex);
      next[codeIndex] = targetItem;
      return next;
    });
  };

  const handleAddSdgToCode = (codeIndex: number) => {
    setProposals((prev) => {
      const next = [...prev];
      const targetItem = { ...next[codeIndex] };
      const currentSdgIds = new Set(targetItem.suggestions.map((s) => s.sdgNumber));
      const availableSdg = sdgs.find((s) => !currentSdgIds.has(s.number));
      if (!availableSdg) {
        toast.info("Tous les ODD disponibles sont déjà attribués à ce code.");
        return prev;
      }

      targetItem.suggestions.push({
        sdgNumber: availableSdg.number,
        confidence: 0.9,
        sign: 1,
        suggestedWeight: 0.5,
        reasoning: "Mapping additionnel manuel",
      });
      next[codeIndex] = targetItem;
      return next;
    });
  };


  const handleSaveAllMappings = async () => {
    if (proposals.length === 0) {
      toast.error("Aucune proposition à enregistrer.");
      return;
    }

    setIsSaving(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      let profileId = user?.id;
      if (user) {
        const { data: prof } = await supabase
          .from("user_profiles")
          .select("id")
          .eq("user_id", user.id)
          .maybeSingle();
        const profileRow = prof as { id: string } | null;
        if (profileRow?.id) {
          profileId = profileRow.id;
        }

      }

      const targetStatus = userRole === "admin" ? "validated" : "draft";
      const payloadMap = new Map<string, any>();

      for (const prop of proposals) {
        const bestSuggestion = [...prop.suggestions].sort((a, b) => b.confidence - a.confidence)[0];
        if (!bestSuggestion) continue;

        const sdgObj = sdgs.find((s) => s.number === bestSuggestion.sdgNumber);
        if (!sdgObj) continue;

        payloadMap.set(prop.codeId, {
          budget_code_id: prop.codeId,
          sdg_id: sdgObj.id,
          sign: Number(bestSuggestion.sign),
          weight: Number(bestSuggestion.suggestedWeight || 1.0),
          justification:
            bestSuggestion.reasoning || `Suggestion IA pour le code ${prop.code} (${prop.title})`,
          status: targetStatus,
          created_by: profileId,
          updated_at: new Date().toISOString(),
        });
      }


      const payloads = Array.from(payloadMap.values());

      if (payloads.length === 0) {
        toast.error("Aucun mapping valide n'a pu être construit.");
        setIsSaving(false);
        return;
      }

      const affectedCodeIds = Array.from(new Set(payloads.map((payload) => payload.budget_code_id)));
      const { error: deleteError } = await supabase
        .from("budget_code_sdg_mapping")
        .delete()
        .in("budget_code_id", affectedCodeIds);

      if (deleteError) {
        throw deleteError;
      }

      const { error } = await (supabase.from("budget_code_sdg_mapping") as any).insert(payloads);


      if (error) {
        throw error;
      }

      if (selectedMunicipalityId && selectedYear) {
        try {
          await fetch("/api/calculations/run", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              municipality_id: selectedMunicipalityId,
              year: selectedYear,
              method: "weighted",
            }),
          });
        } catch (calcErr) {
          console.warn("Auto calculation run failed:", calcErr);
        }
      }

      toast.success(
        `🎉 ${payloads.length} mapping(s) unique(s) sauvegardé(s) et calculs mis à jour avec succès (${targetStatus === "validated" ? "Validés" : "Brouillons"}) !`
      );
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error("Erreur lors de la sauvegarde : " + err.message);
    } finally {
      setIsSaving(false);
    }
  };


  if (!isOpen) return null;

  const selectedMuniName =
    municipalities.find((m) => m.id === selectedMunicipalityId)?.name_fr || "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden text-slate-100"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-blue-900/30 to-purple-900/30">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-500/20 border border-blue-500/30 rounded-xl text-blue-400">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                Mapping IA par Municipalité
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  One-Touch
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Générez des propositions IA pour rattacher les codes budgétaires aux ODD pertinents.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form selection */}
        <div className="p-6 border-b border-slate-800 bg-slate-900/50 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-blue-400" />
                Municipalité
              </label>
              <select
                value={selectedMunicipalityId}
                onChange={(e) => setSelectedMunicipalityId(e.target.value)}
                disabled={isGenerating || isSaving}
                className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-sm rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                {municipalities.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name_fr} {m.name_ar ? `(${m.name_ar})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-400" />
                Année du budget
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                disabled={isGenerating || isSaving}
                className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-sm rounded-xl p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isGlobalFallback && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-300 text-xs flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                Aucun fichier budget spécifique importé pour <strong>{selectedMuniName} ({selectedYear})</strong>. L&apos;IA proposera le mapping pour les <strong>codes non mappés de la nomenclature générale</strong>.
              </span>
            </div>
          )}

          <div className="flex items-center justify-between pt-1 flex-wrap gap-2">
            <div className="text-xs text-slate-400 flex items-center gap-3">
              {unmappedCount !== null && (
                <span>
                  Codes non mappés à traiter :{" "}
                  <strong className="text-amber-400 font-bold">{unmappedCount}</strong>
                </span>
              )}

              <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white select-none">
                <input
                  type="checkbox"
                  checked={!onlyUnmapped}
                  onChange={(e) => setOnlyUnmapped(!e.target.checked)}
                  disabled={isGenerating || isSaving}
                  className="w-3.5 h-3.5 rounded border-slate-700 bg-slate-800 text-blue-500 focus:ring-blue-500"
                />
                <span>Réanalyser & écraser tous les codes</span>
              </label>
            </div>

            <button
              onClick={handleGenerateProposals}
              disabled={isGenerating || isLoadingMeta || (onlyUnmapped && unmappedCount === 0)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-sm shadow-lg shadow-blue-500/20 flex items-center gap-2 disabled:opacity-50 transition"
            >

              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  Analyse IA en cours...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  Générer toutes les propositions IA
                </>
              )}
            </button>
          </div>
        </div>

        {/* Proposals List Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 max-h-[50vh]">
          {isGenerating ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-3">
              <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
              <p className="text-sm font-medium text-slate-300">
                {progressText || `L'IA analyse les codes budgétaires pour ${selectedMuniName}...`}
              </p>

              <p className="text-xs text-slate-500">
                Proposition d'ODD, coefficient du code, impact et justification.
              </p>
            </div>
          ) : proposals.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2 border border-dashed border-slate-800 rounded-xl">
              <Sparkles className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-sm font-medium text-slate-300">Aucune proposition générée</p>
              <p className="text-xs text-slate-500">
                Cliquez sur &quot;Générer toutes les propositions IA&quot; pour commencer.
              </p>
            </div>
          ) : (
            proposals.map((prop, codeIdx) => (
              <div
                key={prop.codeId + "-" + codeIdx}
                className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-4 space-y-3 hover:border-slate-600 transition"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30 text-xs font-mono font-bold">
                      {prop.code}
                    </span>
                    <h3 className="text-sm font-bold text-white">{prop.title}</h3>
                  </div>
                  <button
                    onClick={() => handleAddSdgToCode(codeIdx)}
                    className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 bg-blue-500/10 hover:bg-blue-500/20 px-2 py-1 rounded-lg transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ajouter un choix ODD
                  </button>
                </div>

                <div className="space-y-2">
                  {prop.suggestions.map((sugg, sdgIdx) => {
                    const sdgInfo = sdgs.find((s) => s.number === sugg.sdgNumber);
                    return (
                      <div
                        key={sdgIdx}
                        className="bg-slate-900/80 border border-slate-800 rounded-lg p-3 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <select
                              value={sugg.sdgNumber}
                              onChange={(e) =>
                                handleUpdateSuggestion(
                                  codeIdx,
                                  sdgIdx,
                                  "sdgNumber",
                                  Number(e.target.value)
                                )
                              }
                              className="bg-slate-800 border border-slate-700 text-white rounded-md p-1 font-semibold"
                            >
                              {sdgs.map((s) => (
                                <option key={s.id} value={s.number}>
                                  ODD {s.number} - {s.title_fr}
                                </option>
                              ))}
                            </select>

                            <span
                              className="px-2 py-0.5 rounded text-[10px] font-bold"
                              style={{
                                backgroundColor: sdgInfo?.color_hex
                                  ? sdgInfo.color_hex + "33"
                                  : "#3b82f633",
                                color: sdgInfo?.color_hex || "#60a5fa",
                                borderColor: sdgInfo?.color_hex || "#3b82f6",
                              }}
                            >
                              Confiance: {Math.round(sugg.confidence * 100)}%
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            <label className="flex items-center gap-1 text-slate-300">
                              Impact:
                              <select
                                value={sugg.sign}
                                onChange={(e) =>
                                  handleUpdateSuggestion(
                                    codeIdx,
                                    sdgIdx,
                                    "sign",
                                    Number(e.target.value)
                                  )
                                }
                                className="bg-slate-800 border border-slate-700 text-white rounded p-1"
                              >
                                <option value={1}>Positif (+1)</option>
                                <option value={-1}>Négatif (-1)</option>
                              </select>
                            </label>

                            <label className="flex items-center gap-1 text-slate-300">
                              Coefficient:
                              <input
                                type="number"
                                step="0.05"
                                min="0.01"
                                max="1.0"
                                value={sugg.suggestedWeight}
                                onChange={(e) =>
                                  handleUpdateSuggestion(
                                    codeIdx,
                                    sdgIdx,
                                    "suggestedWeight",
                                    parseFloat(e.target.value) || 0.1
                                  )
                                }
                                className="w-16 bg-slate-800 border border-slate-700 text-white rounded p-1 text-center"
                              />
                            </label>

                            <button
                              onClick={() => handleRemoveSuggestion(codeIdx, sdgIdx)}
                              className="text-red-400 hover:text-red-300 p-1"
                              title="Supprimer cette suggestion"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <input
                            type="text"
                            value={sugg.reasoning || ""}
                            onChange={(e) =>
                              handleUpdateSuggestion(codeIdx, sdgIdx, "reasoning", e.target.value)
                            }
                            placeholder="Justification du lien ODD..."
                            className="w-full bg-slate-800/60 border border-slate-700/60 text-slate-200 rounded p-1.5 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Statut appliqué :{" "}
            <span className="font-semibold text-emerald-400">
              {userRole === "admin" ? "Validé (Admin)" : "Brouillon (Analyste)"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-300 hover:bg-slate-800 text-sm font-medium transition"
            >
              Annuler
            </button>

            <button
              onClick={handleSaveAllMappings}
              disabled={isSaving || proposals.length === 0}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm shadow-lg shadow-emerald-600/20 flex items-center gap-2 disabled:opacity-50 transition"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  Sauvegarde en cours...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Valider et enregistrer les mappings ({proposals.length})
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
