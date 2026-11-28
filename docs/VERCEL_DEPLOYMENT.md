# Vercel Deployment Guide for Admin Dashboard

The RailMate Admin Dashboard can be deployed independently on **Vercel** (`https://admin.railmate.in` or `https://railmate-admin.vercel.app`) for secure web administration.

---

## 1. Prepare Frontend Source

The admin dashboard static files reside in `backend/src/public/admin/`.

For Vercel deployment:
1. Create a `vercel.json` file inside `backend/src/public/admin/` or import `backend/src/public/admin/` as a static Vercel project root.

---

## 2. Vercel Import & Configuration

1. Log into your [Vercel Account](https://vercel.com).
2. Click **Add New -> Project**.
3. Import your `RailMate` repository.
4. Set **Root Directory** to `backend/src/public/admin`.
5. Framework Preset: **Other / Static HTML**.
6. Environment Variables:
   - `NEXT_PUBLIC_BACKEND_URL`: `https://your-render-app.onrender.com`
7. Click **Deploy**.

---

## 3. Backend CORS Allowlist Integration

In your Render backend environment variables:
```env
CORS_ALLOWED_ORIGINS=https://railmate-admin.vercel.app,https://admin.railmate.in,http://localhost:3000
```

---

## 4. Security Audit Rules

- **Zero Secrets**: Never put `MONGODB_URI`, `ADMIN_JWT_SECRET`, or provider API keys in Vercel environment variables.
- **JWT Authorization**: Admin authentication is strictly performed client-side against the Render backend `/api/v1/admin/login` endpoint.
- **Masked Data**: All provider credentials rendered in dashboard cards are masked (`ash_live_****`).
