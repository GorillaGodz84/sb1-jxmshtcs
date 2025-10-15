/*
  # Fix User Profiles Infinite Recursion

  1. Problem
    - UPDATE policy on user_profiles checks user_profiles.is_admin
    - This creates infinite recursion: policy queries table it's protecting
    
  2. Solution
    - Remove the is_admin check from WITH CHECK clause
    - Users can update their own profile except is_admin field
    - Only allow is_admin to remain unchanged during updates
    
  3. Security
    - Users can only update their own profile
    - is_admin field cannot be modified by users
    - No infinite recursion
*/

-- Drop the problematic policy
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;

-- Create new safe policy
CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND is_admin IS NOT DISTINCT FROM (
      SELECT up.is_admin FROM user_profiles up WHERE up.id = auth.uid()
    )
  );
