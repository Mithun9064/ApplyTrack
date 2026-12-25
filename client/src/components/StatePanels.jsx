import {
  AlertIcon,
  InboxIcon,
  PlusIcon,
  RotateIcon,
} from './Icons.jsx';

export function ListSkeleton() {
  return (
    <div className="skeleton-list" role="status" aria-live="polite">
      <span className="sr-only">Loading applications…</span>
      {[0, 1, 2].map((item) => (
        <div className="skeleton-card" key={item} aria-hidden="true">
          <div className="skeleton skeleton--avatar" />
          <div className="skeleton-lines">
            <div className="skeleton skeleton--title" />
            <div className="skeleton skeleton--text" />
            <div className="skeleton skeleton--short" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="error-state" role="alert">
      <div className="error-state__icon">
        <AlertIcon size={24} />
      </div>
      <h3>Could not load your applications</h3>
      <p>{message}</p>
      <button type="button" className="btn btn--ghost" onClick={onRetry}>
        <RotateIcon size={16} />
        Try again
      </button>
    </div>
  );
}

export function EmptyState({ hasAnyApplications, onAdd, onClearFilters }) {
  if (hasAnyApplications) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon">
          <InboxIcon size={24} />
        </div>
        <h3>No matching applications</h3>
        <p>
          Try a different search, status or work mode. Your saved applications are
          still here.
        </p>
        <button type="button" className="btn btn--ghost" onClick={onClearFilters}>
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <InboxIcon size={24} />
      </div>
      <h3>Your tracker is ready</h3>
      <p>
        Add the first role you applied to. ApplyTrack will keep the details and
        follow-ups together, so nothing slips through.
      </p>
      <button type="button" className="btn btn--primary" onClick={onAdd}>
        <PlusIcon size={17} />
        Add your first application
      </button>
    </div>
  );
}
