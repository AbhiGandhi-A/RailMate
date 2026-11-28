import { Schema, model, Document } from 'mongoose';

export interface IAdminSetting extends Document {
  settingKey: string;
  settingValue: string;
  updatedAt: Date;
}

const adminSettingSchema = new Schema<IAdminSetting>(
  {
    settingKey: { type: String, required: true, unique: true, index: true },
    settingValue: { type: String, required: true },
    updatedAt: { type: Date, default: Date.now },
  }
);

export const AdminSettingModel = model<IAdminSetting>('AdminSetting', adminSettingSchema);
