# PERFORMANCE.md — Dashboard Rendering & Query Performance

## Core rule

**NEVER compute SDG scores live in a dashboard component or API route.**
All scores are pre-computed by the calculation engine (M6) and stored in `sdg_results`.
Dashboard queries MUST read from `sdg_results` only.

---

## Dashboard performance rules

| Rule | Implementation |
|---|---|
| **Read from `sdg_results`** | Never JOIN budget_lines + mapping live in a dashboard query |
| **Paginate municipality lists** | 20 per page max |
| **Lazy-load charts** | Don't render all 17 SDG charts simultaneously on mount |
| **Cache API responses** | Use React Query or SWR with a minimum stale time of 60s |
| **Limit date ranges** | Default to last 3 years; let user expand |
| **Skeleton first** | Never show a blank screen — render skeletons before data arrives |
| **Staggered rendering** | Stagger card and chart entrance animations to reduce perceived load |

---

## Query rules

- Every Supabase query MUST have a `.limit()` clause.
- Filters should always use indexed columns first (`municipality_id`, `year`, `sdg_id`).
- Avoid `SELECT *` — explicitly select only the columns needed.
- For bulk reads in the dashboard, prefer `.select('col1, col2')` over fetching full rows.

```typescript
// ✅ correct
const { data } = await supabase
  .from('sdg_results')
  .select('sdg_id, score, percentage_of_budget')
  .eq('municipality_id', id)
  .eq('year', year)
  .limit(17); // max 17 SDGs

// ❌ wrong — fetches everything, no index benefit
const { data } = await supabase.from('sdg_results').select('*');
```

---

## Calculation engine performance (M6)

- Calculation runs are triggered explicitly (admin action), never on every page load.
- Every run creates a `calculation_logs` entry for auditing.
- Results are UPSERTed into `sdg_results` — old results for the same `municipality_id + year + sdg_id` are replaced atomically.
- Only process `budget_imports` with `status = 'validated'`.
- Only use `budget_lines` where `is_matched = TRUE`.
- Only use `budget_codes` where `is_active = TRUE`.

---

## Future optimization triggers

| When | Action |
|---|---|
| Dashboard loads > 3s | Add materialized views for heavy JOIN queries |
| `sdg_results` reads slow | Add covering index on `(municipality_id, year, sdg_id, score)` |
| Charts lag on filter | Pre-aggregate yearly comparison data into a summary table |
| API response > 500ms | Add server-side cache layer (Redis or Supabase Edge Cache) |
