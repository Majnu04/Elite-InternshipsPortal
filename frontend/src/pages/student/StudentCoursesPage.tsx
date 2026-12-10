import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, CheckCircle2, PlayCircle } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { EmptyState, LoadingState, PageHeader } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { toYouTubeEmbedUrl } from '../../utils/format';

export const StudentCoursesPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['student-courses'],
    queryFn: () => apiRequest<{ data: any[] }>('/courses'),
  });

  return (
    <div>
      <PageHeader
        title="Learning & Courses"
        subtitle="Access your assigned training tracks, video lessons, learning materials, and quizzes."
      />

      {isLoading ? (
        <LoadingState />
      ) : (data?.data || []).length === 0 ? (
        <EmptyState
          title="No courses assigned yet"
          description="Your administrator will enroll you in relevant courses for your internship track."
          icon={BookOpen}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(data?.data || []).map((c) => (
            <div key={c._id} className="eds-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#8BB5FF]">{c.code}</span>
                  <Badge variant={c.progressPercentage >= 100 ? 'success' : 'info'}>
                    {c.progressPercentage}% Complete
                  </Badge>
                </div>
                <h3 className="mt-2 font-heading text-lg font-bold text-white">{c.title}</h3>
                <p className="mt-1 text-xs text-[#9CA3AF]">
                  {c.category} • {c.level} • {c.estimatedHours} hrs
                </p>
                <p className="mt-2 line-clamp-2 text-xs text-[#C7CED9]">{c.description}</p>
              </div>

              <div className="mt-4">
                <div className="mb-3 h-2 overflow-hidden rounded-full bg-[#1E293B]">
                  <div
                    className="h-full bg-[#2563EB]"
                    style={{ width: `${c.progressPercentage}%` }}
                  />
                </div>
                <Link to={`/student/courses/${c._id}`} className="btn-primary w-full text-xs">
                  <PlayCircle className="h-4 w-4" />
                  Continue Learning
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
    },
  });

  if (isLoading || !data) return <LoadingState label="Loading course curriculum..." />;

  const { course, modules, progress } = data.data;
  const allLessons: any[] = modules.flatMap((m: any) => m.lessons || []);
  const activeLesson =
    allLessons.find((l) => l._id === selectedLessonId) || allLessons[0] || null;
  const completedIds = new Set<string>(
    (progress?.completedLessonIds || []).map((x: any) => String(x))
  );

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
        subtitle={`${course.code} • Overall Progress: ${progress?.progressPercentage ?? 0}% • Avg Quiz Score: ${progress?.averageQuizScore ?? 0}%`}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Curriculum Sidebar */}
        <aside className="eds-card h-fit p-4 lg:col-span-1">
          <h2 className="mb-3 font-heading text-sm font-bold uppercase tracking-wider text-[#9CA3AF]">
            Course Curriculum
          </h2>
          <div className="space-y-4">
            {modules.map((m: any, idx: number) => (
              <div key={m._id}>
                <p className="mb-1.5 text-xs font-bold text-[#8BB5FF]">
                  Module {idx + 1}: {m.title}
                </p>
                <div className="space-y-1">
                  {(m.lessons || []).map((l: any) => {
                    const isDone = completedIds.has(String(l._id));
                    const isSelected = activeLesson?._id === l._id;
                    return (
                      <button
                        key={l._id}
                        type="button"
                        onClick={() => {
                          setSelectedLessonId(l._id);
                          setQuizAnswers({});
                          setQuizResult(null);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition ${
                          isSelected
                            ? 'border border-[#2563EB]/50 bg-[#2563EB]/15 text-white'
                            : 'border border-transparent bg-[#020617] text-[#C7CED9] hover:border-[#1E293B]'
                        }`}
                      >
                        <span className="truncate">{l.title}</span>
                        {isDone && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#22C55E]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Lesson Viewer */}
        <section className="eds-card p-6 lg:col-span-2">
          {!activeLesson ? (
            <EmptyState
              title="No lessons published yet"
              description="Lessons for this course will appear here once published."
            />
          ) : (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E293B] pb-4">
                <div>
                  <h2 className="font-heading text-xl font-bold text-white">
                    {activeLesson.title}
                  </h2>
                  <p className="text-xs text-[#9CA3AF]">
                    Estimated duration: {activeLesson.durationMinutes} minutes
                  </p>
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
                    Open Video Resource
                  </a>
                </div>
              ) : null}

              {activeLesson.content && (
                <div className="mt-5 whitespace-pre-line rounded-xl border border-[#1E293B] bg-[#020617] p-4 text-sm leading-relaxed text-[#E5E7EB]">
                  {activeLesson.content}
                </div>
              )}

              {activeLesson.quiz?.questions?.length > 0 && (
                <div className="mt-6 rounded-xl border border-[#1E293B] bg-[#020617] p-5">
                  <h3 className="font-heading text-base font-bold text-white">
                    {activeLesson.quiz.title || 'Lesson Assessment'}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#9CA3AF]">
                    Passing score: {activeLesson.quiz.passingScore}%
                  </p>

                  <div className="mt-4 space-y-4">
                    {activeLesson.quiz.questions.map((q: any, qIdx: number) => (
                      <div key={qIdx} className="space-y-2">
                        <p className="text-sm font-medium text-white">
                          {qIdx + 1}. {q.question}
                        </p>
                        <div className="space-y-1.5">
                          {q.options.map((opt: string, oIdx: number) => (
                            <label
                              key={oIdx}
                              className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#1E293B] px-3 py-2 text-xs text-[#C7CED9] hover:border-[#2563EB]/50"
                            >
                              <input
                                type="radio"
                                name={`q-${qIdx}`}
                                checked={quizAnswers[qIdx] === oIdx}
                                onChange={() =>
                                  setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                                }
                              />
                              {opt}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {quizResult && (
                    <div
                      className={`mt-4 rounded-xl border p-3 text-xs ${
                        quizResult.passed
                          ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#4ADE80]'
                          : 'border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#FBBF24]'
                      }`}
                    >
                      Score: {quizResult.score}% ({quizResult.correctCount}/{quizResult.totalQuestions}) —{' '}
                      {quizResult.passed ? 'Passed! Lesson marked complete.' : 'Below passing threshold. Try again.'}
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
                    Submit Quiz
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
