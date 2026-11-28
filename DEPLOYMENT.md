# RailMate Backend Deployment Guide

This guide describes how to deploy the RailMate API Gateway to production environments (AWS, DigitalOcean, Render, or Railway) using Docker and PostgreSQL / Redis.

---

## 1. Production Requirements

- Node.js 20+ / Docker 24+
- PostgreSQL 16+
- Redis 7+
- Domain name with SSL Certificate (HTTPS)

---

## 2. Environment Variables Setup

Copy `.env.example` to `.env` on your production server:

```env
PORT=3000
NODE_ENV=production
DATABASE_URL=postgres://railmate_user:strong_password@postgres_host:5432/railmate_db
REDIS_URL=redis://redis_host:6379

ADMIN_USERNAME=admin
ADMIN_PASSWORD=SetAStrongProductionPassword2026!
ADMIN_JWT_SECRET=SetASecureRandomJwtSecretStringHere

CORS_ALLOWED_ORIGINS=https://your-domain.com,https://admin.your-domain.com

# Provider API Credentials
APISH_API_KEY=ash_live_kGKckKYkGUdiK6ssSTyHKxmULSnaR4sz
RAILKIT_API_KEY=railkit_a4295824d7d8bd6ad0bd12b1ee3d8a0a076114d50eea8967
RAILRADAR_API_KEY=rg_7c0e975ee7a1497686895e5497468a7f
RAILENGINE_API_KEY=rwe1_eyJzdWIi...
QRAIL_API_KEY=FwTXiqzCigLOfNBPUpON9Sr3sdIb28dV1WWAbF2PpMRERM5DMFZfYbluPghu
IRCTCDEV_API_KEY=re_live_9a09b55e3ce7717adcb4bdcd32f2df9e
```

---

## 3. Deployment with Docker Compose

1. Clone repository to production instance:
   ```bash
   git clone https://github.com/your-org/RailMate.git
   cd RailMate/backend
   ```
2. Launch database, Redis, and application containers:
   ```bash
   docker-compose up -d --build
   ```
3. Check application logs and health status:
   ```bash
   docker-compose logs -f app
   curl https://your-domain.com/health
   ```

---

## 4. HTTPS & Reverse Proxy Setup (Nginx)

```nginx
server {
    listen 80;
    server_name api.railmate.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.railmate.com;

    ssl_certificate /etc/letsencrypt/live/api.railmate.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.railmate.com/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```
