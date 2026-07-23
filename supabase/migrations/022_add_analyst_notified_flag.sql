-- Migration: 022_add_analyst_notified_flag
-- Description: Add analyst_notified column and fix RLS policies for analysts

BEGIN;

-- 1. Add analyst_notified column
ALTER TABLE budget_code_sdg_mapping
ADD COLUMN IF NOT EXISTS analyst_notified BOOLEAN DEFAULT FALSE;

-- 2. Fix the RLS policies for analyst 
-- (created_by references user_profiles(id), NOT auth.uid() which is auth.users(id))
DROP POLICY IF EXISTS "Analysts can update own draft mappings" ON budget_code_sdg_mapping;
DROP POLICY IF EXISTS "Analysts can delete own draft mappings" ON budget_code_sdg_mapping;

-- Analyst can update own draft mappings OR mark validated/rejected mappings as notified
CREATE POLICY "Analysts can update own mappings"
  ON budget_code_sdg_mapping FOR UPDATE
  USING (
    get_user_role() = 'analyst' 
    AND created_by = (SELECT id FROM user_profiles WHERE user_id = auth.uid())
  )
  WITH CHECK (
    get_user_role() = 'analyst' 
    AND created_by = (SELECT id FROM user_profiles WHERE user_id = auth.uid())
  );

CREATE POLICY "Analysts can delete own draft mappings"
  ON budget_code_sdg_mapping FOR DELETE
  USING (
    get_user_role() = 'analyst' 
    AND status = 'draft' 
    AND created_by = (SELECT id FROM user_profiles WHERE user_id = auth.uid())
  );

COMMIT;
