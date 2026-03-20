const https = require('https');
const logger = require('../middleware/logger');

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const DEFAULT_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '-5135627121';

async function sendMessage(message, chatId = DEFAULT_CHAT_ID) {
  if (!BOT_TOKEN) {
    logger.log('telegram', 'ERROR', 'TELEGRAM_BOT_TOKEN not set');
    throw new Error('TELEGRAM_BOT_TOKEN not configured');
  }

  const payload = JSON.stringify({
    chat_id: chatId,
    text: message,
    parse_mode: 'HTML'
  });

  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.telegram.org',
      path: `/bot${BOT_TOKEN}/sendMessage`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const response = JSON.parse(data);
        if (response.ok) {
          logger.log('telegram', 'INFO', `Message sent to chat ${chatId}`);
          resolve(response);
        } else {
          logger.log('telegram', 'ERROR', `Telegram error: ${JSON.stringify(response)}`);
          reject(new Error(response.description));
        }
      });
    });

    req.on('error', (err) => {
      logger.log('telegram', 'ERROR', `Request error: ${err.message}`);
      reject(err);
    });

    req.write(payload);
    req.end();
  });
}

module.exports = { sendMessage };
