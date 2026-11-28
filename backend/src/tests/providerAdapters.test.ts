import { ApiShProvider } from '../adapters/ApiShProvider';
import { RailKitProvider } from '../adapters/RailKitProvider';
import { RailRadarProvider } from '../adapters/RailRadarProvider';
import { RailEngineProvider } from '../adapters/RailEngineProvider';
import { QrailProvider } from '../adapters/QrailProvider';
import { IrctcDevProvider } from '../adapters/IrctcDevProvider';

jest.setTimeout(15000);

describe('All Six Provider Adapters Unit Tests', () => {
  const apish = new ApiShProvider();
  const railkit = new RailKitProvider();
  const railradar = new RailRadarProvider();
  const railengine = new RailEngineProvider();
  const qrail = new QrailProvider();
  const irctcdev = new IrctcDevProvider();

  test('ApiShProvider station search and train timetable normalization', async () => {
    const stations = await apish.searchStations('NDLS');
    expect(stations.success).toBe(true);
    expect(stations.source).toBe('API.SH');
    expect(Array.isArray(stations.data)).toBe(true);

    const schedule = await apish.getTrainSchedule('12301');
    expect(schedule.success).toBe(true);
    expect(schedule.data?.trainNumber).toBe('12301');
  });

  test('RailKitProvider PNR & Coach composition handling', async () => {
    const pnr = await railkit.getPnrStatus('2837492019');
    expect(pnr.success).toBe(true);
    expect(pnr.data?.pnrNumber).toBe('2837492019');

    const coach = await railkit.getCoachComposition('12951');
    expect(coach.success).toBe(true);
    expect(coach.data?.coaches.length).toBeGreaterThan(0);
  });

  test('RailRadarProvider station board & live status', async () => {
    const board = await railradar.getStationLiveBoard('NDLS');
    expect(board.success).toBe(true);
    expect(board.data?.stationCode).toBe('NDLS');

    const live = await railradar.getLiveTrainStatus('12951');
    expect(live.success).toBe(true);
    expect(live.data?.trainNumber).toBe('12951');
  });

  test('RailEngineProvider live status and station search', async () => {
    const live = await railengine.getLiveTrainStatus('12951');
    expect(live.success).toBe(true);
    expect(live.data?.isRunning).toBe(true);

    const stations = await railengine.searchStations('HWH');
    expect(stations.success).toBe(true);
  });

  test('QrailProvider train search and PNR status', async () => {
    const trains = await qrail.searchTrains('Rajdhani');
    expect(trains.success).toBe(true);

    const pnr = await qrail.getPnrStatus('1234567890');
    expect(pnr.success).toBe(true);
  });

  test('IrctcDevProvider PNR status and live status', async () => {
    const pnr = await irctcdev.getPnrStatus('9876543210');
    expect(pnr.success).toBe(true);
    expect(pnr.data?.passengers.length).toBeGreaterThan(0);

    const live = await irctcdev.getLiveTrainStatus('12951');
    expect(live.success).toBe(true);
  });

  test('All 6 providers implement healthCheck correctly', async () => {
    const providers = [apish, railkit, railradar, railengine, qrail, irctcdev];
    for (const p of providers) {
      const health = await p.healthCheck();
      expect(health.providerId).toBe(p.id);
      expect(health.name).toBe(p.name);
      expect(typeof health.isOnline).toBe('boolean');
    }
  });
});
