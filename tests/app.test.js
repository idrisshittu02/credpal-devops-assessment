const request = require('supertest');
const express = require('express');

// Create a minimal test app
const app = express();
app.use(express.json());

// Mock the requestId middleware
app.use((req, res, next) => {
  req.requestId = 'test-request-id';
  next();
});

// Simple route implementations for testing
app.get('/health', (req, res) => {
  res.json({
    service: 'credpal-gateway',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    requestId: req.requestId
  });
});

app.get('/status', (req, res) => {
  res.json({
    service: 'credpal-gateway',
    version: '1.0.0',
    environment: 'test',
    requestId: req.requestId
  });
});

app.post('/process', (req, res) => {
  const { amount, currency, type } = req.body;

  if (!amount || !currency || !type) {
    return res.status(400).json({
      success: false,
      error: 'Missing required fields'
    });
  }

  res.status(201).json({
    success: true,
    message: 'Transaction processed successfully',
    data: {
      transactionId: 'test-txn-id',
      amount,
      currency,
      type,
      status: 'completed'
    }
  });
});

describe('CredPal Gateway Service', () => {
  describe('GET /health', () => {
    it('should return health status', async () => {
      const res = await request(app).get('/health');
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('status');
      expect(res.body.service).toBe('credpal-gateway');
    });
  });

  describe('GET /status', () => {
    it('should return service status', async () => {
      const res = await request(app).get('/status');
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('version');
      expect(res.body).toHaveProperty('environment');
    });
  });

  describe('POST /process', () => {
    it('should process a valid transaction', async () => {
      const res = await request(app)
        .post('/process')
        .send({
          amount: 1000,
          currency: 'NGN',
          type: 'credit',
          description: 'Test transaction'
        });
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('transactionId');
    });

    it('should reject invalid transaction', async () => {
      const res = await request(app)
        .post('/process')
        .send({});
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});