const express = require('express');
const rateLimit = require('express-rate-limit');
const logger = require('./middleware/logger');
const errorHandler = require('./middleware/errorHandler');
const woocommerceHandler = require('./handlers/woocommerce');
const kommoHandler = require('./handlers/kommo');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware base
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minuto
  max: 100,
  message: { error: 'Too many requests' }
});
app.use(limiter);

// Logging de requests
app.use(logger.requestLogger);

// ============================================================
// ENDPOINTS
// ============================================================

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'webhook-service',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// WooCommerce webhooks
app.post('/webhooks/woocommerce/orders', woocommerceHandler.handleOrder);
app.post('/webhooks/orders', woocommerceHandler.handleOrder); // Alias para WooCommerce actual
app.post('/webhooks/woocommerce/status', woocommerceHandler.handleStatusChange);

// Kommo webhooks
app.post('/webhooks/kommo/leads', kommoHandler.handleLead);

// Generic fallback
app.post('/webhooks/generic', (req, res) => {
  logger.log('generic', 'INFO', `Generic webhook received: ${JSON.stringify(req.body).slice(0, 200)}`);
  res.json({ status: 'received' });
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error handler
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`[webhook-service] Listening on port ${PORT}`);
  console.log(`[webhook-service] Endpoints:`);
  console.log(`  GET  /health`);
  console.log(`  POST /webhooks/woocommerce/orders`);
  console.log(`  POST /webhooks/woocommerce/status`);
  console.log(`  POST /webhooks/kommo/leads`);
  console.log(`  POST /webhooks/generic`);
});

module.exports = app;
