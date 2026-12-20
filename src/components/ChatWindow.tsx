'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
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

export function ChatWindow({ conversationId, partnerName }: ChatWindowProps) {
  const { ready, supabaseEnabled, user } = useProgress();
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [attachment, setAttachment] = useState<{ file: File; preview: string } | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const atBottomRef = useRef(true);
  const channelRef = useRef<ReturnType<NonNullable<ReturnType<typeof getSupabaseClient>>['channel']> | null>(null);

  const me = user?.id ?? '';

  const scrollToBottom = () => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    if (atBottomRef.current) scrollToBottom();
  }, [messages]);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getMessages(conversationId);
      setMessages(list);
      atBottomRef.current = true;
      scrollToBottom();
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [conversationId]);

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
          scrollToBottom();
        },
      )
      .subscribe();

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [ready, supabaseEnabled, user, conversationId, loadMessages]);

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

  const formatTime = (iso: string): string => {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const isSameSender = (index: number): boolean => {
    if (index === 0) return false;
    return messages[index].senderId === messages[index - 1].senderId;
  };

  const isFirstOfDay = (index: number): boolean => {
    if (index === 0) return true;
    const prev = new Date(messages[index - 1].createdAt).getDate();
    const curr = new Date(messages[index].createdAt).getDate();
    return prev !== curr;
  };

  const isMe = (msg: DirectMessage): boolean => msg.senderId === me;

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

      {error ? (
        <div className="chat-error-banner" role="alert">
          <XCircle size={16} aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="chat-messages" ref={listRef} role="log" aria-live="polite">
        {loading ? (
          <p className="chat-loading">Loading messages…</p>
        ) : messages.length === 0 ? (
          <p className="chat-empty">
            No messages yet. Say hello to {partnerName}.
          </p>
        ) : (
          <>
            {messages.map((msg, index) => {
              const own = isMe(msg);
              const dayBreak = isFirstOfDay(index);
              const sameSender = isSameSender(index);

              return (
                <div key={msg.id} className={`chat-message ${own ? 'sent' : 'received'}`}>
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
                        <img src={getAttachmentPublicUrl(msg.attachmentId)} alt="Attachment" loading="lazy" />
                        <p className="attachment-filename">{msg.body || 'Attachment'}</p>
                      </div>
                    ) : (
                      <p className="message-text">{msg.body}</p>
                    )}
                    <div className="message-meta">
                      <span className="message-time">{formatTime(msg.createdAt)}</span>
                      {own ? (
                        <span className={`message-status ${messages.length - 1 === index ? 'visible' : ''}`}>
                          <Check size={14} aria-hidden="true" />
                        </span>
                      ) : null}
                    </div>
                  </div>
                  {msg.attachmentId && own ? (
                    <button
                      type="button"
                      className="message-remove-attachment"
                      onClick={removeAttachment}
                      aria-label="Remove attachment"
                    >
                      <XCircle size={14} aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <form className="chat-compose" onSubmit={handleSubmit}>
        <div className="compose-inner">
          {attachment ? (
            <div className="compose-attachment-preview">
              <img src={attachment.preview} alt="Attachment preview" loading="lazy" />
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
            onChange={(event) => setDraft(event.target.value)}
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
