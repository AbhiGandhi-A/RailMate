import { cacheGet, cacheSet, cacheDel, redisMetrics } from '../config/redis';

describe('Upstash Redis & Cache Layer Integration Tests', () => {
  const testKey = 'test:railmate:upstash:ping';
  const testValue = JSON.stringify({ ping: 'pong', timestamp: Date.now() });

  test('Writes and reads cache entry with TTL successfully', async () => {
    await cacheSet(testKey, testValue, 60);
    const read = await cacheGet(testKey);

    expect(read).not.toBeNull();
    if (read) {
      const parsed = JSON.parse(read);
      expect(parsed.ping).toBe('pong');
    }
  });

  test('Tracks command usage and cache hit/miss metrics', () => {
    expect(redisMetrics.commandUsage).toBeGreaterThan(0);
    expect(redisMetrics.cacheHits).toBeGreaterThan(0);
  });

  test('Deletes cache entry correctly', async () => {
    await cacheDel(testKey);
    const read = await cacheGet(testKey);
    expect(read).toBeNull();
  });
});
