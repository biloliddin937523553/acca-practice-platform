'use client';

import type { AdminDirectMessage, MessageReport } from '@/types';
import { requireSupabase } from './helpers';

// ---------------------------------------------------------------------------
// Admin: direct message oversight
// ---------------------------------------------------------------------------

/** Fetches direct messages for admin review, with optional search. */
export async function getAdminDirectMessages(
  search?: string | null,
  limit = 50,
  offset = 0,
): Promise<AdminDirectMessage[]> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('admin_list_direct_messages', {
    p_search: search ?? null,
    p_limit: limit,
    p_offset: offset,
  });

  if (error) throw error;
  return ((data ?? []) as Array<Record<string, unknown>>).map((r) => ({
    id: String(r.id),
    conversationId: String(r.conversation_id),
    senderId: String(r.sender_id),
    senderName: String(r.sender_name ?? 'Unknown'),
    senderEmail: String(r.sender_email ?? ''),
    recipientId: String(r.recipient_id),
    recipientName: String(r.recipient_name ?? 'Unknown'),
    recipientEmail: String(r.recipient_email ?? ''),
    body: String(r.body),
    createdAt: String(r.created_at),
  }));
}

/** Edits any direct message. Admin only. */
export async function adminEditDirectMessage(messageId: string, body: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc('admin_edit_direct_message', {
    p_message_id: messageId,
    p_body: body,
  });
  if (error) throw error;
}

/** Deletes any direct message. Admin only. */
export async function adminDeleteDirectMessage(messageId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc('admin_delete_direct_message', {
    p_message_id: messageId,
  });
  if (error) throw error;
}

// ---------------------------------------------------------------------------
// Admin: message reports
// ---------------------------------------------------------------------------

/** Reports a message for moderation. */
export async function reportMessage(
  messageId: string,
  messageType: 'class' | 'direct',
  reason: string,
): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc('report_message', {
    p_message_id: messageId,
    p_message_type: messageType,
    p_reason: reason,
  });
  if (error) throw error;
}

/** Fetches message reports for admin review. Admin only. */
export async function getAdminMessageReports(status = 'pending'): Promise<MessageReport[]> {
  const client = requireSupabase();
  const { data, error } = await client.rpc('admin_get_message_reports', {
    p_status: status,
  });

  if (error) throw error;
  return ((data ?? []) as Array<Record<string, unknown>>).map((r) => ({
    id: String(r.id),
    messageId: String(r.message_id),
    messageType: String(r.message_type) as 'class' | 'direct',
    reporterId: String(r.reporter_id),
    reporterName: String(r.reporter_name ?? 'Unknown'),
    reason: String(r.reason),
    status: String(r.status) as 'pending' | 'resolved' | 'dismissed',
    adminId: r.admin_id ? String(r.admin_id) : null,
    adminAction: r.admin_action
      ? (String(r.admin_action) as 'delete_message' | 'mute_sender' | 'dismiss')
      : null,
    resolvedAt: r.resolved_at ? String(r.resolved_at) : null,
    createdAt: String(r.created_at),
  }));
}

/** Resolves a message report. Admin only. */
export async function resolveMessageReport(
  reportId: string,
  action: 'delete_message' | 'mute_sender' | 'dismiss',
): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc('admin_resolve_report', {
    p_report_id: reportId,
    p_action: action,
  });
  if (error) throw error;
}

// ---------------------------------------------------------------------------
// Admin: temporary mute
// ---------------------------------------------------------------------------

/** Temporarily mutes a user by setting ban_expires_at. Admin only. */
export async function adminSetMute(userId: string, expiresAt: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc('admin_set_mute', {
    p_user_id: userId,
    p_expires_at: expiresAt,
  });
  if (error) throw error;
}
