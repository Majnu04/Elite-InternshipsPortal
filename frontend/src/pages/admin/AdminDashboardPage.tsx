import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  StatCard,
} from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { formatDateTime, getStatusVariant } from '../../utils/format';

interface DashboardResponse {
  data: {
    metrics: {
      totalRegisteredInterns: number;
      activeInterns: number;
      completedInternships: number;
      upcomingInternshipStarts: number;
      internsUndergoingTraining: number;
      totalCourses: number;
      totalAssignments: number;
      pendingSubmissions: number;
      submissionsAwaitingEvaluation: number;
      certificatesIssued: number;
      studentsRequiringAttentionCount: number;
    };
    studentsRequiringAttention: {
      id: string;
      internCode: string;
      name: string;
      email: string;
      technologyDomain: string;
      status: string;
      reasons: string[];
    }[];
    recentActivity: {
      _id: string;
      action: string;
      actorEmail?: string;
      resourceType: string;
      createdAt: string;
    }[];
  };
}

export const AdminDashboardPage: React.FC = () => {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => apiRequest<DashboardResponse>('/admin/dashboard'),
  });

  if (isLoading) return <LoadingState label="Loading live internship metrics..." />;
  if (error || !data) {
    return (
      <ErrorState
        message={error instanceof Error ? error.message : 'Failed to load dashboard'}
        onRetry={() => refetch()}
      />
    );
  }

  const m = data.data.metrics;

  return (
    <div>
      <PageHeader
        title="Administration Overview"
        subtitle="Elite CareerHub administration · Real-time metrics across interns, courses, assignments, evaluations, and certifications."
        actions={
          <>
            <Link to="/admin/interns" className="btn-primary">
              <UserPlus className="h-4 w-4" />
              Manage Interns
            </Link>
            <Link to="/admin/analytics" className="btn-secondary">
              <TrendingUp className="h-4 w-4" />
              Analytics
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Registered Interns" value={m.totalRegisteredInterns} icon={Users} />
        <StatCard label="Active Interns" value={m.activeInterns} icon={CheckCircle2} accent="emerald" />
        <StatCard label="Completed Internships" value={m.completedInternships} icon={GraduationCap} accent="emerald" />
        <StatCard label="Upcoming Internship Starts" value={m.upcomingInternshipStarts} icon={CalendarClock} />
        <StatCard label="Undergoing Training" value={m.internsUndergoingTraining} icon={TrendingUp} />
        <StatCard label="Total Courses" value={m.totalCourses} icon={BookOpen} />
        <StatCard label="Total Assignments" value={m.totalAssignments} icon={FileText} />
        <StatCard label="Pending Submissions" value={m.pendingSubmissions} icon={AlertTriangle} accent="amber" />
        <StatCard
          label="Awaiting Evaluation"
          value={m.submissionsAwaitingEvaluation}
          icon={ClipboardCheck}
          accent="amber"
        />
        <StatCard label="Certificates Issued" value={m.certificatesIssued} icon={Award} accent="emerald" />
        <StatCard
          label="Students Requiring Attention"
          value={m.studentsRequiringAttentionCount}
          icon={AlertTriangle}
          accent={m.studentsRequiringAttentionCount > 0 ? 'amber' : 'slate'}
        />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="eds-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-lg font-bold text-white">
                Students Requiring Attention
              </h2>
              <p className="text-xs text-[#9CA3AF]">
                Interns with overdue tasks, pending revisions, or On Hold status
              </p>
            </div>
            <Link to="/admin/interns" className="text-xs font-semibold text-[#8BB5FF] hover:underline">
              View all interns
            </Link>
          </div>

          {data.data.studentsRequiringAttention.length === 0 ? (
            <EmptyState
              title="No urgent alerts"
              description="All active interns are currently on track with no overdue assignments or revision blocks."
              icon={CheckCircle2}
            />
          ) : (
            <div className="space-y-3">
              {data.data.studentsRequiringAttention.map((s) => (
                <Link
                  key={s.id}
                  to={`/admin/interns/${s.id}`}
                  className="block rounded-xl border border-[#1E293B] bg-[#020617] p-4 transition hover:border-[#2563EB]/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-white">{s.name}</p>
                      <p className="font-mono text-xs text-[#8BB5FF]">
                        {s.internCode} • {s.technologyDomain}
                      </p>
                    </div>
                    <Badge variant={getStatusVariant(s.status)}>{s.status}</Badge>
                  </div>
                  <ul className="mt-2 space-y-1 text-xs text-[#FBBF24]">
                    {s.reasons.map((r, idx) => (
                      <li key={idx}>• {r}</li>
                    ))}
                  </ul>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="eds-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-lg font-bold text-white">Recent System Activity</h2>
              <p className="text-xs text-[#9CA3AF]">Latest audited actions across the portal</p>
            </div>
            <Link to="/admin/audit-logs" className="text-xs font-semibold text-[#8BB5FF] hover:underline">
              Audit Logs
            </Link>
          </div>

          {data.data.recentActivity.length === 0 ? (
            <EmptyState
              title="No activity recorded yet"
              description="Actions performed by administrators, mentors, and students appear here."
            />
          ) : (
            <div className="space-y-2.5">
              {data.data.recentActivity.map((log) => (
                <div
                  key={log._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#1E293B] bg-[#020617] px-4 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono font-semibold text-[#E5E7EB]">
                      {log.action}
                    </p>
                    <p className="truncate text-[#9CA3AF]">
                      {log.resourceType} • {log.actorEmail || 'System'}
                    </p>
                  </div>
                  <span className="shrink-0 text-[#64748B]">{formatDateTime(log.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
