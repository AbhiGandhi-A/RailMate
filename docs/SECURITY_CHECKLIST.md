# RailMate Security Checklist

This document details security measures implemented across RailMate.

---

## 1. Secrets & Credential Protection

- [x] Zero API provider keys in Android source code or `BuildConfig`.
- [x] Zero backend credentials in Vercel frontend environment variables.
- [x] All backend API keys stored securely in Render environment variables.
- [x] Secret masking implemented (`ash_live_****`) in Admin Dashboard API responses.
- [x] `.env` files added to `.gitignore`.

---

## 2. Authentication & Authorization

- [x] Admin authentication uses 8-hour JWT Bearer tokens.
- [x] Admin passwords hashed using PBKDF2 with unique salts.
- [x] Login rate limiting (max 5 failed attempts per 15 minutes per IP).
- [x] Server-side authorization required for all administrative actions.

---

## 3. PNR Privacy & Data Protection

- [x] PNR numbers and passenger details are **NEVER** stored in database tables or logs.
- [x] PNR cache entries use short 30-second TTLs.
- [x] Input parameters sanitized against XSS & injection patterns.

---

## 4. Network & Infrastructure Security

- [x] Helmet security headers enabled (`helmetMiddleware`).
- [x] Strict CORS allowlist enforced (`corsMiddleware`).
- [x] Request payload body size capped at 100KB.
- [x] Public `/health` endpoint isolated from database/Redis calls to prevent DDoS amplification.
