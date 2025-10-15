/*
  # Rename Alpha Scanner to Social Scanner

  1. Changes
    - Rename `alpha_scans` table to `social_scans`
    - Rename `alpha_scan_results` table to `social_scan_results`
    - Update all foreign key references
    - Recreate all RLS policies for new table names
    - Update indexes

  2. Security
    - Maintains same RLS policies under new names
    - Users can only access their own scans
*/

-- Rename tables
ALTER TABLE IF EXISTS alpha_scans RENAME TO social_scans;
ALTER TABLE IF EXISTS alpha_scan_results RENAME TO social_scan_results;

-- Rename foreign key column
ALTER TABLE IF EXISTS social_scan_results 
  RENAME COLUMN alpha_scan_id TO social_scan_id;

-- Drop old policies (they reference old table names)
DROP POLICY IF EXISTS "Users can view own alpha scans" ON social_scans;
DROP POLICY IF EXISTS "Users can insert own alpha scans" ON social_scans;
DROP POLICY IF EXISTS "Users can update own alpha scans" ON social_scans;
DROP POLICY IF EXISTS "Users can delete own alpha scans" ON social_scans;

DROP POLICY IF EXISTS "Users can view own alpha scan results" ON social_scan_results;
DROP POLICY IF EXISTS "Users can insert own alpha scan results" ON social_scan_results;
DROP POLICY IF EXISTS "Users can update own alpha scan results" ON social_scan_results;
DROP POLICY IF EXISTS "Users can delete own alpha scan results" ON social_scan_results;

-- Recreate policies with new names
CREATE POLICY "Users can view own social scans"
  ON social_scans FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own social scans"
  ON social_scans FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own social scans"
  ON social_scans FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own social scans"
  ON social_scans FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own social scan results"
  ON social_scan_results FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM social_scans
      WHERE social_scans.id = social_scan_results.social_scan_id
      AND social_scans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own social scan results"
  ON social_scan_results FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM social_scans
      WHERE social_scans.id = social_scan_results.social_scan_id
      AND social_scans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own social scan results"
  ON social_scan_results FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM social_scans
      WHERE social_scans.id = social_scan_results.social_scan_id
      AND social_scans.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM social_scans
      WHERE social_scans.id = social_scan_results.social_scan_id
      AND social_scans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own social scan results"
  ON social_scan_results FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM social_scans
      WHERE social_scans.id = social_scan_results.social_scan_id
      AND social_scans.user_id = auth.uid()
    )
  );

-- Rename indexes
DROP INDEX IF EXISTS alpha_scans_user_id_idx;
DROP INDEX IF EXISTS alpha_scans_status_idx;
DROP INDEX IF EXISTS alpha_scans_created_at_idx;
DROP INDEX IF EXISTS alpha_scan_results_alpha_scan_id_idx;

CREATE INDEX IF NOT EXISTS social_scans_user_id_idx ON social_scans(user_id);
CREATE INDEX IF NOT EXISTS social_scans_status_idx ON social_scans(status);
CREATE INDEX IF NOT EXISTS social_scans_created_at_idx ON social_scans(created_at DESC);
CREATE INDEX IF NOT EXISTS social_scan_results_social_scan_id_idx ON social_scan_results(social_scan_id);
