# RailMate Six Railway API Provider Configuration

RailMate intelligently routes requests across six independent third-party Indian Railway API providers.

---

## 1. Provider Routing Matrix

| Feature | Primary Provider | Fallback Provider |
|---|---|---|
| **Train Search** | Qrail | API.SH |
| **Train Schedule & Route** | Qrail | API.SH |
| **Live Train Status** | RailEngine | IRCTC.dev / RailRadar |
| **PNR Status Check** | IRCTC.dev | Qrail / RailKit |
| **Station Live Board** | RailRadar | RailEngine |
| **Coach Composition** | RailRadar | RailKit |
| **Station Search** | API.SH | RailEngine |
| **Train History** | RailKit | RailRadar |

---

## 2. Quota Protection Thresholds

| Utilization | System Action |
|---|---|
| **< 70%** | Normal operation |
| **>= 70%** | Admin warning alert recorded |
| **>= 85%** | Optional nonessential endpoints (e.g. history, coach layout) reduced |
| **>= 95%** | Nonessential calls throttled |
| **100%** | Calls halted; failover to secondary provider or normalized mock mode |

---

## 3. Cache TTL Settings

- **Train Search**: 12 hours
- **Train Schedule**: 7 days
- **Live Status**: 2 minutes
- **PNR Status**: 30 seconds (Short-lived caching only; no DB storage)
- **Station Live Board**: 1 minute
- **Coach Position**: 12 hours
- **Station Details**: 7 days
