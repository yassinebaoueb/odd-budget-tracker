# 📜 ODD Budget Tracker — Project Rules & Reference

> **Last updated:** 2026-07-08
> **Authors:** Yassine Baoueb, Nour Batbout
> **Status:** Active — Must be followed for ALL project changes
>
> ⚠️ **THIS FILE IS THE SINGLE SOURCE OF TRUTH.**
> Before writing any code, modifying the database, or making architectural decisions, consult this file first.

---

## Table of Contents

1. [Project Identity](#1-project-identity)
2. [Tech Stack — Locked Choices](#2-tech-stack--locked-choices)
3. [Architecture Rules](#3-architecture-rules)
4. [Database Schema — Complete Reference](#4-database-schema--complete-reference)
5. [Module Breakdown & Ownership](#5-module-breakdown--ownership)
6. [Naming Conventions](#6-naming-conventions)
7. [Git Workflow](#7-git-workflow)
8. [Environment & Secrets](#8-environment--secrets)
9. [Security Rules](#9-security-rules)
10. [Database Scaling Rules](#10-database-scaling-rules)
11. [Supabase Cost Guardrails](#11-supabase-cost-guardrails)
12. [Coding Standards](#12-coding-standards)
13. [File Upload Rules](#13-file-upload-rules)
14. [Calculation Engine Rules](#14-calculation-engine-rules)
15. [Dashboard Performance Rules](#15-dashboard-performance-rules)
16. [AI Architecture & Integration](#16-ai-architecture--integration)
17. [AI Database Tables](#17-ai-database-tables)
18. [AI Rules](#18-ai-rules)
19. [The 10 Commandments](#19-the-10-commandments)

---

## 1. Project Identity

| Field | Value |
|-------|-------|
| **Full Name** | Plateforme d'analyse de l'engagement des municipalités tunisiennes envers les ODD |
| **Short Name** | ODD Budget Tracker |
| **Type** | PFA (Projet de Fin d'Année) |
| **Purpose** | Analyze Tunisian municipal budgets to measure SDG engagement |
| **Target Users** | Admin, Analyst, Reader/Citizen |
| **Languages** | French (primary), Arabic (secondary) |
| **Currency** | TND — Tunisian Dinar (3 decimal places: millimes) |

---

## 2. Tech Stack — Locked Choices

> ⚠️ Do NOT introduce new technologies without updating this file and getting team agreement.

| Layer | Technology | Version | Reason |
|-------|-----------|---------|--------|
| **Frontend framework** | Next.js | Latest stable | SSR + App Router |
| **UI library** | React | Latest (with Next.js) | Component-based |
| **Styling** | Tailwind CSS | v3+ | Rapid UI development |
| **Charts** | Recharts or Chart.js | Latest | Data visualization |
| **Backend / DB** | Supabase | Cloud | Auth + DB + Storage |
| **Database** | PostgreSQL | Via Supabase | Relational data |
| **File storage** | Supabase Storage | Cloud | Excel file storage |
| **Auth** | Supabase Auth | Cloud | User management |
| **Excel parsing** | SheetJS | Latest | XLSX reading |
| **Language** | TypeScript | Strict mode | Type safety |
| **Deployment** | Vercel | Free tier | Auto-deploy from GitHub |

---

## 3. Architecture Rules

### 3.1 Project Structure — MUST follow this layout

```
odd-budget-tracker/
├── public/                         # Static assets (images, SDG icons)
├── src/
│   ├── app/                        # Next.js App Router
│   │   ├── (auth)/                 # Auth pages (login, register)
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (dashboard)/            # Protected pages
│   │   │   ├── overview/page.tsx
│   │   │   ├── municipalities/page.tsx
│   │   │   ├── budget-codes/page.tsx
│   │   │   ├── sdg-mapping/page.tsx
│   │   │   ├── results/page.tsx
│   │   │   └── reports/page.tsx
│   │   ├── admin/                  # Admin-only pages
│   │   │   ├── users/page.tsx
│   │   │   └── imports/page.tsx
│   │   ├── api/                    # API routes
│   │   │   └── ai/                 # AI endpoints
│   │   │       ├── suggest-sdg/route.ts
│   │   │       ├── generate-insight/route.ts
│   │   │       └── feedback/route.ts
│   │   └── layout.tsx              # Root layout
│   │
│   ├── components/                 # Reusable UI components
│   │   ├── ui/                     # Generic (Button, Modal, Card, Input)
│   │   ├── charts/                 # Chart components (SDGBarChart, etc.)
│   │   ├── forms/                  # Form components
│   │   └── layout/                 # Navbar, Sidebar, Footer
│   │
│   ├── lib/                        # Core business logic
│   │   ├── supabase/
│   │   │   ├── client.ts           # Browser-side Supabase client
│   │   │   ├── server.ts           # Server-side Supabase client
│   │   │   └── admin.ts            # Service-role client (NEVER expose)
│   │   ├── calculations/           # SDG score calculation engine
│   │   │   ├── engine.ts           # Main calculation logic
│   │   │   ├── formulas.ts         # Score formulas
│   │   │   └── types.ts            # Calculation types
│   │   ├── excel/                  # Excel parsing module
│   │   │   ├── parser.ts           # SheetJS wrapper
│   │   │   ├── validator.ts        # Data validation
│   │   │   └── normalizer.ts       # Data cleaning
│   │   ├── ai/                     # AI integration (optional)
│   │   │   ├── providers/
│   │   │   │   ├── openai.ts       # OpenAI adapter
│   │   │   │   ├── gemini.ts       # Google Gemini adapter
│   │   │   │   └── local.ts        # Local model (future)
│   │   │   ├── services/
│   │   │   │   ├── sdg-suggester.ts # Auto-suggest SDG mappings
│   │   │   │   ├── budget-analyzer.ts # Anomaly detection
│   │   │   │   └── insight-generator.ts # NL insights
│   │   │   ├── prompts/
│   │   │   │   ├── sdg-mapping.ts   # SDG suggestion prompts
│   │   │   │   └── insight.ts       # Insight generation prompts
│   │   │   ├── types.ts            # AI-specific types
│   │   │   └── config.ts           # Provider selection, rate limits
│   │   └── utils/                  # Shared utilities
│   │
│   ├── hooks/                      # Custom React hooks
│   ├── types/                      # Global TypeScript types
│   │   ├── database.ts             # DB row types (auto-generated)
│   │   ├── api.ts                  # API request/response types
│   │   └── index.ts                # Re-exports
│   └── constants/                  # App constants
│       ├── sdg.ts                  # SDG colors, icons, names
│       └── roles.ts                # Role definitions
│
├── supabase/
│   ├── migrations/                 # Numbered SQL migrations
│   │   ├── 001_create_governorates.sql
│   │   ├── 002_create_municipalities.sql
│   │   ├── 003_create_user_profiles.sql
│   │   ├── 004_create_budget_codes.sql
│   │   ├── 005_create_sdgs.sql
│   │   ├── 006_create_budget_imports.sql
│   │   ├── 007_create_budget_lines.sql
│   │   ├── 008_create_budget_code_sdg_mapping.sql
│   │   ├── 009_create_sdg_results.sql
│   │   ├── 010_create_calculation_logs.sql
│   │   ├── 011_create_export_logs.sql
│   │   ├── 012_create_ai_suggestions.sql
│   │   ├── 013_create_ai_feedback.sql
│   │   └── 014_create_rls_policies.sql
│   └── seed.sql                    # 17 SDGs + 24 governorates
│
├── docs/                           # Project documentation
│   └── methodology.md              # SDG mapping methodology
├── .env.example                    # Template (COMMITTED to Git)
├── .env.local                      # Real secrets (NEVER committed)
├── .gitignore
├── PROJECT_RULES.md                # ← THIS FILE
├── README.md
├── package.json
└── tsconfig.json
```

### 3.2 Architecture Boundaries — DO NOT VIOLATE

| Rule | ✅ Correct | ❌ Wrong |
|------|-----------|---------|
| Business logic location | `src/lib/calculations/` | Inside React components |
| Excel parsing location | `src/lib/excel/` | Inside page components |
| Supabase client creation | `src/lib/supabase/` | Inline in any file |
| AI logic | `src/lib/ai/` | Inside components or API routes |
| Type definitions | `src/types/` | Inline `any` casts |
| Constants (SDG colors, etc.) | `src/constants/` | Hardcoded in components |
| SQL schema changes | `supabase/migrations/` | Manual edits in Supabase dashboard |

### 3.3 Component Rules

- Every component goes in `src/components/`
- Every component gets its own file: `ComponentName.tsx`
- No business logic in components — use hooks and lib functions
- Shared components in `ui/`, feature-specific ones in their own folder

---

## 4. Database Schema — Complete Reference

### 4.1 Table Overview (14 tables)

| # | Table | Purpose | Module |
|---|-------|---------|--------|
| 1 | `governorates` | Tunisia's 24 governorates | M2 |
| 2 | `municipalities` | Tunisian communes | M2 |
| 3 | `user_profiles` | App users (extends auth.users) | M1 |
| 4 | `budget_imports` | Uploaded Excel file metadata | M3 |
| 5 | `budget_lines` | Extracted budget rows from Excel | M3 |
| 6 | `budget_codes` | Reference budget codes | M4 |
| 7 | `sdgs` | 17 UN SDGs | M5 |
| 8 | `budget_code_sdg_mapping` | Code ↔ SDG links (CORE) | M5 |
| 9 | `sdg_results` | Pre-computed SDG scores | M6 |
| 10 | `calculation_logs` | Calculation audit trail | M6 |
| 11 | `export_logs` | Report generation history | M8 |
| 12 | `ai_suggestions` | AI-generated SDG mapping suggestions | AI |
| 13 | `ai_feedback` | Admin feedback on AI suggestions | AI |
| 14 | `auth.users` | Supabase managed auth | M1 |

### 4.2 Detailed Table Definitions

#### `governorates`
```sql
CREATE TABLE governorates (
  id            SERIAL PRIMARY KEY,
  name_fr       VARCHAR(100) NOT NULL UNIQUE,
  name_ar       VARCHAR(100) NOT NULL,
  code          VARCHAR(10) UNIQUE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);
```

#### `municipalities`
```sql
CREATE TABLE municipalities (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_fr           VARCHAR(150) NOT NULL,
  name_ar           VARCHAR(150) NOT NULL,
  governorate_id    INT NOT NULL REFERENCES governorates(id),
  municipality_code VARCHAR(20) UNIQUE,
  population        INT,
  is_active         BOOLEAN DEFAULT TRUE,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_municipalities_governorate ON municipalities(governorate_id);
```

#### `user_profiles`
```sql
CREATE TABLE user_profiles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   VARCHAR(150) NOT NULL,
  role        VARCHAR(20) NOT NULL DEFAULT 'reader'
              CHECK (role IN ('admin', 'analyst', 'reader')),
  avatar_url  TEXT,
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
```

#### `budget_imports`
```sql
CREATE TABLE budget_imports (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  municipality_id       UUID NOT NULL REFERENCES municipalities(id),
  year                  SMALLINT NOT NULL CHECK (year >= 2000),
  file_name             VARCHAR(255) NOT NULL,
  file_url              TEXT NOT NULL,
  file_size_bytes       INT,
  status                VARCHAR(20) NOT NULL DEFAULT 'pending'
                        CHECK (status IN ('pending','processing','validated','error','archived')),
  total_lines_extracted INT DEFAULT 0,
  error_message         TEXT,
  imported_by           UUID NOT NULL REFERENCES user_profiles(id),
  validated_by          UUID REFERENCES user_profiles(id),
  validated_at          TIMESTAMPTZ,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(municipality_id, year)
);
CREATE INDEX idx_budget_imports_muni_year ON budget_imports(municipality_id, year);
```

#### `budget_codes`
```sql
CREATE TABLE budget_codes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code        VARCHAR(20) NOT NULL UNIQUE,
  title_fr    VARCHAR(255) NOT NULL,
  title_ar    VARCHAR(255),
  description TEXT,
  category    VARCHAR(100),
  line_type   VARCHAR(20) CHECK (line_type IN ('expense','revenue','investment')),
  is_active   BOOLEAN DEFAULT TRUE,
  created_by  UUID REFERENCES user_profiles(id),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
```

#### `budget_lines`
```sql
CREATE TABLE budget_lines (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_import_id  UUID NOT NULL REFERENCES budget_imports(id) ON DELETE CASCADE,
  municipality_id   UUID NOT NULL REFERENCES municipalities(id),
  year              SMALLINT NOT NULL,
  budget_code       VARCHAR(20) NOT NULL,
  budget_code_id    UUID REFERENCES budget_codes(id),
  budget_title      VARCHAR(500) NOT NULL,
  line_type         VARCHAR(20) CHECK (line_type IN ('expense','revenue','investment','unknown')),
  amount_planned    DECIMAL(15,3) DEFAULT 0,
  amount_realized   DECIMAL(15,3),
  is_matched        BOOLEAN DEFAULT FALSE,
  row_number        INT,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_budget_lines_import ON budget_lines(budget_import_id);
CREATE INDEX idx_budget_lines_muni_year ON budget_lines(municipality_id, year);
CREATE INDEX idx_budget_lines_code ON budget_lines(budget_code_id);
```

#### `sdgs`
```sql
CREATE TABLE sdgs (
  id          SERIAL PRIMARY KEY,
  number      SMALLINT NOT NULL UNIQUE CHECK (number >= 1 AND number <= 17),
  title_fr    VARCHAR(255) NOT NULL,
  title_ar    VARCHAR(255),
  description TEXT,
  color_hex   VARCHAR(7),
  icon_url    TEXT
);
```

#### `budget_code_sdg_mapping`
```sql
CREATE TABLE budget_code_sdg_mapping (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_code_id  UUID NOT NULL REFERENCES budget_codes(id) ON DELETE CASCADE,
  sdg_id          INT NOT NULL REFERENCES sdgs(id),
  sign            SMALLINT NOT NULL DEFAULT 1 CHECK (sign IN (1, -1)),
  weight          DECIMAL(4,3) NOT NULL DEFAULT 1.000 CHECK (weight > 0 AND weight <= 1),
  justification   TEXT,
  created_by      UUID NOT NULL REFERENCES user_profiles(id),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(budget_code_id, sdg_id)
);
CREATE INDEX idx_mapping_code ON budget_code_sdg_mapping(budget_code_id);
CREATE INDEX idx_mapping_sdg ON budget_code_sdg_mapping(sdg_id);
```

#### `sdg_results`
```sql
CREATE TABLE sdg_results (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  municipality_id         UUID NOT NULL REFERENCES municipalities(id),
  year                    SMALLINT NOT NULL,
  sdg_id                  INT NOT NULL REFERENCES sdgs(id),
  total_positive_amount   DECIMAL(15,3) DEFAULT 0,
  total_negative_amount   DECIMAL(15,3) DEFAULT 0,
  net_amount              DECIMAL(15,3) DEFAULT 0,
  total_budget            DECIMAL(15,3) DEFAULT 0,
  percentage_of_budget    DECIMAL(6,3) DEFAULT 0,
  score                   DECIMAL(6,3) DEFAULT 0,
  calculation_method      VARCHAR(20) CHECK (calculation_method IN ('simple','weighted')),
  calculated_by           UUID REFERENCES user_profiles(id),
  calculated_at           TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(municipality_id, year, sdg_id)
);
CREATE INDEX idx_results_muni_year ON sdg_results(municipality_id, year);
```

#### `calculation_logs`
```sql
CREATE TABLE calculation_logs (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  municipality_id       UUID NOT NULL REFERENCES municipalities(id),
  year                  SMALLINT NOT NULL,
  status                VARCHAR(20) NOT NULL CHECK (status IN ('started','completed','failed')),
  total_lines_processed INT DEFAULT 0,
  total_lines_mapped    INT DEFAULT 0,
  total_budget_amount   DECIMAL(15,3) DEFAULT 0,
  calculation_method    VARCHAR(20) NOT NULL,
  triggered_by          UUID NOT NULL REFERENCES user_profiles(id),
  error_message         TEXT,
  started_at            TIMESTAMPTZ DEFAULT NOW(),
  completed_at          TIMESTAMPTZ
);
```

#### `export_logs`
```sql
CREATE TABLE export_logs (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  export_type      VARCHAR(20) NOT NULL CHECK (export_type IN ('pdf','excel','summary')),
  municipality_ids UUID[],
  year_from        SMALLINT NOT NULL,
  year_to          SMALLINT NOT NULL,
  file_url         TEXT,
  generated_by     UUID NOT NULL REFERENCES user_profiles(id),
  created_at       TIMESTAMPTZ DEFAULT NOW()
);
```

### 4.3 Relationships Summary

```
auth.users ──1:1──► user_profiles
governorates ──1:N──► municipalities
municipalities ──1:N──► budget_imports
budget_imports ──1:N──► budget_lines
budget_codes ──1:N──► budget_lines (via budget_code_id)
budget_codes ──M:N──► sdgs (via budget_code_sdg_mapping)
municipalities ──1:N──► sdg_results
sdgs ──1:N──► sdg_results
user_profiles ──1:N──► budget_imports (imported_by)
user_profiles ──1:N──► budget_code_sdg_mapping (created_by)
user_profiles ──1:N──► calculation_logs (triggered_by)
user_profiles ──1:N──► export_logs (generated_by)
budget_codes ──1:N──► ai_suggestions
sdgs ──1:N──► ai_suggestions
ai_suggestions ──1:N──► ai_feedback
user_profiles ──1:N──► ai_feedback (submitted_by)
```

### 4.4 Amount Precision Rule

> ⚠️ **ALL monetary values use `DECIMAL(15,3)`**
> 
> TND (Tunisian Dinar) uses 3 decimal places (millimes).
> - ✅ `DECIMAL(15,3)` → supports up to 999,999,999,999.999 TND
> - ❌ `FLOAT` or `DOUBLE` → causes rounding errors in financial data
> - ❌ `INT` → loses millime precision

---

## 5. Module Breakdown & Ownership

### 5.1 Modules

| Module | Name | Description |
|--------|------|-------------|
| **M1** | Authentication & Users | Login, register, roles, RLS |
| **M2** | Municipality Management | CRUD for communes + governorates |
| **M3** | Excel Import | Upload, parse, validate, store budget files |
| **M4** | Budget Code Management | Reference table CRUD for budget codes |
| **M5** | SDG Mapping | Link codes to SDGs (sign + weight + justification) |
| **M6** | Calculation Engine | Compute SDG scores per municipality/year |
| **M7** | Dashboard | Charts, comparisons, rankings, evolution |
| **M8** | Report Export | Generate PDF/Excel reports |

### 5.2 Suggested Team Split

| Yassine | Nour |
|---------|------|
| M1 — Auth & Users | M2 — Municipalities |
| M3 — Excel Import | M4 — Budget Codes |
| M5 — SDG Mapping | M7 — Dashboard |
| M6 — Calculation Engine | M8 — Report Export |

> ⚠️ **M5 and M6 must be done by the same person** — they are tightly coupled.
> The person doing M3 must coordinate with M4/M5 since extracted lines feed into them.

### 5.3 Module Dependencies (Build Order)

```
M1 (Auth) ──────────────────────────────────► FIRST (everything depends on it)
    │
    ├── M2 (Municipalities) ────────────────► SECOND
    │       │
    │       ├── M4 (Budget Codes) ──────────► THIRD (parallel with M2)
    │       │       │
    │       │       ├── M5 (SDG Mapping) ───► FOURTH (needs M4)
    │       │       │
    │       ├── M3 (Excel Import) ──────────► FOURTH (needs M2, works with M4)
    │       │
    │       └── M6 (Calculation) ───────────► FIFTH (needs M3, M4, M5)
    │               │
    │               ├── M7 (Dashboard) ─────► SIXTH (needs M6 results)
    │               │
    │               └── M8 (Reports) ───────► SIXTH (needs M6 results)
```

---

## 6. Naming Conventions

### 6.1 Code Naming

| Element | Convention | Example |
|---------|-----------|---------|
| **React components** | PascalCase | `MunicipalityCard.tsx` |
| **Hooks** | camelCase with `use` prefix | `useMunicipalities.ts` |
| **Utility functions** | camelCase | `calculateSDGScore()` |
| **Constants** | UPPER_SNAKE_CASE | `MAX_FILE_SIZE` |
| **Types/Interfaces** | PascalCase | `BudgetLine`, `SDGResult` |
| **CSS classes** | kebab-case (Tailwind) | `text-primary`, `bg-sdg-11` |
| **API routes** | kebab-case | `/api/budget-imports` |
| **File names (non-component)** | kebab-case | `sdg-mapping.ts` |

### 6.2 Database Naming

| Element | Convention | Example |
|---------|-----------|---------|
| **Tables** | snake_case, plural | `budget_lines` |
| **Columns** | snake_case | `municipality_id` |
| **Foreign keys** | `{referenced_table_singular}_id` | `governorate_id` |
| **Indexes** | `idx_{table}_{columns}` | `idx_budget_lines_muni_year` |
| **Constraints** | `{table}_{column}_{type}` | `budget_imports_status_check` |

### 6.3 Git Naming

| Element | Convention | Example |
|---------|-----------|---------|
| **Feature branches** | `feat/module-{N}-{name}` | `feat/module-3-excel-import` |
| **Bug fix branches** | `fix/{description}` | `fix/calculation-rounding-error` |
| **Commit messages** | Conventional Commits | `feat(M3): add Excel file upload` |
| **PR titles** | `[M{N}] Description` | `[M3] Add Excel import with validation` |

---

## 7. Git Workflow

### 7.1 Branch Strategy

```
main (production)
  └── develop (integration)
        ├── feat/module-1-auth
        ├── feat/module-2-municipalities
        ├── feat/module-3-excel-import
        ├── feat/module-4-budget-codes
        ├── feat/module-5-sdg-mapping
        ├── feat/module-6-calculation
        ├── feat/module-7-dashboard
        └── feat/module-8-reports
```

### 7.2 Workflow Rules

| Rule | Detail |
|------|--------|
| **Never push directly to `main`** | Always go through a Pull Request |
| **Never push directly to `develop`** | Always go through a Pull Request |
| **Each feature = 1 branch** | One branch per module or feature |
| **Review before merge** | At least 1 team member reviews the PR |
| **Delete branch after merge** | Keep the repo clean |
| **Commit often** | Small, atomic commits with clear messages |

### 7.3 Commit Message Format

```
<type>(<scope>): <short description>

Types: feat, fix, docs, style, refactor, test, chore
Scope: M1, M2, M3, M4, M5, M6, M7, M8, db, config

Examples:
feat(M3): add Excel file upload component
fix(M6): correct SDG score rounding for TND millimes
docs(db): update migration for budget_lines index
chore(config): add ESLint rules for TypeScript
```

---

## 8. Environment & Secrets

### 8.1 Environment Files

| File | Committed? | Purpose |
|------|-----------|---------|
| `.env.example` | ✅ YES | Template with placeholder values |
| `.env.local` | ❌ NEVER | Real development secrets |
| `.env.production` | ❌ NEVER | Production secrets (in Vercel) |

### 8.2 Required Environment Variables

```env
# .env.example — commit this file
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000

# AI Configuration (optional — platform works without AI)
AI_PROVIDER=openai
OPENAI_API_KEY=your_openai_key_here
GOOGLE_AI_API_KEY=your_gemini_key_here
AI_ENABLED=false
AI_MAX_REQUESTS_PER_MINUTE=10
```

### 8.3 Secret Access Rules

| Variable | Used Where | Exposure |
|----------|-----------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Client + Server | Public (safe) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client + Server | Public (safe, RLS protects) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server ONLY | 🔴 NEVER expose to client |
| `OPENAI_API_KEY` | Server ONLY | 🔴 NEVER expose to client |
| `GOOGLE_AI_API_KEY` | Server ONLY | 🔴 NEVER expose to client |
| `AI_ENABLED` | Server + Client | Public (feature flag) |

---

## 9. Security Rules

### 9.1 Mandatory Rules

| # | Rule | Consequence if Violated |
|---|------|------------------------|
| 1 | **RLS on EVERY table** | Unauthorized data access |
| 2 | **Never expose service_role key** | Full DB access to attacker |
| 3 | **Validate all file uploads** (type + size) | Malicious file injection |
| 4 | **Sanitize Excel data** before display | XSS attacks |
| 5 | **`.env` in `.gitignore`** | Secret exposure on GitHub |
| 6 | **Parameterized queries only** | SQL injection |
| 7 | **Check user role server-side** | Privilege escalation |

### 9.2 RLS Permissions Matrix

| Table | Admin | Analyst | Reader |
|-------|-------|---------|--------|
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

### 9.3 File Upload Validation

```
Allowed MIME types:
  - application/vnd.openxmlformats-officedocument.spreadsheetml.sheet (.xlsx)
  - application/vnd.ms-excel (.xls)

Max file size: 10 MB
Storage path: budget-files/{municipality_id}/{year}_budget.xlsx
```

---

## 10. Database Scaling Rules

### 10.1 Growth Estimates

```
350 municipalities × 5 years × 200 lines = 350,000 budget_lines
350 municipalities × 5 years × 17 SDGs  = 29,750 sdg_results
Year 1: ~100K rows total
Year 3: ~1M rows total
```

### 10.2 Mandatory Indexes

> ⚠️ These indexes MUST exist. Without them, dashboard queries will timeout at 100K+ rows.

```sql
-- Budget lines: filtered by municipality + year on every query
CREATE INDEX idx_budget_lines_muni_year ON budget_lines(municipality_id, year);

-- Budget lines: joined with budget_codes during calculation
CREATE INDEX idx_budget_lines_code ON budget_lines(budget_code_id);

-- SDG results: the dashboard's primary data source
CREATE INDEX idx_results_muni_year ON sdg_results(municipality_id, year);

-- Mapping: looked up during every calculation
CREATE INDEX idx_mapping_code ON budget_code_sdg_mapping(budget_code_id);
```

### 10.3 Performance Rules

| Rule | Why |
|------|-----|
| **Always paginate** — never `SELECT *` without `LIMIT` | Prevents loading 100K+ rows |
| **Use `sdg_results`** for dashboards, not live aggregation | Pre-computed = fast |
| **Use materialized views** for complex dashboard queries | Cache heavy JOINs |
| **Don't store raw Excel data in DB** | Bloats DB size; keep in Storage |
| **Archive old imports** | Set status to `'archived'` after 2 years |

### 10.4 Future Optimization Triggers

| When | Action |
|------|--------|
| `budget_lines` > 500K rows | Consider table partitioning by year |
| Dashboard loads > 3 seconds | Add materialized views |
| DB size > 400 MB | Audit and clean old data |
| Storage > 800 MB | Compress or delete old Excel files |

---

## 11. Supabase Cost Guardrails

### Free Tier Limits

| Resource | Limit | Risk Level |
|----------|-------|------------|
| Database | 500 MB | ⚠️ Medium |
| Storage | 1 GB | ⚠️ High (Excel files) |
| Auth users | 50,000 | ✅ Low |
| Edge Functions | 500K/month | ✅ Low |
| Bandwidth | 5 GB/month | ⚠️ Medium |

### Cost Mitigation

| Strategy | Implementation |
|----------|---------------|
| Don't duplicate data | Extract lines to DB, keep file only in Storage |
| Client-side caching | Cache dashboard data with `stale-while-revalidate` |
| Compress old files | After extraction, compress original Excel files |
| Monitor usage | Check Supabase dashboard weekly |

---

## 12. Coding Standards

### 12.1 TypeScript Rules

```typescript
// ✅ ALWAYS type your functions
function calculateSDGScore(
  amount: number,
  sign: 1 | -1,
  weight: number
): number {
  return amount * sign * weight;
}

// ❌ NEVER use 'any'
function calculateSDGScore(amount: any, sign: any, weight: any): any { ... }

// ✅ Use the generated DB types
import { Database } from '@/types/database';
type Municipality = Database['public']['Tables']['municipalities']['Row'];

// ❌ Don't create ad-hoc types that duplicate the DB schema
interface Municipality { id: string; name: string; ... }
```

### 12.2 Error Handling

```typescript
// ✅ ALWAYS handle Supabase errors
const { data, error } = await supabase.from('municipalities').select('*');
if (error) {
  console.error('Failed to fetch municipalities:', error.message);
  throw new Error(`Database error: ${error.message}`);
}

// ❌ NEVER ignore errors
const { data } = await supabase.from('municipalities').select('*');
```

### 12.3 Import Rules

```typescript
// ✅ Use absolute imports with @ alias
import { calculateSDGScore } from '@/lib/calculations/engine';
import { Button } from '@/components/ui/Button';

// ❌ Don't use deep relative imports
import { calculateSDGScore } from '../../../lib/calculations/engine';
```

---

## 13. File Upload Rules

### 13.1 Upload Workflow (MUST follow)

```
1. User selects file
2. Frontend validates: MIME type + size
3. Upload to Supabase Storage: budget-files/{municipality_id}/{year}.xlsx
4. Create budget_imports record (status: 'pending')
5. Parse Excel with SheetJS
6. Show preview to user
7. User validates → INSERT budget_lines (batch)
8. Update budget_imports (status: 'validated')
```

### 13.2 Excel Parsing Rules

| Rule | Detail |
|------|--------|
| **Read-only** | Never modify the original Excel file |
| **Validate numbers** | Convert text-numbers, handle commas vs dots |
| **Skip empty rows** | Rows with no code AND no amount = skip |
| **Detect duplicates** | Same code + same amount in same import = warn |
| **Preserve row numbers** | Store `row_number` for debugging |
| **Match codes** | After extraction, try to match `budget_code` to `budget_codes.code` |

---

## 14. Calculation Engine Rules

### 14.1 The Formula

```
Per budget line, per linked SDG:
  contribution = amount_planned × sign × weight

Per municipality, per year, per SDG:
  total_positive = SUM(contribution WHERE sign = +1)
  total_negative = SUM(contribution WHERE sign = -1)
  net_amount     = total_positive + total_negative
  percentage     = (net_amount / total_budget) × 100

Global engagement score per municipality per year:
  global_score = (SUM(all positive contributions) / total_budget) × 100
```

### 14.2 Calculation Rules

| Rule | Detail |
|------|--------|
| **Only process validated imports** | `budget_imports.status = 'validated'` |
| **Only use matched lines** | `budget_lines.is_matched = TRUE` |
| **Only use active codes** | `budget_codes.is_active = TRUE` |
| **Log every run** | Create `calculation_logs` entry |
| **UPSERT results** | Replace old results for same municipality+year+SDG |
| **Use `amount_planned`** | Fall back to `amount_realized` only if specified |

---

## 15. Dashboard Performance Rules

| Rule | Implementation |
|------|---------------|
| **Read from `sdg_results`** | Never compute scores on the fly in the dashboard |
| **Paginate municipality lists** | 20 per page max |
| **Lazy-load charts** | Don't render all 17 SDG charts at once |
| **Cache API responses** | Use React Query or SWR with stale time |
| **Limit date ranges** | Default to last 3 years, allow user to expand |

---

## 16. AI Architecture & Integration

> ⚠️ AI is **optional** — the platform MUST work 100% without AI enabled (`AI_ENABLED=false`).
> Design for AI now, implement AI features LAST (after core modules work).

### 16.1 AI Use Cases (Priority Order)

| # | Use Case | Module | Priority | Value |
|---|----------|--------|----------|-------|
| 1 | **Auto-suggest SDG mappings** — AI reads budget code title and suggests SDGs | M5 | 🔵 High | ⭐⭐⭐ |
| 2 | **Smart Excel parsing** — AI handles messy/non-standard formats | M3 | 🔵 High | ⭐⭐ |
| 3 | **Anomaly detection** — Flag unusual budget amounts | M6 | 🟢 Medium | ⭐⭐ |
| 4 | **Natural language insights** — Text summaries of dashboard data | M7 | 🟢 Medium | ⭐⭐ |
| 5 | **Trend prediction** — Forecast future SDG engagement | M7 | 🟡 Future | ⭐ |
| 6 | **Chatbot** — Query budget data in natural language | New | 🟡 Future | ⭐ |

### 16.2 Provider Abstraction Pattern

> All AI calls MUST go through the provider interface. Never import OpenAI/Gemini directly in business logic.

```typescript
// src/lib/ai/types.ts
export interface AIProvider {
  name: string;
  suggestSDGs(title: string, description: string): Promise<SDGSuggestion[]>;
  generateInsight(results: SDGResultData[]): Promise<string>;
  detectAnomalies(lines: BudgetLineData[]): Promise<Anomaly[]>;
}

export interface SDGSuggestion {
  sdgNumber: number;
  confidence: number;      // 0.0 to 1.0
  sign: 1 | -1;
  suggestedWeight: number;
  reasoning: string;
}
```

```typescript
// src/lib/ai/config.ts — Switch provider with ONE line change
import { OpenAIProvider } from './providers/openai';
import { GeminiProvider } from './providers/gemini';

export function getAIProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER || 'openai';
  switch (provider) {
    case 'openai':  return new OpenAIProvider();
    case 'gemini':  return new GeminiProvider();
    default:        throw new Error(`Unknown AI provider: ${provider}`);
  }
}
```

### 16.3 AI Integration Flow (M5 — SDG Suggestion)

```
1. Admin opens a budget code
2. Clicks "🤖 Suggest SDGs"
3. Frontend calls POST /api/ai/suggest-sdg
4. API route calls AI provider (server-side only)
5. AI returns ranked SDG suggestions with confidence scores
6. Admin reviews: Accept / Reject / Modify each suggestion
7. Accepted suggestions → INSERT into budget_code_sdg_mapping
8. All suggestions + feedback → stored in ai_suggestions + ai_feedback
```

---

## 17. AI Database Tables

#### `ai_suggestions`
Stores AI-generated SDG mapping suggestions for admin review.

```sql
CREATE TABLE ai_suggestions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_code_id   UUID NOT NULL REFERENCES budget_codes(id) ON DELETE CASCADE,
  sdg_id           INT NOT NULL REFERENCES sdgs(id),
  confidence       DECIMAL(4,3) NOT NULL CHECK (confidence >= 0 AND confidence <= 1),
  suggested_sign   SMALLINT NOT NULL DEFAULT 1 CHECK (suggested_sign IN (1, -1)),
  suggested_weight DECIMAL(4,3) DEFAULT 1.000,
  reasoning        TEXT,
  ai_provider      VARCHAR(50) NOT NULL,
  ai_model         VARCHAR(100) NOT NULL,
  status           VARCHAR(20) DEFAULT 'pending'
                   CHECK (status IN ('pending', 'accepted', 'rejected', 'modified')),
  reviewed_by      UUID REFERENCES user_profiles(id),
  reviewed_at      TIMESTAMPTZ,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_ai_suggestions_code ON ai_suggestions(budget_code_id);
CREATE INDEX idx_ai_suggestions_status ON ai_suggestions(status);
```

#### `ai_feedback`
Tracks admin feedback on AI suggestions for future improvement.

```sql
CREATE TABLE ai_feedback (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ai_suggestion_id  UUID NOT NULL REFERENCES ai_suggestions(id) ON DELETE CASCADE,
  feedback_type     VARCHAR(20) NOT NULL
                    CHECK (feedback_type IN ('accept', 'reject', 'modify')),
  comment           TEXT,
  submitted_by      UUID NOT NULL REFERENCES user_profiles(id),
  created_at        TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 18. AI Rules

| # | Rule | Why |
|---|------|-----|
| 1 | **AI suggests, human decides** | Admin ALWAYS validates AI suggestions before they become mappings |
| 2 | **AI is optional** | Platform must work 100% with `AI_ENABLED=false` |
| 3 | **Never call AI from the client** | API keys exposed → cost explosion. Server-side API routes only |
| 4 | **Rate limit AI calls** | 10 requests/minute max. AI APIs are expensive |
| 5 | **Store all suggestions** | Even rejected ones — builds training data for improvement |
| 6 | **Provider abstraction** | Never import OpenAI/Gemini directly in business logic |
| 7 | **Structured output only** | Always request JSON responses from AI, never raw text |
| 8 | **Log AI costs** | Track token usage per request for cost monitoring |

---

## 19. The 10 Commandments

| # | Commandment |
|---|-------------|
| 1 | **Separate environments** — never develop on production |
| 2 | **Index your hot queries** — or your dashboard dies at 100K rows |
| 3 | **Pre-compute results** — `sdg_results` table, not live aggregation |
| 4 | **Paginate everything** — never `SELECT *` without `LIMIT` |
| 5 | **Version your schema** — numbered migration files in Git |
| 6 | **Never commit secrets** — `.env` stays in `.gitignore` |
| 7 | **Validate all inputs** — especially Excel uploads |
| 8 | **RLS on every table** — no exceptions |
| 9 | **Monitor your limits** — Supabase free tier has ceilings |
| 10 | **If it's not in Git, it doesn't exist** — code, migrations, docs, everything |

---

> **How to use this file:**
> 1. Keep it at the root of your project repository
> 2. Reference it in your README.md
> 3. Before any PR review, check the change against these rules
> 4. Update this file when team decisions change (and commit the update)
> 5. New team member? → Read this file first

---

*End of Project Rules — v2.0 (AI-Ready)*
