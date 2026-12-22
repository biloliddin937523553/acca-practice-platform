'use client';

import { useState } from 'react';
import { ShieldAlert, Trash2, Clock, Check } from 'lucide-react';
import type { MessageReport } from '@/app/admin/types';

interface AdminMessageReportsSectionProps {
  reports: MessageReport[];
  loading: boolean;
  error: string | null;
  resolveReport: (report: MessageReport, action: 'delete_message' | 'mute_sender' | 'dismiss') => Promise<void>;
}

export function AdminMessageReportsSection({
  reports,
  loading,
  error,
  resolveReport,
}: AdminMessageReportsSectionProps) {
  const [resolveDialog, setResolveDialog] = useState<{
    report: MessageReport | null;
    action: 'delete_message' | 'mute_sender' | 'dismiss' | null;
  }>({ report: null, action: null });

  const openResolve = (report: MessageReport, action: 'delete_message' | 'mute_sender' | 'dismiss') => {
    setResolveDialog({ report, action });
  };

  const handleResolve = async () => {
    if (!resolveDialog.report || !resolveDialog.action) return;
    await resolveReport(resolveDialog.report, resolveDialog.action);
    setResolveDialog({ report: null, action: null });
  };

  const actionLabels: Record<'delete_message' | 'mute_sender' | 'dismiss', string> = {
    delete_message: 'Delete message',
    mute_sender: 'Mute sender (24h)',
    dismiss: 'Dismiss',
  };

  const actionIcons: Record<'delete_message' | 'mute_sender' | 'dismiss', typeof Trash2> = {
    delete_message: Trash2,
    mute_sender: Clock,
    dismiss: Check,
  };

  return (
    <section className="card admin-section admin-section-anchor" id="admin-message-reports" aria-label="Message reports">
      <div className="admin-section-head" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        <div style={{ minWidth: 0 }}>
          <h2>Message reports</h2>
          <p>Reports submitted by users about class chat or direct messages. Resolve each report with an action.</p>
        </div>
        <span className="chip chip-soft">
          <ShieldAlert size={14} aria-hidden="true" />
          {reports.length} pending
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

      {loading ? (
        <div className="card class-loading">
          <span className="spinner" aria-hidden="true" /> Loading reports…
        </div>
      ) : reports.length === 0 ? (
        <p className="admin-empty-inline">No pending message reports.</p>
      ) : (
        <ul className="admin-member-list">
          <li className="admin-member-row admin-member-header">
            <span className="admin-member-main">
              <span className="admin-member-name">Reported by</span>
              <span className="admin-member-email">Reason</span>
            </span>
            <span className="admin-row-actions">Action</span>
          </li>
          {reports.map((report) => (
            <li key={report.id} className="admin-member-row">
              <span className="admin-member-main">
                <span className="admin-member-name">
                  {report.reporterName}
                  <span style={{ marginLeft: 6, fontSize: '0.75rem', color: 'var(--muted)' }}>
                    ({report.reporterId.slice(0, 8)})
                  </span>
                </span>
                <span className="admin-member-email">{report.reason}</span>
              </span>
              <span className="admin-row-actions" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm admin-danger"
                  onClick={() => openResolve(report, 'delete_message')}
                  title={actionLabels.delete_message}
                >
                  <actionIcons.delete_message size={13} aria-hidden="true" />
                  <span style={{ marginLeft: 4 }}>{actionLabels.delete_message}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => openResolve(report, 'mute_sender')}
                  title={actionLabels.mute_sender}
                >
                  <actionIcons.mute_sender size={13} aria-hidden="true" />
                  <span style={{ marginLeft: 4 }}>{actionLabels.mute_sender}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => openResolve(report, 'dismiss')}
                  title={actionLabels.dismiss}
                >
                  <actionIcons.dismiss size={13} aria-hidden="true" />
                  <span style={{ marginLeft: 4 }}>{actionLabels.dismiss}</span>
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {resolveDialog.report && (
        <div className="banner banner-info" role="alert">
          <div className="banner-body">
            <span>
              Resolve report from <strong>{resolveDialog.report.reporterName}</strong>:{" "}
              <em>&quot;{resolveDialog.report.reason}&quot;</em>
            </span>
            <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm admin-danger"
                onClick={() => handleResolve()}
                disabled={resolveDialog.action !== 'delete_message'}
              >
                <Trash2 size={13} aria-hidden="true" />
                <span style={{ marginLeft: 4 }}>Delete message</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => handleResolve()}
                disabled={resolveDialog.action !== 'mute_sender'}
              >
                <Clock size={13} aria-hidden="true" />
                <span style={{ marginLeft: 4 }}>Mute sender (24h)</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => handleResolve()}
                disabled={resolveDialog.action !== 'dismiss'}
              >
                <Check size={13} aria-hidden="true" />
                <span style={{ marginLeft: 4 }}>Dismiss</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setResolveDialog({ report: null, action: null })}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
