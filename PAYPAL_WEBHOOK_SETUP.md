# PayPal Webhook Configuration Guide

## Current Status

✅ **Webhook Function Deployed:** `paypal-webhook` is ACTIVE
❌ **Secrets Missing:** `PAYPAL_WEBHOOK_ID` and `PAYPAL_WEBHOOK_SECRET` need to be configured

## Webhook URL

Your webhook endpoint is available at:
```
https://lxbsjgjyvwtqlqghjafm.supabase.co/functions/v1/paypal-webhook
```

## Step 1: Configure Webhook in PayPal Dashboard

### For LIVE Mode (Production):
1. Go to [PayPal Developer Dashboard](https://developer.paypal.com/dashboard/)
2. Click on your app: **"Gorilla Godz App"** (the one with Client ID: `AUW-TNBS_huTGX6q...`)
3. Scroll down to **"Webhooks"** section
4. Click **"Add Webhook"**

### Webhook Configuration:
- **Webhook URL:** `https://lxbsjgjyvwtqlqghjafm.supabase.co/functions/v1/paypal-webhook`
- **Event types to subscribe to:**
  - ✅ `PAYMENT.CAPTURE.COMPLETED` - Payment successfully captured
  - ✅ `PAYMENT.CAPTURE.DENIED` - Payment denied
  - ✅ `PAYMENT.CAPTURE.DECLINED` - Payment declined
  - ✅ `PAYMENT.CAPTURE.REFUNDED` - Payment refunded
  - ✅ `CUSTOMER.DISPUTE.CREATED` - Chargeback/dispute opened
  - ✅ `CUSTOMER.DISPUTE.RESOLVED` - Dispute resolved

5. Click **"Save"**
6. PayPal will show you the **Webhook ID** (format: `WH-XXXXXXXXX`)

## Step 2: Get Your Webhook Secret

The webhook secret is your PayPal **Client Secret** from the same app.

1. In the same app page, find the **"Secret"** under your Client ID
2. Click **"Show"** to reveal it
3. Copy the entire secret key

## Step 3: Configure Supabase Edge Function Secrets

You need to set these as **Supabase secrets** (not in .env file):

### Option A: Using Supabase Dashboard (Recommended)
1. Go to [Supabase Dashboard](https://supabase.com/dashboard/project/lxbsjgjyvwtqlqghjafm)
2. Navigate to **Edge Functions** → **Secrets**
3. Add these secrets:

```bash
PAYPAL_WEBHOOK_ID=WH-XXXXXXXXX-XXXXXXXXX  # From PayPal webhook page
PAYPAL_WEBHOOK_SECRET=your-actual-client-secret  # From PayPal app credentials
```

### Option B: Using Supabase CLI (If installed)
```bash
supabase secrets set PAYPAL_WEBHOOK_ID=WH-XXXXXXXXX
supabase secrets set PAYPAL_WEBHOOK_SECRET=your-actual-client-secret
```

## Step 4: Verify Setup

### Test the Webhook Endpoint:
```bash
curl -X POST https://lxbsjgjyvwtqlqghjafm.supabase.co/functions/v1/paypal-webhook \
  -H "Content-Type: application/json" \
  -H "paypal-transmission-id: test-123" \
  -H "paypal-transmission-time: 2025-10-11T00:00:00Z" \
  -H "paypal-cert-url: https://api.paypal.com/cert" \
  -H "paypal-auth-algo: SHA256withRSA" \
  -H "paypal-transmission-sig: test-signature" \
  -d '{"event_type": "PAYMENT.CAPTURE.COMPLETED", "resource": {"id": "test"}}'
```

**Expected Response:**
- Status: 400 (if secrets not configured - signature validation fails)
- Status: 200 (if secrets configured - webhook processed)

### Verify in PayPal Dashboard:
1. After saving webhook, PayPal will send a test event
2. Check webhook status shows **"Active"** with a green checkmark
3. View webhook events log to see test event delivery

### Verify in Supabase:
1. Go to **Supabase Dashboard** → **Database** → **audit_logs** table
2. Look for entries with `action = 'paypal_webhook'`
3. Check metadata for webhook processing details

## What the Webhook Does

The webhook automatically handles:

### ✅ Payment Success (`PAYMENT.CAPTURE.COMPLETED`)
- Updates payment status to `completed`
- Records capture ID
- Payment is finalized

### ❌ Payment Failure (`PAYMENT.CAPTURE.DENIED/DECLINED`)
- Updates payment status to `failed`
- User can retry payment

### 💰 Refunds (`PAYMENT.CAPTURE.REFUNDED`)
- Updates payment status to `refunded`
- Records refund amount
- **Revokes scan access** (marks scan as `refunded`)
- Logs audit event
- Admin is notified

### ⚠️ Disputes (`CUSTOMER.DISPUTE.CREATED`)
- Updates payment status to `disputed`
- Records dispute ID and reason
- **Suspends scan access** (marks scan as `disputed`)
- Admin is alerted
- Creates audit trail

### ✅ Dispute Resolution (`CUSTOMER.DISPUTE.RESOLVED`)
- Updates based on outcome
- Restores or revokes access accordingly
- Final status recorded

## Security Features

✅ **Signature Verification:** Validates PayPal webhook signatures using HMAC-SHA256
✅ **Idempotency:** Prevents duplicate webhook processing
✅ **Audit Logging:** All webhook events logged in `audit_logs` table
✅ **Entitlement Management:** Automatic access revocation on refunds/disputes
✅ **Error Handling:** Returns 200 ACK even on errors to prevent retries

## Troubleshooting

### Webhook Not Receiving Events
1. Verify URL is correct in PayPal dashboard
2. Check webhook status is "Active"
3. Ensure function is deployed (you can check at: https://lxbsjgjyvwtqlqghjafm.supabase.co/functions/v1/paypal-webhook)

### Signature Verification Failing
1. Confirm `PAYPAL_WEBHOOK_ID` matches PayPal dashboard
2. Confirm `PAYPAL_WEBHOOK_SECRET` is your Client Secret (not Client ID)
3. Check webhook events in PayPal for error details

### Events Not Processing
1. Check Supabase Edge Functions logs: Dashboard → Edge Functions → paypal-webhook → Logs
2. Look for errors in `audit_logs` table
3. Verify database tables have proper RLS policies

### PayPal Returns 404
- Webhook function might not be deployed
- URL might be incorrect
- Check function status in Supabase Dashboard

## Testing Webhooks Locally

For local testing, you can use PayPal's webhook simulator:
1. Go to PayPal Developer Dashboard
2. Navigate to your webhook
3. Click "Simulate event"
4. Select event type and send

Or use the PayPal Webhook Simulator tool:
https://developer.paypal.com/dashboard/webhooks-simulator

## Current Configuration Status

- ✅ Webhook function deployed and active
- ✅ CORS configured correctly
- ✅ Database integration ready
- ✅ Audit logging configured
- ❌ **Action Required:** Set `PAYPAL_WEBHOOK_ID` secret
- ❌ **Action Required:** Set `PAYPAL_WEBHOOK_SECRET` secret

## Next Steps

1. Configure webhook in PayPal Dashboard (get Webhook ID)
2. Copy your Client Secret from PayPal app
3. Add both as Supabase secrets
4. Test webhook with PayPal simulator
5. Verify events appear in `audit_logs` table

Once configured, all payment lifecycle events will be automatically handled, including refunds, disputes, and chargebacks.
