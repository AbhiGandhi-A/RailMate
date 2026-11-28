import { Schema, model, Document } from 'mongoose';

export interface IApiEndpointCapability extends Document {
  providerId: string;
  endpoint: string;
  supported: boolean;
  enabled: boolean;
  commercialApproved: boolean;
  productionApproved: boolean;
  creditCost: number;
  priority: number;
}

const apiEndpointCapabilitySchema = new Schema<IApiEndpointCapability>(
  {
    providerId: { type: String, required: true, index: true },
    endpoint: { type: String, required: true, index: true },
    supported: { type: Boolean, default: true },
    enabled: { type: Boolean, default: true },
    commercialApproved: { type: Boolean, default: true },
    productionApproved: { type: Boolean, default: true },
    creditCost: { type: Number, default: 1 },
    priority: { type: Number, default: 1 },
  }
);

apiEndpointCapabilitySchema.index({ providerId: 1, endpoint: 1 }, { unique: true });

export const ApiEndpointCapabilityModel = model<IApiEndpointCapability>('ApiEndpointCapability', apiEndpointCapabilitySchema);
