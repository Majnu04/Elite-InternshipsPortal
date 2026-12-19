import mongoose, { Document, Schema } from 'mongoose';

export type InternshipApplicationStatus = 'Pending' | 'Approved' | 'Rejected';

export interface IInternshipApplication extends Document {
  userId: mongoose.Types.ObjectId;
  phone: string;
  college: string;
  department: string;
  degree: string;
  graduationYear: number;
  internshipRole: string;
  technologyDomain: string;
  mode: 'Remote' | 'Hybrid' | 'On-site';
  preferredDurationLabel: string;
  motivation?: string;
  status: InternshipApplicationStatus;
  reviewedBy?: mongoose.Types.ObjectId;
  reviewedAt?: Date;
  reviewNotes?: string;
  internId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const internshipApplicationSchema = new Schema<IInternshipApplication>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    college: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: String,
      required: true,
      trim: true,
    },
    degree: {
      type: String,
      required: true,
      trim: true,
    },
    graduationYear: {
      type: Number,
      required: true,
      min: 2000,
      max: 2040,
    },
    internshipRole: {
      type: String,
      required: true,
      trim: true,
    },
    technologyDomain: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    mode: {
      type: String,
      enum: ['Remote', 'Hybrid', 'On-site'],
      default: 'Remote',
    },
    preferredDurationLabel: {
      type: String,
      trim: true,
      default: '3 Months (12 Weeks)',
    },
    motivation: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
      index: true,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
    reviewNotes: {
      type: String,
      trim: true,
    },
    internId: {
      type: Schema.Types.ObjectId,
      ref: 'Intern',
    },
  },
  {
    timestamps: true,
    collection: 'internship_applications',
  }
);

internshipApplicationSchema.index({ status: 1, createdAt: -1 });

export const InternshipApplication = mongoose.model<IInternshipApplication>(
  'InternshipApplication',
  internshipApplicationSchema
);
