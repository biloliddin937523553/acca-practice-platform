import { getSupabaseClient } from '@/lib/supabase/client';
import { uiErrorMessage } from '@/lib/errors';
import type {
  AttachmentInfo,
  ChatUser,
  Conversation,
  ConversationParticipant,
  DirectMessage,
  GroupInfo,
  MessageReaction,
  ProfileRow,
  Sticker,
} from '@/types';

/** Returns the supabase client, or throws if not configured. */
function requireSupabase() {
  const client = getSupabaseClient();
  if (!client) throw new Error('Supabase is not configured.');
  return client;
}

/** Maps profile rows to directory entries, dropping the current user and banned accounts. */
function mapDirectoryRows(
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
    }));
}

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

  // Fallback for projects that predate the RPC: read profiles directly.
  const { data: profiles, error: selectError } = await client
    .from('profiles')
    .select('id, display_name, email, avatar_url, role, banned, created_at')
    .order('display_name', { ascending: true });

  if (selectError) throw selectError;
  return mapDirectoryRows((profiles ?? []) as Array<Record<string, unknown>>, currentUserId);
}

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

/** Resolves attachment row ids into signed URLs so private files can be displayed. */
export async function resolveAttachmentUrls(
  attachmentIds: string[],
): Promise<Map<string, AttachmentInfo>> {
  const client = requireSupabase();
  const ids = Array.from(new Set(attachmentIds.filter(Boolean))) as string[];
  const map = new Map<string, AttachmentInfo>();
  if (ids.length === 0) return map;

  const { data, error } = await client
    .from('message_attachments')
    .select('id, storage_path, file_name, mime_type, file_size')
    .in('id', ids);
  if (error) throw error;

  for (const row of (data ?? []) as Array<Record<string, unknown>>) {
    const id = String(row.id);
    const path = String(row.storage_path);
    // Private bucket: mint a signed URL (long expiry so chat history stays
    // visible). The participants-only storage policy still gates access.
    const { data: signed } = await client.storage
      .from('chat-attachments')
      .createSignedUrl(path, 60 * 60 * 24 * 7);
    map.set(id, {
      url: signed?.signedUrl ?? '',
      fileName: (row.file_name as string) ?? 'Attachment',
      mimeType: (row.mime_type as string) ?? '',
      fileSize: Number(row.file_size ?? 0),
    });
  }
  return map;
}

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

/** Fetches messages in a conversation, ordered oldest first. Returns messages (with resolved attachments and reply targets) and whether more exist. */
export async function getMessages(
  conversationId: string,
  limit = 100,
  before?: string,
): Promise<{ messages: DirectMessage[]; hasMore: boolean }> {
  const client = requireSupabase();
  const me = (await client.auth.getUser()).data.user;
  if (!me) return { messages: [], hasMore: false };

  let query = client
    .from('direct_messages')
    .select('id, conversation_id, sender_id, body, attachment_id, reply_to_id, created_at, edited_at')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
    .limit(limit + 1);

  if (before) {
    query = query.lt('created_at', before);
  }

  const { data, error } = await query;
  if (error) throw error;

  const rows = data ?? [];
  const hasMore = rows.length > limit;
  const pageRows = hasMore ? rows.slice(0, limit) : rows;

  // Mark messages as read by the current user.
  await client.rpc('mark_messages_read', { p_conversation_id: conversationId });

  const base: DirectMessage[] = pageRows.map((m) => ({
    id: m.id,
    conversationId: m.conversation_id,
    senderId: m.sender_id,
    body: m.body,
    attachmentId: m.attachment_id ?? null,
    replyToId: m.reply_to_id ?? null,
    createdAt: m.created_at,
    editedAt: m.edited_at ?? null,
  }));

  const attachmentIds = base.map((m) => m.attachmentId).filter(Boolean) as string[];
  const attachmentMap = await resolveAttachmentUrls(attachmentIds);
  return { messages: enrichMessages(base, attachmentMap), hasMore };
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

/** Uploads a file attachment to storage and creates the attachment record. Returns the attachment id. */
export async function uploadAndAttachFile(
  conversationId: string,
  file: File,
): Promise<string> {
  const client = requireSupabase();
  const me = (await client.auth.getUser()).data.user;
  if (!me) throw new Error('Not signed in.');

  const fileExt = file.name.split('.').pop() ?? 'bin';
  const storagePath = `conversations/${conversationId}/${Date.now()}.${fileExt}`;

  const { error: uploadError } = await client.storage
    .from('chat-attachments')
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data, error: attachError } = await client.rpc('create_message_attachment', {
    p_conversation_id: conversationId,
    p_storage_path: storagePath,
    p_file_name: file.name,
    p_mime_type: file.type,
    p_file_size: file.size,
  });

  if (attachError) throw attachError;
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

/** Updates the current user's profile avatar URL. */
export async function updateAvatarUrl(avatarUrl: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('profiles')
    .upsert({ id: (await client.auth.getUser()).data.user?.id, avatar_url: avatarUrl }, {
      onConflict: 'id',
    });
  if (error) throw error;
}

/** Gets the current user's profile. */
export async function getMyProfile(): Promise<ProfileRow | null> {
  const client = requireSupabase();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return null;

  const { data, error } = await client
    .from('profiles')
    .select('id, display_name, email, avatar_url, role, banned, ban_reason, created_at')
    .eq('id', user.id)
    .maybeSingle();

  if (error) throw error;
  return (data ?? null) as ProfileRow | null;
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

/** Toggles an emoji reaction on a message (add if missing, remove if present). */
export async function toggleMessageReaction(messageId: string, emoji: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc('toggle_message_reaction', {
    p_message_id: messageId,
    p_emoji: emoji,
  });
  if (error) throw error;
}

/** Gets all reactions for a message. */
export async function getMessageReactions(messageId: string): Promise<MessageReaction[]> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('get_message_reactions', {
    p_message_id: messageId,
  });
  if (error) throw error;
  return ((data ?? []) as Array<Record<string, unknown>>).map((r) => ({
    messageId: String(r.message_id),
    userId: String(r.user_id),
    emoji: String(r.emoji),
    createdAt: String(r.created_at),
  }));
}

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
  return {
    conversationId: String(row.conversation_id),
    name: row.name,
    description: row.description ?? null,
    avatarUrl: row.avatar_url ?? null,
    creatorId: String(row.creator_id),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    memberCount: row.member_count ?? 0,
    participants: row.participants ?? [],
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

export { uiErrorMessage };
