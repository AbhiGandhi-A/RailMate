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
    super(apiKey, 'https://www.qrail.in/api/v1');
  }

  async searchStations(query: string): Promise<NormalizedResponse<Station[]>> {
    return ResponseNormalizer.success(this.mockStations(query), this.name, 'MOCK');
  }

  async searchTrains(query: string): Promise<NormalizedResponse<Train[]>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/trains/search?query=${encodeURIComponent(query)}`, {
          headers: { 'x-api-key': this.apiKey },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.success(this.mockTrains('NDLS', 'PNBE'), this.name, 'MOCK');
  }

  async getTrainsBetweenStations(from: string, to: string, date?: string): Promise<NormalizedResponse<Train[]>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(
          `${this.baseUrl}/trains/between?from=${from}&to=${to}&date=${date || ''}`,
          { headers: { 'x-api-key': this.apiKey } }
        );
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.success(this.mockTrains(from, to), this.name, 'MOCK');
  }

  async getTrainSchedule(trainNumber: string): Promise<NormalizedResponse<TrainSchedule>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/timetable/${trainNumber}`, {
          headers: { 'x-api-key': this.apiKey },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.success(this.mockTrainSchedule(trainNumber), this.name, 'MOCK');
  }

  async getLiveTrainStatus(trainNumber: string, date?: string): Promise<NormalizedResponse<LiveTrainStatus>> {
    return ResponseNormalizer.success(this.mockLiveStatus(trainNumber), this.name, 'MOCK');
  }

  async getPnrStatus(pnrNumber: string): Promise<NormalizedResponse<PnrStatus>> {
    try {
      if (this.apiKey) {
        const { data, headers } = await this.executeRequest(`${this.baseUrl}/pnr-status/${pnrNumber}`, {
          headers: { 'x-api-key': this.apiKey },
        });
        QuotaManager.recordUsage(this.id, 1, headers);
        if (data) return ResponseNormalizer.success(data, this.name, 'LIVE');
      }
    } catch (e: any) {}
    return ResponseNormalizer.success(this.mockPnrStatus(pnrNumber), this.name, 'MOCK');
  }

  async getStationLiveBoard(stationCode: string, hours = 2): Promise<NormalizedResponse<StationBoard>> {
    return ResponseNormalizer.success(this.mockStationBoard(stationCode), this.name, 'MOCK');
  }

  async getCoachComposition(trainNumber: string): Promise<NormalizedResponse<CoachComposition>> {
    return ResponseNormalizer.error('Coach Composition not supported on Qrail.', 'UNSUPPORTED_ENDPOINT', this.name);
  }

  async getTrainHistory(trainNumber: string): Promise<NormalizedResponse<any>> {
    return ResponseNormalizer.error('Train History not supported on Qrail.', 'UNSUPPORTED_ENDPOINT', this.name);
  }
}
