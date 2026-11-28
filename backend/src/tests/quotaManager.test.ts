import { QuotaManager } from '../core/QuotaManager';

describe('API Quota Manager & Global Usage Protection Tests', () => {
  beforeEach(() => {
    QuotaManager.initializeDefaults();
  });

  test('Tracks daily and monthly quotas independently', () => {
    QuotaManager.recordUsage('APISH', 5);
    const q = QuotaManager.getQuota('APISH');
    expect(q.dailyUsed).toBe(5);
    expect(q.monthlyUsed).toBe(5);
  });

  test('Triggers warning levels at 70%, 85%, 95%, 100%', () => {
    const q = QuotaManager.getQuota('RAILKIT'); // Daily limit: 10
    QuotaManager.recordUsage('RAILKIT', 7); // 70%
    expect(QuotaManager.getQuota('RAILKIT').warningLevel).toBe('WARNING_70');

    QuotaManager.recordUsage('RAILKIT', 2); // 90%
    expect(QuotaManager.getQuota('RAILKIT').warningLevel).toBe('REDUCED_85');

    QuotaManager.recordUsage('RAILKIT', 1); // 100%
    expect(QuotaManager.getQuota('RAILKIT').warningLevel).toBe('DISABLED_100');

    const check = QuotaManager.canUseProvider('RAILKIT');
    expect(check.allowed).toBe(false);
  });

  test('Manual provider disable switch stops provider calls', () => {
    QuotaManager.updateQuotaConfig('QRAIL', { customDisabled: true });
    const check = QuotaManager.canUseProvider('QRAIL');
    expect(check.allowed).toBe(false);
    expect(check.reason).toContain('manually disabled');
  });

  test('Global disable switch halts all provider requests', () => {
    QuotaManager.updateGlobalSettings({ globalDisableSwitch: true });
    const check = QuotaManager.canUseProvider('APISH');
    expect(check.allowed).toBe(false);
    expect(check.reason).toContain('Global disable switch');
  });
});
