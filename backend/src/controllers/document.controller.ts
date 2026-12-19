import { Request, Response } from 'express';
import { uploadBufferToGridFS, downloadBufferFromGridFS } from '../config/gridfs';
import { DocumentRecord, DocumentCategory } from '../models/Document';
import { Intern } from '../models/Intern';
import { Enrollment } from '../models/Enrollment';
import { Setting } from '../models/Setting';
import { generateOfferLetterPdf } from '../services/pdf.service';
import { createBulkNotifications, createNotification } from '../services/notification.service';
import { getPortalBaseUrl, sendPortalEmail } from '../services/email.service';
import { User } from '../models/User';
import { recordAuditLog } from '../services/audit.service';
import { runSeedLearningMaterials } from '../scripts/seedLearningMaterials';
import { AppError, asyncHandler, ensureValidObjectId } from '../utils/errors';

async function canAccessDocument(req: Request, doc: InstanceType<typeof DocumentRecord>): Promise<boolean> {
  const role = req.user!.role;
  if (role === 'SUPER_ADMIN' || role === 'ADMIN') return true;

  if (role === 'MENTOR') {
    if (doc.accessScope === 'ALL_INTERNS' || doc.accessScope === 'BATCH' || doc.accessScope === 'COURSE') {
      return true;
    }
    if (doc.ownerInternId && req.mentorProfile) {
      const intern = await Intern.findById(doc.ownerInternId).select('mentorId');
      return Boolean(intern && String(intern.mentorId) === String(req.mentorProfile._id));
    }
    return false;
  }

  // STUDENT access verification
  const intern = req.internProfile;
  if (!intern) return false;

  if (doc.accessScope === 'ALL_INTERNS') return true;
  if (doc.accessScope === 'INTERN_ONLY') {
    return Boolean(doc.ownerInternId && String(doc.ownerInternId) === String(intern._id));
  }
  if (doc.accessScope === 'BATCH') {
    return Boolean(doc.batchId && intern.batchId && String(doc.batchId) === String(intern.batchId));
  }
  if (doc.accessScope === 'COURSE' && doc.courseId) {
    const enrolled = await Enrollment.exists({
      internId: intern._id,
      courseId: doc.courseId,
      status: { $ne: 'Dropped' },
    });
    return Boolean(enrolled);
  }
  return false;
}

function parseDateInput(raw: string, fieldName: string): Date {
  const trimmed = raw.trim();
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? `${trimmed}T12:00:00.000Z` : trimmed;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError(400, `Invalid ${fieldName}`, 'INVALID_DATE');
  }
  return parsed;
}

export const generateOfferLetter = asyncHandler(async (req: Request, res: Response) => {
  const {
    internId,
    issueDate,
    offerValidTill,
    startDate,
    endDate,
    durationLabel,
    engagementType,
    monthlyStipend,
    totalStipend,
    reportingTo,
    workLocation,
    authorizeSignatureStamp,
    reason,
  } = req.body as {
    internId: string;
    issueDate?: string;
    offerValidTill?: string;
    startDate?: string;
    endDate?: string;
    durationLabel?: string;
    engagementType?: string;
    monthlyStipend?: number;
    totalStipend?: number;
    reportingTo?: string;
    workLocation?: string;
    authorizeSignatureStamp?: boolean;
    reason?: string;
  };
  const iid = ensureValidObjectId(internId, 'internId');

  const intern = await Intern.findById(iid).populate('userId', 'name email');
  if (!intern) throw new AppError(404, 'Intern profile not found', 'NOT_FOUND');

  let internPeriodUpdated = false;
  if (startDate) {
    intern.startDate = parseDateInput(startDate, 'startDate');
    internPeriodUpdated = true;
  }
  if (endDate) {
    intern.endDate = parseDateInput(endDate, 'endDate');
    internPeriodUpdated = true;
  }
  if (durationLabel && durationLabel.trim()) {
    intern.durationLabel = durationLabel.trim();
    internPeriodUpdated = true;
  }
  if (intern.endDate <= intern.startDate) {
    throw new AppError(400, 'End date must be after start date', 'INVALID_DATES');
  }

  const studentUser = intern.userId as unknown as { name: string; email: string };
  const settings = (await Setting.findOne({ key: 'platform' })) || (await Setting.create({ key: 'platform' }));

  const existingOffer = await DocumentRecord.findOne({
    ownerInternId: intern._id,
    category: 'Offer Letters',
  }).sort({ createdAt: -1 });

  const nextVersion = existingOffer ? existingOffer.version + 1 : 1;
  const issuedOn = issueDate ? parseDateInput(issueDate, 'issueDate') : new Date();
  const refPrefix = settings.offerLetterPrefix || 'EDS/OL';
  const refSeq = String((await DocumentRecord.countDocuments({ category: 'Offer Letters' })) + 1).padStart(2, '0');
  const istParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(issuedOn);
  const istYear = istParts.find((p) => p.type === 'year')?.value || String(issuedOn.getUTCFullYear());
  const istMonth =
    istParts.find((p) => p.type === 'month')?.value ||
    String(issuedOn.getUTCMonth() + 1).padStart(2, '0');
  const dateSegment = `${istYear}-${istMonth}`;
  const referenceId = `${refPrefix}/${dateSegment}-${refSeq}${nextVersion > 1 ? `-V${nextVersion}` : ''}`;

  const resolvedMonthlyStipend =
    monthlyStipend !== undefined ? Number(monthlyStipend) : Number(intern.monthlyStipend || 0);
  const resolvedEngagementType =
    engagementType ||
    intern.engagementType ||
    (resolvedMonthlyStipend > 0 ? 'Fixed-term Internship (Stipend-based)' : 'Fixed-term Internship');
  const validTillDate = offerValidTill ? parseDateInput(offerValidTill, 'offerValidTill') : undefined;
  const includeSig =
    authorizeSignatureStamp !== undefined
      ? Boolean(authorizeSignatureStamp)
      : Boolean(settings.includeAuthorizedSignature);
  const includeStamp =
    authorizeSignatureStamp !== undefined
      ? Boolean(authorizeSignatureStamp)
      : Boolean(settings.includeCompanyStamp);

  const pdfBuffer = await generateOfferLetterPdf({
    referenceId,
    companyName: settings.companyName,
    companyWebsite: settings.companyWebsite,
    companyAddress: settings.location,
    companyEmail: settings.contactEmail,
    companyPhone: settings.contactPhone,
    udyamRegNo: settings.udyamRegNo || 'UDYAM-AP-15-0033279',
    studentName: studentUser.name,
    studentEmail: studentUser.email,
    college: intern.college,
    internshipRole: intern.internshipRole,
    technologyDomain: intern.technologyDomain,
    startDate: intern.startDate,
    endDate: intern.endDate,
    durationLabel: intern.durationLabel,
    mode: intern.mode,
    issueDate: issuedOn,
    offerValidTill: validTillDate,
    engagementType: resolvedEngagementType,
    monthlyStipend: resolvedMonthlyStipend,
    totalStipend,
    reportingTo,
    workLocation,
    authorityName: settings.issuingAuthorityName,
    authorityTitle: settings.issuingAuthorityTitle,
    includeAuthorizedSignature: includeSig,
    includeCompanyStamp: includeStamp,
  });

  const fileName = `Offer_Letter_${intern.internCode}_v${nextVersion}.pdf`;
  const gridFsFileId = await uploadBufferToGridFS(pdfBuffer, fileName, 'application/pdf', {
    internId: String(intern._id),
    referenceId,
    category: 'Offer Letters',
  });

  const offerMetaPayload = {
    studentName: studentUser.name,
    studentEmail: studentUser.email,
    internshipRole: intern.internshipRole,
    technologyDomain: intern.technologyDomain,
    startDate: intern.startDate,
    endDate: intern.endDate,
    durationLabel: intern.durationLabel,
    mode: intern.mode,
    issueDate: issuedOn,
    engagementType: resolvedEngagementType,
    monthlyStipend: resolvedMonthlyStipend,
    totalStipend,
    offerValidTill: validTillDate,
    reportingTo,
    workLocation,
    authorizedSigned: includeSig,
  };

  let docRecord;
  if (existingOffer) {
    existingOffer.revisions.push({
      version: existingOffer.version,
      gridFsFileId: existingOffer.gridFsFileId,
      referenceId: existingOffer.referenceId,
      generatedAt: existingOffer.updatedAt,
      generatedBy: existingOffer.uploadedBy,
      reason: reason || 'Regenerated offer letter',
    });
    existingOffer.gridFsFileId = gridFsFileId;
    existingOffer.fileName = fileName;
    existingOffer.sizeBytes = pdfBuffer.length;
    existingOffer.referenceId = referenceId;
    existingOffer.version = nextVersion;
    existingOffer.issueStatus = 'Revised';
    existingOffer.issuingAuthority = {
      name: settings.issuingAuthorityName,
      title: settings.issuingAuthorityTitle,
    };
    existingOffer.offerMetadata = offerMetaPayload;
    existingOffer.uploadedBy = req.user!._id;
    docRecord = await existingOffer.save();
  } else {
    docRecord = await DocumentRecord.create({
      title: `Internship Offer Letter - ${studentUser.name}`,
      description: `Official internship offer letter for ${intern.internshipRole}`,
      category: 'Offer Letters',
      fileName,
      mimeType: 'application/pdf',
      sizeBytes: pdfBuffer.length,
      gridFsFileId,
      ownerInternId: intern._id,
      accessScope: 'INTERN_ONLY',
      referenceId,
      issueStatus: 'Issued',
      issuingAuthority: {
        name: settings.issuingAuthorityName,
        title: settings.issuingAuthorityTitle,
      },
      offerMetadata: offerMetaPayload,
      version: 1,
      revisions: [],
      uploadedBy: req.user!._id,
    });
  }

  if (intern.status === 'Selected') {
    intern.status = 'Offered';
    internPeriodUpdated = true;
  }
  if (internPeriodUpdated) {
    await intern.save();
  }

  await createNotification({
    userId: intern.userId,
    type: 'OFFER_LETTER',
    title: nextVersion > 1 ? 'Updated Offer Letter Issued' : 'Internship Offer Letter Issued',
    message: `Your official internship offer letter (${referenceId}) for ${intern.internshipRole} is now available in My Documents.`,
    link: '/student/documents',
    metadata: { documentId: String(docRecord._id), referenceId },
  });

  await recordAuditLog({
    req,
    action: nextVersion > 1 ? 'OFFER_LETTER_REGENERATED' : 'OFFER_LETTER_GENERATED',
    resourceType: 'Document',
    resourceId: docRecord._id,
    details: { internId: String(intern._id), referenceId, version: nextVersion },
  });

  const mailResult = await sendPortalEmail({
    to: studentUser.email,
    subject:
      nextVersion > 1
        ? `Revised Internship Offer Letter (${referenceId}) - Elite CareerHub`
        : `Internship Offer Letter (${referenceId}) - Elite CareerHub`,
    recipientName: studentUser.name,
    badge: nextVersion > 1 ? 'Revised Offer Letter' : 'Internship Offer Letter',
    heading: `Offer Letter for ${intern.internshipRole}`,
    paragraphs: [
      `Congratulations! Your official internship offer letter (${referenceId}) from Elite Digital Solutions is attached to this email as a PDF.`,
      'Please sign in to Elite CareerHub to review the terms and formally click Accept Offer.',
    ],
    details: [
      { label: 'Reference ID', value: referenceId },
      {
        label: 'Offer Date',
        value: issuedOn.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          timeZone: 'Asia/Kolkata',
        }),
      },
      { label: 'Intern ID', value: intern.internCode },
      { label: 'Role', value: intern.internshipRole },
      { label: 'Domain', value: intern.technologyDomain },
      { label: 'Duration & Mode', value: `${intern.durationLabel} (${intern.mode})` },
    ],
    ctaLabel: 'Review & Accept Offer in Portal',
    ctaUrl: `${getPortalBaseUrl()}/student/documents`,
    attachments: [
      {
        filename: fileName,
        content: pdfBuffer,
        contentType: 'application/pdf',
      },
    ],
  });

  res.status(201).json({
    success: true,
    data: docRecord,
    emailSent: mailResult.emailSent,
    smtpConfigured: mailResult.smtpConfigured,
    ...(mailResult.error && mailResult.smtpConfigured ? { emailError: mailResult.error } : {}),
  });
});

export const uploadDocument = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError(400, 'File upload is required', 'FILE_REQUIRED');
  }

  const {
    title,
    description,
    category = 'Other Approved Documents',
    accessScope = 'ALL_INTERNS',
    ownerInternId,
    batchId,
    courseId,
    assignmentId,
  } = req.body as Record<string, string | undefined>;

  if (!title?.trim()) {
    throw new AppError(400, 'Document title is required', 'TITLE_REQUIRED');
  }

  const gridFsFileId = await uploadBufferToGridFS(
    req.file.buffer,
    req.file.originalname,
    req.file.mimetype,
    { uploadedBy: String(req.user!._id), category }
  );

  const doc = await DocumentRecord.create({
    title: title.trim(),
    description: description?.trim(),
    category: category as DocumentCategory,
    fileName: req.file.originalname,
    mimeType: req.file.mimetype,
    sizeBytes: req.file.size,
    gridFsFileId,
    accessScope: accessScope as InstanceType<typeof DocumentRecord>['accessScope'],
    ownerInternId: ownerInternId ? ensureValidObjectId(ownerInternId, 'ownerInternId') : undefined,
    batchId: batchId ? ensureValidObjectId(batchId, 'batchId') : undefined,
    courseId: courseId ? ensureValidObjectId(courseId, 'courseId') : undefined,
    assignmentId: assignmentId ? ensureValidObjectId(assignmentId, 'assignmentId') : undefined,
    uploadedBy: req.user!._id,
  });

  await recordAuditLog({
    req,
    action: 'DOCUMENT_UPLOADED',
    resourceType: 'Document',
    resourceId: doc._id,
    details: { title: doc.title, category: doc.category, accessScope: doc.accessScope },
  });

  res.status(201).json({ success: true, data: doc });
});

export const listDocuments = asyncHandler(async (req: Request, res: Response) => {
  const { category, ownerInternId } = req.query as Record<string, string | undefined>;
  const filter: Record<string, unknown> = {};
  if (category) filter.category = category;

  if (req.user!.role === 'STUDENT') {
    const intern = req.internProfile;
    if (!intern) throw new AppError(404, 'Intern profile not found', 'NOT_FOUND');
    const enrolledCourseIds = (
      await Enrollment.find({ internId: intern._id, status: { $ne: 'Dropped' } }).select('courseId')
    ).map((e) => e.courseId);

    filter.$or = [
      { accessScope: 'ALL_INTERNS' },
      { accessScope: 'INTERN_ONLY', ownerInternId: intern._id },
      ...(intern.batchId ? [{ accessScope: 'BATCH', batchId: intern.batchId }] : []),
      ...(enrolledCourseIds.length > 0
        ? [{ accessScope: 'COURSE', courseId: { $in: enrolledCourseIds } }]
        : []),
    ];
  } else if (ownerInternId) {
    filter.ownerInternId = ensureValidObjectId(ownerInternId, 'ownerInternId');
  }

  const docs = await DocumentRecord.find(filter)
    .populate({ path: 'ownerInternId', select: 'internCode userId', populate: { path: 'userId', select: 'name email' } })
    .sort({ createdAt: -1 });

  res.json({ success: true, data: docs });
});

export const provisionLearningMaterials = asyncHandler(async (req: Request, res: Response) => {
  const result = await runSeedLearningMaterials(req.user!._id);

  await recordAuditLog({
    req,
    action: 'LEARNING_MATERIALS_PROVISIONED',
    resourceType: 'Document',
    details: {
      materialsSeeded: result.materialsSeeded,
      references: result.materials.map((material) => material.referenceId),
    },
  });

  res.json({ success: true, data: result });
});

export const getDocumentMetadata = asyncHandler(async (req: Request, res: Response) => {
  const docId = ensureValidObjectId(req.params.id, 'documentId');
  const doc = await DocumentRecord.findById(docId);
  if (!doc) throw new AppError(404, 'Document not found', 'NOT_FOUND');

  const allowed = await canAccessDocument(req, doc);
  if (!allowed) {
    throw new AppError(403, 'You are not authorized to access this document', 'FORBIDDEN');
  }

  res.json({ success: true, data: doc });
});

export const downloadDocumentFile = asyncHandler(async (req: Request, res: Response) => {
  const docId = ensureValidObjectId(req.params.id, 'documentId');
  const doc = await DocumentRecord.findById(docId);
  if (!doc) throw new AppError(404, 'Document not found', 'NOT_FOUND');

  const allowed = await canAccessDocument(req, doc);
  if (!allowed) {
    throw new AppError(403, 'You are not authorized to download this document', 'FORBIDDEN');
  }

  const disposition = req.query.inline === 'true' ? 'inline' : 'attachment';
  const buffer = await downloadBufferFromGridFS(doc.gridFsFileId);

  res.setHeader('Content-Type', doc.mimeType || 'application/octet-stream');
  res.setHeader('Content-Disposition', `${disposition}; filename="${encodeURIComponent(doc.fileName)}"`);
  res.setHeader('Content-Length', buffer.length);
  res.send(buffer);
});

export const acceptOfferLetter = asyncHandler(async (req: Request, res: Response) => {
  const intern = req.internProfile;
  if (!intern) {
    throw new AppError(404, 'Intern profile not found', 'NOT_FOUND');
  }

  const docId = ensureValidObjectId(req.params.id, 'documentId');
  const doc = await DocumentRecord.findById(docId);
  if (!doc || doc.category !== 'Offer Letters') {
    throw new AppError(404, 'Offer letter not found', 'NOT_FOUND');
  }

  if (!doc.ownerInternId || String(doc.ownerInternId) !== String(intern._id)) {
    throw new AppError(403, 'You are not authorized to accept this offer letter', 'FORBIDDEN');
  }

  if (doc.issueStatus === 'Revoked') {
    throw new AppError(400, 'This offer letter has been revoked and cannot be accepted', 'OFFER_REVOKED');
  }

  if (doc.offerMetadata?.acceptedAt) {
    throw new AppError(400, 'This offer letter has already been accepted', 'OFFER_ALREADY_ACCEPTED');
  }

  if (doc.offerMetadata?.offerValidTill) {
    const validEnd = new Date(doc.offerMetadata.offerValidTill);
    validEnd.setUTCHours(23, 59, 59, 999);
    if (new Date() > validEnd) {
      throw new AppError(
        400,
        'This offer letter validity period has expired. Please contact an administrator for a revised offer.',
        'OFFER_EXPIRED'
      );
    }
  }

  const { place = '' } = req.body as { place?: string };
  const acceptedAt = new Date();

  doc.offerMetadata = {
    ...(doc.offerMetadata || {
      studentName: req.user!.name,
      studentEmail: req.user!.email,
      internshipRole: intern.internshipRole,
      technologyDomain: intern.technologyDomain,
      startDate: intern.startDate,
      endDate: intern.endDate,
      durationLabel: intern.durationLabel,
      mode: intern.mode,
      issueDate: doc.createdAt,
    }),
    acceptedAt,
    acceptedByName: req.user!.name,
    acceptedPlace: place.trim(),
  };
  doc.markModified('offerMetadata');
  await doc.save();

  const nextStatus =
    intern.status === 'Selected' || intern.status === 'Offered' ? 'Accepted' : intern.status;
  const [updatedIntern, adminUsers] = await Promise.all([
    Intern.findByIdAndUpdate(
      intern._id,
      { $set: { status: nextStatus, offerAcceptedAt: acceptedAt } },
      { new: true }
    ).lean(),
    User.find({
      role: { $in: ['SUPER_ADMIN', 'ADMIN'] },
      isActive: true,
    })
      .select('_id')
      .lean(),
  ]);

  await createBulkNotifications(
    adminUsers.map((u) => u._id),
    {
      type: 'OFFER_LETTER',
      title: 'Offer Letter Accepted',
      message: `${req.user!.name} (${intern.internCode}) accepted Offer Letter ${doc.referenceId || ''}.`,
      link: `/admin/interns/${intern._id}`,
      metadata: {
        internId: String(intern._id),
        documentId: String(doc._id),
        referenceId: doc.referenceId,
      },
    }
  );

  await createNotification({
    userId: req.user!._id,
    type: 'OFFER_LETTER',
    title: 'Offer Acceptance Recorded',
    message: `You have formally accepted Offer Letter ${doc.referenceId || ''} for ${intern.internshipRole}.`,
    link: '/student/internship',
    metadata: { documentId: String(doc._id), referenceId: doc.referenceId },
  });

  await recordAuditLog({
    req,
    action: 'OFFER_LETTER_ACCEPTED',
    resourceType: 'Document',
    resourceId: doc._id,
    details: {
      internId: String(intern._id),
      referenceId: doc.referenceId,
      acceptedPlace: place.trim(),
    },
  });

  res.json({
    success: true,
    data: {
      document: doc,
      intern: updatedIntern || intern,
    },
  });
});
