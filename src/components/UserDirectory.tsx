'use client';

import Image from 'next/image';
import { memo, useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import { useProgress } from '@/components/ProgressProvider';
import {
  getUserDirectory,
  getOrCreateConversation,
  uiErrorMessage,
} from '@/lib/messaging';
import { getSupabaseClient } from '@/lib/supabase/client';
import type { ChatUser } from '@/types';

interface DirectoryItemProps {
  user: ChatUser;
  startingWith: string | null;
  setStartingWith: (id: string | null) => void;
  onStartChat: (convId: string, name: string) => void;
}

const DirectoryItem = memo(
  ({ user: u, startingWith, setStartingWith, onStartChat }: DirectoryItemProps) => {
    const handleClick = () => {
      setStartingWith(u.id);
      void getOrCreateConversation(u.id).then((convId) => {
        setStartingWith(null);
        onStartChat(convId, u.displayName);
      });
    };

    return (
      <li key={u.id} className="directory-item">
        <div className="directory-item-main">
          <span className={`avatar${u.isOnline ? ' online' : ''}`} aria-hidden="true">
            {u.avatarUrl ? (
              <Image src={u.avatarUrl} alt="" width={32} height={32} unoptimized />
            ) : (
              u.displayName.charAt(0).toUpperCase()
            )}
          </span>
          <div>
            <span className="directory-item-name">{u.displayName}</span>
            {u.email ? (
              <span className="directory-item-email">{u.email}</span>
            ) : null}
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={startingWith === u.id}
          onClick={handleClick}
        >
          {startingWith === u.id ? 'Starting…' : 'Message'}
        </button>
      </li>
    );
  },
);

DirectoryItem.displayName = 'DirectoryItem';

export function UserDirectory({
  currentUserId,
  onStartChat,
}: {
  currentUserId: string;
  onStartChat: (conversationId: string, userName: string) => void;
}) {
  const { ready, supabaseEnabled, user, syncError } = useProgress();
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [startingWith, setStartingWith] = useState<string | null>(null);
  const [onlineIds, setOnlineIds] = useState<Set<string>>(new Set());
  const presenceRef = useRef<ReturnType<NonNullable<ReturnType<typeof getSupabaseClient>>['channel']> | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getUserDirectory(currentUserId);
      const withStatus = list.map((u) => ({
        ...u,
        isOnline: onlineIds.has(u.id),
      }));
      setUsers(withStatus);
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [currentUserId, onlineIds]);

  useEffect(() => {
    if (!ready || !supabaseEnabled || !user) return;
    void Promise.resolve().then(() => loadUsers());

    const supabase = getSupabaseClient();
    if (!supabase) return;

    let mounted = true;
    const channel = supabase
      .channel('users-online')
      .on('presence', { event: 'sync' }, () => {
        if (!mounted) return;
        const state = channel.presenceState();
        const ids = new Set<string>(
          Object.values(state).flat().map((p) => String((p as { user_id?: unknown }).user_id)),
        );
        setOnlineIds(ids);
      });

    presenceRef.current = channel;

    channel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED' && mounted) {
        await channel.track({ user_id: user.id, online_at: new Date().toISOString() }).catch(() => {});
      }
    });

    return () => {
      mounted = false;
      if (presenceRef.current) {
        supabase.removeChannel(presenceRef.current);
        presenceRef.current = null;
      }
    };
  }, [ready, supabaseEnabled, user, loadUsers]);

  const filtered = users.filter((u) =>
    u.displayName.toLowerCase().includes(search.toLowerCase()) ||
    (u.email ?? '').toLowerCase().includes(search.toLowerCase()),
  );

  if (!ready) return null;
  if (!supabaseEnabled || !user) {
    return (
      <div className="user-directory">
        <span className="avatar-placeholder" aria-hidden="true">
          {user?.user_metadata?.display_name?.charAt(0).toUpperCase() ?? 'U'}
        </span>
        <h2>Messaging needs Supabase accounts</h2>
        <p>
          Sign in to see other users and start direct conversations. Class groups and direct
          messaging turn on when the project owner connects Supabase.
        </p>
      </div>
    );
  }

  if (syncError) {
    return (
      <div className="banner banner-error" role="alert">
        <span className="banner-body">{syncError}</span>
      </div>
    );
  }

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearch((event.currentTarget.elements.namedItem('q') as HTMLInputElement | null)?.value ?? '');
  };

  return (
    <div className="user-directory">
      <form className="directory-search" onSubmit={handleSearch}>
        <Search size={18} aria-hidden="true" />
        <input
          name="q"
          className="input"
          type="search"
          value={search}
          placeholder="Search users…"
          onChange={(event) => setSearch(event.target.value)}
        />
      </form>

      {error ? (
        <div className="banner banner-error" role="alert">
          <span className="banner-body">{error}</span>
        </div>
      ) : null}

      {loading ? (
        <p className="directory-loading">Loading users…</p>
      ) : filtered.length === 0 ? (
        <p className="directory-empty">No users found.</p>
      ) : (
        <ul className="directory-list">
          {filtered.map((u) => (
            <DirectoryItem
              key={u.id}
              user={u}
              startingWith={startingWith}
              setStartingWith={setStartingWith}
              onStartChat={onStartChat}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
