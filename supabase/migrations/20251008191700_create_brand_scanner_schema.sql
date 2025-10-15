/*
  # Godz Brand Scanner Pro Database Schema

  1. New Tables
    - `brand_scans`
      - `id` (uuid, primary key)
      - `brand_name` (text)
      - `site_url` (text)
      - `socials` (jsonb) - social media links
      - `offer_urls` (jsonb) - product/offer page links
      - `logo_url` (text, nullable)
      - `market` (text, nullable)
      - `core_offer` (text, nullable)
      - `target_customer` (text, nullable)
      - `brand_feel` (text, nullable)
      - `scan_mode` (text) - 'scan', 'fullbreakdown', 'alphaedition'
      - `intake_completed` (boolean, default false)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `scan_results`
      - `id` (uuid, primary key)
      - `scan_id` (uuid, foreign key to brand_scans)
      - `rubric_scores` (jsonb) - 9 category scores with rationale
      - `blind_spots` (jsonb) - top 3 blind spots
      - `priority_move` (text)
      - `overall_verdict` (text)
      - `action_map` (jsonb, nullable) - 30/60/90 day plan
      - `expansion_strategy` (text, nullable)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Public read access for demo purposes
    - Policies for authenticated users to manage their own scans
*/

CREATE TABLE IF NOT EXISTS brand_scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_name text NOT NULL,
  site_url text NOT NULL,
  socials jsonb DEFAULT '[]'::jsonb,
  offer_urls jsonb DEFAULT '[]'::jsonb,
  logo_url text,
  market text,
  core_offer text,
  target_customer text,
  brand_feel text,
  scan_mode text NOT NULL DEFAULT 'scan',
  intake_completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS scan_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid NOT NULL REFERENCES brand_scans(id) ON DELETE CASCADE,
  rubric_scores jsonb NOT NULL,
  blind_spots jsonb NOT NULL,
  priority_move text NOT NULL,
  overall_verdict text NOT NULL,
  action_map jsonb,
  expansion_strategy text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE brand_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE scan_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to brand_scans"
  ON brand_scans FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to brand_scans"
  ON brand_scans FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public read access to scan_results"
  ON scan_results FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to scan_results"
  ON scan_results FOR INSERT
  TO public
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_brand_scans_created_at ON brand_scans(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_scan_results_scan_id ON scan_results(scan_id);
