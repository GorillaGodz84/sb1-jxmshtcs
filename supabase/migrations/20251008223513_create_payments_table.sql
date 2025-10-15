/*
  # Create Payments Table

  1. New Tables
    - `payments`
      - `id` (uuid, primary key) - Unique payment identifier
      - `order_id` (text, unique) - PayPal order ID
      - `scan_mode` (text) - Type of scan purchased (scan, fullbreakdown, alphaedition)
      - `amount` (numeric) - Payment amount in USD
      - `status` (text) - Payment status (pending, completed, failed, refunded)
      - `payment_details` (jsonb) - Full PayPal payment response data
      - `customer_email` (text) - Customer email address
      - `created_at` (timestamptz) - Payment creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  2. Security
    - Enable RLS on `payments` table
    - Add policy for service role to manage payments
    - No public access to payment records for security

  3. Indexes
    - Index on `order_id` for fast lookups
    - Index on `created_at` for reporting queries
*/

CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id text UNIQUE NOT NULL,
  scan_mode text NOT NULL,
  amount numeric(10, 2) NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  payment_details jsonb,
  customer_email text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role can manage all payments"
  ON payments
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
