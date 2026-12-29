'use client';

import { usePathname } from 'next/navigation';
import { useProgress } from '@/components/ProgressProvider';
import { UserDirectory } from '@/components/UserDirectory';
import { ConversationsList } from '@/components/ConversationsList';
import { ArrowLeft } from 'lucide-react';

export default function MessagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useProgress();
  const currentUserId = user?.id ?? '';
  const pathname = usePathname();
  const inConversation = pathname.startsWith('/messages/') && pathname.split('/').length > 3;

  return (
    <div className="messages-layout">
      {!inConversation ? (
        <>
          <aside className="messages-sidebar">
            <UserDirectory
              currentUserId={currentUserId}
              onStartChat={() => {}}
            />
            <ConversationsList currentUserId={currentUserId} />
          </aside>
        </>
      ) : null}
      <section className="messages-main">
        {inConversation && (
          <button
            type="button"
            className="messages-back"
            onClick={() => window.history.back()}
            aria-label="Back to conversations"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Back to conversations</span>
          </button>
        )}
        {children}
      </section>
    </div>
  );
}
