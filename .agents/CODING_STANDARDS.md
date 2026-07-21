# CODING_STANDARDS.md — TypeScript, Naming, Error Handling

## TypeScript

- MUST type every function explicitly — no implicit `any`.
- MUST use the generated `Database` types from `@/types/database` for DB row shapes
  (`type Municipality = Database['public']['Tables']['municipalities']['Row']`) —
  MUST NOT hand-write ad-hoc interfaces that duplicate the DB schema.
- MUST NOT use `any` anywhere, including AI provider responses — type them via
  `src/lib/ai/types.ts` (`SDGSuggestion`, etc.).

```typescript
// ✅ correct
function calculateSDGScore(amount: number, sign: 1 | -1, weight: number): number {
  return amount * sign * weight;
}

// ❌ wrong
function calculateSDGScore(amount: any, sign: any, weight: any): any { ... }
```

## Naming conventions

| Element | Convention | Example |
|---|---|---|
| React components | PascalCase | `MunicipalityCard.tsx` |
| Hooks | camelCase, `use` prefix | `useMunicipalities.ts` |
| Utility functions | camelCase | `calculateSDGScore()` |
| Constants | UPPER_SNAKE_CASE | `MAX_FILE_SIZE` |
| Types/Interfaces | PascalCase | `BudgetLine`, `SDGResult` |
| CSS classes (Tailwind) | kebab-case | `text-primary`, `bg-sdg-11` |
| API routes | kebab-case | `/api/budget-imports` |
| Non-component files | kebab-case | `sdg-mapping.ts` |
| DB tables | snake_case, plural | `budget_lines` |
| DB columns | snake_case | `municipality_id` |
| Foreign keys | `{referenced_table_singular}_id` | `governorate_id` |
| Indexes | `idx_{table}_{columns}` | `idx_budget_lines_muni_year` |

## Imports

- MUST use absolute imports via `@/` — MUST NOT use deep relative chains
  (`../../../lib/...`).

```typescript
// ✅
import { calculateSDGScore } from '@/lib/calculations/engine';
import { Button } from '@/components/ui/Button';

// ❌
import { calculateSDGScore } from '../../../lib/calculations/engine';
```

## Error handling

- MUST always handle Supabase errors explicitly — MUST NOT destructure `data` alone
  and ignore `error`.
- MUST log the error and surface UI feedback via `react-hot-toast`.

```typescript
// ✅
const { data, error } = await supabase.from('municipalities').select('*');
if (error) {
  console.error('Failed to fetch municipalities:', error.message);
  throw new Error(`Database error: ${error.message}`);
}

// ❌
const { data } = await supabase.from('municipalities').select('*');
```

## Code preservation

- MUST NOT remove existing comments, inline documentation, or docstrings unless
  explicitly instructed.

## Excel parsing (see also `AI_INTEGRATION.md` for AI-assisted parsing)

- Read-only: MUST NOT modify the original uploaded Excel file.
- MUST validate numbers (text-numbers, comma vs. dot decimal separators).
- MUST skip rows with no code AND no amount.
- MUST detect and warn on duplicate code+amount within the same import.
- MUST preserve `row_number` on every extracted `budget_lines` row for debugging.
- MUST attempt to match extracted `budget_code` against `budget_codes.code` and set
  `is_matched` accordingly — unmatched lines are excluded from scoring, never silently
  coerced into a match.