import { cacheGet, cacheSet } from '../config/redis';
import { EndpointFeature, NormalizedResponse } from '../types/railway';
import { QuotaManager } from './QuotaManager';

export class CacheManager {
  private static inFlightRequests = new Map<string, Promise<NormalizedResponse<any>>>();

  static generateCacheKey(endpoint: EndpointFeature, params: Record<string, any>): string {
    const sortedKeys = Object.keys(params).sort();
    const paramStr = sortedKeys.map((k) => `${k}=${String(params[k]).trim().toUpperCase()}`).join('&');
    return `railmate:cache:${endpoint}:${paramStr}`;
  }

  static getTtlForEndpoint(endpoint: EndpointFeature): number {
    const customTtl = QuotaManager.getGlobalSettings().cacheTtl[endpoint];
    if (customTtl !== undefined) return customTtl;

    switch (endpoint) {
      case 'STATION_SEARCH':
        return 2592000; // 30 days
      case 'TRAIN_SEARCH':
      case 'TRAINS_BETWEEN_STATIONS':
      case 'COACH_COMPOSITION':
        return 43200; // 12 hours
      case 'TRAIN_TIMETABLE':
      case 'TRAIN_ROUTE':
        return 604800; // 7 days
      case 'LIVE_TRAIN_STATUS':
        return 120; // 2 minutes
      case 'PNR_STATUS':
        return 30; // 30 seconds max
      case 'STATION_LIVE_BOARD':
      case 'PLATFORM_INFO':
      case 'TRAIN_DELAY':
        return 60; // 1 minute
      case 'TRAIN_HISTORY':
        return 86400; // 1 day
      default:
        return 300; // 5 minutes default
    }
  }

  static async get<T>(cacheKey: string): Promise<NormalizedResponse<T> | null> {
    try {
      const json = await cacheGet(cacheKey);
      if (!json) return null;
      const parsed = JSON.parse(json) as NormalizedResponse<T>;
      return {
        ...parsed,
        isCached: true,
        freshness: 'CACHED',
      };
    } catch {
      return null;
    }
  }

  static async set<T>(cacheKey: string, endpoint: EndpointFeature, response: NormalizedResponse<T>): Promise<void> {
    const ttl = this.getTtlForEndpoint(endpoint);
    const cachedObj: NormalizedResponse<T> = {
      ...response,
      isCached: true,
      freshness: 'CACHED',
    };
    await cacheSet(cacheKey, JSON.stringify(cachedObj), ttl);
  }

  // Deduplicate simultaneous identical requests to prevent cache stampedes
  static async deduplicate<T>(
    cacheKey: string,
    fetchFn: () => Promise<NormalizedResponse<T>>
  ): Promise<NormalizedResponse<T>> {
    const existing = this.inFlightRequests.get(cacheKey);
    if (existing) {
      return existing as Promise<NormalizedResponse<T>>;
    }

    const promise = (async () => {
      try {
        const result = await fetchFn();
        return result;
      } finally {
        this.inFlightRequests.delete(cacheKey);
      }
    })();

    this.inFlightRequests.set(cacheKey, promise);
    return promise;
  }
}
