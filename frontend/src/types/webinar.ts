export const OFFICIAL_WHATSAPP_GROUP_URL =
  'https://chat.whatsapp.com/GKscdVA1hTIBNLNXASzcBN?s=cl&p=i&iam=2';

export function buildWhatsAppDirectInviteUrl(
  phone: string | undefined,
  studentName: string,
  eventTitle: string,
  groupUrl: string = OFFICIAL_WHATSAPP_GROUP_URL
): string | null {
  const digits = (phone || '').replace(/\D+/g, '');
  if (digits.length < 10) return null;
  const e164Digits = digits.length === 10 ? `91${digits}` : digits;
  const targetGroup = groupUrl.trim() || OFFICIAL_WHATSAPP_GROUP_URL;
  const text = `Hi ${studentName || 'there'}, thank you for registering for "${
    eventTitle || 'our upcoming webinar'
  }" by Elite Digital Solutions! Please join our official WhatsApp group for updates and session resources: ${targetGroup}`;
  return `https://wa.me/${e164Digits}?text=${encodeURIComponent(text)}`;
}

export type WebinarPlatform = 'Google Meet' | 'Zoom' | 'Microsoft Teams' | 'Other';
export type WebinarStatus = 'Draft' | 'Published' | 'Completed' | 'Cancelled';

export interface WebinarEventItem {
  _id: string;
  title: string;
  subtitle?: string;
  description: string;
  category: string;
  organizer: string;
  speakerName: string;
  speakerDesignation?: string;
  coSpeakerName?: string;
  coSpeakerDesignation?: string;
  language?: string;
  audience?: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  timezone: string;
  meetingPlatform: WebinarPlatform;
  meetingLink: string;
  whatsappGroupUrl?: string;
  additionalInstructions?: string;
  contactEmail: string;
  contactInfo?: string;
  banner?: string;
  status: WebinarStatus;
  registrationCount?: number;
  campaignCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface WebinarRegistrationItem {
  _id: string;
  eventId: string;
  fullName: string;
  email: string;
  phone: string;
  collegeName: string;
  department: string;
  yearOfStudy: string;
  location: string;
  importedFrom: string;
  importBatchId: string;
  invitationStatus:
    | 'Pending'
    | 'Queued'
    | 'Sending'
    | 'Sent'
    | 'Failed'
    | 'Skipped'
    | 'Unsubscribed';
  createdAt: string;
}

export interface WebinarCampaignItem {
  _id: string;
  eventId:
    | string
    | {
        _id: string;
        title: string;
        eventDate: string;
        startTime?: string;
        endTime?: string;
        meetingPlatform?: string;
      };
  campaignName: string;
  emailSubject: string;
  emailTemplate: string;
  customCtaLabel?: string;
  whatsappGroupUrl?: string;
  targetMode: 'all' | 'selected';
  totalRecipients: number;
  queuedCount: number;
  sentCount: number;
  failedCount: number;
  skippedCount: number;
  campaignStatus:
    | 'Draft'
    | 'Queued'
    | 'Sending'
    | 'Paused'
    | 'Completed'
    | 'Completed with Failures'
    | 'Cancelled';
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
}

export interface WebinarEmailLogItem {
  _id: string;
  eventId: string;
  campaignId: string;
  registrationId: string;
  recipientName: string;
  recipientEmail: string;
  collegeName: string;
  subject: string;
  renderedHtml: string;
  status: 'Pending' | 'Queued' | 'Sending' | 'Sent' | 'Failed' | 'Skipped';
  deliveryStatus: 'Pending' | 'Accepted' | 'Delivered' | 'Bounced';
  providerMessageId?: string;
  attemptCount: number;
  lastError?: string;
  sentAt?: string;
  deliveredAt?: string;
  createdAt: string;
}

export interface WebinarTemplateItem {
  _id: string;
  name: string;
  description?: string;
  subjectTemplate: string;
  bodyTemplate: string;
  createdAt: string;
}

export type ColumnMappingField =
  | 'fullName'
  | 'email'
  | 'phone'
  | 'collegeName'
  | 'department'
  | 'yearOfStudy'
  | 'location';

export interface ParsedSpreadsheetResponse {
  fileName: string;
  sheetName: string;
  headers: string[];
  rows: Record<string, string>[];
  totalRawRows: number;
  suggestedMapping: Partial<Record<ColumnMappingField, string>>;
}

export interface ValidationRowCandidate {
  rowNumber: number;
  fullName: string;
  email: string;
  phone: string;
  collegeName: string;
  department: string;
  yearOfStudy: string;
  location: string;
  rawRow?: Record<string, unknown>;
}

export interface InvalidRowCandidate extends ValidationRowCandidate {
  reasons: string[];
}

export interface DuplicateRowCandidate extends ValidationRowCandidate {
  duplicateType: 'in-file' | 'existing-db';
}

export interface ValidationSummaryReport {
  totalExcelRows: number;
  emptyRowsCount: number;
  validCount: number;
  invalidCount: number;
  duplicateCount: number;
  validRecords: ValidationRowCandidate[];
  invalidRecords: InvalidRowCandidate[];
  duplicateRecords: DuplicateRowCandidate[];
}

export interface WebinarOverviewData {
  metrics: {
    totalEvents: number;
    publishedEvents: number;
    draftEvents: number;
    totalRegistrations: number;
    totalCampaigns: number;
    totalEmailsSent: number;
    totalEmailsFailed: number;
    totalEmailsPending: number;
  };
  recentEvents: WebinarEventItem[];
  recentCampaigns: WebinarCampaignItem[];
}
