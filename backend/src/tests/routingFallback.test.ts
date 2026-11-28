import { ProviderManager } from '../core/ProviderManager';
import { CacheManager } from '../core/CacheManager';
import { cacheDel } from '../config/redis';

describe('Configurable Routing Engine & Provider Fallback Tests', () => {
  beforeEach(async () => {
    ProviderManager.initialize();
    const cacheKey = CacheManager.generateCacheKey('LIVE_TRAIN_STATUS', { trainNumber: '12951_test_fallback', date: '' });
    await cacheDel(cacheKey);
  });

  test('Routing Engine selects preferred providers per capability matrix', () => {
    const liveProviders = ProviderManager.getEligibleProviders('LIVE_TRAIN_STATUS');
    expect(liveProviders[0].id).toBe('RAILENGINE');

    const pnrProviders = ProviderManager.getEligibleProviders('PNR_STATUS');
    expect(pnrProviders[0].id).toBe('IRCTCDEV');

    const searchProviders = ProviderManager.getEligibleProviders('TRAIN_SEARCH');
    expect(searchProviders[0].id).toBe('IRCTCDEV');
  });

  test('Fallback System handles primary provider failure', async () => {
    const cacheKey = CacheManager.generateCacheKey('LIVE_TRAIN_STATUS', { trainNumber: '12951_test_fallback', date: '' });
    await cacheDel(cacheKey);

    const result = await ProviderManager.executeWithFallback('LIVE_TRAIN_STATUS', { trainNumber: '12951_test_fallback' }, async (provider) => {
      if (provider.id === 'RAILENGINE') {
        throw new Error('Primary RailEngine connection failure');
      }
      return provider.getLiveTrainStatus('12951_test_fallback');
    });

    expect(result).toHaveProperty('success');
    expect(result.source).not.toBe('RAILENGINE');
  });

  test('Returns UNAVAILABLE freshness when no providers succeed', async () => {
    const cacheKey = CacheManager.generateCacheKey('STATION_SEARCH', { query: 'NONEXISTENT_999' });
    await cacheDel(cacheKey);

    const result = await ProviderManager.executeWithFallback('STATION_SEARCH', { query: 'NONEXISTENT_999' }, async (provider) => {
      throw new Error('Provider network timeout');
    });

    expect(result.success).toBe(false);
    expect(result.freshness).toBe('UNAVAILABLE');
    expect(result.errorCode).toBe('ALL_PROVIDERS_FAILED');
  });
});
