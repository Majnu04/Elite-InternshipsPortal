import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  FileText,
  HelpCircle,
  PlayCircle,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import { EmptyState, LoadingState, PageHeader } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { formatDate, getStatusVariant, toYouTubeEmbedUrl } from '../../utils/format';

export const StudentCoursesPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['student-courses'],
    queryFn: () => apiRequest<{ data: any[] }>('/courses'),
  });

  return (
    <div>
      <PageHeader
        title="Learning & Courses"
        subtitle="Structured internship learning paths, study notes, quizzes, and period-based practical deliverables."
      />

      {isLoading ? (
        <LoadingState />
      ) : (data?.data || []).length === 0 ? (
        <EmptyState
          title="No courses assigned yet"
          description="Your administrator will enroll you in relevant courses for your internship track and period."
          icon={BookOpen}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {(data?.data || []).map((c) => (
            <div key={c._id} className="eds-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#8BB5FF]">{c.code}</span>
                  <Badge variant={c.progressPercentage >= 100 ? 'success' : 'info'}>
                    {c.progressPercentage}% Complete
                  </Badge>
                </div>
                <h3 className="mt-2 font-heading text-lg font-bold text-white">{c.title}</h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#9CA3AF]">
                  <span className="text-[#8BB5FF]">{c.category}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="h-3.5 w-3.5 text-[#8BB5FF]" />
                    {c.internshipPeriodLabel || `${c.durationWeeks || 12} Weeks`}
                  </span>
                  <span>•</span>
                  <span>{c.estimatedHours} hrs</span>
                </div>
                <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[#C7CED9]">
                  {c.description}
                </p>
              </div>

              <div className="mt-4 border-t border-[#1E293B] pt-4">
                <div className="mb-2 flex justify-between text-xs text-[#9CA3AF]">
                  <span>{c.completedLessonsCount ?? 0} lessons completed</span>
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
                  Open Learning Track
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
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<any | null>(null);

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

  if (isLoading || !data) return <LoadingState label="Loading course curriculum..." />;

  const { course, modules, progress, assignments = [] } = data.data;
  const allLessons: any[] = modules.flatMap((m: any) => m.lessons || []);
  const activeLesson =
    allLessons.find((l) => l._id === selectedLessonId) || allLessons[0] || null;
  const activeLessonIdx = activeLesson
    ? allLessons.findIndex((l) => l._id === activeLesson._id)
    : -1;
  const prevLesson = activeLessonIdx > 0 ? allLessons[activeLessonIdx - 1] : null;
  const nextLesson =
    activeLessonIdx >= 0 && activeLessonIdx < allLessons.length - 1
      ? allLessons[activeLessonIdx + 1]
      : null;

  const completedIds = new Set<string>(
    (progress?.completedLessonIds || []).map((x: any) => String(x))
  );

  const selectLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setQuizAnswers({});
    setQuizResult(null);
  };

  const embedUrl = toYouTubeEmbedUrl(activeLesson?.videoUrl);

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
        subtitle={`${course.code} • ${course.category} • Internship Track: ${course.internshipPeriodLabel || `${course.durationWeeks || 12} Weeks`} • ${course.level}`}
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
          Lessons, Study Guides & Quizzes ({allLessons.length})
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
            <div className="space-y-4">
              {modules.map((m: any, idx: number) => (
                <div key={m._id} className="rounded-xl border border-[#1E293B] bg-[#020617] p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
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
                    {(m.lessons || []).map((l: any) => {
                      const isDone = completedIds.has(String(l._id));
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
                            <p className="text-[10px] text-[#9CA3AF]">
                              {l.durationMinutes} min
                              {qLen > 0 ? ` • ${qLen} Quiz Qs` : ''}
                            </p>
                          </div>
                          {isDone ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E]" />
                          ) : (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-[#334155]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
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
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#1E293B] pb-4">
                  <div>
                    <h2 className="font-heading text-xl font-bold text-white">
                      {activeLesson.title}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#9CA3AF]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#8BB5FF]" />
                        {activeLesson.durationMinutes} minutes
                      </span>
                      {activeLesson.resources?.length > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <FileText className="h-3.5 w-3.5 text-[#8BB5FF]" />
                          {activeLesson.resources.length} Reference Guide(s)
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

                {activeLesson.summary && (
                  <div className="mt-4 rounded-xl border border-[#2563EB]/30 bg-[#2563EB]/10 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#8BB5FF]">
                      Lesson Objective
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#E5E7EB]">
                      {activeLesson.summary}
                    </p>
                  </div>
                )}

                {embedUrl ? (
                  <div className="mt-5 aspect-video overflow-hidden rounded-xl border border-[#1E293B] bg-black">
                    <iframe
                      src={embedUrl}
                      title={activeLesson.title}
                      className="h-full w-full"
                      allowFullScreen
                    />
                  </div>
                ) : activeLesson.videoUrl ? (
                  <div className="mt-4">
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

                {activeLesson.content && (
                  <div className="mt-5 rounded-xl border border-[#1E293B] bg-[#020617] p-5">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#8BB5FF]">
                      Structured Study Notes & Walkthrough
                    </p>
                    <div className="whitespace-pre-line text-sm leading-relaxed text-[#E5E7EB]">
                      {activeLesson.content}
                    </div>
                  </div>
                )}

                {activeLesson.resources?.length > 0 && (
                  <div className="mt-5 rounded-xl border border-[#1E293B] bg-[#020617] p-4">
                    <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#8BB5FF]">
                      Documentation & Learning Resources
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {activeLesson.resources.map((res: any, rIdx: number) => (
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

                {activeLesson.quiz?.questions?.length > 0 && (
                  <div className="mt-6 rounded-xl border border-[#1E293B] bg-[#020617] p-5">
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
                <div className="mt-6 flex items-center justify-between border-t border-[#1E293B] pt-4">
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
