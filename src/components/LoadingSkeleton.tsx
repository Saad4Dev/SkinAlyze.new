export default function LoadingSkeleton({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <div
      className={compact ? "loading-skeleton compact" : "loading-skeleton"}
      role="status"
      aria-label={
        compact ? "Preparing your guidance" : "Loading your saved workspace"
      }
    >
      <span className="sr-only">
        {compact ? "Preparing your guidance…" : "Loading your saved records…"}
      </span>
      <div className="skeleton-heading" aria-hidden="true" />
      <div className="skeleton-grid" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <i />
            <span />
            <span />
          </div>
        ))}
      </div>
      {!compact && <div className="skeleton-feature" aria-hidden="true" />}
    </div>
  );
}
