'use client';

import { useCallback, useRef, useState } from 'react';
import { ConfirmDialog, type ConfirmOptions } from './ConfirmDialog';

export interface ConfirmState extends ConfirmOptions {
  id: string;
  inputValue: string;
}

export function useConfirm() {
  const [state, setState] = useState<ConfirmState | null>(null);
  const [inputValue, setInputValue] = useState('');
  const resolverRef = useRef<((value: string | null) => void) | null>(null);

  const confirm = useCallback(
    (options: ConfirmOptions): Promise<string | null> => {
      return new Promise((resolve) => {
        resolverRef.current = resolve;
        setInputValue(options.input?.value ?? '');
        setState({ id: options.id ?? String(Date.now() + Math.random()), ...options, inputValue: options.input?.value ?? '' });
      });
    },
    [],
  );

  const cancel = useCallback(() => {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    setState(null);
    setInputValue('');
    resolve?.(null);
  }, []);

  const submit = useCallback(
    (value: string) => {
      const resolve = resolverRef.current;
      resolverRef.current = null;
      setState(null);
      setInputValue('');
      resolve?.(value);
    },
    [],
  );

  const dialog = state ? (
    <ConfirmDialog
      key={state.id}
      open
      title={state.title}
      message={state.message}
      input={state.input}
      destructive={state.destructive}
      confirmLabel={state.confirmLabel}
      cancelLabel={state.cancelLabel}
      inputValue={inputValue}
      onInputChange={setInputValue}
      onCancel={cancel}
      onConfirm={submit}
    />
  ) : null;

  return { confirm, cancel, dialog };
}
