'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { LoadingState } from '@/components/LoadingState';
import { useProgress } from '@/components/ProgressProvider';
import { ChatWindow } from '@/components/ChatWindow';
import { getConversationPartner, getGroupInfo } from '@/lib/messaging';
import type { GroupInfo } from '@/types';

export default function ConversationPage() {
  const params = useParams<{ conversationId: string }>();
  const conversationId = Array.isArray(params.conversationId)
    ? params.conversationId[0]
    : params.conversationId;
  const { ready, supabaseEnabled, user } = useProgress();
  const [partnerName, setPartnerName] = useState<string | null>(null);
  const [partnerAvatarUrl, setPartnerAvatarUrl] = useState<string | null>(null);
  const [partnerId, setPartnerId] = useState<string | null>(null);
  const [partnerLastSeenAt, setPartnerLastSeenAt] = useState<string | null>(null);
  const [conversationType, setConversationType] = useState<'direct' | 'group'>('direct');
  const [groupInfo, setGroupInfo] = useState<GroupInfo | null>(null);
  const [typeLoaded, setTypeLoaded] = useState(false);

  useEffect(() => {
    if (!ready || !supabaseEnabled || !user || !conversationId) return;
    void (async () => {
      try {
        const gi = await getGroupInfo(conversationId);
        if (gi) {
          setConversationType('group');
          setGroupInfo(gi);
          setTypeLoaded(true);
          return;
        }
      } catch {
        // Not a group conversation, fall through to direct
      }

      try {
        const partner = await getConversationPartner(conversationId, user.id);
        if (partner?.name) setPartnerName(partner.name);
        setPartnerAvatarUrl(partner?.avatarUrl ?? null);
        setPartnerId(partner?.userId ?? null);
        setPartnerLastSeenAt(partner?.lastSeenAt ?? null);
        setConversationType('direct');
        setTypeLoaded(true);
      } catch {
        setPartnerName('Contact');
        setConversationType('direct');
        setTypeLoaded(true);
      }
    })();
  }, [ready, supabaseEnabled, user, conversationId]);

  if (!ready) return <LoadingState label="Loading conversation…" />;
  if (!supabaseEnabled || !user) {
    return (
      <div className="messages-main-content">
        <div className="card empty-state">
          <span className="empty-icon">
            <svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </span>
          <h2>Messages need Supabase accounts</h2>
          <p>Sign in to send and receive direct messages.</p>
        </div>
      </div>
    );
  }

  if (!typeLoaded) return <LoadingState label="Loading conversation…" />;

  return (
    <div className="messages-main-content">
      <div className="page-head">
        <div>
          <Link href="/messages" className="chat-back-link">
            <span>Back to messages</span>
          </Link>
        </div>
      </div>
      <ChatWindow
        conversationId={conversationId ?? ''}
        type={conversationType}
        partnerName={partnerName ?? 'Contact'}
        partnerAvatarUrl={partnerAvatarUrl}
        partnerId={partnerId ?? ''}
        partnerLastSeenAt={partnerLastSeenAt}
        groupInfo={groupInfo}
        myUserId={user.id}
      />
    </div>
  );
}
