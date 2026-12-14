import mongoose from 'mongoose';
import { Assignment } from '../models/Assignment';
import { Course, ICourse } from '../models/Course';
import { Enrollment } from '../models/Enrollment';
import { IIntern, Intern } from '../models/Intern';
import { Progress } from '../models/Progress';
import { recalculateCourseProgress } from './internMetrics.service';
import { createBulkNotifications, createNotification } from './notification.service';

export function parseDurationWeeks(label?: string | null): number | null {
  if (!label) return null;
  const text = label.trim().toLowerCase();
  const weekMatch = text.match(/(\d+(?:\.\d+)?)\s*w(?:eek|eeks|k|ks)?\b/);
  if (weekMatch) return Math.max(1, Math.round(Number(weekMatch[1])));
  const monthMatch = text.match(/(\d+(?:\.\d+)?)\s*m(?:onth|onths|o|os)?\b/);
  if (monthMatch) return Math.max(1, Math.round(Number(monthMatch[1]) * 4));
  const numMatch = text.match(/(\d+(?:\.\d+)?)/);
  if (!numMatch) return null;
  const val = Number(numMatch[1]);
  if (Number.isNaN(val) || val <= 0) return null;
  if (text.includes('day')) return Math.max(1, Math.round(val / 7));
  return Math.max(1, Math.round(val));
}

function normalizeToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function doesCourseMatchDomain(
  course: Pick<ICourse, 'category' | 'targetDomains' | 'title'>,
  domainOrRole: string
): boolean {
  const target = normalizeToken(domainOrRole);
  if (!target) return false;

  const candidates = [course.category, ...(course.targetDomains || []), course.title]
    .map(normalizeToken)
    .filter(Boolean);

  return candidates.some((cand) => {
    if (cand === target) return true;
    if (cand.includes(target) || target.includes(cand)) return true;

    const aliasGroups: RegExp[][] = [
      [/\bfull stack\b/],
      [/\bfrontend\b|\bfront end\b/],
      [/\bbackend\b|\bback end\b/],
      [/\bpython\b/],
      [/\bjava\b/],
      [/\bartificial intelligence\b|\bai\b/],
      [/\bmachine learning\b|\bml\b/],
      [/\bdata science\b|\bdata analytics\b/],
      [/\bdata engineering\b|\bdata engineer\b|\betl\b/],
      [/\bazure\b|\bcloud computing\b/],
      [/\bcloud engineering\b|\bcloud engineer\b/],
      [/\bdevops\b|\bci cd\b/],
      [/\bdatabase\b|\bdatabases\b|\bsql\b/],
      [/\bsoftware testing\b|\bqa\b|\btest automation\b/],
      [/\bui ux\b|\buiux\b|\bproduct design\b/],
      [/\bcybersecurity\b|\bcyber security\b|\binfosec\b/],
    ];

    return aliasGroups.some(
      (patterns) => patterns.some((re) => re.test(cand)) && patterns.some((re) => re.test(target))
    );
  });
}

export function computeScaledTaskDeadline(
  startDate: Date,
  endDate: Date,
  dueOffsetPercent: number
): Date {
  const startMs = new Date(startDate).getTime();
  const endMs = new Date(endDate).getTime();
  const safeSpanMs = Math.max(7 * 86_400_000, endMs - startMs);
  const clampedPct = Math.min(100, Math.max(5, dueOffsetPercent || 50));
  const rawDeadlineMs = startMs + (clampedPct / 100) * safeSpanMs;
  const d = new Date(rawDeadlineMs);
  d.setUTCHours(23, 59, 0, 0);
  return d;
}

export async function syncCourseTasksForIntern(
  course: ICourse,
  intern: Pick<IIntern, '_id' | 'userId' | 'startDate' | 'endDate'>,
  createdByUserId: mongoose.Types.ObjectId
): Promise<number> {
  const blueprints = course.taskBlueprints || [];
  if (blueprints.length === 0) return 0;

  let createdCount = 0;
  for (const bp of blueprints) {
    const existing = await Assignment.exists({
      courseId: course._id,
      title: bp.title,
      assignedInternIds: intern._id,
      isActive: true,
    });
    if (existing) continue;

    const deadline = computeScaledTaskDeadline(intern.startDate, intern.endDate, bp.dueOffsetPercent);
    await Assignment.create({
      title: bp.title,
      description: bp.description,
      instructions: bp.instructions || '',
      courseId: course._id,
      assignedInternIds: [intern._id],
      assignmentScope: 'INDIVIDUAL',
      deadline,
      priority: bp.priority || 'High',
      evaluationCriteria: bp.evaluationCriteria || [],
      maxMarks: bp.maxMarks || 100,
      weekLabel: bp.weekLabel || undefined,
      isActive: true,
      createdBy: createdByUserId,
    });
    createdCount += 1;
  }

  if (createdCount > 0) {
    await createNotification({
      userId: intern.userId,
      type: 'ASSIGNMENT_ASSIGNED',
      title: 'Course Practical Tasks Provisioned',
      message: `${createdCount} practical task(s) for "${course.title}" have been scheduled for your internship period.`,
      link: '/student/assignments',
      metadata: { courseId: String(course._id), tasksCreated: createdCount },
    });
  }

  return createdCount;
}

export async function enrollInternsInCourse(params: {
  course: ICourse;
  internIds: mongoose.Types.ObjectId[];
  assignedByUserId: mongoose.Types.ObjectId;
  batchId?: mongoose.Types.ObjectId;
  syncTasks?: boolean;
}): Promise<{ enrolledCount: number; tasksCreated: number }> {
  const { course, internIds, assignedByUserId, batchId, syncTasks = true } = params;
  if (internIds.length === 0) return { enrolledCount: 0, tasksCreated: 0 };

  const interns = await Intern.find({ _id: { $in: internIds } }).select(
    '_id userId startDate endDate durationLabel'
  );
  if (interns.length === 0) return { enrolledCount: 0, tasksCreated: 0 };

  let tasksCreated = 0;
  for (const intern of interns) {
    await Enrollment.findOneAndUpdate(
      { internId: intern._id, courseId: course._id },
      {
        internId: intern._id,
        courseId: course._id,
        ...(batchId ? { batchId } : {}),
        assignedBy: assignedByUserId,
        status: 'Active',
      },
      { upsert: true, new: true }
    );
    await Progress.findOneAndUpdate(
      { internId: intern._id, courseId: course._id },
      { $setOnInsert: { internId: intern._id, courseId: course._id } },
      { upsert: true }
    );
    await recalculateCourseProgress(intern._id, course._id);

    if (syncTasks) {
      tasksCreated += await syncCourseTasksForIntern(course, intern, assignedByUserId);
    }
  }

  await createBulkNotifications(
    interns.map((i) => i.userId),
    {
      type: 'COURSE_ASSIGNED',
      title: 'New Course Assigned',
      message: `You have been enrolled in "${course.title}" (${course.code}) for your internship track (${course.internshipPeriodLabel || `${course.durationWeeks} Weeks`}).`,
      link: `/student/courses/${course._id}`,
      metadata: { courseId: String(course._id) },
    }
  );

  return { enrolledCount: interns.length, tasksCreated };
}

export async function autoAssignMatchingCoursesForIntern(
  intern: IIntern,
  assignedByUserId: mongoose.Types.ObjectId
): Promise<number> {
  const candidates = await Course.find({
    isPublished: true,
    autoAssignOnInternCreate: true,
  });
  if (candidates.length === 0) return 0;

  const domainMatched = candidates.filter(
    (c) =>
      doesCourseMatchDomain(c, intern.technologyDomain) ||
      doesCourseMatchDomain(c, intern.internshipRole)
  );
  if (domainMatched.length === 0) return 0;

  const internWeeks = parseDurationWeeks(intern.durationLabel);
  const exactPeriodMatches = internWeeks
    ? domainMatched.filter((c) => c.durationWeeks === internWeeks)
    : [];

  const toAssign = exactPeriodMatches.length > 0 ? exactPeriodMatches : domainMatched;
  for (const course of toAssign) {
    await enrollInternsInCourse({
      course,
      internIds: [intern._id],
      assignedByUserId,
      batchId: intern.batchId,
      syncTasks: true,
    });
  }

  return toAssign.length;
}
