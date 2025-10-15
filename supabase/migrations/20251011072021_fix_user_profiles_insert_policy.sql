/*
  # Fix User Profiles Insert Policy

  ## Problem
  The user_profiles table has RLS enabled but no INSERT policy, which prevents
  the trigger function from creating profiles for new users during signup.

  ## Solution
  Add an INSERT policy that allows the trigger function (running as SECURITY DEFINER)
  to insert new user profiles.

  ## Changes
  - Add INSERT policy for authenticated users (used by trigger)
  - Ensure trigger function can create profiles for new signups
*/

-- Allow inserts for new user profiles (used by trigger function)
CREATE POLICY "Allow profile creation on signup"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);
