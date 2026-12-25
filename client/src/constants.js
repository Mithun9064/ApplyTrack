export const STATUSES = ['applied', 'interview', 'offer', 'rejected', 'withdrawn'];

export const STATUS_LABELS = {
  applied: 'Applied',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
};

export const WORK_MODES = ['onsite', 'hybrid', 'remote'];

export const WORK_MODE_LABELS = {
  onsite: 'On-site',
  hybrid: 'Hybrid',
  remote: 'Remote',
};

export const ACTIVE_STATUSES = ['applied', 'interview'];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'company', label: 'Company A–Z' },
];

export const DEFAULT_FILTERS = Object.freeze({
  search: '',
  status: 'all',
  workMode: 'all',
  sort: 'newest',
});

export const EMPTY_STATS = Object.freeze({
  total: 0,
  inProgress: 0,
  followUpsDue: 0,
  byStatus: Object.freeze({
    applied: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
    withdrawn: 0,
  }),
});
