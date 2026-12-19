export const ELITE_INTERNSHIP_DOMAINS = [
  'Full Stack Web Development',
  'Frontend Development',
  'Backend Development',
  'Python Programming',
  'Java Programming',
  'Artificial Intelligence (AI)',
  'Machine Learning (ML)',
  'Data Science & Analytics',
  'Cloud Computing (Microsoft Azure)',
  'DevOps & CI/CD',
  'Database Management',
  'Software Testing & Automation',
  'UI/UX Design',
  'Cybersecurity',
] as const;

export const ALL_COURSE_CATEGORIES = [
  ...ELITE_INTERNSHIP_DOMAINS,
  'Data Engineering',
  'Cloud Engineering',
] as const;

export const INTERNSHIP_PERIOD_OPTIONS = [
  { label: '1 Month (4 Weeks)', weeks: 4, months: 1, value: '4 Weeks', internLabel: '1 Month (4 Weeks)' },
  { label: '2 Months (8 Weeks)', weeks: 8, months: 2, value: '8 Weeks', internLabel: '2 Months (8 Weeks)' },
  { label: '3 Months (12 Weeks)', weeks: 12, months: 3, value: '12 Weeks', internLabel: '3 Months (12 Weeks)' },
  { label: '4 Months (16 Weeks)', weeks: 16, months: 4, value: '16 Weeks', internLabel: '4 Months (16 Weeks)' },
] as const;

export function calculateEndDateFromDuration(startDateIso: string, durationLabel: string): string {
  if (!startDateIso) return '';
  const matchDate = startDateIso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!matchDate) return '';

  const year = Number(matchDate[1]);
  const monthIdx = Number(matchDate[2]) - 1;
  const day = Number(matchDate[3]);
  const text = durationLabel.trim().toLowerCase();

  // Check weeks first when explicitly 4/8/12/16 weeks -> treat clean multiples of 4 weeks as exact calendar months
  const weekMatch = text.match(/(\d+(?:\.\d+)?)\s*w(?:eek|eeks|k|ks)?\b/);
  const monthMatch = text.match(/(\d+(?:\.\d+)?)\s*m(?:onth|onths|o|os)?\b/);

  let addMonths = 0;
  let addDays = 0;
  if (monthMatch) {
    addMonths = Math.max(1, Math.round(Number(monthMatch[1])));
  } else if (weekMatch) {
    const weeks = Math.max(1, Math.round(Number(weekMatch[1])));
    if (weeks % 4 === 0) {
      addMonths = weeks / 4;
    } else {
      addDays = weeks * 7;
    }
  } else {
    return '';
  }

  const end = new Date(Date.UTC(year, monthIdx, day));
  if (addMonths > 0) {
    const targetMonth = monthIdx + addMonths;
    const expectedMonthNorm = ((targetMonth % 12) + 12) % 12;
    end.setUTCMonth(targetMonth);
    if (end.getUTCMonth() !== expectedMonthNorm) {
      end.setUTCDate(0);
    }
  } else if (addDays > 0) {
    end.setUTCDate(end.getUTCDate() + addDays);
  }

  const yyyy = end.getUTCFullYear();
  const mm = String(end.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(end.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function describeDateSpan(startDateIso?: string, endDateIso?: string): string | null {
  if (!startDateIso || !endDateIso) return null;
  const s = new Date(startDateIso).getTime();
  const e = new Date(endDateIso).getTime();
  if (Number.isNaN(s) || Number.isNaN(e)) return null;
  const diffDays = Math.round((e - s) / 86_400_000);
  if (diffDays <= 0) return 'End date must be after start date';
  const approxMonths = Math.max(1, Math.round(diffDays / 30));
  const approxWeeks = Math.max(1, Math.round(diffDays / 7));
  return `Actual date span: ${approxMonths} month${approxMonths > 1 ? 's' : ''} (~${approxWeeks} weeks / ${diffDays} days)`;
}

/**
 * Normalize legacy week-only or month-only duration strings to canonical presets.
 */
export function normalizeToPresetDuration(raw?: string): string {
  const val = (raw || '').trim();
  const low = val.toLowerCase();
  if (
    !val ||
    low === '16 weeks' ||
    low === '16 weeks (4 months)' ||
    low === '4 months' ||
    low === '4 months (16 weeks)'
  ) {
    return '4 Months (16 Weeks)';
  }
  if (
    low === '12 weeks' ||
    low === '12 weeks (3 months)' ||
    low === '3 months' ||
    low === '3 months (12 weeks)'
  ) {
    return '3 Months (12 Weeks)';
  }
  if (
    low === '8 weeks' ||
    low === '8 weeks (2 months)' ||
    low === '2 months' ||
    low === '2 months (8 weeks)'
  ) {
    return '2 Months (8 Weeks)';
  }
  if (
    low === '4 weeks' ||
    low === '4 weeks (1 month)' ||
    low === '1 month' ||
    low === '1 month (4 weeks)'
  ) {
    return '1 Month (4 Weeks)';
  }
  return val;
}

/**
 * Format a Date/ISO value (or today when omitted) as an HTML date input string (YYYY-MM-DD).
 */
export function toDateInputValue(value?: string | Date | null): string {
  if (!value) {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  if (typeof value === 'string') {
    const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) return match[1];
  }
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return '';
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
