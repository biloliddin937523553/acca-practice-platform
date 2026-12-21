'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { FileText, Pencil, Trash2, XCircle } from 'lucide-react';
import type { AdminNote } from '@/app/admin/types';

interface AdminNotesProps {
  account: { id: string; display_name: string | null; email: string | null } | null;
  notes: AdminNote[];
  myUserId: string;
  open: boolean;
  onClose: () => void;
  onAddNote: (noteText: string) => void;
  onEditNote: (noteId: string, noteText: string) => void;
  onDeleteNote: (noteId: string) => void;
  loading: boolean;
}

export function AdminNotes({
  account,
  notes,
  myUserId,
  open,
  onClose,
  onAddNote,
  onEditNote,
  onDeleteNote,
  loading,
}: AdminNotesProps) {
  const [editNoteId, setEditNoteId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [newNoteText, setNewNoteText] = useState('');
  const newNoteRef = useRef<HTMLTextAreaElement>(null);

  const name = account?.display_name ?? 'Student';

  useEffect(() => {
    if (open) newNoteRef.current?.focus();
  }, [open]);

  const startEdit = (note: AdminNote) => {
    setEditNoteId(note.id);
    setEditText(note.note);
  };

  const cancelEdit = () => {
    setEditNoteId(null);
    setEditText('');
  };

  const saveEdit = async (note: AdminNote) => {
    if (!editText.trim()) return;
    await onEditNote(note.id, editText);
    cancelEdit();
  };

  const handleAddNote = async () => {
    if (!newNoteText.trim()) return;
    await onAddNote(newNoteText.trim());
    setNewNoteText('');
  };

  if (!open || !account) return null;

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
        aria-labelledby="admin-notes-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="admin-dialog-head">
          <span className="admin-dialog-icon" aria-hidden="true">
            <FileText size={18} />
          </span>
          <h2 id="admin-notes-title" className="admin-dialog-title">
            Notes for {name}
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
            {account.email ? account.email : 'No email on file'}
          </p>
          <p style={{ margin: '4px 0 0', fontSize: '0.76rem', color: 'var(--muted)' }}>
            Private admin notes — visible to admins only.
          </p>
        </div>

        <div style={{ padding: '0 20px 16px 20px' }}>
          {loading ? (
            <p style={{ color: 'var(--muted)', textAlign: 'center', padding: 16 }}>
              Loading notes…
            </p>
          ) : notes.length === 0 ? (
            <p style={{ color: 'var(--muted)', textAlign: 'center', padding: 16 }}>
              No notes yet for {name}.
            </p>
          ) : (
            <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
              {notes.map((note) => {
                const isMine = note.adminId === myUserId;
                const isEditing = editNoteId === note.id;
                return (
                  <li
                    key={note.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      padding: 12,
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                      <span style={{ fontWeight: 600, color: 'var(--ink)', fontSize: '0.86rem' }}>
                        {note.adminEmail ?? 'Admin'}
                      </span>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          color: 'var(--muted)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {new Date(note.createdAt).toLocaleString()}
                      </span>
                      {isMine ? (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => startEdit(note)}
                          disabled={loading}
                        >
                          <Pencil size={14} aria-hidden="true" /> Edit
                        </button>
                      ) : null}
                    </div>
                    {isEditing ? (
                      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                        <textarea
                          className="input"
                          value={editText}
                          onChange={(event) => setEditText(event.target.value)}
                          rows={3}
                          disabled={loading}
                          maxLength={1000}
                        />
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => saveEdit(note)}
                            disabled={loading || !editText.trim()}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={cancelEdit}
                            disabled={loading}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p style={{ margin: 0, color: 'var(--ink-soft)', fontSize: '0.88rem' }}>
                        {note.note}
                      </p>
                    )}
                    {isMine && !isEditing ? (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onDeleteNote(note.id)}
                        disabled={loading}
                        style={{ marginTop: 4 }}
                      >
                        <Trash2 size={14} aria-hidden="true" /> Delete
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}

          <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 650, color: 'var(--ink-soft)', marginBottom: 6 }}>
              Add a new note
            </label>
            <textarea
              ref={newNoteRef}
              className="input"
              value={newNoteText}
              onChange={(event) => setNewNoteText(event.target.value)}
              placeholder="Your private note about this account…"
              rows={3}
              maxLength={1000}
              disabled={loading}
            />
            <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleAddNote}
                disabled={loading || !newNoteText.trim()}
              >
                {loading ? 'Adding…' : 'Add note'}
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setNewNoteText('')}
                disabled={loading}
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
