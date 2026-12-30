import Link from 'next/link';

interface BrandProps {
  light?: boolean;
  href?: string;
}

export function Brand({ light = false, href = '/' }: BrandProps) {
  return (
    <Link href={href} className={`brand ${light ? 'brand-light' : ''}`} aria-label="Reconcile home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="32" height="32" fill="none">
          <rect width="32" height="32" rx="7" fill="currentColor" />
          <path
            d="M9 21.5V14.5C9 12.8 10.3 11.2 12 11.2H18.5V14.5H12V18H20V21.5H9Z"
            fill="var(--brand-mark-cut, #ffffff)"
          />
          <circle cx="20" cy="10.5" r="2.5" fill="#e9a23b" />
        </svg>
      </span>
      <span className="brand-copy">
        <span className="brand-name">Reconcile</span>
        <span className="brand-tag">ACCA practice</span>
      </span>
    </Link>
  );
}
