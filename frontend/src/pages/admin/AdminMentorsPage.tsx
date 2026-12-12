import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, GraduationCap, Plus, Sparkles, UserCheck } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { EmptyState, LoadingState, PageHeader } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { formatDate } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';

export const AdminMentorsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    designation: 'Senior Software Engineer',
    department: 'Engineering',
    specializationsText: 'React, Node.js, TypeScript',
    phone: '',
    maxInterns: 20,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['mentors'],
    queryFn: () => apiRequest<{ data: any[] }>('/mentors'),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest('/mentors', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          designation: form.designation,
          department: form.department,
          specializations: form.specializationsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          phone: form.phone,
          maxInterns: Number(form.maxInterns),
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mentors'] });
      setOpen(false);
      setErrMsg(null);
    },
    onError: (e) => setErrMsg(e instanceof Error ? e.message : 'Unable to create mentor'),
  });

  return (
    <div>
      <PageHeader
        title="Mentors"
        subtitle="Manage restricted mentor accounts, specializations, and intern capacity."
        actions={
          <button type="button" onClick={() => setOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add Mentor
          </button>
        }
      />

      {isLoading ? (
        <LoadingState />
      ) : (data?.data || []).length === 0 ? (
        <EmptyState
          title="No mentors created"
          description="Create mentor accounts so technical leads can monitor and evaluate assigned interns."
          icon={UserCheck}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(data?.data || []).map((m) => (
            <div key={m._id} className="eds-card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-heading text-base font-bold text-white">{m.userId?.name}</h3>
                  <p className="text-xs text-[#8BB5FF]">{m.designation}</p>
                  <p className="text-xs text-[#9CA3AF]">{m.userId?.email}</p>
                </div>
                <Badge variant={m.isActive ? 'success' : 'danger'}>
                  {m.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {(m.specializations || []).map((s: string, idx: number) => (
                  <span
                    key={idx}
                    className="rounded-lg border border-[#1E293B] bg-[#020617] px-2 py-0.5 text-[11px] text-[#C7CED9]"
                  >
                    {s}
                  </span>
                ))}
              </div>
              <p className="mt-4 border-t border-[#1E293B] pt-3 text-xs text-[#9CA3AF]">
                Assigned Interns: <span className="text-white">{m.assignedInternCount}</span> /{' '}
                {m.maxInterns}
              </p>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Create Mentor Account">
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
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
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
            <label className="eds-label">Email</label>
            <input
              type="email"
              required
              className="eds-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Initial Password</label>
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
            <label className="eds-label">Designation</label>
            <input
              required
              className="eds-input"
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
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
          <div className="sm:col-span-2">
            <label className="eds-label">Specializations (comma separated)</label>
            <input
              className="eds-input"
              value={form.specializationsText}
              onChange={(e) => setForm({ ...form, specializationsText: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-3 sm:col-span-2">
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">
              Create Mentor
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

const CAREER_CATEGORIES = [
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
];

export const CareerGuidancePage: React.FC = () => {
  const { user } = useAuth();
  const canPublish = user?.role !== 'STUDENT';
  const canProvision = user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN';
  const queryClient = useQueryClient();
  const [category, setCategory] = useState('');
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<{ message: string; tone: 'success' | 'error' } | null>(null);
  const [form, setForm] = useState({
    title: '',
    category: 'Resume Preparation',
    summary: '',
    content: '',
    externalUrl: '',
    targetDomain: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['career-resources', category],
    queryFn: () =>
      apiRequest<{ data: any[] }>(
        `/career${category ? `?category=${encodeURIComponent(category)}` : ''}`
      ),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest('/career', {
        method: 'POST',
        body: JSON.stringify(form),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['career-resources'] });
      setOpen(false);
      setForm({
        title: '',
        category: 'Resume Preparation',
        summary: '',
        content: '',
        externalUrl: '',
        targetDomain: '',
      });
    },
  });

  const seedCareerMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ data: { resourcesSeeded: number } }>('/career/provision-starter-library', {
        method: 'POST',
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['career-resources'] });
      setNotice({
        message: `${res.data?.resourcesSeeded ?? 0} professional career resources are now published.`,
        tone: 'success',
      });
    },
    onError: (e) =>
      setNotice({
        message: e instanceof Error ? e.message : 'Could not provision career resources',
        tone: 'error',
      }),
  });

  return (
    <div>
      <PageHeader
        title="Career Development & Guidance"
        subtitle="Structured career preparation resources, interview guides, roadmaps, and mentorship announcements."
        actions={
          <div className="flex flex-wrap gap-2">
            {canProvision && (
              <button
                type="button"
                onClick={() => seedCareerMutation.mutate()}
                disabled={seedCareerMutation.isPending}
                className="btn-secondary"
              >
                <Sparkles className="h-4 w-4" />
                {seedCareerMutation.isPending
                  ? 'Adding Resources...'
                  : 'Add Starter Resources'}
              </button>
            )}
            {canPublish && (
              <button type="button" onClick={() => setOpen(true)} className="btn-primary">
                <Plus className="h-4 w-4" />
                Publish Resource
              </button>
            )}
          </div>
        }
      />

      {notice && (
        <div
          className={`mb-4 rounded-xl border px-4 py-3 text-sm ${
            notice.tone === 'success'
              ? 'border-[#22C55E]/35 bg-[#22C55E]/10 text-[#4ADE80]'
              : 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#FCA5A5]'
          }`}
        >
          {notice.message}
        </div>
      )}

      <div className="eds-card mb-6 flex flex-nowrap gap-2 overflow-x-auto p-3 sm:flex-wrap">
        <button
          type="button"
          onClick={() => setCategory('')}
          className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold ${
            category === '' ? 'bg-[#2563EB] text-white' : 'bg-[#020617] text-[#9CA3AF]'
          }`}
        >
          All Topics
        </button>
        {CAREER_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold ${
              category === cat ? 'bg-[#2563EB] text-white' : 'bg-[#020617] text-[#9CA3AF]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingState />
      ) : (data?.data || []).length === 0 ? (
        <EmptyState
          title="No career resources available"
          description="Career guides, interview prep modules, and mentorship announcements published by Elite Digital Solutions appear here in Elite CareerHub."
          icon={GraduationCap}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {(data?.data || []).map((r) => (
            <div key={r._id} className="eds-card p-6">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Badge variant="info">{r.category}</Badge>
                  <h3 className="mt-2 font-heading text-lg font-bold text-white">{r.title}</h3>
                </div>
                <span className="text-xs text-[#64748B]">{formatDate(r.createdAt)}</span>
              </div>
              <p className="mt-2 text-xs font-medium text-[#8BB5FF]">{r.summary}</p>
              <div className="mt-3 whitespace-pre-line text-sm text-[#C7CED9]">{r.content}</div>
              {r.externalUrl && (
                <a
                  href={r.externalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary mt-4 text-xs"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open External Resource
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Publish Career Resource">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="eds-label">Title</label>
            <input
              required
              className="eds-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="eds-label">Category</label>
              <select
                className="eds-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CAREER_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="eds-label">Target Domain (Optional)</label>
              <input
                className="eds-input"
                value={form.targetDomain}
                onChange={(e) => setForm({ ...form, targetDomain: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="eds-label">Summary</label>
            <input
              required
              className="eds-input"
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Detailed Guide / Content</label>
            <textarea
              required
              rows={5}
              className="eds-input"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">External Link (Optional)</label>
            <input
              type="url"
              className="eds-input"
              value={form.externalUrl}
              onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">
              Publish
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
