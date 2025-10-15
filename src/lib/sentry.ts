// Sentry Error Monitoring Setup
// To activate: Install @sentry/react and uncomment the code below

/*
import * as Sentry from '@sentry/react';

export function initSentry() {
  if (import.meta.env.PROD && import.meta.env.VITE_SENTRY_DSN) {
    Sentry.init({
      dsn: import.meta.env.VITE_SENTRY_DSN,

      // Environment
      environment: import.meta.env.MODE,

      // Release tracking
      release: `alpha-brand-ai@${import.meta.env.VITE_APP_VERSION || '1.0.0'}`,

      // Performance monitoring
      integrations: [
        new Sentry.BrowserTracing({
          // Trace performance for navigation
          tracePropagationTargets: [
            'localhost',
            /^https:\/\/.*\.supabase\.co/,
            /^https:\/\/yourproductiondomain\.com/
          ],
        }),
        new Sentry.Replay({
          // Session replay for error debugging
          maskAllText: true,
          blockAllMedia: true,
        }),
      ],

      // Performance sampling
      tracesSampleRate: 0.1, // 10% of transactions

      // Session replay sampling
      replaysSessionSampleRate: 0.1, // 10% of sessions
      replaysOnErrorSampleRate: 1.0, // 100% when error occurs

      // Error filtering
      beforeSend(event, hint) {
        // Filter out certain errors
        const error = hint.originalException as Error;

        // Ignore network errors (user offline)
        if (error?.message?.includes('Failed to fetch')) {
          return null;
        }

        // Ignore extension errors
        if (error?.stack?.includes('chrome-extension://')) {
          return null;
        }

        // Filter out spam/bot errors
        if (error?.message?.includes('ResizeObserver loop')) {
          return null;
        }

        return event;
      },

      // Add user context
      beforeBreadcrumb(breadcrumb) {
        // Filter sensitive data from breadcrumbs
        if (breadcrumb.category === 'console') {
          // Don't log API keys or tokens
          if (breadcrumb.message?.includes('API') ||
              breadcrumb.message?.includes('token')) {
            return null;
          }
        }
        return breadcrumb;
      },
    });

    console.log('[Sentry] Error monitoring initialized');
  }
}

// Set user context after login
export function setSentryUser(userId: string, email: string) {
  if (import.meta.env.PROD && import.meta.env.VITE_SENTRY_DSN) {
    Sentry.setUser({
      id: userId,
      email: email,
    });
  }
}

// Clear user context on logout
export function clearSentryUser() {
  if (import.meta.env.PROD && import.meta.env.VITE_SENTRY_DSN) {
    Sentry.setUser(null);
  }
}

// Capture custom error
export function captureError(error: Error, context?: Record<string, any>) {
  if (import.meta.env.PROD && import.meta.env.VITE_SENTRY_DSN) {
    Sentry.captureException(error, {
      extra: context,
    });
  } else {
    console.error('[Sentry Mock]', error, context);
  }
}

// Capture custom message
export function captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info') {
  if (import.meta.env.PROD && import.meta.env.VITE_SENTRY_DSN) {
    Sentry.captureMessage(message, level);
  } else {
    console.log(`[Sentry Mock] ${level}:`, message);
  }
}

// Add breadcrumb for debugging
export function addBreadcrumb(message: string, data?: Record<string, any>) {
  if (import.meta.env.PROD && import.meta.env.VITE_SENTRY_DSN) {
    Sentry.addBreadcrumb({
      message,
      data,
      level: 'info',
      timestamp: Date.now() / 1000,
    });
  }
}
*/

// Placeholder functions when Sentry is not installed
export function initSentry() {
  console.log('[Sentry] Not configured. Install @sentry/react to enable error monitoring.');
}

export function setSentryUser(userId: string, email: string) {
  // No-op
}

export function clearSentryUser() {
  // No-op
}

export function captureError(error: Error, context?: Record<string, any>) {
  console.error('[Error]', error, context);
}

export function captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info') {
  console.log(`[${level.toUpperCase()}]`, message);
}

export function addBreadcrumb(message: string, data?: Record<string, any>) {
  // No-op
}

// ============================================================================
// SETUP INSTRUCTIONS
// ============================================================================
/*
To enable Sentry error monitoring:

1. Install Sentry:
   npm install @sentry/react

2. Create Sentry account:
   - Visit: https://sentry.io/signup/
   - Create new project (React)
   - Get your DSN

3. Add to .env:
   VITE_SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
   VITE_APP_VERSION=1.0.0

4. Uncomment the code above in this file

5. Initialize in main.tsx:
   import { initSentry } from './lib/sentry';
   initSentry();

6. Use in App.tsx after login:
   import { setSentryUser, clearSentryUser } from './lib/sentry';

   // After successful login:
   setSentryUser(user.id, user.email);

   // After logout:
   clearSentryUser();

7. Use for error tracking:
   import { captureError, captureMessage } from './lib/sentry';

   try {
     // your code
   } catch (error) {
     captureError(error as Error, { context: 'additional info' });
   }

   // Log important events:
   captureMessage('Payment completed successfully', 'info');

Benefits:
- Real-time error tracking
- Performance monitoring
- Session replay on errors
- User context tracking
- Stack traces with source maps
- Email alerts for errors
- Error trends and insights

Recommended Settings:
- Enable source maps in production build
- Set up release tracking
- Configure error filters
- Set up alerts for critical errors
*/
