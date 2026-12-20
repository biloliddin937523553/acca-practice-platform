'use client';

import Link from 'next/link';
import Image from 'next/image';
import { memo, useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Paperclip, Send, XCircle } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase/client';
import { useProgress } from '@/components/ProgressProvider';
import {
  getMessages,
  sendTextMessage,
  uploadAndAttachFile,
  sendMessageWithAttachment,
  getAttachmentPublicUrl,
  uiErrorMessage,
} from '@/lib/messaging';
import type { DirectMessage } from '@/types';

interface ChatWindowProps {
  conversationId: string;
  partnerName: string;
}

interface MessageItemProps {
  msg: DirectMessage;
  partnerName: string;
  me: string;
  index: number;
  dayBreak: boolean;
  sameSender: boolean;
}

const MessageItem = memo(({ msg, partnerName, me, index, dayBreak, sameSender }: MessageItemProps) => {
  const own = msg.senderId === me;
  const isLast = index === 0; // first in reversed array = last chronologically

  const formatTime = (iso: string): string => {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`chat-message ${own ? 'sent' : 'received'}`}>
      {dayBreak && (
        <div className="message-day">
          {new Date(msg.createdAt).toLocaleDateString([], {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          })}
        </div>
      )}
      {!sameSender && !own ? (
        <span className="message-sender">{partnerName}</span>
      ) : null}
      <div className="message-bubble">
        {msg.attachmentId ? (
          <div className="message-attachment">
            <Image src={getAttachmentPublicUrl(msg.attachmentId)} alt="Attachment" width={200} height={150} unoptimized />
            <p className="attachment-filename">{msg.body || 'Attachment'}</p>
          </div>
        ) : (
          <p className="message-text">{msg.body}</p>
        )}
        <div className="message-meta">
          <span className="message-time">{formatTime(msg.createdAt)}</span>
          {own ? (
            <span className={`message-status ${isLast ? 'visible' : ''}`}>
              <Check size={14} aria-hidden="true" />
            </span>
          ) : null}
        </div>
      </div>
      {msg.attachmentId && own ? (
        <button
          type="button"
          className="message-remove-attachment"
          aria-label="Remove attachment"
        >
          <XCircle size={14} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
});

MessageItem.displayName = 'MessageItem';

export function ChatWindow({ conversationId, partnerName }: ChatWindowProps) {
  const { ready, supabaseEnabled, user, displayName } = useProgress();
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [attachment, setAttachment] = useState<{ file: File; preview: string } | null>(null);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const atBottomRef = useRef(true);
  const scrollRequestRef = useRef(false);
  const channelRef = useRef<ReturnType<NonNullable<ReturnType<typeof getSupabaseClient>>['channel']> | null>(null);
  const typingTimeoutRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const me = user?.id ?? '';

  const scrollToBottom = useCallback(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, []);

  const requestScrollToBottom = useCallback(() => {
    if (!scrollRequestRef.current) {
      scrollRequestRef.current = true;
      requestAnimationFrame(() => {
        scrollToBottom();
        scrollRequestRef.current = false;
      });
    }
  }, [scrollToBottom]);

  const handleTyping = () => {
    const channel = channelRef.current;
    if (!channel || !user || !displayName) return;

    const isTyping = draft.length > 0;
    if (isTyping) {
      channel.send({
        type: 'broadcast',
        event: 'typing',
        payload: { userId: user.id, userName: displayName, conversationId },
      });

      setTypingUsers((prev) => (prev.includes(user.id) ? prev : [...prev, user.id]));

      const existing = typingTimeoutRef.current.get(user.id);
      if (existing) clearTimeout(existing);
      const timeout = setTimeout(() => {
        channel.send({
          type: 'broadcast',
          event: 'typing_stop',
          payload: { userId: user.id, conversationId },
        });
        setTypingUsers((prev) => prev.filter((id) => id !== user.id));
        typingTimeoutRef.current.delete(user.id);
      }, 3000);
      typingTimeoutRef.current.set(user.id, timeout);
    } else {
      channel.send({
        type: 'broadcast',
        event: 'typing_stop',
        payload: { userId: user.id, conversationId },
      });
      setTypingUsers((prev) => prev.filter((id) => id !== user.id));
      const existing = typingTimeoutRef.current.get(user.id);
      if (existing) clearTimeout(existing);
      typingTimeoutRef.current.delete(user.id);
    }
  };

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { messages: list, hasMore } = await getMessages(conversationId);
      setMessages(list);
      setHasMoreMessages(hasMore);
      atBottomRef.current = true;
      requestScrollToBottom();
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [conversationId, requestScrollToBottom]);

  const loadOlderMessages = useCallback(async () => {
    if (loadingOlder || !hasMoreMessages || messages.length === 0) return;
    setLoadingOlder(true);
    setError(null);
    try {
      const oldest = messages[0];
      const { messages: older, hasMore } = await getMessages(conversationId, 100, oldest.createdAt);
      if (older.length > 0) {
        setMessages((prev) => [...older, ...prev]);
        setHasMoreMessages(hasMore);
        atBottomRef.current = false;
      }
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setLoadingOlder(false);
    }
  }, [conversationId, loadingOlder, hasMoreMessages, messages]);

  useEffect(() => {
    if (!ready || !supabaseEnabled || !user) return;
    void Promise.resolve().then(() => loadMessages());

    const supabase = getSupabaseClient();
    if (!supabase) return;

    channelRef.current = supabase
      .channel(`conversation:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'direct_messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload: { new: DirectMessage }) => {
          const newMsg = payload.new;
          setMessages((prev) => {
            if (prev.some((m) => m.id === newMsg.id)) return prev;
            atBottomRef.current = true;
            return [...prev, newMsg];
          });
        },
      )
      .on('broadcast', { event: 'typing' }, (payload: { payload: { userId: string; userName: string; conversationId: string } }) => {
        const { userId } = payload.payload;
        if (userId === user?.id) return;
        setTypingUsers((prev) => (prev.includes(userId) ? prev : [...prev, userId]));
        const existing = typingTimeoutRef.current.get(userId);
        if (existing) clearTimeout(existing);
        const timeout = setTimeout(() => {
          setTypingUsers((prev) => prev.filter((id) => id !== userId));
          typingTimeoutRef.current.delete(userId);
        }, 3500);
        typingTimeoutRef.current.set(userId, timeout);
      })
      .on('broadcast', { event: 'typing_stop' }, (payload: { payload: { userId: string } }) => {
        const { userId } = payload.payload;
        const existing = typingTimeoutRef.current.get(userId);
        if (existing) clearTimeout(existing);
        typingTimeoutRef.current.delete(userId);
        setTypingUsers((prev) => prev.filter((id) => id !== userId));
      })
      .subscribe();

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [ready, supabaseEnabled, user, conversationId, loadMessages]);

  // Auto-scroll when at bottom and new messages arrive
  useEffect(() => {
    if (atBottomRef.current && messages.length > 0) {
      requestScrollToBottom();
    }
  }, [messages.length, requestScrollToBottom]);

  if (!ready) return null;
  if (!supabaseEnabled || !user) {
    return (
      <div className="card empty-state">
        <span className="empty-icon">
          <svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </span>
        <h2>Messages need Supabase accounts</h2>
        <p>Sign in to send and receive direct messages.</p>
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending || (!draft.trim() && !attachment)) return;

    setSending(true);
    setError(null);

    try {
      if (attachment) {
        const { attachmentId } = await uploadAndAttachFile(
          conversationId,
          attachment.file,
        );
        await sendMessageWithAttachment(conversationId, attachmentId, draft.trim() || undefined);
        setAttachment(null);
      } else {
        await sendTextMessage(conversationId, draft.trim());
      }
      setDraft('');
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setSending(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      setError('Only images and PDF files are allowed.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File must be under 10 MB.');
      return;
    }
    const preview = URL.createObjectURL(file);
    setAttachment({ file, preview });
    event.target.value = '';
  };

  const removeAttachment = () => {
    setAttachment(null);
  };

  // Precompute per-message display flags to keep MessageItem memoized and cheap.
  const messageItems = messages.map((msg, index) => {
    const prev = messages[index - 1];
    const dayBreak = index === 0 || new Date(msg.createdAt).getDate() !== new Date(prev.createdAt).getDate();
    const sameSender = index > 0 && msg.senderId === prev.senderId;
    return { msg, index, dayBreak, sameSender };
  });

  return (
    <div className="chat-window">
      <div className="chat-header">
        <Link href="/messages" className="chat-back">
          <ArrowLeft size={16} aria-hidden="true" />
        </Link>
        <div className="chat-header-info">
          <span className="chat-partner-avatar" aria-hidden="true">
            {partnerName.charAt(0).toUpperCase()}
          </span>
          <div>
            <span className="chat-partner-name">{partnerName}</span>
            <span className="chat-partner-status">Online</span>
          </div>
        </div>
      </div>

      {typingUsers.length > 0 ? (
        <div className="chat-typing-indicator" role="status" aria-live="polite">
          <span className="typing-dot" aria-hidden="true" />
          <span className="typing-dot" aria-hidden="true" />
          <span className="typing-dot" aria-hidden="true" />
          <span className="typing-names">
            {typingUsers.map((id) => (id === user?.id ? 'You' : partnerName)).join(', ')}
            {typingUsers.length === 1 ? ' is typing…' : ' are typing…'}
          </span>
        </div>
      ) : null}

      {error ? (
        <div className="chat-error-banner" role="alert">
          <XCircle size={16} aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="chat-messages" ref={listRef} role="log" aria-live="polite">
        {hasMoreMessages && messages.length > 0 && !loadingOlder ? (
          <button
            type="button"
            className="chat-load-more"
            onClick={loadOlderMessages}
          >
            Load more messages
          </button>
        ) : null}
        {loadingOlder && messages.length > 0 ? (
          <p className="chat-loading">Loading older messages…</p>
        ) : null}
        {loading ? (
          <p className="chat-loading">Loading messages…</p>
        ) : messages.length === 0 ? (
          <p className="chat-empty">
            No messages yet. Say hello to {partnerName}.
          </p>
        ) : (
          <>
            {messageItems
              .slice()
              .reverse()
              .map(({ msg, index, dayBreak, sameSender }) => (
                <MessageItem
                  key={msg.id}
                  msg={msg}
                  partnerName={partnerName}
                  me={me}
                  index={index}
                  dayBreak={dayBreak}
                  sameSender={sameSender}
                />
              ))}
            <div style={{ height: 1 }} />
          </>
        )}
      </div>

      <form className="chat-compose" onSubmit={handleSubmit}>
        <div className="compose-inner">
          {attachment ? (
            <div className="compose-attachment-preview">
              <Image src={attachment.preview} alt="Attachment preview" width={48} height={48} unoptimized />
              <span className="attachment-file-name">{attachment.file.name}</span>
              <button type="button" className="compose-attachment-remove" onClick={removeAttachment}>
                <XCircle size={16} aria-hidden="true" />
              </button>
            </div>
          ) : null}
          <input
            className="compose-input"
            type="text"
            value={draft}
            placeholder={attachment ? 'Add a caption…' : `Message ${partnerName}…`}
            onChange={(event) => {
              setDraft(event.target.value);
              handleTyping();
            }}
            disabled={sending}
            autoComplete="off"
            spellCheck={false}
          />
          <label className="compose-attach" aria-label="Attach a file">
            <Paperclip size={18} aria-hidden="true" />
            <input type="file" accept="image/*,.pdf" onChange={handleFileChange} />
          </label>
          <button
            type="submit"
            className="compose-send"
            disabled={sending || (!draft.trim() && !attachment)}
          >
            <Send size={18} aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
}
