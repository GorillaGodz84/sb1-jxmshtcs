/*
  # Brand Metrics Tracking System

  1. New Tables
    - `brand_metrics`
      - `id` (uuid, primary key) - Unique identifier for each metric record
      - `user_id` (uuid, foreign key) - Links to auth.users for ownership
      - `brand_name` (text) - Name of the brand being tracked
      - `scan_id` (uuid, nullable) - Optional reference to a specific scan
      - `brand_clarity` (integer) - Brand clarity score (0-100)
      - `visual_power` (integer) - Visual power score (0-100)
      - `conversion_efficiency` (integer) - Conversion efficiency score (0-100)
      - `message_resonance` (integer) - Message resonance score (0-100)
      - `growth_potential` (integer) - Growth potential score (0-100)
      - `godz_score` (integer) - Computed overall score (0-100)
      - `recorded_at` (timestamptz) - When this metric was recorded
      - `created_at` (timestamptz) - Record creation timestamp

  2. Security
    - Enable RLS on brand_metrics table
    - Users can view their own metrics
    - Users can insert their own metrics
    - Users can update their own metrics

  3. Indexes
    - Index on user_id and recorded_at for efficient querying
    - Index on brand_name for filtering by brand
*/

CREATE TABLE IF NOT EXISTS brand_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  brand_name text NOT NULL,
  scan_id uuid REFERENCES brand_scans(id) ON DELETE SET NULL,
  brand_clarity integer NOT NULL CHECK (brand_clarity >= 0 AND brand_clarity <= 100),
  visual_power integer NOT NULL CHECK (visual_power >= 0 AND visual_power <= 100),
  conversion_efficiency integer NOT NULL CHECK (conversion_efficiency >= 0 AND conversion_efficiency <= 100),
  message_resonance integer NOT NULL CHECK (message_resonance >= 0 AND message_resonance <= 100),
  growth_potential integer NOT NULL CHECK (growth_potential >= 0 AND growth_potential <= 100),
  godz_score integer NOT NULL CHECK (godz_score >= 0 AND godz_score <= 100),
  recorded_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE brand_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own brand metrics"
  ON brand_metrics FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own brand metrics"
  ON brand_metrics FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own brand metrics"
  ON brand_metrics FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own brand metrics"
  ON brand_metrics FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_brand_metrics_user_recorded ON brand_metrics(user_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_brand_metrics_brand_name ON brand_metrics(brand_name);
CREATE INDEX IF NOT EXISTS idx_brand_metrics_scan_id ON brand_metrics(scan_id);
