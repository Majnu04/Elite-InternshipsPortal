import bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import { User } from '../models/User';
import { Mentor } from '../models/Mentor';
import { Intern } from '../models/Intern';
import { Submission } from '../models/Submission';
import { Evaluation } from '../models/Evaluation';
import { CareerResource } from '../models/CareerResource';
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
    .sort({ createdAt: -1 });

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
    .sort({ createdAt: -1 });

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
  const resource = await CareerResource.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!resource) throw new AppError(404, 'Career resource not found', 'NOT_FOUND');
  res.json({ success: true, data: resource });
});
