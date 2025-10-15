import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { LogIn, UserPlus, X } from 'lucide-react';
import { Magnetic } from './motion/Magnetic';
import { logAuditEvent, ensureUserProfile, AuditActions } from '../services/auditService';

interface AuthFormProps {
  onClose: () => void;
}

export function AuthForm({ onClose }: AuthFormProps) {
  console.log('AuthForm rendered');
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const checkOAuthCallback = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (session && !error) {
        console.log('OAuth session detected in AuthForm, closing modal');
        await logAuditEvent(AuditActions.GOOGLE_LOGIN, { email: session.user.email });
        onClose();
      }
    };
    checkOAuthCallback();
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('=== FORM SUBMIT START ===');
    console.log('Is login?', isLogin);
    console.log('Email:', email);
    console.log('Full name:', fullName);

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (isLogin) {
        console.log('Attempting login...');
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          console.error('Login error:', error);
          throw error;
        }
        console.log('Login successful!');
        await logAuditEvent(AuditActions.EMAIL_LOGIN, { email });
        setMessage('Successfully logged in!');
        setTimeout(() => {
          console.log('Closing auth modal after login');
          onClose();
        }, 1500);
      } else {
        console.log('Attempting signup...');
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
          },
        });

        console.log('Sign up response - data:', data);
        console.log('Sign up response - error:', error);

        if (error) {
          console.error('Signup error:', error);
          throw error;
        }

        // Check if email confirmation is required
        if (data.user && !data.session) {
          console.log('Email confirmation required');
          setMessage('Please check your email to confirm your account.');
          setTimeout(() => {
            console.log('Closing auth modal after signup (email confirmation)');
            onClose();
          }, 3000);
        } else {
          console.log('Signup successful with immediate session!');
          await logAuditEvent(AuditActions.EMAIL_SIGNUP, { email });
          setMessage('Account created successfully!');
          setTimeout(() => {
            console.log('Closing auth modal after signup');
            onClose();
          }, 1500);
        }
      }
      console.log('=== FORM SUBMIT END - SUCCESS ===');
    } catch (err: any) {
      console.error('=== FORM SUBMIT ERROR ===', err);
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      if (error) throw error;
    } catch (err: any) {
      console.error('Google sign-in error:', err);
      setError(err.message || 'Failed to sign in with Google');
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}?reset=true`,
      });

      if (error) throw error;

      setMessage('Password reset email sent! Check your inbox.');
      setTimeout(() => {
        setIsForgotPassword(false);
        setMessage(null);
      }, 3000);
    } catch (err: any) {
      console.error('Password reset error:', err);
      setError(err.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="relative bg-gradient-to-br from-[#0a0a0a] to-[#000000] border-2 border-white/20 rounded-2xl p-8 max-w-md w-full shadow-[0_0_60px_rgba(255,255,255,0.15)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"
          aria-label="Close authentication form"
        >
          <X size={24} />
        </button>

        <div className="flex items-center justify-center mb-8">
          <div className="p-4 rounded-full bg-gradient-to-br from-white/10 to-white/5 border-2 border-white/20">
            {isLogin ? <LogIn className="text-white" size={32} /> : <UserPlus className="text-white" size={32} />}
          </div>
        </div>

        <h2 className="text-2xl font-black text-white text-center mb-8 gg-heading">
          {isForgotPassword ? 'Reset Password' : isLogin ? 'Admin Login' : 'Create Account'}
        </h2>

        {isForgotPassword ? (
          <form onSubmit={handlePasswordReset} className="space-y-4">
            <div>
              <label htmlFor="reset-email" className="block text-white/70 text-sm font-bold uppercase tracking-wider mb-2">
                Email
              </label>
              <input
                id="reset-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-white/40 transition-colors"
                placeholder="Enter your email"
                required
                aria-required="true"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                {error}
              </div>
            )}

            {message && (
              <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-6 py-4 bg-white text-black font-black uppercase tracking-[0.2em] text-xs rounded-lg shadow-[0_0_40px_rgba(255,255,255,0.4)] hover:shadow-[0_0_60px_rgba(255,255,255,0.8),0_0_100px_rgba(255,255,255,0.4)] hover:translate-y-[-2px] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setIsForgotPassword(false);
                  setError(null);
                  setMessage(null);
                }}
                className="text-white/70 hover:text-white text-sm transition-colors"
              >
                Back to Login
              </button>
            </div>
          </form>
        ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label htmlFor="fullName" className="block text-white/70 text-sm font-bold uppercase tracking-wider mb-2">
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-white/40 transition-colors"
                placeholder="Enter your full name"
                required={!isLogin}
                aria-required={!isLogin}
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-white/70 text-sm font-bold uppercase tracking-wider mb-2">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-white/40 transition-colors"
              placeholder="Enter your email"
              required
              aria-required="true"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-white/70 text-sm font-bold uppercase tracking-wider mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-white/40 transition-colors"
              placeholder="Enter your password"
              required
              minLength={6}
              aria-required="true"
              aria-describedby="password-hint"
            />
            <p id="password-hint" className="sr-only">Password must be at least 6 characters</p>
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          {message && (
            <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            onClick={() => console.log('Button clicked!')}
            className="w-full px-6 py-4 bg-white text-black font-black uppercase tracking-[0.2em] text-xs rounded-lg shadow-[0_0_40px_rgba(255,255,255,0.4)] hover:shadow-[0_0_60px_rgba(255,255,255,0.8),0_0_100px_rgba(255,255,255,0.4)] hover:translate-y-[-2px] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : isLogin ? 'Login' : 'Sign Up'}
          </button>
        </form>
        )}

        {!isForgotPassword && (
          <>
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/20"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-gradient-to-br from-[#0a0a0a] to-[#000000] text-white/60 uppercase tracking-wider font-bold">
              Or continue with
            </span>
          </div>
        </div>

        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full px-6 py-4 bg-white/5 border-2 border-white/20 text-white font-bold uppercase tracking-[0.2em] text-xs rounded-lg hover:bg-white/10 hover:border-white/40 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          {loading ? 'Connecting...' : 'Google'}
        </button>

        <div className="mt-6 text-center space-y-2">
          {isLogin && (
            <button
              type="button"
              onClick={() => {
                setIsForgotPassword(true);
                setError(null);
                setMessage(null);
              }}
              className="text-white/70 hover:text-white text-sm transition-colors block w-full"
            >
              Forgot Password?
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError(null);
              setMessage(null);
            }}
            className="text-white/70 hover:text-white text-sm transition-colors block w-full"
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Login'}
          </button>
        </div>
        </>
        )}
      </div>
    </div>
  );
}
