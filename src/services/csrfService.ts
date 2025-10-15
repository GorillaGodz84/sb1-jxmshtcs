import { supabase } from '../lib/supabase';

const CSRF_TOKEN_KEY = 'csrf_token';
const CSRF_TOKEN_EXPIRY = 'csrf_token_expiry';
const TOKEN_LIFETIME = 3600000; // 1 hour in milliseconds

export async function generateCSRFToken(): Promise<string> {
  const token = crypto.randomUUID();
  const expiry = Date.now() + TOKEN_LIFETIME;

  sessionStorage.setItem(CSRF_TOKEN_KEY, token);
  sessionStorage.setItem(CSRF_TOKEN_EXPIRY, expiry.toString());

  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    await supabase
      .from('csrf_tokens')
      .upsert({
        user_id: user.id,
        token,
        expires_at: new Date(expiry).toISOString()
      }, { onConflict: 'user_id' });
  }

  return token;
}

export function getCSRFToken(): string | null {
  const token = sessionStorage.getItem(CSRF_TOKEN_KEY);
  const expiry = sessionStorage.getItem(CSRF_TOKEN_EXPIRY);

  if (!token || !expiry) {
    return null;
  }

  if (Date.now() > parseInt(expiry)) {
    sessionStorage.removeItem(CSRF_TOKEN_KEY);
    sessionStorage.removeItem(CSRF_TOKEN_EXPIRY);
    return null;
  }

  return token;
}

export async function validateCSRFToken(token: string): Promise<boolean> {
  const storedToken = getCSRFToken();
  if (!storedToken || storedToken !== token) {
    return false;
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return false;
  }

  const { data } = await supabase
    .from('csrf_tokens')
    .select('token, expires_at')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!data || data.token !== token) {
    return false;
  }

  if (new Date(data.expires_at) < new Date()) {
    return false;
  }

  return true;
}

export function clearCSRFToken() {
  sessionStorage.removeItem(CSRF_TOKEN_KEY);
  sessionStorage.removeItem(CSRF_TOKEN_EXPIRY);
}
