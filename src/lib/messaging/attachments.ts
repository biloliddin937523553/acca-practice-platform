'use client';

import type { AttachmentInfo } from '@/types';
import { requireSupabase } from './helpers';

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
