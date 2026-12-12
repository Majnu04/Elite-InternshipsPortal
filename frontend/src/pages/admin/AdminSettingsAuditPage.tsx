import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, Save, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { EmptyState, LoadingState, PageHeader } from '../../components/ui/StateBlocks';
import { formatDateTime } from '../../utils/format';

export const AdminSettingsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<Record<string, any>>({});
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: () => apiRequest<{ data: any }>('/settings'),
  });

  useEffect(() => {
    if (data?.data) setForm(data.data);
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: () =>
      apiRequest('/settings', {
        method: 'PATCH',
        body: JSON.stringify(form),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      setErrMsg(null);
      setSavedMsg('Platform settings updated successfully.');
    },
    onError: (e) => {
      setSavedMsg(null);
      setErrMsg(e instanceof Error ? e.message : 'Unable to save settings');
    },
  });

  if (isLoading) return <LoadingState />;

  return (
    <div>
      <PageHeader
        title="Platform Settings"
        subtitle="Configure Elite Digital Solutions issuing authority, document prefixes, and certification thresholds."
      />

      {savedMsg && (
        <div className="mb-4 rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 px-4 py-3 text-sm text-[#4ADE80]">
          {savedMsg}
        </div>
      )}
      {errMsg && (
        <div className="mb-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-sm text-[#FCA5A5]">
          {errMsg}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveMutation.mutate();
        }}
        className="eds-card max-w-3xl space-y-5 p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="eds-label">Company Name</label>
            <input
              className="eds-input"
              value={form.companyName || ''}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Official Website</label>
            <input
              className="eds-input"
              value={form.companyWebsite || ''}
              onChange={(e) => setForm({ ...form, companyWebsite: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">UDYAM Registration No.</label>
            <input
              className="eds-input font-mono"
              value={form.udyamRegNo || ''}
              onChange={(e) => setForm({ ...form, udyamRegNo: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Official Email</label>
            <input
              type="email"
              className="eds-input"
              value={form.contactEmail || ''}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Official Phone</label>
            <input
              className="eds-input"
              value={form.contactPhone || ''}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Office Address</label>
            <input
              className="eds-input"
              value={form.location || ''}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Issuing Authority Name</label>
            <input
              className="eds-input"
              value={form.issuingAuthorityName || ''}
              onChange={(e) => setForm({ ...form, issuingAuthorityName: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Issuing Authority Title</label>
            <input
              className="eds-input"
              value={form.issuingAuthorityTitle || ''}
              onChange={(e) => setForm({ ...form, issuingAuthorityTitle: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2 flex flex-col gap-2 rounded-xl border border-[#1E293B] bg-[#020617] p-3 text-xs text-[#C7CED9]">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(form.includeAuthorizedSignature)}
                onChange={(e) =>
                  setForm({ ...form, includeAuthorizedSignature: e.target.checked })
                }
              />
              Authorize including uploaded signatory signature on generated offer letters
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(form.includeCompanyStamp)}
                onChange={(e) => setForm({ ...form, includeCompanyStamp: e.target.checked })}
              />
              Authorize including official Elite Digital Solutions stamp on generated offer letters
            </label>
          </div>
          <div>
            <label className="eds-label">Offer Letter Prefix</label>
            <input
              className="eds-input font-mono"
              value={form.offerLetterPrefix || ''}
              onChange={(e) => setForm({ ...form, offerLetterPrefix: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Certificate Prefix</label>
            <input
              className="eds-input font-mono"
              value={form.certificatePrefix || ''}
              onChange={(e) => setForm({ ...form, certificatePrefix: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Min Course Progress % for Certificate</label>
            <input
              type="number"
              min={0}
              max={100}
              className="eds-input"
              value={form.minCourseCompletionForCertificate ?? 80}
              onChange={(e) =>
                setForm({ ...form, minCourseCompletionForCertificate: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <label className="eds-label">Min Approved Assignments for Certificate</label>
            <input
              type="number"
              min={0}
              className="eds-input"
              value={form.minApprovedAssignmentsForCertificate ?? 1}
              onChange={(e) =>
                setForm({ ...form, minApprovedAssignmentsForCertificate: Number(e.target.value) })
              }
            />
          </div>
        </div>
        <button type="submit" disabled={saveMutation.isPending} className="btn-primary">
          <Save className="h-4 w-4" />
          Save Settings
        </button>
      </form>
    </div>
  );
};

export const AdminAuditLogsPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: () => apiRequest<{ data: { items: any[] } }>('/admin/audit-logs?limit=50'),
  });

  return (
    <div>
      <PageHeader
        title="Security & Audit Logs"
        subtitle="Immutable record of authentication events, intern updates, evaluations, and credential issuances."
      />
      {isLoading ? (
        <LoadingState />
      ) : (data?.data?.items || []).length === 0 ? (
        <EmptyState
          title="No audit events yet"
          description="Security and administrative actions are logged automatically."
          icon={ShieldCheck}
        />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {(data?.data?.items || []).map((log) => (
              <div key={log._id} className="eds-card p-4 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono font-semibold text-white">{log.action}</span>
                  <span className="text-[#8BB5FF]">{log.actorRole || '—'}</span>
                </div>
                <p className="mt-1 text-[#C7CED9]">{log.actorEmail || 'System'}</p>
                <p className="mt-1 text-[#9CA3AF]">
                  {log.resourceType} {log.resourceId ? `(${log.resourceId})` : ''} •{' '}
                  {formatDateTime(log.createdAt)}
                </p>
              </div>
            ))}
          </div>

          <div className="eds-card hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#1E293B] bg-[#0F172A] uppercase tracking-wider text-[#9CA3AF]">
                  <tr>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">Actor</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Resource</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B]">
                  {(data?.data?.items || []).map((log) => (
                    <tr key={log._id}>
                      <td className="px-4 py-3 text-[#9CA3AF]">{formatDateTime(log.createdAt)}</td>
                      <td className="px-4 py-3 text-white">{log.actorEmail || 'System'}</td>
                      <td className="px-4 py-3 text-[#8BB5FF]">{log.actorRole || '—'}</td>
                      <td className="px-4 py-3 font-mono font-semibold text-[#E5E7EB]">
                        {log.action}
                      </td>
                      <td className="px-4 py-3 text-[#C7CED9]">
                        {log.resourceType} {log.resourceId ? `(${log.resourceId})` : ''}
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

export const NotificationsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => apiRequest<{ data: { items: any[]; unreadCount: number } }>('/notifications'),
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/notifications/${id}/read`, { method: 'PATCH' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread'] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => apiRequest('/notifications/read-all', { method: 'PATCH' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread'] });
    },
  });

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Elite CareerHub alerts for offer letters, courses, assignments, reviews, and certificates."
        actions={
          (data?.data?.unreadCount || 0) > 0 && (
            <button
              type="button"
              onClick={() => markAllMutation.mutate()}
              className="btn-secondary text-xs"
            >
              <CheckCheck className="h-4 w-4" />
              Mark All Read
            </button>
          )
        }
      />

      {isLoading ? (
        <LoadingState />
      ) : (data?.data?.items || []).length === 0 ? (
        <EmptyState
          title="No notifications"
          description="You are all caught up. Important internship alerts will appear here."
          icon={Bell}
        />
      ) : (
        <div className="space-y-3">
          {(data?.data?.items || []).map((n) => (
            <div
              key={n._id}
              className={`eds-card flex flex-wrap items-start justify-between gap-4 p-4 ${
                !n.isRead ? 'border-[#2563EB]/50' : ''
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="h-2 w-2 rounded-full bg-[#2563EB]" />}
                  <h3 className="text-sm font-semibold text-white">{n.title}</h3>
                </div>
                <p className="mt-1 text-xs text-[#C7CED9]">{n.message}</p>
                <p className="mt-1 text-[11px] text-[#64748B]">{formatDateTime(n.createdAt)}</p>
              </div>
              {!n.isRead && (
                <button
                  type="button"
                  onClick={() => markReadMutation.mutate(n._id)}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
