/** Next.js route for admin password resets.
 *
 * It verifies the caller's Supabase session and admin role, then asks Supabase
 * Auth to send a password reset email. The service role key is not needed; the
 * admin check is enforced by Row Level Security on `profiles` and by this route.
 * Deploy this route with the app (Vercel, etc.); no separate edge function is required.
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

interface ResetRequest {
  email?: unknown;
}

function isJsonString(value: unknown): value is string {
  return typeof value === 'string';
}

function client(url: string, key: string, token?: string): SupabaseClient {
  return createClient(url, key, {
    global: {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    },
  });
}

export async function POST(request: Request): Promise<Response> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    return Response.json(
      { ok: false, error: 'The admin password-reset route is not configured on the server.' },
      { status: 500 },
    );
  }

  const bearer = request.headers.get('authorization') ?? '';
  const token = bearer.startsWith('Bearer ') ? bearer.slice(7) : bearer.trim();
  if (!token) {
    return Response.json({ ok: false, error: 'Sign in with an admin account.' }, { status: 401 });
  }

  const authClient = client(url, key, token);
  const { data, error } = await authClient.auth.getUser();
  if (error || !data?.user) {
    return Response.json({ ok: false, error: 'Sign in with an admin account.' }, { status: 401 });
  }

  const { data: profile } = await authClient
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .maybeSingle();
  if (!profile || profile.role !== 'admin') {
    return Response.json({ ok: false, error: 'Only a class admin can send password resets.' }, { status: 403 });
  }

  let body: ResetRequest = {};
  try {
    body = (await request.json()) ?? {};
  } catch {
    return Response.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }

  const email = isJsonString(body.email) ? body.email.trim() : '';
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ ok: false, error: 'Enter a valid email address.' }, { status: 400 });
  }

  // profiles.email is private, so look up the target through the admin-only RPC.
  let targetId: string | null = null;
  const accountsResult = await authClient.rpc('admin_list_accounts');
  if (!accountsResult.error && Array.isArray(accountsResult.data)) {
    const match = (accountsResult.data as Array<{ id?: string; email?: string | null }>).find(
      (row) => (row.email ?? '').toLowerCase() === email.toLowerCase(),
    );
    targetId = match?.id ?? null;
  }

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin).replace(/\/$/, '');
  const resetClient = client(url, key);
  const { error: resetError } = await resetClient.auth.resetPasswordForEmail(email, {
    redirectTo: `${appUrl}/reset-password`,
  });

  if (resetError) {
    return Response.json({ ok: false, error: resetError.message }, { status: 422 });
  }

  // Record the admin action even if the audit table is not ready yet; the reset itself succeeded.
  let auditLogged = false;
  try {
    const { error: auditError } = await authClient.rpc('admin_log_action', {
      p_action: 'password_reset',
      p_target_type: 'account',
      p_target_id: targetId,
      p_target_label: email,
      p_detail: { email },
    });
    auditLogged = !auditError;
  } catch {
    auditLogged = false;
  }

  return Response.json({ ok: true, auditLogged });
}
