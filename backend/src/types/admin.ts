import { EndpointFeature, ProviderId } from './railway';

export interface AdminSettings {
  globalDailySpendingLimit: number;
  globalMonthlySpendingLimit: number;
  enforceQuotaLimits?: boolean; // Default false: Limits are informational unless explicitly enabled
  perUserRateLimitPerMin: number;
  perIpRateLimitPerMin: number;
  requestDebounceMs: number;
  abuseDetectionThreshold: number;
  globalDisableSwitch: boolean;
  cacheTtl: Record<string, number>; // key: feature name (e.g. 'LIVE_TRAIN_STATUS'), value: seconds
}

export interface AdminProviderUpdate {
  enabled?: boolean;
  priority?: number;
  dailyQuota?: number;
  monthlyQuota?: number;
  customDisabled?: boolean;
}

export interface AdminEndpointUpdate {
  enabled?: boolean;
  priority?: number;
  creditCost?: number;
}
