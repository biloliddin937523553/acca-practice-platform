'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ShieldCheck,
  Users,
  Circle,
  Clock,
} from 'lucide-react';
import type { GroupInfo } from '@/types';

interface ChatHeaderProps {
  type: 'direct' | 'group';
  partnerName: string | null;
  partnerAvatarUrl: string | null;
  partnerIsOnline?: boolean;
  partnerLastSeenAt?: string | null;
  groupInfo: GroupInfo | null;
  myUserId: string;
  typingUsers: string[];
  onBack: () => void;
  onOpenGroupInfo?: () => void;
}

export function ChatHeader({
  type,
  partnerName,
  partnerAvatarUrl,
  partnerIsOnline,
  partnerLastSeenAt,
  groupInfo,
  myUserId,
  typingUsers,
  onBack,
  onOpenGroupInfo,
}: ChatHeaderProps) {
  const isGroup = type === 'group';
  const meTyping = typingUsers.includes(myUserId);
  const otherTyping = typingUsers.filter((id) => id !== myUserId);

  return (
    <div className="chat-header">
      <Link href="/messages" className="chat-back" onClick={onBack} aria-label="Back to messages">
        <ArrowLeft size={18} aria-hidden="true" />
      </Link>

      <div className={`chat-header-avatar ${isGroup ? 'chat-header-avatar-group' : ''}`}>
        {isGroup ? (
          groupInfo?.avatarUrl ? (
            <Image src={groupInfo.avatarUrl} alt="" width={40} height={40} unoptimized />
          ) : (
            <span className="avatar-letter">{groupInfo?.name.charAt(0).toUpperCase() ?? 'G'}</span>
          )
        ) : partnerAvatarUrl ? (
          <Image src={partnerAvatarUrl} alt="" width={40} height={40} unoptimized />
        ) : (
          <span className="avatar-letter">{partnerName?.charAt(0).toUpperCase() ?? 'U'}</span>
        )}
      </div>

      <div className="chat-header-info">
        <span className="chat-partner-name">
          {isGroup ? groupInfo?.name ?? 'Group' : partnerName ?? 'Contact'}
        </span>
        {isGroup ? (
          <span className="chat-partner-status">
            <Users size={14} aria-hidden="true" />
            {groupInfo?.memberCount ?? 0} member{groupInfo?.memberCount !== 1 ? 's' : ''}
          </span>
        ) : otherTyping.length > 0 ? (
          <span className="chat-partner-status typing">
            <Clock size={14} aria-hidden="true" />
            {otherTyping.map(() => partnerName).join(', ')}{' '}
            {otherTyping.length === 1 ? 'is typing…' : 'are typing…'}
          </span>
        ) : partnerIsOnline ? (
          <span className="chat-partner-status online">
            <Circle size={10} fill="currentColor" aria-hidden="true" />
            Online
          </span>
        ) : partnerLastSeenAt ? (
          <span className="chat-partner-status offline">
            <Circle size={10} fill="currentColor" aria-hidden="true" />
            Last seen{' '}
            {new Date(partnerLastSeenAt).toLocaleDateString([], {
              month: 'short',
              day: 'numeric',
            })}
          </span>
        ) : null}
        {meTyping && (
          <span className="chat-partner-status typing-self">You are typing…</span>
        )}
      </div>

      {isGroup && onOpenGroupInfo ? (
        <button type="button" className="chat-group-info" onClick={onOpenGroupInfo} title="Group info">
          <ShieldCheck size={18} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
