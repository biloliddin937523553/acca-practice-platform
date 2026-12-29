'use client';

import { getSupabaseClient } from '@/lib/supabase/client';
import { uiErrorMessage } from '@/lib/errors';
import type {
  AdminDirectMessage,
  AttachmentInfo,
  ChatUser,
  Conversation,
  ConversationParticipant,
  DirectMessage,
  GroupInfo,
  MessageReaction,
  MessageReport,
  ProfileRow,
  Sticker,
} from '@/types';

/** Returns the supabase client, or throws if not configured. */
export function requireSupabase() {
  const client = getSupabaseClient();
  if (!client) throw new Error('Supabase is not configured.');
  return client;
}

/** Maps profile rows to directory entries, dropping the current user and banned accounts. */
export function mapDirectoryRows(
  rows: Array<Record<string, unknown>>,
  currentUserId: string,
): ChatUser[] {
  return rows
    .filter((p) => p.id !== currentUserId && p.banned !== true)
    .map((p) => ({
      id: String(p.id),
      displayName:
        (p.display_name as string | null)?.trim() ||
        (p.email as string | null)?.split('@')[0] ||
        'Student',
      email: (p.email as string | null) ?? null,
      avatarUrl: (p.avatar_url as string | null) ?? null,
      role: (p.role as string | null) ?? null,
      isBanned: p.banned === true,
      lastSeenAt: (p.last_seen_at as string | null) ?? null,
      sharesChat: p.shares_chat === true,
    }));
}

export { uiErrorMessage };
export type {
  AdminDirectMessage,
  AttachmentInfo,
  ChatUser,
  Conversation,
  ConversationParticipant,
  DirectMessage,
  GroupInfo,
  MessageReaction,
  MessageReport,
  ProfileRow,
  Sticker,
};
