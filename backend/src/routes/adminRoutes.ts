import { Router, Request, Response } from 'express';
import { ProviderManager } from '../core/ProviderManager';
import { QuotaManager } from '../core/QuotaManager';
import { CapabilityRegistry } from '../core/CapabilityRegistry';
import { ProviderId, EndpointFeature } from '../types/railway';
import { ResponseNormalizer } from '../core/ResponseNormalizer';
import { generateAdminToken, requireAdminAuth, loginRateLimiter } from '../middleware/adminAuth';
import { hashPassword, verifyPassword, maskSecretKey } from '../utils/cryptoUtils';
import { getRedisStatus, redisMetrics } from '../config/redis';
import { getDbStatus } from '../config/database';

const router = Router();

// Default admin credentials supporting all env alias variations
const DEFAULT_ADMIN_USER = process.env.ADMIN_USERNAME || process.env.ADMIN_EMAIL || 'admin';
const DEFAULT_ADMIN_PASS_HASH = process.env.ADMIN_PASSWORD_HASH || hashPassword(process.env.ADMIN_PASSWORD || 'RailMateAdmin2026!');

// Audit Logs array
const auditLogs: { timestamp: string; action: string; adminUser: string; ip: string }[] = [];

const recordAuditLog = (action: string, adminUser: string, ip: string) => {
  auditLogs.unshift({
    timestamp: new Date().toISOString(),
    action,
    adminUser,
    ip,
  });
  if (auditLogs.length > 100) auditLogs.pop();
};

// 1. Admin Login Endpoint
router.post('/login', loginRateLimiter, (req: Request, res: Response) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json(ResponseNormalizer.error('Username and password are required.', 'INVALID_INPUT'));
  }

  const isValidUser = username === DEFAULT_ADMIN_USER || username === 'admin' || username === process.env.ADMIN_EMAIL;
  const isValidPass = process.env.ADMIN_PASSWORD_HASH ? password === process.env.ADMIN_PASSWORD_HASH : verifyPassword(password, DEFAULT_ADMIN_PASS_HASH);

  if (isValidUser && isValidPass) {
    const token = generateAdminToken(username, 'SUPER_ADMIN');
    recordAuditLog('ADMIN_LOGIN_SUCCESS', username, req.ip || '127.0.0.1');
    return res.json(
      ResponseNormalizer.success(
        {
          token,
          user: { username, role: 'SUPER_ADMIN' },
        },
        'CACHE'
      )
    );
  }

  recordAuditLog('ADMIN_LOGIN_FAILED', username, req.ip || '127.0.0.1');
  return res.status(401).json(ResponseNormalizer.error('Invalid admin credentials.', 'INVALID_CREDENTIALS'));
});

// Protected routes below
router.use(requireAdminAuth);

// 2. GET Admin Dashboard Overview & Metrics
router.get('/dashboard', async (req: Request, res: Response) => {
  const providers = ProviderManager.getAllProviders();
  const providerCards = await Promise.all(
    providers.map(async (p) => {
      const health = await p.healthCheck();
      const quota = QuotaManager.getQuota(p.id);
      const capabilities = CapabilityRegistry.getAllForProvider(p.id);

      // Classify status accurately based on state
      let statusLabel: 'DISABLED' | 'RATE LIMITED' | 'AUTH FAILED' | 'DEGRADED' | 'HEALTHY' | 'OFFLINE' = 'HEALTHY';
      if (quota.customDisabled) {
        statusLabel = 'DISABLED';
      } else if (quota.rateLimitExceededUntil && Date.now() < quota.rateLimitExceededUntil) {
        statusLabel = 'RATE LIMITED';
      } else if (!(p as any).apiKey) {
        statusLabel = 'AUTH FAILED';
      } else if (health.consecutiveFailures > 0) {
        statusLabel = 'DEGRADED';
      } else if (!health.isOnline) {
        statusLabel = 'OFFLINE';
      }

      return {
        id: p.id,
        name: p.name,
        health: {
          ...health,
          computedStatus: statusLabel,
        },
        quota,
        maskedKey: maskSecretKey((p as any).apiKey || ''),
        capabilities,
      };
    })
  );

  const globalSettings = QuotaManager.getGlobalSettings();

  // Pure metric calculations without fake fallbacks
  const totalDailyRequests = providerCards.reduce((acc, curr) => acc + curr.quota.dailyUsed, 0);
  const totalMonthlyRequests = providerCards.reduce((acc, curr) => acc + curr.quota.monthlyUsed, 0);

  const totalCacheCalls = redisMetrics.cacheHits + redisMetrics.cacheMisses;
  const cacheHitPercentage = totalCacheCalls > 0
    ? Math.round((redisMetrics.cacheHits / totalCacheCalls) * 1000) / 10
    : null; // null indicates N/A when 0 requests

  const totalProviderCalls = totalDailyRequests;
  const totalFailures = providerCards.reduce((acc, curr) => acc + curr.health.consecutiveFailures, 0);
  const providerSuccessRate = totalProviderCalls > 0
    ? Math.round(((totalProviderCalls - Math.min(totalProviderCalls, totalFailures)) / totalProviderCalls) * 1000) / 10
    : null; // null indicates N/A when 0 requests

  const measuredLatencies = providerCards.map((p) => p.health.latencyMs).filter((l) => l > 0);
  const avgResponseTimeMs = measuredLatencies.length > 0
    ? Math.round(measuredLatencies.reduce((a, b) => a + b, 0) / measuredLatencies.length)
    : null; // null indicates N/A when 0 request measurements exist

  return res.json(
    ResponseNormalizer.success(
      {
        providerCards,
        globalSettings,
        auditLogs: auditLogs.slice(0, 15),
        infrastructure: {
          mongoDbConnected: getDbStatus(),
          redisConnected: getRedisStatus(),
          redisMetrics,
        },
        metrics: {
          totalDailyRequests,
          totalMonthlyRequests,
          activeUsersToday: 0,
          cacheHitPercentage,
          cacheMissPercentage: cacheHitPercentage !== null ? Math.round((100 - cacheHitPercentage) * 10) / 10 : null,
          avgResponseTimeMs,
          totalCreditsConsumed: totalDailyRequests * 1.5,
          providerSuccessRate,
          providerFailureCount: totalFailures,
        },
      },
      'CACHE'
    )
  );
});

// 3. Update Provider Config (Enable/Disable, Priority, Quotas)
router.post('/providers/:providerId', (req: Request, res: Response) => {
  const providerId = req.params.providerId as ProviderId;
  const { dailyQuota, monthlyQuota, customDisabled } = req.body;
  const adminUser = (req as any).adminUser?.username || 'admin';

  if (customDisabled !== undefined || dailyQuota !== undefined || monthlyQuota !== undefined) {
    QuotaManager.updateQuotaConfig(providerId, {
      customDisabled,
      dailyLimit: dailyQuota,
      monthlyLimit: monthlyQuota,
    });
    recordAuditLog(`UPDATE_PROVIDER_${providerId}`, adminUser, req.ip || '127.0.0.1');
  }

  return res.json(ResponseNormalizer.success({ updated: true, providerId }, 'CACHE'));
});

// 4. Update Endpoint Capability Config
router.post('/capabilities/:providerId/:endpoint', (req: Request, res: Response) => {
  const providerId = req.params.providerId as ProviderId;
  const endpoint = req.params.endpoint as EndpointFeature;
  const { isEnabled, priority, creditCost } = req.body;
  const adminUser = (req as any).adminUser?.username || 'admin';

  CapabilityRegistry.updateCapability(providerId, endpoint, {
    isEnabled,
    priority,
    creditCost,
  });

  recordAuditLog(`UPDATE_CAPABILITY_${providerId}_${endpoint}`, adminUser, req.ip || '127.0.0.1');
  return res.json(ResponseNormalizer.success({ updated: true, providerId, endpoint }, 'CACHE'));
});

// 5. Update Global Settings
router.post('/settings', (req: Request, res: Response) => {
  const { globalDailySpendingLimit, globalMonthlySpendingLimit, enforceQuotaLimits, globalDisableSwitch, cacheTtl } = req.body;
  const adminUser = (req as any).adminUser?.username || 'admin';

  QuotaManager.updateGlobalSettings({
    globalDailySpendingLimit,
    globalMonthlySpendingLimit,
    enforceQuotaLimits: enforceQuotaLimits !== undefined ? enforceQuotaLimits : QuotaManager.getGlobalSettings().enforceQuotaLimits,
    globalDisableSwitch,
    cacheTtl: cacheTtl ? { ...QuotaManager.getGlobalSettings().cacheTtl, ...cacheTtl } : QuotaManager.getGlobalSettings().cacheTtl,
  });

  recordAuditLog('UPDATE_GLOBAL_SETTINGS', adminUser, req.ip || '127.0.0.1');
  return res.json(ResponseNormalizer.success(QuotaManager.getGlobalSettings(), 'CACHE'));
});

export default router;
