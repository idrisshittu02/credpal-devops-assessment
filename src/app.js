require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');

const requestLogger = require('./middleware/requestLogger');
const healthRoutes = require('./routes/health');
const statusRoutes = require('./routes/status');
const processRoutes = require('./routes/process');
const redisClient = require('./config/redis');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(requestLogger);

// Routes
app.get('/', (req, res) => {
  res.json({
    service: 'CredPal Gateway Service',
    version: process.env.APP_VERSION || '1.0.0',
    documentation: '/health, /status, /process',
    requestId: req.requestId
  });
});

app.use('/health', healthRoutes);
app.use('/status', statusRoutes);
app.use('/process', processRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    path: req.path,
    requestId: req.requestId
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    requestId: req.requestId
  });
});

// Start server
const startServer = async () => {
  try {
    // Connect to Redis
    await redisClient.connect();
    console.log('Redis connected successfully');
  } catch (error) {
    console.log('Redis connection skipped:', error.message);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`
    ╔═══════════════════════════════════════════════════╗
    ║     CredPal Gateway Service Started               ║
    ╠═══════════════════════════════════════════════════╣
    ║  Port: ${PORT}                                       ║
    ║  Environment: ${process.env.NODE_ENV || 'development'}                    ║
    ║  Version: ${process.env.APP_VERSION || '1.0.0'}                           ║
    ╚═══════════════════════════════════════════════════╝
    `);
  });
};

startServer();

module.exports = app;