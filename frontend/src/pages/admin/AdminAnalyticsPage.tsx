import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Filter, RotateCcw } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { ErrorState, LoadingState, PageHeader } from '../../components/ui/StateBlocks';

const CHART_COLORS = ['#2563EB', '#22C55E', '#3B82F6', '#F59E0B', '#0EA5E9', '#8B5CF6', '#EF4444'];

interface AnalyticsResponse {
  data: {
    enrollmentTrends: { month: string; interns: number }[];
    activeVsCompleted: { name: string; value: number }[];
    courseCompletionStats: {
      course: string;
      enrolled: number;
      completed: number;
      averageProgress: number;
    }[];
    assignmentSubmissionStats: { status: string; count: number }[];
    performanceDistribution: { band: string; count: number }[];
    batchWisePerformance: {
      batch: string;
      internCount: number;
      avgCourseProgress: number;
      avgEvaluationScore: number;
    }[];
    technologyDistribution: { domain: string; count: number }[];
    certificateIssuanceStats: { month: string; issued: number; revoked: number }[];
    filterOptions: {
      batches: { _id: string; name: string; code: string }[];
      courses: { _id: string; title: string; code: string }[];
      mentors: { _id: string; userId?: { name: string } }[];
      technologyDomains: string[];
    };
  };
}

export const AdminAnalyticsPage: React.FC = () => {
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    batchId: '',
    technologyDomain: '',
    courseId: '',
    mentorId: '',
    status: '',
  });

  const queryStr = new URLSearchParams(
    Object.entries(filters).filter(([, v]) => v !== '')
  ).toString();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-analytics', queryStr],
    queryFn: () =>
      apiRequest<AnalyticsResponse>(`/admin/analytics${queryStr ? `?${queryStr}` : ''}`),
  });

  if (isLoading) return <LoadingState label="Aggregating MongoDB analytics..." />;
  if (error || !data) {
    return (
      <ErrorState
        message={error instanceof Error ? error.message : 'Unable to load analytics'}
        onRetry={() => refetch()}
      />
    );
  }

  const d = data.data;
  const opts = d.filterOptions;

  const ChartCard: React.FC<{ title: string; subtitle: string; empty: boolean; children: React.ReactNode }> = ({
    title,
    subtitle,
    empty,
    children,
  }) => (
    <div className="eds-card p-4 sm:p-5">
      <h2 className="font-heading text-base font-bold text-white">{title}</h2>
      <p className="mb-4 text-xs text-[#9CA3AF]">{subtitle}</p>
      {empty ? (
        <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-[#1E293B] text-xs text-[#64748B] sm:h-64">
          No database records match the active filters.
        </div>
      ) : (
        <div className="h-56 w-full sm:h-64">{children}</div>
      )}
    </div>
  );

  return (
    <div>
      <PageHeader
        title="Internship Analytics"
        subtitle="Real-time database-backed visual reporting across cohorts, courses, submissions, and certificates."
        actions={
          <button
            type="button"
            onClick={() =>
              setFilters({
                startDate: '',
                endDate: '',
                batchId: '',
                technologyDomain: '',
                courseId: '',
                mentorId: '',
                status: '',
              })
            }
            className="btn-secondary text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        }
      />

      {/* Real Database Filters */}
      <div className="eds-card mb-6 p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8BB5FF]">
          <Filter className="h-3.5 w-3.5" />
          Filter Analytics Dataset
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          <div>
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF] sm:hidden">
              Start Date
            </label>
            <input
              type="date"
              aria-label="Start Date"
              value={filters.startDate}
              onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
              className="eds-input text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF] sm:hidden">
              End Date
            </label>
            <input
              type="date"
              aria-label="End Date"
              value={filters.endDate}
              onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
              className="eds-input text-xs"
            />
          </div>
          <select
            aria-label="Batch"
            value={filters.batchId}
            onChange={(e) => setFilters((f) => ({ ...f, batchId: e.target.value }))}
            className="eds-input text-xs"
          >
            <option value="">All Batches</option>
            {opts.batches.map((b) => (
              <option key={b._id} value={b._id}>
                {b.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Technology Domain"
            value={filters.technologyDomain}
            onChange={(e) => setFilters((f) => ({ ...f, technologyDomain: e.target.value }))}
            className="eds-input text-xs"
          >
            <option value="">All Domains</option>
            {opts.technologyDomains.map((dom) => (
              <option key={dom} value={dom}>
                {dom}
              </option>
            ))}
          </select>
          <select
            aria-label="Course"
            value={filters.courseId}
            onChange={(e) => setFilters((f) => ({ ...f, courseId: e.target.value }))}
            className="eds-input text-xs"
          >
            <option value="">All Courses</option>
            {opts.courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.title}
              </option>
            ))}
          </select>
          <select
            aria-label="Mentor"
            value={filters.mentorId}
            onChange={(e) => setFilters((f) => ({ ...f, mentorId: e.target.value }))}
            className="eds-input text-xs"
          >
            <option value="">All Mentors</option>
            {opts.mentors.map((m) => (
              <option key={m._id} value={m._id}>
                {m.userId?.name || 'Mentor'}
              </option>
            ))}
          </select>
          <select
            aria-label="Internship Status"
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
            className="eds-input text-xs"
          >
            <option value="">All Statuses</option>
            {['Selected', 'Offered', 'Accepted', 'Active', 'On Hold', 'Completed', 'Withdrawn'].map(
              (s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              )
            )}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="1. Internship Enrollment Trends"
          subtitle="Monthly intern intake based on start dates"
          empty={d.enrollmentTrends.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={d.enrollmentTrends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} />
              <YAxis stroke="#9CA3AF" fontSize={12} allowDecimals={false} />
              <Tooltip contentStyle={{ backgroundColor: '#0B1220', borderColor: '#1E293B' }} />
              <Line type="monotone" dataKey="interns" stroke="#2563EB" strokeWidth={2.5} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="2. Active vs Completed Internships"
          subtitle="Distribution across internship lifecycle statuses"
          empty={d.activeVsCompleted.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={d.activeVsCompleted} dataKey="value" nameKey="name" outerRadius={85} label>
                {d.activeVsCompleted.map((_, idx) => (
                  <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#0B1220', borderColor: '#1E293B' }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="3. Course Completion Statistics"
          subtitle="Enrolled vs completed interns and average progress"
          empty={d.courseCompletionStats.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={d.courseCompletionStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="course" stroke="#9CA3AF" fontSize={11} />
              <YAxis stroke="#9CA3AF" fontSize={12} allowDecimals={false} />
              <Tooltip contentStyle={{ backgroundColor: '#0B1220', borderColor: '#1E293B' }} />
              <Legend />
              <Bar dataKey="enrolled" fill="#2563EB" radius={[4, 4, 0, 0]} />
              <Bar dataKey="completed" fill="#22C55E" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="4. Assignment Submission Statistics"
          subtitle="Submission status breakdown"
          empty={d.assignmentSubmissionStats.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={d.assignmentSubmissionStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="status" stroke="#9CA3AF" fontSize={11} />
              <YAxis stroke="#9CA3AF" fontSize={12} allowDecimals={false} />
              <Tooltip contentStyle={{ backgroundColor: '#0B1220', borderColor: '#1E293B' }} />
              <Bar dataKey="count" fill="#0EA5E9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="5. Student Performance Distribution"
          subtitle="Evaluated interns grouped by average percentage score"
          empty={d.performanceDistribution.every((b) => b.count === 0)}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={d.performanceDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="band" stroke="#9CA3AF" fontSize={12} />
              <YAxis stroke="#9CA3AF" fontSize={12} allowDecimals={false} />
              <Tooltip contentStyle={{ backgroundColor: '#0B1220', borderColor: '#1E293B' }} />
              <Bar dataKey="count" fill="#22C55E" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="6. Batch-wise Performance"
          subtitle="Average course progress and evaluation score per cohort"
          empty={d.batchWisePerformance.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={d.batchWisePerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="batch" stroke="#9CA3AF" fontSize={11} />
              <YAxis stroke="#9CA3AF" fontSize={12} domain={[0, 100]} />
              <Tooltip contentStyle={{ backgroundColor: '#0B1220', borderColor: '#1E293B' }} />
              <Legend />
              <Bar dataKey="avgCourseProgress" name="Course %" fill="#2563EB" radius={[4, 4, 0, 0]} />
              <Bar dataKey="avgEvaluationScore" name="Eval %" fill="#22C55E" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="7. Technology-wise Internship Distribution"
          subtitle="Intern headcount by technology domain"
          empty={d.technologyDistribution.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={d.technologyDistribution} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis type="number" stroke="#9CA3AF" fontSize={12} allowDecimals={false} />
              <YAxis dataKey="domain" type="category" stroke="#9CA3AF" fontSize={11} width={110} />
              <Tooltip contentStyle={{ backgroundColor: '#0B1220', borderColor: '#1E293B' }} />
              <Bar dataKey="count" fill="#3B82F6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="8. Certificate Issuance Statistics"
          subtitle="Monthly issued vs revoked certificates"
          empty={d.certificateIssuanceStats.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={d.certificateIssuanceStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} />
              <YAxis stroke="#9CA3AF" fontSize={12} allowDecimals={false} />
              <Tooltip contentStyle={{ backgroundColor: '#0B1220', borderColor: '#1E293B' }} />
              <Legend />
              <Bar dataKey="issued" fill="#22C55E" radius={[4, 4, 0, 0]} />
              <Bar dataKey="revoked" fill="#EF4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
};
