import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ClipboardCheck, Download, ExternalLink, FileText } from 'lucide-react';
import { apiRequest, downloadProtectedFile } from '../../services/api';
import { EmptyState, LoadingState, PageHeader } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { formatDateTime, getStatusVariant } from '../../utils/format';

export const AdminSubmissionsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedSub, setSelectedSub] = useState<any | null>(null);
  const [decision, setDecision] = useState('Approved');
  const [marks, setMarks] = useState(85);
  const [feedback, setFeedback] = useState('');
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['submissions'],
    queryFn: () => apiRequest<{ data: any[] }>('/submissions'),
  });

  const reviewMutation = useMutation({
    mutationFn: () =>
      apiRequest(`/submissions/${selectedSub._id}/review`, {
        method: 'PATCH',
        body: JSON.stringify({ decision, marks: Number(marks), feedback }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      queryClient.invalidateQueries({ queryKey: ['evaluations'] });
      setSelectedSub(null);
      setFeedback('');
      setErrMsg(null);
    },
    onError: (e) => setErrMsg(e instanceof Error ? e.message : 'Unable to save review'),
  });

  return (
    <div>
      <PageHeader
        title="Submissions & Reviews"
        subtitle="Inspect submitted GitHub links, deployed URLs, and attachments, and record structured evaluations."
      />

      {isLoading ? (
        <LoadingState />
      ) : (data?.data || []).length === 0 ? (
        <EmptyState
          title="No submissions received yet"
          description="Student assignment submissions will appear here for evaluation."
          icon={FileText}
        />
      ) : (
        <div className="space-y-4">
          {(data?.data || []).map((s) => (
            <div key={s._id} className="eds-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-heading text-base font-bold text-white">
                      {s.assignmentId?.title}
                    </h3>
                    <Badge variant={getStatusVariant(s.status)}>{s.status}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    Intern: <span className="text-white">{s.internId?.userId?.name}</span> (
                    {s.internId?.internCode}) • Attempt #{s.attemptNumber} • Submitted{' '}
                    {formatDateTime(s.submittedAt)}
                  </p>
                  {s.comments && <p className="mt-2 text-xs text-[#C7CED9]">"{s.comments}"</p>}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {s.githubUrl && (
                    <a
                      href={s.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      GitHub
                    </a>
                  )}
                  {s.deployedUrl && (
                    <a
                      href={s.deployedUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Live URL
                    </a>
                  )}
                  {(s.fileIds || []).map((f: any) => (
                    <button
                      key={f._id}
                      type="button"
                      onClick={() =>
                        downloadProtectedFile(`/documents/${f._id}/download`, f.fileName)
                      }
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {f.fileName}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSub(s);
                      setMarks(s.latestMarks ?? s.assignmentId?.maxMarks ?? 100);
                      setDecision(s.status === 'Approved' ? 'Approved' : 'Approved');
                      setFeedback(s.latestFeedback || '');
                    }}
                    className="btn-primary px-3 py-1.5 text-xs"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" />
                    Evaluate
                  </button>
                </div>
              </div>

              {s.latestFeedback && (
                <div className="mt-3 rounded-xl border border-[#1E293B] bg-[#020617] px-4 py-2.5 text-xs">
                  <span className="font-semibold text-[#8BB5FF]">
                    Latest Evaluation ({s.latestMarks}/{s.assignmentId?.maxMarks}):
                  </span>{' '}
                  <span className="text-[#C7CED9]">{s.latestFeedback}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selectedSub)}
        onClose={() => setSelectedSub(null)}
        title={`Evaluate Submission: ${selectedSub?.assignmentId?.title || ''}`}
        subtitle={`Intern: ${selectedSub?.internId?.userId?.name || ''}`}
      >
        {errMsg && (
          <div className="mb-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
            {errMsg}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            reviewMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="eds-label">Evaluation Decision</label>
              <select
                className="eds-input"
                value={decision}
                onChange={(e) => setDecision(e.target.value)}
              >
                <option value="Approved">Approved</option>
                <option value="Revision Required">Revision Required</option>
                <option value="Rejected">Rejected</option>
                <option value="Under Review">Under Review</option>
              </select>
            </div>
            <div>
              <label className="eds-label">
                Marks (Max {selectedSub?.assignmentId?.maxMarks || 100})
              </label>
              <input
                type="number"
                min={0}
                max={selectedSub?.assignmentId?.maxMarks || 100}
                required
                className="eds-input"
                value={marks}
                onChange={(e) => setMarks(Number(e.target.value))}
              />
            </div>
          </div>
          <div>
            <label className="eds-label">Detailed Mentor Feedback</label>
            <textarea
              required
              rows={4}
              placeholder="Provide constructive technical review and actionable feedback..."
              className="eds-input"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setSelectedSub(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={reviewMutation.isPending} className="btn-primary">
              Submit Evaluation
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const AdminEvaluationsPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['evaluations'],
    queryFn: () => apiRequest<{ data: any[] }>('/evaluations'),
  });

  return (
    <div>
      <PageHeader
        title="Evaluation History"
        subtitle="Complete audit trail of marks, decisions, and mentor feedback."
      />
      {isLoading ? (
        <LoadingState />
      ) : (data?.data || []).length === 0 ? (
        <EmptyState
          title="No evaluations recorded"
          description="Evaluations appear here once mentors or admins review submitted work."
        />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {(data?.data || []).map((ev) => (
              <div key={ev._id} className="eds-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">{ev.assignmentId?.title}</p>
                    <p className="text-xs text-[#9CA3AF]">
                      {ev.internId?.userId?.name} ({ev.internId?.internCode})
                    </p>
                  </div>
                  <Badge variant={getStatusVariant(ev.decision)}>{ev.decision}</Badge>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-[#C7CED9]">
                  <span className="font-mono text-white">
                    {ev.marks} / {ev.maxMarks}
                  </span>
                  <span className="text-[#64748B]">{formatDateTime(ev.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="eds-card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#1E293B] bg-[#0F172A] text-xs uppercase tracking-wider text-[#9CA3AF]">
                  <tr>
                    <th className="px-4 py-3.5">Assignment</th>
                    <th className="px-4 py-3.5">Intern</th>
                    <th className="px-4 py-3.5">Score</th>
                    <th className="px-4 py-3.5">Decision</th>
                    <th className="px-4 py-3.5">Evaluator</th>
                    <th className="px-4 py-3.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B]">
                  {(data?.data || []).map((ev) => (
                    <tr key={ev._id}>
                      <td className="px-4 py-3.5 font-semibold text-white">
                        {ev.assignmentId?.title}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#C7CED9]">
                        {ev.internId?.userId?.name} ({ev.internId?.internCode})
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-white">
                        {ev.marks} / {ev.maxMarks}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={getStatusVariant(ev.decision)}>{ev.decision}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#9CA3AF]">
                        {ev.evaluatorId?.name}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#64748B]">
                        {formatDateTime(ev.createdAt)}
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
