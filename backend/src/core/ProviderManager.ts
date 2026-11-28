import { RailwayDataProvider } from '../adapters/RailwayDataProvider';
import { RailKitProvider } from '../adapters/RailKitProvider';
import { RailRadarProvider } from '../adapters/RailRadarProvider';
import { RailEngineProvider } from '../adapters/RailEngineProvider';
import { QrailProvider } from '../adapters/QrailProvider';
import { IrctcDevProvider } from '../adapters/IrctcDevProvider';

import { EndpointFeature, NormalizedResponse, ProviderId } from '../types/railway';
import { CapabilityRegistry } from './CapabilityRegistry';
import { QuotaManager } from './QuotaManager';
import { CacheManager } from './CacheManager';
import { ResponseNormalizer } from './ResponseNormalizer';

export class ProviderManager {
  private static providers: Map<ProviderId, RailwayDataProvider> = new Map();

  static initialize() {
    this.providers.set('RAILKIT', new RailKitProvider());
    this.providers.set('RAILRADAR', new RailRadarProvider());
    this.providers.set('RAILENGINE', new RailEngineProvider());
    this.providers.set('QRAIL', new QrailProvider());
    this.providers.set('IRCTCDEV', new IrctcDevProvider());
  }

  static getProvider(id: ProviderId): RailwayDataProvider | undefined {
    return this.providers.get(id);
  }

  static getAllProviders(): RailwayDataProvider[] {
    return Array.from(this.providers.values());
  }

  // Get ordered list of eligible providers for a specific feature
  static getEligibleProviders(endpoint: EndpointFeature): RailwayDataProvider[] {
    const defaultRoutingPreferences: Record<EndpointFeature, ProviderId[]> = {
      TRAIN_SEARCH: ['IRCTCDEV', 'QRAIL', 'RAILENGINE', 'RAILRADAR', 'RAILKIT'],
      TRAIN_TIMETABLE: ['IRCTCDEV', 'RAILKIT', 'QRAIL', 'RAILENGINE', 'RAILRADAR'],
      TRAINS_BETWEEN_STATIONS: ['IRCTCDEV', 'RAILKIT', 'QRAIL', 'RAILENGINE', 'RAILRADAR'],
      LIVE_TRAIN_STATUS: ['RAILENGINE', 'IRCTCDEV', 'RAILRADAR', 'RAILKIT', 'QRAIL'],
      PNR_STATUS: ['IRCTCDEV', 'RAILKIT', 'RAILENGINE', 'QRAIL', 'RAILRADAR'],
      STATION_LIVE_BOARD: ['RAILRADAR', 'RAILENGINE', 'IRCTCDEV', 'RAILKIT', 'QRAIL'],
      COACH_COMPOSITION: ['RAILENGINE', 'RAILRADAR', 'RAILKIT', 'QRAIL', 'IRCTCDEV'],
      STATION_SEARCH: ['RAILENGINE', 'RAILKIT', 'QRAIL', 'RAILRADAR', 'IRCTCDEV'],
      TRAIN_HISTORY: ['RAILKIT', 'RAILRADAR', 'RAILENGINE', 'QRAIL', 'IRCTCDEV'],
      TRAIN_ROUTE: ['RAILENGINE', 'QRAIL', 'RAILRADAR', 'RAILKIT', 'IRCTCDEV'],
      PLATFORM_INFO: ['RAILENGINE', 'RAILRADAR', 'QRAIL', 'RAILKIT', 'IRCTCDEV'],
      TRAIN_DELAY: ['RAILKIT', 'RAILENGINE', 'IRCTCDEV', 'RAILRADAR', 'QRAIL'],
    };

    const preferredOrder = defaultRoutingPreferences[endpoint] || ['RAILENGINE', 'IRCTCDEV', 'RAILKIT', 'QRAIL', 'RAILRADAR'];

    return preferredOrder
      .map((id) => {
        const provider = this.providers.get(id);
        if (!provider) return null;

        // Check capabilities
        if (!CapabilityRegistry.isCapable(id, endpoint)) return null;

        // Check quota & permissions
        const check = QuotaManager.canUseProvider(id);
        if (!check.allowed) return null;

        return provider;
      })
      .filter((p): p is RailwayDataProvider => p !== null);
  }

  // Orchestrate execution with Caching and Fallback System
  static async executeWithFallback<T>(
    endpoint: EndpointFeature,
    params: Record<string, any>,
    executor: (provider: RailwayDataProvider) => Promise<NormalizedResponse<T>>
  ): Promise<NormalizedResponse<T>> {
    const cacheKey = CacheManager.generateCacheKey(endpoint, params);

    // 1. Check Redis Smart Cache
    const cached = await CacheManager.get<T>(cacheKey);
    if (cached) {
      return cached;
    }

    // 2. Prevent Cache Stampedes via deduplication
    return CacheManager.deduplicate(cacheKey, async () => {
      const eligibleProviders = this.getEligibleProviders(endpoint);

      if (eligibleProviders.length === 0) {
        return ResponseNormalizer.error<T>('No eligible active providers available for this endpoint.', 'NO_PROVIDERS_AVAILABLE');
      }

      let lastErrorResponse: NormalizedResponse<T> | null = null;

      // Try primary provider, then fallbacks
      for (let i = 0; i < eligibleProviders.length; i++) {
        const provider = eligibleProviders[i];
        try {
          const res = await executor(provider);
          if (res.success && res.data) {
            if (i > 0) {
              res.freshness = 'FALLBACK_LIVE';
            }
            // Cache successful response
            await CacheManager.set(cacheKey, endpoint, res);
            return res;
          } else {
            lastErrorResponse = res;
          }
        } catch (err: any) {
          console.warn(`[ProviderManager] Provider ${provider.name} failed for ${endpoint}: ${err.message}`);
        }
      }

      // If all failed, return last error or standard fallback error response
      return (
        lastErrorResponse || ResponseNormalizer.error<T>('All available providers failed to respond.', 'ALL_PROVIDERS_FAILED')
      );
    });
  }
}

ProviderManager.initialize();
