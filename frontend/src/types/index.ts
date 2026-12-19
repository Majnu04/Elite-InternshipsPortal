export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'MENTOR' | 'STUDENT';

export type InternshipStatus =
  | 'Selected'
  | 'Offered'
  | 'Accepted'
  | 'Active'
  | 'On Hold'
  | 'Completed'
  | 'Withdrawn';

export type InternshipMode = 'Remote' | 'Hybrid' | 'On-site';

export type AssignmentStatus =
  | 'Assigned'
  | 'In Progress'
  | 'Submitted'
  | 'Under Review'
  | 'Revision Required'
  | 'Approved'
  | 'Rejected'
  | 'Overdue';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  mustChangePassword?: boolean;
  lastLoginAt?: string;
}

export interface InternProfile {
  _id: string;
  userId: { _id?: string; name: string; email: string; isActive?: boolean; lastLoginAt?: string };
  internCode: string;
  phone: string;
  college: string;
  department: string;
  degree: string;
  graduationYear: number;
  internshipRole: string;
  technologyDomain: string;
  mode: InternshipMode;
  startDate: string;
  endDate: string;
  durationLabel: string;
  programId?: { _id: string; title: string; code: string };
  batchId?: { _id: string; name: string; code: string; status?: string };
  mentorId?: { _id: string; designation?: string; userId?: { name: string; email: string } };
  status: InternshipStatus;
  offerAcceptedAt?: string;
  completionApproved: boolean;
  completionApprovedAt?: string;
  notes?: string;
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type ApplicationStatus = 'Pending' | 'Approved' | 'Rejected';

export interface InternshipApplication {
  _id: string;
  userId: {
    _id?: string;
    name: string;
    email: string;
    isActive?: boolean;
    lastLoginAt?: string;
    createdAt?: string;
  } | null;
  phone: string;
  college: string;
  department: string;
  degree: string;
  graduationYear: number;
  internshipRole: string;
  technologyDomain: string;
  mode: InternshipMode;
  preferredDurationLabel: string;
  motivation?: string;
  status: ApplicationStatus;
  reviewedAt?: string;
  reviewNotes?: string;
  internId?: { _id: string; internCode?: string; status?: string } | string | null;
  createdAt: string;
}
