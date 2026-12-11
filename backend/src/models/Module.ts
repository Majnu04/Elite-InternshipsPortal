import mongoose, { Document, Schema } from 'mongoose';

export interface IModule extends Document {
  courseId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  weekLabel?: string;
  outcomes: string[];
  orderIndex: number;
  createdAt: Date;
  updatedAt: Date;
}

const moduleSchema = new Schema<IModule>(
  {
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    weekLabel: {
      type: String,
      default: '',
      trim: true,
    },
    outcomes: {
      type: [String],
      default: [],
    },
    orderIndex: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: 'modules',
  }
);

moduleSchema.index({ courseId: 1, orderIndex: 1 });

export const Module = mongoose.model<IModule>('Module', moduleSchema);
