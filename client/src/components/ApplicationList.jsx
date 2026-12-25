import { ApplicationCard } from './ApplicationCard.jsx';

export function ApplicationList({
  applications,
  onEdit,
  onDelete,
  onToggleFollowUp,
  pendingFollowUpId,
}) {
  return (
    <ul className="application-list">
      {applications.map((application) => (
        <ApplicationCard
          key={application._id}
          application={application}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleFollowUp={onToggleFollowUp}
          isFollowUpPending={pendingFollowUpId === application._id}
        />
      ))}
    </ul>
  );
}
