import { STATUSES, STATUS_LABELS } from '../constants.js';
import { STATUS_DOTS } from '../utils/status.js';

export function Hero({ stats, activeStatus, onStatusSelect }) {
  const segments = STATUSES.map((status) => ({
    status,
    count: stats.byStatus[status] || 0,
  })).filter((segment) => segment.count > 0);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__copy">
        <p className="eyebrow">Job search overview</p>
        <h1 id="hero-title">Keep every opportunity moving.</h1>
        <p className="hero__lead">
          See every role you have applied to, what needs a follow-up, and where each
          conversation stands. No more scattered notes or forgotten replies.
        </p>
      </div>

      <div className="hero__pipeline">
        <div className="pipeline__head">
          <span>Your pipeline</span>
          <strong>
            {stats.total} {stats.total === 1 ? 'application' : 'applications'}
          </strong>
        </div>

        {stats.total === 0 ? (
          <p className="pipeline__empty">
            Add your first role to start building a clear view of your job search.
          </p>
        ) : (
          <>
            <div className="pipeline__bar" aria-hidden="true">
              {segments.map((segment) => (
                <span
                  key={segment.status}
                  className={`pipeline__segment pipeline__segment--${segment.status}`}
                  style={{ flexGrow: segment.count }}
                />
              ))}
            </div>

            <ul className="pipeline__legend" aria-label="Filter applications by status">
              {segments.map((segment) => {
                const label = STATUS_LABELS[segment.status];
                const isActive = activeStatus === segment.status;

                return (
                  <li key={segment.status}>
                    <button
                      type="button"
                      className="pipeline__legend-btn"
                      aria-pressed={isActive}
                      title={
                        isActive
                          ? 'Show all statuses'
                          : `Show only ${label.toLowerCase()} applications`
                      }
                      onClick={() => onStatusSelect(segment.status)}
                    >
                      <span
                        className={`dot ${STATUS_DOTS[segment.status]}`}
                        aria-hidden="true"
                      />
                      {label}
                      <span className="pipeline__count">{segment.count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
