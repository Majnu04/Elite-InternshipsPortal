import mongoose, { Document, Schema } from 'mongoose';

export type WebinarPlatform = 'Google Meet' | 'Zoom' | 'Microsoft Teams' | 'Other';
export type WebinarStatus = 'Draft' | 'Published' | 'Completed' | 'Cancelled';

export interface IWebinarEvent extends Document {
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
  eventDate: Date;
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
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const webinarEventSchema = new Schema<IWebinarEvent>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    subtitle: { type: String, trim: true, maxlength: 240, default: '' },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    category: { type: String, required: true, trim: true, default: 'Webinar' },
    organizer: { type: String, required: true, trim: true, default: 'Elite Digital Solutions' },
    speakerName: { type: String, required: true, trim: true, maxlength: 160 },
    speakerDesignation: { type: String, trim: true, maxlength: 200, default: '' },
    coSpeakerName: { type: String, trim: true, maxlength: 160, default: '' },
    coSpeakerDesignation: { type: String, trim: true, maxlength: 200, default: '' },
    language: { type: String, trim: true, maxlength: 120, default: '' },
    audience: { type: String, trim: true, maxlength: 160, default: '' },
    eventDate: { type: Date, required: true, index: true },
    startTime: { type: String, required: true, trim: true },
    endTime: { type: String, required: true, trim: true },
    timezone: { type: String, required: true, trim: true, default: 'Asia/Kolkata' },
    meetingPlatform: {
      type: String,
      enum: ['Google Meet', 'Zoom', 'Microsoft Teams', 'Other'],
      default: 'Google Meet',
    },
    meetingLink: { type: String, trim: true, default: '' },
    whatsappGroupUrl: { type: String, trim: true, default: '' },
    additionalInstructions: { type: String, trim: true, maxlength: 3000, default: '' },
    contactEmail: { type: String, required: true, trim: true, lowercase: true },
    contactInfo: { type: String, trim: true, maxlength: 400, default: '' },
    banner: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Draft', 'Published', 'Completed', 'Cancelled'],
      default: 'Draft',
      index: true,
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

webinarEventSchema.index({ createdAt: -1 });
webinarEventSchema.index({ status: 1, eventDate: -1 });

export const WebinarEvent = mongoose.model<IWebinarEvent>('WebinarEvent', webinarEventSchema);
