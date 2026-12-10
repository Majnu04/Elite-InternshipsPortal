import mongoose, { Document, Schema } from 'mongoose';

export interface IInternshipBatch extends Document {
  name: string;
  code: string;
  programId: mongoose.Types.ObjectId;
  technologyDomain: string;
  mentorIds: mongoose.Types.ObjectId[];
  startDate: Date;
  endDate: Date;
  maxCapacity: number;
  status: 'Upcoming' | 'Active' | 'Completed' | 'Archived';
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const internshipBatchSchema = new Schema<IInternshipBatch>(
  {
    name: {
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
    programId: {
      type: Schema.Types.ObjectId,
      ref: 'InternshipProgram',
      required: true,
      index: true,
    },
    technologyDomain: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    mentorIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Mentor',
      },
    ],
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    maxCapacity: {
      type: Number,
      default: 50,
      min: 1,
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Active', 'Completed', 'Archived'],
      default: 'Upcoming',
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
    collection: 'internshipBatches',
  }
);

export const InternshipBatch = mongoose.model<IInternshipBatch>(
  'InternshipBatch',
  internshipBatchSchema
);
