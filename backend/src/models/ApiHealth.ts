import { Schema, model, Document } from 'mongoose';

export interface IApiHealth extends Document {
  providerId: string;
  status: 'ONLINE' | 'OFFLINE' | 'DEGRADED';
  lastSuccess?: Date;
  lastFailure?: Date;
  responseTime: number;
  errorCount: number;
  updatedAt: Date;
}

const apiHealthSchema = new Schema<IApiHealth>(
  {
    providerId: { type: String, required: true, unique: true, index: true },
    status: { type: String, enum: ['ONLINE', 'OFFLINE', 'DEGRADED'], default: 'ONLINE' },
    lastSuccess: { type: Date },
    lastFailure: { type: Date },
    responseTime: { type: Number, default: 0 },
    errorCount: { type: Number, default: 0 },
    updatedAt: { type: Date, default: Date.now },
  }
);

export const ApiHealthModel = model<IApiHealth>('ApiHealth', apiHealthSchema);
