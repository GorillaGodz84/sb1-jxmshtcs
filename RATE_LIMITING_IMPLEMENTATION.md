# Rate Limiting Implementation

## Overview

Comprehensive rate limiting has been implemented across all API endpoints and edge functions to prevent abuse and ensure fair resource allocation.

## Edge Functions Rate Limits

All 6 edge functions now have rate limiting protection:

### 1. **analyze-with-gemini**
- **Limit**: 20 requests per minute per user/IP
- **Window**: 60 seconds
- **Purpose**: Prevent AI API abuse

### 2. **send-outreach-email**
- **Limit**: 50 requests per minute per user/IP
- **Window**: 60 seconds
- **Purpose**: Prevent email spam

### 3. **scrape-instagram-profile**
- **Limit**: 10 requests per minute per IP
- **Window**: 60 seconds
- **Purpose**: Prevent scraping abuse

### 4. **create-paypal-order**
- **Limit**: 30 requests per minute per user/IP
- **Window**: 60 seconds
- **Purpose**: Prevent payment fraud

### 5. **capture-paypal-order**
- **Limit**: 30 requests per minute per user/IP
- **Window**: 60 seconds
- **Purpose**: Prevent payment manipulation

### 6. **paypal-webhook**
- **Limit**: 100 requests per minute per IP
- **Window**: 60 seconds
- **Purpose**: Handle high-volume webhook events

## Client-Side Rate Limits

Rate limiting is also enforced on the client side for additional protection:

### Rate Limit Configuration

```typescript
SCAN_CREATION: 10 per minute
AI_ANALYSIS: 20 per minute
PAYMENT_CREATION: 5 per minute
EMAIL_SEND: 10 per minute
SOCIAL_SCAN: 5 per 5 minutes
PROFILE_UPDATE: 20 per minute
EXPORT_PDF: 10 per minute
EXPORT_CSV: 10 per minute
```

## Features

### 1. **Memory-Based Storage**
- In-memory Map storage for fast lookups
- Automatic cleanup of expired records every 60 seconds
- No database overhead

### 2. **Standard Headers**
All rate-limited endpoints return standard headers:
```
X-RateLimit-Limit: Maximum requests allowed
X-RateLimit-Remaining: Requests remaining in window
X-RateLimit-Reset: ISO timestamp when limit resets
Retry-After: Seconds until retry (when blocked)
```

### 3. **Identifier Strategy**
- **Authenticated users**: Uses first 16 chars of auth token
- **Anonymous users**: Uses IP address (x-forwarded-for, x-real-ip)
- **Webhooks**: Special handling for high-volume events

### 4. **Error Responses**
When rate limit exceeded:
```json
{
  "error": "Rate limit exceeded",
  "retryAfter": 45,
  "resetAt": "2025-10-11T12:30:00.000Z"
}
```
HTTP Status: `429 Too Many Requests`

## Implementation Details

### Edge Function Middleware

```typescript
import { checkRateLimit } from '../_shared/rateLimit.ts';

const rateLimit = checkRateLimit(identifier, maxRequests, windowMs);

if (!rateLimit.allowed) {
  return new Response(
    JSON.stringify({
      error: 'Rate limit exceeded',
      retryAfter: Math.ceil((rateLimit.resetAt - Date.now()) / 1000),
    }),
    {
      status: 429,
      headers: {
        'X-RateLimit-Limit': maxRequests.toString(),
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': new Date(rateLimit.resetAt).toISOString(),
      },
    }
  );
}
```

### Client-Side Service

```typescript
import { rateLimitService, RateLimits } from './rateLimitService';

const rateLimit = rateLimitService.checkLimit(
  RateLimits.SCAN_CREATION.key,
  RateLimits.SCAN_CREATION.max,
  RateLimits.SCAN_CREATION.window
);

if (!rateLimit.allowed) {
  throw new Error(`Rate limit exceeded. Try again at ${new Date(rateLimit.resetAt).toLocaleTimeString()}`);
}
```

## Security Benefits

1. **DDoS Protection**: Prevents overwhelming the server with requests
2. **API Cost Control**: Limits expensive AI and email API calls
3. **Fair Usage**: Ensures all users get equitable access
4. **Bot Prevention**: Makes automated abuse more difficult
5. **Resource Management**: Prevents server resource exhaustion

## Testing Rate Limits

### Test 429 Response
```bash
# Spam requests to trigger rate limit
for i in {1..25}; do
  curl -X POST https://your-project.supabase.co/functions/v1/analyze-with-gemini \
    -H "Authorization: Bearer YOUR_KEY" \
    -H "Content-Type: application/json" \
    -d '{"prompt": "test"}'
done
```

### Monitor Headers
```bash
curl -i https://your-project.supabase.co/functions/v1/analyze-with-gemini \
  -H "Authorization: Bearer YOUR_KEY" | grep X-RateLimit
```

## Future Enhancements

### Database-Backed Storage (Optional)
For distributed systems, consider migrating to Supabase storage:

```sql
CREATE TABLE rate_limits (
  identifier text PRIMARY KEY,
  count integer NOT NULL,
  reset_at timestamptz NOT NULL
);

CREATE INDEX idx_rate_limits_reset ON rate_limits(reset_at);
```

### Per-User Tiers
Implement different limits based on user subscription:
- **Free**: Current limits
- **Pro**: 2x limits
- **Enterprise**: 5x limits or unlimited

### Advanced Features
- Exponential backoff for repeated violations
- IP blocking after persistent abuse
- Rate limit analytics dashboard
- Custom limits per endpoint per user

## Monitoring

Track rate limit hits in production:
1. Log all 429 responses
2. Monitor abuse patterns by IP/user
3. Adjust limits based on legitimate usage patterns
4. Alert on unusual spike in rate limit hits

## Summary

Rate limiting is now fully implemented across:
- ✅ All 6 edge functions
- ✅ Client-side scan creation
- ✅ CSV export operations
- ✅ Payment operations
- ✅ Email sending
- ✅ Social media scanning

The system provides robust protection against abuse while maintaining excellent user experience for legitimate usage.
