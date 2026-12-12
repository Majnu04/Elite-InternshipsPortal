import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  MessageSquareCode,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { INTERVIEW_QUESTION_BANK } from '../../data/careerToolkitData';
import { Badge } from '../ui/Badge';

export interface StarStoryItem {
  id: string;
  question: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  domainTag?: string;
}

interface Props {
  practicedIds: string[];
  starStories: StarStoryItem[];
  onTogglePracticed: (questionId: string) => void;
  onSaveStories: (stories: StarStoryItem[]) => void;
  savingStories?: boolean;
}

const TRACK_FILTERS = [
  'ALL',
  'HR & Behavioral',
  'Full Stack & Web',
  'Data, AI & ML',
  'Cloud, DevOps & Security',
  'Python, Java, QA & UI/UX',
] as const;

export const InterviewPrepStudio: React.FC<Props> = ({
  practicedIds,
  starStories,
  onTogglePracticed,
  onSaveStories,
  savingStories,
}) => {
  const [trackFilter, setTrackFilter] = useState<string>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(INTERVIEW_QUESTION_BANK[0]?.id || null);
  const [timerQuestionId, setTimerQuestionId] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [timerRunning, setTimerRunning] = useState(false);

  const [starForm, setStarForm] = useState({
    question: 'Describe a difficult bug or blocker you faced and how you resolved it.',
    situation: '',
    task: '',
    action: '',
    result: '',
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const handle = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(handle);
  }, [timerRunning]);

  const filteredQuestions = useMemo(() => {
    if (trackFilter === 'ALL') return INTERVIEW_QUESTION_BANK;
    return INTERVIEW_QUESTION_BANK.filter((q) => q.track === trackFilter);
  }, [trackFilter]);

  const practicedSet = useMemo(() => new Set(practicedIds), [practicedIds]);

  const startPracticeTimer = (id: string) => {
    setTimerQuestionId(id);
    setSecondsLeft(120);
    setTimerRunning(true);
    setExpandedId(id);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const handleAddStory = (e: React.FormEvent) => {
    e.preventDefault();
    const newStory: StarStoryItem = {
      id: `star-${Date.now()}`,
      ...starForm,
    };
    onSaveStories([newStory, ...starStories]);
    setStarForm({
      question: '',
      situation: '',
      task: '',
      action: '',
      result: '',
    });
  };

  const handleDeleteStory = (id: string) => {
    onSaveStories(starStories.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Mock Interview Question Bank + Live 2-Min Timer */}
      <section className="eds-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-white">
              Mock Interview Simulator &amp; Evaluation Rubric
            </h2>
            <p className="text-xs text-[#9CA3AF]">
              Practice domain and HR questions with a 2-minute countdown timer and check what technical interviewers evaluate.
            </p>
          </div>
          <Badge variant="info">
            {practicedSet.size}/{INTERVIEW_QUESTION_BANK.length} Questions Practiced
          </Badge>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {TRACK_FILTERS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTrackFilter(t)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                trackFilter === t
                  ? 'bg-[#2563EB] text-white'
                  : 'border border-[#1E293B] bg-[#020617] text-[#9CA3AF] hover:text-white'
              }`}
            >
              {t === 'ALL' ? 'All Tracks' : t}
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-3">
          {filteredQuestions.map((q) => {
            const isOpen = expandedId === q.id;
            const isDone = practicedSet.has(q.id);
            const isTimed = timerQuestionId === q.id;
            return (
              <div
                key={q.id}
                className="rounded-xl border border-[#1E293B] bg-[#020617] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : q.id)}
                    className="flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="info">{q.track}</Badge>
                      <Badge variant={q.difficulty === 'Starter' ? 'success' : 'warning'}>
                        {q.difficulty}
                      </Badge>
                      {isDone && <Badge variant="success">Practiced</Badge>}
                    </div>
                    <p className="mt-2 font-heading text-sm font-bold text-white sm:text-base">
                      {q.question}
                    </p>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startPracticeTimer(q.id)}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      <Play className="h-3.5 w-3.5" />
                      {isTimed && timerRunning ? formatTimer(secondsLeft) : '2-Min Timer'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onTogglePracticed(q.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                        isDone
                          ? 'border border-[#22C55E]/40 bg-[#22C55E]/15 text-[#4ADE80]'
                          : 'border border-[#1E293B] bg-[#0B1120] text-[#C7CED9] hover:border-[#2563EB]/50'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {isDone ? 'Completed' : 'Mark Practiced'}
                    </button>
                  </div>
                </div>

                {isTimed && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#2563EB]/35 bg-[#2563EB]/10 px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-white">
                      <Clock className="h-3.5 w-3.5 text-[#8BB5FF]" />
                      Response Timer: {formatTimer(secondsLeft)}
                      {secondsLeft === 0 ? ' — Time up! Review rubric below.' : ''}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setTimerRunning((r) => !r)}
                        className="text-[#8BB5FF] hover:underline"
                      >
                        {timerRunning ? 'Pause' : 'Resume'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSecondsLeft(120);
                          setTimerRunning(false);
                        }}
                        className="inline-flex items-center gap-1 text-[#9CA3AF] hover:text-white"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Reset
                      </button>
                    </div>
                  </div>
                )}

                {isOpen && (
                  <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#1E293B] pt-4 md:grid-cols-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#8BB5FF]">
                        What Interviewers Look For
                      </p>
                      <ul className="mt-2 space-y-1.5 text-xs text-[#E5E7EB]">
                        {q.lookingFor.map((pt, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22C55E]" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-xl border border-[#1E293B] bg-[#0B1120] p-3.5">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#8BB5FF]">
                        Structured Response Outline
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#C7CED9]">
                        {q.sampleOutline}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Persisted STAR Behavioral Story Builder */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <form onSubmit={handleAddStory} className="eds-card space-y-3 p-6 lg:col-span-2">
          <div className="flex items-center gap-2">
            <MessageSquareCode className="h-4 w-4 text-[#8BB5FF]" />
            <h3 className="font-heading text-base font-bold text-white">
              Save STAR Interview Story
            </h3>
          </div>
          <p className="text-xs text-[#9CA3AF]">
            Prepare concise Situation → Task → Action → Result stories backed up in your CareerHub account.
          </p>

          <div>
            <label className="eds-label">Prompt / Question</label>
            <input
              required
              placeholder="e.g., Tell me about a tough deadline or conflict"
              className="eds-input text-xs"
              value={starForm.question}
              onChange={(e) => setStarForm({ ...starForm, question: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">S — Situation (Context)</label>
            <textarea
              required
              rows={2}
              placeholder="Briefly set the scene & project context"
              className="eds-input text-xs"
              value={starForm.situation}
              onChange={(e) => setStarForm({ ...starForm, situation: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">T — Task (Your Responsibility)</label>
            <textarea
              required
              rows={2}
              placeholder="What specific goal or issue were you responsible for?"
              className="eds-input text-xs"
              value={starForm.task}
              onChange={(e) => setStarForm({ ...starForm, task: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">A — Action (What YOU Did)</label>
            <textarea
              required
              rows={2}
              placeholder="Technical decisions, tools, or collaboration steps you led"
              className="eds-input text-xs"
              value={starForm.action}
              onChange={(e) => setStarForm({ ...starForm, action: e.target.value })}
            />
          </div>
          <div>
            <label className="eds-label">R — Result (Measurable Outcome)</label>
            <textarea
              required
              rows={2}
              placeholder="What changed? Include latency, reliability, grade, or team impact"
              className="eds-input text-xs"
              value={starForm.result}
              onChange={(e) => setStarForm({ ...starForm, result: e.target.value })}
            />
          </div>

          <button type="submit" disabled={savingStories} className="btn-primary w-full text-xs">
            <Plus className="h-4 w-4" />
            {savingStories ? 'Saving Story...' : 'Save STAR Story'}
          </button>
        </form>

        <section className="eds-card p-6 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-heading text-base font-bold text-white">
                Your Saved STAR Story Bank ({starStories.length})
              </h3>
              <p className="text-xs text-[#9CA3AF]">
                Revisit and copy your prepared stories right before live interviews.
              </p>
            </div>
          </div>

          {starStories.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#1E293B] bg-[#020617] p-8 text-center">
              <p className="text-sm font-semibold text-white">No STAR stories drafted yet</p>
              <p className="mt-1 text-xs text-[#9CA3AF]">
                Use the builder on the left to save 3 reusable stories from your internship projects and debugging wins.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {starStories.map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-[#1E293B] bg-[#020617] p-4 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-heading text-sm font-bold text-white">{s.question}</h4>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(
                            `Question: ${s.question}\nSituation: ${s.situation}\nTask: ${s.task}\nAction: ${s.action}\nResult: ${s.result}`
                          );
                          setCopiedId(s.id);
                          setTimeout(() => setCopiedId(null), 1800);
                        }}
                        className="btn-secondary px-2.5 py-1 text-[11px]"
                      >
                        <Copy className="h-3 w-3" />
                        {copiedId === s.id ? 'Copied' : 'Copy'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteStory(s.id)}
                        title="Delete story"
                        className="rounded-lg border border-[#1E293B] p-1.5 text-[#9CA3AF] hover:border-[#EF4444]/40 hover:text-[#FCA5A5]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <p className="text-[#C7CED9]">
                      <strong className="text-[#8BB5FF]">Situation:</strong> {s.situation}
                    </p>
                    <p className="text-[#C7CED9]">
                      <strong className="text-[#8BB5FF]">Task:</strong> {s.task}
                    </p>
                    <p className="text-[#C7CED9]">
                      <strong className="text-[#8BB5FF]">Action:</strong> {s.action}
                    </p>
                    <p className="text-[#4ADE80]">
                      <strong className="text-[#22C55E]">Result:</strong> {s.result}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
