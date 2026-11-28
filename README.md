# RailMate – Indian Railway Companion Application & Gateway

RailMate is a production-ready Indian Railway Android companion app and high-performance Node.js / TypeScript Gateway system integrating **SIX independent railway API providers**.

---

## System Architecture

```
RailMate Android App (Jetpack Compose + Retrofit)
       |
       v
RailMate Backend API Gateway (Node.js + Express + TypeScript)
       |
       +---> Helmet Security Headers, CORS Allowlist, Input Sanitization
       +---> User & IP Rate Limiter (Debouncing & Throttling)
       +---> Redis Smart Cache (Parameter Key Normalization & Stampede Deduplication)
       |       |
       |       +---> Cache HIT  -> Returns cached data with CACHED badge
       |       +---> Cache MISS -> Proceed to Provider Manager
       |
       v
Provider Manager & Fallback Engine
       |
       +----> API.SH (Station Search, Train Search, Schedule)
       +----> RailKit (Train History, PNR Fallback, Coach Order)
       +----> RailRadar (Station Live Board, Coach Position)
       +----> RailEngine (Live Train Running Status, Station Search)
       +----> Qrail (Train Search, Timetable, PNR Status)
       +----> IRCTC.dev (PNR Status, Live Status)
       |
       v
Admin Web Dashboard (JWT Secured, Masked Keys, Analytics Charts)
```

---

## Features

### Android Application (`app/`)
- **Jetpack Compose UI & Material 3 Styling**: Deep Navy Blue (`#0F172A`) & Railway Blue (`#1D4ED8`) design.
- **15 Integrated Screens**:
  1. Home Dashboard
  2. Search Trains
  3. Train Search Results
  4. Train Details & Schedule
  5. Live Train Running Status Timeline
  6. PNR Status Tracker
  7. Station Information
  8. Station Live Arrival/Departure Board
  9. Coach Position & Order
  10. Train Schedule Route
  11. Train History
  12. Saved Trips & Local Bookmarks
  13. Live Railway Alerts & Delay Notifications
  14. Settings (Dark Theme, Network Base URL, Clear Cache)
  15. API Gateway Architecture Monitor
- **Data Source Badges**: Real-time display of backend provider source (`API.SH`, `RailEngine`, `IRCTC.dev`, etc.), freshness status (`LIVE`, `CACHED`, `FALLBACK LIVE`), and timestamp.

### Backend API Gateway (`backend/`)
- **6 Provider Adapters**: Independent adapters implementing `RailwayDataProvider` interface.
- **Configurable Routing Engine**: Capability & priority matrix routing with graceful fallback.
- **Redis Smart Cache**: Configurable TTL per feature, in-flight request stampede deduplication. Short-lived PNR caching (30s) with zero permanent PNR storage.
- **Quota Protection Engine**: Automatic throttling and warnings at 70%, 85%, 95%, and 100% quota utilization.
- **Secure Admin Dashboard**: JWT authentication, hashed password storage, audit logs, masked secret keys, and Chart.js analytics.
- **Production Infrastructure**: Multi-stage Dockerfile, docker-compose orchestration, PostgreSQL database migrations, Helmet security, and CORS allowlisting.

---

## Quick Start Guide

### 1. Run Backend Server
```bash
cd backend
npm install
npm run dev
```
- API Endpoint: `http://localhost:3000/api/v1/railway`
- Admin Dashboard: `http://localhost:3000/admin` (Default: `admin` / `RailMateAdmin2026!`)

### 2. Run Automated Tests
```bash
cd backend
npm test
```

### 3. Build Docker Containers
```bash
cd backend
docker-compose up -d --build
```
