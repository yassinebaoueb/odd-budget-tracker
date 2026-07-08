-- Migration: 001_create_governorates
-- Description: Create governorates table for Tunisia's 24 governorates
-- Module: M2 (Municipality Management)

CREATE TABLE IF NOT EXISTS governorates (
  id            SERIAL PRIMARY KEY,
  name_fr       VARCHAR(100) NOT NULL UNIQUE,
  name_ar       VARCHAR(100) NOT NULL,
  code          VARCHAR(10) UNIQUE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);
