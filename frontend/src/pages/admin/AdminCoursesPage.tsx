import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Edit3,
  ExternalLink,
  FileText,
  HelpCircle,
  Layers,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Users,
  Video,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import { EmptyState, LoadingState, PageHeader } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { formatDate, getStatusVariant } from '../../utils/format';
import {
  ALL_COURSE_CATEGORIES as COURSE_CATEGORIES,
  INTERNSHIP_PERIOD_OPTIONS,
} from '../../constants/domains';

interface QuizQuestionDraft {
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

interface ResourceDraft {
  label: string;
  url: string;
  type: 'Link' | 'Document' | 'Video';
}

export const AdminCoursesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [assignCourse, setAssignCourse] = useState<any | null>(null);
  const [assignMode, setAssignMode] = useState<'period' | 'batch' | 'individual'>('period');
  const [assignPeriod, setAssignPeriod] = useState('ALL');
  const [matchTrackOnly, setMatchTrackOnly] = useState(true);
  const [syncTasks, setSyncTasks] = useState(true);
  const [assignBatchId, setAssignBatchId] = useState('');
  const [assignInternIds, setAssignInternIds] = useState<string[]>([]);
  const [searchFilter, setSearchFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [periodFilter, setPeriodFilter] = useState('ALL');
  const [msg, setMsg] = useState<string | null>(null);
  const [modalErr, setModalErr] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: '',
    code: '',
    category: 'Full Stack Web Development',
    description: '',
    objectivesText: '',
    level: 'Intermediate',
    estimatedHours: 40,
    durationWeeks: 16,
    internshipPeriodLabel: 'Up to 16 Weeks',
    targetDomainsText: 'Full Stack Web Development',
    autoAssignOnInternCreate: true,
    isPublished: true,
  });

  const { data: coursesData, isLoading } = useQuery({
    queryKey: ['courses'],
    queryFn: () => apiRequest<{ data: any[] }>('/courses'),
  });
  const { data: batchesData } = useQuery({
    queryKey: ['batches'],
    queryFn: () => apiRequest<{ data: any[] }>('/batches'),
  });
  const { data: internsData } = useQuery({
    queryKey: ['interns-for-course'],
    queryFn: () => apiRequest<{ data: { items: any[] } }>('/admin/interns?limit=100'),
  });

  const allInterns = internsData?.data?.items || [];

  const filteredCourses = useMemo(() => {
    return (coursesData?.data || []).filter((c) => {
      if (categoryFilter !== 'ALL' && c.category !== categoryFilter) return false;
      if (periodFilter !== 'ALL') {
        const label = c.internshipPeriodLabel || `${c.durationWeeks || 16} Weeks`;
        if (!label.toLowerCase().includes(periodFilter.toLowerCase())) return false;
      }
      if (searchFilter.trim()) {
        const q = searchFilter.trim().toLowerCase();
        const hay = `${c.title} ${c.code} ${c.category} ${c.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [coursesData, categoryFilter, periodFilter, searchFilter]);

  const periodMatchedPreview = useMemo(() => {
    if (!assignCourse) return [];
    return allInterns.filter((intern) => {
      if (intern.status === 'Completed' || intern.status === 'Withdrawn') return false;
      if (assignPeriod !== 'ALL') {
        const internDur = (intern.durationLabel || '').toLowerCase();
        if (!internDur.includes(assignPeriod.toLowerCase())) return false;
      }
      if (matchTrackOnly) {
        const domain = `${intern.technologyDomain || ''} ${intern.internshipRole || ''}`.toLowerCase();
        const courseTags = [
          assignCourse.category,
          assignCourse.title,
          ...(assignCourse.targetDomains || []),
        ]
          .filter(Boolean)
          .map((t: string) => t.toLowerCase());
        const matches = courseTags.some(
          (tag: string) =>
            domain.includes(tag) ||
            tag.includes(domain) ||
            (tag.includes('full stack') && domain.includes('full stack')) ||
            (tag.includes('data') && domain.includes('data')) ||
            (tag.includes('cloud') && domain.includes('cloud'))
        );
        if (!matches) return false;
      }
      return true;
    });
  }, [assignCourse, allInterns, assignPeriod, matchTrackOnly]);

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest('/courses', {
        method: 'POST',
        body: JSON.stringify({
          title: form.title,
          code: form.code,
          category: form.category,
          description: form.description,
          level: form.level,
          estimatedHours: form.estimatedHours,
          durationWeeks: form.durationWeeks,
          internshipPeriodLabel: form.internshipPeriodLabel,
          autoAssignOnInternCreate: form.autoAssignOnInternCreate,
          isPublished: form.isPublished,
          objectives: form.objectivesText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          targetDomains: form.targetDomainsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setCreateOpen(false);
      setModalErr(null);
      setMsg('Course created successfully.');
    },
    onError: (e) => setModalErr(e instanceof Error ? e.message : 'Unable to create course'),
  });

  const togglePublishMutation = useMutation({
    mutationFn: ({ id, isPublished }: { id: string; isPublished: boolean }) =>
      apiRequest(`/courses/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isPublished }),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['courses'] }),
  });

  const provisionCatalogMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ data: { coursesSeeded: unknown[]; enrollmentsVerified: number } }>(
        '/courses/provision-catalog',
        { method: 'POST' }
      ),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['programs'] });
      setMsg(
        `Synced ${res.data.coursesSeeded.length} official domain courses & programs (${res.data.enrollmentsVerified} active intern enrollment(s) verified).`
      );
    },
    onError: (e) => setMsg(e instanceof Error ? e.message : 'Unable to sync catalog'),
  });

  const assignMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ data: { enrolledCount: number; tasksCreated?: number } }>(
        `/courses/${assignCourse._id}/assign`,
        {
          method: 'POST',
          body: JSON.stringify({
            ...(assignMode === 'batch' ? { batchId: assignBatchId || undefined } : {}),
            ...(assignMode === 'period'
              ? {
                  internshipPeriod: assignPeriod,
                  matchTrackOnly,
                }
              : {}),
            ...(assignMode === 'individual' ? { internIds: assignInternIds } : {}),
            syncTasks,
          }),
        }
      ),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setAssignCourse(null);
      setAssignBatchId('');
      setAssignInternIds([]);
      setModalErr(null);
      const taskNote =
        res.data.tasksCreated && res.data.tasksCreated > 0
          ? ` and scheduled ${res.data.tasksCreated} period-based task(s)`
          : '';
      setMsg(`Assigned course to ${res.data.enrolledCount} intern(s)${taskNote}.`);
    },
    onError: (e) => setModalErr(e instanceof Error ? e.message : 'Unable to assign course'),
  });

  return (
    <div>
      <PageHeader
        title="Course Management"
        subtitle="Structured internship learning tracks with modules, lessons, quizzes, reference guides, and period-scaled tasks."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => provisionCatalogMutation.mutate()}
              disabled={provisionCatalogMutation.isPending}
              className="btn-secondary"
            >
              <RefreshCw
                className={`h-4 w-4 ${provisionCatalogMutation.isPending ? 'animate-spin' : ''}`}
              />
              {provisionCatalogMutation.isPending ? 'Syncing Catalog...' : 'Load Official Catalog'}
            </button>
            <button
              type="button"
              onClick={() => {
                setModalErr(null);
                setCreateOpen(true);
              }}
              className="btn-primary"
            >
              <Plus className="h-4 w-4" />
              Create Course
            </button>
          </div>
        }
      />

      {msg && (
        <div className="mb-4 rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 px-4 py-3 text-sm text-[#4ADE80]">
          {msg}
        </div>
      )}

      {/* Search & Track / Internship Period Filters */}
      <div className="eds-card mb-6 grid grid-cols-1 gap-3 p-4 md:grid-cols-3">
        <input
          type="text"
          placeholder="Search courses by title, code, or topic..."
          className="eds-input"
          value={searchFilter}
          onChange={(e) => setSearchFilter(e.target.value)}
        />
        <select
          aria-label="Filter by category"
          className="eds-input"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="ALL">All Technology Tracks</option>
          {COURSE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by internship period"
          className="eds-input"
          value={periodFilter}
          onChange={(e) => setPeriodFilter(e.target.value)}
        >
          <option value="ALL">All Internship Periods</option>
          {INTERNSHIP_PERIOD_OPTIONS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : filteredCourses.length === 0 ? (
        <EmptyState
          title="No matching courses found"
          description="Load the 16 official domain tracks (4 modules & 8 lessons each), create a custom track, or clear your filters."
          icon={BookOpen}
          action={
            <button
              type="button"
              onClick={() => provisionCatalogMutation.mutate()}
              disabled={provisionCatalogMutation.isPending}
              className="btn-primary text-xs"
            >
              <Sparkles className="h-4 w-4" />
              {provisionCatalogMutation.isPending
                ? 'Loading Official Courses...'
                : 'Load All 16 Official Domain Courses'}
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((c) => (
            <div key={c._id} className="eds-card flex flex-col justify-between p-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#8BB5FF]">{c.code}</span>
                  <div className="flex items-center gap-1.5">
                    {c.autoAssignOnInternCreate && (
                      <Badge variant="info">Auto-Assign</Badge>
                    )}
                    <Badge variant={c.isPublished ? 'success' : 'warning'}>
                      {c.isPublished ? 'Published' : 'Draft'}
                    </Badge>
                  </div>
                </div>

                <h3 className="mt-2 font-heading text-lg font-bold text-white">{c.title}</h3>

                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#8BB5FF]">
                  <span>{c.category}</span>
                  <span className="text-[#475569]">•</span>
                  <span className="inline-flex items-center gap-1 text-[#C7CED9]">
                    <CalendarClock className="h-3.5 w-3.5 text-[#8BB5FF]" />
                    {c.internshipPeriodLabel || `${c.durationWeeks || 16} Weeks`}
                  </span>
                  <span className="text-[#475569]">•</span>
                  <span className="text-[#9CA3AF]">{c.estimatedHours} hrs</span>
                </div>

                <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[#9CA3AF]">
                  {c.description}
                </p>
              </div>

              <div className="mt-4 border-t border-[#1E293B] pt-3.5">
                <div className="mb-3 grid grid-cols-4 gap-2 rounded-xl border border-[#1E293B] bg-[#020617] p-2.5 text-center text-xs">
                  <div>
                    <p className="font-semibold text-white">{c.moduleCount || 0}</p>
                    <p className="text-[11px] text-[#9CA3AF]">Modules</p>
                  </div>
                  <div>
                    <p className="font-semibold text-white">{c.lessonCount || 0}</p>
                    <p className="text-[11px] text-[#9CA3AF]">Lessons</p>
                  </div>
                  <div>
                    <p className="font-semibold text-white">{c.quizQuestionCount || 0}</p>
                    <p className="text-[11px] text-[#9CA3AF]">Quiz Qs</p>
                  </div>
                  <div>
                    <p className="font-semibold text-white">{c.taskCount || 0}</p>
                    <p className="text-[11px] text-[#9CA3AF]">Tasks</p>
                  </div>
                </div>

                <div className="mb-3 flex items-center justify-between text-xs text-[#C7CED9]">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#8BB5FF]" />
                    {c.enrolledCount || 0} intern(s) enrolled
                  </span>
                  <span className="text-[#9CA3AF]">{c.level}</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/admin/courses/${c._id}`}
                    className="btn-primary flex-1 px-3 py-2 text-xs"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    Curriculum & Tasks
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setModalErr(null);
                      setAssignMode('period');
                      setAssignPeriod('ALL');
                      setMatchTrackOnly(true);
                      setSyncTasks(true);
                      setAssignCourse(c);
                    }}
                    className="btn-secondary px-3 py-2 text-xs"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Assign
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      togglePublishMutation.mutate({ id: c._id, isPublished: !c.isPublished })
                    }
                    className="btn-secondary px-3 py-2 text-xs"
                  >
                    {c.isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Course Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Internship Course"
        subtitle="Configure track, internship period alignment, and learning objectives."
        maxWidthClass="max-w-2xl"
      >
        {modalErr && (
          <div className="mb-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
            {modalErr}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="eds-label">Course Title</label>
              <input
                required
                placeholder="e.g., Full Stack Web Engineering Track"
                className="eds-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="eds-label">Course Code</label>
              <input
                required
                placeholder="EDS-FS-101"
                className="eds-input font-mono uppercase"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="eds-label">Track Category</label>
              <select
                className="eds-input"
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value,
                    targetDomainsText: e.target.value,
                  })
                }
              >
                {COURSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="eds-label">Internship Period</label>
              <select
                className="eds-input"
                value={form.durationWeeks}
                onChange={(e) => {
                  const weeks = Number(e.target.value);
                  setForm({
                    ...form,
                    durationWeeks: weeks,
                    internshipPeriodLabel: weeks === 16 ? 'Up to 16 Weeks' : `${weeks} Weeks`,
                  });
                }}
              >
                {INTERNSHIP_PERIOD_OPTIONS.map((p) => (
                  <option key={p.weeks} value={p.weeks}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="eds-label">Level</label>
              <select
                className="eds-input"
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="eds-label">Estimated Hours</label>
              <input
                type="number"
                min={1}
                className="eds-input"
                value={form.estimatedHours}
                onChange={(e) => setForm({ ...form, estimatedHours: Number(e.target.value) })}
              />
            </div>
          </div>

          <div>
            <label className="eds-label">Matching Technology Domains (comma-separated)</label>
            <input
              placeholder="Full Stack Development, React, Node.js"
              className="eds-input"
              value={form.targetDomainsText}
              onChange={(e) => setForm({ ...form, targetDomainsText: e.target.value })}
            />
          </div>

          <div>
            <label className="eds-label">Course Description</label>
            <textarea
              required
              rows={3}
              className="eds-input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Learning Objectives (one per line)</label>
            <textarea
              rows={3}
              className="eds-input"
              value={form.objectivesText}
              onChange={(e) => setForm({ ...form, objectivesText: e.target.value })}
            />
          </div>

          <div className="space-y-2 rounded-xl border border-[#1E293B] bg-[#020617] p-3">
            <label className="flex items-center gap-2 text-xs text-[#E5E7EB]">
              <input
                type="checkbox"
                checked={form.autoAssignOnInternCreate}
                onChange={(e) => setForm({ ...form, autoAssignOnInternCreate: e.target.checked })}
              />
              Auto-assign to new interns whose technology domain & internship period match this course
            </label>
            <label className="flex items-center gap-2 text-xs text-[#C7CED9]">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              Publish immediately for enrolled interns
            </label>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">
              Create Course
            </button>
          </div>
        </form>
      </Modal>

      {/* Period / Batch / Individual Assignment Modal */}
      <Modal
        open={Boolean(assignCourse)}
        onClose={() => setAssignCourse(null)}
        title={assignCourse ? `Assign: ${assignCourse.title}` : 'Assign Course'}
        subtitle="Enroll interns by internship period, batch, or manual selection and provision period-scaled tasks."
        maxWidthClass="max-w-2xl"
      >
        {modalErr && (
          <div className="mb-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
            {modalErr}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            assignMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#1E293B] bg-[#020617] p-1">
            {[
              { key: 'period', label: 'By Internship Period' },
              { key: 'batch', label: 'By Batch' },
              { key: 'individual', label: 'Select Interns' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setAssignMode(tab.key as any)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  assignMode === tab.key
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {assignMode === 'period' && (
            <div className="space-y-3 rounded-xl border border-[#1E293B] bg-[#020617] p-4">
              <div>
                <label className="eds-label">Target Internship Period</label>
                <select
                  className="eds-input"
                  value={assignPeriod}
                  onChange={(e) => setAssignPeriod(e.target.value)}
                >
                  <option value="ALL">All Active Internship Periods</option>
                  {INTERNSHIP_PERIOD_OPTIONS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 text-xs text-[#E5E7EB]">
                <input
                  type="checkbox"
                  checked={matchTrackOnly}
                  onChange={(e) => setMatchTrackOnly(e.target.checked)}
                />
                Match only interns in the "{assignCourse?.category}" track
              </label>

              <div className="rounded-lg border border-[#1E293B] bg-[#0B1120] p-3">
                <p className="text-xs font-semibold text-[#8BB5FF]">
                  {periodMatchedPreview.length} matching active intern(s)
                </p>
                {periodMatchedPreview.length === 0 ? (
                  <p className="mt-1 text-xs text-[#9CA3AF]">
                    No active interns currently match this period/track filter.
                  </p>
                ) : (
                  <div className="mt-2 max-h-36 space-y-1.5 overflow-y-auto">
                    {periodMatchedPreview.map((i) => (
                      <div
                        key={i._id}
                        className="flex items-center justify-between text-xs text-[#E5E7EB]"
                      >
                        <span>
                          {i.userId?.name} ({i.internCode}) — {i.technologyDomain}
                        </span>
                        <span className="text-[#9CA3AF]">
                          {i.durationLabel} ({formatDate(i.startDate)} – {formatDate(i.endDate)})
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {assignMode === 'batch' && (
            <div>
              <label className="eds-label">Select Internship Batch</label>
              <select
                required
                className="eds-input"
                value={assignBatchId}
                onChange={(e) => setAssignBatchId(e.target.value)}
              >
                <option value="">Choose a batch...</option>
                {(batchesData?.data || []).map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.name} ({b.code}) • {b.technologyDomain}
                  </option>
                ))}
              </select>
            </div>
          )}

          {assignMode === 'individual' && (
            <div>
              <label className="eds-label">Select Interns</label>
              <div className="max-h-52 space-y-2 overflow-y-auto rounded-xl border border-[#1E293B] bg-[#020617] p-3">
                {allInterns.map((i) => (
                  <label
                    key={i._id}
                    className="flex items-center justify-between gap-2 text-xs text-[#E5E7EB]"
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={assignInternIds.includes(i._id)}
                        onChange={(e) =>
                          setAssignInternIds((prev) =>
                            e.target.checked
                              ? [...prev, i._id]
                              : prev.filter((id) => id !== i._id)
                          )
                        }
                      />
                      <span>
                        {i.userId?.name} ({i.internCode}) • {i.technologyDomain}
                      </span>
                    </span>
                    <span className="text-[#9CA3AF]">{i.durationLabel}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <label className="flex items-center gap-2 rounded-xl border border-[#1E293B] bg-[#020617] p-3 text-xs text-[#C7CED9]">
            <input
              type="checkbox"
              checked={syncTasks}
              onChange={(e) => setSyncTasks(e.target.checked)}
            />
            Provision this course's practical tasks with deadlines scaled to each intern's internship period
          </label>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setAssignCourse(null)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={assignMutation.isPending} className="btn-primary">
              Confirm Assignment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const AdminCourseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'curriculum' | 'tasks'>('curriculum');
  const [modOpen, setModOpen] = useState(false);
  const [lessonOpen, setLessonOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [expandedLessonId, setExpandedLessonId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [modForm, setModForm] = useState({
    title: '',
    weekLabel: '',
    description: '',
    outcomesText: '',
  });

  const emptyQuizQuestion = (): QuizQuestionDraft => ({
    question: '',
    options: ['', '', '', ''],
    correctOptionIndex: 0,
    explanation: '',
  });

  const [lessonForm, setLessonForm] = useState<{
    moduleId: string;
    title: string;
    summary: string;
    plainEnglishSummary: string;
    keyTakeawaysText: string;
    practiceTask: string;
    content: string;
    videoUrl: string;
    durationMinutes: number;
    passingScore: number;
    resources: ResourceDraft[];
    questions: QuizQuestionDraft[];
  }>({
    moduleId: '',
    title: '',
    summary: '',
    plainEnglishSummary: '',
    keyTakeawaysText: '',
    practiceTask: '',
    content: '',
    videoUrl: '',
    durationMinutes: 25,
    passingScore: 70,
    resources: [],
    questions: [],
  });

  const [taskForm, setTaskForm] = useState({
    title: '',
    weekLabel: 'Mid-Term Project',
    priority: 'High',
    maxMarks: 100,
    dueOffsetPercent: 50,
    description: '',
    instructions: '',
    criteriaText: '',
    syncToEnrolled: true,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['course-detail', id],
    queryFn: () => apiRequest<{ data: any }>(`/courses/${id}`),
    enabled: Boolean(id),
  });

  const addModMutation = useMutation({
    mutationFn: () =>
      apiRequest(`/courses/${id}/modules`, {
        method: 'POST',
        body: JSON.stringify({
          title: modForm.title,
          weekLabel: modForm.weekLabel,
          description: modForm.description,
          outcomes: modForm.outcomesText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course-detail', id] });
      setModOpen(false);
      setModForm({ title: '', weekLabel: '', description: '', outcomesText: '' });
      setFeedback('Module added.');
    },
  });

  const deleteModMutation = useMutation({
    mutationFn: (moduleId: string) =>
      apiRequest(`/courses/${id}/modules/${moduleId}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course-detail', id] });
      setFeedback('Module removed.');
    },
  });

  const saveLessonMutation = useMutation({
    mutationFn: () => {
      const validQuestions = lessonForm.questions
        .filter((q) => q.question.trim().length > 0)
        .map((q) => ({
          question: q.question.trim(),
          options: q.options.map((o) => o.trim()).filter(Boolean),
          correctOptionIndex: q.correctOptionIndex,
          explanation: q.explanation.trim(),
        }))
        .filter((q) => q.options.length >= 2);

      const validResources = lessonForm.resources.filter(
        (r) => r.label.trim().length > 0 && r.url.trim().length > 0
      );

      const payload = {
        moduleId: lessonForm.moduleId,
        title: lessonForm.title,
        summary: lessonForm.summary,
        plainEnglishSummary: lessonForm.plainEnglishSummary,
        keyTakeaways: lessonForm.keyTakeawaysText
          .split('\n')
          .map((t) => t.trim())
          .filter(Boolean),
        practiceTask: lessonForm.practiceTask,
        content: lessonForm.content,
        videoUrl: lessonForm.videoUrl,
        durationMinutes: lessonForm.durationMinutes,
        resources: validResources,
        quiz: {
          title: `${lessonForm.title} Assessment`,
          passingScore: lessonForm.passingScore,
          questions: validQuestions,
        },
      };

      if (editingLessonId) {
        return apiRequest(`/courses/${id}/lessons/${editingLessonId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      }
      return apiRequest(`/courses/${id}/lessons`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course-detail', id] });
      setLessonOpen(false);
      setEditingLessonId(null);
      setFeedback(editingLessonId ? 'Lesson updated.' : 'Lesson added.');
    },
  });

  const deleteLessonMutation = useMutation({
    mutationFn: (lessonId: string) =>
      apiRequest(`/courses/${id}/lessons/${lessonId}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course-detail', id] });
      setFeedback('Lesson removed.');
    },
  });

  const addTaskMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ data: { tasksSynced?: number } }>(`/courses/${id}/tasks`, {
        method: 'POST',
        body: JSON.stringify({
          title: taskForm.title,
          weekLabel: taskForm.weekLabel,
          priority: taskForm.priority,
          maxMarks: taskForm.maxMarks,
          dueOffsetPercent: taskForm.dueOffsetPercent,
          description: taskForm.description,
          instructions: taskForm.instructions,
          evaluationCriteria: taskForm.criteriaText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          syncToEnrolled: taskForm.syncToEnrolled,
        }),
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['course-detail', id] });
      setTaskOpen(false);
      setTaskForm({
        title: '',
        weekLabel: 'Mid-Term Project',
        priority: 'High',
        maxMarks: 100,
        dueOffsetPercent: 50,
        description: '',
        instructions: '',
        criteriaText: '',
        syncToEnrolled: true,
      });
      setFeedback(
        `Course task added${res.data.tasksSynced ? ` and synced to ${res.data.tasksSynced} enrollment(s)` : ''}.`
      );
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (taskId: string) =>
      apiRequest(`/courses/${id}/tasks/${taskId}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course-detail', id] });
      setFeedback('Task blueprint deleted.');
    },
  });

  const syncTasksMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ data: { enrolledCount: number; tasksCreated: number } }>(
        `/courses/${id}/sync-tasks`,
        { method: 'POST' }
      ),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['course-detail', id] });
      setFeedback(
        `Synced ${res.data.tasksCreated} missing task(s) across ${res.data.enrolledCount} enrolled intern(s).`
      );
    },
  });

  if (isLoading || !data) return <LoadingState />;

  const { course, modules, assignments = [], enrolledCount = 0 } = data.data;
  const totalLessons = modules.reduce((sum: number, m: any) => sum + (m.lessons?.length || 0), 0);
  const totalQuizQs = modules.reduce(
    (sum: number, m: any) =>
      sum +
      (m.lessons || []).reduce(
        (ls: number, l: any) => ls + (l.quiz?.questions?.length || 0),
        0
      ),
    0
  );
  const blueprints = course.taskBlueprints || [];

  const openNewLessonModal = (moduleId: string) => {
    setEditingLessonId(null);
    setLessonForm({
      moduleId,
      title: '',
      summary: '',
      plainEnglishSummary: '',
      keyTakeawaysText: '',
      practiceTask: '',
      content: '',
      videoUrl: '',
      durationMinutes: 25,
      passingScore: 70,
      resources: [],
      questions: [emptyQuizQuestion()],
    });
    setLessonOpen(true);
  };

  const openEditLessonModal = (l: any) => {
    setEditingLessonId(l._id);
    setLessonForm({
      moduleId: String(l.moduleId),
      title: l.title || '',
      summary: l.summary || '',
      plainEnglishSummary: l.plainEnglishSummary || '',
      keyTakeawaysText: (l.keyTakeaways || []).join('\n'),
      practiceTask: l.practiceTask || '',
      content: l.content || '',
      videoUrl: l.videoUrl || '',
      durationMinutes: l.durationMinutes || 25,
      passingScore: l.quiz?.passingScore ?? 70,
      resources: (l.resources || []).map((r: any) => ({
        label: r.label || '',
        url: r.url || '',
        type: r.type || 'Link',
      })),
      questions: (l.quiz?.questions || []).map((q: any) => ({
        question: q.question || '',
        options: [
          q.options?.[0] || '',
          q.options?.[1] || '',
          q.options?.[2] || '',
          q.options?.[3] || '',
        ],
        correctOptionIndex: q.correctOptionIndex ?? 0,
        explanation: q.explanation || '',
      })),
    });
    setLessonOpen(true);
  };

  return (
    <div>
      <Link
        to="/admin/courses"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8BB5FF] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Courses
      </Link>

      <PageHeader
        title={course.title}
        subtitle={`${course.code} • ${course.category} • ${course.internshipPeriodLabel || `${course.durationWeeks || 16} Weeks`} • ${course.level}`}
        actions={
          <>
            <button type="button" onClick={() => setModOpen(true)} className="btn-secondary text-xs">
              <Plus className="h-3.5 w-3.5" />
              Add Module
            </button>
            <button
              type="button"
              onClick={() => openNewLessonModal(modules[0]?._id || '')}
              disabled={modules.length === 0}
              className="btn-secondary text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Lesson
            </button>
            <button type="button" onClick={() => setTaskOpen(true)} className="btn-primary text-xs">
              <ClipboardList className="h-3.5 w-3.5" />
              Add Course Task
            </button>
          </>
        }
      />

      {feedback && (
        <div className="mb-4 rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 px-4 py-3 text-sm text-[#4ADE80]">
          {feedback}
        </div>
      )}

      {/* Course Overview Summary Card */}
      <div className="eds-card mb-6 p-5">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          <div>
            <p className="text-xs text-[#9CA3AF]">Internship Period</p>
            <p className="mt-0.5 font-heading text-base font-bold text-white">
              {course.internshipPeriodLabel || `${course.durationWeeks || 16} Weeks`}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9CA3AF]">Modules / Lessons</p>
            <p className="mt-0.5 font-heading text-base font-bold text-white">
              {modules.length} / {totalLessons}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9CA3AF]">Quiz Questions</p>
            <p className="mt-0.5 font-heading text-base font-bold text-white">{totalQuizQs}</p>
          </div>
          <div>
            <p className="text-xs text-[#9CA3AF]">Practical Tasks</p>
            <p className="mt-0.5 font-heading text-base font-bold text-white">
              {blueprints.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9CA3AF]">Enrolled Interns</p>
            <p className="mt-0.5 font-heading text-base font-bold text-[#8BB5FF]">
              {enrolledCount}
            </p>
          </div>
        </div>

        {(course.objectives || []).length > 0 && (
          <div className="mt-4 border-t border-[#1E293B] pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#8BB5FF]">
              Course Learning Objectives
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {course.objectives.map((obj: string, i: number) => (
                <div key={i} className="flex items-start gap-2 text-xs text-[#E5E7EB]">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22C55E]" />
                  <span>{obj}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Section Tabs */}
      <div className="mb-5 flex gap-2 border-b border-[#1E293B] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('curriculum')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === 'curriculum'
              ? 'bg-[#2563EB] text-white'
              : 'border border-[#1E293B] bg-[#0B1120] text-[#9CA3AF] hover:text-white'
          }`}
        >
          Curriculum & Quizzes ({modules.length} Modules, {totalLessons} Lessons)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tasks')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === 'tasks'
              ? 'bg-[#2563EB] text-white'
              : 'border border-[#1E293B] bg-[#0B1120] text-[#9CA3AF] hover:text-white'
          }`}
        >
          Practical Tasks & Deliverables ({blueprints.length} Blueprints • {assignments.length} Assigned)
        </button>
      </div>

      {activeTab === 'curriculum' ? (
        modules.length === 0 ? (
          <EmptyState
            title="No modules added yet"
            description="Add your first week/phase module to organize lessons, study notes, resources, and quizzes."
          />
        ) : (
          <div className="space-y-5">
            {modules.map((m: any, idx: number) => (
              <div key={m._id} className="eds-card p-5">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#8BB5FF]">
                        MODULE {idx + 1}
                      </span>
                      {m.weekLabel && <Badge variant="info">{m.weekLabel}</Badge>}
                    </div>
                    <h2 className="mt-1 font-heading text-lg font-bold text-white">{m.title}</h2>
                    {m.description && (
                      <p className="mt-0.5 text-xs text-[#9CA3AF]">{m.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openNewLessonModal(m._id)}
                      className="btn-secondary px-2.5 py-1.5 text-xs"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Lesson
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteModMutation.mutate(m._id)}
                      title="Delete module"
                      className="rounded-lg border border-[#1E293B] p-1.5 text-[#9CA3AF] hover:border-[#EF4444]/40 hover:text-[#FCA5A5]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {(m.lessons || []).map((l: any, lIdx: number) => {
                    const isExpanded = expandedLessonId === l._id;
                    const qCount = l.quiz?.questions?.length || 0;
                    const rCount = l.resources?.length || 0;
                    return (
                      <div
                        key={l._id}
                        className="rounded-xl border border-[#1E293B] bg-[#020617] p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => setExpandedLessonId(isExpanded ? null : l._id)}
                            className="flex flex-1 items-start gap-3 text-left"
                          >
                            <span className="mt-0.5 font-mono text-xs text-[#64748B]">
                              {idx + 1}.{lIdx + 1}
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-white">{l.title}</p>
                              {l.summary && (
                                <p className="mt-0.5 text-xs text-[#9CA3AF]">{l.summary}</p>
                              )}
                              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-[#9CA3AF]">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="h-3 w-3 text-[#8BB5FF]" />
                                  {l.durationMinutes} min
                                </span>
                                {l.videoUrl && (
                                  <span className="inline-flex items-center gap-1 text-[#8BB5FF]">
                                    <Video className="h-3 w-3" />
                                    Video
                                  </span>
                                )}
                                {rCount > 0 && (
                                  <span className="inline-flex items-center gap-1 text-[#C7CED9]">
                                    <FileText className="h-3 w-3 text-[#8BB5FF]" />
                                    {rCount} Resource(s)
                                  </span>
                                )}
                                {qCount > 0 && (
                                  <span className="inline-flex items-center gap-1 text-[#4ADE80]">
                                    <HelpCircle className="h-3 w-3" />
                                    {qCount} Quiz Question(s)
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditLessonModal(l)}
                              className="btn-secondary px-2.5 py-1.5 text-xs"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteLessonMutation.mutate(l._id)}
                              title="Delete lesson"
                              className="rounded-lg border border-[#1E293B] p-1.5 text-[#9CA3AF] hover:border-[#EF4444]/40 hover:text-[#FCA5A5]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="mt-3 space-y-3 border-t border-[#1E293B] pt-3 text-xs text-[#C7CED9]">
                            {l.content && (
                              <div className="whitespace-pre-line rounded-lg border border-[#1E293B] bg-[#0B1120] p-3 leading-relaxed">
                                {l.content}
                              </div>
                            )}
                            {rCount > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {l.resources.map((r: any, rIdx: number) => (
                                  <a
                                    key={rIdx}
                                    href={r.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#0B1120] px-3 py-1.5 text-xs text-[#8BB5FF] hover:border-[#2563EB]/50"
                                  >
                                    <ExternalLink className="h-3 w-3" />
                                    {r.label}
                                  </a>
                                ))}
                              </div>
                            )}
                            {qCount > 0 && (
                              <div className="space-y-2 rounded-lg border border-[#1E293B] bg-[#0B1120] p-3">
                                <p className="font-semibold text-white">
                                  Quiz Questions (Passing Score: {l.quiz.passingScore ?? 70}%)
                                </p>
                                {l.quiz.questions.map((q: any, qi: number) => (
                                  <div key={qi} className="text-xs">
                                    <p className="font-medium text-[#E5E7EB]">
                                      Q{qi + 1}. {q.question}
                                    </p>
                                    <p className="mt-0.5 text-[#4ADE80]">
                                      Answer: {q.options?.[q.correctOptionIndex]}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-6">
          <div className="eds-card p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-bold text-white">
                  Period-Scaled Course Task Blueprints
                </h2>
                <p className="text-xs text-[#9CA3AF]">
                  Tasks defined here are automatically provisioned with deadlines calculated against each intern&apos;s internship start and end dates.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => syncTasksMutation.mutate()}
                  disabled={syncTasksMutation.isPending || blueprints.length === 0}
                  className="btn-secondary text-xs"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Sync to Enrolled Interns
                </button>
                <button
                  type="button"
                  onClick={() => setTaskOpen(true)}
                  className="btn-primary text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Task Blueprint
                </button>
              </div>
            </div>

            {blueprints.length === 0 ? (
              <EmptyState
                title="No task blueprints yet"
                description="Add practical milestone tasks and capstone deliverables for this internship course."
              />
            ) : (
              <div className="space-y-3">
                {blueprints.map((bp: any) => (
                  <div
                    key={bp._id}
                    className="rounded-xl border border-[#1E293B] bg-[#020617] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="info">{bp.weekLabel}</Badge>
                          <Badge variant={bp.priority === 'Critical' || bp.priority === 'High' ? 'warning' : 'neutral'}>
                            {bp.priority} Priority
                          </Badge>
                          <span className="text-xs text-[#9CA3AF]">
                            Max {bp.maxMarks} marks • Due at {bp.dueOffsetPercent}% of internship period
                          </span>
                        </div>
                        <h3 className="mt-2 font-heading text-base font-bold text-white">
                          {bp.title}
                        </h3>
                        <p className="mt-1 text-xs text-[#C7CED9]">{bp.description}</p>
                        {bp.instructions && (
                          <p className="mt-2 whitespace-pre-line rounded-lg border border-[#1E293B] bg-[#0B1120] p-2.5 text-xs text-[#9CA3AF]">
                            {bp.instructions}
                          </p>
                        )}
                        {(bp.evaluationCriteria || []).length > 0 && (
                          <ul className="mt-2 space-y-1 text-xs text-[#8BB5FF]">
                            {bp.evaluationCriteria.map((c: string, ci: number) => (
                              <li key={ci}>• {c}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteTaskMutation.mutate(bp._id)}
                        className="rounded-lg border border-[#1E293B] p-1.5 text-[#9CA3AF] hover:border-[#EF4444]/40 hover:text-[#FCA5A5]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="eds-card p-5">
            <h3 className="mb-3 font-heading text-base font-bold text-white">
              Active Provisioned Assignments ({assignments.length})
            </h3>
            {assignments.length === 0 ? (
              <p className="text-xs text-[#9CA3AF]">
                Assignments are created automatically as interns are enrolled in this course.
              </p>
            ) : (
              <div className="space-y-2">
                {assignments.map((a: any) => (
                  <div
                    key={a._id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#1E293B] bg-[#020617] px-4 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-white">{a.title}</p>
                      <p className="text-[#9CA3AF]">
                        {a.weekLabel || a.assignmentScope} • Max {a.maxMarks} marks
                      </p>
                    </div>
                    <Badge variant={getStatusVariant(new Date(a.deadline) < new Date() ? 'Overdue' : 'Assigned')}>
                      Due {formatDate(a.deadline)}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Module Modal */}
      <Modal open={modOpen} onClose={() => setModOpen(false)} title="Add Course Module">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addModMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="eds-label">Module Title</label>
              <input
                required
                className="eds-input"
                value={modForm.title}
                onChange={(e) => setModForm({ ...modForm, title: e.target.value })}
              />
            </div>
            <div>
              <label className="eds-label">Internship Period / Weeks</label>
              <input
                placeholder="e.g., Weeks 1 - 3"
                className="eds-input"
                value={modForm.weekLabel}
                onChange={(e) => setModForm({ ...modForm, weekLabel: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="eds-label">Module Description</label>
            <textarea
              rows={2}
              className="eds-input"
              value={modForm.description}
              onChange={(e) => setModForm({ ...modForm, description: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Key Module Outcomes (one per line)</label>
            <textarea
              rows={2}
              className="eds-input"
              value={modForm.outcomesText}
              onChange={(e) => setModForm({ ...modForm, outcomesText: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setModOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={addModMutation.isPending} className="btn-primary">
              Add Module
            </button>
          </div>
        </form>
      </Modal>

      {/* Add / Edit Lesson & Multi-Question Quiz Modal */}
      <Modal
        open={lessonOpen}
        onClose={() => {
          setLessonOpen(false);
          setEditingLessonId(null);
        }}
        title={editingLessonId ? 'Edit Lesson, Resources & Quiz' : 'Add Lesson, Resources & Quiz'}
        maxWidthClass="max-w-3xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveLessonMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="eds-label">Module</label>
              <select
                required
                className="eds-input"
                value={lessonForm.moduleId}
                onChange={(e) => setLessonForm({ ...lessonForm, moduleId: e.target.value })}
              >
                {modules.map((m: any) => (
                  <option key={m._id} value={m._id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="eds-label">Duration (Minutes)</label>
              <input
                type="number"
                min={1}
                className="eds-input"
                value={lessonForm.durationMinutes}
                onChange={(e) =>
                  setLessonForm({ ...lessonForm, durationMinutes: Number(e.target.value) })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="eds-label">Lesson Title</label>
              <input
                required
                className="eds-input"
                value={lessonForm.title}
                onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
              />
            </div>
            <div>
              <label className="eds-label">Video URL (Optional)</label>
              <input
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                className="eds-input"
                value={lessonForm.videoUrl}
                onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="eds-label">Short Summary (shown at top of lesson)</label>
            <input
              placeholder="One-line takeaway explaining why this lesson matters"
              className="eds-input"
              value={lessonForm.summary}
              onChange={(e) => setLessonForm({ ...lessonForm, summary: e.target.value })}
            />
          </div>

          <div>
            <label className="eds-label">Plain-English Beginner Explanation (Optional)</label>
            <textarea
              rows={2}
              placeholder="Simple analogy & plain-English overview for beginners"
              className="eds-input"
              value={lessonForm.plainEnglishSummary}
              onChange={(e) =>
                setLessonForm({ ...lessonForm, plainEnglishSummary: e.target.value })
              }
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="eds-label">Key Takeaways (one per line)</label>
              <textarea
                rows={3}
                placeholder={'Core point 1\nCore point 2'}
                className="eds-input"
                value={lessonForm.keyTakeawaysText}
                onChange={(e) =>
                  setLessonForm({ ...lessonForm, keyTakeawaysText: e.target.value })
                }
              />
            </div>
            <div>
              <label className="eds-label">Hands-On Practice Exercise</label>
              <textarea
                rows={3}
                placeholder="15-minute Try It Yourself task for students"
                className="eds-input"
                value={lessonForm.practiceTask}
                onChange={(e) =>
                  setLessonForm({ ...lessonForm, practiceTask: e.target.value })
                }
              />
            </div>
          </div>

          <div>
            <label className="eds-label">Lesson Guide & Study Notes</label>
            <textarea
              rows={5}
              className="eds-input"
              value={lessonForm.content}
              onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
            />
          </div>

          {/* Learning Resources */}
          <div className="rounded-xl border border-[#1E293B] bg-[#020617] p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8BB5FF]">
                Reference Links & Documentation
              </p>
              <button
                type="button"
                onClick={() =>
                  setLessonForm({
                    ...lessonForm,
                    resources: [...lessonForm.resources, { label: '', url: '', type: 'Link' }],
                  })
                }
                className="btn-secondary px-2.5 py-1 text-xs"
              >
                <Plus className="h-3 w-3" />
                Add Resource
              </button>
            </div>
            {lessonForm.resources.map((res, rIdx) => (
              <div key={rIdx} className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-12">
                <input
                  placeholder="Label (e.g., Official Docs)"
                  className="eds-input text-xs sm:col-span-4"
                  value={res.label}
                  onChange={(e) => {
                    const next = [...lessonForm.resources];
                    next[rIdx].label = e.target.value;
                    setLessonForm({ ...lessonForm, resources: next });
                  }}
                />
                <input
                  placeholder="https://..."
                  className="eds-input text-xs sm:col-span-6"
                  value={res.url}
                  onChange={(e) => {
                    const next = [...lessonForm.resources];
                    next[rIdx].url = e.target.value;
                    setLessonForm({ ...lessonForm, resources: next });
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setLessonForm({
                      ...lessonForm,
                      resources: lessonForm.resources.filter((_, i) => i !== rIdx),
                    })
                  }
                  className="btn-secondary text-xs sm:col-span-2"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {/* Multi-Question Quiz Builder */}
          <div className="rounded-xl border border-[#1E293B] bg-[#020617] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8BB5FF]">
                  Knowledge Check Quiz ({lessonForm.questions.length} Qs)
                </p>
                <input
                  type="number"
                  min={0}
                  max={100}
                  className="eds-input w-24 py-1 text-xs"
                  title="Passing Score %"
                  value={lessonForm.passingScore}
                  onChange={(e) =>
                    setLessonForm({ ...lessonForm, passingScore: Number(e.target.value) })
                  }
                />
                <span className="text-xs text-[#9CA3AF]">% pass</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setLessonForm({
                    ...lessonForm,
                    questions: [...lessonForm.questions, emptyQuizQuestion()],
                  })
                }
                className="btn-secondary px-2.5 py-1 text-xs"
              >
                <Plus className="h-3 w-3" />
                Add Question
              </button>
            </div>

            <div className="space-y-4">
              {lessonForm.questions.map((q, qIdx) => (
                <div
                  key={qIdx}
                  className="rounded-lg border border-[#1E293B] bg-[#0B1120] p-3"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#8BB5FF]">Question {qIdx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setLessonForm({
                          ...lessonForm,
                          questions: lessonForm.questions.filter((_, i) => i !== qIdx),
                        })
                      }
                      className="text-xs text-[#FCA5A5] hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <input
                    placeholder="Question prompt"
                    className="eds-input mb-2 text-xs"
                    value={q.question}
                    onChange={(e) => {
                      const next = [...lessonForm.questions];
                      next[qIdx].question = e.target.value;
                      setLessonForm({ ...lessonForm, questions: next });
                    }}
                  />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${qIdx}`}
                          checked={q.correctOptionIndex === oIdx}
                          onChange={() => {
                            const next = [...lessonForm.questions];
                            next[qIdx].correctOptionIndex = oIdx;
                            setLessonForm({ ...lessonForm, questions: next });
                          }}
                        />
                        <input
                          placeholder={`Option ${oIdx + 1}`}
                          className="eds-input text-xs"
                          value={opt}
                          onChange={(e) => {
                            const next = [...lessonForm.questions];
                            next[qIdx].options[oIdx] = e.target.value;
                            setLessonForm({ ...lessonForm, questions: next });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  <input
                    placeholder="Explanation shown after submission (optional)"
                    className="eds-input mt-2 text-xs"
                    value={q.explanation}
                    onChange={(e) => {
                      const next = [...lessonForm.questions];
                      next[qIdx].explanation = e.target.value;
                      setLessonForm({ ...lessonForm, questions: next });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setLessonOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={saveLessonMutation.isPending} className="btn-primary">
              {editingLessonId ? 'Save Changes' : 'Add Lesson'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Course Practical Task Blueprint Modal */}
      <Modal
        open={taskOpen}
        onClose={() => setTaskOpen(false)}
        title="Add Practical Task Blueprint"
        subtitle="Tasks are scheduled automatically based on each enrolled intern's start and end dates."
        maxWidthClass="max-w-2xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addTaskMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="eds-label">Task Title</label>
              <input
                required
                className="eds-input"
                value={taskForm.title}
                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              />
            </div>
            <div>
              <label className="eds-label">Milestone Week Label</label>
              <input
                placeholder="e.g., Week 4 Deliverable"
                className="eds-input"
                value={taskForm.weekLabel}
                onChange={(e) => setTaskForm({ ...taskForm, weekLabel: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="eds-label">Priority</label>
              <select
                className="eds-input"
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
              >
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="eds-label">Max Marks</label>
              <input
                type="number"
                min={1}
                className="eds-input"
                value={taskForm.maxMarks}
                onChange={(e) => setTaskForm({ ...taskForm, maxMarks: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="eds-label">Due Offset (% of Period)</label>
              <input
                type="number"
                min={5}
                max={100}
                className="eds-input"
                value={taskForm.dueOffsetPercent}
                onChange={(e) =>
                  setTaskForm({ ...taskForm, dueOffsetPercent: Number(e.target.value) })
                }
              />
            </div>
          </div>
          <div>
            <label className="eds-label">Description</label>
            <textarea
              required
              rows={2}
              className="eds-input"
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Step-by-Step Instructions</label>
            <textarea
              rows={3}
              className="eds-input"
              value={taskForm.instructions}
              onChange={(e) => setTaskForm({ ...taskForm, instructions: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Evaluation Criteria (one per line)</label>
            <textarea
              rows={3}
              className="eds-input"
              value={taskForm.criteriaText}
              onChange={(e) => setTaskForm({ ...taskForm, criteriaText: e.target.value })}
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-[#C7CED9]">
            <input
              type="checkbox"
              checked={taskForm.syncToEnrolled}
              onChange={(e) => setTaskForm({ ...taskForm, syncToEnrolled: e.target.checked })}
            />
            Immediately provision this task to currently enrolled interns
          </label>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setTaskOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={addTaskMutation.isPending} className="btn-primary">
              Add Course Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
