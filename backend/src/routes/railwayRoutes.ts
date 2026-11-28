import { Router, Request, Response } from 'express';
import { ProviderManager } from '../core/ProviderManager';
import { RateLimiter } from '../core/RateLimiter';
import { ResponseNormalizer } from '../core/ResponseNormalizer';

const router = Router();

// Middleware for rate limiting & IP extraction
const checkRateLimitMiddleware = (req: Request, res: Response, next: any) => {
  const userId = (req.headers['x-user-id'] as string) || req.ip || 'anonymous';
  const clientIp = req.ip || req.socket.remoteAddress || '127.0.0.1';

  const check = RateLimiter.checkRateLimit(userId, clientIp);
  if (!check.allowed) {
    return res.status(429).json(ResponseNormalizer.error(check.reason || 'Too Many Requests', 'RATE_LIMIT_EXCEEDED'));
  }
  next();
};

router.use(checkRateLimitMiddleware);

// 1. Station Search
router.get('/stations/search', async (req: Request, res: Response) => {
  const query = (req.query.q as string) || '';
  if (!query) {
    return res.status(400).json(ResponseNormalizer.error('Query parameter q is required', 'INVALID_INPUT'));
  }

  const result = await ProviderManager.executeWithFallback('STATION_SEARCH', { query }, (provider) =>
    provider.searchStations(query)
  );
  return res.json(result);
});

// 2. Train Search
router.get('/trains/search', async (req: Request, res: Response) => {
  const query = (req.query.q as string) || '';
  if (!query) {
    return res.status(400).json(ResponseNormalizer.error('Query parameter q is required', 'INVALID_INPUT'));
  }

  const result = await ProviderManager.executeWithFallback('TRAIN_SEARCH', { query }, (provider) =>
    provider.searchTrains(query)
  );
  return res.json(result);
});

// 3. Trains Between Stations
router.get('/trains/between', async (req: Request, res: Response) => {
  const from = (req.query.from as string) || '';
  const to = (req.query.to as string) || '';
  const date = (req.query.date as string) || undefined;

  if (!from || !to) {
    return res.status(400).json(ResponseNormalizer.error('from and to station parameters are required', 'INVALID_INPUT'));
  }

  const result = await ProviderManager.executeWithFallback(
    'TRAINS_BETWEEN_STATIONS',
    { from, to, date: date || '' },
    (provider) => provider.getTrainsBetweenStations(from, to, date)
  );
  return res.json(result);
});

// 4. Train Schedule
router.get('/trains/:trainNumber/schedule', async (req: Request, res: Response) => {
  const trainNumber = req.params.trainNumber;
  if (!trainNumber) {
    return res.status(400).json(ResponseNormalizer.error('trainNumber parameter is required', 'INVALID_INPUT'));
  }

  const result = await ProviderManager.executeWithFallback(
    'TRAIN_TIMETABLE',
    { trainNumber },
    (provider) => provider.getTrainSchedule(trainNumber)
  );
  return res.json(result);
});

// 5. Live Train Status
router.get('/trains/:trainNumber/live', async (req: Request, res: Response) => {
  const trainNumber = req.params.trainNumber;
  const date = (req.query.date as string) || undefined;

  if (!trainNumber) {
    return res.status(400).json(ResponseNormalizer.error('trainNumber parameter is required', 'INVALID_INPUT'));
  }

  const result = await ProviderManager.executeWithFallback(
    'LIVE_TRAIN_STATUS',
    { trainNumber, date: date || '' },
    (provider) => provider.getLiveTrainStatus(trainNumber, date)
  );
  return res.json(result);
});

// 6. PNR Status
router.get('/pnr/:pnrNumber', async (req: Request, res: Response) => {
  const pnrNumber = req.params.pnrNumber;
  if (!pnrNumber || pnrNumber.length < 10) {
    return res.status(400).json(ResponseNormalizer.error('Valid 10-digit PNR number is required', 'INVALID_INPUT'));
  }

  const result = await ProviderManager.executeWithFallback('PNR_STATUS', { pnrNumber }, (provider) =>
    provider.getPnrStatus(pnrNumber)
  );
  return res.json(result);
});

// 7. Station Live Board
router.get('/stations/:stationCode/board', async (req: Request, res: Response) => {
  const stationCode = req.params.stationCode;
  const hours = parseInt((req.query.hours as string) || '2');

  if (!stationCode) {
    return res.status(400).json(ResponseNormalizer.error('stationCode parameter is required', 'INVALID_INPUT'));
  }

  const result = await ProviderManager.executeWithFallback(
    'STATION_LIVE_BOARD',
    { stationCode, hours },
    (provider) => provider.getStationLiveBoard(stationCode, hours)
  );
  return res.json(result);
});

// 8. Coach Composition
router.get('/trains/:trainNumber/coach', async (req: Request, res: Response) => {
  const trainNumber = req.params.trainNumber;
  if (!trainNumber) {
    return res.status(400).json(ResponseNormalizer.error('trainNumber parameter is required', 'INVALID_INPUT'));
  }

  const result = await ProviderManager.executeWithFallback(
    'COACH_COMPOSITION',
    { trainNumber },
    (provider) => provider.getCoachComposition(trainNumber)
  );
  return res.json(result);
});

// 9. Train History
router.get('/trains/:trainNumber/history', async (req: Request, res: Response) => {
  const trainNumber = req.params.trainNumber;
  if (!trainNumber) {
    return res.status(400).json(ResponseNormalizer.error('trainNumber parameter is required', 'INVALID_INPUT'));
  }

  const result = await ProviderManager.executeWithFallback(
    'TRAIN_HISTORY',
    { trainNumber },
    (provider) => provider.getTrainHistory(trainNumber)
  );
  return res.json(result);
});

export default router;
