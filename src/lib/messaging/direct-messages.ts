'use client';

import type { AttachmentInfo, DirectMessage } from '@/types';
import { requireSupabase } from './helpers';
import { resolveAttachmentUrls } from './attachments';

function enrichMessages(
  messages: DirectMessage[],
  attachmentMap: Map<string, AttachmentInfo>,
): DirectMessage[] {
  return messages.map((m) => {
    if (!m.attachmentId) return m;
    const info = attachmentMap.get(m.attachmentId);
    return info ? { ...m, attachment: info } : m;
  });
}

/** Fetches messages in a conversation, newest first. Returns messages (with resolved attachments and reply targets) ordered oldest-first for display, and whether more older messages exist.
   Pass `before` = createdAt of the oldest message currently shown to load older pages on scroll up. */
export async function getMessages(
  conversationId: string,
  limit = 50,
  before?: string,
): Promise<{ messages: DirectMessage[]; hasMore: boolean }> {
  const client = requireSupabase();
  const me = (await client.auth.getUser()).data.user;
  if (!me) return { messages: [], hasMore: false };

  let query = client
    .from('direct_messages')
    .select('id, conversation_id, sender_id, body, attachment_id, reply_to_id, created_at, edited_at')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: false })
    .limit(limit + 1);

  if (before) {
    query = query.lt('created_at', before);
  }

  const { data, error } = await query;
  if (error) throw error;

  const rows = data ?? [];
  const hasMore = rows.length > limit;
  const pageRows = hasMore ? rows.slice(0, limit) : rows;

  // Reverse to oldest-first for display.
  const base: DirectMessage[] = pageRows
    .slice()
    .reverse()
    .map((m) => ({
      id: m.id,
      conversationId: m.conversation_id,
      senderId: m.sender_id,
      body: m.body,
      attachmentId: m.attachment_id ?? null,
      replyToId: m.reply_to_id ?? null,
      createdAt: m.created_at,
      editedAt: m.edited_at ?? null,
    }));

  // Mark messages as read by the current user.
  await client.rpc('mark_messages_read', { p_conversation_id: conversationId });

  const attachmentIds = base.map((m) => m.attachmentId).filter(Boolean) as string[];
  const attachmentMap = await resolveAttachmentUrls(attachmentIds);
  return { messages: enrichMessages(base, attachmentMap), hasMore };
}

/** Marks all messages in a conversation as read by the current user. */
export async function markMessagesRead(conversationId: string): Promise<void> {
  const client = requireSupabase();
  await client.rpc('mark_messages_read', { p_conversation_id: conversationId });
}

/** Sends a text message in a conversation (optionally replying to another message). Returns the new message id. */
export async function sendTextMessage(
  conversationId: string,
  body: string,
  replyToId?: string | null,
): Promise<string> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('send_message', {
    p_conversation_id: conversationId,
    p_body: body,
    p_attachment_id: null,
    p_reply_to_id: replyToId ?? null,
  });
  if (error) throw error;
  return data as string;
}

/** Sends a message with an attachment (optionally replying). Returns the new message id. */
export async function sendMessageWithAttachment(
  conversationId: string,
  attachmentId: string,
  body?: string | null,
  replyToId?: string | null,
): Promise<string> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('send_message', {
    p_conversation_id: conversationId,
    p_body: body ?? null,
    p_attachment_id: attachmentId,
    p_reply_to_id: replyToId ?? null,
  });
  if (error) throw error;
  return data as string;
}

/** Edits one of your own messages. */
export async function editMessage(messageId: string, body: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc('edit_message', {
    p_message_id: messageId,
    p_body: body,
  });
  if (error) throw error;
}

/** Deletes one of your own messages for everyone. */
export async function deleteMessage(messageId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc('delete_message', { p_message_id: messageId });
  if (error) throw error;
}

/** Read receipts written by the other participant in a conversation (for read ticks). */
export async function getReadStatus(
  conversationId: string,
): Promise<Array<{ messageId: string; userId: string; readAt: string }>> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('get_conversation_read_status', {
    p_conversation_id: conversationId,
  });
  if (error) throw error;
  return ((data ?? []) as Array<Record<string, unknown>>).map((r) => ({
    messageId: String(r.message_id),
    userId: String(r.user_id),
    readAt: String(r.read_at),
  }));
}

/** Searches messages within a direct message conversation. */
export async function searchDirectMessages(
  conversationId: string,
  query: string,
  limit = 50,
): Promise<DirectMessage[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('direct_messages')
    .select('id, conversation_id, sender_id, body, attachment_id, reply_to_id, created_at, edited_at')
    .eq('conversation_id', conversationId)
    .ilike('body', `%${query}%`)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return ((data ?? []) as Array<Record<string, unknown>>).map((m) => ({
    id: String(m.id),
    conversationId: String(m.conversation_id),
    senderId: String(m.sender_id),
    body: String(m.body),
    attachmentId: (m.attachment_id as string | null) ?? null,
    replyToId: (m.reply_to_id as string | null) ?? null,
    createdAt: String(m.created_at),
    editedAt: (m.edited_at as string | null) ?? null,
  }));
}

/** Toggles a pin on a direct message. Any participant can pin or unpin. */
export async function togglePinMessage(messageId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc('toggle_pin_message', { p_message_id: messageId });
  if (error) throw error;
}

/** Forwards a direct message to another conversation the user participates in. Returns the new message id. */
export async function forwardMessage(messageId: string, targetConversationId: string): Promise<string> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('forward_message', {
    p_message_id: messageId,
    p_target_conversation_id: targetConversationId,
  });
  if (error) throw error;
  return data as string;
}

/** Updates the current user's last_seen_at. Only their own profile is touched. */
export async function updateLastSeen(): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc('update_last_seen');
  if (error) throw error;
}

/** Gets the ids of pinned messages in a conversation. */
export async function getPinnedMessageIds(conversationId: string): Promise<string[]> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('get_pinned_message_ids', { p_conversation_id: conversationId });
  if (error) throw error;
  return ((data ?? []) as Array<Record<string, unknown>>).map((r) => String(r.message_id));
}

/** Mutes or unmutes the current user for a conversation. Pass null to unmute. */
export async function setConversationMute(conversationId: string, mutedUntil: string | null): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc('set_conversation_mute', {
    p_conversation_id: conversationId,
    p_muted_until: mutedUntil,
  });
  if (error) throw error;
}
