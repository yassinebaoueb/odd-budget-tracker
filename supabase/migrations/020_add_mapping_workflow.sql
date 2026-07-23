-- Migration: 020_add_mapping_workflow
-- Description: Add status column and draft workflow to mappings
-- Depends on: 014_create_rls_policies, 008_create_budget_code_sdg_mapping

-- 1. Add status column with default 'draft'
ALTER TABLE budget_code_sdg_mapping 
ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'draft' 
CHECK (status IN ('draft', 'validated', 'rejected'));

-- 2. Mark existing records as validated (so they don't break)
UPDATE budget_code_sdg_mapping SET status = 'validated';

-- 3. Replace RLS policies
DROP POLICY IF EXISTS "Anyone can read mappings" ON budget_code_sdg_mapping;
DROP POLICY IF EXISTS "Admins can manage mappings" ON budget_code_sdg_mapping;

CREATE POLICY "Anyone can read mappings"
  ON budget_code_sdg_mapping FOR SELECT USING (true);

CREATE POLICY "Admins can manage mappings"
  ON budget_code_sdg_mapping FOR ALL USING (get_user_role() = 'admin');

CREATE POLICY "Analysts can insert draft mappings"
  ON budget_code_sdg_mapping FOR INSERT
  WITH CHECK (get_user_role() = 'analyst' AND status = 'draft');

CREATE POLICY "Analysts can update own draft mappings"
  ON budget_code_sdg_mapping FOR UPDATE
  USING (get_user_role() = 'analyst' AND status = 'draft' AND created_by = auth.uid())
  WITH CHECK (get_user_role() = 'analyst' AND status = 'draft' AND created_by = auth.uid());

CREATE POLICY "Analysts can delete own draft mappings"
  ON budget_code_sdg_mapping FOR DELETE
  USING (get_user_role() = 'analyst' AND status = 'draft' AND created_by = auth.uid());
