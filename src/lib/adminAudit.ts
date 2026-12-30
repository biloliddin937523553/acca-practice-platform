import { getSupabaseClient } from '@/lib/supabase/client';

export type AdminAuditAction =
  | 'ban'
  | 'unban'
  | 'role_change'
  | 'password_reset'
  | 'group_create'
  | 'group_rename'
  | 'group_delete'
  | 'member_remove'
  | 'message_delete'
  | 'message_edit'
  | 'rules_update'
  | 'study_book_upload'
  | 'study_book_remove';

export const ADMIN_AUDIT_LABELS: Record<AdminAuditAction, string> = {
  ban: 'Ban account',
  unban: 'Unban account',
  role_change: 'Change role',
  password_reset: 'Send password reset',
  group_create: 'Create class group',
  group_rename: 'Rename class group',
  group_delete: 'Delete class group',
  member_remove: 'Remove group member',
  message_delete: 'Delete message',
  message_edit: 'Edit message',
  rules_update: 'Update class rules',
  study_book_upload: 'Upload study book',
  study_book_remove: 'Remove study book',
};

export function auditLabel(action: string): string {
  return ADMIN_AUDIT_LABELS[action as AdminAuditAction] ?? action;
}

export function auditDetailText(
  action: string | null | undefined,
  detail: Record<string, unknown> | null | undefined,
  fallbackLabel: string | null | undefined,
): string {
  const d = detail ?? {};
  const text = (d as { text?: string }).text;
  if (typeof text === 'string' && text) return text;

  switch (action) {
    case 'ban':
      return d.reason ? `Banned: ${String(d.reason)}` : 'Banned';
    case 'unban':
      return 'Unbanned';
    case 'role_change':
      return `Role ${d.from ?? '?'} → ${d.to ?? '?'}`;
    case 'password_reset':
      return `Reset email sent to ${String(d.email ?? fallbackLabel ?? '')}`;
    case 'group_create':
      return `Created group ${String(d.name ?? fallbackLabel ?? '')}`;
    case 'group_rename':
      return `Renamed to ${String(d.new_name ?? fallbackLabel ?? '')}`;
    case 'group_delete':
      return `Deleted group ${String(d.name ?? fallbackLabel ?? '')}`;
    case 'member_remove':
      return `Removed ${String(d.name ?? '')} from group`;
    case 'message_delete':
      return d.body ? `Deleted message: "${truncate(String(d.body), 120)}"` : 'Deleted message';
    case 'message_edit':
      return d.newBody ? `Edited message: "${truncate(String(d.newBody), 120)}"` : 'Edited message';
    case 'rules_update':
      return `Class rules updated (${Number(d.length ?? 0)} characters)`;
    case 'study_book_upload':
      return `Uploaded ${String(d.original_name ?? '')}`;
    case 'study_book_remove':
      return `Removed study book`;
    default:
      return fallbackLabel ?? '';
  }
}

function truncate(value: string, max: number): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trim()}…`;
}

/** Writes an audit entry through the security-definer RPC. Returns an error message or null. */
export async function logAdminAction({
  action,
  targetType,
  targetId,
  targetLabel,
  detail,
}: {
  action: AdminAuditAction;
  targetType: string;
  targetId?: string | null;
  targetLabel?: string | null;
  detail?: Record<string, unknown> | null;
}): Promise<string | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return 'Supabase is not configured.';
  const { error } = await supabase.rpc('admin_log_action', {
    p_action: action,
    p_target_type: targetType,
    p_target_id: targetId ?? null,
    p_target_label: targetLabel ?? null,
    p_detail: detail ?? {},
  });
  if (error) return error.message;
  return null;
}
