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
    return ResponseNormalizer.error('Station search not supported on RailRadar', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async searchTrains(query: string): Promise<NormalizedResponse<Train[]>> {
    return ResponseNormalizer.error('Train search not supported on RailRadar', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async getTrainsBetweenStations(from: string, to: string, date?: string): Promise<NormalizedResponse<Train[]>> {
    return ResponseNormalizer.error('Trains between stations not supported on RailRadar', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async getTrainSchedule(trainNumber: string): Promise<NormalizedResponse<TrainSchedule>> {
    return ResponseNormalizer.error('Train schedule not supported on RailRadar', 'UNSUPPORTED_ENDPOINT', this.name);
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
    return ResponseNormalizer.error('Live railway information is currently unavailable.', 'PROVIDERS_UNAVAILABLE', this.name);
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
    return ResponseNormalizer.error('Live railway information is currently unavailable.', 'PROVIDERS_UNAVAILABLE', this.name);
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
    return ResponseNormalizer.error('Live railway information is currently unavailable.', 'PROVIDERS_UNAVAILABLE', this.name);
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
    return ResponseNormalizer.error('Live railway information is currently unavailable.', 'PROVIDERS_UNAVAILABLE', this.name);
  }
}
