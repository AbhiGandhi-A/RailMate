import express from 'express';
import path from 'path';
import dotenv from 'dotenv';

import railwayRoutes from './routes/railwayRoutes';
import adminRoutes from './routes/adminRoutes';
import { initializeDatabase, getDbStatus, closeDatabase } from './config/database';
import { getRedisStatus } from './config/redis';
import { corsMiddleware, helmetMiddleware, requestIdMiddleware } from './middleware/security';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Validate Environment Variables on Startup
const validateEnvironment = () => {
  console.log('[EnvValidation] Validating environment configuration...');
  const optionalProviderKeys = [
    { name: 'APISH_API_KEY', val: process.env.APISH_API_KEY },
    { name: 'RAILKIT_API_KEY', val: process.env.RAILKIT_API_KEY },
    { name: 'RAILRADAR_API_KEY', val: process.env.RAILRADAR_API_KEY },
    { name: 'RAILENGINE_API_KEY', val: process.env.RAILENGINE_API_KEY },
    { name: 'QRAIL_API_KEY', val: process.env.QRAIL_API_KEY },
    { name: 'IRCTCDEV_API_KEY', val: process.env.IRCTCDEV_API_KEY || process.env.IRCTC_DEV_API_KEY },
  ];

  optionalProviderKeys.forEach((p) => {
    if (!p.val) {
      console.warn(`[EnvValidation] Warning: ${p.name} is missing. Provider adapter will run in mock fallback mode.`);
    }
  });
};

validateEnvironment();

// Security Middlewares
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(express.json({ limit: '100kb' }));
app.use(requestIdMiddleware);

// Serve static Admin Dashboard
app.use('/admin', express.static(path.join(__dirname, 'public', 'admin')));

// Mount API Routes
app.use('/api/v1/railway', railwayRoutes);
app.use('/api/v1/admin', adminRoutes);

// 1. GET /health - Public lightweight endpoint for Render and Keep-Alive External Cron
app.get('/health', (req, res) => {
  return res.status(200).json({
    status: 'ok',
    application: 'RailMate',
    service: 'backend',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
  });
});

// 2. GET /ready - Readiness check for DB & Redis dependencies
app.get('/ready', (req, res) => {
  const dbReady = getDbStatus();
  const redisReady = getRedisStatus();

  if (process.env.MONGODB_URI && !dbReady) {
    return res.status(503).json({
      status: 'unavailable',
      ready: false,
      reason: 'Database dependency unavailable',
    });
  }

  return res.status(200).json({
    status: 'ok',
    ready: true,
    dependencies: {
      mongodb: dbReady ? 'connected' : 'memory_fallback',
      redis: redisReady ? 'connected' : 'memory_fallback',
    },
  });
});

export const server = app.listen(Number(PORT), '0.0.0.0', async () => {
  await initializeDatabase();
  console.log(`=======================================================`);
  console.log(`  RailMate Production Gateway running on port ${PORT}`);
  console.log(`  Health Check:    http://0.0.0.0:${PORT}/health`);
  console.log(`  Readiness Check: http://0.0.0.0:${PORT}/ready`);
  console.log(`  Admin Dashboard: http://0.0.0.0:${PORT}/admin`);
  console.log(`  Railway API:     http://0.0.0.0:${PORT}/api/v1/railway`);
  console.log(`=======================================================`);
});

// Graceful shutdown handling
const gracefulShutdown = async () => {
  console.log('SIGTERM/SIGINT received. Shutting down RailMate production gateway gracefully...');
  await closeDatabase();
  server.close(() => {
    console.log('Server closed. Process exiting.');
    process.exit(0);
  });
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

export default app;
