-- Migration: 012_create_ai_suggestions
-- Description: Store AI-generated SDG mapping suggestions for admin review
-- Module: AI Integration
-- Depends on: 004_create_budget_codes, 005_create_sdgs, 003_create_user_profiles

CREATE TABLE IF NOT EXISTS ai_suggestions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_code_id   UUID NOT NULL REFERENCES budget_codes(id) ON DELETE CASCADE,
  sdg_id           INT NOT NULL REFERENCES sdgs(id),
  confidence       DECIMAL(4,3) NOT NULL CHECK (confidence >= 0 AND confidence <= 1),
  suggested_sign   SMALLINT NOT NULL DEFAULT 1 CHECK (suggested_sign IN (1, -1)),
  suggested_weight DECIMAL(4,3) DEFAULT 1.000,
  reasoning        TEXT,
  ai_provider      VARCHAR(50) NOT NULL,
  ai_model         VARCHAR(100) NOT NULL,
  status           VARCHAR(20) DEFAULT 'pending'
                   CHECK (status IN ('pending', 'accepted', 'rejected', 'modified')),
  reviewed_by      UUID REFERENCES user_profiles(id),
  reviewed_at      TIMESTAMPTZ,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_suggestions_code ON ai_suggestions(budget_code_id);
CREATE INDEX IF NOT EXISTS idx_ai_suggestions_status ON ai_suggestions(status);
