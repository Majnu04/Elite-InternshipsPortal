import { Request, Response } from 'express';
import { env } from '../config/env';
import { uploadBufferToGridFS, downloadBufferFromGridFS } from '../config/gridfs';
import { Certificate } from '../models/Certificate';
import { Intern } from '../models/Intern';
import { Setting } from '../models/Setting';
import { computeInternMetrics } from '../services/internMetrics.service';
import { generateCertificatePdf } from '../services/pdf.service';
import { createNotification } from '../services/notification.service';
import { sendPortalEmail } from '../services/email.service';
import { recordAuditLog } from '../services/audit.service';
import { AppError, asyncHandler, ensureValidObjectId } from '../utils/errors';

async function generateUniqueCertificateId(prefix: string): Promise<string> {
  const year = new Date().getFullYear();
  const count = await Certificate.countDocuments();
  let seq = count + 1;
  while (true) {
    const id = `${prefix}-${year}-${String(seq).padStart(5, '0')}`;
    const exists = await Certificate.exists({ certificateId: id });
    if (!exists) return id;
    seq += 1;
  }
}

export const checkCertificateEligibility = asyncHandler(async (req: Request, res: Response) => {
  const internId = ensureValidObjectId(req.params.internId, 'internId');
  const intern = await Intern.findById(internId).populate('userId', 'name email');
  if (!intern) throw new AppError(404, 'Intern not found', 'NOT_FOUND');

  const metrics = await computeInternMetrics(intern._id);
  const existing = await Certificate.findOne({ internId: intern._id, status: 'Issued' });

  res.json({
    success: true,
    data: {
      intern,
      metrics,
      existingCertificate: existing,
    },
  });
});

export const generateCertificate = asyncHandler(async (req: Request, res: Response) => {
  const { internId, completionDate, overrideNotes } = req.body as {
    internId: string;
    completionDate?: string;
    overrideNotes?: string;
  };
  const iid = ensureValidObjectId(internId, 'internId');
  const intern = await Intern.findById(iid).populate('userId', 'name email');
  if (!intern) throw new AppError(404, 'Intern not found', 'NOT_FOUND');

  const metrics = await computeInternMetrics(intern._id);
  if (!metrics.certificateEligibility.eligible) {
    throw new AppError(
      400,
      `Certificate cannot be generated: ${metrics.certificateEligibility.reasons.join('; ')}`,
      'CERTIFICATE_INELIGIBLE',
      { reasons: metrics.certificateEligibility.reasons }
    );
  }

  const existingActive = await Certificate.findOne({ internId: intern._id, status: 'Issued' });
  if (existingActive) {
    throw new AppError(
      409,
      `An active certificate (${existingActive.certificateId}) already exists for this intern`,
      'CERTIFICATE_ALREADY_EXISTS'
    );
  }

  const settings = (await Setting.findOne({ key: 'platform' })) || (await Setting.create({ key: 'platform' }));
  const studentUser = intern.userId as unknown as { name: string; email: string };
  const certPrefix = settings.certificatePrefix || 'EDS-CERT';
  const certificateId = await generateUniqueCertificateId(certPrefix);

  const reqOrigin = req.get('host') ? `${req.protocol}://${req.get('host')}` : '';
  // Prefer the configured public portal URL so certificate verification links always
  // resolve to the official domain, even when the request arrives via an alias.
  const configuredFrontend = (process.env.FRONTEND_URL || env.frontendUrl || '')
    .split(',')[0]
    .trim()
    .replace(/\/$/, '');
  const baseFrontend = configuredFrontend || reqOrigin;
  const verificationUrl = `${baseFrontend}/verify-certificate/${certificateId}`;
  const compDate = completionDate
    ? new Date(completionDate)
    : intern.completionApprovedAt || intern.endDate;
  const issuedAt = new Date();

  const pdfBuffer = await generateCertificatePdf({
    certificateId,
    companyName: settings.companyName,
    companyWebsite: settings.companyWebsite,
    companyAddress: settings.location,
    udyamRegNo: settings.udyamRegNo,
    studentName: studentUser.name,
    internCode: intern.internCode,
    internshipRole: intern.internshipRole,
    internshipDomain: intern.technologyDomain,
    internshipDuration: intern.durationLabel,
    startDate: intern.startDate,
    endDate: intern.endDate,
    completionDate: compDate,
    issuedAt,
    authorityName: settings.issuingAuthorityName,
    authorityTitle: settings.issuingAuthorityTitle,
    verificationUrl,
  });

  const gridFsFileId = await uploadBufferToGridFS(
    pdfBuffer,
    `Certificate_${certificateId}.pdf`,
    'application/pdf',
    { certificateId, internId: String(intern._id) }
  );

  const certificate = await Certificate.create({
    certificateId,
    internId: intern._id,
    studentName: studentUser.name,
    internshipDomain: intern.technologyDomain,
    internshipDuration: intern.durationLabel,
    completionDate: compDate,
    issuedAt,
    issuedBy: req.user!._id,
    issuingAuthorityName: settings.issuingAuthorityName,
    issuingAuthorityTitle: settings.issuingAuthorityTitle,
    verificationUrl,
    status: 'Issued',
    gridFsFileId,
    history: [
      {
        action: 'Issued',
        actorId: req.user!._id,
        timestamp: issuedAt,
        notes: overrideNotes || 'Approved internship completion certificate issued',
      },
    ],
  });

  await createNotification({
    userId: intern.userId,
    type: 'CERTIFICATE_ISSUED',
    title: 'Internship Completion Certificate Issued',
    message: `Your official completion certificate (${certificateId}) has been issued and is available for download.`,
    link: '/student/certificates',
    metadata: { certificateId },
  });

  await recordAuditLog({
    req,
    action: 'CERTIFICATE_ISSUED',
    resourceType: 'Certificate',
    resourceId: certificate._id,
    details: { certificateId, internId: String(intern._id) },
  });

  const mailResult = await sendPortalEmail({
    to: studentUser.email,
    subject: `Internship Completion Certificate (${certificateId}) - Elite CareerHub`,
    recipientName: studentUser.name,
    badge: 'Completion Certificate',
    heading: 'Your Internship Completion Certificate Has Been Issued',
    paragraphs: [
      `Congratulations on completing your ${intern.technologyDomain} internship with Elite Digital Solutions!`,
      'Your official completion certificate PDF with QR verification is attached to this email. Verify it any time at the official Elite CareerHub certificate verification page.',
    ],
    details: [
      { label: 'Certificate ID', value: certificateId },
      { label: 'Domain', value: intern.technologyDomain },
      { label: 'Duration', value: intern.durationLabel },
    ],
    ctaLabel: 'Verify Certificate Online',
    ctaUrl: verificationUrl,
    attachments: [
      {
        filename: `Certificate_${certificateId}.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf',
      },
    ],
  });

  res.status(201).json({
    success: true,
    data: certificate,
    emailSent: mailResult.emailSent,
    smtpConfigured: mailResult.smtpConfigured,
  });
});

export const listCertificates = asyncHandler(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = {};
  if (req.user!.role === 'STUDENT') {
    if (!req.internProfile) throw new AppError(404, 'Intern profile not found', 'NOT_FOUND');
    filter.internId = req.internProfile._id;
  }

  const certificates = await Certificate.find(filter)
    .populate({
      path: 'internId',
      select: 'internCode internshipRole technologyDomain userId',
      populate: { path: 'userId', select: 'name email' },
    })
    .populate('issuedBy', 'name role')
    .sort({ issuedAt: -1 });

  res.json({ success: true, data: certificates });
});

export const downloadCertificatePdf = asyncHandler(async (req: Request, res: Response) => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const cert = await Certificate.findOne({
    $or: [
      ...(rawId.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: rawId }] : []),
      { certificateId: rawId },
    ],
  });
  if (!cert) throw new AppError(404, 'Certificate not found', 'NOT_FOUND');

  if (req.user!.role === 'STUDENT') {
    if (!req.internProfile || String(cert.internId) !== String(req.internProfile._id)) {
      throw new AppError(403, 'You are not authorized to download this certificate', 'FORBIDDEN');
    }
  }

  const buffer = await downloadBufferFromGridFS(cert.gridFsFileId);
  const disposition = req.query.inline === 'true' ? 'inline' : 'attachment';
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `${disposition}; filename="Certificate_${cert.certificateId}.pdf"`
  );
  res.setHeader('Content-Length', buffer.length);
  res.send(buffer);
});

export const revokeCertificate = asyncHandler(async (req: Request, res: Response) => {
  const certId = ensureValidObjectId(req.params.id, 'certificateRecordId');
  const cert = await Certificate.findById(certId);
  if (!cert) throw new AppError(404, 'Certificate not found', 'NOT_FOUND');

  const reason = req.body?.reason || 'Revoked by administrator';
  cert.status = 'Revoked';
  cert.revokedAt = new Date();
  cert.revokedBy = req.user!._id;
  cert.revokedReason = reason;
  cert.history.push({
    action: 'Revoked',
    actorId: req.user!._id,
    timestamp: new Date(),
    notes: reason,
  });
  await cert.save();

  await recordAuditLog({
    req,
    action: 'CERTIFICATE_REVOKED',
    resourceType: 'Certificate',
    resourceId: cert._id,
    details: { certificateId: cert.certificateId, reason },
  });

  res.json({ success: true, data: cert });
});

// Public verification endpoint - intentionally returns ONLY public certificate metadata, never private student contact info
export const verifyCertificatePublic = asyncHandler(async (req: Request, res: Response) => {
  const rawCertId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const certificateId = rawCertId.trim();
  const cert = await Certificate.findOne({ certificateId });

  if (!cert) {
    res.status(404).json({
      success: false,
      verified: false,
      message: 'No certificate record matches this Certificate ID.',
    });
    return;
  }

  const settings = await Setting.findOne({ key: 'platform' });

  res.json({
    success: true,
    verified: cert.status === 'Issued',
    data: {
      certificateId: cert.certificateId,
      status: cert.status,
      organization: settings?.companyName || 'Elite Digital Solutions',
      organizationWebsite: settings?.companyWebsite || 'https://elitedigitalsolutions.co.in/',
      studentName: cert.studentName,
      internshipDomain: cert.internshipDomain,
      internshipDuration: cert.internshipDuration,
      completionDate: cert.completionDate,
      issuedAt: cert.issuedAt,
      issuingAuthorityName: cert.issuingAuthorityName,
      issuingAuthorityTitle: cert.issuingAuthorityTitle,
      ...(cert.status === 'Revoked'
        ? { revokedAt: cert.revokedAt, revokedReason: cert.revokedReason }
        : {}),
    },
  });
});
