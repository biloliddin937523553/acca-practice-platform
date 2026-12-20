export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="loading-skeleton" role="status" aria-live="polite">
      <span className="skeleton skeleton-line skeleton-short" />
      <span className="skeleton skeleton-line skeleton-title" />
      <span className="skeleton skeleton-line" />
      <div className="skeleton-grid" aria-hidden="true">
        <span className="skeleton skeleton-block" />
        <span className="skeleton skeleton-block" />
        <span className="skeleton skeleton-block" />
        <span className="skeleton skeleton-block" />
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
