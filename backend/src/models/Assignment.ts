import mongoose, { Document, Schema } from 'mongoose';

export type AssignmentPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface IAssignment extends Document {
  title: string;
  description: string;
  instructions: string;
  courseId?: mongoose.Types.ObjectId;
  batchId?: mongoose.Types.ObjectId;
  assignedInternIds: mongoose.Types.ObjectId[];
  assignmentScope: 'INDIVIDUAL' | 'BATCH';
  deadline: Date;
  priority: AssignmentPriority;
  evaluationCriteria: string[];
  maxMarks: number;
  weekLabel?: string;
  referenceDocumentIds: mongoose.Types.ObjectId[];
  isActive: boolean;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const assignmentSchema = new Schema<IAssignment>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    instructions: {
      type: String,
      default: '',
    },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      index: true,
    },
    batchId: {
      type: Schema.Types.ObjectId,
      ref: 'InternshipBatch',
      index: true,
    },
    assignedInternIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Intern',
        index: true,
      },
    ],
    assignmentScope: {
      type: String,
      enum: ['INDIVIDUAL', 'BATCH'],
      default: 'INDIVIDUAL',
    },
    deadline: {
      type: Date,
      required: true,
      index: true,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    evaluationCriteria: {
      type: [String],
      default: [],
    },
    maxMarks: {
      type: Number,
      required: true,
      default: 100,
      min: 1,
    },
    weekLabel: {
      type: String,
      trim: true,
    },
    referenceDocumentIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Document',
      },
    ],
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
    collection: 'assignments',
  }
);

export const Assignment = mongoose.model<IAssignment>('Assignment', assignmentSchema);
