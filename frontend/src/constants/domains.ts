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
  { label: '4 Weeks (1 Month)', weeks: 4, value: '4 Weeks' },
  { label: '8 Weeks (2 Months)', weeks: 8, value: '8 Weeks' },
  { label: '12 Weeks (3 Months)', weeks: 12, value: '12 Weeks' },
  { label: '16 Weeks (4 Months)', weeks: 16, value: '16 Weeks' },
  { label: '24 Weeks (6 Months)', weeks: 24, value: '24 Weeks' },
] as const;
