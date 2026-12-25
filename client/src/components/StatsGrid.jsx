export function StatsGrid({ stats }) {
  const items = [
    {
      label: 'In progress',
      value: stats.inProgress,
      note: 'Applied or interviewing',
      tone: 'blue',
    },
    {
      label: 'Interviews',
      value: stats.byStatus.interview,
      note: 'Conversations underway',
      tone: 'amber',
    },
    {
      label: 'Offers',
      value: stats.byStatus.offer,
      note: 'Ready to review',
      tone: 'green',
    },
    {
      label: 'Follow-ups due',
      value: stats.followUpsDue,
      note:
        stats.followUpsDue > 0
          ? 'Needs your attention'
          : 'You are all caught up',
      tone: 'coral',
      alert: stats.followUpsDue > 0,
    },
  ];

  return (
    <dl className="stats-grid" aria-label="Application summary">
      {items.map((item) => (
        <div
          key={item.label}
          className={`stat-card stat-card--${item.tone}${item.alert ? ' stat-card--alert' : ''}`}
        >
          <dt>{item.label}</dt>
          <dd>
            <span className="stat-card__value">{item.value}</span>
            <span className="stat-card__note">{item.note}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
