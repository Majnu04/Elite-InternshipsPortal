import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Assignment } from '../models/Assignment';
import { Submission, SubmissionStatus } from '../models/Submission';
import { Evaluation } from '../models/Evaluation';
import { Intern } from '../models/Intern';
import { DocumentRecord } from '../models/Document';
import { uploadBufferToGridFS } from '../config/gridfs';
import { createBulkNotifications, createNotification } from '../services/notification.service';
import { recordAuditLog } from '../services/audit.service';
import { AppError, asyncHandler, ensureValidObjectId } from '../utils/errors';

function computeEffectiveAssignmentStatus(
  assignment: { deadline: Date },
  submission?: { status: SubmissionStatus } | null
): SubmissionStatus {
  if (!submission) {
    return new Date(assignment.deadline) < new Date() ? 'Overdue' : 'Assigned';
  }
  return submission.status;
}

export const listAssignments = asyncHandler(async (req: Request, res: Response) => {
  const role = req.user!.role;

  if (role === 'STUDENT') {
    const intern = req.internProfile;
    if (!intern) throw new AppError(404, 'Intern profile not found', 'NOT_FOUND');

    const assignments = await Assignment.find({
      isActive: true,
      $or: [
        { assignedInternIds: intern._id },
        ...(intern.batchId ? [{ assignmentScope: 'BATCH', batchId: intern.batchId }] : []),
      ],
    })
      .populate('courseId', 'title code')
      .populate('referenceDocumentIds', 'title fileName mimeType sizeBytes')
      .sort({ deadline: 1 });

    const submissions = await Submission.find({
      internId: intern._id,
      assignmentId: { $in: assignments.map((a) => a._id) },
    });
    const subMap = new Map(submissions.map((s) => [String(s.assignmentId), s]));

    const result = assignments.map((a) => {
      const sub = subMap.get(String(a._id)) || null;
      return {
        ...a.toObject(),
        effectiveStatus: computeEffectiveAssignmentStatus(a, sub),
        mySubmission: sub,
      };
    });

    res.json({ success: true, data: result });
    return;
  }

  const filter: Record<string, unknown> = { isActive: true };
  if (role === 'MENTOR' && req.mentorProfile) {
    const mentorInterns = await Intern.find({ mentorId: req.mentorProfile._id }).select('_id batchId');
    const mInternIds = mentorInterns.map((i) => i._id);
    const mBatchIds = mentorInterns.map((i) => i.batchId).filter(Boolean);
    filter.$or = [
      { createdBy: req.user!._id },
      { assignedInternIds: { $in: mInternIds } },
      ...(mBatchIds.length > 0 ? [{ assignmentScope: 'BATCH', batchId: { $in: mBatchIds } }] : []),
    ];
  }

  const assignments = await Assignment.find(filter)
    .populate('courseId', 'title code')
    .populate('batchId', 'name code')
    .populate('referenceDocumentIds', 'title fileName')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: assignments });
});

export const createAssignment = asyncHandler(async (req: Request, res: Response) => {
  const {
    title,
    description,
    instructions,
    courseId,
    batchId,
    assignedInternIds = [],
    assignmentScope = 'INDIVIDUAL',
    deadline,
    priority = 'Medium',
    evaluationCriteria = [],
    maxMarks = 100,
    referenceDocumentIds = [],
  } = req.body;

  const targetInternIds = (assignedInternIds as string[]).map((id) =>
    ensureValidObjectId(id, 'internId')
  );
  const validBatchId = batchId ? ensureValidObjectId(batchId, 'batchId') : undefined;

  if (assignmentScope === 'INDIVIDUAL' && targetInternIds.length === 0) {
    throw new AppError(400, 'Select at least one intern for individual assignment', 'NO_TARGETS');
  }
  if (assignmentScope === 'BATCH' && !validBatchId) {
    throw new AppError(400, 'Batch ID is required for batch assignment', 'BATCH_REQUIRED');
  }

  const assignment = await Assignment.create({
    title,
    description,
    instructions: instructions || '',
    courseId: courseId ? ensureValidObjectId(courseId, 'courseId') : undefined,
    batchId: validBatchId,
    assignedInternIds: targetInternIds,
    assignmentScope,
    deadline: new Date(deadline),
    priority,
    evaluationCriteria,
    maxMarks: Number(maxMarks) || 100,
    referenceDocumentIds: (referenceDocumentIds as string[]).map((id) =>
      ensureValidObjectId(id, 'documentId')
    ),
    createdBy: req.user!._id,
  });

  // Notify affected interns
  let notifyInterns = [];
  if (assignmentScope === 'BATCH' && validBatchId) {
    notifyInterns = await Intern.find({ batchId: validBatchId }).select('userId');
  } else {
    notifyInterns = await Intern.find({ _id: { $in: targetInternIds } }).select('userId');
  }

  await createBulkNotifications(
    notifyInterns.map((i) => i.userId),
    {
      type: 'ASSIGNMENT_ASSIGNED',
      title: 'New Assignment Assigned',
      message: `"${assignment.title}" has been assigned. Deadline: ${new Date(assignment.deadline).toLocaleDateString()}.`,
      link: '/student/assignments',
      metadata: { assignmentId: String(assignment._id) },
    }
  );

  await recordAuditLog({
    req,
    action: 'ASSIGNMENT_CREATED',
    resourceType: 'Assignment',
    resourceId: assignment._id,
    details: { title: assignment.title, scope: assignmentScope },
  });

  res.status(201).json({ success: true, data: assignment });
});

export const updateAssignment = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'assignmentId');
  const payload = { ...req.body };
  if (payload.deadline) payload.deadline = new Date(payload.deadline);

  const assignment = await Assignment.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });
  if (!assignment) throw new AppError(404, 'Assignment not found', 'NOT_FOUND');

  await recordAuditLog({
    req,
    action: 'ASSIGNMENT_UPDATED',
    resourceType: 'Assignment',
    resourceId: assignment._id,
  });

  res.json({ success: true, data: assignment });
});

export const submitAssignment = asyncHandler(async (req: Request, res: Response) => {
  const intern = req.internProfile;
  if (!intern) throw new AppError(403, 'Only students can submit assignments', 'FORBIDDEN');

  const assignmentId = ensureValidObjectId(req.body.assignmentId, 'assignmentId');
  const assignment = await Assignment.findById(assignmentId);
  if (!assignment || !assignment.isActive) {
    throw new AppError(404, 'Assignment not found', 'NOT_FOUND');
  }

  const isAssigned =
    assignment.assignedInternIds.some((id) => String(id) === String(intern._id)) ||
    (assignment.assignmentScope === 'BATCH' &&
      intern.batchId &&
      String(assignment.batchId) === String(intern.batchId));

  if (!isAssigned) {
    throw new AppError(403, 'You are not assigned to this task', 'FORBIDDEN');
  }

  const { githubUrl, deployedUrl, comments } = req.body as {
    githubUrl?: string;
    deployedUrl?: string;
    comments?: string;
  };

  // Optional file upload stored securely in GridFS + DocumentRecord
  const uploadedFileIds: mongoose.Types.ObjectId[] = [];
  const files = (req.files as Express.Multer.File[] | undefined) || (req.file ? [req.file] : []);
  for (const file of files) {
    const gridFsFileId = await uploadBufferToGridFS(
      file.buffer,
      file.originalname,
      file.mimetype,
      { internId: String(intern._id), assignmentId: String(assignment._id) }
    );
    const doc = await DocumentRecord.create({
      title: `Submission Attachment - ${assignment.title}`,
      category: 'Project Resources',
      fileName: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      gridFsFileId,
      ownerInternId: intern._id,
      assignmentId: assignment._id,
      accessScope: 'INTERN_ONLY',
      uploadedBy: req.user!._id,
    });
    uploadedFileIds.push(doc._id);
  }

  if (!githubUrl?.trim() && !deployedUrl?.trim() && uploadedFileIds.length === 0) {
    throw new AppError(
      400,
      'Provide a GitHub URL, deployed project URL, or upload at least one file',
      'SUBMISSION_CONTENT_REQUIRED'
    );
  }

  let submission = await Submission.findOne({ assignmentId, internId: intern._id });
  const now = new Date();

  if (submission) {
    const nextAttempt = submission.attemptNumber + 1;
    submission.history.push({
      attemptNumber: nextAttempt,
      githubUrl: githubUrl?.trim(),
      deployedUrl: deployedUrl?.trim(),
      comments: comments?.trim(),
      fileIds: uploadedFileIds,
      status: 'Submitted',
      submittedAt: now,
    });
    submission.githubUrl = githubUrl?.trim() || submission.githubUrl;
    submission.deployedUrl = deployedUrl?.trim() || submission.deployedUrl;
    if (uploadedFileIds.length > 0) {
      submission.fileIds = uploadedFileIds;
    }
    submission.comments = comments?.trim();
    submission.status = 'Submitted';
    submission.attemptNumber = nextAttempt;
    submission.submittedAt = now;
    await submission.save();
  } else {
    submission = await Submission.create({
      assignmentId,
      internId: intern._id,
      githubUrl: githubUrl?.trim(),
      deployedUrl: deployedUrl?.trim(),
      fileIds: uploadedFileIds,
      comments: comments?.trim(),
      status: 'Submitted',
      attemptNumber: 1,
      submittedAt: now,
      history: [
        {
          attemptNumber: 1,
          githubUrl: githubUrl?.trim(),
          deployedUrl: deployedUrl?.trim(),
          comments: comments?.trim(),
          fileIds: uploadedFileIds,
          status: 'Submitted',
          submittedAt: now,
        },
      ],
    });
  }

  await recordAuditLog({
    req,
    action: 'ASSIGNMENT_SUBMITTED',
    resourceType: 'Submission',
    resourceId: submission._id,
    details: { assignmentId: String(assignment._id), attemptNumber: submission.attemptNumber },
  });

  res.status(201).json({ success: true, data: submission });
});

export const listSubmissions = asyncHandler(async (req: Request, res: Response) => {
  const { status, assignmentId, internId } = req.query as Record<string, string | undefined>;
  const filter: Record<string, unknown> = {};

  if (status) filter.status = status;
  if (assignmentId) filter.assignmentId = ensureValidObjectId(assignmentId, 'assignmentId');

  if (req.user!.role === 'STUDENT') {
    if (!req.internProfile) throw new AppError(404, 'Intern profile not found', 'NOT_FOUND');
    filter.internId = req.internProfile._id;
  } else if (req.user!.role === 'MENTOR') {
    if (!req.mentorProfile) throw new AppError(404, 'Mentor profile not found', 'NOT_FOUND');
    const mentorInterns = await Intern.find({ mentorId: req.mentorProfile._id }).select('_id');
    const allowedIds = mentorInterns.map((i) => i._id);
    if (internId) {
      const requested = ensureValidObjectId(internId, 'internId');
      if (!allowedIds.some((id) => String(id) === String(requested))) {
        throw new AppError(403, 'Not assigned to this intern', 'FORBIDDEN');
      }
      filter.internId = requested;
    } else {
      filter.internId = { $in: allowedIds };
    }
  } else if (internId) {
    filter.internId = ensureValidObjectId(internId, 'internId');
  }

  const submissions = await Submission.find(filter)
    .populate('assignmentId', 'title deadline maxMarks priority')
    .populate({
      path: 'internId',
      select: 'internCode technologyDomain userId',
      populate: { path: 'userId', select: 'name email' },
    })
    .populate('fileIds', 'title fileName mimeType sizeBytes')
    .populate('reviewedBy', 'name role')
    .sort({ submittedAt: -1 });

  res.json({ success: true, data: submissions });
});

export const reviewSubmission = asyncHandler(async (req: Request, res: Response) => {
  const submissionId = ensureValidObjectId(req.params.id, 'submissionId');
  const submission = await Submission.findById(submissionId).populate('assignmentId');
  if (!submission) throw new AppError(404, 'Submission not found', 'NOT_FOUND');

  const intern = await Intern.findById(submission.internId);
  if (!intern) throw new AppError(404, 'Intern not found', 'NOT_FOUND');

  if (req.user!.role === 'MENTOR') {
    if (!req.mentorProfile || String(intern.mentorId) !== String(req.mentorProfile._id)) {
      throw new AppError(403, 'You are not assigned to evaluate this intern', 'FORBIDDEN');
    }
  }

  const assignment = submission.assignmentId as unknown as {
    _id: mongoose.Types.ObjectId;
    title: string;
    maxMarks: number;
  };
  const { decision, marks, feedback, criteriaScores = [] } = req.body as {
    decision: 'Approved' | 'Revision Required' | 'Rejected' | 'Under Review';
    marks: number;
    feedback: string;
    criteriaScores?: { criterion: string; score: number; maxScore: number }[];
  };

  if (marks < 0 || marks > assignment.maxMarks) {
    throw new AppError(
      400,
      `Marks must be between 0 and ${assignment.maxMarks}`,
      'INVALID_MARKS'
    );
  }

  const evaluation = await Evaluation.create({
    submissionId: submission._id,
    assignmentId: assignment._id,
    internId: intern._id,
    evaluatorId: req.user!._id,
    marks,
    maxMarks: assignment.maxMarks,
    decision,
    feedback,
    criteriaScores,
    attemptNumber: submission.attemptNumber,
  });

  submission.status = decision;
  submission.latestMarks = marks;
  submission.latestFeedback = feedback;
  submission.reviewedAt = new Date();
  submission.reviewedBy = req.user!._id;
  await submission.save();

  await createNotification({
    userId: intern.userId,
    type: decision === 'Revision Required' ? 'REVISION_REQUESTED' : 'SUBMISSION_FEEDBACK',
    title:
      decision === 'Revision Required'
        ? `Revision Requested: ${assignment.title}`
        : `Submission Evaluated: ${assignment.title}`,
    message: `Status: ${decision} (${marks}/${assignment.maxMarks}). Feedback: ${feedback}`,
    link: '/student/submissions',
    metadata: { submissionId: String(submission._id), evaluationId: String(evaluation._id) },
  });

  await recordAuditLog({
    req,
    action: 'SUBMISSION_EVALUATED',
    resourceType: 'Evaluation',
    resourceId: evaluation._id,
    details: { submissionId: String(submission._id), decision, marks },
  });

  res.json({ success: true, data: { submission, evaluation } });
});

export const listEvaluations = asyncHandler(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = {};
  if (req.user!.role === 'STUDENT') {
    if (!req.internProfile) throw new AppError(404, 'Intern profile not found', 'NOT_FOUND');
    filter.internId = req.internProfile._id;
  } else if (req.user!.role === 'MENTOR' && req.mentorProfile) {
    const mentorInterns = await Intern.find({ mentorId: req.mentorProfile._id }).select('_id');
    filter.internId = { $in: mentorInterns.map((i) => i._id) };
  }

  const evaluations = await Evaluation.find(filter)
    .populate('assignmentId', 'title maxMarks')
    .populate({
      path: 'internId',
      select: 'internCode userId',
      populate: { path: 'userId', select: 'name email' },
    })
    .populate('evaluatorId', 'name role')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: evaluations });
});
