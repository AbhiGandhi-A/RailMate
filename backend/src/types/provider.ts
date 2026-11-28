import { EndpointFeature, NormalizedResponse, ProviderId, ProviderName } from './railway';

export interface EndpointCapabilityConfig {
  endpoint: EndpointFeature;
  isSupported: boolean;
  isEnabled: boolean;
  isCommercialApproved: boolean;
  isProductionAccess: boolean;
  requiredSubscription: string;
  creditCost: number;
  rateLimitPerMin: number;
  priority: number;
}

export interface ProviderQuotaInfo {
  providerId: ProviderId;
  dailyLimit: number;
  monthlyLimit: number;
  dailyUsed: number;
  monthlyUsed: number;
  resetDateDaily: string;
  resetDateMonthly: string;
  planName: string;
  warningLevel: 'NORMAL' | 'WARNING_70' | 'REDUCED_85' | 'CRITICAL_95' | 'DISABLED_100';
  customDisabled: boolean;
  rateLimitExceededUntil?: number; // Timestamp until provider is paused due to HTTP 429
}

export interface ProviderHealth {
  providerId: ProviderId;
  name: ProviderName;
  isOnline: boolean;
  latencyMs: number;
  lastChecked: string;
  consecutiveFailures: number;
  errorRatePercentage: number;
}
