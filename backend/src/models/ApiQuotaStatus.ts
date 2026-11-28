import { Schema, model, Document } from 'mongoose';

export interface IApiQuotaStatus extends Document {
  providerId: string;
  dailyUsed: number;
  monthlyUsed: number;
  dailyLimit: number;
  monthlyLimit: number;
  remainingDaily: number;
  remainingMonthly: number;
  lastUpdated: Date;
}

const apiQuotaStatusSchema = new Schema<IApiQuotaStatus>(
  {
    providerId: { type: String, required: true, unique: true, index: true },
    dailyUsed: { type: Number, default: 0 },
    monthlyUsed: { type: Number, default: 0 },
    dailyLimit: { type: Number, default: 1000 },
    monthlyLimit: { type: Number, default: 30000 },
    remainingDaily: { type: Number, default: 1000 },
    remainingMonthly: { type: Number, default: 30000 },
    lastUpdated: { type: Date, default: Date.now },
  }
);

export const ApiQuotaStatusModel = model<IApiQuotaStatus>('ApiQuotaStatus', apiQuotaStatusSchema);
