-- Migration: 009_create_sdg_results
-- Description: Pre-computed SDG contribution results per municipality per year
-- Module: M6 (Calculation Engine)
-- Depends on: 002_create_municipalities, 005_create_sdgs, 003_create_user_profiles

CREATE TABLE IF NOT EXISTS sdg_results (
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
  calculation_method      VARCHAR(20) CHECK (calculation_method IN ('simple', 'weighted')),
  calculated_by           UUID REFERENCES user_profiles(id),
  calculated_at           TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(municipality_id, year, sdg_id)
);

CREATE INDEX IF NOT EXISTS idx_results_muni_year ON sdg_results(municipality_id, year);
