# TESTING.md — QA Philosophy & What Must Be Tested

## Philosophy

> If it touches budget figures, SDG scores, or role access — it MUST have a test.
> Everything else should have a test where reasonably possible.

The goal is confidence, not 100% coverage. A focused test suite that tests the right things is worth more than a large suite that tests nothing critical.

---

## What MUST be tested

### Calculation engine (M6) — HIGHEST PRIORITY
- `calculateSDGScore(amount, sign, weight)` returns correct values for all sign combinations
- Negative sign contributions reduce the net score correctly
- Millime precision is preserved (3 decimal places) — no floating-point drift
- Only `is_matched = TRUE` budget lines are included in a calculation run
- Only `is_active = TRUE` budget codes contribute to scoring
- Global engagement score formula matches `SDG_FORMULAS.md` exactly
- UPSERT behavior: recalculating the same municipality+year replaces old `sdg_results`

### Excel parsing (M3)
- Comma vs. dot decimal separator is normalized correctly
- Text-encoded numbers (`"1,234.56"`) are parsed to `number` correctly
- Rows with no code AND no amount are skipped
- Duplicate code+amount within the same import triggers a warning, not a crash
- `row_number` is preserved on every extracted `budget_lines` row

### Auth & Role enforcement (M1)
- Unauthenticated requests to `(dashboard)/` routes are redirected to `/login`
- Reader-role users cannot access `admin/` routes
- Analyst-role users cannot escalate their own role
- `service_role` client is never imported in any client-side file

### API routes
- POST `/api/import/clean` rejects files that exceed 10 MB
- POST `/api/import/clean` rejects non-Excel MIME types
- POST `/api/ai/suggest-sdg` returns 503 when `AI_ENABLED=false`
- All routes return structured JSON errors, never HTML error pages

---

## Testing tools

- **Unit tests**: Vitest (fast, native ESM, works with Next.js)
- **Integration tests**: Vitest + Supabase local emulator
- **E2E tests** (future): Playwright

## Running tests

```bash
npm run test          # run all unit tests
npm run validate      # lint + typecheck + test (CI equivalent)
```

---

## What does NOT need a test right now

- Pure UI components with no business logic (Storybook is sufficient)
- Static pages with no data fetching
- Styling utilities

---

## Definition of "tested enough" for a PR

- Calculation engine functions: 100% of exported functions have unit tests
- New API routes: at least happy path + one error path tested
- Security-sensitive changes: must include a test that proves the restriction works
