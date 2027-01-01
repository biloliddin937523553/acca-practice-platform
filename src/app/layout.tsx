import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './globals.css';
import './session.css';
import { AppShell } from '@/components/AppShell';
import { ProgressProvider } from '@/components/ProgressProvider';
import { StudyDataProvider } from '@/components/StudyDataProvider';
import { ThemeProvider } from '@/components/ThemeProvider';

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
      <script
        id="theme-init"
        dangerouslySetInnerHTML={{
          __html: `
            (function(){
              var key = 'reconcile-theme';
              var saved = localStorage.getItem(key);
              var theme = saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system';
              var root = document.documentElement;
              var isDark;
              if (theme === 'dark') {
                isDark = true;
              } else if (theme === 'light') {
                isDark = false;
              } else {
                isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
              }
              if (isDark) {
                root.classList.add('dark');
              }
            })();
          `,
        }}
      />
      <body>
        <ThemeProvider>
          <ProgressProvider>
            <StudyDataProvider>
              <AppShell>{children}</AppShell>
            </StudyDataProvider>
          </ProgressProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
