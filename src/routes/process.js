const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/database');
const redisClient = require('../config/redis');

router.post('/', async (req, res) => {
  const transactionId = uuidv4();
  const { amount, currency, type, description } = req.body;

  // Validate request
  if (!amount || !currency || !type) {
    return res.status(400).json({
      success: false,
      error: 'Missing required fields: amount, currency, type',
      requestId: req.requestId
    });
  }

  try {
    // Simulate transaction processing
    const transaction = {
      transactionId,
      requestId: req.requestId,
      amount: parseFloat(amount),
      currency: currency.toUpperCase(),
      type,
      description: description || 'CredPal Transaction',
      status: 'completed',
      processedAt: new Date().toISOString(),
      metadata: {
        gateway: 'credpal-gateway',
        version: process.env.APP_VERSION || '1.0.0'
      }
    };

    // Store in database (if connected)
    try {
      await pool.query(
        `INSERT INTO transactions (id, amount, currency, type, description, status, created_at) 
         VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
        [transactionId, amount, currency, type, description || 'CredPal Transaction', 'completed']
      );
    } catch (dbError) {
      console.log('Database insert skipped:', dbError.message);
    }

    // Cache the transaction (if connected)
    try {
      if (redisClient.isOpen) {
        await redisClient.setEx(`txn:${transactionId}`, 3600, JSON.stringify(transaction));
      }
    } catch (cacheError) {
      console.log('Cache insert skipped:', cacheError.message);
    }

    res.status(201).json({
      success: true,
      message: 'Transaction processed successfully',
      data: transaction
    });

  } catch (error) {
    console.error('Processing error:', error);
    res.status(500).json({
      success: false,
      error: 'Transaction processing failed',
      requestId: req.requestId
    });
  }
});

module.exports = router;