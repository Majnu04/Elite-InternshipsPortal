import mongoose, { Document, Schema } from 'mongoose';

export interface ICourse extends Document {
  title: string;
  code: string;
  category: string;
  description: string;
  objectives: string[];
  thumbnailUrl?: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedHours: number;
  isPublished: boolean;
  publishedAt?: Date;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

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
