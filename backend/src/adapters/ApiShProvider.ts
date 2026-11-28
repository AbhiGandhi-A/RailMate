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

export class ApiShProvider extends BaseProvider {
  readonly id: ProviderId = 'APISH';
  readonly name: ProviderName = 'API.SH';

  constructor(apiKey = process.env.APISH_API_KEY || 'ash_live_kGKckKYkGUdiK6ssSTyHKxmULSnaR4sz') {
    super(apiKey, 'https://api.sh/api/v1/railways');
  }

  async searchStations(query: string): Promise<NormalizedResponse<Station[]>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/stations/search?q=${encodeURIComponent(query)}`, {
          headers: { 'x-api-key': this.apiKey },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data && data.stations) {
          return ResponseNormalizer.success(data.stations, this.name);
        }
      }
    } catch (e: any) {
      console.warn(`[ApiShProvider] Live API call failed, using normalized mock fallback: ${e.message}`);
    }
    return ResponseNormalizer.success(this.mockStations(query), this.name, 'MOCK');
  }

  async searchTrains(query: string): Promise<NormalizedResponse<Train[]>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/trains/search?q=${encodeURIComponent(query)}`, {
          headers: { 'x-api-key': this.apiKey },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data && data.trains) {
          return ResponseNormalizer.success(data.trains, this.name);
        }
      }
    } catch (e: any) {
      console.warn(`[ApiShProvider] Train search live call failed: ${e.message}`);
    }
    return ResponseNormalizer.success(this.mockTrains('NDLS', 'HWH'), this.name, 'MOCK');
  }

  async getTrainsBetweenStations(from: string, to: string, date?: string): Promise<NormalizedResponse<Train[]>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(
          `${this.baseUrl}/trains/between?from=${from}&to=${to}&date=${date || ''}`,
          { headers: { 'x-api-key': this.apiKey } }
        );
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data && data.trains) {
          return ResponseNormalizer.success(data.trains, this.name);
        }
      }
    } catch (e: any) {
      console.warn(`[ApiShProvider] Trains between live call failed: ${e.message}`);
    }
    return ResponseNormalizer.success(this.mockTrains(from, to), this.name, 'MOCK');
  }

  async getTrainSchedule(trainNumber: string): Promise<NormalizedResponse<TrainSchedule>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/schedule/${trainNumber}`, {
          headers: { 'x-api-key': this.apiKey },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name);
      }
    } catch (e: any) {}
    return ResponseNormalizer.success(this.mockTrainSchedule(trainNumber), this.name, 'MOCK');
  }

  async getLiveTrainStatus(trainNumber: string, date?: string): Promise<NormalizedResponse<LiveTrainStatus>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/live/${trainNumber}?date=${date || ''}`, {
          headers: { 'x-api-key': this.apiKey },
        });
        QuotaManager.recordUsage(this.id, 2, headers);
        if (data) return ResponseNormalizer.success(data, this.name);
      }
    } catch (e: any) {}
    return ResponseNormalizer.success(this.mockLiveStatus(trainNumber), this.name, 'MOCK');
  }

  async getPnrStatus(pnrNumber: string): Promise<NormalizedResponse<PnrStatus>> {
    // API.SH does not natively support PNR in starter plan
    return ResponseNormalizer.error('PNR Status not supported on API.SH starter plan.', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async getStationLiveBoard(stationCode: string, hours = 2): Promise<NormalizedResponse<StationBoard>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/board/${stationCode}?hours=${hours}`, {
          headers: { 'x-api-key': this.apiKey },
        });
        QuotaManager.recordUsage(this.id, 2, headers);
        if (data) return ResponseNormalizer.success(data, this.name);
      }
    } catch (e: any) {}
    return ResponseNormalizer.success(this.mockStationBoard(stationCode), this.name, 'MOCK');
  }

  async getCoachComposition(trainNumber: string): Promise<NormalizedResponse<CoachComposition>> {
    return ResponseNormalizer.error('Coach Composition not supported on API.SH.', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async getTrainHistory(trainNumber: string): Promise<NormalizedResponse<any>> {
    return ResponseNormalizer.error('Train History not supported on API.SH.', 'UNSUPPORTED_ENDPOINT', this.name);
  }
}
