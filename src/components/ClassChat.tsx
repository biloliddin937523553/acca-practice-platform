'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageCircle, XCircle, Pin } from 'lucide-react';
import { useProgress } from '@/components/ProgressProvider';
import { getSupabaseClient } from '@/lib/supabase/client';
import { uiErrorMessage } from '@/lib/errors';
import type { ClassGroup, ChatMessage } from '@/types';
import {
  markClassMessagesRead,
  getPinnedClassMessages,
  reportMessage,
} from '@/lib/messaging';
import { ClassMessageItem } from './ClassMessageItem';
import { ClassComposer } from './ClassComposer';

interface ProfileRow {
  id: string;
  display_name: string | null;
}

interface MessageRow {
  id: string;
  group_id: string;
  user_id: string;
  body: string | null;
  attachment_id: string | null;
  reply_to_id: string | null;
  edited_at: string | null;
  created_at: string;
}

interface AttachmentRow {
  id: string;
  storage_path: string;
  file_name: string;
  mime_type: string;
  file_size: number;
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
  const [pinned, setPinned] = useState<Array<{ id: string; messageId: string; pinnedBy: string; pinnedAt: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const channelRef = useRef<ReturnType<NonNullable<ReturnType<typeof getSupabaseClient>>['channel']> | null>(null);
  const groupId = group.id;

  const loadMessages = useCallback(
    async (silent: boolean) => {
      const supabase = getSupabaseClient();
      if (!supabase) return;

      if (!silent) setLoading(true);

      const { data: messageData, error: messageError } = await supabase
        .from('messages')
        .select('id, group_id, user_id, body, attachment_id, reply_to_id, edited_at, created_at')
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

      const attachmentIds = rows.filter((row) => row.attachment_id).map((row) => row.attachment_id);
      const attachmentMap = new Map<string, { url: string; fileName: string; mimeType: string; fileSize: number }>();
      if (attachmentIds.length > 0) {
        const { data: attachData } = await supabase
          .from('message_attachments')
          .select('id, storage_path, file_name, mime_type, file_size')
          .in('id', attachmentIds);
        for (const row of (attachData ?? []) as AttachmentRow[]) {
          const { data: signed } = await supabase.storage
            .from('chat-attachments')
            .createSignedUrl(row.storage_path, 60 * 60 * 24 * 7);
          attachmentMap.set(row.id, {
            url: signed?.signedUrl ?? '',
            fileName: row.file_name,
            mimeType: row.mime_type,
            fileSize: row.file_size,
          });
        }
      }

      const messageIds = rows.map((row) => row.id);
      const reactionMap = new Map<string, Array<{ userId: string; emoji: string; createdAt: string }>>();
      if (messageIds.length > 0) {
        const { data: reactionData } = await supabase
          .from('class_message_reactions')
          .select('message_id, user_id, emoji, created_at')
          .in('message_id', messageIds);
        for (const row of (reactionData ?? []) as Array<Record<string, unknown>>) {
          const mid = String(row.message_id);
          const list = reactionMap.get(mid) ?? [];
          list.push({ userId: String(row.user_id), emoji: String(row.emoji), createdAt: String(row.created_at) });
          reactionMap.set(mid, list);
        }
      }

      const myReactionMap = new Map<string, string>();
      for (const [mid, list] of reactionMap.entries()) {
        const mine = list.find((r) => r.userId === currentUserId);
        if (mine) myReactionMap.set(mid, mine.emoji);
      }

      const replyToIds = rows.filter((row) => row.reply_to_id).map((row) => row.reply_to_id);
      const replyMap = new Map<string, { body: string; authorName: string }>();
      if (replyToIds.length > 0) {
        const { data: replyData } = await supabase
          .from('messages')
          .select('id, body, user_id')
          .in('id', replyToIds);
        const replyUserIds = Array.from(new Set((replyData ?? []).map((row) => row.user_id)));
        const replyNameMap = new Map<string, string>();
        if (replyUserIds.length > 0) {
          const { data: replyProfiles } = await supabase
            .from('profiles')
            .select('id, display_name')
            .in('id', replyUserIds);
          for (const profile of (replyProfiles ?? []) as ProfileRow[]) {
            const name = profile.display_name?.trim();
            if (name) replyNameMap.set(profile.id, name);
          }
        }
        for (const row of (replyData ?? []) as Array<Record<string, unknown>>) {
          replyMap.set(String(row.id), {
            body: String(row.body),
            authorName: replyNameMap.get(String(row.user_id)) ?? 'Student',
          });
        }
      }

      const next: ChatMessage[] = rows.map((row) => {
        const mid = String(row.id);
        const attId = row.attachment_id as string | null;
        const replyToId = row.reply_to_id as string | null;
        return {
          id: mid,
          groupId: String(row.group_id),
          userId: String(row.user_id),
          authorName: nameMap.get(String(row.user_id)) ?? (String(row.user_id) === currentUserId ? currentName : 'Student'),
          body: String(row.body ?? ''),
          createdAt: String(row.created_at),
          isMe: String(row.user_id) === currentUserId,
          attachmentId: attId ?? null,
          attachment: attId ? attachmentMap.get(attId) ?? null : null,
          replyToId: replyToId ?? null,
          replyToBody: replyToId ? replyMap.get(replyToId)?.body : null,
          replyToAuthor: replyToId ? replyMap.get(replyToId)?.authorName : null,
          editedAt: row.edited_at ? String(row.edited_at) : null,
          reactions: reactionMap.get(mid) ?? [],
          myReaction: myReactionMap.get(mid) ?? null,
        };
      });

      setMessages(next);
      setError(null);
      setLoading(false);
    },
    [currentName, currentUserId, groupId],
  );

  const loadPinned = useCallback(async () => {
    const pinnedList = await getPinnedClassMessages(groupId);
    setPinned(pinnedList);
  }, [groupId]);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    let mounted = true;
    const init = async () => {
      await loadMessages(false);
      await loadPinned();

      channelRef.current = supabase
        .channel(`class-chat:${groupId}`)
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `group_id=eq.${groupId}`,
        }, async (payload) => {
          if (!mounted) return;
          const row = (payload as unknown as { new: Record<string, unknown> }).new;
          if (!row) return;
          const mid = String(row.id);
          const exists = messages.some((m) => m.id === mid);
          if (exists) return;

          const userId = String(row.user_id);
          setMessages((prev) => [...prev, {
            id: mid,
            groupId: String(row.group_id),
            userId,
            authorName: userId === currentUserId ? currentName : 'Student',
            body: String(row.body ?? ''),
            createdAt: String(row.created_at),
            isMe: userId === currentUserId,
            attachmentId: row.attachment_id ? String(row.attachment_id) : null,
            attachment: null,
            replyToId: row.reply_to_id ? String(row.reply_to_id) : null,
            replyToBody: null,
            replyToAuthor: null,
            editedAt: row.edited_at ? String(row.edited_at) : null,
            reactions: [],
            myReaction: null,
          }]);
          void markClassMessagesRead([mid]);
        })
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'class_message_reactions',
        }, (payload) => {
          if (!mounted) return;
          const row = (payload as unknown as { new: Record<string, unknown> }).new;
          if (!row) return;
          const mid = String(row.message_id);
          const emoji = String(row.emoji);
          const userId = String(row.user_id);
          setMessages((prev) => prev.map((m) => {
            if (m.id !== mid) return m;
            const existing = m.reactions ?? [];
            const already = existing.some((r) => r.emoji === emoji && r.userId === userId);
            if (already) return m;
            return {
              ...m,
              reactions: [...existing, { userId, emoji, createdAt: String(row.created_at) }],
              myReaction: userId === currentUserId ? emoji : m.myReaction,
            };
          }));
        })
        .on('postgres_changes', {
          event: 'DELETE',
          schema: 'public',
          table: 'class_message_reactions',
        }, (payload) => {
          if (!mounted) return;
          const row = (payload as unknown as { old: Record<string, unknown> }).old;
          if (!row) return;
          const mid = String(row.message_id);
          const emoji = String(row.emoji);
          const userId = String(row.user_id);
          setMessages((prev) => prev.map((m) => {
            if (m.id !== mid) return m;
            const reactions = (m.reactions ?? []).filter((r) => !(r.emoji === emoji && r.userId === userId));
            let myReaction = m.myReaction;
            if (userId === currentUserId && myReaction === emoji) myReaction = null;
            return { ...m, reactions, myReaction };
          }));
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
    // `messages` is intentionally omitted: the channel filter is scoped to groupId,
    // so recreating the subscription on every message change would drop real-time updates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [loadMessages, loadPinned, currentUserId, currentName, groupId]);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages]);

  const handleReport = (messageId: string) => {
    setNotice(null);
    void reportMessage(messageId, 'class', 'Inappropriate content').then(() => {
      setError(null);
      setNotice('Message reported.');
    }).catch((caught) => setError(uiErrorMessage(caught)));
  };

  return (
    <section className="chat-room" aria-label={`Class chat for ${group.name}`}>
      <div className="chat-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <MessageCircle size={20} aria-hidden="true" />
        </div>
        <div>
          <h4>Class chat</h4>
          <p>Ask a question or share a tip with your group.</p>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="chip chip-soft" title="Pinned messages">
            <Pin size={14} aria-hidden="true" />
            {pinned.length}
          </span>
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

      {notice ? (
        <div className="banner banner-success chat-error" role="status">
          <div className="banner-body">
            <span>{notice}</span>
          </div>
        </div>
      ) : null}

      <div className="chat-list" ref={listRef} role="log" aria-live="polite">
        {loading ? (
          <p className="chat-empty">Loading messages…</p>
        ) : messages.length === 0 ? (
          <p className="chat-empty">No messages yet. Say hello or ask the first question.</p>
        ) : (
          <>
            {pinned.length > 0 && (
              <div className="class-pinned-section">
                <span className="class-pinned-label">Pinned</span>
                <div className="class-pinned-list">
                  {pinned.map((pin) => {
                    const msg = messages.find((m) => m.id === pin.messageId);
                    return msg ? (
                      <div key={pin.id} className="class-pinned-item">
                        <span className="class-pinned-author">{msg.authorName}</span>
                        <span className="class-pinned-body">{msg.body}</span>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
            )}
            {messages.map((message) => (
              <ClassMessageItem
                key={message.id}
                message={message}
                currentUserId={currentUserId}
                onReport={(messageId) => handleReport(messageId)}
              />
            ))}
          </>
        )}
      </div>

      <ClassComposer
        groupId={groupId}
        isBanned={isBanned}
      />
    </section>
  );
}



