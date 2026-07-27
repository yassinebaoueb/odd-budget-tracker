-- Migration: 023_fix_negative_mapping_signs
-- Description: Convert legacy negative mapping signs (-1) to positive (+1) for municipal spending
-- Module: M5 (SDG Mapping)

UPDATE budget_code_sdg_mapping
SET sign = 1
WHERE sign = -1;
