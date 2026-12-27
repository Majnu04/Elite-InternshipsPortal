import React, { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { UserPlus } from 'lucide-react';
import { apiRequest } from '../../../services/api';
import { Modal } from '../../../components/ui/Modal';

interface Props {
  open: boolean;
  onClose: () => void;
  eventId: string;
  eventTitle?: string;
  onSuccess?: (message: string) => void;
}

const EMPTY_MANUAL = {
  fullName: '',
  email: '',
  phone: '',
  collegeName: '',
  department: '',
  yearOfStudy: '',
  location: '',
  updateIfExists: false,
};

/**
 * Reusable modal to add an individual student registration manually to a webinar event.
 */
export const AddManualStudentModal: React.FC<Props> = ({
  open,
  onClose,
  eventId,
  eventTitle,
  onSuccess,
}) => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY_MANUAL);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(EMPTY_MANUAL);
      setErrMsg(null);
    }
  }, [open]);

  const mutation = useMutation({
    mutationFn: () =>
      apiRequest<{ data: { fullName: string; email: string }; updated?: boolean }>(
        `/admin/webinars/${eventId}/registrations`,
        {
          method: 'POST',
          body: JSON.stringify(form),
        }
      ),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-webinar-regs'] });
      queryClient.invalidateQueries({ queryKey: ['admin-webinar-regs-campaign'] });
      queryClient.invalidateQueries({ queryKey: ['admin-webinars'] });
      queryClient.invalidateQueries({ queryKey: ['admin-webinars-overview'] });
      onClose();
      onSuccess?.(
        res.updated
          ? `Updated registration details for ${res.data.fullName} (${res.data.email}).`
          : `Added ${res.data.fullName} (${res.data.email}) to webinar registrations.`
      );
    },
    onError: (e) => {
      setErrMsg(e instanceof Error ? e.message : 'Unable to add student registration');
    },
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Student Manually"
      subtitle={eventTitle ? `Event: ${eventTitle}` : undefined}
    >
      {errMsg && (
        <div className="mb-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
          {errMsg}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (eventId) mutation.mutate();
        }}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <div>
          <label className="eds-label">Full Name *</label>
          <input
            required
            minLength={2}
            className="eds-input"
            placeholder="e.g., Priya Sharma"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
        </div>
        <div>
          <label className="eds-label">Email Address *</label>
          <input
            type="email"
            required
            className="eds-input"
            placeholder="student@college.edu"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div>
          <label className="eds-label">Phone Number</label>
          <input
            className="eds-input"
            placeholder="+91 98765 43210"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>
        <div>
          <label className="eds-label">College Name</label>
          <input
            className="eds-input"
            placeholder="e.g., Andhra University"
            value={form.collegeName}
            onChange={(e) => setForm({ ...form, collegeName: e.target.value })}
          />
        </div>
        <div>
          <label className="eds-label">Department / Branch</label>
          <input
            className="eds-input"
            placeholder="e.g., CSE / IT"
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
          />
        </div>
        <div>
          <label className="eds-label">Year of Study</label>
          <input
            className="eds-input"
            placeholder="e.g., Final Year / 4th Year"
            value={form.yearOfStudy}
            onChange={(e) => setForm({ ...form, yearOfStudy: e.target.value })}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="eds-label">Location</label>
          <input
            className="eds-input"
            placeholder="e.g., Visakhapatnam"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-[#C7CED9] sm:col-span-2">
          <input
            type="checkbox"
            checked={form.updateIfExists}
            onChange={(e) => setForm({ ...form, updateIfExists: e.target.checked })}
          />
          Update student details if this email is already registered for this webinar
        </label>
        <div className="flex justify-end gap-3 sm:col-span-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={mutation.isPending} className="btn-primary">
            <UserPlus className="h-4 w-4" />
            {mutation.isPending ? 'Saving...' : 'Add Student'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
