-- Freelance Opportunities Table
-- Tracks gig opportunities from Fiverr, Upwork, Freelancer.com, etc.

CREATE TABLE IF NOT EXISTS freelance_opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL CHECK (platform IN ('fiverr', 'upwork', 'freelancer', 'peopleperhour', 'guru', 'toptal', '99designs', 'other')),
  opportunity_type text CHECK (opportunity_type IN ('gig_request', 'job_posting', 'buyer_request', 'rfp', 'contest')),
  title text NOT NULL,
  description text,
  budget_min numeric,
  budget_max numeric,
  currency text DEFAULT 'USD',
  client_name text,
  client_country text,
  posted_at timestamptz,
  deadline timestamptz,
  category text,
  tags jsonb DEFAULT '[]'::jsonb,
  url text,
  status text DEFAULT 'new' CHECK (status IN ('new', 'applied', 'responded', 'won', 'lost', 'expired', 'ignored')),
  match_score integer CHECK (match_score >= 0 AND match_score <= 100),
  keywords_matched jsonb DEFAULT '[]'::jsonb,
  recommended_response text,
  applied_at timestamptz,
  applied_by uuid REFERENCES auth.users(id),
  response_status text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Freelance Responses Tracking
CREATE TABLE IF NOT EXISTS freelance_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id uuid REFERENCES freelance_opportunities(id) ON DELETE CASCADE,
  response_type text CHECK (response_type IN ('proposal', 'message', 'quote', 'bid')),
  subject text,
  body text NOT NULL,
  price_quoted numeric,
  delivery_time_days integer,
  sent_at timestamptz DEFAULT now(),
  status text DEFAULT 'sent' CHECK (status IN ('draft', 'sent', 'viewed', 'replied', 'accepted', 'rejected')),
  client_response text,
  client_responded_at timestamptz,
  won boolean DEFAULT false,
  revenue_generated numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Freelance Platform Keywords
CREATE TABLE IF NOT EXISTS freelance_keywords (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword text UNIQUE NOT NULL,
  category text,
  priority integer DEFAULT 5 CHECK (priority >= 1 AND priority <= 10),
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE freelance_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE freelance_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE freelance_keywords ENABLE ROW LEVEL SECURITY;

-- RLS Policies for freelance_opportunities
CREATE POLICY "Admins can manage freelance opportunities"
  ON freelance_opportunities FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

-- RLS Policies for freelance_responses
CREATE POLICY "Admins can manage freelance responses"
  ON freelance_responses FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

-- RLS Policies for freelance_keywords
CREATE POLICY "Admins can manage keywords"
  ON freelance_keywords FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

-- Create Indexes
CREATE INDEX IF NOT EXISTS idx_freelance_platform ON freelance_opportunities(platform);
CREATE INDEX IF NOT EXISTS idx_freelance_status ON freelance_opportunities(status);
CREATE INDEX IF NOT EXISTS idx_freelance_posted ON freelance_opportunities(posted_at DESC);
CREATE INDEX IF NOT EXISTS idx_freelance_match_score ON freelance_opportunities(match_score DESC);
CREATE INDEX IF NOT EXISTS idx_responses_opportunity ON freelance_responses(opportunity_id);

-- Seed default keywords for brand/branding services
INSERT INTO freelance_keywords (keyword, category, priority) VALUES
  ('brand identity', 'branding', 10),
  ('brand strategy', 'branding', 10),
  ('brand design', 'branding', 9),
  ('logo design', 'branding', 8),
  ('brand positioning', 'branding', 9),
  ('brand messaging', 'branding', 9),
  ('brand audit', 'branding', 10),
  ('rebranding', 'branding', 9),
  ('brand guidelines', 'branding', 8),
  ('visual identity', 'branding', 8),
  ('marketing strategy', 'marketing', 8),
  ('digital marketing', 'marketing', 7),
  ('content strategy', 'marketing', 7),
  ('social media branding', 'marketing', 8),
  ('brand awareness', 'marketing', 8),
  ('brand consulting', 'consulting', 9),
  ('business branding', 'branding', 8),
  ('startup branding', 'branding', 9),
  ('brand development', 'branding', 9),
  ('brand analysis', 'branding', 10)
ON CONFLICT (keyword) DO NOTHING;