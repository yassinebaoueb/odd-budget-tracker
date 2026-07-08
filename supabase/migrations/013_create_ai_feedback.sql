-- Migration: 013_create_ai_feedback
-- Description: Track admin feedback on AI suggestions
-- Module: AI Integration
-- Depends on: 012_create_ai_suggestions, 003_create_user_profiles

CREATE TABLE IF NOT EXISTS ai_feedback (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ai_suggestion_id  UUID NOT NULL REFERENCES ai_suggestions(id) ON DELETE CASCADE,
  feedback_type     VARCHAR(20) NOT NULL
                    CHECK (feedback_type IN ('accept', 'reject', 'modify')),
  comment           TEXT,
  submitted_by      UUID NOT NULL REFERENCES user_profiles(id),
  created_at        TIMESTAMPTZ DEFAULT NOW()
);
