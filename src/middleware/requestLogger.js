const { v4: uuidv4 } = require('uuid');

const requestLogger = (req, res, next) => {
  req.requestId = uuidv4();
  req.startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - req.startTime;
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userAgent: req.get('user-agent'),
      ip: req.ip
    }));
  });

  next();
};

module.exports = requestLogger;