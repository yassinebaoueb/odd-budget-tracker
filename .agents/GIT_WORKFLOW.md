# GIT_WORKFLOW.md — Branch Strategy, Commit Format, Module Order

## Branch structure

```
main (production — stable, deployable at all times)
  └── develop (integration — shared testing environment)
        ├── feat/module-1-auth
        ├── feat/module-2-municipalities
        ├── feat/module-3-excel-import
        ├── feat/module-4-budget-codes
        ├── feat/module-5-sdg-mapping
        ├── feat/module-6-calculation
        ├── feat/module-7-dashboard
        └── feat/module-8-reports
```

---

## Push rules (MANDATORY)

- **When the user says "push"** → ALWAYS push to `develop`: `git push origin develop`
- **NEVER push directly to `main`** — `main` is merged manually via GitHub Pull Request only
- **Merge to `main` only** when `develop` is verified bug-free and tested

---

## Branch naming

| Type | Format | Example |
|---|---|---|
| Feature | `feat/module-{N}-{name}` | `feat/module-3-excel-import` |
| Bug fix | `fix/{description}` | `fix/calculation-rounding-error` |
| Docs | `docs/{description}` | `docs/update-sdg-formulas` |
| Config | `chore/{description}` | `chore/add-eslint-rules` |

---

## Commit message format (Conventional Commits)

```
<type>(<scope>): <short description>

Types:  feat, fix, docs, style, refactor, test, chore
Scopes: M1, M2, M3, M4, M5, M6, M7, M8, db, config, ai

Examples:
feat(M3): add Excel file upload component
fix(M6): correct SDG score rounding for TND millimes
docs(db): update migration for budget_lines index
chore(config): add ESLint rules for TypeScript
feat(ai): add Gemini provider to SDG suggestion flow
```

---

## Module build order (dependencies)

```
M1 (Auth) ─────────────────────────────► FIRST
    │
    ├── M2 (Municipalities) ────────────► SECOND
    │       │
    │       ├── M4 (Budget Codes) ──────► THIRD (parallel with M2)
    │       │       │
    │       │       ├── M5 (SDG Mapping)► FOURTH (needs M4)
    │       │       │
    │       ├── M3 (Excel Import) ──────► FOURTH (needs M2, works with M4)
    │       │
    │       └── M6 (Calculation) ───────► FIFTH (needs M3, M4, M5)
    │               │
    │               ├── M7 (Dashboard) ─► SIXTH
    │               └── M8 (Reports) ───► SIXTH
```

> **M5 and M6 are tightly coupled** — must be owned by the same person.
> The person doing M3 must coordinate with M4/M5 since extracted lines feed directly into scoring.

---

## Workflow checklist before any PR

- [ ] `npm run validate` passes (lint + typecheck + tests)
- [ ] No `any` types introduced
- [ ] No secrets in the diff
- [ ] New DB changes have a numbered migration file
- [ ] RLS policies added for any new table
- [ ] `CHECKLIST.md` reviewed
