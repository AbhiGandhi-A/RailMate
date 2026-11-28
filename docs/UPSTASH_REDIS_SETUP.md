# Upstash Redis Setup Guide for RailMate

This guide describes how to configure **Upstash Serverless Redis** for high-performance caching, request deduplication, and rate limiting in RailMate.

---

## 1. Create Upstash Redis Database

1. Visit [Upstash Console](https://console.upstash.com/) and create a free account.
2. Click **Create Database**.
3. Name: `railmate-redis`.
4. Region: Choose the same region as your Render backend (e.g., `us-east-1` or `us-west-2`).
5. Select **TLS Enabled**.
6. Eviction Policy: `volatile-lru` (Least Recently Used with TTLs).

---

## 2. Obtain Credentials

From your Upstash Database Details page:
- **`REDIS_URL`**: `rediss://default:YOUR_PASSWORD@your-database.upstash.io:6379`
- **`UPSTASH_REDIS_REST_URL`**: `https://your-database.upstash.io`
- **`UPSTASH_REDIS_REST_TOKEN`**: `YOUR_REST_TOKEN`

---

## 3. Render Environment Variables

Add these to your Render backend service:

```env
REDIS_URL=rediss://default:YOUR_PASSWORD@your-database.upstash.io:6379
UPSTASH_REDIS_REST_URL=https://your-database.upstash.io
UPSTASH_REDIS_REST_TOKEN=YOUR_REST_TOKEN
```

---

## 4. Emergency In-Memory Fallback

If Upstash Redis encounters network unavailability:
- RailMate automatically transitions to an emergency in-memory TTL cache without crashing or taking down the backend.
- Strictly controlled rate limits remain active to protect third-party railway API provider quotas.
