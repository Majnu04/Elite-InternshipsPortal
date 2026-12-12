import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, ClipboardCheck, Eye, Users } from 'lucide-react';
import { apiRequest } from '../../services/api';
import {
  EmptyState,
  LoadingState,
  PageHeader,
  StatCard,
} from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { getStatusVariant } from '../../utils/format';

export const MentorDashboardPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['mentor-dashboard'],
    queryFn: () => apiRequest<{ data: any }>('/mentor/dashboard'),
  });

  if (isLoading || !data) return <LoadingState label="Loading mentor workspace..." />;

  const { stats, assignedInterns } = data.data;

  return (
    <div>
      <PageHeader
        title="Mentor Dashboard"
        subtitle="Elite CareerHub mentor workspace · Monitor your assigned interns, evaluate project deliverables, and publish career guidance."
        actions={
          <Link to="/mentor/submissions" className="btn-primary">
            <ClipboardCheck className="h-4 w-4" />
            Review Submissions
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Assigned Interns" value={stats.assignedInternsCount} icon={Users} />
        <StatCard label="Active Interns" value={stats.activeInternsCount} icon={CheckCircle2} accent="emerald" />
        <StatCard label="Pending Reviews" value={stats.pendingReviews} icon={ClipboardCheck} accent="amber" />
        <StatCard label="Completed Evaluations" value={stats.completedEvaluations} icon={CheckCircle2} />
      </div>

      <section className="eds-card mt-6 p-6">
        <h2 className="mb-4 font-heading text-lg font-bold text-white">Assigned Interns</h2>
        {assignedInterns.length === 0 ? (
          <EmptyState
            title="No interns assigned yet"
            description="Once an administrator assigns interns to you, they will appear here."
          />
        ) : (
          <>
            <div className="space-y-3 md:hidden">
              {assignedInterns.map((i: any) => (
                <div key={i._id} className="rounded-xl border border-[#1E293B] bg-[#020617] p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-white">{i.userId?.name}</p>
                      <p className="font-mono text-xs text-[#8BB5FF]">{i.internCode}</p>
                    </div>
                    <Badge variant={getStatusVariant(i.status)}>{i.status}</Badge>
                  </div>
                  <p className="mt-2 text-xs text-[#C7CED9]">
                    {i.internshipRole} • {i.technologyDomain}
                  </p>
                  <p className="mt-1 text-xs text-[#9CA3AF]">Batch: {i.batchId?.name || '—'}</p>
                  <Link
                    to={`/mentor/students/${i._id}`}
                    className="btn-secondary mt-3 w-full py-2 text-xs"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Inspect Intern
                  </Link>
                </div>
              ))}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#1E293B] text-xs uppercase text-[#9CA3AF]">
                  <tr>
                    <th className="py-3">Intern</th>
                    <th className="py-3">Role & Domain</th>
                    <th className="py-3">Batch</th>
                    <th className="py-3">Status</th>
                    <th className="py-3 text-right">Monitor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B]">
                  {assignedInterns.map((i: any) => (
                    <tr key={i._id}>
                      <td className="py-3">
                        <p className="font-semibold text-white">{i.userId?.name}</p>
                        <p className="font-mono text-xs text-[#8BB5FF]">{i.internCode}</p>
                      </td>
                      <td className="py-3 text-xs text-[#C7CED9]">
                        {i.internshipRole} • {i.technologyDomain}
                      </td>
                      <td className="py-3 text-xs text-[#9CA3AF]">{i.batchId?.name || '—'}</td>
                      <td className="py-3">
                        <Badge variant={getStatusVariant(i.status)}>{i.status}</Badge>
                      </td>
                      <td className="py-3 text-right">
                        <Link to={`/mentor/students/${i._id}`} className="btn-secondary px-3 py-1.5 text-xs">
                          <Eye className="h-3.5 w-3.5" />
                          Inspect
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export const MentorStudentsPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['mentor-dashboard'],
    queryFn: () => apiRequest<{ data: any }>('/mentor/dashboard'),
  });

  if (isLoading || !data) return <LoadingState label="Loading assigned interns..." />;
  const { assignedInterns } = data.data;

  return (
    <div>
      <PageHeader
        title="Assigned Interns"
        subtitle="Monitor learning progress, assignment status, and evaluation history for your mentees."
      />
      {assignedInterns.length === 0 ? (
        <EmptyState
          title="No assigned interns"
          description="Interns assigned to you by administrators will appear here."
          icon={Users}
        />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {assignedInterns.map((i: any) => (
              <div key={i._id} className="eds-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{i.userId?.name}</p>
                    <p className="font-mono text-xs text-[#8BB5FF]">{i.internCode}</p>
                  </div>
                  <Badge variant={getStatusVariant(i.status)}>{i.status}</Badge>
                </div>
                <p className="mt-2 text-xs text-[#C7CED9]">
                  {i.internshipRole} • {i.technologyDomain}
                </p>
                <p className="mt-1 text-xs text-[#9CA3AF]">Batch: {i.batchId?.name || '—'}</p>
                <Link
                  to={`/mentor/students/${i._id}`}
                  className="btn-secondary mt-3 w-full py-2 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Monitor
                </Link>
              </div>
            ))}
          </div>

          <div className="eds-card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#1E293B] bg-[#0F172A] text-xs uppercase tracking-wider text-[#9CA3AF]">
                  <tr>
                    <th className="px-4 py-3.5">Intern</th>
                    <th className="px-4 py-3.5">Role & Domain</th>
                    <th className="px-4 py-3.5">Batch</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B]">
                  {assignedInterns.map((i: any) => (
                    <tr key={i._id}>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-white">{i.userId?.name}</p>
                        <p className="font-mono text-xs text-[#8BB5FF]">{i.internCode}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#C7CED9]">
                        {i.internshipRole} • {i.technologyDomain}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#9CA3AF]">{i.batchId?.name || '—'}</td>
                      <td className="px-4 py-3.5">
                        <Badge variant={getStatusVariant(i.status)}>{i.status}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          to={`/mentor/students/${i._id}`}
                          className="btn-secondary px-3 py-1.5 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Monitor
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
