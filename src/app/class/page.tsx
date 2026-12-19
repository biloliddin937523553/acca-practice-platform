'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  LogIn,
  Plus,
  RefreshCw,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { ClassChat } from '@/components/ClassChat';
import { useProgress } from '@/components/ProgressProvider';
import { getSupabaseClient } from '@/lib/supabase/client';
import { uiErrorMessage } from '@/lib/errors';
import { DEFAULT_CLASS_RULES } from '@/lib/classRules';
import { formatShortDate, modeLabel, percent, scoreTone } from '@/lib/attempts';
import type { AttemptMode, ClassGroup, ClassMemberSummary } from '@/types';

interface GroupRow {
  id: string;
  name: string;
  join_code: string;
  created_by: string;
}

interface MembershipRow {
  group_id: string;
  class_groups: GroupRow | GroupRow[] | null;
}

interface MemberRow {
  group_id: string;
  user_id: string;
}

interface ProfileRow {
  id: string;
  display_name: string | null;
}

interface AttemptRow {
  user_id: string;
  score: number;
  total: number;
  mode: AttemptMode;
  completed_at: string;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ClassPage() {
  const {
    ready,
    supabaseEnabled,
    user,
    displayName,
    dataSource,
    syncError,
    isAdmin,
    isBanned,
    banReason,
    updateDisplayName,
  } = useProgress();

  const [groups, setGroups] = useState<ClassGroup[]>([]);
  const [membersByGroup, setMembersByGroup] = useState<Record<string, ClassMemberSummary[]>>({});
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [groupsError, setGroupsError] = useState<string | null>(null);
  const [rulesBody, setRulesBody] = useState(DEFAULT_CLASS_RULES);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [savingName, setSavingName] = useState(false);
  const [nameSaved, setNameSaved] = useState(false);

  const [className, setClassName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [busyAction, setBusyAction] = useState<'create' | 'join' | null>(null);
  const [leavingId, setLeavingId] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const loadGroups = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase || !user) return;

    setLoadingGroups(true);
    setGroupsError(null);

    const { data: membershipData, error: membershipError } = await supabase
      .from('class_members')
      .select('group_id, class_groups(id, name, join_code, created_by)')
      .eq('user_id', user.id);

    if (membershipError) {
      setGroupsError(uiErrorMessage(membershipError));
      setLoadingGroups(false);
      return;
    }

    const membershipRows = (membershipData ?? []) as unknown as MembershipRow[];
    const groupRows = membershipRows
      .map((row) => (Array.isArray(row.class_groups) ? row.class_groups[0] : row.class_groups))
      .filter((row): row is GroupRow => Boolean(row));

    const loadedGroups: ClassGroup[] = groupRows
      .map((row) => ({
        id: row.id,
        name: row.name,
        joinCode: row.join_code,
        createdBy: row.created_by,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    if (loadedGroups.length === 0) {
      setGroups([]);
      setMembersByGroup({});
      setLoadingGroups(false);
      return;
    }

    const groupIds = loadedGroups.map((group) => group.id);
    const { data: memberData, error: memberError } = await supabase
      .from('class_members')
      .select('group_id, user_id')
      .in('group_id', groupIds);

    if (memberError) {
      setGroupsError(uiErrorMessage(memberError));
      setLoadingGroups(false);
      return;
    }

    const memberRows = (memberData ?? []) as MemberRow[];
    const userIds = Array.from(new Set(memberRows.map((row) => row.user_id)));

    const [profilesResult, attemptsResult] = await Promise.all([
      supabase.from('profiles').select('id, display_name').in('id', userIds),
      supabase
        .from('attempts')
        .select('user_id, score, total, mode, completed_at')
        .in('user_id', userIds)
        .eq('paper_id', 'FR')
        .order('completed_at', { ascending: false }),
    ]);

    const firstError = profilesResult.error ?? attemptsResult.error;
    if (firstError) {
      setGroupsError(uiErrorMessage(firstError));
      setLoadingGroups(false);
      return;
    }

    const profileMap = new Map<string, string>();
    for (const profile of (profilesResult.data ?? []) as ProfileRow[]) {
      profileMap.set(profile.id, profile.display_name?.trim() || 'Student');
    }

    const latestByUser = new Map<string, AttemptRow>();
    for (const attempt of (attemptsResult.data ?? []) as AttemptRow[]) {
      if (!latestByUser.has(attempt.user_id)) latestByUser.set(attempt.user_id, attempt);
    }

    const nextMembers: Record<string, ClassMemberSummary[]> = {};
    for (const group of loadedGroups) {
      const members = memberRows
        .filter((row) => row.group_id === group.id)
        .map((row): ClassMemberSummary => {
          const latest = latestByUser.get(row.user_id);
          return {
            userId: row.user_id,
            displayName: profileMap.get(row.user_id) ?? 'Student',
            isMe: row.user_id === user.id,
            latestAttempt: latest
              ? {
                  score: latest.score,
                  total: latest.total,
                  mode: latest.mode,
                  completedAt: latest.completed_at,
                }
              : null,
          };
        })
        .sort((a, b) => {
          const aPct = a.latestAttempt ? percent(a.latestAttempt.score, a.latestAttempt.total) : -1;
          const bPct = b.latestAttempt ? percent(b.latestAttempt.score, b.latestAttempt.total) : -1;
          if (bPct !== aPct) return bPct - aPct;
          return a.displayName.localeCompare(b.displayName);
        });
      nextMembers[group.id] = members;
    }

    setGroups(loadedGroups);
    setMembersByGroup(nextMembers);
    setLoadingGroups(false);
  }, [user]);

  useEffect(() => {
    if (!(ready && supabaseEnabled && user)) return;
    const timer = window.setTimeout(() => {
      void loadGroups();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadGroups, ready, supabaseEnabled, user]);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const loadRules = async () => {
      const supabase = getSupabaseClient();
      if (!supabase) {
        if (!cancelled) setRulesBody(DEFAULT_CLASS_RULES);
        return;
      }
      const { data, error } = await supabase
        .from('class_rules')
        .select('body')
        .eq('id', 1)
        .maybeSingle();
      if (cancelled) return;
      const body = typeof data?.body === 'string' ? data.body.trim() : '';
      if (!error && body) setRulesBody(body);
    };
    const timer = window.setTimeout(() => {
      void loadRules();
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [ready]);

  if (!ready) return <LoadingState label="Loading class groups…" />;

  const clearMessages = () => {
    setActionError(null);
    setNotice(null);
  };

  const handleSaveName = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearMessages();
    setNameSaved(false);
    const cleanName = (nameDraft ?? displayName).trim();
    if (!cleanName) {
      setActionError('Please enter a name.');
      return;
    }
    setSavingName(true);
    try {
      await updateDisplayName(cleanName);
      setNameDraft(null);
      setNameSaved(true);
      await loadGroups();
    } catch (caught) {
      setActionError(uiErrorMessage(caught));
    } finally {
      setSavingName(false);
    }
  };

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearMessages();
    if (isBanned) {
      setActionError('Your account is banned. You cannot create or join class groups.');
      return;
    }
    const cleanName = className.trim();
    if (!cleanName) {
      setActionError('Enter a name for the class group.');
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;
    setBusyAction('create');
    try {
      const { error } = await supabase.rpc('create_class', { p_name: cleanName });
      if (error) {
        setActionError(uiErrorMessage(error));
        return;
      }
      setClassName('');
      setNotice('Class group created. Share the join code with your classmates.');
      await loadGroups();
    } catch (caught) {
      setActionError(uiErrorMessage(caught));
    } finally {
      setBusyAction(null);
    }
  };

  const handleJoin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearMessages();
    if (isBanned) {
      setActionError('Your account is banned. You cannot create or join class groups.');
      return;
    }
    const code = joinCode.trim().toUpperCase();
    if (!code) {
      setActionError('Enter the join code from your class group.');
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;
    setBusyAction('join');
    try {
      const { error } = await supabase.rpc('join_class', { p_code: code });
      if (error) {
        setActionError(uiErrorMessage(error));
        return;
      }
      setJoinCode('');
      setNotice('You joined the class group. Your latest FR score is now visible to its members.');
      await loadGroups();
    } catch (caught) {
      setActionError(uiErrorMessage(caught));
    } finally {
      setBusyAction(null);
    }
  };

  const handleLeave = async (group: ClassGroup) => {
    if (typeof window !== 'undefined' && !window.confirm(`Leave "${group.name}"?`)) return;
    clearMessages();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    setLeavingId(group.id);
    try {
      const { error } = await supabase.rpc('leave_class', { p_group_id: group.id });
      if (error) {
        setActionError(uiErrorMessage(error));
        return;
      }
      setNotice(`You left ${group.name}.`);
      await loadGroups();
    } catch (caught) {
      setActionError(uiErrorMessage(caught));
    } finally {
      setLeavingId(null);
    }
  };

  const handleCopy = async (code: string) => {
    clearMessages();
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode((current) => (current === code ? null : current)), 2200);
    } catch {
      setActionError('Could not copy automatically. Select the code and copy it.');
    }
  };

  const pageHead = (
    <div className="page-head">
      <div>
        <p className="eyebrow">Class group</p>
        <h1 className="page-title">Latest scores, side by side</h1>
        <p className="page-subtitle">
          Create a group for your class or join one with a code. Members can see each other&apos;s
          latest FR result, chat in a group chat room and encourage each other to keep going.
        </p>
      </div>
    </div>
  );

  const rulesCard = (
    <section className="card class-rules-card" aria-label="Class rules">
      <div className="class-rules-head">
        <span className="class-icon class-icon-amber">
          <Users size={20} aria-hidden="true" />
        </span>
        <div>
          <h2>Class rules</h2>
          <p>These rules apply to every class group and chat room.</p>
        </div>
      </div>
      <p className="class-rules-body">{rulesBody}</p>
      {isAdmin ? (
        <Link href="/admin" className="link-more">
          Edit rules in the admin area
        </Link>
      ) : null}
    </section>
  );

  if (!supabaseEnabled) {
    return (
      <div>
        {pageHead}
        {rulesCard}
        <div className="card empty-state class-setup-card">
          <span className="empty-icon">
            <Users size={30} aria-hidden="true" />
          </span>
          <h2>Class groups and class chat need Supabase accounts</h2>
          <p>
            You are in local mode, so your progress stays private in this browser. Class groups
            and class chat turn on when the project owner connects Supabase.
          </p>
          <p className="class-env-note">
            Class chat needs these two values in <code>.env.local</code>:{' '}
            <code>NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
            <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>.
          </p>
          <ol className="setup-steps">
            <li>Create a free Supabase project and run <code>supabase/schema.sql</code> in the SQL editor.</li>
            <li>
              Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
              <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> to <code>.env.local</code> (see the
              README).
            </li>
            <li>Restart the app, sign in, and create or join a class group on this page to use class chat.</li>
          </ol>
          <div className="empty-actions">
            <Link href="/" className="btn btn-primary">
              <ArrowLeft size={17} aria-hidden="true" /> Back to dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div>
        {pageHead}
        {rulesCard}
        <div className="card empty-state">
          <span className="empty-icon">
            <Users size={30} aria-hidden="true" />
          </span>
          <h2>Sign in to use class groups</h2>
          <p>
            {dataSource === 'local'
              ? 'You are using local mode, so your scores are saved in this browser only and are not shared.'
              : 'Class groups are linked to your account.'}{' '}
            Sign in or create a free account to create a group or join one with a code and use class
            chat.
          </p>
          <div className="empty-actions">
            <Link href="/login" className="btn btn-primary">
              <LogIn size={17} aria-hidden="true" /> Sign in or create account
            </Link>
            <Link href="/" className="btn btn-secondary">
              Back to dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {pageHead}
      {rulesCard}

      {isBanned ? (
        <div className="banner banner-error" role="alert">
          <XCircle size={19} aria-hidden="true" />
          <div className="banner-body">
            <strong>Your account is banned.</strong>
            <span>
              You cannot post class messages or create or join class groups.
              {banReason ? ` Reason: ${banReason}.` : ''} Ask a class admin to unban you.
            </span>
          </div>
        </div>
      ) : null}

      {syncError ? (
        <div className="banner banner-error" role="alert">
          <XCircle size={19} aria-hidden="true" />
          <div className="banner-body">
            <strong>Cloud progress could not be loaded.</strong>
            <span>{syncError}</span>
          </div>
        </div>
      ) : null}

      {actionError || notice ? (
        <div className={`banner ${actionError ? 'banner-error' : 'banner-success'}`} role="status">
          {actionError ? (
            <XCircle size={19} aria-hidden="true" />
          ) : (
            <Check size={19} aria-hidden="true" />
          )}
          <div className="banner-body">
            <span>{actionError ?? notice}</span>
          </div>
        </div>
      ) : null}

      <div className="class-grid">
        <section className="card class-form-card">
          <div className="class-card-head">
            <span className="class-icon class-icon-teal">
              <Users size={20} aria-hidden="true" />
            </span>
            <div>
              <h2>Your name in class groups</h2>
              <p>Classmates see this name next to your latest score.</p>
            </div>
          </div>
          <form className="form-row" onSubmit={handleSaveName}>
            <label className="sr-only" htmlFor="display-name">
              Name shown to classmates
            </label>
            <input
              id="display-name"
              className="input"
              type="text"
              maxLength={40}
              value={nameDraft ?? displayName}
              onChange={(event) => {
                setNameDraft(event.target.value);
                setNameSaved(false);
              }}
              placeholder="e.g. Amina K."
              autoComplete="name"
            />
            <button type="submit" className="btn btn-secondary" disabled={savingName}>
              {savingName ? 'Saving…' : nameSaved ? 'Saved' : 'Save name'}
            </button>
          </form>
        </section>

        <section className="card class-form-card">
          <div className="class-card-head">
            <span className="class-icon class-icon-amber">
              <UserPlus size={20} aria-hidden="true" />
            </span>
            <div>
              <h2>Join a class group</h2>
              <p>Enter the 8-character code from a classmate.</p>
            </div>
          </div>
          <form className="form-row" onSubmit={handleJoin}>
            <label className="sr-only" htmlFor="join-code">
              Class group join code
            </label>
            <input
              id="join-code"
              className="input input-code"
              type="text"
              maxLength={8}
              value={joinCode}
              onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
              placeholder="A1B2C3D4"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              disabled={isBanned}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={busyAction === 'join' || isBanned}
            >
              {busyAction === 'join' ? 'Joining…' : 'Join group'}
            </button>
          </form>
        </section>

        <section className="card class-form-card class-create-card">
          <div className="class-card-head">
            <span className="class-icon class-icon-blue">
              <Plus size={20} aria-hidden="true" />
            </span>
            <div>
              <h2>Create a class group</h2>
              <p>Give your group a name. You can share the code straight away.</p>
            </div>
          </div>
          <form className="form-row" onSubmit={handleCreate}>
            <label className="sr-only" htmlFor="class-name">
              Class group name
            </label>
            <input
              id="class-name"
              className="input"
              type="text"
              maxLength={50}
              value={className}
              onChange={(event) => setClassName(event.target.value)}
              placeholder="e.g. FR Tuesday Group"
              autoComplete="off"
              disabled={isBanned}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={busyAction === 'create' || isBanned}
            >
              {busyAction === 'create' ? 'Creating…' : 'Create group'}
            </button>
          </form>
        </section>

        <section className="card class-form-card class-about-card">
          <div className="class-card-head">
            <span className="class-icon class-icon-slate">
              <RefreshCw size={20} aria-hidden="true" />
            </span>
            <div>
              <h2>How sharing works</h2>
              <p>
                People in your group see your name, your latest FR result (score, mode and date)
                and your class chat messages. They cannot see your answers or your review list. You
                can leave a group at any time.
              </p>
            </div>
          </div>
        </section>
      </div>

      <div className="section-title-row class-groups-head">
        <div>
          <h2 className="section-title">Your class groups</h2>
          <p className="section-subtitle">
            {groups.length > 0
              ? `${groups.length} group${groups.length === 1 ? '' : 's'} · latest FR result per member`
              : 'Groups you create or join will appear here.'}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => void loadGroups()}
          disabled={loadingGroups}
        >
          <RefreshCw size={15} aria-hidden="true" /> Refresh
        </button>
      </div>

      {groupsError ? (
        <div className="banner banner-error" role="alert">
          <XCircle size={19} aria-hidden="true" />
          <div className="banner-body">
            <strong>Class groups could not be loaded.</strong>
            <span>{groupsError}</span>
          </div>
        </div>
      ) : null}

      {loadingGroups ? (
        <div className="card class-loading">
          <span className="spinner" aria-hidden="true" /> Loading class groups…
        </div>
      ) : groups.length === 0 ? (
        <div className="card empty-state class-empty">
          <span className="empty-icon">
            <Users size={28} aria-hidden="true" />
          </span>
          <h2>You are not in a class group yet</h2>
          <p>Create a group above and share the code, or join a group with a code from a classmate.</p>
        </div>
      ) : (
        <div className="class-groups-list">
          {groups.map((group) => {
            const members = membersByGroup[group.id] ?? [];
            const isOwner = group.createdBy === user.id;
            return (
              <article key={group.id} className="card class-card">
                <div className="class-card-top">
                  <div className="class-card-title">
                    <span className="class-icon class-icon-teal">
                      <Users size={20} aria-hidden="true" />
                    </span>
                    <div>
                      <h3>{group.name}</h3>
                      <p>
                        {members.length} member{members.length === 1 ? '' : 's'}
                        {isOwner ? ' · you created this group' : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => void handleLeave(group)}
                    disabled={leavingId === group.id}
                  >
                    {leavingId === group.id ? 'Leaving…' : 'Leave group'}
                  </button>
                </div>

                <div className="join-code-row">
                  <div>
                    <span className="join-code-label">Join code</span>
                    <code className="join-code">{group.joinCode}</code>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => void handleCopy(group.joinCode)}
                  >
                    {copiedCode === group.joinCode ? (
                      <>
                        <Check size={15} aria-hidden="true" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={15} aria-hidden="true" /> Copy code
                      </>
                    )}
                  </button>
                </div>

                <ul className="member-list">
                  {members.map((member, index) => {
                    const pct = member.latestAttempt
                      ? percent(member.latestAttempt.score, member.latestAttempt.total)
                      : null;
                    return (
                      <li key={member.userId} className={member.isMe ? 'member-row is-me' : 'member-row'}>
                        <span className={`rank-badge ${index < 3 ? `rank-${index + 1}` : ''}`}>
                          {index === 0 && member.latestAttempt ? (
                            <Crown size={14} aria-hidden="true" />
                          ) : (
                            index + 1
                          )}
                        </span>
                        <span className="avatar avatar-sm" aria-hidden="true">
                          {initials(member.displayName)}
                        </span>
                        <span className="member-main">
                          <span className="member-name">
                            {member.displayName}
                            {member.isMe ? <span className="you-chip">You</span> : null}
                          </span>
                          <span className="member-meta">
                            {member.latestAttempt
                              ? `${modeLabel(member.latestAttempt.mode)} · ${formatShortDate(member.latestAttempt.completedAt)}`
                              : 'No completed sessions yet'}
                          </span>
                        </span>
                        {member.latestAttempt && pct != null ? (
                          <span className={`score-chip score-${scoreTone(pct)}`}>
                            {member.latestAttempt.score}/{member.latestAttempt.total}
                            <small>{pct}%</small>
                          </span>
                        ) : (
                          <span className="chip chip-soft">No score yet</span>
                        )}
                      </li>
                    );
                  })}
                </ul>

                <ClassChat group={group} currentUserId={user.id} currentName={displayName} />
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
