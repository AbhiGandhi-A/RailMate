import { BaseProvider } from './BaseProvider';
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
import { ResponseNormalizer } from '../core/ResponseNormalizer';
import { QuotaManager } from '../core/QuotaManager';

export class RailKitProvider extends BaseProvider {
  readonly id: ProviderId = 'RAILKIT';
  readonly name: ProviderName = 'RailKit';

  constructor(apiKey = process.env.RAILKIT_API_KEY || 'railkit_a4295824d7d8bd6ad0bd12b1ee3d8a0a076114d50eea8967') {
    super(apiKey, 'https://railkit.in/api/v1');
  }

  async searchStations(query: string): Promise<NormalizedResponse<Station[]>> {
    return ResponseNormalizer.success(this.mockStations(query), this.name, 'MOCK');
  }

  async searchTrains(query: string): Promise<NormalizedResponse<Train[]>> {
    return ResponseNormalizer.success(this.mockTrains('NDLS', 'SBC'), this.name, 'MOCK');
  }

  async getTrainsBetweenStations(from: string, to: string, date?: string): Promise<NormalizedResponse<Train[]>> {
    return ResponseNormalizer.success(this.mockTrains(from, to), this.name, 'MOCK');
  }

  async getTrainSchedule(trainNumber: string): Promise<NormalizedResponse<TrainSchedule>> {
    return ResponseNormalizer.success(this.mockTrainSchedule(trainNumber), this.name, 'MOCK');
  }

  async getLiveTrainStatus(trainNumber: string, date?: string): Promise<NormalizedResponse<LiveTrainStatus>> {
    return ResponseNormalizer.success(this.mockLiveStatus(trainNumber), this.name, 'MOCK');
  }

  async getPnrStatus(pnrNumber: string): Promise<NormalizedResponse<PnrStatus>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/pnr/${pnrNumber}`, {
          headers: { 'x-api-key': this.apiKey },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {
      console.warn(`[RailKitProvider] PNR live request failed: ${e.message}`);
    }
    return ResponseNormalizer.success(this.mockPnrStatus(pnrNumber), this.name, 'MOCK');
  }

  async getStationLiveBoard(stationCode: string, hours = 2): Promise<NormalizedResponse<StationBoard>> {
    return ResponseNormalizer.success(this.mockStationBoard(stationCode), this.name, 'MOCK');
  }

  async getCoachComposition(trainNumber: string): Promise<NormalizedResponse<CoachComposition>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/coach/${trainNumber}`, {
          headers: { 'x-api-key': this.apiKey },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.success(this.mockCoachComposition(trainNumber), this.name, 'MOCK');
  }

  async getTrainHistory(trainNumber: string): Promise<NormalizedResponse<any>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/history/${trainNumber}`, {
          headers: { 'x-api-key': this.apiKey },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.success({ trainNumber, pastPunctuality: '94%', averageDelay: '8 mins' }, this.name, 'MOCK');
  }
}
