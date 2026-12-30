'use client';

import type { GroupInfo, Sticker } from '@/types';
import { requireSupabase } from './helpers';
import { sendMessageWithAttachment } from './direct-messages';

/** Creates a group conversation with the given members. Returns the conversation id. */
export async function createGroupConversation(name: string, memberIds: string[]): Promise<string> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('create_group_conversation', {
    p_name: name,
    p_member_ids: memberIds,
  });
  if (error) throw error;
  return data as string;
}

/** Adds a member to a group conversation (admin only). */
export async function addGroupMember(conversationId: string, userId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc('add_group_member', {
    p_conversation_id: conversationId,
    p_user_id: userId,
  });
  if (error) throw error;
}

/** Removes a member from a group conversation (admin or self-leave). */
export async function removeGroupMember(conversationId: string, userId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc('remove_group_member', {
    p_conversation_id: conversationId,
    p_user_id: userId,
  });
  if (error) throw error;
}

/** Updates group info (name, description, avatar). Admin only. */
export async function updateGroupInfo(
  conversationId: string,
  name: string,
  description: string | null,
  avatarUrl: string | null,
): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc('update_group_info', {
    p_conversation_id: conversationId,
    p_name: name,
    p_description: description,
    p_avatar_url: avatarUrl,
  });
  if (error) throw error;
}

/** Gets group info + participant list for a conversation. */
export async function getGroupInfo(conversationId: string): Promise<GroupInfo | null> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('get_group_info', {
    p_conversation_id: conversationId,
  });
  if (error) throw error;
  const row = (data ?? [])[0];
  if (!row) return null;
  const participants = (row.participants as Array<Record<string, unknown>> ?? []).map((p) => ({
    userId: String(p.user_id ?? p.userId ?? ''),
    displayName: String(p.display_name ?? p.displayName ?? ''),
    avatarUrl: (p.avatar_url ?? p.avatarUrl ?? null) as string | null,
    role: (p.role as 'admin' | 'member') ?? 'member',
  }));
  return {
    conversationId: String(row.conversation_id),
    name: row.name,
    description: row.description ?? null,
    avatarUrl: row.avatar_url ?? null,
    creatorId: String(row.creator_id),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    memberCount: row.member_count ?? 0,
    participants,
  };
}

/** Uploads a voice message recording and sends it as an attachment. Returns the message id. */
export async function uploadVoiceMessage(
  conversationId: string,
  audioBlob: Blob,
  fileName: string,
): Promise<string> {
  const client = requireSupabase();
  const me = (await client.auth.getUser()).data.user;
  if (!me) throw new Error('Not signed in.');

  const storagePath = `conversations/${conversationId}/${Date.now()}.ogg`;

  const { error: uploadError } = await client.storage
    .from('chat-attachments')
    .upload(storagePath, audioBlob, {
      contentType: 'audio/ogg',
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data, error: attachError } = await client.rpc('create_message_attachment', {
    p_conversation_id: conversationId,
    p_storage_path: storagePath,
    p_file_name: fileName,
    p_mime_type: 'audio/ogg',
    p_file_size: audioBlob.size,
  });

  if (attachError) throw attachError;

  const messageId = await sendMessageWithAttachment(conversationId, data as string, null);
  return messageId;
}

/** Fetches the sticker catalog. */
export async function getStickers(): Promise<Sticker[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('stickers')
    .select('id, emoji, file_name, file_url, mime_type, file_size')
    .order('created_at', { ascending: true });

  if (error) throw error;

  return ((data ?? []) as Array<Record<string, unknown>>).map((r) => ({
    id: String(r.id),
    emoji: String(r.emoji),
    fileName: String(r.file_name),
    fileUrl: String(r.file_url),
    mimeType: String(r.mime_type),
    fileSize: Number(r.file_size),
  }));
}
