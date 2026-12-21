'use client';

import { useEffect, useRef, useState } from 'react';
import { ShieldAlert, Trash2, UserX, UserCheck, Users, Mail, XCircle } from 'lucide-react';
import type { AdminAccount } from '@/app/admin/types';

interface AdminBulkActionProps {
  accounts: AdminAccount[];
  myUserId: string;
  open: boolean;
  onClose: () => void;
  onAction: (
    userIds: string[],
    action: 'ban' | 'unban' | 'set_role_user' | 'set_role_admin',
    reason?: string,
  ) => void;
  loading: boolean;
}

interface BulkActionOption {
  value: 'ban' | 'unban' | 'set_role_user' | 'set_role_admin';
  label: string;
  destructive: boolean;
  hint: string;
}

const ACTIONS: BulkActionOption[] = [
  {
    value: 'ban',
    label: 'Ban selected accounts',
    destructive: true,
    hint: 'Blocked from class chat and groups. A reason is required.',
  },
  {
    value: 'unban',
    label: 'Unban selected accounts',
    destructive: false,
    hint: 'Restores access to class chat and groups.',
  },
  {
    value: 'set_role_user',
    label: 'Remove admin rights',
    destructive: true,
    hint: 'Demotes selected admins to normal users.',
  },
  {
    value: 'set_role_admin',
    label: 'Grant admin rights',
    destructive: false,
    hint: 'Promotes selected users to class admin.',
  },
];

export function AdminBulkAction({
  accounts,
  myUserId,
  open,
  onClose,
  onAction,
  loading,
}: AdminBulkActionProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [action, setAction] = useState<(typeof ACTIONS)[number]['value']>('ban');
  const [reason, setReason] = useState('');

  const selectableAccounts = accounts.filter((a) => a.id !== myUserId);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size >= selectableAccounts.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(selectableAccounts.map((a) => a.id)));
    }
  };

  const isSelected = (id: string) => selectedIds.has(id);
  const allSelected =
    selectableAccounts.length > 0 && selectedIds.size === selectableAccounts.length;

  const includesMyUser = selectedIds.has(myUserId);
  const canProceed = selectedIds.size > 0 && !includesMyUser;

  const selectedOption = ACTIONS.find((a) => a.value === action);
  const needsReason = action === 'ban';

  const handleSubmit = () => {
    if (selectedIds.size === 0) return;
    onAction(Array.from(selectedIds), action, needsReason ? reason || undefined : undefined);
    onClose();
  };

  if (!open) return null;

  return (
    <>
      <div
        className="admin-dialog-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        key={`bulk-action-${open}`}
        className="admin-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bulk-action-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="admin-dialog-head">
          <span className="admin-dialog-icon admin-dialog-icon--danger" aria-hidden="true">
            <Users size={18} />
          </span>
          <h2 id="bulk-action-title" className="admin-dialog-title">
            Bulk action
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
          <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-soft)' }}>
            Select the accounts and the action to apply to all of them. You cannot include your own
            account.
          </p>
        </div>

        <div className="admin-dialog-input">
          <label className="admin-dialog-input-label">Action</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {ACTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`action-btn${action === opt.value ? ' action-btn-active' : ''} ${opt.destructive ? ' action-btn-danger' : ''}`}
                onClick={() => setAction(opt.value)}
              >
                <span className="action-label">{opt.label}</span>
                <span className="action-hint">{opt.hint}</span>
              </button>
            ))}
          </div>
        </div>

        {needsReason ? (
          <div className="admin-dialog-input">
            <label className="admin-dialog-input-label">Reason (required)</label>
            <textarea
              className="input admin-dialog-textarea"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Reason for banning these accounts…"
              maxLength={200}
              rows={3}
            />
          </div>
        ) : null}

        <div className="admin-dialog-message" style={{ padding: '16px 20px 0' }}>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-soft)' }}>
            {selectedIds.size} of {selectableAccounts.length} account(s) selected.
          </p>
        </div>

        <div className="admin-dialog-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className={`btn ${selectedOption?.destructive ? 'btn-dark' : 'btn-primary'} ${!canProceed || loading ? ' opacity-50 pointer-events-none' : ''}`}
            onClick={handleSubmit}
            disabled={!canProceed || loading}
          >
            {loading ? 'Processing…' : selectedOption?.label}
          </button>
        </div>
      </div>
    </>
  );
}
