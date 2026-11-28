import {
  CoachComposition,
  LiveTrainStatus,
  NormalizedResponse,
  PnrStatus,
  ProviderId,
  ProviderName,
  Station,
  StationBoard,
  Train,
  TrainSchedule,
} from '../types/railway';
import { ProviderHealth } from '../types/provider';

export interface RailwayDataProvider {
  readonly id: ProviderId;
  readonly name: ProviderName;

  searchStations(query: string): Promise<NormalizedResponse<Station[]>>;
  searchTrains(query: string): Promise<NormalizedResponse<Train[]>>;
  getTrainsBetweenStations(from: string, to: string, date?: string): Promise<NormalizedResponse<Train[]>>;
  getTrainSchedule(trainNumber: string): Promise<NormalizedResponse<TrainSchedule>>;
  getLiveTrainStatus(trainNumber: string, date?: string): Promise<NormalizedResponse<LiveTrainStatus>>;
  getPnrStatus(pnrNumber: string): Promise<NormalizedResponse<PnrStatus>>;
  getStationLiveBoard(stationCode: string, hours?: number): Promise<NormalizedResponse<StationBoard>>;
  getCoachComposition(trainNumber: string): Promise<NormalizedResponse<CoachComposition>>;
  getTrainHistory(trainNumber: string): Promise<NormalizedResponse<any>>;

  healthCheck(): Promise<ProviderHealth>;
}
