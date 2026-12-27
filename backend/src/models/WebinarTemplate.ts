import mongoose, { Document, Schema } from 'mongoose';

export interface IWebinarTemplate extends Document {
  name: string;
  description?: string;
  subjectTemplate: string;
  bodyTemplate: string;
  isDefault: boolean;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const webinarTemplateSchema = new Schema<IWebinarTemplate>(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, trim: true, maxlength: 300, default: '' },
    subjectTemplate: { type: String, required: true, trim: true, maxlength: 300 },
    bodyTemplate: { type: String, required: true, maxlength: 40000 },
    isDefault: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

webinarTemplateSchema.index({ createdAt: -1 });

export const WebinarTemplate = mongoose.model<IWebinarTemplate>(
  'WebinarTemplate',
  webinarTemplateSchema
);

export interface IWebinarOptOut extends Document {
  email: string;
  reason?: string;
  unsubscribedFromEventId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const webinarOptOutSchema = new Schema<IWebinarOptOut>(
  {
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    reason: { type: String, trim: true, maxlength: 300, default: '' },
    unsubscribedFromEventId: { type: Schema.Types.ObjectId, ref: 'WebinarEvent' },
  },
  { timestamps: true }
);

export const WebinarOptOut = mongoose.model<IWebinarOptOut>(
  'WebinarOptOut',
  webinarOptOutSchema
);
