import mongoose, { Document, Schema } from 'mongoose';

export interface IQuizQuestion {
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation?: string;
}

export interface ICodeExample {
  title: string;
  language: string;
  code: string;
  explanation: string;
}

export interface ILesson extends Document {
  courseId: mongoose.Types.ObjectId;
  moduleId: mongoose.Types.ObjectId;
  title: string;
  summary: string;
  plainEnglishSummary?: string;
  keyTakeaways: string[];
  codeExample?: ICodeExample;
  practiceTask?: string;
  content: string;
  videoUrl?: string;
  durationMinutes: number;
  orderIndex: number;
  resources: {
    label: string;
    url: string;
    type: 'Link' | 'Document' | 'Video';
  }[];
  notesDocumentId?: mongoose.Types.ObjectId;
  quiz: {
    title?: string;
    passingScore: number;
    questions: IQuizQuestion[];
  };
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const lessonSchema = new Schema<ILesson>(
  {
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true,
    },
    moduleId: {
      type: Schema.Types.ObjectId,
      ref: 'Module',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    summary: {
      type: String,
      default: '',
      trim: true,
    },
    plainEnglishSummary: {
      type: String,
      default: '',
      trim: true,
    },
    keyTakeaways: {
      type: [String],
      default: [],
    },
    codeExample: {
      title: { type: String, trim: true },
      language: { type: String, trim: true },
      code: { type: String },
      explanation: { type: String, trim: true },
    },
    practiceTask: {
      type: String,
      default: '',
      trim: true,
    },
    content: {
      type: String,
      default: '',
    },
    videoUrl: {
      type: String,
      trim: true,
    },
    durationMinutes: {
      type: Number,
      default: 15,
      min: 1,
    },
    orderIndex: {
      type: Number,
      required: true,
      default: 0,
    },
    resources: [
      {
        label: { type: String, required: true },
        url: { type: String, required: true },
        type: { type: String, enum: ['Link', 'Document', 'Video'], default: 'Link' },
      },
    ],
    notesDocumentId: {
      type: Schema.Types.ObjectId,
      ref: 'Document',
    },
    quiz: {
      title: String,
      passingScore: { type: Number, default: 70, min: 0, max: 100 },
      questions: [
        {
          question: { type: String, required: true },
          options: { type: [String], required: true },
          correctOptionIndex: { type: Number, required: true },
          explanation: String,
        },
      ],
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'lessons',
  }
);

lessonSchema.index({ moduleId: 1, orderIndex: 1 });

export const Lesson = mongoose.model<ILesson>('Lesson', lessonSchema);
