import mongoose, { Document, Schema } from 'mongoose';

export interface IEvaluation extends Document {
  submissionId: mongoose.Types.ObjectId;
  assignmentId: mongoose.Types.ObjectId;
  internId: mongoose.Types.ObjectId;
  evaluatorId: mongoose.Types.ObjectId;
  marks: number;
  maxMarks: number;
  decision: 'Approved' | 'Revision Required' | 'Rejected' | 'Under Review';
  feedback: string;
  criteriaScores: {
    criterion: string;
    score: number;
    maxScore: number;
  }[];
  attemptNumber: number;
  createdAt: Date;
  updatedAt: Date;
}

const evaluationSchema = new Schema<IEvaluation>(
  {
    submissionId: {
      type: Schema.Types.ObjectId,
      ref: 'Submission',
      required: true,
      index: true,
    },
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
    evaluatorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    marks: {
      type: Number,
      required: true,
      min: 0,
    },
    maxMarks: {
      type: Number,
      required: true,
      min: 1,
    },
    decision: {
      type: String,
      enum: ['Approved', 'Revision Required', 'Rejected', 'Under Review'],
      required: true,
    },
    feedback: {
      type: String,
      required: true,
      trim: true,
    },
    criteriaScores: [
      {
        criterion: String,
        score: Number,
        maxScore: Number,
      },
    ],
    attemptNumber: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true,
    collection: 'evaluations',
  }
);

evaluationSchema.index({ internId: 1, createdAt: -1 });

export const Evaluation = mongoose.model<IEvaluation>('Evaluation', evaluationSchema);
