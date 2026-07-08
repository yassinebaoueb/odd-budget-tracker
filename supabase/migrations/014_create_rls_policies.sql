-- Migration: 014_create_rls_policies
-- Description: Row Level Security policies for all tables
-- Depends on: All previous migrations
--
-- ROLE DEFINITIONS:
--   admin   = Full CRUD on all tables
--   analyst = Read most tables + Insert on budget_imports, export_logs
--   reader  = Read-only on published/public data

-- ============================================
-- Enable RLS on all tables
-- ============================================

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE governorates ENABLE ROW LEVEL SECURITY;
ALTER TABLE municipalities ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_imports ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE sdgs ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_code_sdg_mapping ENABLE ROW LEVEL SECURITY;
ALTER TABLE sdg_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE calculation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE export_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_feedback ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Helper function: get current user's role
-- ============================================

CREATE OR REPLACE FUNCTION get_user_role()
RETURNS VARCHAR(20) AS $$
  SELECT role FROM user_profiles WHERE user_id = auth.uid()
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================
-- user_profiles policies
-- ============================================

CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles"
  ON user_profiles FOR SELECT
  USING (get_user_role() = 'admin');

CREATE POLICY "Admins can manage all profiles"
  ON user_profiles FOR ALL
  USING (get_user_role() = 'admin');

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================
-- governorates policies (public read, admin write)
-- ============================================

CREATE POLICY "Anyone can read governorates"
  ON governorates FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage governorates"
  ON governorates FOR ALL
  USING (get_user_role() = 'admin');

-- ============================================
-- municipalities policies (public read, admin write)
-- ============================================

CREATE POLICY "Anyone can read municipalities"
  ON municipalities FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage municipalities"
  ON municipalities FOR ALL
  USING (get_user_role() = 'admin');

-- ============================================
-- budget_imports policies
-- ============================================

CREATE POLICY "Admins can manage all imports"
  ON budget_imports FOR ALL
  USING (get_user_role() = 'admin');

CREATE POLICY "Analysts can read and create imports"
  ON budget_imports FOR SELECT
  USING (get_user_role() = 'analyst');

CREATE POLICY "Analysts can insert imports"
  ON budget_imports FOR INSERT
  WITH CHECK (get_user_role() = 'analyst');

-- ============================================
-- budget_lines policies
-- ============================================

CREATE POLICY "Admins can manage all budget lines"
  ON budget_lines FOR ALL
  USING (get_user_role() = 'admin');

CREATE POLICY "Analysts can read budget lines"
  ON budget_lines FOR SELECT
  USING (get_user_role() = 'analyst');

-- ============================================
-- budget_codes policies (public read, admin write)
-- ============================================

CREATE POLICY "Anyone can read budget codes"
  ON budget_codes FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage budget codes"
  ON budget_codes FOR ALL
  USING (get_user_role() = 'admin');

-- ============================================
-- sdgs policies (public read, admin write)
-- ============================================

CREATE POLICY "Anyone can read SDGs"
  ON sdgs FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage SDGs"
  ON sdgs FOR ALL
  USING (get_user_role() = 'admin');

-- ============================================
-- budget_code_sdg_mapping policies (public read, admin write)
-- ============================================

CREATE POLICY "Anyone can read mappings"
  ON budget_code_sdg_mapping FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage mappings"
  ON budget_code_sdg_mapping FOR ALL
  USING (get_user_role() = 'admin');

-- ============================================
-- sdg_results policies (public read, admin write)
-- ============================================

CREATE POLICY "Anyone can read results"
  ON sdg_results FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage results"
  ON sdg_results FOR ALL
  USING (get_user_role() = 'admin');

-- ============================================
-- calculation_logs policies
-- ============================================

CREATE POLICY "Admins can manage calculation logs"
  ON calculation_logs FOR ALL
  USING (get_user_role() = 'admin');

CREATE POLICY "Analysts can read calculation logs"
  ON calculation_logs FOR SELECT
  USING (get_user_role() = 'analyst');

-- ============================================
-- export_logs policies
-- ============================================

CREATE POLICY "Admins can manage export logs"
  ON export_logs FOR ALL
  USING (get_user_role() = 'admin');

CREATE POLICY "Analysts can read and create export logs"
  ON export_logs FOR SELECT
  USING (get_user_role() = 'analyst');

CREATE POLICY "Analysts can insert export logs"
  ON export_logs FOR INSERT
  WITH CHECK (get_user_role() = 'analyst');

-- ============================================
-- ai_suggestions policies
-- ============================================

CREATE POLICY "Anyone can read AI suggestions"
  ON ai_suggestions FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage AI suggestions"
  ON ai_suggestions FOR ALL
  USING (get_user_role() = 'admin');

-- ============================================
-- ai_feedback policies
-- ============================================

CREATE POLICY "Admins can manage AI feedback"
  ON ai_feedback FOR ALL
  USING (get_user_role() = 'admin');

CREATE POLICY "Analysts can read AI feedback"
  ON ai_feedback FOR SELECT
  USING (get_user_role() = 'analyst');
