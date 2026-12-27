import React, { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Sparkles } from 'lucide-react';
import { apiRequest } from '../../../services/api';
import {
  OFFICIAL_WHATSAPP_GROUP_URL,
  WebinarEventItem,
  WebinarPlatform,
  WebinarStatus,
} from '../../../types/webinar';
import { toDateInputValue } from '../../../constants/domains';

interface Props {
  editingEvent: WebinarEventItem | null;
  onSaved: (event: WebinarEventItem) => void;
  onCancelEdit: () => void;
}

const CATEGORIES = [
  'Webinar',
  'Workshop',
  'Seminar',
  'Online Session',
  'Career Guidance & Job Readiness',
];

const PLATFORMS: WebinarPlatform[] = ['Google Meet', 'Zoom', 'Microsoft Teams', 'Other'];
const STATUSES: WebinarStatus[] = ['Draft', 'Published', 'Completed', 'Cancelled'];

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  description: '',
  category: 'Career Guidance & Job Readiness',
  organizer: 'Elite Digital Solutions',
  speakerName: '',
  speakerDesignation: '',
  coSpeakerName: '',
  coSpeakerDesignation: '',
  language: 'English',
  audience: 'Engineering Students',
  eventDate: toDateInputValue(new Date()),
  startTime: '18:00',
  endTime: '19:30',
  timezone: 'Asia/Kolkata',
  meetingPlatform: 'Google Meet' as WebinarPlatform,
  meetingLink: '',
  whatsappGroupUrl: '',
  additionalInstructions: 'Join 5 minutes before the session starts with stable internet access.',
  contactEmail: 'elitetechsolutions04@gmail.com',
  contactInfo: '+91 78938 04498',
  banner: '',
  status: 'Draft' as WebinarStatus,
};

export const WebinarCreateEditTab: React.FC<Props> = ({
  editingEvent,
  onSaved,
  onCancelEdit,
}) => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    setErrMsg(null);
    if (editingEvent) {
      setForm({
        title: editingEvent.title || '',
        subtitle: editingEvent.subtitle || '',
        description: editingEvent.description || '',
        category: editingEvent.category || 'Webinar',
        organizer: editingEvent.organizer || 'Elite Digital Solutions',
        speakerName: editingEvent.speakerName || '',
        speakerDesignation: editingEvent.speakerDesignation || '',
        coSpeakerName: editingEvent.coSpeakerName || '',
        coSpeakerDesignation: editingEvent.coSpeakerDesignation || '',
        language: editingEvent.language || '',
        audience: editingEvent.audience || '',
        eventDate: toDateInputValue(editingEvent.eventDate),
        startTime: editingEvent.startTime || '18:00',
        endTime: editingEvent.endTime || '19:30',
        timezone: editingEvent.timezone || 'Asia/Kolkata',
        meetingPlatform: editingEvent.meetingPlatform || 'Google Meet',
        meetingLink: editingEvent.meetingLink || '',
        whatsappGroupUrl: editingEvent.whatsappGroupUrl || '',
        additionalInstructions: editingEvent.additionalInstructions || '',
        contactEmail: editingEvent.contactEmail || 'elitetechsolutions04@gmail.com',
        contactInfo: editingEvent.contactInfo || '',
        banner: editingEvent.banner || '',
        status: editingEvent.status || 'Draft',
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [editingEvent]);

  const mutation = useMutation({
    mutationFn: (payload: typeof form) =>
      apiRequest<{ data: WebinarEventItem }>(
        editingEvent ? `/admin/webinars/${editingEvent._id}` : '/admin/webinars',
        {
          method: editingEvent ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        }
      ),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-webinars'] });
      queryClient.invalidateQueries({ queryKey: ['admin-webinars-overview'] });
      setErrMsg(null);
      onSaved(res.data);
    },
    onError: (err) => {
      setErrMsg(err instanceof Error ? err.message : 'Unable to save webinar event');
    },
  });

  const fillExampleDefaults = () => {
    setForm((prev) => ({
      ...prev,
      title: 'Beyond the Degree – From Campus to Corporate',
      subtitle: 'From Campus to Corporate',
      description:
        'This session is specially designed to help engineering students understand industry expectations, explore career opportunities, develop essential technical skills, and prepare for successful technology careers.',
      category: 'Career Guidance & Job Readiness',
      organizer: 'Elite Digital Solutions',
      speakerName: 'Gouri Shanker',
      speakerDesignation: 'Technology Professional – nDMatrix',
      language: 'English + Telugu',
      audience: 'Engineering Students',
      meetingPlatform: 'Google Meet',
      whatsappGroupUrl: OFFICIAL_WHATSAPP_GROUP_URL,
      contactEmail: 'elitetechsolutions04@gmail.com',
    }));
  };

  return (
    <div className="eds-card p-5 sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#1E293B] pb-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-white">
            {editingEvent ? `Edit Webinar: ${editingEvent.title}` : 'Step 1: Create Webinar / Event'}
          </h2>
          <p className="text-xs text-[#9CA3AF]">
            Configure event details, speaker info, schedule, and meeting link. Save as Draft or Publish immediately.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!editingEvent && (
            <button
              type="button"
              onClick={fillExampleDefaults}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#8BB5FF]" />
              Fill Sample Career Webinar
            </button>
          )}
          {editingEvent && (
            <button type="button" onClick={onCancelEdit} className="btn-secondary px-3 py-1.5 text-xs">
              Create New Instead
            </button>
          )}
        </div>
      </div>

      {errMsg && (
        <div className="mb-5 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-sm text-[#FCA5A5]">
          {errMsg}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate(form);
        }}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <div className="sm:col-span-2">
          <label className="eds-label">Event Title</label>
          <input
            required
            className="eds-input"
            placeholder="e.g., Beyond the Degree – From Campus to Corporate"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        <div>
          <label className="eds-label">Event Subtitle</label>
          <input
            className="eds-input"
            placeholder="e.g., From Campus to Corporate"
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
          />
        </div>

        <div>
          <label className="eds-label">Event Category</label>
          <select
            className="eds-input"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="eds-label">Event Description</label>
          <textarea
            required
            rows={4}
            className="eds-input resize-y"
            placeholder="Describe the session topics, key takeaways, and student benefits..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div>
          <label className="eds-label">Organizer Name</label>
          <input
            required
            className="eds-input"
            value={form.organizer}
            onChange={(e) => setForm({ ...form, organizer: e.target.value })}
          />
        </div>

        <div>
          <label className="eds-label">Status</label>
          <select
            className="eds-input"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as WebinarStatus })}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="eds-label">Speaker 1 Name *</label>
          <input
            required
            className="eds-input"
            placeholder="e.g., Gouri Shanker"
            value={form.speakerName}
            onChange={(e) => setForm({ ...form, speakerName: e.target.value })}
          />
        </div>

        <div>
          <label className="eds-label">Speaker 1 Role / Designation</label>
          <input
            className="eds-input"
            placeholder="e.g., Technology Professional – nDMatrix"
            value={form.speakerDesignation}
            onChange={(e) => setForm({ ...form, speakerDesignation: e.target.value })}
          />
        </div>

        <div>
          <label className="eds-label">Speaker 2 Name (Optional)</label>
          <input
            className="eds-input"
            placeholder="e.g., Co-Speaker Name"
            value={form.coSpeakerName}
            onChange={(e) => setForm({ ...form, coSpeakerName: e.target.value })}
          />
        </div>

        <div>
          <label className="eds-label">Speaker 2 Role / Designation (Optional)</label>
          <input
            className="eds-input"
            placeholder="e.g., Senior Cloud Architect"
            value={form.coSpeakerDesignation}
            onChange={(e) => setForm({ ...form, coSpeakerDesignation: e.target.value })}
          />
        </div>

        <div>
          <label className="eds-label">Language</label>
          <input
            className="eds-input"
            placeholder="e.g., English + Telugu"
            value={form.language}
            onChange={(e) => setForm({ ...form, language: e.target.value })}
          />
        </div>

        <div>
          <label className="eds-label">Target Audience</label>
          <input
            className="eds-input"
            placeholder="e.g., Engineering Students"
            value={form.audience}
            onChange={(e) => setForm({ ...form, audience: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-4">
          <div>
            <label className="eds-label">Event Date</label>
            <input
              type="date"
              required
              className="eds-input"
              value={form.eventDate}
              onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Start Time</label>
            <input
              required
              className="eds-input"
              placeholder="e.g., 06:00 PM"
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">End Time</label>
            <input
              required
              className="eds-input"
              placeholder="e.g., 07:30 PM"
              value={form.endTime}
              onChange={(e) => setForm({ ...form, endTime: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Time Zone</label>
            <input
              required
              className="eds-input"
              value={form.timezone}
              onChange={(e) => setForm({ ...form, timezone: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="eds-label">Meeting Platform</label>
          <select
            className="eds-input"
            value={form.meetingPlatform}
            onChange={(e) =>
              setForm({ ...form, meetingPlatform: e.target.value as WebinarPlatform })
            }
          >
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="eds-label">Meeting URL (Google Meet / Zoom / Teams)</label>
          <input
            type="url"
            className="eds-input"
            placeholder="https://meet.google.com/xxx-yyyy-zzz"
            value={form.meetingLink}
            onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
          />
        </div>

        <div className="sm:col-span-2">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <label className="eds-label mb-0">
              WhatsApp Group Invite Link (Optional — shown as Join button in invitation email)
            </label>
            <button
              type="button"
              onClick={() => setForm({ ...form, whatsappGroupUrl: OFFICIAL_WHATSAPP_GROUP_URL })}
              className="text-xs font-medium text-[#4ADE80] hover:underline"
            >
              Use Official WhatsApp Group
            </button>
          </div>
          <input
            type="url"
            className="eds-input"
            placeholder="https://chat.whatsapp.com/..."
            value={form.whatsappGroupUrl}
            onChange={(e) => setForm({ ...form, whatsappGroupUrl: e.target.value })}
          />
        </div>

        <div>
          <label className="eds-label">Contact Email</label>
          <input
            type="email"
            required
            className="eds-input"
            value={form.contactEmail}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
          />
        </div>

        <div>
          <label className="eds-label">Contact Information (Phone / Support)</label>
          <input
            className="eds-input"
            placeholder="e.g., +91 78938 04498"
            value={form.contactInfo}
            onChange={(e) => setForm({ ...form, contactInfo: e.target.value })}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="eds-label">Event Banner / Poster Image URL (Optional)</label>
          <input
            type="url"
            className="eds-input"
            placeholder="https://..."
            value={form.banner}
            onChange={(e) => setForm({ ...form, banner: e.target.value })}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="eds-label">Additional Joining Instructions</label>
          <textarea
            rows={2}
            className="eds-input"
            value={form.additionalInstructions}
            onChange={(e) => setForm({ ...form, additionalInstructions: e.target.value })}
          />
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-[#1E293B] pt-4 sm:col-span-2">
          <button
            type="button"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate({ ...form, status: 'Draft' })}
            className="btn-secondary"
          >
            Save as Draft
          </button>
          <button type="submit" disabled={mutation.isPending} className="btn-primary">
            <Save className="h-4 w-4" />
            {mutation.isPending
              ? 'Saving...'
              : editingEvent
              ? 'Save Webinar Changes'
              : 'Save & Continue to Import'}
          </button>
        </div>
      </form>
    </div>
  );
};
