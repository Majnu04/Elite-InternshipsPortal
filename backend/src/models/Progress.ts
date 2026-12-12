import mongoose, { Document, Schema } from 'mongoose';

export interface IQuizAttempt {
  lessonId: mongoose.Types.ObjectId;
  score: number;
  totalQuestions: number;
  correctCount: number;
  passed: boolean;
  attemptedAt: Date;
}

export interface ILessonNote {
  lessonId: mongoose.Types.ObjectId;
  note: string;
  updatedAt: Date;
}

export interface IProgress extends Document {
  internId: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  completedLessonIds: mongoose.Types.ObjectId[];
  completedModuleIds: mongoose.Types.ObjectId[];
  bookmarkedLessonIds: mongoose.Types.ObjectId[];
  lessonNotes: ILessonNote[];
  quizAttempts: IQuizAttempt[];
  progressPercentage: number;
  averageQuizScore: number;
  lastActivityAt: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const progressSchema = new Schema<IProgress>(
  {
    internId: {
      type: Schema.Types.ObjectId,
      ref: 'Intern',
      required: true,
      index: true,
    },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
      index: true,
    },
    completedLessonIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Lesson',
      },
    ],
    completedModuleIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Module',
      },
    ],
    bookmarkedLessonIds: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Lesson',
      },
    ],
    lessonNotes: [
      {
        lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
        note: { type: String, default: '', maxlength: 4000 },
        updatedAt: { type: Date, default: Date.now },
      },
    ],
    quizAttempts: [
      {
        lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
        score: { type: Number, required: true },
        totalQuestions: { type: Number, required: true },
        correctCount: { type: Number, required: true },
        passed: { type: Boolean, required: true },
        attemptedAt: { type: Date, default: Date.now },
      },
    ],
    progressPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    averageQuizScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    lastActivityAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: Date,
  },
  {
    timestamps: true,
    collection: 'progress',
  }
);

progressSchema.index({ internId: 1, courseId: 1 }, { unique: true });

export const Progress = mongoose.model<IProgress>('Progress', progressSchema);
