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

  // --- Mock Generators for realistic fallback when live endpoint is unreachable / missing key ---
  protected mockStations(query: string): Station[] {
    const all = [
      { code: 'NDLS', name: 'New Delhi', state: 'Delhi', zone: 'NR' },
      { code: 'HWH', name: 'Howrah Junction', state: 'West Bengal', zone: 'ER' },
      { code: 'CSMT', name: 'Mumbai CSMT', state: 'Maharashtra', zone: 'CR' },
      { code: 'MAS', name: 'Chennai Central', state: 'Tamil Nadu', zone: 'SR' },
      { code: 'SBC', name: 'KSR Bengaluru', state: 'Karnataka', zone: 'SWR' },
      { code: 'PNBE', name: 'Patna Junction', state: 'Bihar', zone: 'ECR' },
    ];
    const q = query.trim().toUpperCase();
    return all.filter((s) => s.code.includes(q) || s.name.toUpperCase().includes(q));
  }

  protected mockTrains(from: string, to: string): Train[] {
    return [
      {
        trainNumber: '12301',
        trainName: 'Howrah Rajdhani Express',
        sourceStationCode: from.toUpperCase(),
        sourceStationName: `${from.toUpperCase()} Main`,
        destinationStationCode: to.toUpperCase(),
        destinationStationName: `${to.toUpperCase()} Central`,
        departureTime: '16:55',
        arrivalTime: '09:55',
        travelTime: '17h 00m',
        runningDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
        classes: ['1A', '2A', '3A'],
      },
      {
        trainNumber: '12260',
        trainName: 'Sealdah Duronto Express',
        sourceStationCode: from.toUpperCase(),
        sourceStationName: `${from.toUpperCase()} Junction`,
        destinationStationCode: to.toUpperCase(),
        destinationStationName: `${to.toUpperCase()} Terminal`,
        departureTime: '20:10',
        arrivalTime: '12:45',
        travelTime: '16h 35m',
        runningDays: ['SUN', 'MON', 'WED', 'THU'],
        classes: ['2A', '3A', 'SL'],
      },
    ];
  }

  protected mockLiveStatus(trainNumber: string): LiveTrainStatus {
    const num = trainNumber || '12951';
    return {
      trainNumber: num,
      trainName: num === '12951' ? 'MUMBAI RAJDHANI' : `EXPRESS ${num}`,
      currentStationCode: 'KOTA',
      currentStationName: 'Kota Junction',
      nextStationCode: 'RTM',
      nextStationName: 'Ratlam Junction',
      delayMinutes: 5,
      isRunning: true,
      lastUpdated: new Date().toISOString(),
      statusMessage: 'Running 5 mins late. Departed Kota Junction.',
      stations: [
        {
          stationCode: 'NDLS',
          stationName: 'New Delhi',
          scheduledArrival: '16:55',
          scheduledDeparture: '16:55',
          actualArrival: '16:55',
          actualDeparture: '16:58',
          delayArrivalMinutes: 0,
          delayDepartureMinutes: 3,
          hasDeparted: true,
          platform: '1',
        },
        {
          stationCode: 'KOTA',
          stationName: 'Kota Junction',
          scheduledArrival: '21:30',
          scheduledDeparture: '21:40',
          actualArrival: '21:35',
          actualDeparture: '21:45',
          delayArrivalMinutes: 5,
          delayDepartureMinutes: 5,
          hasDeparted: true,
          platform: '2',
        },
        {
          stationCode: 'RTM',
          stationName: 'Ratlam Junction',
          scheduledArrival: '01:05',
          scheduledDeparture: '01:15',
          delayArrivalMinutes: 5,
          delayDepartureMinutes: 5,
          hasDeparted: false,
          platform: '4',
        },
        {
          stationCode: 'MMCT',
          stationName: 'Mumbai Central',
          scheduledArrival: '08:35',
          scheduledDeparture: '08:35',
          delayArrivalMinutes: 5,
          delayDepartureMinutes: 5,
          hasDeparted: false,
          platform: '1',
        },
      ],
    };
  }

  protected mockPnrStatus(pnrNumber: string): PnrStatus {
    const pnr = pnrNumber || '2837492019';
    return {
      pnrNumber: pnr,
      trainNumber: '12951',
      trainName: 'MUMBAI RAJDHANI',
      dateOfJourney: '2026-12-05',
      fromStationCode: 'NDLS',
      fromStationName: 'New Delhi',
      toStationCode: 'MMCT',
      toStationName: 'Mumbai Central',
      boardingStationCode: 'NDLS',
      boardingStationName: 'New Delhi',
      bookingClass: '3A',
      chartPrepared: true,
      passengers: [
        {
          passengerNumber: 1,
          bookingStatus: 'W/L 12',
          currentStatus: 'CNF',
          coach: 'B3',
          berth: 42,
          berthType: 'SIDE UPPER',
        },
        {
          passengerNumber: 2,
          bookingStatus: 'W/L 13',
          currentStatus: 'CNF',
          coach: 'B3',
          berth: 43,
          berthType: 'LOWER',
        },
      ],
    };
  }

  protected mockStationBoard(stationCode: string): StationBoard {
    const code = stationCode.toUpperCase();
    return {
      stationCode: code,
      stationName: `${code} Junction`,
      timeWindowMinutes: 120,
      trains: [
        {
          trainNumber: '12952',
          trainName: 'New Delhi Rajdhani',
          originCode: 'MMCT',
          destinationCode: 'NDLS',
          scheduledTime: '17:00',
          expectedTime: '17:05',
          delayMinutes: 5,
          platform: '1',
          status: 'On Time',
        },
        {
          trainNumber: '12002',
          trainName: 'Bhopal Shatabdi',
          originCode: 'NDLS',
          destinationCode: 'RKMP',
          scheduledTime: '17:30',
          expectedTime: '17:30',
          delayMinutes: 0,
          platform: '3',
          status: 'Platform 3',
        },
      ],
    };
  }

  protected mockCoachComposition(trainNumber: string): CoachComposition {
    const num = trainNumber || '12951';
    return {
      trainNumber: num,
      trainName: `EXPRESS ${num}`,
      coaches: [
        { position: 1, code: 'ENG', name: 'Engine' },
        { position: 2, code: 'H1', name: 'First AC' },
        { position: 3, code: 'A1', name: 'Second AC' },
        { position: 4, code: 'A2', name: 'Second AC' },
        { position: 5, code: 'B1', name: 'Third AC' },
        { position: 6, code: 'B2', name: 'Third AC' },
        { position: 7, code: 'B3', name: 'Third AC' },
        { position: 8, code: 'PC', name: 'Pantry Car' },
        { position: 9, code: 'S1', name: 'Sleeper' },
        { position: 10, code: 'GEN', name: 'General Unreserved' },
      ],
    };
  }

  protected mockTrainSchedule(trainNumber: string): TrainSchedule {
    const num = trainNumber || '12951';
    return {
      trainNumber: num,
      trainName: `EXPRESS ${num}`,
      runsOn: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
      route: [
        { stationCode: 'NDLS', stationName: 'New Delhi', day: 1, arrivalTime: '16:55', departureTime: '16:55', distanceKm: 0, platform: '1' },
        { stationCode: 'KOTA', stationName: 'Kota Junction', day: 1, arrivalTime: '21:30', departureTime: '21:40', distanceKm: 465, platform: '2' },
        { stationCode: 'RTM', stationName: 'Ratlam Junction', day: 2, arrivalTime: '01:05', departureTime: '01:15', distanceKm: 731, platform: '4' },
        { stationCode: 'MMCT', stationName: 'Mumbai Central', day: 2, arrivalTime: '08:35', departureTime: '08:35', distanceKm: 1384, platform: '1' },
      ],
    };
  }
}
