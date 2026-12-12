import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Eye,
  FileBadge,
  UserCheck,
} from 'lucide-react';
import { apiRequest, downloadProtectedFile } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { AcceptOfferModal } from '../../components/shared/AcceptOfferModal';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  StatCard,
} from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { formatDate, getStatusVariant } from '../../utils/format';

export const StudentDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [acceptOfferDoc, setAcceptOfferDoc] = useState<any | null>(null);
  const [offerMsg, setOfferMsg] = useState<string | null>(null);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: () => apiRequest<{ data: any }>('/student/dashboard'),
  });

  if (isLoading) return <LoadingState label="Loading your internship workspace..." />;
  if (error || !data) {
    return (
      <ErrorState
        message={error instanceof Error ? error.message : 'Unable to load student dashboard'}
        onRetry={() => refetch()}
      />
    );
  }

  const {
    intern,
    metrics,
    courseSummaries,
    upcomingDeadlines,
    recentFeedback,
    notifications,
    offerLetter,
  } = data.data;

  const hasPendingOffer = Boolean(
    offerLetter && !offerLetter.offerMetadata?.acceptedAt && offerLetter.issueStatus !== 'Revoked'
  );

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user?.name}`}
        subtitle={`${intern.internshipRole} • ${intern.technologyDomain} • ${intern.internCode} • Elite CareerHub`}
        actions={
          <Badge variant={getStatusVariant(intern.status)} className="px-3 py-1 text-xs">
            Status: {intern.status}
          </Badge>
        }
      />

      {offerMsg && (
        <div className="mb-6 rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 px-4 py-3 text-sm text-[#4ADE80]">
          {offerMsg}
        </div>
      )}

      {(hasPendingOffer || intern.status === 'Offered') && (
        <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#2563EB]/40 bg-[#2563EB]/10 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <FileBadge className="mt-0.5 h-5 w-5 shrink-0 text-[#8BB5FF]" />
            <div>
              <h2 className="font-heading text-sm font-bold text-white">
                Internship Offer Letter Ready for Acceptance
              </h2>
              <p className="mt-0.5 text-xs text-[#C7CED9]">
                {offerLetter
                  ? `Review offer ${offerLetter.referenceId || ''} and confirm your acceptance.`
                  : 'Review your official Elite Digital Solutions offer letter in My Documents and confirm acceptance to proceed.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {offerLetter && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    downloadProtectedFile(`/documents/${offerLetter._id}/download`, offerLetter.fileName, true)
                  }
                  className="btn-secondary shrink-0 px-3 py-2 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Preview Offer
                </button>
                <button
                  type="button"
                  onClick={() => setAcceptOfferDoc(offerLetter)}
                  className="btn-primary shrink-0 px-4 py-2 text-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Accept Offer
                </button>
              </>
            )}
            {!offerLetter && (
              <Link to="/student/documents" className="btn-primary shrink-0 px-4 py-2 text-xs">
                View My Documents
              </Link>
            )}
          </div>
        </div>
      )}

      <AcceptOfferModal
        offerDoc={acceptOfferDoc}
        onClose={() => setAcceptOfferDoc(null)}
        onAccepted={(m) => setOfferMsg(m)}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Course Progress"
          value={`${metrics.learning.courseProgressPercentage}%`}
          hint={`${metrics.learning.completedLessons}/${metrics.learning.totalLessons} lessons completed`}
          icon={BookOpen}
        />
        <StatCard
          label="Pending Assignments"
          value={metrics.assignments.pendingAssignments}
          hint={`${metrics.assignments.approvedAssignments} approved • ${metrics.assignments.overdueAssignments} overdue`}
          icon={Clock}
          accent={metrics.assignments.overdueAssignments > 0 ? 'amber' : 'blue'}
        />
        <StatCard
          label="Assigned Mentor"
          value={intern.mentorId?.userId?.name || 'Pending'}
          hint={intern.mentorId?.userId?.email || 'Mentor assignment pending'}
          icon={UserCheck}
          accent="emerald"
        />
        <StatCard
          label="Certificate Status"
          value={metrics.certificateEligibility.eligible ? 'Eligible' : 'In Progress'}
          hint={
            metrics.certificateEligibility.eligible
              ? 'Approved for issuance'
              : `${metrics.overallCompletionPercentage}% overall completion`
          }
          icon={Award}
          accent={metrics.certificateEligibility.eligible ? 'emerald' : 'slate'}
        />
      </div>

      {/* Internship & Quick Summary */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="eds-card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-white">Upcoming Deadlines</h2>
            <Link to="/student/assignments" className="text-xs font-semibold text-[#8BB5FF] hover:underline">
              All Assignments
            </Link>
          </div>
          {upcomingDeadlines.length === 0 ? (
            <EmptyState
              title="No upcoming pending deadlines"
              description="All currently assigned tasks are either submitted or no deadlines are scheduled."
              icon={CheckCircle2}
            />
          ) : (
            <div className="space-y-3">
              {upcomingDeadlines.map((a: any) => (
                <Link
                  key={a._id}
                  to="/student/assignments"
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#1E293B] bg-[#020617] p-4 transition hover:border-[#2563EB]/50"
                >
                  <div>
                    <p className="font-semibold text-white">{a.title}</p>
                    <p className="mt-0.5 text-xs text-[#9CA3AF]">
                      Max Marks: {a.maxMarks} • Priority: {a.priority}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-xs text-[#FBBF24]">Due {formatDate(a.deadline)}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="eds-card p-6">
          <h2 className="mb-4 font-heading text-lg font-bold text-white">Internship Overview</h2>
          <dl className="space-y-3 text-xs">
            <div className="flex justify-between border-b border-[#1E293B] pb-2">
              <dt className="text-[#9CA3AF]">Position</dt>
              <dd className="font-semibold text-white">{intern.internshipRole}</dd>
            </div>
            <div className="flex justify-between border-b border-[#1E293B] pb-2">
              <dt className="text-[#9CA3AF]">Duration</dt>
              <dd className="text-[#E5E7EB]">{intern.durationLabel}</dd>
            </div>
            <div className="flex justify-between border-b border-[#1E293B] pb-2">
              <dt className="text-[#9CA3AF]">Schedule</dt>
              <dd className="text-[#E5E7EB]">
                {formatDate(intern.startDate)} – {formatDate(intern.endDate)}
              </dd>
            </div>
            <div className="flex justify-between border-b border-[#1E293B] pb-2">
              <dt className="text-[#9CA3AF]">Mode</dt>
              <dd className="text-[#E5E7EB]">{intern.mode}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#9CA3AF]">Batch</dt>
              <dd className="text-[#E5E7EB]">{intern.batchId?.name || 'Unassigned'}</dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-col gap-2">
            <Link to="/student/documents" className="btn-secondary text-xs">
              <FileBadge className="h-3.5 w-3.5" />
              View Offer Letter & Documents
            </Link>
            <Link to="/student/internship" className="btn-secondary text-xs">
              <Briefcase className="h-3.5 w-3.5" />
              Full Internship Details
            </Link>
          </div>
        </section>
      </div>

      {/* Courses, Feedback, Notifications */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="eds-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-white">Assigned Courses</h2>
            <Link to="/student/courses" className="text-xs font-semibold text-[#8BB5FF] hover:underline">
              Open LMS
            </Link>
          </div>
          {courseSummaries.length === 0 ? (
            <p className="text-xs text-[#9CA3AF]">No courses assigned yet.</p>
          ) : (
            <div className="space-y-3">
              {courseSummaries.map((c: any) => (
                <Link
                  key={c.courseId}
                  to={`/student/courses/${c.courseId}`}
                  className="block rounded-xl border border-[#1E293B] bg-[#020617] p-3 hover:border-[#2563EB]/50"
                >
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-white">{c.title}</span>
                    <span className="font-mono text-[#8BB5FF]">{c.progressPercentage}%</span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#1E293B]">
                    <div
                      className="h-full bg-[#2563EB]"
                      style={{ width: `${c.progressPercentage}%` }}
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="eds-card p-6">
          <h2 className="mb-4 font-heading text-base font-bold text-white">Recent Mentor Feedback</h2>
          {recentFeedback.length === 0 ? (
            <p className="text-xs text-[#9CA3AF]">No evaluation feedback recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {recentFeedback.map((ev: any) => (
                <div key={ev._id} className="rounded-xl border border-[#1E293B] bg-[#020617] p-3 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold text-white">{ev.assignmentId?.title}</span>
                    <span className="font-mono text-[#4ADE80]">
                      {ev.marks}/{ev.maxMarks}
                    </span>
                  </div>
                  <p className="mt-1 text-[#C7CED9]">{ev.feedback}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="eds-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-white">Recent Notifications</h2>
            <Link to="/student/notifications" className="text-xs font-semibold text-[#8BB5FF] hover:underline">
              View All
            </Link>
          </div>
          {notifications.length === 0 ? (
            <p className="text-xs text-[#9CA3AF]">No notifications yet.</p>
          ) : (
            <div className="space-y-2.5">
              {notifications.slice(0, 4).map((n: any) => (
                <div key={n._id} className="rounded-xl border border-[#1E293B] bg-[#020617] p-3 text-xs">
                  <p className="font-semibold text-white">{n.title}</p>
                  <p className="mt-0.5 text-[#9CA3AF]">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
