# MEMORY.md — Locked Decisions Log

This file records decisions that have been made and MUST NOT be revisited without a
deliberate team discussion. Changing anything here requires updating this file with a
new entry explaining why the decision changed.

---

## Decision 001 — Monetary precision
**Date**: 2026-07-08
**Decision**: All monetary values use `DECIMAL(15,3)`.
**Reason**: TND uses 3 decimal places (millimes). FLOAT causes rounding errors in financial data. This is non-negotiable.

---

## Decision 002 — Pre-computed scores
**Date**: 2026-07-08
**Decision**: SDG scores are NEVER computed live in a dashboard or API route. They are always read from the `sdg_results` table which is populated by the calculation engine (M6).
**Reason**: Live aggregation over 350K+ budget lines would make the dashboard unusable. Pre-computation is the only scalable approach.

---

## Decision 003 — AI is optional
**Date**: 2026-07-08
**Decision**: The platform must be fully functional with `AI_ENABLED=false`. AI features are built last, after all core modules (M1–M8) work correctly.
**Reason**: A dependency on AI would block the PFA demo if API credits run out or providers change their API.

---

## Decision 004 — Supabase as the sole backend
**Date**: 2026-07-08
**Decision**: Supabase handles auth, database, storage, and SMTP. No other backend service is introduced without team agreement.
**Reason**: Keeps infrastructure simple for a 2-person team and a PFA project scope.

---

## Decision 005 — Branch strategy
**Date**: 2026-07-20
**Decision**: All work is pushed to `develop`. `main` is merged manually via GitHub PR only. This rule is recorded in AGENTS.md, GIT_WORKFLOW.md, and enforced by AI agents.
**Reason**: Protects `main` from incomplete or buggy code during active development.

---

## Decision 006 — Email delivery via Gmail SMTP
**Date**: 2026-07-20
**Decision**: During development, Supabase SMTP is configured to use Gmail SMTP (`smtp.gmail.com:465`) with a Google App Password. This allows sending OTP emails to any address without a custom domain.
**Reason**: Resend free tier restricts delivery to the account owner's email only. Gmail SMTP allows any recipient up to 500 emails/day for free during development.

---

## Decision 007 — Sign convention in SDG mapping
**Date**: 2026-07-08
**Decision**: `sign = +1` means the budget line positively contributes to the SDG. `sign = -1` means it negatively impacts it (e.g., a fossil fuel subsidy reducing SDG 7 score).
**Reason**: Allows the scoring formula to capture both investment and harm, making the analysis more nuanced than a simple spending count.

---

_Add new decisions below this line as they are made._
