import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CalendarPlus,
  FileCode2,
  History,
  LayoutDashboard,
  Send,
  Upload,
} from 'lucide-react';
import { apiRequest } from '../../../services/api';
import { PageHeader } from '../../../components/ui/StateBlocks';
import {
  WebinarEventItem,
  WebinarOverviewData,
  WebinarTemplateItem,
} from '../../../types/webinar';
import { WebinarDashboardTab } from './WebinarDashboardTab';
import { WebinarCreateEditTab } from './WebinarCreateEditTab';
import { WebinarImportTab } from './WebinarImportTab';
import { WebinarCampaignBuilderTab } from './WebinarCampaignBuilderTab';
import { WebinarHistoryTab } from './WebinarHistoryTab';
import { WebinarTemplatesTab } from './WebinarTemplatesTab';

type WebinarTabKey =
  | 'dashboard'
  | 'create'
  | 'import'
  | 'campaigns'
  | 'history'
  | 'templates';

const TABS: { key: WebinarTabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'create', label: 'Create Webinar', icon: CalendarPlus },
  { key: 'import', label: 'Import Registrations', icon: Upload },
  { key: 'campaigns', label: 'Email Campaigns', icon: Send },
  { key: 'history', label: 'Invitation History', icon: History },
  { key: 'templates', label: 'Email Templates', icon: FileCode2 },
];

const FALLBACK_SUBJECT = "You're Invited! {{eventTitle}} | {{organizerName}}";
const FALLBACK_BODY = `Dear {{studentName}},

Greetings from {{organizerName}}!

We are delighted to invite you to our upcoming webinar:

{{eventTitle}}
{{eventSubtitle}}

{{eventDescription}}

Please join 5 minutes before the session begins using the link below. {{additionalInstructions}}

We look forward to your participation!

Warm Regards,
Team {{organizerName}}
Contact: {{contactEmail}}`;

export const WebinarManagerPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<WebinarTabKey>('dashboard');
  const [editingEvent, setEditingEvent] = useState<WebinarEventItem | null>(null);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [selectedCampaignId, setSelectedCampaignId] = useState('');
  const [subjectTemplate, setSubjectTemplate] = useState(FALLBACK_SUBJECT);
  const [bodyTemplate, setBodyTemplate] = useState(FALLBACK_BODY);
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);

  const { data: overviewData, isLoading: overviewLoading } = useQuery({
    queryKey: ['admin-webinars-overview'],
    queryFn: () => apiRequest<{ data: WebinarOverviewData }>('/admin/webinars/overview'),
  });

  const { data: eventsData, isLoading: eventsLoading } = useQuery({
    queryKey: ['admin-webinars'],
    queryFn: () => apiRequest<{ data: WebinarEventItem[] }>('/admin/webinars'),
  });

  const { data: templatesData } = useQuery({
    queryKey: ['admin-webinar-templates'],
    queryFn: () =>
      apiRequest<{
        data: {
          builtInDefault: { name: string; subjectTemplate: string; bodyTemplate: string };
          customTemplates: WebinarTemplateItem[];
        };
      }>('/admin/webinars/templates'),
  });

  const events = eventsData?.data || [];

  useEffect(() => {
    if (!selectedEventId && events.length > 0) {
      setSelectedEventId(events[0]._id);
    }
  }, [events, selectedEventId]);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/admin/webinars/${id}`, { method: 'DELETE' }),
    onSuccess: (_res, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ['admin-webinars'] });
      queryClient.invalidateQueries({ queryKey: ['admin-webinars-overview'] });
      if (selectedEventId === deletedId) setSelectedEventId('');
      if (editingEvent?._id === deletedId) setEditingEvent(null);
      setBannerNotice('Webinar event and associated records removed.');
    },
  });

  const builtInDefault = templatesData?.data?.builtInDefault || {
    name: 'Elite Digital Solutions – Official Webinar Invitation',
    subjectTemplate: FALLBACK_SUBJECT,
    bodyTemplate: FALLBACK_BODY,
  };
  const customTemplates = templatesData?.data?.customTemplates || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Webinar & Event Manager"
        subtitle="Configure webinars, import Google Forms Excel/CSV student registrations with column mapping, and dispatch personalized invitation emails."
      />

      {bannerNotice && (
        <div className="rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/10 px-4 py-3 text-sm text-[#4ADE80]">
          {bannerNotice}
        </div>
      )}

      {/* Navigation Tabs */}
      <nav
        aria-label="Webinar Manager Sections"
        className="flex gap-2 overflow-x-auto border-b border-[#1E293B] pb-3"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                active
                  ? 'border-[#2563EB]/50 bg-[#2563EB]/15 text-white'
                  : 'border-[#1E293B] bg-[#0B1220] text-[#9CA3AF] hover:border-[#334155] hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {activeTab === 'dashboard' && (
        <WebinarDashboardTab
          overview={overviewData?.data}
          events={events}
          loading={overviewLoading || eventsLoading}
          onCreateNew={() => {
            setEditingEvent(null);
            setActiveTab('create');
          }}
          onEditEvent={(ev) => {
            setEditingEvent(ev);
            setSelectedEventId(ev._id);
            setActiveTab('create');
          }}
          onOpenImport={(eventId) => {
            setSelectedEventId(eventId);
            setActiveTab('import');
          }}
          onOpenCampaign={(eventId) => {
            setSelectedEventId(eventId);
            setActiveTab('campaigns');
          }}
          onOpenHistory={(eventId) => {
            setSelectedEventId(eventId);
            setSelectedCampaignId('');
            setActiveTab('history');
          }}
          onDeleteEvent={(ev) => {
            if (window.confirm(`Delete webinar "${ev.title}" and all its registrations & campaigns?`)) {
              deleteMutation.mutate(ev._id);
            }
          }}
        />
      )}

      {activeTab === 'create' && (
        <WebinarCreateEditTab
          editingEvent={editingEvent}
          onSaved={(saved) => {
            setEditingEvent(saved);
            setSelectedEventId(saved._id);
            setBannerNotice(`Webinar "${saved.title}" saved successfully.`);
            setActiveTab('import');
          }}
          onCancelEdit={() => setEditingEvent(null)}
        />
      )}

      {activeTab === 'import' && (
        <WebinarImportTab
          events={events}
          selectedEventId={selectedEventId}
          onSelectEvent={setSelectedEventId}
          onProceedToCampaign={() => setActiveTab('campaigns')}
        />
      )}

      {activeTab === 'campaigns' && (
        <WebinarCampaignBuilderTab
          events={events}
          selectedEventId={selectedEventId}
          onSelectEvent={setSelectedEventId}
          subjectTemplate={subjectTemplate}
          bodyTemplate={bodyTemplate}
          onChangeSubjectTemplate={setSubjectTemplate}
          onChangeBodyTemplate={setBodyTemplate}
          customTemplates={customTemplates}
          onCampaignLaunched={(campId) => {
            setSelectedCampaignId(campId);
            setBannerNotice('Invitation campaign created and started. Monitor live batch progress below.');
            setActiveTab('history');
          }}
        />
      )}

      {activeTab === 'history' && (
        <WebinarHistoryTab
          selectedEventId={selectedEventId}
          selectedCampaignId={selectedCampaignId}
          onSelectCampaign={setSelectedCampaignId}
        />
      )}

      {activeTab === 'templates' && (
        <WebinarTemplatesTab
          builtInDefault={builtInDefault}
          customTemplates={customTemplates}
          onUseTemplate={(subj, body) => {
            setSubjectTemplate(subj);
            setBodyTemplate(body);
            setBannerNotice('Template loaded into Email Campaigns.');
            setActiveTab('campaigns');
          }}
        />
      )}
    </div>
  );
};
