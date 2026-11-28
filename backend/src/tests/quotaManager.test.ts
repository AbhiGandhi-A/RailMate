import { QuotaManager } from '../core/QuotaManager';

describe('API Quota Manager & Global Usage Protection Tests', () => {
  beforeEach(() => {
    QuotaManager.initializeDefaults();
  });

  test('Tracks daily and monthly quotas independently', () => {
    QuotaManager.recordUsage('RAILENGINE', 5);
    const q = QuotaManager.getQuota('RAILENGINE');
    expect(q.dailyUsed).toBe(5);
    expect(q.monthlyUsed).toBe(5);
  });

  test('Does NOT automatically block providers when default usage reaches 100%', () => {
    const q = QuotaManager.getQuota('RAILKIT'); // Daily limit: 10
    QuotaManager.recordUsage('RAILKIT', 15); // Exceeds 100%

    // By default, automatic percentage blocking is disabled
    const check = QuotaManager.canUseProvider('RAILKIT');
    expect(check.allowed).toBe(true);
  });

  test('Enforces quota limits only when explicitly enabled by admin', () => {
    QuotaManager.updateGlobalSettings({ enforceQuotaLimits: true });
    const q = QuotaManager.getQuota('RAILKIT'); // Daily limit: 10
    QuotaManager.recordUsage('RAILKIT', 10);

    const check = QuotaManager.canUseProvider('RAILKIT');
    expect(check.allowed).toBe(false);
    expect(check.reason).toContain('daily limit reached');
  });

  test('Manual provider disable switch stops provider calls', () => {
    QuotaManager.updateQuotaConfig('QRAIL', { customDisabled: true });
    const check = QuotaManager.canUseProvider('QRAIL');
    expect(check.allowed).toBe(false);
    expect(check.reason).toContain('manually disabled');
  });

  test('Handles HTTP 429 response safely with temporary cooldown', () => {
    QuotaManager.handleHttp429('IRCTCDEV', 60000);
    const check = QuotaManager.canUseProvider('IRCTCDEV');
    expect(check.allowed).toBe(false);
    expect(check.reason).toContain('temporarily paused');
  });

  test('Global disable switch halts all provider requests', () => {
    QuotaManager.updateGlobalSettings({ globalDisableSwitch: true });
    const check = QuotaManager.canUseProvider('RAILENGINE');
    expect(check.allowed).toBe(false);
    expect(check.reason).toContain('Global disable switch');
  });
});
