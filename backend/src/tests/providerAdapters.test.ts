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

  test('ApiShProvider station search returns response object', async () => {
    const stations = await apish.searchStations('NDLS');
    expect(stations).toHaveProperty('success');
    expect(stations.source).toBe('API.SH');

    const schedule = await apish.getTrainSchedule('12301');
    expect(schedule).toHaveProperty('success');
  });

  test('RailKitProvider PNR & Coach composition handling', async () => {
    const pnr = await railkit.getPnrStatus('2837492019');
    expect(pnr).toHaveProperty('success');
    expect(pnr.source).toBe('RailKit');

    const coach = await railkit.getCoachComposition('12951');
    expect(coach).toHaveProperty('success');
  });

  test('RailRadarProvider station board & live status', async () => {
    const board = await railradar.getStationLiveBoard('NDLS');
    expect(board).toHaveProperty('success');
    expect(board.source).toBe('RailRadar');

    const live = await railradar.getLiveTrainStatus('12951');
    expect(live).toHaveProperty('success');
  });

  test('RailEngineProvider live status and station search', async () => {
    const live = await railengine.getLiveTrainStatus('12951');
    expect(live).toHaveProperty('success');
    expect(live.source).toBe('RailEngine');

    const stations = await railengine.searchStations('HWH');
    expect(stations).toHaveProperty('success');
  });

  test('QrailProvider train search and PNR status', async () => {
    const trains = await qrail.searchTrains('Rajdhani');
    expect(trains).toHaveProperty('success');
    expect(trains.source).toBe('Qrail');

    const pnr = await qrail.getPnrStatus('1234567890');
    expect(pnr).toHaveProperty('success');
  });

  test('IrctcDevProvider PNR status and live status', async () => {
    const pnr = await irctcdev.getPnrStatus('9876543210');
    expect(pnr).toHaveProperty('success');
    expect(pnr.source).toBe('IRCTC.dev');

    const live = await irctcdev.getLiveTrainStatus('12951');
    expect(live).toHaveProperty('success');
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
