export function formatDate(value?: string | Date | null): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(value?: string | Date | null): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatBytes(bytes?: number): string {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function toYouTubeEmbedUrl(url?: string): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (u.pathname.startsWith('/embed/')) return url;
    }
    if (u.hostname === 'youtu.be') {
      const id = u.pathname.replace('/', '');
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function getStatusVariant(
  status?: string
): 'success' | 'info' | 'warning' | 'danger' | 'neutral' {
  switch (status) {
    case 'Active':
    case 'Approved':
    case 'Completed':
    case 'Issued':
    case 'Accepted':
    case 'Present':
    case 'Published':
    case 'Sent':
    case 'Delivered':
      return 'success';
    case 'Offered':
    case 'Submitted':
    case 'Under Review':
    case 'Upcoming':
    case 'Selected':
    case 'Queued':
    case 'Sending':
      return 'info';
    case 'On Hold':
    case 'Pending':
    case 'Revision Required':
    case 'Revised':
    case 'Late':
    case 'In Progress':
    case 'Draft':
    case 'Paused':
    case 'Completed with Failures':
    case 'Skipped':
      return 'warning';
    case 'Rejected':
    case 'Revoked':
    case 'Overdue':
    case 'Withdrawn':
    case 'Absent':
    case 'Failed':
    case 'Cancelled':
    case 'Unsubscribed':
    case 'Bounced':
      return 'danger';
    default:
      return 'neutral';
  }
}
