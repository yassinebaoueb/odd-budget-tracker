-- Migration: 007_create_budget_lines
-- Description: Create table for budget lines extracted from Excel files
-- Module: M3 (Excel Import)
-- Depends on: 006_create_budget_imports, 002_create_municipalities, 004_create_budget_codes

CREATE TABLE IF NOT EXISTS budget_lines (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_import_id  UUID NOT NULL REFERENCES budget_imports(id) ON DELETE CASCADE,
  municipality_id   UUID NOT NULL REFERENCES municipalities(id),
  year              SMALLINT NOT NULL,
  budget_code       VARCHAR(20) NOT NULL,
  budget_code_id    UUID REFERENCES budget_codes(id),
  budget_title      VARCHAR(500) NOT NULL,
  line_type         VARCHAR(20) CHECK (line_type IN ('expense', 'revenue', 'investment', 'unknown')),
  amount_planned    DECIMAL(15,3) DEFAULT 0,
  amount_realized   DECIMAL(15,3),
  is_matched        BOOLEAN DEFAULT FALSE,
  row_number        INT,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_budget_lines_import ON budget_lines(budget_import_id);
CREATE INDEX IF NOT EXISTS idx_budget_lines_muni_year ON budget_lines(municipality_id, year);
CREATE INDEX IF NOT EXISTS idx_budget_lines_code ON budget_lines(budget_code_id);
