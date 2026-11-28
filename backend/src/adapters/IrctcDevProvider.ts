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

export class IrctcDevProvider extends BaseProvider {
  readonly id: ProviderId = 'IRCTCDEV';
  readonly name: ProviderName = 'IRCTC.dev';

  constructor(
    apiKey = process.env.IRCTCDEV_API_KEY || process.env.IRCTC_DEV_API_KEY || 're_live_9a09b55e3ce7717adcb4bdcd32f2df9e'
  ) {
    super(apiKey, 'https://irctc.dev/api/v1');
  }

  async searchStations(query: string): Promise<NormalizedResponse<Station[]>> {
    return ResponseNormalizer.success(this.mockStations(query), this.name, 'MOCK');
  }

  async searchTrains(query: string): Promise<NormalizedResponse<Train[]>> {
    return ResponseNormalizer.success(this.mockTrains('NDLS', 'HWH'), this.name, 'MOCK');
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
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/live/${trainNumber}?date=${date || ''}`, {
          headers: { 'x-api-key': this.apiKey },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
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
      console.warn(`[IrctcDevProvider] PNR API error: ${e.message}`);
    }
    return ResponseNormalizer.success(this.mockPnrStatus(pnrNumber), this.name, 'MOCK');
  }

  async getStationLiveBoard(stationCode: string, hours = 2): Promise<NormalizedResponse<StationBoard>> {
    return ResponseNormalizer.success(this.mockStationBoard(stationCode), this.name, 'MOCK');
  }

  async getCoachComposition(trainNumber: string): Promise<NormalizedResponse<CoachComposition>> {
    return ResponseNormalizer.error('Coach Composition not supported on IRCTC.dev.', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async getTrainHistory(trainNumber: string): Promise<NormalizedResponse<any>> {
    return ResponseNormalizer.error('Train History not supported on IRCTC.dev.', 'UNSUPPORTED_ENDPOINT', this.name);
  }
}
