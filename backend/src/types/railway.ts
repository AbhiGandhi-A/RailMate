export type ProviderId = 'RAILKIT' | 'RAILRADAR' | 'RAILENGINE' | 'QRAIL' | 'IRCTCDEV';

export type ProviderName = 'RailKit' | 'RailRadar' | 'RailEngine' | 'Qrail' | 'IRCTC.dev' | 'CACHE';

export type EndpointFeature =
  | 'STATION_SEARCH'
  | 'TRAIN_SEARCH'
  | 'TRAINS_BETWEEN_STATIONS'
  | 'TRAIN_TIMETABLE'
  | 'LIVE_TRAIN_STATUS'
  | 'PNR_STATUS'
  | 'STATION_LIVE_BOARD'
  | 'TRAIN_ROUTE'
  | 'COACH_COMPOSITION'
  | 'TRAIN_HISTORY'
  | 'PLATFORM_INFO'
  | 'TRAIN_DELAY';

export interface NormalizedResponse<T = any> {
  success: boolean;
  data: T | null;
  source: ProviderName | null;
  fetchedAt: string;
  lastUpdated: string;
  isCached: boolean;
  freshness: 'LIVE' | 'STALE' | 'FALLBACK_LIVE' | 'CACHED' | 'UNAVAILABLE';
  errorCode?: string;
  errorMessage?: string;
}

export interface Station {
  code: string;
  name: string;
  state?: string;
  zone?: string;
  latitude?: number;
  longitude?: number;
}

export interface Train {
  trainNumber: string;
  trainName: string;
  sourceStationCode: string;
  sourceStationName: string;
  destinationStationCode: string;
  destinationStationName: string;
  departureTime?: string;
  arrivalTime?: string;
  travelTime?: string;
  runningDays?: string[];
  classes?: string[];
}

export interface StationScheduleStatus {
  stationCode: string;
  stationName: string;
  scheduledArrival: string;
  scheduledDeparture: string;
  actualArrival?: string;
  actualDeparture?: string;
  delayArrivalMinutes: number;
  delayDepartureMinutes: number;
  hasDeparted: boolean;
  platform?: string;
}

export interface LiveTrainStatus {
  trainNumber: string;
  trainName: string;
  sourceStationCode?: string;
  sourceStationName?: string;
  destinationStationCode?: string;
  destinationStationName?: string;
  currentStationCode: string;
  currentStationName: string;
  nextStationCode?: string;
  nextStationName?: string;
  delayMinutes: number;
  speedKmph?: number;
  journeyPercent?: number;
  isRunning: boolean;
  lastUpdated: string;
  statusMessage: string;
  stations: StationScheduleStatus[];
}

export interface PnrPassenger {
  passengerNumber: number;
  bookingStatus: string;
  currentStatus: string;
  coach?: string;
  berth?: number;
  berthType?: string;
}

export interface PnrStatus {
  pnrNumber: string;
  trainNumber: string;
  trainName: string;
  dateOfJourney: string;
  fromStationCode: string;
  fromStationName: string;
  toStationCode: string;
  toStationName: string;
  boardingStationCode: string;
  boardingStationName: string;
  bookingClass: string;
  chartPrepared: boolean;
  passengers: PnrPassenger[];
}

export interface StationBoardTrain {
  trainNumber: string;
  trainName: string;
  originCode: string;
  destinationCode: string;
  scheduledTime: string;
  expectedTime: string;
  delayMinutes: number;
  platform?: string;
  status: string;
}

export interface StationBoard {
  stationCode: string;
  stationName: string;
  timeWindowMinutes: number;
  trains: StationBoardTrain[];
}

export interface CoachInfo {
  position: number;
  code: string;
  name: string;
}

export interface CoachComposition {
  trainNumber: string;
  trainName: string;
  coaches: CoachInfo[];
}

export interface RouteStation {
  stationCode: string;
  stationName: string;
  day: number;
  arrivalTime: string;
  departureTime: string;
  distanceKm: number;
  platform?: string;
}

export interface TrainSchedule {
  trainNumber: string;
  trainName: string;
  runsOn: string[];
  route: RouteStation[];
}
