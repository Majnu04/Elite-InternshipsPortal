export const USER_ROLES = ['SUPER_ADMIN', 'ADMIN', 'MENTOR', 'STUDENT'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const INTERNSHIP_STATUSES = [
  'Selected',
  'Offered',
  'Accepted',
  'Active',
  'On Hold',
  'Completed',
  'Withdrawn',
] as const;
export type InternshipStatus = (typeof INTERNSHIP_STATUSES)[number];

export const INTERNSHIP_MODES = ['Remote', 'Hybrid', 'On-site'] as const;
export type InternshipMode = (typeof INTERNSHIP_MODES)[number];

export const ASSIGNMENT_STATUSES = [
  'Assigned',
  'In Progress',
  'Submitted',
  'Under Review',
  'Revision Required',
  'Approved',
  'Rejected',
  'Overdue',
] as const;
export type AssignmentStatus = (typeof ASSIGNMENT_STATUSES)[number];

export const ASSIGNMENT_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'] as const;
export type AssignmentPriority = (typeof ASSIGNMENT_PRIORITIES)[number];

export const DOCUMENT_CATEGORIES = [
  'Offer Letters',
  'Internship Guidelines',
  'Learning Notes',
  'Assignment References',
  'Project Resources',
  'Other Approved Documents',
] as const;
export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

export const CERTIFICATE_STATUSES = ['Issued', 'Revoked'] as const;
export type CertificateStatus = (typeof CERTIFICATE_STATUSES)[number];

export const ATTENDANCE_STATUSES = ['Present', 'Absent', 'Excused', 'Late'] as const;
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

export const CAREER_CATEGORIES = [
  'Resume Preparation',
  'LinkedIn Improvement',
  'Interview Preparation',
  'Technical Questions',
  'HR Interview',
  'Communication Skills',
  'Soft Skills',
  'Career Roadmaps',
  'Job Preparation',
  'Mentorship Announcements',
] as const;
export type CareerCategory = (typeof CAREER_CATEGORIES)[number];

export interface AuthUserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt?: string;
}

export interface ApiPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
