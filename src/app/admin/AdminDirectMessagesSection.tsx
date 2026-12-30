'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MessageCircle, Search, Trash2, Edit2, ShieldAlert, ArrowRight } from 'lucide-react';
import type { AdminDirectMessage } from '@/app/admin/types';

interface AdminDirectMessagesSectionProps {
  messages: AdminDirectMessage[];
  loading: boolean;
  error: string | null;
  searchInput: string;
  setSearchInput: (value: string) => void;
  page: number;
  setPage: (page: number) => void;
  editDirectMessage: (messageId: string, newBody: string) => Promise<void>;
  deleteDirectMessage: (messageId: string) => Promise<void>;
}

export function AdminDirectMessagesSection({
  messages,
  loading,
  error,
  searchInput,
  setSearchInput,
  page,
  setPage,
  editDirectMessage,
  deleteDirectMessage,
}: AdminDirectMessagesSectionProps) {
  const router = useRouter();
  const [editDrafts, setEditDrafts] = useState<Record<string, string>>({});
  const [editOpen, setEditOpen] = useState<string | null>(null);

  const filtered = messages.filter((m) =>
    m.body.toLowerCase().includes(searchInput.toLowerCase()) ||
    m.senderName.toLowerCase().includes(searchInput.toLowerCase()) ||
    m.recipientName.toLowerCase().includes(searchInput.toLowerCase()),
  );

  const pageSize = 20;
  const start = (page - 1) * pageSize;
  const pageItems = filtered.slice(start, start + pageSize);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

  const toggleEdit = (messageId: string) => {
    setEditOpen(editOpen === messageId ? null : messageId);
  };

  const saveEdit = async (messageId: string, draft: string) => {
    if (!draft.trim()) return;
    await editDirectMessage(messageId, draft.trim());
    setEditOpen(null);
  };

  return (
    <section className="card admin-section admin-section-anchor" id="admin-direct-messages" aria-label="Direct messages">
      <div className="admin-section-head" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        <div style={{ minWidth: 0 }}>
          <h2>Direct messages</h2>
          <p>Search, edit or delete any direct message between users. Admin oversight only.</p>
        </div>
        <span className="chip chip-soft">
          <MessageCircle size={14} aria-hidden="true" />
          {messages.length} total
        </span>
      </div>

      {error ? (
        <div className="banner banner-error" role="alert">
          <ShieldAlert size={19} aria-hidden="true" />
          <div className="banner-body">
            <span>{error}</span>
          </div>
        </div>
      ) : null}

      <div className="admin-filter-row" style={{ marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
        <label className="sr-only" htmlFor="admin-dm-search">
          Search direct messages
        </label>
        <input
          id="admin-dm-search"
          className="input"
          type="search"
          placeholder="Search by message body, sender or recipient name"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setSearchInput('')}
        >
          <Search size={14} aria-hidden="true" />
          Clear
        </button>
      </div>

      {loading ? (
        <div className="card class-loading">
          <span className="spinner" aria-hidden="true" /> Loading direct messages…
        </div>
      ) : filtered.length === 0 ? (
        <p className="admin-empty-inline">No direct messages found.</p>
      ) : (
        <ul className="admin-member-list">
          <li className="admin-member-row admin-member-header">
            <span className="admin-member-main">
              <span className="admin-member-name">Sender</span>
              <span className="admin-member-email">Recipient</span>
              <span className="admin-account-meta">Message · Sent</span>
            </span>
            <span className="admin-row-actions">Actions</span>
          </li>
          {pageItems.map((message, index) => {
            const isEditing = editOpen === message.id;
            const draft = editDrafts[message.id] ?? message.body;
            return (
              <li key={`${message.id}-${index}`} className="admin-member-row">
                <span className="admin-member-main">
                  <span className="admin-member-name">
                    {message.senderName}
                    <span style={{ marginLeft: 6, fontSize: '0.75rem', color: 'var(--muted)' }}>
                      ({message.senderEmail})
                    </span>
                  </span>
                  <span className="admin-member-email">
                    {message.recipientName}
                    <span style={{ marginLeft: 6, fontSize: '0.75rem', color: 'var(--muted)' }}>
                      ({message.recipientEmail})
                    </span>
                  </span>
                  <span className="admin-account-meta">
                    {isEditing ? (
                      <textarea
                        className="input admin-edit-textarea"
                        rows={2}
                        value={draft}
                        onChange={(event) => setEditDrafts((prev) => ({ ...prev, [message.id]: event.target.value }))}
                      />
                    ) : (
                      <>
                        <span className="dm-body">{message.body}</span>
                        <span style={{ marginLeft: 8, fontSize: '0.75rem', color: 'var(--muted)' }}>
                          {new Date(message.createdAt).toLocaleString()}
                        </span>
                      </>
                    )}
                  </span>
                </span>
                <span className="admin-row-actions" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      if (isEditing) {
                        void saveEdit(message.id, draft);
                      } else {
                        toggleEdit(message.id);
                      }
                    }}
                    disabled={loading || (editOpen !== null && editOpen !== message.id)}
                    title={isEditing ? 'Save edit' : 'Edit message'}
                  >
                    {isEditing ? (
                      <>
                        <Edit2 size={13} aria-hidden="true" />
                        <span style={{ marginLeft: 4 }}>Save</span>
                      </>
                    ) : (
                      <>
                        <Edit2 size={13} aria-hidden="true" />
                        <span style={{ marginLeft: 4 }}>Edit</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm admin-danger"
                    onClick={() => void deleteDirectMessage(message.id)}
                    disabled={editOpen !== null}
                    title="Delete message"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => void router.push(`/messages/${message.conversationId}`)}
          title="View conversation"
        >
          <ArrowRight size={13} aria-hidden="true" />
        </button>
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, fontSize: '0.84rem', color: 'var(--muted)' }}>
          <span>Page {page} of {totalPages}</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Prev
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
