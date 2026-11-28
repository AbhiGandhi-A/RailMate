import { NormalizedResponse, ProviderName } from '../types/railway';

export class ResponseNormalizer {
  static success<T>(
    data: T,
    source: ProviderName,
    freshness: 'LIVE' | 'STALE' | 'FALLBACK_LIVE' | 'CACHED' | 'MOCK' = 'LIVE',
    isCached = false,
    lastUpdated?: string
  ): NormalizedResponse<T> {
    const now = new Date().toISOString();
    return {
      success: true,
      data,
      source,
      fetchedAt: now,
      lastUpdated: lastUpdated || now,
      isCached,
      freshness,
    };
  }

  static error<T = null>(
    message: string,
    errorCode = 'INTERNAL_ERROR',
    source: ProviderName = 'MOCK',
    data: T | null = null
  ): NormalizedResponse<T> {
    const now = new Date().toISOString();
    return {
      success: false,
      data: data as T,
      source,
      fetchedAt: now,
      lastUpdated: now,
      isCached: false,
      freshness: 'STALE',
      errorCode,
      errorMessage: message,
    };
  }
}
