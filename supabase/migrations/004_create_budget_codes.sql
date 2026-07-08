-- Migration: 004_create_budget_codes
-- Description: Create reference table for standardized budget codes
-- Module: M4 (Budget Code Management)
-- Depends on: 003_create_user_profiles

CREATE TABLE IF NOT EXISTS budget_codes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code        VARCHAR(20) NOT NULL UNIQUE,
  title_fr    VARCHAR(255) NOT NULL,
  title_ar    VARCHAR(255),
  description TEXT,
  category    VARCHAR(100),
  line_type   VARCHAR(20) CHECK (line_type IN ('expense', 'revenue', 'investment')),
  is_active   BOOLEAN DEFAULT TRUE,
  created_by  UUID REFERENCES user_profiles(id),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
