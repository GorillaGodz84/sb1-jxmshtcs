# Alpha Brand AI - Complete Deployment Guide
**Last Updated:** October 11, 2025

---

## 📋 TABLE OF CONTENTS

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Setup](#environment-setup)
3. [Deployment to Vercel](#deployment-to-vercel)
4. [Deployment to Netlify](#deployment-to-netlify)
5. [Post-Deployment Testing](#post-deployment-testing)
6. [Troubleshooting](#troubleshooting)
7. [Monitoring & Maintenance](#monitoring--maintenance)

---

## 🎯 PRE-DEPLOYMENT CHECKLIST

### Critical Requirements (Must Complete)
- [ ] Supabase project created and configured
- [ ] All environment variables set
- [ ] Edge functions deployed to Supabase
- [ ] Production domain updated in `index.html`
- [ ] Build passes locally (`npm run build`)
- [ ] `.env` file configured (use `.env.example` as template)

### Recommended (Strongly Suggested)
- [ ] Test payment flow with real PayPal account
- [ ] OpenGraph images created
- [ ] Google OAuth configured (optional)
- [ ] Analytics setup (GA4, Plausible, or PostHog)

---

## ⚙️ ENVIRONMENT SETUP

### 1. Clone and Install Dependencies

```bash
# Clone repository
git clone <your-repo-url>
cd alpha-brand-ai

# Install dependencies
npm install

# Copy environment template
cp .env.example .env
```

### 2. Configure Environment Variables

Edit `.env` with your values:

```env
# Required: Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Required: PayPal Live Credentials
VITE_PAYPAL_CLIENT_ID=your-live-client-id

# Optional: Resend Email
RESEND_API_KEY=re_your_key
```

### 3. Configure Supabase Edge Function Secrets

Go to: **Supabase Dashboard → Edge Functions → Secrets**

Add these secrets:

```bash
GEMINI_API_KEY=your-gemini-api-key
PAYPAL_CLIENT_ID=your-paypal-live-client-id
PAYPAL_CLIENT_SECRET=your-paypal-live-secret
RESEND_API_KEY=re_your_resend_key
```

**Important:** These are **different** from your `.env` file. Edge functions need their own secrets.

### 4. Update Production Domain

Edit `index.html` (lines 17, 19, 26, 28):

```html
<!-- Replace this URL with your actual domain -->
<meta property="og:url" content="https://alphabrandai.com" />
<link rel="canonical" href="https://alphabrandai.com" />
```

Also update in `public/sitemap.xml` and `public/robots.txt`.

### 5. Test Locally

```bash
# Development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

Visit `http://localhost:5173` and test:
- User signup/login
- Brand scan creation
- Payment flow (use PayPal sandbox for testing)
- Admin dashboard access

---

## 🚀 DEPLOYMENT TO VERCEL

### Method 1: Vercel CLI (Recommended)

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy to production
vercel --prod
```

### Method 2: Vercel Dashboard

1. Visit [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your Git repository
4. Configure:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_PAYPAL_CLIENT_ID`
   - `RESEND_API_KEY` (optional)
6. Click "Deploy"

### Vercel Configuration

The `vercel.json` file is already configured with:
- ✅ Security headers (CSP, HSTS, X-Frame-Options)
- ✅ Asset caching rules
- ✅ SPA routing
- ✅ Build settings

No additional configuration needed!

### Custom Domain Setup (Vercel)

1. Go to Project Settings → Domains
2. Add your custom domain
3. Update DNS records as instructed
4. Wait for SSL certificate (automatic)
5. Update `index.html` with new domain

---

## 🚀 DEPLOYMENT TO NETLIFY

### Method 1: Netlify CLI (Recommended)

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Initialize site
netlify init

# Deploy to production
netlify deploy --prod
```

### Method 2: Netlify Dashboard

1. Visit [netlify.com](https://netlify.com)
2. Click "Add new site"
3. Import from Git
4. Configure:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Node version:** 18
5. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_PAYPAL_CLIENT_ID`
   - `RESEND_API_KEY` (optional)
6. Click "Deploy site"

### Netlify Configuration

The `netlify.toml` file is already configured with:
- ✅ Security headers (CSP, HSTS, X-Frame-Options)
- ✅ Asset caching rules
- ✅ SPA redirects
- ✅ Build settings

No additional configuration needed!

### Custom Domain Setup (Netlify)

1. Go to Site Settings → Domain Management
2. Add custom domain
3. Update DNS records as instructed
4. SSL is automatic
5. Update `index.html` with new domain

---

## ✅ POST-DEPLOYMENT TESTING

### Critical Tests (Must Pass)

Run these tests immediately after deployment:

#### 1. Site Loads
```bash
curl -I https://yourdomain.com
# Should return: HTTP/2 200
```

#### 2. User Authentication
- [ ] Visit site in incognito mode
- [ ] Click "Sign Up"
- [ ] Create account with email/password
- [ ] Verify email confirmation (if enabled)
- [ ] Login with credentials
- [ ] Check user profile loads

#### 3. Brand Scan Flow
- [ ] Click "New Scan"
- [ ] Fill in brand information
- [ ] Submit scan request
- [ ] Wait for AI processing
- [ ] Verify scan results display
- [ ] Download PDF report
- [ ] Check scan appears in dashboard

#### 4. Payment Processing
- [ ] Start a paid scan (Quick Scan $29)
- [ ] Click "Pay with PayPal"
- [ ] Complete PayPal payment (use real account)
- [ ] Verify payment confirmation
- [ ] Check payment in Admin Dashboard
- [ ] Verify payment in Supabase `payments` table
- [ ] Confirm scan unlocked after payment

#### 5. Admin Dashboard
- [ ] Login as admin user
- [ ] Access admin dashboard
- [ ] Check system metrics load
- [ ] View QA Control Room
- [ ] Verify audit logs populate
- [ ] Test coupon management

#### 6. Error Handling
- [ ] Try invalid login credentials
- [ ] Test with network offline
- [ ] Submit scan with invalid data
- [ ] Verify error messages display
- [ ] Check ErrorBoundary catches crashes

### Performance Tests

```bash
# Run Lighthouse audit
npm install -g lighthouse
lighthouse https://yourdomain.com --view

# Target scores:
# Performance: 85+
# Accessibility: 90+
# Best Practices: 95+
# SEO: 90+
```

### Security Tests

- [ ] Verify HTTPS redirect works
- [ ] Check security headers present:
  ```bash
  curl -I https://yourdomain.com | grep -E "(Content-Security-Policy|X-Frame-Options|Strict-Transport-Security)"
  ```
- [ ] Test RLS policies:
  - Try accessing another user's scans (should fail)
  - Try admin routes as regular user (should fail)
- [ ] Verify API rate limiting works
- [ ] Check no API keys exposed in client code

---

## 🐛 TROUBLESHOOTING

### Build Failures

**Problem:** Build fails with type errors
```bash
# Solution: Run type check
npm run typecheck

# Fix any type errors, then rebuild
npm run build
```

**Problem:** Build fails with "out of memory"
```bash
# Solution: Increase Node memory
NODE_OPTIONS="--max-old-space-size=4096" npm run build
```

### Runtime Errors

**Problem:** "Supabase client error"
- Check `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are correct
- Verify Supabase project is active
- Check network requests in DevTools

**Problem:** PayPal button doesn't load
- Verify `VITE_PAYPAL_CLIENT_ID` is LIVE credentials (not sandbox)
- Check browser console for errors
- Ensure CSP headers allow PayPal domains

**Problem:** AI scan fails
- Check `GEMINI_API_KEY` is set in Supabase Edge Function Secrets
- Verify edge function `analyze-with-gemini` is deployed
- Check Supabase Edge Function logs for errors

**Problem:** Payment completes but doesn't unlock scan
- Check `PAYPAL_CLIENT_SECRET` is set in Edge Function Secrets
- Verify edge function `capture-paypal-order` is deployed
- Check `payments` table in Supabase for entry
- Review edge function logs for verification errors

### Performance Issues

**Problem:** Slow initial load
```bash
# Check bundle sizes
npm run build

# Look for chunks >500KB
# Consider additional code splitting if needed
```

**Problem:** Images loading slowly
- Compress images: https://tinypng.com
- Convert to WebP format
- Add lazy loading

### Database Issues

**Problem:** RLS policies blocking legitimate requests
- Login to Supabase Dashboard
- Go to Table Editor
- Check RLS policies on affected table
- Review policy conditions
- Test with SQL Editor: `SELECT * FROM table WHERE ...`

**Problem:** Edge function errors
- Go to Supabase Dashboard → Edge Functions
- Click on function → Logs
- Review error messages
- Check secrets are set correctly

---

## 📊 MONITORING & MAINTENANCE

### Daily Monitoring (First Week)

1. **QA Control Room** (5 min)
   - Login as admin
   - Check system health metrics
   - Review audit logs for anomalies
   - Monitor error rate (<1% is healthy)

2. **Supabase Dashboard** (5 min)
   - Check database size growth
   - Review edge function invocations
   - Check for failed requests
   - Monitor auth success rate

3. **Payment Processing** (2 min)
   - Verify payments are completing
   - Check no stuck/pending payments
   - Review payment amounts are correct

### Weekly Monitoring (After Launch)

1. **Performance Check**
   - Run Lighthouse audit
   - Check bundle sizes haven't grown
   - Review Core Web Vitals
   - Monitor average page load time

2. **Security Review**
   - Review audit logs for suspicious activity
   - Check for repeated failed login attempts
   - Verify no unauthorized admin access
   - Review API rate limit hits

3. **Database Maintenance**
   - Check database size (Supabase free tier: 500MB)
   - Archive old scans if needed
   - Review slow queries
   - Check indexes are working

4. **User Feedback**
   - Review support requests
   - Check for common error patterns
   - Gather feature requests
   - Monitor user retention

### Monthly Tasks

1. **Dependency Updates**
   ```bash
   # Check for outdated packages
   npm outdated

   # Update dependencies
   npm update

   # Test thoroughly after updates
   npm run build
   npm run preview
   ```

2. **Security Updates**
   - Update browserslist: `npx update-browserslist-db@latest`
   - Review Supabase security advisories
   - Rotate API keys (recommended every 90 days)
   - Review and update RLS policies

3. **Backup Strategy**
   - Export database from Supabase (Settings → Database → Backups)
   - Download copy of production `.env`
   - Export edge function code
   - Store securely (encrypted drive or password manager)

### Metrics to Track

**User Metrics:**
- Daily/Weekly/Monthly Active Users
- Signup conversion rate
- Login success rate
- User retention (7-day, 30-day)

**Business Metrics:**
- Total scans created
- Scan completion rate
- Payment conversion rate
- Revenue per user
- Average order value

**Technical Metrics:**
- Page load time (target: <3s)
- Error rate (target: <1%)
- API response time (target: <500ms)
- Edge function cold start time
- Database query performance

**Security Metrics:**
- Failed login attempts
- Unauthorized access attempts
- API rate limit hits
- Unusual audit log patterns

### Alerts to Configure

Set up alerts for:
- Error rate >5%
- Payment failures >10/hour
- Database size >80% of limit
- Edge function errors >50/hour
- Unusual login patterns
- Repeated failed authentication

**Suggested Tools:**
- Sentry (error monitoring)
- Uptime Robot (uptime monitoring)
- Google Analytics / Plausible (user analytics)
- Supabase built-in monitoring

---

## 🚨 INCIDENT RESPONSE

### Site Down
1. Check hosting platform status page
2. Review recent deployments (rollback if needed)
3. Check Supabase status
4. Review error logs
5. Contact support if infrastructure issue

### Payment Issues
1. Check PayPal status page
2. Verify edge function secrets are set
3. Review edge function logs
4. Check payment webhook logs
5. Contact PayPal support if needed

### Data Breach Concerns
1. Immediately rotate all API keys
2. Review audit logs for unauthorized access
3. Check database for suspicious queries
4. Notify affected users if data compromised
5. Document incident for compliance

### Performance Degradation
1. Check database query performance
2. Review recent code changes
3. Check for DDoS patterns
4. Scale resources if needed
5. Enable caching if not already

---

## 📞 SUPPORT RESOURCES

### Documentation
- `FINAL_DEPLOYMENT_REPORT.md` - Complete status
- `YOUR_REMAINING_TASKS.md` - Task checklist
- `GOOGLE_OAUTH_SETUP.md` - OAuth configuration
- `EMAIL_INTEGRATION_GUIDE.md` - Email setup
- `.env.example` - Environment variables template

### External Resources
- [Supabase Docs](https://supabase.com/docs)
- [Vercel Docs](https://vercel.com/docs)
- [Netlify Docs](https://docs.netlify.com)
- [PayPal Developer](https://developer.paypal.com/docs)
- [Resend Docs](https://resend.com/docs)

### Community
- Supabase Discord
- Vercel Discord
- Stack Overflow
- Reddit r/webdev

---

## ✅ DEPLOYMENT SUCCESS CHECKLIST

### Before Going Live
- [ ] All tests pass
- [ ] Payment flow works end-to-end
- [ ] Error monitoring configured
- [ ] Analytics installed
- [ ] Custom domain configured
- [ ] SSL certificate active
- [ ] Backups configured
- [ ] Team has access credentials

### After Going Live
- [ ] Monitor QA Control Room (first 24h)
- [ ] Test all features on live site
- [ ] Verify no console errors
- [ ] Check mobile responsiveness
- [ ] Test on multiple browsers
- [ ] Confirm emails sending (if applicable)
- [ ] Review first user signups
- [ ] Document any issues

### Week 1 Post-Launch
- [ ] Daily monitoring completed
- [ ] Performance metrics collected
- [ ] User feedback gathered
- [ ] Any bugs fixed
- [ ] Analytics data reviewed
- [ ] Payment processing verified
- [ ] No security incidents

---

## 🎉 YOU'RE LIVE!

Congratulations on deploying Alpha Brand AI to production!

**Next Steps:**
1. Monitor closely for first 24 hours
2. Gather user feedback
3. Iterate on features
4. Scale as needed

**Remember:**
- Security is ongoing, not one-time
- Monitor metrics daily (first week)
- Keep dependencies updated
- Backup regularly
- Listen to users

**Questions?** Review the documentation or check Supabase/Vercel support.

---

*Last Updated: October 11, 2025*
*Version: 1.0.0*
*Status: Production Ready*
