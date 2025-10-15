# Email Integration Guide - Production Email Sending

## Overview

Client Scrubbing module now supports **production email sending** via Resend API. This replaces the previous simulation-only approach.

---

## Quick Setup (5 Minutes)

### 1. Get Resend API Key

**Free Tier:** 100 emails/day, 3,000 emails/month

1. Visit: https://resend.com/signup
2. Verify your email
3. Go to: https://resend.com/api-keys
4. Create API key
5. Copy the key (starts with `re_`)

---

### 2. Configure Supabase Secret

1. Open Supabase Dashboard
2. Navigate to: **Edge Functions > Secrets**
3. Add new secret:
   - **Name:** `RESEND_API_KEY`
   - **Value:** `re_your_api_key_here`
4. Save

---

### 3. Deploy Edge Function

```bash
# The function is already created at:
# supabase/functions/send-outreach-email/index.ts

# Deploy it (if not already deployed):
# This happens automatically when you push to your Supabase project
```

---

## Email Sending Features

### ✅ What's Implemented

1. **Real Email Sending via Resend API**
   - Professional HTML templates
   - Responsive design
   - Unsubscribe links
   - Brand styling

2. **Email Templates**
   - Initial Outreach
   - Follow-Up
   - Value Proposition
   - Breakup Email

3. **Status Tracking**
   - `queued` - Email created, waiting to send
   - `sending` - Currently being sent
   - `sent` - Successfully sent via Resend
   - `delivered` - Confirmed delivery
   - `failed` - Send failed (check error_message)
   - `opened`, `clicked`, `replied` - Engagement tracking

4. **Error Handling**
   - Failed sends are logged with error messages
   - Automatic retry logic can be added
   - Rate limiting (50 emails/min per user)

5. **Security**
   - Rate limiting on API endpoint
   - Authentication required
   - Error messages stored securely

---

## Usage in Code

### Send Email with Template

```typescript
import { outreachService, generateEmailBody } from './services/outreachService';

// Generate email body using template
const emailBody = generateEmailBody('outreach', {
  recipientName: 'John',
  brandName: 'Acme Corp',
  senderName: 'Sarah from Alpha Brand AI',
  ctaUrl: 'https://calendly.com/alphabrandai/call',
  ctaText: 'Schedule a Call'
});

// Send email
const email = await outreachService.sendEmail({
  campaign_id: 'campaign_123',
  lead_id: 'lead_456',
  sequence_id: 'seq_789',
  touch_number: 1,
  to_email: 'john@acmecorp.com',
  from_email: 'outreach@alphabrandai.com',
  subject: 'Quick question about Acme Corp',
  body: emailBody
});
```

### Check Email Status

```typescript
const emails = await outreachService.getEmails({
  campaign_id: 'campaign_123',
  status: 'failed'
});

console.log('Failed emails:', emails);
```

---

## Email Templates

### 1. Initial Outreach
**Template:** `outreach`
**Use Case:** First contact with a lead

```typescript
generateEmailBody('outreach', {
  recipientName: 'Sarah',
  companyName: 'TechStart Inc',
  senderName: 'Mike from Alpha Brand AI',
  ctaUrl: 'https://alphabrandai.com/schedule',
  ctaText: 'Book a Free Consultation'
});
```

---

### 2. Follow-Up
**Template:** `followUp`
**Use Case:** Second touch, 3-5 days after initial

```typescript
generateEmailBody('followUp', {
  recipientName: 'Sarah',
  brandName: 'TechStart',
  senderName: 'Mike from Alpha Brand AI',
  ctaUrl: 'https://alphabrandai.com/schedule',
  ctaText: 'Schedule a Quick Call'
});
```

---

### 3. Value Proposition
**Template:** `value`
**Use Case:** Third touch with specific value

```typescript
generateEmailBody('value', {
  recipientName: 'Sarah',
  brandName: 'TechStart',
  senderName: 'Mike from Alpha Brand AI',
  ctaUrl: 'https://alphabrandai.com/analysis',
  ctaText: 'Get Your Free Analysis'
});
```

---

### 4. Breakup Email
**Template:** `breakup`
**Use Case:** Final touch, 10-14 days after initial

```typescript
generateEmailBody('breakup', {
  recipientName: 'Sarah',
  brandName: 'TechStart',
  senderName: 'Mike from Alpha Brand AI'
});
```

---

## Custom Email Content

You can also provide custom messages:

```typescript
generateEmailBody('outreach', {
  recipientName: 'Sarah',
  customMessage: `
    <p>I saw your recent product launch and was impressed by the execution.</p>

    <p>I specialize in helping tech startups like yours optimize their brand positioning for rapid growth.</p>

    <div class="highlight">
      <strong>Quick wins I've identified for TechStart:</strong>
      <ul>
        <li>Homepage messaging could be 3x clearer</li>
        <li>Competitor analysis shows untapped opportunity</li>
        <li>Your pricing page needs a conversion boost</li>
      </ul>
    </div>

    <p>Want me to share the full breakdown?</p>
  `
});
```

---

## Domain Configuration (Important!)

### Resend Domain Setup

For production sending, you need to verify your domain:

1. **Add Your Domain in Resend**
   - Go to: https://resend.com/domains
   - Click "Add Domain"
   - Enter: `alphabrandai.com` (or your domain)

2. **Add DNS Records**
   - Copy the provided DNS records
   - Add to your domain's DNS settings:
     - SPF record
     - DKIM record
     - DMARC record

3. **Verify Domain**
   - Wait 5-10 minutes for DNS propagation
   - Click "Verify" in Resend dashboard
   - Status should show "Verified"

4. **Update From Email**
   - Change `from_email` from `outreach@alphabrandai.com`
   - To your verified domain email

**Without domain verification:**
- Emails will be sent from `onboarding@resend.dev`
- Lower deliverability
- Not recommended for production

---

## Rate Limits

### Resend Free Tier
- **100 emails/day**
- **3,000 emails/month**
- Good for initial testing and small campaigns

### Resend Paid Tier ($20/mo)
- **50,000 emails/month**
- **Unlimited domains**
- Better for production scale

### API Rate Limiting
- Edge function enforces: **50 requests/min per user**
- Prevents abuse
- Returns 429 status if exceeded

---

## Monitoring & Debugging

### Check Email Status

```typescript
// Get all emails for a campaign
const campaignEmails = await outreachService.getEmails({
  campaign_id: 'campaign_id_here'
});

// Filter by status
const failedEmails = await outreachService.getEmails({
  status: 'failed'
});

// Get specific lead's emails
const leadEmails = await outreachService.getEmails({
  lead_id: 'lead_id_here'
});
```

### Check Supabase Logs

1. Supabase Dashboard
2. Edge Functions > Logs
3. Filter by: `send-outreach-email`
4. Look for errors or failed sends

### Common Issues

**"RESEND_API_KEY not configured"**
- Solution: Add API key to Supabase Edge Function secrets

**"Failed to send email: 403"**
- Solution: Verify your domain in Resend
- Or use onboarding@resend.dev for testing

**"Rate limit exceeded"**
- Solution: Wait 60 seconds or upgrade plan
- Current limit: 50 emails/min

**Emails going to spam**
- Solution: Verify domain with proper SPF/DKIM/DMARC
- Use authenticated sending domain
- Avoid spam trigger words

---

## Database Schema

### outreach_emails Table

```sql
CREATE TABLE outreach_emails (
  id uuid PRIMARY KEY,
  campaign_id uuid REFERENCES outreach_campaigns(id),
  lead_id uuid REFERENCES outreach_leads(id),
  sequence_id uuid REFERENCES outreach_sequences(id),
  touch_number int,
  subject text NOT NULL,
  body text,
  from_email text NOT NULL,
  to_email text NOT NULL,
  status text CHECK (status IN (
    'draft', 'queued', 'sending', 'sent', 'delivered',
    'opened', 'clicked', 'replied', 'bounced', 'failed', 'unsubscribed'
  )),
  sent_at timestamptz,
  error_message text,
  created_at timestamptz DEFAULT now()
);
```

---

## Testing

### Test Email Sending

```typescript
// Send test email to yourself
const testEmail = await outreachService.sendEmail({
  campaign_id: 'test_campaign',
  lead_id: 'test_lead',
  sequence_id: 'test_sequence',
  touch_number: 1,
  to_email: 'your-email@example.com',
  from_email: 'test@alphabrandai.com',
  subject: 'Test Email from Alpha Brand AI',
  body: generateEmailBody('outreach', {
    recipientName: 'Test User',
    senderName: 'Test Sender'
  })
});

// Check status after 5 seconds
setTimeout(async () => {
  const { data } = await supabase
    .from('outreach_emails')
    .select('status, error_message')
    .eq('id', testEmail.id)
    .single();

  console.log('Email status:', data);
}, 5000);
```

---

## Production Checklist

- [ ] Resend account created
- [ ] API key added to Supabase secrets
- [ ] Domain verified in Resend
- [ ] DNS records (SPF, DKIM, DMARC) configured
- [ ] Test email sent successfully
- [ ] From email uses verified domain
- [ ] Rate limits understood
- [ ] Monitoring configured
- [ ] Templates customized for brand voice

---

## Cost Estimation

### Resend Pricing

| Plan | Price | Emails/Month | Best For |
|------|-------|--------------|----------|
| **Free** | $0 | 3,000 | Testing & small campaigns |
| **Pro** | $20/mo | 50,000 | Production (most users) |
| **Business** | $85/mo | 200,000 | High volume |

### Recommendations

- **Start:** Free tier for testing
- **Production:** Pro ($20/mo) once validated
- **Scale:** Business tier at 40k+ emails/month

---

## Alternative Email Services

If Resend doesn't fit your needs:

### SendGrid
- **Free:** 100 emails/day
- **Paid:** $19.95/mo for 50k emails
- **Pros:** More features, webhooks
- **Cons:** More complex setup

### AWS SES
- **Cost:** $0.10 per 1,000 emails
- **Pros:** Cheapest at scale
- **Cons:** Requires AWS account, more technical

### Mailgun
- **Free:** 5,000 emails/month (3 months)
- **Paid:** $35/mo for 50k emails
- **Pros:** Powerful API
- **Cons:** More expensive

---

## Support

### Resend Documentation
- API Docs: https://resend.com/docs
- Domain Setup: https://resend.com/docs/dashboard/domains/introduction

### Need Help?
1. Check Supabase Edge Function logs
2. Verify API key is correctly set
3. Test with your own email first
4. Check Resend dashboard for delivery status

---

## Migration Notes

### Old Simulation System
The previous email system used `setTimeout` to simulate sending. This has been completely replaced.

### What Changed
- ✅ Real email sending via Resend API
- ✅ Professional HTML templates
- ✅ Error tracking with messages
- ✅ Rate limiting
- ✅ Status: `sending` state added
- ✅ Production-ready

### Backward Compatibility
- Old code still works
- Just add RESEND_API_KEY to activate real sending
- Without key, falls back to error message

---

*Last Updated: October 11, 2025*
*Version: 2.0 - Production Email System*
