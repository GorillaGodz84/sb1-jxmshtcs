/*
  # QA Control Room - Task & Issue Tracking System

  1. New Tables
    - `qa_tasks`
      - `id` (uuid, primary key)
      - `title` (text) - Task title
      - `description` (text) - Detailed description
      - `category` (text) - Type: feature, bug, security, performance, etc.
      - `priority` (text) - critical, high, medium, low
      - `status` (text) - pending, in_progress, completed, blocked
      - `assigned_to` (uuid) - Admin user
      - `created_by` (uuid) - Admin user
      - `due_date` (timestamptz)
      - `completed_at` (timestamptz)
      - `metadata` (jsonb) - Additional data
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `qa_issues`
      - `id` (uuid, primary key)
      - `title` (text) - Issue title
      - `description` (text) - Detailed description
      - `severity` (text) - critical, high, medium, low
      - `category` (text) - security, data, performance, ux, etc.
      - `status` (text) - open, investigating, resolved, wont_fix
      - `reported_by` (uuid) - Admin user
      - `resolved_by` (uuid) - Admin user
      - `resolved_at` (timestamptz)
      - `metadata` (jsonb) - Additional data
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `qa_milestones`
      - `id` (uuid, primary key)
      - `title` (text) - Milestone title
      - `description` (text) - Description
      - `target_date` (timestamptz)
      - `completed_at` (timestamptz)
      - `status` (text) - active, completed, cancelled
      - `metadata` (jsonb) - Progress tracking
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Admin-only access policies for all operations
*/

-- QA Tasks Table
CREATE TABLE IF NOT EXISTS qa_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  category text NOT NULL DEFAULT 'feature',
  priority text NOT NULL DEFAULT 'medium',
  status text NOT NULL DEFAULT 'pending',
  assigned_to uuid REFERENCES auth.users(id),
  created_by uuid REFERENCES auth.users(id),
  due_date timestamptz,
  completed_at timestamptz,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE qa_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage QA tasks"
  ON qa_tasks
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

-- QA Issues Table
CREATE TABLE IF NOT EXISTS qa_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  severity text NOT NULL DEFAULT 'medium',
  category text NOT NULL DEFAULT 'general',
  status text NOT NULL DEFAULT 'open',
  reported_by uuid REFERENCES auth.users(id),
  resolved_by uuid REFERENCES auth.users(id),
  resolved_at timestamptz,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE qa_issues ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage QA issues"
  ON qa_issues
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

-- QA Milestones Table
CREATE TABLE IF NOT EXISTS qa_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  target_date timestamptz,
  completed_at timestamptz,
  status text NOT NULL DEFAULT 'active',
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE qa_milestones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage QA milestones"
  ON qa_milestones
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

-- Update timestamp trigger
CREATE OR REPLACE FUNCTION update_qa_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_qa_tasks_updated_at
  BEFORE UPDATE ON qa_tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_qa_updated_at();

CREATE TRIGGER update_qa_issues_updated_at
  BEFORE UPDATE ON qa_issues
  FOR EACH ROW
  EXECUTE FUNCTION update_qa_updated_at();
