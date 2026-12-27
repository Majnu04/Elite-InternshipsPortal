import React, { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, Mail, Save, Send, UserPlus, Users } from 'lucide-react';
import { apiRequest } from '../../../services/api';
import { Modal } from '../../../components/ui/Modal';
import { Badge } from '../../../components/ui/Badge';
import { AddManualStudentModal } from './AddManualStudentModal';
import {
  OFFICIAL_WHATSAPP_GROUP_URL,
  WebinarCampaignItem,
  WebinarEventItem,
  WebinarRegistrationItem,
  WebinarTemplateItem,
} from '../../../types/webinar';
import { getStatusVariant } from '../../../utils/format';

interface Props {
  events: WebinarEventItem[];
  selectedEventId: string;
  onSelectEvent: (id: string) => void;
  subjectTemplate: string;
  bodyTemplate: string;
  onChangeSubjectTemplate: (val: string) => void;
  onChangeBodyTemplate: (val: string) => void;
  customTemplates: WebinarTemplateItem[];
  onCampaignLaunched: (campaignId: string) => void;
}

const PLACEHOLDERS = [
  '{{studentName}}',
  '{{collegeName}}',
  '{{eventTitle}}',
  '{{eventDescription}}',
  '{{speakerName}}',
  '{{speakerDesignation}}',
  '{{speaker2Name}}',
  '{{speaker2Designation}}',
  '{{eventDate}}',
  '{{eventTime}}',
  '{{meetingPlatform}}',
  '{{meetingLink}}',
  '{{whatsappGroupUrl}}',
  '{{organizerName}}',
  '{{contactEmail}}',
];

export const WebinarCampaignBuilderTab: React.FC<Props> = ({
  events,
  selectedEventId,
  onSelectEvent,
  subjectTemplate,
  bodyTemplate,
  onChangeSubjectTemplate,
  onChangeBodyTemplate,
  customTemplates,
  onCampaignLaunched,
}) => {
  const queryClient = useQueryClient();
  const [campaignName, setCampaignName] = useState('');
  const [ctaLabel, setCtaLabel] = useState('Join Webinar');
  const [whatsappGroupUrl, setWhatsappGroupUrl] = useState('');
  const [previewStudentId, setPreviewStudentId] = useState('');
  const [previewData, setPreviewData] = useState<{ subject: string; html: string; recipientName: string } | null>(null);
  const [testEmail, setTestEmail] = useState('');
  const [saveTplName, setSaveTplName] = useState('');
  const [saveTplOpen, setSaveTplOpen] = useState(false);

  const [targetMode, setTargetMode] = useState<'all' | 'selected'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [excludedIds, setExcludedIds] = useState<string[]>([]);
  const [manualOpen, setManualOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const { data: regsData } = useQuery({
    queryKey: ['admin-webinar-regs-campaign', selectedEventId],
    queryFn: () =>
      apiRequest<{ data: { items: WebinarRegistrationItem[] } }>(
        `/admin/webinars/${selectedEventId}/registrations?limit=200`
      ),
    enabled: Boolean(selectedEventId),
  });

  const registrations = regsData?.data?.items || [];
  const eligibleRegistrations = useMemo(
    () => registrations.filter((r) => r.invitationStatus !== 'Unsubscribed'),
    [registrations]
  );

  const selectedEvent = events.find((ev) => ev._id === selectedEventId);

  useEffect(() => {
    setSelectedIds([]);
    setExcludedIds([]);
    setPreviewData(null);
    setStatusMsg(null);
    setErrMsg(null);
    setWhatsappGroupUrl(selectedEvent?.whatsappGroupUrl || '');
  }, [selectedEventId, selectedEvent?.whatsappGroupUrl]);

  const effectiveRecipientCount = useMemo(() => {
    if (targetMode === 'selected') {
      return selectedIds.filter((id) => !excludedIds.includes(id)).length;
    }
    return eligibleRegistrations.filter((r) => !excludedIds.includes(r._id)).length;
  }, [targetMode, selectedIds, excludedIds, eligibleRegistrations]);

  const previewMutation = useMutation({
    mutationFn: () =>
      apiRequest<{
        data: { subject: string; html: string; recipient: { fullName: string; email: string } };
      }>(`/admin/webinars/${selectedEventId}/preview-email`, {
        method: 'POST',
        body: JSON.stringify({
          registrationId: previewStudentId || undefined,
          subjectTemplate,
          bodyTemplate,
          ctaLabel,
          whatsappGroupUrl: whatsappGroupUrl.trim(),
        }),
      }),
    onSuccess: (res) => {
      setPreviewData({
        subject: res.data.subject,
        html: res.data.html,
        recipientName: `${res.data.recipient.fullName} (${res.data.recipient.email})`,
      });
      setErrMsg(null);
    },
    onError: (e) => setErrMsg(e instanceof Error ? e.message : 'Unable to generate preview'),
  });

  const testEmailMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ message: string }>(`/admin/webinars/${selectedEventId}/send-test-email`, {
        method: 'POST',
        body: JSON.stringify({
          testEmail,
          registrationId: previewStudentId || undefined,
          subjectTemplate,
          bodyTemplate,
          ctaLabel,
          whatsappGroupUrl: whatsappGroupUrl.trim(),
        }),
      }),
    onSuccess: (res) => {
      setErrMsg(null);
      setStatusMsg(res.message);
    },
    onError: (e) => {
      setStatusMsg(null);
      setErrMsg(e instanceof Error ? e.message : 'Test email failed');
    },
  });

  const saveTemplateMutation = useMutation({
    mutationFn: () =>
      apiRequest('/admin/webinars/templates', {
        method: 'POST',
        body: JSON.stringify({
          name: saveTplName,
          subjectTemplate,
          bodyTemplate,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-webinar-templates'] });
      setSaveTplOpen(false);
      setSaveTplName('');
      setStatusMsg('Saved current email copy as a reusable custom template.');
    },
  });

  const launchMutation = useMutation({
    mutationFn: async () => {
      const created = await apiRequest<{ data: WebinarCampaignItem }>(
        `/admin/webinars/${selectedEventId}/campaigns`,
        {
          method: 'POST',
          body: JSON.stringify({
            campaignName: campaignName.trim() || undefined,
            emailSubject: subjectTemplate,
            emailTemplate: bodyTemplate,
            customCtaLabel: ctaLabel,
            whatsappGroupUrl: whatsappGroupUrl.trim(),
            targetMode,
            selectedRegistrationIds: selectedIds,
            excludedRegistrationIds: excludedIds,
          }),
        }
      );
      const started = await apiRequest<{
        data: { campaign: WebinarCampaignItem };
      }>(`/admin/webinars/${selectedEventId}/campaigns/${created.data._id}/start`, {
        method: 'POST',
        body: JSON.stringify({ batchSize: 10 }),
      });
      return started.data.campaign;
    },
    onSuccess: (camp) => {
      queryClient.invalidateQueries({ queryKey: ['admin-webinar-campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['admin-webinars-overview'] });
      setConfirmOpen(false);
      onCampaignLaunched(camp._id);
    },
    onError: (e) => {
      setConfirmOpen(false);
      setErrMsg(e instanceof Error ? e.message : 'Failed to start campaign');
    },
  });

  const toggleSelected = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleExcluded = (id: string) => {
    setExcludedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-6">
      <div className="eds-card p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="eds-label">Webinar Event</label>
            <select
              className="eds-input"
              value={selectedEventId}
              onChange={(e) => onSelectEvent(e.target.value)}
            >
              <option value="">Choose a webinar...</option>
              {events.map((ev) => (
                <option key={ev._id} value={ev._id}>
                  {ev.title} ({ev.registrationCount || 0} students)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="eds-label">Load Saved Template</label>
            <select
              className="eds-input"
              defaultValue=""
              onChange={(e) => {
                const tpl = customTemplates.find((t) => t._id === e.target.value);
                if (tpl) {
                  onChangeSubjectTemplate(tpl.subjectTemplate);
                  onChangeBodyTemplate(tpl.bodyTemplate);
                }
              }}
            >
              <option value="">Keep current / custom editor</option>
              {customTemplates.map((tpl) => (
                <option key={tpl._id} value={tpl._id}>
                  {tpl.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="eds-label">Campaign Name (Optional)</label>
            <input
              className="eds-input"
              placeholder="e.g., Batch 1 Student Invitations"
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
            />
          </div>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/10 px-4 py-3 text-sm text-[#4ADE80]">
          {statusMsg}
        </div>
      )}
      {errMsg && (
        <div className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-sm text-[#FCA5A5]">
          {errMsg}
        </div>
      )}

      {selectedEventId && (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Step 5: Customize Template */}
            <div className="eds-card space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading text-base font-bold text-white">
                  Step 5: Customize Email Subject &amp; Content
                </h3>
                <button
                  type="button"
                  onClick={() => setSaveTplOpen(true)}
                  className="btn-secondary px-2.5 py-1 text-xs"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Template
                </button>
              </div>

              <div>
                <label className="eds-label">Email Subject</label>
                <input
                  className="eds-input"
                  value={subjectTemplate}
                  onChange={(e) => onChangeSubjectTemplate(e.target.value)}
                />
              </div>

              <div>
                <label className="eds-label">CTA Button Label</label>
                <input
                  className="eds-input"
                  value={ctaLabel}
                  onChange={(e) => setCtaLabel(e.target.value)}
                />
              </div>

              <div>
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <label className="eds-label mb-0">
                    WhatsApp Group Invite Link (Optional)
                  </label>
                  <button
                    type="button"
                    onClick={() => setWhatsappGroupUrl(OFFICIAL_WHATSAPP_GROUP_URL)}
                    className="text-xs font-medium text-[#4ADE80] hover:underline"
                  >
                    Use Official WhatsApp Group
                  </button>
                </div>
                <input
                  type="url"
                  className="eds-input"
                  placeholder="https://chat.whatsapp.com/..."
                  value={whatsappGroupUrl}
                  onChange={(e) => setWhatsappGroupUrl(e.target.value)}
                />
              </div>

              <div>
                <label className="eds-label">Email Body Message</label>
                <textarea
                  rows={10}
                  className="eds-input font-mono text-xs"
                  value={bodyTemplate}
                  onChange={(e) => onChangeBodyTemplate(e.target.value)}
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PLACEHOLDERS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => onChangeBodyTemplate(`${bodyTemplate} ${tag}`)}
                      className="rounded-lg border border-[#1E293B] bg-[#020617] px-2 py-0.5 font-mono text-[10px] text-[#8BB5FF] hover:border-[#2563EB]"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Step 6: Live Preview & Test Email */}
            <div className="eds-card space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading text-base font-bold text-white">
                  Step 6: Live Personalized Preview &amp; Test Send
                </h3>
                <button
                  type="button"
                  disabled={previewMutation.isPending}
                  onClick={() => previewMutation.mutate()}
                  className="btn-primary px-3 py-1.5 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {previewMutation.isPending ? 'Rendering...' : 'Render Preview'}
                </button>
              </div>

              <div>
                <label className="eds-label">Preview Using Imported Student</label>
                <select
                  className="eds-input"
                  value={previewStudentId}
                  onChange={(e) => setPreviewStudentId(e.target.value)}
                >
                  <option value="">First imported student (or sample preview)</option>
                  {registrations.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.fullName} ({r.email}) {r.collegeName ? `— ${r.collegeName}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {previewData ? (
                <div className="space-y-2">
                  <div className="rounded-xl border border-[#1E293B] bg-[#020617] px-3 py-2 text-xs">
                    <p className="text-[#9CA3AF]">
                      Recipient: <span className="text-white">{previewData.recipientName}</span>
                    </p>
                    <p className="mt-0.5 text-[#9CA3AF]">
                      Subject: <strong className="text-[#8BB5FF]">{previewData.subject}</strong>
                    </p>
                  </div>
                  <iframe
                    title="Personalized webinar invitation preview"
                    srcDoc={previewData.html}
                    sandbox=""
                    className="h-80 w-full rounded-xl border border-[#1E293B] bg-white"
                  />
                </div>
              ) : (
                <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[#1E293B] bg-[#020617] p-6 text-center text-xs text-[#9CA3AF]">
                  Click &ldquo;Render Preview&rdquo; to inspect the branded HTML invitation email with live student fields substituted.
                </div>
              )}

              <div className="flex flex-col gap-2 border-t border-[#1E293B] pt-3 sm:flex-row">
                <input
                  type="email"
                  className="eds-input flex-1 text-xs"
                  placeholder="Admin / test email address..."
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                />
                <button
                  type="button"
                  disabled={!testEmail.trim() || testEmailMutation.isPending}
                  onClick={() => testEmailMutation.mutate()}
                  className="btn-secondary shrink-0 px-3 py-2 text-xs"
                >
                  <Mail className="h-3.5 w-3.5" />
                  {testEmailMutation.isPending ? 'Sending...' : 'Send Test Email'}
                </button>
              </div>
            </div>
          </div>

          {/* Step 7 & 8: Select Recipients & Launch */}
          <div className="eds-card space-y-4 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#8BB5FF]" />
                <div>
                  <h3 className="font-heading text-base font-bold text-white">
                    Step 7: Select Recipients ({effectiveRecipientCount} ready to queue)
                  </h3>
                  <p className="text-xs text-[#9CA3AF]">
                    Send to all eligible students, pick specific individuals, or exclude selected recipients. Unsubscribed recipients are automatically skipped.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setManualOpen(true)}
                  className="btn-secondary px-2.5 py-1.5 text-xs"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Add Student Manually
                </button>
                <label className="flex cursor-pointer items-center gap-1.5">
                  <input
                    type="radio"
                    name="targetMode"
                    checked={targetMode === 'all'}
                    onChange={() => setTargetMode('all')}
                  />
                  All Valid Students ({eligibleRegistrations.length})
                </label>
                <label className="flex cursor-pointer items-center gap-1.5">
                  <input
                    type="radio"
                    name="targetMode"
                    checked={targetMode === 'selected'}
                    onChange={() => setTargetMode('selected')}
                  />
                  Selected Students ({selectedIds.length})
                </label>
              </div>
            </div>

            {registrations.length === 0 ? (
              <p className="text-xs text-[#FCA5A5]">
                No imported student registrations found for this event. Import students in Step 2–4 first.
              </p>
            ) : (
              <div className="max-h-72 overflow-auto rounded-xl border border-[#1E293B]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#1E293B] bg-[#0F172A] text-[#9CA3AF]">
                    <tr>
                      {targetMode === 'selected' && <th className="px-3 py-2">Include</th>}
                      <th className="px-3 py-2">Student Name</th>
                      <th className="px-3 py-2">Email</th>
                      <th className="px-3 py-2">College</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2 text-right">Exclude</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E293B]">
                    {registrations.map((reg) => {
                      const unsub = reg.invitationStatus === 'Unsubscribed';
                      return (
                        <tr key={reg._id} className={excludedIds.includes(reg._id) ? 'opacity-50' : ''}>
                          {targetMode === 'selected' && (
                            <td className="px-3 py-2">
                              <input
                                type="checkbox"
                                disabled={unsub}
                                checked={selectedIds.includes(reg._id)}
                                onChange={() => toggleSelected(reg._id)}
                              />
                            </td>
                          )}
                          <td className="px-3 py-2 font-medium text-white">{reg.fullName}</td>
                          <td className="px-3 py-2 text-[#8BB5FF]">{reg.email}</td>
                          <td className="px-3 py-2 text-[#C7CED9]">{reg.collegeName || '—'}</td>
                          <td className="px-3 py-2">
                            <Badge variant={getStatusVariant(reg.invitationStatus)}>
                              {reg.invitationStatus}
                            </Badge>
                          </td>
                          <td className="px-3 py-2 text-right">
                            <input
                              type="checkbox"
                              checked={excludedIds.includes(reg._id)}
                              onChange={() => toggleExcluded(reg._id)}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex justify-end border-t border-[#1E293B] pt-4">
              <button
                type="button"
                disabled={effectiveRecipientCount === 0 || launchMutation.isPending}
                onClick={() => setConfirmOpen(true)}
                className="btn-primary px-5 py-2.5"
              >
                <Send className="h-4 w-4" />
                Review &amp; Send Invitations ({effectiveRecipientCount})
              </button>
            </div>
          </div>
        </>
      )}

      {/* Explicit Bulk Confirmation Dialog */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm Bulk Webinar Invitation Campaign"
      >
        <div className="space-y-4">
          <p className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-4 text-sm font-medium text-[#FDE68A]">
            You are about to send webinar invitations to{' '}
            <strong className="text-white">{effectiveRecipientCount}</strong> student
            {effectiveRecipientCount === 1 ? '' : 's'}. Do you want to continue?
          </p>
          <p className="text-xs text-[#9CA3AF]">
            Emails are queued per recipient, dispatched individually without exposing other addresses,
            and tracked cleanly with retry support in Invitation History.
          </p>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setConfirmOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button
              type="button"
              disabled={launchMutation.isPending}
              onClick={() => launchMutation.mutate()}
              className="btn-primary"
            >
              <Send className="h-4 w-4" />
              {launchMutation.isPending ? 'Starting Campaign...' : 'Confirm & Send Campaign'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={saveTplOpen} onClose={() => setSaveTplOpen(false)} title="Save as Custom Template">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveTemplateMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="eds-label">Template Name</label>
            <input
              required
              className="eds-input"
              placeholder="e.g., Career Readiness Webinar Invite"
              value={saveTplName}
              onChange={(e) => setSaveTplName(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setSaveTplOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saveTemplateMutation.isPending} className="btn-primary">
              Save Template
            </button>
          </div>
        </form>
      </Modal>
      <AddManualStudentModal
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        eventId={selectedEventId}
        eventTitle={events.find((e) => e._id === selectedEventId)?.title}
        onSuccess={(message) => setStatusMsg(message)}
      />
    </div>
  );
};
