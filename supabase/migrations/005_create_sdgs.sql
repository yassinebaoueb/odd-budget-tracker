-- Migration: 005_create_sdgs
-- Description: Create table for the 17 UN Sustainable Development Goals
-- Module: M5 (SDG Mapping)

CREATE TABLE IF NOT EXISTS sdgs (
  id          SERIAL PRIMARY KEY,
  number      SMALLINT NOT NULL UNIQUE CHECK (number >= 1 AND number <= 17),
  title_fr    VARCHAR(255) NOT NULL,
  title_ar    VARCHAR(255),
  description TEXT,
  color_hex   VARCHAR(7),
  icon_url    TEXT
);
