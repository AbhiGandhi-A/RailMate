import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { ApiProviderModel } from '../models/ApiProvider';
import { ApiQuotaStatusModel } from '../models/ApiQuotaStatus';
import { ApiHealthModel } from '../models/ApiHealth';

dotenv.config();

let isConnected = false;

export const getDbStatus = (): boolean => isConnected;

export const initializeDatabase = async (): Promise<void> => {
  const mongoUri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DATABASE || 'railmate';

  if (!mongoUri) {
    console.log('[MongoDB] MONGODB_URI not configured. Operating in high-performance in-memory mode.');
    return;
  }

  try {
    mongoose.set('strictQuery', true);

    mongoose.connection.on('connected', () => {
      isConnected = true;
      console.log(`[MongoDB] Connected successfully to database: ${dbName}`);
    });

    mongoose.connection.on('error', (err) => {
      isConnected = false;
      console.warn('[MongoDB] Connection error (falling back to memory mode):', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      isConnected = false;
      console.warn('[MongoDB] Disconnected from MongoDB Atlas.');
    });

    await mongoose.connect(mongoUri, {
      dbName,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    isConnected = true;

    // Seed default providers into MongoDB if collection is empty
    const count = await ApiProviderModel.countDocuments();
    if (count === 0) {
      console.log('[MongoDB] Seeding default railway provider records into Atlas...');
      const defaultProviders = [
        { providerId: 'APISH', providerName: 'API.SH', supportedFeatures: ['STATION_SEARCH', 'TRAIN_SEARCH', 'TRAIN_TIMETABLE'] },
        { providerId: 'RAILKIT', providerName: 'RailKit', supportedFeatures: ['PNR_STATUS', 'COACH_COMPOSITION', 'TRAIN_HISTORY'] },
        { providerId: 'RAILRADAR', providerName: 'RailRadar', supportedFeatures: ['STATION_LIVE_BOARD', 'COACH_COMPOSITION', 'TRAIN_HISTORY'] },
        { providerId: 'RAILENGINE', providerName: 'RailEngine', supportedFeatures: ['LIVE_TRAIN_STATUS', 'STATION_LIVE_BOARD', 'STATION_SEARCH'] },
        { providerId: 'QRAIL', providerName: 'Qrail', supportedFeatures: ['TRAIN_SEARCH', 'TRAIN_TIMETABLE', 'PNR_STATUS'] },
        { providerId: 'IRCTCDEV', providerName: 'IRCTC.dev', supportedFeatures: ['PNR_STATUS', 'LIVE_TRAIN_STATUS'] },
      ];

      for (const p of defaultProviders) {
        await ApiProviderModel.findOneAndUpdate({ providerId: p.providerId }, p, { upsert: true, new: true });
        await ApiQuotaStatusModel.findOneAndUpdate(
          { providerId: p.providerId },
          { providerId: p.providerId, dailyLimit: 1000, monthlyLimit: 30000 },
          { upsert: true }
        );
        await ApiHealthModel.findOneAndUpdate(
          { providerId: p.providerId },
          { providerId: p.providerId, status: 'ONLINE', responseTime: 120 },
          { upsert: true }
        );
      }
    }
  } catch (err: any) {
    console.warn('[MongoDB] Connection failed to initialize:', err.message);
    isConnected = false;
  }
};

export const closeDatabase = async (): Promise<void> => {
  if (isConnected) {
    await mongoose.connection.close();
    isConnected = false;
    console.log('[MongoDB] Connection pool closed.');
  }
};
