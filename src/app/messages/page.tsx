'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw, UserCheck } from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { ProfileAvatar } from '@/components/ProfileAvatar';
import { useProgress } from '@/components/ProgressProvider';
import { getSupabaseClient } from '@/lib/supabase/client';
import { uiErrorMessage } from '@/lib/errors';

interface UserCard {
  id: string;
  display_name: string;
  avatar_url: string | null;
}

export default function MessagesDirectoryPage() {
  const {
    ready,
    supabaseEnabled,
    user,
    refresh,
  } = useProgress();
  const router = useRouter();

  const [directoryLoading, setDirectoryLoading] = useState(true);
  const [directoryError, setDirectoryError] = useState<string | null>(null);
  const [users, setUsers] = useState<UserCard[]>([]);
  const [query, setQuery] = useState('');
  const [openError, setOpenError] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  const filteredUsers = users.filter((u) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const name = u.display_name.toLowerCase();
    return name.includes(q);
  });

  const loadUsers = useCallback(async () => {
    if (!ready || !supabaseEnabled || !user) return;
    setDirectoryLoading(true);
    setDirectoryError(null);
    const supabase = getSupabaseClient();
    if (!supabase) {
      setDirectoryError('Supabase is not configured.');
      setDirectoryLoading(false);
      return;
    }
    try {
      const { data, error } = await supabase.rpc('list_users');
      if (error) throw error;
      const rows = (data ?? []) as { id: string; display_name: string; avatar_url: string | null }[];
      setUsers(rows.map((row) => ({ ...row, display_name: row.display_name || 'Student' })));
    } catch (caught) {
      setDirectoryError(uiErrorMessage(caught));
    } finally {
      setDirectoryLoading(false);
    }
  }, [ready, supabaseEnabled, user]);

  const handleOpen = useCallback(
    async (target: UserCard) => {
      if (!user) return;
      if (target.id === user.id) return;
      const supabase = getSupabaseClient();
      if (!supabase) return;
      try {
        const { data, error } = await supabase.rpc('open_dm', { p_other: target.id });
        if (error) {
          setOpenError(uiErrorMessage(error));
          return;
        }
        const threadId = String(data);
        await refresh();
        void router.push(`/messages/${threadId}`);
      } catch (caught) {
        setOpenError(uiErrorMessage(caught));
      }
    },
    [user?.id, refresh, router, setOpenError],
  );

  useEffect(() => {
    if (!(ready && supabaseEnabled && user)) return;
    const timer = window.setTimeout(() => void loadUsers(), 0);
    return () => window.clearTimeout(timer);
  }, [ready, supabaseEnabled, user, loadUsers]);

  if (!ready) return <LoadingState label="Loading messages…" />;

  if (!supabaseEnabled || !user) {
    return (
      <div className="page-container">
        <div className="page-head">
          <div>
            <p className="eyebrow">Messages</p>
            <h1 className="page-title">Messages</h1>
          </div>
        </div>
        <div className="card empty-state">
          <span className="empty-icon">
            <UserCheck size={30} aria-hidden="true" />
          </span>
          <h2>Messages need a signed-in account</h2>
          <p>
            Connect Supabase and sign in to see every classmate&apos;s account, open direct conversations,
            and send text messages and stickers.
          </p>
          <div className="empty-actions">
            <Link href="/login" className="btn btn-primary">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container messages-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Messages</p>
          <h1 className="page-title">Messages</h1>
          <p className="page-subtitle">
            Pick a classmate to open a direct conversation. Everyone can see every account and start
            a chat — no group code needed.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => void refresh()}
        disabled={false}
      >
        <RefreshCw size={16} aria-hidden="true" /> {query ? 'Clear' : 'Refresh'}
        </button>
      </div>

      {directoryError ? (
        <div className="banner banner-error" role="alert">
          <span>{directoryError}</span>
        </div>
      ) : null}

      {openError ? (
        <div className="banner banner-error" role="alert">
          <span>{openError}</span>
        </div>
      ) : null}

      <div className="messages-search-card card" style={{ marginBottom: 18 }}>
        <label className="sr-only" htmlFor="messages-directory-search">
          Search classmates
        </label>
        <input
          id="messages-directory-search"
          className="input"
          type="search"
          placeholder="Search by name…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
          {filteredUsers.length} of {users.length} account{users.length === 1 ? '' : 's'}
        </span>
      </div>

      {directoryLoading && !users.length ? (
        <p className="admin-empty-inline">Loading classmates…</p>
      ) : filteredUsers.length === 0 ? (
        <p className="admin-empty-inline">
          {query ? 'No classmates match that search.' : 'No other accounts registered yet.'}
        </p>
      ) : (
        <ul className="messages-directory-list" role="list" ref={listRef}>
          {filteredUsers.map((member) => {
            const isMe = member.id === user.id;
            return (
              <li key={member.id} className="messages-directory-item">
                <div
                  className="messages-directory-row"
                  onClick={() => void handleOpen(member)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Message ${member.display_name}`}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      void handleOpen(member);
                    }
                  }}
                >
                  <ProfileAvatar
                    userId={member.id}
                    displayName={member.display_name}
                    avatarUrl={member.avatar_url}
                    size={48}
                  />
                  <div className="messages-directory-info" style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 650, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {member.display_name}
                    </div>
                    {isMe ? (
                      <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                        <UserCheck size={14} aria-hidden="true" /> You
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.78rem', color: 'var(--ink-soft)' }}>
                        Tap to message
                      </span>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
