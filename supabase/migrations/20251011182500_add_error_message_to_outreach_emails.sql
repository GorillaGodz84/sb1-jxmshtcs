/*
  # Add Error Message Column to Outreach Emails

  1. Changes
    - Add `error_message` column to `outreach_emails` table for tracking email sending failures
    - Add `sending` status to the existing check constraint for email statuses

  2. Purpose
    - Track detailed error messages when emails fail to send
    - Support production email sending with proper error handling
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'outreach_emails' AND column_name = 'error_message'
  ) THEN
    ALTER TABLE outreach_emails ADD COLUMN error_message text;
  END IF;
END $$;

ALTER TABLE outreach_emails
DROP CONSTRAINT IF EXISTS outreach_emails_status_check;

ALTER TABLE outreach_emails
ADD CONSTRAINT outreach_emails_status_check
CHECK (status IN ('draft', 'queued', 'sending', 'sent', 'delivered', 'opened', 'clicked', 'replied', 'bounced', 'failed', 'unsubscribed'));
