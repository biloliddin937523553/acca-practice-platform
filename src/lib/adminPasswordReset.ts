import { getSupabaseClient } from '@/lib/supabase/client';

export async function sendPasswordResetEmail(email: string): Promise<{ auditLogged: boolean }> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase is not configured.');

  const { data, error } = await supabase.auth.getSession();
  let session = data?.session ?? null;
  if (error || !session) {
    throw new Error('You are not signed in.');
  }

  // Refresh an expired session before calling the server route so the JWT is still valid.
  const expiresAt = session.expires_at ? session.expires_at : 0;
  if (expiresAt <= Date.now() / 1000) {
    const refreshed = await supabase.auth.refreshSession();
    session = refreshed.data?.session ?? null;
    if (!session) throw new Error('Your session has expired. Sign in again.');
  }

  const response = await fetch('/api/admin/password-reset', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ email }),
  });

  let payload: { error?: string; auditLogged?: boolean } | null = null;
  try {
    payload = (await response.json()) ?? null;
  } catch {
    // Ignore malformed error bodies.
  }

  if (!response.ok) {
    const message = payload?.error ?? `Failed to send the password reset email (HTTP ${response.status}).`;
    throw new Error(message);
  }

  return { auditLogged: Boolean(payload?.auditLogged) };
}
