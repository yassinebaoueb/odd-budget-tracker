-- Migration: 018_secure_role_assignment
-- Description: Prevent self-assignment of elevated roles during signup/profile updates.
-- Module: M1 (Authentication & Users)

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
    'reader'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION prevent_non_admin_role_change()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND get_user_role() <> 'admin' THEN
    RAISE EXCEPTION 'Only administrators can change user roles';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_prevent_non_admin_role_change ON user_profiles;

CREATE TRIGGER trg_prevent_non_admin_role_change
  BEFORE UPDATE OF role ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION prevent_non_admin_role_change();
