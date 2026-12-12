import React, { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  Copy,
  Edit3,
  ExternalLink,
  FileText,
  Filter,
  MessageSquareCode,
  Plus,
  Search,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import { EmptyState, ErrorState, LoadingState, PageHeader, StatCard } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { formatDate } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import {
  CAREER_ROADMAP_STAGES,
  INTERVIEW_QUESTION_BANK,
  RESUME_AUDIT_ITEMS,
} from '../../data/careerToolkitData';
import { ResumeLinkedInBuilder } from '../../components/career/ResumeLinkedInBuilder';
import { InterviewPrepStudio, StarStoryItem } from '../../components/career/InterviewPrepStudio';

export const CAREER_CATEGORIES = [
  'Resume Preparation',
  'LinkedIn Improvement',
  'Interview Preparation',
  'Technical Questions',
  'HR Interview',
  'Communication Skills',
  'Soft Skills',
  'Career Roadmaps',
  'Job Preparation',
  'Mentorship Announcements',
] as const;

type DifficultyLevel = 'Starter' | 'Intermediate' | 'Advanced';
type HubTab = 'playbooks' | 'resume' | 'interview' | 'roadmap';
type PlaybookFilter = 'all' | 'bookmarked' | 'completed' | 'pending';

interface CareerResourceItem {
  _id: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  externalUrl?: string;
  targetDomain?: string;
  isPublished: boolean;
  publishedBy?: { _id?: string; name?: string; role?: string };
  actionChecklist?: string[];
  estimatedMinutes?: number;
  difficulty?: DifficultyLevel;
  templateText?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface CareerWorkspaceData {
  _id?: string;
  userId?: string;
  completedResourceIds: string[];
  bookmarkedResourceIds: string[];
  checkedActionKeys: string[];
  resumeChecklist: Record<string, boolean>;
  practicedQuestionIds: string[];
  targetRole: string;
  targetDomain: string;
  starStories: StarStoryItem[];
}

const EMPTY_WORKSPACE: CareerWorkspaceData = {
  completedResourceIds: [],
  bookmarkedResourceIds: [],
  checkedActionKeys: [],
  resumeChecklist: {},
  practicedQuestionIds: [],
  targetRole: '',
  targetDomain: '',
  starStories: [],
};

const EMPTY_FORM = {
  title: '',
  category: 'Resume Preparation' as string,
  summary: '',
  content: '',
  externalUrl: '',
  targetDomain: '',
  difficulty: 'Starter' as DifficultyLevel,
  estimatedMinutes: 10,
  actionChecklistText: '',
  templateText: '',
  isPublished: true,
};

export const CareerGuidancePage: React.FC = () => {
  const { user, internProfile } = useAuth();
  const canPublish = user?.role !== 'STUDENT';
  const canProvision = user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN';
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<HubTab>('playbooks');
  const [category, setCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<PlaybookFilter>('all');
  const [domainOnly, setDomainOnly] = useState(false);

  const [selectedResource, setSelectedResource] = useState<CareerResourceItem | null>(null);
  const [copiedTemplate, setCopiedTemplate] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingResourceId, setEditingResourceId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [targetRoleInput, setTargetRoleInput] = useState('');
  const [targetDomainInput, setTargetDomainInput] = useState('');
  const [notice, setNotice] = useState<{ message: string; tone: 'success' | 'error' } | null>(null);

  const resourcesQuery = useQuery({
    queryKey: ['career-resources'],
    queryFn: () => apiRequest<{ data: CareerResourceItem[] }>('/career'),
  });

  const workspaceQuery = useQuery({
    queryKey: ['career-workspace'],
    queryFn: () => apiRequest<{ data: CareerWorkspaceData }>('/career/workspace'),
  });

  const workspace = workspaceQuery.data?.data ?? EMPTY_WORKSPACE;
  const allResources = resourcesQuery.data?.data ?? [];

  useEffect(() => {
    setTargetRoleInput(workspace.targetRole || internProfile?.internshipRole || '');
    setTargetDomainInput(workspace.targetDomain || internProfile?.technologyDomain || '');
  }, [
    workspace.targetRole,
    workspace.targetDomain,
    internProfile?.internshipRole,
    internProfile?.technologyDomain,
  ]);

  const workspaceMutation = useMutation({
    mutationFn: (payload: Partial<CareerWorkspaceData>) =>
      apiRequest<{ data: CareerWorkspaceData }>('/career/workspace', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: (res) => {
      queryClient.setQueryData(['career-workspace'], res);
    },
    onError: (e) => {
      setNotice({
        message: e instanceof Error ? e.message : 'Unable to save your career workspace progress.',
        tone: 'error',
      });
    },
  });

  const saveResourceMutation = useMutation({
    mutationFn: () => {
      const checklist = form.actionChecklistText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const payload = {
        title: form.title.trim(),
        category: form.category,
        summary: form.summary.trim(),
        content: form.content.trim(),
        externalUrl: form.externalUrl.trim(),
        targetDomain: form.targetDomain.trim(),
        difficulty: form.difficulty,
        estimatedMinutes: Number(form.estimatedMinutes) || 10,
        actionChecklist: checklist,
        templateText: form.templateText.trim(),
        isPublished: form.isPublished,
      };

      if (editingResourceId) {
        return apiRequest<{ data: CareerResourceItem }>(`/career/${editingResourceId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      }

      return apiRequest<{ data: CareerResourceItem }>('/career', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['career-resources'] });
      if (selectedResource && editingResourceId === selectedResource._id && res?.data) {
        setSelectedResource(res.data);
      }
      setEditorOpen(false);
      setEditingResourceId(null);
      setForm(EMPTY_FORM);
      setNotice({
        message: editingResourceId
          ? 'Career playbook updated successfully.'
          : 'Career playbook published to the workspace.',
        tone: 'success',
      });
    },
    onError: (e) => {
      setNotice({
        message: e instanceof Error ? e.message : 'Unable to save career playbook.',
        tone: 'error',
      });
    },
  });

  const togglePublishMutation = useMutation({
    mutationFn: (item: CareerResourceItem) =>
      apiRequest<{ data: CareerResourceItem }>(`/career/${item._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isPublished: !item.isPublished }),
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['career-resources'] });
      if (selectedResource && res?.data && selectedResource._id === res.data._id) {
        setSelectedResource(res.data);
      }
      setNotice({
        message: res?.data?.isPublished ? 'Playbook published to interns.' : 'Playbook moved to draft.',
        tone: 'success',
      });
    },
    onError: (e) => {
      setNotice({
        message: e instanceof Error ? e.message : 'Unable to update publication state.',
        tone: 'error',
      });
    },
  });

  const deleteResourceMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/career/${id}`, { method: 'DELETE' }),
    onSuccess: (_res, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ['career-resources'] });
      setConfirmDeleteId(null);
      if (selectedResource?._id === deletedId) {
        setSelectedResource(null);
      }
      setNotice({
        message: 'Career playbook deleted.',
        tone: 'success',
      });
    },
    onError: (e) => {
      setNotice({
        message: e instanceof Error ? e.message : 'Unable to delete career playbook.',
        tone: 'error',
      });
    },
  });

  const provisionMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ message?: string }>('/career/provision-starter-library', {
        method: 'POST',
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['career-resources'] });
      setNotice({
        message: res.message || 'Starter career playbooks loaded with action checklists and templates.',
        tone: 'success',
      });
    },
    onError: (e) => {
      setNotice({
        message: e instanceof Error ? e.message : 'Unable to load starter career library.',
        tone: 'error',
      });
    },
  });

  const completedSet = useMemo(
    () => new Set(workspace.completedResourceIds || []),
    [workspace.completedResourceIds]
  );
  const bookmarkedSet = useMemo(
    () => new Set(workspace.bookmarkedResourceIds || []),
    [workspace.bookmarkedResourceIds]
  );
  const checkedActionSet = useMemo(
    () => new Set(workspace.checkedActionKeys || []),
    [workspace.checkedActionKeys]
  );

  const effectiveDomain = (
    workspace.targetDomain ||
    internProfile?.technologyDomain ||
    ''
  ).trim();
  const effectiveRole = (
    workspace.targetRole ||
    internProfile?.internshipRole ||
    'Software Engineering Intern'
  ).trim();

  const auditCheckedCount = useMemo(
    () => RESUME_AUDIT_ITEMS.filter((item) => Boolean(workspace.resumeChecklist?.[item.key])).length,
    [workspace.resumeChecklist]
  );
  const practicedCount = (workspace.practicedQuestionIds || []).length;
  const starStoryCount = (workspace.starStories || []).length;
  const completedPlaybooksCount = allResources.filter((r) => completedSet.has(r._id)).length;

  const readinessScore = useMemo(() => {
    const playbookTarget = allResources.length > 0 ? Math.min(allResources.length, 5) : 0;
    const playbookPct =
      playbookTarget > 0 ? Math.min(completedPlaybooksCount / playbookTarget, 1) * 25 : 0;
    const auditPct = (auditCheckedCount / RESUME_AUDIT_ITEMS.length) * 25;
    const interviewTarget = Math.min(INTERVIEW_QUESTION_BANK.length, 6);
    const interviewPct = (Math.min(practicedCount, interviewTarget) / interviewTarget) * 25;
    const starPct = (Math.min(starStoryCount, 3) / 3) * 25;
    return Math.round(playbookPct + auditPct + interviewPct + starPct);
  }, [allResources.length, completedPlaybooksCount, auditCheckedCount, practicedCount, starStoryCount]);

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const domainToken = effectiveDomain.toLowerCase();

    return allResources.filter((item) => {
      if (category && item.category !== category) return false;
      if (statusFilter === 'bookmarked' && !bookmarkedSet.has(item._id)) return false;
      if (statusFilter === 'completed' && !completedSet.has(item._id)) return false;
      if (statusFilter === 'pending' && completedSet.has(item._id)) return false;
      if (domainOnly && domainToken) {
        const target = (item.targetDomain || '').toLowerCase();
        if (target && !target.includes(domainToken) && !domainToken.includes(target)) {
          return false;
        }
      }
      if (q) {
        const hay = `${item.title} ${item.category} ${item.summary} ${item.targetDomain || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allResources, category, statusFilter, domainOnly, effectiveDomain, searchQuery, bookmarkedSet, completedSet]);

  const toggleIdInWorkspace = (
    field: 'completedResourceIds' | 'bookmarkedResourceIds' | 'practicedQuestionIds',
    id: string
  ) => {
    const current = workspace[field] || [];
    const exists = current.includes(id);
    const next = exists ? current.filter((x) => x !== id) : [...current, id];
    workspaceMutation.mutate({ [field]: next });
  };

  const toggleActionStep = (resourceId: string, index: number) => {
    const key = `${resourceId}::${index}`;
    const current = workspace.checkedActionKeys || [];
    const exists = current.includes(key);
    const next = exists ? current.filter((x) => x !== key) : [...current, key];
    workspaceMutation.mutate({ checkedActionKeys: next });
  };

  const toggleResumeCheck = (key: string) => {
    const current = workspace.resumeChecklist || {};
    workspaceMutation.mutate({
      resumeChecklist: {
        ...current,
        [key]: !current[key],
      },
    });
  };

  const openCreateModal = () => {
    setEditingResourceId(null);
    setForm(EMPTY_FORM);
    setEditorOpen(true);
  };

  const openEditModal = (item: CareerResourceItem) => {
    setEditingResourceId(item._id);
    setForm({
      title: item.title,
      category: item.category,
      summary: item.summary,
      content: item.content,
      externalUrl: item.externalUrl || '',
      targetDomain: item.targetDomain || '',
      difficulty: item.difficulty || 'Starter',
      estimatedMinutes: item.estimatedMinutes || 10,
      actionChecklistText: (item.actionChecklist || []).join('\n'),
      templateText: item.templateText || '',
      isPublished: item.isPublished,
    });
    setEditorOpen(true);
  };

  const handleCopyTemplate = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTemplate(true);
      window.setTimeout(() => setCopiedTemplate(false), 1800);
    } catch {
      setNotice({ message: 'Unable to copy to clipboard.', tone: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Career Development & Guidance"
        subtitle="Actionable engineering career playbooks, ATS resume & LinkedIn toolkit, timed mock interviews, and internship career milestones."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            {canProvision && (
              <button
                type="button"
                onClick={() => provisionMutation.mutate()}
                disabled={provisionMutation.isPending}
                className="btn-secondary"
              >
                <Sparkles className="h-4 w-4 text-[#8BB5FF]" />
                {provisionMutation.isPending ? 'Loading Library...' : 'Load Starter Library'}
              </button>
            )}
            {canPublish && (
              <button type="button" onClick={openCreateModal} className="btn-primary">
                <Plus className="h-4 w-4" />
                Publish Playbook
              </button>
            )}
          </div>
        }
      />

      {notice && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-xs ${
            notice.tone === 'success'
              ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#86EFAC]'
              : 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#FCA5A5]'
          }`}
        >
          <span>{notice.message}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs font-semibold opacity-80 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Database-computed readiness overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Career Readiness Score"
          value={`${readinessScore}%`}
          icon={Award}
          accent={readinessScore >= 75 ? 'emerald' : readinessScore >= 40 ? 'blue' : 'amber'}
          hint="Calculated from playbooks, ATS audit, questions & STAR stories"
        />
        <StatCard
          label="Playbooks Completed"
          value={`${completedPlaybooksCount} / ${allResources.length}`}
          icon={BookOpen}
          accent="blue"
          hint={`${bookmarkedSet.size} bookmarked for quick review`}
        />
        <StatCard
          label="ATS & Profile Audit"
          value={`${auditCheckedCount} / ${RESUME_AUDIT_ITEMS.length}`}
          icon={FileText}
          accent={auditCheckedCount >= 6 ? 'emerald' : 'slate'}
          hint={
            auditCheckedCount >= 6
              ? 'Target >=80% audit baseline met'
              : 'Complete checks in Resume & LinkedIn tool'
          }
        />
        <StatCard
          label="Interview Practice"
          value={`${practicedCount} / ${INTERVIEW_QUESTION_BANK.length}`}
          icon={MessageSquareCode}
          accent={starStoryCount >= 2 ? 'emerald' : 'amber'}
          hint={`${starStoryCount} saved STAR interview ${starStoryCount === 1 ? 'story' : 'stories'}`}
        />
      </div>

      {/* Interactive 4-Tab Workspace Navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#1E293B] pb-3">
        {[
          { id: 'playbooks' as HubTab, label: 'Playbooks & Checklists', icon: BookOpen },
          { id: 'resume' as HubTab, label: 'Resume & LinkedIn Tool', icon: FileText },
          { id: 'interview' as HubTab, label: 'Mock Interview & STAR Studio', icon: MessageSquareCode },
          { id: 'roadmap' as HubTab, label: 'Career Roadmap & Goals', icon: Compass },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                isActive
                  ? 'border-[#2563EB] bg-[#2563EB]/15 text-white'
                  : 'border-[#1E293B] bg-[#0B1220] text-[#9CA3AF] hover:border-[#334155] hover:text-white'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-[#8BB5FF]' : ''}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: PLAYBOOKS & CHECKLISTS */}
      {activeTab === 'playbooks' && (
        <div className="space-y-5">
          <div className="eds-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search playbooks by title, skill, category, or domain..."
                className="eds-input pl-9"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="eds-input w-full sm:w-52"
                aria-label="Filter by career category"
              >
                <option value="">All Categories</option>
                {CAREER_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1 rounded-xl border border-[#1E293B] bg-[#020617] p-1">
                {(
                  [
                    ['all', 'All'],
                    ['pending', 'Pending'],
                    ['bookmarked', 'Saved'],
                    ['completed', 'Done'],
                  ] as [PlaybookFilter, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatusFilter(key)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      statusFilter === key
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {effectiveDomain && (
                <button
                  type="button"
                  onClick={() => setDomainOnly((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                    domainOnly
                      ? 'border-[#2563EB] bg-[#2563EB]/15 text-[#8BB5FF]'
                      : 'border-[#1E293B] bg-[#020617] text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  <Filter className="h-3.5 w-3.5" />
                  {effectiveDomain}
                </button>
              )}
            </div>
          </div>

          {resourcesQuery.isLoading ? (
            <LoadingState label="Loading career playbooks..." />
          ) : resourcesQuery.isError ? (
            <ErrorState
              message="Could not fetch career playbooks from the server."
              onRetry={() => resourcesQuery.refetch()}
            />
          ) : filteredResources.length === 0 ? (
            <EmptyState
              title={
                allResources.length === 0
                  ? 'No career playbooks published yet'
                  : 'No playbooks match these filters'
              }
              description={
                allResources.length === 0
                  ? canProvision
                    ? 'Click "Load Starter Library" above to provision structured career playbooks with checklists and outreach templates, or publish your own.'
                    : 'Use the Resume & LinkedIn Tool, Mock Interview Studio, and Career Roadmap tabs while mentors publish new playbooks.'
                  : 'Adjust your search keyword, category, or status filter to view available playbooks.'
              }
              icon={BookOpen}
              action={
                allResources.length === 0 && canProvision ? (
                  <button
                    type="button"
                    onClick={() => provisionMutation.mutate()}
                    disabled={provisionMutation.isPending}
                    className="btn-primary"
                  >
                    <Sparkles className="h-4 w-4" />
                    Load Starter Library
                  </button>
                ) : allResources.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('');
                      setSearchQuery('');
                      setStatusFilter('all');
                      setDomainOnly(false);
                    }}
                    className="btn-secondary"
                  >
                    Clear Filters
                  </button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredResources.map((item) => {
                const isDone = completedSet.has(item._id);
                const isSaved = bookmarkedSet.has(item._id);
                const checklist = item.actionChecklist || [];
                const checkedSteps = checklist.filter((_, idx) =>
                  checkedActionSet.has(`${item._id}::${idx}`)
                ).length;

                return (
                  <div
                    key={item._id}
                    className={`eds-card flex flex-col justify-between p-5 transition hover:border-[#2563EB]/40 ${
                      isDone ? 'border-[#22C55E]/30' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="info">{item.category}</Badge>
                          {item.difficulty && (
                            <Badge variant="neutral">{item.difficulty}</Badge>
                          )}
                          {!item.isPublished && canPublish && (
                            <Badge variant="warning">Draft</Badge>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleIdInWorkspace('bookmarkedResourceIds', item._id)}
                          className={`rounded-lg border p-1.5 transition ${
                            isSaved
                              ? 'border-[#2563EB]/40 bg-[#2563EB]/15 text-[#8BB5FF]'
                              : 'border-[#1E293B] bg-[#020617] text-[#9CA3AF] hover:text-white'
                          }`}
                          title={isSaved ? 'Remove bookmark' : 'Bookmark playbook'}
                          aria-label={isSaved ? 'Remove bookmark' : 'Bookmark playbook'}
                        >
                          {isSaved ? (
                            <BookmarkCheck className="h-4 w-4" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      <h3 className="mt-3 font-heading text-lg font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-sm text-[#9CA3AF]">
                        {item.summary}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#9CA3AF]">
                        {item.estimatedMinutes && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#8BB5FF]" />
                            {item.estimatedMinutes} min read
                          </span>
                        )}
                        {item.targetDomain && (
                          <span className="rounded border border-[#1E293B] bg-[#020617] px-2 py-0.5 text-[11px] text-[#C7CED9]">
                            {item.targetDomain}
                          </span>
                        )}
                        {checklist.length > 0 && (
                          <span className="inline-flex items-center gap-1 text-[#C7CED9]">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#4ADE80]" />
                            {checkedSteps} / {checklist.length} action steps
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#1E293B] pt-3">
                      <button
                        type="button"
                        onClick={() => setSelectedResource(item)}
                        className="btn-primary px-3 py-1.5 text-xs"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        Open Playbook
                      </button>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleIdInWorkspace('completedResourceIds', item._id)}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
                            isDone
                              ? 'border-[#22C55E]/40 bg-[#22C55E]/15 text-[#4ADE80]'
                              : 'border-[#1E293B] bg-[#020617] text-[#C7CED9] hover:border-[#334155]'
                          }`}
                        >
                          {isDone ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Completed
                            </>
                          ) : (
                            <>
                              <Circle className="h-3.5 w-3.5" />
                              Mark Done
                            </>
                          )}
                        </button>

                        {canPublish && (
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="rounded-xl border border-[#1E293B] bg-[#020617] p-1.5 text-[#9CA3AF] hover:border-[#334155] hover:text-white"
                            title="Edit playbook"
                            aria-label="Edit playbook"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: RESUME & LINKEDIN TOOLKIT */}
      {activeTab === 'resume' && (
        <ResumeLinkedInBuilder
          defaultRole={effectiveRole}
          defaultDomain={effectiveDomain || 'Full Stack Web Development'}
          resumeChecklist={workspace.resumeChecklist || {}}
          onToggleChecklist={toggleResumeCheck}
        />
      )}

      {/* TAB 3: MOCK INTERVIEW & STAR STUDIO */}
      {activeTab === 'interview' && (
        <InterviewPrepStudio
          practicedIds={workspace.practicedQuestionIds || []}
          starStories={workspace.starStories || []}
          onTogglePracticed={(qId) => toggleIdInWorkspace('practicedQuestionIds', qId)}
          onSaveStories={(stories) => workspaceMutation.mutate({ starStories: stories })}
          savingStories={workspaceMutation.isPending}
        />
      )}

      {/* TAB 4: CAREER ROADMAP & TARGET GOAL */}
      {activeTab === 'roadmap' && (
        <div className="space-y-6">
          <div className="eds-card p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-[#8BB5FF]" />
                  <h3 className="font-heading text-base font-bold text-white">
                    Target Career Track & Personal Benchmark
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#9CA3AF]">
                  Save your target post-internship role and technology domain so the Resume Builder and Playbook filters adapt to your track.
                </p>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  workspaceMutation.mutate({
                    targetRole: targetRoleInput.trim(),
                    targetDomain: targetDomainInput.trim(),
                  });
                  setNotice({ message: 'Target career track saved.', tone: 'success' });
                }}
                className="flex flex-col gap-3 sm:flex-row sm:items-end"
              >
                <div>
                  <label className="eds-label">Target Role</label>
                  <input
                    type="text"
                    className="eds-input sm:w-56"
                    placeholder="e.g. Full Stack Engineer"
                    value={targetRoleInput}
                    onChange={(e) => setTargetRoleInput(e.target.value)}
                  />
                </div>
                <div>
                  <label className="eds-label">Technology Domain</label>
                  <input
                    type="text"
                    className="eds-input sm:w-56"
                    placeholder="e.g. Full Stack Web Development"
                    value={targetDomainInput}
                    onChange={(e) => setTargetDomainInput(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  disabled={workspaceMutation.isPending}
                  className="btn-primary shrink-0"
                >
                  Save Track
                </button>
              </form>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {CAREER_ROADMAP_STAGES.map((stage, idx) => {
              const stageReady =
                (idx === 0 && completedPlaybooksCount >= 1) ||
                (idx === 1 && starStoryCount >= 2) ||
                (idx === 2 && auditCheckedCount >= 6 && practicedCount >= 6) ||
                (idx === 3 && readinessScore >= 85);

              return (
                <div
                  key={stage.stage}
                  className={`eds-card p-5 ${
                    stageReady ? 'border-[#22C55E]/40' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={stageReady ? 'success' : 'info'}>{stage.stage}</Badge>
                    <span className="text-xs font-semibold text-[#9CA3AF]">
                      {stageReady ? 'Milestone criteria met' : 'In progress'}
                    </span>
                  </div>
                  <h4 className="mt-3 font-heading text-base font-bold text-white">
                    {stage.title}
                  </h4>
                  <p className="mt-1 text-xs text-[#9CA3AF]">{stage.focus}</p>
                  <ul className="mt-4 space-y-2 border-t border-[#1E293B] pt-3">
                    {stage.actions.map((act) => (
                      <li
                        key={act}
                        className="flex items-start gap-2 text-xs text-[#C7CED9]"
                      >
                        <CheckCircle2
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            stageReady ? 'text-[#4ADE80]' : 'text-[#64748B]'
                          }`}
                        />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STRUCTURED PLAYBOOK READER MODAL */}
      <Modal
        open={Boolean(selectedResource)}
        onClose={() => {
          setSelectedResource(null);
          setConfirmDeleteId(null);
          setCopiedTemplate(false);
        }}
        title={selectedResource?.title || ''}
        subtitle={
          selectedResource
            ? `${selectedResource.category}${
                selectedResource.targetDomain ? ` · ${selectedResource.targetDomain}` : ''
              }${
                selectedResource.publishedBy?.name
                  ? ` · By ${selectedResource.publishedBy.name}`
                  : ''
              }`
            : undefined
        }
        maxWidthClass="max-w-3xl"
      >
        {selectedResource && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E293B] pb-3">
              <div className="flex flex-wrap items-center gap-2">
                {selectedResource.difficulty && (
                  <Badge variant="neutral">{selectedResource.difficulty}</Badge>
                )}
                {selectedResource.estimatedMinutes && (
                  <span className="inline-flex items-center gap-1 text-xs text-[#9CA3AF]">
                    <Clock className="h-3.5 w-3.5 text-[#8BB5FF]" />
                    {selectedResource.estimatedMinutes} min
                  </span>
                )}
                {selectedResource.updatedAt && (
                  <span className="text-xs text-[#64748B]">
                    Updated {formatDate(selectedResource.updatedAt)}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    toggleIdInWorkspace('bookmarkedResourceIds', selectedResource._id)
                  }
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  {bookmarkedSet.has(selectedResource._id) ? (
                    <>
                      <BookmarkCheck className="h-3.5 w-3.5 text-[#8BB5FF]" />
                      Bookmarked
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-3.5 w-3.5" />
                      Bookmark
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    toggleIdInWorkspace('completedResourceIds', selectedResource._id)
                  }
                  className="btn-primary px-3 py-1.5 text-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {completedSet.has(selectedResource._id)
                    ? 'Completed'
                    : 'Mark Completed'}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[#1E293B] bg-[#020617] p-4">
              <p className="text-sm font-medium text-[#E2E8F0]">
                {selectedResource.summary}
              </p>
              <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#C7CED9]">
                {selectedResource.content}
              </div>
            </div>

            {(selectedResource.actionChecklist || []).length > 0 && (
              <div className="rounded-xl border border-[#1E293B] bg-[#0B1220] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-heading text-sm font-bold text-white">
                    Action Checklist
                  </h4>
                  <span className="text-xs text-[#8BB5FF]">
                    {
                      (selectedResource.actionChecklist || []).filter((_, i) =>
                        checkedActionSet.has(`${selectedResource._id}::${i}`)
                      ).length
                    }{' '}
                    / {(selectedResource.actionChecklist || []).length} checked
                  </span>
                </div>
                <div className="mt-3 space-y-2">
                  {(selectedResource.actionChecklist || []).map((step, index) => {
                    const checked = checkedActionSet.has(`${selectedResource._id}::${index}`);
                    return (
                      <label
                        key={`${selectedResource._id}-${index}`}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-xs transition ${
                          checked
                            ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#E2E8F0]'
                            : 'border-[#1E293B] bg-[#020617] text-[#C7CED9] hover:border-[#334155]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleActionStep(selectedResource._id, index)}
                          className="mt-0.5 h-4 w-4 rounded border-[#334155] bg-[#020617] text-[#2563EB]"
                        />
                        <span>{step}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {selectedResource.templateText && (
              <div className="rounded-xl border border-[#1E293B] bg-[#020617] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-heading text-sm font-bold text-white">
                    Copy-Ready Template
                  </h4>
                  <button
                    type="button"
                    onClick={() => handleCopyTemplate(selectedResource.templateText || '')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#334155] px-2.5 py-1 text-xs font-medium text-[#E2E8F0] hover:border-[#2563EB]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copiedTemplate ? 'Copied' : 'Copy Template'}
                  </button>
                </div>
                <pre className="mt-3 whitespace-pre-wrap rounded-lg border border-[#1E293B] bg-[#0B1220] p-3 font-sans text-xs leading-relaxed text-[#C7CED9]">
                  {selectedResource.templateText}
                </pre>
              </div>
            )}

            {selectedResource.externalUrl && (
              <a
                href={selectedResource.externalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8BB5FF] hover:underline"
              >
                Open Reference Resource
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}

            {canPublish && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E293B] pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedResource;
                      setSelectedResource(null);
                      openEditModal(target);
                    }}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit Playbook
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePublishMutation.mutate(selectedResource)}
                    disabled={togglePublishMutation.isPending}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    {selectedResource.isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                </div>

                {confirmDeleteId === selectedResource._id ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#FCA5A5]">Confirm delete?</span>
                    <button
                      type="button"
                      onClick={() => deleteResourceMutation.mutate(selectedResource._id)}
                      disabled={deleteResourceMutation.isPending}
                      className="rounded-xl border border-[#EF4444]/50 bg-[#EF4444]/20 px-3 py-1.5 text-xs font-semibold text-[#FCA5A5] hover:bg-[#EF4444]/30"
                    >
                      Yes, Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="btn-secondary px-2.5 py-1.5 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(selectedResource._id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3 py-1.5 text-xs font-semibold text-[#F87171] hover:bg-[#EF4444]/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* CREATE / EDIT PLAYBOOK MODAL (ADMIN & MENTOR) */}
      <Modal
        open={editorOpen}
        onClose={() => {
          setEditorOpen(false);
          setEditingResourceId(null);
        }}
        title={editingResourceId ? 'Edit Career Playbook' : 'Publish Career Playbook'}
        subtitle="Provide structured guidance, actionable checklist steps, and optional copyable templates for interns."
        maxWidthClass="max-w-2xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveResourceMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="eds-label">Title</label>
              <input
                required
                className="eds-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="eds-label">Category</label>
              <select
                className="eds-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CAREER_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="eds-label">Target Domain (Optional)</label>
              <input
                className="eds-input"
                placeholder="e.g. Full Stack Web Development"
                value={form.targetDomain}
                onChange={(e) => setForm({ ...form, targetDomain: e.target.value })}
              />
            </div>
            <div>
              <label className="eds-label">Level</label>
              <select
                className="eds-input"
                value={form.difficulty}
                onChange={(e) =>
                  setForm({ ...form, difficulty: e.target.value as DifficultyLevel })
                }
              >
                <option value="Starter">Starter</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="eds-label">Estimated Minutes</label>
              <input
                type="number"
                min={2}
                max={180}
                className="eds-input"
                value={form.estimatedMinutes}
                onChange={(e) =>
                  setForm({ ...form, estimatedMinutes: Number(e.target.value) || 10 })
                }
              />
            </div>
          </div>

          <div>
            <label className="eds-label">Summary</label>
            <input
              required
              className="eds-input"
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
            />
          </div>

          <div>
            <label className="eds-label">Playbook Content</label>
            <textarea
              required
              rows={4}
              className="eds-input"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
          </div>

          <div>
            <label className="eds-label">Action Checklist (one step per line)</label>
            <textarea
              rows={3}
              className="eds-input"
              placeholder={'Audit top 3 bullets with XYZ metrics\nVerify GitHub & live demo URLs'}
              value={form.actionChecklistText}
              onChange={(e) =>
                setForm({ ...form, actionChecklistText: e.target.value })
              }
            />
          </div>

          <div>
            <label className="eds-label">Copyable Template (Optional)</label>
            <textarea
              rows={3}
              className="eds-input"
              placeholder="Paste a reusable email, LinkedIn outreach, or bio template..."
              value={form.templateText}
              onChange={(e) => setForm({ ...form, templateText: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
            <div>
              <label className="eds-label">Reference URL (Optional)</label>
              <input
                type="url"
                className="eds-input"
                placeholder="https://..."
                value={form.externalUrl}
                onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#1E293B] bg-[#020617] px-3 py-2.5 text-xs text-[#E2E8F0]">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                className="h-4 w-4 rounded border-[#334155] bg-[#020617] text-[#2563EB]"
              />
              Published to interns immediately
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setEditorOpen(false);
                setEditingResourceId(null);
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saveResourceMutation.isPending}
              className="btn-primary"
            >
              {saveResourceMutation.isPending
                ? 'Saving...'
                : editingResourceId
                ? 'Save Changes'
                : 'Publish Playbook'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
