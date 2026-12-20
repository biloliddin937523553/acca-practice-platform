'use client';

import { useCallback } from 'react';
import { AlertTriangle, FileText, RefreshCw } from 'lucide-react';
import {
  auditDetailText,
  auditLabel,
} from '@/lib/adminAudit';
import { formatRelativeTime } from '@/lib/attempts';
import type { AdminAuditRow } from '@/app/admin/types';

interface AuditLogSectionProps {
  entries: AdminAuditRow[];
  loading: boolean;
  error: string | null;
  warning: string | null;
  loadAll: () => void;
  refreshing: boolean;
}

export function AuditLogSection({
  entries,
  loading,
  error,
  warning,
  loadAll,
  refreshing,
}: AuditLogSectionProps) {
  const retry = useCallback(() => void loadAll(), [loadAll]);

  if (warning) {
    return (
      <section className="card admin-section" id="admin-audit" aria-label="Admin audit log">
        <div className="admin-section-head" style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div>
            <h2>Admin audit log</h2>
            <p className="section-subtitle">
              Recent admin actions: bans, role changes, password resets, group and message changes,
              class rules, and study books.
            </p>
          </div>
          <span className="chip chip-soft">
            <FileText size={14} aria-hidden="true" />
            {entries.length} logged
          </span>
        </div>
        <div className="banner banner-info" role="status">
          <AlertTriangle size={18} aria-hidden="true" />
          <div className="banner-body">
            <span>{warning}</span>
          </div>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={retry} disabled={refreshing}>
          <RefreshCw size={14} aria-hidden="true" /> Refresh
        </button>
      </section>
    );
  }

  return (
    <section className="card admin-section" id="admin-audit" aria-label="Admin audit log">
      <div className="admin-section-head" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        <div>
          <h2>Admin audit log</h2>
          <p className="section-subtitle">
            Recent admin actions: bans, role changes, password resets, group and message changes,
            class rules, and study books. Only admins can read this log.
          </p>
        </div>
        <span className="chip chip-soft">
          <FileText size={14} aria-hidden="true" />
          {entries.length} logged (latest 100)
        </span>
        {error ? (
          <span style={{ color: 'var(--danger-ink)', fontSize: '0.82rem', marginLeft: 10 }}>
            {error}
          </span>
        ) : null}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={retry}
          disabled={refreshing || loading}
        >
          <RefreshCw size={14} aria-hidden="true" /> Refresh
        </button>
      </div>

      {loading && <p className="admin-empty-inline">Loading audit log…</p>}

      {!loading && entries.length === 0 && (
        <div className="admin-empty-inline">No admin actions have been logged yet.</div>
      )}

      {!loading && entries.length > 0 && (
        <ul className="admin-audit-list">
          {entries.map((entry) => {
            const time = formatRelativeTime(entry.created_at);
            return (
              <li key={String(entry.id)} className="admin-audit-row">
                <span className="admin-audit-time" title={entry.created_at}>
                  {time}
                </span>
                <span className="admin-message-time" style={{ color: 'var(--ink-soft)' }}>{entry.admin_email ?? 'Unknown admin'}</span>
                <span className="admin-audit-action">{auditLabel(entry.action)}</span>
                <span className="admin-audit-detail" title={entry.target_label ?? ''}>
                  {auditDetailText(entry.action, entry.detail, entry.target_label)}
                </span>
                <span className="admin-message-time" style={{ color: 'var(--muted)', fontSize: '0.76rem' }}>
                  {entry.target_type}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
