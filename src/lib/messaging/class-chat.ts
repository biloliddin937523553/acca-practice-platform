'use client';

import { requireSupabase } from './helpers';

// ---------------------------------------------------------------------------
// Class chat: send text message
// ---------------------------------------------------------------------------

/** Sends a text message in a class group chat. Optionally replies to another message. Returns the new message id. */
export async function sendClassMessage(
  groupId: string,
  body: string,
  replyToId?: string | null,
): Promise<string> {
  const client = requireSupabase();
  const me = (await client.auth.getUser()).data.user;
  if (!me) throw new Error('Not signed in.');

  const { data, error } = await client
    .from('messages')
    .insert({
      group_id: groupId,
      user_id: me.id,
      body,
      reply_to_id: replyToId ?? null,
    })
    .select('id')
    .single();

  if (error) throw error;
  return String(data.id);
}

// ---------------------------------------------------------------------------
// Class chat: upload and attach a file
// ---------------------------------------------------------------------------

/** Uploads a file attachment for a class chat message and returns the attachment id. */
export async function uploadAndAttachClassFile(
  groupId: string,
  file: File,
): Promise<string> {
  const client = requireSupabase();
  const me = (await client.auth.getUser()).data.user;
  if (!me) throw new Error('Not signed in.');

  // First create a placeholder message to get a message_id for the attachment.
  const { data: msgData, error: msgError } = await client
    .from('messages')
    .insert({
      group_id: groupId,
      user_id: me.id,
      body: '',
    })
    .select('id')
    .single();

  if (msgError) throw msgError;
  const messageId = String(msgData.id);

  const fileExt = file.name.split('.').pop() ?? 'bin';
  const storagePath = `class-chats/${groupId}/${messageId}/${Date.now()}.${fileExt}`;

  const { error: uploadError } = await client.storage
    .from('chat-attachments')
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data, error: attachError } = await client.rpc('create_message_attachment', {
    p_conversation_id: groupId, // reuse existing RPC; conversation_id column is flexible
    p_storage_path: storagePath,
    p_file_name: file.name,
    p_mime_type: file.type,
    p_file_size: file.size,
  });

  if (attachError) throw attachError;
  const attachmentId = String(data);

  // Update the message to reference the attachment and set body to file name.
  const { error: updateError } = await client
    .from('messages')
    .update({ attachment_id: attachmentId, body: file.name })
    .eq('id', messageId);

  if (updateError) throw updateError;
  return messageId;
}

// ---------------------------------------------------------------------------
// Class chat: send message with attachment
// ---------------------------------------------------------------------------

/** Sends a class chat message with an existing attachment. Returns the message id. */
export async function sendClassMessageWithAttachment(
  groupId: string,
  attachmentId: string,
  body?: string | null,
  replyToId?: string | null,
): Promise<string> {
  const client = requireSupabase();
  const me = (await client.auth.getUser()).data.user;
  if (!me) throw new Error('Not signed in.');

  const { data, error } = await client
    .from('messages')
    .insert({
      group_id: groupId,
      user_id: me.id,
      body: body ?? null,
      attachment_id: attachmentId,
      reply_to_id: replyToId ?? null,
    })
    .select('id')
    .single();

  if (error) throw error;
  return String(data.id);
}

// ---------------------------------------------------------------------------
// Class chat: read receipts
// ---------------------------------------------------------------------------

/** Marks class chat messages as read by the current user. */
export async function markClassMessagesRead(messageIds: string[]): Promise<void> {
  if (messageIds.length === 0) return;
  const client = requireSupabase();
  const me = (await client.auth.getUser()).data.user;
  if (!me) return;

  const rows = messageIds.map((mid) => ({ message_id: mid, user_id: me.id }));
  const { error } = await client
    .from('class_message_read_receipts')
    .upsert(rows, { onConflict: 'message_id,user_id', ignoreDuplicates: true });

  if (error) throw error;
}

// ---------------------------------------------------------------------------
// Class chat: pinned messages
// ---------------------------------------------------------------------------

/** Gets pinned messages for a class group. */
export async function getPinnedClassMessages(groupId: string): Promise<Array<{
  id: string;
  messageId: string;
  pinnedBy: string;
  pinnedAt: string;
}>> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('pinned_class_messages')
    .select('id, message_id, pinned_by, pinned_at')
    .eq('group_id', groupId)
    .order('pinned_at', { ascending: false });

  if (error) throw error;
  return ((data ?? []) as Array<Record<string, unknown>>).map((r) => ({
    id: String(r.id),
    messageId: String(r.message_id),
    pinnedBy: String(r.pinned_by),
    pinnedAt: String(r.pinned_at),
  }));
}

/** Pins a class chat message. Admin only. */
export async function pinClassMessage(messageId: string, groupId: string): Promise<void> {
  const client = requireSupabase();
  const me = (await client.auth.getUser()).data.user;
  if (!me) throw new Error('Not signed in.');

  const { error } = await client
    .from('pinned_class_messages')
    .insert({ message_id: messageId, group_id: groupId, pinned_by: me.id });

  if (error) throw error;
}

/** Unpins a class chat message. Admin only. */
export async function unpinClassMessage(pinId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('pinned_class_messages').delete().eq('id', pinId);
  if (error) throw error;
}
