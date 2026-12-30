'use client';

/* eslint-disable @next/next/no-img-element -- dynamic signed/blob URLs (avatars, message attachments, lightbox) render correctly as native ; next/image would require remote patterns and fixed dimensions. */

import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type DragEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  Check,
  CheckCheck,
  FileText,
  MessageCircle,
  Paperclip,
  Reply,
  Send,
  Smile,
  XCircle,
} from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase/client';
import { useProgress } from '@/components/ProgressProvider';
import {
  deleteMessage,
  editMessage,
  getMessages,
  getReadStatus,
  markMessagesRead,
  resolveAttachmentUrls,
  sendMessageWithAttachment,
  sendTextMessage,
  toggleMessageReaction,
  uploadVoiceMessage,
  getStickers,
  uiErrorMessage,
  uploadAndAttachFile,
  forwardMessage,
  togglePinMessage,
  updateLastSeen,
  getPinnedMessageIds,
  getConversations,
} from '@/lib/messaging';
import type { Conversation, DirectMessage, GroupInfo, MessageReaction, Sticker } from '@/types';
import { StickerPicker } from '@/components/StickerPicker';
import { VoiceRecorder } from '@/components/VoiceRecorder';
import { GroupInfoPanel } from '@/components/GroupInfoPanel';
import { ChatHeader } from '@/components/ChatHeader';
import { JumpToBottom } from '@/components/ui/JumpToBottom';
import { UnreadDivider } from '@/components/messaging/UnreadDivider';
import { MessageActionsMenu } from '@/components/ui/MessageActionsMenu';
import { useRouter } from 'next/navigation';

interface ChatWindowProps {
  conversationId: string;
  type: 'direct' | 'group';
  partnerName: string | null;
  partnerAvatarUrl?: string | null;
  partnerId?: string;
  partnerLastSeenAt?: string | null;
  groupInfo: GroupInfo | null;
  myUserId: string;
}

type MessageStatus = 'sent' | 'read' | 'received';

interface PendingAttachment {
  file: File;
  preview: string | null;
  isImage: boolean;
  isAudio: boolean;
}

interface MessageItemProps {
  msg: DirectMessage;
  partnerName: string;
  me: string;
  dayBreak: boolean;
  sameSender: boolean;
  status: MessageStatus;
  replyTo: DirectMessage | null;
  actionsMenuOpen: boolean;
  onAction: (messageId: string, action: 'reply' | 'copy' | 'edit' | 'forward' | 'pin' | 'delete' | 'react' | 'contextmenu' | 'close') => void;
  onOpenImage: (url: string) => void;
  reactions: MessageReaction[];
  onReactionToggle: (emoji: string) => void;
  reactionsOpen: Record<string, boolean>;
  onToggleReactions: (messageId: string) => void;
  isPinned: boolean;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function snippet(text: string | null | undefined, fallback = 'Attachment'): string {
  const cleaned = (text ?? '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return fallback;
  return cleaned.length > 120 ? `${cleaned.slice(0, 120)}…` : cleaned;
}

const MessageItem = memo(({ msg, partnerName, me, dayBreak, sameSender, status, replyTo, actionsMenuOpen, onAction, onOpenImage, reactions, onReactionToggle, reactionsOpen, onToggleReactions, isPinned }: MessageItemProps) => {
  const own = status !== 'received';
  const attachment = msg.attachment ?? null;
  const isImage = attachment?.mimeType.startsWith('image/') ?? false;
  const isAudio = attachment?.mimeType.startsWith('audio/') ?? false;
  const reactionMap = new Map<string, { count: number; users: string[]; mine: boolean }>();
  for (const r of reactions) {
    const entry = reactionMap.get(r.emoji) ?? { count: 0, users: [], mine: false };
    entry.count += 1;
    entry.users.push(r.userId);
    if (r.userId === me) entry.mine = true;
    reactionMap.set(r.emoji, entry);
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    onAction(msg.id, 'contextmenu');
  };

  return (
    <div
      className={`chat-message ${status} ${isPinned ? 'pinned' : ''}`}
      data-message-id={msg.id}
      onContextMenu={handleContextMenu}
    >
      {dayBreak && (
        <div className="message-day">
          {new Date(msg.createdAt).toLocaleDateString([], {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          })}
        </div>
      )}
      {!sameSender && !own ? <span className="message-sender">{partnerName}</span> : null}

      {actionsMenuOpen && (
        <MessageActionsMenu
          messageId={msg.id}
          body={msg.body}
          isPinned={isPinned}
          isMine={own}
          onReply={() => onAction(msg.id, 'reply')}
          onCopy={() => onAction(msg.id, 'copy')}
          onEdit={() => onAction(msg.id, 'edit')}
          onForward={() => onAction(msg.id, 'forward')}
          onPin={() => onAction(msg.id, 'pin')}
          onDelete={() => onAction(msg.id, 'delete')}
          onReact={() => onAction(msg.id, 'react')}
          onClose={() => onAction(msg.id, 'close')}
        />
      )}

      <div className="message-bubble" onClick={() => {}}>
        {replyTo ? (
          <div className="message-quote">
            <span className="message-quote-sender">
              {replyTo.senderId === me ? 'You' : partnerName}
            </span>
            <span className="message-quote-text">
              {replyTo.attachment ? `📎 ${snippet(replyTo.body, replyTo.attachment.fileName)}` : snippet(replyTo.body)}
            </span>
          </div>
        ) : null}

        {attachment ? (
          isImage ? (
            <button
              type="button"
              className="message-image-btn"
              onClick={(e) => { e.stopPropagation(); onOpenImage(attachment.url); }}
              title="Open full size"
            >
              <img className="message-image" src={attachment.url} alt={attachment.fileName} loading="lazy" />
            </button>
          ) : isAudio ? (
            <div className="message-audio">
              <audio className="message-audio-element" src={attachment.url} preload="none" />
              <button type="button" className="message-audio-btn" onClick={(e) => { e.stopPropagation(); }}>
                <MessageCircle size={18} aria-hidden="true" />
                <span className="message-audio-label">Voice message</span>
              </button>
            </div>
          ) : (
            <a
              className="message-file-card"
              href={attachment.url}
              target="_blank"
              rel="noreferrer"
              download={attachment.fileName}
              onClick={(e) => e.stopPropagation()}
            >
              <span className="message-file-icon"><FileText size={22} aria-hidden="true" /></span>
              <span className="message-file-meta">
                <span className="message-file-name">{attachment.fileName}</span>
                <span className="message-file-size">{formatSize(attachment.fileSize)}</span>
              </span>
            </a>
          )
        ) : (
          <p className="message-text">{msg.body}</p>
        )}

        {msg.editedAt ? <span className="message-edited">edited</span> : null}

        <div className="message-meta">
          <span className="message-time">{formatTime(msg.createdAt)}</span>
          {own ? (
            <span className={`message-status ${status}`} title={status === 'read' ? 'Read' : 'Sent'}>
              {status === 'read' ? <CheckCheck size={15} aria-hidden="true" /> : <Check size={15} aria-hidden="true" />}
            </span>
          ) : null}
        </div>

        {reactionsOpen[msg.id] ? (
          <div className="message-reactions-row">
            {Array.from(reactionMap.entries()).map(([emoji, entry]) => (
              <button
                key={emoji}
                type="button"
                className={`message-reaction-bubble${entry.mine ? ' message-reaction-bubble-mine' : ''}`}
                onClick={() => onReactionToggle(emoji)}
                title={entry.users.join(', ')}
              >
                <span className="message-reaction-emoji">{emoji}</span>
                <span className="message-reaction-count">{entry.count}</span>
              </button>
            ))}
            <button
              type="button"
              className="message-reaction-add"
              onClick={() => onToggleReactions(msg.id)}
              title="Add reaction"
            >
              <Smile size={14} aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
});

MessageItem.displayName = 'MessageItem';

export function ChatWindow({
  conversationId,
  type,
  partnerName,
  partnerAvatarUrl,
  partnerId,
  partnerLastSeenAt,
  groupInfo,
}: ChatWindowProps) {
  const { ready, supabaseEnabled, user, displayName: progressDisplayName } = useProgress();
  const router = useRouter();
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState(() => {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(`draft-${conversationId}`) ?? '';
    }
    return '';
  });
  const [sendingState, setSendingState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [lastSendError, setLastSendError] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<DirectMessage | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [pending, setPending] = useState<PendingAttachment | null>(null);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [actionsMenuOpen, setActionsMenuOpen] = useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [readMessageIds, setReadMessageIds] = useState<Set<string>>(new Set());
  const [reactionsMap, setReactionsMap] = useState<Map<string, MessageReaction[]>>(new Map());
  const [reactionsOpen, setReactionsOpen] = useState<Record<string, boolean>>({});
  const [stickerPickerOpen, setStickerPickerOpen] = useState(false);
  const [voiceRecorderOpen, setVoiceRecorderOpen] = useState(false);
  const [groupInfoPanelOpen, setGroupInfoPanelOpen] = useState(false);
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [forwardingMessageId, setForwardingMessageId] = useState<string | null>(null);
  const [forwardTargetId, setForwardTargetId] = useState<string | null>(null);
  const [forwardConversations, setForwardConversations] = useState<Conversation[]>([]);
  const [partnerIsOnline, setPartnerIsOnline] = useState(false);

  const listRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const atBottomRef = useRef(true);
  const [atBottom, setAtBottom] = useState(true);
  const scrollRequestRef = useRef(false);
  const dragDepthRef = useRef(0);
  const channelRef = useRef<ReturnType<NonNullable<ReturnType<typeof getSupabaseClient>>['channel']> | null>(null);
  const presenceChannelRef = useRef<ReturnType<NonNullable<ReturnType<typeof getSupabaseClient>>['channel']> | null>(null);
  const typingTimeoutRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const restoreScrollRef = useRef<{ top: number; height: number } | null>(null);
  const partnerIdRef = useRef(partnerId);

  const me = user?.id ?? '';

  const scrollToBottom = useCallback(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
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

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [draft]);

  // Persist draft per conversation in localStorage.
  useEffect(() => {
    if (draft) localStorage.setItem(`draft-${conversationId}`, draft);
  }, [conversationId, draft]);

  const fetchReadStatus = useCallback(async () => {
    try {
      const rows = await getReadStatus(conversationId);
      setReadMessageIds(new Set(rows.map((r) => r.messageId)));
    } catch {
      /* non-fatal */
    }
  }, [conversationId]);

  const handleTyping = useCallback(() => {
    const channel = channelRef.current;
    if (!channel || !user || !progressDisplayName) return;
    if (draft.length > 0) {
      channel.send({ type: 'broadcast', event: 'typing', payload: { userId: user.id, userName: progressDisplayName, conversationId } });
      const existing = typingTimeoutRef.current.get(user.id);
      if (existing) clearTimeout(existing);
      const timeout = setTimeout(() => {
        channel.send({ type: 'broadcast', event: 'typing_stop', payload: { userId: user.id, conversationId } });
        setTypingUsers((prev) => prev.filter((id) => id !== user.id));
        typingTimeoutRef.current.delete(user.id);
      }, 3000);
      typingTimeoutRef.current.set(user.id, timeout);
    } else {
      channel.send({ type: 'broadcast', event: 'typing_stop', payload: { userId: user.id, conversationId } });
      setTypingUsers((prev) => prev.filter((id) => id !== user.id));
      const existing = typingTimeoutRef.current.get(user.id);
      if (existing) clearTimeout(existing);
      typingTimeoutRef.current.delete(user.id);
    }
  }, [conversationId, progressDisplayName, user, draft.length]);

  const loadMessages = useCallback(async (opts?: { scrollToBottom?: boolean }) => {
    setLoading(true);
    setError(null);
    try {
      const { messages: list, hasMore } = await getMessages(conversationId);
      setMessages(list);
      setHasMoreMessages(hasMore);
      void fetchReadStatus();
      if (opts?.scrollToBottom !== false) {
        atBottomRef.current = true;
        setAtBottom(true);
        requestScrollToBottom();
      }
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [conversationId, fetchReadStatus, requestScrollToBottom]);

  const loadOlderMessages = useCallback(async () => {
    if (loadingOlder || !hasMoreMessages || messages.length === 0) return;
    const el = listRef.current;
    const prevHeight = el?.scrollHeight ?? 0;
    const prevTop = el?.scrollTop ?? 0;
    setLoadingOlder(true);
    setError(null);
    try {
      const oldest = messages[0];
      const { messages: older, hasMore } = await getMessages(conversationId, 100, oldest.createdAt);
      if (older.length > 0) {
        restoreScrollRef.current = { top: prevTop, height: prevHeight };
        setMessages((prev) => [...older, ...prev]);
        setHasMoreMessages(hasMore);
        atBottomRef.current = false;
        setAtBottom(false);
      }
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setLoadingOlder(false);
    }
  }, [conversationId, loadingOlder, hasMoreMessages, messages]);

  useEffect(() => {
    const restore = restoreScrollRef.current;
    if (!restore) return;
    const el = listRef.current;
    if (el) {
      el.scrollTop = restore.top + (el.scrollHeight - restore.height);
    }
    restoreScrollRef.current = null;
  }, [messages]);

  const upsertMessage = useCallback((incoming: DirectMessage) => {
    setMessages((prev) => {
      const idx = prev.findIndex((m) => m.id === incoming.id);
      if (idx >= 0) {
        const copy = [...prev];
        const old = copy[idx];
        if (old?.attachment?.url.startsWith('blob:') && incoming.attachment?.url && !incoming.attachment.url.startsWith('blob:')) {
          URL.revokeObjectURL(old.attachment.url);
        }
        copy[idx] = incoming;
        return copy;
      }
      return [...prev, incoming];
    });
  }, []);

  const handleSend = useCallback(async () => {
    if (sendingState === 'sending') return;
    const text = draft.trim();
    if (!text && !pending) return;

    setSendingState('sending');
    setLastSendError(null);
    setError(null);
    try {
      if (pending) {
        const file = pending.file;
        const attachmentId = await uploadAndAttachFile(conversationId, file);
        const messageId = await sendMessageWithAttachment(conversationId, attachmentId, text || null, replyingTo?.id ?? null);
        upsertMessage({
          id: messageId,
          conversationId,
          senderId: me,
          body: text,
          attachmentId,
          replyToId: replyingTo?.id ?? null,
          createdAt: new Date().toISOString(),
          attachment: pending.preview
            ? { url: pending.preview, fileName: file.name, mimeType: file.type, fileSize: file.size }
            : null,
        });
        setPending(null);
      } else {
        const id = await sendTextMessage(conversationId, text, replyingTo?.id ?? null);
        upsertMessage({
          id,
          conversationId,
          senderId: me,
          body: text,
          replyToId: replyingTo?.id ?? null,
          createdAt: new Date().toISOString(),
        });
      }
      setDraft('');
      setReplyingTo(null);
      setEditingId(null);
      setEditingText('');
      setSendingState('sent');
      setTimeout(() => setSendingState('idle'), 800);
      void fetchReadStatus();
    } catch (caught) {
      const msg = uiErrorMessage(caught);
      setError(msg);
      setLastSendError(msg);
      setSendingState('error');
    }
  }, [conversationId, draft, me, pending, replyingTo, sendingState, upsertMessage, fetchReadStatus]);

  const retrySend = useCallback(() => {
    if (sendingState !== 'error') return;
    void handleSend();
  }, [sendingState, handleSend]);

  const handleForwardSubmit = useCallback(async (targetId: string) => {
    if (!forwardingMessageId) return;
    try {
      await forwardMessage(forwardingMessageId, targetId);
      setForwardingMessageId(null);
      setForwardTargetId(null);
      setForwardConversations([]);
    } catch (caught) {
      setError(uiErrorMessage(caught));
    }
  }, [forwardingMessageId]);

  const handleFileSelect = useCallback((file: File | undefined | null) => {
    if (!file) return;
    const isImage = file.type.startsWith('image/');
    const isAudio = file.type.startsWith('audio/');
    const allowed = isImage || file.type === 'application/pdf' || isAudio;
    if (!allowed) {
      setError('Only images, PDF, and audio files can be attached.');
      return;
    }
    const maxSize = isAudio ? 20 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxSize) {
      setError('File too large.');
      return;
    }
    setPending((prev) => {
      if (prev?.preview) URL.revokeObjectURL(prev.preview);
      return {
        file,
        isImage,
        isAudio,
        preview: isImage ? URL.createObjectURL(file) : null,
      };
    });
    setError(null);
  }, []);

  const handlePaste = useCallback((event: ClipboardEvent<HTMLTextAreaElement>) => {
    const files = event.clipboardData?.files;
    if (files && files.length > 0) {
      event.preventDefault();
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const onDrop = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepthRef.current = 0;
    setIsDragging(false);
    handleFileSelect(event.dataTransfer?.files?.[0]);
  }, [handleFileSelect]);

  const onDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (event.dataTransfer?.types?.includes('Files')) setIsDragging(true);
  }, []);

  const onDragLeave = useCallback(() => {
    dragDepthRef.current -= 1;
    if (dragDepthRef.current <= 0) {
      dragDepthRef.current = 0;
      setIsDragging(false);
    }
  }, []);

  const startEdit = useCallback((messageId: string, text: string) => {
    setEditingId(messageId);
    setEditingText(text);
  }, []);

  const startReply = useCallback((message: DirectMessage) => {
    setReplyingTo(message);
    textareaRef.current?.focus();
  }, []);

  const [pinnedMessageIds, setPinnedMessageIds] = useState<Set<string>>(new Set());

  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text).catch(() => {
      /* clipboard may be blocked; best-effort */
    });
  }, []);

  const requestAction = useCallback((messageId: string, action: 'reply' | 'copy' | 'edit' | 'forward' | 'pin' | 'delete' | 'react' | 'contextmenu' | 'close') => {
    if (action === 'contextmenu') {
      setActionsMenuOpen((prev) => (prev === messageId ? null : messageId));
      return;
    }
    if (action === 'close') {
      setActionsMenuOpen(null);
      return;
    }
    if (action === 'reply') {
      const target = messages.find((m) => m.id === messageId);
      if (target) startReply(target);
      return;
    }
    if (action === 'copy') {
      const target = messages.find((m) => m.id === messageId);
      if (target) copyToClipboard(target.body);
      setActionsMenuOpen(null);
      return;
    }
    if (action === 'edit') {
      const target = messages.find((m) => m.id === messageId);
      if (target) startEdit(target.id, target.body);
      return;
    }
    if (action === 'forward') {
      const target = messages.find((m) => m.id === messageId);
      if (target) {
        setForwardingMessageId(messageId);
        void getConversations().then((convs) => {
          setForwardConversations(convs.filter((c) => c.id !== conversationId));
        });
      }
      setActionsMenuOpen(null);
      return;
    }
    if (action === 'pin') {
      void togglePinMessage(messageId)
        .then(() => {
          setPinnedMessageIds((prev) => {
            const next = new Set(prev);
            if (next.has(messageId)) next.delete(messageId);
            else next.add(messageId);
            return next;
          });
        })
        .catch((caught) => setError(uiErrorMessage(caught)));
      setActionsMenuOpen(null);
      return;
    }
    if (action === 'delete') {
      if (typeof window !== 'undefined' && window.confirm('Delete this message for everyone?')) {
        void deleteMessage(messageId)
          .then(() => {
            setMessages((prev) => prev.filter((m) => m.id !== messageId));
            setActionsMenuOpen(null);
            void fetchReadStatus();
          })
          .catch((caught) => setError(uiErrorMessage(caught)));
      }
      return;
    }
    if (action === 'react') {
      setReactionsOpen((prev) => ({ ...prev, [messageId]: !prev[messageId] }));
      setActionsMenuOpen(null);
      return;
    }
  }, [messages, fetchReadStatus, startEdit, startReply, copyToClipboard, conversationId]);

  const handleAction = useCallback((messageId: string, action: 'reply' | 'copy' | 'edit' | 'forward' | 'pin' | 'delete' | 'react' | 'contextmenu' | 'close') => {
    requestAction(messageId, action);
  }, [requestAction]);

  const saveEdit = useCallback(async () => {
    if (!editingId) return;
    const text = editingText.trim();
    if (!text) return;
    try {
      await editMessage(editingId, text);
      setMessages((prev) => prev.map((m) => (m.id === editingId ? { ...m, body: text, editedAt: new Date().toISOString() } : m)));
      setEditingId(null);
      setEditingText('');
    } catch (caught) {
      setError(uiErrorMessage(caught));
    }
  }, [editingId, editingText]);

  const cancelEdit = useCallback(() => {
    setEditingId(null);
    setEditingText('');
  }, []);

  const handleReactionToggle = useCallback(async (messageId: string, emoji: string) => {
    try {
      await toggleMessageReaction(messageId, emoji);
      const current = reactionsMap.get(messageId) ?? [];
      const existingIdx = current.findIndex((r) => r.userId === me && r.emoji === emoji);
      if (existingIdx >= 0) {
        const next = current.filter((_, i) => i !== existingIdx);
        setReactionsMap((prev) => {
          const p = new Map(prev);
          p.set(messageId, next);
          return p;
        });
      } else {
        const next = [...current, { messageId, userId: me, emoji, createdAt: new Date().toISOString() }];
        setReactionsMap((prev) => {
          const p = new Map(prev);
          p.set(messageId, next);
          return p;
        });
      }
      setReactionsOpen((prev) => ({ ...prev, [messageId]: false }));
    } catch (caught) {
      setError(uiErrorMessage(caught));
    }
  }, [me, reactionsMap]);

  const handleToggleReactions = useCallback((messageId: string) => {
    setReactionsOpen((prev) => ({ ...prev, [messageId]: !prev[messageId] }));
  }, []);

  const handleStickerSelect = useCallback(async (sticker: Sticker) => {
    try {
      // Send sticker as an attachment - use the sticker file URL directly as body reference
      // We send it as a text message with sticker emoji for simplicity
      const id = await sendTextMessage(conversationId, sticker.emoji, replyingTo?.id ?? null);
      upsertMessage({
        id,
        conversationId,
        senderId: me,
        body: sticker.emoji,
        replyToId: replyingTo?.id ?? null,
        createdAt: new Date().toISOString(),
      });
      setReplyingTo(null);
      setDraft('');
      void fetchReadStatus();
    } catch (caught) {
      setError(uiErrorMessage(caught));
    }
  }, [conversationId, me, replyingTo, upsertMessage, fetchReadStatus]);

  const handleVoiceRecorded = useCallback(async (blob: Blob, fileName: string) => {
    try {
      await uploadVoiceMessage(conversationId, blob, fileName);
      void loadMessages();
    } catch (caught) {
      setError(uiErrorMessage(caught));
    }
  }, [conversationId, loadMessages]);

  useEffect(() => {
    if (!ready || !supabaseEnabled || !user) return;
    void Promise.resolve().then(() => loadMessages());
    void getStickers().then(setStickers).catch(() => {});
    void updateLastSeen();
    void getPinnedMessageIds(conversationId)
      .then((ids) => setPinnedMessageIds(new Set(ids)))
      .catch(() => {});

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const handleInsert = async (payload: { new: Record<string, unknown> }) => {
      const row = payload.new;
      const base: DirectMessage = {
        id: String(row.id),
        conversationId: String(row.conversation_id),
        senderId: String(row.sender_id),
        body: String(row.body ?? ''),
        attachmentId: (row.attachment_id as string) ?? null,
        replyToId: (row.reply_to_id as string) ?? null,
        createdAt: String(row.created_at),
        editedAt: (row.edited_at as string) ?? null,
      };
      if (base.attachmentId) {
        try {
          const map = await resolveAttachmentUrls([base.attachmentId]);
          const info = map.get(base.attachmentId);
          if (info) base.attachment = info;
        } catch { /* non-fatal */ }
      }
      upsertMessage(base);
      if (document.visibilityState === 'visible') {
        void markMessagesRead(conversationId);
      }
      void fetchReadStatus();
    };

    const handleMessageUpdate = async (payload: { new: Record<string, unknown> }) => {
      const row = payload.new;
      const id = String(row.id);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === id
            ? {
                ...m,
                body: String(row.body ?? m.body),
                editedAt: (row.edited_at as string | null) ?? m.editedAt,
              }
            : m
        ),
      );
      void fetchReadStatus();
    };

    // No conversation_id filter: match the deleted primary key against loaded rows.
    const handleMessageDelete = (payload: { old: Record<string, unknown> }) => {
      const id = (payload.old as { id: string }).id;
      if (!id) return;
      setMessages((prev) => prev.filter((m) => m.id !== String(id)));
      setReactionsOpen((prev) => { const p = { ...prev }; delete p[String(id)]; return p; });
      setReactionsMap((prev) => { const p = new Map(prev); p.delete(String(id)); return p; });
    };

    const handleReactionInsert = async (payload: { new: Record<string, unknown> }) => {
      const row = payload.new;
      const messageId = String(row.message_id);
      const userId = String(row.user_id);
      const emoji = String(row.emoji);
      const createdAt = String(row.created_at);
      setReactionsMap((prev) => {
        const p = new Map(prev);
        const current = p.get(messageId) ?? [];
        if (current.some((r) => r.userId === userId && r.emoji === emoji)) return p;
        p.set(messageId, [...current, { messageId, userId, emoji, createdAt }]);
        return p;
      });
    };

    // No conversation_id filter: match the deleted primary key against loaded rows.
    const handleReactionDelete = (payload: { old: Record<string, unknown> }) => {
      const row = payload.old;
      const messageId = String(row.message_id);
      const userId = String(row.user_id);
      const emoji = String(row.emoji);
      setReactionsMap((prev) => {
        const p = new Map(prev);
        const current = p.get(messageId) ?? [];
        p.set(
          messageId,
          current.filter((r) => !(r.userId === userId && r.emoji === emoji)),
        );
        return p;
      });
    };

    const handleReadReceipt = async (payload: { new: Record<string, unknown> }) => {
      const row = payload.new;
      const messageId = String(row.message_id);
      setReadMessageIds((prev) => new Set([...prev, messageId]));
    };

    channelRef.current = supabase
      .channel(`conversation:${conversationId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'direct_messages', filter: `conversation_id=eq.${conversationId}` }, (payload) => {
        void handleInsert(payload as unknown as { new: Record<string, unknown> });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'direct_messages', filter: `conversation_id=eq.${conversationId}` }, (payload) => {
        void handleMessageUpdate(payload as unknown as { new: Record<string, unknown> });
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'direct_messages' }, (payload) => {
        void handleMessageDelete(payload as unknown as { old: Record<string, unknown> });
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'message_reactions' }, (payload) => {
        void handleReactionInsert(payload as unknown as { new: Record<string, unknown> });
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'message_reactions' }, (payload) => {
        void handleReactionDelete(payload as unknown as { old: Record<string, unknown> });
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'message_read_receipts' }, (payload) => {
        void handleReadReceipt(payload as unknown as { new: Record<string, unknown> });
      })
      .on('broadcast', { event: 'typing' }, (payload: { payload: { userId: string } }) => {
        const userId = payload.payload?.userId;
        if (!userId || userId === user?.id) return;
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
        const userId = payload.payload?.userId;
        if (!userId) return;
        const existing = typingTimeoutRef.current.get(userId);
        if (existing) clearTimeout(existing);
        typingTimeoutRef.current.delete(userId);
        setTypingUsers((prev) => prev.filter((id) => id !== userId));
      })
      .on('presence', { event: 'sync' }, () => {
        if (!channelRef.current || !partnerIdRef.current) return;
        const state = channelRef.current.presenceState();
        const ids = new Set<string>(
          Object.values(state).flat().map((p) => String((p as { user_id?: unknown }).user_id)),
        );
        setPartnerIsOnline(ids.has(partnerIdRef.current));
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED' && channelRef.current && user) {
          await channelRef.current
            .track({ user_id: user.id, online_at: new Date().toISOString() })
            .catch(() => {});
        }
      });

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [ready, supabaseEnabled, user, conversationId, loadMessages, upsertMessage, fetchReadStatus]);

  // Mark messages read when the tab becomes visible again.
  useEffect(() => {
    if (!ready || !supabaseEnabled || !user) return;
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void markMessagesRead(conversationId);
        void updateLastSeen();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [ready, supabaseEnabled, user, conversationId]);

  // Global presence: track online status whenever the app is open, so partners
  // see each other online even when not in the same conversation channel.
  useEffect(() => {
    if (!ready || !supabaseEnabled || !user) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;

    presenceChannelRef.current = supabase.channel('presence:app');
    presenceChannelRef.current
      .on('presence', { event: 'sync' }, () => {
        if (!presenceChannelRef.current || !partnerIdRef.current) return;
        const state = presenceChannelRef.current.presenceState();
        const ids = new Set<string>(
          Object.values(state).flat().map((p) => String((p as { user_id?: unknown }).user_id)),
        );
        setPartnerIsOnline(ids.has(partnerIdRef.current));
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED' && presenceChannelRef.current) {
          await presenceChannelRef.current
            .track({ user_id: user.id, online_at: new Date().toISOString() })
            .catch(() => {});
        }
      });

    return () => {
      if (presenceChannelRef.current) {
        supabase.removeChannel(presenceChannelRef.current);
        presenceChannelRef.current = null;
      }
    };
  }, [ready, supabaseEnabled, user]);

  useEffect(() => {
    if (atBottomRef.current && messages.length > 0) requestScrollToBottom();
  }, [messages.length, requestScrollToBottom]);

  const handleScroll = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    const wasAtBottom = atBottomRef.current;
    atBottomRef.current = nearBottom;
    if (nearBottom !== wasAtBottom) setAtBottom(nearBottom);
  }, []);

  const messageItems = useMemo<{
    key: string;
    msg: DirectMessage;
    dayBreak: boolean;
    sameSender: boolean;
    status: MessageStatus;
    replyTo: DirectMessage | null;
    reactions: MessageReaction[];
    actionsMenuOpen: boolean;
    isPinned: boolean;
  }[]>(() => {
    const byId = new Map(messages.map((m) => [m.id, m]));
    return messages.map((msg, index) => {
      const prev = messages[index - 1];
      const own = msg.senderId === me;
      const status: MessageStatus = own ? (readMessageIds.has(msg.id) ? 'read' : 'sent') : 'received';
      return {
        key: msg.id,
        msg,
        dayBreak: index === 0 || new Date(msg.createdAt).getDate() !== new Date(prev.createdAt).getDate() || new Date(prev.createdAt).getTime() > new Date(msg.createdAt).getTime(),
        sameSender: index > 0 && msg.senderId === prev.senderId,
        status,
        replyTo: msg.replyToId ? byId.get(msg.replyToId) ?? null : null,
        reactions: reactionsMap.get(msg.id) ?? [],
        actionsMenuOpen: actionsMenuOpen === msg.id,
        isPinned: pinnedMessageIds.has(msg.id),
      };
    });
  }, [messages, me, reactionsMap, readMessageIds, actionsMenuOpen, pinnedMessageIds]);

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

  const canSend = sendingState === 'sending' || (!draft.trim() && !pending);

  const displayName = type === 'group' ? (groupInfo?.name ?? 'Group') : (partnerName ?? 'Contact');
  const displayAvatar = type === 'group' ? (groupInfo?.avatarUrl ?? partnerAvatarUrl ?? null) : (partnerAvatarUrl ?? null);

  return (
    <div
      className={`chat-window${isDragging ? ' dragging' : ''}`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <ChatHeader
        type={type}
        partnerName={displayName}
        partnerAvatarUrl={displayAvatar}
        partnerIsOnline={type === 'direct' ? partnerIsOnline : undefined}
        partnerLastSeenAt={type === 'direct' ? partnerLastSeenAt : undefined}
        groupInfo={groupInfo}
        myUserId={me}
        typingUsers={typingUsers}
        onBack={() => router.back()}
        onOpenGroupInfo={type === 'group' ? () => setGroupInfoPanelOpen(true) : undefined}
      />

      {typingUsers.length > 0 && type === 'direct' ? (
        <div className="chat-typing-indicator" role="status" aria-live="polite">
          <span className="typing-dot" aria-hidden="true" />
          <span className="typing-dot" aria-hidden="true" />
          <span className="typing-dot" aria-hidden="true" />
          <span className="typing-names">
            {typingUsers.map((id) => (id === user?.id ? 'You' : displayName)).join(', ')}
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

      {isDragging ? (
        <div className="drop-overlay" aria-hidden="true">
          <div className="drop-overlay-inner">
            <Paperclip size={28} aria-hidden="true" />
            <span>Drop a file to attach</span>
          </div>
        </div>
      ) : null}

      <div className="chat-messages" ref={listRef} role="log" aria-live="polite" onScroll={handleScroll}>
        {loading ? (
          <p className="chat-loading">Loading messages…</p>
        ) : messages.length === 0 ? (
          <p className="chat-empty">No messages yet. Say hello to {displayName}.</p>
        ) : (
          <>
            {hasMoreMessages && !loadingOlder ? (
              <button type="button" className="chat-load-more" onClick={loadOlderMessages}>
                Load older messages
              </button>
            ) : null}
            {loadingOlder ? <p className="chat-loading">Loading older messages…</p> : null}
            {messageItems.map((item, idx) => {
              const prev = messageItems[idx - 1];
              const isUnreadOwn = item.status === 'sent' && !readMessageIds.has(item.msg.id);
              const prevWasReadOrMissing = !prev || prev.status !== 'sent' || readMessageIds.has(prev.msg.id);
              const showUnreadDivider = isUnreadOwn && prevWasReadOrMissing;
              return (
                <>
                  {showUnreadDivider && <UnreadDivider key={`unread-${item.key}`} />}
                  {editingId === item.msg.id ? (
                    <div className="chat-message sent" key={item.key}>
                      <div className="message-bubble">
                        <textarea
                          className="compose-input edit-input"
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          onKeyDown={(e: KeyboardEvent<HTMLTextAreaElement>) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              void saveEdit();
                            }
                            if (e.key === 'Escape') cancelEdit();
                          }}
                          autoFocus
                        />
                        <div className="edit-actions">
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => void saveEdit()}>Save</button>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={cancelEdit}>Cancel</button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <MessageItem
                      key={item.key}
                      msg={item.msg}
                      partnerName={displayName}
                      me={me}
                      dayBreak={item.dayBreak}
                      sameSender={item.sameSender}
                      status={item.status}
                      replyTo={item.replyTo}
                      actionsMenuOpen={item.actionsMenuOpen}
                      onAction={handleAction}
                      onOpenImage={setLightboxUrl}
                      reactions={item.reactions}
                      onReactionToggle={(emoji) => handleReactionToggle(item.msg.id, emoji)}
                      reactionsOpen={reactionsOpen}
                      onToggleReactions={handleToggleReactions}
                      isPinned={item.isPinned}
                    />
                  )}
                </>
              );
            })}
            <div style={{ height: 1 }} />
          </>
        )}
      </div>
      <JumpToBottom
        atBottom={atBottom}
        onJump={scrollToBottom}
        visible={messages.length > 0 && !atBottom}
      />

      {forwardingMessageId && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Forward message" onClick={() => {
          setForwardingMessageId(null);
          setForwardTargetId(null);
          setForwardConversations([]);
        }}>
          <div className="forward-panel" onClick={(e) => e.stopPropagation()}>
            <h3>Forward to</h3>
            <select
              className="input input-sm"
              value={forwardTargetId ?? ''}
              onChange={(e) => setForwardTargetId(e.target.value)}
            >
              <option value="">Choose a conversation</option>
              {forwardConversations.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.partnerName ?? c.groupInfo?.name ?? c.id.slice(0, 8)}
                </option>
              ))}
            </select>
            <div className="forward-actions">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={!forwardTargetId}
                onClick={() => forwardTargetId && void handleForwardSubmit(forwardTargetId)}
              >
                Forward
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setForwardingMessageId(null);
                  setForwardTargetId(null);
                  setForwardConversations([]);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {lightboxUrl ? (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Image preview" onClick={() => setLightboxUrl(null)}>
          <img src={lightboxUrl} alt="Preview" />
        </div>
      ) : null}

      <form className="chat-compose" onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); void handleSend(); }}>
        {replyingTo ? (
          <div className="reply-bar">
            <Reply size={14} aria-hidden="true" />
            <div className="reply-bar-text">
              <span className="reply-bar-sender">Replying to {replyingTo.senderId === me ? 'you' : displayName}</span>
              <span className="reply-bar-snippet">
                {replyingTo.attachment ? `📎 ${snippet(replyingTo.body, replyingTo.attachment.fileName)}` : snippet(replyingTo.body)}
              </span>
            </div>
            <button type="button" className="reply-bar-remove" aria-label="Cancel reply" onClick={() => setReplyingTo(null)}>
              <XCircle size={16} aria-hidden="true" />
            </button>
          </div>
        ) : null}

        {pending ? (
          <div className="compose-attachment-preview">
            {pending.isImage && pending.preview ? (
              <img src={pending.preview} alt="Pending attachment" />
            ) : pending.isAudio ? (
              <span className="message-file-icon"><MessageCircle size={20} aria-hidden="true" /></span>
            ) : (
              <span className="message-file-icon"><FileText size={20} aria-hidden="true" /></span>
            )}
            <span className="attachment-file-name">{pending.file.name}</span>
            <span className="attachment-file-size">{formatSize(pending.file.size)}</span>
            <button type="button" className="compose-attachment-remove" aria-label="Remove attachment" onClick={() => {
              if (pending.preview) URL.revokeObjectURL(pending.preview);
              setPending(null);
            }}>
              <XCircle size={16} aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <div className="compose-inner">
          <div className="compose-tools">
            <label className="compose-attach" aria-label="Attach a file">
              <Paperclip size={18} aria-hidden="true" />
              <input type="file" accept="image/*,.pdf,audio/*" onChange={(e) => handleFileSelect(e.target.files?.[0])} />
            </label>
            <button type="button" className="compose-tool-btn" aria-label="Voice message" onClick={() => setVoiceRecorderOpen(true)}>
              <MessageCircle size={18} aria-hidden="true" />
            </button>
            <button type="button" className="compose-tool-btn" aria-label="Stickers" onClick={() => setStickerPickerOpen(true)}>
              <Smile size={18} aria-hidden="true" />
            </button>
          </div>
          <textarea
            ref={textareaRef}
            className="compose-input"
            value={draft}
            placeholder={pending ? 'Add a caption…' : `Message ${displayName}…`}
            onChange={(e) => { setDraft(e.target.value); handleTyping(); }}
            onKeyDown={(e: KeyboardEvent<HTMLTextAreaElement>) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void handleSend();
              }
            }}
            onPaste={handlePaste}
            disabled={sendingState === 'sending'}
            rows={1}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="compose-send" disabled={canSend} aria-label="Send">
            <Send size={18} aria-hidden="true" />
          </button>
        </div>
        {sendingState === 'sending' ? (
          <span className="compose-status">Sending…</span>
        ) : sendingState === 'sent' ? (
          <span className="compose-status compose-status-sent">Sent</span>
        ) : sendingState === 'error' && lastSendError ? (
          <div className="compose-status compose-status-error">
            <span>{lastSendError}</span>
            <button type="button" className="btn btn-sm compose-retry" onClick={retrySend}>Retry</button>
          </div>
        ) : null}
      </form>

      {stickerPickerOpen && (
        <StickerPicker
          stickers={stickers}
          onStickerSelect={handleStickerSelect}
          open={true}
          onClose={() => setStickerPickerOpen(false)}
        />
      )}
      {voiceRecorderOpen && (
        <VoiceRecorder
          onAudioRecorded={handleVoiceRecorded}
          open={true}
          onClose={() => setVoiceRecorderOpen(false)}
        />
      )}
      {groupInfoPanelOpen && type === 'group' && groupInfo && (
        <GroupInfoPanel
          groupInfo={groupInfo}
          myUserId={me}
          open={true}
          onClose={() => setGroupInfoPanelOpen(false)}
        />
      )}
    </div>
  );
}
