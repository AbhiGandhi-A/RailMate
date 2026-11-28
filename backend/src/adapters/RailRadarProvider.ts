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

export class RailRadarProvider extends BaseProvider {
  readonly id: ProviderId = 'RAILRADAR';
  readonly name: ProviderName = 'RailRadar';

  constructor(apiKey = process.env.RAILRADAR_API_KEY || 'rg_7c0e975ee7a1497686895e5497468a7f') {
    super(apiKey, 'https://railradar.in/api/v1');
  }

  async searchStations(query: string): Promise<NormalizedResponse<Station[]>> {
    return ResponseNormalizer.success(this.mockStations(query), this.name, 'MOCK');
  }

  async searchTrains(query: string): Promise<NormalizedResponse<Train[]>> {
    return ResponseNormalizer.success(this.mockTrains('NDLS', 'MAS'), this.name, 'MOCK');
  }

  async getTrainsBetweenStations(from: string, to: string, date?: string): Promise<NormalizedResponse<Train[]>> {
    return ResponseNormalizer.success(this.mockTrains(from, to), this.name, 'MOCK');
  }

  async getTrainSchedule(trainNumber: string): Promise<NormalizedResponse<TrainSchedule>> {
    return ResponseNormalizer.success(this.mockTrainSchedule(trainNumber), this.name, 'MOCK');
  }

  async getLiveTrainStatus(trainNumber: string, date?: string): Promise<NormalizedResponse<LiveTrainStatus>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/running-status/${trainNumber}`, {
          headers: { 'x-api-key': this.apiKey },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.success(this.mockLiveStatus(trainNumber), this.name, 'MOCK');
  }

  async getPnrStatus(pnrNumber: string): Promise<NormalizedResponse<PnrStatus>> {
    return ResponseNormalizer.error('PNR Status is not provided by RailRadar.', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async getStationLiveBoard(stationCode: string, hours = 2): Promise<NormalizedResponse<StationBoard>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/station-board/${stationCode}?hours=${hours}`, {
          headers: { 'x-api-key': this.apiKey },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.success(this.mockStationBoard(stationCode), this.name, 'MOCK');
  }

  async getCoachComposition(trainNumber: string): Promise<NormalizedResponse<CoachComposition>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/coach-position/${trainNumber}`, {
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
    return ResponseNormalizer.success({ trainNumber, pastPunctuality: '98%', averageDelay: '3 mins' }, this.name, 'MOCK');
  }
}
