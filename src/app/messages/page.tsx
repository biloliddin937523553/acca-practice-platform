'use client';

import { LoadingState } from '@/components/LoadingState';
import { useProgress } from '@/components/ProgressProvider';
import { UserDirectory } from '@/components/UserDirectory';
import { ConversationsList } from '@/components/ConversationsList';
import { PaperTabs } from '@/components/PaperTabs';

export default function MessagesPage() {
  const { ready, supabaseEnabled, user, displayName } = useProgress();

  if (!ready) return <LoadingState label="Loading conversations…" />;
  if (!supabaseEnabled || !user) {
    return (
      <div>
        <PaperTabs currentPaperId="FR" basePath="/messages" />
        <div className="page-head">
          <div>
            <p className="eyebrow">Direct Messages</p>
            <h1 className="page-title">Messages</h1>
            <p className="page-subtitle">
              Sign in to send and receive direct messages with other users.
            </p>
          </div>
        </div>
        <div className="card empty-state">
          <span className="empty-icon">
            <span className="avatar" aria-hidden="true">{displayName.charAt(0).toUpperCase()}</span>
          </span>
          <h2>Messages need Supabase accounts</h2>
          <p>
            Connect Supabase and sign in to start direct conversations with classmates.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="messages-layout">
      <PaperTabs currentPaperId="FR" basePath="/messages" />

      <div className="page-head">
        <div>
          <p className="eyebrow">Direct Messages</p>
          <h1 className="page-title">Messages</h1>
          <p className="page-subtitle">
            Start a direct conversation with any user. Your conversations appear here.
          </p>
        </div>
      </div>

      <div className="messages-grid">
        <aside className="messages-sidebar">
          <UserDirectory
            currentUserId={user.id}
            onStartChat={() => {}}
          />
        </aside>

        <section className="messages-main">
          <ConversationsList
            currentUserId={user.id}
            onSelectConversation={(conversationId) => {
              if (typeof window !== 'undefined') {
                window.location.pathname = `/messages/${conversationId}`;
              }
            }}
          />
        </section>
      </div>
    </div>
  );
}
