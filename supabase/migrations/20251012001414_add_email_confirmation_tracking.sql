/*
  # Add Email Confirmation Tracking

  1. New Tables
    - `email_confirmations`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `email` (text)
      - `token` (text, unique)
      - `confirmed_at` (timestamptz, nullable)
      - `expires_at` (timestamptz)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `email_confirmations` table
    - Add policies for users to view their own confirmation status
    - Admin policy for managing confirmations

  3. Notes
    - Email confirmation tokens expire after 24 hours
    - Tracks when user confirms their email
    - Can be used to gate certain features
*/

CREATE TABLE IF NOT EXISTS email_confirmations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  email text NOT NULL,
  token text UNIQUE NOT NULL,
  confirmed_at timestamptz,
  expires_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE email_confirmations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own confirmation"
  ON email_confirmations
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage confirmations"
  ON email_confirmations
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_email_confirmations_user_id ON email_confirmations(user_id);
CREATE INDEX IF NOT EXISTS idx_email_confirmations_token ON email_confirmations(token);
CREATE INDEX IF NOT EXISTS idx_email_confirmations_expires_at ON email_confirmations(expires_at);
