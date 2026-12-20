'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Send, Smile, XCircle } from 'lucide-react';
import { ProfileAvatar } from '@/components/ProfileAvatar';
import { useProgress } from '@/components/ProgressProvider';
import { getSupabaseClient } from '@/lib/supabase/client';
import { uiErrorMessage } from '@/lib/errors';
import { formatRelativeTime } from '@/lib/attempts';

const MAX_LENGTH = 1000;

interface DmMessage {
  id: string;
  thread_id: string;
  sender_id: string;
  message_type: 'text' | 'sticker' | 'image';
  sticker_id: string | null;
  body: string | null;
  created_at: string;
  read_at: string | null;
}

interface DmProfile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
}

interface Sticker {
  id: string;
  name: string;
  image_url: string;
  is_animated: boolean;
}

interface Thread {
  id: string;
  user_low: string;
  user_high: string;
  last_message_at: string;
  created_at: string;
}

function isSticker(message: DmMessage): message is DmMessage & { message_type: 'sticker' } {
  return message.message_type === 'sticker';
}

export default function DmThreadPage({
  params,
}: {
  params: { threadId: string };
}) {
  const { ready, supabaseEnabled, user } = useProgress();
  const router = useRouter();
  const threadId = params.threadId;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [thread, setThread] = useState<Thread | null>(null);
  const [otherUser, setOtherUser] = useState<DmProfile | null>(null);
  const [messages, setMessages] = useState<DmMessage[]>([]);
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [stickerPickerOpen, setStickerPickerOpen] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  const POLL_MS = 4000;

  const loadThread = useCallback(async () => {
    if (!ready || !supabaseEnabled || !user || !threadId) return;
    setLoading(true);
    setError(null);
    const supabase = getSupabaseClient();
    if (!supabase) return;

    try {
      const [threadResult, messagesResult, stickersResult] = await Promise.all([
        supabase
          .from('dm_threads')
          .select('*')
          .eq('id', threadId)
          .maybeSingle(),
        supabase
          .from('dm_messages')
          .select('*')
          .eq('thread_id', threadId)
          .order('created_at', { ascending: true })
          .limit(100),
        supabase.from('stickers').select('*').order('name', { ascending: true }),
      ]);

      if (threadResult.error) throw threadResult.error;
      if (messagesResult.error) throw messagesResult.error;
      if (stickersResult.error) throw stickersResult.error;

      setThread((threadResult.data as Thread | null) ?? null);
      setStickers(((stickersResult.data ?? []) as Sticker[]) ?? []);

      const rows = (messagesResult.data ?? []) as DmMessage[];
      const senderIds = Array.from(new Set(rows.map((row) => row.sender_id)));
      const nameMap = new Map<string, string>();
      const avatarMap = new Map<string, string | null>();
      if (senderIds.length > 0) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('id, display_name, avatar_url')
          .in('id', senderIds);
        for (const profile of (profileData ?? []) as DmProfile[]) {
          nameMap.set(profile.id, profile.display_name?.trim() || 'Student');
          avatarMap.set(profile.id, profile.avatar_url ?? null);
        }
      }

      const me = user.id;
      const otherId =
        threadResult.data?.user_low === me ? threadResult.data.user_high : threadResult.data.user_low;
      let other: DmProfile | null = null;
      if (otherId) {
        const { data: otherData } = await supabase
          .from('profiles')
          .select('id, display_name, avatar_url')
          .eq('id', otherId)
          .maybeSingle();
        other = (otherData as DmProfile | null) ?? null;
      }

      setMessages(
        rows.map((row) => ({
          id: row.id,
          thread_id: row.thread_id,
          sender_id: row.sender_id,
          message_type: row.message_type,
          sticker_id: row.sticker_id,
          body: row.body,
          created_at: row.created_at,
          read_at: row.read_at,
        })),
      );
      setOtherUser(other);

      if (otherId && otherId !== me) {
        await supabase
          .from('dm_reads')
          .upsert(
            { thread_id: threadId, user_id: me, last_read_at: new Date().toISOString() },
            { onConflict: 'thread_id,user_id' },
          );
      }
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [ready, supabaseEnabled, user, threadId]);

  useEffect(() => {
    if (!(ready && supabaseEnabled && user && threadId)) return;
    const timer = window.setTimeout(() => void loadThread(), 0);
    const interval = window.setInterval(() => void loadThread(), POLL_MS);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(interval);
    };
  }, [ready, supabaseEnabled, user, threadId, loadThread]);

  useEffect(() => {
    const list = listRef.current;
    if (list) {
      list.scrollTop = list.scrollHeight;
    }
  }, [messages]);

  const handleSendText = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!threadId || !user) return;
    const body = draft.trim();
    if (!body) return;
    setDraft('');
    setStickerPickerOpen(false);

    const supabase = getSupabaseClient();
    if (!supabase) return;
    setSending(true);
    try {
      const { error: insertError } = await supabase.from('dm_messages').insert({
        thread_id: threadId,
        sender_id: user.id,
        message_type: 'text',
        body,
      });
      if (insertError) throw insertError;
      await loadThread();
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setSending(false);
    }
  };

  const handleSendSticker = async (sticker: Sticker) => {
    if (!threadId || !user) return;
    setStickerPickerOpen(false);
    const supabase = getSupabaseClient();
    if (!supabase) return;
    setSending(true);
    try {
      const { error: insertError } = await supabase.from('dm_messages').insert({
        thread_id: threadId,
        sender_id: user.id,
        message_type: 'sticker',
        sticker_id: sticker.id,
        body: null,
      });
      if (insertError) throw insertError;
      await loadThread();
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setSending(false);
    }
  };

  const me = user?.id;

  if (!ready) return null;
  if (!supabaseEnabled || !user) return null;

  return (
    <section className="dm-page">
      <div className="dm-head">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => void router.push('/messages')}
          aria-label="Back to messages"
        >
          <span style={{ marginRight: 6 }}>←</span> Messages
        </button>
        <div className="dm-identity">
          <div className="dm-avatar-wrapper">
            <ProfileAvatar
              userId={otherUser?.id}
              displayName={otherUser?.display_name}
              avatarUrl={otherUser?.avatar_url}
              size={56}
            />
          </div>
          <div>
            <h2 className="dm-title">{otherUser?.display_name?.trim() || 'Direct message'}</h2>
            <span className="dm-status">
              {thread ? formatRelativeTime(thread.last_message_at) : 'Loading…'}
            </span>
          </div>
        </div>
      </div>

      {error ? (
        <div className="card banner-error" style={{ padding: 12 }}>
          <p style={{ margin: 0, color: 'var(--danger-ink)' }}>{error}</p>
        </div>
      ) : null}

      <div className="dm-list" ref={listRef} role="log" aria-live="polite">
        {loading ? (
          <p className="admin-empty-inline">Loading conversation…</p>
        ) : messages.length === 0 ? (
          <p className="admin-empty-inline">
            No messages yet. Send the first message or a sticker.
          </p>
        ) : (
          messages.map((message) => {
            const isMe = message.sender_id === me;
            const time = new Date(message.created_at).toLocaleTimeString('en-GB', {
              hour: '2-digit',
              minute: '2-digit',
            });
            const stickerUrl = message.sticker_id
              ? stickers.find((s) => s.id === message.sticker_id)?.image_url
              : null;

            return (
              <div
                key={message.id}
                className={`dm-message ${isMe ? 'is-me' : ''}`}
              >
                {!isMe ? (
                  <ProfileAvatar
                    userId={message.sender_id}
                    displayName={otherUser?.display_name}
                    avatarUrl={otherUser?.avatar_url}
                    size={32}
                  />
                ) : null}
                <div className="dm-message-body">
                  <div className="dm-meta">
                    <span className="dm-author">
                      {isMe ? 'You' : otherUser?.display_name?.trim() || 'Student'}
                    </span>
                    <span className="dm-time">{time}</span>
                  </div>
                  {isSticker(message) && stickerUrl ? (
                    <img
                      src={stickerUrl}
                      alt={message.sticker_id ?? ''}
                      className="dm-sticker"
                      loading="lazy"
                    />
                  ) : (
                    <p className="dm-body">{message.body ?? ''}</p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <form className="dm-form" onSubmit={handleSendText}>
        <div className="dm-input-area">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setStickerPickerOpen((open) => !open)}
            aria-label="Stickers"
            title="Stickers"
          >
            <Smile size={18} aria-hidden="true" />
          </button>
          <input
            className="input dm-input"
            type="text"
            maxLength={MAX_LENGTH}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Write a message…"
            disabled={sending}
            autoFocus
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={sending || !draft.trim()}
          >
            <Send size={16} aria-hidden="true" />
            {sending ? 'Sending…' : 'Send'}
          </button>
        </div>

        {stickerPickerOpen && (
          <div className="dm-sticker-picker">
            <h4 className="dm-picker-title">Stickers</h4>
            <div className="dm-sticker-grid">
              {stickers.map((sticker) => (
                <button
                  key={sticker.id}
                  type="button"
                  className="dm-sticker-btn"
                  onClick={() => void handleSendSticker(sticker)}
                  title={sticker.name}
                >
                  <img src={sticker.image_url} alt={sticker.name} className="dm-sticker-img" />
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setStickerPickerOpen(false)}
            >
              <XCircle size={16} aria-hidden="true" /> Close
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
