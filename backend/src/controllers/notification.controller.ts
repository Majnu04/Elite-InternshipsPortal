import { Request, Response } from 'express';
import { Notification } from '../models/Notification';
import { AppError, asyncHandler, ensureValidObjectId } from '../utils/errors';

export const listNotifications = asyncHandler(async (req: Request, res: Response) => {
  const [items, unreadCount] = await Promise.all([
    Notification.find({ userId: req.user!._id }).sort({ createdAt: -1 }).limit(50),
    Notification.countDocuments({ userId: req.user!._id, isRead: false }),
  ]);

  res.json({
    success: true,
    data: {
      items,
      unreadCount,
    },
  });
});

export const markNotificationRead = asyncHandler(async (req: Request, res: Response) => {
  const id = ensureValidObjectId(req.params.id, 'notificationId');
  const notification = await Notification.findOneAndUpdate(
    { _id: id, userId: req.user!._id },
    { isRead: true, readAt: new Date() },
    { new: true }
  );
  if (!notification) throw new AppError(404, 'Notification not found', 'NOT_FOUND');

  res.json({ success: true, data: notification });
});

export const markAllNotificationsRead = asyncHandler(async (req: Request, res: Response) => {
  await Notification.updateMany(
    { userId: req.user!._id, isRead: false },
    { isRead: true, readAt: new Date() }
  );

  res.json({ success: true, message: 'All notifications marked as read' });
});
