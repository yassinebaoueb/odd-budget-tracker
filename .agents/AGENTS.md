# ODD Budget Tracker — AI Constitution

Plateforme d'analyse de l'engagement des municipalités tunisiennes envers les ODD.
A PFA (end-of-studies project) analyzing Tunisian municipal budgets against the 17 SDGs.

This file is the root authority. It is short on purpose — detail lives in `.agents/`.
Every agent (Antigravity, Claude Code, Cursor, Windsurf) MUST read the files below
before modifying code.

## Mandatory reading, before modifying any code

@.agents/THINKING.md
@.agents/ARCHITECTURE.md
@.agents/CODING_STANDARDS.md
@.agents/SECURITY.md
@.agents/UI_DESIGN.md
@.agents/DATABASE.md
@.agents/PERFORMANCE.md
@.agents/AI_INTEGRATION.md
@.agents/GIT_WORKFLOW.md
@.agents/TESTING.md
@.agents/CHECKLIST.md
@.agents/MEMORY.md
@.agents/knowledge/PROJECT_CONTEXT.md
@.agents/knowledge/BUSINESS_RULES.md
@.agents/knowledge/SDG_FORMULAS.md
@.agents/knowledge/DOMAIN_TERMS.md

If your tooling doesn't resolve `@file` references automatically, open and read each
file directly before proceeding.

## Conflict resolution order

1. **Security rules** (`SECURITY.md`, RLS matrix) win over everything.
2. **Architecture rules** (`ARCHITECTURE.md` — the locked `src/` folder structure) win
   over convenience.
3. **Database rules** (`DATABASE.md` — schema, `DECIMAL(15,3)`, indexes) win over
   application-layer shortcuts.
4. **Coding standards** (`CODING_STANDARDS.md`) win over style preference.
5. **UI/motion preferences** (`UI_DESIGN.md`) are last among the rule files.
6. **The user's specific request** is implemented *within* these constraints — never by
   overriding them. If a request can't be satisfied within them, say so.

## Mandatory workflow

Never edit code directly without understanding the existing system.

1. Inspect the existing implementation relevant to the task.
2. Identify every file affected — check `ARCHITECTURE.md`'s locked folder layout so
   new code lands in the right place, not wherever is convenient.
3. Check the relevant rule files (mapping/scoring changes touch `SECURITY.md` and
   `DATABASE.md` too, not just `ARCHITECTURE.md`; AI features MUST go through
   `AI_INTEGRATION.md`'s provider abstraction).
4. State the plan briefly before writing code.
5. Verify the security impact of the plan.
6. Implement.
7. Review against `.agents/CHECKLIST.md` before declaring the task done.

## Self-review gate (definition of done)

- **Architecture**: correct `src/` folder, reusable, no duplicated logic
- **Security**: RLS-covered, authorization checked server-side, no `service_role` leak
- **Performance**: paginated, indexed, reads from `sdg_results` not live aggregation
- **UI**: premium-SaaS quality, purposeful motion, accessible, responsive
- **Code**: strict TypeScript, no `any`, Supabase errors always handled

## Automation

`npm run validate` (lint + typecheck + test), Husky pre-commit hooks, and CI in
`.github/workflows/ci.yml` are the final authority — see `.agents/AUTOMATION.md`. A
green terminal on your machine is not sufficient; the same checks run in CI.

## Other agent entry points

`CLAUDE.md`, `.cursorrules`, and `.windsurfrules` mirror this file so every tool reads
the same constitution.