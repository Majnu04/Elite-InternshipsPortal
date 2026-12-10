import mongoose from 'mongoose';
import { INotification, Notification } from '../models/Notification';

export interface CreateNotificationInput {
  userId: mongoose.Types.ObjectId | string;
  type: INotification['type'];
  title: string;
  message: string;
  link?: string;
  metadata?: Record<string, unknown>;
}

export async function createNotification(input: CreateNotificationInput): Promise<INotification> {
  return Notification.create({
    userId: input.userId,
    type: input.type,
    title: input.title,
    message: input.message,
    link: input.link,
    metadata: input.metadata,
  });
}

export async function createBulkNotifications(
  userIds: (mongoose.Types.ObjectId | string)[],
  payload: Omit<CreateNotificationInput, 'userId'>
): Promise<void> {
  if (userIds.length === 0) return;
  const uniqueIds = Array.from(new Set(userIds.map((id) => String(id))));
  await Notification.insertMany(
    uniqueIds.map((userId) => ({
      userId,
      ...payload,
    }))
  );
}
