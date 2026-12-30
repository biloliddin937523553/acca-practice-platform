'use client';

import type { ChatUser, ProfileRow } from '@/types';
import { requireSupabase, mapDirectoryRows } from './helpers';

/** Fetches all users for the directory (excluding the current user and banned users). */
export async function getUserDirectory(currentUserId: string): Promise<ChatUser[]> {
  const client = requireSupabase();

  // Preferred: a security-definer RPC that is not limited by the profiles RLS
  // policy (which only exposes self + classmates). This is what makes the
  // directory and search work for users who are not in the same class group.
  const { data, error } = await client.rpc('get_user_directory');
  if (!error && Array.isArray(data)) {
    return mapDirectoryRows(data as Array<Record<string, unknown>>, currentUserId);
  }

  // Fallback for projects that predate the RPC: read public profile columns only.
  const { data: profiles, error: selectError } = await client
    .from('profiles')
    .select('id, display_name, avatar_url, role, banned, created_at')
    .order('display_name', { ascending: true });

  if (selectError) throw selectError;
  return mapDirectoryRows((profiles ?? []) as Array<Record<string, unknown>>, currentUserId);
}

/** Gets the current user's profile. */
export async function getMyProfile(): Promise<ProfileRow | null> {
  const client = requireSupabase();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return null;

  const { data, error } = await client
    .from('profiles')
    .select('id, display_name, avatar_url, role, banned, ban_reason, created_at')
    .eq('id', user.id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  // Email is private in profiles; the signed-in user's own email comes from auth.
  return { ...(data as ProfileRow), email: user.email ?? null };
}

/** Updates the current user's profile avatar URL. */
export async function updateAvatarUrl(avatarUrl: string): Promise<void> {
  const client = requireSupabase();
  const user = (await client.auth.getUser()).data.user;
  if (!user) throw new Error('Not signed in.');
  const { error } = await client
    .from('profiles')
    .update({ avatar_url: avatarUrl })
    .eq('id', user.id);
  if (error) throw error;
}

/** Uploads a profile avatar to the public avatars bucket and returns the public URL. */
export async function uploadAvatar(file: File): Promise<string> {
  const client = requireSupabase();
  const me = (await client.auth.getUser()).data.user;
  if (!me) throw new Error('Not signed in.');

  const fileExt = file.name.split('.').pop() ?? 'bin';
  const storagePath = `avatars/${me.id}/${Date.now()}.${fileExt}`;

  const { error: uploadError } = await client.storage.from('avatars').upload(storagePath, file, {
    contentType: file.type,
    upsert: true,
  });

  if (uploadError) throw uploadError;

  const { data } = client.storage.from('avatars').getPublicUrl(storagePath);
  return data.publicUrl;
}

/** Gets a public URL for a stored avatar. */
export function getAvatarPublicUrl(storagePath: string): string {
  const client = requireSupabase();
  const { data } = client.storage.from('avatars').getPublicUrl(storagePath);
  return data.publicUrl;
}
