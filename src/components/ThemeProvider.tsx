'use client';

import { useEffect, useRef, useState } from 'react';

type Theme = 'light' | 'dark' | 'system';

const THEME_KEY = 'reconcile-theme';
const THEME_CHANGE_EVENT = 'reconcile-theme-change';

function getSavedTheme(): Theme {
  if (typeof localStorage === 'undefined') return 'system';
  const saved = localStorage.getItem(THEME_KEY) as Theme | null;
  if (saved && ['light', 'dark', 'system'].includes(saved)) return saved;
  return 'system';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getSavedTheme);
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
  }, []);

  // Apply theme to document element
  useEffect(() => {
    if (!mountedRef.current) return;

    const root = document.documentElement;
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = theme === 'dark' || (theme === 'system' && systemDark);

    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Listen for system preference changes
  useEffect(() => {
    if (!mountedRef.current || theme !== 'system') return;

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      const root = document.documentElement;
      const systemDark = media.matches;
      if (systemDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, [theme]);

  // Listen for theme changes from other tabs (e.g. Settings page)
  useEffect(() => {
    const handler = (event: Event) => {
      const customEvent = event as CustomEvent<Theme>;
      if (customEvent.detail && ['light', 'dark', 'system'].includes(customEvent.detail)) {
        setTheme(customEvent.detail);
      }
    };
    window.addEventListener(THEME_CHANGE_EVENT, handler as EventListener);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, handler as EventListener);
  }, []);

  // Expose setter via window so Settings can call it without React context
  useEffect(() => {
    const setThemeExternally = (t: Theme) => {
      setTheme(t);
      localStorage.setItem(THEME_KEY, t);
      window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: t }));
    };
    (window as unknown as { __reconcileSetTheme?: (t: Theme) => void }).__reconcileSetTheme =
      setThemeExternally;
    return () => {
      delete (window as unknown as { __reconcileSetTheme?: (t: Theme) => void }).__reconcileSetTheme;
    };
  }, []);

  return <>{children}</>;
}
