import { QuotaManager } from './QuotaManager';

interface RateRecord {
  timestamps: number[];
  lastRequestTime: number;
}

export class RateLimiter {
  private static userRecords = new Map<string, RateRecord>();
  private static ipRecords = new Map<string, RateRecord>();

  static checkRateLimit(userId: string, clientIp: string): { allowed: boolean; reason?: string } {
    const now = Date.now();
    const settings = QuotaManager.getGlobalSettings();

    // 1. Debounce check
    const userRec = this.userRecords.get(userId) || { timestamps: [], lastRequestTime: 0 };
    if (now - userRec.lastRequestTime < settings.requestDebounceMs) {
      return { allowed: false, reason: 'Too many rapid requests (debounced).' };
    }

    // 2. Per-user rate limit check (1 min window)
    const windowStart = now - 60000;
    const userValidTimestamps = userRec.timestamps.filter((t) => t > windowStart);
    if (userValidTimestamps.length >= settings.perUserRateLimitPerMin) {
      return { allowed: false, reason: 'Per-user minute rate limit exceeded.' };
    }

    // 3. Per-IP rate limit check (1 min window)
    const ipRec = this.ipRecords.get(clientIp) || { timestamps: [], lastRequestTime: 0 };
    const ipValidTimestamps = ipRec.timestamps.filter((t) => t > windowStart);
    if (ipValidTimestamps.length >= settings.perIpRateLimitPerMin) {
      return { allowed: false, reason: 'Per-IP minute rate limit exceeded.' };
    }

    // Update records
    userValidTimestamps.push(now);
    userRec.timestamps = userValidTimestamps;
    userRec.lastRequestTime = now;
    this.userRecords.set(userId, userRec);

    ipValidTimestamps.push(now);
    ipRec.timestamps = ipValidTimestamps;
    ipRec.lastRequestTime = now;
    this.ipRecords.set(clientIp, ipRec);

    return { allowed: true };
  }
}
