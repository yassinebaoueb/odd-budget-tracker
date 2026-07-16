"use client";

import DashboardShell from "@/components/layout/DashboardShell";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Code2,
  Download,
  Layers,
  Pencil,
  Plus,
  Power,
  RotateCcw,
  Save,
  Search,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type BudgetCodeType = "Depense" | "Recette" | "Investissement";

type BudgetCode = {
  id: number;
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
  category: "",
};

const initialBudgetCodes: BudgetCode[] = [
  {
    id: 1,
    code: "231",
    title: "Amenagement des espaces verts",
    description: "Depenses liees aux jardins, parcs urbains et espaces publics verts.",
    type: "Investissement",
    category: "Environnement",
    isActive: true,
  },
  {
    id: 2,
    code: "245",
    title: "Gestion des dechets",
    description: "Collecte, transport et traitement des dechets municipaux.",
    type: "Depense",
    category: "Proprete",
    isActive: true,
  },
  {
    id: 3,
    code: "310",
    title: "Depenses energetiques",
    description: "Consommation energetique des equipements et batiments communaux.",
    type: "Depense",
    category: "Energie",
    isActive: false,
  },
  {
    id: 4,
    code: "220",
    title: "Entretien des etablissements educatifs",
    description: "Maintenance des ecoles, clubs et espaces educatifs municipaux.",
    type: "Investissement",
    category: "Education",
    isActive: true,
  },
  {
    id: 5,
    code: "120",
    title: "Taxes et recettes locales",
    description: "Recettes fiscales et revenus directs de la commune.",
    type: "Recette",
    category: "Fiscalite",
    isActive: true,
  },
];

const codeTypes: BudgetCodeType[] = ["Depense", "Recette", "Investissement"];
const storageKey = "odd-budget-tracker.budget-codes";
const pageSizeOptions = [5, 10, 20, 50];

export default function BudgetCodesPage() {
  const [budgetCodes, setBudgetCodes] = useState(initialBudgetCodes);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("Tous");
  const [categoryFilter, setCategoryFilter] = useState("Toutes");
  const [statusFilter, setStatusFilter] = useState("Tous");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<BudgetCodeForm>(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedCodes = window.localStorage.getItem(storageKey);

    if (savedCodes) {
      setBudgetCodes(JSON.parse(savedCodes) as BudgetCode[]);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(budgetCodes));
  }, [budgetCodes]);

  const categories = useMemo(() => {
    return Array.from(new Set(budgetCodes.map((budgetCode) => budgetCode.category))).sort();
  }, [budgetCodes]);

  const filteredBudgetCodes = useMemo(() => {
    return budgetCodes.filter((budgetCode) => {
      const normalizedSearch = search.toLowerCase();
      const matchesSearch =
        budgetCode.code.toLowerCase().includes(normalizedSearch) ||
        budgetCode.title.toLowerCase().includes(normalizedSearch) ||
        budgetCode.description.toLowerCase().includes(normalizedSearch);
      const matchesType = typeFilter === "Tous" || budgetCode.type === typeFilter;
      const matchesCategory =
        categoryFilter === "Toutes" || budgetCode.category === categoryFilter;
      const matchesStatus =
        statusFilter === "Tous" ||
        (statusFilter === "Actifs" && budgetCode.isActive) ||
        (statusFilter === "Inactifs" && !budgetCode.isActive);

      return matchesSearch && matchesType && matchesCategory && matchesStatus;
    });
  }, [budgetCodes, search, typeFilter, categoryFilter, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, typeFilter, categoryFilter, statusFilter, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredBudgetCodes.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStart = filteredBudgetCodes.length ? (safeCurrentPage - 1) * pageSize + 1 : 0;
  const pageEnd = Math.min(safeCurrentPage * pageSize, filteredBudgetCodes.length);
  const paginatedBudgetCodes = filteredBudgetCodes.slice(
    (safeCurrentPage - 1) * pageSize,
    safeCurrentPage * pageSize
  );
  const paginationPages = Array.from({ length: Math.min(totalPages, 3) }, (_, index) => index + 1);
  const activeCount = budgetCodes.filter((budgetCode) => budgetCode.isActive).length;

  const resetForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setError("");
  };

  const validateForm = () => {
    if (!formData.code.trim()) {
      return "Le code budgetaire est obligatoire.";
    }

    if (!formData.title.trim()) {
      return "Le titre du code budgetaire est obligatoire.";
    }

    if (!formData.category.trim()) {
      return "La categorie est obligatoire.";
    }

    const duplicatedCode = budgetCodes.some(
      (budgetCode) =>
        budgetCode.code.toLowerCase() === formData.code.trim().toLowerCase() &&
        budgetCode.id !== editingId
    );

    if (duplicatedCode) {
      return "Ce code budgetaire existe deja.";
    }

    return "";
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const nextBudgetCode = {
      code: formData.code.trim(),
      title: formData.title.trim(),
      description: formData.description.trim() || "Non renseigne",
      type: formData.type,
      category: formData.category.trim(),
    };

    if (editingId) {
      setBudgetCodes((current) =>
        current.map((budgetCode) =>
          budgetCode.id === editingId ? { ...budgetCode, ...nextBudgetCode } : budgetCode
        )
      );
    } else {
      setBudgetCodes((current) => [
        {
          id: Date.now(),
          ...nextBudgetCode,
          isActive: true,
        },
        ...current,
      ]);
    }

    resetForm();
  };

  const editBudgetCode = (budgetCode: BudgetCode) => {
    setEditingId(budgetCode.id);
    setError("");
    setFormData({
      code: budgetCode.code,
      title: budgetCode.title,
      description: budgetCode.description === "Non renseigne" ? "" : budgetCode.description,
      type: budgetCode.type,
      category: budgetCode.category,
    });
  };

  const toggleBudgetCodeStatus = (id: number) => {
    setBudgetCodes((current) =>
      current.map((budgetCode) =>
        budgetCode.id === id ? { ...budgetCode, isActive: !budgetCode.isActive } : budgetCode
      )
    );
  };

  const deleteBudgetCode = (id: number) => {
    setBudgetCodes((current) => current.filter((budgetCode) => budgetCode.id !== id));
    if (editingId === id) {
      resetForm();
    }
  };

  const resetDemoData = () => {
    setBudgetCodes(initialBudgetCodes);
    setSearch("");
    setTypeFilter("Tous");
    setCategoryFilter("Toutes");
    setStatusFilter("Tous");
    resetForm();
  };

  const exportCsv = () => {
    const header = ["Code", "Titre", "Description", "Type", "Categorie", "Statut"];
    const rows = filteredBudgetCodes.map((budgetCode) => [
      budgetCode.code,
      budgetCode.title,
      budgetCode.description,
      budgetCode.type,
      budgetCode.category,
      budgetCode.isActive ? "Actif" : "Inactif",
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "codes-budgetaires.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardShell
      active="budget-codes"
      title="Gestion des codes budgetaires"
      subtitle="Module 4 - Base de reference des codes budgetaires"
      badge="Admin"
    >
      <div className="module-stack">
        <section className="module-hero">
          <div>
            <p className="module-stat-label">Referentiel budgetaire</p>
            <h2 className="module-hero-title">Base des codes budgetaires</h2>
            <p className="module-hero-text">
              Ce module permet de gerer les codes utilises par les lignes budgetaires:
              code, titre, description, type, categorie et statut actif ou inactif.
            </p>
          </div>
          <div className="module-hero-mark">
            <Code2 className="w-8 h-8" />
          </div>
        </section>

        <div className="module-stats-grid">
          <StatCard
            title="Codes budgetaires"
            value={budgetCodes.length.toString()}
            icon={<Code2 className="w-6 h-6" />}
          />
          <StatCard
            title="Codes actifs"
            value={activeCount.toString()}
            icon={<Activity className="w-6 h-6" />}
          />
          <StatCard
            title="Categories"
            value={categories.length.toString()}
            icon={<Layers className="w-6 h-6" />}
          />
        </div>

        <div className="module-grid">
          <section className="module-card">
            <div className="module-card-header">
              <div>
                <h2 className="module-card-title">Liste des codes</h2>
                <p className="module-card-subtitle">
                  {filteredBudgetCodes.length} resultat(s) sur {budgetCodes.length}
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
                  value={typeFilter}
                  onChange={(event) => setTypeFilter(event.target.value)}
                  className="module-control"
                >
                  <option value="Tous">Tous les types</option>
                  {codeTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                <select
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  className="module-control"
                >
                  <option value="Toutes">Toutes categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="module-control"
                >
                  <option value="Tous">Tous les statuts</option>
                  <option value="Actifs">Actifs</option>
                  <option value="Inactifs">Inactifs</option>
                </select>
                <button
                  type="button"
                  className="module-icon-button"
                  title="Exporter CSV"
                  onClick={exportCsv}
                >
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
                    <th>Code</th>
                    <th>Titre</th>
                    <th>Type</th>
                    <th>Categorie</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedBudgetCodes.map((budgetCode) => (
                    <tr key={budgetCode.id}>
                      <td>
                        <span className="code-chip">{budgetCode.code}</span>
                      </td>
                      <td>
                        <p className="table-main-text">{budgetCode.title}</p>
                        <p className="table-muted-text">{budgetCode.description}</p>
                      </td>
                      <td>
                        <TypeBadge type={budgetCode.type} />
                      </td>
                      <td>{budgetCode.category}</td>
                      <td>
                        <span
                          className={`status-chip ${budgetCode.isActive ? "active" : "inactive"}`}
                        >
                          {budgetCode.isActive ? "Actif" : "Inactif"}
                        </span>
                      </td>
                      <td>
                        <div className="module-actions">
                          <button
                            type="button"
                            className="module-icon-button"
                            title="Modifier"
                            onClick={() => editBudgetCode(budgetCode)}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            className="module-icon-button"
                            title={budgetCode.isActive ? "Desactiver" : "Activer"}
                            onClick={() => toggleBudgetCodeStatus(budgetCode.id)}
                          >
                            <Power className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            className="module-icon-button danger"
                            title="Supprimer"
                            onClick={() => deleteBudgetCode(budgetCode.id)}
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
                Affichage de {pageStart} a {pageEnd} sur {filteredBudgetCodes.length} entrees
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

          <section className="module-card module-form-card">
            <div className="module-form-intro">
              <div className="module-form-icon">
                {editingId ? <Pencil className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              </div>
              <div>
                <h2 className="module-card-title">
                  {editingId ? "Modifier le code" : "Ajouter un code"}
                </h2>
                <p className="module-card-subtitle">
                  {editingId ? "Mise a jour locale." : "Creation locale avant connexion Supabase."}
                </p>
              </div>
            </div>

            {error && <p className="module-error">{error}</p>}

            <form onSubmit={handleSubmit} className="module-form">
              <Field label="Code">
                <input
                  value={formData.code}
                  onChange={(event) => setFormData({ ...formData, code: event.target.value })}
                  className={fieldClassName}
                  placeholder="Ex: 231"
                />
              </Field>
              <Field label="Titre">
                <input
                  value={formData.title}
                  onChange={(event) => setFormData({ ...formData, title: event.target.value })}
                  className={fieldClassName}
                  placeholder="Ex: Amenagement des espaces verts"
                />
              </Field>
              <Field label="Description">
                <textarea
                  value={formData.description}
                  onChange={(event) =>
                    setFormData({ ...formData, description: event.target.value })
                  }
                  className="module-control module-textarea"
                  placeholder="Description courte du code budgetaire"
                />
              </Field>
              <Field label="Type">
                <select
                  value={formData.type}
                  onChange={(event) =>
                    setFormData({ ...formData, type: event.target.value as BudgetCodeType })
                  }
                  className={fieldClassName}
                >
                  {codeTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Categorie">
                <input
                  value={formData.category}
                  onChange={(event) =>
                    setFormData({ ...formData, category: event.target.value })
                  }
                  className={fieldClassName}
                  placeholder="Ex: Environnement"
                />
              </Field>

              <button type="submit" className="module-primary-button">
                {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {editingId ? "Enregistrer" : "Ajouter le code"}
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
      </div>
    </DashboardShell>
  );
}

const fieldClassName = "module-control";

function TypeBadge({ type }: { type: BudgetCodeType }) {
  return <span className={`type-chip ${type.toLowerCase()}`}>{type}</span>;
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="module-field-label">{label}</span>
      {children}
    </label>
  );
}
