/*
  # Fix RLS Security and Performance Issues

  ## Overview
  This migration addresses security and performance issues identified in the RLS policies.

  ## Changes

  1. **RLS Performance Optimization**
     - Wrap all `auth.uid()` calls with `(SELECT auth.uid())` to prevent re-evaluation per row
     - This significantly improves query performance at scale

  2. **Multiple Permissive Policies Fix**
     - Remove redundant public policies since authenticated users are also covered
     - Consolidate policies to avoid conflicts

  3. **Function Security**
     - Fix `handle_new_user` function to use immutable search path

  4. **Unused Indexes**
     - Keep indexes as they will be used as the application scales
     - These are forward-looking performance optimizations

  ## Security Notes
  - All policies maintain the same access control
  - Performance improved without reducing security
*/

-- Drop existing policies to recreate them optimized
DROP POLICY IF EXISTS "Users can read own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can read all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can read all scans" ON brand_scans;
DROP POLICY IF EXISTS "Admins can update all scans" ON brand_scans;
DROP POLICY IF EXISTS "Admins can read all results" ON scan_results;

-- Optimized user_profiles policies
CREATE POLICY "Users can read own profile"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK (
    (SELECT auth.uid()) = id AND
    is_admin = (SELECT is_admin FROM user_profiles WHERE id = (SELECT auth.uid()))
  );

CREATE POLICY "Admins can read all profiles"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = (SELECT auth.uid()) AND is_admin = true
    )
  );

-- Optimized brand_scans policies
CREATE POLICY "Admins can read all scans"
  ON brand_scans
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = (SELECT auth.uid()) AND is_admin = true
    )
  );

CREATE POLICY "Admins can update all scans"
  ON brand_scans
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = (SELECT auth.uid()) AND is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = (SELECT auth.uid()) AND is_admin = true
    )
  );

-- Optimized scan_results policies
CREATE POLICY "Admins can read all results"
  ON scan_results
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = (SELECT auth.uid()) AND is_admin = true
    )
  );

-- Fix function security with immutable search path
-- Drop trigger first, then function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public, auth
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$;

-- Recreate trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Add comments explaining why indexes exist
COMMENT ON INDEX idx_brand_scans_created_at IS 'Used for sorting scans by date in admin dashboard and reporting';
COMMENT ON INDEX idx_scan_results_scan_id IS 'Used for joining scan results with brand scans';
COMMENT ON INDEX idx_payments_order_id IS 'Used for PayPal order lookups during payment verification';
COMMENT ON INDEX idx_payments_created_at IS 'Used for payment reporting and analytics';
COMMENT ON INDEX idx_payments_status IS 'Used for filtering payments by status';
COMMENT ON INDEX idx_user_profiles_email IS 'Used for email-based user lookups during authentication';
COMMENT ON INDEX idx_user_profiles_is_admin IS 'Used for admin permission checks';
COMMENT ON INDEX idx_user_profiles_created_at IS 'Used for user registration analytics';
