'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useProgress } from '@/components/ProgressProvider';
import {
  getConversations,
  uiErrorMessage,
} from '@/lib/messaging';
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
  const [error, setError] = useState<string | null>(null);

  const loadConversations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getConversations();
      setConversations(list);
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!ready || !supabaseEnabled || !user) return;
    void Promise.resolve().then(() => loadConversations());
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

  if (loading) {
    return <p className="conversations-loading">Loading conversations…</p>;
  }

  if (conversations.length === 0) {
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

  const me = currentUserId;

  return (
    <div className="conversations-list">
      <ul className="conversation-list">
        {conversations.map((conv) => {
          const other = conv.participants.find((p) => p.userId !== me);
          const lastMsg = conv.lastMessage;
          const isUnread = (conv.unreadCount ?? 0) > 0;
          const otherId = other?.userId ?? '';
          const partnerName = conv.partnerName ?? `User ${otherId.slice(0, 8)}`;
          const partnerAvatar = conv.partnerAvatarUrl;

          return (
            <li key={conv.id} className={`conversation-item ${isUnread ? 'unread' : ''}`}>
              <Link
                href={`/messages/${conv.id}`}
                className="conversation-link"
              >
                <div className="conversation-avatar">
                  {partnerAvatar ? (
                    <Image src={partnerAvatar} alt="" width={44} height={44} unoptimized />
                  ) : (
                    partnerName.charAt(0).toUpperCase()
                  )}
                  {isUnread ? (
                    <span className="unread-badge" aria-hidden="true" />
                  ) : null}
                </div>
                <div className="conversation-body">
                  <div className="conversation-header">
                    <span className="conversation-name">
                      {partnerName}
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
                    {lastMsg?.attachmentId ? '📎 Attachment' : lastMsg?.body ?? 'No messages yet'}
                  </span>
                </div>
                {isUnread ? (
                  <span className="unread-count">{conv.unreadCount}</span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
