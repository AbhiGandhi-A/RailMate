import { Schema, model, Document } from 'mongoose';

export interface IUserRateLimit extends Document {
  userId: string;
  requestCount: number;
  windowStart: Date;
  updatedAt: Date;
}

const userRateLimitSchema = new Schema<IUserRateLimit>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    requestCount: { type: Number, default: 0 },
    windowStart: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  }
);

export const UserRateLimitModel = model<IUserRateLimit>('UserRateLimit', userRateLimitSchema);
