import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckSquare, Download, ExternalLink, FileText, Upload } from 'lucide-react';
import { apiRequest, downloadProtectedFile } from '../../services/api';
import { EmptyState, LoadingState, PageHeader } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { formatDate, formatDateTime, getStatusVariant } from '../../utils/format';

export const StudentAssignmentsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<any | null>(null);
  const [githubUrl, setGithubUrl] = useState('');
  const [deployedUrl, setDeployedUrl] = useState('');
  const [comments, setComments] = useState('');
  const [files, setFiles] = useState<FileList | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['student-assignments'],
    queryFn: () => apiRequest<{ data: any[] }>('/assignments'),
  });

  const submitMutation = useMutation({
    mutationFn: () => {
      const fd = new FormData();
      fd.append('assignmentId', selected._id);
      if (githubUrl) fd.append('githubUrl', githubUrl);
      if (deployedUrl) fd.append('deployedUrl', deployedUrl);
      if (comments) fd.append('comments', comments);
      if (files) {
        Array.from(files).forEach((f) => fd.append('files', f));
      }
      return apiRequest('/submissions', { method: 'POST', body: fd });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-assignments'] });
      queryClient.invalidateQueries({ queryKey: ['student-submissions'] });
      queryClient.invalidateQueries({ queryKey: ['student-dashboard'] });
      setSelected(null);
      setGithubUrl('');
      setDeployedUrl('');
      setComments('');
      setFiles(null);
      setErrMsg(null);
    },
    onError: (e) => setErrMsg(e instanceof Error ? e.message : 'Submission failed'),
  });

  return (
    <div>
      <PageHeader
        title="Assignments"
        subtitle="Review assigned tasks, download reference materials, and submit project deliverables."
      />

      {isLoading ? (
        <LoadingState />
      ) : (data?.data || []).length === 0 ? (
        <EmptyState
          title="No assignments assigned"
          description="Practical projects and coding tasks assigned to you or your batch appear here."
          icon={CheckSquare}
        />
      ) : (
        <div className="space-y-4">
          {(data?.data || []).map((a) => {
            const sub = a.mySubmission;
            const canSubmit = !sub || sub.status === 'Revision Required' || sub.status === 'Rejected';
            return (
              <div key={a._id} className="eds-card p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-heading text-lg font-bold text-white">{a.title}</h3>
                      <Badge variant={getStatusVariant(a.effectiveStatus)}>
                        {a.effectiveStatus}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-[#8BB5FF]">
                      Deadline: {formatDate(a.deadline)} • Max Marks: {a.maxMarks} • Priority:{' '}
                      {a.priority}
                    </p>
                  </div>
                  {canSubmit && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(a);
                        setErrMsg(null);
                        setComments('');
                        setFiles(null);
                        setGithubUrl(sub?.githubUrl || '');
                        setDeployedUrl(sub?.deployedUrl || '');
                      }}
                      className="btn-primary text-xs"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {sub ? 'Resubmit Work' : 'Submit Work'}
                    </button>
                  )}
                </div>

                <p className="mt-3 text-sm text-[#C7CED9]">{a.description}</p>
                {a.instructions && (
                  <div className="mt-3 whitespace-pre-line rounded-xl border border-[#1E293B] bg-[#020617] p-3 text-xs text-[#9CA3AF]">
                    {a.instructions}
                  </div>
                )}

                {sub?.latestFeedback && (
                  <div className="mt-3 rounded-xl border border-[#2563EB]/30 bg-[#2563EB]/10 p-3 text-xs">
                    <span className="font-semibold text-white">Mentor Feedback:</span>{' '}
                    <span className="text-[#E5E7EB]">{sub.latestFeedback}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Submit Assignment: ${selected?.title || ''}`}
      >
        {errMsg && (
          <div className="mb-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
            {errMsg}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="eds-label">GitHub Repository URL</label>
            <input
              type="url"
              placeholder="https://github.com/username/repository"
              className="eds-input"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
            />
          </div>
          <div>
            <label className="eds-label">Deployed Project URL (Optional)</label>
            <input
              type="url"
              placeholder="https://project.vercel.app"
              className="eds-input"
              value={deployedUrl}
              onChange={(e) => setDeployedUrl(e.target.value)}
            />
          </div>
          <div>
            <label className="eds-label">Upload Permitted Files (PDF, ZIP, Docs, Images)</label>
            <input
              type="file"
              multiple
              className="eds-input text-xs"
              onChange={(e) => setFiles(e.target.files)}
            />
          </div>
          <div>
            <label className="eds-label">Submission Comments</label>
            <textarea
              rows={3}
              className="eds-input"
              value={comments}
              onChange={(e) => setComments(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setSelected(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitMutation.isPending} className="btn-primary">
              {submitMutation.isPending ? 'Submitting...' : 'Submit Assignment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const StudentSubmissionsPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['student-submissions'],
    queryFn: () => apiRequest<{ data: any[] }>('/submissions'),
  });

  return (
    <div>
      <PageHeader
        title="My Submissions"
        subtitle="Track submission history, evaluation scores, and mentor feedback."
      />
      {isLoading ? (
        <LoadingState />
      ) : (data?.data || []).length === 0 ? (
        <EmptyState
          title="No submissions yet"
          description="Submit your assigned tasks from the Assignments section."
          icon={FileText}
        />
      ) : (
        <div className="space-y-4">
          {(data?.data || []).map((s) => (
            <div key={s._id} className="eds-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-heading text-base font-bold text-white">
                    {s.assignmentId?.title}
                  </h3>
                  <p className="text-xs text-[#9CA3AF]">
                    Attempt #{s.attemptNumber} • Submitted {formatDateTime(s.submittedAt)}
                  </p>
                </div>
                <Badge variant={getStatusVariant(s.status)}>{s.status}</Badge>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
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
                    Live Deployment
                  </a>
                )}
                {(s.fileIds || []).map((f: any) => (
                  <button
                    key={f._id}
                    type="button"
                    onClick={() => downloadProtectedFile(`/documents/${f._id}/download`, f.fileName)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {f.fileName}
                  </button>
                ))}
              </div>
              {s.latestFeedback && (
                <div className="mt-3 rounded-xl border border-[#1E293B] bg-[#020617] p-3 text-xs">
                  <span className="font-semibold text-[#8BB5FF]">
                    Marks: {s.latestMarks}/{s.assignmentId?.maxMarks} —
                  </span>{' '}
                  <span className="text-[#E5E7EB]">{s.latestFeedback}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
