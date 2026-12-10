import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Award, Ban, Download, ExternalLink, Eye, Plus } from 'lucide-react';
import { apiRequest, downloadProtectedFile } from '../../services/api';
import { EmptyState, LoadingState, PageHeader } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { formatDate, getStatusVariant } from '../../utils/format';

export const AdminCertificatesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [internId, setInternId] = useState('');
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const { data: certsData, isLoading } = useQuery({
    queryKey: ['certificates'],
    queryFn: () => apiRequest<{ data: any[] }>('/certificates'),
  });

  const { data: internsData } = useQuery({
    queryKey: ['interns-for-certs'],
    queryFn: () => apiRequest<{ data: { items: any[] } }>('/admin/interns?limit=100'),
  });

  const { data: eligData } = useQuery({
    queryKey: ['cert-eligibility', internId],
    queryFn: () => apiRequest<{ data: any }>(`/certificates/eligibility/${internId}`),
    enabled: Boolean(internId),
  });

  const generateMutation = useMutation({
    mutationFn: () =>
      apiRequest('/certificates/generate', {
        method: 'POST',
        body: JSON.stringify({ internId }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['certificates'] });
      setOpen(false);
      setInternId('');
      setErrMsg(null);
    },
    onError: (e) => setErrMsg(e instanceof Error ? e.message : 'Unable to generate certificate'),
  });

  const revokeMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/certificates/${id}/revoke`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Revoked by administrator' }),
      }),
    onSuccess: () => {
      setErrMsg(null);
      queryClient.invalidateQueries({ queryKey: ['certificates'] });
    },
    onError: (e) => setErrMsg(e instanceof Error ? e.message : 'Unable to revoke certificate'),
  });

  const handleRevoke = (certId: string, label: string) => {
    if (window.confirm(`Revoke certificate ${label}? Public verification will immediately mark it Revoked.`)) {
      revokeMutation.mutate(certId);
    }
  };

  return (
    <div>
      <PageHeader
        title="Certificate Management"
        subtitle="Generate, preview, download, and verify official internship completion certificates with QR validation."
        actions={
          <button type="button" onClick={() => setOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Generate Certificate
          </button>
        }
      />

      {errMsg && !open && (
        <div className="mb-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
          {errMsg}
        </div>
      )}

      {isLoading ? (
        <LoadingState />
      ) : (certsData?.data || []).length === 0 ? (
        <EmptyState
          title="No certificates issued yet"
          description="Certificates are issued once an intern fulfills completion requirements and receives administrator approval."
          icon={Award}
        />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {(certsData?.data || []).map((c) => (
              <div key={c._id} className="eds-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-[#8BB5FF]">{c.certificateId}</p>
                    <p className="mt-0.5 truncate font-semibold text-white">{c.studentName}</p>
                    <p className="text-xs text-[#9CA3AF]">
                      {c.internshipDomain} • {c.internshipDuration}
                    </p>
                  </div>
                  <Badge variant={getStatusVariant(c.status)}>{c.status}</Badge>
                </div>
                <p className="mt-2 text-xs text-[#9CA3AF]">Issued {formatDate(c.issuedAt)}</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link
                    to={`/verify-certificate/${c.certificateId}`}
                    className="btn-secondary px-2.5 py-2 text-xs"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Verify
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      downloadProtectedFile(
                        `/certificates/${c._id}/download`,
                        `Certificate_${c.certificateId}.pdf`
                      )
                    }
                    className="btn-primary px-2.5 py-2 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    PDF
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="eds-card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#1E293B] bg-[#0F172A] text-xs uppercase tracking-wider text-[#9CA3AF]">
                <tr>
                  <th className="px-4 py-3.5">Certificate ID</th>
                  <th className="px-4 py-3.5">Student</th>
                  <th className="px-4 py-3.5">Domain & Duration</th>
                  <th className="px-4 py-3.5">Issued</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B]">
                {(certsData?.data || []).map((c) => (
                  <tr key={c._id}>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#8BB5FF]">
                      {c.certificateId}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-white">{c.studentName}</td>
                    <td className="px-4 py-3.5 text-xs text-[#C7CED9]">
                      {c.internshipDomain} • {c.internshipDuration}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#9CA3AF]">
                      {formatDate(c.issuedAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={getStatusVariant(c.status)}>{c.status}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={`/verify-certificate/${c.certificateId}`}
                          className="btn-secondary px-2.5 py-1.5 text-xs"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Verify
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            downloadProtectedFile(
                              `/certificates/${c._id}/download`,
                              `Certificate_${c.certificateId}.pdf`,
                              true
                            )
                          }
                          className="btn-secondary px-2.5 py-1.5 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Preview
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            downloadProtectedFile(
                              `/certificates/${c._id}/download`,
                              `Certificate_${c.certificateId}.pdf`
                            )
                          }
                          className="btn-secondary px-2.5 py-1.5 text-xs"
                        >
                          <Download className="h-3.5 w-3.5" />
                          PDF
                        </button>
                        {c.status === 'Issued' && (
                          <button
                            type="button"
                            onClick={() => handleRevoke(c._id, c.certificateId)}
                            className="btn-secondary px-2.5 py-1.5 text-xs text-[#F87171]"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            Revoke
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        </>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Generate Completion Certificate"
        subtitle="System verifies course progress, approved assignments, and administrator completion approval."
      >
        {errMsg && (
          <div className="mb-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
            {errMsg}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            generateMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="eds-label">Select Intern</label>
            <select
              required
              className="eds-input"
              value={internId}
              onChange={(e) => setInternId(e.target.value)}
            >
              <option value="">Choose an intern...</option>
              {(internsData?.data?.items || []).map((i) => (
                <option key={i._id} value={i._id}>
                  {i.userId?.name} ({i.internCode}) — {i.status}
                </option>
              ))}
            </select>
          </div>

          {eligData?.data && (
            <div className="rounded-xl border border-[#1E293B] bg-[#020617] p-4 text-xs">
              <p className="font-semibold text-white">Eligibility Verification</p>
              <p className="mt-1 text-[#9CA3AF]">
                Course Progress: {eligData.data.metrics.learning.courseProgressPercentage}% •
                Approved Assignments: {eligData.data.metrics.assignments.approvedAssignments}
              </p>
              {eligData.data.metrics.certificateEligibility.eligible ? (
                <p className="mt-2 font-semibold text-[#4ADE80]">
                  All completion criteria satisfied. Ready to issue certificate.
                </p>
              ) : (
                <ul className="mt-2 space-y-1 text-[#FBBF24]">
                  {eligData.data.metrics.certificateEligibility.reasons.map(
                    (r: string, idx: number) => (
                      <li key={idx}>• {r}</li>
                    )
                  )}
                </ul>
              )}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                generateMutation.isPending ||
                !eligData?.data?.metrics?.certificateEligibility?.eligible
              }
              className="btn-primary"
            >
              {generateMutation.isPending ? 'Issuing Certificate...' : 'Issue Certificate'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
