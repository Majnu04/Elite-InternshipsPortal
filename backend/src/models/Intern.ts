import mongoose, { Document, Schema } from 'mongoose';

export type InternshipStatus =
  | 'Selected'
  | 'Offered'
  | 'Accepted'
  | 'Active'
  | 'On Hold'
  | 'Completed'
  | 'Withdrawn';

export type InternshipMode = 'Remote' | 'Hybrid' | 'On-site';

export interface IIntern extends Document {
  userId: mongoose.Types.ObjectId;
  internCode: string;
  phone: string;
  college: string;
  department: string;
  degree: string;
  graduationYear: number;
  internshipRole: string;
  technologyDomain: string;
  mode: InternshipMode;
  startDate: Date;
  endDate: Date;
  durationLabel: string;
  engagementType?: string;
  monthlyStipend?: number;
  programId?: mongoose.Types.ObjectId;
  batchId?: mongoose.Types.ObjectId;
  mentorId?: mongoose.Types.ObjectId;
  status: InternshipStatus;
  offerAcceptedAt?: Date;
  completionApproved: boolean;
  completionApprovedBy?: mongoose.Types.ObjectId;
  completionApprovedAt?: Date;
  completionNotes?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const internSchema = new Schema<IIntern>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    internCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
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
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    durationLabel: {
      type: String,
      required: true,
      trim: true,
    },
    engagementType: {
      type: String,
      trim: true,
    },
    monthlyStipend: {
      type: Number,
      min: 0,
      default: 0,
    },
    programId: {
      type: Schema.Types.ObjectId,
      ref: 'InternshipProgram',
      index: true,
    },
    batchId: {
      type: Schema.Types.ObjectId,
      ref: 'InternshipBatch',
      index: true,
    },
    mentorId: {
      type: Schema.Types.ObjectId,
      ref: 'Mentor',
      index: true,
    },
    status: {
      type: String,
      enum: ['Selected', 'Offered', 'Accepted', 'Active', 'On Hold', 'Completed', 'Withdrawn'],
      default: 'Selected',
      index: true,
    },
    offerAcceptedAt: {
      type: Date,
    },
    completionApproved: {
      type: Boolean,
      default: false,
    },
    completionApprovedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    completionApprovedAt: {
      type: Date,
    },
    completionNotes: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
    collection: 'interns',
  }
);

internSchema.index({ status: 1, technologyDomain: 1 });
internSchema.index({ batchId: 1, status: 1 });
internSchema.index({ mentorId: 1, status: 1 });

export const Intern = mongoose.model<IIntern>('Intern', internSchema);
