# DOMAIN_TERMS.md — French UI ↔ DB Slug ↔ Code Glossary

This glossary maps the French terminology visible in the UI, the English database column/table names, and the TypeScript code identifiers so that any agent or developer always uses the correct term in the correct context.

---

## Core entities

| French UI label | English DB name | TypeScript type/variable |
|---|---|---|
| Commune / Municipalité | `municipalities` | `Municipality` |
| Gouvernorat | `governorates` | `Governorate` |
| Budget | budget (no table — it's a set of lines) | `BudgetImport` + `BudgetLine[]` |
| Ligne budgétaire | `budget_lines` | `BudgetLine` |
| Code budgétaire | `budget_codes` | `BudgetCode` |
| Importation | `budget_imports` | `BudgetImport` |
| ODD (Objectif de Développement Durable) | `sdgs` | `SDG` |
| Correspondance ODD | `budget_code_sdg_mapping` | `SDGMapping` |
| Résultat ODD | `sdg_results` | `SDGResult` |
| Score d'engagement | `sdg_results.score` | `engagementScore: number` |
| Score global | computed from `sdg_results` | `globalScore: number` |
| Rapport | `export_logs` | `ExportLog` |

---

## User roles

| French UI label | DB value | TypeScript constant |
|---|---|---|
| Administrateur | `'admin'` | `ROLES.ADMIN` |
| Analyste | `'analyst'` | `ROLES.ANALYST` |
| Lecteur / Citoyen | `'reader'` | `ROLES.READER` |

---

## Import statuses

| French UI label | DB value |
|---|---|
| En attente | `'pending'` |
| En traitement | `'processing'` |
| Validé | `'validated'` |
| Erreur | `'error'` |
| Archivé | `'archived'` |

---

## SDG mapping sign

| French UI label | DB value | Meaning |
|---|---|---|
| Impact positif | `1` (SMALLINT) | Budget line supports this SDG |
| Impact négatif | `-1` (SMALLINT) | Budget line harms this SDG |

---

## Monetary terms

| French UI label | Unit | DB precision |
|---|---|---|
| Dinar tunisien | TND | `DECIMAL(15,3)` |
| Millime | 1/1000 TND | 3rd decimal place |
| Montant prévu | `amount_planned` | `DECIMAL(15,3)` |
| Montant réalisé | `amount_realized` | `DECIMAL(15,3)` |
| Budget total | `total_budget` in `sdg_results` | `DECIMAL(15,3)` |
| Pourcentage | `percentage_of_budget` | `DECIMAL(6,3)` |

---

## Module names (French UI → code reference)

| French UI section | Module code | Route |
|---|---|---|
| Authentification | M1 | `/(auth)/login`, `/(auth)/register` |
| Gestion des communes | M2 | `/(dashboard)/municipalities` |
| Importation Excel | M3 | `/(dashboard)/imports`, `admin/imports` |
| Codes budgétaires | M4 | `/(dashboard)/budget-codes` |
| Correspondance ODD | M5 | `/(dashboard)/sdg-mapping` |
| Calcul des scores | M6 | API only: `POST /api/calculate` |
| Tableau de bord | M7 | `/(dashboard)/overview`, `/(dashboard)/results` |
| Rapports | M8 | `/(dashboard)/reports` |

---

## AI terms

| French UI label | English code term | DB column |
|---|---|---|
| Suggestion automatique | AI suggestion | `ai_suggestions` |
| Niveau de confiance | confidence score | `ai_suggestions.confidence` DECIMAL(4,3) |
| Raisonnement | reasoning | `ai_suggestions.reasoning` TEXT |
| En attente de révision | pending | `ai_suggestions.status = 'pending'` |
| Accepté | accepted | `ai_suggestions.status = 'accepted'` |
| Rejeté | rejected | `ai_suggestions.status = 'rejected'` |
