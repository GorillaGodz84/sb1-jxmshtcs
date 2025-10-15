/*
  # Analytics Tracking System

  1. New Tables
    - `analytics_events`
      - `id` (uuid, primary key) - Unique event identifier
      - `event_type` (text) - Type of event (page_view, button_click, scan_start, upsell_view, etc.)
      - `event_name` (text) - Specific name of the event
      - `user_id` (uuid) - Reference to auth.users (nullable for anonymous)
      - `session_id` (text) - Browser session identifier
      - `metadata` (jsonb) - Additional event data (page, component, scan_mode, etc.)
      - `created_at` (timestamptz) - Event timestamp

  2. Security
    - Enable RLS on `analytics_events` table
    - Allow authenticated users to insert their own events
    - Allow service role to read all events
    - Admin users can read all events

  3. Indexes
    - Index on `event_type` for filtering
    - Index on `user_id` for user analytics
    - Index on `created_at` for time-based queries
*/

CREATE TABLE IF NOT EXISTS analytics_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  event_name text NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert their own events"
  ON analytics_events
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Service role can read all events"
  ON analytics_events
  FOR SELECT
  TO service_role
  USING (true);

CREATE POLICY "Admins can read all analytics"
  ON analytics_events
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_user_id ON analytics_events(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_session_id ON analytics_events(session_id);
