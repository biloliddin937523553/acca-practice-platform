'use client';

import type { Conversation, ConversationParticipant, DirectMessage, GroupInfo } from '@/types';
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

/** Fetches the partner (name + avatar) for a direct conversation. Uses a security-definer RPC to avoid RLS recursion. */
export async function getConversationPartner(
  conversationId: string,
  currentUserId: string,
): Promise<{ name: string | null; avatarUrl: string | null } | null> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('get_conversation_partner', {
    p_conversation_id: conversationId,
    p_current_user_id: currentUserId,
  });
  if (error) throw error;
  const row = (data ?? [])[0];
  if (!row) return null;
  return {
    name: row.display_name ?? null,
    avatarUrl: row.avatar_url ?? null,
  };
}

/** Fetches all conversations for the current user, ordered by most recent activity. */
export async function getConversations(): Promise<Conversation[]> {
  const client = requireSupabase();
  const { data: convs, error: convError } = await client
    .from('conversations')
    .select('id, type, created_at, updated_at')
    .order('updated_at', { ascending: false });

  if (convError) throw convError;

  const me = (await client.auth.getUser()).data.user;
  if (!me) return [];

  const conversationIds = (convs ?? []).map((c) => c.id);

  // Fetch participants
  const { data: participants, error: partError } = await client
    .from('conversation_participants')
    .select('conversation_id, user_id, joined_at, role')
    .in('conversation_id', conversationIds);

  if (partError) throw partError;

  // Fetch last message per conversation
  const { data: messages, error: msgError } = await client
    .from('direct_messages')
    .select('id, conversation_id, sender_id, body, attachment_id, created_at, edited_at')
    .in('conversation_id', conversationIds)
    .order('created_at', { ascending: false });

  if (msgError) throw msgError;

  // Fetch unread counts per conversation
  const { data: receipts, error: recError } = await client
    .from('message_read_receipts')
    .select('message_id, user_id');

  if (recError) throw recError;

  const profileMap = new Map<string, { display_name: string | null; avatar_url: string | null }>();
  const allUserIds = new Set<string>();
  for (const p of (participants ?? [])) {
    if (p.user_id !== me.id) allUserIds.add(p.user_id);
  }
  if (allUserIds.size > 0) {
    const { data: profs } = await client
      .from('profiles')
      .select('id, display_name, avatar_url')
      .in('id', Array.from(allUserIds));
    for (const p of (profs ?? [])) {
      profileMap.set(p.id, { display_name: p.display_name, avatar_url: p.avatar_url });
    }
  }

  const participantMap = new Map<string, ConversationParticipant[]>();
  for (const p of (participants ?? [])) {
    const list = participantMap.get(p.conversation_id) ?? [];
    list.push({
      conversationId: p.conversation_id,
      userId: p.user_id,
      joinedAt: p.joined_at,
      role: p.role,
    });
    participantMap.set(p.conversation_id, list);
  }

  const messageMap = new Map<string, DirectMessage[]>();
  for (const m of (messages ?? [])) {
    const list = messageMap.get(m.conversation_id) ?? [];
    list.push({
      id: m.id,
      conversationId: m.conversation_id,
      senderId: m.sender_id,
      body: m.body,
      attachmentId: m.attachment_id ?? null,
      createdAt: m.created_at,
      editedAt: m.edited_at ?? null,
    });
    messageMap.set(m.conversation_id, list);
  }

  const readReceiptSet = new Set<string>();
  for (const r of (receipts ?? [])) {
    if (r.user_id === me.id) readReceiptSet.add(r.message_id);
  }

  // Fetch group info for group conversations.
  const groupIds = (convs ?? [])
    .filter((c) => c.type === 'group')
    .map((c) => c.id);
  const groupMap = new Map<string, GroupInfo>();
  if (groupIds.length > 0) {
    for (const gid of groupIds) {
      const { data: gi } = await client.rpc('get_group_info', { p_conversation_id: gid });
      if (gi && Array.isArray(gi) && gi[0]) {
        const row = gi[0];
        groupMap.set(gid, {
          conversationId: gid,
          name: row.name,
          description: row.description ?? null,
          avatarUrl: row.avatar_url ?? null,
          creatorId: row.creator_id,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
          memberCount: row.member_count ?? 0,
          participants: row.participants ?? [],
        });
      }
    }
  }

  const conversations: Conversation[] = [];
  for (const c of (convs ?? [])) {
    const parts = participantMap.get(c.id) ?? [];
    const msgs = messageMap.get(c.id) ?? [];
    const other = parts.find((p) => p.userId !== me.id);
    const otherProfile = other ? profileMap.get(other.userId) : null;

    const lastMsg = msgs.length > 0 ? msgs[0] : undefined;
    const unreadCount = msgs.filter(
      (m) => m.senderId !== me.id && !readReceiptSet.has(m.id),
    ).length;

    conversations.push({
      id: c.id,
      type: c.type as 'direct' | 'group',
      createdAt: c.created_at,
      updatedAt: c.updated_at,
      participants: parts,
      lastMessage: lastMsg
        ? {
            id: lastMsg.id,
            conversationId: lastMsg.conversationId,
            senderId: lastMsg.senderId,
            body: lastMsg.body,
            attachmentId: lastMsg.attachmentId ?? null,
            createdAt: lastMsg.createdAt,
            editedAt: lastMsg.editedAt ?? null,
          }
        : undefined,
      unreadCount,
      partnerName: c.type === 'group' ? undefined : otherProfile?.display_name ?? null,
      partnerAvatarUrl: c.type === 'group' ? undefined : otherProfile?.avatar_url ?? null,
      groupInfo: c.type === 'group' ? groupMap.get(c.id) ?? null : null,
    });
  }

  return conversations;
}
