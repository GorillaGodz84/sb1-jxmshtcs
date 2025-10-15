-- Client Scrubbing Intelligence Suite Database Schema
-- 
-- Creates complete schema for lead management, email automation,
-- inbox operations, and compliance tracking

-- 1. LEADS TABLE
CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name text NOT NULL,
  contact_email text,
  contact_phone text,
  website text,
  industry text,
  location text,
  summary text,
  confidence_score integer CHECK (confidence_score >= 0 AND confidence_score <= 100),
  brand_fit_scores jsonb DEFAULT '{}'::jsonb,
  suggested_funnel text,
  discovery_source text,
  status text DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'responded', 'qualified', 'closed', 'dnc')),
  assigned_to uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. OUTREACH SEQUENCES TABLE
CREATE TABLE IF NOT EXISTS outreach_sequences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  mode text DEFAULT 'manual' CHECK (mode IN ('manual', 'semi_auto', 'fully_auto')),
  touches jsonb DEFAULT '[]'::jsonb,
  template_variables jsonb DEFAULT '{}'::jsonb,
  is_active boolean DEFAULT true,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 3. OUTREACH CAMPAIGNS TABLE
CREATE TABLE IF NOT EXISTS outreach_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid REFERENCES leads(id) ON DELETE CASCADE,
  sequence_id uuid REFERENCES outreach_sequences(id),
  current_touch integer DEFAULT 0,
  status text DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'stopped')),
  stop_reason text,
  started_at timestamptz DEFAULT now(),
  last_touch_sent_at timestamptz,
  next_touch_scheduled_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- 4. OUTREACH EMAILS TABLE
CREATE TABLE IF NOT EXISTS outreach_emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid REFERENCES outreach_campaigns(id) ON DELETE CASCADE,
  lead_id uuid REFERENCES leads(id),
  sequence_id uuid REFERENCES outreach_sequences(id),
  touch_number integer DEFAULT 1,
  subject text NOT NULL,
  body_html text,
  body_text text,
  from_email text DEFAULT 'outreach@alphabrandai.com',
  to_email text NOT NULL,
  attachment_urls jsonb DEFAULT '[]'::jsonb,
  status text DEFAULT 'queued' CHECK (status IN ('queued', 'sent', 'delivered', 'opened', 'clicked', 'replied', 'bounced', 'failed')),
  sent_at timestamptz,
  opened_at timestamptz,
  clicked_at timestamptz,
  replied_at timestamptz,
  bounced_at timestamptz,
  error_message text,
  tracking_data jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- 5. INBOX MESSAGES TABLE
CREATE TABLE IF NOT EXISTS inbox_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid REFERENCES leads(id),
  campaign_id uuid REFERENCES outreach_campaigns(id),
  from_email text NOT NULL,
  to_email text NOT NULL,
  subject text,
  body_html text,
  body_text text,
  intent text CHECK (intent IN ('positive_interest', 'info_request', 'objection', 'technical_legal', 'opt_out', 'unknown')),
  intent_confidence numeric CHECK (intent_confidence >= 0 AND intent_confidence <= 1),
  sentiment text CHECK (sentiment IN ('positive', 'neutral', 'negative')),
  requires_escalation boolean DEFAULT false,
  auto_response_sent boolean DEFAULT false,
  auto_response_id uuid REFERENCES outreach_emails(id),
  handled_by uuid REFERENCES auth.users(id),
  handled_at timestamptz,
  received_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- 6. DO NOT CONTACT LIST TABLE
CREATE TABLE IF NOT EXISTS dnc_list (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  reason text CHECK (reason IN ('unsubscribed', 'bounced', 'complaint', 'manual')),
  source text,
  added_by uuid REFERENCES auth.users(id),
  added_at timestamptz DEFAULT now(),
  notes text
);

-- 7. EMAIL DOMAIN HEALTH TABLE
CREATE TABLE IF NOT EXISTS email_domain_health (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  domain text UNIQUE NOT NULL,
  sent_count integer DEFAULT 0,
  delivered_count integer DEFAULT 0,
  opened_count integer DEFAULT 0,
  clicked_count integer DEFAULT 0,
  replied_count integer DEFAULT 0,
  bounced_count integer DEFAULT 0,
  complaint_count integer DEFAULT 0,
  reputation_score integer DEFAULT 100 CHECK (reputation_score >= 0 AND reputation_score <= 100),
  spf_status boolean DEFAULT false,
  dkim_status boolean DEFAULT false,
  dmarc_status boolean DEFAULT false,
  last_checked_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 8. OUTREACH ANALYTICS TABLE
CREATE TABLE IF NOT EXISTS outreach_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL,
  sequence_id uuid REFERENCES outreach_sequences(id),
  emails_sent integer DEFAULT 0,
  emails_delivered integer DEFAULT 0,
  emails_opened integer DEFAULT 0,
  emails_clicked integer DEFAULT 0,
  emails_replied integer DEFAULT 0,
  emails_bounced integer DEFAULT 0,
  calls_booked integer DEFAULT 0,
  revenue_generated numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(date, sequence_id)
);

-- ENABLE ROW LEVEL SECURITY
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE outreach_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE outreach_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE outreach_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE inbox_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE dnc_list ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_domain_health ENABLE ROW LEVEL SECURITY;
ALTER TABLE outreach_analytics ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES FOR LEADS
CREATE POLICY "Admins can view all leads"
  ON leads FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can insert leads"
  ON leads FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can update leads"
  ON leads FOR UPDATE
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

CREATE POLICY "Admins can delete leads"
  ON leads FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

-- RLS POLICIES FOR OUTREACH SEQUENCES
CREATE POLICY "Admins can manage outreach sequences"
  ON outreach_sequences FOR ALL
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

-- RLS POLICIES FOR OUTREACH CAMPAIGNS
CREATE POLICY "Admins can manage campaigns"
  ON outreach_campaigns FOR ALL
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

-- RLS POLICIES FOR OUTREACH EMAILS
CREATE POLICY "Admins can manage emails"
  ON outreach_emails FOR ALL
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

-- RLS POLICIES FOR INBOX MESSAGES
CREATE POLICY "Admins can manage inbox"
  ON inbox_messages FOR ALL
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

-- RLS POLICIES FOR DNC LIST
CREATE POLICY "Admins can manage dnc list"
  ON dnc_list FOR ALL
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

-- RLS POLICIES FOR EMAIL DOMAIN HEALTH
CREATE POLICY "Admins can view domain health"
  ON email_domain_health FOR ALL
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

-- RLS POLICIES FOR OUTREACH ANALYTICS
CREATE POLICY "Admins can view analytics"
  ON outreach_analytics FOR ALL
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

-- CREATE INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(contact_email);
CREATE INDEX IF NOT EXISTS idx_leads_assigned ON leads(assigned_to);
CREATE INDEX IF NOT EXISTS idx_campaigns_lead ON outreach_campaigns(lead_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON outreach_campaigns(status);
CREATE INDEX IF NOT EXISTS idx_emails_campaign ON outreach_emails(campaign_id);
CREATE INDEX IF NOT EXISTS idx_emails_status ON outreach_emails(status);
CREATE INDEX IF NOT EXISTS idx_inbox_lead ON inbox_messages(lead_id);
CREATE INDEX IF NOT EXISTS idx_inbox_intent ON inbox_messages(intent);
CREATE INDEX IF NOT EXISTS idx_dnc_email ON dnc_list(email);
CREATE INDEX IF NOT EXISTS idx_analytics_date ON outreach_analytics(date);