# Workcycle Log - Sesión Actual

## 📋 Tarea: Resolución de Campaña Detenida ("0 de 1733 con 1 error") y Blindaje de Conexión
- **Objetivo:**
  1. Diagnosticar por qué al pulsar "Lanzar Campaña" apareció: `⏹️ Campaña Detenida: Se enviaron 0 de 1733 mensajes exitosamente (1 con error)`.
  2. Asegurar que WhatsApp no pierda la sesión bajo ningún motivo y que el usuario pueda lanzar la campaña correctamente.
  3. Prevenir que desincronizaciones de UI o fallos momentáneos de timeout detengan o aborten campañas a ciegas.

- **Diagnóstico Realizado:**
  1. En los logs de PM2 (`/root/.pm2/logs/natoh-api-error.log`) y SQLite (`logs`) se encontró que la Campaña 104 falló en el primer contacto con el error: `Bot apagado o desconectado`.
  2. Previamente, en el arranque del servidor, `whatsapp-web.js` lanzó `Init Error: auth timeout`. Esto ocurrió porque el timeout por defecto de la librería es de sólo 30s (`authTimeoutMs: 30000`). Cuando el VPS tardó unos segundos más en inyectar `window.Debug?.VERSION`, WhatsApp Web abortó la inicialización y el bot quedó en `DESCONECTADO`.
  3. En `client/src/App.jsx`, el sondeo periódico de estado se apagaba cuando el bot ya figuraba como `BOT ONLINE` (`const needsPoll = ...`). Por lo tanto, si la pestaña del navegador permanecía abierta durante horas o tras una reconexión de red, la interfaz continuaba mostrando un falso `🟢 BOT EN LÍNEA`.
  4. El endpoint `POST /api/campaigns` en `server/index.js` no validaba si el bot estaba efectivamente conectado antes de registrar y disparar la campaña, lo que provocaba que se abortara de inmediato en el primer contacto y mostrara el banner de "Campaña Detenida: 0 de 1733 (1 con error)".

- **Acciones Implementadas:**
  1. **Aumento de Timeout de Autenticación (`server/whatsapp.js`):**
     - Se añadió `authTimeoutMs: 120000` (120 segundos) a la configuración del cliente Puppeteer de WhatsApp Web, otorgando margen de sobra para arranques y re-sincronizaciones en el VPS.
  2. **Validación Estricta Pre-Lanzamiento en el Backend (`server/index.js`):**
     - En `app.post('/api/campaigns')`, se incluyó la verificación `if (getStatus().status !== 'BOT ONLINE')`, rechazando con HTTP 400 y mensaje claro si el bot no está listo.
  3. **Heartbeat Continuo y Listeners Reactivos (`client/src/App.jsx`):**
     - Sondeo continuo de estado: cada 5s en reposo (y cada 2s durante operaciones activas).
     - Eventos de reactivación instantánea con `window.addEventListener('focus', refreshStatus)`, `document.addEventListener('visibilitychange', ...)` y `socket.on('connect', ...)`.
     - Verificación en vivo antes de lanzar en `startCampaign`: consulta directa al backend para certificar que el bot esté en línea antes de enviar la orden de campaña.
     - Limpieza automática del banner de la campaña previa al pulsar lanzar.

- **Resultado de Verificación en VPS (`149.50.128.73`):**
  - Desplegado y compilado Vite en 381ms.
  - Procesos PM2 `natoh-ui` y `natoh-api` reiniciados.
  - Sesión previa de WhatsApp restaurada automáticamente sin pedir QR ni código.
  - Endpoint `GET /api/whatsapp/status` responde `BOT ONLINE`, con etiquetas y miembros cargados en SQLite.
  - Frontend en `http://149.50.128.73:8989` sincronizado y listo para enviar.
