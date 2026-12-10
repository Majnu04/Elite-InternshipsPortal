import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckSquare, Plus } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { EmptyState, LoadingState, PageHeader } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { formatDate } from '../../utils/format';

export const AdminAssignmentsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    instructions: '',
    assignmentScope: 'INDIVIDUAL',
    batchId: '',
    assignedInternIds: [] as string[],
    deadline: '',
    priority: 'Medium',
    maxMarks: 100,
    criteriaText: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['assignments'],
    queryFn: () => apiRequest<{ data: any[] }>('/assignments'),
  });
  const { data: batchesData } = useQuery({
    queryKey: ['batches'],
    queryFn: () => apiRequest<{ data: any[] }>('/batches'),
  });
  const { data: internsData } = useQuery({
    queryKey: ['interns-for-assign'],
    queryFn: () => apiRequest<{ data: { items: any[] } }>('/admin/interns?limit=100'),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest('/assignments', {
        method: 'POST',
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          instructions: form.instructions,
          assignmentScope: form.assignmentScope,
          batchId: form.assignmentScope === 'BATCH' ? form.batchId : undefined,
          assignedInternIds: form.assignmentScope === 'INDIVIDUAL' ? form.assignedInternIds : [],
          deadline: form.deadline,
          priority: form.priority,
          maxMarks: Number(form.maxMarks),
          evaluationCriteria: form.criteriaText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      setOpen(false);
      setErrMsg(null);
    },
    onError: (e) => setErrMsg(e instanceof Error ? e.message : 'Unable to create assignment'),
  });

  return (
    <div>
      <PageHeader
        title="Assignments"
        subtitle="Create practical projects and tasks for individual interns or entire batches."
        actions={
          <button type="button" onClick={() => setOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Create Assignment
          </button>
        }
      />

      {isLoading ? (
        <LoadingState />
      ) : (data?.data || []).length === 0 ? (
        <EmptyState
          title="No assignments published"
          description="Create an assignment with clear instructions, deadlines, and evaluation criteria."
          icon={CheckSquare}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {(data?.data || []).map((a) => (
            <div key={a._id} className="eds-card p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-heading text-base font-bold text-white">{a.title}</h3>
                  <p className="mt-1 text-xs text-[#8BB5FF]">
                    Scope: {a.assignmentScope}
                    {a.batchId ? ` (${a.batchId.name})` : ''}
                  </p>
                </div>
                <Badge
                  variant={
                    a.priority === 'Critical' || a.priority === 'High' ? 'warning' : 'info'
                  }
                >
                  {a.priority}
                </Badge>
              </div>
              <p className="mt-2 text-xs text-[#9CA3AF]">{a.description}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#1E293B] pt-3 text-xs text-[#C7CED9]">
                <span>Deadline: {formatDate(a.deadline)}</span>
                <span>Max Marks: {a.maxMarks}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Create Assignment"
        maxWidthClass="max-w-2xl"
      >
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
          <div>
            <label className="eds-label">Assignment Title</label>
            <input
              required
              className="eds-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Summary Description</label>
            <textarea
              required
              rows={2}
              className="eds-input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Detailed Instructions</label>
            <textarea
              rows={3}
              className="eds-input"
              value={form.instructions}
              onChange={(e) => setForm({ ...form, instructions: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="eds-label">Deadline</label>
              <input
                type="date"
                required
                className="eds-input"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />
            </div>
            <div>
              <label className="eds-label">Priority</label>
              <select
                className="eds-input"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="eds-label">Maximum Marks</label>
              <input
                type="number"
                min={1}
                required
                className="eds-input"
                value={form.maxMarks}
                onChange={(e) => setForm({ ...form, maxMarks: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="eds-label">Assignment Scope</label>
              <select
                className="eds-input"
                value={form.assignmentScope}
                onChange={(e) => setForm({ ...form, assignmentScope: e.target.value })}
              >
                <option value="INDIVIDUAL">Individual Intern(s)</option>
                <option value="BATCH">Entire Batch</option>
              </select>
            </div>
            {form.assignmentScope === 'BATCH' ? (
              <div>
                <label className="eds-label">Target Batch</label>
                <select
                  required
                  className="eds-input"
                  value={form.batchId}
                  onChange={(e) => setForm({ ...form, batchId: e.target.value })}
                >
                  <option value="">Select Batch...</option>
                  {(batchesData?.data || []).map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="eds-label">Select Intern(s)</label>
                <div className="max-h-36 space-y-1 overflow-y-auto rounded-xl border border-[#1E293B] bg-[#020617] p-2.5">
                  {(internsData?.data?.items || []).map((i) => (
                    <label key={i._id} className="flex items-center gap-2 text-xs text-[#E5E7EB]">
                      <input
                        type="checkbox"
                        checked={form.assignedInternIds.includes(i._id)}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            assignedInternIds: e.target.checked
                              ? [...prev.assignedInternIds, i._id]
                              : prev.assignedInternIds.filter((id) => id !== i._id),
                          }))
                        }
                      />
                      {i.userId?.name} ({i.internCode})
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="eds-label">Evaluation Criteria (one per line)</label>
            <textarea
              rows={2}
              placeholder="Code quality&#10;UI responsiveness&#10;API error handling"
              className="eds-input"
              value={form.criteriaText}
              onChange={(e) => setForm({ ...form, criteriaText: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">
              Publish Assignment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
