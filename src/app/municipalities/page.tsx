"use client";

import DashboardShell from "@/components/layout/DashboardShell";
import {
  Building2,
  CheckCircle2,
  Download,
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
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type Municipality = {
  id: number;
  nameFr: string;
  nameAr: string;
  governorate: string;
  code: string;
  population: number;
  years: string;
  isActive: boolean;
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
    id: 1,
    nameFr: "Municipalite de Tunis",
    nameAr: "-",
    governorate: "Tunis",
    code: "MUN-001",
    population: 638845,
    years: "2022, 2023, 2024",
    isActive: true,
  },
  {
    id: 2,
    nameFr: "La Marsa",
    nameAr: "-",
    governorate: "Tunis",
    code: "MUN-002",
    population: 92987,
    years: "2023, 2024",
    isActive: true,
  },
  {
    id: 3,
    nameFr: "Municipalite de Sousse",
    nameAr: "-",
    governorate: "Sousse",
    code: "MUN-031",
    population: 221530,
    years: "2021, 2022, 2023",
    isActive: true,
  },
  {
    id: 4,
    nameFr: "Municipalite de Sfax",
    nameAr: "-",
    governorate: "Sfax",
    code: "MUN-061",
    population: 330440,
    years: "2022, 2023",
    isActive: false,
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
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<MunicipalityForm>(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedMunicipalities = window.localStorage.getItem(storageKey);

    if (savedMunicipalities) {
      setMunicipalities(JSON.parse(savedMunicipalities) as Municipality[]);
    }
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

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const nextMunicipality = {
      nameFr: formData.nameFr.trim(),
      nameAr: formData.nameAr.trim() || "-",
      governorate: formData.governorate,
      code: formData.code.trim(),
      population: Number(formData.population) || 0,
      years: formData.years.trim() || "Non renseigne",
    };

    if (editingId) {
      setMunicipalities((current) =>
        current.map((municipality) =>
          municipality.id === editingId ? { ...municipality, ...nextMunicipality } : municipality
        )
      );
    } else {
      setMunicipalities((current) => [
        {
          id: Date.now(),
          ...nextMunicipality,
          isActive: true,
        },
        ...current,
      ]);
    }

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

  const toggleMunicipalityStatus = (id: number) => {
    setMunicipalities((current) =>
      current.map((municipality) =>
        municipality.id === id
          ? { ...municipality, isActive: !municipality.isActive }
          : municipality
      )
    );
  };

  const deleteMunicipality = (id: number) => {
    setMunicipalities((current) => current.filter((municipality) => municipality.id !== id));
    if (editingId === id) {
      resetForm();
    }
  };

  const resetDemoData = () => {
    setMunicipalities(initialMunicipalities);
    setSearch("");
    setGovernorate("Tous");
    setStatusFilter("Tous");
    setYearFilter("Toutes");
    resetForm();
  };

  const exportCsv = () => {
    const header = [
      "Nom FR",
      "Nom AR",
      "Gouvernorat",
      "Code administratif",
      "Population",
      "Annees budgetaires",
      "Statut",
    ];
    const rows = filteredMunicipalities.map((municipality) => [
      municipality.nameFr,
      municipality.nameAr,
      municipality.governorate,
      municipality.code,
      String(municipality.population),
      municipality.years,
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
      badge="Admin"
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
                            title="Supprimer"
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

          <section className="module-card module-form-card">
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
