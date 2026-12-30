'use client';

import Link from 'next/link';
import {
  useCallback,
  useState,
  type ReactNode,
} from 'react';
import {
  ArrowLeft,
  AlertTriangle,
  BookOpen,
  Check,
  Clock,
  FileText,
  KeyRound,
  LayoutGrid,
  MessageCircle,
  MessageSquare,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users,
  Save,
  XCircle,
} from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { StudyBookManager } from '@/components/StudyBookManager';
import { AdminBulkAction } from '@/components/AdminBulkAction';
import { AdminNotes } from '@/components/AdminNotes';
import { SystemStats } from '@/components/SystemStats';
import { useAdminConsole } from '@/app/admin/useAdminConsole';
import { StudentActivityModal } from '@/app/admin/StudentActivityModal';
import { MessagesSection } from '@/app/admin/MessagesSection';
import { AdminDirectMessagesSection } from '@/app/admin/AdminDirectMessagesSection';
import { AdminMessageReportsSection } from '@/app/admin/AdminMessageReportsSection';
import { AuditLogSection } from '@/app/admin/AuditLogSection';
import type { AdminAccount, AccountSort } from '@/app/admin/types';
import { MAX_RULES_LENGTH } from '@/lib/classRules';
import '../study/study.css';
import './admin-accounts.css';
import './admin.css';

export default function AdminPage() {
  const {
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
    accounts,
    bannedProfiles,
    groups,
    members,
    membersByGroup,
    profileById,
    groupDrafts,
    setGroupDraft,
    messages,
    messagesTotal,
    messagePage,
    setMessagePage,
    totalPages,
    messagePageSize,
    messageSearchInput,
    setMessageSearchInput,
    messageGroupFilter,
    setMessageGroupFilter,
    messageLoading,
    dmSearchInput,
    setDmSearchInput,
    dmPage,
    setDmPage,
    dmLoading,
    dmError,
    directMessages,
    reports,
    reportsLoading,
    reportsError,
    editDirectMessage,
    deleteDirectMessage,
    resolveReport,
    rulesDraft,
    setRulesDraft,
    rulesUpdatedAt,
    auditEntries,
    auditLoading,
    auditError,
    loadAll,
    saveRules,
    renameGroup,
    deleteGroup,
    createGroup,
    createGroupDraft,
    setCreateGroupDraft,
    removeMember,
    deleteMessage,
    editMessage,
    sendPasswordReset,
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
    accountNote,
    formatDateTime,
    confirmDialog,
    notesByUser,
    systemStats,
    statsLoading,
    getNotes,
    addNote,
    editNote,
    deleteNote,
  } = useAdminConsole();

  const [activityAccount, setActivityAccount] = useState<AdminAccount | null>(null);
  const [bulkActionOpen, setBulkActionOpen] = useState(false);
  const [selectedAccountIds, setSelectedAccountIds] = useState<Set<string>>(new Set());
  const [notesOpen, setNotesOpen] = useState(false);
  const [notesAccount, setNotesAccount] = useState<AdminAccount | null>(null);
  const [activeTab, setActiveTab] = useState<'students' | 'classes' | 'messages' | 'reports' | 'audit'>('students');

  const openActivity = useCallback((account: AdminAccount) => {
    setActivityAccount(account);
  }, []);

  const copyJoinCode = useCallback(
    async (code: string) => {
      try {
        await navigator.clipboard.writeText(code);
        setNotice(`Copied join code ${code}.`);
      } catch {
        setNotice(`Join code: ${code}`);
      }
    },
    [setNotice],
  );

  const toggleAccountSelect = (id: string) => {
    setSelectedAccountIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    const selectable = accounts.filter((a) => a.id !== user?.id);
    if (selectedAccountIds.size >= selectable.length) {
      setSelectedAccountIds(new Set());
    } else {
      setSelectedAccountIds(new Set(selectable.map((a) => a.id)));
    }
  };

  const isAccountSelected = (id: string) => selectedAccountIds.has(id);
  const bulkSelectable = accounts.filter((a) => a.id !== user?.id);
  const allBulkSelected =
    bulkSelectable.length > 0 && selectedAccountIds.size === bulkSelectable.length;
  const hasBulkSelection = selectedAccountIds.size > 0;

  const openNotes = (account: AdminAccount) => {
    setNotesAccount(account);
    void getNotes(account.id);
    setNotesOpen(true);
  };

  if (!ready) return <LoadingState label="Loading admin area…" />;

  if (!supabaseEnabled || !user) {
    return (
      <div className="admin-page">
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
      <div className="admin-page">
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
            account ({user.user_metadata?.display_name ?? user.email?.split('@')[0] ?? 'Student'})
            is a normal user account.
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

  const bannedCount = bannedProfiles.length;
  const memberCount = members.length;
  const messageCount = messagesTotal;

  const roleButton = (account: AdminAccount): ReactNode => {
    if (account.id === user.id) return null;
    const isAdminRole = account.role === 'admin';
    return (
      <button
        type="button"
        className={`btn btn-ghost btn-sm ${isAdminRole ? 'admin-danger' : 'btn-secondary'}`}
        onClick={() => void setRole(account, isAdminRole ? 'user' : 'admin')}
        disabled={busyKey !== null}
        title={isAdminRole ? 'Remove admin rights' : 'Grant admin rights'}
      >
        {isAdminRole ? (
          <>
            <UserX size={14} aria-hidden="true" /> Remove admin
          </>
        ) : (
          <>
            <ShieldCheck size={14} aria-hidden="true" /> Make admin
          </>
        )}
      </button>
    );
  };

  const banButton = (account: AdminAccount): ReactNode => {
    const banned = Boolean(account.banned);
    return (
      <button
        type="button"
        className={`btn btn-ghost btn-sm ${banned ? 'btn-secondary' : 'admin-danger'}`}
        onClick={() => void banAccount(account, !banned)}
        disabled={busyKey !== null}
        title={banned ? `Unban ${account.display_name ?? 'Student'}` : `Ban ${account.display_name ?? 'Student'}`}
      >
        {banned ? (
          <>
            <UserCheck size={14} aria-hidden="true" /> Unban
          </>
        ) : (
          <>
            <UserX size={14} aria-hidden="true" /> Ban
          </>
        )}
      </button>
    );
  };

  const notesButton = (account: AdminAccount): ReactNode => (
    <button
      type="button"
      className="btn btn-ghost btn-sm"
      onClick={() => openNotes(account)}
      disabled={busyKey !== null}
      title={`View and add notes for ${account.display_name ?? 'Student'}`}
    >
      <FileText size={14} aria-hidden="true" />
      <span style={{ marginLeft: 4 }}>Notes</span>
    </button>
  );

  const renderAccountRow = (account: AdminAccount): ReactNode => {
    const displayName = account.display_name?.trim() || 'Student';
    const selected = isAccountSelected(account.id);
    return (
      <li key={account.id} className={`admin-member-row${selected ? ' selected' : ''}`}>
        <input
          type="checkbox"
          checked={selected}
          onChange={() => toggleAccountSelect(account.id)}
          disabled={account.id === user.id}
          aria-label={`Select ${displayName}`}
          style={{ marginRight: 8, flex: 'none' }}
        />
        <span className="admin-member-main">
          <span className="admin-member-name">
            {displayName}
            {account.id === user.id ? <span className="you-chip">You</span> : null}
            {account.role === 'admin' ? (
              <span className="chip chip-soft">Admin</span>
            ) : (
              <span className="chip">User</span>
            )}
            {account.banned ? <span className="chip chip-bad">Banned</span> : null}
          </span>
          <span className="admin-member-email">
            {account.email ?? 'No email on file'}
          </span>
          <span className="admin-account-meta">{accountNote(account)}</span>
        </span>
        <span className="admin-row-actions">
          {roleButton(account)}
          {notesButton(account)}
          {account.email ? (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => void sendPasswordReset(account)}
              disabled={busyKey !== null || !account.email}
              title={`Send a password reset email to ${account.email}`}
            >
              <KeyRound size={14} aria-hidden="true" />
              {busyKey !== null ? 'Sending…' : 'Send password reset'}
            </button>
          ) : null}
          {banButton(account)}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => void openActivity(account)}
            disabled={busyKey !== null}
          >
            <FileText size={14} aria-hidden="true" /> View activity
          </button>
        </span>
      </li>
    );
  };

  return (
    <div className="admin-page">
      {confirmDialog}
      <AdminBulkAction
        accounts={accounts.filter((account) => selectedAccountIds.has(account.id))}
        myUserId={user.id}
        open={bulkActionOpen}
        onClose={() => {
          setBulkActionOpen(false);
          setSelectedAccountIds(new Set());
        }}
        onAction={(userIds, action, reason) => {
          void bulkAction(userIds, action, reason);
          setSelectedAccountIds(new Set());
        }}
        loading={busyKey !== null}
      />
      <AdminNotes
        account={notesAccount}
        notes={notesByUser.get(notesAccount?.id ?? '') ?? []}
        myUserId={user.id}
        open={notesOpen}
        onClose={() => setNotesOpen(false)}
        onAddNote={(noteText) => {
          void addNote(notesAccount!, noteText);
        }}
        onEditNote={(noteId, noteText) => {
          void editNote(
            notesByUser.get(notesAccount?.id ?? '')!.find((n) => n.id === noteId)!,
            noteText,
          );
        }}
        onDeleteNote={(noteId) => {
          void deleteNote(
            notesByUser.get(notesAccount?.id ?? '')!.find((n) => n.id === noteId)!,
          );
        }}
        loading={busyKey !== null}
      />
      <SystemStats
        stats={systemStats}
        loading={statsLoading}
        onRefresh={() => void loadSystemStats()}
      />

      <div className="page-head">
        <div>
          <p className="eyebrow">Class admin</p>
          <h1 className="page-title">Admin area</h1>
            <p className="page-subtitle">
              See every registered account, send password resets, review saved attempts, upload private
              study books, set class rules, manage class groups, read and delete messages, review direct
              messages and message reports, view the audit log, and ban or unban accounts. Changes apply
              to the cloud database and are checked again by Row Level Security.
            </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => void loadAll()}
          disabled={loading || refreshing || busyKey !== null}
        >
          <RefreshCw size={16} aria-hidden="true" /> {refreshing ? 'Refreshing…' : loading ? 'Loading…' : 'Refresh'}
        </button>
        {hasBulkSelection && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setBulkActionOpen(true)}
            disabled={busyKey !== null}
          >
            <Users size={14} aria-hidden="true" />
            Bulk action ({selectedAccountIds.size})
          </button>
        )}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => void exportAccounts()}
          disabled={loading || refreshing || busyKey !== null}
        >
          <FileText size={14} aria-hidden="true" /> Export accounts CSV
        </button>
      </div>

      <div className="card admin-banner-card">
        <ShieldCheck size={19} aria-hidden="true" />
        <span>
          You are signed in as a class admin ({user.email ?? user.user_metadata?.display_name ?? 'Admin'}). Admin actions are checked again by the database security rules.
        </span>
      </div>

      {loadError || actionError ? (
        <div className="banner banner-error" role="alert">
          <XCircle size={19} aria-hidden="true" />
          <div className="banner-body">
            <span>{loadError ?? actionError}</span>
          </div>
        </div>
      ) : null}
      {notice ? (
        <div className="banner banner-success" role="status">
          <Check size={19} aria-hidden="true" />
          <div className="banner-body">
            <span>{notice}</span>
          </div>
        </div>
      ) : null}
      {auditWarning ? (
        <div className="banner banner-info" role="status">
          <AlertTriangle size={19} aria-hidden="true" />
          <div className="banner-body">
            <span>{auditWarning}</span>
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
            <p className="stat-value">{accounts.length}</p>
            <p className="stat-note">{bannedCount} banned</p>
          </div>
        </div>
        <div className="card stat-card">
          <span className="stat-icon stat-blue">
            <Users size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Class groups</p>
            <p className="stat-value">{groups.length}</p>
            <p className="stat-note">{memberCount} memberships in total</p>
          </div>
        </div>
        <div className="card stat-card">
          <span className="stat-icon stat-amber">
            <MessageCircle size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Messages</p>
            <p className="stat-value">{messageCount}</p>
            <p className="stat-note">Current view: latest {messagePageSize} per page</p>
          </div>
        </div>
        <div className="card stat-card">
          <span className="stat-icon stat-rose">
            <ShieldAlert size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-label">Banned accounts</p>
            <p className="stat-value">{bannedCount}</p>
            <p className="stat-note">Cannot post or join groups</p>
          </div>
        </div>
      </div>

      <nav className="admin-tabs" aria-label="Admin sections">
        <button
          type="button"
          className={`admin-tab${activeTab === 'students' ? ' admin-tab--active' : ''}`}
          onClick={() => setActiveTab('students')}
        >
          <Users size={14} aria-hidden="true" />
          Students
        </button>
        <button
          type="button"
          className={`admin-tab${activeTab === 'classes' ? ' admin-tab--active' : ''}`}
          onClick={() => setActiveTab('classes')}
        >
          <LayoutGrid size={14} aria-hidden="true" />
          Classes
        </button>
        <button
          type="button"
          className={`admin-tab${activeTab === 'messages' ? ' admin-tab--active' : ''}`}
          onClick={() => setActiveTab('messages')}
        >
          <MessageSquare size={14} aria-hidden="true" />
          Messages
        </button>
        <button
          type="button"
          className={`admin-tab${activeTab === 'reports' ? ' admin-tab--active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          <FileText size={14} aria-hidden="true" />
          Reports
        </button>
        <button
          type="button"
          className={`admin-tab${activeTab === 'audit' ? ' admin-tab--active' : ''}`}
          onClick={() => setActiveTab('audit')}
        >
          <ShieldAlert size={14} aria-hidden="true" />
          Audit log
        </button>
      </nav>

      {loading ? (
        <div className="card class-loading">
          <span className="spinner" aria-hidden="true" /> Loading admin data…
        </div>
      ) : (
        <>
          {activeTab === 'students' && (
            <section
              className="card admin-section admin-section-anchor"
              id="admin-accounts"
              aria-label="All accounts"
            >
            <div className="admin-section-head" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
              <div style={{ minWidth: 0 }}>
                <h2>All accounts</h2>
                <p>
                  Every registered account with its name, email, registration date, role, banned
                  status and activity. Search by name or email, and sort the list.
                </p>
              </div>
              <span className="chip chip-soft">
                <Users size={14} aria-hidden="true" />
                {accounts.length} account{accounts.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="admin-account-note">
              <ShieldCheck size={17} aria-hidden="true" />
              <span>
                Passwords cannot be viewed for security. Supabase stores every password in a hashed
                form, and no one can read it, not even an admin. Use <strong>Send password reset</strong>
                to email a user a link to set a new one. Use <strong>View activity</strong> to inspect
                a saved session&rsquo;s answers as a read-only review.
              </span>
            </div>

            <div className="admin-filter-row admin-accounts-tools">
              <label className="sr-only" htmlFor="admin-account-search">
                Search accounts
              </label>
              <input
                id="admin-account-search"
                className="input admin-account-search"
                type="search"
                placeholder="Search by name or email"
                value={accountQuery}
                onChange={(event) => setAccountQuery(event.target.value)}
              />
              <label htmlFor="admin-account-sort">Sort by</label>
              <select
                id="admin-account-sort"
                className="input admin-select"
                value={accountSort}
                onChange={(event) => setAccountSort(event.target.value as AccountSort)}
              >
                <option value="newest">Newest registration</option>
                <option value="oldest">Oldest registration</option>
                <option value="name">Name (A-Z)</option>
                <option value="activity">Last activity</option>
              </select>
              <label htmlFor="admin-account-status">Status</label>
              <select
                id="admin-account-status"
                className="input admin-select"
                value={accountStatusFilter}
                onChange={(event) => setAccountStatusFilter(event.target.value as 'all' | 'active' | 'banned')}
              >
                <option value="all">All accounts</option>
                <option value="active">Active only</option>
                <option value="banned">Banned only</option>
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
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setBulkActionOpen(true)}
                disabled={busyKey !== null}
              >
                <Users size={14} aria-hidden="true" />
                Bulk action
              </button>
            </div>

            {accounts.length === 0 ? (
              <div className="admin-empty-inline">
                {accounts.length === 0
                  ? 'No accounts have registered yet.'
                  : 'No accounts match your search.'}
              </div>
            ) : (
              <ul className="admin-member-list">
                <li className="admin-member-row admin-member-header">
                  <input
                    type="checkbox"
                    checked={allBulkSelected}
                    onChange={toggleSelectAll}
                    disabled={bulkSelectable.length === 0}
                    aria-label="Select all"
                  />
                  <span className="admin-member-name">Name</span>
                  <span className="admin-member-email">Email</span>
                  <span className="admin-account-meta">Role · Activity</span>
                  <span className="admin-row-actions">Actions</span>
                </li>
                {accounts.map(renderAccountRow)}
              </ul>
            )}
          </section>
          )}
          
          {activeTab === 'classes' && (
          <section className="card admin-section admin-section-anchor" id="admin-groups" aria-label="Class groups">
            <div className="admin-section-head" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
              <div style={{ minWidth: 0 }}>
                <h2>Manage class groups</h2>
                  <p className="section-subtitle">
                    Create, rename or delete any group, remove a member, copy join codes, or ban members.
                  </p>
              </div>
              <span className="chip chip-soft">
                <Users size={14} aria-hidden="true" />
                {groups.length} group{groups.length === 1 ? '' : 's'}
              </span>
            </div>

            <form
              className="form-row admin-create-group-row"
              onSubmit={(event) => {
                event.preventDefault();
                void createGroup();
              }}
            >
              <label className="sr-only" htmlFor="admin-create-group-name">
                New class group name
              </label>
              <input
                id="admin-create-group-name"
                className="input"
                type="text"
                maxLength={60}
                value={createGroupDraft}
                onChange={(event) => setCreateGroupDraft(event.target.value)}
                placeholder="e.g. FR Tuesday Group"
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={busyKey !== null || createGroupDraft.trim().length === 0}
              >
                {busyKey === 'group-create' ? 'Creating…' : 'Create group'}
              </button>
            </form>

            {groups.length === 0 ? (
              <div className="card admin-empty">No class groups exist yet.</div>
            ) : (
              <div className="admin-group-list">
                {groups.map((group) => {
                  const groupMembers = (membersByGroup.get(group.id) ?? [])
                    .map((row) => profileById.get(row.user_id))
                    .filter((profile): profile is AdminAccount => Boolean(profile))
                    .sort((a, b) => (a.display_name ?? '').localeCompare(b.display_name ?? ''));
                  return (
                    <article key={group.id} className="card admin-group-card">
                      <div className="admin-group-head" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 10 }}>
                        <div>
                          <h3 style={{ margin: 0 }}>{group.name}</h3>
                          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--muted)' }}>
                            Join code{' '}
                            <code style={{ fontSize: '0.85rem' }}>{group.join_code}</code>{' · '}
                            {groupMembers.length} member{groupMembers.length === 1 ? '' : 's'}
                          </p>
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => void copyJoinCode(group.join_code)}
                            title="Copy join code"
                          >
                            <span style={{ marginRight: 4 }}>Copy code</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm admin-danger"
                            onClick={() => void deleteGroup(group)}
                            disabled={busyKey !== null}
                          >
                            <Trash2 size={15} aria-hidden="true" /> Delete group
                          </button>
                        </div>
                      </div>

                      <form
                        className="form-row admin-rename-row"
                        onSubmit={(event) => {
                          event.preventDefault();
                          void renameGroup(group);
                        }}
                      >
                        <label className="sr-only" htmlFor={`admin-rename-${group.id}`}>
                          New name for {group.name}
                        </label>
                        <input
                          id={`admin-rename-${group.id}`}
                          className="input"
                          type="text"
                          maxLength={60}
                          value={groupDrafts[group.id] ?? group.name}
                          onChange={(event) => void setGroupDraft(group.id, event.target.value)}
                        />
                        <button
                          type="submit"
                          className="btn btn-secondary"
                          disabled={
                            busyKey !== null ||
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
                          groupMembers.map((profile) => {
                            const isSelf = profile.id === user.id;
                            return (
                              <li key={profile.id} className="admin-member-row">
                                <span className="admin-member-main">
                                  <span className="admin-member-name">
                                    {profile.display_name?.trim() || 'Student'}
                                    {isSelf ? <span className="you-chip">You</span> : null}
                                    {profile.role === 'admin' ? (
                                      <span className="chip chip-soft">Admin</span>
                                    ) : null}
                                    {profile.banned ? <span className="chip chip-bad">Banned</span> : null}
                                  </span>
                                  <span className="admin-member-email">
                                    {profile.email ?? 'No email on file'}
                                  </span>
                                </span>
                                <span className="admin-row-actions" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                  {!isSelf && banButton(profile)}
                                  {!isSelf && (
                                    <button
                                      type="button"
                                      className="btn btn-ghost btn-sm"
                                      onClick={() => void removeMember(group, profile.id)}
                                      disabled={busyKey !== null}
                                      title={`Remove ${profile.display_name ?? 'Student'} from ${group.name}`}
                                    >
                                      Remove
                                    </button>
                                  )}
                                </span>
                              </li>
                            );
                          })
                        )}
                      </ul>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
          )}
          
          {activeTab === 'messages' && (
          <>
          <MessagesSection
            messages={messages}
            messagesTotal={messagesTotal}
            messagePage={messagePage}
            setMessagePage={setMessagePage}
            totalPages={totalPages}
            messagePageSize={messagePageSize}
            messageSearchInput={messageSearchInput}
            setMessageSearchInput={setMessageSearchInput}
            messageGroupFilter={messageGroupFilter}
            setMessageGroupFilter={setMessageGroupFilter}
            groups={groups}
            profileById={profileById}
            userId={user.id}
            deleteMessage={deleteMessage}
            editMessage={editMessage}
            banAccount={banAccount}
            busy={busyKey !== null}
            loadAll={loadAll}
            refreshing={refreshing}
            loading={messageLoading}
          />
          
          <AdminDirectMessagesSection
            messages={directMessages}
            loading={dmLoading}
            error={dmError}
            searchInput={dmSearchInput}
            setSearchInput={setDmSearchInput}
            page={dmPage}
            setPage={setDmPage}
            editDirectMessage={editDirectMessage}
            deleteDirectMessage={deleteDirectMessage}
          />
          </>
)}
          
          {activeTab === 'reports' && (
          <AdminMessageReportsSection
            reports={reports}
            loading={reportsLoading}
            error={reportsError}
            resolveReport={resolveReport}
          />
)}
          
          {activeTab === 'students' && (
          <section className="card admin-section admin-section-anchor" id="admin-banned" aria-label="Banned users">
            <div className="admin-section-head" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
              <div style={{ minWidth: 0 }}>
                <h2>Banned users</h2>
                <p>
                  Banned accounts cannot use the app: they cannot practise questions, post class
                  messages, or create or join class groups. Admins are not locked out.
                </p>
              </div>
              <span className="chip chip-bad">{bannedCount} banned</span>
            </div>
            {bannedCount === 0 ? (
              <p className="admin-empty-inline">No banned users right now.</p>
            ) : (
              <ul className="admin-member-list">
                {bannedProfiles.map((profile) => (
                  <li key={profile.id} className="admin-member-row">
                    <span className="admin-member-main">
                      <span className="admin-member-name">
                        {profile.display_name?.trim() || 'Student'}
                        <span className="chip chip-bad">Banned</span>
                      </span>
                      <span className="admin-member-email">
                        {profile.email ?? 'No email on file'}
                        {profile.ban_reason ? ` · Reason: ${profile.ban_reason}` : ''}
                      </span>
                      <span className="admin-account-meta">{accountNote(profile)}</span>
                    </span>
                    <span className="admin-row-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => void banAccount(profile, false)}
                        disabled={busyKey !== null}
                        title={`Unban ${profile.display_name ?? 'Student'}`}
                      >
                        <UserCheck size={14} aria-hidden="true" /> Unban
                      </button>
                      {notesButton(profile)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          )}
          
          {activeTab === 'classes' && (
          <section className="card admin-section admin-section-anchor" id="admin-books" aria-label="Study books">
            <div className="admin-section-head" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
              <div style={{ minWidth: 0 }}>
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
              <StudyBookManager paper="kaplan-fr" />
              <StudyBookManager paper="kaplan-tx" />
              <StudyBookManager paper="bpp-fr" />
              <StudyBookManager paper="bpp-tx" />
            </div>
          </section>
          )}
          
          {activeTab === 'classes' && (
          <section className="card admin-section admin-section-anchor" id="admin-rules" aria-label="Class rules">
            <div className="admin-section-head" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
              <div style={{ minWidth: 0 }}>
                <h2>Class rules</h2>
                <p>
                  This text is shown at the top of the Class group page for everyone. Keep it short
                  and clear.
                </p>
              </div>
              <span className="chip chip-soft">
                <Clock size={14} aria-hidden="true" />
                {rulesUpdatedAt ? `Updated ${formatDateTime(rulesUpdatedAt)}` : 'Default rules'}
              </span>
            </div>
            <label className="sr-only" htmlFor="admin-class-rules-body">
              Class rules text
            </label>
            <textarea
              id="admin-class-rules-body"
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
                onClick={() => void saveRules()}
                disabled={busyKey !== null || rulesDraft.trim().length === 0}
              >
                <Save size={16} aria-hidden="true" />
                {busyKey === 'save-rules' ? 'Saving…' : 'Save class rules'}
              </button>
            </div>
          </section>
          )}
          
          {activeTab === 'audit' && (
          <AuditLogSection
            entries={auditEntries}
            loading={auditLoading}
            error={auditError}
            warning={auditWarning}
            loadAll={loadAll}
            refreshing={refreshing}
          />
)}
          
          <StudentActivityModal
            account={activityAccount}
            open={activityAccount !== null}
            onClose={() => setActivityAccount(null)}
          />
        </>
      )}
    </div>
  );
}
