/*
  # Fix Outreach Emails RLS Policies

  1. Changes
    - Add policy for authenticated users to read their own outreach emails
    - Add policy for authenticated users to insert their own outreach emails
    - Keep admin policies for full management

  2. Security
    - Users can only see emails they created or are associated with their assigned leads
    - Maintains admin oversight
    - Prevents unauthorized access to other users' campaigns
*/

-- Drop existing restrictive policy
DROP POLICY IF EXISTS "Admins can manage emails" ON outreach_emails;

-- Create new policies for regular users
CREATE POLICY "Users can view their own campaign emails"
  ON outreach_emails FOR SELECT
  TO authenticated
  USING (
    -- User is admin OR email is from their assigned lead
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
    OR
    EXISTS (
      SELECT 1 FROM leads
      WHERE leads.id = outreach_emails.lead_id
      AND leads.assigned_to = auth.uid()
    )
  );

CREATE POLICY "Users can create campaign emails"
  ON outreach_emails FOR INSERT
  TO authenticated
  WITH CHECK (
    -- User is admin OR email is for their assigned lead
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
    OR
    EXISTS (
      SELECT 1 FROM leads
      WHERE leads.id = outreach_emails.lead_id
      AND leads.assigned_to = auth.uid()
    )
  );

CREATE POLICY "Users can update their own campaign emails"
  ON outreach_emails FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
    OR
    EXISTS (
      SELECT 1 FROM leads
      WHERE leads.id = outreach_emails.lead_id
      AND leads.assigned_to = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
    OR
    EXISTS (
      SELECT 1 FROM leads
      WHERE leads.id = outreach_emails.lead_id
      AND leads.assigned_to = auth.uid()
    )
  );

CREATE POLICY "Users can delete their own campaign emails"
  ON outreach_emails FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
    OR
    EXISTS (
      SELECT 1 FROM leads
      WHERE leads.id = outreach_emails.lead_id
      AND leads.assigned_to = auth.uid()
    )
  );
