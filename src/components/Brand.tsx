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
          <rect width="32" height="32" rx="9" fill="currentColor" />
          <path
            d="M9 21.5V14.25C9 12.455 10.455 11 12.25 11H17.5V14.25H12.25V17.5H21V21.5H9Z"
            fill="var(--brand-mark-cut, #ffffff)"
          />
          <circle cx="21" cy="11" r="3" fill="#e9a23b" />
        </svg>
      </span>
      <span className="brand-copy">
        <span className="brand-name">Reconcile</span>
        <span className="brand-tag">ACCA practice</span>
      </span>
    </Link>
  );
}
