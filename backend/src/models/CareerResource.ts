import mongoose, { Document, Schema } from 'mongoose';

export interface ICareerResource extends Document {
  title: string;
  category:
    | 'Resume Preparation'
    | 'LinkedIn Improvement'
    | 'Interview Preparation'
    | 'Technical Questions'
    | 'HR Interview'
    | 'Communication Skills'
    | 'Soft Skills'
    | 'Career Roadmaps'
    | 'Job Preparation'
    | 'Mentorship Announcements';
  summary: string;
  content: string;
  externalUrl?: string;
  documentId?: mongoose.Types.ObjectId;
  targetDomain?: string;
  actionChecklist?: string[];
  estimatedMinutes?: number;
  difficulty?: 'Starter' | 'Intermediate' | 'Advanced';
  templateText?: string;
  isPublished: boolean;
  publishedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const careerResourceSchema = new Schema<ICareerResource>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: [
        'Resume Preparation',
        'LinkedIn Improvement',
        'Interview Preparation',
        'Technical Questions',
        'HR Interview',
        'Communication Skills',
        'Soft Skills',
        'Career Roadmaps',
        'Job Preparation',
        'Mentorship Announcements',
      ],
      required: true,
      index: true,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    externalUrl: {
      type: String,
      trim: true,
    },
    documentId: {
      type: Schema.Types.ObjectId,
      ref: 'Document',
    },
    targetDomain: {
      type: String,
      trim: true,
    },
    actionChecklist: {
      type: [String],
      default: [],
    },
    estimatedMinutes: {
      type: Number,
      default: 10,
      min: 1,
    },
    difficulty: {
      type: String,
      enum: ['Starter', 'Intermediate', 'Advanced'],
      default: 'Starter',
    },
    templateText: {
      type: String,
      default: '',
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
    publishedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'careerResources',
  }
);

export const CareerResource = mongoose.model<ICareerResource>(
  'CareerResource',
  careerResourceSchema
);
