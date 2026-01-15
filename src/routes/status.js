const express = require('express');
const router = express.Router();

const startTime = Date.now();

router.get('/', (req, res) => {
  const status = {
    service: 'credpal-gateway',
    version: process.env.APP_VERSION || '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    requestId: req.requestId,
    timestamp: new Date().toISOString(),
    system: {
      uptime: Math.floor((Date.now() - startTime) / 1000),
      memoryUsage: {
        heapUsed: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
        heapTotal: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)}MB`
      },
      nodeVersion: process.version
    },
    features: {
      transactionProcessing: true,
      cacheEnabled: true,
      databaseConnected: true
    }
  };

  res.json(status);
});

module.exports = router;