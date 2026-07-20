# BUSINESS_RULES.md — Roles, Data Lifecycle, Mapping Integrity

## User roles

| Role | Description | Key permissions |
|---|---|---|
| **Admin** | Full platform access | CRUD everything, manage users, trigger calculations, validate imports |
| **Analyst** | Read + contribute | Upload Excel files, view results, export reports. Cannot manage users or delete data |
| **Reader** | Read-only | View dashboard, results, and public reports only. Cannot upload or map anything |

**Role assignment**: Admins assign roles to users after registration. New users default to `reader` until an admin promotes them. Role changes are server-side only — never trusted from client input.

---

## Data lifecycle

### Budget import lifecycle

```
pending → processing → validated → archived
                    ↘ error
```

| Status | Meaning |
|---|---|
| `pending` | File uploaded, awaiting parsing |
| `processing` | System is currently parsing the Excel file |
| `validated` | Admin has confirmed the extracted lines are correct |
| `error` | Parsing or validation failed — error_message explains why |
| `archived` | Old import retained for audit but excluded from calculations |

> **Only `validated` imports feed into SDG score calculations.**

### Budget code lifecycle

- `is_active = TRUE`: the code is current and used in calculations
- `is_active = FALSE`: deprecated code, excluded from scoring, retained for audit trail
- Budget lines that matched a now-inactive code are NOT retroactively excluded — only new calculation runs ignore them

---

## SDG mapping integrity rules

- A budget code can be mapped to **multiple SDGs** simultaneously (M:N via `budget_code_sdg_mapping`)
- Each mapping has an independent `sign` (+1 or -1) and `weight` (0 < weight ≤ 1)
- Mappings MUST have a `justification` text — blind mappings are not permitted
- **Only admins can create, edit, or delete mappings**
- AI suggestions (via M5) require admin approval before they create a real mapping entry
- Duplicate mapping (same `budget_code_id` + `sdg_id`) is prevented by a UNIQUE constraint

---

## Calculation integrity rules

- A calculation run is always scoped to exactly one `municipality_id` + `year`
- Running the same municipality+year again **replaces** (UPSERTs) the previous results — results are never duplicated
- Every run is logged in `calculation_logs` with status (`started`, `completed`, `failed`) and row counts
- If a run fails, the previous `sdg_results` for that municipality+year remain unchanged

---

## Import uniqueness constraint

- There can only be one `budget_import` per `(municipality_id, year)` with `status = 'validated'`
- If a new import needs to replace an old one, the old one must be archived first

---

## Audit trail requirements

- Every budget import, mapping change, calculation run, and report export is logged
- Logs include `triggered_by` (user ID) and timestamps
- Logs are read-only — no delete operation is permitted on log tables
