import mongoose, { Document, Schema } from 'mongoose';

export interface IInternshipProgram extends Document {
  title: string;
  code: string;
  description: string;
  technologyDomain: string;
  durationWeeks: number;
  durationLabel: string;
  mode: 'Remote' | 'Hybrid' | 'On-site';
  objectives: string[];
  isActive: boolean;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const internshipProgramSchema = new Schema<IInternshipProgram>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    description: {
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
    durationWeeks: {
      type: Number,
      required: true,
      min: 1,
      max: 104,
    },
    durationLabel: {
      type: String,
      required: true,
      trim: true,
    },
    mode: {
      type: String,
      enum: ['Remote', 'Hybrid', 'On-site'],
      default: 'Remote',
    },
    objectives: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'internshipPrograms',
  }
);

export const InternshipProgram = mongoose.model<IInternshipProgram>(
  'InternshipProgram',
  internshipProgramSchema
);
