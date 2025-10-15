/*
  # Create CSRF Tokens Table

  1. New Tables
    - `csrf_tokens`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `token` (text, unique)
      - `expires_at` (timestamptz)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `csrf_tokens` table
    - Add policy for users to manage their own CSRF tokens

  3. Notes
    - CSRF tokens help prevent Cross-Site Request Forgery attacks
    - Tokens expire after 1 hour
    - One token per user (upsert pattern)
*/

CREATE TABLE IF NOT EXISTS csrf_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  token text UNIQUE NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE csrf_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own CSRF tokens"
  ON csrf_tokens
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_csrf_tokens_user_id ON csrf_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_csrf_tokens_expires_at ON csrf_tokens(expires_at);
