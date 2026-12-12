import bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import { User } from '../models/User';
import { Mentor } from '../models/Mentor';
import { Intern } from '../models/Intern';
import { Submission } from '../models/Submission';
import { Evaluation } from '../models/Evaluation';
import { CareerResource } from '../models/CareerResource';
import { CareerWorkspace } from '../models/CareerWorkspace';
import { recordAuditLog } from '../services/audit.service';
import { createBulkNotifications } from '../services/notification.service';
import { runSeedCareerResources } from '../scripts/seedCareerResources';
import { AppError, asyncHandler, ensureValidObjectId } from '../utils/errors';

export const listMentors = asyncHandler(async (_req: Request, res: Response) => {
  const mentors = await Mentor.find()
    .populate('userId', 'name email isActive lastLoginAt')
    .sort({ createdAt: -1 });

  const counts = await Intern.aggregate([
    { $match: { mentorId: { $ne: null } } },
    { $group: { _id: '$mentorId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  const enriched = mentors.map((m) => ({
    ...m.toObject(),
    assignedInternCount: countMap.get(String(m._id)) || 0,
  }));

  res.json({ success: true, data: enriched });
});

export const createMentor = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password, designation, department, specializations, bio, phone, maxInterns } =
    req.body;

  const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (existing) {
    throw new AppError(409, 'A user with this email already exists', 'EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email: String(email).toLowerCase().trim(),
    passwordHash,
    role: 'MENTOR',
    isActive: true,
    createdBy: req.user!._id,
  });

  try {
    const mentor = await Mentor.create({
      userId: user._id,
      designation,
      department,
      specializations: Array.isArray(specializations) ? specializations : [],
      bio: bio || '',
      phone: phone || '',
      maxInterns: Number(maxInterns) || 20,
      createdBy: req.user!._id,
    });

    await recordAuditLog({
      req,
      action: 'MENTOR_CREATED',
      resourceType: 'Mentor',
      resourceId: mentor._id,
      details: { email: user.email, designation },
    });

    const populated = await Mentor.findById(mentor._id).populate('userId', 'name email isActive');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    await User.deleteOne({ _id: user._id });
    throw err;
  }
});

export const updateMentor = asyncHandler(async (req: Request, res: Response) => {
  const mentorId = ensureValidObjectId(req.params.id, 'mentorId');
  const mentor = await Mentor.findById(mentorId);
  if (!mentor) throw new AppError(404, 'Mentor not found', 'NOT_FOUND');

  const user = await User.findById(mentor.userId);
  if (user) {
    if (req.body.name !== undefined) user.name = req.body.name;
    if (req.body.isActive !== undefined) {
      user.isActive = req.body.isActive;
      mentor.isActive = req.body.isActive;
    }
    await user.save();
  }

  const fields = ['designation', 'department', 'specializations', 'bio', 'phone', 'maxInterns'] as const;
  for (const f of fields) {
    if (req.body[f] !== undefined) {
      (mentor as unknown as Record<string, unknown>)[f] = req.body[f];
    }
  }
  await mentor.save();

  await recordAuditLog({
    req,
    action: 'MENTOR_UPDATED',
    resourceType: 'Mentor',
    resourceId: mentor._id,
  });

  const updated = await Mentor.findById(mentor._id).populate('userId', 'name email isActive');
  res.json({ success: true, data: updated });
});

export const getMentorDashboard = asyncHandler(async (req: Request, res: Response) => {
  const mentor = req.mentorProfile;
  if (!mentor) throw new AppError(404, 'Mentor profile not found', 'NOT_FOUND');

  const assignedInterns = await Intern.find({ mentorId: mentor._id })
    .populate('userId', 'name email isActive')
    .populate('batchId', 'name code')
    .sort({ createdAt: -1 })
    .lean();

  const internIds = assignedInterns.map((i) => i._id);
  const [pendingReviews, completedEvaluations] = await Promise.all([
    Submission.countDocuments({
      internId: { $in: internIds },
      status: { $in: ['Submitted', 'Under Review'] },
    }),
    Evaluation.countDocuments({ evaluatorId: req.user!._id }),
  ]);

  res.json({
    success: true,
    data: {
      mentor,
      stats: {
        assignedInternsCount: assignedInterns.length,
        activeInternsCount: assignedInterns.filter((i) => i.status === 'Active').length,
        pendingReviews,
        completedEvaluations,
      },
      assignedInterns,
    },
  });
});

export const listCareerResources = asyncHandler(async (req: Request, res: Response) => {
  const { category } = req.query as Record<string, string | undefined>;
  const filter: Record<string, unknown> = {};
  if (category) filter.category = category;
  if (req.user!.role === 'STUDENT') {
    filter.isPublished = true;
  }

  const resources = await CareerResource.find(filter)
    .populate('publishedBy', 'name role')
    .populate('documentId', 'title fileName mimeType')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, data: resources });
});

export const provisionCareerResources = asyncHandler(async (req: Request, res: Response) => {
  const result = await runSeedCareerResources(req.user!._id);

  await recordAuditLog({
    req,
    action: 'CAREER_RESOURCES_PROVISIONED',
    resourceType: 'CareerResource',
    details: {
      resourcesSeeded: result.resourcesSeeded,
      categories: [...new Set(result.resources.map((resource) => resource.category))],
    },
  });

  res.json({ success: true, data: result });
});

export const createCareerResource = asyncHandler(async (req: Request, res: Response) => {
  const resource = await CareerResource.create({
    title: req.body.title,
    category: req.body.category,
    summary: req.body.summary,
    content: req.body.content,
    externalUrl: req.body.externalUrl,
    documentId: req.body.documentId
      ? ensureValidObjectId(req.body.documentId, 'documentId')
      : undefined,
    targetDomain: req.body.targetDomain,
    actionChecklist: Array.isArray(req.body.actionChecklist) ? req.body.actionChecklist : [],
    estimatedMinutes: Number(req.body.estimatedMinutes) || 10,
    difficulty: req.body.difficulty || 'Starter',
    templateText: req.body.templateText || '',
    isPublished: req.body.isPublished ?? true,
    publishedBy: req.user!._id,
  });

  if (resource.isPublished) {
    const activeInterns = await Intern.find({
      status: { $in: ['Accepted', 'Active'] },
    }).select('userId');
    await createBulkNotifications(
      activeInterns.map((i) => i.userId),
      {
        type: 'ANNOUNCEMENT',
        title: `Career Resource: ${resource.category}`,
        message: `"${resource.title}" has been published in Career Development.`,
        link: '/student/career',
      }
    );
  }

  await recordAuditLog({
    req,
    action: 'CAREER_RESOURCE_CREATED',
    resourceType: 'CareerResource',
    resourceId: resource._id,
  });

  res.status(201).json({ success: true, data: resource });
});

export const updateCareerResource = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'resourceId');
  const allowed: Record<string, unknown> = {};
  const keys = [
    'title',
    'category',
    'summary',
    'content',
    'externalUrl',
    'targetDomain',
    'actionChecklist',
    'estimatedMinutes',
    'difficulty',
    'templateText',
    'isPublished',
  ];
  for (const key of keys) {
    if (req.body[key] !== undefined) allowed[key] = req.body[key];
  }
  const resource = await CareerResource.findByIdAndUpdate(id, allowed, {
    new: true,
    runValidators: true,
  });
  if (!resource) throw new AppError(404, 'Career resource not found', 'NOT_FOUND');
  res.json({ success: true, data: resource });
});

export const deleteCareerResource = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'resourceId');
  const deleted = await CareerResource.findByIdAndDelete(id);
  if (!deleted) throw new AppError(404, 'Career resource not found', 'NOT_FOUND');
  res.json({ success: true, message: 'Career resource deleted' });
});

export const getCareerWorkspace = asyncHandler(async (req: Request, res: Response) => {
  let workspace = await CareerWorkspace.findOne({ userId: req.user!._id });
  if (!workspace) {
    workspace = await CareerWorkspace.create({
      userId: req.user!._id,
      targetRole: req.internProfile?.internshipRole || '',
      targetDomain: req.internProfile?.technologyDomain || '',
    });
  }
  res.json({ success: true, data: workspace });
});

export const updateCareerWorkspace = asyncHandler(async (req: Request, res: Response) => {
  const {
    completedResourceIds,
    bookmarkedResourceIds,
    checkedActionKeys,
    resumeChecklist,
    practicedQuestionIds,
    targetRole,
    targetDomain,
    starStories,
  } = req.body as Record<string, unknown>;

  const updatePayload: Record<string, unknown> = {};
  if (Array.isArray(completedResourceIds)) {
    updatePayload.completedResourceIds = completedResourceIds.map((id) =>
      ensureValidObjectId(String(id), 'resourceId')
    );
  }
  if (Array.isArray(bookmarkedResourceIds)) {
    updatePayload.bookmarkedResourceIds = bookmarkedResourceIds.map((id) =>
      ensureValidObjectId(String(id), 'resourceId')
    );
  }
  if (Array.isArray(checkedActionKeys)) {
    updatePayload.checkedActionKeys = checkedActionKeys.map(String).slice(0, 500);
  }
  if (resumeChecklist && typeof resumeChecklist === 'object' && !Array.isArray(resumeChecklist)) {
    updatePayload.resumeChecklist = resumeChecklist;
  }
  if (Array.isArray(practicedQuestionIds)) {
    updatePayload.practicedQuestionIds = practicedQuestionIds.map(String).slice(0, 300);
  }
  if (typeof targetRole === 'string') updatePayload.targetRole = targetRole.trim().slice(0, 120);
  if (typeof targetDomain === 'string') updatePayload.targetDomain = targetDomain.trim().slice(0, 120);
  if (Array.isArray(starStories)) {
    updatePayload.starStories = starStories.slice(0, 50).map((s: any) => ({
      id: String(s.id || `${Date.now()}`),
      question: String(s.question || '').trim().slice(0, 300),
      situation: String(s.situation || '').trim().slice(0, 1500),
      task: String(s.task || '').trim().slice(0, 1500),
      action: String(s.action || '').trim().slice(0, 2000),
      result: String(s.result || '').trim().slice(0, 1500),
      domainTag: String(s.domainTag || '').trim().slice(0, 120),
      updatedAt: new Date(),
    }));
  }

  const workspace = await CareerWorkspace.findOneAndUpdate(
    { userId: req.user!._id },
    { $set: updatePayload, $setOnInsert: { userId: req.user!._id } },
    { upsert: true, new: true }
  );

  res.json({ success: true, data: workspace });
});
