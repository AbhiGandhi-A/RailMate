-- RailMate Database Schema Migration 001

CREATE TABLE IF NOT EXISTS api_providers (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  is_enabled BOOLEAN DEFAULT true,
  priority INT DEFAULT 1,
  plan_name VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS api_endpoint_capabilities (
  id SERIAL PRIMARY KEY,
  provider_id VARCHAR(50) REFERENCES api_providers(id),
  endpoint VARCHAR(100) NOT NULL,
  is_supported BOOLEAN DEFAULT true,
  is_enabled BOOLEAN DEFAULT true,
  is_commercial_approved BOOLEAN DEFAULT true,
  is_production_access BOOLEAN DEFAULT true,
  required_subscription VARCHAR(50) DEFAULT 'FREE',
  credit_cost INT DEFAULT 1,
  rate_limit_per_min INT DEFAULT 60,
  priority INT DEFAULT 1
);

CREATE TABLE IF NOT EXISTS api_quota_status (
  provider_id VARCHAR(50) PRIMARY KEY REFERENCES api_providers(id),
  daily_limit INT DEFAULT 1000,
  monthly_limit INT DEFAULT 30000,
  daily_used INT DEFAULT 0,
  monthly_used INT DEFAULT 0,
  reset_date_daily TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reset_date_monthly TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  warning_level VARCHAR(50) DEFAULT 'NORMAL',
  custom_disabled BOOLEAN DEFAULT false
);

CREATE TABLE IF NOT EXISTS api_usage_logs (
  id SERIAL PRIMARY KEY,
  provider_id VARCHAR(50) NOT NULL,
  endpoint VARCHAR(100) NOT NULL,
  status_code INT NOT NULL,
  latency_ms INT NOT NULL,
  credit_cost INT NOT NULL,
  user_id VARCHAR(100),
  client_ip VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS api_health (
  provider_id VARCHAR(50) PRIMARY KEY REFERENCES api_providers(id),
  is_online BOOLEAN DEFAULT true,
  latency_ms INT DEFAULT 0,
  consecutive_failures INT DEFAULT 0,
  error_rate_percentage FLOAT DEFAULT 0.0,
  last_checked TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS api_cache_metadata (
  cache_key VARCHAR(255) PRIMARY KEY,
  endpoint VARCHAR(100) NOT NULL,
  provider_source VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  hit_count INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS user_rate_limits (
  identifier VARCHAR(100) PRIMARY KEY,
  request_count INT DEFAULT 0,
  window_start TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_settings (
  setting_key VARCHAR(100) PRIMARY KEY,
  setting_value TEXT NOT NULL
);
