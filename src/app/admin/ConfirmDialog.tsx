'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { ShieldAlert, XCircle } from 'lucide-react';

export interface ConfirmOptions {
  id?: string;
  title: string;
  message?: ReactNode;
  input?: {
    label: string;
    value?: string;
    placeholder?: string;
    multiline?: boolean;
    maxLength?: number;
    rows?: number;
    hint?: string;
  };
  destructive?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
}

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message?: ReactNode;
  input?: ConfirmOptions['input'];
  destructive?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
  inputValue: string;
  onInputChange: (value: string) => void;
  onCancel: () => void;
  onConfirm: (value: string) => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  input,
  destructive,
  confirmLabel,
  cancelLabel,
  inputValue,
  onInputChange,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLElement | null>(null);
  const lastRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const container = containerRef.current;
    const focusables = container
      ? container.querySelectorAll<HTMLElement>('button, [href], input, select, textarea')
      : [];
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    firstRef.current = first ?? null;
    lastRef.current = last ?? null;

    const initial = input && first ? first : last;
    initial?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onCancel();
        return;
      }
      if (event.key !== 'Tab') return;
      if (!firstRef.current || !lastRef.current) return;
      const active = document.activeElement as HTMLElement | null;
      if (event.shiftKey && active === firstRef.current) {
        event.preventDefault();
        lastRef.current?.focus();
      } else if (!event.shiftKey && active === lastRef.current) {
        event.preventDefault();
        firstRef.current?.focus();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, input, onCancel]);

  if (!open) return null;

  return (
    <>
      <div
        className="admin-dialog-backdrop"
        onClick={onCancel}
        aria-hidden="true"
      />
      <div
        ref={containerRef}
        className="admin-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="admin-dialog-head">
          {destructive ? (
            <span className="admin-dialog-icon admin-dialog-icon--danger" aria-hidden="true">
              <span style={{ display: 'inline-block', width: 18, height: 18, borderRadius: '50%', background: '#ef4444' }} />
            </span>
          ) : (
            <span className="admin-dialog-icon" aria-hidden="true">
              <ShieldAlert size={18} />
            </span>
          )}
          <h2 id="admin-dialog-title" className="admin-dialog-title">
            {title}
          </h2>
          <button type="button" className="admin-dialog-close" onClick={onCancel} aria-label="Close">
            <XCircle size={18} />
          </button>
        </div>

        {message ? <p className="admin-dialog-message">{message}</p> : null}

        {input ? (
          <div className="admin-dialog-input">
            <label className="admin-dialog-input-label">{input.label}</label>
            {input.multiline ? (
              <textarea
                className="input admin-dialog-textarea"
                value={inputValue}
                onChange={(event) => onInputChange(event.target.value)}
                placeholder={input.placeholder}
                maxLength={input.maxLength}
                rows={input.rows ?? 3}
              />
            ) : (
              <input
                className="input"
                type="text"
                value={inputValue}
                onChange={(event) => onInputChange(event.target.value)}
                placeholder={input.placeholder}
                maxLength={input.maxLength}
              />
            )}
            {input.hint ? <p className="admin-dialog-hint">{input.hint}</p> : null}
          </div>
        ) : null}

        <div className="admin-dialog-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            {cancelLabel ?? 'Cancel'}
          </button>
          <button
            type="button"
            className={`btn ${destructive ? 'btn-dark' : 'btn-primary'} ${input ? '' : ''}`}
            onClick={() => onConfirm(inputValue)}
          >
            {confirmLabel ?? 'Confirm'}
          </button>
        </div>
      </div>
    </>
  );
}
