'use client';

import { useCallback, useState } from 'react';
import { Copy, Edit, Forward, Pin, Trash2, Smile } from 'lucide-react';

interface MessageActionsMenuProps {
  messageId: string;
  body: string;
  isPinned: boolean;
  isMine: boolean;
  onReply: () => void;
  onCopy: () => void;
  onEdit: () => void;
  onForward: () => void;
  onPin: () => void;
  onDelete: () => void;
  onReact: () => void;
  onClose: () => void;
}

export function MessageActionsMenu({
  isPinned,
  isMine,
  onReply,
  onCopy,
  onEdit,
  onForward,
  onPin,
  onDelete,
  onReact,
  onClose,
}: MessageActionsMenuProps) {
  const [hovered, setHovered] = useState<string | null>(null);

  const handleAction = useCallback((action: string) => {
    switch (action) {
      case 'reply':
        onReply();
        break;
      case 'copy':
        onCopy();
        break;
      case 'edit':
        if (isMine) onEdit();
        break;
      case 'forward':
        onForward();
        break;
      case 'pin':
        onPin();
        break;
      case 'delete':
        if (isMine) onDelete();
        break;
      case 'react':
        onReact();
        break;
    }
    onClose();
  }, [isMine, onReply, onCopy, onEdit, onForward, onPin, onDelete, onReact, onClose]);

  return (
    <div className="message-actions-menu" onMouseLeave={() => setHovered(null)}>
      <button
        type="button"
        className={`menu-item ${hovered === 'reply' ? 'hovered' : ''}`}
        onMouseEnter={() => setHovered('reply')}
        onClick={() => handleAction('reply')}
      >
        <span className="menu-icon">↩</span>
        <span className="menu-label">Reply</span>
      </button>
      <button
        type="button"
        className={`menu-item ${hovered === 'copy' ? 'hovered' : ''}`}
        onMouseEnter={() => setHovered('copy')}
        onClick={() => handleAction('copy')}
      >
        <Copy size={16} aria-hidden="true" />
        <span className="menu-label">Copy</span>
      </button>
      {isMine ? (
        <>
          <button
            type="button"
            className={`menu-item ${hovered === 'edit' ? 'hovered' : ''}`}
            onMouseEnter={() => setHovered('edit')}
            onClick={() => handleAction('edit')}
          >
            <Edit size={16} aria-hidden="true" />
            <span className="menu-label">Edit</span>
          </button>
          <button
            type="button"
            className={`menu-item ${hovered === 'delete' ? 'hovered' : ''}`}
            onMouseEnter={() => setHovered('delete')}
            onClick={() => handleAction('delete')}
          >
            <Trash2 size={16} aria-hidden="true" />
            <span className="menu-label">Delete</span>
          </button>
        </>
      ) : null}
      <button
        type="button"
        className={`menu-item ${hovered === 'forward' ? 'hovered' : ''}`}
        onMouseEnter={() => setHovered('forward')}
        onClick={() => handleAction('forward')}
      >
        <Forward size={16} aria-hidden="true" />
        <span className="menu-label">Forward</span>
      </button>
      <button
        type="button"
        className={`menu-item danger ${hovered === 'pin' ? 'hovered' : ''}`}
        onMouseEnter={() => setHovered('pin')}
        onClick={() => handleAction('pin')}
      >
        <Pin size={16} aria-hidden="true" />
        <span className="menu-label">{isPinned ? 'Unpin' : 'Pin'}</span>
      </button>
      <button
        type="button"
        className={`menu-item ${hovered === 'react' ? 'hovered' : ''}`}
        onMouseEnter={() => setHovered('react')}
        onClick={() => handleAction('react')}
      >
        <Smile size={16} aria-hidden="true" />
        <span className="menu-label">React</span>
      </button>
    </div>
  );
}
