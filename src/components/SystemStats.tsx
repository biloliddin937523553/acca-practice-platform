'use client';

import { Users, ShieldAlert, MessageCircle, Clock, FileText } from 'lucide-react';
import type { SystemStats } from '@/app/admin/types';

interface SystemStatsProps {
  stats: SystemStats | null;
  loading: boolean;
  onRefresh: () => void;
}

const StatCard = ({
  icon: Icon,
  label,
  value,
  note,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  note: string;
  color: string;
}) => (
  <div className="card admin-stat-card">
    <span className={`stat-icon stat-${color}`}>
      <Icon size={20} aria-hidden="true" />
    </span>
    <div>
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
      <p className="stat-note">{note}</p>
    </div>
  </div>
);

export function SystemStats({
  stats,
  loading,
  onRefresh,
}: SystemStatsProps) {
  if (!stats) return null;

  return (
    <section className="card admin-section" id="admin-stats" aria-label="System statistics">
      <div className="admin-section-head" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        <div style={{ minWidth: 0 }}>
          <h2>System statistics</h2>
          <p className="section-subtitle">
            Overview of accounts, groups, messages, and practice activity. Refresh to reload.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onRefresh}
          disabled={loading}
        >
          <Clock size={14} aria-hidden="true" />
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      <div className="admin-stats-grid">
        <StatCard
          icon={Users}
          label="Total accounts"
          value={stats.totalAccounts}
          note={`${stats.activeAccounts} active · ${stats.bannedAccounts} banned`}
          color="teal"
        />
        <StatCard
          icon={ShieldAlert}
          label="Admin accounts"
          value={stats.adminAccounts}
          note="Can use all admin tools"
          color="blue"
        />
        <StatCard
          icon={MessageCircle}
          label="Total messages"
          value={stats.totalMessages}
          note="Across all class groups"
          color="amber"
        />
        <StatCard
          icon={Clock}
          label="Practice attempts"
          value={stats.totalAttempts}
          note={stats.avgScorePct != null ? `${stats.avgScorePct}% average score` : 'No attempts yet'}
          color="rose"
        />
        <StatCard
          icon={FileText}
          label="Class groups"
          value={stats.totalGroups}
          note="Active class chat groups"
          color="primary"
        />
      </div>
    </section>
  );
}
