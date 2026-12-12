import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  HelpCircle,
  Lightbulb,
  NotebookPen,
  PlayCircle,
  Save,
  Search,
  Terminal,
  Video,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import { EmptyState, LoadingState, PageHeader, StatCard } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { formatDate, getStatusVariant, toYouTubeEmbedUrl } from '../../utils/format';

type CourseFilter = 'all' | 'in_progress' | 'completed';
type LessonSidebarFilter = 'all' | 'remaining' | 'bookmarked';

export const StudentCoursesPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<CourseFilter>('all');

  const { data, isLoading } = useQuery({
    queryKey: ['student-courses'],
    queryFn: () => apiRequest<{ data: any[] }>('/courses'),
  });

  const courses = data?.data || [];

  const totals = useMemo(() => {
    const completedLessons = courses.reduce((s, c) => s + (c.completedLessonsCount || 0), 0);
    const totalLessons = courses.reduce((s, c) => s + (c.totalLessonsCount || 0), 0);
    const totalVideos = courses.reduce((s, c) => s + (c.videoLessonsCount || 0), 0);
    const totalBookmarks = courses.reduce((s, c) => s + (c.bookmarkedLessonsCount || 0), 0);
    const quizScores = courses
      .map((c) => Number(c.averageQuizScore || 0))
      .filter((score) => score > 0);
    const avgQuiz =
      quizScores.length > 0
        ? Math.round(quizScores.reduce((a, b) => a + b, 0) / quizScores.length)
        : 0;

    return { completedLessons, totalLessons, totalVideos, totalBookmarks, avgQuiz };
  }, [courses]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((c) => {
      const pct = Number(c.progressPercentage || 0);
      if (statusFilter === 'completed' && pct < 100) return false;
      if (statusFilter === 'in_progress' && pct >= 100) return false;
      if (q) {
        const hay = `${c.title} ${c.code} ${c.category} ${c.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [courses, searchQuery, statusFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Learning & Courses"
        subtitle="Beginner-friendly video walkthroughs, plain-English guides, worked examples, study notes, quizzes, and period-based deliverables."
      />

      {!isLoading && courses.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Assigned Tracks"
              value={courses.length}
              icon={BookOpen}
              accent="blue"
              hint="Active internship learning paths"
            />
            <StatCard
              label="Lessons Completed"
              value={
                totals.totalLessons > 0
                  ? `${totals.completedLessons} / ${totals.totalLessons}`
                  : totals.completedLessons
              }
              icon={CheckCircle2}
              accent="emerald"
              hint={`${totals.totalVideos} guided YouTube walkthroughs`}
            />
            <StatCard
              label="Average Quiz Score"
              value={`${totals.avgQuiz}%`}
              icon={Award}
              accent={totals.avgQuiz >= 70 ? 'emerald' : 'amber'}
              hint="Across attempted knowledge checks"
            />
            <StatCard
              label="Saved For Revision"
              value={totals.totalBookmarks}
              icon={Bookmark}
              accent="slate"
              hint="Bookmarked lessons across courses"
            />
          </div>

          <div className="eds-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search assigned courses by title, code, or topic..."
                className="eds-input pl-9"
              />
            </div>
            <div className="flex items-center gap-1 rounded-xl border border-[#1E293B] bg-[#020617] p-1">
              {(
                [
                  ['all', 'All Tracks'],
                  ['in_progress', 'In Progress'],
                  ['completed', 'Completed'],
                ] as [CourseFilter, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStatusFilter(key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    statusFilter === key
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {isLoading ? (
        <LoadingState label="Loading your learning tracks..." />
      ) : courses.length === 0 ? (
        <EmptyState
          title="No courses assigned yet"
          description="Your administrator will enroll you in relevant courses for your internship track and period."
          icon={BookOpen}
        />
      ) : filteredCourses.length === 0 ? (
        <EmptyState
          title="No courses match your filters"
          description="Clear the search text or switch tabs to see all assigned courses."
          icon={BookOpen}
          action={
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
              className="btn-secondary"
            >
              Show All Tracks
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((c) => (
            <div key={c._id} className="eds-card flex flex-col justify-between p-5 transition hover:border-[#2563EB]/40">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#8BB5FF]">{c.code}</span>
                    {c.level && <Badge variant="neutral">{c.level}</Badge>}
                  </div>
                  <Badge variant={c.progressPercentage >= 100 ? 'success' : 'info'}>
                    {c.progressPercentage}% Complete
                  </Badge>
                </div>

                <h3 className="mt-2.5 font-heading text-lg font-bold text-white">{c.title}</h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#9CA3AF]">
                  <span className="text-[#8BB5FF]">{c.category}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="h-3.5 w-3.5 text-[#8BB5FF]" />
                    {c.internshipPeriodLabel || `${c.durationWeeks || 16} Weeks`}
                  </span>
                  <span>•</span>
                  <span>{c.estimatedHours} hrs</span>
                </div>

                <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[#C7CED9]">
                  {c.description}
                </p>
              </div>

              <div className="mt-4 border-t border-[#1E293B] pt-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#9CA3AF]">
                  <span>
                    {c.completedLessonsCount ?? 0}
                    {c.totalLessonsCount ? ` / ${c.totalLessonsCount}` : ''} lessons
                  </span>
                  {c.videoLessonsCount > 0 && (
                    <span className="inline-flex items-center gap-1 text-[#8BB5FF]">
                      <Video className="h-3.5 w-3.5" />
                      {c.videoLessonsCount} videos
                    </span>
                  )}
                  <span>Avg Quiz: {c.averageQuizScore ?? 0}%</span>
                </div>
                <div className="mb-4 h-2 overflow-hidden rounded-full bg-[#1E293B]">
                  <div
                    className="h-full bg-[#2563EB] transition-all"
                    style={{ width: `${c.progressPercentage}%` }}
                  />
                </div>
                <Link to={`/student/courses/${c._id}`} className="btn-primary w-full text-xs">
                  <PlayCircle className="h-4 w-4" />
                  {c.progressPercentage > 0 && c.progressPercentage < 100
                    ? 'Continue Learning'
                    : c.progressPercentage >= 100
                    ? 'Review Course Track'
                    : 'Start Learning Track'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const StudentCoursePlayerPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'lessons' | 'tasks'>('lessons');
  const [lessonFilter, setLessonFilter] = useState<LessonSidebarFilter>('all');
  const [lessonSearch, setLessonSearch] = useState('');
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<any | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [noteSavedToast, setNoteSavedToast] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [activeVideoOverride, setActiveVideoOverride] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['student-course-detail', id],
    queryFn: () => apiRequest<{ data: any }>(`/courses/${id}`),
    enabled: Boolean(id),
  });

  const completeMutation = useMutation({
    mutationFn: (lessonId: string) =>
      apiRequest(`/courses/${id}/lessons/${lessonId}/complete`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-course-detail', id] });
      queryClient.invalidateQueries({ queryKey: ['student-courses'] });
      queryClient.invalidateQueries({ queryKey: ['student-dashboard'] });
    },
  });

  const bookmarkMutation = useMutation({
    mutationFn: (lessonId: string) =>
      apiRequest(`/courses/${id}/lessons/${lessonId}/bookmark`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-course-detail', id] });
      queryClient.invalidateQueries({ queryKey: ['student-courses'] });
    },
  });

  const saveNoteMutation = useMutation({
    mutationFn: ({ lessonId, note }: { lessonId: string; note: string }) =>
      apiRequest(`/courses/${id}/lessons/${lessonId}/notes`, {
        method: 'PATCH',
        body: JSON.stringify({ note }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-course-detail', id] });
      setNoteSavedToast(true);
      window.setTimeout(() => setNoteSavedToast(false), 2000);
    },
  });

  const quizMutation = useMutation({
    mutationFn: ({ lessonId, answers }: { lessonId: string; answers: number[] }) =>
      apiRequest<{ data: any }>(`/courses/${id}/lessons/${lessonId}/quiz`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      }),
    onSuccess: (res) => {
      setQuizResult(res.data);
      queryClient.invalidateQueries({ queryKey: ['student-course-detail', id] });
      queryClient.invalidateQueries({ queryKey: ['student-courses'] });
      queryClient.invalidateQueries({ queryKey: ['student-dashboard'] });
    },
  });

  const course = data?.data?.course;
  const modules: any[] = data?.data?.modules || [];
  const progress = data?.data?.progress;
  const assignments: any[] = data?.data?.assignments || [];

  const allLessons: any[] = useMemo(
    () => modules.flatMap((m: any) => m.lessons || []),
    [modules]
  );

  const completedIds = useMemo(
    () => new Set<string>((progress?.completedLessonIds || []).map((x: any) => String(x))),
    [progress?.completedLessonIds]
  );

  const bookmarkedIds = useMemo(
    () => new Set<string>((progress?.bookmarkedLessonIds || []).map((x: any) => String(x))),
    [progress?.bookmarkedLessonIds]
  );

  const nextIncompleteLesson = useMemo(
    () => allLessons.find((l) => !completedIds.has(String(l._id))) || null,
    [allLessons, completedIds]
  );

  const activeLesson =
    allLessons.find((l) => l._id === selectedLessonId) ||
    nextIncompleteLesson ||
    allLessons[0] ||
    null;

  const activeLessonIdx = activeLesson
    ? allLessons.findIndex((l) => l._id === activeLesson._id)
    : -1;
  const prevLesson = activeLessonIdx > 0 ? allLessons[activeLessonIdx - 1] : null;
  const nextLesson =
    activeLessonIdx >= 0 && activeLessonIdx < allLessons.length - 1
      ? allLessons[activeLessonIdx + 1]
      : null;

  useEffect(() => {
    if (!activeLesson) {
      setNoteDraft('');
      return;
    }
    const saved = (progress?.lessonNotes || []).find(
      (n: any) => String(n.lessonId) === String(activeLesson._id)
    );
    setNoteDraft(saved?.note || '');
    setNoteSavedToast(false);
    setActiveVideoOverride(null);
    setCopiedCode(false);
  }, [activeLesson?._id, progress?.lessonNotes]);

  const selectLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setQuizAnswers({});
    setQuizResult(null);
    setActiveVideoOverride(null);
  };

  if (isLoading || !course) return <LoadingState label="Loading course curriculum..." />;

  const activeVideoUrl = activeVideoOverride || activeLesson?.videoUrl;
  const embedUrl = toYouTubeEmbedUrl(activeVideoUrl);
  const videoResources = (activeLesson?.resources || []).filter(
    (r: any) => r.type === 'Video' || toYouTubeEmbedUrl(r.url)
  );
  const nonVideoResources = (activeLesson?.resources || []).filter(
    (r: any) => r.type !== 'Video' && !toYouTubeEmbedUrl(r.url)
  );

  const queryLower = lessonSearch.trim().toLowerCase();

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <div>
      <Link
        to="/student/courses"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8BB5FF] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to My Courses
      </Link>

      <PageHeader
        title={course.title}
        subtitle={`${course.code} • ${course.category} • Internship Track: ${course.internshipPeriodLabel || `${course.durationWeeks || 16} Weeks`} • ${course.level}`}
        actions={
          nextIncompleteLesson && nextIncompleteLesson._id !== activeLesson?._id ? (
            <button
              type="button"
              onClick={() => {
                setActiveTab('lessons');
                selectLesson(nextIncompleteLesson._id);
              }}
              className="btn-primary text-xs"
            >
              <PlayCircle className="h-4 w-4" />
              Resume Next Lesson
            </button>
          ) : undefined
        }
      />

      {/* Course Progress & Objectives Card */}
      <div className="eds-card mb-6 p-5">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-[#9CA3AF]">Course Progress</p>
            <p className="mt-0.5 font-heading text-xl font-bold text-white">
              {progress?.progressPercentage ?? 0}%
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9CA3AF]">Lessons Completed</p>
            <p className="mt-0.5 font-heading text-xl font-bold text-white">
              {completedIds.size} / {allLessons.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9CA3AF]">Average Quiz Score</p>
            <p className="mt-0.5 font-heading text-xl font-bold text-[#4ADE80]">
              {progress?.averageQuizScore ?? 0}%
            </p>
          </div>
          <div>
            <p className="text-xs text-[#9CA3AF]">Assigned Course Tasks</p>
            <p className="mt-0.5 font-heading text-xl font-bold text-[#8BB5FF]">
              {assignments.length}
            </p>
          </div>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#1E293B]">
          <div
            className="h-full bg-[#2563EB] transition-all"
            style={{ width: `${progress?.progressPercentage ?? 0}%` }}
          />
        </div>

        {(course.objectives || []).length > 0 && (
          <div className="mt-4 border-t border-[#1E293B] pt-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#8BB5FF]">
              Track Outcomes & Learning Objectives
            </p>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {course.objectives.map((obj: string, idx: number) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-[#C7CED9]">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22C55E]" />
                  <span>{obj}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mode Tabs */}
      <div className="mb-5 flex flex-wrap gap-2 border-b border-[#1E293B] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('lessons')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === 'lessons'
              ? 'bg-[#2563EB] text-white'
              : 'border border-[#1E293B] bg-[#0B1120] text-[#9CA3AF] hover:text-white'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          Lessons, Video Walkthroughs & Quizzes ({allLessons.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tasks')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === 'tasks'
              ? 'bg-[#2563EB] text-white'
              : 'border border-[#1E293B] bg-[#0B1120] text-[#9CA3AF] hover:text-white'
          }`}
        >
          <ClipboardList className="h-3.5 w-3.5" />
          Practical Tasks & Deliverables ({assignments.length})
        </button>
      </div>

      {activeTab === 'lessons' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Curriculum Sidebar */}
          <aside className="eds-card h-fit p-4 lg:col-span-1">
            <h2 className="mb-3 font-heading text-xs font-bold uppercase tracking-wider text-[#9CA3AF]">
              Weekly Course Roadmap
            </h2>

            <div className="mb-3 space-y-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  value={lessonSearch}
                  onChange={(e) => setLessonSearch(e.target.value)}
                  placeholder="Find a topic..."
                  className="eds-input py-1.5 pl-8 text-xs"
                />
              </div>
              <div className="flex items-center gap-1 rounded-xl border border-[#1E293B] bg-[#020617] p-1">
                {(
                  [
                    ['all', 'All'],
                    ['remaining', 'Pending'],
                    ['bookmarked', `Saved (${bookmarkedIds.size})`],
                  ] as [LessonSidebarFilter, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setLessonFilter(key)}
                    className={`flex-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                      lessonFilter === key
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {modules.map((m: any, idx: number) => {
                const visibleLessons = (m.lessons || []).filter((l: any) => {
                  const isDone = completedIds.has(String(l._id));
                  const isSaved = bookmarkedIds.has(String(l._id));
                  if (lessonFilter === 'remaining' && isDone) return false;
                  if (lessonFilter === 'bookmarked' && !isSaved) return false;
                  if (queryLower) {
                    const hay = `${l.title} ${l.summary || ''}`.toLowerCase();
                    if (!hay.includes(queryLower)) return false;
                  }
                  return true;
                });

                if ((lessonSearch || lessonFilter !== 'all') && visibleLessons.length === 0) {
                  return null;
                }

                return (
                  <div key={m._id} className="rounded-xl border border-[#1E293B] bg-[#020617] p-3">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-[#8BB5FF]">
                        MODULE {idx + 1}
                      </span>
                      {m.weekLabel && (
                        <span className="rounded-md bg-[#2563EB]/15 px-2 py-0.5 text-[10px] font-semibold text-[#8BB5FF]">
                          {m.weekLabel}
                        </span>
                      )}
                    </div>
                    <p className="mb-2 text-xs font-bold text-white">{m.title}</p>
                    <div className="space-y-1">
                      {visibleLessons.map((l: any) => {
                        const isDone = completedIds.has(String(l._id));
                        const isSaved = bookmarkedIds.has(String(l._id));
                        const isSelected = activeLesson?._id === l._id;
                        const qLen = l.quiz?.questions?.length || 0;
                        return (
                          <button
                            key={l._id}
                            type="button"
                            onClick={() => selectLesson(l._id)}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                              isSelected
                                ? 'border border-[#2563EB]/60 bg-[#2563EB]/20 text-white'
                                : 'border border-transparent text-[#C7CED9] hover:bg-[#0B1120]'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-medium">{l.title}</p>
                              <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-[#9CA3AF]">
                                <span>{l.durationMinutes} min</span>
                                {l.videoUrl && (
                                  <span className="inline-flex items-center gap-0.5 text-[#8BB5FF]">
                                    • <Video className="h-2.5 w-2.5" /> Video
                                  </span>
                                )}
                                {qLen > 0 && <span>• {qLen} Qs</span>}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              {isSaved && <BookmarkCheck className="h-3.5 w-3.5 text-[#8BB5FF]" />}
                              {isDone ? (
                                <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                              ) : (
                                <span className="h-2 w-2 rounded-full bg-[#334155]" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Lesson Player */}
          <section className="eds-card p-6 lg:col-span-2">
            {!activeLesson ? (
              <EmptyState
                title="No lessons published yet"
                description="Lessons for this course will appear here once published."
              />
            ) : (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#1E293B] pb-4">
                  <div className="min-w-0 flex-1">
                    <h2 className="font-heading text-xl font-bold text-white">
                      {activeLesson.title}
                    </h2>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#9CA3AF]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#8BB5FF]" />
                        {activeLesson.durationMinutes} minutes
                      </span>
                      {activeLesson.videoUrl && (
                        <span className="inline-flex items-center gap-1 text-[#8BB5FF]">
                          <Video className="h-3.5 w-3.5" />
                          Video Walkthrough Included
                        </span>
                      )}
                      {nonVideoResources.length > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <FileText className="h-3.5 w-3.5 text-[#8BB5FF]" />
                          {nonVideoResources.length} Reference Guide(s)
                        </span>
                      )}
                      {activeLesson.quiz?.questions?.length > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <HelpCircle className="h-3.5 w-3.5 text-[#8BB5FF]" />
                          {activeLesson.quiz.questions.length} Quiz Question(s)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => bookmarkMutation.mutate(activeLesson._id)}
                      disabled={bookmarkMutation.isPending}
                      className={`btn-secondary px-3 py-1.5 text-xs ${
                        bookmarkedIds.has(String(activeLesson._id))
                          ? 'border-[#2563EB]/60 text-[#8BB5FF]'
                          : ''
                      }`}
                    >
                      {bookmarkedIds.has(String(activeLesson._id)) ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" />
                          Saved
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" />
                          Save Lesson
                        </>
                      )}
                    </button>

                    {completedIds.has(String(activeLesson._id)) ? (
                      <Badge variant="success">Completed</Badge>
                    ) : (
                      <button
                        type="button"
                        onClick={() => completeMutation.mutate(activeLesson._id)}
                        disabled={completeMutation.isPending}
                        className="btn-primary text-xs"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Mark Lesson Complete
                      </button>
                    )}
                  </div>
                </div>

                {/* Beginner-Friendly Plain-English Intro & Analogy */}
                {(activeLesson.plainEnglishSummary || activeLesson.summary) && (
                  <div className="rounded-xl border border-[#2563EB]/35 bg-[#2563EB]/10 p-4">
                    <div className="flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 text-[#8BB5FF]" />
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#8BB5FF]">
                        {activeLesson.plainEnglishSummary
                          ? 'Understand It Simply (Beginner Guide & Real-World Analogy)'
                          : 'Lesson Objective'}
                      </p>
                    </div>
                    {activeLesson.plainEnglishSummary && (
                      <p className="mt-2 text-sm leading-relaxed text-white">
                        {activeLesson.plainEnglishSummary}
                      </p>
                    )}
                    {activeLesson.summary && (
                      <p className="mt-2 border-t border-[#2563EB]/25 pt-2 text-xs leading-relaxed text-[#C7CED9]">
                        <span className="font-semibold text-[#8BB5FF]">Focus: </span>
                        {activeLesson.summary}
                      </p>
                    )}
                  </div>
                )}

                {/* Embedded YouTube Topic Video Walkthrough */}
                {embedUrl ? (
                  <div className="rounded-xl border border-[#1E293B] bg-[#020617] p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Video className="h-4 w-4 text-[#8BB5FF]" />
                        <p className="text-xs font-bold uppercase tracking-wider text-[#8BB5FF]">
                          Guided YouTube Video Walkthrough
                        </p>
                      </div>
                      <a
                        href={activeVideoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#8BB5FF] hover:underline"
                      >
                        Open on YouTube
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>

                    <div className="aspect-video overflow-hidden rounded-xl border border-[#1E293B] bg-black">
                      <iframe
                        src={embedUrl}
                        title={activeLesson.title}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>

                    {videoResources.length > 0 && activeLesson.videoUrl && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="text-[11px] text-[#9CA3AF]">Switch video:</span>
                        <button
                          type="button"
                          onClick={() => setActiveVideoOverride(null)}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                            !activeVideoOverride
                              ? 'border-[#2563EB] bg-[#2563EB]/15 text-white'
                              : 'border-[#1E293B] text-[#9CA3AF] hover:text-white'
                          }`}
                        >
                          Primary Lesson Video
                        </button>
                        {videoResources.map((vr: any, vIdx: number) => (
                          <button
                            key={vIdx}
                            type="button"
                            onClick={() => setActiveVideoOverride(vr.url)}
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                              activeVideoOverride === vr.url
                                ? 'border-[#2563EB] bg-[#2563EB]/15 text-white'
                                : 'border-[#1E293B] text-[#9CA3AF] hover:text-white'
                            }`}
                          >
                            {vr.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : activeLesson.videoUrl ? (
                  <div>
                    <a
                      href={activeLesson.videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary text-xs"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open Video Walkthrough
                    </a>
                  </div>
                ) : null}

                {/* Core Key Takeaways */}
                {(activeLesson.keyTakeaways || []).length > 0 && (
                  <div className="rounded-xl border border-[#22C55E]/30 bg-[#22C55E]/5 p-4">
                    <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#4ADE80]">
                      Key Takeaways to Remember
                    </p>
                    <ul className="space-y-2">
                      {activeLesson.keyTakeaways.map((point: string, kIdx: number) => (
                        <li
                          key={kIdx}
                          className="flex items-start gap-2.5 text-xs leading-relaxed text-[#E5E7EB]"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4ADE80]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Worked Code / Query Example */}
                {activeLesson.codeExample?.code && (
                  <div className="rounded-xl border border-[#1E293B] bg-[#020617] p-4">
                    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Code2 className="h-4 w-4 text-[#8BB5FF]" />
                        <p className="text-xs font-bold text-white">
                          {activeLesson.codeExample.title || 'Worked Practical Example'}
                        </p>
                        {activeLesson.codeExample.language && (
                          <Badge variant="neutral">{activeLesson.codeExample.language}</Badge>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(activeLesson.codeExample.code)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#334155] px-2.5 py-1 text-[11px] font-medium text-[#E5E7EB] hover:border-[#2563EB]"
                      >
                        <Copy className="h-3 w-3" />
                        {copiedCode ? 'Copied' : 'Copy Code'}
                      </button>
                    </div>
                    <pre className="overflow-x-auto rounded-lg border border-[#1E293B] bg-[#0B1120] p-3.5 font-mono text-xs leading-relaxed text-[#E2E8F0]">
                      <code>{activeLesson.codeExample.code}</code>
                    </pre>
                    {activeLesson.codeExample.explanation && (
                      <p className="mt-2.5 text-xs leading-relaxed text-[#C7CED9]">
                        <span className="font-semibold text-[#8BB5FF]">How this works: </span>
                        {activeLesson.codeExample.explanation}
                      </p>
                    )}
                  </div>
                )}

                {/* Structured Deep-Dive Notes */}
                {activeLesson.content && (
                  <div className="rounded-xl border border-[#1E293B] bg-[#020617] p-5">
                    <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#8BB5FF]">
                      Structured Study Notes & Walkthrough
                    </p>
                    <div className="whitespace-pre-line text-sm leading-relaxed text-[#E5E7EB]">
                      {activeLesson.content}
                    </div>
                  </div>
                )}

                {/* Try It Yourself Mini Exercise */}
                {activeLesson.practiceTask && (
                  <div className="rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-4">
                    <div className="flex items-center gap-2">
                      <Terminal className="h-4 w-4 text-[#FBBF24]" />
                      <p className="text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
                        Try It Yourself (15-Minute Practical Exercise)
                      </p>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#F3F4F6]">
                      {activeLesson.practiceTask}
                    </p>
                  </div>
                )}

                {/* Documentation & Official Reference Guides */}
                {nonVideoResources.length > 0 && (
                  <div className="rounded-xl border border-[#1E293B] bg-[#020617] p-4">
                    <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#8BB5FF]">
                      Official Documentation & Reference Guides
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {nonVideoResources.map((res: any, rIdx: number) => (
                        <a
                          key={rIdx}
                          href={res.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between gap-2 rounded-lg border border-[#1E293B] bg-[#0B1120] px-3 py-2 text-xs text-[#E5E7EB] transition hover:border-[#2563EB]/60 hover:text-white"
                        >
                          <span className="truncate font-medium">{res.label}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#8BB5FF]" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Personal Lesson Study Notes (Saved in MongoDB) */}
                <div className="rounded-xl border border-[#1E293B] bg-[#020617] p-4">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <NotebookPen className="h-4 w-4 text-[#8BB5FF]" />
                      <p className="text-xs font-bold uppercase tracking-wider text-[#8BB5FF]">
                        My Personal Study Notes
                      </p>
                    </div>
                    {noteSavedToast && (
                      <span className="text-[11px] font-semibold text-[#4ADE80]">
                        Notes saved to your account
                      </span>
                    )}
                  </div>
                  <textarea
                    rows={3}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Jot down key concepts from the video, questions for your mentor, or commands to remember..."
                    className="eds-input text-xs"
                  />
                  <div className="mt-2.5 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        saveNoteMutation.mutate({ lessonId: activeLesson._id, note: noteDraft })
                      }
                      disabled={saveNoteMutation.isPending}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {saveNoteMutation.isPending ? 'Saving...' : 'Save Study Notes'}
                    </button>
                  </div>
                </div>

                {/* Lesson Quiz */}
                {activeLesson.quiz?.questions?.length > 0 && (
                  <div className="rounded-xl border border-[#1E293B] bg-[#020617] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-heading text-base font-bold text-white">
                          {activeLesson.quiz.title || 'Lesson Knowledge Check'}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#9CA3AF]">
                          Answer all {activeLesson.quiz.questions.length} question(s) • Passing score:{' '}
                          {activeLesson.quiz.passingScore}%
                        </p>
                      </div>
                      <Award className="h-5 w-5 text-[#8BB5FF]" />
                    </div>

                    <div className="mt-4 space-y-5">
                      {activeLesson.quiz.questions.map((q: any, qIdx: number) => {
                        const qRes = quizResult?.questionResults?.[qIdx];
                        return (
                          <div
                            key={qIdx}
                            className="space-y-2 rounded-xl border border-[#1E293B] bg-[#0B1120] p-4"
                          >
                            <p className="text-sm font-medium text-white">
                              {qIdx + 1}. {q.question}
                            </p>
                            <div className="space-y-1.5">
                              {q.options.map((opt: string, oIdx: number) => {
                                const isSelected = quizAnswers[qIdx] === oIdx;
                                const showCorrect = qRes && qRes.correctOptionIndex === oIdx;
                                const showWrong =
                                  qRes && isSelected && qRes.correctOptionIndex !== oIdx;
                                return (
                                  <label
                                    key={oIdx}
                                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs transition ${
                                      showCorrect
                                        ? 'border-[#22C55E]/60 bg-[#22C55E]/10 text-[#4ADE80]'
                                        : showWrong
                                          ? 'border-[#EF4444]/60 bg-[#EF4444]/10 text-[#FCA5A5]'
                                          : isSelected
                                            ? 'border-[#2563EB]/60 bg-[#2563EB]/15 text-white'
                                            : 'border-[#1E293B] text-[#C7CED9] hover:border-[#2563EB]/40'
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      name={`q-${qIdx}`}
                                      checked={isSelected}
                                      onChange={() =>
                                        setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                                      }
                                    />
                                    <span className="flex-1">{opt}</span>
                                    {showCorrect && <CheckCircle2 className="h-3.5 w-3.5" />}
                                    {showWrong && <XCircle className="h-3.5 w-3.5" />}
                                  </label>
                                );
                              })}
                            </div>
                            {qRes?.explanation && (
                              <p className="mt-2 rounded-lg bg-[#020617] px-3 py-2 text-xs text-[#9CA3AF]">
                                <span className="font-semibold text-[#8BB5FF]">Explanation: </span>
                                {qRes.explanation}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {quizResult && (
                      <div
                        className={`mt-4 rounded-xl border p-3.5 text-xs ${
                          quizResult.passed
                            ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#4ADE80]'
                            : 'border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#FBBF24]'
                        }`}
                      >
                        Score: {quizResult.score}% ({quizResult.correctCount}/
                        {quizResult.totalQuestions}) —{' '}
                        {quizResult.passed
                          ? 'Passed! Lesson marked complete.'
                          : 'Below passing threshold. Review explanations above and try again.'}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        const answers = activeLesson.quiz.questions.map(
                          (_: any, idx: number) => quizAnswers[idx] ?? -1
                        );
                        quizMutation.mutate({ lessonId: activeLesson._id, answers });
                      }}
                      disabled={quizMutation.isPending}
                      className="btn-primary mt-4 text-xs"
                    >
                      Submit Assessment Quiz
                    </button>
                  </div>
                )}

                {/* Previous / Next Navigation */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1E293B] pt-4">
                  {prevLesson ? (
                    <button
                      type="button"
                      onClick={() => selectLesson(prevLesson._id)}
                      className="btn-secondary text-xs"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Previous: {prevLesson.title}
                    </button>
                  ) : (
                    <span />
                  )}
                  {nextLesson && (
                    <button
                      type="button"
                      onClick={() => selectLesson(nextLesson._id)}
                      className="btn-primary text-xs"
                    >
                      Next: {nextLesson.title}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.length === 0 ? (
            <EmptyState
              title="No practical tasks scheduled yet"
              description="Practical milestone tasks and capstone deliverables for your internship period will appear here."
              icon={ClipboardList}
            />
          ) : (
            assignments.map((a: any) => (
              <div key={a._id} className="eds-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {a.weekLabel && <Badge variant="info">{a.weekLabel}</Badge>}
                      <Badge variant={getStatusVariant(a.effectiveStatus)}>
                        {a.effectiveStatus}
                      </Badge>
                      <span className="text-xs text-[#9CA3AF]">
                        Deadline: {formatDate(a.deadline)} • Max {a.maxMarks} marks
                      </span>
                    </div>
                    <h3 className="mt-2 font-heading text-lg font-bold text-white">{a.title}</h3>
                    <p className="mt-1 text-sm text-[#C7CED9]">{a.description}</p>
                    {a.instructions && (
                      <div className="mt-3 whitespace-pre-line rounded-xl border border-[#1E293B] bg-[#020617] p-3 text-xs leading-relaxed text-[#9CA3AF]">
                        {a.instructions}
                      </div>
                    )}
                    {(a.evaluationCriteria || []).length > 0 && (
                      <div className="mt-3">
                        <p className="text-xs font-semibold text-[#8BB5FF]">Evaluation Criteria:</p>
                        <ul className="mt-1 space-y-1 text-xs text-[#C7CED9]">
                          {a.evaluationCriteria.map((c: string, ci: number) => (
                            <li key={ci}>• {c}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  <Link to="/student/assignments" className="btn-primary text-xs">
                    {a.mySubmission ? 'View Submission' : 'Submit Task'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
