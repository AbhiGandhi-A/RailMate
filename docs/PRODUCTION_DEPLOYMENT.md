# RailMate Production Deployment Architecture

This document provides the full production deployment topology for RailMate.

---

## 1. Hosting Topography

| Component | Platform | URL / Endpoint |
|---|---|---|
| **Android Application** | Google Play Store | Package: `com.abhi.railmate` |
| **Backend API Gateway** | Render Web Service | `https://api.railmate.in` (0.0.0.0:10000) |
| **Database** | MongoDB Atlas | `cluster0.qio8mtz.mongodb.net/railmate` |
| **Cache Layer** | Upstash Redis TLS | `glorious-stallion-224521.upstash.io` |
| **Admin Dashboard** | Vercel Static Hosting | `https://admin.railmate.in` |
| **Keep-Alive Ping** | CronJobs.site | `GET /health` (every 10 minutes) |

---

## 2. Environment Variables Checklist

### Render Backend Service:
- `NODE_ENV=production`
- `PORT=10000`
- `MONGODB_URI=mongodb+srv://...`
- `MONGODB_DATABASE=railmate`
- `UPSTASH_REDIS_REST_URL=https://...`
- `UPSTASH_REDIS_REST_TOKEN=...`
- `ADMIN_USERNAME=admin`
- `ADMIN_PASSWORD=...`
- `ADMIN_JWT_SECRET=...`
- `CORS_ALLOWED_ORIGINS=https://admin.railmate.in`
- `APISH_API_KEY=...`
- `RAILKIT_API_KEY=...`
- `RAILRADAR_API_KEY=...`
- `RAILENGINE_API_KEY=...`
- `QRAIL_API_KEY=...`
- `IRCTCDEV_API_KEY=...`

---

## 3. Verification & Deployment Pipeline

1. Build backend Docker image / TypeScript compilation:
   ```bash
   npm run build
   ```
2. Execute automated test suite:
   ```bash
   npm test
   ```
3. Push to main branch connected to Render & Vercel git auto-deploy hooks.
