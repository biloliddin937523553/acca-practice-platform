'use client';

import { memo, useCallback, useMemo, useState, type FormEvent } from 'react';
import { Smile, X } from 'lucide-react';
import type { MessageReaction } from '@/types';
const REACTION_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🔥', '👏', '🎉', '👀', '🙏', '💯', '✅'];

interface MessageReactionsProps {
  messageId: string;
  myUserId: string;
  reactions: MessageReaction[];
  onToggle: (emoji: string) => void;
  open?: boolean;
  onClose?: () => void;
}

const ReactionItem = memo(
  ({ emoji, users, mine, onClick }: { emoji: string; users: Array<{ id: string; name: string }>; mine: boolean; onClick: () => void }) => {
    return (
      <button
        type="button"
        className={`reaction-item${mine ? ' reaction-item-mine' : ''}`}
        onClick={onClick}
        aria-label={`React ${emoji}`}
      >
        <span className="reaction-emoji">{emoji}</span>
        <span className="reaction-count">{users.length}</span>
        {users.length > 0 && (
          <span className="reaction-users">
            {users.slice(0, 3).map((u) => u.name).join(', ')}
            {users.length > 3 ? ` +${users.length - 3}` : ''}
          </span>
        )}
      </button>
    );
  },
);

ReactionItem.displayName = 'ReactionItem';

export function MessageReactions({
  messageId,
  myUserId,
  reactions,
  onToggle,
  open = false,
  onClose,
}: MessageReactionsProps) {
  const [pickerOpen, setPickerOpen] = useState(open);

  const computed = useMemo(() => {
    const map = new Map<string, MessageReaction[]>();
    const mine = new Set<string>();
    for (const r of reactions) {
      const list = map.get(r.emoji) ?? [];
      list.push(r);
      map.set(r.emoji, list);
      if (r.userId === myUserId) mine.add(r.emoji);
    }
    return { map, mine };
  }, [reactions, myUserId]);

  const reactionMap = computed.map;
  const myReactions = computed.mine;

  const handleToggle = useCallback(
    (emoji: string) => {
      onToggle(emoji);
      setPickerOpen(false);
    },
    [onToggle],
  );

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  const emojis = Array.from(reactionMap.keys()).sort((a, b) => {
    const aList = reactionMap.get(a) ?? [];
    const bList = reactionMap.get(b) ?? [];
    return bList.length - aList.length;
  });

  if (!pickerOpen) {
    return (
      <div className="reaction-row">
        {emojis.map((emoji) => {
          const users = reactionMap.get(emoji) ?? [];
          const mine = myReactions.has(emoji);
          return (
            <ReactionItem
              key={emoji}
              emoji={emoji}
              users={users.map((u) => ({ id: u.userId, name: u.userId.slice(0, 6) }))}
              mine={mine}
              onClick={() => handleToggle(emoji)}
            />
          );
        })}
        <button
          type="button"
          className="reaction-add"
          onClick={() => setPickerOpen(true)}
          aria-label="Add reaction"
        >
          <Smile size={16} aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="reaction-picker" role="dialog" aria-modal="true" aria-label="Reactions">
      <form className="reaction-picker-search" onSubmit={handleSearch}>
        <Smile size={16} aria-hidden="true" />
        <input
          className="input input-sm"
          type="text"
          placeholder="Choose emoji…"
          autoFocus
        />
      </form>
      <div className="reaction-picker-grid">
        {REACTION_EMOJIS.map((emoji) => (
          <button
            type="button"
            key={emoji}
            className={`reaction-picker-emoji${myReactions.has(emoji) ? ' reaction-picker-emoji-mine' : ''}`}
            onClick={() => handleToggle(emoji)}
            title={`React ${emoji}`}
          >
            {emoji}
          </button>
        ))}
      </div>
      {pickerOpen && (
        <button type="button" className="reaction-picker-close" onClick={() => setPickerOpen(false)}>
          <X size={16} aria-hidden="true" />
        </button>
      )}
      {onClose ? null : null}
    </div>
  );
}
