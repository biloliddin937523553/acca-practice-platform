'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { formatDateTime, formatRelativeTime, percent } from '@/lib/attempts';
import { logAdminAction } from '@/lib/adminAudit';
import { sendPasswordResetEmail } from '@/lib/adminPasswordReset';
import { DEFAULT_CLASS_RULES, MAX_RULES_LENGTH } from '@/lib/classRules';
import { getSupabaseClient } from '@/lib/supabase/client';
import { uiErrorMessage } from '@/lib/errors';
import { toCsv, downloadCsv } from '@/lib/csv';
import {
  getAdminDirectMessages,
  adminEditDirectMessage,
  adminDeleteDirectMessage,
  getAdminMessageReports,
  resolveMessageReport,
} from '@/lib/messaging';
import { useProgress } from '@/components/ProgressProvider';
import type {
  AdminAccount,
  AdminDirectMessage,
  AdminGroup,
  AdminMember,
  AdminMessage,
  AdminNote,
  AccountSort,
  MessageReport,
  SystemStats,
} from './types';
import { useConfirm } from './useConfirm';

interface ProfileRow {
  id: string;
  display_name: string | null;
  email: string | null;
  role: string | null;
  banned: boolean | null;
  ban_reason: string | null;
  created_at?: string | null;
}

interface AccountRpcRow extends ProfileRow {
  last_activity_at: string | null;
  attempt_count: number;
  avg_score_pct: number | null;
  last_attempt_at: string | null;
}

const MESSAGE_PAGE_SIZE = 50;

function mapAccount(row: ProfileRow | AccountRpcRow): AdminAccount {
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
    avg_score_pct: 'avg_score_pct' in row && row.avg_score_pct != null ? Number(row.avg_score_pct) : null,
    last_attempt_at: 'last_attempt_at' in row ? (row.last_attempt_at ?? null) : null,
  };
}

export function useAdminConsole() {
  const { ready, supabaseEnabled, user, isAdmin } = useProgress();
  const { confirm, dialog: confirmDialog } = useConfirm();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [auditWarning, setAuditWarning] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const [accountQuery, setAccountQuery] = useState('');
  const [accountSort, setAccountSort] = useState<AccountSort>('newest');
  const [accountStatusFilter, setAccountStatusFilter] = useState<'all' | 'active' | 'banned'>('all');

  const [messageSearchInput, setMessageSearchInput] = useState('');
  const [messageSearch, setMessageSearch] = useState('');
  const [messageGroupFilter, setMessageGroupFilter] = useState('all');
  const [messagePage, setMessagePage] = useState(1);
  const [messageLoading, setMessageLoading] = useState(false);
  const [messageError, setMessageError] = useState<string | null>(null);

  const [dmSearchInput, setDmSearchInput] = useState('');
  const [dmPage, setDmPage] = useState(1);
  const [dmLoading, setDmLoading] = useState(false);
  const [dmError, setDmError] = useState<string | null>(null);
  const [directMessages, setDirectMessages] = useState<AdminDirectMessage[]>([]);
  const [directMessagesTotal, setDirectMessagesTotal] = useState(0);

  const [reports, setReports] = useState<MessageReport[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState<string | null>(null);

  const [rulesDraft, setRulesDraft] = useState(DEFAULT_CLASS_RULES);
  const [rulesUpdatedAt, setRulesUpdatedAt] = useState<string | null>(null);
  const [groupDrafts, setGroupDraftsState] = useState<Record<string, string>>({});
  const [createGroupDraft, setCreateGroupDraft] = useState('');

  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [groups, setGroups] = useState<AdminGroup[]>([]);
  const [members, setMembers] = useState<AdminMember[]>([]);
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [messagesTotal, setMessagesTotal] = useState(0);
const [auditEntries, setAuditEntries] = useState<{
  id: string | number;
  admin_id: string;
  admin_email: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  target_label: string | null;
  detail: Record<string, unknown> | null;
  created_at: string;
}[]>([]);
const [auditLoading, setAuditLoading] = useState(false);
const [auditError, setAuditError] = useState<string | null>(null);

const [notesByUser, setNotesByUser] = useState<Map<string, AdminNote[]>>(new Map());
const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
const [statsLoading, setStatsLoading] = useState(false);

  const lastMessageKeyRef = useRef('');

  const profileById = useMemo(() => {
    const map = new Map<string, AdminAccount>();
    for (const account of accounts) map.set(account.id, account);
    return map;
  }, [accounts]);

  const groupById = useMemo(() => {
    const map = new Map<string, AdminGroup>();
    for (const group of groups) map.set(group.id, group);
    return map;
  }, [groups]);

  const membersByGroup = useMemo(() => {
    const map = new Map<string, AdminMember[]>();
    for (const member of members) {
      const list = map.get(member.group_id) ?? [];
      list.push(member);
      map.set(member.group_id, list);
    }
    return map;
  }, [members]);

  const visibleAccounts = useMemo(() => {
    const query = accountQuery.trim().toLowerCase();
    const list = accounts.filter((account) => {
      if (!query) return true;
      const name = (account.display_name ?? '').toLowerCase();
      const email = (account.email ?? '').toLowerCase();
      return name.includes(query) || email.includes(query);
    });
    // Apply banned/active filter
    const filtered = accountStatusFilter === 'all'
      ? list
      : accountStatusFilter === 'banned'
        ? list.filter((a) => Boolean(a.banned))
        : list.filter((a) => !Boolean(a.banned));
    return [...filtered].sort((a, b) => {
      const nameA = (a.display_name ?? 'Student').localeCompare(b.display_name ?? 'Student');
      if (accountSort === 'name') return nameA;
      if (accountSort === 'activity') {
        const timeA = a.last_activity_at ? new Date(a.last_activity_at).getTime() : 0;
        const timeB = b.last_activity_at ? new Date(b.last_activity_at).getTime() : 0;
        return Number.isNaN(timeA) ? 0 : Number.isNaN(timeB) ? 0 : timeB - timeA;
      }
      if (accountSort === 'oldest') {
        const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
        return Number.isNaN(timeA) ? 0 : Number.isNaN(timeB) ? 0 : timeA - timeB;
      }
      const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
      const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
      return Number.isNaN(timeA) ? 0 : Number.isNaN(timeB) ? 0 : timeB - timeA;
    });
  }, [accountQuery, accountSort, accountStatusFilter, accounts]);

  const clearMessages = useCallback(() => {
    setActionError(null);
    setNotice(null);
    setAuditWarning(null);
  }, []);

  const runAdminAction = useCallback(
    async (
      key: string,
      action: () => Promise<void>,
      audit?: {
        action: 'ban' | 'unban' | 'role_change' | 'group_rename' | 'group_delete' | 'group_create' | 'member_remove' | 'message_delete' | 'message_edit' | 'rules_update' | 'study_book_upload' | 'study_book_remove';
        targetType: string;
        targetId?: string | null;
        targetLabel?: string | null;
        detail?: Record<string, unknown> | null;
      },
    ) => {
      if (busyKey) return;
      setActionError(null);
      setAuditWarning(null);
      setBusyKey(key);
      try {
        await action();
        if (user && audit) {
          const auditError = await logAdminAction({
            action: audit.action,
            targetType: audit.targetType,
            targetId: audit.targetId ?? null,
            targetLabel: audit.targetLabel ?? null,
            detail: audit.detail ?? null,
          });
          if (auditError) {
            setAuditWarning(`Saved, but the audit log was not recorded: ${uiErrorMessage(auditError)}`);
          }
        }
      } catch (caught) {
        setActionError(uiErrorMessage(caught));
      } finally {
        setBusyKey(null);
      }
    },
    [busyKey, user],
  );

  const loadAudit = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;
    setAuditLoading(true);
    setAuditError(null);
    try {
      const { data, error } = await supabase
        .from('admin_audit_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      setAuditEntries(
        ((data ?? []) as {
          id: string | number;
          admin_id: string;
          admin_email: string | null;
          action: string;
          target_type: string;
          target_id: string | null;
          target_label: string | null;
          detail: Record<string, unknown> | null;
          created_at: string;
        }[]).map((row) => ({
          ...row,
          detail: row.detail ?? {},
        })),
      );
    } catch (caught) {
      setAuditEntries([]);
      setAuditError(uiErrorMessage(caught));
      if (
        caught instanceof Error &&
        /relation .* does not exist|could not find the table/i.test(caught.message)
      ) {
        setAuditWarning('Run supabase/schema.sql to enable the admin audit log.');
      }
    } finally {
      setAuditLoading(false);
    }
  }, [user]);

  const loadCore = useCallback(async (initial = true) => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;

    if (initial) {
      setLoading(true);
      setLoadError(null);
    }

    try {
      const [rulesResult, groupsResult, membersResult] = await Promise.all([
        supabase.from('class_rules').select('body, updated_at').eq('id', 1).maybeSingle(),
        supabase
          .from('class_groups')
          .select('id, name, join_code, created_by, created_at')
          .order('name', { ascending: true }),
        supabase.from('class_members').select('group_id, user_id, joined_at'),
      ]);

      let loadedAccounts: AdminAccount[] = [];
      try {
        const { data, error } = await supabase.rpc('admin_list_accounts');
        if (error) throw error;
        loadedAccounts = ((data ?? []) as AccountRpcRow[]).map(mapAccount);
      } catch (caught) {
        // profiles.email is private now, so the fallback reads only public columns.
        const { data: fallbackData, error: fallbackError } = await supabase
          .from('profiles')
          .select('id, display_name, role, banned, ban_reason, created_at')
          .order('display_name', { ascending: true });
        if (fallbackError) throw fallbackError;

        // The insights RPC is missing on older schemas. Compute the same
        // activity/progress statistics directly from attempts (admins can read
        // all attempts) so every account still shows attempt count, average
        // score and last attempt instead of leaving them blank.
        const { data: attemptRows, error: attemptsError } = await supabase
          .from('attempts')
          .select('user_id, score, total, completed_at');

        const statsByUser = new Map<
          string,
          { count: number; scoreSum: number; totalSum: number; last: string | null }
        >();
        if (!attemptsError) {
          for (const row of (attemptRows ?? []) as Array<{
            user_id: string;
            score: number | null;
            total: number | null;
            completed_at: string | null;
          }>) {
            const entry = statsByUser.get(row.user_id) ?? {
              count: 0,
              scoreSum: 0,
              totalSum: 0,
              last: null,
            };
            entry.count += 1;
            entry.scoreSum += Number(row.score ?? 0);
            entry.totalSum += Number(row.total ?? 0);
            if (row.completed_at && (!entry.last || row.completed_at > entry.last)) {
              entry.last = row.completed_at;
            }
            statsByUser.set(row.user_id, entry);
          }
        }

        loadedAccounts = ((fallbackData ?? []) as ProfileRow[]).map((profile) => {
          const entry = statsByUser.get(profile.id);
          if (!entry) return mapAccount(profile);
          return mapAccount({
            ...profile,
            attempt_count: entry.count,
            avg_score_pct:
              entry.totalSum > 0 ? Math.round((100 * entry.scoreSum) / entry.totalSum) : null,
            last_attempt_at: entry.last,
            last_activity_at: entry.last ?? profile.created_at ?? null,
          });
        });

        if (
          caught instanceof Error &&
          /function .* does not exist|could not find the function/i.test(caught.message) &&
          attemptsError
        ) {
          setLoadError(
            'Run supabase/schema.sql in your Supabase project to enable account insights and audit logging.',
          );
        }
      }

      const firstError = rulesResult.error ?? groupsResult.error ?? membersResult.error;
      if (firstError) {
        setLoadError(uiErrorMessage(firstError));
        if (initial) setLoading(false);
        return;
      }

      setAccounts(loadedAccounts);
      setGroups(((groupsResult.data ?? []) as AdminGroup[]).map((group) => ({
        ...group,
        created_at: group.created_at ?? null,
      })));
      setMembers(((membersResult.data ?? []) as AdminMember[]).map((member) => ({
        ...member,
        joined_at: member.joined_at ?? null,
      })));

      const rulesBody = (rulesResult.data?.body as string | undefined)?.trim();
      setRulesDraft(rulesBody || DEFAULT_CLASS_RULES);
      setRulesUpdatedAt((rulesResult.data?.updated_at as string | undefined) ?? null);

      const drafts: Record<string, string> = {};
      for (const group of groupsResult.data ?? []) {
        drafts[group.id] = group.name;
      }
      setGroupDraftsState(drafts);
      await loadAudit();
      if (initial) setLoading(false);
    } catch (caught) {
      setLoadError(uiErrorMessage(caught));
      if (initial) setLoading(false);
    }
  }, [user, loadAudit]);

  // ---------------------------------------------------------------------------
  // System stats
  // ---------------------------------------------------------------------------

  const loadSystemStats = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase || !user || !isAdmin) return;
    setStatsLoading(true);
    try {
      const [accountsRes, groupsRes, messagesRes, attemptsRes] = await Promise.all([
        supabase.from('profiles').select('id, role, banned'),
        supabase.from('class_groups').select('id', { count: 'exact', head: true }),
        supabase.from('messages').select('id', { count: 'exact', head: true }),
        supabase.from('attempts').select('score, total'),
      ]);
      const accounts = accountsRes.data ?? [];
      const totalAccounts = accounts.length;
      const bannedAccounts = accounts.filter((a) => a.banned).length;
      const adminAccounts = accounts.filter((a) => a.role === 'admin').length;
      const activeAccounts = totalAccounts - bannedAccounts;
      const totalGroups = groupsRes.count ?? 0;
      const totalMessages = messagesRes.count ?? 0;
      const attempts = attemptsRes.data ?? [];
      const totalAttempts = attempts.length;
      const avgScorePct =
        totalAttempts > 0
          ? Math.round(
              (100 *
                attempts.reduce((sum, a) => sum + Number(a.score ?? 0), 0)) /
                attempts.reduce((sum, a) => sum + Number(a.total ?? 0), 0)
            )
          : null;

      setSystemStats({
        totalAccounts,
        activeAccounts,
        bannedAccounts,
        adminAccounts,
        totalGroups,
        totalMessages,
        totalAttempts,
        avgScorePct,
        storageBytes: null,
      });
    } catch (caught) {
      setActionError(uiErrorMessage(caught));
    } finally {
      setStatsLoading(false);
    }
  }, [user, isAdmin]);

  const loadMessages = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase || !user || !isAdmin) return;

    setMessageLoading(true);
    setMessageError(null);
    try {
      let query = supabase
        .from('messages')
        .select('id, group_id, user_id, body, created_at', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range((messagePage - 1) * MESSAGE_PAGE_SIZE, messagePage * MESSAGE_PAGE_SIZE - 1);

      const search = messageSearch.trim();
      if (search) {
        query = query.ilike('body', `%${escapeLike(search)}%`);
      }
      if (messageGroupFilter !== 'all') {
        query = query.eq('group_id', messageGroupFilter);
      }

      const { data, count, error } = await query;
      if (error) throw error;

      setMessages((data ?? []) as AdminMessage[]);
      setMessagesTotal(count ?? 0);

      if ((data?.length ?? 0) === 0 && messagePage > 1 && (count ?? 0) > 0) {
        setMessagePage(messagePage - 1);
        return;
      }
    } catch (caught) {
      setMessageError(uiErrorMessage(caught));
    } finally {
      setMessageLoading(false);
    }
  }, [user, isAdmin, messagePage, messageSearch, messageGroupFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => setMessagePage(1), 0);
    return () => window.clearTimeout(timer);
  }, [messageSearch, messageGroupFilter]);

  useEffect(() => {
    if (!(ready && supabaseEnabled && user && isAdmin)) return;
    const key = `${messageSearch}\u0000${messageGroupFilter}\u0000${messagePage}`;
    if (lastMessageKeyRef.current === key) return;
    lastMessageKeyRef.current = key;
    void loadMessages();
  }, [messageSearch, messageGroupFilter, messagePage, ready, supabaseEnabled, user, isAdmin, loadMessages]);

  useEffect(() => {
    const timer = window.setTimeout(() => setMessageSearch(messageSearchInput.trim()), 0);
    return () => window.clearTimeout(timer);
  }, [messageSearchInput]);

  const loadAll = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([loadCore(false), loadMessages(), loadAudit(), loadSystemStats()]);
    } finally {
      setRefreshing(false);
    }
  }, [loadCore, loadMessages, loadAudit, loadSystemStats]);

  const saveRules = async () => {
    const body = rulesDraft.trim();
    if (!body) throw new Error('Class rules cannot be empty.');
    if (body.length > MAX_RULES_LENGTH) {
      throw new Error(`Keep class rules under ${MAX_RULES_LENGTH} characters.`);
    }
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;

    const { data, error } = await supabase
      .from('class_rules')
      .update({ body, updated_at: new Date().toISOString(), updated_by: user.id })
      .eq('id', 1)
      .select('id, updated_at');
    if (error) throw error;
    if (!data || data.length === 0) {
      throw new Error('The class rules row was not found. Run supabase/schema.sql again.');
    }
    setRulesUpdatedAt((data[0]?.updated_at as string | undefined) ?? new Date().toISOString());
    setNotice('Class rules saved. Everyone sees the new rules on the Class group page.');
    await runAdminAction('save-rules', () => loadCore(), {
      action: 'rules_update',
      targetType: 'class_rules',
      targetId: '1',
      targetLabel: 'Class rules',
      detail: { length: body.length },
    });
  };

  const renameGroup = async (group: AdminGroup) => {
    const name = (groupDrafts[group.id] ?? group.name).trim();
    if (!name) throw new Error('Enter a name for the class group.');
    if (name.length > 60) throw new Error('Keep the group name under 60 characters.');
    if (name === group.name) {
      setNotice('The group name is unchanged.');
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error } = await supabase.from('class_groups').update({ name }).eq('id', group.id);
    if (error) throw error;
    setNotice(`Renamed the group to "${name}".`);
    await runAdminAction('rename-group', () => loadCore(), {
      action: 'group_rename',
      targetType: 'class_group',
      targetId: group.id,
      targetLabel: group.name,
      detail: { previous_name: group.name, new_name: name },
    });
  };

  const deleteGroup = async (group: AdminGroup) => {
    const ok = await confirm({
      id: `delete-group-${group.id}`,
      title: `Delete group "${group.name}"?`,
      message: 'Its messages and memberships will also be deleted. This cannot be undone.',
      destructive: true,
      confirmLabel: 'Delete group',
    });
    if (ok === null) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error } = await supabase.from('class_groups').delete().eq('id', group.id);
    if (error) throw error;
    setNotice(`Deleted the group "${group.name}".`);
    await runAdminAction('delete-group', async () => {
      await loadCore();
      await loadMessages();
    }, {
      action: 'group_delete',
      targetType: 'class_group',
      targetId: group.id,
      targetLabel: group.name,
      detail: { name: group.name },
    });
  };

  const createGroup = async () => {
    const cleanName = createGroupDraft.trim();
    if (!cleanName) throw new Error('Enter a name for the class group.');
    if (cleanName.length > 60) throw new Error('Keep the group name under 60 characters.');
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;
    const { error } = await supabase.rpc('create_class', { p_name: cleanName });
    if (error) throw error;
    setCreateGroupDraft('');
    setNotice(`Class group "${cleanName}" created.`);
    await runAdminAction('group-create', () => loadCore(), {
      action: 'group_create',
      targetType: 'class_group',
      targetLabel: cleanName,
    });
  };

  const removeMember = async (group: AdminGroup, memberId: string) => {
    const profile = profileById.get(memberId);
    const name = (profile?.display_name?.trim() ?? 'this member');
    const ok = await confirm({
      id: `remove-member-${group.id}-${memberId}`,
      title: `Remove ${name} from "${group.name}"?`,
      message: 'They will no longer see this group’s messages or appear in its member list.',
      confirmLabel: 'Remove member',
    });
    if (ok === null) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error } = await supabase
      .from('class_members')
      .delete()
      .eq('group_id', group.id)
      .eq('user_id', memberId);
    if (error) throw error;
    setNotice(`Removed ${name} from "${group.name}".`);
    await runAdminAction('remove-member', () => loadCore(), {
      action: 'member_remove',
      targetType: 'class_membership',
      targetId: memberId,
      targetLabel: name,
      detail: { name, group: group.name },
    });
  };

  const deleteMessage = async (message: AdminMessage) => {
    const ok = await confirm({
      id: `delete-message-${message.id}`,
      title: 'Delete this message?',
      message: 'This cannot be undone.',
      destructive: true,
      confirmLabel: 'Delete message',
    });
    if (ok === null) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error } = await supabase.from('messages').delete().eq('id', message.id);
    if (error) throw error;
    setNotice('Message deleted.');
    await runAdminAction('delete-message', () => loadMessages(), {
      action: 'message_delete',
      targetType: 'message',
      targetId: message.id,
      targetLabel: message.body.slice(0, 80),
      detail: { body: message.body },
    });
  };

  const sendPasswordReset = async (target: AdminAccount) => {
    const targetEmail = target.email?.trim();
    if (!targetEmail) {
      setActionError('This account has no email address on file.');
      return;
    }
    const name = target.display_name?.trim() ?? 'Student';
    const ok = await confirm({
      id: `password-reset-${target.id}`,
      title: `Send password reset to ${targetEmail}?`,
      message: `${name} can use the link in the email to set a new password.`,
      confirmLabel: 'Send reset email',
    });
    if (ok === null) return;
    clearMessages();
    try {
      const { auditLogged } = await sendPasswordResetEmail(targetEmail);
      setNotice(
        `Password reset email sent to ${targetEmail}. Ask ${name} to check their inbox and spam folder.`,
      );
      if (!auditLogged) {
        setAuditWarning('Reset email was sent, but the audit log entry was not recorded.');
      }
    } catch (caught) {
      setActionError(uiErrorMessage(caught));
    }
  };

  const setBan = async (target: AdminAccount, banned: boolean, reason?: string) => {
    if (busyKey) return;
    if (target.id === user?.id) {
      setActionError('You cannot ban your own admin account.');
      return;
    }
    const name = target.display_name?.trim() ?? 'Student';
    // One confirmation dialog for both ban and unban. The reason box is shown only for a ban.
    const value = await confirm({
      id: `ban-${target.id}`,
      title: banned ? `Ban ${name}?` : `Unban ${name}?`,
      message: banned
        ? 'Enter an optional reason. The account will be blocked from using the app and from class chat and groups.'
        : 'They will be able to use the app and post messages and join class groups again.',
      input: banned
        ? {
            label: 'Reason (optional)',
            value: reason ?? 'Banned by admin',
            placeholder: 'Reason for banning this account',
            multiline: true,
            maxLength: 200,
            hint: 'Shown to the account and other admins.',
          }
        : undefined,
      destructive: banned,
      confirmLabel: banned ? 'Ban account' : 'Unban account',
    });
    if (value === null) return;
    const finalReason: string | null = banned ? value.trim() || 'Banned by admin' : null;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    setActionError(null);
    setAuditWarning(null);
    setBusyKey(banned ? 'ban-account' : 'unban-account');
    try {
      const { error } = await supabase.rpc('admin_set_ban', {
        p_user_id: target.id,
        p_banned: banned,
        p_reason: finalReason,
      });
      if (error) throw error;
      setNotice(banned ? `${name} is banned.` : `${name} is no longer banned.`);
      setBusyKey(null);
      await runAdminAction(banned ? 'ban-account' : 'unban-account', () => loadCore(), {
        action: banned ? 'ban' : 'unban',
        targetType: 'account',
        targetId: target.id,
        targetLabel: `${target.display_name ?? name} <${target.email ?? 'no email'}>`,
        detail: { reason: finalReason },
      });
    } catch (caught) {
      setActionError(uiErrorMessage(caught));
    } finally {
      setBusyKey(null);
    }
  };

  const setRole = async (target: AdminAccount, role: 'user' | 'admin') => {
    if (target.id === user?.id) {
      setActionError('You cannot change your own role.');
      return;
    }
    const name = target.display_name?.trim() ?? 'Student';
    const from = target.role ?? 'user';
    const ok = await confirm({
      id: `role-change-${target.id}`,
      title: role === 'admin' ? `Make ${name} an admin?` : `Remove admin from ${name}?`,
      message:
        role === 'admin'
          ? `${name} will be able to use all admin tools.`
          : `${name} will become a normal user. The last admin cannot be removed.`,
      destructive: role === 'user',
      confirmLabel: role === 'admin' ? 'Make admin' : 'Remove admin',
    });
    if (ok === null) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error } = await supabase.rpc('admin_set_role', { p_user_id: target.id, p_role: role });
    if (error) throw error;
    setNotice(`${name} is now ${role === 'admin' ? 'an admin' : 'a user'}.`);
    await runAdminAction('change-role', () => loadCore(), {
      action: 'role_change',
      targetType: 'account',
      targetId: target.id,
      targetLabel: `${name} <${target.email ?? 'no email'}>`,
      detail: { from, to: role },
    });
  };

  // ---------------------------------------------------------------------------
  // Admin notes
  // ---------------------------------------------------------------------------

  const getNotes = async (userId: string): Promise<AdminNote[]> => {
    const supabase = getSupabaseClient();
    if (!supabase) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.rpc('admin_get_notes', { p_user_id: userId });
    if (error) throw error;
    return ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
      id: String(row.id),
      userId: String(row.user_id),
      adminId: String(row.admin_id),
      adminEmail: (row.admin_email as string | null) ?? null,
      note: String(row.note),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
    }));
  };

  const addNote = async (target: AdminAccount, noteText: string): Promise<void> => {
    if (!noteText.trim()) {
      setActionError('Note cannot be empty.');
      return;
    }
    const name = target.display_name?.trim() ?? 'Student';
    const ok = await confirm({
      id: `add-note-${target.id}`,
      title: `Add note to ${name}?`,
      message: 'This private note will be visible to admins only.',
      input: {
        label: 'Note',
        value: noteText.trim(),
        placeholder: 'Your note about this account',
        multiline: true,
        maxLength: 1000,
        hint: 'Visible to admins only.',
      },
      confirmLabel: 'Add note',
    });
    if (ok === null) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error } = await supabase.rpc('admin_add_note', {
      p_user_id: target.id,
      p_note: ok,
    });
    if (error) {
      setActionError(uiErrorMessage(error));
      return;
    }
    setNotice(`Note added to ${name}.`);
    await runAdminAction('add-note', () => {
      return getNotes(target.id).then((notes) => {
        setNotesByUser((prev) => {
          const next = new Map(prev);
          next.set(target.id, notes);
          return next;
        });
      });
    }, {
      action: 'study_book_upload', // closest match; no dedicated note action
      targetType: 'admin_note',
      targetId: target.id,
      targetLabel: `Note added to ${name}`,
      detail: { noteLength: ok.length },
    });
  };

  const editNote = async (note: AdminNote, noteText: string): Promise<void> => {
    if (!noteText.trim()) {
      setActionError('Note cannot be empty.');
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error } = await supabase.rpc('admin_edit_note', {
      p_note_id: note.id,
      p_note: noteText.trim(),
    });
    if (error) {
      setActionError(uiErrorMessage(error));
      return;
    }
    setNotice('Note updated.');
    await runAdminAction('edit-note', () => {
      return getNotes(note.userId).then((notes) => {
        setNotesByUser((prev) => {
          const next = new Map(prev);
          next.set(note.userId, notes);
          return next;
        });
      });
    }, {
      action: 'study_book_upload',
      targetType: 'admin_note',
      targetId: note.id,
      targetLabel: 'Note updated',
      detail: { noteLength: noteText.length },
    });
  };

  const deleteNote = async (note: AdminNote): Promise<void> => {
    const ok = await confirm({
      id: `delete-note-${note.id}`,
      title: 'Delete this note?',
      message: 'This cannot be undone.',
      destructive: true,
      confirmLabel: 'Delete note',
    });
    if (ok === null) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error } = await supabase.rpc('admin_delete_note', { p_note_id: note.id });
    if (error) {
      setActionError(uiErrorMessage(error));
      return;
    }
    setNotice('Note deleted.');
    await runAdminAction('delete-note', () => {
      return getNotes(note.userId).then((notes) => {
        setNotesByUser((prev) => {
          const next = new Map(prev);
          next.set(note.userId, notes);
          return next;
        });
      });
    }, {
      action: 'study_book_remove',
      targetType: 'admin_note',
      targetId: note.id,
      targetLabel: 'Note deleted',
    });
  };

  // ---------------------------------------------------------------------------
  // Bulk actions
  // ---------------------------------------------------------------------------

  const bulkAction = async (
    userIds: string[],
    action: 'ban' | 'unban' | 'set_role_user' | 'set_role_admin',
    reason?: string,
  ): Promise<void> => {
    if (userIds.length === 0 || busyKey) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    setActionError(null);
    setAuditWarning(null);
    setBusyKey('bulk-action');
    let failures: string[] = [];
    try {
      const { data, error } = await supabase.rpc('admin_bulk_action', {
        p_user_ids: userIds,
        p_action: action,
        p_reason: reason ?? null,
      });
      if (error) throw error;
      failures = ((data ?? []) as Array<{ success?: boolean; error?: string | null }>)
        .filter((row) => row.success === false)
        .map((row) => row.error ?? 'Unknown error');
      if (failures.length > 0) {
        setActionError(`Bulk action finished with errors: ${Array.from(new Set(failures)).join('; ')}`);
      } else {
        setNotice(`Bulk ${action} completed for ${userIds.length} account(s).`);
      }
    } catch (caught) {
      setActionError(uiErrorMessage(caught));
      setBusyKey(null);
      return;
    }
    setBusyKey(null);
    await runAdminAction('bulk-action', () => loadCore(), {
      action: action === 'ban' ? 'ban' : action === 'unban' ? 'unban' : 'role_change',
      targetType: 'account',
      targetId: null,
      targetLabel: `${userIds.length} accounts`,
      detail: { action, count: userIds.length, reason, failures },
    });
  };

  // ---------------------------------------------------------------------------
  // Edit any message
  // ---------------------------------------------------------------------------

  const editMessage = async (message: AdminMessage, newBody: string): Promise<void> => {
    if (!newBody.trim()) {
      setActionError('Message cannot be empty.');
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error } = await supabase.rpc('admin_edit_message', {
      p_message_id: message.id,
      p_body: newBody.trim(),
    });
    if (error) {
      setActionError(uiErrorMessage(error));
      return;
    }
    setNotice('Message edited.');
    await runAdminAction('edit-message', () => loadMessages(), {
      action: 'message_edit',
      targetType: 'message',
      targetId: message.id,
      targetLabel: newBody.slice(0, 80),
      detail: { previousBody: message.body, newBody: newBody.trim() },
    });
  };

  // ---------------------------------------------------------------------------
  // Admin: direct messages
  // ---------------------------------------------------------------------------

  const loadDirectMessages = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase || !user || !isAdmin) return;

    setDmLoading(true);
    setDmError(null);
    try {
      const list = await getAdminDirectMessages(dmSearchInput);
      setDirectMessages(list);
      setDirectMessagesTotal(list.length);
    } catch (caught) {
      setDmError(uiErrorMessage(caught));
    } finally {
      setDmLoading(false);
    }
  }, [dmSearchInput, user, isAdmin]);

  const loadReports = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase || !user || !isAdmin) return;

    setReportsLoading(true);
    setReportsError(null);
    try {
      const list = await getAdminMessageReports('pending');
      setReports(list);
    } catch (caught) {
      setReportsError(uiErrorMessage(caught));
    } finally {
      setReportsLoading(false);
    }
  }, [user, isAdmin]);

  const editDirectMessage = async (messageId: string, newBody: string): Promise<void> => {
    if (!newBody.trim()) {
      setActionError('Message cannot be empty.');
      return;
    }
    try {
      await adminEditDirectMessage(messageId, newBody.trim());
      setNotice('Direct message edited.');
      await loadDirectMessages();
      await runAdminAction('edit-direct-message', () => loadDirectMessages(), {
        action: 'message_edit',
        targetType: 'direct_message',
        targetId: messageId,
        targetLabel: newBody.trim().slice(0, 80),
        detail: { newBody: newBody.trim() },
      });
    } catch (caught) {
      setActionError(uiErrorMessage(caught));
    }
  };

  const deleteDirectMessage = async (messageId: string): Promise<void> => {
    const ok = await confirm({
      id: `delete-direct-message-${messageId}`,
      title: 'Delete this direct message?',
      message: 'This cannot be undone.',
      destructive: true,
      confirmLabel: 'Delete message',
    });
    if (ok === null) return;
    try {
      await adminDeleteDirectMessage(messageId);
      setNotice('Direct message deleted.');
      await loadDirectMessages();
      await runAdminAction('delete-direct-message', () => loadDirectMessages(), {
        action: 'message_delete',
        targetType: 'direct_message',
        targetId: messageId,
      });
    } catch (caught) {
      setActionError(uiErrorMessage(caught));
    }
  };

  const resolveReport = async (report: MessageReport, action: 'delete_message' | 'mute_sender' | 'dismiss'): Promise<void> => {
    try {
      await resolveMessageReport(report.id, action);
      setNotice('Report resolved.');
      await loadReports();
      await runAdminAction('resolve-report', () => loadReports(), {
        action: 'message_delete',
        targetType: 'message_report',
        targetId: report.id,
        targetLabel: `Report ${report.id}`,
        detail: { reportId: report.id, action },
      });
      if (action === 'mute_sender' && report.reporterId) {
        // The RPC admin_resolve_report already mutes the message sender.
        // No additional action needed here.
      }
    } catch (caught) {
      setActionError(uiErrorMessage(caught));
    }
  };

  useEffect(() => {
    if (!(ready && supabaseEnabled && user && isAdmin)) return;
    const timer = window.setTimeout(() => {
      void loadCore();
      void loadDirectMessages();
      void loadReports();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [ready, supabaseEnabled, user, isAdmin, loadCore, loadDirectMessages, loadReports]);

  // ---------------------------------------------------------------------------
  // Export accounts CSV
  // ---------------------------------------------------------------------------

  const exportAccounts = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    // Use the admin RPC so emails are only read by an admin (profiles.email is private).
    const { data, error } = await supabase.rpc('admin_list_accounts');
    if (error) {
      setActionError(uiErrorMessage(error));
      return;
    }
    const rows = (data ?? []) as AccountRpcRow[];
    const csvRows = rows.map((row) => ({
      id: String(row.id),
      display_name: row.display_name ?? '',
      email: row.email ?? '',
      role: row.role ?? '',
      banned: Boolean(row.banned) ? 'Yes' : 'No',
      ban_reason: row.ban_reason ?? '',
      created_at: row.created_at ?? '',
      last_activity_at: row.last_activity_at ?? '',
    }));
    const csv = toCsv(
      ['id', 'display_name', 'email', 'role', 'banned', 'ban_reason', 'created_at', 'last_activity_at'],
      csvRows,
    );
    downloadCsv(`admin-accounts-${new Date().toISOString().slice(0, 10)}.csv`, csv);
  }, []);

  // ---------------------------------------------------------------------------
  // Set group draft
  // ---------------------------------------------------------------------------

  const setGroupDraft = useCallback(
    (groupId: string, value: string) => {
      setGroupDraftsState((previous) => ({ ...previous, [groupId]: value }));
    },
    [],
  );

  const banAccount = setBan;

  const accountNote = (account: AdminAccount): string => {
    const parts: string[] = [];
    if (account.created_at) parts.push(`Joined ${formatDateTime(account.created_at)}`);
    if (account.last_activity_at) parts.push(`Last active ${formatRelativeTime(account.last_activity_at)}`);
    else parts.push('Last active unknown');
    if (account.attempt_count) parts.push(`${account.attempt_count} attempt${account.attempt_count === 1 ? '' : 's'}`);
    if (account.avg_score_pct != null) parts.push(`${account.avg_score_pct}% overall`);
    if (account.last_attempt_at) parts.push(`Last attempt ${formatRelativeTime(account.last_attempt_at)}`);
    return parts.join(' · ');
  };

  return {
    // state
    ready,
    supabaseEnabled,
    user,
    isAdmin,
    loading,
    refreshing,
    loadError,
    actionError,
    notice,
    setNotice,
    auditWarning,
    busyKey,
    accounts: visibleAccounts,
    allAccounts: accounts,
    bannedProfiles: accounts.filter((account) => account.banned),
    groups,
    members,
    membersByGroup,
    profileById,
    groupById,
    messages,
    messagesTotal,
    messagePage,
    messagePageSize: MESSAGE_PAGE_SIZE,
    messageSearchInput,
    setMessageSearchInput,
    messageSearch,
    messageGroupFilter,
    setMessageGroupFilter,
    setMessagePage,
    groupDrafts,
    setGroupDraft,
    createGroupDraft,
    setCreateGroupDraft,
    messageLoading,
    messageError,
    dmSearchInput,
    setDmSearchInput,
    dmPage,
    setDmPage,
    dmLoading,
    dmError,
    directMessages,
    directMessagesTotal,
    reports,
    reportsLoading,
    reportsError,
    totalPages: Math.max(1, Math.ceil(messagesTotal / MESSAGE_PAGE_SIZE)),
    rulesDraft,
    setRulesDraft,
    rulesUpdatedAt,
    auditEntries,
    auditLoading,
    auditError,
    // notes & stats
    notesByUser,
    systemStats,
    statsLoading,
    getNotes,
    addNote,
    editNote,
    deleteNote,
    // actions
    loadAll,
    saveRules,
    renameGroup,
    deleteGroup,
    createGroup,
    removeMember,
    deleteMessage,
    editMessage,
    loadDirectMessages,
    editDirectMessage,
    deleteDirectMessage,
    loadReports,
    resolveReport,
    sendPasswordReset,
    setBan,
    banAccount,
    setRole,
    bulkAction,
    exportAccounts,
    loadSystemStats,
    accountSort,
    setAccountSort,
    accountQuery,
    setAccountQuery,
    accountStatusFilter,
    setAccountStatusFilter,
    clearMessages,
    runAdminAction,
    accountNote,
    formatDateTime,
    formatRelativeTime,
    accountPercent: (score: number, total: number) => percent(score, total),
    confirmDialog,
  };
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (match) => `\\${match}`);
}
