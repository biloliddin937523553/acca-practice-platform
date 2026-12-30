'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MessageCircle, Pin, Search, UserPlus } from 'lucide-react';
import { useProgress } from '@/components/ProgressProvider';
import {
  getConversations,
  getUserDirectory,
  getOrCreateConversation,
  createGroupConversation,
  uiErrorMessage,
  setConversationMute,
} from '@/lib/messaging';
import { getSupabaseClient } from '@/lib/supabase/client';
import type { Conversation, ChatUser } from '@/types';
import { useRouter } from 'next/navigation';

const ONE_YEAR_ISO = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();

const LONG_PRESS_MS = 500;

interface MessagesSidebarProps {
  currentUserId: string;
  onStartChat: (conversationId: string, name: string) => void;
}

export function MessagesSidebar({
  currentUserId,
  onStartChat,
}: MessagesSidebarProps) {
  const { ready, supabaseEnabled, user, syncError } = useProgress();
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [directoryUsers, setDirectoryUsers] = useState<ChatUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(new Set());
  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    convId: string;
    isMuted: boolean;
    x: number;
    y: number;
  } | null>(null);
  const channelRef = useRef<ReturnType<NonNullable<ReturnType<typeof getSupabaseClient>>['channel']> | null>(null);

  const loadConversations = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      // keep loading state for refresh
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const list = await getConversations();
      setConversations(list);
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      if (!isRefresh) setLoading(false);
    }
  }, []);

  const loadDirectoryUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getUserDirectory(currentUserId);
      setDirectoryUsers(list);
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [currentUserId]);

  useEffect(() => {
    if (!ready || !supabaseEnabled || !user) return;
    const timer = window.setTimeout(() => {
      void loadConversations();
      void loadDirectoryUsers();
    }, 0);

    const supabase = getSupabaseClient();
    if (!supabase) return;

    channelRef.current = supabase
      .channel('sidebar-updates')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'conversations' }, () => {
        void loadConversations();
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'conversations' }, () => {
        void loadConversations();
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'conversations' }, () => {
        void loadConversations();
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'direct_messages' }, () => {
        void loadConversations();
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'direct_messages' }, () => {
        void loadConversations();
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'direct_messages' }, () => {
        void loadConversations();
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'message_read_receipts' }, () => {
        void loadConversations();
      })
      .subscribe();

    return () => {
      window.clearTimeout(timer);
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [ready, supabaseEnabled, user, loadConversations, loadDirectoryUsers]);

  const q = searchQuery.trim().toLowerCase();
  const visibleConversations = useMemo(() => {
    if (!q) return conversations;
    return conversations.filter((c) => {
      const name = (c.partnerName ?? c.groupInfo?.name ?? '').toLowerCase();
      const preview = (c.lastMessage?.body ?? '').toLowerCase();
      return name.includes(q) || preview.includes(q);
    });
  }, [conversations, q]);

  const visibleUsers = useMemo(() => {
    if (!q) return directoryUsers;
    return directoryUsers.filter((u) =>
      u.displayName.toLowerCase().includes(q),
    );
  }, [directoryUsers, q]);

  const toggleMute = async (convId: string, isMuted: boolean) => {
    if (isMuted) {
      await setConversationMute(convId, null)
        .then(() => void loadConversations())
        .catch((caught) => setError(uiErrorMessage(caught)));
    } else {
      await setConversationMute(convId, ONE_YEAR_ISO)
        .then(() => void loadConversations())
        .catch((caught) => setError(uiErrorMessage(caught)));
    }
  };

  const handleCreateDirect = async (userId: string, name: string) => {
    setNewMenuOpen(false);
    try {
      const convId = await getOrCreateConversation(userId);
      void router.push(`/messages/${convId}`);
      onStartChat(convId, name);
    } catch (caught) {
      setError(uiErrorMessage(caught));
    }
  };

  const handleCreateGroup = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!groupName.trim()) {
      setError('Group name is required.');
      return;
    }
    const memberIds = Array.from(selectedMembers);
    if (memberIds.length === 0) {
      setError('Select at least one member.');
      return;
    }
    setCreatingGroup(true);
    setError(null);
    try {
      const convId = await createGroupConversation(groupName.trim(), memberIds);
      setCreatingGroup(false);
      setGroupName('');
      setSelectedMembers(new Set());
      setNewMenuOpen(false);
      void router.push(`/messages/${convId}`);
      onStartChat(convId, groupName.trim());
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setCreatingGroup(false);
    }
  };

  const handleToggleMember = (userId: string) => {
    setSelectedMembers((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };

  const handleNewChat = () => {
    setNewMenuOpen(false);
    window.requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
  };

  const clampMenuPosition = (x: number, y: number) => {
    const menuWidth = 160;
    const menuHeight = 40;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const clampedX = Math.min(Math.max(x, 8), viewportWidth - menuWidth - 8);
    const clampedY = Math.min(Math.max(y, 8), viewportHeight - menuHeight - 8);
    return { x: clampedX, y: clampedY };
  };

  const openContextMenu = (convId: string, isMuted: boolean, x: number, y: number) => {
    const { x: clampedX, y: clampedY } = clampMenuPosition(x, y);
    setContextMenu({ convId, isMuted, x: clampedX, y: clampedY });
  };

  const closeContextMenu = () => setContextMenu(null);

  if (!ready) return null;
  if (!supabaseEnabled || !user) {
    return (
      <div className="card empty-state">
        <span className="empty-icon">
          <MessageCircle size={30} aria-hidden="true" />
        </span>
        <h2>Messages need Supabase accounts</h2>
        <p>
          Sign in to see your direct conversations. Messaging turns on when the project owner
          connects Supabase.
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

  if (error) {
    return (
      <div className="banner banner-error" role="alert">
        <span className="banner-body">{error}</span>
      </div>
    );
  }

  if (loading && conversations.length === 0 && directoryUsers.length === 0) {
    return <p className="conversations-loading">Loading conversations…</p>;
  }

  return (
    <div className="messages-sidebar-root" onClick={closeContextMenu}>
      <div className="messages-sidebar-header">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => setNewMenuOpen(!newMenuOpen)}
          aria-haspopup="true"
          aria-expanded={newMenuOpen}
        >
          <UserPlus size={14} aria-hidden="true" />
          New
        </button>
        {newMenuOpen && (
          <div className="new-menu">
            <button
              type="button"
              className="new-menu-item"
              onClick={handleNewChat}
            >
              <MessageCircle size={14} aria-hidden="true" />
              New chat
            </button>
            <button
              type="button"
              className="new-menu-item"
              onClick={() => setCreatingGroup(true)}
            >
              <UserPlus size={14} aria-hidden="true" />
              New group
            </button>
          </div>
        )}
        <form className="sidebar-search" onSubmit={(e) => e.preventDefault()}>
          <Search size={16} aria-hidden="true" />
          <input
            ref={searchInputRef}
            className="input input-sm"
            type="search"
            value={searchQuery}
            placeholder="Search chats and people…"
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery.trim() ? (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setSearchQuery('')}
            >
              Clear
            </button>
          ) : null}
        </form>
      </div>

      {creatingGroup ? (
        <div className="directory-group-create">
          <h3 className="directory-group-create-title">New group chat</h3>
          <form className="directory-group-create-form" onSubmit={handleCreateGroup}>
            <div className="directory-group-field">
              <label>Group name</label>
              <input
                className="input"
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="e.g. Study Group FR"
                maxLength={100}
                autoFocus
              />
            </div>
            <div className="directory-group-members">
              <label>Select members</label>
              <div className="directory-group-member-list">
                {visibleUsers.map((u) => (
                  <label key={u.id} className="directory-group-member-item">
                    <input
                      type="checkbox"
                      checked={selectedMembers.has(u.id) || u.id === currentUserId}
                      onChange={() => handleToggleMember(u.id)}
                      disabled={u.id === currentUserId}
                    />
                    <span className="directory-group-member-name">
                      {u.displayName}{u.id === currentUserId ? ' (you)' : ''}
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <div className="directory-group-actions">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setCreatingGroup(false);
                  setGroupName('');
                  setSelectedMembers(new Set());
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={creatingGroup || !groupName.trim() || selectedMembers.size === 0}
              >
                {creatingGroup ? 'Creating…' : 'Create group'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <>
          {visibleConversations.length > 0 && (
            <>
              <ul className="conversation-list">
                {visibleConversations.map((conv) => (
                  <ConversationItem
                    key={conv.id}
                    conv={conv}
                    me={currentUserId}
                    onStartChat={() => {
                      void router.push(`/messages/${conv.id}`);
                      onStartChat(conv.id, conv.partnerName ?? 'Contact');
                    }}
                    onContextMenu={openContextMenu}
                  />
                ))}
              </ul>
            </>
          )}
          {visibleUsers.length > 0 && (
            <>
              <div className="sidebar-section">
                <span className="sidebar-section-title">People</span>
              </div>
              <ul className="directory-list">
                {visibleUsers.map((u) => (
                  <li key={u.id} className="directory-item">
                    <div className="directory-item-main">
                      <span className="avatar" aria-hidden="true">
                        {u.avatarUrl ? (
                          <Image src={u.avatarUrl} alt="" width={32} height={32} unoptimized />
                        ) : (
                          u.displayName.charAt(0).toUpperCase()
                        )}
                      </span>
                      <div>
                        <span className="directory-item-name">{u.displayName}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleCreateDirect(u.id, u.displayName)}
                    >
                      Message
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          {visibleConversations.length === 0 && visibleUsers.length === 0 && (
            <div className="card empty-state">
              <span className="empty-icon">
                <MessageCircle size={30} aria-hidden="true" />
              </span>
              <h2>No conversations yet</h2>
              <p>
                Start a direct message with a classmate from the directory. Your conversations will
                appear here.
              </p>
            </div>
          )}
        </>
      )}
      {contextMenu && (
        <div
          className="context-menu"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="context-menu-item"
            onClick={() => {
              void toggleMute(contextMenu.convId, contextMenu.isMuted);
              setContextMenu(null);
            }}
          >
            {contextMenu.isMuted ? 'Unmute' : 'Mute'}
          </button>
        </div>
      )}
    </div>
  );
}

function ConversationItem({
  conv,
  me,
  onStartChat,
  onContextMenu,
}: {
  conv: Conversation;
  me: string;
  onStartChat: () => void;
  onContextMenu: (convId: string, isMuted: boolean, clientX: number, clientY: number) => void;
}) {
  const other = conv.participants.find((p) => p.userId !== me);
  const lastMsg = conv.lastMessage;
  const isUnread = (conv.unreadCount ?? 0) > 0;
  const isMuted = conv.isMuted === true;
  const otherId = other?.userId ?? '';
  const partnerName = conv.partnerName ?? `User ${otherId.slice(0, 8)}`;
  const partnerAvatar = conv.partnerAvatarUrl;
  const isGroup = conv.type === 'group';
  const groupName = conv.groupInfo?.name ?? partnerName;
  const groupAvatar = conv.groupInfo?.avatarUrl ?? partnerAvatar;
  const memberCount = conv.groupInfo?.memberCount ?? conv.participants.length;

  const longPressTimerRef = useRef<number | null>(null);
  const isLongPressingRef = useRef(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    isLongPressingRef.current = false;
    longPressTimerRef.current = window.setTimeout(() => {
      isLongPressingRef.current = true;
      e.preventDefault();
      const touch = e.touches[0];
      onContextMenu(conv.id, isMuted, touch.clientX, touch.clientY);
    }, LONG_PRESS_MS);
  };

  const handleTouchMove = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    isLongPressingRef.current = false;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    if (isLongPressingRef.current) {
      e.preventDefault();
      isLongPressingRef.current = false;
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    if (isLongPressingRef.current) {
      e.preventDefault();
      isLongPressingRef.current = false;
      return;
    }
    onStartChat();
  };

  return (
    <li
      key={conv.id}
      className={`conversation-item ${isUnread ? 'unread' : ''} ${isMuted ? 'muted' : ''}`}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onContextMenu(conv.id, isMuted, e.clientX, e.clientY);
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <Link
        href={`/messages/${conv.id}`}
        className="conversation-link"
        onClick={handleClick}
      >
        {conv.isPinned && (
          <span className="conversation-pin-badge" aria-hidden="true">
            <Pin size={14} />
            <span className="visually-hidden">Pinned</span>
          </span>
        )}
        <div className="conversation-avatar">
          {isGroup ? (
            groupAvatar ? (
              <Image src={groupAvatar} alt="" width={44} height={44} unoptimized />
            ) : (
              <span className="avatar-letter">{groupName.charAt(0).toUpperCase()}</span>
            )
          ) : (
            partnerAvatar ? (
              <Image src={partnerAvatar} alt="" width={44} height={44} unoptimized />
            ) : (
              <span className="avatar-letter">{partnerName.charAt(0).toUpperCase()}</span>
            )
          )}
          {isUnread ? (
            <span className="unread-badge" aria-hidden="true" />
          ) : null}
        </div>
        <div className="conversation-body">
          <div className="conversation-header">
            <span className="conversation-name">
              {isGroup ? groupName : partnerName}
            </span>
            <span className="conversation-time">
              {lastMsg
                ? new Date(lastMsg.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : new Date(conv.updatedAt).toLocaleDateString()}
            </span>
          </div>
          <span className="conversation-preview">
            {isGroup ? `${memberCount} members · ` : ''}
            {lastMsg?.attachmentId ? '📎 Attachment' : lastMsg?.body ?? 'No messages yet'}
          </span>
        </div>
        {isUnread ? (
          <span className="unread-count">{conv.unreadCount}</span>
        ) : null}
      </Link>
    </li>
  );
}
