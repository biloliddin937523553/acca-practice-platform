'use client';

import Image from 'next/image';
import { memo, useCallback, useEffect, useState, type FormEvent } from 'react';
import { User, X, ShieldCheck, Pencil, Plus, Trash2, LogOut } from 'lucide-react';
import {
  addGroupMember,
  removeGroupMember,
  updateGroupInfo,
  uiErrorMessage,
} from '@/lib/messaging';
import type { GroupInfo } from '@/types';

interface GroupInfoPanelProps {
  groupInfo: GroupInfo;
  myUserId: string;
  open: boolean;
  onClose: () => void;
}

const MemberItem = memo(
  ({ member, isAdmin, isMe, onRemove }: { member: { userId: string; displayName: string; avatarUrl: string | null; role: string }; isAdmin: boolean; isMe: boolean; onRemove?: () => void }) => {
    return (
      <li className="group-member-item">
        <div className="group-member-avatar">
          {member.avatarUrl ? (
            <Image src={member.avatarUrl} alt="" width={32} height={32} unoptimized />
          ) : (
            <span className="avatar-letter">{member.displayName.charAt(0).toUpperCase()}</span>
          )}
          {isAdmin && <span className="member-role-badge">Admin</span>}
        </div>
        <div className="group-member-info">
          <span className="group-member-name">{member.displayName}</span>
          {isMe && <span className="group-member-me">(You)</span>}
        </div>
        {onRemove && !isMe && (
          <button type="button" className="group-member-remove" onClick={onRemove} aria-label="Remove member">
            <Trash2 size={16} aria-hidden="true" />
          </button>
        )}
      </li>
    );
  },
);

MemberItem.displayName = 'MemberItem';

export function GroupInfoPanel({
  groupInfo,
  myUserId,
  open,
  onClose,
}: GroupInfoPanelProps) {
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(groupInfo.name);
  const [editDesc, setEditDesc] = useState(groupInfo.description ?? '');
  const [addMemberId, setAddMemberId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isAdmin = groupInfo.creatorId === myUserId ||
    groupInfo.participants.some((p) => p.userId === myUserId && p.role === 'admin');

  const handleRemove = useCallback(
    async (userId: string) => {
      setLoading(true);
      setError(null);
      try {
        await removeGroupMember(groupInfo.conversationId, userId);
        setError(null);
      } catch (caught) {
        setError(uiErrorMessage(caught));
      } finally {
        setLoading(false);
      }
    },
    [groupInfo.conversationId],
  );

  const handleAddMember = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!addMemberId.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await addGroupMember(groupInfo.conversationId, addMemberId.trim());
      setAddMemberId('');
      setError(null);
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveInfo = async () => {
    setLoading(true);
    setError(null);
    try {
      await updateGroupInfo(groupInfo.conversationId, editName.trim(), editDesc.trim() || null, groupInfo.avatarUrl);
      setEditing(false);
      setError(null);
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  };

  const handleLeave = async () => {
    if (!window.confirm('Leave this group? You will no longer receive messages.')) return;
    setLoading(true);
    setError(null);
    try {
      await removeGroupMember(groupInfo.conversationId, myUserId);
      onClose();
    } catch (caught) {
      setError(uiErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="group-info-panel" role="dialog" aria-modal="true" aria-label="Group info">
      <div className="group-info-header">
        <h3 className="group-info-title">{groupInfo.name}</h3>
        <button type="button" className="group-info-close" onClick={onClose}>
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      {error ? (
        <div className="group-info-error" role="alert">
          <span>{error}</span>
        </div>
      ) : null}

      {!editing ? (
        <>
          <div className="group-info-avatar-row">
            <div className="group-info-avatar">
              {groupInfo.avatarUrl ? (
                <Image src={groupInfo.avatarUrl} alt="" width={64} height={64} unoptimized />
              ) : (
                <span className="avatar-letter-large">{groupInfo.name.charAt(0).toUpperCase()}</span>
              )}
              {isAdmin && <button type="button" className="group-info-edit-btn" onClick={() => setEditing(true)} title="Edit group info">
                <Pencil size={16} aria-hidden="true" />
              </button>}
            </div>
            <div className="group-info-meta">
              <span className="group-info-desc">{groupInfo.description || 'No description'}</span>
              <span className="group-info-count">
                {groupInfo.memberCount} member{groupInfo.memberCount !== 1 ? 's' : ''}
              </span>
            </div>
          </div>

          <div className="group-info-members">
            <h4 className="group-info-section-title">Members</h4>
            <ul className="group-member-list">
              {groupInfo.participants.map((p) => (
                <MemberItem
                  key={p.userId}
                  member={{ ...p, role: p.role }}
                  isAdmin={p.role === 'admin'}
                  isMe={p.userId === myUserId}
                  onRemove={(isAdmin && p.userId !== myUserId) ? () => handleRemove(p.userId) : undefined}
                />
              ))}
            </ul>
          </div>

          {isAdmin && (
            <div className="group-info-add-member">
              <form className="group-info-add-form" onSubmit={handleAddMember}>
                <input
                  className="input input-sm"
                  type="text"
                  placeholder="User ID to add…"
                  value={addMemberId}
                  onChange={(e) => setAddMemberId(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
                  <Plus size={14} aria-hidden="true" />
                  Add
                </button>
              </form>
              {loading && <span className="group-info-loading">Adding…</span>}
            </div>
          )}

          <div className="group-info-actions">
            <button type="button" className="group-info-btn group-info-btn-leave" onClick={handleLeave}>
              <LogOut size={16} aria-hidden="true" />
              Leave group
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="group-info-edit">
            <div className="group-info-field">
              <label>Group name</label>
              <input
                className="input"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                maxLength={100}
              />
            </div>
            <div className="group-info-field">
              <label>Description</label>
              <input
                className="input"
                type="text"
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                maxLength={200}
              />
            </div>
            <div className="group-info-edit-actions">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>Cancel</button>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleSaveInfo} disabled={loading}>
                Save
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
