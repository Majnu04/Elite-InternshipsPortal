import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Course } from '../models/Course';
import { Module } from '../models/Module';
import { Lesson } from '../models/Lesson';
import { Enrollment } from '../models/Enrollment';
import { Progress } from '../models/Progress';
import { Intern } from '../models/Intern';
import { recalculateCourseProgress } from '../services/internMetrics.service';
import { createBulkNotifications } from '../services/notification.service';
import { recordAuditLog } from '../services/audit.service';
import { AppError, asyncHandler, ensureValidObjectId } from '../utils/errors';

export const listCourses = asyncHandler(async (req: Request, res: Response) => {
  const { category, search, publishedOnly } = req.query as Record<string, string | undefined>;
  const role = req.user!.role;

  if (role === 'STUDENT') {
    const intern = req.internProfile;
    if (!intern) throw new AppError(404, 'Intern profile not found', 'NOT_FOUND');

    const enrollments = await Enrollment.find({
      internId: intern._id,
      status: { $ne: 'Dropped' },
    }).populate('courseId');

    const courseIds = enrollments
      .map((e) => e.courseId as unknown as { _id: mongoose.Types.ObjectId; isPublished?: boolean } | null)
      .filter((c): c is { _id: mongoose.Types.ObjectId; isPublished?: boolean } => Boolean(c && c.isPublished))
      .map((c) => c._id);

    const progressDocs = await Progress.find({
      internId: intern._id,
      courseId: { $in: courseIds },
    });
    const progMap = new Map(progressDocs.map((p) => [String(p.courseId), p]));

    const result = enrollments
      .filter((e) => {
        const c = e.courseId as unknown as { isPublished?: boolean } | null;
        return Boolean(c && c.isPublished);
      })
      .map((e) => {
        const c = e.courseId as unknown as { _id: mongoose.Types.ObjectId; toObject: () => Record<string, unknown> };
        const prog = progMap.get(String(c._id));
        return {
          ...c.toObject(),
          enrollmentStatus: e.status,
          progressPercentage: prog?.progressPercentage ?? 0,
          averageQuizScore: prog?.averageQuizScore ?? 0,
          completedLessonsCount: prog?.completedLessonIds.length ?? 0,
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

  const courses = await Course.find(filter).sort({ createdAt: -1 });
  const courseIds = courses.map((c) => c._id);
  const [moduleCounts, lessonCounts, enrollmentCounts] = await Promise.all([
    Module.aggregate([
      { $match: { courseId: { $in: courseIds } } },
      { $group: { _id: '$courseId', count: { $sum: 1 } } },
    ]),
    Lesson.aggregate([
      { $match: { courseId: { $in: courseIds } } },
      { $group: { _id: '$courseId', count: { $sum: 1 } } },
    ]),
    Enrollment.aggregate([
      { $match: { courseId: { $in: courseIds } } },
      { $group: { _id: '$courseId', count: { $sum: 1 } } },
    ]),
  ]);

  const modMap = new Map(moduleCounts.map((m) => [String(m._id), m.count]));
  const lesMap = new Map(lessonCounts.map((l) => [String(l._id), l.count]));
  const enrMap = new Map(enrollmentCounts.map((e) => [String(e._id), e.count]));

  const enriched = courses.map((c) => ({
    ...c.toObject(),
    moduleCount: modMap.get(String(c._id)) || 0,
    lessonCount: lesMap.get(String(c._id)) || 0,
    enrolledCount: enrMap.get(String(c._id)) || 0,
  }));

  res.json({ success: true, data: enriched });
});

export const createCourse = asyncHandler(async (req: Request, res: Response) => {
  const { title, code, category, description, objectives, level, estimatedHours, isPublished } =
    req.body;

  const course = await Course.create({
    title,
    code: String(code).toUpperCase(),
    category,
    description,
    objectives: Array.isArray(objectives) ? objectives : [],
    level: level || 'Beginner',
    estimatedHours: Number(estimatedHours) || 10,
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
  const course = await Course.findById(courseId);
  if (!course) throw new AppError(404, 'Course not found', 'NOT_FOUND');

  let progress = null;
  if (req.user!.role === 'STUDENT') {
    const intern = req.internProfile;
    if (!intern) throw new AppError(404, 'Intern profile not found', 'NOT_FOUND');
    const enrolled = await Enrollment.exists({
      internId: intern._id,
      courseId: course._id,
      status: { $ne: 'Dropped' },
    });
    if (!enrolled || !course.isPublished) {
      throw new AppError(403, 'You are not enrolled in this course', 'FORBIDDEN');
    }
    progress = await Progress.findOne({ internId: intern._id, courseId: course._id });
  }

  const [modules, lessons] = await Promise.all([
    Module.find({ courseId: course._id }).sort({ orderIndex: 1 }),
    Lesson.find({
      courseId: course._id,
      ...(req.user!.role === 'STUDENT' ? { isPublished: true } : {}),
    }).sort({ orderIndex: 1 }),
  ]);

  // Strip correct quiz answers for students before submission
  const sanitizedLessons = lessons.map((l) => {
    const obj = l.toObject();
    if (req.user!.role === 'STUDENT' && obj.quiz?.questions) {
      obj.quiz.questions = obj.quiz.questions.map((q) => ({
        question: q.question,
        options: q.options,
        correctOptionIndex: -1,
      }));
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
    orderIndex: req.body.orderIndex ?? count,
  });

  res.status(201).json({ success: true, data: mod });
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

export const assignCourse = asyncHandler(async (req: Request, res: Response) => {
  const courseId = ensureValidObjectId(req.params.id, 'courseId');
  const course = await Course.findById(courseId);
  if (!course) throw new AppError(404, 'Course not found', 'NOT_FOUND');

  const { internIds = [], batchId } = req.body as { internIds?: string[]; batchId?: string };
  let targetInternIds: mongoose.Types.ObjectId[] = internIds.map((id) =>
    ensureValidObjectId(id, 'internId')
  );

  if (batchId) {
    const bId = ensureValidObjectId(batchId, 'batchId');
    const batchInterns = await Intern.find({ batchId: bId }).select('_id');
    targetInternIds = targetInternIds.concat(batchInterns.map((i) => i._id));
  }

  const uniqueInternIds = Array.from(new Set(targetInternIds.map((id) => String(id)))).map(
    (id) => new mongoose.Types.ObjectId(id)
  );

  if (uniqueInternIds.length === 0) {
    throw new AppError(400, 'Select at least one intern or batch to assign', 'NO_TARGETS');
  }

  const createdEnrollments = [];
  for (const iid of uniqueInternIds) {
    const enrollment = await Enrollment.findOneAndUpdate(
      { internId: iid, courseId },
      {
        internId: iid,
        courseId,
        batchId: batchId ? ensureValidObjectId(batchId, 'batchId') : undefined,
        assignedBy: req.user!._id,
        status: 'Active',
      },
      { upsert: true, new: true }
    );
    await Progress.findOneAndUpdate(
      { internId: iid, courseId },
      { $setOnInsert: { internId: iid, courseId } },
      { upsert: true }
    );
    await recalculateCourseProgress(iid, courseId);
    createdEnrollments.push(enrollment);
  }

  const interns = await Intern.find({ _id: { $in: uniqueInternIds } }).select('userId');
  await createBulkNotifications(
    interns.map((i) => i.userId),
    {
      type: 'COURSE_ASSIGNED',
      title: 'New Course Assigned',
      message: `You have been enrolled in "${course.title}" (${course.code}).`,
      link: `/student/courses/${course._id}`,
      metadata: { courseId: String(course._id) },
    }
  );

  await recordAuditLog({
    req,
    action: 'COURSE_ASSIGNED',
    resourceType: 'Course',
    resourceId: course._id,
    details: { assignedCount: uniqueInternIds.length, batchId },
  });

  res.json({ success: true, data: { enrolledCount: createdEnrollments.length } });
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
  lesson.quiz.questions.forEach((q, idx) => {
    if (answers[idx] === q.correctOptionIndex) {
      correctCount += 1;
    }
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
      progress: updated,
    },
  });
});
