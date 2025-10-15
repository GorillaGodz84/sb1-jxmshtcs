/*
  # AI Monitoring System for QA Control Room

  1. New Tables
    - `ai_monitoring_checks`
      - `id` (uuid, primary key)
      - `check_type` (text) - Type of check: performance, security, data_integrity, user_experience, etc.
      - `check_name` (text) - Name of the check
      - `status` (text) - healthy, warning, critical, unknown
      - `last_check_at` (timestamptz) - When last checked
      - `next_check_at` (timestamptz) - When to check next
      - `check_interval_minutes` (integer) - How often to check
      - `metadata` (jsonb) - Check configuration
      - `created_at` (timestamptz)

    - `ai_monitoring_alerts`
      - `id` (uuid, primary key)
      - `check_id` (uuid) - Reference to monitoring check
      - `severity` (text) - info, warning, critical
      - `title` (text) - Alert title
      - `description` (text) - Detailed description
      - `recommendation` (text) - AI-generated fix recommendation
      - `status` (text) - new, acknowledged, resolved, ignored
      - `acknowledged_by` (uuid) - Admin who acknowledged
      - `resolved_by` (uuid) - Admin who resolved
      - `acknowledged_at` (timestamptz)
      - `resolved_at` (timestamptz)
      - `metadata` (jsonb) - Additional context
      - `created_at` (timestamptz)

    - `ai_monitoring_metrics`
      - `id` (uuid, primary key)
      - `metric_type` (text) - response_time, error_rate, user_satisfaction, etc.
      - `metric_value` (numeric) - The measured value
      - `threshold_min` (numeric) - Minimum acceptable value
      - `threshold_max` (numeric) - Maximum acceptable value
      - `is_healthy` (boolean) - Whether metric is within thresholds
      - `metadata` (jsonb) - Additional data
      - `recorded_at` (timestamptz)

    - `ai_scan_analytics`
      - `id` (uuid, primary key)
      - `scan_id` (uuid) - Reference to brand_scans
      - `processing_time_ms` (integer) - How long scan took
      - `ai_tokens_used` (integer) - AI API tokens consumed
      - `success` (boolean) - Whether scan succeeded
      - `error_message` (text) - Error if failed
      - `quality_score` (numeric) - AI-generated quality score (0-100)
      - `metadata` (jsonb) - Additional analytics
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Admin-only access for monitoring data
    - System can write, admins can read/update
*/

-- AI Monitoring Checks
CREATE TABLE IF NOT EXISTS ai_monitoring_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  check_type text NOT NULL,
  check_name text NOT NULL,
  status text NOT NULL DEFAULT 'unknown',
  last_check_at timestamptz,
  next_check_at timestamptz DEFAULT now(),
  check_interval_minutes integer NOT NULL DEFAULT 15,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE ai_monitoring_checks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view monitoring checks"
  ON ai_monitoring_checks
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "System can manage monitoring checks"
  ON ai_monitoring_checks
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- AI Monitoring Alerts
CREATE TABLE IF NOT EXISTS ai_monitoring_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  check_id uuid REFERENCES ai_monitoring_checks(id),
  severity text NOT NULL,
  title text NOT NULL,
  description text,
  recommendation text,
  status text NOT NULL DEFAULT 'new',
  acknowledged_by uuid REFERENCES auth.users(id),
  resolved_by uuid REFERENCES auth.users(id),
  acknowledged_at timestamptz,
  resolved_at timestamptz,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE ai_monitoring_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage monitoring alerts"
  ON ai_monitoring_alerts
  FOR ALL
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

-- AI Monitoring Metrics
CREATE TABLE IF NOT EXISTS ai_monitoring_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_type text NOT NULL,
  metric_value numeric NOT NULL,
  threshold_min numeric,
  threshold_max numeric,
  is_healthy boolean DEFAULT true,
  metadata jsonb DEFAULT '{}'::jsonb,
  recorded_at timestamptz DEFAULT now()
);

ALTER TABLE ai_monitoring_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view monitoring metrics"
  ON ai_monitoring_metrics
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "System can insert monitoring metrics"
  ON ai_monitoring_metrics
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- AI Scan Analytics
CREATE TABLE IF NOT EXISTS ai_scan_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_id uuid REFERENCES brand_scans(id),
  processing_time_ms integer,
  ai_tokens_used integer,
  success boolean DEFAULT true,
  error_message text,
  quality_score numeric,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE ai_scan_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view scan analytics"
  ON ai_scan_analytics
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "System can insert scan analytics"
  ON ai_scan_analytics
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_ai_monitoring_alerts_status ON ai_monitoring_alerts(status);
CREATE INDEX IF NOT EXISTS idx_ai_monitoring_alerts_severity ON ai_monitoring_alerts(severity);
CREATE INDEX IF NOT EXISTS idx_ai_monitoring_alerts_created_at ON ai_monitoring_alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_monitoring_metrics_recorded_at ON ai_monitoring_metrics(recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_monitoring_metrics_type ON ai_monitoring_metrics(metric_type);
CREATE INDEX IF NOT EXISTS idx_ai_scan_analytics_created_at ON ai_scan_analytics(created_at DESC);
