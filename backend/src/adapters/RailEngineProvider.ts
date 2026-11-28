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
    super(apiKey, 'https://railway-engine.apkscope.workers.dev');
  }

  async searchStations(query: string): Promise<NormalizedResponse<Station[]>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/v1/stations/search?q=${encodeURIComponent(query)}&limit=10`, {
          headers: { 'x-api-key': this.apiKey, accept: 'application/json' },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(Array.isArray(data) ? data : (data.stations || [data]), this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.error('Live railway information is currently unavailable.', 'PROVIDERS_UNAVAILABLE', this.name);
  }

  async searchTrains(query: string): Promise<NormalizedResponse<Train[]>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/v1/trains/search?q=${encodeURIComponent(query)}&limit=10`, {
          headers: { 'x-api-key': this.apiKey, accept: 'application/json' },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(Array.isArray(data) ? data : (data.trains || [data]), this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.error('Live railway information is currently unavailable.', 'PROVIDERS_UNAVAILABLE', this.name);
  }

  async getTrainsBetweenStations(from: string, to: string, date?: string): Promise<NormalizedResponse<Train[]>> {
    return ResponseNormalizer.error('Trains between stations not supported on RailEngine', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async getTrainSchedule(trainNumber: string): Promise<NormalizedResponse<TrainSchedule>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/v1/train/${trainNumber}/schedule`, {
          headers: { 'x-api-key': this.apiKey, accept: 'application/json' },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.error('Live railway information is currently unavailable.', 'PROVIDERS_UNAVAILABLE', this.name);
  }

  async getLiveTrainStatus(trainNumber: string, date?: string): Promise<NormalizedResponse<LiveTrainStatus>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/v1/train/${trainNumber}/status`, {
          headers: { 'x-api-key': this.apiKey, accept: 'application/json' },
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
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/v1/pnr/${pnrNumber}`, {
          headers: { 'x-api-key': this.apiKey, accept: 'application/json' },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.error('Live railway information is currently unavailable.', 'PROVIDERS_UNAVAILABLE', this.name);
  }

  async getStationLiveBoard(stationCode: string, hours = 2): Promise<NormalizedResponse<StationBoard>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/v1/station/${stationCode}/live?hours=${hours}`, {
          headers: { 'x-api-key': this.apiKey, accept: 'application/json' },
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
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/v1/train/${trainNumber}/coaches?blueprints=true`, {
          headers: { 'x-api-key': this.apiKey, accept: 'application/json' },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.error('Live railway information is currently unavailable.', 'PROVIDERS_UNAVAILABLE', this.name);
  }

  async getTrainHistory(trainNumber: string): Promise<NormalizedResponse<any>> {
    return ResponseNormalizer.error('Train History not supported on RailEngine.', 'UNSUPPORTED_ENDPOINT', this.name);
  }
}
