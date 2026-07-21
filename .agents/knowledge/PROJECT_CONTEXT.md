# PROJECT_CONTEXT.md — What This Project Is

## Identity

| Field | Value |
|---|---|
| **Full Name** | Plateforme d'analyse de l'engagement des municipalités tunisiennes envers les ODD |
| **Short Name** | ODD Budget Tracker |
| **Type** | PFA (Projet de Fin d'Année) |
| **Purpose** | Analyze Tunisian municipal budgets to measure engagement with the 17 UN SDGs |
| **Target Users** | Admin, Analyst, Reader/Citizen |
| **Primary Language** | French |
| **Secondary Language** | Arabic |
| **Currency** | TND — Tunisian Dinar (3 decimal places: millimes) |

---

## The 8 Modules

| Module | Name | Description | Status |
|---|---|---|---|
| **M1** | Authentication & Users | Login, register, roles, RLS | ✅ In progress |
| **M2** | Municipality Management | CRUD for 350 communes + 24 governorates | 🔲 Planned |
| **M3** | Excel Import | Upload, parse, validate, store budget files | 🔲 In progress |
| **M4** | Budget Code Management | Reference table CRUD for budget codes | 🔲 Planned |
| **M5** | SDG Mapping | Link codes to SDGs (sign + weight + justification) | 🔲 Planned |
| **M6** | Calculation Engine | Compute SDG scores per municipality/year | 🔲 Planned |
| **M7** | Dashboard | Charts, comparisons, rankings, evolution | 🔲 Planned |
| **M8** | Report Export | Generate PDF/Excel reports | 🔲 Planned |

> Update the status column as modules are completed.

---

## Team

| Person | Modules |
|---|---|
| **Yassine Baoueb** | M1, M3, M5, M6 |
| **Nour Batbout** | M2, M4, M7, M8 |

> M5 and M6 must be owned by the same person (tightly coupled).
> M3 developer must coordinate with M4/M5 owners.

---

## High-level data flow

```
Admin uploads Excel file (M3)
    ↓
System parses and extracts budget_lines
    ↓
Admin maps budget_codes to SDGs with sign + weight (M5)
    ↓
Admin triggers calculation run (M6)
    ↓
Engine computes SDG scores → stores in sdg_results
    ↓
Dashboard reads sdg_results → renders charts (M7)
    ↓
Analyst/Admin exports report as PDF or Excel (M8)
```

---

## Scope boundaries

- **In scope**: Tunisian municipalities, TND budgets, 17 UN SDGs, 3 roles (admin/analyst/reader)
- **Out of scope**: Real-time budget tracking, citizen voting, mobile app, multi-country support
- **AI scope**: Suggestion only — AI never automatically creates mappings without admin approval
