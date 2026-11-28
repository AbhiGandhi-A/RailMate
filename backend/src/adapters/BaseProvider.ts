import { RailwayDataProvider } from './RailwayDataProvider';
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
import { QuotaManager } from '../core/QuotaManager';

export abstract class BaseProvider implements RailwayDataProvider {
  abstract readonly id: ProviderId;
  abstract readonly name: ProviderName;
  protected apiKey: string;
  protected baseUrl: string;

  protected isOnline = true;
  protected latencyMs = 0; // 0 indicates no request measured yet
  protected consecutiveFailures = 0;

  constructor(apiKey: string, baseUrl: string) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  async healthCheck(): Promise<ProviderHealth> {
    return {
      providerId: this.id,
      name: this.name,
      isOnline: this.isOnline,
      latencyMs: this.latencyMs,
      lastChecked: new Date().toISOString(),
      consecutiveFailures: this.consecutiveFailures,
      errorRatePercentage: this.consecutiveFailures > 0 ? Math.min(100, this.consecutiveFailures * 15) : 0,
    };
  }

  protected async executeRequest<T>(
    url: string,
    options: RequestInit = {}
  ): Promise<{ data: any; headers: Record<string, string> }> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const startTime = Date.now();
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      this.latencyMs = Date.now() - startTime;
      const headers: Record<string, string> = {};
      response.headers.forEach((v, k) => (headers[k.toLowerCase()] = v));

      if (response.status === 429) {
        QuotaManager.handleHttp429(this.id, 60000);
      }

      if (!response.ok) {
        this.consecutiveFailures++;
        throw new Error(`HTTP ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      this.consecutiveFailures = 0;
      this.isOnline = true;
      return { data, headers };
    } catch (err: any) {
      this.consecutiveFailures++;
      if (this.consecutiveFailures > 3) {
        this.isOnline = false;
      }
      throw err;
    } finally {
      clearTimeout(timeout);
    }
  }

  // --- Abstract methods to be overridden by child providers ---
  abstract searchStations(query: string): Promise<NormalizedResponse<Station[]>>;
  abstract searchTrains(query: string): Promise<NormalizedResponse<Train[]>>;
  abstract getTrainsBetweenStations(from: string, to: string, date?: string): Promise<NormalizedResponse<Train[]>>;
  abstract getTrainSchedule(trainNumber: string): Promise<NormalizedResponse<TrainSchedule>>;
  abstract getLiveTrainStatus(trainNumber: string, date?: string): Promise<NormalizedResponse<LiveTrainStatus>>;
  abstract getPnrStatus(pnrNumber: string): Promise<NormalizedResponse<PnrStatus>>;
  abstract getStationLiveBoard(stationCode: string, hours?: number): Promise<NormalizedResponse<StationBoard>>;
  abstract getCoachComposition(trainNumber: string): Promise<NormalizedResponse<CoachComposition>>;
  abstract getTrainHistory(trainNumber: string): Promise<NormalizedResponse<any>>;
}
