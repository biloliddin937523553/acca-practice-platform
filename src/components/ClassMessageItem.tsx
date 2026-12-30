'use client';

import { useState } from 'react';
import { Paperclip, Sticker, Trash2, Reply } from 'lucide-react';
import { useProgress } from '@/components/ProgressProvider';
import {
  toggleClassMessageReaction,
  getClassMessageReactions,
  markClassMessagesRead,
} from '@/lib/messaging';
import { uiErrorMessage } from '@/lib/errors';
import type { ChatMessage } from '@/types';

interface ClassMessageItemProps {
  message: ChatMessage;
  currentUserId: string;
  onReply?: (message: ChatMessage) => void;
  onReport?: (messageId: string, messageType: 'class' | 'direct') => void;
}

const REACTION_EMOJIS = ['👍', '❤️', '😂', '🎉', '👏', '🔥'];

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


export function ClassMessageItem({
  message,
  currentUserId,
  onReply,
  onReport,
}: ClassMessageItemProps) {
  const { isBanned } = useProgress();
  const [reactionOpen, setReactionOpen] = useState(false);
  const [reactions, setReactions] = useState(message.reactions ?? []);
  const [myReaction, setMyReaction] = useState(message.myReaction ?? null);
  const [error, setError] = useState<string | null>(null);
  const [syncedProps, setSyncedProps] = useState({
    reactions: message.reactions,
    myReaction: message.myReaction,
  });

  // Sync local state when the parent sends realtime reaction updates.
  if (
    syncedProps.reactions !== message.reactions ||
    syncedProps.myReaction !== message.myReaction
  ) {
    setSyncedProps({ reactions: message.reactions, myReaction: message.myReaction });
    setReactions(message.reactions ?? []);
    setMyReaction(message.myReaction ?? null);
  }

  const handleToggleReaction = async (emoji: string) => {
    setError(null);
    try {
      await toggleClassMessageReaction(message.id, emoji);
      const list = await getClassMessageReactions(message.id);
      setReactions(list);
      setMyReaction(list.find((r) => r.userId === currentUserId)?.emoji ?? null);
      void markClassMessagesRead([message.id]);
    } catch (caught) {
      setError(uiErrorMessage(caught));
    }
  };

  const handleReport = () => {
    if (onReport) {
      onReport(message.id, 'class');
    }
  };

  const isOwnMessage = message.userId === currentUserId;
  const attachment = message.attachment;

  return (
    <div
      className={`class-message-item ${isOwnMessage ? 'is-me' : 'is-other'} ${message.editedAt ? 'edited' : ''}`}
    >
      <div className="class-message-meta">
        <span className="class-message-author">
          {isOwnMessage ? `${message.authorName} (you)` : message.authorName}
        </span>
        <span className="class-message-time">{formatMessageTime(message.createdAt)}</span>
        {message.editedAt && <span className="class-message-edited">edited</span>}
      </div>

      {message.replyToBody && (
        <div className="class-message-quote">
          <span className="class-message-quote-label">Replying to</span>
          <span className="class-message-quote-author">{message.replyToAuthor ?? 'Student'}</span>
          <span className="class-message-quote-body">{message.replyToBody}</span>
        </div>
      )}

      <div className="class-message-content">
        {attachment && (
          <div className="class-message-attachment">
            {attachment.mimeType.startsWith('image/') ? (
              <img
                src={attachment.url}
                alt={attachment.fileName}
                className="class-message-attachment-image"
                loading="lazy"
              />
            ) : attachment.mimeType.startsWith('audio/') ? (
              <audio
                src={attachment.url}
                className="class-message-attachment-audio"
                controls
                preload="none"
              />
            ) : (
              <div className="class-message-attachment-file">
                <Paperclip size={16} aria-hidden="true" />
                <span className="class-message-attachment-name">{attachment.fileName}</span>
                <span className="class-message-attachment-size">
                  {(attachment.fileSize / 1024).toFixed(1)} KB
                </span>
              </div>
            )}
          </div>
        )}
        <p className="class-message-body">{message.body || (attachment ? 'Attachment' : '')}</p>
      </div>

      <div className="class-message-actions">
        <button
          type="button"
          className="class-message-action-btn"
          onClick={() => setReactionOpen(!reactionOpen)}
          title="Add reaction"
          aria-label="Add reaction"
          disabled={isBanned}
        >
          <Sticker size={14} aria-hidden="true" />
        </button>

        {onReply && (
          <button
            type="button"
            className="class-message-action-btn"
            onClick={() => onReply(message)}
            title="Reply"
            aria-label="Reply"
            disabled={isBanned}
          >
            <Reply size={14} aria-hidden="true" />
          </button>
        )}

        {isOwnMessage && (
          <>
            <button
              type="button"
              className="class-message-action-btn"
              onClick={() => handleReport()}
              title="Report message"
              aria-label="Report message"
            >
              <Trash2 size={14} aria-hidden="true" />
            </button>
          </>
        )}

        {!isOwnMessage && (
          <button
            type="button"
            className="class-message-action-btn"
            onClick={handleReport}
            title="Report message"
            aria-label="Report message"
          >
            <Trash2 size={14} aria-hidden="true" />
          </button>
        )}
      </div>

      {reactionOpen && (
        <div className="class-message-reaction-picker">
          {REACTION_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className={`class-message-reaction-btn ${myReaction === emoji ? 'active' : ''}`}
              onClick={() => handleToggleReaction(emoji)}
              title={`React with ${emoji}`}
            >
              {emoji}
              <span className="class-message-reaction-count">
                {reactions.filter((r) => r.emoji === emoji).length}
              </span>
            </button>
          ))}
        </div>
      )}

      {reactions.length > 0 && (
        <div className="class-message-reactions">
          {[
            ...new Set(reactions.map((r) => r.emoji)),
          ].map((emoji) => {
            const users = reactions.filter((r) => r.emoji === emoji);
            const meReacted = users.some((r) => r.userId === currentUserId);
            return (
              <button
                key={emoji}
                type="button"
                className={`class-message-reaction-summary ${meReacted ? 'active' : ''}`}
                onClick={() => handleToggleReaction(emoji)}
              >
                {emoji} <span>{users.length}</span>
              </button>
            );
          })}
        </div>
      )}

      {error && (
        <div className="class-message-error">{error}</div>
      )}
    </div>
  );
}
