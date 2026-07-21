-- Migration: 016_add_decision_maker_role
-- Description: Add the local decision-maker role and persist signup role choices.
-- Module: M1 (Authentication & Users)

ALTER TABLE user_profiles
  DROP CONSTRAINT IF EXISTS user_profiles_role_check;

ALTER TABLE user_profiles
  ADD CONSTRAINT user_profiles_role_check
  CHECK (role IN ('admin', 'analyst', 'decision_maker', 'reader'));

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (user_id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      CONCAT_WS(
        ' ',
        NEW.raw_user_meta_data->>'first_name',
        NEW.raw_user_meta_data->>'last_name'
      ),
      split_part(NEW.email, '@', 1)
    ),
    CASE
      WHEN NEW.raw_user_meta_data->>'account_type' IN ('admin', 'analyst', 'decision_maker', 'reader')
        THEN NEW.raw_user_meta_data->>'account_type'
      ELSE 'reader'
    END
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
