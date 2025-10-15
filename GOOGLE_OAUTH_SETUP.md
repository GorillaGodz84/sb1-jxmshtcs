# Google OAuth Setup for Alpha Brand AI

This guide walks you through configuring Google Sign-In authentication for Alpha Brand AI.

## Prerequisites

- Supabase project (already configured)
- Google Cloud Platform account

## Step 1: Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to "APIs & Services" > "Credentials"
4. Click "Create Credentials" > "OAuth 2.0 Client ID"
5. Configure the OAuth consent screen if prompted:
   - App name: Alpha Brand AI
   - User support email: your email
   - Developer contact: your email
6. Select "Web application" as the application type
7. Add authorized redirect URIs:
   - `https://lxbsjgjyvwtqlqghjafm.supabase.co/auth/v1/callback`
   - `http://localhost:5173` (for local development)
8. Click "Create" and note your Client ID and Client Secret

## Step 2: Configure Supabase

1. Go to your [Supabase Dashboard](https://app.supabase.com/)
2. Navigate to "Authentication" > "Providers"
3. Find "Google" in the list and enable it
4. Enter your Google OAuth credentials:
   - Client ID: (from Step 1)
   - Client Secret: (from Step 1)
5. Click "Save"

## Step 3: Update Environment Variables (Optional)

If you need to configure redirect URLs or add additional settings, you can add these to your `.env` file:

```
VITE_GOOGLE_REDIRECT_URI=https://your-domain.com
```

## Step 4: Test Google Sign-In

1. Start your development server: `npm run dev`
2. Click "Login" or "Sign Up"
3. Click the "Google" button
4. You should be redirected to Google's OAuth consent screen
5. After authorizing, you'll be redirected back to Alpha Brand AI

## Features Enabled

### Persistent Data Protection
- All user profiles are stored in Supabase database
- Data persists across deployments and sessions
- Google account information is automatically synced

### Audit Logging
- All authentication events are logged to `audit_log` table
- Track: logins, signups, profile updates, and admin actions
- Accessible to admins via the Admin Dashboard

### User Profile Fields
- `google_sub`: Google user ID for account linking
- `google_avatar_url`: Profile picture from Google
- `email_verified`: Email verification status
- `last_login_at`: Last login timestamp

### Account Merging
If a user signs up with email/password and later signs in with Google using the same email:
- The accounts are automatically linked
- All previous scans and data are preserved
- User can sign in with either method

## Security Features

1. **RLS Policies**: Row Level Security enabled on all tables
2. **Audit Trail**: All authentication events logged
3. **Session Management**: Secure HTTP-only cookies
4. **OAuth 2.0 Best Practices**: Token rotation and refresh

## Troubleshooting

### "Redirect URI mismatch" error
- Ensure your redirect URI in Google Cloud Console exactly matches your Supabase callback URL
- Check that you've added both production and development URLs

### "User profile not found" error
- The system automatically creates profiles on first login
- If this persists, check RLS policies in Supabase

### Google button not working
- Verify Google OAuth is enabled in Supabase Dashboard
- Check browser console for errors
- Ensure you're using HTTPS in production

## Admin Features

Admins can view audit logs through the Admin Dashboard:
1. Login as an admin user
2. Navigate to Admin Dashboard
3. View "Security & Audit" section (coming soon)

## Data Continuity Guarantee

All user data is tied to persistent UUIDs in the database:
- Scans persist across sessions
- Reports are always accessible
- Metrics history is maintained
- Google sessions auto-refresh

Redeployments or UI updates do not affect stored data.
