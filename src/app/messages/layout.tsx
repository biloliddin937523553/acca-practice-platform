'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useProgress } from '@/components/ProgressProvider';
import { MessagesSidebar } from '@/components/MessagesSidebar';

export default function MessagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useProgress();
  const currentUserId = user?.id ?? '';
  const router = useRouter();
  const pathname = usePathname();
  const inConversation = pathname.startsWith('/messages/') && pathname.split('/').length >= 3;

  const onStartChat = (conversationId: string) => {
    void router.push(`/messages/${conversationId}`);
  };

  return (
    <div className="messages-layout">
      <aside
        className={`messages-sidebar-root${inConversation ? ' sidebar-hidden' : ''}`}
      >
        <MessagesSidebar
          currentUserId={currentUserId}
          onStartChat={onStartChat}
        />
      </aside>
      <section className="messages-main">
        {children}
      </section>
    </div>
  );
}
