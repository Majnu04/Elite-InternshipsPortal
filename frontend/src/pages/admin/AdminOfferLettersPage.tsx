import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Eye, FileBadge, RefreshCw } from 'lucide-react';
import { apiRequest, downloadProtectedFile } from '../../services/api';
import { EmptyState, LoadingState, PageHeader } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { formatDate, getStatusVariant } from '../../utils/format';
import {
  INTERNSHIP_PERIOD_OPTIONS,
  calculateEndDateFromDuration,
  describeDateSpan,
} from '../../constants/domains';

function normalizeToPresetDuration(raw?: string): string {
  const val = (raw || '').trim();
  const low = val.toLowerCase();
  if (!val || low === '16 weeks' || low === '16 weeks (4 months)' || low === '4 months' || low === '4 months (16 weeks)') {
    return '4 Months (16 Weeks)';
  }
  if (low === '12 weeks' || low === '12 weeks (3 months)' || low === '3 months' || low === '3 months (12 weeks)') {
    return '3 Months (12 Weeks)';
  }
  if (low === '8 weeks' || low === '8 weeks (2 months)' || low === '2 months' || low === '2 months (8 weeks)') {
    return '2 Months (8 Weeks)';
  }
  if (low === '4 weeks' || low === '4 weeks (1 month)' || low === '1 month' || low === '1 month (4 weeks)') {
    return '1 Month (4 Weeks)';
  }
  return val;
}

export const AdminOfferLettersPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [internId, setInternId] = useState('');
  const [durationLabel, setDurationLabel] = useState('4 Months (16 Weeks)');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [monthlyStipend, setMonthlyStipend] = useState('0');
  const [offerValidTill, setOfferValidTill] = useState('');
  const [workLocation, setWorkLocation] = useState('Hyderabad');
  const [authorizeSignatureStamp, setAuthorizeSignatureStamp] = useState(true);
  const [reason, setReason] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const applyInternSelection = (selectedId: string) => {
    setInternId(selectedId);
    const found = (internsData?.data?.items || []).find((x) => x._id === selectedId);
    if (!found) return;
    const nextDuration = normalizeToPresetDuration(found.durationLabel);
    const nextStart = found.startDate ? String(found.startDate).slice(0, 10) : '';
    const autoEnd = nextStart
      ? calculateEndDateFromDuration(nextStart, nextDuration)
      : '';
    setDurationLabel(nextDuration);
    setStartDate(nextStart);
    setEndDate(autoEnd || (found.endDate ? String(found.endDate).slice(0, 10) : ''));
  };

  const { data: docsData, isLoading } = useQuery({
    queryKey: ['offer-letters'],
    queryFn: () => apiRequest<{ data: any[] }>('/documents?category=Offer%20Letters'),
  });

  const { data: internsData } = useQuery({
    queryKey: ['interns-all-for-ol'],
    queryFn: () => apiRequest<{ data: { items: any[] } }>('/admin/interns?limit=100'),
  });

  const generateMutation = useMutation({
    mutationFn: (payload: {
      internId: string;
      startDate?: string;
      endDate?: string;
      durationLabel?: string;
      monthlyStipend?: number;
      offerValidTill?: string;
      workLocation?: string;
      authorizeSignatureStamp?: boolean;
      reason?: string;
    }) =>
      apiRequest('/documents/offer-letter', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (res: any) => {
      queryClient.invalidateQueries({ queryKey: ['offer-letters'] });
      queryClient.invalidateQueries({ queryKey: ['interns-all-for-ol'] });
      setOpen(false);
      setReason('');
      setErrMsg(null);
      setMsg(
        res?.emailSent
          ? 'Offer letter PDF generated, saved to GridFS, and emailed to student.'
          : 'Offer letter PDF generated and saved to GridFS.'
      );
    },
    onError: (e) => {
      setMsg(null);
      setErrMsg(e instanceof Error ? e.message : 'Failed to generate offer letter');
    },
  });

  return (
    <div>
      <PageHeader
        title="Offer Letter Management"
        subtitle="Generate, preview, download, and revise official Elite Digital Solutions internship offer letters through Elite CareerHub."
        actions={
          <button type="button" onClick={() => setOpen(true)} className="btn-primary">
            <FileBadge className="h-4 w-4" />
            Generate Offer Letter
          </button>
        }
      />

      {msg && (
        <div className="mb-4 rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 px-4 py-3 text-sm text-[#4ADE80]">
          {msg}
        </div>
      )}
      {errMsg && (
        <div className="mb-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-sm text-[#FCA5A5]">
          {errMsg}
        </div>
      )}

      {isLoading ? (
        <LoadingState />
      ) : (docsData?.data || []).length === 0 ? (
        <EmptyState
          title="No offer letters issued yet"
          description="Select an intern to automatically populate and generate an official branded offer letter PDF."
        />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {(docsData?.data || []).map((doc) => (
              <div key={doc._id} className="eds-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-[#8BB5FF]">{doc.referenceId || '—'}</p>
                    <p className="mt-0.5 truncate font-semibold text-white">
                      {doc.offerMetadata?.studentName || doc.ownerInternId?.userId?.name}
                    </p>
                    <p className="truncate text-xs text-[#9CA3AF]">
                      {doc.offerMetadata?.internshipRole}
                    </p>
                  </div>
                  <Badge variant={getStatusVariant(doc.issueStatus || 'Issued')}>
                    {doc.issueStatus || 'Issued'} (v{doc.version})
                  </Badge>
                </div>
                <p className="mt-2 text-xs text-[#9CA3AF]">
                  Issued {formatDate(doc.offerMetadata?.issueDate || doc.createdAt)}
                  {doc.offerMetadata?.acceptedAt
                    ? ` • Accepted ${formatDate(doc.offerMetadata.acceptedAt)}`
                    : ''}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      downloadProtectedFile(`/documents/${doc._id}/download`, doc.fileName, true)
                    }
                    className="btn-secondary flex-1 px-2.5 py-2 text-xs"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadProtectedFile(`/documents/${doc._id}/download`, doc.fileName)
                    }
                    className="btn-secondary flex-1 px-2.5 py-2 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    PDF
                  </button>
                  {doc.ownerInternId?._id && (
                    <button
                      type="button"
                      onClick={() =>
                        generateMutation.mutate({
                          internId: doc.ownerInternId._id,
                          authorizeSignatureStamp: true,
                          reason: 'Admin regenerated offer letter',
                        })
                      }
                      className="btn-secondary flex-1 px-2.5 py-2 text-xs"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Revise
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="eds-card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#1E293B] bg-[#0F172A] text-xs uppercase tracking-wider text-[#9CA3AF]">
                <tr>
                  <th className="px-4 py-3.5">Reference ID</th>
                  <th className="px-4 py-3.5">Student</th>
                  <th className="px-4 py-3.5">Role & Domain</th>
                  <th className="px-4 py-3.5">Version</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B]">
                {(docsData?.data || []).map((doc) => (
                  <tr key={doc._id}>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#8BB5FF]">
                      {doc.referenceId || '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-white">
                        {doc.offerMetadata?.studentName || doc.ownerInternId?.userId?.name}
                      </p>
                      <p className="text-xs text-[#9CA3AF]">
                        {doc.offerMetadata?.studentEmail || doc.ownerInternId?.userId?.email}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#C7CED9]">
                      <p>{doc.offerMetadata?.internshipRole}</p>
                      <p className="text-[#9CA3AF]">
                        Issued {formatDate(doc.offerMetadata?.issueDate || doc.createdAt)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-white">v{doc.version}</td>
                    <td className="px-4 py-3.5">
                      <Badge variant={getStatusVariant(doc.issueStatus || 'Issued')}>
                        {doc.issueStatus || 'Issued'}
                      </Badge>
                      {doc.offerMetadata?.acceptedAt && (
                        <p className="mt-1 text-[11px] font-medium text-[#4ADE80]">
                          Accepted {formatDate(doc.offerMetadata.acceptedAt)}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            downloadProtectedFile(
                              `/documents/${doc._id}/download`,
                              doc.fileName,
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
                            downloadProtectedFile(`/documents/${doc._id}/download`, doc.fileName)
                          }
                          className="btn-secondary px-2.5 py-1.5 text-xs"
                        >
                          <Download className="h-3.5 w-3.5" />
                          PDF
                        </button>
                        {doc.ownerInternId?._id && (
                          <button
                            type="button"
                            onClick={() => {
                              applyInternSelection(doc.ownerInternId._id);
                              if (doc.offerMetadata?.monthlyStipend !== undefined) {
                                setMonthlyStipend(String(doc.offerMetadata.monthlyStipend));
                              }
                              if (doc.offerMetadata?.workLocation) {
                                setWorkLocation(doc.offerMetadata.workLocation);
                              }
                              setReason('Revised offer letter');
                              setOpen(true);
                            }}
                            className="btn-secondary px-2.5 py-1.5 text-xs"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Revise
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

      <Modal open={open} onClose={() => setOpen(false)} title="Generate Offer Letter">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (internId) {
              generateMutation.mutate({
                internId,
                startDate: startDate || undefined,
                endDate: endDate || undefined,
                durationLabel: durationLabel || undefined,
                monthlyStipend: Number(monthlyStipend) || 0,
                offerValidTill: offerValidTill || undefined,
                workLocation: workLocation || 'Hyderabad',
                authorizeSignatureStamp,
                reason,
              });
            }
          }}
          className="space-y-4"
        >
          <div>
            <label className="eds-label">Select Intern</label>
            <select
              required
              className="eds-input"
              value={internId}
              onChange={(e) => applyInternSelection(e.target.value)}
            >
              <option value="">Choose an intern...</option>
              {(internsData?.data?.items || []).map((i) => (
                <option key={i._id} value={i._id}>
                  {i.userId?.name} ({i.internCode}) — {i.internshipRole}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="eds-label">Offer Period Preset</label>
              <select
                className="eds-input"
                value={
                  INTERNSHIP_PERIOD_OPTIONS.find((p) => p.internLabel === durationLabel)
                    ?.internLabel || 'CUSTOM'
                }
                onChange={(e) => {
                  if (e.target.value === 'CUSTOM') return;
                  const nextDur = e.target.value;
                  setDurationLabel(nextDur);
                  if (startDate) {
                    const autoEnd = calculateEndDateFromDuration(startDate, nextDur);
                    if (autoEnd) setEndDate(autoEnd);
                  }
                }}
              >
                {INTERNSHIP_PERIOD_OPTIONS.map((p) => (
                  <option key={p.weeks} value={p.internLabel}>
                    {p.label}
                  </option>
                ))}
                <option value="CUSTOM">Custom Duration</option>
              </select>
            </div>
            <div>
              <label className="eds-label">Start Date</label>
              <input
                type="date"
                required={Boolean(internId)}
                className="eds-input"
                value={startDate}
                onChange={(e) => {
                  const s = e.target.value;
                  setStartDate(s);
                  const autoEnd = calculateEndDateFromDuration(s, durationLabel);
                  if (autoEnd) setEndDate(autoEnd);
                }}
              />
            </div>
            <div>
              <label className="eds-label">End Date</label>
              <input
                type="date"
                required={Boolean(internId)}
                className="eds-input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
              {describeDateSpan(startDate, endDate) && (
                <p className="mt-1 text-[11px] text-[#8BB5FF]">
                  {describeDateSpan(startDate, endDate)}
                </p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="eds-label">Monthly Stipend (Rs.)</label>
              <input
                type="number"
                min={0}
                className="eds-input"
                value={monthlyStipend}
                onChange={(e) => setMonthlyStipend(e.target.value)}
              />
            </div>
            <div>
              <label className="eds-label">Work Location</label>
              <input
                className="eds-input"
                value={workLocation}
                onChange={(e) => setWorkLocation(e.target.value)}
              />
            </div>
            <div>
              <label className="eds-label">Offer Valid Till</label>
              <input
                type="date"
                className="eds-input"
                value={offerValidTill}
                onChange={(e) => setOfferValidTill(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="eds-label">Revision / Issue Notes (Optional)</label>
            <input
              className="eds-input"
              placeholder="Initial offer issuance or revision note"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-[#C7CED9]">
            <input
              type="checkbox"
              checked={authorizeSignatureStamp}
              onChange={(e) => setAuthorizeSignatureStamp(e.target.checked)}
            />
            Authorize official signatory signature &amp; company seal on this PDF
          </label>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={generateMutation.isPending} className="btn-primary">
              {generateMutation.isPending ? 'Generating PDF...' : 'Generate Offer Letter'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
