import mongoose from 'mongoose';
import { Enrollment } from '../models/Enrollment';
import { Progress } from '../models/Progress';
import { Lesson } from '../models/Lesson';
import { Module } from '../models/Module';
import { Assignment } from '../models/Assignment';
import { Submission } from '../models/Submission';
import { Evaluation } from '../models/Evaluation';
import { Setting } from '../models/Setting';
import { Intern } from '../models/Intern';

export interface InternComputedMetrics {
  learning: {
    assignedCourses: number;
    completedCourses: number;
    completedModules: number;
    completedLessons: number;
    totalLessons: number;
    courseProgressPercentage: number;
    averageQuizScore: number;
  };
  assignments: {
    totalAssignments: number;
    completedAssignments: number;
    pendingAssignments: number;
    overdueAssignments: number;
    submittedAssignments: number;
    approvedAssignments: number;
    revisionRequiredCount: number;
    averageMarksPercentage: number;
  };
  overallCompletionPercentage: number;
  certificateEligibility: {
    eligible: boolean;
    reasons: string[];
    completionApproved: boolean;
  };
}

export async function computeInternMetrics(
  internId: mongoose.Types.ObjectId | string
): Promise<InternComputedMetrics> {
  const internObjId = new mongoose.Types.ObjectId(String(internId));
  const [intern, settings, enrollments] = await Promise.all([
    Intern.findById(internObjId).select('batchId status completionApproved').lean(),
    Setting.findOne({ key: 'platform' })
      .select('minCourseCompletionForCertificate minApprovedAssignmentsForCertificate')
      .lean(),
    Enrollment.find({ internId: internObjId, status: { $ne: 'Dropped' } })
      .select('courseId')
      .lean(),
  ]);

  const minCoursePct = settings?.minCourseCompletionForCertificate ?? 80;
  const minApprovedAssignments = settings?.minApprovedAssignmentsForCertificate ?? 1;

  // Assignment filter depends only on intern.batchId
  const assignmentQuery: Record<string, unknown> = {
    isActive: true,
    $or: [{ assignedInternIds: internObjId }],
  };
  if (intern?.batchId) {
    (assignmentQuery.$or as unknown[]).push({
      assignmentScope: 'BATCH',
      batchId: intern.batchId,
    });
  }

  const courseIds = enrollments.map((e) => e.courseId);
  const [progressRecords, totalLessonsCount, assignments] = await Promise.all([
    Progress.find({ internId: internObjId, courseId: { $in: courseIds } })
      .select('completedLessonIds completedModuleIds progressPercentage quizAttempts')
      .lean(),
    courseIds.length > 0 ? Lesson.countDocuments({ courseId: { $in: courseIds }, isPublished: true }) : 0,
    Assignment.find(assignmentQuery).select('_id deadline').lean(),
  ]);

  let completedLessons = 0;
  let completedModules = 0;
  let completedCourses = 0;
  let quizScoreSum = 0;
  let quizCount = 0;

  for (const p of progressRecords) {
    completedLessons += p.completedLessonIds.length;
    completedModules += p.completedModuleIds.length;
    if (p.progressPercentage >= 100) completedCourses += 1;
    for (const attempt of p.quizAttempts) {
      quizScoreSum += attempt.score;
      quizCount += 1;
    }
  }

  const courseProgressPercentage =
    totalLessonsCount > 0 ? Math.min(100, Math.round((completedLessons / totalLessonsCount) * 100)) : 0;
  const averageQuizScore = quizCount > 0 ? Math.round(quizScoreSum / quizCount) : 0;

  const assignmentIds = assignments.map((a) => a._id);
  const [submissions, evaluations] =
    assignmentIds.length > 0
      ? await Promise.all([
          Submission.find({
            internId: internObjId,
            assignmentId: { $in: assignmentIds },
          })
            .select('assignmentId status')
            .lean(),
          Evaluation.find({
            internId: internObjId,
            assignmentId: { $in: assignmentIds },
          })
            .select('marks maxMarks')
            .lean(),
        ])
      : [[], []];

  const subByAssignment = new Map<string, (typeof submissions)[number]>();
  for (const s of submissions) {
    subByAssignment.set(String(s.assignmentId), s);
  }

  const now = new Date();
  let submittedAssignments = 0;
  let approvedAssignments = 0;
  let revisionRequiredCount = 0;
  let overdueAssignments = 0;
  let pendingAssignments = 0;

  for (const a of assignments) {
    const sub = subByAssignment.get(String(a._id));
    if (!sub) {
      if (new Date(a.deadline) < now) {
        overdueAssignments += 1;
      } else {
        pendingAssignments += 1;
      }
    } else {
      submittedAssignments += 1;
      if (sub.status === 'Approved') {
        approvedAssignments += 1;
      } else if (sub.status === 'Revision Required') {
        revisionRequiredCount += 1;
        pendingAssignments += 1;
      } else if (sub.status === 'Rejected') {
        pendingAssignments += 1;
      }
    }
  }

  let marksPctSum = 0;
  for (const ev of evaluations) {
    if (ev.maxMarks > 0) {
      marksPctSum += (ev.marks / ev.maxMarks) * 100;
    }
  }
  const averageMarksPercentage =
    evaluations.length > 0 ? Math.round(marksPctSum / evaluations.length) : 0;

  const assignmentCompletionPct =
    assignments.length > 0 ? Math.round((approvedAssignments / assignments.length) * 100) : 0;

  // Overall internship completion combines course progress & assignment completion
  const activeComponents: number[] = [];
  if (assignments.length > 0) activeComponents.push(assignmentCompletionPct);
  if (totalLessonsCount > 0) activeComponents.push(courseProgressPercentage);
  const overallCompletionPercentage =
    activeComponents.length > 0
      ? Math.round(activeComponents.reduce((acc, v) => acc + v, 0) / activeComponents.length)
      : 0;

  // Certificate eligibility checks
  const reasons: string[] = [];
  if (!intern) {
    reasons.push('Intern profile not found');
  } else {
    if (enrollments.length > 0 && courseProgressPercentage < minCoursePct) {
      reasons.push(`Course progress is ${courseProgressPercentage}% (minimum ${minCoursePct}% required)`);
    }
    if (approvedAssignments < minApprovedAssignments) {
      reasons.push(
        `Approved assignments: ${approvedAssignments} (minimum ${minApprovedAssignments} required)`
      );
    }
    if (!intern.completionApproved) {
      reasons.push('Administrator completion approval is pending');
    }
  }

  return {
    learning: {
      assignedCourses: enrollments.length,
      completedCourses,
      completedModules,
      completedLessons,
      totalLessons: totalLessonsCount,
      courseProgressPercentage,
      averageQuizScore,
    },
    assignments: {
      totalAssignments: assignments.length,
      completedAssignments: approvedAssignments,
      pendingAssignments,
      overdueAssignments,
      submittedAssignments,
      approvedAssignments,
      revisionRequiredCount,
      averageMarksPercentage,
    },
    overallCompletionPercentage,
    certificateEligibility: {
      eligible: reasons.length === 0,
      reasons,
      completionApproved: Boolean(intern?.completionApproved),
    },
  };
}

export async function recalculateCourseProgress(
  internId: mongoose.Types.ObjectId | string,
  courseId: mongoose.Types.ObjectId | string
): Promise<void> {
  const internObjId = new mongoose.Types.ObjectId(String(internId));
  const courseObjId = new mongoose.Types.ObjectId(String(courseId));

  const [lessons, modules, progress] = await Promise.all([
    Lesson.find({ courseId: courseObjId, isPublished: true }).select('_id moduleId').lean(),
    Module.find({ courseId: courseObjId }).select('_id').lean(),
    Progress.findOne({ internId: internObjId, courseId: courseObjId }),
  ]);

  if (!progress) return;

  const validLessonIds = new Set(lessons.map((l) => String(l._id)));
  const completedSet = new Set(
    progress.completedLessonIds.map((id) => String(id)).filter((id) => validLessonIds.has(id))
  );

  // Determine completed modules
  const completedModuleIds: mongoose.Types.ObjectId[] = [];
  for (const mod of modules) {
    const modLessons = lessons.filter((l) => String(l.moduleId) === String(mod._id));
    if (modLessons.length > 0 && modLessons.every((l) => completedSet.has(String(l._id)))) {
      completedModuleIds.push(mod._id);
    }
  }

  const pct = lessons.length > 0 ? Math.round((completedSet.size / lessons.length) * 100) : 0;
  progress.completedModuleIds = completedModuleIds;
  progress.progressPercentage = Math.min(100, pct);
  progress.lastActivityAt = new Date();

  if (progress.quizAttempts.length > 0) {
    const avg =
      progress.quizAttempts.reduce((acc, a) => acc + a.score, 0) / progress.quizAttempts.length;
    progress.averageQuizScore = Math.round(avg);
  }

  if (progress.progressPercentage >= 100 && !progress.completedAt) {
    progress.completedAt = new Date();
    await Enrollment.updateOne(
      { internId: internObjId, courseId: courseObjId },
      { $set: { status: 'Completed', completedAt: new Date() } }
    );
  }

  await progress.save();
}
