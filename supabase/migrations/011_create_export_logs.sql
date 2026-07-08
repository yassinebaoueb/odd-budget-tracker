-- Migration: 011_create_export_logs
-- Description: Track generated report exports
-- Module: M8 (Report Export)
-- Depends on: 003_create_user_profiles

CREATE TABLE IF NOT EXISTS export_logs (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  export_type      VARCHAR(20) NOT NULL CHECK (export_type IN ('pdf', 'excel', 'summary')),
  municipality_ids UUID[],
  year_from        SMALLINT NOT NULL,
  year_to          SMALLINT NOT NULL,
  file_url         TEXT,
  generated_by     UUID NOT NULL REFERENCES user_profiles(id),
  created_at       TIMESTAMPTZ DEFAULT NOW()
);
