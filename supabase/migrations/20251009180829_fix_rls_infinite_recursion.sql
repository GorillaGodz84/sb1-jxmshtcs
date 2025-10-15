/*
  # Fix RLS Infinite Recursion

  ## Problem
  The "Admins can read all profiles" policy causes infinite recursion because it queries
  the same table it's protecting to check if a user is an admin.

  ## Solution
  Drop the recursive admin policy. The "Users can read own profile" policy is sufficient:
  - All users (including admins) can read their own profile
  - The frontend checks the is_admin field from their own profile
  - Admins don't need to read other users' profiles for admin status check

  ## Changes
  - Drop "Admins can read all profiles" policy
*/

DROP POLICY IF EXISTS "Admins can read all profiles" ON user_profiles;
