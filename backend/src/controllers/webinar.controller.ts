import crypto from 'crypto';
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { IWebinarEvent, WebinarEvent } from '../models/WebinarEvent';
import { WebinarRegistration } from '../models/WebinarRegistration';
import { WebinarCampaign } from '../models/WebinarCampaign';
import { WebinarEmailLog } from '../models/WebinarEmailLog';
import { WebinarOptOut, WebinarTemplate } from '../models/WebinarTemplate';
import { recordAuditLog } from '../services/audit.service';
import {
  CandidateRegistrationInput,
  neutralizeCsvFormula,
  parseSpreadsheetBuffer,
  validateAndClassifyRows,
} from '../services/webinarImport.service';
import {
  DEFAULT_WEBINAR_BODY_TEMPLATE,
  DEFAULT_WEBINAR_SUBJECT,
  WebinarTemplateVariables,
  createPooledSmtpTransport,
  dispatchWebinarEmail,
  formatEventDate,
  getPublicEmailLinkBase,
  isDailyQuotaSmtpError,
  isNonRetryableSmtpError,
  renderWebinarInvitationEmail,
  sanitizeTemplateInput,
} from '../services/webinarEmail.service';
import { AppError, asyncHandler, ensureValidObjectId } from '../utils/errors';
import { importRegistrationsSchema } from '../validators/webinar.validator';

function buildWebinarVars(
  event: IWebinarEvent,
  recipient: { fullName: string; collegeName?: string; unsubscribeToken?: string },
  whatsappGroupUrlOverride?: string
): WebinarTemplateVariables {
  const base = getPublicEmailLinkBase();
  const unsubUrl = recipient.unsubscribeToken
    ? `${base}/webinar-preferences/${recipient.unsubscribeToken}`
    : `${base}/webinar-preferences`;
  const resolvedWhatsappUrl =
    whatsappGroupUrlOverride !== undefined ? whatsappGroupUrlOverride : event.whatsappGroupUrl || '';
  return {
    studentName: recipient.fullName || 'Student',
    collegeName: recipient.collegeName || '',
    eventTitle: event.title,
    eventSubtitle: event.subtitle || '',
    eventDescription: event.description,
    speakerName: event.speakerName,
    speakerDesignation: event.speakerDesignation || '',
    coSpeakerName: event.coSpeakerName || '',
    coSpeakerDesignation: event.coSpeakerDesignation || '',
    eventDate: formatEventDate(event.eventDate, event.timezone),
    eventTime: `${event.startTime} – ${event.endTime} (${event.timezone || 'Asia/Kolkata'})`,
    meetingPlatform: event.meetingPlatform || 'Google Meet',
    meetingLink: event.meetingLink || '',
    whatsappGroupUrl: resolvedWhatsappUrl,
    organizerName: event.organizer || 'Elite Digital Solutions',
    contactEmail: event.contactEmail,
    additionalInstructions: event.additionalInstructions || '',
    unsubscribeUrl: unsubUrl,
    bannerUrl: event.banner || '',
  };
}

async function syncCampaignCounters(
  campaignId: mongoose.Types.ObjectId,
  options?: { pauseCampaign?: boolean }
) {
  const agg = await WebinarEmailLog.aggregate<{ _id: string; count: number }>([
    { $match: { campaignId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const map = new Map<string, number>();
  for (const row of agg) map.set(row._id, row.count);

  const sentCount = map.get('Sent') || 0;
  const failedCount = map.get('Failed') || 0;
  const skippedCount = map.get('Skipped') || 0;
  const pendingCount = (map.get('Pending') || 0) + (map.get('Queued') || 0) + (map.get('Sending') || 0);
  const totalRecipients = sentCount + failedCount + skippedCount + pendingCount;

  const update: Record<string, unknown> = {
    totalRecipients,
    queuedCount: pendingCount,
    sentCount,
    failedCount,
    skippedCount,
  };

  if (pendingCount === 0 && totalRecipients > 0) {
    update.campaignStatus = failedCount > 0 ? 'Completed with Failures' : 'Completed';
    update.completedAt = new Date();
  } else if (options?.pauseCampaign) {
    update.campaignStatus = 'Paused';
  }

  return WebinarCampaign.findByIdAndUpdate(campaignId, { $set: update }, { new: true });
}

async function executeCampaignBatch(
  campaignId: mongoose.Types.ObjectId,
  batchSize = 10
): Promise<{
  processed: number;
  sentInBatch: number;
  failedInBatch: number;
  remainingQueued: number;
  quotaExceeded: boolean;
}> {
  const campaign = await WebinarCampaign.findById(campaignId);
  if (!campaign) throw new AppError(404, 'Campaign not found', 'NOT_FOUND');

  const safeBatchSize = Math.min(25, Math.max(1, batchSize));
  const claimedIds: mongoose.Types.ObjectId[] = [];

  for (let i = 0; i < safeBatchSize; i++) {
    const claimed = await WebinarEmailLog.findOneAndUpdate(
      { campaignId, status: { $in: ['Queued', 'Pending'] } },
      { $set: { status: 'Sending' }, $inc: { attemptCount: 1 } },
      { sort: { createdAt: 1 }, new: true }
    );
    if (!claimed) break;
    claimedIds.push(claimed._id as mongoose.Types.ObjectId);
  }

  if (claimedIds.length === 0) {
    const synced = await syncCampaignCounters(campaignId);
    return {
      processed: 0,
      sentInBatch: 0,
      failedInBatch: 0,
      remainingQueued: synced?.queuedCount || 0,
      quotaExceeded: false,
    };
  }

  const [logs, eventDoc] = await Promise.all([
    WebinarEmailLog.find({ _id: { $in: claimedIds } }),
    WebinarEvent.findById(campaign.eventId).select('contactEmail').lean(),
  ]);
  const regIds = logs.map((l) => l.registrationId);
  const regs = await WebinarRegistration.find({ _id: { $in: regIds } }).lean();
  const regMap = new Map(regs.map((r) => [String(r._id), r]));

  const transporter = createPooledSmtpTransport();
  let sentInBatch = 0;
  let failedInBatch = 0;
  let processed = 0;
  let quotaExceeded = false;
  const base = getPublicEmailLinkBase();

  try {
    for (let idx = 0; idx < logs.length; idx++) {
      const log = logs[idx];
      const reg = regMap.get(String(log.registrationId));
      const unsubscribeUrl = reg?.unsubscribeToken
        ? `${base}/webinar-preferences/${reg.unsubscribeToken}`
        : `${base}/webinar-preferences`;
      const plainFallback =
        (log.renderedText && log.renderedText.trim()) ||
        log.renderedHtml
          .replace(/<style[\s\S]*?<\/style>/gi, '')
          .replace(/<br\s*\/?>/gi, '\n')
          .replace(/<\/(p|tr|div|h[1-6])>/gi, '\n')
          .replace(/<[^>]+>/g, ' ')
          .replace(/[ \t]+/g, ' ')
          .replace(/\n{3,}/g, '\n\n')
          .trim();

      let result = await dispatchWebinarEmail(transporter, {
        to: log.recipientEmail,
        subject: log.subject,
        html: log.renderedHtml,
        text: plainFallback,
        unsubscribeUrl,
        replyTo: eventDoc?.contactEmail,
      });

      // Single controlled transient retry only when SMTP returned a temporary/network error (never retry daily quota or auth blocks)
      if (!result.sent && result.smtpConfigured && !isNonRetryableSmtpError(result.error)) {
        await new Promise((r) => setTimeout(r, 250));
        log.attemptCount += 1;
        result = await dispatchWebinarEmail(transporter, {
          to: log.recipientEmail,
          subject: log.subject,
          html: log.renderedHtml,
          text: plainFallback,
          unsubscribeUrl,
          replyTo: eventDoc?.contactEmail,
        });
      }

      processed += 1;

      if (result.sent) {
        log.status = 'Sent';
        log.deliveryStatus = 'Accepted';
        log.providerMessageId = result.messageId;
        log.lastError = undefined;
        log.sentAt = new Date();
        sentInBatch += 1;
        await WebinarRegistration.updateOne(
          { _id: log.registrationId },
          { $set: { invitationStatus: 'Sent' } }
        );
        await log.save();
      } else {
        log.status = 'Failed';
        log.deliveryStatus = 'Pending';
        log.lastError = result.error || 'Email dispatch failed';
        failedInBatch += 1;
        await WebinarRegistration.updateOne(
          { _id: log.registrationId },
          { $set: { invitationStatus: 'Failed' } }
        );
        await log.save();

        if (isDailyQuotaSmtpError(result.error)) {
          quotaExceeded = true;
          const remainingLogs = logs.slice(idx + 1).map((item) => item._id);
          if (remainingLogs.length > 0) {
            await WebinarEmailLog.updateMany(
              { _id: { $in: remainingLogs }, status: 'Sending' },
              { $set: { status: 'Queued' }, $inc: { attemptCount: -1 } }
            );
          }
          break;
        }
      }
    }
  } finally {
    if (transporter && typeof transporter.close === 'function') {
      transporter.close();
    }
  }

  const synced = await syncCampaignCounters(campaignId, { pauseCampaign: quotaExceeded });
  return {
    processed,
    sentInBatch,
    failedInBatch,
    remainingQueued: synced?.queuedCount || 0,
    quotaExceeded,
  };
}

export const getWebinarOverview = asyncHandler(async (_req: Request, res: Response) => {
  const [
    totalEvents,
    publishedEvents,
    draftEvents,
    totalRegistrations,
    totalCampaigns,
    emailAgg,
    recentEvents,
    recentCampaigns,
  ] = await Promise.all([
    WebinarEvent.countDocuments(),
    WebinarEvent.countDocuments({ status: 'Published' }),
    WebinarEvent.countDocuments({ status: 'Draft' }),
    WebinarRegistration.countDocuments(),
    WebinarCampaign.countDocuments(),
    WebinarEmailLog.aggregate<{ _id: string; count: number }>([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    WebinarEvent.find().sort({ eventDate: -1, createdAt: -1 }).limit(6).lean(),
    WebinarCampaign.find()
      .populate('eventId', 'title eventDate meetingPlatform')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const emailCounts = new Map(emailAgg.map((e) => [e._id, e.count]));

  res.json({
    success: true,
    data: {
      metrics: {
        totalEvents,
        publishedEvents,
        draftEvents,
        totalRegistrations,
        totalCampaigns,
        totalEmailsSent: emailCounts.get('Sent') || 0,
        totalEmailsFailed: emailCounts.get('Failed') || 0,
        totalEmailsPending:
          (emailCounts.get('Pending') || 0) +
          (emailCounts.get('Queued') || 0) +
          (emailCounts.get('Sending') || 0),
      },
      recentEvents,
      recentCampaigns,
    },
  });
});

export const listWebinars = asyncHandler(async (_req: Request, res: Response) => {
  const [events, regCounts, campCounts] = await Promise.all([
    WebinarEvent.find().sort({ createdAt: -1 }).lean(),
    WebinarRegistration.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
      { $group: { _id: '$eventId', count: { $sum: 1 } } },
    ]),
    WebinarCampaign.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
      { $group: { _id: '$eventId', count: { $sum: 1 } } },
    ]),
  ]);

  const regMap = new Map(regCounts.map((r) => [String(r._id), r.count]));
  const campMap = new Map(campCounts.map((c) => [String(c._id), c.count]));

  res.json({
    success: true,
    data: events.map((ev) => ({
      ...ev,
      registrationCount: regMap.get(String(ev._id)) || 0,
      campaignCount: campMap.get(String(ev._id)) || 0,
    })),
  });
});

export const createWebinar = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body;
  const eventDate = new Date(body.eventDate);
  if (Number.isNaN(eventDate.getTime())) {
    throw new AppError(400, 'Invalid eventDate', 'INVALID_DATE');
  }

  const event = await WebinarEvent.create({
    ...body,
    eventDate,
    createdBy: req.user!._id,
  });

  await recordAuditLog({
    req,
    action: 'WEBINAR_EVENT_CREATED',
    resourceType: 'WebinarEvent',
    resourceId: event._id,
    details: { title: event.title, status: event.status },
  });

  res.status(201).json({ success: true, data: event });
});

export const getWebinarById = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const [event, statusAgg] = await Promise.all([
    WebinarEvent.findById(id).lean(),
    WebinarRegistration.aggregate<{ _id: string; count: number }>([
      { $match: { eventId: id } },
      { $group: { _id: '$invitationStatus', count: { $sum: 1 } } },
    ]),
  ]);

  if (!event) throw new AppError(404, 'Webinar event not found', 'NOT_FOUND');

  const counts: Record<string, number> = {};
  let totalRegistrations = 0;
  for (const row of statusAgg) {
    counts[row._id] = row.count;
    totalRegistrations += row.count;
  }

  res.json({
    success: true,
    data: {
      ...event,
      totalRegistrations,
      registrationStatusCounts: counts,
    },
  });
});

export const updateWebinar = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const updates = { ...req.body };
  if (updates.eventDate) {
    const parsed = new Date(updates.eventDate);
    if (Number.isNaN(parsed.getTime())) {
      throw new AppError(400, 'Invalid eventDate', 'INVALID_DATE');
    }
    updates.eventDate = parsed;
  }

  const event = await WebinarEvent.findByIdAndUpdate(id, { $set: updates }, { new: true });
  if (!event) throw new AppError(404, 'Webinar event not found', 'NOT_FOUND');

  await recordAuditLog({
    req,
    action: 'WEBINAR_EVENT_UPDATED',
    resourceType: 'WebinarEvent',
    resourceId: event._id,
    details: { updatedFields: Object.keys(updates) },
  });

  res.json({ success: true, data: event });
});

export const deleteWebinar = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const event = await WebinarEvent.findById(id);
  if (!event) throw new AppError(404, 'Webinar event not found', 'NOT_FOUND');

  await Promise.all([
    WebinarEmailLog.deleteMany({ eventId: id }),
    WebinarCampaign.deleteMany({ eventId: id }),
    WebinarRegistration.deleteMany({ eventId: id }),
    WebinarEvent.deleteOne({ _id: id }),
  ]);

  await recordAuditLog({
    req,
    action: 'WEBINAR_EVENT_DELETED',
    resourceType: 'WebinarEvent',
    resourceId: id,
    details: { title: event.title },
  });

  res.json({ success: true, message: 'Webinar event and associated records deleted.' });
});

export const listTemplates = asyncHandler(async (_req: Request, res: Response) => {
  const custom = await WebinarTemplate.find().sort({ createdAt: -1 }).lean();
  res.json({
    success: true,
    data: {
      builtInDefault: {
        name: 'Elite Digital Solutions – Official Webinar Invitation',
        subjectTemplate: DEFAULT_WEBINAR_SUBJECT,
        bodyTemplate: DEFAULT_WEBINAR_BODY_TEMPLATE,
      },
      customTemplates: custom,
    },
  });
});

export const createTemplate = asyncHandler(async (req: Request, res: Response) => {
  const { name, description, subjectTemplate, bodyTemplate } = req.body as {
    name: string;
    description?: string;
    subjectTemplate: string;
    bodyTemplate: string;
  };

  const tpl = await WebinarTemplate.create({
    name,
    description: description || '',
    subjectTemplate: sanitizeTemplateInput(subjectTemplate),
    bodyTemplate: sanitizeTemplateInput(bodyTemplate),
    createdBy: req.user!._id,
  });

  await recordAuditLog({
    req,
    action: 'WEBINAR_TEMPLATE_CREATED',
    resourceType: 'WebinarTemplate',
    resourceId: tpl._id,
    details: { name: tpl.name },
  });

  res.status(201).json({ success: true, data: tpl });
});

export const deleteTemplate = asyncHandler(async (req: Request, res: Response) => {
  const templateId = ensureValidObjectId(req.params.templateId, 'templateId');
  const deleted = await WebinarTemplate.findByIdAndDelete(templateId);
  if (!deleted) throw new AppError(404, 'Email template not found', 'NOT_FOUND');

  res.json({ success: true, message: 'Template deleted.' });
});

export const parseSpreadsheet = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const event = await WebinarEvent.findById(id).select('_id').lean();
  if (!event) throw new AppError(404, 'Webinar event not found', 'NOT_FOUND');

  if (!req.file) {
    throw new AppError(400, 'Please upload an Excel (.xlsx, .xls) or CSV (.csv) file.', 'FILE_REQUIRED');
  }

  const parsed = parseSpreadsheetBuffer(req.file.buffer, req.file.originalname);
  res.json({ success: true, data: parsed });
});

export const validateImportCandidates = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const event = await WebinarEvent.findById(id).select('_id').lean();
  if (!event) throw new AppError(404, 'Webinar event not found', 'NOT_FOUND');

  const { rows } = req.body as { rows: CandidateRegistrationInput[] };
  if (!Array.isArray(rows)) {
    throw new AppError(400, 'rows array is required', 'VALIDATION_ERROR');
  }

  const existing = await WebinarRegistration.find({ eventId: id }).select('email').lean();
  const existingSet = new Set(existing.map((r) => r.email.toLowerCase()));

  const report = validateAndClassifyRows(rows, existingSet);
  res.json({ success: true, data: report });
});

export const importRegistrations = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const event = await WebinarEvent.findById(id);
  if (!event) throw new AppError(404, 'Webinar event not found', 'NOT_FOUND');

  let recordsToValidate: CandidateRegistrationInput[] = [];
  let importedFrom = 'spreadsheet';
  let duplicateStrategy: 'skip' | 'update' = 'skip';

  // Support both multipart file upload directly and pre-mapped JSON records
  if (req.file) {
    importedFrom = req.file.originalname || 'spreadsheet';
    duplicateStrategy = req.body?.duplicateStrategy === 'update' ? 'update' : 'skip';
    const parsed = parseSpreadsheetBuffer(req.file.buffer, importedFrom);
    const map = parsed.suggestedMapping;
    recordsToValidate = parsed.rows.map((row, idx) => ({
      rowNumber: idx + 1,
      fullName: map.fullName ? row[map.fullName] : '',
      email: map.email ? row[map.email] : '',
      phone: map.phone ? row[map.phone] : '',
      collegeName: map.collegeName ? row[map.collegeName] : '',
      department: map.department ? row[map.department] : '',
      yearOfStudy: map.yearOfStudy ? row[map.yearOfStudy] : '',
      location: map.location ? row[map.location] : '',
      rawRow: row,
    }));
  } else {
    const parsedJson = importRegistrationsSchema.safeParse(req.body);
    if (!parsedJson.success) {
      throw new AppError(
        400,
        parsedJson.error.issues[0]?.message || 'Invalid import payload',
        'VALIDATION_ERROR'
      );
    }
    importedFrom = parsedJson.data.importedFrom || 'spreadsheet';
    duplicateStrategy = parsedJson.data.duplicateStrategy;
    recordsToValidate = parsedJson.data.records;
  }

  const [existingRegs, optOuts] = await Promise.all([
    WebinarRegistration.find({ eventId: id }).select('email').lean(),
    WebinarOptOut.find().select('email').lean(),
  ]);
  const existingSet = new Set(existingRegs.map((r) => r.email.toLowerCase()));
  const optOutSet = new Set(optOuts.map((o) => o.email.toLowerCase()));

  const report = validateAndClassifyRows(recordsToValidate, existingSet);
  const importBatchId = `BATCH-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  let insertedCount = 0;
  let updatedCount = 0;

  if (report.validRecords.length > 0) {
    const docs = report.validRecords.map((rec) => ({
      eventId: id,
      fullName: rec.fullName,
      email: rec.email,
      phone: rec.phone,
      collegeName: rec.collegeName,
      department: rec.department,
      yearOfStudy: rec.yearOfStudy,
      location: rec.location,
      importedFrom,
      importBatchId,
      rawRow: rec.rawRow,
      invitationStatus: optOutSet.has(rec.email) ? 'Unsubscribed' : 'Pending',
      unsubscribeToken: crypto.randomBytes(18).toString('hex'),
    }));

    const inserted = await WebinarRegistration.insertMany(docs, { ordered: false });
    insertedCount = inserted.length;
  }

  if (duplicateStrategy === 'update') {
    const existingDups = report.duplicateRecords.filter((d) => d.duplicateType === 'existing-db');
    for (const dup of existingDups) {
      const upd = await WebinarRegistration.updateOne(
        { eventId: id, email: dup.email },
        {
          $set: {
            fullName: dup.fullName,
            phone: dup.phone,
            collegeName: dup.collegeName,
            department: dup.department,
            yearOfStudy: dup.yearOfStudy,
            location: dup.location,
            importedFrom,
            importBatchId,
            ...(dup.rawRow ? { rawRow: dup.rawRow } : {}),
          },
        }
      );
      if (upd.modifiedCount > 0 || upd.matchedCount > 0) updatedCount += 1;
    }
  }

  await recordAuditLog({
    req,
    action: 'WEBINAR_REGISTRATIONS_IMPORTED',
    resourceType: 'WebinarEvent',
    resourceId: id,
    details: {
      importBatchId,
      importedFrom,
      duplicateStrategy,
      insertedCount,
      updatedCount,
      invalidCount: report.invalidCount,
      duplicateCount: report.duplicateCount,
    },
  });

  res.status(201).json({
    success: true,
    data: {
      importBatchId,
      insertedCount,
      updatedCount,
      summary: {
        totalExcelRows: report.totalExcelRows,
        validCount: report.validCount,
        invalidCount: report.invalidCount,
        duplicateCount: report.duplicateCount,
      },
      invalidRecords: report.invalidRecords,
      duplicateRecords: report.duplicateRecords,
    },
  });
});

export const addManualRegistration = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const event = await WebinarEvent.findById(id).select('_id title').lean();
  if (!event) throw new AppError(404, 'Webinar event not found', 'NOT_FOUND');

  const body = req.body as {
    fullName: string;
    email: string;
    phone?: string;
    collegeName?: string;
    department?: string;
    yearOfStudy?: string;
    location?: string;
    updateIfExists?: boolean;
  };
  const normalizedEmail = body.email.trim().toLowerCase();

  const existing = await WebinarRegistration.findOne({ eventId: id, email: normalizedEmail });
  if (existing) {
    if (!body.updateIfExists) {
      throw new AppError(
        409,
        'A student with this email is already registered for this webinar.',
        'DUPLICATE_EMAIL'
      );
    }
    existing.fullName = body.fullName.trim();
    existing.phone = (body.phone || '').trim();
    existing.collegeName = (body.collegeName || '').trim();
    existing.department = (body.department || '').trim();
    existing.yearOfStudy = (body.yearOfStudy || '').trim();
    existing.location = (body.location || '').trim();
    await existing.save();

    await recordAuditLog({
      req,
      action: 'WEBINAR_REGISTRATION_MANUAL_UPDATED',
      resourceType: 'WebinarRegistration',
      resourceId: existing._id,
      details: { eventId: String(id), email: normalizedEmail },
    });

    res.json({ success: true, data: existing, updated: true });
    return;
  }

  const optedOut = await WebinarOptOut.exists({ email: normalizedEmail });
  const created = await WebinarRegistration.create({
    eventId: id,
    fullName: body.fullName.trim(),
    email: normalizedEmail,
    phone: (body.phone || '').trim(),
    collegeName: (body.collegeName || '').trim(),
    department: (body.department || '').trim(),
    yearOfStudy: (body.yearOfStudy || '').trim(),
    location: (body.location || '').trim(),
    importedFrom: 'manual',
    importBatchId: 'MANUAL',
    invitationStatus: optedOut ? 'Unsubscribed' : 'Pending',
    unsubscribeToken: crypto.randomBytes(18).toString('hex'),
  });

  await recordAuditLog({
    req,
    action: 'WEBINAR_REGISTRATION_ADDED_MANUALLY',
    resourceType: 'WebinarRegistration',
    resourceId: created._id,
    details: { eventId: String(id), email: normalizedEmail },
  });

  res.status(201).json({ success: true, data: created, updated: false });
});

export const listRegistrations = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const { search = '', status, page = '1', limit = '25' } = req.query as Record<
    string,
    string | undefined
  >;

  const pageNum = Math.max(1, parseInt(page || '1', 10));
  const limitNum = Math.min(200, Math.max(1, parseInt(limit || '25', 10)));

  const filter: Record<string, unknown> = { eventId: id };
  if (status) filter.invitationStatus = status;
  if (search.trim()) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [{ fullName: rx }, { email: rx }, { collegeName: rx }, { department: rx }];
  }

  const [items, total] = await Promise.all([
    WebinarRegistration.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    WebinarRegistration.countDocuments(filter),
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

export const updateRegistration = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const registrationId = ensureValidObjectId(req.params.registrationId, 'registrationId');

  const updates = { ...req.body };
  if (updates.email) {
    updates.email = String(updates.email).trim().toLowerCase();
  }

  let updated;
  try {
    updated = await WebinarRegistration.findOneAndUpdate(
      { _id: registrationId, eventId: id },
      { $set: updates },
      { new: true }
    );
  } catch (err) {
    if ((err as { code?: number })?.code === 11000) {
      throw new AppError(409, 'Another registration with this email already exists for this event.', 'DUPLICATE_EMAIL');
    }
    throw err;
  }

  if (!updated) throw new AppError(404, 'Registration not found', 'NOT_FOUND');
  res.json({ success: true, data: updated });
});

export const deleteRegistration = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const registrationId = ensureValidObjectId(req.params.registrationId, 'registrationId');

  const deleted = await WebinarRegistration.findOneAndDelete({ _id: registrationId, eventId: id });
  if (!deleted) throw new AppError(404, 'Registration not found', 'NOT_FOUND');

  res.json({ success: true, message: 'Registration removed.' });
});

export const previewWebinarEmail = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const event = await WebinarEvent.findById(id);
  if (!event) throw new AppError(404, 'Webinar event not found', 'NOT_FOUND');

  const { registrationId, subjectTemplate, bodyTemplate, ctaLabel, whatsappGroupUrl } = req.body as {
    registrationId?: string;
    subjectTemplate: string;
    bodyTemplate: string;
    ctaLabel?: string;
    whatsappGroupUrl?: string;
  };

  let recipient: { fullName: string; email: string; collegeName?: string; unsubscribeToken?: string };
  if (registrationId) {
    const rid = ensureValidObjectId(registrationId, 'registrationId');
    const reg = await WebinarRegistration.findOne({ _id: rid, eventId: id }).lean();
    if (!reg) throw new AppError(404, 'Selected student registration not found', 'NOT_FOUND');
    recipient = reg;
  } else {
    const firstReg = await WebinarRegistration.findOne({ eventId: id }).sort({ createdAt: 1 }).lean();
    recipient = firstReg || {
      fullName: req.user!.name || 'Sample Student',
      email: req.user!.email,
      collegeName: 'Engineering Institute',
    };
  }

  const rendered = renderWebinarInvitationEmail({
    subjectTemplate,
    bodyTemplate,
    ctaLabel,
    vars: buildWebinarVars(event, recipient, whatsappGroupUrl),
  });

  res.json({
    success: true,
    data: {
      ...rendered,
      recipient: {
        fullName: recipient.fullName,
        email: recipient.email,
        collegeName: recipient.collegeName || '',
      },
    },
  });
});

export const sendTestWebinarEmail = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const event = await WebinarEvent.findById(id);
  if (!event) throw new AppError(404, 'Webinar event not found', 'NOT_FOUND');

  const { testEmail, registrationId, subjectTemplate, bodyTemplate, ctaLabel, whatsappGroupUrl } = req.body as {
    testEmail: string;
    registrationId?: string;
    subjectTemplate: string;
    bodyTemplate: string;
    ctaLabel?: string;
    whatsappGroupUrl?: string;
  };

  let recipient: { fullName: string; collegeName?: string; unsubscribeToken?: string } = {
    fullName: req.user!.name || 'Administrator',
    collegeName: 'Elite Digital Solutions',
  };
  if (registrationId) {
    const rid = ensureValidObjectId(registrationId, 'registrationId');
    const reg = await WebinarRegistration.findOne({ _id: rid, eventId: id }).lean();
    if (reg) recipient = reg;
  }

  const vars = buildWebinarVars(event, recipient, whatsappGroupUrl);
  const rendered = renderWebinarInvitationEmail({
    subjectTemplate,
    bodyTemplate,
    ctaLabel,
    vars,
  });

  const transporter = createPooledSmtpTransport();
  let dispatchResult;
  try {
    dispatchResult = await dispatchWebinarEmail(transporter, {
      to: testEmail,
      subject: `Preview: ${rendered.subject}`,
      html: rendered.html,
      text: rendered.text,
      unsubscribeUrl: vars.unsubscribeUrl,
      replyTo: event.contactEmail,
    });
  } finally {
    if (transporter && typeof transporter.close === 'function') transporter.close();
  }

  await recordAuditLog({
    req,
    action: 'WEBINAR_TEST_EMAIL_SENT',
    resourceType: 'WebinarEvent',
    resourceId: id,
    details: { testEmail, sent: dispatchResult.sent },
  });

  if (!dispatchResult.sent) {
    throw new AppError(
      400,
      dispatchResult.error || 'Unable to dispatch test email. Verify SMTP credentials.',
      dispatchResult.smtpConfigured ? 'SMTP_DELIVERY_FAILED' : 'SMTP_NOT_CONFIGURED'
    );
  }

  res.json({
    success: true,
    message: `Test invitation sent to ${testEmail}.`,
    data: { messageId: dispatchResult.messageId },
  });
});

export const createCampaign = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const event = await WebinarEvent.findById(id);
  if (!event) throw new AppError(404, 'Webinar event not found', 'NOT_FOUND');

  if (!event.title || !event.speakerName || !event.eventDate || !event.contactEmail) {
    throw new AppError(
      400,
      'Please complete all required webinar details before creating a campaign.',
      'INCOMPLETE_EVENT'
    );
  }

  const {
    campaignName,
    emailSubject,
    emailTemplate,
    customCtaLabel = 'JOIN WEBINAR',
    whatsappGroupUrl,
    targetMode = 'all',
    selectedRegistrationIds = [],
    excludedRegistrationIds = [],
  } = req.body as {
    campaignName?: string;
    emailSubject: string;
    emailTemplate: string;
    customCtaLabel?: string;
    whatsappGroupUrl?: string;
    targetMode?: 'all' | 'selected';
    selectedRegistrationIds?: string[];
    excludedRegistrationIds?: string[];
  };

  const regFilter: Record<string, unknown> = { eventId: id };
  if (targetMode === 'selected') {
    if (selectedRegistrationIds.length === 0) {
      throw new AppError(400, 'Select at least one recipient student.', 'NO_RECIPIENTS');
    }
    regFilter._id = {
      $in: selectedRegistrationIds.map((rid) => ensureValidObjectId(rid, 'registrationId')),
    };
  }
  if (excludedRegistrationIds.length > 0) {
    regFilter._id = {
      ...(typeof regFilter._id === 'object' && regFilter._id ? regFilter._id : {}),
      $nin: excludedRegistrationIds.map((rid) => ensureValidObjectId(rid, 'registrationId')),
    };
  }

  const [registrations, optOuts] = await Promise.all([
    WebinarRegistration.find(regFilter).sort({ createdAt: 1 }),
    WebinarOptOut.find().select('email').lean(),
  ]);

  if (registrations.length === 0) {
    throw new AppError(400, 'No valid imported student registrations found for this campaign.', 'NO_RECIPIENTS');
  }

  const optOutSet = new Set(optOuts.map((o) => o.email.toLowerCase()));
  const cleanSubject = sanitizeTemplateInput(emailSubject);
  const cleanTemplate = sanitizeTemplateInput(emailTemplate);

  const resolvedWhatsappUrl =
    whatsappGroupUrl !== undefined ? whatsappGroupUrl : event.whatsappGroupUrl || '';

  const campaign = await WebinarCampaign.create({
    eventId: id,
    campaignName: campaignName || `${event.title} – Campaign ${new Date().toLocaleDateString('en-IN')}`,
    emailSubject: cleanSubject,
    emailTemplate: cleanTemplate,
    customCtaLabel,
    whatsappGroupUrl: resolvedWhatsappUrl,
    targetMode,
    selectedRegistrationIds: targetMode === 'selected' ? registrations.map((r) => r._id) : [],
    excludedRegistrationIds: excludedRegistrationIds.map((rid) =>
      ensureValidObjectId(rid, 'registrationId')
    ),
    totalRecipients: registrations.length,
    queuedCount: 0,
    sentCount: 0,
    failedCount: 0,
    skippedCount: 0,
    campaignStatus: 'Draft',
    createdBy: req.user!._id,
  });

  const seenCampaignEmails = new Set<string>();
  const logDocs: Array<Record<string, unknown>> = [];
  let pendingCount = 0;
  let skippedCount = 0;

  for (const reg of registrations) {
    const email = reg.email.toLowerCase();
    if (seenCampaignEmails.has(email)) continue;
    seenCampaignEmails.add(email);

    const isOptedOut = reg.invitationStatus === 'Unsubscribed' || optOutSet.has(email);
    const rendered = renderWebinarInvitationEmail({
      subjectTemplate: cleanSubject,
      bodyTemplate: cleanTemplate,
      ctaLabel: customCtaLabel,
      vars: buildWebinarVars(event, reg, resolvedWhatsappUrl),
    });

    if (isOptedOut) skippedCount += 1;
    else pendingCount += 1;

    logDocs.push({
      eventId: id,
      campaignId: campaign._id,
      registrationId: reg._id,
      recipientName: reg.fullName,
      recipientEmail: email,
      collegeName: reg.collegeName || '',
      subject: rendered.subject,
      renderedHtml: rendered.html,
      renderedText: rendered.text,
      status: isOptedOut ? 'Skipped' : 'Pending',
      deliveryStatus: 'Pending',
      attemptCount: 0,
      lastError: isOptedOut ? 'Recipient opted out / unsubscribed' : undefined,
    });
  }

  await WebinarEmailLog.insertMany(logDocs, { ordered: false });
  campaign.totalRecipients = logDocs.length;
  campaign.queuedCount = pendingCount;
  campaign.skippedCount = skippedCount;
  await campaign.save();

  await recordAuditLog({
    req,
    action: 'WEBINAR_CAMPAIGN_CREATED',
    resourceType: 'WebinarCampaign',
    resourceId: campaign._id,
    details: { eventId: String(id), totalRecipients: logDocs.length },
  });

  res.status(201).json({ success: true, data: campaign });
});

export const startCampaign = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const campaignId = ensureValidObjectId(req.params.campaignId, 'campaignId');

  const campaign = await WebinarCampaign.findOne({ _id: campaignId, eventId: id });
  if (!campaign) throw new AppError(404, 'Campaign not found', 'NOT_FOUND');

  await WebinarEmailLog.updateMany(
    { campaignId, status: 'Pending' },
    { $set: { status: 'Queued' } }
  );

  campaign.campaignStatus = 'Sending';
  campaign.startedAt = campaign.startedAt || new Date();
  await campaign.save();

  const batchSize = Math.min(25, Math.max(1, Number(req.body?.batchSize) || 10));
  const batchStats = await executeCampaignBatch(campaignId, batchSize);
  const updated = await WebinarCampaign.findById(campaignId).lean();

  await recordAuditLog({
    req,
    action: 'WEBINAR_CAMPAIGN_STARTED',
    resourceType: 'WebinarCampaign',
    resourceId: campaignId,
    details: { ...batchStats },
  });

  res.json({ success: true, data: { campaign: updated, batch: batchStats } });
});

export const processCampaignBatch = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const campaignId = ensureValidObjectId(req.params.campaignId, 'campaignId');

  const campaign = await WebinarCampaign.findOne({ _id: campaignId, eventId: id });
  if (!campaign) throw new AppError(404, 'Campaign not found', 'NOT_FOUND');

  if (campaign.campaignStatus === 'Paused' || campaign.campaignStatus === 'Queued') {
    campaign.campaignStatus = 'Sending';
    await campaign.save();
  }

  const batchSize = Math.min(25, Math.max(1, Number(req.body?.batchSize) || 10));
  const batchStats = await executeCampaignBatch(campaignId, batchSize);
  const updated = await WebinarCampaign.findById(campaignId).lean();

  res.json({ success: true, data: { campaign: updated, batch: batchStats } });
});

export const listCampaigns = asyncHandler(async (req: Request, res: Response) => {
  const idParam = req.params.id;
  const filter: Record<string, unknown> = {};
  if (idParam && idParam !== 'all') {
    filter.eventId = ensureValidObjectId(idParam, 'webinarId');
  }

  const campaigns = await WebinarCampaign.find(filter)
    .populate('eventId', 'title eventDate startTime endTime meetingPlatform')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, data: campaigns });
});

export const getCampaignDetail = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const campaignId = ensureValidObjectId(req.params.campaignId, 'campaignId');

  const campaign = await WebinarCampaign.findOne({ _id: campaignId, eventId: id })
    .populate('eventId', 'title subtitle eventDate startTime endTime timezone meetingPlatform meetingLink speakerName')
    .lean();

  if (!campaign) throw new AppError(404, 'Campaign not found', 'NOT_FOUND');
  res.json({ success: true, data: campaign });
});

export const getCampaignLogs = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const campaignId = ensureValidObjectId(req.params.campaignId, 'campaignId');

  const { status, search = '', page = '1', limit = '50' } = req.query as Record<
    string,
    string | undefined
  >;
  const pageNum = Math.max(1, parseInt(page || '1', 10));
  const limitNum = Math.min(200, Math.max(1, parseInt(limit || '50', 10)));

  const filter: Record<string, unknown> = { eventId: id, campaignId };
  if (status) filter.status = status;
  if (search.trim()) {
    const rx = new RegExp(search.trim(), 'i');
    filter.$or = [{ recipientName: rx }, { recipientEmail: rx }, { collegeName: rx }];
  }

  const [items, total] = await Promise.all([
    WebinarEmailLog.find(filter)
      .sort({ createdAt: 1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    WebinarEmailLog.countDocuments(filter),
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

export const retryFailedEmails = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const campaignId = ensureValidObjectId(req.params.campaignId, 'campaignId');

  const campaign = await WebinarCampaign.findOne({ _id: campaignId, eventId: id });
  if (!campaign) throw new AppError(404, 'Campaign not found', 'NOT_FOUND');

  const reset = await WebinarEmailLog.updateMany(
    { campaignId, status: 'Failed' },
    { $set: { status: 'Queued', lastError: undefined } }
  );

  if (reset.modifiedCount === 0) {
    throw new AppError(400, 'There are no failed emails to retry in this campaign.', 'NO_FAILED_EMAILS');
  }

  campaign.campaignStatus = 'Sending';
  campaign.completedAt = undefined;
  await campaign.save();

  const batchStats = await executeCampaignBatch(campaignId, 10);
  const updated = await WebinarCampaign.findById(campaignId).lean();

  await recordAuditLog({
    req,
    action: 'WEBINAR_CAMPAIGN_RETRY_FAILED',
    resourceType: 'WebinarCampaign',
    resourceId: campaignId,
    details: { requeuedCount: reset.modifiedCount, ...batchStats },
  });

  res.json({
    success: true,
    data: { campaign: updated, requeuedCount: reset.modifiedCount, batch: batchStats },
  });
});

export const exportCampaignReport = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'webinarId');
  const campaignId = ensureValidObjectId(req.params.campaignId, 'campaignId');

  const [campaign, logs] = await Promise.all([
    WebinarCampaign.findOne({ _id: campaignId, eventId: id }).lean(),
    WebinarEmailLog.find({ eventId: id, campaignId }).sort({ createdAt: 1 }).lean(),
  ]);

  if (!campaign) throw new AppError(404, 'Campaign not found', 'NOT_FOUND');

  const headers = [
    'Student Name',
    'Email',
    'College',
    'Send Status',
    'Delivery Status',
    'Attempts',
    'Provider Message ID',
    'Sent At',
    'Error',
  ];

  const csvRows = [
    headers.map(neutralizeCsvFormula).join(','),
    ...logs.map((log) =>
      [
        log.recipientName,
        log.recipientEmail,
        log.collegeName || '',
        log.status,
        log.deliveryStatus || 'Pending',
        log.attemptCount,
        log.providerMessageId || '',
        log.sentAt ? new Date(log.sentAt).toISOString() : '',
        log.lastError || '',
      ]
        .map(neutralizeCsvFormula)
        .join(',')
    ),
  ];

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="webinar_campaign_${campaignId}.csv"`
  );
  res.send(csvRows.join('\n'));
});

export const getUnsubscribeInfo = asyncHandler(async (req: Request, res: Response) => {
  const token = String(req.params.token || '').trim();
  const reg = await WebinarRegistration.findOne({ unsubscribeToken: token })
    .populate('eventId', 'title organizer contactEmail')
    .lean();

  if (!reg) {
    throw new AppError(404, 'Invalid or expired invitation preference link.', 'NOT_FOUND');
  }

  const eventObj = reg.eventId as unknown as {
    title?: string;
    organizer?: string;
    contactEmail?: string;
  } | null;

  res.json({
    success: true,
    data: {
      email: reg.email,
      fullName: reg.fullName,
      status: reg.invitationStatus,
      eventTitle: eventObj?.title || 'Webinar Event',
      organizer: eventObj?.organizer || 'Elite Digital Solutions',
    },
  });
});

export const confirmUnsubscribe = asyncHandler(async (req: Request, res: Response) => {
  const token = String(req.params.token || '').trim();
  const { reason = 'Unsubscribed by recipient' } = (req.body || {}) as { reason?: string };

  const reg = await WebinarRegistration.findOne({ unsubscribeToken: token });
  if (!reg) {
    throw new AppError(404, 'Invalid or expired invitation preference link.', 'NOT_FOUND');
  }

  reg.invitationStatus = 'Unsubscribed';
  reg.unsubscribedAt = new Date();
  await reg.save();

  await WebinarOptOut.findOneAndUpdate(
    { email: reg.email.toLowerCase() },
    {
      $set: {
        email: reg.email.toLowerCase(),
        reason: String(reason).slice(0, 300),
        unsubscribedFromEventId: reg.eventId,
      },
    },
    { upsert: true, new: true }
  );

  res.json({
    success: true,
    message: 'You have been unsubscribed from future webinar and event invitations.',
  });
});
