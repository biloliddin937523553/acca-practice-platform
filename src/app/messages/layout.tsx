'use client';

import { useProgress } from '@/components/ProgressProvider';
import { UserDirectory } from '@/components/UserDirectory';
import { ConversationsList } from '@/components/ConversationsList';

export default function MessagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useProgress();
  const currentUserId = user?.id ?? '';

  return (
    <div className="messages-layout">
      <aside className="messages-sidebar">
        <UserDirectory
          currentUserId={currentUserId}
          onStartChat={() => {}}
        />
        <ConversationsList currentUserId={currentUserId} />
      </aside>
      <section className="messages-main">{children}</section>
    </div>
  );
}
