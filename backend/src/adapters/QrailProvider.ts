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

export class QrailProvider extends BaseProvider {
  readonly id: ProviderId = 'QRAIL';
  readonly name: ProviderName = 'Qrail';

  constructor(apiKey = process.env.QRAIL_API_KEY || 'FwTXiqzCigLOfNBPUpON9Sr3sdIb28dV1WWAbF2PpMRERM5DMFZfYbluPghu') {
    super(apiKey, 'https://api.qrail.in/api');
  }

  async searchStations(query: string): Promise<NormalizedResponse<Station[]>> {
    return ResponseNormalizer.error('Station search not supported on Qrail', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async searchTrains(query: string): Promise<NormalizedResponse<Train[]>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/v1/trains/search?query=${encodeURIComponent(query)}`, {
          headers: { 'x-api-key': this.apiKey },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.error('Live railway information is currently unavailable.', 'PROVIDERS_UNAVAILABLE', this.name);
  }

  async getTrainsBetweenStations(from: string, to: string, date?: string): Promise<NormalizedResponse<Train[]>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(
          `${this.baseUrl}/v1/trains/between?from=${from}&to=${to}&date=${date || ''}`,
          { headers: { 'x-api-key': this.apiKey } }
        );
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.error('Live railway information is currently unavailable.', 'PROVIDERS_UNAVAILABLE', this.name);
  }

  async getTrainSchedule(trainNumber: string): Promise<NormalizedResponse<TrainSchedule>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/v1/timetable/${trainNumber}`, {
          headers: { 'x-api-key': this.apiKey },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.error('Live railway information is currently unavailable.', 'PROVIDERS_UNAVAILABLE', this.name);
  }

  async getLiveTrainStatus(trainNumber: string, date?: string): Promise<NormalizedResponse<LiveTrainStatus>> {
    return ResponseNormalizer.error('Live status not supported on Qrail', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async getPnrStatus(pnrNumber: string): Promise<NormalizedResponse<PnrStatus>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/v1/pnr-status/${pnrNumber}`, {
          headers: { 'x-api-key': this.apiKey },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.error('Live railway information is currently unavailable.', 'PROVIDERS_UNAVAILABLE', this.name);
  }

  async getStationLiveBoard(stationCode: string, hours = 2): Promise<NormalizedResponse<StationBoard>> {
    return ResponseNormalizer.error('Station board not supported on Qrail', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async getCoachComposition(trainNumber: string): Promise<NormalizedResponse<CoachComposition>> {
    return ResponseNormalizer.error('Coach Composition not supported on Qrail.', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async getTrainHistory(trainNumber: string): Promise<NormalizedResponse<any>> {
    return ResponseNormalizer.error('Train History not supported on Qrail.', 'UNSUPPORTED_ENDPOINT', this.name);
  }
}
