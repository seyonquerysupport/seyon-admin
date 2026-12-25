export const STATUS_OPTIONS = ['New', 'In Review', 'Contacted', 'Proposal Sent', 'Archived'];
export const ENGAGEMENT_OPTIONS = ['Project-Based', 'Ongoing Outsourcing', 'Subcontracting Partnership', 'Not Sure Yet'];

export function getStatusClasses(status) {
  switch (status) {
    case 'New':
      return 'bg-light-primary/10 text-light-primary border border-light-primary/25 dark:bg-dark-primary/15 dark:text-dark-primary dark:border-dark-primary/30';
    case 'In Review':
      return 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container';
    case 'Contacted':
      return 'bg-light-surface-variant text-light-on-surface-variant dark:bg-dark-surface-variant dark:text-dark-on-surface-variant';
    case 'Proposal Sent':
      return 'bg-brand-forest text-light-on-primary';
    default:
      return 'bg-light-surface-container-high text-light-on-surface-variant dark:bg-dark-surface-container-high dark:text-dark-on-surface-variant';
  }
}

export function formatDateTime(iso) {
  if (!iso) return 'Not specified';
  const text = new Date(iso).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${text} IST`;
}

export function formatDate(ymd) {
  if (!ymd) return 'Not specified';
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-IN', {
    timeZone: 'UTC',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}