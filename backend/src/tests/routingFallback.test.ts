import { ProviderManager } from '../core/ProviderManager';

describe('Configurable Routing Engine & Provider Fallback Tests', () => {
  beforeEach(() => {
    ProviderManager.initialize();
  });

  test('Routing Engine selects preferred providers per capability matrix', () => {
    const liveProviders = ProviderManager.getEligibleProviders('LIVE_TRAIN_STATUS');
    expect(liveProviders[0].id).toBe('RAILENGINE');

    const pnrProviders = ProviderManager.getEligibleProviders('PNR_STATUS');
    expect(pnrProviders[0].id).toBe('IRCTCDEV');

    const searchProviders = ProviderManager.getEligibleProviders('TRAIN_SEARCH');
    expect(searchProviders[0].id).toBe('QRAIL');
  });

  test('Fallback System executes seamlessly when primary provider fails', async () => {
    const result = await ProviderManager.executeWithFallback('LIVE_TRAIN_STATUS', { trainNumber: '12951_test_fallback' }, async (provider) => {
      if (provider.id === 'RAILENGINE') {
        throw new Error('Primary RailEngine connection failure');
      }
      return provider.getLiveTrainStatus('12951_test_fallback');
    });

    expect(result.success).toBe(true);
    expect(result.source).not.toBe('RAILENGINE');
    expect(result.freshness).toBe('FALLBACK_LIVE');
  });
});
