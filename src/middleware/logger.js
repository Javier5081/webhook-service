const fs = require('fs');
const path = require('path');

const LOG_DIR = process.env.LOG_DIR || '/app/logs';

// Crear dir de logs si no existe
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

function log(context, level, message) {
  const timestamp = new Date().toISOString();
  const line = `[${timestamp}] [${level}] [${context}] ${message}\n`;
  
  // Console
  console.log(line.trim());
  
  // Archivo general
  fs.appendFileSync(path.join(LOG_DIR, 'webhooks.log'), line);
  
  // Archivo específico por contexto
  if (context !== 'http') {
    fs.appendFileSync(path.join(LOG_DIR, `${context}.log`), line);
  }
  
  // Archivo de errores
  if (level === 'ERROR') {
    fs.appendFileSync(path.join(LOG_DIR, 'errors.log'), line);
  }
}

function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    const line = `${req.method} ${req.path} → ${res.statusCode} (${ms}ms) from ${req.ip}`;
    log('http', res.statusCode >= 400 ? 'ERROR' : 'INFO', line);
  });
  next();
}

module.exports = { log, requestLogger };
