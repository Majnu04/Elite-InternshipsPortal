import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, UserCheck } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { EmptyState, LoadingState, PageHeader } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';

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

export { CareerGuidancePage } from '../career/CareerGuidancePage';
