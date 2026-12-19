import React, { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../../services/api';
import { Modal } from '../ui/Modal';
import {
  INTERNSHIP_PERIOD_OPTIONS,
  calculateEndDateFromDuration,
  describeDateSpan,
  normalizeToPresetDuration,
  toDateInputValue,
} from '../../constants/domains';

interface OfferLetterModalProps {
  open: boolean;
  onClose: () => void;
  interns?: any[];
  fixedIntern?: any | null;
  initialOfferDoc?: any | null;
  onSuccess?: (res: any) => void;
}

/**
 * Shared modal for issuing or revising an internship offer letter with customizable
 * Offer / Issue Date, duration preset, auto-calculated End Date, and stipend/location fields.
 */
export const OfferLetterModal: React.FC<OfferLetterModalProps> = ({
  open,
  onClose,
  interns = [],
  fixedIntern = null,
  initialOfferDoc = null,
  onSuccess,
}) => {
  const queryClient = useQueryClient();
  const [internId, setInternId] = useState('');
  const [issueDate, setIssueDate] = useState(() => toDateInputValue());
  const [durationLabel, setDurationLabel] = useState('4 Months (16 Weeks)');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [monthlyStipend, setMonthlyStipend] = useState('0');
  const [offerValidTill, setOfferValidTill] = useState('');
  const [workLocation, setWorkLocation] = useState('Hyderabad');
  const [authorizeSignatureStamp, setAuthorizeSignatureStamp] = useState(true);
  const [reason, setReason] = useState('');
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const populateFromIntern = (internObj: any, offerDoc?: any | null) => {
    const nextDuration = normalizeToPresetDuration(
      offerDoc?.offerMetadata?.durationLabel || internObj?.durationLabel
    );
    const rawStart = offerDoc?.offerMetadata?.startDate || internObj?.startDate;
    const rawEnd = offerDoc?.offerMetadata?.endDate || internObj?.endDate;
    const nextStart = rawStart ? toDateInputValue(rawStart) : '';
    const autoEnd = nextStart ? calculateEndDateFromDuration(nextStart, nextDuration) : '';
    setDurationLabel(nextDuration);
    setStartDate(nextStart);
    setEndDate(autoEnd || (rawEnd ? toDateInputValue(rawEnd) : ''));

    const rawIssue = offerDoc?.offerMetadata?.issueDate || offerDoc?.createdAt;
    setIssueDate(rawIssue ? toDateInputValue(rawIssue) : toDateInputValue());

    const rawValid = offerDoc?.offerMetadata?.offerValidTill;
    setOfferValidTill(rawValid ? toDateInputValue(rawValid) : '');

    setMonthlyStipend(
      String(offerDoc?.offerMetadata?.monthlyStipend ?? internObj?.monthlyStipend ?? 0)
    );
    setWorkLocation(offerDoc?.offerMetadata?.workLocation || 'Hyderabad');
  };

  useEffect(() => {
    if (!open) return;
    setErrMsg(null);
    if (fixedIntern) {
      setInternId(fixedIntern._id || '');
      populateFromIntern(fixedIntern, initialOfferDoc);
      setReason(initialOfferDoc ? 'Revised offer letter' : '');
      return;
    }

    const targetInternId = initialOfferDoc?.ownerInternId?._id || initialOfferDoc?.ownerInternId || '';
    if (targetInternId) {
      setInternId(String(targetInternId));
      const matched = interns.find((x) => x._id === String(targetInternId)) || initialOfferDoc?.ownerInternId;
      populateFromIntern(matched, initialOfferDoc);
      setReason('Revised offer letter');
    } else {
      setInternId('');
      setIssueDate(toDateInputValue());
      setDurationLabel('4 Months (16 Weeks)');
      setStartDate('');
      setEndDate('');
      setMonthlyStipend('0');
      setOfferValidTill('');
      setWorkLocation('Hyderabad');
      setAuthorizeSignatureStamp(true);
      setReason('');
    }
  }, [open, fixedIntern?._id, initialOfferDoc?._id]);

  const applyInternSelection = (selectedId: string) => {
    setInternId(selectedId);
    const found = interns.find((x) => x._id === selectedId);
    if (found) {
      populateFromIntern(found, null);
    }
  };

  const generateMutation = useMutation({
    mutationFn: (payload: {
      internId: string;
      issueDate?: string;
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
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['offer-letters'] });
      queryClient.invalidateQueries({ queryKey: ['interns-all-for-ol'] });
      if (internId) {
        queryClient.invalidateQueries({ queryKey: ['intern-detail', internId] });
      }
      setErrMsg(null);
      onClose();
      onSuccess?.(res);
    },
    onError: (e) => {
      setErrMsg(e instanceof Error ? e.message : 'Failed to generate offer letter');
    },
  });

  const isRevision = Boolean(initialOfferDoc);
  const selectedInternObj = fixedIntern || interns.find((x) => x._id === internId);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isRevision ? 'Revise Offer Letter' : 'Generate Offer Letter'}
      subtitle={
        selectedInternObj
          ? `${selectedInternObj.userId?.name || ''} (${selectedInternObj.internCode || ''}) — ${selectedInternObj.internshipRole || ''}`
          : undefined
      }
    >
      {errMsg && (
        <div className="mb-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
          {errMsg}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const targetId = fixedIntern?._id || internId;
          if (!targetId) return;
          generateMutation.mutate({
            internId: targetId,
            issueDate: issueDate || undefined,
            startDate: startDate || undefined,
            endDate: endDate || undefined,
            durationLabel: durationLabel || undefined,
            monthlyStipend: Number(monthlyStipend) || 0,
            offerValidTill: offerValidTill || undefined,
            workLocation: workLocation || 'Hyderabad',
            authorizeSignatureStamp,
            reason: reason.trim() || undefined,
          });
        }}
        className="space-y-4"
      >
        {!fixedIntern && (
          <div>
            <label className="eds-label">Select Intern</label>
            <select
              required
              className="eds-input"
              value={internId}
              onChange={(e) => applyInternSelection(e.target.value)}
            >
              <option value="">Choose an intern...</option>
              {interns.map((i) => (
                <option key={i._id} value={i._id}>
                  {i.userId?.name} ({i.internCode}) — {i.internshipRole}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <div className="flex items-center justify-between gap-2">
              <label className="eds-label">Offer / Issue Date</label>
              <button
                type="button"
                onClick={() => setIssueDate(toDateInputValue())}
                className="mb-1 text-[11px] font-medium text-[#8BB5FF] hover:underline"
              >
                Use Today
              </button>
            </div>
            <input
              type="date"
              required
              className="eds-input"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
            />
            <p className="mt-1 text-[11px] text-[#9CA3AF]">
              Printed as the official Date on the Offer Letter PDF (instead of generation date).
            </p>
          </div>
          <div>
            <label className="eds-label">Offer Valid Till (Optional)</label>
            <input
              type="date"
              className="eds-input"
              value={offerValidTill}
              onChange={(e) => setOfferValidTill(e.target.value)}
            />
            <p className="mt-1 text-[11px] text-[#9CA3AF]">
              Defaults to 2 days before Start Date if left blank.
            </p>
          </div>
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
              required={Boolean(fixedIntern || internId)}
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
              required={Boolean(fixedIntern || internId)}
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

        <label className="flex cursor-pointer items-center gap-2 text-xs text-[#C7CED9]">
          <input
            type="checkbox"
            checked={authorizeSignatureStamp}
            onChange={(e) => setAuthorizeSignatureStamp(e.target.checked)}
          />
          Authorize official signatory signature &amp; company seal on this PDF
        </label>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={generateMutation.isPending} className="btn-primary">
            {generateMutation.isPending
              ? 'Generating PDF...'
              : isRevision
              ? 'Regenerate Offer Letter'
              : 'Generate Offer Letter'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
