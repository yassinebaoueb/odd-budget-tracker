# ARCHITECTURE.md — Locked Project Structure

This layout is LOCKED. MUST NOT be deviated from without updating this file and
`PROJECT_RULES.md`'s successor content here — do not invent a parallel structure
because a task seems easier that way.

## Full structure

```
odd-budget-tracker/
├── public/                         # Static assets (images, SDG icons)
├── src/
│   ├── app/                        # Next.js App Router
│   │   ├── (auth)/                 # login, register
│   │   ├── (dashboard)/            # overview, municipalities, budget-codes,
│   │   │                           # sdg-mapping, results, reports
│   │   ├── admin/                  # users, imports
│   │   ├── api/                    # route handlers, incl. api/ai/*
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/                     # generic (Button, Modal, Card, Input)
│   │   ├── charts/                 # SDGBarChart etc.
│   │   ├── forms/
│   │   └── layout/                 # Navbar, Sidebar, Footer
│   ├── lib/
│   │   ├── supabase/                # client.ts, server.ts, admin.ts (service-role,
│   │   │                             # server-only, never imported client-side)
│   │   ├── calculations/            # engine.ts, formulas.ts, types.ts
│   │   ├── excel/                   # parser.ts (SheetJS), validator.ts, normalizer.ts
│   │   ├── ai/                      # providers/, services/, prompts/, types.ts,
│   │   │                            # config.ts — see AI_INTEGRATION.md
│   │   └── utils/
│   ├── hooks/
│   ├── types/                       # database.ts (generated), api.ts, index.ts
│   └── constants/                   # sdg.ts, roles.ts
├── supabase/
│   ├── migrations/                  # numbered SQL files — see DATABASE.md
│   └── seed.sql
├── docs/
│   └── methodology.md
├── .env.example                     # committed
├── .env.local                       # never committed
└── PROJECT_RULES.md / .agents/       # rules — see AGENTS.md at root
```

## Boundaries — DO NOT VIOLATE

| Concern | Correct location | Wrong |
|---|---|---|
| Business logic | `src/lib/calculations/` | Inside React components |
| Excel parsing | `src/lib/excel/` | Inside page components |
| Supabase client creation | `src/lib/supabase/` | Inline in any file |
| AI logic | `src/lib/ai/` | Inside components or API routes directly |
| Type definitions | `src/types/` | Inline `any` casts, ad-hoc duplicated interfaces |
| Constants (SDG colors, roles) | `src/constants/` | Hardcoded in components |
| SQL schema changes | `supabase/migrations/` | Manual edits in the Supabase dashboard |

## Component rules

- Every component lives in `src/components/`, one file per component
  (`ComponentName.tsx`).
- No business logic in components — call hooks and `lib/` functions.
- Shared/generic components go in `ui/`; feature-specific ones get their own folder
  (`charts/`, `forms/`, `layout/`).

## Rendering & state

- Server Components by default; `"use client"` only where interactivity genuinely
  requires it.
- Dashboards MUST read from `sdg_results` (pre-computed) — never compute SDG scores
  live in a page or component. See `DATABASE.md` and `PERFORMANCE.md`.
- Cross-cutting session/role state comes from Supabase Auth — never re-derive role
  from a possibly-stale prop.