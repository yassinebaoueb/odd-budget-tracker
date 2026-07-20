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
  Search,
  ChevronLeft,
  ChevronRight,
  Save,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMunicipalities, MunicipalityWithGovernorate } from "@/hooks/useMunicipalities";

type MunicipalityForm = {
  nameFr: string;
  nameAr: string;
  governorateId: string;
  code: string;
  population: string;
};

const emptyForm: MunicipalityForm = {
  nameFr: "",
  nameAr: "",
  governorateId: "",
  code: "",
  population: "",
};

const pageSizeOptions = [5, 10, 20, 50];

export default function MunicipalitiesPage() {
  const {
    municipalities,
    governorates,
    isLoading,
    addMunicipality,
    updateMunicipality,
    deleteMunicipality,
    toggleStatus,
  } = useMunicipalities();

  const [search, setSearch] = useState("");
  const [governorateFilter, setGovernorateFilter] = useState("Tous");
  const [statusFilter, setStatusFilter] = useState("Tous");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<MunicipalityForm>(emptyForm);
  const [error, setError] = useState("");

  const filteredMunicipalities = useMemo(() => {
    return municipalities.filter((municipality) => {
      const normalizedSearch = search.toLowerCase();
      const matchesSearch =
        municipality.name_fr.toLowerCase().includes(normalizedSearch) ||
        (municipality.municipality_code || "").toLowerCase().includes(normalizedSearch) ||
        (municipality.governorates?.name_fr || "").toLowerCase().includes(normalizedSearch);
      
      const matchesGovernorate =
        governorateFilter === "Tous" || municipality.governorate_id.toString() === governorateFilter;
        
      const matchesStatus =
        statusFilter === "Tous" ||
        (statusFilter === "Actives" && municipality.is_active) ||
        (statusFilter === "Inactives" && !municipality.is_active);

      return matchesSearch && matchesGovernorate && matchesStatus;
    });
  }, [municipalities, search, governorateFilter, statusFilter]);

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

  const activeCount = municipalities.filter((m) => m.is_active).length;
  const governorateCount = new Set(municipalities.map((m) => m.governorate_id)).size;

  const resetForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setError("");
  };

  const validateForm = () => {
    if (!formData.nameFr.trim()) return "Le nom de la municipalité est obligatoire.";
    if (!formData.governorateId) return "Le gouvernorat est obligatoire.";
    
    // Check for duplicate administrative code
    if (formData.code.trim()) {
      const duplicatedCode = municipalities.some(
        (m) =>
          m.municipality_code?.toLowerCase() === formData.code.trim().toLowerCase() &&
          m.id !== editingId
      );
      if (duplicatedCode) return "Ce code administratif existe déjà.";
    }

    return "";
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const nextMunicipality = {
      name_fr: formData.nameFr.trim(),
      name_ar: formData.nameAr.trim() || "-",
      governorate_id: Number(formData.governorateId),
      municipality_code: formData.code.trim() || null,
      population: Number(formData.population) || null,
    };

    if (editingId) {
      const success = await updateMunicipality(editingId, nextMunicipality);
      if (success) resetForm();
    } else {
      const success = await addMunicipality({
        ...nextMunicipality,
        is_active: true,
      });
      if (success) resetForm();
    }
  };

  const editMunicipality = (municipality: MunicipalityWithGovernorate) => {
    setEditingId(municipality.id);
    setError("");
    setFormData({
      nameFr: municipality.name_fr,
      nameAr: municipality.name_ar === "-" ? "" : municipality.name_ar,
      governorateId: String(municipality.governorate_id),
      code: municipality.municipality_code || "",
      population: municipality.population ? String(municipality.population) : "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const exportCsv = () => {
    const header = [
      "Nom FR",
      "Nom AR",
      "Gouvernorat",
      "Code administratif",
      "Population",
      "Statut",
    ];
    const rows = filteredMunicipalities.map((m) => [
      m.name_fr,
      m.name_ar,
      m.governorates?.name_fr || "Inconnu",
      m.municipality_code || "-",
      String(m.population || "-"),
      m.is_active ? "Actif" : "Inactif",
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
      title="Gestion des municipalités"
      subtitle="Module 2 - Ajouter, modifier et suivre les communes tunisiennes"
      badge="Admin"
    >
      <div className="module-stack">
        <section className="module-hero">
          <div>
            <p className="module-stat-label">Référentiel territorial</p>
            <h2 className="module-hero-title">Base des communes tunisiennes</h2>
            <p className="module-hero-text">
              Ce module centralise les informations des municipalités: nom,
              gouvernorat, code administratif, et population.
            </p>
          </div>
          <div className="module-hero-mark">
            <MapPinned className="w-8 h-8" />
          </div>
        </section>

        <div className="module-stats-grid">
          <StatCard
            title="Municipalités"
            value={isLoading ? "-" : municipalities.length.toString()}
            icon={<Building2 className="w-6 h-6" />}
          />
          <StatCard
            title="Communes actives"
            value={isLoading ? "-" : activeCount.toString()}
            icon={<CheckCircle2 className="w-6 h-6" />}
          />
          <StatCard
            title="Gouvernorats"
            value={isLoading ? "-" : governorateCount.toString()}
            icon={<Users className="w-6 h-6" />}
          />
        </div>

        <div className="module-grid">
          <section className="module-card">
            <div className="module-card-header">
              <div>
                <h2 className="module-card-title">Liste des communes</h2>
                <p className="module-card-subtitle">
                  {filteredMunicipalities.length} résultat(s) sur {municipalities.length}
                </p>
              </div>
              <div className="module-toolbar">
                <div className="module-search">
                  <Search />
                  <input
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Rechercher..."
                    className="module-control"
                  />
                </div>
                <select
                  value={governorateFilter}
                  onChange={(event) => {
                    setGovernorateFilter(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="module-control"
                >
                  <option value="Tous">Tous les gouvernorats</option>
                  {governorates.map((gov) => (
                    <option key={gov.id} value={String(gov.id)}>
                      {gov.name_fr}
                    </option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(event) => {
                    setStatusFilter(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="module-control"
                >
                  <option value="Tous">Tous les statuts</option>
                  <option value="Actives">Actives</option>
                  <option value="Inactives">Inactives</option>
                </select>
                <button type="button" className="module-icon-button" title="Exporter CSV" onClick={exportCsv}>
                  <Download className="w-4 h-4" />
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
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <TableSkeletonRows rows={5} columns={6} />
                  ) : paginatedMunicipalities.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-slate-500">
                        Aucune commune ne correspond à vos critères.
                      </td>
                    </tr>
                  ) : (
                    <AnimatePresence mode="popLayout">
                      {paginatedMunicipalities.map((municipality) => (
                        <motion.tr
                          key={municipality.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                        >
                          <td>
                            <p className="table-main-text">{municipality.name_fr}</p>
                            <p className="table-muted-text">{municipality.name_ar}</p>
                          </td>
                          <td>{municipality.governorates?.name_fr || "-"}</td>
                          <td>
                            {municipality.municipality_code ? (
                              <span className="code-chip">{municipality.municipality_code}</span>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>
                          <td>
                            {municipality.population
                              ? new Intl.NumberFormat("fr-FR").format(municipality.population)
                              : "-"}
                          </td>
                          <td>
                            <span
                              className={`status-chip ${
                                municipality.is_active ? "active" : "inactive"
                              }`}
                            >
                              {municipality.is_active ? "Actif" : "Inactif"}
                            </span>
                          </td>
                          <td>
                            <div className="module-actions">
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                type="button"
                                className="module-icon-button"
                                title="Modifier"
                                onClick={() => editMunicipality(municipality)}
                              >
                                <Pencil className="w-4 h-4" />
                              </motion.button>
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                type="button"
                                className="module-icon-button"
                                title={municipality.is_active ? "Désactiver" : "Activer"}
                                onClick={() => toggleStatus(municipality.id, municipality.is_active)}
                              >
                                <Power className="w-4 h-4" />
                              </motion.button>
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                type="button"
                                className="module-icon-button danger"
                                title="Supprimer"
                                onClick={() => deleteMunicipality(municipality.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </motion.button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  )}
                </tbody>
              </table>
            </div>

            <div className="module-pagination">
              <p>
                Affichage de {pageStart} à {pageEnd} sur {filteredMunicipalities.length} entrées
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
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setCurrentPage(1);
                }}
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
                  {editingId ? "Mise à jour dans Supabase." : "Création dans la base de données."}
                </p>
              </div>
            </div>

            {error && <p className="module-error">{error}</p>}

            <form onSubmit={handleSubmit} className="module-form">
              <Field label="Nom en français">
                <input
                  value={formData.nameFr}
                  onChange={(event) => setFormData({ ...formData, nameFr: event.target.value })}
                  className={fieldClassName}
                  placeholder="Municipalité de ..."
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
                  value={formData.governorateId}
                  onChange={(event) =>
                    setFormData({ ...formData, governorateId: event.target.value })
                  }
                  className={fieldClassName}
                >
                  <option value="" disabled>Sélectionner un gouvernorat</option>
                  {governorates.map((gov) => (
                    <option key={gov.id} value={String(gov.id)}>
                      {gov.name_fr}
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

              <motion.button 
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                type="submit" 
                className="module-primary-button"
              >
                {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {editingId ? "Enregistrer" : "Ajouter la commune"}
              </motion.button>

              {editingId && (
                <motion.button 
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  type="button" 
                  className="module-secondary-button" 
                  onClick={resetForm}
                >
                  <X className="w-4 h-4" />
                  Annuler la modification
                </motion.button>
              )}
            </form>
          </section>
        </div>
      </div>
    </DashboardShell>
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
    <motion.div 
      whileHover={{ y: -2, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }}
      className="module-stat-card transition-shadow"
    >
      <div className="module-stat-icon">{icon}</div>
      <div>
        <p className="module-stat-label">{title}</p>
        <p className="module-stat-value">{value}</p>
      </div>
    </motion.div>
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

function TableSkeletonRows({ rows, columns }: { rows: number; columns: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={rowIndex}>
          {Array.from({ length: columns }).map((_, colIndex) => (
            <td key={colIndex}>
              <div className="h-5 bg-slate-100 rounded-md animate-pulse w-3/4"></div>
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
