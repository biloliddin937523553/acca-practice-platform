'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface JumpToBottomProps {
  atBottom: boolean;
  onJump: () => void;
  visible: boolean;
}

export function JumpToBottom({ atBottom, onJump, visible }: JumpToBottomProps) {
  const [hovered, setHovered] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!atBottom && visible) {
      timerRef.current = setTimeout(() => {
        // auto-hide after 3s at bottom
      }, 3000);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [atBottom, visible]);

  if (!visible) return null;

  return (
    <button
      type="button"
      className={`jump-to-bottom ${hovered ? 'hovered' : ''} ${atBottom ? 'at-bottom' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onJump}
      title={atBottom ? 'New messages' : 'Jump to bottom'}
      aria-label={atBottom ? 'New messages' : 'Jump to bottom'}
    >
      <ChevronDown size={18} aria-hidden="true" />
    </button>
  );
}
