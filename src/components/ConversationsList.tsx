'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageCircle, Pin } from 'lucide-react';
import { useProgress } from '@/components/ProgressProvider';
import {
  getConversations,
  uiErrorMessage,
} from '@/lib/messaging';
import { getSupabaseClient } from '@/lib/supabase/client';
import type { Conversation } from '@/types';

interface ConversationsListProps {
  currentUserId: string;
}

export function ConversationsList({
  currentUserId,
}: ConversationsListProps) {
  const { ready, supabaseEnabled, user, syncError } = useProgress();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const channelRef = useRef<ReturnType<NonNullable<ReturnType<typeof getSupabaseClient>>['channel']> | null>(null);

  const loadConversations = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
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
      if (isRefresh) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!ready || !supabaseEnabled || !user) return;
    void Promise.resolve().then(() => loadConversations(false));

    const supabase = getSupabaseClient();
    if (!supabase) return;

    // New conversations or existing conversation metadata changes.
    channelRef.current = supabase
      .channel('conversation-list')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'conversations' }, () => {
        void loadConversations(true);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'conversations' }, () => {
        void loadConversations(true);
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'conversations' }, () => {
        void loadConversations(true);
      })
      // New messages update last message + unread count in the chat list.
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'direct_messages' }, () => {
        void loadConversations(true);
      })
      // Read receipts update unread badges.
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'message_read_receipts' }, () => {
        void loadConversations(true);
      })
      .subscribe();

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [ready, supabaseEnabled, user, loadConversations]);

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

  if (loading && !refreshing) {
    return <p className="conversations-loading">Loading conversations…</p>;
  }

  // Separate pinned from unpinned, hide archived.
  const active = conversations.filter((c) => !c.isArchived);
  const pinned = active.filter((c) => c.isPinned);
  const unpinned = active.filter((c) => !c.isPinned);

  const me = currentUserId;

  if (active.length === 0) {
    return (
      <div className="card empty-state">
        <span className="empty-icon empty-icon-good">
          <MessageCircle size={30} aria-hidden="true" />
        </span>
        <h2>No conversations yet</h2>
        <p>
          Start a direct message with a classmate from the directory. Your conversations will
          appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="conversations-list">
      <ul className="conversation-list">
        {pinned.length > 0 && (
          <li className="conversation-section">
            <span className="conversation-section-title">Pinned</span>
          </li>
        )}
        {pinned.map((conv) => (
          <ConversationItem key={conv.id} conv={conv} me={me} isPinned={true} />
        ))}
        {unpinned.length > 0 && pinned.length > 0 && (
          <li className="conversation-section">
            <span className="conversation-section-title">Chats</span>
          </li>
        )}
        {unpinned.map((conv) => (
          <ConversationItem key={conv.id} conv={conv} me={me} isPinned={false} />
        ))}
      </ul>
    </div>
  );
}

function ConversationItem({
  conv,
  me,
  isPinned,
}: {
  conv: Conversation;
  me: string;
  isPinned: boolean;
}) {
  const other = conv.participants.find((p) => p.userId !== me);
  const lastMsg = conv.lastMessage;
  const isUnread = (conv.unreadCount ?? 0) > 0;
  const otherId = other?.userId ?? '';
  const partnerName = conv.partnerName ?? `User ${otherId.slice(0, 8)}`;
  const partnerAvatar = conv.partnerAvatarUrl;
  const isGroup = conv.type === 'group';
  const groupName = conv.groupInfo?.name ?? partnerName;
  const groupAvatar = conv.groupInfo?.avatarUrl ?? partnerAvatar;
  const memberCount = conv.groupInfo?.memberCount ?? conv.participants.length;

  return (
    <li key={conv.id} className={`conversation-item ${isUnread ? 'unread' : ''} ${isPinned ? 'pinned' : ''}`}>
      <Link
        href={`/messages/${conv.id}`}
        className="conversation-link"
      >
        {isPinned && (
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
