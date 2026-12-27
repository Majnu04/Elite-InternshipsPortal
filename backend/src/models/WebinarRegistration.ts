import mongoose, { Document, Schema } from 'mongoose';

export type RegistrationInvitationStatus =
  | 'Pending'
  | 'Queued'
  | 'Sending'
  | 'Sent'
  | 'Failed'
  | 'Skipped'
  | 'Unsubscribed';

export interface IWebinarRegistration extends Document {
  eventId: mongoose.Types.ObjectId;
  fullName: string;
  email: string;
  phone: string;
  collegeName: string;
  department: string;
  yearOfStudy: string;
  location: string;
  importedFrom: string;
  importBatchId: string;
  rawRow?: Record<string, unknown>;
  invitationStatus: RegistrationInvitationStatus;
  unsubscribeToken: string;
  unsubscribedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const webinarRegistrationSchema = new Schema<IWebinarRegistration>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: 'WebinarEvent',
      required: true,
      index: true,
    },
    fullName: { type: String, required: true, trim: true, maxlength: 160 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 200 },
    phone: { type: String, trim: true, maxlength: 40, default: '' },
    collegeName: { type: String, trim: true, maxlength: 240, default: '' },
    department: { type: String, trim: true, maxlength: 160, default: '' },
    yearOfStudy: { type: String, trim: true, maxlength: 80, default: '' },
    location: { type: String, trim: true, maxlength: 160, default: '' },
    importedFrom: { type: String, trim: true, maxlength: 240, default: 'manual' },
    importBatchId: { type: String, trim: true, maxlength: 80, default: '' },
    rawRow: { type: Schema.Types.Mixed },
    invitationStatus: {
      type: String,
      enum: ['Pending', 'Queued', 'Sending', 'Sent', 'Failed', 'Skipped', 'Unsubscribed'],
      default: 'Pending',
      index: true,
    },
    unsubscribeToken: { type: String, required: true, unique: true, index: true },
    unsubscribedAt: { type: Date },
  },
  { timestamps: true }
);

webinarRegistrationSchema.index({ eventId: 1, email: 1 }, { unique: true });
webinarRegistrationSchema.index({ eventId: 1, invitationStatus: 1, createdAt: -1 });

export const WebinarRegistration = mongoose.model<IWebinarRegistration>(
  'WebinarRegistration',
  webinarRegistrationSchema
);
