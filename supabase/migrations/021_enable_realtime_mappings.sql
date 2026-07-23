-- Migration: 021_enable_realtime_mappings
-- Description: Add budget_code_sdg_mapping to supabase_realtime publication to enable live notifications
-- Module: M5 (SDG Mapping) / M1 (Notifications)

BEGIN;

-- Check if supabase_realtime publication exists, if not create it
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    CREATE PUBLICATION supabase_realtime FOR ALL TABLES;
  ELSE
    -- Add the specific table to the publication
    ALTER PUBLICATION supabase_realtime ADD TABLE budget_code_sdg_mapping;
  END IF;
EXCEPTION
  WHEN duplicate_object THEN
    -- If table is already in publication, do nothing
    NULL;
END
$$;

COMMIT;
