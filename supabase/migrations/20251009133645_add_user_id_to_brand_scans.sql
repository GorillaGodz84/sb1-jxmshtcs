/*
  # Add user_id to brand_scans table

  1. Changes
    - Add user_id column to brand_scans table
    - Create foreign key relationship to auth.users
    - Update RLS policies to use user_id

  2. Security
    - Users can only view their own scans
    - Users can only insert their own scans
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'brand_scans' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE brand_scans ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

DROP POLICY IF EXISTS "Allow public read access to brand_scans" ON brand_scans;
DROP POLICY IF EXISTS "Allow public insert to brand_scans" ON brand_scans;

CREATE POLICY "Users can view own brand scans"
  ON brand_scans FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own brand scans"
  ON brand_scans FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own brand scans"
  ON brand_scans FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_brand_scans_user_id ON brand_scans(user_id);
