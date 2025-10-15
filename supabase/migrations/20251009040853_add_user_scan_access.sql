/*
  # Add User Scan Access Policies

  ## Overview
  Allow regular users to view and create their own scans.

  ## Changes
  
  1. **brand_scans table**
     - Add user_id column to track scan ownership
     - Add policies for users to read/insert their own scans
  
  2. **scan_results table**
     - Add policies for users to read their own scan results
  
  ## Security
  - Users can only see their own scans
  - Admins can see all scans (existing policies)
*/

-- Add user_id column to brand_scans if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'brand_scans' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE brand_scans ADD COLUMN user_id uuid REFERENCES auth.users(id);
  END IF;
END $$;

-- Set existing scans to the first user (temporary migration fix)
UPDATE brand_scans 
SET user_id = (SELECT id FROM auth.users LIMIT 1)
WHERE user_id IS NULL;

-- Add policies for regular users to access their own scans
CREATE POLICY "Users can read own scans"
  ON brand_scans
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can insert own scans"
  ON brand_scans
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can update own scans"
  ON brand_scans
  FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

-- Add policies for users to read their own scan results
CREATE POLICY "Users can read own scan results"
  ON scan_results
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM brand_scans
      WHERE brand_scans.id = scan_results.scan_id
      AND brand_scans.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Users can insert own scan results"
  ON scan_results
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM brand_scans
      WHERE brand_scans.id = scan_results.scan_id
      AND brand_scans.user_id = (SELECT auth.uid())
    )
  );

-- Create index for user_id lookups
CREATE INDEX IF NOT EXISTS idx_brand_scans_user_id ON brand_scans(user_id);

COMMENT ON INDEX idx_brand_scans_user_id IS 'Used for filtering scans by user in dashboard';