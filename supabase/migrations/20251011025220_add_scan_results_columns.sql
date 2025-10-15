/*
  # Add Scan Results Storage to Brand Scans

  ## Changes
  
  1. New Columns Added to `brand_scans`:
    - `scan_data` (jsonb) - Stores complete scan analysis results including:
      - rubric_scores: Array of category scores with rationale
      - blind_spots: Array of identified issues with impact
      - priority_move: Primary recommendation
      - overall_verdict: Summary analysis
      - action_map: Phased action items (for full/alpha modes)
      - expansion_strategy: Growth recommendations (for alpha mode)
    
    - `brand_gravity_index` (integer) - Stores the calculated BGI score (0-100)
      - Used for sorting and filtering scans
      - Displayed prominently in reports and dashboard
  
  ## Why These Changes
  
  The brand_scans table was only storing intake data (questions/answers) but not
  the analysis results. This caused "No scan data available" errors when viewing
  past scans or downloading PDFs. These columns ensure complete scan results are
  persisted and retrievable.

  ## Notes
  
  - scan_data is nullable to support legacy scans that may not have results yet
  - brand_gravity_index defaults to 0 for new scans, gets updated after analysis
  - Both columns are indexed for faster queries and sorting
*/

-- Add scan_data column to store complete analysis results
ALTER TABLE brand_scans 
ADD COLUMN IF NOT EXISTS scan_data jsonb DEFAULT NULL;

-- Add brand_gravity_index column to store BGI score
ALTER TABLE brand_scans 
ADD COLUMN IF NOT EXISTS brand_gravity_index integer DEFAULT 0;

-- Create index on brand_gravity_index for faster sorting
CREATE INDEX IF NOT EXISTS idx_brand_scans_bgi 
ON brand_scans(brand_gravity_index DESC);

-- Create index on scan_data for faster jsonb queries
CREATE INDEX IF NOT EXISTS idx_brand_scans_scan_data 
ON brand_scans USING gin(scan_data);