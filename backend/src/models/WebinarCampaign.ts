import mongoose, { Document, Schema } from 'mongoose';

export type CampaignStatus =
  | 'Draft'
  | 'Queued'
  | 'Sending'
  | 'Paused'
  | 'Completed'
  | 'Completed with Failures'
  | 'Cancelled';

export interface IWebinarCampaign extends Document {
  eventId: mongoose.Types.ObjectId;
  campaignName: string;
  emailSubject: string;
  emailTemplate: string;
  customCtaLabel?: string;
  whatsappGroupUrl?: string;
  targetMode: 'all' | 'selected';
  selectedRegistrationIds: mongoose.Types.ObjectId[];
  excludedRegistrationIds: mongoose.Types.ObjectId[];
  totalRecipients: number;
  queuedCount: number;
  sentCount: number;
  failedCount: number;
  skippedCount: number;
  campaignStatus: CampaignStatus;
  createdBy: mongoose.Types.ObjectId;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const webinarCampaignSchema = new Schema<IWebinarCampaign>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: 'WebinarEvent',
      required: true,
      index: true,
    },
    campaignName: { type: String, required: true, trim: true, maxlength: 200 },
    emailSubject: { type: String, required: true, trim: true, maxlength: 300 },
    emailTemplate: { type: String, required: true, maxlength: 40000 },
    customCtaLabel: { type: String, trim: true, maxlength: 60, default: 'JOIN WEBINAR' },
    whatsappGroupUrl: { type: String, trim: true, default: '' },
    targetMode: { type: String, enum: ['all', 'selected'], default: 'all' },
    selectedRegistrationIds: [{ type: Schema.Types.ObjectId, ref: 'WebinarRegistration' }],
    excludedRegistrationIds: [{ type: Schema.Types.ObjectId, ref: 'WebinarRegistration' }],
    totalRecipients: { type: Number, default: 0 },
    queuedCount: { type: Number, default: 0 },
    sentCount: { type: Number, default: 0 },
    failedCount: { type: Number, default: 0 },
    skippedCount: { type: Number, default: 0 },
    campaignStatus: {
      type: String,
      enum: ['Draft', 'Queued', 'Sending', 'Paused', 'Completed', 'Completed with Failures', 'Cancelled'],
      default: 'Draft',
      index: true,
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    startedAt: { type: Date },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

webinarCampaignSchema.index({ eventId: 1, createdAt: -1 });

export const WebinarCampaign = mongoose.model<IWebinarCampaign>(
  'WebinarCampaign',
  webinarCampaignSchema
);
