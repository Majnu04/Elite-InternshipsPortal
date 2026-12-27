import mongoose, { Document, Schema } from 'mongoose';

export type EmailLogStatus = 'Pending' | 'Queued' | 'Sending' | 'Sent' | 'Failed' | 'Skipped';
export type DeliveryState = 'Pending' | 'Accepted' | 'Delivered' | 'Bounced';

export interface IWebinarEmailLog extends Document {
  eventId: mongoose.Types.ObjectId;
  campaignId: mongoose.Types.ObjectId;
  registrationId: mongoose.Types.ObjectId;
  recipientName: string;
  recipientEmail: string;
  collegeName: string;
  subject: string;
  renderedHtml: string;
  renderedText?: string;
  status: EmailLogStatus;
  deliveryStatus: DeliveryState;
  providerMessageId?: string;
  attemptCount: number;
  lastError?: string;
  sentAt?: Date;
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const webinarEmailLogSchema = new Schema<IWebinarEmailLog>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: 'WebinarEvent',
      required: true,
      index: true,
    },
    campaignId: {
      type: Schema.Types.ObjectId,
      ref: 'WebinarCampaign',
      required: true,
      index: true,
    },
    registrationId: {
      type: Schema.Types.ObjectId,
      ref: 'WebinarRegistration',
      required: true,
      index: true,
    },
    recipientName: { type: String, required: true, trim: true },
    recipientEmail: { type: String, required: true, trim: true, lowercase: true },
    collegeName: { type: String, trim: true, default: '' },
    subject: { type: String, required: true, trim: true },
    renderedHtml: { type: String, default: '' },
    renderedText: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Queued', 'Sending', 'Sent', 'Failed', 'Skipped'],
      default: 'Pending',
      index: true,
    },
    deliveryStatus: {
      type: String,
      enum: ['Pending', 'Accepted', 'Delivered', 'Bounced'],
      default: 'Pending',
    },
    providerMessageId: { type: String, trim: true },
    attemptCount: { type: Number, default: 0 },
    lastError: { type: String, trim: true },
    sentAt: { type: Date },
    deliveredAt: { type: Date },
  },
  { timestamps: true }
);

webinarEmailLogSchema.index({ campaignId: 1, recipientEmail: 1 }, { unique: true });
webinarEmailLogSchema.index({ campaignId: 1, status: 1 });

export const WebinarEmailLog = mongoose.model<IWebinarEmailLog>(
  'WebinarEmailLog',
  webinarEmailLogSchema
);
