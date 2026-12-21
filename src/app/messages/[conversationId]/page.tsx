'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { useProgress } from '@/components/ProgressProvider';
import { ChatWindow } from '@/components/ChatWindow';
import { getConversationPartner } from '@/lib/messaging';

export default function ConversationPage() {
  const params = useParams<{ conversationId: string }>();
  const conversationId = Array.isArray(params.conversationId)
    ? params.conversationId[0]
    : params.conversationId;
  const { ready, supabaseEnabled, user } = useProgress();
  const [partnerName, setPartnerName] = useState('');
  const [partnerAvatarUrl, setPartnerAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || !supabaseEnabled || !user || !conversationId) return;
    void (async () => {
      try {
        const partner = await getConversationPartner(conversationId, user.id);
        if (partner?.name) setPartnerName(partner.name);
        setPartnerAvatarUrl(partner?.avatarUrl ?? null);
      } catch {
        // Fall back to default name/avatar if lookup fails
      }
    })();
  }, [ready, supabaseEnabled, user, conversationId]);

  if (!ready) return <LoadingState label="Loading conversation…" />;
  if (!supabaseEnabled || !user) {
    return (
      <div className="messages-main">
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

  return (
    <div className="messages-main">
      <div className="page-head">
        <div>
          <Link href="/messages" className="chat-back-link">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to messages</span>
          </Link>
        </div>
      </div>
      <ChatWindow
        conversationId={conversationId ?? ''}
        partnerName={partnerName || 'Contact'}
        partnerAvatarUrl={partnerAvatarUrl}
      />
    </div>
  );
}
