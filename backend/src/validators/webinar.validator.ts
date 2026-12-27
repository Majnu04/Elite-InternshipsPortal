import { z } from 'zod';

const httpUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === 'https:' || u.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'URL must start with http:// or https://' }
  );

export const webinarEventSchema = z.object({
  title: z.string().trim().min(3).max(200),
  subtitle: z.string().trim().max(240).optional().default(''),
  description: z.string().trim().min(10).max(5000),
  category: z.string().trim().min(2).max(120).optional().default('Webinar'),
  organizer: z.string().trim().min(2).max(160).optional().default('Elite Digital Solutions'),
  speakerName: z.string().trim().min(2).max(160),
  speakerDesignation: z.string().trim().max(200).optional().default(''),
  coSpeakerName: z.string().trim().max(160).optional().default(''),
  coSpeakerDesignation: z.string().trim().max(200).optional().default(''),
  language: z.string().trim().max(120).optional().default(''),
  audience: z.string().trim().max(160).optional().default(''),
  eventDate: z.string().min(4),
  startTime: z.string().trim().min(2).max(40),
  endTime: z.string().trim().min(2).max(40),
  timezone: z.string().trim().min(2).max(80).optional().default('Asia/Kolkata'),
  meetingPlatform: z
    .enum(['Google Meet', 'Zoom', 'Microsoft Teams', 'Other'])
    .optional()
    .default('Google Meet'),
  meetingLink: httpUrlSchema.optional().default(''),
  whatsappGroupUrl: httpUrlSchema.optional().default(''),
  additionalInstructions: z.string().trim().max(3000).optional().default(''),
  contactEmail: z.string().trim().email().max(200),
  contactInfo: z.string().trim().max(400).optional().default(''),
  banner: httpUrlSchema.optional().default(''),
  status: z.enum(['Draft', 'Published', 'Completed', 'Cancelled']).optional().default('Draft'),
});

export const updateWebinarEventSchema = webinarEventSchema.partial();

export const importRegistrationsSchema = z.object({
  importedFrom: z.string().trim().max(240).optional().default('spreadsheet'),
  duplicateStrategy: z.enum(['skip', 'update']).optional().default('skip'),
  records: z
    .array(
      z.object({
        rowNumber: z.number().int().optional(),
        fullName: z.string().trim().min(2).max(160),
        email: z.string().trim().email().max(200),
        phone: z.string().trim().max(40).optional().default(''),
        collegeName: z.string().trim().max(240).optional().default(''),
        department: z.string().trim().max(160).optional().default(''),
        yearOfStudy: z.string().trim().max(80).optional().default(''),
        location: z.string().trim().max(160).optional().default(''),
        rawRow: z.record(z.unknown()).optional(),
      })
    )
    .min(1)
    .max(2000),
});

export const updateRegistrationSchema = z.object({
  fullName: z.string().trim().min(2).max(160).optional(),
  email: z.string().trim().email().max(200).optional(),
  phone: z.string().trim().max(40).optional(),
  collegeName: z.string().trim().max(240).optional(),
  department: z.string().trim().max(160).optional(),
  yearOfStudy: z.string().trim().max(80).optional(),
  location: z.string().trim().max(160).optional(),
  invitationStatus: z
    .enum(['Pending', 'Queued', 'Sending', 'Sent', 'Failed', 'Skipped', 'Unsubscribed'])
    .optional(),
});

export const addManualRegistrationSchema = z.object({
  fullName: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional().default(''),
  collegeName: z.string().trim().max(240).optional().default(''),
  department: z.string().trim().max(160).optional().default(''),
  yearOfStudy: z.string().trim().max(80).optional().default(''),
  location: z.string().trim().max(160).optional().default(''),
  updateIfExists: z.boolean().optional().default(false),
});

export const previewEmailSchema = z.object({
  registrationId: z.string().optional(),
  subjectTemplate: z.string().trim().min(2).max(300),
  bodyTemplate: z.string().min(5).max(40000),
  ctaLabel: z.string().trim().max(60).optional().default('JOIN WEBINAR'),
  whatsappGroupUrl: httpUrlSchema.optional(),
});

export const sendTestEmailSchema = previewEmailSchema.extend({
  testEmail: z.string().trim().email().max(200),
});

export const createCampaignSchema = z.object({
  campaignName: z.string().trim().min(2).max(200).optional(),
  emailSubject: z.string().trim().min(2).max(300),
  emailTemplate: z.string().min(5).max(40000),
  customCtaLabel: z.string().trim().max(60).optional().default('JOIN WEBINAR'),
  whatsappGroupUrl: httpUrlSchema.optional(),
  targetMode: z.enum(['all', 'selected']).optional().default('all'),
  selectedRegistrationIds: z.array(z.string()).optional().default([]),
  excludedRegistrationIds: z.array(z.string()).optional().default([]),
});

export const createTemplateSchema = z.object({
  name: z.string().trim().min(2).max(140),
  description: z.string().trim().max(300).optional().default(''),
  subjectTemplate: z.string().trim().min(2).max(300),
  bodyTemplate: z.string().min(5).max(40000),
});
