import {
  ACTIVE_STATUSES,
  STATUS_LABELS,
  WORK_MODE_LABELS,
} from '../constants.js';
import {
  formatDate,
  getAvatarTone,
  getFollowUpInfo,
  getHostname,
  getInitials,
} from '../utils/format.js';
import {
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  ExternalLinkIcon,
  MapPinIcon,
  PencilIcon,
  RotateIcon,
  TrashIcon,
} from './Icons.jsx';

export function ApplicationCard({
  application,
  onEdit,
  onDelete,
  onToggleFollowUp,
  isFollowUpPending,
}) {
  const {
    _id,
    company,
    role,
    location,
    workMode,
    status,
    appliedDate,
    followUpDate,
    followUpDone,
    jobUrl,
    notes,
  } = application;

  const isActive = ACTIVE_STATUSES.includes(status);
  const canToggleFollowUp = Boolean(followUpDate) && isActive;
  const followUp = getFollowUpInfo(followUpDate, { done: followUpDone, isActive });
  const avatarTone = getAvatarTone(company);
  const titleId = `application-title-${_id}`;
  const workModeLabel = WORK_MODE_LABELS[workMode] || workMode;
  // Avoid showing "Remote · Remote" when the location and work mode match.
  const showLocation =
    Boolean(location) && location.trim().toLowerCase() !== workModeLabel.toLowerCase();

  return (
    <li>
      <article className="application-card" aria-labelledby={titleId}>
        <div className={`avatar avatar--${avatarTone}`} aria-hidden="true">
          {getInitials(company)}
        </div>

        <div className="application-card__body">
          <div className="application-card__head">
            <div className="application-card__title-group">
              <h3 id={titleId} className="application-card__title">
                {role}
              </h3>
              <p className="application-card__company">{company}</p>
            </div>

            <div className="application-card__side">
              <span className={`status-badge status-badge--${status}`}>
                <span className="status-badge__dot" aria-hidden="true" />
                {STATUS_LABELS[status] || status}
              </span>

              <div className="application-card__actions">
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Edit ${role} at ${company}`}
                  title="Edit"
                  onClick={() => onEdit(application)}
                >
                  <PencilIcon size={17} />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger"
                  aria-label={`Delete ${role} at ${company}`}
                  title="Delete"
                  onClick={() => onDelete(application)}
                >
                  <TrashIcon size={17} />
                </button>
              </div>
            </div>
          </div>

          <ul className="meta-list" aria-label="Application details">
            {showLocation && (
              <li>
                <MapPinIcon size={15} />
                {location}
              </li>
            )}
            <li>{workModeLabel}</li>
            <li>
              <CalendarIcon size={15} />
              Applied {formatDate(appliedDate)}
            </li>
            {jobUrl && (
              <li>
                <a
                  className="meta-link"
                  href={jobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={jobUrl}
                  aria-label={`View job post at ${getHostname(jobUrl)} (opens in a new tab)`}
                >
                  {getHostname(jobUrl)}
                  <ExternalLinkIcon size={13} />
                </a>
              </li>
            )}
          </ul>

          {notes && <p className="application-card__notes">{notes}</p>}

          {followUp && (
            <div className="application-card__footer">
              <div className="followup-group">
                <span className={`followup-pill followup-pill--${followUp.tone}`}>
                  <ClockIcon size={14} />
                  {followUp.label}
                </span>

                {canToggleFollowUp && (
                  <button
                    type="button"
                    className="text-btn"
                    onClick={() => onToggleFollowUp(application)}
                    disabled={isFollowUpPending}
                    aria-label={
                      followUpDone
                        ? `Reopen follow-up for ${company}`
                        : `Mark follow-up for ${company} as done`
                    }
                  >
                    {isFollowUpPending ? (
                      'Saving…'
                    ) : followUpDone ? (
                      <>
                        <RotateIcon size={14} />
                        Undo
                      </>
                    ) : (
                      <>
                        <CheckIcon size={14} />
                        Mark as done
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </article>
    </li>
  );
}
