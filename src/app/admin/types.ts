import type { AttemptMode } from '@/types';

export interface AdminAccount {
  id: string;
  display_name: string | null;
  email: string | null;
  role: string | null;
  banned: boolean | null;
  ban_reason: string | null;
  created_at: string | null;
  last_activity_at: string | null;
  attempt_count: number;
  avg_score_pct: number | null;
  last_attempt_at: string | null;
}

export interface AdminGroup {
  id: string;
  name: string;
  join_code: string;
  created_by: string;
  created_at: string | null;
}

export interface AdminMember {
  group_id: string;
  user_id: string;
  joined_at?: string | null;
}

export interface AdminMessage {
  id: string;
  group_id: string;
  user_id: string;
  body: string;
  created_at: string;
}

export interface AdminDirectMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderEmail: string;
  recipientId: string;
  recipientName: string;
  recipientEmail: string;
  body: string;
  createdAt: string;
}

export type MessageReportStatus = 'pending' | 'resolved' | 'dismissed';
export type MessageReportAction = 'delete_message' | 'mute_sender' | 'dismiss';

export interface MessageReport {
  id: string;
  messageId: string;
  messageType: 'class' | 'direct';
  reporterId: string;
  reporterName: string;
  reason: string;
  status: MessageReportStatus;
  adminId: string | null;
  adminAction: MessageReportAction | null;
  resolvedAt: string | null;
  createdAt: string;
}

export interface AdminAuditRow {
  id: string | number;
  admin_id: string;
  admin_email: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  target_label: string | null;
  detail: Record<string, unknown> | null;
  created_at: string;
}

export interface AdminAttempt {
  id: string;
  paper_id: string;
  mode: AttemptMode;
  topic_id: string | null;
  started_at: string;
  completed_at: string;
  score: number;
  total: number;
  duration_seconds: number;
}

export interface AdminAttemptAnswer {
  id: string;
  attempt_id: string;
  question_id: string;
  selected_answer: string | null;
  is_correct: boolean;
  awarded_marks: number | null;
  max_marks: number | null;
  is_written: boolean | null;
  answered_at: string | null;
}

export type AccountSort = 'newest' | 'oldest' | 'name' | 'activity';

/** A private admin note on a user account. */
export interface AdminNote {
  id: string;
  userId: string;
  adminId: string;
  adminEmail: string | null;
  note: string;
  createdAt: string;
  updatedAt: string;
}

/** System health / statistics snapshot. */
export interface SystemStats {
  totalAccounts: number;
  activeAccounts: number;
  bannedAccounts: number;
  adminAccounts: number;
  totalGroups: number;
  totalMessages: number;
  totalAttempts: number;
  avgScorePct: number | null;
  storageBytes: number | null;
}
