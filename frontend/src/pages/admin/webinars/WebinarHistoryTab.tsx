import React, { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Mail,
  RefreshCw,
  Search,
  Send,
} from 'lucide-react';
import { apiRequest, downloadProtectedFile } from '../../../services/api';
import { Badge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';
import { EmptyState, LoadingState, StatCard } from '../../../components/ui/StateBlocks';
import { WebinarCampaignItem, WebinarEmailLogItem } from '../../../types/webinar';
import { formatDateTime, getStatusVariant } from '../../../utils/format';

interface Props {
  selectedEventId: string;
  selectedCampaignId: string;
  onSelectCampaign: (campaignId: string) => void;
}

export const WebinarHistoryTab: React.FC<Props> = ({
  selectedEventId,
  selectedCampaignId,
  onSelectCampaign,
}) => {
  const queryClient = useQueryClient();
  const [logSearch, setLogSearch] = useState('');
  const [logStatus, setLogStatus] = useState('');
  const [detailLog, setDetailLog] = useState<WebinarEmailLogItem | null>(null);
  const [batchMessage, setBatchMessage] = useState<string | null>(null);
  const processingRef = useRef(false);

  const eventScope = selectedEventId || 'all';
  const { data: campaignsData, isLoading: campLoading } = useQuery({
    queryKey: ['admin-webinar-campaigns', eventScope],
    queryFn: () =>
      apiRequest<{ data: WebinarCampaignItem[] }>(`/admin/webinars/${eventScope}/campaigns`),
  });

  const campaigns = campaignsData?.data || [];
  const activeCampaign =
    campaigns.find((c) => c._id === selectedCampaignId) || campaigns[0] || null;
  const activeEventId =
    typeof activeCampaign?.eventId === 'string'
      ? activeCampaign.eventId
      : activeCampaign?.eventId?._id || selectedEventId;

  const { data: logsData, isLoading: logsLoading } = useQuery({
    queryKey: [
      'admin-webinar-campaign-logs',
      activeEventId,
      activeCampaign?._id,
      logStatus,
      logSearch,
    ],
    queryFn: () => {
      const qs = new URLSearchParams({
        limit: '100',
        ...(logStatus ? { status: logStatus } : {}),
        ...(logSearch.trim() ? { search: logSearch.trim() } : {}),
      }).toString();
      return apiRequest<{ data: { items: WebinarEmailLogItem[] } }>(
        `/admin/webinars/${activeEventId}/campaigns/${activeCampaign?._id}/logs?${qs}`
      );
    },
    enabled: Boolean(activeEventId && activeCampaign?._id),
  });

  const processBatchMutation = useMutation({
    mutationFn: ({ eventId, campaignId }: { eventId: string; campaignId: string }) =>
      apiRequest<{
        data: {
          campaign: WebinarCampaignItem;
          batch: { remainingQueued: number; quotaExceeded?: boolean };
        };
      }>(`/admin/webinars/${eventId}/campaigns/${campaignId}/process-batch`, {
        method: 'POST',
        body: JSON.stringify({ batchSize: 10 }),
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-webinar-campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['admin-webinar-campaign-logs'] });
      queryClient.invalidateQueries({ queryKey: ['admin-webinars-overview'] });
      if (res.data.batch.quotaExceeded) {
        setBatchMessage(
          'Paused automatically: SMTP daily sending limit reached (550 5.4.5). Already-sent students are safe and remaining emails stay queued.'
        );
      } else {
        setBatchMessage(
          res.data.batch.remainingQueued > 0
            ? `Processed batch cleanly. ${res.data.batch.remainingQueued} recipient(s) remaining in queue.`
            : 'All queued recipients have finished processing.'
        );
      }
    },
  });

  const retryFailedMutation = useMutation({
    mutationFn: ({ eventId, campaignId }: { eventId: string; campaignId: string }) =>
      apiRequest<{
        data: {
          campaign: WebinarCampaignItem;
          batch: { quotaExceeded?: boolean; sentInBatch: number; failedInBatch: number };
        };
      }>(`/admin/webinars/${eventId}/campaigns/${campaignId}/retry-failed`, {
        method: 'POST',
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-webinar-campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['admin-webinar-campaign-logs'] });
      queryClient.invalidateQueries({ queryKey: ['admin-webinars-overview'] });
      if (res.data?.batch?.quotaExceeded) {
        setBatchMessage(
          'Retry paused: Gmail / SMTP daily sending limit is still active (550 5.4.5). Wait for the 24-hour reset or switch SMTP settings.'
        );
      } else {
        setBatchMessage('Failed emails requeued and processed.');
      }
    },
  });

  // Automatically drain queued batches while admin watches active campaign progress
  useEffect(() => {
    if (
      !activeCampaign ||
      !activeEventId ||
      activeCampaign.campaignStatus !== 'Sending' ||
      activeCampaign.queuedCount <= 0 ||
      processingRef.current
    ) {
      return;
    }

    let cancelled = false;
    processingRef.current = true;

    const timer = window.setTimeout(() => {
      if (cancelled) {
        processingRef.current = false;
        return;
      }
      processBatchMutation.mutate(
        { eventId: activeEventId, campaignId: activeCampaign._id },
        {
          onSettled: () => {
            processingRef.current = false;
          },
        }
      );
    }, 600);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      processingRef.current = false;
    };
  }, [activeCampaign?._id, activeCampaign?.campaignStatus, activeCampaign?.queuedCount, activeEventId]);

  const logItems = logsData?.data?.items || [];
  const hasDailyLimitFailure = logItems.some((l) =>
    /550[- ]5\.4\.5|daily.*sending.*limit|daily user sending limit exceeded|sending quota exceeded/i.test(
      l.lastError || ''
    )
  );

  if (campLoading) return <LoadingState label="Loading campaign history..." />;

  if (campaigns.length === 0) {
    return (
      <EmptyState
        title="No webinar email campaigns yet"
        description="Launch a campaign from the Email Campaigns tab to track queued, sent, skipped, and failed invitation deliveries."
        icon={Mail}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="eds-card p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="eds-label">Select Campaign Run</label>
            <select
              className="eds-input"
              value={activeCampaign?._id || ''}
              onChange={(e) => onSelectCampaign(e.target.value)}
            >
              {campaigns.map((c) => {
                const evTitle = typeof c.eventId === 'string' ? '' : c.eventId?.title || '';
                return (
                  <option key={c._id} value={c._id}>
                    {c.campaignName} {evTitle ? `(${evTitle})` : ''} — {c.campaignStatus}
                  </option>
                );
              })}
            </select>
          </div>
          {activeCampaign && activeEventId && (
            <div className="flex flex-wrap gap-2">
              {activeCampaign.queuedCount > 0 && (
                <button
                  type="button"
                  disabled={processBatchMutation.isPending}
                  onClick={() =>
                    processBatchMutation.mutate({
                      eventId: activeEventId,
                      campaignId: activeCampaign._id,
                    })
                  }
                  className="btn-primary px-3 py-2 text-xs"
                >
                  <Send className="h-3.5 w-3.5" />
                  {activeCampaign.campaignStatus === 'Paused'
                    ? `Resume Queued (${activeCampaign.queuedCount})`
                    : `Process Next Batch (${activeCampaign.queuedCount} queued)`}
                </button>
              )}
              {activeCampaign.failedCount > 0 && (
                <button
                  type="button"
                  disabled={retryFailedMutation.isPending}
                  onClick={() =>
                    retryFailedMutation.mutate({
                      eventId: activeEventId,
                      campaignId: activeCampaign._id,
                    })
                  }
                  className="btn-secondary px-3 py-2 text-xs"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry Failed Emails ({activeCampaign.failedCount})
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  downloadProtectedFile(
                    `/admin/webinars/${activeEventId}/campaigns/${activeCampaign._id}/export`,
                    `webinar_campaign_${activeCampaign._id}.csv`
                  )
                }
                className="btn-secondary px-3 py-2 text-xs"
              >
                <Download className="h-3.5 w-3.5" />
                Download Campaign Report
              </button>
            </div>
          )}
        </div>

        {batchMessage && (
          <div className="mt-3 rounded-xl border border-[#2563EB]/35 bg-[#2563EB]/10 px-4 py-2.5 text-xs text-[#8BB5FF]">
            {batchMessage}
          </div>
        )}

        {(hasDailyLimitFailure || activeCampaign?.campaignStatus === 'Paused') && (
          <div className="mt-3 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
            <p className="font-semibold text-amber-100">
              SMTP Daily Sending Limit Reached (550-5.4.5)
            </p>
            <p className="mt-1 leading-relaxed">
              Your mail provider rejected further messages for the current rolling 24-hour quota window. The{' '}
              <strong>{activeCampaign?.sentCount || 0}</strong> recipient(s) already marked{' '}
              <strong>Sent (Accepted)</strong> will <strong>not</strong> be emailed again when you click{' '}
              <strong>Retry Failed Emails</strong>. Wait for Gmail&apos;s rolling 24-hour reset or switch Vercel{' '}
              <code className="rounded bg-black/30 px-1 py-0.5">SMTP_*</code> variables to your custom domain mailbox
              (e.g. Titan Mail on <code className="rounded bg-black/30 px-1 py-0.5">elitecareerhub.in</code>) before retrying.
            </p>
          </div>
        )}
      </div>

      {activeCampaign && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              label="Total Recipients"
              value={activeCampaign.totalRecipients}
              icon={Mail}
            />
            <StatCard
              label="Successfully Sent"
              value={activeCampaign.sentCount}
              hint="Accepted by SMTP server"
              icon={CheckCircle2}
              accent="emerald"
            />
            <StatCard
              label="Pending / Queued"
              value={activeCampaign.queuedCount}
              icon={Clock}
              accent={activeCampaign.queuedCount > 0 ? 'blue' : 'slate'}
            />
            <StatCard
              label="Failed"
              value={activeCampaign.failedCount}
              icon={AlertCircle}
              accent={activeCampaign.failedCount > 0 ? 'amber' : 'slate'}
            />
            <StatCard
              label="Skipped / Status"
              value={activeCampaign.skippedCount}
              hint={activeCampaign.campaignStatus}
              icon={Send}
              accent="slate"
            />
          </div>

          <div className="eds-card p-5 sm:p-6">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-heading text-base font-bold text-white">
                  Recipient Delivery Logs
                </h3>
                <p className="text-xs text-[#9CA3AF]">
                  Note: &ldquo;Sent (Accepted)&rdquo; indicates the SMTP server accepted the email for delivery. Final inbox delivery depends on recipient server events.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  className="eds-input w-auto text-xs"
                  value={logStatus}
                  onChange={(e) => setLogStatus(e.target.value)}
                >
                  <option value="">All Statuses</option>
                  {['Pending', 'Queued', 'Sending', 'Sent', 'Failed', 'Skipped'].map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <div className="relative w-56">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#64748B]" />
                  <input
                    className="eds-input pl-8 text-xs"
                    placeholder="Filter student or email..."
                    value={logSearch}
                    onChange={(e) => setLogSearch(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {logsLoading ? (
              <LoadingState label="Loading recipient logs..." />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#1E293B]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#1E293B] bg-[#0F172A] text-[#9CA3AF]">
                    <tr>
                      <th className="px-3 py-3">Student Name</th>
                      <th className="px-3 py-3">Email</th>
                      <th className="px-3 py-3">College</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="px-3 py-3">Sent At</th>
                      <th className="px-3 py-3">Error</th>
                      <th className="px-3 py-3 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E293B]">
                    {logItems.map((log) => (
                      <tr key={log._id}>
                        <td className="px-3 py-2.5 font-semibold text-white">{log.recipientName}</td>
                        <td className="px-3 py-2.5 text-[#8BB5FF]">{log.recipientEmail}</td>
                        <td className="px-3 py-2.5 text-[#C7CED9]">{log.collegeName || '—'}</td>
                        <td className="px-3 py-2.5">
                          <Badge variant={getStatusVariant(log.status)}>
                            {log.status === 'Sent' ? 'Sent (Accepted)' : log.status}
                          </Badge>
                        </td>
                        <td className="px-3 py-2.5 text-[#9CA3AF]">
                          {log.sentAt ? formatDateTime(log.sentAt) : '—'}
                        </td>
                        <td className="max-w-[200px] truncate px-3 py-2.5 text-[#FCA5A5]">
                          {log.lastError || '—'}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => setDetailLog(log)}
                            className="btn-secondary px-2 py-1 text-[11px]"
                          >
                            <Eye className="h-3 w-3" />
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      <Modal
        open={Boolean(detailLog)}
        onClose={() => setDetailLog(null)}
        title="Invitation Log Details"
        subtitle={detailLog ? `${detailLog.recipientName} (${detailLog.recipientEmail})` : undefined}
      >
        {detailLog && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#1E293B] bg-[#020617] p-3">
              <div>
                <p className="text-[#9CA3AF]">Send Status</p>
                <p className="mt-0.5 font-semibold text-white">{detailLog.status}</p>
              </div>
              <div>
                <p className="text-[#9CA3AF]">Delivery State</p>
                <p className="mt-0.5 font-semibold text-white">{detailLog.deliveryStatus}</p>
              </div>
              <div>
                <p className="text-[#9CA3AF]">Attempts</p>
                <p className="mt-0.5 text-white">{detailLog.attemptCount}</p>
              </div>
              <div>
                <p className="text-[#9CA3AF]">Provider Message ID</p>
                <p className="mt-0.5 break-all font-mono text-[#8BB5FF]">
                  {detailLog.providerMessageId || '—'}
                </p>
              </div>
            </div>
            {detailLog.lastError && (
              <div className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-[#FCA5A5]">
                <strong>Error Detail:</strong> {detailLog.lastError}
              </div>
            )}
            <div>
              <p className="mb-1.5 font-semibold text-white">Subject: {detailLog.subject}</p>
              <iframe
                title="Logged webinar invitation HTML"
                srcDoc={detailLog.renderedHtml}
                sandbox=""
                className="h-72 w-full rounded-xl border border-[#1E293B] bg-white"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
