import React from 'react';
import {
  Calendar,
  CheckCircle2,
  Edit3,
  Mail,
  MailWarning,
  Plus,
  Send,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { EmptyState, LoadingState, StatCard } from '../../../components/ui/StateBlocks';
import { WebinarEventItem, WebinarOverviewData } from '../../../types/webinar';
import { formatDate, getStatusVariant } from '../../../utils/format';

interface Props {
  overview?: WebinarOverviewData;
  events: WebinarEventItem[];
  loading: boolean;
  onCreateNew: () => void;
  onEditEvent: (ev: WebinarEventItem) => void;
  onOpenImport: (eventId: string) => void;
  onOpenCampaign: (eventId: string) => void;
  onOpenHistory: (eventId: string) => void;
  onDeleteEvent: (ev: WebinarEventItem) => void;
}

export const WebinarDashboardTab: React.FC<Props> = ({
  overview,
  events,
  loading,
  onCreateNew,
  onEditEvent,
  onOpenImport,
  onOpenCampaign,
  onOpenHistory,
  onDeleteEvent,
}) => {
  if (loading) return <LoadingState label="Loading webinar & invitation metrics..." />;

  const m = overview?.metrics || {
    totalEvents: events.length,
    publishedEvents: 0,
    draftEvents: 0,
    totalRegistrations: 0,
    totalCampaigns: 0,
    totalEmailsSent: 0,
    totalEmailsFailed: 0,
    totalEmailsPending: 0,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Webinars & Events"
          value={m.totalEvents}
          hint={`${m.publishedEvents} published • ${m.draftEvents} drafts`}
          icon={Calendar}
        />
        <StatCard
          label="Imported Registrations"
          value={m.totalRegistrations}
          hint="Verified Google Form student records"
          icon={Users}
          accent="emerald"
        />
        <StatCard
          label="Invitations Sent"
          value={m.totalEmailsSent}
          hint={`Across ${m.totalCampaigns} campaign(s)`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          label="Failed / Pending Queue"
          value={`${m.totalEmailsFailed} / ${m.totalEmailsPending}`}
          hint="Failed / queued or pending"
          icon={m.totalEmailsFailed > 0 ? MailWarning : Mail}
          accent={m.totalEmailsFailed > 0 ? 'amber' : 'slate'}
        />
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-white">Configured Webinars &amp; Events</h2>
            <p className="text-xs text-[#9CA3AF]">
              Select any event to import Google Form registrations, customize the invitation email, or launch a campaign.
            </p>
          </div>
          <button type="button" onClick={onCreateNew} className="btn-primary text-xs">
            <Plus className="h-4 w-4" />
            Create Webinar
          </button>
        </div>

        {events.length === 0 ? (
          <EmptyState
            title="No webinars created yet"
            description="Create your first webinar or workshop to start importing student registrations and sending personalized invitation emails."
            icon={Calendar}
            action={
              <button type="button" onClick={onCreateNew} className="btn-primary">
                <Plus className="h-4 w-4" />
                Create Webinar Event
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {events.map((ev) => (
              <div key={ev._id} className="eds-card flex flex-col justify-between p-5">
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={getStatusVariant(ev.status)}>{ev.status}</Badge>
                        <Badge variant="neutral">{ev.category}</Badge>
                      </div>
                      <h3 className="mt-2 font-heading text-base font-bold text-white">{ev.title}</h3>
                      {ev.subtitle && (
                        <p className="text-xs font-medium text-[#8BB5FF]">{ev.subtitle}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-[#1E293B] bg-[#020617] p-3 text-xs text-[#C7CED9]">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-[#9CA3AF]">Date &amp; Time</span>
                      <span className="font-medium text-white">
                        {formatDate(ev.eventDate)} • {ev.startTime} – {ev.endTime}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-[#9CA3AF]">
                        {ev.coSpeakerName ? 'Speakers' : 'Speaker'}
                      </span>
                      <span className="font-medium text-white">
                        {ev.speakerName}
                        {ev.speakerDesignation ? ` (${ev.speakerDesignation})` : ''}
                        {ev.coSpeakerName
                          ? ` • ${ev.coSpeakerName}${ev.coSpeakerDesignation ? ` (${ev.coSpeakerDesignation})` : ''}`
                          : ''}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-[#9CA3AF]">Platform</span>
                      <span>{ev.meetingPlatform}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-[#9CA3AF]">Registrations / Campaigns</span>
                      <span className="font-semibold text-[#8BB5FF]">
                        {ev.registrationCount || 0} students • {ev.campaignCount || 0} campaigns
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-[#1E293B] pt-3">
                  <button
                    type="button"
                    onClick={() => onEditEvent(ev)}
                    className="btn-secondary px-2.5 py-1.5 text-xs"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenImport(ev._id)}
                    className="btn-secondary px-2.5 py-1.5 text-xs"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Import Excel/CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCampaign(ev._id)}
                    className="btn-primary px-2.5 py-1.5 text-xs"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Email Campaign
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenHistory(ev._id)}
                    className="btn-secondary px-2.5 py-1.5 text-xs"
                  >
                    History
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEvent(ev)}
                    aria-label={`Delete ${ev.title}`}
                    className="ml-auto rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-2.5 py-1.5 text-xs font-semibold text-[#FCA5A5] transition hover:bg-[#EF4444]/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
