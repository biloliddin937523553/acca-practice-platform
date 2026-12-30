'use client';

import { useCallback, useState } from 'react';
import { FileText, Pencil, RefreshCw, Trash2, UserX } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase/client';
import { toCsv, downloadCsv } from '@/lib/csv';
import { formatRelativeTime } from '@/lib/attempts';
import type { AdminAccount, AdminGroup, AdminMessage } from '@/app/admin/types';
import { MessageEditDialog } from '@/components/MessageEditDialog';

interface MessagesSectionProps {
  messages: AdminMessage[];
  messagesTotal: number;
  messagePage: number;
  setMessagePage: (page: number) => void;
  totalPages: number;
  messagePageSize: number;
  messageSearchInput: string;
  setMessageSearchInput: (value: string) => void;
  messageGroupFilter: string;
  setMessageGroupFilter: (value: string) => void;
  groups: AdminGroup[];
  profileById: Map<string, AdminAccount>;
  userId: string | null | undefined;
  deleteMessage: (message: AdminMessage) => void;
  editMessage: (message: AdminMessage, newBody: string) => void;
  banAccount: (account: AdminAccount, banned: boolean) => void;
  busy?: boolean;
  loadAll: () => void;
  refreshing: boolean;
  loading: boolean;
}

export function MessagesSection({
  messages,
  messagesTotal,
  messagePage,
  setMessagePage,
  totalPages,
  messagePageSize,
  messageSearchInput,
  setMessageSearchInput,
  messageGroupFilter,
  setMessageGroupFilter,
  groups,
  profileById,
  userId,
  deleteMessage,
  editMessage,
  banAccount,
  busy = false,
  loadAll,
  refreshing,
  loading,
}: MessagesSectionProps) {
  const search = messageSearchInput.trim();
  const group = messageGroupFilter;
  const start = messagesTotal === 0 ? 0 : (messagePage - 1) * messagePageSize + 1;
  const end = Math.min(messagePage * messagePageSize, messagesTotal);
  const filtered = search.length > 0 || group !== 'all';
  const [messageEditOpen, setMessageEditOpen] = useState(false);
  const [messageEditTarget, setMessageEditTarget] = useState<AdminMessage | null>(null);

  const openMessageEdit = (message: AdminMessage) => {
    setMessageEditTarget(message);
    setMessageEditOpen(true);
  };

  const closeMessageEdit = () => {
    setMessageEditOpen(false);
    setMessageEditTarget(null);
  };

  const exportMessages = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    let from = 0;
    const page = 500;
    const rows: Array<Record<string, unknown>> = [];
    while (rows.length < 5000) {
      let query = supabase
        .from('messages')
        .select('id, group_id, user_id, body, created_at')
        .order('created_at', { ascending: false })
        .range(from, from + page - 1);
      if (search) {
        const pattern = `%${search.replace(/[\\%_]/g, (match) => `\\${match}`)}%`;
        query = query.ilike('body', pattern);
      }
      if (group !== 'all') query = query.eq('group_id', group);
      const { data, error } = await query;
      if (error) return;
      const pageRows = data ?? [];
      if (!pageRows.length) break;
      rows.push(...pageRows);
      if (pageRows.length < page) break;
      from += page;
    }

    const csvRows = rows.map((row) => {
      const profile = profileById.get(String(row.user_id));
      const groupRow = groups.find((g) => g.id === String(row.group_id));
      return {
        date: formatRelativeTime(String(row.created_at)),
        group: groupRow ? groupRow.name : 'Deleted group',
        sender: profile?.display_name ?? 'Unknown user',
        email: profile?.email ?? 'No email on file',
        message: String(row.body ?? ''),
      };
    });
    const csv = toCsv(['date', 'group', 'sender', 'email', 'message'], csvRows);
    downloadCsv(`class-messages-${new Date().toISOString().slice(0, 10)}.csv`, csv);
  }, [search, group, groups, profileById]);

  const senderOf = (message: AdminMessage) => {
    const profile = profileById.get(message.user_id);
    return profile ?? { id: message.user_id, display_name: 'Unknown user', email: null, banned: false };
  };

  return (
    <section className="card admin-section" id="admin-messages" aria-label="All messages">
      <div className="admin-section-head" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        <div style={{ minWidth: 0 }}>
          <h2>All messages</h2>
          <p className="section-subtitle">
            Every class chat message, newest first, with the sender&rsquo;s name and email. Admins
            can delete any message and ban the sender.
          </p>
        </div>
        <span className="chip chip-soft">
          <FileText size={14} aria-hidden="true" />
          {messagesTotal} message{messagesTotal === 1 ? '' : 's'}
        </span>
      </div>

      <div className="admin-messages-tools">
        <label className="sr-only" htmlFor="admin-message-search">
          Search messages
        </label>
        <input
          id="admin-message-search"
          className="input"
          type="search"
          placeholder="Search message text"
          value={messageSearchInput}
          onChange={(event) => setMessageSearchInput(event.target.value)}
        />
        <label htmlFor="admin-message-group">Group</label>
        <select
          id="admin-message-group"
          className="input admin-select"
          value={messageGroupFilter}
          onChange={(event) => setMessageGroupFilter(event.target.value)}
        >
          <option value="all">All groups</option>
          {groups.map((groupRow) => (
            <option key={groupRow.id} value={groupRow.id}>
              {groupRow.name}
            </option>
          ))}
        </select>
        {(search || group !== 'all') && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => {
            setMessageSearchInput('');
            setMessageGroupFilter('all');
          }}>
            Clear filters
          </button>
        )}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={exportMessages}
          disabled={loading || refreshing}
        >
          <FileText size={14} aria-hidden="true" />
          Export CSV
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={loadAll} disabled={refreshing || loading}>
          <RefreshCw size={14} aria-hidden="true" /> Refresh
        </button>
      </div>

      <div className="admin-messages-meta">
        {filtered ? `Showing ${start}&ndash;${end} of ${messagesTotal} filtered messages` : `Showing ${start}&ndash;${end} of ${messagesTotal} messages`}
      </div>

      {loading && <p className="admin-empty-inline">Loading messages…</p>}

      {!loading && messages.length === 0 && (
        <div className="admin-empty-inline">
          {messagesTotal === 0
            ? 'No class chat messages have been posted yet.'
            : 'No messages match your filters.'}
        </div>
      )}

      {!loading && messages.length > 0 && (
        <ul className="admin-message-list" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
          {messages.map((message) => {
            const sender = senderOf(message);
            const groupRow = groups.find((g) => g.id === message.group_id);
            const isSelf = sender.id === userId;
            return (
              <li key={message.id} className="admin-message-row">
                <span className="admin-message-time" title={message.created_at}>
                  {formatRelativeTime(message.created_at)}
                </span>
                <span className="admin-message-group" title={groupRow ? groupRow.name : 'Deleted group'}>
                  {groupRow ? groupRow.name : 'Deleted group'}
                </span>
                <span className="admin-message-sender" title={sender.email ?? ''}>
                  {sender.display_name}
                  {sender.email ? (
                    <>
                      {' · '}
                      <span style={{ color: 'var(--muted)', fontSize: '0.78rem' }}>{sender.email}</span>
                    </>
                  ) : null}
                  {sender.banned && (
                    <span className="chip chip-bad" style={{ marginLeft: 6, fontSize: '0.72rem' }}>
                      Banned
                    </span>
                  )}
                  {isSelf ? (
                    <span className="chip chip-soft" style={{ marginLeft: 6, fontSize: '0.72rem' }}>
                      You
                    </span>
                  ) : null}
                </span>
                <p className="admin-message-body">{message.body}</p>
                <div className="admin-row-actions" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  {!isSelf && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => banAccount(sender as AdminAccount, !sender.banned)}
                      disabled={busy}
                      title={sender.banned ? `Unban ${sender.display_name}` : `Ban ${sender.display_name}`}
                    >
                      {sender.banned ? (
                        <>
                          <UserX size={14} aria-hidden="true" /> Unban
                        </>
                      ) : (
                        <>
                          <UserX size={14} aria-hidden="true" /> Ban
                        </>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => openMessageEdit(message)}
                    title="Edit message"
                  >
                    <Pencil size={14} aria-hidden="true" /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm admin-danger"
                    onClick={() => deleteMessage(message)}
                    title="Delete message"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {!loading && messagesTotal > 0 && (
        <div className="admin-pagination">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={messagePage === 1 || loading || refreshing}
            onClick={() => setMessagePage(messagePage - 1)}
          >
            Prev
          </button>
          <span>
            Page {messagePage} of {totalPages}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={messagePage >= totalPages || loading || refreshing}
            onClick={() => setMessagePage(messagePage + 1)}
          >
            Next
          </button>
        </div>
      )}
      <p className="admin-csv-hint">
        Exports all messages matching the current filters (up to 5,000 rows) as CSV.
      </p>
      <MessageEditDialog
        message={messageEditTarget}
        senderName={messageEditTarget ? profileById.get(messageEditTarget.user_id)?.display_name ?? null : null}
        senderEmail={messageEditTarget ? profileById.get(messageEditTarget.user_id)?.email ?? null : null}
        open={messageEditOpen}
        onClose={closeMessageEdit}
        onEditMessage={(newBody) => {
          void editMessage(messageEditTarget!, newBody);
        }}
        loading={loading || refreshing}
      />
    </section>
  );
}
