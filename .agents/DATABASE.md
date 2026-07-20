# DATABASE.md — Schema Map, Indexes, Scaling, Cost

## Monetary precision — CRITICAL

**ALL monetary values use `DECIMAL(15,3)`.**
TND (Tunisian Dinar) uses 3 decimal places (millimes).
- ✅ `DECIMAL(15,3)` → supports up to 999,999,999,999.999 TND
- ❌ `FLOAT` / `DOUBLE` → causes rounding errors in financial data
- ❌ `INT` → loses millime precision

---

## 14-table schema overview

| # | Table | Purpose | Module |
|---|---|---|---|
| 1 | `governorates` | Tunisia's 24 governorates | M2 |
| 2 | `municipalities` | Tunisian communes | M2 |
| 3 | `user_profiles` | App users (extends auth.users) | M1 |
| 4 | `budget_imports` | Uploaded Excel file metadata | M3 |
| 5 | `budget_lines` | Extracted budget rows from Excel | M3 |
| 6 | `budget_codes` | Reference budget codes | M4 |
| 7 | `sdgs` | 17 UN SDGs | M5 |
| 8 | `budget_code_sdg_mapping` | Code ↔ SDG links (CORE) | M5 |
| 9 | `sdg_results` | Pre-computed SDG scores | M6 |
| 10 | `calculation_logs` | Calculation audit trail | M6 |
| 11 | `export_logs` | Report generation history | M8 |
| 12 | `ai_suggestions` | AI-generated SDG mapping suggestions | AI |
| 13 | `ai_feedback` | Admin feedback on AI suggestions | AI |
| 14 | `auth.users` | Supabase managed auth | M1 |

---

## Relationship map

```
auth.users ──1:1──► user_profiles
governorates ──1:N──► municipalities
municipalities ──1:N──► budget_imports
budget_imports ──1:N──► budget_lines
budget_codes ──1:N──► budget_lines (via budget_code_id)
budget_codes ──M:N──► sdgs (via budget_code_sdg_mapping)
municipalities ──1:N──► sdg_results
sdgs ──1:N──► sdg_results
user_profiles ──1:N──► budget_imports (imported_by)
user_profiles ──1:N──► budget_code_sdg_mapping (created_by)
user_profiles ──1:N──► calculation_logs (triggered_by)
user_profiles ──1:N──► export_logs (generated_by)
budget_codes ──1:N──► ai_suggestions
ai_suggestions ──1:N──► ai_feedback
```

---

## Mandatory indexes

> Without these, dashboard queries will timeout at 100K+ rows.

```sql
-- budget_lines: filtered by municipality + year on every query
CREATE INDEX idx_budget_lines_muni_year ON budget_lines(municipality_id, year);

-- budget_lines: joined with budget_codes during calculation
CREATE INDEX idx_budget_lines_code ON budget_lines(budget_code_id);

-- budget_imports: queried by municipality + year constantly
CREATE INDEX idx_budget_imports_muni_year ON budget_imports(municipality_id, year);

-- sdg_results: the dashboard's primary data source
CREATE INDEX idx_results_muni_year ON sdg_results(municipality_id, year);

-- mapping: looked up during every SDG score calculation
CREATE INDEX idx_mapping_code ON budget_code_sdg_mapping(budget_code_id);
CREATE INDEX idx_mapping_sdg ON budget_code_sdg_mapping(sdg_id);

-- ai_suggestions: filtered by status in admin review queues
CREATE INDEX idx_ai_suggestions_code ON ai_suggestions(budget_code_id);
CREATE INDEX idx_ai_suggestions_status ON ai_suggestions(status);
```

---

## Migration rules

- Every schema change MUST be a numbered SQL file in `supabase/migrations/`.
- NEVER manually edit schema in the Supabase dashboard.
- Naming convention: `001_create_governorates.sql`, `002_create_municipalities.sql`, etc.
- Migrations run in order — MUST be idempotent where possible.

---

## Scaling estimates

```
350 municipalities × 5 years × 200 lines = 350,000 budget_lines
350 municipalities × 5 years × 17 SDGs  = 29,750 sdg_results
Year 1: ~100K rows total
Year 3: ~1M rows total
```

## Scaling trigger actions

| When | Action |
|---|---|
| `budget_lines` > 500K rows | Consider table partitioning by year |
| Dashboard loads > 3 seconds | Add materialized views |
| DB size > 400 MB | Audit and clean archived data |
| Storage > 800 MB | Compress or delete old Excel files |

---

## Supabase free tier limits

| Resource | Limit | Risk |
|---|---|---|
| Database | 500 MB | ⚠️ Medium |
| Storage | 1 GB | ⚠️ High (Excel files) |
| Auth users | 50,000 | ✅ Low |
| Bandwidth | 5 GB/month | ⚠️ Medium |

**Cost mitigation**: Extract lines to DB, keep original file only in Storage. Cache dashboard data. Compress old Excel files after extraction. Check Supabase dashboard weekly.
