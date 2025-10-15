/*
  # Alpha Scanner Tables

  1. New Tables
    - `alpha_scans`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `brand_name` (text)
      - `social_handles` (jsonb) - stores Instagram, TikTok, Twitter, LinkedIn, Facebook handles
      - `competitors` (jsonb) - array of competitor names/handles
      - `category_keywords` (text)
      - `platforms` (text[]) - array of platforms to scrub
      - `timeframe` (text) - 30d, 60d, or 90d
      - `include_ad_intelligence` (boolean)
      - `export_pdf` (boolean)
      - `notes` (text)
      - `status` (text) - pending, processing, completed, failed
      - `created_at` (timestamptz)
      - `completed_at` (timestamptz)
    
    - `alpha_scan_results`
      - `id` (uuid, primary key)
      - `alpha_scan_id` (uuid, references alpha_scans)
      - `executive_overview` (text)
      - `competitor_matrix` (jsonb) - structured competitor data
      - `authority_scores` (jsonb) - Authority/Clarity/Visual/Velocity scores
      - `audience_gravity_map` (jsonb)
      - `niche_clustering` (jsonb)
      - `strengths_weaknesses` (jsonb)
      - `ad_intelligence` (jsonb) - optional ad data
      - `strategy_map` (jsonb) - 30/60/90 day strategy
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Users can only access their own scans
    - Admins can access all scans
*/

-- Create alpha_scans table
CREATE TABLE IF NOT EXISTS alpha_scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  brand_name text NOT NULL,
  social_handles jsonb DEFAULT '{}'::jsonb,
  competitors jsonb DEFAULT '[]'::jsonb,
  category_keywords text DEFAULT '',
  platforms text[] DEFAULT ARRAY['instagram', 'tiktok', 'twitter'],
  timeframe text DEFAULT '60d',
  include_ad_intelligence boolean DEFAULT true,
  export_pdf boolean DEFAULT true,
  notes text DEFAULT '',
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

-- Create alpha_scan_results table
CREATE TABLE IF NOT EXISTS alpha_scan_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  alpha_scan_id uuid REFERENCES alpha_scans(id) ON DELETE CASCADE NOT NULL,
  executive_overview text DEFAULT '',
  competitor_matrix jsonb DEFAULT '{}'::jsonb,
  authority_scores jsonb DEFAULT '{}'::jsonb,
  audience_gravity_map jsonb DEFAULT '{}'::jsonb,
  niche_clustering jsonb DEFAULT '{}'::jsonb,
  strengths_weaknesses jsonb DEFAULT '{}'::jsonb,
  ad_intelligence jsonb DEFAULT '{}'::jsonb,
  strategy_map jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE alpha_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE alpha_scan_results ENABLE ROW LEVEL SECURITY;

-- Alpha Scans Policies
CREATE POLICY "Users can view own alpha scans"
  ON alpha_scans FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own alpha scans"
  ON alpha_scans FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own alpha scans"
  ON alpha_scans FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own alpha scans"
  ON alpha_scans FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Alpha Scan Results Policies
CREATE POLICY "Users can view own alpha scan results"
  ON alpha_scan_results FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM alpha_scans
      WHERE alpha_scans.id = alpha_scan_results.alpha_scan_id
      AND alpha_scans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own alpha scan results"
  ON alpha_scan_results FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM alpha_scans
      WHERE alpha_scans.id = alpha_scan_results.alpha_scan_id
      AND alpha_scans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own alpha scan results"
  ON alpha_scan_results FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM alpha_scans
      WHERE alpha_scans.id = alpha_scan_results.alpha_scan_id
      AND alpha_scans.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM alpha_scans
      WHERE alpha_scans.id = alpha_scan_results.alpha_scan_id
      AND alpha_scans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own alpha scan results"
  ON alpha_scan_results FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM alpha_scans
      WHERE alpha_scans.id = alpha_scan_results.alpha_scan_id
      AND alpha_scans.user_id = auth.uid()
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS alpha_scans_user_id_idx ON alpha_scans(user_id);
CREATE INDEX IF NOT EXISTS alpha_scans_status_idx ON alpha_scans(status);
CREATE INDEX IF NOT EXISTS alpha_scans_created_at_idx ON alpha_scans(created_at DESC);
CREATE INDEX IF NOT EXISTS alpha_scan_results_alpha_scan_id_idx ON alpha_scan_results(alpha_scan_id);
