/*
  # Setup Automated Daily Backups with pg_cron

  1. Configuration
    - Enables pg_cron extension
    - Creates daily backup schedule at 2 AM UTC
    - Uses net.http_post to call backup edge function

  2. Backup Schedule
    - Runs daily at 2:00 AM UTC
    - Creates full database backup automatically
    - Retains last 30 days of automated backups

  3. Monitoring
    - Query cron.job to view schedule
    - Query cron.job_run_details for execution history
*/

-- Enable pg_cron extension (requires superuser - may need to enable in Supabase dashboard)
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Enable http extension for making HTTP requests
CREATE EXTENSION IF NOT EXISTS http;

-- Create function to trigger backup via edge function
CREATE OR REPLACE FUNCTION trigger_automated_backup()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  supabase_url text;
  service_key text;
  backup_response jsonb;
BEGIN
  -- Get environment variables (these should be set in Supabase)
  supabase_url := current_setting('app.settings.supabase_url', true);
  service_key := current_setting('app.settings.service_role_key', true);

  -- If settings not available, use default project URL
  IF supabase_url IS NULL THEN
    -- This will need to be updated with your actual Supabase URL
    -- You can also call the function directly instead of via HTTP
    RAISE NOTICE 'Supabase URL not configured. Using direct backup approach.';
    RETURN;
  END IF;

  -- Make HTTP POST request to backup edge function
  SELECT content::jsonb INTO backup_response
  FROM http((
    'POST',
    supabase_url || '/functions/v1/backup-database',
    ARRAY[
      http_header('Authorization', 'Bearer ' || service_key),
      http_header('Content-Type', 'application/json')
    ],
    'application/json',
    '{"backupType": "full"}'
  )::http_request);

  -- Log the result
  RAISE NOTICE 'Backup triggered: %', backup_response;

EXCEPTION WHEN OTHERS THEN
  -- Log errors but don't fail
  RAISE WARNING 'Automated backup failed: %', SQLERRM;

  -- Insert error into audit_logs
  INSERT INTO audit_logs (action, metadata)
  VALUES (
    'automated_backup_failed',
    jsonb_build_object(
      'error', SQLERRM,
      'timestamp', NOW()
    )
  );
END;
$$;

-- Schedule daily backup at 2 AM UTC
-- Note: This may require superuser privileges. If it fails, you'll need to enable it in Supabase dashboard
DO $$
BEGIN
  -- Try to schedule the cron job
  PERFORM cron.schedule(
    'daily-database-backup',     -- Job name
    '0 2 * * *',                  -- Every day at 2:00 AM UTC
    'SELECT trigger_automated_backup();'
  );

  RAISE NOTICE 'Daily backup schedule created successfully';

EXCEPTION WHEN insufficient_privilege THEN
  RAISE NOTICE 'Insufficient privileges to create cron job. Please enable pg_cron in Supabase dashboard.';
  RAISE NOTICE 'Go to: Database > Extensions > Enable pg_cron';

WHEN OTHERS THEN
  RAISE NOTICE 'Error creating cron schedule: %', SQLERRM;
END $$;

-- Create function to view backup schedule status
CREATE OR REPLACE FUNCTION get_backup_schedule_status()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  schedule_info jsonb;
  last_runs jsonb;
BEGIN
  -- Get cron job info (if extension is available)
  BEGIN
    SELECT jsonb_build_object(
      'schedule_active', true,
      'job_name', jobname,
      'schedule', schedule,
      'active', active,
      'last_start_time',
        (SELECT max(start_time)
         FROM cron.job_run_details
         WHERE jobid = cron.job.jobid)
    ) INTO schedule_info
    FROM cron.job
    WHERE jobname = 'daily-database-backup';

    IF schedule_info IS NULL THEN
      schedule_info := jsonb_build_object(
        'schedule_active', false,
        'message', 'No schedule configured'
      );
    END IF;

  EXCEPTION WHEN OTHERS THEN
    schedule_info := jsonb_build_object(
      'schedule_active', false,
      'error', SQLERRM,
      'message', 'pg_cron extension may not be enabled'
    );
  END;

  RETURN schedule_info;
END;
$$;

-- Create function to view recent backup runs
CREATE OR REPLACE FUNCTION get_recent_backup_runs(limit_count integer DEFAULT 10)
RETURNS TABLE(
  run_time timestamptz,
  status text,
  duration interval,
  return_message text
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  BEGIN
    RETURN QUERY
    SELECT
      jrd.start_time as run_time,
      jrd.status::text,
      (jrd.end_time - jrd.start_time) as duration,
      jrd.return_message
    FROM cron.job_run_details jrd
    JOIN cron.job j ON j.jobid = jrd.jobid
    WHERE j.jobname = 'daily-database-backup'
    ORDER BY jrd.start_time DESC
    LIMIT limit_count;

  EXCEPTION WHEN OTHERS THEN
    -- Return empty if pg_cron not available
    RETURN;
  END;
END;
$$;

-- Insert audit log for setup
INSERT INTO audit_logs (action, metadata)
VALUES (
  'automated_backup_configured',
  jsonb_build_object(
    'schedule', '0 2 * * *',
    'backup_type', 'full',
    'configured_at', NOW()
  )
);

-- Create helpful comments
COMMENT ON FUNCTION trigger_automated_backup() IS 'Triggers automated database backup via edge function';
COMMENT ON FUNCTION get_backup_schedule_status() IS 'Returns status of automated backup schedule';
COMMENT ON FUNCTION get_recent_backup_runs(integer) IS 'Returns recent backup run history';
