/*
  # Fix User Profiles Infinite Recursion - Take 2

  1. Problem
    - UPDATE policy still has infinite recursion via WITH CHECK clause
    - WITH CHECK queries user_profiles to check is_admin hasn't changed
    
  2. Solution
    - Simplify: Users can update their profile BUT cannot change is_admin
    - Use direct column check instead of subquery
    - If is_admin changes, the update will be rejected
    
  3. Security
    - Users can only update their own profile
    - is_admin field cannot be modified (stays same as OLD value)
    - No recursive queries
*/

-- Drop the problematic policy
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;

-- Create simple, non-recursive policy
-- This policy prevents users from changing their is_admin status
CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Add a trigger to prevent is_admin changes by non-admins
CREATE OR REPLACE FUNCTION prevent_is_admin_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Allow changes if user is already an admin
  IF OLD.is_admin = true THEN
    RETURN NEW;
  END IF;
  
  -- Prevent non-admins from making themselves admin
  IF NEW.is_admin != OLD.is_admin THEN
    RAISE EXCEPTION 'Cannot modify admin status';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS prevent_is_admin_change_trigger ON user_profiles;

CREATE TRIGGER prevent_is_admin_change_trigger
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION prevent_is_admin_change();
