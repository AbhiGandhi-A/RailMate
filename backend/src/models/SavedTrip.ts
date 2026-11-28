import { Schema, model, Document } from 'mongoose';

export interface ISavedTrip extends Document {
  userId: string;
  trainNumber: string;
  trainName: string;
  sourceStation: string;
  destinationStation: string;
  createdAt: Date;
}

const savedTripSchema = new Schema<ISavedTrip>(
  {
    userId: { type: String, required: true, index: true },
    trainNumber: { type: String, required: true },
    trainName: { type: String, required: true },
    sourceStation: { type: String, required: true },
    destinationStation: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  }
);

export const SavedTripModel = model<ISavedTrip>('SavedTrip', savedTripSchema);
