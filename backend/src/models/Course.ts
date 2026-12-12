import mongoose, { Document, Schema } from 'mongoose';

export interface ICourseTaskBlueprint {
  title: string;
  weekLabel: string;
  description: string;
  instructions: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  maxMarks: number;
  evaluationCriteria: string[];
  dueOffsetPercent: number;
}

export interface ICourse extends Document {
  title: string;
  code: string;
  category: string;
  description: string;
  objectives: string[];
  thumbnailUrl?: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedHours: number;
  durationWeeks: number;
  internshipPeriodLabel: string;
  targetDomains: string[];
  autoAssignOnInternCreate: boolean;
  taskBlueprints: ICourseTaskBlueprint[];
  isPublished: boolean;
  publishedAt?: Date;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const taskBlueprintSchema = new Schema<ICourseTaskBlueprint>(
  {
    title: { type: String, required: true, trim: true },
    weekLabel: { type: String, default: 'Mid-Term Milestone', trim: true },
    description: { type: String, required: true, trim: true },
    instructions: { type: String, default: '' },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'High',
    },
    maxMarks: { type: Number, default: 100, min: 1 },
    evaluationCriteria: { type: [String], default: [] },
    dueOffsetPercent: { type: Number, default: 50, min: 5, max: 100 },
  },
  { _id: true }
);

const courseSchema = new Schema<ICourse>(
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
    category: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    objectives: {
      type: [String],
      default: [],
    },
    thumbnailUrl: {
      type: String,
      trim: true,
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    estimatedHours: {
      type: Number,
      default: 10,
      min: 1,
    },
    durationWeeks: {
      type: Number,
      default: 16,
      min: 1,
      max: 16,
      index: true,
    },
    internshipPeriodLabel: {
      type: String,
      default: 'Up to 16 Weeks',
      trim: true,
    },
    targetDomains: {
      type: [String],
      default: [],
    },
    autoAssignOnInternCreate: {
      type: Boolean,
      default: false,
    },
    taskBlueprints: {
      type: [taskBlueprintSchema],
      default: [],
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
    publishedAt: Date,
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    collection: 'courses',
  }
);

export const Course = mongoose.model<ICourse>('Course', courseSchema);
