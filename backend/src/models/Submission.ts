import mongoose, { Document, Schema } from 'mongoose';

export type SubmissionStatus =
  | 'Assigned'
  | 'In Progress'
  | 'Submitted'
  | 'Under Review'
  | 'Revision Required'
  | 'Approved'
  | 'Rejected'
  | 'Overdue';

export interface ISubmissionHistoryItem {
  attemptNumber: number;
  githubUrl?: string;
  deployedUrl?: string;
  comments?: string;
  fileIds: mongoose.Types.ObjectId[];
  status: SubmissionStatus;
  submittedAt: Date;
}

export interface ISubmission extends Document {
  assignmentId: mongoose.Types.ObjectId;
  internId: mongoose.Types.ObjectId;
  githubUrl?: string;
  deployedUrl?: string;
  fileIds: mongoose.Types.ObjectId[];
  comments?: string;
  status: SubmissionStatus;
  attemptNumber: number;
  latestMarks?: number;
  latestFeedback?: string;
  submittedAt: Date;
  reviewedAt?: Date;
  reviewedBy?: mongoose.Types.ObjectId;
  history: ISubmissionHistoryItem[];
  createdAt: Date;
  updatedAt: Date;
}

const submissionSchema = new Schema<ISubmission>(
  {
    assignmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Assignment',
      required: true,
      index: true,
    },
    internId: {
      type: Schema.Types.ObjectId,
      ref: 'Intern',
      required: true,
      index: true,
    },
    githubUrl: {
      type: String,
      trim: true,
    },
    deployedUrl: {
      type: String,
      trim: true,
    },
    fileIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Document',
      },
    ],
    comments: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: [
        'Assigned',
        'In Progress',
        'Submitted',
        'Under Review',
        'Revision Required',
        'Approved',
        'Rejected',
        'Overdue',
      ],
      default: 'Submitted',
      index: true,
    },
    attemptNumber: {
      type: Number,
      default: 1,
    },
    latestMarks: Number,
    latestFeedback: String,
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    reviewedAt: Date,
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    history: [
      {
        attemptNumber: Number,
        githubUrl: String,
        deployedUrl: String,
        comments: String,
        fileIds: [{ type: Schema.Types.ObjectId, ref: 'Document' }],
        status: String,
        submittedAt: Date,
      },
    ],
  },
  {
    timestamps: true,
    collection: 'submissions',
  }
);

submissionSchema.index({ assignmentId: 1, internId: 1 }, { unique: true });

export const Submission = mongoose.model<ISubmission>('Submission', submissionSchema);
