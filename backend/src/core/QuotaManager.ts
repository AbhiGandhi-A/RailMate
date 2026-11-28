import { ProviderId } from '../types/railway';
import { ProviderQuotaInfo } from '../types/provider';
import { AdminSettings } from '../types/admin';

export class QuotaManager {
  private static quotas: Map<ProviderId, ProviderQuotaInfo> = new Map();
  private static globalSettings: AdminSettings = {
    globalDailySpendingLimit: 5000,
    globalMonthlySpendingLimit: 150000,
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
    if (this.globalSettings.globalDisableSwitch) {
      return { allowed: false, reason: 'Global disable switch activated by admin.' };
    }

    const quota = this.getQuota(providerId);
    if (quota.customDisabled) {
      return { allowed: false, reason: `Provider ${providerId} is manually disabled.` };
    }

    if (quota.warningLevel === 'DISABLED_100') {
      return { allowed: false, reason: `Provider ${providerId} quota is exhausted (100%).` };
    }

    if (quota.dailyUsed + creditCost > quota.dailyLimit) {
      return { allowed: false, reason: `Provider ${providerId} daily quota exceeded.` };
    }

    if (quota.monthlyUsed + creditCost > quota.monthlyLimit) {
      return { allowed: false, reason: `Provider ${providerId} monthly quota exceeded.` };
    }

    return { allowed: true };
  }

  static recordUsage(providerId: ProviderId, creditCost = 1, headers?: Record<string, string>) {
    const quota = this.getQuota(providerId);
    quota.dailyUsed += creditCost;
    quota.monthlyUsed += creditCost;

    // Check header updates if provided by vendor API
    if (headers) {
      const rem = headers['x-ratelimit-remaining'] || headers['x-quota-remaining'];
      if (rem && !isNaN(parseInt(rem))) {
        const remaining = parseInt(rem);
        quota.dailyUsed = Math.max(quota.dailyUsed, quota.dailyLimit - remaining);
      }
    }

    // Calculate percentage and update warning level
    const dailyPct = (quota.dailyUsed / quota.dailyLimit) * 100;
    const monthlyPct = (quota.monthlyUsed / quota.monthlyLimit) * 100;
    const maxPct = Math.max(dailyPct, monthlyPct);

    if (maxPct >= 100) {
      quota.warningLevel = 'DISABLED_100';
      console.warn(`[QuotaManager] Provider ${providerId} reached 100% quota! Disabling calls.`);
    } else if (maxPct >= 95) {
      quota.warningLevel = 'CRITICAL_95';
      console.warn(`[QuotaManager] Provider ${providerId} at 95% quota limit. Nonessential calls throttled.`);
    } else if (maxPct >= 85) {
      quota.warningLevel = 'REDUCED_85';
      console.warn(`[QuotaManager] Provider ${providerId} at 85% quota limit. Optional calls reduced.`);
    } else if (maxPct >= 70) {
      quota.warningLevel = 'WARNING_70';
      console.warn(`[QuotaManager] Provider ${providerId} at 70% quota limit. Admin notified.`);
    } else {
      quota.warningLevel = 'NORMAL';
    }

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
