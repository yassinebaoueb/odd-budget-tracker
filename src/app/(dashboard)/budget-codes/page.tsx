"use client";

import DashboardShell from "@/components/layout/DashboardShell";
import { PageTransition } from "@/components/ui/PageTransition";
import { createClient } from "@/lib/supabase/client";
import {
  Code2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
  FileSpreadsheet,
  CheckCircle2,
  Tag,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

type BudgetCodeType = "Depense" | "Recette" | "Investissement";

type BudgetCode = {
  id: string;
  code: string;
  title: string;
  description: string;
  type: BudgetCodeType;
  category: string;
  isActive: boolean;
};

type BudgetCodeForm = {
  code: string;
  title: string;
  description: string;
  type: BudgetCodeType;
  category: string;
};

const emptyForm: BudgetCodeForm = {
  code: "",
  title: "",
  description: "",
  type: "Depense",
  category: "Général",
};

const initialBudgetCodes: BudgetCode[] = [
  {
    id: "demo-1",
    code: "231",
    title: "Aménagement des espaces verts",
    description: "Dépenses liées aux jardins, parcs urbains et espaces publics verts.",
    type: "Investissement",
    category: "Environnement",
    isActive: true,
  },
  {
    id: "demo-2",
    code: "245",
    title: "Gestion des déchets et propreté",
    description: "Collecte, transport et traitement des déchets municipaux.",
    type: "Depense",
    category: "Propreté",
    isActive: true,
  },
  {
    id: "demo-3",
    code: "310",
    title: "Dépenses énergétiques & Eclairage",
    description: "Consommation énergétique des équipements et bâtiments communaux.",
    type: "Depense",
    category: "Energie",
    isActive: true,
  },
  {
    id: "demo-4",
    code: "220",
    title: "Entretien des établissements éducatifs",
    description: "Maintenance des écoles, clubs et espaces éducatifs municipaux.",
    type: "Investissement",
    category: "Education",
    isActive: true,
  },
  {
    id: "demo-5",
    code: "120",
    title: "Taxes et recettes locales",
    description: "Recettes fiscales et revenus directs de la commune.",
    type: "Recette",
    category: "Fiscalité",
    isActive: true,
  },
];

export default function BudgetCodesPage() {
  const [budgetCodes, setBudgetCodes] = useState<BudgetCode[]>(initialBudgetCodes);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("Tous");
  const [categoryFilter, setCategoryFilter] = useState("Toutes");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<BudgetCodeForm>(emptyForm);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const loadBudgetCodes = async () => {
      const supabase = createClient();
      const { data, error: loadError } = await (supabase as any)
        .from("budget_codes")
        .select("id, code, title_fr, description, category, line_type, is_active")
        .order("code");

      if (!loadError && data && data.length > 0) {
        const mapped = data.map((item: any) => ({
          id: item.id,
          code: item.code ?? "000",
          title: item.title_fr ?? "Code Budgétaire",
          description: item.description && item.description !== "Non renseigne" ? item.description : "",
          type: item.line_type === "revenue" ? "Recette" : item.line_type === "investment" ? "Investissement" : "Depense",
          category: item.category && item.category !== "Non classe" ? item.category : "Général",
          isActive: Boolean(item.is_active ?? true),
        }));
        setBudgetCodes(mapped);
      }
    };

    loadBudgetCodes();
  }, []);

  const categories = useMemo(() => {
    return Array.from(new Set(budgetCodes.map((b) => b.category))).sort();
  }, [budgetCodes]);

  const filteredBudgetCodes = useMemo(() => {
    return budgetCodes.filter((b) => {
      const q = search.toLowerCase();
      const matchesSearch =
        b.code.toLowerCase().includes(q) ||
        b.title.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q);
      const matchesType = typeFilter === "Tous" || b.type === typeFilter;
      const matchesCategory = categoryFilter === "Toutes" || b.category === categoryFilter;

      return matchesSearch && matchesType && matchesCategory;
    });
  }, [budgetCodes, search, typeFilter, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredBudgetCodes.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedBudgetCodes = filteredBudgetCodes.slice(
    (safeCurrentPage - 1) * pageSize,
    safeCurrentPage * pageSize
  );

  const handleOpenModal = (codeToEdit?: BudgetCode) => {
    if (codeToEdit) {
      setEditingId(codeToEdit.id);
      setFormData({
        code: codeToEdit.code,
        title: codeToEdit.title,
        description: codeToEdit.description,
        type: codeToEdit.type,
        category: codeToEdit.category,
      });
    } else {
      setEditingId(null);
      setFormData(emptyForm);
    }
    setError("");
    setIsModalOpen(true);
  };

  const handleToggleActive = (id: string) => {
    setBudgetCodes((prev) =>
      prev.map((b) => (b.id === id ? { ...b, isActive: !b.isActive } : b))
    );
    toast.success("Statut du code budgétaire mis à jour.");
  };

  const handleDelete = (id: string) => {
    setBudgetCodes((prev) => prev.filter((b) => b.id !== id));
    toast.success("Code budgétaire supprimé.");
  };

  const exportCsv = () => {
    const header = ["Code", "Intitule", "Type", "Categorie", "Statut"];
    const rows = filteredBudgetCodes.map((b) => [
      b.code,
      b.title,
      b.type,
      b.category,
      b.isActive ? "Actif" : "Inactif",
    ]);

    const csvContent =
      "sep=;\n" +
      [header, ...rows]
        .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(";"))
        .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "codes-budgetaires-tunisie.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Exportation CSV réussie (Compatible Excel UTF-8) !");
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code.trim() || !formData.title.trim()) {
      setError("Le code et l'intitulé sont obligatoires.");
      toast.error("Veuillez remplir les champs obligatoires.");
      return;
    }

    if (editingId) {
      setBudgetCodes((prev) =>
        prev.map((b) =>
          b.id === editingId
            ? {
                ...b,
                code: formData.code,
                title: formData.title,
                description: formData.description,
                type: formData.type,
                category: formData.category,
              }
            : b
        )
      );
      toast.success("Code budgétaire mis à jour.");
    } else {
      const newCode: BudgetCode = {
        id: `code-${Date.now()}`,
        code: formData.code,
        title: formData.title,
        description: formData.description,
        type: formData.type,
        category: formData.category || "Général",
        isActive: true,
      };
      setBudgetCodes((prev) => [newCode, ...prev]);
      toast.success("Nouveau code budgétaire ajouté.");
    }

    setIsModalOpen(false);
  };

  return (
    <DashboardShell
      active="budget-codes"
      title="Nomenclature des Codes Budgétaires"
      subtitle="Répertoire et classification de la nomenclature budgétaire des collectivités locales"
      badge="Nomenclature v2"
    >
      <PageTransition>
        <div className="space-y-6 pb-12">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Total Codes Budgétaires"
              value={budgetCodes.length.toString()}
              subtitle="Codes enregistrés dans la nomenclature"
              icon={<Code2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
            />
            <StatCard
              title="Codes Dépenses"
              value={budgetCodes.filter((b) => b.type === "Depense" || b.type === "Investissement").length.toString()}
              subtitle="Dépenses & Investissements"
              icon={<Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />}
            />
            <StatCard
              title="Codes Actifs"
              value={budgetCodes.filter((b) => b.isActive).length.toString()}
              subtitle="En vigueur"
              icon={<CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
            />
          </div>

          {/* Unified Search & Toolbar */}
          <div className="bg-white border border-slate-200/90 dark:bg-slate-900/80 dark:border-slate-800/80 backdrop-blur-xl rounded-2xl p-4 shadow-md flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full lg:w-auto flex-1 max-w-xl">
              <div className="relative w-full">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Rechercher par code, intitulé ou description..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-800/90 dark:border-slate-700 dark:text-slate-100 text-xs rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-800/90 dark:border-slate-700 dark:text-slate-100 text-xs rounded-xl p-2 outline-none"
              >
                <option value="Tous">Tous les types</option>
                <option value="Depense">Dépenses</option>
                <option value="Investissement">Investissements</option>
                <option value="Recette">Recettes</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-800/90 dark:border-slate-700 dark:text-slate-100 text-xs rounded-xl p-2 outline-none"
              >
                <option value="Toutes">Toutes catégories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 w-full lg:w-auto justify-end">
              <button
                type="button"
                onClick={() => handleOpenModal()}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs shadow-md shadow-blue-500/20 flex items-center gap-2 transition"
              >
                <Plus className="w-4 h-4" />
                Ajouter un Code
              </button>

              <button
                type="button"
                onClick={exportCsv}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-medium text-xs flex items-center gap-2 transition"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                Export Excel
              </button>
            </div>
          </div>

          {/* Full-Width High-Performance Table (100% Width) */}
          <div className="bg-white border border-slate-200/90 dark:bg-slate-900/80 dark:border-slate-800/80 backdrop-blur-xl rounded-2xl shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700 uppercase tracking-wider">
                    <th className="p-3.5">Code</th>
                    <th className="p-3.5">Intitulé Budgétaire</th>
                    <th className="p-3.5 text-center">Type</th>
                    <th className="p-3.5">Catégorie</th>
                    <th className="p-3.5 text-center">Statut</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {paginatedBudgetCodes.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition group"
                    >
                      <td className="p-3.5 font-mono">
                        <span className="px-2.5 py-1 rounded bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 font-bold border border-blue-200 dark:border-blue-500/20">
                          {item.code}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <p className="font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                          {item.title}
                        </p>
                        {item.description && (
                          <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-md">
                            {item.description}
                          </p>
                        )}
                      </td>

                      <td className="p-3.5 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                            item.type === "Recette"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400"
                              : item.type === "Investissement"
                              ? "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400"
                              : "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400"
                          }`}
                        >
                          {item.type}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-[11px]">
                          <Tag className="w-3 h-3 text-slate-400" />
                          {item.category}
                        </span>
                      </td>

                      <td className="p-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(item.id)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                            item.isActive
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20"
                              : "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          {item.isActive ? "Actif" : "Inactif"}
                        </button>
                      </td>

                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenModal(item)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            title="Modifier"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {paginatedBudgetCodes.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500">
                        Aucun code budgétaire ne correspond à vos critères.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between flex-wrap gap-3 text-xs text-slate-500">
              <div>
                Affichage de <strong className="text-slate-900 dark:text-white">{filteredBudgetCodes.length > 0 ? (safeCurrentPage - 1) * pageSize + 1 : 0}</strong> à{" "}
                <strong className="text-slate-900 dark:text-white">{Math.min(safeCurrentPage * pageSize, filteredBudgetCodes.length)}</strong> sur{" "}
                <strong className="text-slate-900 dark:text-white">{filteredBudgetCodes.length}</strong> codes
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safeCurrentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  Page {safeCurrentPage} sur {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safeCurrentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Dialog: Ajouter / Modifier Code Budgétaire */}
        <AnimatePresence>
          {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl w-full max-w-lg space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {editingId ? "Modifier le Code Budgétaire" : "Ajouter un Code Budgétaire"}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="p-1 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveForm} className="space-y-4">
                  {error && (
                    <div className="p-3 rounded-xl bg-red-50 text-red-600 text-xs border border-red-200 font-medium">
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Code Administrative *
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: 231"
                        value={formData.code}
                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 text-xs rounded-xl p-2.5 outline-none font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Type *
                      </label>
                      <select
                        value={formData.type}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value as BudgetCodeType })}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 text-xs rounded-xl p-2.5 outline-none"
                      >
                        <option value="Depense">Dépense (Fonctionnement)</option>
                        <option value="Investissement">Investissement (Titre II)</option>
                        <option value="Recette">Recette</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Intitulé du Code *
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Aménagement des espaces verts"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 text-xs rounded-xl p-2.5 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Catégorie
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Environnement, Propreté..."
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 text-xs rounded-xl p-2.5 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Description
                      </label>
                      <input
                        type="text"
                        placeholder="Description courte..."
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 text-xs rounded-xl p-2.5 outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-medium text-xs"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-blue-600 text-white font-medium text-xs shadow-md shadow-blue-500/20"
                    >
                      {editingId ? "Enregistrer les modifications" : "Ajouter le code"}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </PageTransition>
    </DashboardShell>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-slate-200/90 dark:bg-slate-900/80 dark:border-slate-800/80 backdrop-blur-xl rounded-2xl p-4 shadow-sm flex items-center justify-between">
      <div className="space-y-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{title}</span>
        <h3 className="text-xl font-black font-mono text-slate-900 dark:text-white tracking-tight">{value}</h3>
        <p className="text-[10px] text-slate-400">{subtitle}</p>
      </div>
      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
        {icon}
      </div>
    </div>
  );
}
