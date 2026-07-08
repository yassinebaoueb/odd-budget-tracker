-- Migration: 010_create_calculation_logs
-- Description: Audit trail for calculation runs
-- Module: M6 (Calculation Engine)
-- Depends on: 002_create_municipalities, 003_create_user_profiles

CREATE TABLE IF NOT EXISTS calculation_logs (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  municipality_id       UUID NOT NULL REFERENCES municipalities(id),
  year                  SMALLINT NOT NULL,
  status                VARCHAR(20) NOT NULL CHECK (status IN ('started', 'completed', 'failed')),
  total_lines_processed INT DEFAULT 0,
  total_lines_mapped    INT DEFAULT 0,
  total_budget_amount   DECIMAL(15,3) DEFAULT 0,
  calculation_method    VARCHAR(20) NOT NULL,
  triggered_by          UUID NOT NULL REFERENCES user_profiles(id),
  error_message         TEXT,
  started_at            TIMESTAMPTZ DEFAULT NOW(),
  completed_at          TIMESTAMPTZ
);
