import { z } from 'zod';

export const createInternSchema = z
  .object({
    name: z.string().min(2).max(120).trim(),
    email: z.string().email().trim().toLowerCase(),
    password: z.string().max(100).optional().default(''),
    autoGeneratePassword: z.boolean().optional().default(false),
    sendWelcomeEmail: z.boolean().optional().default(true),
    phone: z.string().max(30).trim().optional().default(''),
  college: z.string().min(2).max(200).trim(),
  department: z.string().min(2).max(150).trim(),
  degree: z.string().min(2).max(120).trim(),
  graduationYear: z.coerce.number().int().min(2000).max(2040),
  internshipRole: z.string().min(2).max(150).trim(),
  technologyDomain: z.string().min(2).max(120).trim(),
  mode: z.enum(['Remote', 'Hybrid', 'On-site']).default('Remote'),
  startDate: z.string().min(4),
  endDate: z.string().min(4),
  durationLabel: z.string().min(2).max(80).trim(),
  engagementType: z.string().max(120).trim().optional(),
  monthlyStipend: z.coerce.number().min(0).optional().default(0),
  programId: z.string().optional(),
  batchId: z.string().optional(),
  mentorId: z.string().optional(),
  status: z
    .enum(['Selected', 'Offered', 'Accepted', 'Active', 'On Hold', 'Completed', 'Withdrawn'])
    .optional()
    .default('Selected'),
  notes: z.string().max(1000).optional(),
  })
  .refine((data) => data.autoGeneratePassword || (data.password && data.password.length >= 8), {
    message: 'Password must be at least 8 characters unless auto-generation is enabled',
    path: ['password'],
  });

export const approveApplicationSchema = z.object({
  startDate: z.string().trim().optional().or(z.literal('')),
  endDate: z.string().trim().optional().or(z.literal('')),
  durationLabel: z.string().min(2).max(80).trim().optional(),
  internshipRole: z.string().min(2).max(150).trim().optional(),
  technologyDomain: z.string().min(2).max(120).trim().optional(),
  mode: z.enum(['Remote', 'Hybrid', 'On-site']).optional(),
  programId: z.string().trim().optional().or(z.literal('')),
  batchId: z.string().trim().optional().or(z.literal('')),
  mentorId: z.string().trim().optional().or(z.literal('')),
  status: z
    .enum(['Selected', 'Offered', 'Accepted', 'Active', 'On Hold'])
    .optional()
    .default('Selected'),
  reviewNotes: z.string().max(1000).trim().optional().default(''),
});

export const rejectApplicationSchema = z.object({
  reviewNotes: z.string().max(1000).trim().optional().default(''),
});

export const updateInternSchema = z.object({
  name: z.string().min(2).max(120).trim().optional(),
  phone: z.string().max(30).trim().optional(),
  college: z.string().min(2).max(200).trim().optional(),
  department: z.string().min(2).max(150).trim().optional(),
  degree: z.string().min(2).max(120).trim().optional(),
  graduationYear: z.coerce.number().int().min(2000).max(2040).optional(),
  internshipRole: z.string().min(2).max(150).trim().optional(),
  technologyDomain: z.string().min(2).max(120).trim().optional(),
  mode: z.enum(['Remote', 'Hybrid', 'On-site']).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  durationLabel: z.string().min(2).max(80).trim().optional(),
  engagementType: z.string().max(120).trim().optional(),
  monthlyStipend: z.coerce.number().min(0).optional(),
  programId: z.string().nullable().optional(),
  batchId: z.string().nullable().optional(),
  mentorId: z.string().nullable().optional(),
  status: z
    .enum(['Selected', 'Offered', 'Accepted', 'Active', 'On Hold', 'Completed', 'Withdrawn'])
    .optional(),
  isActive: z.boolean().optional(),
  notes: z.string().max(1000).optional(),
});

export const createProgramSchema = z.object({
  title: z.string().min(2).max(160).trim(),
  code: z.string().min(2).max(40).trim().toUpperCase(),
  description: z.string().min(5).max(2000).trim(),
  technologyDomain: z.string().min(2).max(120).trim(),
  durationWeeks: z.coerce.number().int().min(1).max(104),
  durationLabel: z.string().min(2).max(80).trim(),
  mode: z.enum(['Remote', 'Hybrid', 'On-site']).default('Remote'),
  objectives: z.array(z.string().trim()).optional().default([]),
  isActive: z.boolean().optional().default(true),
});

export const createBatchSchema = z.object({
  name: z.string().min(2).max(160).trim(),
  code: z.string().min(2).max(40).trim().toUpperCase(),
  programId: z.string().min(1),
  technologyDomain: z.string().min(2).max(120).trim(),
  mentorIds: z.array(z.string()).optional().default([]),
  startDate: z.string().min(4),
  endDate: z.string().min(4),
  maxCapacity: z.coerce.number().int().min(1).max(1000).optional().default(50),
  status: z.enum(['Upcoming', 'Active', 'Completed', 'Archived']).optional().default('Upcoming'),
});

export const offerLetterSchema = z.object({
  internId: z.string().min(1),
  issueDate: z.string().optional(),
  offerValidTill: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  durationLabel: z.string().min(2).max(80).trim().optional(),
  engagementType: z.string().max(120).optional(),
  monthlyStipend: z.coerce.number().min(0).optional(),
  totalStipend: z.coerce.number().min(0).optional(),
  reportingTo: z.string().max(160).optional(),
  workLocation: z.string().max(120).optional(),
  authorizeSignatureStamp: z.boolean().optional(),
  reason: z.string().max(400).optional(),
});

export const acceptOfferSchema = z.object({
  place: z.string().max(120).trim().optional().default(''),
  confirmed: z.literal(true, {
    errorMap: () => ({ message: 'Please confirm acceptance of the internship offer terms.' }),
  }),
});

export const sendInternEmailSchema = z.object({
  subject: z.string().min(3).max(200).trim(),
  message: z.string().min(5).max(5000).trim(),
  attachOfferLetter: z.boolean().optional().default(false),
});

export const updateSettingsSchema = z.object({
  companyName: z.string().min(2).max(120).optional(),
  companyWebsite: z.string().url().optional(),
  portalDomain: z.string().url().optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().min(5).max(40).optional(),
  location: z.string().min(2).max(200).optional(),
  udyamRegNo: z.string().min(2).max(80).optional(),
  issuingAuthorityName: z.string().min(2).max(120).optional(),
  issuingAuthorityTitle: z.string().min(2).max(160).optional(),
  includeAuthorizedSignature: z.boolean().optional(),
  includeCompanyStamp: z.boolean().optional(),
  offerLetterPrefix: z.string().min(2).max(20).optional(),
  certificatePrefix: z.string().min(2).max(20).optional(),
  minCourseCompletionForCertificate: z.coerce.number().min(0).max(100).optional(),
  minApprovedAssignmentsForCertificate: z.coerce.number().min(0).max(100).optional(),
  maxUploadSizeMb: z.coerce.number().min(1).max(25).optional(),
});
