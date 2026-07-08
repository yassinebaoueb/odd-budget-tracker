-- Migration: 003_create_user_profiles
-- Description: Create user profiles extending Supabase auth.users
-- Module: M1 (Authentication & Users)

CREATE TABLE IF NOT EXISTS user_profiles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   VARCHAR(150) NOT NULL,
  role        VARCHAR(20) NOT NULL DEFAULT 'reader'
              CHECK (role IN ('admin', 'analyst', 'reader')),
  avatar_url  TEXT,
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
