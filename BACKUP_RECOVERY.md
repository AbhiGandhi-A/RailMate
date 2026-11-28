# RailMate Backup & Disaster Recovery Policy

---

## 1. Database Backup (PostgreSQL)

Automated daily backup of PostgreSQL quota logs and configurations:

```bash
#!/bin/bash
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="/var/backups/railmate"
mkdir -p $BACKUP_DIR

docker exec -t railmate-postgres pg_dump -U railmate_user railmate_db | gzip > "$BACKUP_DIR/railmate_db_$TIMESTAMP.sql.gz"

# Retain last 30 days
find $BACKUP_DIR -type f -mtime +30 -name "*.sql.gz" -delete
```

### Database Restoration Procedure
```bash
gunzip < /var/backups/railmate/railmate_db_20261128.sql.gz | docker exec -i railmate-postgres psql -U railmate_user -d railmate_db
```

---

## 2. Redis Cache Recovery

Redis operates as an ephemeral smart cache. In case of Redis failure:
1. The gateway automatically switches to high-performance in-memory cache mode without downtime.
2. Restarting Redis container automatically rebuilds cache keys on subsequent API requests.

---

## 3. High Availability Strategy

- **Stateless Backend Nodes**: Node.js instance can be horizontally scaled behind an AWS ALB or Nginx load balancer.
- **Circuit Breaker & Fallback**: If a third-party railway provider goes down, requests automatically failover to secondary providers without user impact.
