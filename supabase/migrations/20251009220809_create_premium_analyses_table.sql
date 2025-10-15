/*
  # Create Premium Analyses Table

  1. New Tables
    - `premium_analyses`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `module_id` (text) - Identifier for which premium module
      - `module_name` (text) - Human readable module name
      - `brand_name` (text) - Brand being analyzed
      - `brand_url` (text, nullable) - Brand website URL
      - `scan_id` (uuid, nullable) - Reference to related brand scan
      - `status` (text) - processing, completed, failed
      - `results` (jsonb) - Analysis results data
      - `started_at` (timestamptz) - When analysis started
      - `completed_at` (timestamptz, nullable) - When analysis completed
      - `created_at` (timestamptz) - Record creation timestamp

  2. Security
    - Enable RLS on `premium_analyses` table
    - Add policy for users to read their own analyses
    - Add policy for users to insert their own analyses
    - Add policy for admins to read all analyses
*/

CREATE TABLE IF NOT EXISTS premium_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  module_id text NOT NULL,
  module_name text NOT NULL,
  brand_name text NOT NULL,
  brand_url text,
  scan_id uuid,
  status text NOT NULL DEFAULT 'processing',
  results jsonb,
  started_at timestamptz NOT NULL,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE premium_analyses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own analyses"
  ON premium_analyses
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own analyses"
  ON premium_analyses
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own analyses"
  ON premium_analyses
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS premium_analyses_user_id_idx ON premium_analyses(user_id);
CREATE INDEX IF NOT EXISTS premium_analyses_status_idx ON premium_analyses(status);
CREATE INDEX IF NOT EXISTS premium_analyses_module_id_idx ON premium_analyses(module_id);
