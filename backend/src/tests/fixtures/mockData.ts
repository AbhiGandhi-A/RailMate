import { CoachComposition, LiveTrainStatus, PnrStatus, Station, StationBoard, Train, TrainSchedule } from '../../types/railway';

export const mockStationsFixture = (query: string): Station[] => [
  { code: 'NDLS', name: 'New Delhi', state: 'Delhi', zone: 'NR' },
  { code: 'HWH', name: 'Howrah Junction', state: 'West Bengal', zone: 'ER' },
  { code: 'CSMT', name: 'Mumbai CSMT', state: 'Maharashtra', zone: 'CR' },
];

export const mockTrainsFixture = (from: string, to: string): Train[] => [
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
  },
];

export const mockLiveStatusFixture = (trainNumber: string): LiveTrainStatus => ({
  trainNumber,
  trainName: `EXPRESS ${trainNumber}`,
  currentStationCode: 'KOTA',
  currentStationName: 'Kota Junction',
  delayMinutes: 5,
  isRunning: true,
  lastUpdated: new Date().toISOString(),
  statusMessage: 'Running 5 mins late.',
  stations: [],
});

export const mockPnrStatusFixture = (pnrNumber: string): PnrStatus => ({
  pnrNumber,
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
    { passengerNumber: 1, bookingStatus: 'W/L 12', currentStatus: 'CNF', coach: 'B3', berth: 42 },
  ],
});

export const mockStationBoardFixture = (stationCode: string): StationBoard => ({
  stationCode: stationCode.toUpperCase(),
  stationName: `${stationCode.toUpperCase()} Junction`,
  timeWindowMinutes: 120,
  trains: [],
});

export const mockCoachFixture = (trainNumber: string): CoachComposition => ({
  trainNumber,
  trainName: `EXPRESS ${trainNumber}`,
  coaches: [
    { position: 1, code: 'ENG', name: 'Engine' },
    { position: 2, code: 'B1', name: 'Third AC' },
  ],
});

export const mockScheduleFixture = (trainNumber: string): TrainSchedule => ({
  trainNumber,
  trainName: `EXPRESS ${trainNumber}`,
  runsOn: ['MON', 'TUE'],
  route: [],
});
