# SDG_FORMULAS.md — Confirmed Scoring Formula

## The formula (per budget line, per linked SDG)

```
contribution = amount_planned × sign × weight
```

| Variable | Source | Notes |
|---|---|---|
| `amount_planned` | `budget_lines.amount_planned` | Fall back to `amount_realized` only if explicitly instructed |
| `sign` | `budget_code_sdg_mapping.sign` | +1 (positive impact) or -1 (negative impact) |
| `weight` | `budget_code_sdg_mapping.weight` | 0 < weight ≤ 1.000, stored as DECIMAL(4,3) |

---

## Aggregation (per municipality, per year, per SDG)

```
total_positive = SUM(contribution WHERE sign = +1)
total_negative = SUM(contribution WHERE sign = -1)
net_amount     = total_positive + total_negative
percentage     = (net_amount / total_budget) × 100
```

These four values are stored directly in `sdg_results` for each `(municipality_id, year, sdg_id)` combination.

---

## Global engagement score (per municipality, per year)

```
global_score = (SUM(all positive contributions) / total_budget) × 100
```

This is a single number per municipality per year, representing the percentage of the total budget that is positively aligned with any SDG.

---

## What `total_budget` means

`total_budget` = the sum of ALL `budget_lines.amount_planned` for a given municipality and year, regardless of whether lines are matched to an SDG or not.

> This ensures the percentage is always relative to the full budget, making municipalities with different budget sizes comparable.

---

## Inclusion rules (what feeds into the formula)

| Condition | Required value |
|---|---|
| `budget_imports.status` | `'validated'` |
| `budget_lines.is_matched` | `TRUE` |
| `budget_codes.is_active` | `TRUE` |

Lines that fail any of these conditions are excluded from all calculations.

---

## Precision rules

- All intermediate calculations MUST use `DECIMAL(15,3)` precision
- `percentage_of_budget` is stored as `DECIMAL(6,3)` — supports up to 999.999%
- `score` is stored as `DECIMAL(6,3)`
- `weight` is stored as `DECIMAL(4,3)` — range: 0.001 to 1.000
- MUST NOT use JavaScript `number` (float) for intermediate financial aggregations — use a Decimal library (e.g., `decimal.js`) or perform aggregation in PostgreSQL

---

## Example calculation

Given:
- Budget line: `amount_planned = 150,000.000 TND`
- Mapping: `sign = +1`, `weight = 0.500` (50% of this line benefits SDG 11)
- Total budget: `2,000,000.000 TND`

```
contribution = 150,000.000 × 1 × 0.500 = 75,000.000
percentage   = (75,000.000 / 2,000,000.000) × 100 = 3.750%
```

SDG 11 gets a `net_amount = 75,000.000 TND` and `percentage_of_budget = 3.750` for this municipality and year.
