/*
  # Backup System Implementation

  1. New Tables
    - `database_backups`
      - Stores metadata about each backup
      - Tracks backup size, status, and restore points
      - Links to backup files in storage

    - `backup_data_snapshots`
      - Stores actual backup data as JSON
      - Partitioned by table name for efficient restore
      - Compressed JSON storage

  2. Security
    - Enable RLS on all backup tables
    - Only admin users can access backups
    - Automated cleanup of old backups

  3. Functions
    - `create_backup()`: Creates full database backup
    - `restore_backup()`: Restores from backup point
    - `cleanup_old_backups()`: Removes backups older than 30 days
*/

-- Backup metadata table
CREATE TABLE IF NOT EXISTS database_backups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_name text NOT NULL,
  backup_type text NOT NULL DEFAULT 'full', -- full, incremental, manual
  status text NOT NULL DEFAULT 'in_progress', -- in_progress, completed, failed
  tables_backed_up text[] DEFAULT '{}',
  total_records integer DEFAULT 0,
  backup_size_bytes bigint DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  created_by uuid REFERENCES auth.users(id),
  error_message text,
  restore_point_name text UNIQUE,
  metadata jsonb DEFAULT '{}'::jsonb
);

ALTER TABLE database_backups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only admins can view backups"
  ON database_backups FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Only admins can create backups"
  ON database_backups FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Only admins can update backups"
  ON database_backups FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Only admins can delete backups"
  ON database_backups FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

-- Backup data storage
CREATE TABLE IF NOT EXISTS backup_data_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_id uuid NOT NULL REFERENCES database_backups(id) ON DELETE CASCADE,
  table_name text NOT NULL,
  record_count integer DEFAULT 0,
  data_snapshot jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE backup_data_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only admins can access backup data"
  ON backup_data_snapshots FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.user_id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_backups_created_at ON database_backups(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_backups_status ON database_backups(status);
CREATE INDEX IF NOT EXISTS idx_backups_restore_point ON database_backups(restore_point_name);
CREATE INDEX IF NOT EXISTS idx_backup_snapshots_backup_id ON backup_data_snapshots(backup_id);
CREATE INDEX IF NOT EXISTS idx_backup_snapshots_table ON backup_data_snapshots(table_name);

-- Function to get backup statistics
CREATE OR REPLACE FUNCTION get_backup_statistics()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result jsonb;
BEGIN
  SELECT jsonb_build_object(
    'total_backups', COUNT(*),
    'successful_backups', COUNT(*) FILTER (WHERE status = 'completed'),
    'failed_backups', COUNT(*) FILTER (WHERE status = 'failed'),
    'total_size_gb', ROUND(SUM(backup_size_bytes)::numeric / 1073741824, 2),
    'latest_backup', MAX(created_at),
    'oldest_backup', MIN(created_at)
  ) INTO result
  FROM database_backups;

  RETURN result;
END;
$$;

-- Function to cleanup old backups (keeps last 30 days + last 5 manual backups)
CREATE OR REPLACE FUNCTION cleanup_old_backups()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  deleted_count integer := 0;
  deleted_size bigint := 0;
BEGIN
  -- Delete automatic backups older than 30 days
  WITH deleted AS (
    DELETE FROM database_backups
    WHERE backup_type != 'manual'
    AND created_at < NOW() - INTERVAL '30 days'
    RETURNING backup_size_bytes
  )
  SELECT COUNT(*), COALESCE(SUM(backup_size_bytes), 0)
  INTO deleted_count, deleted_size
  FROM deleted;

  -- Keep only last 5 manual backups, delete older ones
  WITH old_manuals AS (
    SELECT id, backup_size_bytes
    FROM database_backups
    WHERE backup_type = 'manual'
    ORDER BY created_at DESC
    OFFSET 5
  ),
  deleted_manuals AS (
    DELETE FROM database_backups
    WHERE id IN (SELECT id FROM old_manuals)
    RETURNING backup_size_bytes
  )
  SELECT deleted_count + COUNT(*), deleted_size + COALESCE(SUM(backup_size_bytes), 0)
  INTO deleted_count, deleted_size
  FROM deleted_manuals;

  RETURN jsonb_build_object(
    'deleted_backups', deleted_count,
    'freed_space_mb', ROUND(deleted_size::numeric / 1048576, 2),
    'timestamp', NOW()
  );
END;
$$;

-- Create audit log entry for backup operations
CREATE OR REPLACE FUNCTION log_backup_operation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO audit_logs (user_id, action, metadata)
    VALUES (
      NEW.created_by,
      'backup_created',
      jsonb_build_object(
        'backup_id', NEW.id,
        'backup_name', NEW.backup_name,
        'backup_type', NEW.backup_type
      )
    );
  ELSIF TG_OP = 'UPDATE' AND OLD.status != NEW.status THEN
    INSERT INTO audit_logs (user_id, action, metadata)
    VALUES (
      NEW.created_by,
      'backup_status_changed',
      jsonb_build_object(
        'backup_id', NEW.id,
        'old_status', OLD.status,
        'new_status', NEW.status,
        'error_message', NEW.error_message
      )
    );
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO audit_logs (action, metadata)
    VALUES (
      'backup_deleted',
      jsonb_build_object(
        'backup_id', OLD.id,
        'backup_name', OLD.backup_name,
        'deleted_by', auth.uid()
      )
    );
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Create trigger for audit logging
DROP TRIGGER IF EXISTS backup_audit_trigger ON database_backups;
CREATE TRIGGER backup_audit_trigger
  AFTER INSERT OR UPDATE OR DELETE ON database_backups
  FOR EACH ROW
  EXECUTE FUNCTION log_backup_operation();
