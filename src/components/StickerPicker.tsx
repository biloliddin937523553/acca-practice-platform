'use client';

import { memo, useCallback } from 'react';
import { X } from 'lucide-react';
import type { Sticker } from '@/types';

interface StickerPickerProps {
  stickers: Sticker[];
  onStickerSelect: (sticker: Sticker) => void;
  open: boolean;
  onClose: () => void;
}

const StickerItem = memo(
  ({ sticker, onClick }: { sticker: Sticker; onClick: () => void }) => (
    <button
      type="button"
      className="sticker-item"
      aria-label={`Sticker ${sticker.emoji}`}
      onClick={onClick}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- inline SVG data URIs, not remote images */}
      <img src={sticker.fileUrl} alt={sticker.emoji} className="sticker-img" loading="lazy" />
      <span className="sticker-emoji">{sticker.emoji}</span>
    </button>
  ),
);

StickerItem.displayName = 'StickerItem';

export function StickerPicker({
  stickers,
  onStickerSelect,
  open,
  onClose,
}: StickerPickerProps) {
  const handleSelect = useCallback(
    (sticker: Sticker) => {
      onStickerSelect(sticker);
      onClose();
    },
    [onStickerSelect, onClose],
  );

  if (!open) return null;

  return (
    <div className="sticker-picker" role="dialog" aria-modal="true" aria-label="Stickers">
      <div className="sticker-picker-header">
        <span className="sticker-picker-title">Stickers</span>
        <button type="button" className="sticker-picker-close" onClick={onClose}>
          <X size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="sticker-picker-grid">
        {stickers.map((s) => (
          <StickerItem key={s.id} sticker={s} onClick={() => handleSelect(s)} />
        ))}
      </div>
    </div>
  );
}
