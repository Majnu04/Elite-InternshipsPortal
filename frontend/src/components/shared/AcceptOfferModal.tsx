import React, { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../ui/Modal';

interface AcceptOfferModalProps {
  offerDoc: any | null;
  onClose: () => void;
  onAccepted?: (message: string) => void;
}

export const AcceptOfferModal: React.FC<AcceptOfferModalProps> = ({
  offerDoc,
  onClose,
  onAccepted,
}) => {
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();
  const [place, setPlace] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    if (offerDoc) {
      setPlace('');
      setConfirmed(false);
      setErrMsg(null);
    }
  }, [offerDoc?._id]);

  const acceptMutation = useMutation({
    mutationFn: (docId: string) =>
      apiRequest(`/documents/${docId}/accept-offer`, {
        method: 'POST',
        body: JSON.stringify({ place, confirmed }),
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['student-documents'] }),
        queryClient.invalidateQueries({ queryKey: ['student-dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ['notifications'] }),
        queryClient.invalidateQueries({ queryKey: ['notifications-unread'] }),
        refreshUser(),
      ]);
      onClose();
      onAccepted?.('Offer letter accepted successfully. Your internship status is now Accepted.');
    },
    onError: (err) => {
      setErrMsg(err instanceof Error ? err.message : 'Unable to accept offer letter');
    },
  });

  return (
    <Modal
      open={Boolean(offerDoc)}
      onClose={onClose}
      title="Accept Internship Offer Letter"
      subtitle={offerDoc?.referenceId ? `Reference: ${offerDoc.referenceId}` : undefined}
    >
      {errMsg && (
        <div className="mb-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
          {errMsg}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (offerDoc?._id) {
            acceptMutation.mutate(offerDoc._id);
          }
        }}
        className="space-y-4"
      >
        <div className="rounded-xl border border-[#1E293B] bg-[#020617] p-4 text-xs leading-relaxed text-[#C7CED9]">
          I have read and understood the terms and conditions of offer{' '}
          <span className="font-mono text-white">{offerDoc?.referenceId}</span> for{' '}
          <span className="font-semibold text-white">
            {offerDoc?.offerMetadata?.internshipRole || 'Internship'}
          </span>{' '}
          at Elite Digital Solutions and hereby formally accept this internship offer.
        </div>

        <div>
          <label className="eds-label">Place / City (Optional)</label>
          <input
            type="text"
            placeholder="e.g., Hyderabad"
            className="eds-input"
            value={place}
            onChange={(e) => setPlace(e.target.value)}
          />
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#E5E7EB]">
          <input
            type="checkbox"
            required
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="mt-0.5"
          />
          <span>I confirm and formally accept the internship offer terms and joining schedule.</span>
        </label>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button
            type="submit"
            disabled={!confirmed || acceptMutation.isPending}
            className="btn-primary"
          >
            {acceptMutation.isPending ? 'Recording Acceptance...' : 'Confirm & Accept Offer'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
