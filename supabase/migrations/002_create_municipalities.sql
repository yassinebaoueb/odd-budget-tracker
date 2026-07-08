-- Migration: 002_create_municipalities
-- Description: Create municipalities table for Tunisian communes
-- Module: M2 (Municipality Management)
-- Depends on: 001_create_governorates

CREATE TABLE IF NOT EXISTS municipalities (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_fr           VARCHAR(150) NOT NULL,
  name_ar           VARCHAR(150) NOT NULL,
  governorate_id    INT NOT NULL REFERENCES governorates(id),
  municipality_code VARCHAR(20) UNIQUE,
  population        INT,
  is_active         BOOLEAN DEFAULT TRUE,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_municipalities_governorate ON municipalities(governorate_id);
