# Render Keep-Alive Configuration using CronJobs.site

Render's free tier web services automatically spin down after 15 minutes of inactivity. To keep the RailMate API Gateway responsive, configure an external keep-alive scheduler using [CronJobs.site](https://cronjobs.site/).

---

## 1. CronJobs.site Configuration Instructions

1. Visit [https://cronjobs.site/](https://cronjobs.site/).
2. Create an account and click **Create Cron Job**.
3. Configure the job parameters as follows:

| Setting | Value |
|---|---|
| **Job Name** | `RailMate Keep Alive` |
| **HTTP Method** | `GET` |
| **Request URL** | `https://YOUR-REAL-RENDER-SERVICE.onrender.com/health` |
| **Schedule** | Every 10 minutes |
| **Expected Status Code** | `200` |
| **Expected Response Content** | `"status": "ok"` |

> **Note**: Replace `YOUR-REAL-RENDER-SERVICE.onrender.com` with your actual Render service hostname.

4. Click **Save Cron Job**.
5. Click **Run Now / Test** to verify execution. Check history log for HTTP 200 OK.

---

## 2. Critical Safety & Architecture Rules

- **Target Endpoint**: The external job MUST only request `/health`.
- **Zero Provider Consumption**: The `/health` endpoint is lightweight, fast, and does NOT execute database, Redis, or third-party railway API calls.
- **No Cost Overhead**: Calling `/health` consumes 0 railway API credits and 0 database credits.
- **No Internal Loops**: Do NOT create internal Node.js `setInterval()` self-ping loops. Use external schedulers.

> **Disclaimer**: External keep-alive requests reduce free instance spin-down latency but cannot bypass Render's monthly free instance hour limits or prevent infrastructure restarts.
