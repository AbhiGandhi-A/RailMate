import { CacheManager } from '../core/CacheManager';
import { ResponseNormalizer } from '../core/ResponseNormalizer';

describe('Redis Smart Cache Manager Tests', () => {
  test('Cache Key Generation is normalized and order-independent', () => {
    const key1 = CacheManager.generateCacheKey('TRAINS_BETWEEN_STATIONS', { from: 'ndls', to: 'hwh' });
    const key2 = CacheManager.generateCacheKey('TRAINS_BETWEEN_STATIONS', { to: 'HWH', from: 'NDLS' });
    expect(key1).toBe(key2);
  });

  test('Cache set and hit/miss workflow', async () => {
    const key = CacheManager.generateCacheKey('PNR_STATUS', { pnrNumber: '9998887776' });

    // Initial miss
    const miss = await CacheManager.get(key);
    expect(miss).toBeNull();

    // Set cache
    const responseData = ResponseNormalizer.success({ pnr: '9998887776' }, 'IRCTC.dev');
    await CacheManager.set(key, 'PNR_STATUS', responseData);

    // Hit
    const hit = await CacheManager.get<any>(key);
    expect(hit).not.toBeNull();
    expect(hit?.isCached).toBe(true);
    expect(hit?.freshness).toBe('CACHED');
    expect(hit?.data.pnr).toBe('9998887776');
  });

  test('Cache deduplication prevents stampedes for simultaneous identical requests', async () => {
    const key = CacheManager.generateCacheKey('LIVE_TRAIN_STATUS', { trainNumber: '12951' });
    let executionCount = 0;

    const mockFetch = async () => {
      executionCount++;
      await new Promise((resolve) => setTimeout(resolve, 50));
      return ResponseNormalizer.success({ trainNumber: '12951' }, 'RailEngine');
    };

    const [res1, res2, res3] = await Promise.all([
      CacheManager.deduplicate(key, mockFetch),
      CacheManager.deduplicate(key, mockFetch),
      CacheManager.deduplicate(key, mockFetch),
    ]);

    expect(executionCount).toBe(1);
    expect(res1.data?.trainNumber).toBe('12951');
    expect(res2.data?.trainNumber).toBe('12951');
    expect(res3.data?.trainNumber).toBe('12951');
  });
});
