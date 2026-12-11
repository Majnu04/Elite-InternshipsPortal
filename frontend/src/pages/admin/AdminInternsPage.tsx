import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Eye, Search, UserPlus } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { InternProfile, PaginationMeta } from '../../types';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { formatDate, getStatusVariant } from '../../utils/format';
import { ALL_COURSE_CATEGORIES } from '../../constants/domains';

interface InternsRes {
  data: {
    items: InternProfile[];
    pagination: PaginationMeta;
  };
}

export const AdminInternsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [batchId, setBatchId] = useState('');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    college: '',
    department: '',
    degree: 'B.Tech',
    graduationYear: new Date().getFullYear(),
    internshipRole: '',
    technologyDomain: 'Full Stack Web Development',
    mode: 'Remote',
    startDate: '',
    endDate: '',
    durationLabel: '12 Weeks',
    programId: '',
    batchId: '',
    mentorId: '',
    status: 'Selected',
  });

  const queryParams = new URLSearchParams({
    page: String(page),
    limit: '10',
    ...(search ? { search } : {}),
    ...(status ? { status } : {}),
    ...(batchId ? { batchId } : {}),
  }).toString();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-interns', queryParams],
    queryFn: () => apiRequest<InternsRes>(`/admin/interns?${queryParams}`),
  });

  const { data: programsData } = useQuery({
    queryKey: ['programs'],
    queryFn: () => apiRequest<{ data: { _id: string; title: string; code: string }[] }>('/internships'),
  });
  const { data: batchesData } = useQuery({
    queryKey: ['batches'],
    queryFn: () => apiRequest<{ data: { _id: string; name: string; code: string }[] }>('/batches'),
  });
  const { data: mentorsData } = useQuery({
    queryKey: ['mentors'],
    queryFn: () =>
      apiRequest<{ data: { _id: string; userId?: { name: string } }[] }>('/mentors'),
  });

  const createMutation = useMutation({
    mutationFn: (payload: typeof form) =>
      apiRequest('/admin/interns', {
        method: 'POST',
        body: JSON.stringify({
          ...payload,
          programId: payload.programId || undefined,
          batchId: payload.batchId || undefined,
          mentorId: payload.mentorId || undefined,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-interns'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      setCreateOpen(false);
      setFormError(null);
      setForm({
        name: '',
        email: '',
        password: '',
        phone: '',
        college: '',
        department: '',
        degree: 'B.Tech',
        graduationYear: new Date().getFullYear(),
        internshipRole: '',
        technologyDomain: 'Full Stack Web Development',
        mode: 'Remote',
        startDate: '',
        endDate: '',
        durationLabel: '12 Weeks',
        programId: '',
        batchId: '',
        mentorId: '',
        status: 'Selected',
      });
    },
    onError: (err) => {
      setFormError(err instanceof Error ? err.message : 'Unable to create intern');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    createMutation.mutate(form);
  };

  return (
    <div>
      <PageHeader
        title="Intern Management"
        subtitle="Provision intern accounts, manage internship lifecycles, and inspect student progress."
        actions={
          <button type="button" onClick={() => setCreateOpen(true)} className="btn-primary">
            <UserPlus className="h-4 w-4" />
            Add Intern
          </button>
        }
      />

      <div className="eds-card mb-6 p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
            <input
              type="text"
              placeholder="Search by name, email, ID, college..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="eds-input pl-10"
            />
          </div>
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="eds-input"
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
          <select
            aria-label="Filter by batch"
            value={batchId}
            onChange={(e) => {
              setBatchId(e.target.value);
              setPage(1);
            }}
            className="eds-input"
          >
            <option value="">All Batches</option>
            {(batchesData?.data || []).map((b) => (
              <option key={b._id} value={b._id}>
                {b.name} ({b.code})
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : error || !data ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Failed to fetch interns'}
          onRetry={() => refetch()}
        />
      ) : data.data.items.length === 0 ? (
        <EmptyState
          title="No interns found"
          description="Add your first intern account or adjust the active search filters."
          action={
            <button type="button" onClick={() => setCreateOpen(true)} className="btn-primary">
              <UserPlus className="h-4 w-4" />
              Add Intern
            </button>
          }
        />
      ) : (
        <>
          {/* Mobile Card List */}
          <div className="space-y-3 md:hidden">
            {data.data.items.map((intern) => (
              <div key={intern._id} className="eds-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">{intern.userId?.name}</p>
                    <p className="truncate text-xs text-[#9CA3AF]">{intern.userId?.email}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#8BB5FF]">
                      {intern.internCode}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant={getStatusVariant(intern.status)}>{intern.status}</Badge>
                    {intern.userId?.isActive === false && (
                      <Badge variant="danger">Deactivated</Badge>
                    )}
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#1E293B] pt-3 text-xs text-[#C7CED9]">
                  <div>
                    <span className="text-[#9CA3AF]">Role:</span> {intern.internshipRole}
                  </div>
                  <div>
                    <span className="text-[#9CA3AF]">Domain:</span> {intern.technologyDomain}
                  </div>
                  <div>
                    <span className="text-[#9CA3AF]">Batch:</span>{' '}
                    {intern.batchId?.name || 'Unassigned'}
                  </div>
                  <div>
                    <span className="text-[#9CA3AF]">Mentor:</span>{' '}
                    {intern.mentorId?.userId?.name || 'Unassigned'}
                  </div>
                </div>
                <Link
                  to={`/admin/interns/${intern._id}`}
                  className="btn-secondary mt-3 w-full py-2 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Monitor Intern
                </Link>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="eds-card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#1E293B] bg-[#0F172A] text-xs uppercase tracking-wider text-[#9CA3AF]">
                  <tr>
                    <th className="px-4 py-3.5">Intern</th>
                    <th className="px-4 py-3.5">Role & Domain</th>
                    <th className="px-4 py-3.5">Batch & Mentor</th>
                    <th className="px-4 py-3.5">Duration</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B]">
                  {data.data.items.map((intern) => (
                    <tr key={intern._id} className="transition hover:bg-[#0F172A]/60">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-white">{intern.userId?.name}</p>
                        <p className="text-xs text-[#9CA3AF]">{intern.userId?.email}</p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#8BB5FF]">
                          {intern.internCode}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-white">{intern.internshipRole}</p>
                        <p className="text-xs text-[#9CA3AF]">{intern.technologyDomain}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#C7CED9]">
                        <p>Batch: {intern.batchId?.name || 'Unassigned'}</p>
                        <p className="text-[#9CA3AF]">
                          Mentor: {intern.mentorId?.userId?.name || 'Unassigned'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#C7CED9]">
                        <p>{intern.durationLabel}</p>
                        <p className="text-[#9CA3AF]">
                          {formatDate(intern.startDate)} – {formatDate(intern.endDate)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-1">
                          <Badge variant={getStatusVariant(intern.status)}>{intern.status}</Badge>
                          {intern.userId?.isActive === false && (
                            <Badge variant="danger">Deactivated</Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          to={`/admin/interns/${intern._id}`}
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

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add New Intern"
        subtitle="Create an authenticated student account and structured internship record."
        maxWidthClass="max-w-3xl"
      >
        {formError && (
          <div className="mb-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-sm text-[#FCA5A5]">
            {formError}
          </div>
        )}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="eds-label">Full Name</label>
            <input
              required
              className="eds-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Email Address</label>
            <input
              type="email"
              required
              className="eds-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Initial Password (min 8 chars)</label>
            <input
              type="password"
              required
              minLength={8}
              className="eds-input"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Phone</label>
            <input
              className="eds-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">College / University</label>
            <input
              required
              className="eds-input"
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Department</label>
            <input
              required
              className="eds-input"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Degree</label>
            <input
              required
              className="eds-input"
              value={form.degree}
              onChange={(e) => setForm({ ...form, degree: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Graduation Year</label>
            <input
              type="number"
              required
              className="eds-input"
              value={form.graduationYear}
              onChange={(e) => setForm({ ...form, graduationYear: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="eds-label">Internship Role</label>
            <input
              required
              placeholder="e.g., Full Stack Developer Intern"
              className="eds-input"
              value={form.internshipRole}
              onChange={(e) => setForm({ ...form, internshipRole: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Technology Domain</label>
            <select
              required
              className="eds-input"
              value={form.technologyDomain}
              onChange={(e) => setForm({ ...form, technologyDomain: e.target.value })}
            >
              {ALL_COURSE_CATEGORIES.map((dom) => (
                <option key={dom} value={dom}>
                  {dom}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="eds-label">Mode</label>
            <select
              className="eds-input"
              value={form.mode}
              onChange={(e) => setForm({ ...form, mode: e.target.value })}
            >
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>
          <div>
            <label className="eds-label">Duration Label</label>
            <input
              required
              placeholder="e.g., 12 Weeks"
              className="eds-input"
              value={form.durationLabel}
              onChange={(e) => setForm({ ...form, durationLabel: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Start Date</label>
            <input
              type="date"
              required
              className="eds-input"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">End Date</label>
            <input
              type="date"
              required
              className="eds-input"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Program</label>
            <select
              className="eds-input"
              value={form.programId}
              onChange={(e) => setForm({ ...form, programId: e.target.value })}
            >
              <option value="">Optional</option>
              {(programsData?.data || []).map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="eds-label">Batch</label>
            <select
              className="eds-input"
              value={form.batchId}
              onChange={(e) => setForm({ ...form, batchId: e.target.value })}
            >
              <option value="">Unassigned</option>
              {(batchesData?.data || []).map((b) => (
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
              value={form.mentorId}
              onChange={(e) => setForm({ ...form, mentorId: e.target.value })}
            >
              <option value="">Unassigned</option>
              {(mentorsData?.data || []).map((m) => (
                <option key={m._id} value={m._id}>
                  {m.userId?.name || 'Mentor'}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="eds-label">Initial Status</label>
            <select
              className="eds-input"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              {['Selected', 'Offered', 'Accepted', 'Active', 'On Hold'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-2 flex justify-end gap-3 sm:col-span-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">
              {createMutation.isPending ? 'Creating...' : 'Create Intern Account'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
