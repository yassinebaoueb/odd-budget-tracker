<div align="center">

<img src="public/odd_budget_logo.png" alt="ODD Budget Tracker logo" width="120" />

# ODD Budget Tracker

**Measuring how Tunisian municipal budgets contribute to the 17 UN Sustainable Development Goals.**

*Plateforme d'analyse de l'engagement des municipalités tunisiennes envers les ODD.*

![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-3FCF8E?logo=supabase&logoColor=white)
![Python](https://img.shields.io/badge/Python-pandas-3776AB?logo=python&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

</div>

---

## Overview

Tunisia has around 350 municipalities, each publishing a yearly budget made of hundreds of coded lines. Those files say how much is spent, but not **what the money does** for sustainable development.

ODD Budget Tracker turns raw municipal budget files into an SDG view:

1. **Import** a municipality's expense and revenue files (CSV / Excel, French and Arabic labels).
2. **Clean and validate** them with a Python pipeline.
3. **Map** each budget code to one or more SDGs, with a sign (positive or negative impact), a weight and a written justification. An AI assistant can suggest mappings; an administrator always decides.
4. **Calculate** SDG scores per municipality and year, stored once and reused by every dashboard.
5. **Explore** the results on role-based dashboards, an interactive map of Tunisia, and exportable reports.

> Built as a PFA (Projet de Fin d'Année) engineering project.

## Features

| Area | What it does |
|---|---|
| **Budget import** | Upload expense / revenue files, parse them server-side, preview, then confirm. Original files are never modified. |
| **Cleaning pipeline** | Six-stage Python pipeline (`scripts/clean_budget.py`): format detection, parsing, column mapping, Arabic/French text normalization, row validation, JSON output. `scripts/cross_validate.py` checks that the expense and revenue files cover the same municipalities and years. |
| **Budget codes** | Reference table of budget codes, matched against imported lines. Unmatched lines are flagged, never forced into a match. |
| **SDG mapping** | Many-to-many links between budget codes and the 17 SDGs, each with sign, weight and justification, plus a review workflow and realtime updates. |
| **AI-assisted mapping** | Single and batch SDG suggestions, admin feedback, and generated insights, all behind a provider abstraction (Ollama by default, Hugging Face supported). The platform works fully with AI turned off. |
| **Calculation engine** | Scores each municipality and year from validated data only, and logs every run for audit. |
| **Dashboards** | Overview, results, rankings and per-role spaces (administrator, analyst, local decision-maker, citizen), with animated charts (Recharts, Framer Motion). |
| **Cartography** | Interactive map of Tunisia by governorate and municipality (Three.js / React Three Fiber). |
| **Reports** | Report generation and export history. |
| **Bilingual UI** | French and Arabic interface. |

## How the score is computed

For every budget line linked to an SDG:

```
contribution = amount_planned × sign × weight
```

For each municipality, year and SDG:

```
total_positive = Σ contributions with sign = +1
total_negative = Σ contributions with sign = −1
net_amount     = total_positive + total_negative
percentage     = net_amount / total_budget × 100
```

And one global engagement score per municipality and year:

```
global_score = Σ positive contributions / total_budget × 100
```

`total_budget` is the sum of **all** planned amounts for that municipality and year, mapped or not, so municipalities of different sizes stay comparable. Only **validated** imports, **matched** lines and **active** budget codes are counted. Amounts are stored as `DECIMAL(15,3)` because the Tunisian dinar has three decimals (millimes).

Scores are written to the `sdg_results` table by the engine; dashboards only read that table and never recompute scores on the fly.

## Architecture

```mermaid
flowchart LR
    A[Budget files<br/>CSV / XLSX] --> B[Python cleaning<br/>pipeline]
    B --> C[(Supabase Postgres<br/>budget_lines)]
    D[Budget codes] --> E[SDG mapping<br/>sign · weight · justification]
    F[AI provider<br/>Ollama / Hugging Face] -. suggestions .-> E
    C --> G[Calculation engine]
    E --> G
    G --> H[(sdg_results)]
    H --> I[Dashboards · Map · Reports]
```

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4 |
| Motion & charts | Framer Motion, Recharts, react-countup, Three.js / React Three Fiber |
| Backend | Supabase: PostgreSQL, Auth, Storage, Realtime |
| Data processing | Python 3, pandas, NumPy |
| AI | Provider abstraction in `src/lib/ai/` (Ollama, Hugging Face Inference) |

### Security model

- **Row Level Security on every table**, defined in versioned SQL migrations.
- Four roles: `admin`, `analyst`, `decision_maker`, `reader` (citizen). New accounts start as `reader`; only an admin can promote a user, and role checks run on the server.
- The Supabase service-role key is used only in server code and never reaches the browser.
- AI calls run server-side only; an AI suggestion never becomes a mapping without admin approval.

## Project structure

```text
odd-budget-tracker/
├── src/
│   ├── app/
│   │   ├── (auth)/            # sign-in, sign-up, email verification
│   │   ├── (dashboard)/       # overview, results, imports, budget-codes,
│   │   │                      # sdg-mapping, cartographie, reports, role spaces
│   │   └── api/               # import, calculations, mappings, ai, admin
│   ├── components/            # UI, charts, forms, layout
│   ├── lib/
│   │   ├── supabase/          # browser, server and admin clients
│   │   ├── ai/                # providers, prompts, types, config
│   │   └── i18n.tsx           # French / Arabic
│   └── middleware.ts          # route protection
├── scripts/
│   ├── clean_budget.py        # 6-stage cleaning pipeline
│   └── cross_validate.py      # expense vs revenue consistency check
├── supabase/
│   └── migrations/            # 23 numbered SQL migrations (schema, RLS, seeds)
└── public/                    # logos, SDG icons, map assets
```

## Getting started

### Prerequisites

- Node.js 18 or later
- Python 3.10 or later with `pandas`, `numpy` and `openpyxl`
- A Supabase project
- Optional: [Ollama](https://ollama.com/) running locally, or a Hugging Face token, for AI suggestions

### Setup

```bash
git clone https://github.com/yassinebaoueb/odd-budget-tracker.git
cd odd-budget-tracker
npm install
pip install pandas numpy openpyxl
```

Create `.env.local` at the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key   # server only, never commit

# Optional AI
AI_PROVIDER=ollama            # or huggingface
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=your-model
HF_TOKEN=your-hugging-face-token
```

Apply the SQL files in `supabase/migrations/` in order (for example with `supabase db push`), then start the app:

```bash
npm run dev
```

The app runs at [http://localhost:3000](http://localhost:3000).

### Useful scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `python scripts/clean_budget.py <file> --type expense` | Clean one budget file to JSON |
| `python scripts/cross_validate.py <expenses> <revenue>` | Cross-check expense and revenue files |

## Roadmap

- Automated test suite for the calculation engine and the cleaning pipeline
- Continuous integration on pull requests
- Year-over-year comparisons and trend views
- PDF and Excel report templates

## Team

| | Modules |
|---|---|
| **Yassine Baoueb** · [@yassinebaoueb](https://github.com/yassinebaoueb) | Authentication & roles, Excel import and cleaning pipeline, SDG mapping, calculation engine |
| **Nour Betbout** | Municipality management, budget codes, dashboards, reports |

## Résumé (français)

ODD Budget Tracker analyse les budgets des municipalités tunisiennes au regard des 17 Objectifs de Développement Durable. La plateforme importe et nettoie les fichiers budgétaires (dépenses et recettes), relie chaque code budgétaire aux ODD avec un signe, un poids et une justification (avec une aide IA validée par un administrateur), calcule un score par municipalité et par année, puis présente les résultats dans des tableaux de bord, une carte interactive de la Tunisie et des rapports. Interface en français et en arabe.

## License

Released under the [MIT License](LICENSE).
