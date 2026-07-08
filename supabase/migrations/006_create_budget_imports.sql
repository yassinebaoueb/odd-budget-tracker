-- Migration: 006_create_budget_imports
-- Description: Create table for tracking uploaded Excel budget files
-- Module: M3 (Excel Import)
-- Depends on: 002_create_municipalities, 003_create_user_profiles

CREATE TABLE IF NOT EXISTS budget_imports (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  municipality_id       UUID NOT NULL REFERENCES municipalities(id),
  year                  SMALLINT NOT NULL CHECK (year >= 2000),
  file_name             VARCHAR(255) NOT NULL,
  file_url              TEXT NOT NULL,
  file_size_bytes       INT,
  status                VARCHAR(20) NOT NULL DEFAULT 'pending'
                        CHECK (status IN ('pending', 'processing', 'validated', 'error', 'archived')),
  total_lines_extracted INT DEFAULT 0,
  error_message         TEXT,
  imported_by           UUID NOT NULL REFERENCES user_profiles(id),
  validated_by          UUID REFERENCES user_profiles(id),
  validated_at          TIMESTAMPTZ,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(municipality_id, year)
);

CREATE INDEX IF NOT EXISTS idx_budget_imports_muni_year ON budget_imports(municipality_id, year);
