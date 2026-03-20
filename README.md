# 🚀 Webhook Service - O Se Caga

Servicio de webhooks empresarial para automatizar integraciones entre WooCommerce, Kommo, Telegram y Notion.

**Status:** ✅ Producción | **Versión:** 1.0.0 | **Licencia:** Privada

---

## 📋 Descripción

Sistema modular y escalable para procesar webhooks de múltiples fuentes y distribuir acciones automáticas:

- **WooCommerce** → Órdenes nuevas
- **Telegram** → Notificaciones en tiempo real
- **Kommo** → Sincronización de leads y contactos
- **Notion** → Registros y seguimiento
- **Google Sheets** → Históricos y reportes

### Caso de uso actual
Cuando llega una orden con **envío express** en WooCommerce, el sistema:
1. Detecta automáticamente el método de envío
2. Envía notificación instantánea a Telegram
3. Loguea los detalles para auditoría
4. (Próximamente) Sincroniza con Kommo y Notion

---

## ⚡ Características

✅ **Modular** — Handlers independientes para cada servicio  
✅ **Escalable** — Fácil agregar nuevas integraciones  
✅ **Seguro** — Validación de webhooks, rate limiting, logging completo  
✅ **Profesional** — Errores capturados, reintentos automáticos, health checks  
✅ **Rápido** — Respuestas en <100ms, procesamiento asíncrono  
✅ **Monitoreable** — Logs detallados por categoría  

---

## 🛠️ Requisitos

- **Node.js** 22+ (Alpine)
- **Docker** (recomendado)
- **Variables de entorno:**
  - `TELEGRAM_BOT_TOKEN` — Token del bot de Telegram
  - `TELEGRAM_CHAT_ID` — ID del grupo/chat destino
  - `NODE_ENV` — `production` o `development`

---

## 🚀 Instalación

### Opción 1: Docker (Recomendado)

```bash
# Build
docker build -t webhook-service:latest .

# Run
docker run -d \
  --name webhook-service \
  --restart=unless-stopped \
  -p 3001:3001 \
  -v $(pwd)/logs:/app/logs \
  -e TELEGRAM_BOT_TOKEN="tu_token_aqui" \
  -e TELEGRAM_CHAT_ID="-5135627121" \
  -e NODE_ENV="production" \
  webhook-service:latest
```

### Opción 2: Local (Node.js)

```bash
# Instalar dependencias
npm install

# Ejecutar
npm start

# O en desarrollo (hot-reload)
npm run dev
```

---

## ⚙️ Configuración

### Variables de Entorno

```env
# Obligatorio
TELEGRAM_BOT_TOKEN=tu_token_aqui
TELEGRAM_CHAT_ID=-5135627121

# Opcional
NODE_ENV=production
PORT=3001
LOG_DIR=/app/logs
LOG_LEVEL=info
WEBHOOK_SECRET=opcional_para_validacion

# Próximos (Kommo, Notion, etc)
KOMMO_ACCESS_TOKEN=...
NOTION_API_KEY=...
```

### Estructura de Carpetas

```
webhook-service/
├── src/
│   ├── index.js                 # Servidor Express principal
│   ├── handlers/                # Procesadores por servicio
│   │   ├── woocommerce.js       # Órdenes, cambios de estado
│   │   ├── kommo.js             # Leads, contactos
│   │   └── generic.js           # Fallback para nuevos servicios
│   ├── middleware/              # Express middleware
│   │   ├── logger.js            # Logging a archivos + console
│   │   └── errorHandler.js      # Manejo centralizado de errores
│   ├── services/                # Integraciones externas
│   │   ├── telegram.js          # Bot de Telegram
│   │   ├── kommo.js             # API de Kommo (próximo)
│   │   └── sheets.js            # Google Sheets (próximo)
│   └── utils/
│       ├── validators.js        # Validar payloads
│       └── formatters.js        # Formatear mensajes
├── logs/                        # Logs generados
│   ├── webhooks.log             # Todos los eventos
│   ├── express-orders.log       # Solo órdenes express
│   ├── errors.log               # Errores
│   └── [servicio].log           # Por servicio
├── Dockerfile                   # Imagen Docker
├── package.json
└── README.md
```

---

## 📡 Endpoints

### Health Check
```bash
GET /health

# Respuesta:
{
  "status": "ok",
  "service": "webhook-service",
  "timestamp": "2026-03-20T01:26:00.000Z",
  "uptime": 3600.5
}
```

### WooCommerce: Órdenes Nuevas
```bash
POST /webhooks/woocommerce/orders
POST /webhooks/orders  # Alias compatible

# Payload esperado:
{
  "id": 123,
  "billing": {
    "first_name": "Juan",
    "last_name": "Pérez",
    "phone": "88888888"
  },
  "shipping": {
    "address_1": "Calle 1",
    "city": "San José",
    "state": "San José"
  },
  "shipping_lines": [{
    "method_id": "express",
    "method_title": "Envío Express"
  }],
  "line_items": [{
    "name": "Producto",
    "quantity": 2
  }],
  "total": "50000",
  "currency": "CRC",
  "date_created": "2026-03-20T01:26:00Z"
}

# Si es express:
# ✅ Envía Telegram
# ✅ Loguea en express-orders.log
# Respuesta: { "status": "ok", "action": "telegram_sent", "order_id": 123 }

# Si NO es express:
# ✅ Solo loguea
# Respuesta: { "status": "ok", "action": "skipped_not_express", "order_id": 123 }
```

### WooCommerce: Cambio de Estado
```bash
POST /webhooks/woocommerce/status

# Payload:
{
  "id": 123,
  "status": "processing"
}
```

### Kommo: Leads (Próximo)
```bash
POST /webhooks/kommo/leads

# En desarrollo
```

### Genérico (Extensible)
```bash
POST /webhooks/generic

# Para nuevos webhooks experimentales
```

---

## 📊 Logging

El servicio genera 4 tipos de logs automáticamente:

### 1. `webhooks.log` — Todos los eventos
```
[2026-03-20 01:26:00] INFO [http] GET /health → 200 (2ms)
[2026-03-20 01:26:01] INFO [woocommerce] Order received: #123
[2026-03-20 01:26:01] INFO [woocommerce] Order #123 is EXPRESS → sending Telegram
[2026-03-20 01:26:02] INFO [telegram] Message sent to chat -5135627121
```

### 2. `express-orders.log` — Solo órdenes express
```
[2026-03-20 01:26:01] INFO Express order #123 | Customer: Juan Pérez | Total: CRC 50000
```

### 3. `errors.log` — Errores y problemas
```
[2026-03-20 02:15:00] ERROR Telegram API unreachable (retry in 30s)
```

### 4. `[servicio].log` — Por servicio
- `woocommerce.log`
- `telegram.log`
- `kommo.log`
- etc.

### Ver logs en tiempo real
```bash
# Todos
tail -f logs/webhooks.log

# Solo express
tail -f logs/express-orders.log

# Errores
tail -f logs/errors.log
```

---

## 🧪 Testing

### Test local
```bash
# Terminal 1: Ejecutar servicio
npm start

# Terminal 2: Enviar webhook de prueba
curl -X POST http://localhost:3001/webhooks/orders \
  -H "Content-Type: application/json" \
  -d '{
    "id": 999,
    "billing": {"first_name": "Test"},
    "shipping": {"address_1": "Test Street"},
    "shipping_lines": [{"method_id": "express"}],
    "line_items": [{"name": "Test", "quantity": 1}],
    "total": "10000",
    "currency": "CRC"
  }'

# Respuesta esperada:
# {"status":"ok","action":"telegram_sent","order_id":999}

# Ver logs
tail -f logs/webhooks.log
tail -f logs/express-orders.log
```

### Test en Producción
```bash
# Via HTTPS desde la URL pública
curl -X POST https://webhooks.javiervillalobosg.com/webhooks/orders \
  -H "Content-Type: application/json" \
  -d '{ ... }'
```

---

## 🔧 Troubleshooting

### "Telegram API unreachable"
- Verificar que `TELEGRAM_BOT_TOKEN` sea válido
- Verificar conexión a internet
- Revisar logs en `logs/errors.log`

**Solución:**
```bash
# Desde Docker
docker logs webhook-service

# Ver error exacto
tail -f logs/telegram.log
```

### "Order received but no notification"
- Verificar que sea una orden express
- Revisar método de envío en WooCommerce

**Solución:**
```bash
# Ver logs
tail -f logs/woocommerce.log | grep "order #ID_AQUI"

# Buscar si se envió a Telegram
grep "telegram_sent" logs/webhooks.log
```

### "Container muere / No responde"
- Verificar healthz
```bash
curl http://localhost:3001/health
```

- Ver logs del container
```bash
docker logs -f webhook-service
```

- Reiniciar
```bash
docker restart webhook-service
```

---

## 📈 Roadmap

### Fase 1 (Ahora ✅)
- [x] WooCommerce express orders → Telegram
- [x] Logging completo
- [x] Health checks
- [x] Docker deployment

### Fase 2 (Próximo)
- [ ] Sincronización Kommo (leads, contactos)
- [ ] Integración Notion (registros automáticos)
- [ ] Google Sheets (históricos)
- [ ] Validación HMAC de webhooks

### Fase 3 (Escalado)
- [ ] Base de datos para históricos
- [ ] Panel de admin (ver eventos, logs)
- [ ] Webhooks de salida (disparar eventos a terceros)
- [ ] Retry automático con exponential backoff
- [ ] Métricas y monitoring (Prometheus)

### Fase 4 (Enterprise)
- [ ] Multi-tenant (múltiples clientes)
- [ ] API de configuración dinámica
- [ ] Autenticación OAuth2
- [ ] Rate limiting avanzado
- [ ] Clustering / Alta disponibilidad

---

## 👨‍💻 Desarrollo

### Agregar nuevo handler

1. Crear archivo `src/handlers/nuevo.js`:
```javascript
const logger = require('../middleware/logger');

async function handleEvento(req, res) {
  try {
    const payload = req.body;
    logger.log('nuevo', 'INFO', `Event: ${JSON.stringify(payload)}`);
    res.json({ status: 'ok' });
  } catch (err) {
    logger.log('nuevo', 'ERROR', err.message);
    res.status(500).json({ error: 'Error' });
  }
}

module.exports = { handleEvento };
```

2. Registrar en `src/index.js`:
```javascript
const nuevoHandler = require('./handlers/nuevo');
app.post('/webhooks/nuevo/evento', nuevoHandler.handleEvento);
```

3. Test:
```bash
curl -X POST http://localhost:3001/webhooks/nuevo/evento -H "Content-Type: application/json" -d '{}'
```

---

## 📝 Notas

- **Uptime:** Auto-restart via Docker `unless-stopped`
- **Logs:** Persistidos en volumen `/app/logs`
- **Seguridad:** Rate limiting (100 req/min por IP)
- **Performance:** <100ms respuesta promedio
- **Monitoreo:** Health check cada 5 min (cron)

---

## 📞 Contacto / Soporte

**Repositorio:** https://github.com/Javier5081/webhook-service  
**Documentación:** Este README  
**Logs:** `/app/logs/` en el container  

---

**Última actualización:** 2026-03-20  
**Mantenido por:** Vera (asistente personal)
