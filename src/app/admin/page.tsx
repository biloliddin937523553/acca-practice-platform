'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Clock,
  KeyRound,
  MessageCircle,
  RefreshCw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users,
  XCircle,
} from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { StudyBookManager } from '@/components/StudyBookManager';
import { useProgress } from '@/components/ProgressProvider';
import { formatDateTime } from '@/lib/attempts';
import { uiErrorMessage } from '@/lib/errors';
import { DEFAULT_CLASS_RULES, MAX_RULES_LENGTH } from '@/lib/classRules';
import { getSupabaseClient } from '@/lib/supabase/client';
import '../study/study.css';
import './admin-accounts.css';

interface AdminProfileRow {
  id: string;
  display_name: string | null;
  email: string | null;
  role: string | null;
  banned: boolean | null;
  ban_reason: string | null;
  created_at?: string | null;
}

type AccountSort = 'newest' | 'oldest' | 'name' | 'activity';

function timeValue(iso: string | null | undefined): number {
  if (!iso) return 0;
  const time = new Date(iso).getTime();
  return Number.isNaN(time) ? 0 : time;
}

interface AdminGroupRow {
  id: string;
  name: string;
  join_code: string;
  created_by: string;
  created_at?: string | null;
}

interface AdminMemberRow {
  group_id: string;
  user_id: string;
}

interface AdminMessageRow {
  id: string;
  group_id: string;
  user_id: string;
  body: string;
  created_at: string;
}

function displayNameOf(profile: AdminProfileRow | undefined, fallback = 'Student'): string {
  return profile?.display_name?.trim() || fallback;
}

export default function AdminPage() {
  const { ready, supabaseEnabled, user, displayName, isAdmin } = useProgress();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const [rulesDraft, setRulesDraft] = useState(DEFAULT_CLASS_RULES);
  const [rulesUpdatedAt, setRulesUpdatedAt] = useState<string | null>(null);

  const [profiles, setProfiles] = useState<AdminProfileRow[]>([]);
  const [groups, setGroups] = useState<AdminGroupRow[]>([]);
  const [members, setMembers] = useState<AdminMemberRow[]>([]);
  const [messages, setMessages] = useState<AdminMessageRow[]>([]);
  const [lastActivity, setLastActivity] = useState<Record<string, string | null>>({});
  const [groupDrafts, setGroupDrafts] = useState<Record<string, string>>({});
  const [messageFilter, setMessageFilter] = useState<string>('all');
  const [accountQuery, setAccountQuery] = useState('');
  const [accountSort, setAccountSort] = useState<AccountSort>('newest');

  const profileById = useMemo(() => {
    const map = new Map<string, AdminProfileRow>();
    for (const profile of profiles) map.set(profile.id, profile);
    return map;
  }, [profiles]);

  const groupById = useMemo(() => {
    const map = new Map<string, AdminGroupRow>();
    for (const group of groups) map.set(group.id, group);
    return map;
  }, [groups]);

  const visibleAccounts = useMemo(() => {
    const query = accountQuery.trim().toLowerCase();
    const list = profiles.filter((profile) => {
      if (!query) return true;
      const name = (profile.display_name ?? '').toLowerCase();
      const email = (profile.email ?? '').toLowerCase();
      return name.includes(query) || email.includes(query);
    });
    return [...list].sort((a, b) => {
      if (accountSort === 'name') return displayNameOf(a).localeCompare(displayNameOf(b));
      if (accountSort === 'activity') {
        return timeValue(lastActivity[b.id]) - timeValue(lastActivity[a.id]);
      }
      if (accountSort === 'oldest') {
        return timeValue(a.created_at) - timeValue(b.created_at);
      }
      return timeValue(b.created_at) - timeValue(a.created_at);
    });
  }, [accountQuery, accountSort, lastActivity, profiles]);

  const loadData = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;

    setLoading(true);
    setLoadError(null);

    // Last activity comes from an optional admin function. Ignore it if the schema has not been re-run yet.
    const activityPromise = supabase.rpc('admin_list_accounts');

    const [rulesResult, profilesResult, groupsResult, membersResult, messagesResult] =
      await Promise.all([
        supabase.from('class_rules').select('body, updated_at').eq('id', 1).maybeSingle(),
        supabase
          .from('profiles')
          .select('id, display_name, email, role, banned, ban_reason, created_at')
          .order('display_name', { ascending: true }),
        supabase
          .from('class_groups')
          .select('id, name, join_code, created_by, created_at')
          .order('name', { ascending: true }),
        supabase.from('class_members').select('group_id, user_id'),
        supabase
          .from('messages')
          .select('id, group_id, user_id, body, created_at')
          .order('created_at', { ascending: false })
          .limit(500),
      ]);

    const firstError =
      rulesResult.error ??
      profilesResult.error ??
      groupsResult.error ??
      membersResult.error ??
      messagesResult.error;

    if (firstError) {
      setLoadError(uiErrorMessage(firstError));
      setLoading(false);
      return;
    }

    const loadedProfiles = (profilesResult.data ?? []) as AdminProfileRow[];
    const loadedGroups = (groupsResult.data ?? []) as AdminGroupRow[];
    const loadedMembers = (membersResult.data ?? []) as AdminMemberRow[];
    const loadedMessages = (messagesResult.data ?? []) as AdminMessageRow[];
    const rulesBody = (rulesResult.data?.body as string | undefined)?.trim();

    const activityResult = await activityPromise;
    const activityMap: Record<string, string | null> = {};
    if (!activityResult.error) {
      for (const row of (activityResult.data ?? []) as {
        id: string;
        last_activity_at: string | null;
      }[]) {
        activityMap[row.id] = row.last_activity_at ?? null;
      }
    }

    setProfiles(loadedProfiles);
    setGroups(loadedGroups);
    setMembers(loadedMembers);
    setMessages(loadedMessages);
    setLastActivity(activityMap);
    setRulesDraft(rulesBody || DEFAULT_CLASS_RULES);
    setRulesUpdatedAt((rulesResult.data?.updated_at as string | undefined) ?? null);

    const drafts: Record<string, string> = {};
    for (const group of loadedGroups) drafts[group.id] = group.name;
    setGroupDrafts(drafts);

    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (!(ready && supabaseEnabled && user && isAdmin)) return;
    const timer = window.setTimeout(() => {
      void loadData();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isAdmin, loadData, ready, supabaseEnabled, user]);

  const clearMessages = () => {
    setActionError(null);
    setNotice(null);
  };

  const runAction = async (key: string, action: () => Promise<void>) => {
    if (busyKey) return;
    clearMessages();
    setBusyKey(key);
    try {
      await action();
    } catch (caught) {
      setActionError(uiErrorMessage(caught));
    } finally {
      setBusyKey(null);
    }
  };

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
    await loadData();
  };

  const renameGroup = async (group: AdminGroupRow) => {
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
    await loadData();
  };

  const deleteGroup = async (group: AdminGroupRow) => {
    if (
      typeof window !== 'undefined' &&
      !window.confirm(
        `Delete the group "${group.name}"? Its messages and memberships will also be deleted. This cannot be undone.`,
      )
    ) {
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error } = await supabase.from('class_groups').delete().eq('id', group.id);
    if (error) throw error;
    setNotice(`Deleted the group "${group.name}".`);
    await loadData();
  };

  const removeMember = async (group: AdminGroupRow, memberId: string) => {
    const profile = profileById.get(memberId);
    const name = displayNameOf(profile, 'this member');
    if (
      typeof window !== 'undefined' &&
      !window.confirm(`Remove ${name} from "${group.name}"?`)
    ) {
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error } = await supabase
      .from('class_members')
      .delete()
      .eq('group_id', group.id)
      .eq('user_id', memberId);
    if (error) throw error;
    setNotice(`Removed ${name} from "${group.name}".`);
    await loadData();
  };

  const deleteMessage = async (message: AdminMessageRow) => {
    if (typeof window !== 'undefined' && !window.confirm('Delete this message? This cannot be undone.')) {
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error } = await supabase.from('messages').delete().eq('id', message.id);
    if (error) throw error;
    setMessages((previous) => previous.filter((item) => item.id !== message.id));
    setNotice('Message deleted.');
  };

  const sendPasswordReset = async (target: AdminProfileRow) => {
    const targetEmail = target.email?.trim();
    if (!targetEmail) {
      throw new Error('This account has no email address on file.');
    }
    const name = displayNameOf(target);
    if (
      typeof window !== 'undefined' &&
      !window.confirm(
        `Send a password reset email to ${targetEmail}? ${name} can use the link in the email to set a new password.`,
      )
    ) {
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error } = await supabase.auth.resetPasswordForEmail(targetEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
    setNotice(
      `Password reset email sent to ${targetEmail}. Ask ${name} to check their inbox and spam folder.`,
    );
  };

  const setBan = async (target: AdminProfileRow, banned: boolean) => {
    if (target.id === user?.id) {
      setActionError('You cannot ban your own admin account.');
      return;
    }
    const name = displayNameOf(target);
    let reason: string | null = null;
    if (banned) {
      const answer =
        typeof window !== 'undefined'
          ? window.prompt(`Reason for banning ${name} (optional):`, 'Banned by admin')
          : 'Banned by admin';
      if (answer === null) return;
      reason = answer.trim() || 'Banned by admin';
    } else if (
      typeof window !== 'undefined' &&
      !window.confirm(`Unban ${name}? They will be able to post and join groups again.`)
    ) {
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;
    const { error } = await supabase.rpc('admin_set_ban', {
      p_user_id: target.id,
      p_banned: banned,
      p_reason: banned ? reason : null,
    });
    if (error) throw error;
    setNotice(banned ? `${name} is banned.` : `${name} is no longer banned.`);
    await loadData();
  };

  if (!ready) return <LoadingState label="Loading admin area…" />;

  if (!supabaseEnabled || !user) {
    return (
      <div>
        <div className="page-head">
          <div>
            <p className="eyebrow">Admin</p>
            <h1 className="page-title">Admin area</h1>
          </div>
        </div>
        <div className="card empty-state">
          <span className="empty-icon">
            <ShieldAlert size={30} aria-hidden="true" />
          </span>
          <h2>Admin tools need Supabase accounts</h2>
          <p>
            Admin tools are stored in Supabase and are only available to a signed-in admin account.
            The app is in local mode or nobody is signed in right now.
          </p>
          <div className="empty-actions">
            <Link href="/login" className="btn btn-primary">
              Sign in
            </Link>
            <Link href="/" className="btn btn-secondary">
              <ArrowLeft size={17} aria-hidden="true" /> Back to dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div>
        <div className="page-head">
          <div>
            <p className="eyebrow">Admin</p>
            <h1 className="page-title">Admin area</h1>
          </div>
        </div>
        <div className="card empty-state">
          <span className="empty-icon empty-icon-warn">
            <ShieldAlert size={30} aria-hidden="true" />
          </span>
          <h2>Not allowed</h2>
          <p>
            You do not have access to the admin area. This page is only for class admins. Your
            account ({displayName}) is a normal user account.
          </p>
          <p className="admin-help-text">
            If you should be an admin, the project owner must make your account an admin in the
            Supabase SQL Editor (see the README).
          </p>
          <div className="empty-actions">
            <Link href="/" className="btn btn-primary">
              <ArrowLeft size={17} aria-hidden="true" /> Back to dashboard
            </Link>
            <Link href="/class" className="btn btn-secondary">
              Open class group
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const bannedProfiles = profiles.filter((profile) => profile.banned);
  const filteredMessages =
    messageFilter === 'all'
      ? messages
      : messages.filter((message) => message.user_id === messageFilter);

  const renderBanButton = (profile: AdminProfileRow | undefined, keyPrefix: string) => {
    if (!profile) return null;
    if (profile.id === user.id) {
      return <span className="chip chip-soft">You</span>;
    }
    const banned = Boolean(profile.banned);
    const key = `${keyPrefix}-ban-${profile.id}`;
    return (
      <button
        type="button"
        className={`btn btn-sm ${banned ? 'btn-secondary' : 'btn-ghost admin-danger'}`}
        onClick={() =>
          void runAction(key, () => setBan(profile, !banned))
        }
        disabled={busyKey === key}
      >
        {banned ? (
          <>
            <UserCheck size={15} aria-hidden="true" /> Unban
          </>
        ) : (
          <>
            <UserX size={15} aria-hidden="true" /> Ban
          </>
        )}
      </button>
    );
  };

  return (
    <div className="admin-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Class admin</p>
          <h1 className="page-title">Admin area</h1>
          <p className="page-subtitle">
            See every registered account, send password reset emails, upload private study books,
            set class rules, manage class groups, read and delete messages from every user, and ban
            or unban accounts. Changes apply for everyone in the cloud database.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => void loadData()}
          disabled={loading}
        >
          <RefreshCw size={16} aria-hidden="true" /> {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      <div className="card admin-banner-card">
        <ShieldCheck size={19} aria-hidden="true" />
        <span>
          You are signed in as a class admin ({user.email ?? displayName}). Admin actions are
          checked again by the database security rules.
        </span>
      </div>

      {loadError || actionError || notice ? (
        <div
          className={`banner ${loadError || actionError ? 'banner-error' : 'banner-success'}`}
          role={loadError || actionError ? 'alert' : 'status'}
        >
          {loadError || actionError ? (
            <XCircle size={19} aria-hidden="true" />
          ) : (
            <Check size={19} aria-hidden="true" />
          )}
          <div className="banner-body">
            <span>{loadError ?? actionError ?? notice}</span>
          </div>
        </div>
      ) : null}

      <div className="stats-grid admin-stats">
        <div className="card stat-card">
          <span className="stat-icon stat-teal">
            <Users size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Accounts</p>
            <p className="stat-value">{profiles.length}</p>
            <p className="stat-note">{bannedProfiles.length} banned</p>
          </div>
        </div>
        <div className="card stat-card">
          <span className="stat-icon stat-blue">
            <Users size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Class groups</p>
            <p className="stat-value">{groups.length}</p>
            <p className="stat-note">{members.length} memberships in total</p>
          </div>
        </div>
        <div className="card stat-card">
          <span className="stat-icon stat-amber">
            <MessageCircle size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Messages</p>
            <p className="stat-value">{messages.length}</p>
            <p className="stat-note">Latest 500 messages across all groups</p>
          </div>
        </div>
        <div className="card stat-card">
          <span className="stat-icon stat-rose">
            <ShieldAlert size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Banned accounts</p>
            <p className="stat-value">{bannedProfiles.length}</p>
            <p className="stat-note">Cannot post or join groups</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="card class-loading">
          <span className="spinner" aria-hidden="true" /> Loading admin data…
        </div>
      ) : (
        <>
          <section className="card admin-section" aria-label="All accounts">
            <div className="admin-section-head">
              <div>
                <h2>All accounts</h2>
                <p>
                  Every registered account with its name, email, registration date, role, banned
                  status and last activity. Search by name or email, and sort the list.
                </p>
              </div>
              <span className="chip chip-soft">
                <Users size={14} aria-hidden="true" />
                {profiles.length} account{profiles.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="admin-account-note">
              <ShieldCheck size={17} aria-hidden="true" />
              <span>
                Passwords cannot be viewed for security. Supabase stores every password in a
                hashed (scrambled) form, and no one can read it, not even an admin. If a user
                forgets their password, use <strong>Send password reset</strong> to email them a
                link to set a new one.
              </span>
            </div>

            <div className="admin-filter-row admin-accounts-tools">
              <label className="sr-only" htmlFor="account-search">
                Search accounts
              </label>
              <input
                id="account-search"
                className="input admin-account-search"
                type="search"
                placeholder="Search by name or email"
                value={accountQuery}
                onChange={(event) => setAccountQuery(event.target.value)}
              />
              <label htmlFor="account-sort">Sort by</label>
              <select
                id="account-sort"
                className="input admin-select"
                value={accountSort}
                onChange={(event) => setAccountSort(event.target.value as AccountSort)}
              >
                <option value="newest">Newest registration</option>
                <option value="oldest">Oldest registration</option>
                <option value="name">Name (A-Z)</option>
                <option value="activity">Last activity</option>
              </select>
              {accountQuery ? (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setAccountQuery('')}
                >
                  Clear search
                </button>
              ) : null}
            </div>

            {visibleAccounts.length === 0 ? (
              <div className="admin-empty-inline">
                {profiles.length === 0
                  ? 'No accounts have registered yet.'
                  : 'No accounts match your search.'}
              </div>
            ) : (
              <ul className="admin-member-list">
                {visibleAccounts.map((profile) => {
                  const activity = lastActivity[profile.id];
                  const resetKey = `reset-${profile.id}`;
                  return (
                    <li key={profile.id} className="admin-member-row">
                      <span className="admin-member-main">
                        <span className="admin-member-name">
                          {displayNameOf(profile)}
                          {profile.id === user.id ? <span className="you-chip">You</span> : null}
                          <span className={profile.role === 'admin' ? 'chip chip-soft' : 'chip'}>
                            {profile.role === 'admin' ? 'Admin' : 'User'}
                          </span>
                          {profile.banned ? <span className="chip chip-bad">Banned</span> : null}
                        </span>
                        <span className="admin-member-email">
                          {profile.email ?? 'No email on file'}
                        </span>
                        <span className="admin-account-meta">
                          <span>
                            Joined {profile.created_at ? formatDateTime(profile.created_at) : 'unknown'}
                          </span>
                          <span>
                            Last active {activity ? formatDateTime(activity) : 'unknown'}
                          </span>
                          <span>Password hidden</span>
                        </span>
                      </span>
                      <span className="admin-row-actions">
                        {renderBanButton(profile, 'account')}
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() =>
                            void runAction(resetKey, () => sendPasswordReset(profile))
                          }
                          disabled={busyKey === resetKey || !profile.email}
                          title={
                            profile.email
                              ? `Send a password reset email to ${profile.email}`
                              : 'This account has no email address'
                          }
                        >
                          <KeyRound size={15} aria-hidden="true" />
                          {busyKey === resetKey ? 'Sending…' : 'Send password reset'}
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="card admin-section" aria-label="Study books">
            <div className="admin-section-head">
              <div>
                <h2>Study books</h2>
                <p>
                  Upload or replace the private PDF for FR and TX. Files go to the private
                  study-books bucket, not the public website. Only admins can open the book pages.
                  Each file can be up to 50 MB.
                </p>
              </div>
              <span className="chip chip-soft">
                <BookOpen size={14} aria-hidden="true" /> Admin only
              </span>
            </div>
            <div className="study-book-admin-grid">
              <StudyBookManager paper="fr" />
              <StudyBookManager paper="tx" />
            </div>
          </section>

          <section className="card admin-section" aria-label="Class rules">
            <div className="admin-section-head">
              <div>
                <h2>Class rules</h2>
                <p>
                  This text is shown at the top of the Class group page for everyone. Keep it
                  short and clear.
                </p>
              </div>
              <span className="chip chip-soft">
                <Clock size={14} aria-hidden="true" />
                {rulesUpdatedAt ? `Updated ${formatDateTime(rulesUpdatedAt)}` : 'Default rules'}
              </span>
            </div>
            <label className="sr-only" htmlFor="class-rules-body">
              Class rules text
            </label>
            <textarea
              id="class-rules-body"
              className="written-textarea admin-rules-textarea"
              rows={7}
              maxLength={MAX_RULES_LENGTH}
              value={rulesDraft}
              onChange={(event) => setRulesDraft(event.target.value)}
            />
            <div className="admin-section-actions">
              <span className="admin-counter">
                {rulesDraft.trim().length} / {MAX_RULES_LENGTH} characters
              </span>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void runAction('save-rules', saveRules)}
                disabled={busyKey === 'save-rules' || rulesDraft.trim().length === 0}
              >
                <Save size={16} aria-hidden="true" />
                {busyKey === 'save-rules' ? 'Saving…' : 'Save class rules'}
              </button>
            </div>
          </section>

          <section aria-label="Class groups">
            <div className="admin-section-title">
              <h2>Manage class groups</h2>
              <p className="section-subtitle">
                Rename or delete any group, remove a member, or ban a member.
              </p>
            </div>
            {groups.length === 0 ? (
              <div className="card admin-empty">No class groups exist yet.</div>
            ) : (
              <div className="admin-group-list">
                {groups.map((group) => {
                  const groupMembers = members
                    .filter((row) => row.group_id === group.id)
                    .map((row) => profileById.get(row.user_id))
                    .filter((profile): profile is AdminProfileRow => Boolean(profile))
                    .sort((a, b) => displayNameOf(a).localeCompare(displayNameOf(b)));
                  const renameKey = `rename-${group.id}`;
                  return (
                    <article key={group.id} className="card admin-group-card">
                      <div className="admin-group-head">
                        <div>
                          <h3>{group.name}</h3>
                          <p>
                            Join code <code>{group.join_code}</code> · {groupMembers.length}{' '}
                            member{groupMembers.length === 1 ? '' : 's'}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm admin-danger"
                          onClick={() => void runAction(`delete-${group.id}`, () => deleteGroup(group))}
                          disabled={busyKey === `delete-${group.id}`}
                        >
                          <Trash2 size={15} aria-hidden="true" /> Delete group
                        </button>
                      </div>

                      <form
                        className="form-row admin-rename-row"
                        onSubmit={(event) => {
                          event.preventDefault();
                          void runAction(renameKey, () => renameGroup(group));
                        }}
                      >
                        <label className="sr-only" htmlFor={`rename-${group.id}`}>
                          New name for {group.name}
                        </label>
                        <input
                          id={`rename-${group.id}`}
                          className="input"
                          type="text"
                          maxLength={60}
                          value={groupDrafts[group.id] ?? group.name}
                          onChange={(event) =>
                            setGroupDrafts((previous) => ({
                              ...previous,
                              [group.id]: event.target.value,
                            }))
                          }
                        />
                        <button
                          type="submit"
                          className="btn btn-secondary"
                          disabled={
                            busyKey === renameKey ||
                            (groupDrafts[group.id] ?? group.name).trim() === group.name
                          }
                        >
                          Rename
                        </button>
                      </form>

                      <ul className="admin-member-list">
                        {groupMembers.length === 0 ? (
                          <li className="admin-empty-inline">No members in this group.</li>
                        ) : (
                          groupMembers.map((profile) => (
                            <li key={profile.id} className="admin-member-row">
                              <span className="admin-member-main">
                                <span className="admin-member-name">
                                  {displayNameOf(profile)}
                                  {profile.id === user.id ? (
                                    <span className="you-chip">You</span>
                                  ) : null}
                                  {profile.role === 'admin' ? (
                                    <span className="chip chip-soft">Admin</span>
                                  ) : null}
                                  {profile.banned ? (
                                    <span className="chip chip-bad">Banned</span>
                                  ) : null}
                                </span>
                                <span className="admin-member-email">
                                  {profile.email ?? 'No email on file'}
                                </span>
                              </span>
                              <span className="admin-row-actions">
                                {renderBanButton(profile, `member-${group.id}`)}
                                {profile.id === user.id ? null : (
                                  <button
                                    type="button"
                                    className="btn btn-ghost btn-sm"
                                    onClick={() =>
                                      void runAction(`remove-${group.id}-${profile.id}`, () =>
                                        removeMember(group, profile.id),
                                      )
                                    }
                                    disabled={busyKey === `remove-${group.id}-${profile.id}`}
                                  >
                                    Remove
                                  </button>
                                )}
                              </span>
                            </li>
                          ))
                        )}
                      </ul>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section aria-label="All messages">
            <div className="admin-section-title">
              <h2>All messages</h2>
              <p className="section-subtitle">
                Every class chat message, newest first, with the sender&apos;s name and email.
              </p>
            </div>
            <div className="card admin-messages-card">
              <div className="admin-filter-row">
                <label htmlFor="message-user-filter">Filter by user</label>
                <select
                  id="message-user-filter"
                  className="input admin-select"
                  value={messageFilter}
                  onChange={(event) => setMessageFilter(event.target.value)}
                >
                  <option value="all">All users ({messages.length} messages)</option>
                  {profiles.map((profile) => (
                    <option key={profile.id} value={profile.id}>
                      {displayNameOf(profile)}
                      {profile.email ? ` (${profile.email})` : ''}
                    </option>
                  ))}
                </select>
                {messageFilter !== 'all' ? (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setMessageFilter('all')}
                  >
                    Clear filter
                  </button>
                ) : null}
              </div>

              {filteredMessages.length === 0 ? (
                <div className="admin-empty-inline">
                  {messages.length === 0
                    ? 'No messages have been posted in any class group yet.'
                    : 'No messages from this user.'}
                </div>
              ) : (
                <ul className="admin-message-list">
                  {filteredMessages.map((message) => {
                    const profile = profileById.get(message.user_id);
                    const group = groupById.get(message.group_id);
                    return (
                      <li key={message.id} className="admin-message-row">
                        <div className="admin-message-meta">
                          <span className="chat-author">
                            {displayNameOf(profile, 'Unknown user')}
                          </span>
                          <span className="admin-message-email">
                            {profile?.email ?? 'No email on file'}
                          </span>
                          <span className="admin-message-group">
                            {group ? group.name : 'Deleted group'}
                          </span>
                          <span className="chat-time">{formatDateTime(message.created_at)}</span>
                        </div>
                        <p className="admin-message-body">{message.body}</p>
                        <div className="admin-row-actions">
                          {renderBanButton(profile, 'message')}
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm admin-danger"
                            onClick={() =>
                              void runAction(`delete-message-${message.id}`, () =>
                                deleteMessage(message),
                              )
                            }
                            disabled={busyKey === `delete-message-${message.id}`}
                          >
                            <Trash2 size={15} aria-hidden="true" /> Delete message
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>

          <section className="card admin-section" aria-label="Banned users">
            <div className="admin-section-head">
              <div>
                <h2>Banned users</h2>
                <p>
                  Banned accounts cannot post class messages or create or join class groups. They
                  can still sign in and practise questions.
                </p>
              </div>
              <span className="chip chip-bad">{bannedProfiles.length} banned</span>
            </div>
            {bannedProfiles.length === 0 ? (
              <p className="admin-empty-inline">No banned users right now.</p>
            ) : (
              <ul className="admin-member-list">
                {bannedProfiles.map((profile) => (
                  <li key={profile.id} className="admin-member-row">
                    <span className="admin-member-main">
                      <span className="admin-member-name">
                        {displayNameOf(profile)}
                        <span className="chip chip-bad">Banned</span>
                      </span>
                      <span className="admin-member-email">
                        {profile.email ?? 'No email on file'}
                        {profile.ban_reason ? ` · Reason: ${profile.ban_reason}` : ''}
                      </span>
                    </span>
                    <span className="admin-row-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          void runAction(`unban-${profile.id}`, () => setBan(profile, false))
                        }
                        disabled={busyKey === `unban-${profile.id}`}
                      >
                        <UserCheck size={15} aria-hidden="true" /> Unban
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
