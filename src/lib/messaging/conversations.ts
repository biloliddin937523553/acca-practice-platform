'use client';

import type { Conversation, DirectMessage, GroupInfo } from '@/types';
import { requireSupabase } from './helpers';

/** Gets or creates a direct conversation with another user. Returns the conversation id. */
export async function getOrCreateConversation(otherUserId: string): Promise<string> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('get_or_create_conversation', {
    p_other_user_id: otherUserId,
  });
  if (error) throw error;
  return data as string;
}

/** Fetches the partner (name + avatar + last seen) for a direct conversation. Uses a security-definer RPC to avoid RLS recursion. */
export async function getConversationPartner(
  conversationId: string,
  currentUserId: string,
): Promise<{
  userId: string | null;
  name: string | null;
  avatarUrl: string | null;
  lastSeenAt: string | null;
} | null> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('get_conversation_partner', {
    p_conversation_id: conversationId,
    p_current_user_id: currentUserId,
  });
  if (error) throw error;
  const row = (data ?? [])[0];
  if (!row) return null;
  return {
    userId: row.user_id ?? null,
    name: row.display_name ?? null,
    avatarUrl: row.avatar_url ?? null,
    lastSeenAt: row.last_seen_at ?? null,
  };
}

/** Fetches all conversations for the current user, ordered by most recent activity.
   Uses a single security-definer RPC returning last message + unread count per conversation. */
export async function getConversations(): Promise<Conversation[]> {
  const client = requireSupabase();
  const me = (await client.auth.getUser()).data.user;
  if (!me) return [];

  const { data, error } = await client.rpc('get_conversation_list');
  if (error) throw error;

  const rows = (data ?? []) as Array<Record<string, unknown>>;
  const conversations: Conversation[] = rows.map((row) => {
    const type = String(row.type) as 'direct' | 'group';

    const lastMessage = row.last_message_id
      ? ({
          id: String(row.last_message_id),
          conversationId: String(row.id),
          senderId: String(row.last_message_sender_id),
          body: String(row.last_message_body ?? ''),
          attachmentId: null,
          replyToId: null,
          createdAt: String(row.last_message_created_at ?? row.updated_at),
        } as DirectMessage)
      : null;

    const groupInfo: GroupInfo | null =
      type === 'group' && row.group_name
        ? {
            conversationId: String(row.id),
            name: String(row.group_name),
            description: (row.group_description as string | null) ?? null,
            avatarUrl: (row.group_avatar_url as string | null) ?? null,
            creatorId: '',
            createdAt: String(row.updated_at),
            updatedAt: String(row.updated_at),
            memberCount: Number(row.member_count ?? 0),
            participants: Array.isArray(row.group_participants)
              ? (row.group_participants as Array<Record<string, unknown>>).map((p) => ({
                  userId: String(p.user_id ?? p.userId ?? ''),
                  displayName: String(p.display_name ?? p.displayName ?? ''),
                  avatarUrl: (p.avatar_url ?? p.avatarUrl ?? null) as string | null,
                  role: (p.role as 'admin' | 'member') ?? 'member',
                }))
              : [],
          }
        : null;

    return {
      id: String(row.id),
      type,
      createdAt: String(row.created_at ?? row.updated_at),
      updatedAt: String(row.updated_at),
      participants: [],
      lastMessage,
      unreadCount: Number(row.unread_count ?? 0),
      partnerName: type === 'direct' ? (String(row.partner_name ?? '')) : undefined,
      partnerAvatarUrl:
        type === 'direct'
          ? ((row.partner_avatar_url as string | null) ?? null)
          : undefined,
      groupInfo,
      isMuted: row.is_muted === true,
      mutedUntil: (row.muted_until as string | null) ?? null,
    };
  });

  return conversations;
}
