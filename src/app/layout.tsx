import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { AppShell } from '@/components/AppShell';
import { ProgressProvider } from '@/components/ProgressProvider';

export const metadata: Metadata = {
  title: 'Reconcile · ACCA FR and TX-UK practice',
  description:
    'Original ACCA Financial Reporting and Taxation UK practice questions, timed mock exams, a missed-question review list and score history.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0f5f57',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ProgressProvider>
          <AppShell>{children}</AppShell>
        </ProgressProvider>
      </body>
    </html>
  );
}
