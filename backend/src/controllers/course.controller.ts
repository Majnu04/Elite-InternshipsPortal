import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Course } from '../models/Course';
import { Module } from '../models/Module';
import { Lesson } from '../models/Lesson';
import { Assignment } from '../models/Assignment';
import { Submission } from '../models/Submission';
import { Enrollment } from '../models/Enrollment';
import { Progress } from '../models/Progress';
import { Intern } from '../models/Intern';
import { recalculateCourseProgress } from '../services/internMetrics.service';
import {
  doesCourseMatchDomain,
  enrollInternsInCourse,
  parseDurationWeeks,
  syncCourseTasksForIntern,
} from '../services/courseAssignment.service';
import { createBulkNotifications } from '../services/notification.service';
import { runSeedCourses } from '../scripts/seedCourses';
import { recordAuditLog } from '../services/audit.service';
import { AppError, asyncHandler, ensureValidObjectId } from '../utils/errors';

export const provisionCourseCatalog = asyncHandler(async (req: Request, res: Response) => {
  const result = await runSeedCourses(req.user!._id);

  await recordAuditLog({
    req,
    action: 'COURSE_CATALOG_PROVISIONED',
    resourceType: 'Course',
    details: {
      courseCount: result.coursesSeeded.length,
      existingInternsEvaluated: result.existingInternsEvaluated,
      enrollmentsVerified: result.enrollmentsVerified,
    },
  });

  res.json({ success: true, data: result });
});

export const listCourses = asyncHandler(async (req: Request, res: Response) => {
  const { category, search, publishedOnly } = req.query as Record<string, string | undefined>;
  const role = req.user!.role;

  if (role === 'STUDENT') {
    const intern = req.internProfile;
    if (!intern) throw new AppError(404, 'Intern profile not found', 'NOT_FOUND');

    const enrollments = await Enrollment.find({
      internId: intern._id,
      status: { $ne: 'Dropped' },
    })
      .populate({
        path: 'courseId',
        select:
          'title code category description level estimatedHours durationWeeks internshipPeriodLabel targetDomains isPublished createdAt',
      })
      .lean();

    const courseIds = enrollments
      .map((e) => e.courseId as unknown as { _id: mongoose.Types.ObjectId; isPublished?: boolean } | null)
      .filter((c): c is { _id: mongoose.Types.ObjectId; isPublished?: boolean } => Boolean(c && c.isPublished))
      .map((c) => c._id);

    const [progressDocs, studentLessonStats] = await Promise.all([
      Progress.find({
        internId: intern._id,
        courseId: { $in: courseIds },
      })
        .select('courseId progressPercentage averageQuizScore completedLessonIds bookmarkedLessonIds')
        .lean(),
      Lesson.aggregate([
        { $match: { courseId: { $in: courseIds }, isPublished: true } },
        {
          $group: {
            _id: '$courseId',
            totalLessonsCount: { $sum: 1 },
            videoLessonsCount: {
              $sum: {
                $cond: [
                  { $gt: [{ $strLenCP: { $ifNull: ['$videoUrl', ''] } }, 0] },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),
    ]);
    const progMap = new Map(progressDocs.map((p) => [String(p.courseId), p]));
    const statsMap = new Map(studentLessonStats.map((s) => [String(s._id), s]));

    const result = enrollments
      .filter((e) => {
        const c = e.courseId as unknown as { isPublished?: boolean } | null;
        return Boolean(c && c.isPublished);
      })
      .map((e) => {
        const c = e.courseId as unknown as Record<string, unknown> & { _id: mongoose.Types.ObjectId };
        const prog = progMap.get(String(c._id));
        const stats = statsMap.get(String(c._id));
        return {
          ...c,
          enrollmentStatus: e.status,
          progressPercentage: prog?.progressPercentage ?? 0,
          averageQuizScore: prog?.averageQuizScore ?? 0,
          completedLessonsCount: prog?.completedLessonIds.length ?? 0,
          totalLessonsCount: stats?.totalLessonsCount ?? 0,
          videoLessonsCount: stats?.videoLessonsCount ?? 0,
          bookmarkedLessonsCount: prog?.bookmarkedLessonIds?.length ?? 0,
        };
      });

    res.json({ success: true, data: result });
    return;
  }

  const filter: Record<string, unknown> = {};
  if (category) filter.category = category;
  if (publishedOnly === 'true') filter.isPublished = true;
  if (search?.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ title: regex }, { code: regex }, { category: regex }];
  }

  const courses = await Course.find(filter)
    .select(
      'title code category description level estimatedHours durationWeeks internshipPeriodLabel targetDomains autoAssignOnInternCreate isPublished publishedAt createdAt taskBlueprints._id'
    )
    .sort({ createdAt: -1 })
    .lean();
  const courseIds = courses.map((c) => c._id);
  const [moduleCounts, lessonStats, enrollmentCounts] = await Promise.all([
    Module.aggregate([
      { $match: { courseId: { $in: courseIds } } },
      { $group: { _id: '$courseId', count: { $sum: 1 } } },
    ]),
    Lesson.aggregate([
      { $match: { courseId: { $in: courseIds } } },
      {
        $group: {
          _id: '$courseId',
          count: { $sum: 1 },
          quizQuestionsCount: {
            $sum: { $size: { $ifNull: ['$quiz.questions', []] } },
          },
        },
      },
    ]),
    Enrollment.aggregate([
      { $match: { courseId: { $in: courseIds }, status: { $ne: 'Dropped' } } },
      { $group: { _id: '$courseId', count: { $sum: 1 } } },
    ]),
  ]);

  const modMap = new Map(moduleCounts.map((m) => [String(m._id), m.count]));
  const lesMap = new Map(lessonStats.map((l) => [String(l._id), l]));
  const enrMap = new Map(enrollmentCounts.map((e) => [String(e._id), e.count]));

  const enriched = courses.map((c) => {
    const ls = lesMap.get(String(c._id));
    return {
      ...c,
      moduleCount: modMap.get(String(c._id)) || 0,
      lessonCount: ls?.count || 0,
      quizQuestionCount: ls?.quizQuestionsCount || 0,
      taskCount: (c.taskBlueprints || []).length,
      enrolledCount: enrMap.get(String(c._id)) || 0,
    };
  });

  res.json({ success: true, data: enriched });
});

export const createCourse = asyncHandler(async (req: Request, res: Response) => {
  const {
    title,
    code,
    category,
    description,
    objectives,
    level,
    estimatedHours,
    durationWeeks,
    internshipPeriodLabel,
    targetDomains,
    autoAssignOnInternCreate,
    taskBlueprints,
    isPublished,
  } = req.body;

  const weeks =
    durationWeeks !== undefined
      ? Number(durationWeeks)
      : (parseDurationWeeks(internshipPeriodLabel) ?? 16);
  if (!Number.isFinite(weeks) || weeks < 1 || weeks > 16) {
    throw new AppError(400, 'Course duration must be up to 16 weeks (1–16 weeks).', 'INVALID_DURATION');
  }
  const course = await Course.create({
    title,
    code: String(code).toUpperCase(),
    category,
    description,
    objectives: Array.isArray(objectives) ? objectives : [],
    level: level || 'Beginner',
    estimatedHours: Number(estimatedHours) || 10,
    durationWeeks: Math.round(weeks),
    internshipPeriodLabel: internshipPeriodLabel || (Math.round(weeks) === 16 ? 'Up to 16 Weeks' : `${Math.round(weeks)} Weeks`),
    targetDomains: Array.isArray(targetDomains) && targetDomains.length > 0 ? targetDomains : [category],
    autoAssignOnInternCreate: Boolean(autoAssignOnInternCreate),
    taskBlueprints: Array.isArray(taskBlueprints) ? taskBlueprints : [],
    isPublished: Boolean(isPublished),
    publishedAt: isPublished ? new Date() : undefined,
    createdBy: req.user!._id,
  });

  await recordAuditLog({
    req,
    action: 'COURSE_CREATED',
    resourceType: 'Course',
    resourceId: course._id,
    details: { code: course.code, title: course.title },
  });

  res.status(201).json({ success: true, data: course });
});

export const updateCourse = asyncHandler(async (req: Request, res: Response) => {
  const courseId = ensureValidObjectId(req.params.id, 'courseId');
  const payload = { ...req.body };
  if (payload.durationWeeks !== undefined || payload.internshipPeriodLabel !== undefined) {
    const updatedWeeks =
      payload.durationWeeks !== undefined
        ? Number(payload.durationWeeks)
        : parseDurationWeeks(payload.internshipPeriodLabel);
    if (
      updatedWeeks !== null &&
      (!Number.isFinite(updatedWeeks) || updatedWeeks < 1 || updatedWeeks > 16)
    ) {
      throw new AppError(400, 'Course duration must be up to 16 weeks (1–16 weeks).', 'INVALID_DURATION');
    }
    if (updatedWeeks !== null) {
      payload.durationWeeks = Math.round(updatedWeeks);
    }
  }
  if (payload.isPublished === true) {
    payload.publishedAt = new Date();
  }
  const course = await Course.findByIdAndUpdate(courseId, payload, {
    new: true,
    runValidators: true,
  });
  if (!course) throw new AppError(404, 'Course not found', 'NOT_FOUND');

  await recordAuditLog({
    req,
    action: 'COURSE_UPDATED',
    resourceType: 'Course',
    resourceId: course._id,
  });

  res.json({ success: true, data: course });
});

export const getCourseDetail = asyncHandler(async (req: Request, res: Response) => {
  const courseId = ensureValidObjectId(req.params.id, 'courseId');
  const isStudent = req.user!.role === 'STUDENT';
  const intern = req.internProfile;
  if (isStudent && !intern) {
    throw new AppError(404, 'Intern profile not found', 'NOT_FOUND');
  }

  const [course, enrolled, progressDoc, modules, lessons, enrolledCount, assignedList] = await Promise.all([
    Course.findById(courseId).lean(),
    isStudent
      ? Enrollment.exists({
          internId: intern!._id,
          courseId,
          status: { $ne: 'Dropped' },
        })
      : Promise.resolve(true),
    isStudent ? Progress.findOne({ internId: intern!._id, courseId }).lean() : Promise.resolve(null),
    Module.find({ courseId }).sort({ orderIndex: 1 }).lean(),
    Lesson.find({
      courseId,
      ...(isStudent ? { isPublished: true } : {}),
    })
      .sort({ orderIndex: 1 })
      .lean(),
    Enrollment.countDocuments({ courseId, status: { $ne: 'Dropped' } }),
    isStudent
      ? Assignment.find({
          courseId,
          isActive: true,
          $or: [
            { assignedInternIds: intern!._id },
            ...(intern!.batchId ? [{ assignmentScope: 'BATCH', batchId: intern!.batchId }] : []),
          ],
        })
          .sort({ deadline: 1 })
          .lean()
      : Assignment.find({ courseId, isActive: true }).sort({ deadline: 1 }).limit(50).lean(),
  ]);

  if (!course) throw new AppError(404, 'Course not found', 'NOT_FOUND');
  if (isStudent && (!enrolled || !course.isPublished)) {
    throw new AppError(403, 'You are not enrolled in this course', 'FORBIDDEN');
  }

  let courseAssignments: unknown[] = assignedList;
  if (isStudent && assignedList.length > 0) {
    const subs = await Submission.find({
      internId: intern!._id,
      assignmentId: { $in: assignedList.map((a) => a._id) },
    })
      .select('assignmentId status submittedAt linkUrl')
      .lean();
    const subMap = new Map(subs.map((s) => [String(s.assignmentId), s]));
    courseAssignments = assignedList.map((a) => {
      const sub = subMap.get(String(a._id)) || null;
      const effectiveStatus = sub
        ? sub.status
        : new Date(a.deadline) < new Date()
          ? 'Overdue'
          : 'Assigned';
      return { ...a, effectiveStatus, mySubmission: sub };
    });
  }

  const progress = progressDoc;

  // Strip correct quiz answers for students before submission
  const sanitizedLessons = lessons.map((obj) => {
    if (isStudent && obj.quiz?.questions) {
      return {
        ...obj,
        quiz: {
          ...obj.quiz,
          questions: obj.quiz.questions.map((q) => ({
            question: q.question,
            options: q.options,
            correctOptionIndex: -1,
          })),
        },
      };
    }
    return obj;
  });

  const structuredModules = modules.map((m) => ({
    ...m.toObject(),
    lessons: sanitizedLessons.filter((l) => String(l.moduleId) === String(m._id)),
  }));

  res.json({
    success: true,
    data: {
      course,
      modules: structuredModules,
      progress,
      assignments: courseAssignments,
      enrolledCount,
    },
  });
});

export const createModule = asyncHandler(async (req: Request, res: Response) => {
  const courseId = ensureValidObjectId(req.params.id, 'courseId');
  const course = await Course.findById(courseId);
  if (!course) throw new AppError(404, 'Course not found', 'NOT_FOUND');

  const count = await Module.countDocuments({ courseId });
  const mod = await Module.create({
    courseId,
    title: req.body.title,
    description: req.body.description || '',
    weekLabel: req.body.weekLabel || '',
    outcomes: Array.isArray(req.body.outcomes) ? req.body.outcomes : [],
    orderIndex: req.body.orderIndex ?? count,
  });

  res.status(201).json({ success: true, data: mod });
});

export const updateModule = asyncHandler(async (req: Request, res: Response) => {
  const courseId = ensureValidObjectId(req.params.id, 'courseId');
  const moduleId = ensureValidObjectId(req.params.moduleId, 'moduleId');
  const mod = await Module.findOneAndUpdate(
    { _id: moduleId, courseId },
    {
      ...(req.body.title !== undefined ? { title: req.body.title } : {}),
      ...(req.body.description !== undefined ? { description: req.body.description } : {}),
      ...(req.body.weekLabel !== undefined ? { weekLabel: req.body.weekLabel } : {}),
      ...(Array.isArray(req.body.outcomes) ? { outcomes: req.body.outcomes } : {}),
      ...(req.body.orderIndex !== undefined ? { orderIndex: req.body.orderIndex } : {}),
    },
    { new: true, runValidators: true }
  );
  if (!mod) throw new AppError(404, 'Module not found', 'NOT_FOUND');
  res.json({ success: true, data: mod });
});

export const deleteModule = asyncHandler(async (req: Request, res: Response) => {
  const courseId = ensureValidObjectId(req.params.id, 'courseId');
  const moduleId = ensureValidObjectId(req.params.moduleId, 'moduleId');
  const mod = await Module.findOneAndDelete({ _id: moduleId, courseId });
  if (!mod) throw new AppError(404, 'Module not found', 'NOT_FOUND');

  await Lesson.deleteMany({ moduleId, courseId });
  const enrollments = await Enrollment.find({ courseId, status: { $ne: 'Dropped' } });
  await Promise.all(enrollments.map((e) => recalculateCourseProgress(e.internId, courseId)));
  res.json({ success: true, message: 'Module deleted' });
});

export const createLesson = asyncHandler(async (req: Request, res: Response) => {
  const courseId = ensureValidObjectId(req.params.id, 'courseId');
  const moduleId = ensureValidObjectId(req.body.moduleId, 'moduleId');

  const mod = await Module.findOne({ _id: moduleId, courseId });
  if (!mod) throw new AppError(404, 'Module not found in this course', 'NOT_FOUND');

  const count = await Lesson.countDocuments({ moduleId });
  const lesson = await Lesson.create({
    courseId,
    moduleId,
    title: req.body.title,
    summary: req.body.summary || '',
    plainEnglishSummary: req.body.plainEnglishSummary || '',
    keyTakeaways: Array.isArray(req.body.keyTakeaways)
      ? req.body.keyTakeaways.map((t: unknown) => String(t).trim()).filter(Boolean)
      : [],
    codeExample: req.body.codeExample || undefined,
    practiceTask: req.body.practiceTask || '',
    content: req.body.content || '',
    videoUrl: req.body.videoUrl || '',
    durationMinutes: Number(req.body.durationMinutes) || 15,
    orderIndex: req.body.orderIndex ?? count,
    resources: Array.isArray(req.body.resources) ? req.body.resources : [],
    notesDocumentId: req.body.notesDocumentId
      ? ensureValidObjectId(req.body.notesDocumentId, 'notesDocumentId')
      : undefined,
    quiz: req.body.quiz || { passingScore: 70, questions: [] },
    isPublished: req.body.isPublished ?? true,
  });

  // Recalculate progress for all enrolled interns since total lesson count changed
  const enrollments = await Enrollment.find({ courseId, status: { $ne: 'Dropped' } });
  await Promise.all(enrollments.map((e) => recalculateCourseProgress(e.internId, courseId)));

  if (lesson.isPublished && enrollments.length > 0) {
    const interns = await Intern.find({
      _id: { $in: enrollments.map((e) => e.internId) },
    }).select('userId');
    await createBulkNotifications(
      interns.map((i) => i.userId),
      {
        type: 'LESSON_PUBLISHED',
        title: 'New Lesson Published',
        message: `A new lesson "${lesson.title}" has been added to your assigned course.`,
        link: `/student/courses/${courseId}`,
      }
    );
  }

  res.status(201).json({ success: true, data: lesson });
});

export const updateLesson = asyncHandler(async (req: Request, res: Response) => {
  const courseId = ensureValidObjectId(req.params.id, 'courseId');
  const lessonId = ensureValidObjectId(req.params.lessonId, 'lessonId');
  const lesson = await Lesson.findOneAndUpdate(
    { _id: lessonId, courseId },
    req.body,
    { new: true, runValidators: true }
  );
  if (!lesson) throw new AppError(404, 'Lesson not found', 'NOT_FOUND');

  const enrollments = await Enrollment.find({ courseId, status: { $ne: 'Dropped' } });
  await Promise.all(enrollments.map((e) => recalculateCourseProgress(e.internId, courseId)));
  res.json({ success: true, data: lesson });
});

export const deleteLesson = asyncHandler(async (req: Request, res: Response) => {
  const courseId = ensureValidObjectId(req.params.id, 'courseId');
  const lessonId = ensureValidObjectId(req.params.lessonId, 'lessonId');
  const lesson = await Lesson.findOneAndDelete({ _id: lessonId, courseId });
  if (!lesson) throw new AppError(404, 'Lesson not found', 'NOT_FOUND');

  const enrollments = await Enrollment.find({ courseId, status: { $ne: 'Dropped' } });
  await Promise.all(enrollments.map((e) => recalculateCourseProgress(e.internId, courseId)));
  res.json({ success: true, message: 'Lesson deleted' });
});

export const addTaskBlueprint = asyncHandler(async (req: Request, res: Response) => {
  const courseId = ensureValidObjectId(req.params.id, 'courseId');
  const course = await Course.findById(courseId);
  if (!course) throw new AppError(404, 'Course not found', 'NOT_FOUND');

  const {
    title,
    weekLabel,
    description,
    instructions,
    priority,
    maxMarks,
    evaluationCriteria,
    dueOffsetPercent,
    syncToEnrolled,
  } = req.body;

  course.taskBlueprints.push({
    title,
    weekLabel: weekLabel || 'Project Milestone',
    description,
    instructions: instructions || '',
    priority: priority || 'High',
    maxMarks: Number(maxMarks) || 100,
    evaluationCriteria: Array.isArray(evaluationCriteria) ? evaluationCriteria : [],
    dueOffsetPercent: Number(dueOffsetPercent) || 50,
  });
  await course.save();

  let tasksSynced = 0;
  if (syncToEnrolled) {
    const enrollments = await Enrollment.find({ courseId, status: { $ne: 'Dropped' } });
    const interns = await Intern.find({
      _id: { $in: enrollments.map((e) => e.internId) },
    }).select('_id userId startDate endDate');
    for (const intern of interns) {
      tasksSynced += await syncCourseTasksForIntern(course, intern, req.user!._id);
    }
  }

  res.status(201).json({ success: true, data: { course, tasksSynced } });
});

export const deleteTaskBlueprint = asyncHandler(async (req: Request, res: Response) => {
  const courseId = ensureValidObjectId(req.params.id, 'courseId');
  const taskId = ensureValidObjectId(req.params.taskId, 'taskId');
  const course = await Course.findByIdAndUpdate(
    courseId,
    { $pull: { taskBlueprints: { _id: taskId } } },
    { new: true }
  );
  if (!course) throw new AppError(404, 'Course not found', 'NOT_FOUND');
  res.json({ success: true, data: course });
});

export const syncCourseTasksToEnrolled = asyncHandler(async (req: Request, res: Response) => {
  const courseId = ensureValidObjectId(req.params.id, 'courseId');
  const course = await Course.findById(courseId);
  if (!course) throw new AppError(404, 'Course not found', 'NOT_FOUND');

  const enrollments = await Enrollment.find({ courseId, status: { $ne: 'Dropped' } });
  const interns = await Intern.find({
    _id: { $in: enrollments.map((e) => e.internId) },
  }).select('_id userId startDate endDate');

  let tasksCreated = 0;
  for (const intern of interns) {
    tasksCreated += await syncCourseTasksForIntern(course, intern, req.user!._id);
  }

  res.json({ success: true, data: { enrolledCount: interns.length, tasksCreated } });
});

export const assignCourse = asyncHandler(async (req: Request, res: Response) => {
  const courseId = ensureValidObjectId(req.params.id, 'courseId');
  const course = await Course.findById(courseId);
  if (!course) throw new AppError(404, 'Course not found', 'NOT_FOUND');

  const {
    internIds = [],
    batchId,
    internshipPeriod,
    matchTrackOnly = false,
    syncTasks = true,
  } = req.body as {
    internIds?: string[];
    batchId?: string;
    internshipPeriod?: string;
    matchTrackOnly?: boolean;
    syncTasks?: boolean;
  };

  let targetInternIds: mongoose.Types.ObjectId[] = internIds.map((id) =>
    ensureValidObjectId(id, 'internId')
  );

  if (batchId) {
    const bId = ensureValidObjectId(batchId, 'batchId');
    const batchInterns = await Intern.find({ batchId: bId }).select('_id');
    targetInternIds = targetInternIds.concat(batchInterns.map((i) => i._id));
  }

  if (internshipPeriod || matchTrackOnly) {
    const activeInterns = await Intern.find({
      status: { $nin: ['Withdrawn', 'Completed'] },
    }).select('_id durationLabel technologyDomain internshipRole');
    const targetWeeks =
      internshipPeriod && internshipPeriod !== 'ALL'
        ? parseDurationWeeks(internshipPeriod)
        : null;

    const matched = activeInterns.filter((intern) => {
      if (targetWeeks !== null) {
        const internWeeks = parseDurationWeeks(intern.durationLabel);
        if (internWeeks !== targetWeeks && intern.durationLabel !== internshipPeriod) {
          return false;
        }
      }
      if (matchTrackOnly) {
        return (
          doesCourseMatchDomain(course, intern.technologyDomain) ||
          doesCourseMatchDomain(course, intern.internshipRole)
        );
      }
      return true;
    });

    targetInternIds = targetInternIds.concat(matched.map((i) => i._id));
  }

  const uniqueInternIds = Array.from(new Set(targetInternIds.map((id) => String(id)))).map(
    (id) => new mongoose.Types.ObjectId(id)
  );

  if (uniqueInternIds.length === 0) {
    throw new AppError(
      400,
      'No matching interns found for the selected batch, internship period, or selection.',
      'NO_TARGETS'
    );
  }

  const result = await enrollInternsInCourse({
    course,
    internIds: uniqueInternIds,
    assignedByUserId: req.user!._id,
    batchId: batchId ? ensureValidObjectId(batchId, 'batchId') : undefined,
    syncTasks,
  });

  await recordAuditLog({
    req,
    action: 'COURSE_ASSIGNED',
    resourceType: 'Course',
    resourceId: course._id,
    details: {
      enrolledCount: result.enrolledCount,
      tasksCreated: result.tasksCreated,
      batchId,
      internshipPeriod,
      matchTrackOnly,
    },
  });

  res.json({ success: true, data: result });
});

export const completeLesson = asyncHandler(async (req: Request, res: Response) => {
  const intern = req.internProfile;
  if (!intern) throw new AppError(403, 'Student intern profile required', 'FORBIDDEN');

  const courseId = ensureValidObjectId(req.params.id, 'courseId');
  const lessonId = ensureValidObjectId(req.params.lessonId, 'lessonId');

  const enrolled = await Enrollment.exists({
    internId: intern._id,
    courseId,
    status: { $ne: 'Dropped' },
  });
  if (!enrolled) throw new AppError(403, 'Not enrolled in this course', 'FORBIDDEN');

  const lesson = await Lesson.findOne({ _id: lessonId, courseId });
  if (!lesson) throw new AppError(404, 'Lesson not found in course', 'NOT_FOUND');

  let progress = await Progress.findOne({ internId: intern._id, courseId });
  if (!progress) {
    progress = await Progress.create({ internId: intern._id, courseId });
  }

  if (!progress.completedLessonIds.some((id) => String(id) === String(lessonId))) {
    progress.completedLessonIds.push(lessonId);
    await progress.save();
  }

  await recalculateCourseProgress(intern._id, courseId);
  const updated = await Progress.findOne({ internId: intern._id, courseId });

  res.json({ success: true, data: updated });
});

export const submitLessonQuiz = asyncHandler(async (req: Request, res: Response) => {
  const intern = req.internProfile;
  if (!intern) throw new AppError(403, 'Student intern profile required', 'FORBIDDEN');

  const courseId = ensureValidObjectId(req.params.id, 'courseId');
  const lessonId = ensureValidObjectId(req.params.lessonId, 'lessonId');
  const { answers } = req.body as { answers: number[] };

  const enrolled = await Enrollment.exists({
    internId: intern._id,
    courseId,
    status: { $ne: 'Dropped' },
  });
  if (!enrolled) throw new AppError(403, 'Not enrolled in this course', 'FORBIDDEN');

  const lesson = await Lesson.findOne({ _id: lessonId, courseId });
  if (!lesson || !lesson.quiz?.questions?.length) {
    throw new AppError(404, 'Quiz not found for this lesson', 'NOT_FOUND');
  }

  const totalQuestions = lesson.quiz.questions.length;
  let correctCount = 0;
  const questionResults = lesson.quiz.questions.map((q, idx) => {
    const isCorrect = answers[idx] === q.correctOptionIndex;
    if (isCorrect) correctCount += 1;
    return {
      questionIndex: idx,
      selectedOptionIndex: answers[idx] ?? -1,
      correctOptionIndex: q.correctOptionIndex,
      isCorrect,
      explanation: q.explanation || '',
    };
  });

  const score = Math.round((correctCount / totalQuestions) * 100);
  const passed = score >= (lesson.quiz.passingScore ?? 70);

  let progress = await Progress.findOne({ internId: intern._id, courseId });
  if (!progress) {
    progress = await Progress.create({ internId: intern._id, courseId });
  }

  progress.quizAttempts.push({
    lessonId,
    score,
    totalQuestions,
    correctCount,
    passed,
    attemptedAt: new Date(),
  });

  if (passed && !progress.completedLessonIds.some((id) => String(id) === String(lessonId))) {
    progress.completedLessonIds.push(lessonId);
  }

  await progress.save();
  await recalculateCourseProgress(intern._id, courseId);
  const updated = await Progress.findOne({ internId: intern._id, courseId });

  res.json({
    success: true,
    data: {
      score,
      correctCount,
      totalQuestions,
      passed,
      questionResults,
      progress: updated,
    },
  });
});

export const toggleLessonBookmark = asyncHandler(async (req: Request, res: Response) => {
  const intern = req.internProfile;
  if (!intern) throw new AppError(403, 'Student intern profile required', 'FORBIDDEN');

  const courseId = ensureValidObjectId(req.params.id, 'courseId');
  const lessonId = ensureValidObjectId(req.params.lessonId, 'lessonId');

  const enrolled = await Enrollment.exists({
    internId: intern._id,
    courseId,
    status: { $ne: 'Dropped' },
  });
  if (!enrolled) throw new AppError(403, 'Not enrolled in this course', 'FORBIDDEN');

  const lesson = await Lesson.findOne({ _id: lessonId, courseId });
  if (!lesson) throw new AppError(404, 'Lesson not found in course', 'NOT_FOUND');

  let progress = await Progress.findOne({ internId: intern._id, courseId });
  if (!progress) {
    progress = await Progress.create({ internId: intern._id, courseId });
  }

  const idx = progress.bookmarkedLessonIds.findIndex((id) => String(id) === String(lessonId));
  if (idx >= 0) {
    progress.bookmarkedLessonIds.splice(idx, 1);
  } else {
    progress.bookmarkedLessonIds.push(lessonId);
  }
  progress.lastActivityAt = new Date();
  await progress.save();

  res.json({ success: true, data: progress });
});

export const saveLessonNotes = asyncHandler(async (req: Request, res: Response) => {
  const intern = req.internProfile;
  if (!intern) throw new AppError(403, 'Student intern profile required', 'FORBIDDEN');

  const courseId = ensureValidObjectId(req.params.id, 'courseId');
  const lessonId = ensureValidObjectId(req.params.lessonId, 'lessonId');
  const note = String(req.body.note ?? '').slice(0, 4000);

  const enrolled = await Enrollment.exists({
    internId: intern._id,
    courseId,
    status: { $ne: 'Dropped' },
  });
  if (!enrolled) throw new AppError(403, 'Not enrolled in this course', 'FORBIDDEN');

  const lesson = await Lesson.findOne({ _id: lessonId, courseId });
  if (!lesson) throw new AppError(404, 'Lesson not found in course', 'NOT_FOUND');

  let progress = await Progress.findOne({ internId: intern._id, courseId });
  if (!progress) {
    progress = await Progress.create({ internId: intern._id, courseId });
  }

  const existing = progress.lessonNotes.find((n) => String(n.lessonId) === String(lessonId));
  if (existing) {
    existing.note = note;
    existing.updatedAt = new Date();
  } else {
    progress.lessonNotes.push({ lessonId, note, updatedAt: new Date() });
  }
  progress.lastActivityAt = new Date();
  await progress.save();

  res.json({ success: true, data: progress });
});
