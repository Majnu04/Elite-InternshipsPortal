import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  Edit3,
  FileBadge,
  KeyRound,
  Mail,
  ShieldCheck,
  UserCheck,
  UserX,
} from 'lucide-react';
import { apiRequest, downloadProtectedFile } from '../../services/api';
import { ErrorState, LoadingState, PageHeader, StatCard } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { OfferLetterModal } from '../../components/admin/OfferLetterModal';
import { formatDate, formatDateTime, getStatusVariant } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import {
  ALL_COURSE_CATEGORIES,
  INTERNSHIP_PERIOD_OPTIONS,
  calculateEndDateFromDuration,
  describeDateSpan,
} from '../../constants/domains';

export const AdminInternDetailPage: React.FC<{ backTo?: string }> = ({
  backTo = '/admin/interns',
}) => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const isAdmin = user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN';
  const queryClient = useQueryClient();

  const [editOpen, setEditOpen] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [assignCourseOpen, setAssignCourseOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [emailOpen, setEmailOpen] = useState(false);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');
  const [attachOffer, setAttachOffer] = useState(false);
  const [emailErr, setEmailErr] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState<string | null>(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['intern-detail', id],
    queryFn: () => apiRequest<{ data: any }>(`/admin/interns/${id}`),
    enabled: Boolean(id),
  });

  const { data: batchesData } = useQuery({
    queryKey: ['batches'],
    queryFn: () => apiRequest<{ data: any[] }>('/batches'),
    enabled: isAdmin,
  });
  const { data: mentorsData } = useQuery({
    queryKey: ['mentors'],
    queryFn: () => apiRequest<{ data: any[] }>('/mentors'),
    enabled: isAdmin,
  });
  const { data: coursesData } = useQuery({
    queryKey: ['courses'],
    queryFn: () => apiRequest<{ data: any[] }>('/courses'),
    enabled: isAdmin,
  });

  const [editForm, setEditForm] = useState<Record<string, any>>({});

  const openEditModal = () => {
    const intern = data?.data?.intern;
    if (!intern) return;
    setEditForm({
      name: intern.userId?.name || '',
      phone: intern.phone || '',
      college: intern.college || '',
      department: intern.department || '',
      degree: intern.degree || '',
      graduationYear: intern.graduationYear || 2026,
      internshipRole: intern.internshipRole || '',
      technologyDomain: intern.technologyDomain || '',
      mode: intern.mode || 'Remote',
      durationLabel: intern.durationLabel || '4 Months (16 Weeks)',
      startDate: intern.startDate ? String(intern.startDate).slice(0, 10) : '',
      endDate: intern.endDate ? String(intern.endDate).slice(0, 10) : '',
      batchId: intern.batchId?._id || '',
      mentorId: intern.mentorId?._id || '',
      status: intern.status || 'Selected',
    });
    setEditOpen(true);
  };

  const updateMutation = useMutation({
    mutationFn: (payload: Record<string, any>) =>
      apiRequest(`/admin/interns/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          ...payload,
          batchId: payload.batchId || null,
          mentorId: payload.mentorId || null,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intern-detail', id] });
      setEditOpen(false);
      setActionErr(null);
      setActionMsg('Intern record updated successfully.');
    },
    onError: (err) => setActionErr(err instanceof Error ? err.message : 'Update failed'),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: (isActive: boolean) =>
      apiRequest(`/admin/interns/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intern-detail', id] });
      setActionMsg('Account activation status updated.');
    },
    onError: (err) => setActionErr(err instanceof Error ? err.message : 'Failed to toggle status'),
  });

  const emailMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ message?: string }>(`/admin/interns/${id}/send-email`, {
        method: 'POST',
        body: JSON.stringify({
          subject: emailSubject,
          message: emailMessage,
          attachOfferLetter: attachOffer,
        }),
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['intern-detail', id] });
      setEmailOpen(false);
      setEmailErr(null);
      setActionErr(null);
      setActionMsg(res?.message || 'Email delivered to student.');
    },
    onError: (err) => setEmailErr(err instanceof Error ? err.message : 'Failed to send email'),
  });

  const approveCompletionMutation = useMutation({
    mutationFn: () =>
      apiRequest(`/admin/interns/${id}/approve-completion`, {
        method: 'POST',
        body: JSON.stringify({ notes: 'Completion approved via Intern Monitoring view' }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intern-detail', id] });
      setActionErr(null);
      setActionMsg('Internship completion approved.');
    },
    onError: (err) => setActionErr(err instanceof Error ? err.message : 'Approval blocked'),
  });

  const generateCertMutation = useMutation({
    mutationFn: () =>
      apiRequest('/certificates/generate', {
        method: 'POST',
        body: JSON.stringify({ internId: id }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intern-detail', id] });
      setActionErr(null);
      setActionMsg('Official Certificate generated with QR verification.');
    },
    onError: (err) => setActionErr(err instanceof Error ? err.message : 'Certificate generation blocked'),
  });

  const assignCourseMutation = useMutation({
    mutationFn: (courseId: string) =>
      apiRequest(`/courses/${courseId}/assign`, {
        method: 'POST',
        body: JSON.stringify({ internIds: [id] }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intern-detail', id] });
      setAssignCourseOpen(false);
      setActionMsg('Course assigned to intern.');
    },
    onError: (err) => setActionErr(err instanceof Error ? err.message : 'Unable to assign course'),
  });

  const resetPwMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ data: { temporaryPassword: string } }>(`/admin/interns/${id}/reset-password`, {
        method: 'POST',
      }),
    onSuccess: (res) => {
      setActionMsg(`Temporary password generated: ${res.data.temporaryPassword}`);
    },
    onError: (err) => setActionErr(err instanceof Error ? err.message : 'Password reset failed'),
  });

  if (isLoading) return <LoadingState label="Loading comprehensive intern dossier..." />;
  if (error || !data) {
    return (
      <ErrorState
        message={error instanceof Error ? error.message : 'Unable to load intern overview'}
        onRetry={() => refetch()}
      />
    );
  }

  const d = data.data;
  const intern = d.intern;
  const metrics = d.metrics;
  const isAccountActive = intern.userId?.isActive !== false;

  const latestOfferDoc =
    d.documents.find((doc: any) => doc.category === 'Offer Letters') || null;

  return (
    <div>
      <Link
        to={backTo}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8BB5FF] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Intern List
      </Link>

      <PageHeader
        title={intern.userId?.name || 'Intern Monitoring'}
        subtitle={`${intern.internCode} • ${intern.internshipRole} • ${intern.technologyDomain}`}
        actions={
          isAdmin && (
            <>
              <button type="button" onClick={openEditModal} className="btn-secondary text-xs">
                <Edit3 className="h-3.5 w-3.5" />
                Edit Profile
              </button>
              <button
                type="button"
                onClick={() => setAssignCourseOpen(true)}
                className="btn-secondary text-xs"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Assign Course
              </button>
              <button
                type="button"
                onClick={() => setOfferOpen(true)}
                className="btn-secondary text-xs"
              >
                <FileBadge className="h-3.5 w-3.5" />
                {latestOfferDoc ? 'Revise Offer Letter' : 'Generate Offer Letter'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmailErr(null);
                  setEmailSubject(
                    `Internship Update - ${intern.internshipRole} (${intern.internCode})`
                  );
                  setEmailMessage(
                    `Hello ${intern.userId?.name || 'Intern'},\n\nPlease sign in to Elite CareerHub to review your internship updates, courses, and official documents.`
                  );
                  setAttachOffer(
                    d.documents.some((doc: any) => doc.category === 'Offer Letters')
                  );
                  setEmailOpen(true);
                }}
                className="btn-secondary text-xs"
              >
                <Mail className="h-3.5 w-3.5" />
                Send Email
              </button>
              {!intern.completionApproved && (
                <button
                  type="button"
                  onClick={() => approveCompletionMutation.mutate()}
                  disabled={approveCompletionMutation.isPending}
                  className="btn-primary text-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve Completion
                </button>
              )}
              {intern.completionApproved && d.certificates.length === 0 && (
                <button
                  type="button"
                  onClick={() => generateCertMutation.mutate()}
                  disabled={generateCertMutation.isPending}
                  className="btn-primary text-xs"
                >
                  <Award className="h-3.5 w-3.5" />
                  Issue Certificate
                </button>
              )}
            </>
          )
        }
      />

      {actionMsg && (
        <div className="mb-5 rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 px-4 py-3 text-sm text-[#4ADE80]">
          {actionMsg}
        </div>
      )}
      {actionErr && (
        <div className="mb-5 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-sm text-[#FCA5A5]">
          {actionErr}
        </div>
      )}

      {/* Top Performance KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Course Progress"
          value={`${metrics.learning.courseProgressPercentage}%`}
          hint={`${metrics.learning.completedLessons}/${metrics.learning.totalLessons} lessons`}
          icon={BookOpen}
        />
        <StatCard
          label="Assignment Completion"
          value={`${metrics.assignments.approvedAssignments}/${metrics.assignments.totalAssignments}`}
          hint={`${metrics.assignments.pendingAssignments} pending • ${metrics.assignments.overdueAssignments} overdue`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          label="Avg Assessment / Marks"
          value={`${metrics.assignments.averageMarksPercentage}%`}
          hint={`Quiz avg: ${metrics.learning.averageQuizScore}%`}
          icon={Award}
        />
        <StatCard
          label="Overall Completion"
          value={`${metrics.overallCompletionPercentage}%`}
          hint={intern.completionApproved ? 'Completion Approved' : 'Approval Pending'}
          icon={ShieldCheck}
          accent={intern.completionApproved ? 'emerald' : 'amber'}
        />
      </div>

      {/* Personal & Internship Info */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="eds-card p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-base font-bold text-white">Personal Information</h2>
            {isAdmin && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => resetPwMutation.mutate()}
                  className="btn-secondary px-2.5 py-1 text-xs"
                >
                  <KeyRound className="h-3 w-3" />
                  Reset Password
                </button>
                <button
                  type="button"
                  onClick={() => toggleActiveMutation.mutate(!isAccountActive)}
                  className="btn-secondary px-2.5 py-1 text-xs"
                >
                  {isAccountActive ? (
                    <>
                      <UserX className="h-3 w-3 text-[#F87171]" />
                      Deactivate
                    </>
                  ) : (
                    <>
                      <UserCheck className="h-3 w-3 text-[#4ADE80]" />
                      Activate
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[#9CA3AF]">Name</dt>
              <dd className="font-medium text-white">{intern.userId?.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#9CA3AF]">Email</dt>
              <dd className="break-all text-[#E5E7EB]">{intern.userId?.email}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#9CA3AF]">Phone</dt>
              <dd className="text-[#E5E7EB]">{intern.phone || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#9CA3AF]">Account Status</dt>
              <dd>
                <Badge variant={isAccountActive ? 'success' : 'danger'}>
                  {isAccountActive ? 'Active' : 'Deactivated'}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#9CA3AF]">College</dt>
              <dd className="text-[#E5E7EB]">{intern.college}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#9CA3AF]">Department</dt>
              <dd className="text-[#E5E7EB]">{intern.department}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#9CA3AF]">Degree</dt>
              <dd className="text-[#E5E7EB]">{intern.degree}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#9CA3AF]">Graduation Year</dt>
              <dd className="text-[#E5E7EB]">{intern.graduationYear}</dd>
            </div>
          </dl>
        </section>

        <section className="eds-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-white">Internship Details</h2>
            <Badge variant={getStatusVariant(intern.status)}>{intern.status}</Badge>
          </div>
          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[#9CA3AF]">Internship Role</dt>
              <dd className="font-medium text-white">{intern.internshipRole}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#9CA3AF]">Technology Domain</dt>
              <dd className="text-[#E5E7EB]">{intern.technologyDomain}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#9CA3AF]">Start Date</dt>
              <dd className="text-[#E5E7EB]">{formatDate(intern.startDate)}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#9CA3AF]">End Date</dt>
              <dd className="text-[#E5E7EB]">{formatDate(intern.endDate)}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#9CA3AF]">Duration & Mode</dt>
              <dd className="text-[#E5E7EB]">
                {intern.durationLabel} ({intern.mode})
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#9CA3AF]">Assigned Mentor</dt>
              <dd className="text-[#E5E7EB]">{intern.mentorId?.userId?.name || 'Unassigned'}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#9CA3AF]">Batch</dt>
              <dd className="text-[#E5E7EB]">{intern.batchId?.name || 'Unassigned'}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#9CA3AF]">Certificate Eligibility</dt>
              <dd className="text-xs">
                {metrics.certificateEligibility.eligible ? (
                  <Badge variant="success">Eligible</Badge>
                ) : (
                  <span className="text-[#FBBF24]">
                    {metrics.certificateEligibility.reasons.join(' • ')}
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Learning & Assignment Progress */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="eds-card p-6">
          <h2 className="mb-4 font-heading text-base font-bold text-white">Learning Progress</h2>
          <div className="mb-4 grid grid-cols-3 gap-3 rounded-xl border border-[#1E293B] bg-[#020617] p-3 text-center text-xs">
            <div>
              <p className="text-[#9CA3AF]">Assigned Courses</p>
              <p className="mt-1 text-base font-bold text-white">{metrics.learning.assignedCourses}</p>
            </div>
            <div>
              <p className="text-[#9CA3AF]">Completed Courses</p>
              <p className="mt-1 text-base font-bold text-[#4ADE80]">
                {metrics.learning.completedCourses}
              </p>
            </div>
            <div>
              <p className="text-[#9CA3AF]">Completed Modules</p>
              <p className="mt-1 text-base font-bold text-[#8BB5FF]">
                {metrics.learning.completedModules}
              </p>
            </div>
          </div>

          {d.enrollments.length === 0 ? (
            <p className="text-xs text-[#9CA3AF]">No courses assigned yet.</p>
          ) : (
            <div className="space-y-3">
              {d.enrollments.map((enr: any) => {
                const prog = d.progress.find(
                  (p: any) => String(p.courseId?._id || p.courseId) === String(enr.courseId?._id)
                );
                const pct = prog?.progressPercentage ?? 0;
                const latestOfferDoc =
    d.documents.find((doc: any) => doc.category === 'Offer Letters') || null;

  return (
                  <div key={enr._id} className="rounded-xl border border-[#1E293B] bg-[#020617] p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">{enr.courseId?.title}</span>
                      <span className="font-mono text-[#8BB5FF]">{pct}%</span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#1E293B]">
                      <div className="h-full bg-[#2563EB]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="eds-card p-6">
          <h2 className="mb-4 font-heading text-base font-bold text-white">
            Assignments & Mentor Feedback
          </h2>
          <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-[#1E293B] bg-[#020617] p-3 text-center text-xs sm:grid-cols-4">
            <div>
              <p className="text-[#9CA3AF]">Total</p>
              <p className="mt-1 font-bold text-white">{metrics.assignments.totalAssignments}</p>
            </div>
            <div>
              <p className="text-[#9CA3AF]">Submitted</p>
              <p className="mt-1 font-bold text-[#8BB5FF]">
                {metrics.assignments.submittedAssignments}
              </p>
            </div>
            <div>
              <p className="text-[#9CA3AF]">Approved</p>
              <p className="mt-1 font-bold text-[#4ADE80]">
                {metrics.assignments.approvedAssignments}
              </p>
            </div>
            <div>
              <p className="text-[#9CA3AF]">Revisions</p>
              <p className="mt-1 font-bold text-[#FBBF24]">
                {metrics.assignments.revisionRequiredCount}
              </p>
            </div>
          </div>

          {d.evaluations.length === 0 ? (
            <p className="text-xs text-[#9CA3AF]">No mentor evaluations recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {d.evaluations.map((ev: any) => (
                <div key={ev._id} className="rounded-xl border border-[#1E293B] bg-[#020617] p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{ev.assignmentId?.title}</span>
                    <Badge variant={getStatusVariant(ev.decision)}>
                      {ev.decision} ({ev.marks}/{ev.maxMarks})
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-[#C7CED9]">{ev.feedback}</p>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Evaluated by {ev.evaluatorId?.name} • {formatDateTime(ev.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Documents & Activity History */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="eds-card p-6">
          <h2 className="mb-4 font-heading text-base font-bold text-white">
            Documents & Certificates
          </h2>
          <div className="space-y-3">
            {d.documents.map((doc: any) => (
              <div
                key={doc._id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#1E293B] bg-[#020617] px-4 py-3 text-xs sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">{doc.title}</p>
                  <p className="truncate text-[#9CA3AF]">
                    {doc.category} {doc.referenceId ? `• ${doc.referenceId}` : ''}
                    {doc.offerMetadata?.issueDate
                      ? ` • Offer Date ${formatDate(doc.offerMetadata.issueDate)}`
                      : ''}
                    {doc.offerMetadata?.acceptedAt ? ` • Accepted ${formatDate(doc.offerMetadata.acceptedAt)}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadProtectedFile(`/documents/${doc._id}/download`, doc.fileName)}
                  className="btn-secondary w-full px-2.5 py-1.5 text-xs sm:w-auto"
                >
                  <Download className="h-3.5 w-3.5" />
                  PDF
                </button>
              </div>
            ))}
            {d.certificates.map((cert: any) => (
              <div
                key={cert._id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#22C55E]/30 bg-[#020617] px-4 py-3 text-xs sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">
                    Completion Certificate ({cert.certificateId})
                  </p>
                  <p className="text-[#4ADE80]">Status: {cert.status}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadProtectedFile(
                      `/certificates/${cert._id}/download`,
                      `Certificate_${cert.certificateId}.pdf`
                    )
                  }
                  className="btn-secondary w-full px-2.5 py-1.5 text-xs sm:w-auto"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
              </div>
            ))}
            {d.documents.length === 0 && d.certificates.length === 0 && (
              <p className="text-xs text-[#9CA3AF]">No documents or certificates issued yet.</p>
            )}
          </div>
        </section>

        <section className="eds-card p-6">
          <h2 className="mb-4 font-heading text-base font-bold text-white">Activity History</h2>
          {d.activityHistory.length === 0 ? (
            <p className="text-xs text-[#9CA3AF]">No activity events recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {d.activityHistory.map((item: any) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#1E293B] bg-[#020617] px-3 py-2 text-xs"
                >
                  <span className="font-mono text-[#E5E7EB]">{item.action}</span>
                  <span className="text-[#64748B]">{formatDateTime(item.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Edit Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Intern Details">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateMutation.mutate(editForm);
          }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <div>
            <label className="eds-label">Full Name</label>
            <input
              className="eds-input"
              value={editForm.name || ''}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Phone</label>
            <input
              className="eds-input"
              value={editForm.phone || ''}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Internship Role</label>
            <input
              className="eds-input"
              value={editForm.internshipRole || ''}
              onChange={(e) => setEditForm({ ...editForm, internshipRole: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Technology Domain</label>
            <select
              className="eds-input"
              value={editForm.technologyDomain || ''}
              onChange={(e) => setEditForm({ ...editForm, technologyDomain: e.target.value })}
            >
              {editForm.technologyDomain &&
                !ALL_COURSE_CATEGORIES.includes(editForm.technologyDomain as any) && (
                  <option value={editForm.technologyDomain}>
                    {editForm.technologyDomain}
                  </option>
                )}
              {ALL_COURSE_CATEGORIES.map((dom) => (
                <option key={dom} value={dom}>
                  {dom}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="eds-label">Batch</label>
            <select
              className="eds-input"
              value={editForm.batchId || ''}
              onChange={(e) => setEditForm({ ...editForm, batchId: e.target.value })}
            >
              <option value="">Unassigned</option>
              {(batchesData?.data || []).map((b: any) => (
                <option key={b._id} value={b._id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="eds-label">Mentor</label>
            <select
              className="eds-input"
              value={editForm.mentorId || ''}
              onChange={(e) => setEditForm({ ...editForm, mentorId: e.target.value })}
            >
              <option value="">Unassigned</option>
              {(mentorsData?.data || []).map((m: any) => (
                <option key={m._id} value={m._id}>
                  {m.userId?.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="eds-label">Internship Period Preset</label>
            <select
              className="eds-input"
              value={
                INTERNSHIP_PERIOD_OPTIONS.find((p) => p.internLabel === editForm.durationLabel)?.internLabel ||
                (editForm.durationLabel === '16 Weeks' || editForm.durationLabel === '16 Weeks (4 Months)'
                  ? '4 Months (16 Weeks)'
                  : editForm.durationLabel === '12 Weeks' || editForm.durationLabel === '12 Weeks (3 Months)'
                  ? '3 Months (12 Weeks)'
                  : editForm.durationLabel === '8 Weeks' || editForm.durationLabel === '8 Weeks (2 Months)'
                  ? '2 Months (8 Weeks)'
                  : editForm.durationLabel === '4 Weeks' || editForm.durationLabel === '4 Weeks (1 Month)'
                  ? '1 Month (4 Weeks)'
                  : 'CUSTOM')
              }
              onChange={(e) => {
                if (e.target.value === 'CUSTOM') return;
                const nextLabel = e.target.value;
                const autoEnd = editForm.startDate
                  ? calculateEndDateFromDuration(editForm.startDate, nextLabel)
                  : editForm.endDate;
                setEditForm({
                  ...editForm,
                  durationLabel: nextLabel,
                  ...(autoEnd ? { endDate: autoEnd } : {}),
                });
              }}
            >
              {INTERNSHIP_PERIOD_OPTIONS.map((p) => (
                <option key={p.weeks} value={p.internLabel}>
                  {p.label}
                </option>
              ))}
              <option value="CUSTOM">Custom Duration</option>
            </select>
          </div>
          <div>
            <label className="eds-label">Duration Label (Printed on Docs)</label>
            <input
              required
              className="eds-input"
              placeholder="e.g., 4 Months (16 Weeks)"
              value={editForm.durationLabel || ''}
              onChange={(e) => {
                const nextDur = e.target.value;
                const autoEnd = editForm.startDate
                  ? calculateEndDateFromDuration(editForm.startDate, nextDur)
                  : '';
                setEditForm({
                  ...editForm,
                  durationLabel: nextDur,
                  ...(autoEnd ? { endDate: autoEnd } : {}),
                });
              }}
            />
          </div>
          <div>
            <label className="eds-label">Start Date</label>
            <input
              type="date"
              required
              className="eds-input"
              value={editForm.startDate || ''}
              onChange={(e) => {
                const startVal = e.target.value;
                const autoEnd = calculateEndDateFromDuration(startVal, editForm.durationLabel || '');
                setEditForm({
                  ...editForm,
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
              value={editForm.endDate || ''}
              onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })}
            />
            {describeDateSpan(editForm.startDate, editForm.endDate) && (
              <p className="mt-1 text-[11px] text-[#8BB5FF]">
                {describeDateSpan(editForm.startDate, editForm.endDate)}
              </p>
            )}
          </div>
          <div className="sm:col-span-2">
            <label className="eds-label">Status</label>
            <select
              className="eds-input"
              value={editForm.status || 'Selected'}
              onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
            >
              {['Selected', 'Offered', 'Accepted', 'Active', 'On Hold', 'Completed', 'Withdrawn'].map(
                (s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                )
              )}
            </select>
          </div>
          <div className="flex justify-end gap-3 sm:col-span-2">
            <button type="button" onClick={() => setEditOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={updateMutation.isPending} className="btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Send Email Modal */}
      <Modal
        open={emailOpen}
        onClose={() => setEmailOpen(false)}
        title="Send Email to Student"
        subtitle={`Recipient: ${intern.userId?.email || ''} • Sender: elitetechsolutions04@gmail.com`}
      >
        {emailErr && (
          <div className="mb-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
            {emailErr}
          </div>
        )}
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setEmailSubject(`Offer Letter & Next Steps (${intern.internCode}) - Elite CareerHub`);
              setEmailMessage(
                `Your official internship offer letter for ${intern.internshipRole} (${intern.technologyDomain}) has been issued.\n\nPlease log in to Elite CareerHub to review the offer details and click Accept Offer to confirm your participation.`
              );
              setAttachOffer(d.documents.some((doc: any) => doc.category === 'Offer Letters'));
            }}
            className="rounded-lg border border-[#1E293B] bg-[#020617] px-2.5 py-1 text-xs text-[#8BB5FF] hover:border-[#2563EB]"
          >
            Offer Letter Template
          </button>
          <button
            type="button"
            onClick={() => {
              setEmailSubject(`Internship Progress & Assignment Reminder (${intern.internCode})`);
              setEmailMessage(
                `Please ensure your assigned course modules and pending internship tasks are completed ahead of schedule.\n\nLog in to Elite CareerHub to submit your deliverables and review mentor feedback.`
              );
              setAttachOffer(false);
            }}
            className="rounded-lg border border-[#1E293B] bg-[#020617] px-2.5 py-1 text-xs text-[#8BB5FF] hover:border-[#2563EB]"
          >
            Assignment Reminder Template
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            emailMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="eds-label">Email Subject</label>
            <input
              type="text"
              required
              minLength={3}
              className="eds-input"
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
            />
          </div>
          <div>
            <label className="eds-label">Message</label>
            <textarea
              required
              minLength={5}
              rows={5}
              className="eds-input"
              value={emailMessage}
              onChange={(e) => setEmailMessage(e.target.value)}
            />
          </div>
          {d.documents.some((doc: any) => doc.category === 'Offer Letters') && (
            <label className="flex cursor-pointer items-center gap-2 text-xs text-[#C7CED9]">
              <input
                type="checkbox"
                checked={attachOffer}
                onChange={(e) => setAttachOffer(e.target.checked)}
              />
              Attach latest Offer Letter PDF
            </label>
          )}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setEmailOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={emailMutation.isPending} className="btn-primary">
              <Mail className="h-3.5 w-3.5" />
              {emailMutation.isPending ? 'Sending Email...' : 'Send Email'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Generate / Revise Offer Letter Modal */}
      <OfferLetterModal
        open={offerOpen}
        onClose={() => setOfferOpen(false)}
        fixedIntern={intern}
        initialOfferDoc={latestOfferDoc}
        onSuccess={(res) => {
          setActionErr(null);
          setActionMsg(
            res?.emailSent
              ? 'Official Offer Letter PDF generated, issued, and emailed to the student.'
              : 'Official Offer Letter PDF generated and issued.'
          );
        }}
      />

      {/* Assign Course Modal */}
      <Modal
        open={assignCourseOpen}
        onClose={() => setAssignCourseOpen(false)}
        title="Assign Course to Intern"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (selectedCourseId) assignCourseMutation.mutate(selectedCourseId);
          }}
          className="space-y-4"
        >
          <div>
            <label className="eds-label">Select Course</label>
            <select
              required
              className="eds-input"
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
            >
              <option value="">Choose a course...</option>
              {(coursesData?.data || []).map((c: any) => (
                <option key={c._id} value={c._id}>
                  {c.title} ({c.code})
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setAssignCourseOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={assignCourseMutation.isPending} className="btn-primary">
              Assign Course
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
