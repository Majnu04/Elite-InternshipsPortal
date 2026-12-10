import { Request, Response } from 'express';
import { InternshipProgram } from '../models/InternshipProgram';
import { InternshipBatch } from '../models/InternshipBatch';
import { Intern } from '../models/Intern';
import { Attendance } from '../models/Attendance';
import { recordAuditLog } from '../services/audit.service';
import { AppError, asyncHandler, ensureValidObjectId } from '../utils/errors';

export const listPrograms = asyncHandler(async (_req: Request, res: Response) => {
  const programs = await InternshipProgram.find().sort({ createdAt: -1 });
  res.json({ success: true, data: programs });
});

export const createProgram = asyncHandler(async (req: Request, res: Response) => {
  const program = await InternshipProgram.create({
    ...req.body,
    createdBy: req.user!._id,
  });

  await recordAuditLog({
    req,
    action: 'PROGRAM_CREATED',
    resourceType: 'InternshipProgram',
    resourceId: program._id,
    details: { code: program.code, title: program.title },
  });

  res.status(201).json({ success: true, data: program });
});

export const updateProgram = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'programId');
  const program = await InternshipProgram.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!program) throw new AppError(404, 'Internship program not found', 'NOT_FOUND');

  await recordAuditLog({
    req,
    action: 'PROGRAM_UPDATED',
    resourceType: 'InternshipProgram',
    resourceId: program._id,
  });

  res.json({ success: true, data: program });
});

export const listBatches = asyncHandler(async (_req: Request, res: Response) => {
  const batches = await InternshipBatch.find()
    .populate('programId', 'title code technologyDomain durationLabel')
    .populate({ path: 'mentorIds', populate: { path: 'userId', select: 'name email' } })
    .sort({ startDate: -1 });

  const internCounts = await Intern.aggregate([
    { $match: { batchId: { $ne: null } } },
    { $group: { _id: '$batchId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(internCounts.map((c) => [String(c._id), c.count]));

  const enriched = batches.map((b) => ({
    ...b.toObject(),
    internCount: countMap.get(String(b._id)) || 0,
  }));

  res.json({ success: true, data: enriched });
});

export const createBatch = asyncHandler(async (req: Request, res: Response) => {
  const programId = ensureValidObjectId(req.body.programId, 'programId');
  const program = await InternshipProgram.findById(programId);
  if (!program) throw new AppError(404, 'Program not found', 'NOT_FOUND');

  const mentorIds = (req.body.mentorIds || []).map((id: string) =>
    ensureValidObjectId(id, 'mentorId')
  );

  const batch = await InternshipBatch.create({
    name: req.body.name,
    code: req.body.code,
    programId,
    technologyDomain: req.body.technologyDomain,
    mentorIds,
    startDate: new Date(req.body.startDate),
    endDate: new Date(req.body.endDate),
    maxCapacity: req.body.maxCapacity || 50,
    status: req.body.status || 'Upcoming',
    createdBy: req.user!._id,
  });

  await recordAuditLog({
    req,
    action: 'BATCH_CREATED',
    resourceType: 'InternshipBatch',
    resourceId: batch._id,
    details: { code: batch.code, name: batch.name },
  });

  res.status(201).json({ success: true, data: batch });
});

export const updateBatch = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'batchId');
  const payload = { ...req.body };
  if (payload.startDate) payload.startDate = new Date(payload.startDate);
  if (payload.endDate) payload.endDate = new Date(payload.endDate);
  if (payload.mentorIds) {
    payload.mentorIds = payload.mentorIds.map((m: string) => ensureValidObjectId(m, 'mentorId'));
  }

  const batch = await InternshipBatch.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });
  if (!batch) throw new AppError(404, 'Batch not found', 'NOT_FOUND');

  await recordAuditLog({
    req,
    action: 'BATCH_UPDATED',
    resourceType: 'InternshipBatch',
    resourceId: batch._id,
  });

  res.json({ success: true, data: batch });
});

export const recordAttendance = asyncHandler(async (req: Request, res: Response) => {
  const { internId, batchId, date, status, notes } = req.body;
  const iid = ensureValidObjectId(internId, 'internId');
  const day = new Date(date);
  day.setUTCHours(0, 0, 0, 0);

  const record = await Attendance.findOneAndUpdate(
    { internId: iid, date: day },
    {
      internId: iid,
      batchId: batchId ? ensureValidObjectId(batchId, 'batchId') : undefined,
      date: day,
      status,
      notes,
      recordedBy: req.user!._id,
    },
    { upsert: true, new: true }
  );

  res.json({ success: true, data: record });
});

export const listAttendance = asyncHandler(async (req: Request, res: Response) => {
  const { internId, batchId } = req.query as Record<string, string | undefined>;
  const filter: Record<string, unknown> = {};
  if (internId) filter.internId = ensureValidObjectId(internId, 'internId');
  if (batchId) filter.batchId = ensureValidObjectId(batchId, 'batchId');

  const records = await Attendance.find(filter)
    .populate({ path: 'internId', select: 'internCode userId', populate: { path: 'userId', select: 'name' } })
    .sort({ date: -1 })
    .limit(100);

  res.json({ success: true, data: records });
});
