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

export class RailEngineProvider extends BaseProvider {
  readonly id: ProviderId = 'RAILENGINE';
  readonly name: ProviderName = 'RailEngine';

  constructor(
    apiKey = process.env.RAILENGINE_API_KEY ||
      'rwe1_eyJzdWIiOiI2YjBhOWUxN2YwOWYwMDYzNDA0YjljN2IiLCJwbGFuIjoiZnJlZSIsImlhdCI6MTc5NTg1Nzk0MywiZXhwIjoxODI3MzkzOTQzfQ.bmyOlOyQF4zSIRVxUUcqOEhz0oDfbRdS6E9aWgNtxqE'
  ) {
    super(apiKey, 'https://railengine.vercel.app/api');
  }

  async searchStations(query: string): Promise<NormalizedResponse<Station[]>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/stations?query=${encodeURIComponent(query)}`, {
          headers: { Authorization: `Bearer ${this.apiKey}` },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.error('Live railway information is currently unavailable.', 'PROVIDERS_UNAVAILABLE', this.name);
  }

  async searchTrains(query: string): Promise<NormalizedResponse<Train[]>> {
    return ResponseNormalizer.error('Train search not supported on RailEngine', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async getTrainsBetweenStations(from: string, to: string, date?: string): Promise<NormalizedResponse<Train[]>> {
    return ResponseNormalizer.error('Trains between stations not supported on RailEngine', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async getTrainSchedule(trainNumber: string): Promise<NormalizedResponse<TrainSchedule>> {
    return ResponseNormalizer.error('Train schedule not supported on RailEngine', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async getLiveTrainStatus(trainNumber: string, date?: string): Promise<NormalizedResponse<LiveTrainStatus>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/live-status?trainNo=${trainNumber}&date=${date || ''}`, {
          headers: { Authorization: `Bearer ${this.apiKey}` },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {
      console.warn(`[RailEngineProvider] Live status API failed: ${e.message}`);
    }
    return ResponseNormalizer.error('Live railway information is currently unavailable.', 'PROVIDERS_UNAVAILABLE', this.name);
  }

  async getPnrStatus(pnrNumber: string): Promise<NormalizedResponse<PnrStatus>> {
    return ResponseNormalizer.error('PNR Status not supported on RailEngine.', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async getStationLiveBoard(stationCode: string, hours = 2): Promise<NormalizedResponse<StationBoard>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/live-board?code=${stationCode}`, {
          headers: { Authorization: `Bearer ${this.apiKey}` },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.error('Live railway information is currently unavailable.', 'PROVIDERS_UNAVAILABLE', this.name);
  }

  async getCoachComposition(trainNumber: string): Promise<NormalizedResponse<CoachComposition>> {
    return ResponseNormalizer.error('Coach Composition not supported on RailEngine.', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async getTrainHistory(trainNumber: string): Promise<NormalizedResponse<any>> {
    return ResponseNormalizer.error('Train History not supported on RailEngine.', 'UNSUPPORTED_ENDPOINT', this.name);
  }
}
