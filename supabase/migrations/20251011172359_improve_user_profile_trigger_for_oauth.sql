/*
  # Improve User Profile Trigger for OAuth

  1. Problem
    - Current trigger only extracts full_name from raw_user_meta_data
    - Google OAuth provides additional fields like avatar_url, name, sub
    - These fields are not being captured during signup
    
  2. Solution
    - Update handle_new_user() function to extract OAuth fields
    - Capture google_sub, google_avatar_url, and email verification status
    - Handle both email/password and OAuth signups
    
  3. OAuth Fields
    - For Google: sub (Google user ID), avatar_url, name, picture
    - email_verified status from email_confirmed_at
*/

-- Drop existing trigger and function
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Create improved function that handles OAuth data
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public, auth
LANGUAGE plpgsql
AS $$
DECLARE
  v_full_name text;
  v_google_sub text;
  v_google_avatar_url text;
  v_email_verified boolean;
BEGIN
  -- Extract full name from either full_name or name field
  v_full_name := COALESCE(
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'name',
    ''
  );
  
  -- Extract Google OAuth fields if present
  v_google_sub := COALESCE(
    NEW.raw_user_meta_data->>'sub',
    NEW.raw_user_meta_data->>'provider_id'
  );
  
  v_google_avatar_url := COALESCE(
    NEW.raw_user_meta_data->>'avatar_url',
    NEW.raw_user_meta_data->>'picture'
  );
  
  -- Check if email is verified
  v_email_verified := NEW.email_confirmed_at IS NOT NULL;
  
  -- Insert user profile with all available data
  INSERT INTO public.user_profiles (
    id,
    email,
    full_name,
    google_sub,
    google_avatar_url,
    email_verified,
    last_login_at
  )
  VALUES (
    NEW.id,
    NEW.email,
    v_full_name,
    v_google_sub,
    v_google_avatar_url,
    v_email_verified,
    NOW()
  );
  
  RETURN NEW;
END;
$$;

-- Recreate trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Add comment explaining the trigger
COMMENT ON FUNCTION public.handle_new_user() IS 'Automatically creates user profile for new signups, handles both email/password and OAuth (Google) authentication';
