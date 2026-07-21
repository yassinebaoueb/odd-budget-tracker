# CHECKLIST.md — Pre-Completion Definition of Done

Before declaring any task complete, check every item below that applies to the change.

---

## Architecture

- [ ] New code is in the correct `src/` folder (see `ARCHITECTURE.md`)
- [ ] No business logic added inside a React component
- [ ] No Supabase client created inline — uses `@/lib/supabase/server` or `client`
- [ ] No deep relative imports — uses `@/` alias
- [ ] No logic duplicated from an existing `lib/` or `hooks/` file

## TypeScript

- [ ] No `any` types introduced
- [ ] All new functions have explicit return types
- [ ] DB row shapes use generated `Database` types from `@/types/database`
- [ ] AI provider responses typed via `src/lib/ai/types.ts`

## Security

- [ ] No `service_role` key used outside `src/lib/supabase/admin.ts`
- [ ] New tables have RLS policies (see `SECURITY.md` matrix)
- [ ] User-supplied data is validated before use
- [ ] No secrets added to source code or committed to Git
- [ ] Role checks performed server-side, not client-side

## Database

- [ ] Monetary amounts use `DECIMAL(15,3)`, not `FLOAT` or `INT`
- [ ] New tables/columns have a numbered migration file in `supabase/migrations/`
- [ ] Required indexes exist for new query patterns (see `DATABASE.md`)
- [ ] No `SELECT *` without a `LIMIT` clause

## Performance

- [ ] Dashboard data read from `sdg_results`, not computed live
- [ ] List queries are paginated
- [ ] Charts use lazy loading if more than 3 are on the same page

## UI & Motion

- [ ] No abrupt UI changes — transitions and animations applied (see `UI_DESIGN.md`)
- [ ] Loading state handled (skeleton or shimmer, never blank screen)
- [ ] Empty state handled (not just "no data" text — a thoughtful empty state)
- [ ] Error state handled and surfaced via `react-hot-toast`
- [ ] `prefers-reduced-motion` respected
- [ ] Component is responsive (mobile, tablet, desktop)

## Code quality

- [ ] Existing comments and docstrings preserved
- [ ] Supabase errors explicitly handled (not swallowed)
- [ ] No `console.log` left in production code paths

## Git

- [ ] `npm run validate` passes locally (lint + typecheck + tests)
- [ ] Commit message follows Conventional Commits format
- [ ] Pushing to `develop`, not `main`

---

> If you can check every applicable box, the task is done. If you cannot, fix the gap before marking it complete.
