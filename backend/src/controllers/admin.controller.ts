import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { User } from '../models/User';
import { Intern } from '../models/Intern';
import { InternshipApplication } from '../models/InternshipApplication';
import { Course } from '../models/Course';
import { Assignment } from '../models/Assignment';
import { Submission } from '../models/Submission';
import { Evaluation } from '../models/Evaluation';
import { Certificate } from '../models/Certificate';
import { Enrollment } from '../models/Enrollment';
import { Progress } from '../models/Progress';
import { DocumentRecord } from '../models/Document';
import { AuditLog } from '../models/AuditLog';
import { Setting } from '../models/Setting';
import { InternshipBatch } from '../models/InternshipBatch';
import { Mentor } from '../models/Mentor';
import { computeInternMetrics } from '../services/internMetrics.service';
import { autoAssignMatchingCoursesForIntern, parseDurationWeeks } from '../services/courseAssignment.service';
import { recordAuditLog } from '../services/audit.service';
import { createNotification } from '../services/notification.service';
import { getPortalBaseUrl, isEmailConfigured, sendPortalEmail } from '../services/email.service';
import { downloadBufferFromGridFS } from '../config/gridfs';
import { AppError, asyncHandler, ensureValidObjectId } from '../utils/errors';

async function generateUniqueInternCode(): Promise<string> {
  const year = new Date().getFullYear();
  const count = await Intern.countDocuments();
  let seq = count + 1;
  while (true) {
    const code = `EDS-INT-${year}-${String(seq).padStart(4, '0')}`;
    const existing = await Intern.exists({ internCode: code });
    if (!existing) return code;
    seq += 1;
  }
}

export const getAdminDashboard = asyncHandler(async (_req: Request, res: Response) => {
  const now = new Date();
  const [
    totalInterns,
    activeInterns,
    completedInternships,
    upcomingInternships,
    undergoingTraining,
    pendingApplications,
    totalCourses,
    totalAssignments,
    submissionsAwaitingEvaluation,
    certificatesIssued,
    activeInternDocs,
    allAssignments,
    allSubmissions,
    recentAuditLogs,
  ] = await Promise.all([
    Intern.countDocuments(),
    Intern.countDocuments({ status: 'Active' }),
    Intern.countDocuments({ status: 'Completed' }),
    Intern.countDocuments({
      status: { $in: ['Selected', 'Offered', 'Accepted'] },
      startDate: { $gt: now },
    }),
    Intern.countDocuments({ status: { $in: ['Active', 'Accepted'] } }),
    InternshipApplication.countDocuments({ status: 'Pending' }),
    Course.countDocuments(),
    Assignment.countDocuments({ isActive: true }),
    Submission.countDocuments({ status: { $in: ['Submitted', 'Under Review'] } }),
    Certificate.countDocuments({ status: 'Issued' }),
    Intern.find({ status: { $in: ['Active', 'On Hold'] } })
      .populate('userId', 'name email isActive')
      .limit(200)
      .lean(),
    Assignment.find({ isActive: true })
      .select('_id assignedInternIds batchId assignmentScope deadline')
      .lean(),
    Submission.find().select('assignmentId internId status').lean(),
    AuditLog.find().sort({ createdAt: -1 }).limit(8).lean(),
  ]);

  // Calculate pending submissions & students requiring attention dynamically from DB
  const subLookup = new Map<string, string>();
  for (const s of allSubmissions) {
    subLookup.set(`${s.assignmentId}:${s.internId}`, s.status);
  }

  let pendingSubmissions = 0;
  const internAttentionMap = new Map<string, { reasons: string[]; intern: (typeof activeInternDocs)[number] }>();

  for (const intern of activeInternDocs) {
    const iid = String(intern._id);
    const reasons: string[] = [];
    if (intern.status === 'On Hold') {
      reasons.push('Internship status is On Hold');
    }

    let overdueCount = 0;
    let revisionCount = 0;
    for (const a of allAssignments) {
      const assigned =
        a.assignedInternIds.some((id) => String(id) === iid) ||
        (a.assignmentScope === 'BATCH' && intern.batchId && String(a.batchId) === String(intern.batchId));
      if (!assigned) continue;

      const status = subLookup.get(`${a._id}:${iid}`);
      if (!status) {
        pendingSubmissions += 1;
        if (new Date(a.deadline) < now) overdueCount += 1;
      } else if (status === 'Revision Required') {
        pendingSubmissions += 1;
        revisionCount += 1;
      }
    }

    if (overdueCount > 0) reasons.push(`${overdueCount} overdue assignment(s)`);
    if (revisionCount > 0) reasons.push(`${revisionCount} assignment(s) require revision`);

    if (reasons.length > 0) {
      internAttentionMap.set(iid, { reasons, intern });
    }
  }

  const studentsRequiringAttention = Array.from(internAttentionMap.values())
    .slice(0, 10)
    .map(({ intern, reasons }) => {
      const userObj = intern.userId as unknown as { name?: string; email?: string } | null;
      return {
        id: String(intern._id),
        internCode: intern.internCode,
        name: userObj?.name || 'Intern',
        email: userObj?.email || '',
        technologyDomain: intern.technologyDomain,
        status: intern.status,
        reasons,
      };
    });

  res.json({
    success: true,
    data: {
      metrics: {
        totalRegisteredInterns: totalInterns,
        activeInterns,
        completedInternships,
        upcomingInternshipStarts: upcomingInternships,
        internsUndergoingTraining: undergoingTraining,
        pendingApplications,
        totalCourses,
        totalAssignments,
        pendingSubmissions,
        submissionsAwaitingEvaluation,
        certificatesIssued,
        studentsRequiringAttentionCount: internAttentionMap.size,
      },
      studentsRequiringAttention,
      recentActivity: recentAuditLogs,
    },
  });
});

export const getAdminAnalytics = asyncHandler(async (req: Request, res: Response) => {
  const { startDate, endDate, batchId, technologyDomain, courseId, mentorId, status } = req.query as Record<
    string,
    string | undefined
  >;

  const internFilter: Record<string, unknown> = {};
  if (batchId) internFilter.batchId = ensureValidObjectId(batchId, 'batchId');
  if (technologyDomain) internFilter.technologyDomain = technologyDomain;
  if (mentorId) internFilter.mentorId = ensureValidObjectId(mentorId, 'mentorId');
  if (status) internFilter.status = status;
  if (startDate || endDate) {
    internFilter.createdAt = {};
    if (startDate) {
      const start = new Date(startDate);
      if (Number.isNaN(start.getTime())) {
        throw new AppError(400, 'Invalid startDate filter', 'INVALID_DATE');
      }
      (internFilter.createdAt as Record<string, Date>).$gte = start;
    }
    if (endDate) {
      const end = new Date(endDate);
      if (Number.isNaN(end.getTime())) {
        throw new AppError(400, 'Invalid endDate filter', 'INVALID_DATE');
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(endDate.trim())) {
        end.setUTCHours(23, 59, 59, 999);
      }
      (internFilter.createdAt as Record<string, Date>).$lte = end;
    }
  }

  let [filteredInterns, filterBatches, filterCourses, filterMentors, distinctDomains, courseEnrollments] =
    await Promise.all([
      Intern.find(internFilter)
        .select('startDate createdAt status batchId technologyDomain')
        .populate('batchId', 'name code')
        .lean(),
      InternshipBatch.find().select('name code').lean(),
      Course.find().select('title code').lean(),
      Mentor.find().select('userId').populate('userId', 'name').lean(),
      Intern.distinct('technologyDomain'),
      courseId
        ? Enrollment.find({ courseId: ensureValidObjectId(courseId, 'courseId') })
            .select('internId')
            .lean()
        : Promise.resolve(null),
    ]);

  if (courseEnrollments) {
    const enrolledIds = new Set(courseEnrollments.map((e) => String(e.internId)));
    filteredInterns = filteredInterns.filter((i) => enrolledIds.has(String(i._id)));
  }

  const internIds = filteredInterns.map((i) => i._id);

  // 1. Internship enrollment trends (by month)
  const enrollmentTrendMap = new Map<string, number>();
  for (const i of filteredInterns) {
    const d = new Date(i.startDate || i.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    enrollmentTrendMap.set(key, (enrollmentTrendMap.get(key) || 0) + 1);
  }
  const enrollmentTrends = Array.from(enrollmentTrendMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, interns: count }));

  // 2. Active vs Completed internships
  const statusMap = new Map<string, number>();
  for (const i of filteredInterns) {
    statusMap.set(i.status, (statusMap.get(i.status) || 0) + 1);
  }
  const activeVsCompleted = Array.from(statusMap.entries()).map(([name, value]) => ({ name, value }));

  // 3-8. Fetch all analytics datasets concurrently in one parallel DB wave
  const progressFilter: Record<string, unknown> = { internId: { $in: internIds } };
  if (courseId) progressFilter.courseId = ensureValidObjectId(courseId, 'courseId');
  const [progressDocs, enrollments, submissions, evaluations, certs] = await Promise.all([
    Progress.find(progressFilter).select('courseId internId progressPercentage').lean(),
    Enrollment.find(progressFilter).select('courseId internId').lean(),
    Submission.find({ internId: { $in: internIds } }).select('status').lean(),
    Evaluation.find({ internId: { $in: internIds } }).select('internId marks maxMarks').lean(),
    Certificate.find({ internId: { $in: internIds } }).select('issuedAt status').lean(),
  ]);

  const courses = courseId
    ? filterCourses.filter((c) => String(c._id) === courseId)
    : filterCourses;

  const courseCompletionStats = courses.map((c) => {
    const cid = String(c._id);
    const enrolled = enrollments.filter((e) => String(e.courseId) === cid).length;
    const progForCourse = progressDocs.filter((p) => String(p.courseId) === cid);
    const completed = progForCourse.filter((p) => p.progressPercentage >= 100).length;
    const avgProgress =
      progForCourse.length > 0
        ? Math.round(progForCourse.reduce((s, p) => s + p.progressPercentage, 0) / progForCourse.length)
        : 0;
    return {
      course: c.title,
      enrolled,
      completed,
      averageProgress: avgProgress,
    };
  });

  // 4. Assignment submission statistics
  const subStatusMap = new Map<string, number>();
  for (const s of submissions) {
    subStatusMap.set(s.status, (subStatusMap.get(s.status) || 0) + 1);
  }
  const assignmentSubmissionStats = Array.from(subStatusMap.entries()).map(([statusName, count]) => ({
    status: statusName,
    count,
  }));

  // 5. Student performance distribution (from evaluations)
  const perfBuckets = [
    { band: '90-100%', count: 0 },
    { band: '75-89%', count: 0 },
    { band: '60-74%', count: 0 },
    { band: 'Below 60%', count: 0 },
  ];
  const internScores = new Map<string, number[]>();
  for (const ev of evaluations) {
    if (ev.maxMarks <= 0) continue;
    const pct = (ev.marks / ev.maxMarks) * 100;
    const key = String(ev.internId);
    if (!internScores.has(key)) internScores.set(key, []);
    internScores.get(key)!.push(pct);
  }
  for (const scores of internScores.values()) {
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    if (avg >= 90) perfBuckets[0].count += 1;
    else if (avg >= 75) perfBuckets[1].count += 1;
    else if (avg >= 60) perfBuckets[2].count += 1;
    else perfBuckets[3].count += 1;
  }

  // 6. Batch-wise performance
  const batches = batchId
    ? filterBatches.filter((b) => String(b._id) === batchId)
    : filterBatches;
  const batchWisePerformance = batches.map((b) => {
    const bid = String(b._id);
    const batchInterns = filteredInterns.filter((i) => {
      const ib = i.batchId as unknown as { _id?: mongoose.Types.ObjectId } | null;
      return ib && String(ib._id || ib) === bid;
    });
    const batchInternIds = new Set(batchInterns.map((i) => String(i._id)));
    const batchProgs = progressDocs.filter((p) => batchInternIds.has(String(p.internId)));
    const avgCourseProgress =
      batchProgs.length > 0
        ? Math.round(batchProgs.reduce((s, p) => s + p.progressPercentage, 0) / batchProgs.length)
        : 0;
    const batchScores: number[] = [];
    for (const iid of batchInternIds) {
      const sc = internScores.get(iid);
      if (sc && sc.length > 0) {
        batchScores.push(sc.reduce((a, x) => a + x, 0) / sc.length);
      }
    }
    const avgEvaluationScore =
      batchScores.length > 0
        ? Math.round(batchScores.reduce((a, b2) => a + b2, 0) / batchScores.length)
        : 0;
    return {
      batch: b.name,
      internCount: batchInterns.length,
      avgCourseProgress,
      avgEvaluationScore,
    };
  });

  // 7. Technology-wise internship distribution
  const techMap = new Map<string, number>();
  for (const i of filteredInterns) {
    techMap.set(i.technologyDomain, (techMap.get(i.technologyDomain) || 0) + 1);
  }
  const technologyDistribution = Array.from(techMap.entries()).map(([domain, count]) => ({
    domain,
    count,
  }));

  // 8. Certificate issuance statistics
  const certTrendMap = new Map<string, { issued: number; revoked: number }>();
  for (const c of certs) {
    const d = new Date(c.issuedAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!certTrendMap.has(key)) certTrendMap.set(key, { issued: 0, revoked: 0 });
    const entry = certTrendMap.get(key)!;
    if (c.status === 'Issued') entry.issued += 1;
    else entry.revoked += 1;
  }
  const certificateIssuanceStats = Array.from(certTrendMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, counts]) => ({ month, ...counts }));

  res.json({
    success: true,
    data: {
      enrollmentTrends,
      activeVsCompleted,
      courseCompletionStats,
      assignmentSubmissionStats,
      performanceDistribution: perfBuckets,
      batchWisePerformance,
      technologyDistribution,
      certificateIssuanceStats,
      filterOptions: {
        batches: filterBatches,
        courses: filterCourses,
        mentors: filterMentors,
        technologyDomains: distinctDomains,
      },
    },
  });
});

export const listInterns = asyncHandler(async (req: Request, res: Response) => {
  const {
    search = '',
    status,
    technologyDomain,
    batchId,
    mentorId,
    page = '1',
    limit = '12',
  } = req.query as Record<string, string | undefined>;

  const pageNum = Math.max(1, parseInt(page || '1', 10));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit || '12', 10)));

  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (technologyDomain) filter.technologyDomain = technologyDomain;
  if (batchId) filter.batchId = ensureValidObjectId(batchId, 'batchId');
  if (mentorId) filter.mentorId = ensureValidObjectId(mentorId, 'mentorId');

  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    const matchingUsers = await User.find({
      role: 'STUDENT',
      $or: [{ name: regex }, { email: regex }],
    }).select('_id');
    const userIds = matchingUsers.map((u) => u._id);
    filter.$or = [
      { userId: { $in: userIds } },
      { internCode: regex },
      { college: regex },
      { internshipRole: regex },
      { technologyDomain: regex },
    ];
  }

  const [interns, total] = await Promise.all([
    Intern.find(filter)
      .populate('userId', 'name email isActive lastLoginAt')
      .populate('programId', 'title code')
      .populate('batchId', 'name code')
      .populate({ path: 'mentorId', populate: { path: 'userId', select: 'name email' } })
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Intern.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: {
      items: interns,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    },
  });
});

function generateSecureInitialPassword(length = 12): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%&*';
  const all = upper + lower + digits + symbols;
  const pick = (pool: string) => pool[crypto.randomInt(0, pool.length)];
  const chars = [pick(upper), pick(lower), pick(digits), pick(symbols)];
  while (chars.length < length) {
    chars.push(pick(all));
  }
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(0, i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export const createIntern = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body;
  const parsedStart = new Date(body.startDate);
  const parsedEnd = new Date(body.endDate);
  if (Number.isNaN(parsedStart.getTime()) || Number.isNaN(parsedEnd.getTime()) || parsedEnd <= parsedStart) {
    throw new AppError(400, 'End date must be after start date', 'INVALID_DATES');
  }

  const existingUser = await User.findOne({ email: body.email });
  if (existingUser) {
    throw new AppError(409, 'A user account with this email already exists', 'EMAIL_EXISTS');
  }

  const shouldAutoGen = Boolean(body.autoGeneratePassword) || !String(body.password || '').trim();
  const initialPassword = shouldAutoGen
    ? generateSecureInitialPassword(12)
    : String(body.password).trim();

  const passwordHash = await bcrypt.hash(initialPassword, 12);
  const internCode = await generateUniqueInternCode();

  const user = await User.create({
    name: body.name,
    email: body.email,
    passwordHash,
    role: 'STUDENT',
    isActive: true,
    mustChangePassword: true,
    createdBy: req.user!._id,
  });

  try {
    const intern = await Intern.create({
      userId: user._id,
      internCode,
      phone: body.phone || '',
      college: body.college,
      department: body.department,
      degree: body.degree,
      graduationYear: body.graduationYear,
      internshipRole: body.internshipRole,
      technologyDomain: body.technologyDomain,
      mode: body.mode || 'Remote',
      startDate: new Date(body.startDate),
      endDate: new Date(body.endDate),
      durationLabel: body.durationLabel,
      programId: body.programId ? ensureValidObjectId(body.programId, 'programId') : undefined,
      batchId: body.batchId ? ensureValidObjectId(body.batchId, 'batchId') : undefined,
      mentorId: body.mentorId ? ensureValidObjectId(body.mentorId, 'mentorId') : undefined,
      status: body.status || 'Selected',
      notes: body.notes,
    });

    const assignedCoursesCount = await autoAssignMatchingCoursesForIntern(intern, req.user!._id);

    await createNotification({
      userId: user._id,
      type: 'SYSTEM',
      title: 'Welcome to Elite CareerHub',
      message: `Your internship account (${internCode}) for ${body.internshipRole} at Elite Digital Solutions has been provisioned on Elite CareerHub.`,
      link: '/student/internship',
    });

    await recordAuditLog({
      req,
      action: 'INTERN_CREATED',
      resourceType: 'Intern',
      resourceId: intern._id,
      details: {
        internCode,
        email: user.email,
        role: body.internshipRole,
        assignedCoursesCount,
      },
    });

    const populated = await Intern.findById(intern._id)
      .populate('userId', 'name email isActive')
      .populate('programId', 'title code')
      .populate('batchId', 'name code')
      .populate({ path: 'mentorId', populate: { path: 'userId', select: 'name email' } });

    const shouldSendEmail = body.sendWelcomeEmail !== false;
    const portalUrl = `${getPortalBaseUrl()}/login`;
    const formatDisplayDate = (value: string) =>
      new Date(value).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });

    const mailResult = shouldSendEmail
      ? await sendPortalEmail({
          to: user.email,
          subject: `Welcome to Elite CareerHub – Internship Credentials (${internCode})`,
          recipientName: user.name,
          badge: 'Internship Onboarding & Welcome Note',
          heading: 'Welcome to Elite CareerHub!',
          paragraphs: [
            `Congratulations on joining Elite Digital Solutions as a ${body.internshipRole} (${body.technologyDomain}). We are delighted to welcome you to our internship program.`,
            `Your personal Elite CareerHub account is now active. Use the login credentials below to access your assigned learning track (${body.durationLabel}), practical tasks, mentor feedback, and official internship documents.`,
            'For security, please change your temporary initial password when prompted after your first sign-in.',
          ],
          details: [
            { label: 'Intern ID', value: internCode },
            { label: 'Role', value: body.internshipRole },
            { label: 'Technology Domain', value: body.technologyDomain },
            {
              label: 'Internship Period',
              value: `${body.durationLabel} (${formatDisplayDate(body.startDate)} – ${formatDisplayDate(body.endDate)})`,
            },
            { label: 'Login Email', value: user.email },
            { label: 'Temporary Password', value: initialPassword },
          ],
          ctaLabel: 'Sign In to Elite CareerHub',
          ctaUrl: portalUrl,
        })
      : { emailSent: false, smtpConfigured: isEmailConfigured() };

    res.status(201).json({
      success: true,
      data: populated,
      ...(shouldAutoGen ? { generatedPassword: initialPassword } : {}),
      assignedCoursesCount,
      emailSent: mailResult.emailSent,
      smtpConfigured: mailResult.smtpConfigured,
      ...(mailResult.error && mailResult.smtpConfigured ? { emailError: mailResult.error } : {}),
    });
  } catch (err) {
    await User.deleteOne({ _id: user._id });
    throw err;
  }
});

function calculateDefaultEndDate(startDate: Date, durationLabel: string): Date {
  const weeks = parseDurationWeeks(durationLabel) || 12;
  const end = new Date(startDate.getTime());
  if (weeks % 4 === 0) {
    const months = weeks / 4;
    const expectedMonth = (((end.getUTCMonth() + months) % 12) + 12) % 12;
    end.setUTCMonth(end.getUTCMonth() + months);
    if (end.getUTCMonth() !== expectedMonth) {
      end.setUTCDate(0);
    }
    return end;
  }
  end.setDate(end.getDate() + weeks * 7);
  return end;
}

export const listApplications = asyncHandler(async (req: Request, res: Response) => {
  const { search = '', status, page = '1', limit = '12' } = req.query as Record<
    string,
    string | undefined
  >;

  const pageNum = Math.max(1, parseInt(page || '1', 10));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit || '12', 10)));

  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;

  if (search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    const matchingUsers = await User.find({
      role: 'STUDENT',
      $or: [{ name: regex }, { email: regex }],
    }).select('_id');
    filter.$or = [
      { userId: { $in: matchingUsers.map((u) => u._id) } },
      { college: regex },
      { internshipRole: regex },
      { technologyDomain: regex },
    ];
  }

  const [items, total, pending, approved, rejected] = await Promise.all([
    InternshipApplication.find(filter)
      .populate('userId', 'name email isActive lastLoginAt createdAt')
      .populate('internId', 'internCode status')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    InternshipApplication.countDocuments(filter),
    InternshipApplication.countDocuments({ status: 'Pending' }),
    InternshipApplication.countDocuments({ status: 'Approved' }),
    InternshipApplication.countDocuments({ status: 'Rejected' }),
  ]);

  res.json({
    success: true,
    data: {
      items,
      counts: {
        pending,
        approved,
        rejected,
        total: pending + approved + rejected,
      },
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    },
  });
});

export const approveApplication = asyncHandler(async (req: Request, res: Response) => {
  const applicationId = ensureValidObjectId(req.params.id, 'applicationId');
  const application = await InternshipApplication.findById(applicationId);
  if (!application) {
    throw new AppError(404, 'Application not found', 'NOT_FOUND');
  }
  if (application.status !== 'Pending') {
    throw new AppError(
      400,
      `Application has already been ${application.status.toLowerCase()}.`,
      'APPLICATION_ALREADY_REVIEWED'
    );
  }

  const user = await User.findById(application.userId);
  if (!user) {
    throw new AppError(404, 'Applicant account not found', 'NOT_FOUND');
  }

  const existingIntern = await Intern.findOne({ userId: user._id });
  if (existingIntern) {
    throw new AppError(409, 'An intern record already exists for this applicant', 'INTERN_EXISTS');
  }

  const body = req.body as {
    startDate?: string;
    endDate?: string;
    durationLabel?: string;
    internshipRole?: string;
    technologyDomain?: string;
    mode?: 'Remote' | 'Hybrid' | 'On-site';
    programId?: string;
    batchId?: string;
    mentorId?: string;
    status?: 'Selected' | 'Offered' | 'Accepted' | 'Active' | 'On Hold';
    reviewNotes?: string;
  };

  const durationLabel = (
    body.durationLabel ||
    application.preferredDurationLabel ||
    '3 Months (12 Weeks)'
  ).trim();
  const startDate = body.startDate ? new Date(body.startDate) : new Date();
  if (Number.isNaN(startDate.getTime())) {
    throw new AppError(400, 'Invalid start date', 'INVALID_DATES');
  }
  const endDate = body.endDate
    ? new Date(body.endDate)
    : calculateDefaultEndDate(startDate, durationLabel);
  if (Number.isNaN(endDate.getTime()) || endDate <= startDate) {
    throw new AppError(400, 'End date must be after start date', 'INVALID_DATES');
  }

  const internshipRole = (body.internshipRole || application.internshipRole).trim();
  const technologyDomain = (body.technologyDomain || application.technologyDomain).trim();
  const mode = body.mode || application.mode;
  const internCode = await generateUniqueInternCode();

  const intern = await Intern.create({
    userId: user._id,
    internCode,
    phone: application.phone || '',
    college: application.college,
    department: application.department,
    degree: application.degree,
    graduationYear: application.graduationYear,
    internshipRole,
    technologyDomain,
    mode,
    startDate,
    endDate,
    durationLabel,
    programId: body.programId ? ensureValidObjectId(body.programId, 'programId') : undefined,
    batchId: body.batchId ? ensureValidObjectId(body.batchId, 'batchId') : undefined,
    mentorId: body.mentorId ? ensureValidObjectId(body.mentorId, 'mentorId') : undefined,
    status: body.status || 'Selected',
    notes: application.motivation || undefined,
  });

  user.isActive = true;
  await user.save();

  const assignedCoursesCount = await autoAssignMatchingCoursesForIntern(intern, req.user!._id);

  application.status = 'Approved';
  application.reviewedBy = req.user!._id;
  application.reviewedAt = new Date();
  application.reviewNotes = body.reviewNotes || 'Application approved by administrator';
  application.internId = intern._id;
  await application.save();

  await createNotification({
    userId: user._id,
    type: 'SYSTEM',
    title: 'Internship Application Approved',
    message: `Your application has been approved. Your account is now active with Intern ID ${internCode}.`,
    link: '/student',
  });

  await recordAuditLog({
    req,
    action: 'INTERNSHIP_APPLICATION_APPROVED',
    resourceType: 'InternshipApplication',
    resourceId: application._id,
    details: {
      internId: intern._id,
      internCode,
      email: user.email,
      internshipRole,
      technologyDomain,
    },
  });

  const formatDisplayDate = (value: Date) =>
    value.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

  const mailResult = await sendPortalEmail({
    to: user.email,
    subject: `Application Approved – Welcome to Elite CareerHub (${internCode})`,
    recipientName: user.name,
    badge: 'Application Approved',
    heading: 'Your Elite CareerHub Account Is Now Active',
    paragraphs: [
      `Congratulations! Your internship application for the ${internshipRole} role at Elite Digital Solutions has been approved.`,
      'Your Elite CareerHub student account has been activated. You can now sign in using the email address and password you created during registration.',
      'Your internship record, learning track and assigned courses are available inside your student portal.',
    ],
    details: [
      { label: 'Intern ID', value: internCode },
      { label: 'Role', value: internshipRole },
      { label: 'Technology Domain', value: technologyDomain },
      {
        label: 'Internship Period',
        value: `${durationLabel} (${formatDisplayDate(startDate)} – ${formatDisplayDate(endDate)})`,
      },
      { label: 'Login Email', value: user.email },
    ],
    ctaLabel: 'Sign In to Elite CareerHub',
    ctaUrl: `${getPortalBaseUrl()}/login`,
  });

  const populated = await Intern.findById(intern._id)
    .populate('userId', 'name email isActive')
    .populate('programId', 'title code')
    .populate('batchId', 'name code')
    .populate({ path: 'mentorId', populate: { path: 'userId', select: 'name email' } });

  res.status(201).json({
    success: true,
    message: 'Application approved. Student account activated and internship record created.',
    data: populated,
    application: {
      _id: application._id,
      status: application.status,
      reviewedAt: application.reviewedAt,
      reviewNotes: application.reviewNotes,
    },
    internCode,
    assignedCoursesCount,
    emailSent: mailResult.emailSent,
    smtpConfigured: mailResult.smtpConfigured,
    ...(mailResult.error && mailResult.smtpConfigured ? { emailError: mailResult.error } : {}),
  });
});

export const rejectApplication = asyncHandler(async (req: Request, res: Response) => {
  const applicationId = ensureValidObjectId(req.params.id, 'applicationId');
  const application = await InternshipApplication.findById(applicationId);
  if (!application) {
    throw new AppError(404, 'Application not found', 'NOT_FOUND');
  }
  if (application.status !== 'Pending') {
    throw new AppError(
      400,
      `Application has already been ${application.status.toLowerCase()}.`,
      'APPLICATION_ALREADY_REVIEWED'
    );
  }

  const user = await User.findById(application.userId).select('name email');

  application.status = 'Rejected';
  application.reviewedBy = req.user!._id;
  application.reviewedAt = new Date();
  application.reviewNotes = req.body.reviewNotes || 'Application not approved';
  await application.save();

  await User.updateOne({ _id: application.userId }, { $set: { isActive: false } });

  await recordAuditLog({
    req,
    action: 'INTERNSHIP_APPLICATION_REJECTED',
    resourceType: 'InternshipApplication',
    resourceId: application._id,
    details: { email: user?.email, reviewNotes: application.reviewNotes },
  });

  const mailResult = user
    ? await sendPortalEmail({
        to: user.email,
        subject: 'Update on Your Elite CareerHub Internship Application',
        recipientName: user.name,
        badge: 'Application Update',
        heading: 'Update on Your Internship Application',
        paragraphs: [
          'Thank you for your interest in an internship with Elite Digital Solutions through Elite CareerHub.',
          'After reviewing your application, we are unable to approve it at this time. Your account will remain inactive.',
          'You may contact the Elite Digital Solutions team for further guidance.',
        ],
        ctaLabel: 'Elite CareerHub',
        ctaUrl: `${getPortalBaseUrl()}/login`,
      })
    : { emailSent: false, smtpConfigured: isEmailConfigured() };

  res.json({
    success: true,
    message: 'Application rejected. The applicant account remains inactive.',
    data: application,
    emailSent: mailResult.emailSent,
    smtpConfigured: mailResult.smtpConfigured,
  });
});

export const getInternDetail = asyncHandler(async (req: Request, res: Response) => {
  const internId = ensureValidObjectId(req.params.id, 'internId');
  const intern = await Intern.findById(internId)
    .populate('userId', 'name email isActive lastLoginAt createdAt')
    .populate('programId', 'title code technologyDomain durationLabel mode')
    .populate('batchId', 'name code startDate endDate status')
    .populate({ path: 'mentorId', populate: { path: 'userId', select: 'name email' } })
    .populate('completionApprovedBy', 'name email');

  if (!intern) {
    throw new AppError(404, 'Intern record not found', 'NOT_FOUND');
  }

  // If caller is a MENTOR, ensure intern is assigned to them
  if (req.user!.role === 'MENTOR') {
    const mentor = req.mentorProfile;
    if (!mentor || String(intern.mentorId?._id || intern.mentorId) !== String(mentor._id)) {
      throw new AppError(403, 'You are not assigned to monitor this intern', 'FORBIDDEN');
    }
  }

  const [metrics, enrollments, progressDocs, assignments, submissions, evaluations, documents, certificates, auditLogs] =
    await Promise.all([
      computeInternMetrics(intern._id),
      Enrollment.find({ internId: intern._id }).populate('courseId', 'title code category level'),
      Progress.find({ internId: intern._id }).populate('courseId', 'title code'),
      Assignment.find({
        isActive: true,
        $or: [
          { assignedInternIds: intern._id },
          ...(intern.batchId ? [{ assignmentScope: 'BATCH', batchId: intern.batchId._id || intern.batchId }] : []),
        ],
      }).sort({ deadline: 1 }),
      Submission.find({ internId: intern._id })
        .populate('assignmentId', 'title deadline maxMarks')
        .sort({ submittedAt: -1 }),
      Evaluation.find({ internId: intern._id })
        .populate('assignmentId', 'title maxMarks')
        .populate('evaluatorId', 'name role')
        .sort({ createdAt: -1 }),
      DocumentRecord.find({ ownerInternId: intern._id }).sort({ createdAt: -1 }),
      Certificate.find({ internId: intern._id }).sort({ issuedAt: -1 }),
      AuditLog.find({
        $or: [{ resourceId: String(intern._id) }, { actorId: intern.userId?._id }],
      })
        .sort({ createdAt: -1 })
        .limit(20),
    ]);

  res.json({
    success: true,
    data: {
      intern,
      metrics,
      enrollments,
      progress: progressDocs,
      assignments,
      submissions,
      evaluations,
      documents,
      certificates,
      activityHistory: auditLogs,
    },
  });
});

export const updateIntern = asyncHandler(async (req: Request, res: Response) => {
  const internId = ensureValidObjectId(req.params.id, 'internId');
  const intern = await Intern.findById(internId);
  if (!intern) {
    throw new AppError(404, 'Intern record not found', 'NOT_FOUND');
  }

  const body = req.body;
  const user = await User.findById(intern.userId);
  if (!user) {
    throw new AppError(404, 'Associated user account not found', 'NOT_FOUND');
  }

  if (body.name !== undefined) user.name = body.name;
  if (body.isActive !== undefined) user.isActive = body.isActive;
  await user.save();

  if (body.status === 'Completed' && !intern.completionApproved) {
    throw new AppError(
      400,
      'Internship cannot be marked Completed without formal administrator completion approval.',
      'COMPLETION_APPROVAL_REQUIRED'
    );
  }

  const fields = [
    'phone',
    'college',
    'department',
    'degree',
    'graduationYear',
    'internshipRole',
    'technologyDomain',
    'mode',
    'durationLabel',
    'status',
    'notes',
  ] as const;

  const previousDomain = intern.technologyDomain;
  const previousDuration = intern.durationLabel;

  for (const field of fields) {
    if (body[field] !== undefined) {
      (intern as unknown as Record<string, unknown>)[field] = body[field];
    }
  }

  if (body.startDate) intern.startDate = new Date(body.startDate);
  if (body.endDate) intern.endDate = new Date(body.endDate);
  if (intern.endDate <= intern.startDate) {
    throw new AppError(400, 'End date must be after start date', 'INVALID_DATES');
  }
  if (body.programId !== undefined) {
    intern.programId = body.programId ? ensureValidObjectId(body.programId, 'programId') : undefined;
  }
  if (body.batchId !== undefined) {
    intern.batchId = body.batchId ? ensureValidObjectId(body.batchId, 'batchId') : undefined;
  }
  if (body.mentorId !== undefined) {
    intern.mentorId = body.mentorId ? ensureValidObjectId(body.mentorId, 'mentorId') : undefined;
  }

  await intern.save();

  if (
    (body.technologyDomain !== undefined && body.technologyDomain !== previousDomain) ||
    (body.durationLabel !== undefined && body.durationLabel !== previousDuration)
  ) {
    await autoAssignMatchingCoursesForIntern(intern, req.user!._id);
  }

  await recordAuditLog({
    req,
    action: 'INTERN_UPDATED',
    resourceType: 'Intern',
    resourceId: intern._id,
    details: body,
  });

  const updated = await Intern.findById(intern._id)
    .populate('userId', 'name email isActive')
    .populate('programId', 'title code')
    .populate('batchId', 'name code')
    .populate({ path: 'mentorId', populate: { path: 'userId', select: 'name email' } });

  res.json({ success: true, data: updated });
});

export const approveInternCompletion = asyncHandler(async (req: Request, res: Response) => {
  const internId = ensureValidObjectId(req.params.id, 'internId');
  const intern = await Intern.findById(internId);
  if (!intern) {
    throw new AppError(404, 'Intern not found', 'NOT_FOUND');
  }

  const metrics = await computeInternMetrics(intern._id);
  const settings = await Setting.findOne({ key: 'platform' });
  const minCourse = settings?.minCourseCompletionForCertificate ?? 80;
  const minAssign = settings?.minApprovedAssignmentsForCertificate ?? 1;

  if (metrics.learning.assignedCourses > 0 && metrics.learning.courseProgressPercentage < minCourse) {
    throw new AppError(
      400,
      `Completion requirements not met: course progress is ${metrics.learning.courseProgressPercentage}% (minimum ${minCourse}% required).`,
      'COMPLETION_REQUIREMENTS_NOT_MET'
    );
  }
  if (metrics.assignments.approvedAssignments < minAssign) {
    throw new AppError(
      400,
      `Completion requirements not met: approved assignments ${metrics.assignments.approvedAssignments} (minimum ${minAssign} required).`,
      'COMPLETION_REQUIREMENTS_NOT_MET'
    );
  }

  intern.completionApproved = true;
  intern.completionApprovedBy = req.user!._id;
  intern.completionApprovedAt = new Date();
  intern.completionNotes = req.body?.notes || 'Completion approved by administrator';
  intern.status = 'Completed';
  await intern.save();

  await createNotification({
    userId: intern.userId,
    type: 'SYSTEM',
    title: 'Internship Completion Approved',
    message:
      'Your internship completion has been formally approved by Elite Digital Solutions administration.',
    link: '/student/certificates',
  });

  await recordAuditLog({
    req,
    action: 'INTERN_COMPLETION_APPROVED',
    resourceType: 'Intern',
    resourceId: intern._id,
    details: { notes: intern.completionNotes },
  });

  res.json({ success: true, data: intern });
});

export const resetInternPasswordByAdmin = asyncHandler(async (req: Request, res: Response) => {
  const internId = ensureValidObjectId(req.params.id, 'internId');
  const intern = await Intern.findById(internId);
  if (!intern) throw new AppError(404, 'Intern not found', 'NOT_FOUND');

  const tempPassword =
    typeof req.body?.newPassword === 'string' && req.body.newPassword.length >= 8
      ? req.body.newPassword
      : crypto.randomBytes(6).toString('base64url') + 'A1!';

  const user = await User.findById(intern.userId);
  if (!user) throw new AppError(404, 'User not found', 'NOT_FOUND');

  user.passwordHash = await bcrypt.hash(tempPassword, 12);
  user.mustChangePassword = true;
  await user.save();

  await recordAuditLog({
    req,
    action: 'ADMIN_RESET_INTERN_PASSWORD',
    resourceType: 'User',
    resourceId: user._id,
  });

  res.json({
    success: true,
    message: 'Temporary password set. Intern will be prompted to change password.',
    data: { temporaryPassword: tempPassword },
  });
});

export const sendEmailToIntern = asyncHandler(async (req: Request, res: Response) => {
  if (!isEmailConfigured()) {
    throw new AppError(
      400,
      'SMTP email service is not configured. Add SMTP_HOST, SMTP_PORT, SMTP_USER (elitetechsolutions04@gmail.com), and SMTP_PASS (Gmail App Password) in environment variables.',
      'SMTP_NOT_CONFIGURED'
    );
  }

  const internId = ensureValidObjectId(req.params.id, 'internId');
  const intern = await Intern.findById(internId);
  if (!intern) throw new AppError(404, 'Intern not found', 'NOT_FOUND');

  const user = await User.findById(intern.userId).select('name email isActive');
  if (!user) throw new AppError(404, 'Associated student account not found', 'NOT_FOUND');

  const { subject, message, attachOfferLetter } = req.body as {
    subject: string;
    message: string;
    attachOfferLetter?: boolean;
  };

  const attachments: { filename: string; content: Buffer; contentType: string }[] = [];
  if (attachOfferLetter) {
    const offerDoc = await DocumentRecord.findOne({
      ownerInternId: intern._id,
      category: 'Offer Letters',
    }).sort({ createdAt: -1 });
    if (!offerDoc) {
      throw new AppError(404, 'No offer letter PDF found to attach for this intern', 'OFFER_NOT_FOUND');
    }
    const pdfBuf = await downloadBufferFromGridFS(offerDoc.gridFsFileId);
    attachments.push({
      filename: offerDoc.fileName,
      content: pdfBuf,
      contentType: 'application/pdf',
    });
  }

  const paragraphs = message
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const mailResult = await sendPortalEmail({
    to: user.email,
    subject,
    recipientName: user.name,
    badge: 'Official Communication',
    heading: subject,
    paragraphs: paragraphs.length > 0 ? paragraphs : [message],
    details: [
      { label: 'Intern ID', value: intern.internCode },
      { label: 'Internship Role', value: intern.internshipRole },
      { label: 'Status', value: intern.status },
    ],
    ctaLabel: 'Open Elite CareerHub',
    ctaUrl: `${getPortalBaseUrl()}/login`,
    attachments,
  });

  if (!mailResult.emailSent) {
    throw new AppError(
      502,
      mailResult.error || 'Failed to deliver email via SMTP',
      'EMAIL_DELIVERY_FAILED'
    );
  }

  await recordAuditLog({
    req,
    action: 'INTERN_EMAIL_SENT',
    resourceType: 'Intern',
    resourceId: intern._id,
    details: {
      to: user.email,
      subject,
      attachedOfferLetter: Boolean(attachOfferLetter),
      messageId: mailResult.messageId,
    },
  });

  res.json({
    success: true,
    message: `Email delivered to ${user.email}`,
    data: {
      emailSent: true,
      to: user.email,
      messageId: mailResult.messageId,
    },
  });
});

export const listAdminUsers = asyncHandler(async (_req: Request, res: Response) => {
  const admins = await User.find({ role: { $in: ['SUPER_ADMIN', 'ADMIN'] } })
    .select('name email role isActive lastLoginAt createdAt')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: admins });
});

export const createAdminUser = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password, role } = req.body;
  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError(409, 'Email already exists', 'EMAIL_EXISTS');
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    passwordHash,
    role,
    isActive: true,
    createdBy: req.user!._id,
  });

  await recordAuditLog({
    req,
    action: 'ADMIN_USER_CREATED',
    resourceType: 'User',
    resourceId: user._id,
    details: { email, role },
  });

  res.status(201).json({
    success: true,
    data: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    },
  });
});

export const getSettings = asyncHandler(async (_req: Request, res: Response) => {
  let settings = await Setting.findOne({ key: 'platform' });
  if (!settings) {
    settings = await Setting.create({ key: 'platform' });
  }
  res.json({ success: true, data: settings });
});

export const updateSettings = asyncHandler(async (req: Request, res: Response) => {
  let settings = await Setting.findOne({ key: 'platform' });
  if (!settings) {
    settings = new Setting({ key: 'platform' });
  }
  Object.assign(settings, req.body);
  settings.updatedBy = req.user!._id;
  await settings.save();

  await recordAuditLog({
    req,
    action: 'SETTINGS_UPDATED',
    resourceType: 'Setting',
    resourceId: settings._id,
    details: req.body,
  });

  res.json({ success: true, data: settings });
});

export const listAuditLogs = asyncHandler(async (req: Request, res: Response) => {
  const { action, resourceType, page = '1', limit = '25' } = req.query as Record<
    string,
    string | undefined
  >;
  const pageNum = Math.max(1, parseInt(page || '1', 10));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit || '25', 10)));

  const filter: Record<string, unknown> = {};
  if (action) filter.action = new RegExp(action, 'i');
  if (resourceType) filter.resourceType = resourceType;

  const [items, total] = await Promise.all([
    AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    AuditLog.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: {
      items,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    },
  });
});
