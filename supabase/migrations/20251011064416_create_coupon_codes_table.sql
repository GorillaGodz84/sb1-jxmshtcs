/*
  # Create Coupon Codes System

  1. New Tables
    - `coupon_codes`
      - `id` (uuid, primary key)
      - `code` (text, unique) - The coupon code string (e.g., "SAVE20")
      - `description` (text) - Internal description of the coupon
      - `discount_type` (text) - Either "percentage" or "fixed"
      - `discount_value` (decimal) - The discount amount (20 for 20% or 10 for $10 off)
      - `applies_to` (text[]) - Array of scan modes it applies to (e.g., ["scan", "fullbreakdown"])
      - `max_uses` (integer) - Maximum number of times this code can be used (null for unlimited)
      - `times_used` (integer, default 0) - Current usage count
      - `valid_from` (timestamptz) - When the coupon becomes active
      - `valid_until` (timestamptz, nullable) - When the coupon expires (null for no expiration)
      - `is_active` (boolean, default true) - Whether the coupon is currently active
      - `created_by` (uuid, foreign key to user_profiles) - Admin who created the coupon
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `coupon_usage`
      - `id` (uuid, primary key)
      - `coupon_id` (uuid, foreign key to coupon_codes)
      - `user_id` (uuid, foreign key to auth.users, nullable for guest usage)
      - `order_id` (text) - PayPal order ID
      - `original_amount` (decimal)
      - `discount_amount` (decimal)
      - `final_amount` (decimal)
      - `scan_mode` (text)
      - `used_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Admins can create, read, update, delete coupons
    - Users can read active coupons (for validation)
    - Coupon usage is tracked for all users

  3. Indexes
    - Index on code for fast lookups
    - Index on valid dates and is_active for filtering
    - Index on user_id in coupon_usage for tracking user-specific usage
*/

CREATE TABLE IF NOT EXISTS coupon_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  description text NOT NULL,
  discount_type text NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value decimal NOT NULL CHECK (discount_value > 0),
  applies_to text[] NOT NULL DEFAULT '{}',
  max_uses integer,
  times_used integer NOT NULL DEFAULT 0,
  valid_from timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES user_profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS coupon_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id uuid REFERENCES coupon_codes(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id),
  order_id text NOT NULL,
  original_amount decimal NOT NULL,
  discount_amount decimal NOT NULL,
  final_amount decimal NOT NULL,
  scan_mode text NOT NULL,
  used_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_coupon_codes_code ON coupon_codes(code);
CREATE INDEX IF NOT EXISTS idx_coupon_codes_active ON coupon_codes(is_active, valid_from, valid_until);
CREATE INDEX IF NOT EXISTS idx_coupon_usage_user ON coupon_usage(user_id);
CREATE INDEX IF NOT EXISTS idx_coupon_usage_coupon ON coupon_usage(coupon_id);

ALTER TABLE coupon_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupon_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage all coupons"
  ON coupon_codes FOR ALL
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

CREATE POLICY "Users can view active valid coupons"
  ON coupon_codes FOR SELECT
  TO authenticated
  USING (
    is_active = true
    AND valid_from <= now()
    AND (valid_until IS NULL OR valid_until >= now())
  );

CREATE POLICY "Admins can view all coupon usage"
  ON coupon_usage FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Users can view their own coupon usage"
  ON coupon_usage FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert coupon usage"
  ON coupon_usage FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE OR REPLACE FUNCTION update_coupon_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_coupon_codes_updated_at
  BEFORE UPDATE ON coupon_codes
  FOR EACH ROW
  EXECUTE FUNCTION update_coupon_updated_at();