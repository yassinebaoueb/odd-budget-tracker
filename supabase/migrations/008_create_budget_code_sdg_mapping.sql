-- Migration: 008_create_budget_code_sdg_mapping
-- Description: Junction table linking budget codes to SDGs (CORE of the system)
-- Module: M5 (SDG Mapping)
-- Depends on: 004_create_budget_codes, 005_create_sdgs, 003_create_user_profiles

CREATE TABLE IF NOT EXISTS budget_code_sdg_mapping (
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

CREATE INDEX IF NOT EXISTS idx_mapping_code ON budget_code_sdg_mapping(budget_code_id);
CREATE INDEX IF NOT EXISTS idx_mapping_sdg ON budget_code_sdg_mapping(sdg_id);
