'use client';

import { useEffect, useState } from 'react';
import { getSupabaseClient } from '@/lib/supabase/client';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

// Small module-level cache so avatars in long lists do not refetch on every render.
const avatarCache = new Map<string, string | null>();

export interface ProfileAvatarProps {
  userId?: string | null;
  displayName?: string | null;
  avatarUrl?: string | null;
  size?: number;
  className?: string;
}

export function ProfileAvatar({
  userId,
  displayName,
  avatarUrl,
  size = 40,
  className = '',
}: ProfileAvatarProps) {
  const [resolved, setResolved] = useState<string | null>(avatarUrl ?? null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (avatarUrl) {
        setResolved(avatarUrl);
        return;
      }
      if (!userId) {
        setResolved(null);
        return;
      }
      if (avatarCache.has(userId)) {
        setResolved(avatarCache.get(userId) ?? null);
        return;
      }

      let cancelled = false;
      const supabase = getSupabaseClient();
      if (!supabase) {
        setResolved(null);
        return;
      }

      const innerTimer = window.setTimeout(async () => {
        if (cancelled) return;
        const { data } = await supabase
          .from('profiles')
          .select('avatar_url')
          .eq('id', userId)
          .maybeSingle();
        const url = (data as { avatar_url?: string | null } | null)?.avatar_url ?? null;
        avatarCache.set(userId, url);
        if (!cancelled) setResolved(url);
      }, 0);

      return () => {
        cancelled = true;
        window.clearTimeout(innerTimer);
      };
    }, 0);

    return () => window.clearTimeout(timer);
  }, [avatarUrl, userId]);

  const name = displayName?.trim() || 'Student';

  if (resolved) {
    return (
      <img
        src={resolved}
        alt={name}
        className={`profile-avatar ${className}`}
        width={size}
        height={size}
        loading="lazy"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      className={`profile-avatar profile-avatar-fallback ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
