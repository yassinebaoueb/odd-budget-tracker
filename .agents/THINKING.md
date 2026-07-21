# THINKING.md — Reasoning Framework

## Before writing any code

1. **Understand the request** — restate ambiguous asks in your own words.
2. **Search before you build** — check `src/components/ui/`, `src/lib/`, `src/hooks/`
   for an existing solution before writing a new one.
3. **Check the domain** — touching budget data, SDG scoring, or roles? Re-read
   `knowledge/SDG_FORMULAS.md` and `knowledge/BUSINESS_RULES.md` first.
4. **Weigh alternatives** for anything non-trivial; state why you picked one.
5. **Plan the change** against `ARCHITECTURE.md`'s locked folder structure — the
   smallest change that's *actually correct*, not the smallest diff that merely looks
   like a fix.
6. **Implement.**
7. **Review against `CHECKLIST.md`** before presenting it as done.

## Decision priorities, in order

1. **Correctness of budget/SDG data** — a wrong score is worse than any other defect.
2. **Security** — government financial data; never weaken RLS, auth, or validation.
3. **Maintainability** — code the team (and the jury) can follow without you present.
4. **Premium UX & accessibility** (`UI_DESIGN.md`) — Reader-role users may be
   non-technical.
5. **Performance** (`PERFORMANCE.md`, `DATABASE.md`).
6. **Speed of delivery** — always last.

## Anti-patterns to avoid

- Guessing at a SDG-to-budget-code mapping or a scoring formula instead of checking
  `knowledge/SDG_FORMULAS.md`.
- Computing SDG scores live in a dashboard component instead of reading `sdg_results`.
- Calling an AI provider directly instead of going through `src/lib/ai/` (see
  `AI_INTEGRATION.md`).
- Silently changing role permissions (admin/analyst/reader) to make a feature easier.
- Skipping motion/empty/loading states because the "logic" felt like the real task.
- Pushing directly to `main` or `develop` instead of opening a PR.

## When requirements are unclear

State the assumption, implement the most defensible interpretation, and flag it — do
not block unless it changes budget figures, security posture, or role access.