import { Request, Response } from 'express';
import { Intern } from '../models/Intern';
import { Assignment } from '../models/Assignment';
import { Submission } from '../models/Submission';
import { Evaluation } from '../models/Evaluation';
import { Notification } from '../models/Notification';
import { Certificate } from '../models/Certificate';
import { Enrollment } from '../models/Enrollment';
import { Progress } from '../models/Progress';
import { DocumentRecord } from '../models/Document';
import { User } from '../models/User';
import { computeInternMetrics } from '../services/internMetrics.service';
import { AppError, asyncHandler } from '../utils/errors';

export const getStudentDashboard = asyncHandler(async (req: Request, res: Response) => {
  const internProfile = req.internProfile;
  if (!internProfile) {
    throw new AppError(404, 'Intern profile not found for this student account', 'NOT_FOUND');
  }

  const [
    intern,
    metrics,
    assignments,
    submissions,
    recentEvaluations,
    notifications,
    unreadCount,
    certificates,
    offerLetter,
    enrollments,
    progressDocs,
  ] = await Promise.all([
    Intern.findById(internProfile._id)
      .populate('programId', 'title code technologyDomain durationLabel')
      .populate('batchId', 'name code startDate endDate status')
      .populate({ path: 'mentorId', populate: { path: 'userId', select: 'name email' } })
      .lean(),
    computeInternMetrics(internProfile._id),
    Assignment.find({
      isActive: true,
      $or: [
        { assignedInternIds: internProfile._id },
        ...(internProfile.batchId
          ? [{ assignmentScope: 'BATCH', batchId: internProfile.batchId }]
          : []),
      ],
    })
      .sort({ deadline: 1 })
      .lean(),
    Submission.find({ internId: internProfile._id }).select('assignmentId status').lean(),
    Evaluation.find({ internId: internProfile._id })
      .populate('assignmentId', 'title maxMarks')
      .populate('evaluatorId', 'name')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Notification.find({ userId: req.user!._id }).sort({ createdAt: -1 }).limit(6).lean(),
    Notification.countDocuments({ userId: req.user!._id, isRead: false }),
    Certificate.find({ internId: internProfile._id }).sort({ issuedAt: -1 }).lean(),
    DocumentRecord.findOne({ ownerInternId: internProfile._id, category: 'Offer Letters' })
      .sort({ createdAt: -1 })
      .lean(),
    Enrollment.find({ internId: internProfile._id, status: { $ne: 'Dropped' } })
      .populate('courseId', 'title code category level isPublished')
      .lean(),
    Progress.find({ internId: internProfile._id })
      .select('courseId progressPercentage averageQuizScore')
      .lean(),
  ]);

  if (!intern) {
    throw new AppError(404, 'Intern profile not found for this student account', 'NOT_FOUND');
  }

  const subMap = new Map(submissions.map((s) => [String(s.assignmentId), s]));
  const now = new Date();
  const upcomingDeadlines = assignments
    .filter((a) => {
      const sub = subMap.get(String(a._id));
      return (!sub || sub.status === 'Revision Required') && new Date(a.deadline) >= now;
    })
    .slice(0, 5);

  const progMap = new Map(progressDocs.map((p) => [String(p.courseId), p]));

  const courseSummaries = enrollments
    .filter((e) => {
      const c = e.courseId as unknown as { isPublished?: boolean } | null;
      return Boolean(c && c.isPublished);
    })
    .map((e) => {
      const c = e.courseId as unknown as {
        _id: string;
        title: string;
        code: string;
        category: string;
        level: string;
      };
      const p = progMap.get(String(c._id));
      return {
        courseId: String(c._id),
        title: c.title,
        code: c.code,
        category: c.category,
        level: c.level,
        progressPercentage: p?.progressPercentage ?? 0,
        averageQuizScore: p?.averageQuizScore ?? 0,
      };
    });

  res.json({
    success: true,
    data: {
      intern,
      metrics,
      courseSummaries,
      upcomingDeadlines,
      recentFeedback: recentEvaluations,
      notifications,
      unreadNotificationCount: unreadCount,
      certificates,
      offerLetter,
    },
  });
});

export const updateStudentProfile = asyncHandler(async (req: Request, res: Response) => {
  const intern = req.internProfile;
  if (!intern) throw new AppError(404, 'Intern profile not found', 'NOT_FOUND');

  const { name, phone } = req.body as { name?: string; phone?: string };
  if (name && name.trim().length >= 2) {
    await User.updateOne({ _id: req.user!._id }, { $set: { name: name.trim() } });
  }
  let updatedIntern: unknown = intern;
  if (phone !== undefined) {
    updatedIntern = await Intern.findByIdAndUpdate(
      intern._id,
      { $set: { phone: phone.trim() } },
      { new: true }
    ).lean();
  }

  const updatedUser = await User.findById(req.user!._id).select('name email role isActive').lean();
  res.json({ success: true, data: { user: updatedUser, intern: updatedIntern } });
});
