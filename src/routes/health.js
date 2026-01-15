const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const redisClient = require('../config/redis');

router.get('/', async (req, res) => {
  const healthCheck = {
    service: 'credpal-gateway',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    requestId: req.requestId,
    uptime: process.uptime(),
    checks: {
      database: 'unknown',
      cache: 'unknown'
    }
  };

  try {
    // Check PostgreSQL
    await pool.query('SELECT 1');
    healthCheck.checks.database = 'healthy';
  } catch (error) {
    healthCheck.checks.database = 'unhealthy';
    healthCheck.status = 'degraded';
  }

  try {
    // Check Redis
    if (redisClient.isOpen) {
      await redisClient.ping();
      healthCheck.checks.cache = 'healthy';
    } else {
      healthCheck.checks.cache = 'disconnected';
    }
  } catch (error) {
    healthCheck.checks.cache = 'unhealthy';
    healthCheck.status = 'degraded';
  }

  const statusCode = healthCheck.status === 'healthy' ? 200 : 503;
  res.status(statusCode).json(healthCheck);
});

module.exports = router;