-- Migration: 017_add_municipality_admin_metrics
-- Description: Persist Module 2 administrative metadata shown in the municipalities interface.
-- Module: M2 (Municipality Management)

ALTER TABLE municipalities
  ADD COLUMN IF NOT EXISTS years_available TEXT,
  ADD COLUMN IF NOT EXISTS budget_total DECIMAL(15,3) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS sdg_score DECIMAL(6,3) DEFAULT 0;
