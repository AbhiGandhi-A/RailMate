import { Schema, model, Document } from 'mongoose';

export interface IApiUsageLog extends Document {
  requestId: string;
  providerId: string;
  endpoint: string;
  success: boolean;
  responseTime: number;
  creditsConsumed: number;
  isFallback: boolean;
  isCached: boolean;
  createdAt: Date;
}

const apiUsageLogSchema = new Schema<IApiUsageLog>(
  {
    requestId: { type: String, required: true },
    providerId: { type: String, required: true, index: true },
    endpoint: { type: String, required: true, index: true },
    success: { type: Boolean, required: true },
    responseTime: { type: Number, required: true },
    creditsConsumed: { type: Number, required: true, default: 1 },
    isFallback: { type: Boolean, default: false },
    isCached: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now, index: true },
  }
);

// Compound index for analytics & performance
apiUsageLogSchema.index({ providerId: 1, createdAt: -1 });
apiUsageLogSchema.index({ endpoint: 1, createdAt: -1 });

export const ApiUsageLogModel = model<IApiUsageLog>('ApiUsageLog', apiUsageLogSchema);
