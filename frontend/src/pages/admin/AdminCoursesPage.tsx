import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, CheckCircle2, Layers, Plus, Send, Video } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { EmptyState, LoadingState, PageHeader } from '../../components/ui/StateBlocks';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';

const COURSE_CATEGORIES = [
  'Python',
  'Java',
  'Full Stack Development',
  'React',
  'Node.js',
  'Data Structures and Algorithms',
  'Artificial Intelligence',
  'Machine Learning',
  'Cloud Computing',
  'Microsoft Azure',
  'Databases',
  'DevOps',
];

export const AdminCoursesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [assignCourseId, setAssignCourseId] = useState<string | null>(null);
  const [assignBatchId, setAssignBatchId] = useState('');
  const [assignInternIds, setAssignInternIds] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [modalErr, setModalErr] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: '',
    code: '',
    category: 'Full Stack Development',
    description: '',
    objectivesText: '',
    level: 'Beginner',
    estimatedHours: 12,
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

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest('/courses', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          objectives: form.objectivesText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setCreateOpen(false);
      setModalErr(null);
      setMsg('Course created.');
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

  const assignMutation = useMutation({
    mutationFn: () =>
      apiRequest(`/courses/${assignCourseId}/assign`, {
        method: 'POST',
        body: JSON.stringify({
          batchId: assignBatchId || undefined,
          internIds: assignInternIds,
        }),
      }),
    onSuccess: (res: any) => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setAssignCourseId(null);
      setAssignBatchId('');
      setAssignInternIds([]);
      setModalErr(null);
      setMsg(`Course assigned to ${res.data.enrolledCount} intern(s).`);
    },
    onError: (e) => setModalErr(e instanceof Error ? e.message : 'Unable to assign course'),
  });

  return (
    <div>
      <PageHeader
        title="Course Management"
        subtitle="Build structured training courses, modules, lessons, and quizzes, and assign them to interns or batches."
        actions={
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
        }
      />

      {msg && (
        <div className="mb-4 rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 px-4 py-3 text-sm text-[#4ADE80]">
          {msg}
        </div>
      )}

      {isLoading ? (
        <LoadingState />
      ) : (coursesData?.data || []).length === 0 ? (
        <EmptyState
          title="No courses created"
          description="Create your first training course to add modules, video lessons, notes, and quizzes."
          icon={BookOpen}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(coursesData?.data || []).map((c) => (
            <div key={c._id} className="eds-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-xs text-[#8BB5FF]">{c.code}</span>
                  <Badge variant={c.isPublished ? 'success' : 'warning'}>
                    {c.isPublished ? 'Published' : 'Draft'}
                  </Badge>
                </div>
                <h3 className="mt-1.5 font-heading text-base font-bold text-white">{c.title}</h3>
                <p className="mt-1 text-xs text-[#8BB5FF]">{c.category}</p>
                <p className="mt-2 line-clamp-2 text-xs text-[#9CA3AF]">{c.description}</p>
              </div>

              <div className="mt-4 border-t border-[#1E293B] pt-3">
                <div className="mb-3 flex justify-between text-xs text-[#C7CED9]">
                  <span>{c.moduleCount || 0} Modules</span>
                  <span>{c.lessonCount || 0} Lessons</span>
                  <span>{c.enrolledCount || 0} Enrolled</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/admin/courses/${c._id}`}
                    className="btn-primary flex-1 px-3 py-1.5 text-xs"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    Curriculum
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setModalErr(null);
                      setAssignCourseId(c._id);
                    }}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Assign
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      togglePublishMutation.mutate({ id: c._id, isPublished: !c.isPublished })
                    }
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    {c.isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Course">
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
                className="eds-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="eds-label">Course Code</label>
              <input
                required
                placeholder="EDS-REACT-101"
                className="eds-input font-mono uppercase"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="eds-label">Category</label>
              <select
                className="eds-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {COURSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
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
            <label className="eds-label">Description</label>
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
          <label className="flex items-center gap-2 text-xs text-[#C7CED9]">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            Publish immediately for assigned interns
          </label>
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

      <Modal
        open={Boolean(assignCourseId)}
        onClose={() => setAssignCourseId(null)}
        title="Assign Course"
        subtitle="Enroll an entire batch or specific interns into this course."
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
          <div>
            <label className="eds-label">Assign to Batch (Optional)</label>
            <select
              className="eds-input"
              value={assignBatchId}
              onChange={(e) => setAssignBatchId(e.target.value)}
            >
              <option value="">None</option>
              {(batchesData?.data || []).map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="eds-label">Assign to Individual Interns</label>
            <div className="max-h-48 space-y-1.5 overflow-y-auto rounded-xl border border-[#1E293B] bg-[#020617] p-3">
              {(internsData?.data?.items || []).map((i) => (
                <label key={i._id} className="flex items-center gap-2 text-xs text-[#E5E7EB]">
                  <input
                    type="checkbox"
                    checked={assignInternIds.includes(i._id)}
                    onChange={(e) =>
                      setAssignInternIds((prev) =>
                        e.target.checked ? [...prev, i._id] : prev.filter((id) => id !== i._id)
                      )
                    }
                  />
                  {i.userId?.name} ({i.internCode})
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setAssignCourseId(null)}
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
  const [modOpen, setModOpen] = useState(false);
  const [lessonOpen, setLessonOpen] = useState(false);
  const [modForm, setModForm] = useState({ title: '', description: '' });
  const [lessonForm, setLessonForm] = useState({
    moduleId: '',
    title: '',
    summary: '',
    content: '',
    videoUrl: '',
    durationMinutes: 20,
    quizQuestion: '',
    quizOptions: ['', '', '', ''],
    correctOptionIndex: 0,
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
        body: JSON.stringify(modForm),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course-detail', id] });
      setModOpen(false);
      setModForm({ title: '', description: '' });
    },
  });

  const addLessonMutation = useMutation({
    mutationFn: () => {
      const hasQuiz = lessonForm.quizQuestion.trim().length > 0;
      return apiRequest(`/courses/${id}/lessons`, {
        method: 'POST',
        body: JSON.stringify({
          moduleId: lessonForm.moduleId,
          title: lessonForm.title,
          summary: lessonForm.summary,
          content: lessonForm.content,
          videoUrl: lessonForm.videoUrl,
          durationMinutes: lessonForm.durationMinutes,
          quiz: hasQuiz
            ? {
                title: `${lessonForm.title} Quiz`,
                passingScore: 70,
                questions: [
                  {
                    question: lessonForm.quizQuestion.trim(),
                    options: lessonForm.quizOptions.map((o) => o.trim()).filter(Boolean),
                    correctOptionIndex: lessonForm.correctOptionIndex,
                  },
                ],
              }
            : { passingScore: 70, questions: [] },
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course-detail', id] });
      setLessonOpen(false);
    },
  });

  if (isLoading || !data) return <LoadingState />;

  const { course, modules } = data.data;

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
        subtitle={`${course.code} • ${course.category} • ${course.level}`}
        actions={
          <>
            <button type="button" onClick={() => setModOpen(true)} className="btn-secondary text-xs">
              <Plus className="h-3.5 w-3.5" />
              Add Module
            </button>
            <button
              type="button"
              onClick={() => {
                setLessonForm((f) => ({ ...f, moduleId: modules[0]?._id || '' }));
                setLessonOpen(true);
              }}
              disabled={modules.length === 0}
              className="btn-primary text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Lesson
            </button>
          </>
        }
      />

      {modules.length === 0 ? (
        <EmptyState
          title="No modules added yet"
          description="Add the first module to organize video lessons, notes, and quizzes."
        />
      ) : (
        <div className="space-y-5">
          {modules.map((m: any, idx: number) => (
            <div key={m._id} className="eds-card p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs text-[#8BB5FF]">MODULE {idx + 1}</span>
                  <h2 className="font-heading text-lg font-bold text-white">{m.title}</h2>
                  {m.description && <p className="text-xs text-[#9CA3AF]">{m.description}</p>}
                </div>
                <span className="text-xs text-[#9CA3AF]">{m.lessons?.length || 0} lesson(s)</span>
              </div>

              <div className="space-y-2">
                {(m.lessons || []).map((l: any, lIdx: number) => (
                  <div
                    key={l._id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1E293B] bg-[#020617] px-4 py-3 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[#64748B]">{lIdx + 1}.</span>
                      <div>
                        <p className="font-medium text-white">{l.title}</p>
                        <p className="text-xs text-[#9CA3AF]">
                          {l.durationMinutes} min
                          {l.videoUrl ? ' • Video linked' : ''}
                          {l.quiz?.questions?.length ? ` • ${l.quiz.questions.length} Quiz Q` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {l.videoUrl && <Video className="h-4 w-4 text-[#8BB5FF]" />}
                      {l.quiz?.questions?.length > 0 && (
                        <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modOpen} onClose={() => setModOpen(false)} title="Add Course Module">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addModMutation.mutate();
          }}
          className="space-y-4"
        >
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
            <label className="eds-label">Module Description</label>
            <textarea
              rows={2}
              className="eds-input"
              value={modForm.description}
              onChange={(e) => setModForm({ ...modForm, description: e.target.value })}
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

      <Modal
        open={lessonOpen}
        onClose={() => setLessonOpen(false)}
        title="Add Lesson & Optional Quiz"
        maxWidthClass="max-w-2xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addLessonMutation.mutate();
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
            <label className="eds-label">Unlisted YouTube / External Video URL</label>
            <input
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              className="eds-input"
              value={lessonForm.videoUrl}
              onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">Lesson Content / Notes</label>
            <textarea
              rows={3}
              className="eds-input"
              value={lessonForm.content}
              onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
            />
          </div>

          <div className="rounded-xl border border-[#1E293B] bg-[#020617] p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#8BB5FF]">
              Assessment Question (Optional)
            </p>
            <input
              placeholder="Quiz question text (leave blank if no quiz)"
              className="eds-input mb-3"
              value={lessonForm.quizQuestion}
              onChange={(e) => setLessonForm({ ...lessonForm, quizQuestion: e.target.value })}
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {lessonForm.quizOptions.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correctOpt"
                    checked={lessonForm.correctOptionIndex === idx}
                    onChange={() => setLessonForm({ ...lessonForm, correctOptionIndex: idx })}
                  />
                  <input
                    placeholder={`Option ${idx + 1}`}
                    className="eds-input text-xs"
                    value={opt}
                    onChange={(e) => {
                      const next = [...lessonForm.quizOptions];
                      next[idx] = e.target.value;
                      setLessonForm({ ...lessonForm, quizOptions: next });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setLessonOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={addLessonMutation.isPending} className="btn-primary">
              Add Lesson
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
