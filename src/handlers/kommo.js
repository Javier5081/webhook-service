const logger = require('../middleware/logger');
const telegram = require('../services/telegram');

async function handleLead(req, res) {
  try {
    const payload = req.body;
    logger.log('kommo', 'INFO', `Lead webhook received: ${JSON.stringify(payload).slice(0, 200)}`);
    // TODO: Implementar lógica de Kommo leads cuando se necesite
    res.json({ status: 'ok', action: 'logged' });
  } catch (err) {
    logger.log('kommo', 'ERROR', `Error processing lead: ${err.message}`);
    res.status(500).json({ error: 'Error processing webhook' });
  }
}

module.exports = { handleLead };
