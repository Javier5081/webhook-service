const logger = require('./logger');

function errorHandler(err, req, res, next) {
  logger.log('error', 'ERROR', `Unhandled error: ${err.message} | Stack: ${err.stack}`);
  res.status(500).json({ error: 'Internal server error' });
}

module.exports = errorHandler;
