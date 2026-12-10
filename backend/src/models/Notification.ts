import mongoose, { Document, Schema } from 'mongoose';

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  type:
    | 'OFFER_LETTER'
    | 'COURSE_ASSIGNED'
    | 'LESSON_PUBLISHED'
    | 'ASSIGNMENT_ASSIGNED'
    | 'DEADLINE_REMINDER'
    | 'SUBMISSION_FEEDBACK'
    | 'REVISION_REQUESTED'
    | 'CERTIFICATE_ISSUED'
    | 'ANNOUNCEMENT'
    | 'SYSTEM';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  readAt?: Date;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        'OFFER_LETTER',
        'COURSE_ASSIGNED',
        'LESSON_PUBLISHED',
        'ASSIGNMENT_ASSIGNED',
        'DEADLINE_REMINDER',
        'SUBMISSION_FEEDBACK',
        'REVISION_REQUESTED',
        'CERTIFICATE_ISSUED',
        'ANNOUNCEMENT',
        'SYSTEM',
      ],
      default: 'SYSTEM',
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    link: String,
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: Date,
    metadata: Schema.Types.Mixed,
  },
  {
    timestamps: true,
    collection: 'notifications',
  }
);

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);
