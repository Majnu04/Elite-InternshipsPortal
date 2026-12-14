import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { EmptyState, LoadingState, PageHeader } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { formatDate, getStatusVariant } from '../../utils/format';
import {
  ALL_COURSE_CATEGORIES,
  INTERNSHIP_PERIOD_OPTIONS,
  calculateEndDateFromDuration,
  describeDateSpan,
} from '../../constants/domains';

export const AdminProgramsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    code: '',
    description: '',
    technologyDomain: 'Full Stack Web Development',
    durationWeeks: 16,
    durationLabel: '4 Months (16 Weeks)',
    mode: 'Remote',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['programs'],
    queryFn: () => apiRequest<{ data: any[] }>('/internships'),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest('/internships', {
        method: 'POST',
        body: JSON.stringify(form),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['programs'] });
      setOpen(false);
      setErrMsg(null);
    },
    onError: (e) => setErrMsg(e instanceof Error ? e.message : 'Failed to create program'),
  });

  return (
    <div>
      <PageHeader
        title="Internship Programs"
        subtitle="Define structured internship tracks, domains, durations, and delivery modes."
        actions={
          <button type="button" onClick={() => setOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Create Program
          </button>
        }
      />

      {isLoading ? (
        <LoadingState />
      ) : (data?.data || []).length === 0 ? (
        <EmptyState
          title="No internship programs configured"
          description="Create your first internship program track to organize batches and enrollments."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(data?.data || []).map((p) => (
            <div key={p._id} className="eds-card p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-xs text-[#8BB5FF]">{p.code}</span>
                  <h3 className="mt-1 font-heading text-base font-bold text-white">{p.title}</h3>
                </div>
                <Badge variant={p.isActive ? 'success' : 'neutral'}>
                  {p.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-[#9CA3AF]">{p.description}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#C7CED9]">
                <span className="rounded-lg border border-[#1E293B] bg-[#020617] px-2.5 py-1">
                  {p.technologyDomain}
                </span>
                <span className="rounded-lg border border-[#1E293B] bg-[#020617] px-2.5 py-1">
                  {p.durationLabel}
                </span>
                <span className="rounded-lg border border-[#1E293B] bg-[#020617] px-2.5 py-1">
                  {p.mode}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Create Internship Program">
        {errMsg && (
          <div className="mb-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
            {errMsg}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="eds-label">Program Title</label>
              <input
                required
                className="eds-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="eds-label">Program Code</label>
              <input
                required
                placeholder="EDS-FS-2026"
                className="eds-input font-mono uppercase"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="eds-label">Description</label>
            <textarea
              required
              rows={3}
              className="eds-input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="eds-label">Domain</label>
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
              <label className="eds-label">Duration Period</label>
              <select
                required
                className="eds-input"
                value={form.durationWeeks}
                onChange={(e) => {
                  const weeks = Number(e.target.value);
                  const opt = INTERNSHIP_PERIOD_OPTIONS.find((p) => p.weeks === weeks);
                  setForm({
                    ...form,
                    durationWeeks: weeks,
                    durationLabel: opt?.internLabel || `${weeks} Weeks`,
                  });
                }}
              >
                {INTERNSHIP_PERIOD_OPTIONS.map((p) => (
                  <option key={p.weeks} value={p.weeks}>
                    {p.label}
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
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">
              Create Program
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const AdminBatchesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    code: '',
    programId: '',
    technologyDomain: 'Full Stack Web Development',
    startDate: '',
    endDate: '',
    maxCapacity: 50,
    status: 'Active',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['batches'],
    queryFn: () => apiRequest<{ data: any[] }>('/batches'),
  });
  const { data: programsData } = useQuery({
    queryKey: ['programs'],
    queryFn: () => apiRequest<{ data: any[] }>('/internships'),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest('/batches', {
        method: 'POST',
        body: JSON.stringify(form),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches'] });
      setOpen(false);
      setErrMsg(null);
    },
    onError: (e) => setErrMsg(e instanceof Error ? e.message : 'Failed to create batch'),
  });

  return (
    <div>
      <PageHeader
        title="Internship Batches"
        subtitle="Organize internship cohorts, start/end schedules, and batch-level capacity."
        actions={
          <button type="button" onClick={() => setOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Create Batch
          </button>
        }
      />

      {isLoading ? (
        <LoadingState />
      ) : (data?.data || []).length === 0 ? (
        <EmptyState
          title="No batches created"
          description="Create an internship batch under an existing program to assign interns."
        />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {(data?.data || []).map((b) => (
              <div key={b._id} className="eds-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{b.name}</p>
                    <p className="font-mono text-xs text-[#8BB5FF]">{b.code}</p>
                  </div>
                  <Badge variant={getStatusVariant(b.status)}>{b.status}</Badge>
                </div>
                <p className="mt-2 text-xs text-[#C7CED9]">
                  {b.programId?.title || '—'} ({b.technologyDomain})
                </p>
                <div className="mt-2 flex items-center justify-between text-xs text-[#9CA3AF]">
                  <span>
                    {formatDate(b.startDate)} – {formatDate(b.endDate)}
                  </span>
                  <span className="text-white">
                    {b.internCount} / {b.maxCapacity}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="eds-card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#1E293B] bg-[#0F172A] text-xs uppercase tracking-wider text-[#9CA3AF]">
                  <tr>
                    <th className="px-4 py-3.5">Batch</th>
                    <th className="px-4 py-3.5">Program</th>
                    <th className="px-4 py-3.5">Schedule</th>
                    <th className="px-4 py-3.5">Interns</th>
                    <th className="px-4 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B]">
                  {(data?.data || []).map((b) => (
                    <tr key={b._id}>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-white">{b.name}</p>
                        <p className="font-mono text-xs text-[#8BB5FF]">{b.code}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#C7CED9]">
                        {b.programId?.title || '—'} ({b.technologyDomain})
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#C7CED9]">
                        {formatDate(b.startDate)} – {formatDate(b.endDate)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-white">
                        {b.internCount} / {b.maxCapacity}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={getStatusVariant(b.status)}>{b.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Create Internship Batch">
        {errMsg && (
          <div className="mb-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
            {errMsg}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="eds-label">Batch Name</label>
              <input
                required
                placeholder="Winter 2026 Cohort A"
                className="eds-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="eds-label">Batch Code</label>
              <input
                required
                placeholder="BATCH-2026-A"
                className="eds-input font-mono uppercase"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="eds-label">Program</label>
              <select
                required
                className="eds-input"
                value={form.programId}
                onChange={(e) => {
                  const pId = e.target.value;
                  const prog = (programsData?.data || []).find((p) => p._id === pId);
                  const durLabel = prog?.durationLabel || '4 Months (16 Weeks)';
                  const autoEnd = form.startDate
                    ? calculateEndDateFromDuration(form.startDate, durLabel)
                    : form.endDate;
                  setForm({
                    ...form,
                    programId: pId,
                    ...(prog?.technologyDomain ? { technologyDomain: prog.technologyDomain } : {}),
                    ...(autoEnd ? { endDate: autoEnd } : {}),
                  });
                }}
              >
                <option value="">Select Program...</option>
                {(programsData?.data || []).map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.title}
                  </option>
                ))}
              </select>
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
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="eds-label">Start Date</label>
              <input
                type="date"
                required
                className="eds-input"
                value={form.startDate}
                onChange={(e) => {
                  const s = e.target.value;
                  const prog = (programsData?.data || []).find((p) => p._id === form.programId);
                  const autoEnd = calculateEndDateFromDuration(
                    s,
                    prog?.durationLabel || '4 Months (16 Weeks)'
                  );
                  setForm({ ...form, startDate: s, ...(autoEnd ? { endDate: autoEnd } : {}) });
                }}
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
              {describeDateSpan(form.startDate, form.endDate) && (
                <p className="mt-1 text-[11px] text-[#8BB5FF]">
                  {describeDateSpan(form.startDate, form.endDate)}
                </p>
              )}
            </div>
            <div>
              <label className="eds-label">Status</label>
              <select
                className="eds-input"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Upcoming">Upcoming</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">
              Create Batch
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
