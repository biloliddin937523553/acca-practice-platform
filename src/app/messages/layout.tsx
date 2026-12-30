'use client';

import { usePathname } from 'next/navigation';
import { useProgress } from '@/components/ProgressProvider';
import { MessagesSidebar } from '@/components/MessagesSidebar';

export default function MessagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useProgress();
  const currentUserId = user?.id ?? '';
  const pathname = usePathname();
  const inConversation = pathname.startsWith('/messages/') && pathname.split('/').length >= 3;

  return (
    <div className="messages-layout">
      <aside
        className={`messages-sidebar${inConversation ? ' sidebar-hidden' : ''}`}
      >
        <MessagesSidebar
          currentUserId={currentUserId}
          onStartChat={() => {}}
        />
      </aside>
      <section className="messages-main">
        {children}
      </section>
    </div>
  );
}
