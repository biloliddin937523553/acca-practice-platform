'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { FileText, Pencil, XCircle } from 'lucide-react';
import type { AdminMessage } from '@/app/admin/types';

interface MessageEditDialogProps {
  message: AdminMessage | null;
  senderName: string | null;
  senderEmail: string | null;
  open: boolean;
  onClose: () => void;
  onEditMessage: (newBody: string) => void;
  loading: boolean;
}

export function MessageEditDialog({
  message,
  senderName,
  senderEmail,
  open,
  onClose,
  onEditMessage,
  loading,
}: MessageEditDialogProps) {
  const [editText, setEditText] = useState(message?.body ?? '');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open && message) {
      setEditText(message.body);
      textareaRef.current?.focus();
    }
  }, [open, message]);

  const handleSave = () => {
    if (!editText.trim()) return;
    onEditMessage(editText.trim());
    onClose();
  };

  if (!open || !message) return null;

  return (
    <>
      <div
        className="admin-dialog-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="admin-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-message-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="admin-dialog-head">
          <span className="admin-dialog-icon" aria-hidden="true">
            <Pencil size={18} />
          </span>
          <h2 id="edit-message-title" className="admin-dialog-title">
            Edit message
          </h2>
          <button
            type="button"
            className="admin-dialog-close"
            onClick={onClose}
            aria-label="Close"
          >
            <XCircle size={18} />
          </button>
        </div>

        <div className="admin-dialog-message" style={{ padding: '16px 20px 0' }}>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-soft)' }}>
            {senderName ?? 'Unknown sender'}
            {senderEmail ? ` (${senderEmail})` : ''}
          </p>
          <p style={{ margin: '4px 0 0', fontSize: '0.76rem', color: 'var(--muted)' }}>
            Edit the message body. This will be visible to everyone in the class group.
          </p>
        </div>

        <div style={{ padding: '0 20px 16px 20px' }}>
          <textarea
            ref={textareaRef}
            className="input"
            value={editText}
            onChange={(event) => setEditText(event.target.value)}
            placeholder="Message body…"
            rows={6}
            maxLength={1000}
            disabled={loading}
          />
          <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleSave}
              disabled={loading || !editText.trim()}
            >
              {loading ? 'Saving…' : 'Save changes'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
