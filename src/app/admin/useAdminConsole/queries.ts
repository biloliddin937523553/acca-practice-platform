'use client';

import { formatDateTime, formatRelativeTime } from '@/lib/attempts';
import type {
  AdminAccount,
  AdminGroup,
  AdminMember,
  AdminMessage,
  AdminNote,
  AccountSort,
  MessageReport,
  SystemStats,
} from '../types';

export interface ProfileRow {
  id: string;
  display_name: string | null;
  email: string | null;
  role: string | null;
  banned: boolean | null;
  ban_reason: string | null;
  created_at?: string | null;
}

export interface AccountRpcRow extends ProfileRow {
  last_activity_at: string | null;
  attempt_count: number;
  avg_score_pct: number | null;
  last_attempt_at: string | null;
}

export const MESSAGE_PAGE_SIZE = 50;

export function mapAccount(row: ProfileRow | AccountRpcRow): AdminAccount {
  return {
    id: row.id,
    display_name: row.display_name ?? null,
    email: row.email ?? null,
    role: row.role ?? null,
    banned: Boolean(row.banned),
    ban_reason: row.ban_reason ?? null,
    created_at: row.created_at ?? null,
    last_activity_at: 'last_activity_at' in row ? (row.last_activity_at ?? null) : null,
    attempt_count: 'attempt_count' in row ? Number(row.attempt_count ?? 0) : 0,
    avg_score_pct:
      'avg_score_pct' in row && row.avg_score_pct != null ? Number(row.avg_score_pct) : null,
    last_attempt_at: 'last_attempt_at' in row ? (row.last_attempt_at ?? null) : null,
  };
}

export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (match) => `\\${match}`);
}

/** Builds a human-readable account summary line from an admin account row. */
export function accountNote(account: AdminAccount): string {
  const parts: string[] = [];
  if (account.created_at) parts.push(`Joined ${formatDateTime(account.created_at)}`);
  if (account.last_activity_at)
    parts.push(`Last active ${formatRelativeTime(account.last_activity_at)}`);
  else parts.push('Last active unknown');
  if (account.attempt_count)
    parts.push(`${account.attempt_count} attempt${account.attempt_count === 1 ? '' : 's'}`);
  if (account.avg_score_pct != null) parts.push(`${account.avg_score_pct}% overall`);
  if (account.last_attempt_at)
    parts.push(`Last attempt ${formatRelativeTime(account.last_attempt_at)}`);
  return parts.join(' · ');
}

export type {
  AdminAccount,
  AdminGroup,
  AdminMember,
  AdminMessage,
  AdminNote,
  AccountSort,
  MessageReport,
  SystemStats,
};
