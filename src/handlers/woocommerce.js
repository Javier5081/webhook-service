const logger = require('../middleware/logger');
const telegram = require('../services/telegram');

// Métodos de envío que se consideran "express"
const EXPRESS_METHODS = [
  'express', 'express_shipping', 'envio_express',
  'Express', 'Envío Express', 'entrega_express',
  'overnight', 'same_day', 'same-day'
];

function isExpressOrder(order) {
  const shippingLines = order.shipping_lines || [];
  const shippingMethod = order.shipping_method || '';
  const shippingMethodTitle = order.shipping_method_title || '';

  // Verificar en shipping_lines
  for (const line of shippingLines) {
    const methodId = (line.method_id || '').toLowerCase();
    const methodTitle = (line.method_title || '').toLowerCase();
    if (methodId.includes('express') || methodTitle.includes('express')) {
      return true;
    }
  }

  // Verificar en campos directos
  const combined = `${shippingMethod} ${shippingMethodTitle}`.toLowerCase();
  return combined.includes('express');
}

function formatExpressMessage(order) {
  const orderId = order.id || order.order_id || 'N/A';
  const total = order.total || '0';
  const currency = order.currency || 'CRC';
  const customerName = [
    order.billing?.first_name || order.shipping?.first_name,
    order.billing?.last_name || order.shipping?.last_name
  ].filter(Boolean).join(' ') || 'Sin nombre';
  const phone = order.billing?.phone || order.shipping?.phone || 'N/A';
  const shippingAddress = [
    order.shipping?.address_1,
    order.shipping?.city,
    order.shipping?.state
  ].filter(Boolean).join(', ') || 'N/A';
  const shippingLine = order.shipping_lines?.[0]?.method_title || 'Express';
  const items = (order.line_items || []).map(i => `  • ${i.name} x${i.quantity}`).join('\n') || '  • Sin detalle';
  const createdAt = new Date(order.date_created || Date.now()).toLocaleString('es-CR', {
    timeZone: 'America/Costa_Rica',
    dateStyle: 'short',
    timeStyle: 'short'
  });

  return `🚀 <b>PEDIDO EXPRESS — O Se Caga</b>

📦 <b>Orden #${orderId}</b>
🕐 ${createdAt}

👤 <b>Cliente:</b> ${customerName}
📱 <b>Teléfono:</b> ${phone}
📍 <b>Dirección:</b> ${shippingAddress}

🛍️ <b>Productos:</b>
${items}

🚚 <b>Envío:</b> ${shippingLine}
💰 <b>Total:</b> ${currency} ${parseFloat(total).toLocaleString('es-CR')}`;
}

async function handleOrder(req, res) {
  try {
    const order = req.body;
    const orderId = order.id || order.order_id || 'unknown';
    
    logger.log('woocommerce', 'INFO', `Order received: #${orderId}`);

    if (isExpressOrder(order)) {
      logger.log('woocommerce', 'INFO', `Order #${orderId} is EXPRESS → sending Telegram notification`);
      
      const message = formatExpressMessage(order);
      await telegram.sendMessage(message);
      
      logger.log('express-orders', 'INFO', `Express order #${orderId} | Customer: ${order.billing?.first_name} | Total: ${order.total}`);
      
      res.json({ status: 'ok', action: 'telegram_sent', order_id: orderId });
    } else {
      logger.log('woocommerce', 'INFO', `Order #${orderId} is NOT express, skipping`);
      res.json({ status: 'ok', action: 'skipped_not_express', order_id: orderId });
    }
  } catch (err) {
    logger.log('woocommerce', 'ERROR', `Error processing order: ${err.message}`);
    res.status(500).json({ error: 'Error processing webhook' });
  }
}

async function handleStatusChange(req, res) {
  try {
    const { id, status } = req.body;
    logger.log('woocommerce', 'INFO', `Order #${id} status changed to: ${status}`);
    res.json({ status: 'ok', order_id: id, new_status: status });
  } catch (err) {
    logger.log('woocommerce', 'ERROR', `Error processing status change: ${err.message}`);
    res.status(500).json({ error: 'Error processing webhook' });
  }
}

module.exports = { handleOrder, handleStatusChange };
