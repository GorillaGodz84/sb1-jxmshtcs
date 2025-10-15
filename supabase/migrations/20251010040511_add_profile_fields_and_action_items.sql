/*
  # Add Profile Fields and Action Items

  1. Changes to user_profiles
    - Add company_name field
    - Add website field
    - Add avatar_url field

  2. New Table: scan_action_items
    - Tracks action items from scan reports
    - Users can check off completed items
    - Links to specific scans

  3. Security
    - RLS enabled on scan_action_items
    - Users can only access their own action items
*/

-- Add fields to existing user_profiles table
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'company_name'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN company_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'website'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN website text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' AND column_name = 'avatar_url'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN avatar_url text;
  END IF;
END $$;

-- Create scan action items table
CREATE TABLE IF NOT EXISTS scan_action_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid NOT NULL REFERENCES brand_scans(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  category text,
  priority text DEFAULT 'medium',
  completed boolean DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE scan_action_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view action items for their scans"
  ON scan_action_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM brand_scans
      WHERE brand_scans.id = scan_action_items.scan_id
      AND brand_scans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert action items for their scans"
  ON scan_action_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM brand_scans
      WHERE brand_scans.id = scan_action_items.scan_id
      AND brand_scans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update action items for their scans"
  ON scan_action_items FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM brand_scans
      WHERE brand_scans.id = scan_action_items.scan_id
      AND brand_scans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete action items for their scans"
  ON scan_action_items FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM brand_scans
      WHERE brand_scans.id = scan_action_items.scan_id
      AND brand_scans.user_id = auth.uid()
    )
  );

-- Indexes
CREATE INDEX IF NOT EXISTS idx_scan_action_items_scan_id ON scan_action_items(scan_id);
CREATE INDEX IF NOT EXISTS idx_scan_action_items_completed ON scan_action_items(completed);
