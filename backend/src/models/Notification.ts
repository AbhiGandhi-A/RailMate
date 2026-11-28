import { Schema, model, Document } from 'mongoose';

export interface INotification extends Document {
  userId: string;
  title: string;
  message: string;
  type: string; // e.g. "DELAY", "PLATFORM", "SYSTEM"
  read: boolean;
  createdAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, default: 'SYSTEM' },
    read: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  }
);

export const NotificationModel = model<INotification>('Notification', notificationSchema);
