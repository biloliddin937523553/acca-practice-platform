'use client';

import type { ButtonHTMLAttributes, AnchorHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'dark' | 'light' | 'hero-ghost';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  variant?: Variant;
  size?: Size;
  href?: string;
  className?: string;
  disabled?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  href,
  className,
  disabled,
  ...rest
}: ButtonProps &
  Partial<ButtonHTMLAttributes<HTMLButtonElement>> &
  Partial<AnchorHTMLAttributes<HTMLAnchorElement>>) {
  const classNames = [
    'btn',
    `btn-${variant}`,
    `btn-${size}`,
    disabled ? 'btn-disabled' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const common: Record<string, unknown> = { ...rest };

  if (href) {
    const anchorProps = { ...common };
    delete (anchorProps as Record<string, unknown>).disabled;
    return (
      <a
        href={href}
        className={classNames}
        {...anchorProps}
      />
    );
  }

  return <button type="button" disabled={disabled} className={classNames} {...common} />;
}
