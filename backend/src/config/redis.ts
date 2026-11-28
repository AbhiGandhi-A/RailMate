import Redis from 'ioredis';
import { Redis as UpstashRestRedis } from '@upstash/redis';
import dotenv from 'dotenv';

dotenv.config();

let redisClient: Redis | null = null;
let upstashRestClient: UpstashRestRedis | null = null;
let isRedisConnected = false;

// Metrics tracking
export const redisMetrics = {
  cacheHits: 0,
  cacheMisses: 0,
  commandUsage: 0,
  errorCount: 0,
  lastError: null as string | null,
};

const inMemoryCache = new Map<string, { value: string; expiresAt: number }>();

export const getRedisStatus = (): boolean => isRedisConnected;

const redisUrl = process.env.REDIS_URL;
const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

// 1. Initialize Upstash REST Client if credentials exist
if (upstashUrl && upstashToken) {
  try {
    upstashRestClient = new UpstashRestRedis({
      url: upstashUrl,
      token: upstashToken,
    });
    isRedisConnected = true;
    console.log('[Redis] Configured with Upstash REST Client (@upstash/redis).');
  } catch (e: any) {
    console.warn('[Redis] Upstash REST Client initialization failed:', e.message);
  }
}

// 2. Initialize ioredis TCP/TLS client if REDIS_URL exists
if (!upstashRestClient && redisUrl) {
  try {
    const isTls = redisUrl.startsWith('rediss://');

    redisClient = new Redis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      connectTimeout: 5000,
      tls: isTls ? { rejectUnauthorized: false } : undefined,
      retryStrategy: () => null,
    });

    redisClient.on('connect', () => {
      isRedisConnected = true;
      console.log('[Redis] Connected to Redis TCP/TLS server successfully.');
    });

    redisClient.on('error', (err) => {
      redisMetrics.errorCount++;
      redisMetrics.lastError = err.message;
      if (isRedisConnected) {
        console.warn('[Redis] TCP connection error, switching to emergency in-memory mode:', err.message);
      }
      isRedisConnected = false;
    });

    redisClient.connect().catch((err) => {
      isRedisConnected = false;
      console.log(`[Redis] Server connection deferred (${err.message}). Operating in emergency in-memory mode.`);
    });
  } catch (e: any) {
    isRedisConnected = false;
  }
}

if (!upstashRestClient && !redisUrl) {
  console.log('[Redis] Redis credentials not specified. Operating in emergency in-memory cache mode.');
}

export const cacheGet = async (key: string): Promise<string | null> => {
  redisMetrics.commandUsage++;

  // Upstash REST Client path
  if (upstashRestClient) {
    try {
      const val = await upstashRestClient.get<string>(key);
      if (val !== null && val !== undefined) {
        redisMetrics.cacheHits++;
        return typeof val === 'string' ? val : JSON.stringify(val);
      }
      redisMetrics.cacheMisses++;
      return null;
    } catch (err: any) {
      redisMetrics.errorCount++;
      redisMetrics.lastError = err.message;
    }
  }

  // ioredis path
  if (isRedisConnected && redisClient) {
    try {
      const val = await redisClient.get(key);
      if (val !== null) {
        redisMetrics.cacheHits++;
        return val;
      }
      redisMetrics.cacheMisses++;
      return null;
    } catch (err: any) {
      redisMetrics.errorCount++;
      redisMetrics.lastError = err.message;
      isRedisConnected = false;
    }
  }

  // Emergency In-Memory Fallback
  const entry = inMemoryCache.get(key);
  if (!entry) {
    redisMetrics.cacheMisses++;
    return null;
  }
  if (Date.now() > entry.expiresAt) {
    inMemoryCache.delete(key);
    redisMetrics.cacheMisses++;
    return null;
  }
  redisMetrics.cacheHits++;
  return entry.value;
};

export const cacheSet = async (key: string, value: string, ttlSeconds: number): Promise<void> => {
  redisMetrics.commandUsage++;

  // Upstash REST Client path
  if (upstashRestClient) {
    try {
      await upstashRestClient.set(key, value, { ex: ttlSeconds });
      return;
    } catch (err: any) {
      redisMetrics.errorCount++;
      redisMetrics.lastError = err.message;
    }
  }

  // ioredis path
  if (isRedisConnected && redisClient) {
    try {
      await redisClient.setex(key, ttlSeconds, value);
      return;
    } catch (err: any) {
      redisMetrics.errorCount++;
      redisMetrics.lastError = err.message;
      isRedisConnected = false;
    }
  }

  // Emergency In-Memory Fallback
  inMemoryCache.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
};

export const cacheDel = async (key: string): Promise<void> => {
  redisMetrics.commandUsage++;

  if (upstashRestClient) {
    try {
      await upstashRestClient.del(key);
      return;
    } catch (err: any) {
      redisMetrics.errorCount++;
    }
  }

  if (isRedisConnected && redisClient) {
    try {
      await redisClient.del(key);
    } catch (err: any) {
      redisMetrics.errorCount++;
    }
  }

  inMemoryCache.delete(key);
};
