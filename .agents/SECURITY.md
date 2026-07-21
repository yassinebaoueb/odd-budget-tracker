# SECURITY.md — RLS, Secrets, Upload Validation

## Non-negotiable rules

1. **RLS on every table** — no exceptions, not even for temporary dev convenience.
2. **Never expose `service_role` key** — it bypasses all RLS; server-only, never in client bundles.
3. **Validate all user inputs** — especially file uploads and Excel content.
4. **Check role server-side** — never trust a role value from a client-side prop or URL param.
5. **Parameterized queries only** — never concatenate user input into SQL strings.
6. **Sanitize Excel cell content** before rendering in the UI (XSS via cell values).
7. **`.env.local` stays in `.gitignore`** — if it ever appears in a `git status` diff, stop immediately.

---

## RLS Permissions Matrix

| Table | Admin | Analyst | Reader |
|---|---|---|---|
| `user_profiles` | Full CRUD | Read own | Read own |
| `governorates` | Full CRUD | Read | Read |
| `municipalities` | Full CRUD | Read | Read |
| `budget_imports` | Full CRUD | Read + Insert | — |
| `budget_lines` | Full CRUD | Read | — |
| `budget_codes` | Full CRUD | Read | Read |
| `sdgs` | Full CRUD | Read | Read |
| `budget_code_sdg_mapping` | Full CRUD | Read | Read |
| `sdg_results` | Full CRUD | Read | Read |
| `calculation_logs` | Full CRUD | Read | — |
| `export_logs` | Full CRUD | Read + Insert | — |
| `ai_suggestions` | Full CRUD | Read + Insert | — |
| `ai_feedback` | Full CRUD | Read + Insert | — |

---

## Environment Variables — Access Rules

| Variable | Allowed where | Exposure level |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Client + Server | Public (safe) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client + Server | Public (safe — RLS protects) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server ONLY | 🔴 NEVER in client bundle |
| `OPENAI_API_KEY` | Server ONLY | 🔴 NEVER in client bundle |
| `GOOGLE_AI_API_KEY` | Server ONLY | 🔴 NEVER in client bundle |
| `RESEND_API_KEY` | Server ONLY | 🔴 NEVER in client bundle |
| `AI_ENABLED` | Server + Client | Public (feature flag) |

---

## File Upload Validation

```
Allowed MIME types:
  - application/vnd.openxmlformats-officedocument.spreadsheetml.sheet (.xlsx)
  - application/vnd.ms-excel (.xls)

Max file size: 10 MB
Storage path: budget-files/{municipality_id}/{year}_budget.xlsx
```

- Validate MIME type on the **client** (fast feedback) AND on the **server** (authoritative).
- Strip all macros and embedded objects before parsing with SheetJS.
- Never execute any content found inside an Excel cell — treat it as raw text only.
- After extraction, the original file lives in Supabase Storage only — never re-parse it on every request.

---

## Auth flow rules

- Registration requires OTP email verification (Supabase handles token generation and hashing).
- After OTP verification, `email_confirmed_at` is set — check this before granting dashboard access.
- Middleware (`src/middleware.ts`) must redirect unauthenticated requests away from `(dashboard)/` and `admin/` routes.
- Role escalation (e.g., `reader` → `admin`) MUST be done server-side by an existing admin, never client-side.
