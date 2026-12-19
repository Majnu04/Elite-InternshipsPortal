import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  Mail,
  Search,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import {
  ApplicationStatus,
  InternProfile,
  InternshipApplication,
  PaginationMeta,
} from '../../types';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { formatDate, getStatusVariant } from '../../utils/format';
import {
  ALL_COURSE_CATEGORIES,
  INTERNSHIP_PERIOD_OPTIONS,
  calculateEndDateFromDuration,
  describeDateSpan,
  normalizeToPresetDuration,
  toDateInputValue,
} from '../../constants/domains';

interface ApplicationsRes {
  data: {
    items: InternshipApplication[];
    counts: {
      pending: number;
      approved: number;
      rejected: number;
      total: number;
    };
    pagination: PaginationMeta;
  };
}

interface ApproveRes {
  message: string;
  data: InternProfile;
  internCode?: string;
  assignedCoursesCount?: number;
  emailSent: boolean;
  smtpConfigured: boolean;
  emailError?: string;
}

interface ApprovedReceipt {
  internId: string;
  internCode: string;
  name: string;
  email: string;
  role: string;
  domain: string;
  assignedCoursesCount: number;
  emailSent: boolean;
  smtpConfigured: boolean;
  emailError?: string;
}

const STATUS_TABS: { label: string; value: '' | ApplicationStatus }[] = [
  { label: 'All Applications', value: '' },
  { label: 'Pending', value: 'Pending' },
  { label: 'Approved', value: 'Approved' },
  { label: 'Rejected', value: 'Rejected' },
];

export const AdminApplicationsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [statusTab, setStatusTab] = useState<'' | ApplicationStatus>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState<string | null>(null);

  const [approveTarget, setApproveTarget] = useState<InternshipApplication | null>(null);
  const [approveError, setApproveError] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<InternshipApplication | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ApprovedReceipt | null>(null);

  const [approveForm, setApproveForm] = useState({
    internshipRole: '',
    technologyDomain: 'Full Stack Web Development',
    mode: 'Remote',
    durationLabel: '3 Months (12 Weeks)',
    startDate: toDateInputValue(new Date()),
    endDate: '',
    programId: '',
    batchId: '',
    mentorId: '',
    status: 'Selected',
    reviewNotes: '',
  });

  const queryParams = new URLSearchParams({
    page: String(page),
    limit: '10',
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(statusTab ? { status: statusTab } : {}),
  }).toString();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-applications', queryParams],
    queryFn: () => apiRequest<ApplicationsRes>(`/admin/applications?${queryParams}`),
  });

  const { data: programsData } = useQuery({
    queryKey: ['programs'],
    queryFn: () =>
      apiRequest<{ data: { _id: string; title: string; code: string }[] }>('/internships'),
  });
  const { data: batchesData } = useQuery({
    queryKey: ['batches'],
    queryFn: () =>
      apiRequest<{ data: { _id: string; name: string; code: string }[] }>('/batches'),
  });
  const { data: mentorsData } = useQuery({
    queryKey: ['mentors'],
    queryFn: () =>
      apiRequest<{ data: { _id: string; userId?: { name: string } }[] }>('/mentors'),
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      apiRequest<ApproveRes>(`/admin/applications/${id}/approve`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (res, variables) => {
      queryClient.invalidateQueries({ queryKey: ['admin-applications'] });
      queryClient.invalidateQueries({ queryKey: ['admin-applications-count'] });
      queryClient.invalidateQueries({ queryKey: ['admin-interns'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread'] });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      const target = approveTarget;
      setApproveTarget(null);
      setApproveError(null);
      setNotice(`Application approved for ${target?.userId?.name || 'applicant'}.`);
      setReceipt({
        internId: res.data._id,
        internCode: res.internCode || res.data.internCode,
        name: res.data.userId?.name || target?.userId?.name || 'Student',
        email: res.data.userId?.email || target?.userId?.email || '',
        role: res.data.internshipRole || String(variables.payload.internshipRole || ''),
        domain: res.data.technologyDomain || String(variables.payload.technologyDomain || ''),
        assignedCoursesCount: res.assignedCoursesCount ?? 0,
        emailSent: Boolean(res.emailSent),
        smtpConfigured: Boolean(res.smtpConfigured),
        emailError: res.emailError,
      });
    },
    onError: (err) => {
      setApproveError(err instanceof Error ? err.message : 'Unable to approve application');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reviewNotes }: { id: string; reviewNotes: string }) =>
      apiRequest<{ message: string }>(`/admin/applications/${id}/reject`, {
        method: 'POST',
        body: JSON.stringify({ reviewNotes }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-applications'] });
      queryClient.invalidateQueries({ queryKey: ['admin-applications-count'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread'] });
      setRejectTarget(null);
      setRejectReason('');
      setRejectError(null);
      setNotice('Application rejected. The applicant account remains inactive.');
    },
    onError: (err) => {
      setRejectError(err instanceof Error ? err.message : 'Unable to reject application');
    },
  });

  const openApproveModal = (application: InternshipApplication) => {
    const durationLabel = normalizeToPresetDuration(application.preferredDurationLabel);
    const startDate = toDateInputValue(new Date());
    setApproveError(null);
    setApproveForm({
      internshipRole: application.internshipRole,
      technologyDomain: application.technologyDomain,
      mode: application.mode,
      durationLabel,
      startDate,
      endDate: calculateEndDateFromDuration(startDate, durationLabel),
      programId: '',
      batchId: '',
      mentorId: '',
      status: 'Selected',
      reviewNotes: '',
    });
    setApproveTarget(application);
  };

  const openRejectModal = (application: InternshipApplication) => {
    setRejectError(null);
    setRejectReason('');
    setRejectTarget(application);
  };

  const handleApprove = (e: React.FormEvent) => {
    e.preventDefault();
    if (!approveTarget) return;
    setApproveError(null);
    approveMutation.mutate({
      id: approveTarget._id,
      payload: {
        startDate: approveForm.startDate,
        endDate: approveForm.endDate,
        durationLabel: approveForm.durationLabel,
        internshipRole: approveForm.internshipRole,
        technologyDomain: approveForm.technologyDomain,
        mode: approveForm.mode,
        programId: approveForm.programId,
        batchId: approveForm.batchId,
        mentorId: approveForm.mentorId,
        status: approveForm.status,
        reviewNotes: approveForm.reviewNotes,
      },
    });
  };

  const handleReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setRejectError(null);
    rejectMutation.mutate({ id: rejectTarget._id, reviewNotes: rejectReason });
  };

  const counts = data?.data.counts;

  return (
    <div>
      <PageHeader
        title="Internship Applications"
        subtitle="Review student applications submitted through Elite CareerHub. Approved applicants are activated and added to Intern Management."
      />

      {notice && (
        <div
          role="status"
          className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/10 p-3 text-sm text-[#86EFAC]"
        >
          <span className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs font-semibold text-[#86EFAC] underline hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = statusTab === tab.value;
          const count =
            tab.value === ''
              ? counts?.total
              : tab.value === 'Pending'
              ? counts?.pending
              : tab.value === 'Approved'
              ? counts?.approved
              : counts?.rejected;
          return (
            <button
              key={tab.label}
              type="button"
              onClick={() => {
                setStatusTab(tab.value);
                setPage(1);
              }}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? 'border-[#2563EB]/60 bg-[#2563EB]/15 text-white'
                  : 'border-[#1E293B] bg-[#0B1220] text-[#9CA3AF] hover:border-[#2563EB]/40 hover:text-white'
              }`}
            >
              {tab.label}
              {typeof count === 'number' && (
                <span className="rounded-full bg-[#020617] px-2 py-0.5 text-[10px] text-[#8BB5FF]">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="eds-card mb-6 p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
          <input
            type="text"
            placeholder="Search by name, email, college, role or domain..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="eds-input pl-10"
            aria-label="Search internship applications"
          />
        </div>
      </div>

      {isLoading ? (
        <LoadingState label="Loading internship applications..." />
      ) : error || !data ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Failed to fetch applications'}
          onRetry={() => refetch()}
        />
      ) : data.data.items.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No applications found"
          description={
            statusTab === 'Pending'
              ? 'There are no pending internship applications right now.'
              : 'No internship applications match the selected filters.'
          }
        />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {data.data.items.map((application) => {
              const internRef =
                application.internId && typeof application.internId === 'object'
                  ? application.internId
                  : null;
              const internId =
                internRef?._id ||
                (typeof application.internId === 'string' ? application.internId : '');
              return (
                <div key={application._id} className="eds-card p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-white">
                        {application.userId?.name || 'Applicant'}
                      </p>
                      <p className="truncate text-xs text-[#9CA3AF]">
                        {application.userId?.email}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#9CA3AF]">
                        Applied {formatDate(application.createdAt)}
                      </p>
                    </div>
                    <Badge variant={getStatusVariant(application.status)}>
                      {application.status}
                    </Badge>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-1.5 border-t border-[#1E293B] pt-3 text-xs text-[#C7CED9]">
                    <p>
                      <span className="text-[#9CA3AF]">Role:</span>{' '}
                      {application.internshipRole}
                    </p>
                    <p>
                      <span className="text-[#9CA3AF]">Domain:</span>{' '}
                      {application.technologyDomain}
                    </p>
                    <p>
                      <span className="text-[#9CA3AF]">Mode:</span> {application.mode}
                    </p>
                    <p>
                      <span className="text-[#9CA3AF]">College:</span> {application.college}
                    </p>
                    <p>
                      <span className="text-[#9CA3AF]">Degree:</span> {application.degree} ·{' '}
                      {application.department} · {application.graduationYear}
                    </p>
                  </div>
                  {application.status === 'Pending' && (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => openApproveModal(application)}
                        className="btn-primary w-full py-2 text-xs"
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        Review &amp; Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => openRejectModal(application)}
                        className="btn-secondary w-full py-2 text-xs"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  )}
                  {application.status === 'Approved' && internId && (
                    <Link
                      to={`/admin/interns/${internId}`}
                      className="btn-secondary mt-3 w-full py-2 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Intern Profile
                    </Link>
                  )}
                  {application.status === 'Rejected' && application.reviewNotes && (
                    <p className="mt-3 rounded-lg border border-[#1E293B] bg-[#020617] p-2.5 text-xs text-[#9CA3AF]">
                      Note: {application.reviewNotes}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="eds-card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#1E293B] bg-[#0F172A] text-xs uppercase tracking-wider text-[#9CA3AF]">
                  <tr>
                    <th className="px-4 py-3.5">Applicant</th>
                    <th className="px-4 py-3.5">Academic Details</th>
                    <th className="px-4 py-3.5">Internship Preference</th>
                    <th className="px-4 py-3.5">Submitted</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B]">
                  {data.data.items.map((application) => {
                    const internRef =
                      application.internId && typeof application.internId === 'object'
                        ? application.internId
                        : null;
                    const internId =
                      internRef?._id ||
                      (typeof application.internId === 'string' ? application.internId : '');
                    return (
                      <tr
                        key={application._id}
                        className="align-top transition hover:bg-[#0F172A]/60"
                      >
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-white">
                            {application.userId?.name || 'Applicant'}
                          </p>
                          <p className="text-xs text-[#9CA3AF]">
                            {application.userId?.email}
                          </p>
                          {application.phone && (
                            <p className="mt-0.5 text-xs text-[#9CA3AF]">
                              {application.phone}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#C7CED9]">
                          <p className="text-white">{application.college}</p>
                          <p className="text-[#9CA3AF]">
                            {application.degree} · {application.department}
                          </p>
                          <p className="text-[#9CA3AF]">
                            Graduation: {application.graduationYear}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#C7CED9]">
                          <p className="text-white">{application.internshipRole}</p>
                          <p className="text-[#9CA3AF]">{application.technologyDomain}</p>
                          <p className="text-[#9CA3AF]">
                            {application.mode} · {application.preferredDurationLabel}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#C7CED9]">
                          {formatDate(application.createdAt)}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-col items-start gap-1">
                            <Badge variant={getStatusVariant(application.status)}>
                              {application.status}
                            </Badge>
                            {application.status === 'Approved' && internRef?.internCode && (
                              <span className="font-mono text-[10px] text-[#8BB5FF]">
                                {internRef.internCode}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          {application.status === 'Pending' && (
                            <div className="flex flex-col items-end gap-2">
                              <button
                                type="button"
                                onClick={() => openApproveModal(application)}
                                className="btn-primary px-3 py-1.5 text-xs"
                              >
                                <UserCheck className="h-3.5 w-3.5" />
                                Review &amp; Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => openRejectModal(application)}
                                className="btn-secondary px-3 py-1.5 text-xs"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Reject
                              </button>
                            </div>
                          )}
                          {application.status === 'Approved' && internId && (
                            <Link
                              to={`/admin/interns/${internId}`}
                              className="btn-secondary px-3 py-1.5 text-xs"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              View Intern
                            </Link>
                          )}
                          {application.status === 'Rejected' && (
                            <span className="text-xs text-[#9CA3AF]">
                              {application.reviewNotes || 'Rejected'}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#9CA3AF]">
            <span>
              Page {data.data.pagination.page} of {data.data.pagination.totalPages} (
              {data.data.pagination.total} total)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <button
                type="button"
                disabled={page >= data.data.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Approve Application Modal */}
      <Modal
        open={Boolean(approveTarget)}
        onClose={() => setApproveTarget(null)}
        title="Review & Approve Application"
        subtitle="Approving activates the student account and creates their internship record."
        maxWidthClass="max-w-3xl"
      >
        {approveTarget && (
          <form onSubmit={handleApprove} className="space-y-5">
            {approveError && (
              <div
                role="alert"
                className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-sm text-[#FCA5A5]"
              >
                {approveError}
              </div>
            )}

            <div className="rounded-xl border border-[#1E293B] bg-[#020617] p-4 text-xs text-[#C7CED9]">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <p className="text-[#9CA3AF]">Applicant</p>
                  <p className="font-semibold text-white">
                    {approveTarget.userId?.name}
                  </p>
                  <p className="break-all text-[#9CA3AF]">{approveTarget.userId?.email}</p>
                </div>
                <div>
                  <p className="text-[#9CA3AF]">Phone</p>
                  <p className="text-white">{approveTarget.phone || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-[#9CA3AF]">College</p>
                  <p className="text-white">{approveTarget.college}</p>
                </div>
                <div>
                  <p className="text-[#9CA3AF]">Degree / Department</p>
                  <p className="text-white">
                    {approveTarget.degree} · {approveTarget.department}
                  </p>
                </div>
                <div>
                  <p className="text-[#9CA3AF]">Applied For</p>
                  <p className="text-white">
                    {approveTarget.internshipRole} ({approveTarget.technologyDomain})
                  </p>
                </div>
                <div>
                  <p className="text-[#9CA3AF]">Preferred Mode / Duration</p>
                  <p className="text-white">
                    {approveTarget.mode} · {approveTarget.preferredDurationLabel}
                  </p>
                </div>
                {approveTarget.motivation && (
                  <div className="sm:col-span-2">
                    <p className="text-[#9CA3AF]">Applicant Note</p>
                    <p className="whitespace-pre-line text-[#E5E7EB]">
                      {approveTarget.motivation}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="eds-label">Internship Role</label>
                <input
                  required
                  className="eds-input"
                  value={approveForm.internshipRole}
                  onChange={(e) =>
                    setApproveForm({ ...approveForm, internshipRole: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="eds-label">Technology Domain</label>
                <select
                  required
                  className="eds-input"
                  value={approveForm.technologyDomain}
                  onChange={(e) =>
                    setApproveForm({ ...approveForm, technologyDomain: e.target.value })
                  }
                >
                  {ALL_COURSE_CATEGORIES.map((domain) => (
                    <option key={domain} value={domain}>
                      {domain}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="eds-label">Mode</label>
                <select
                  className="eds-input"
                  value={approveForm.mode}
                  onChange={(e) => setApproveForm({ ...approveForm, mode: e.target.value })}
                >
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                </select>
              </div>
              <div>
                <label className="eds-label">Duration Preset</label>
                <select
                  className="eds-input"
                  value={approveForm.durationLabel}
                  onChange={(e) => {
                    const nextLabel = e.target.value;
                    const autoEnd = approveForm.startDate
                      ? calculateEndDateFromDuration(approveForm.startDate, nextLabel)
                      : approveForm.endDate;
                    setApproveForm({
                      ...approveForm,
                      durationLabel: nextLabel,
                      ...(autoEnd ? { endDate: autoEnd } : {}),
                    });
                  }}
                >
                  {INTERNSHIP_PERIOD_OPTIONS.map((option) => (
                    <option key={option.internLabel} value={option.internLabel}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="eds-label">Duration Label (Printed on Docs)</label>
                <input
                  required
                  className="eds-input"
                  value={approveForm.durationLabel}
                  onChange={(e) => {
                    const nextLabel = e.target.value;
                    const autoEnd = approveForm.startDate
                      ? calculateEndDateFromDuration(approveForm.startDate, nextLabel)
                      : '';
                    setApproveForm({
                      ...approveForm,
                      durationLabel: nextLabel,
                      ...(autoEnd ? { endDate: autoEnd } : {}),
                    });
                  }}
                />
              </div>
              <div>
                <label className="eds-label">Initial Status</label>
                <select
                  className="eds-input"
                  value={approveForm.status}
                  onChange={(e) => setApproveForm({ ...approveForm, status: e.target.value })}
                >
                  {['Selected', 'Offered', 'Accepted', 'Active', 'On Hold'].map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="eds-label">Start Date</label>
                <input
                  type="date"
                  required
                  className="eds-input"
                  value={approveForm.startDate}
                  onChange={(e) => {
                    const startVal = e.target.value;
                    const autoEnd = calculateEndDateFromDuration(startVal, approveForm.durationLabel);
                    setApproveForm({
                      ...approveForm,
                      startDate: startVal,
                      ...(autoEnd ? { endDate: autoEnd } : {}),
                    });
                  }}
                />
              </div>
              <div>
                <label className="eds-label">End Date</label>
                <input
                  type="date"
                  required
                  className="eds-input"
                  value={approveForm.endDate}
                  onChange={(e) => setApproveForm({ ...approveForm, endDate: e.target.value })}
                />
                {describeDateSpan(approveForm.startDate, approveForm.endDate) && (
                  <p className="mt-1 text-[11px] text-[#8BB5FF]">
                    {describeDateSpan(approveForm.startDate, approveForm.endDate)}
                  </p>
                )}
              </div>
              <div>
                <label className="eds-label">Program (Optional)</label>
                <select
                  className="eds-input"
                  value={approveForm.programId}
                  onChange={(e) => setApproveForm({ ...approveForm, programId: e.target.value })}
                >
                  <option value="">Unassigned</option>
                  {(programsData?.data || []).map((program) => (
                    <option key={program._id} value={program._id}>
                      {program.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="eds-label">Batch (Optional)</label>
                <select
                  className="eds-input"
                  value={approveForm.batchId}
                  onChange={(e) => setApproveForm({ ...approveForm, batchId: e.target.value })}
                >
                  <option value="">Unassigned</option>
                  {(batchesData?.data || []).map((batch) => (
                    <option key={batch._id} value={batch._id}>
                      {batch.name} ({batch.code})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="eds-label">Mentor (Optional)</label>
                <select
                  className="eds-input"
                  value={approveForm.mentorId}
                  onChange={(e) => setApproveForm({ ...approveForm, mentorId: e.target.value })}
                >
                  <option value="">Unassigned</option>
                  {(mentorsData?.data || []).map((mentor) => (
                    <option key={mentor._id} value={mentor._id}>
                      {mentor.userId?.name || 'Mentor'}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="eds-label">Review Notes (Optional)</label>
                <textarea
                  rows={2}
                  className="eds-input resize-y"
                  placeholder="Internal notes for this approval"
                  value={approveForm.reviewNotes}
                  onChange={(e) =>
                    setApproveForm({ ...approveForm, reviewNotes: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-[#1E293B] pt-4">
              <button
                type="button"
                onClick={() => setApproveTarget(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={approveMutation.isPending}
                className="btn-primary"
              >
                <UserCheck className="h-4 w-4" />
                {approveMutation.isPending
                  ? 'Approving & Activating...'
                  : 'Approve & Activate Student'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Reject Application Modal */}
      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject Application"
        subtitle="The applicant will not be able to sign in and their account stays inactive."
      >
        {rejectTarget && (
          <form onSubmit={handleReject} className="space-y-4">
            {rejectError && (
              <div
                role="alert"
                className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-sm text-[#FCA5A5]"
              >
                {rejectError}
              </div>
            )}
            <p className="text-sm text-[#C7CED9]">
              Reject the application from{' '}
              <strong className="text-white">{rejectTarget.userId?.name}</strong> (
              {rejectTarget.userId?.email}) for {rejectTarget.internshipRole}?
            </p>
            <div>
              <label className="eds-label">Reason / Review Notes (Optional)</label>
              <textarea
                rows={3}
                className="eds-input resize-y"
                placeholder="Add a short note about why this application was not approved"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-3 border-t border-[#1E293B] pt-4">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={rejectMutation.isPending}
                className="btn-primary"
              >
                <XCircle className="h-4 w-4" />
                {rejectMutation.isPending ? 'Rejecting...' : 'Reject Application'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Approval Success Receipt Modal */}
      <Modal
        open={Boolean(receipt)}
        onClose={() => setReceipt(null)}
        title="Application Approved & Student Activated"
        subtitle="The student can now sign in with their registered email and chosen password."
      >
        {receipt && (
          <div className="space-y-4">
            <div
              className={`rounded-xl border p-3.5 text-xs ${
                receipt.emailSent
                  ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#4ADE80]'
                  : 'border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#FBBF24]'
              }`}
            >
              {receipt.emailSent ? (
                <span className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Approval email was sent successfully to <strong>{receipt.email}</strong>.
                  </span>
                </span>
              ) : receipt.smtpConfigured ? (
                <span>
                  Account activated, but approval email delivery failed (
                  {receipt.emailError || 'SMTP error'}). Inform the student manually.
                </span>
              ) : (
                <span>
                  Account activated. SMTP email is not configured on this environment — inform the
                  student that they can now sign in.
                </span>
              )}
            </div>

            <div className="rounded-xl border border-[#1E293B] bg-[#020617] p-4 text-xs">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <span className="text-[#9CA3AF]">Student Name</span>
                  <p className="font-semibold text-white">{receipt.name}</p>
                </div>
                <div>
                  <span className="text-[#9CA3AF]">Intern ID</span>
                  <p className="font-mono font-semibold text-[#8BB5FF]">{receipt.internCode}</p>
                </div>
                <div>
                  <span className="text-[#9CA3AF]">Login Email</span>
                  <p className="break-all font-mono text-white">{receipt.email}</p>
                </div>
                <div>
                  <span className="text-[#9CA3AF]">Role / Domain</span>
                  <p className="text-[#E5E7EB]">
                    {receipt.role} ({receipt.domain})
                  </p>
                </div>
                <div>
                  <span className="text-[#9CA3AF]">Assigned Courses</span>
                  <p className="text-[#E5E7EB]">
                    {receipt.assignedCoursesCount} course(s) auto-enrolled
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <Link
                to={`/admin/interns/${receipt.internId}`}
                className="btn-secondary text-xs"
              >
                View Intern Profile
              </Link>
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="btn-primary text-xs"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
