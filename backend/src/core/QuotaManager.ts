import { ProviderId } from '../types/railway';
import { ProviderQuotaInfo } from '../types/provider';
import { AdminSettings } from '../types/admin';

export class QuotaManager {
  private static quotas: Map<ProviderId, ProviderQuotaInfo> = new Map();
  private static globalSettings: AdminSettings = {
    globalDailySpendingLimit: 5000,
    globalMonthlySpendingLimit: 150000,
    enforceQuotaLimits: false, // Disables automatic quota restrictions by default
    perUserRateLimitPerMin: 30,
    perIpRateLimitPerMin: 60,
    requestDebounceMs: 500,
    abuseDetectionThreshold: 100,
    globalDisableSwitch: false,
    cacheTtl: {
      STATION_SEARCH: 2592000, // 30 days
      TRAIN_SEARCH: 43200,    // 12 hours
      TRAIN_TIMETABLE: 604800, // 7 days
      LIVE_TRAIN_STATUS: 120,  // 2 minutes
      PNR_STATUS: 30,          // 30 seconds
      STATION_LIVE_BOARD: 60,  // 1 minute
      COACH_COMPOSITION: 43200,// 12 hours
    },
  };

  static initializeDefaults() {
    const defaultQuotas: Record<ProviderId, Partial<ProviderQuotaInfo>> = {
      APISH: { dailyLimit: 100, monthlyLimit: 1000, planName: 'Developer Starter' },
      RAILKIT: { dailyLimit: 10, monthlyLimit: 50, planName: 'Free Restricted' },
      RAILRADAR: { dailyLimit: 20, monthlyLimit: 100, planName: 'Sandbox Non-Commercial' },
      RAILENGINE: { dailyLimit: 2600, monthlyLimit: 78000, planName: '600/10min Rate Limit' },
      QRAIL: { dailyLimit: 100, monthlyLimit: 3000, planName: 'Standard Free' },
      IRCTCDEV: { dailyLimit: 500, monthlyLimit: 10000, planName: 'Signup Grant' },
    };

    (Object.keys(defaultQuotas) as ProviderId[]).forEach((pid) => {
      const q = defaultQuotas[pid];
      this.quotas.set(pid, {
        providerId: pid,
        dailyLimit: q.dailyLimit ?? 1000,
        monthlyLimit: q.monthlyLimit ?? 10000,
        dailyUsed: 0,
        monthlyUsed: 0,
        resetDateDaily: new Date(Date.now() + 86400000).toISOString(),
        resetDateMonthly: new Date(Date.now() + 2592000000).toISOString(),
        planName: q.planName ?? 'Standard',
        warningLevel: 'NORMAL',
        customDisabled: false,
      });
    });
  }

  static getQuota(providerId: ProviderId): ProviderQuotaInfo {
    let q = this.quotas.get(providerId);
    if (!q) {
      q = {
        providerId,
        dailyLimit: 1000,
        monthlyLimit: 10000,
        dailyUsed: 0,
        monthlyUsed: 0,
        resetDateDaily: new Date(Date.now() + 86400000).toISOString(),
        resetDateMonthly: new Date(Date.now() + 2592000000).toISOString(),
        planName: 'Default Plan',
        warningLevel: 'NORMAL',
        customDisabled: false,
      };
      this.quotas.set(providerId, q);
    }
    return q;
  }

  static canUseProvider(providerId: ProviderId, creditCost = 1): { allowed: boolean; reason?: string } {
    // 1. Manual Global Disable Switch
    if (this.globalSettings.globalDisableSwitch) {
      return { allowed: false, reason: 'Global disable switch activated by admin.' };
    }

    const quota = this.getQuota(providerId);

    // 2. Manual Provider Disable
    if (quota.customDisabled) {
      return { allowed: false, reason: `Provider ${providerId} is manually disabled.` };
    }

    // 3. Provider-side HTTP 429 Cooldown check
    if (quota.rateLimitExceededUntil && Date.now() < quota.rateLimitExceededUntil) {
      return {
        allowed: false,
        reason: `Provider ${providerId} is temporarily paused due to provider-side HTTP 429 rate limit.`,
      };
    }

    // 4. Global Limits Enforcement (Disabled by default unless explicitly enabled)
    if (this.globalSettings.enforceQuotaLimits) {
      if (quota.dailyUsed + creditCost > quota.dailyLimit) {
        return { allowed: false, reason: `Provider ${providerId} daily limit reached.` };
      }
      if (quota.monthlyUsed + creditCost > quota.monthlyLimit) {
        return { allowed: false, reason: `Provider ${providerId} monthly limit reached.` };
      }
    }

    return { allowed: true };
  }

  static recordUsage(providerId: ProviderId, creditCost = 1, headers?: Record<string, string>) {
    const quota = this.getQuota(providerId);
    quota.dailyUsed += creditCost;
    quota.monthlyUsed += creditCost;

    // Record vendor remaining quota headers if provided
    if (headers) {
      const rem = headers['x-ratelimit-remaining'] || headers['x-quota-remaining'];
      if (rem && !isNaN(parseInt(rem))) {
        const remaining = parseInt(rem);
        quota.dailyUsed = Math.max(quota.dailyUsed, quota.dailyLimit - remaining);
      }
    }

    this.quotas.set(providerId, quota);
  }

  // Record HTTP 429 response from vendor API and pause calls temporarily
  static handleHttp429(providerId: ProviderId, cooldownMs = 60000) {
    const quota = this.getQuota(providerId);
    quota.rateLimitExceededUntil = Date.now() + cooldownMs;
    console.warn(`[QuotaManager] Provider ${providerId} received HTTP 429. Pausing calls for ${cooldownMs / 1000}s.`);
    this.quotas.set(providerId, quota);
  }

  static getAllQuotas(): ProviderQuotaInfo[] {
    return Array.from(this.quotas.values());
  }

  static updateQuotaConfig(providerId: ProviderId, updates: Partial<ProviderQuotaInfo>) {
    const existing = this.getQuota(providerId);
    this.quotas.set(providerId, { ...existing, ...updates });
  }

  static getGlobalSettings(): AdminSettings {
    return this.globalSettings;
  }

  static updateGlobalSettings(updates: Partial<AdminSettings>) {
    this.globalSettings = { ...this.globalSettings, ...updates };
  }
}

QuotaManager.initializeDefaults();
