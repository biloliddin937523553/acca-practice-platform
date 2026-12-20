'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { Clock3, HardDrive, X } from 'lucide-react';

const HIDDEN_KEY = 'reconcile-fr-local-banner-hidden-v1';

const listeners = new Set<() => void>();

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function readHidden(): boolean {
  try {
    return window.localStorage.getItem(HIDDEN_KEY) === '1';
  } catch {
    return false;
  }
}

interface LocalModeBannerProps {
  supabaseEnabled: boolean;
  variant?: 'practice' | 'dashboard';
}

/**
 * Local-mode banner. It fits on one line on mobile and stays hidden after the
 * learner dismisses it, so the page top stays clear.
 */
export function LocalModeBanner({ supabaseEnabled, variant = 'practice' }: LocalModeBannerProps) {
  const hidden = useSyncExternalStore(subscribe, readHidden, () => false);

  if (hidden) return null;

  const dismiss = () => {
    try {
      window.localStorage.setItem(HIDDEN_KEY, '1');
    } catch {
      // Ignore storage errors.
    }
    for (const listener of listeners) listener();
  };

  const message =
    variant === 'dashboard'
      ? supabaseEnabled
        ? 'Local mode: progress is saved in this browser only.'
        : 'Local mode is on. Progress is saved in this browser only.'
      : 'Local mode: progress is saved in this browser only.';

  return (
    <div className="banner banner-info local-banner" role="status">
      {variant === 'dashboard' ? (
        <HardDrive size={18} aria-hidden="true" />
      ) : (
        <Clock3 size={18} aria-hidden="true" />
      )}
      <span className="local-banner-text">{message}</span>
      {supabaseEnabled ? (
        <Link href="/login" className="local-banner-link">
          Sign in
        </Link>
      ) : (
        <Link href="/login" className="local-banner-link">
          Account setup
        </Link>
      )}
      <button
        type="button"
        className="local-banner-close"
        onClick={dismiss}
        aria-label="Hide this notice"
      >
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
}
