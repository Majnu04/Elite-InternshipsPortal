import mongoose, { Document, Schema } from 'mongoose';

export interface IStarStory {
  id: string;
  question: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  domainTag?: string;
  updatedAt: Date;
}

export interface ICareerWorkspace extends Document {
  userId: mongoose.Types.ObjectId;
  completedResourceIds: mongoose.Types.ObjectId[];
  bookmarkedResourceIds: mongoose.Types.ObjectId[];
  checkedActionKeys: string[];
  resumeChecklist: Record<string, boolean>;
  practicedQuestionIds: string[];
  targetRole?: string;
  targetDomain?: string;
  starStories: IStarStory[];
  createdAt: Date;
  updatedAt: Date;
}

const starStorySchema = new Schema<IStarStory>(
  {
    id: { type: String, required: true, trim: true },
    question: { type: String, required: true, trim: true },
    situation: { type: String, required: true, trim: true },
    task: { type: String, required: true, trim: true },
    action: { type: String, required: true, trim: true },
    result: { type: String, required: true, trim: true },
    domainTag: { type: String, trim: true, default: '' },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const careerWorkspaceSchema = new Schema<ICareerWorkspace>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    completedResourceIds: {
      type: [Schema.Types.ObjectId],
      ref: 'CareerResource',
      default: [],
    },
    bookmarkedResourceIds: {
      type: [Schema.Types.ObjectId],
      ref: 'CareerResource',
      default: [],
    },
    checkedActionKeys: {
      type: [String],
      default: [],
    },
    resumeChecklist: {
      type: Schema.Types.Mixed,
      default: {},
    },
    practicedQuestionIds: {
      type: [String],
      default: [],
    },
    targetRole: {
      type: String,
      trim: true,
      default: '',
    },
    targetDomain: {
      type: String,
      trim: true,
      default: '',
    },
    starStories: {
      type: [starStorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'careerWorkspaces',
  }
);

export const CareerWorkspace = mongoose.model<ICareerWorkspace>(
  'CareerWorkspace',
  careerWorkspaceSchema
);
