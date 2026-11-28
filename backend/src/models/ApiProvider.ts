import { Schema, model, Document } from 'mongoose';

export interface IApiProvider extends Document {
  providerId: string;
  providerName: string;
  enabled: boolean;
  priority: number;
  status: 'ONLINE' | 'OFFLINE' | 'DEGRADED';
  commercialApproved: boolean;
  productionApproved: boolean;
  supportedFeatures: string[];
  monthlyQuota: number;
  dailyQuota: number;
  rateLimit: number;
  createdAt: Date;
  updatedAt: Date;
}

const apiProviderSchema = new Schema<IApiProvider>(
  {
    providerId: { type: String, required: true, unique: true, index: true },
    providerName: { type: String, required: true },
    enabled: { type: Boolean, default: true },
    priority: { type: Number, default: 1 },
    status: { type: String, enum: ['ONLINE', 'OFFLINE', 'DEGRADED'], default: 'ONLINE' },
    commercialApproved: { type: Boolean, default: true },
    productionApproved: { type: Boolean, default: true },
    supportedFeatures: { type: [String], default: [] },
    monthlyQuota: { type: Number, default: 10000 },
    dailyQuota: { type: Number, default: 1000 },
    rateLimit: { type: Number, default: 60 },
  },
  { timestamps: true }
);

export const ApiProviderModel = model<IApiProvider>('ApiProvider', apiProviderSchema);
