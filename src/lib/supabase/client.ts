import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ??
  '';

/**
 * Supabase is optional. When both values are present the app turns on
 * accounts, cloud progress and class groups. Otherwise it runs in local mode.
 * These are public browser values; Row Level Security protects the data.
 */
export const isSupabaseConfigured =
  supabaseUrl.startsWith('http://') || supabaseUrl.startsWith('https://')
    ? Boolean(supabaseKey)
    : false;

let browserClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!browserClient) {
    browserClient = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return browserClient;
}
