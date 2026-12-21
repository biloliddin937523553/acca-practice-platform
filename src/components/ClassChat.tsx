'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { MessageCircle, Send, XCircle } from 'lucide-react';
import { useProgress } from '@/components/ProgressProvider';
import { getSupabaseClient } from '@/lib/supabase/client';
import { uiErrorMessage } from '@/lib/errors';
import type { ChatMessage, ClassGroup } from '@/types';

interface MessageRow {
  id: string;
  group_id: string;
  user_id: string;
  body: string;
  created_at: string;
}

interface ProfileRow {
  id: string;
  display_name: string | null;
}

const MAX_LENGTH = 1000;

function formatMessageTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  if (sameDay) return time;
  const day = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return `${day}, ${time}`;
}

export function ClassChat({
  group,
  currentUserId,
  currentName,
}: {
  group: ClassGroup;
  currentUserId: string;
  currentName: string;
}) {
  const { isBanned, banReason } = useProgress();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const sendingRef = useRef(false);
  const channelRef = useRef<ReturnType<NonNullable<ReturnType<typeof getSupabaseClient>>['channel']> | null>(null);
  const groupId = group.id;

  const loadMessages = useCallback(
    async (silent: boolean) => {
      const supabase = getSupabaseClient();
      if (!supabase) return;

      if (!silent) setLoading(true);

      const { data: messageData, error: messageError } = await supabase
        .from('messages')
        .select('id, group_id, user_id, body, created_at')
        .eq('group_id', groupId)
        .order('created_at', { ascending: false })
        .limit(200);

      if (messageError) {
        setError(uiErrorMessage(messageError));
        setLoading(false);
        return;
      }

      // The query returns the newest 200 messages first; flip them into reading order.
      const rows = [...((messageData ?? []) as MessageRow[])].reverse();
      const userIds = Array.from(new Set(rows.map((row) => row.user_id)));
      const nameMap = new Map<string, string>();

      if (userIds.length > 0) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('id, display_name')
          .in('id', userIds);
        for (const profile of (profileData ?? []) as ProfileRow[]) {
          const name = profile.display_name?.trim();
          if (name) nameMap.set(profile.id, name);
        }
      }

      const next: ChatMessage[] = rows.map((row) => ({
        id: row.id,
        groupId: row.group_id,
        userId: row.user_id,
        authorName:
          nameMap.get(row.user_id) ?? (row.user_id === currentUserId ? currentName : 'Student'),
        body: row.body,
        createdAt: row.created_at,
        isMe: row.user_id === currentUserId,
      }));

      setMessages(next);
      setError(null);
      setLoading(false);
    },
    [currentName, currentUserId, groupId],
  );

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    let mounted = true;
    const init = async () => {
      await loadMessages(false);

      channelRef.current = supabase
        .channel(`class-chat:${groupId}`)
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `group_id=eq.${groupId}`,
        }, (payload) => {
          if (!mounted) return;
          const row = (payload as unknown as { new: MessageRow }).new;
          if (!row) return;
          setMessages((prev) => {
            const exists = prev.some((m) => m.id === row.id);
            if (exists) return prev;
            const authorName = row.user_id === currentUserId ? currentName : 'Student';
            return [...prev, {
              id: row.id,
              groupId: row.group_id,
              userId: row.user_id,
              authorName,
              body: row.body,
              createdAt: row.created_at,
              isMe: row.user_id === currentUserId,
            } as ChatMessage];
          });
        })
        .subscribe();

      return () => {
        mounted = false;
        if (channelRef.current) {
          supabase.removeChannel(channelRef.current);
          channelRef.current = null;
        }
      };
    };

    void init();
    return () => {
      mounted = false;
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [loadMessages, currentUserId, currentName, groupId]);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages]);

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sendingRef.current) return;
    if (isBanned) {
      setError('Your account is banned. You cannot post messages in class chat.');
      return;
    }
    const body = draft.trim();
    if (!body) {
      setError('Type a message before you send it.');
      return;
    }
    if (body.length > MAX_LENGTH) {
      setError(`Keep messages under ${MAX_LENGTH} characters.`);
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;

    sendingRef.current = true;
    setSending(true);
    setError(null);
    try {
      const { error: insertError } = await supabase.from('messages').insert({
        group_id: groupId,
        user_id: currentUserId,
        body,
      });
      if (insertError) {
        setError(uiErrorMessage(insertError));
        return;
      }
      setDraft('');
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  return (
    <section className="chat-room" aria-label={`Class chat for ${group.name}`}>
      <div className="chat-head">
        <span className="class-icon class-icon-teal">
          <MessageCircle size={20} aria-hidden="true" />
        </span>
        <div>
          <h4>Class chat</h4>
          <p>Ask a question or share a tip with your group.</p>
        </div>
      </div>

      {isBanned ? (
        <div className="banner banner-error chat-error" role="status">
          <XCircle size={18} aria-hidden="true" />
          <div className="banner-body">
            <strong>Your account is banned.</strong>
            <span>
              You cannot post messages in class chat.
              {banReason ? ` Reason: ${banReason}.` : ''}
            </span>
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="banner banner-error chat-error" role="alert">
          <XCircle size={18} aria-hidden="true" />
          <div className="banner-body">
            <span>{error}</span>
          </div>
        </div>
      ) : null}

      <div className="chat-list" ref={listRef} role="log" aria-live="polite">
        {loading ? (
          <p className="chat-empty">Loading messages…</p>
        ) : messages.length === 0 ? (
          <p className="chat-empty">No messages yet. Say hello or ask the first question.</p>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={message.isMe ? 'chat-message is-me' : 'chat-message'}
            >
              <div className="chat-meta">
                <span className="chat-author">
                  {message.isMe ? `${message.authorName} (you)` : message.authorName}
                </span>
                <span className="chat-time">{formatMessageTime(message.createdAt)}</span>
              </div>
              <p className="chat-body">{message.body}</p>
            </div>
          ))
        )}
      </div>

      <form className="chat-form" onSubmit={handleSend}>
        <label className="sr-only" htmlFor={`chat-input-${groupId}`}>
          Message for {group.name}
        </label>
        <input
          id={`chat-input-${groupId}`}
          className="input"
          type="text"
          maxLength={MAX_LENGTH}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={isBanned ? 'Banned accounts cannot send messages' : 'Write a message…'}
          autoComplete="off"
          disabled={isBanned}
        />
        <button type="submit" className="btn btn-primary" disabled={sending || isBanned}>
          <Send size={16} aria-hidden="true" />
          {sending ? 'Sending…' : 'Send'}
        </button>
      </form>
    </section>
  );
}
