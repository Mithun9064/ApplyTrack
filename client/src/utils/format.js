const pad = (value) => String(value).padStart(2, '0');

/** Today's date in the browser's local calendar, as YYYY-MM-DD. */
export function todayLocal() {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Convert YYYY-MM-DD to a local Date at the start of that day. */
function parseDateOnly(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatDate(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parseDateOnly(value));
}

/**
 * Describe a follow-up date for a card. Closed applications get a neutral
 * label, while active ones show how urgent the follow-up is.
 */
export function getFollowUpInfo(value, { done = false, isActive = true } = {}) {
  if (!value) return null;

  if (done) {
    return { label: 'Follow-up done', tone: 'done', isDone: true };
  }

  if (!isActive) {
    return { label: `Follow-up: ${formatDate(value)}`, tone: 'neutral', isDone: false };
  }

  const due = parseDateOnly(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days = Math.round((due.getTime() - today.getTime()) / 86400000);

  if (days < 0) {
    const count = Math.abs(days);
    return {
      label: `Overdue by ${count} ${count === 1 ? 'day' : 'days'}`,
      tone: 'overdue',
      isDone: false,
    };
  }

  if (days === 0) {
    return { label: 'Due today', tone: 'today', isDone: false };
  }

  return {
    label: days === 1 ? 'Due tomorrow' : `Due in ${days} days`,
    tone: 'upcoming',
    isDone: false,
  };
}

export function getInitials(company) {
  const words = company.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function getAvatarTone(company) {
  let sum = 0;
  for (const character of company) sum += character.charCodeAt(0);
  return sum % 5;
}

export function getHostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
