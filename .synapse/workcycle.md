# Workcycle Log - Sesión Actual

## 📋 Tarea: Creación de Lista Virtual "Exosomas y Otros" desde `contacts2 (1).vcf`
- **Objetivo:**
  1. Tomar el archivo de Descargas (`C:\Users\Try Hard\Downloads\contacts2 (1).vcf`, verificado SHA-256 idéntico a `/srv/NatohReMKT/contacts2.vcf`) y armar una nueva lista virtual enfocada en Exosomas y demás tratamientos estéticos para dejar de reutilizar siempre la lista virtual `Luz o Hifu` (que ya tenía 1.663 contactos alcanzados en los últimos 60 días).
  2. Garantizar limpieza de datos: sin solapamiento con `Luz o Hifu`, sin números truncados/inválidos, sin proveedores ni técnicos, y sin afectar la sesión activa de WhatsApp en el VPS.

- **Diagnóstico y Hallazgos en el VCF:**
  1. `contacts2 (1).vcf` contiene 9.425 vCards (4.491 teléfonos únicos válidos tras normalización y validación estricta de longitud).
  2. Se detectó que el parser VCF previo truncaba líneas `ENCODING=QUOTED-PRINTABLE` con soft line breaks (`=\r\n`) cuando la línea siguiente no tenía espacio inicial, cortando palabras clave como `exoso=mas` o `ecosom=as`. Al desplegar correctamente QP se recuperaron todos los nombres íntegros.
  3. Se identificaron 1.411 contactos estéticos únicos fuera de `Luz o Hifu`, 100% vírgenes (0 enviados previamente), descartando 41 proveedores/técnicos/alquileres/agencia y 170 teléfonos malformados/incompletos.

- **Acciones Implementadas:**
  1. **Nuevo Script `server/import-exosomas-list.js`:**
     - Parser VCF con unfolding Quoted-Printable completo.
     - Validación estricta de longitud telefónica (13 dígitos para AR `549`, 10–15 para internacionales válidos).
     - Clasificación por tratamientos: Exosomas (55), Fraxface (68), Dermapen (14), Exilis (8), Capilar/Mesoterapia (3 adicionales a Exosomas Capilares), Arañitas/Láser (220), Vela/VelaSlim/Vela Up (100), Crio/Crioradio/Criolipólisis (47), Radiofrecuencia (6 adicionales a Crioradio), Depilación/Láser/Soprano (374), Limpieza/Cutis/Facial/Rostro (55), Masajes/Drenaje/Reductor (89), Corporal/Body Up/Mío Up/Electrodos/HIMFU/Yeso (87), Botox (2) y Leads Estética de Spa/Groupon/Instagram/Promo/Cartel (283).
     - Exclusión explícita de `Luz o Hifu`, envíos recientes (<60d) y proveedores/técnicos/agencia (`Nextemarketing`, `Post-venta Body Health`, `Starbene`, `Máquina`, `Alquiler`, etc.).
     - Upsert seguro en SQLite (`ON CONFLICT(id) DO UPDATE`) para no sobrescribir `last_sent_at` ni `sent_count`, con `busy_timeout = 5000`.
  2. **Ejecución en Local y VPS (`149.50.128.73`):**
     - Creada la lista virtual **"Exosomas y Otros"** (`ID: 6`, color `#06b6d4`) en producción sin reiniciar `natoh-api` ni tocar la sesión de WhatsApp.
     - También creada en la base local (`ID: 2`).
     - Limpiado archivo temporal residual `server/scratch_inspect_err.js` en el VPS.

- **Verificación en Producción (VPS):**
  - `GET /api/virtual-lists`: Lista `"Exosomas y Otros"` visible primera en el sidebar (`memberCount: 1411`).
  - `POST /api/campaigns/preview-audience` (`virtualListIds: [6]`, `exclusionPeriod: '60d'`): `{"total":1410,"excluded":0,"eligible":1410,"exclusionPeriod":"60d"}`.
  - `GET /api/whatsapp/status`: `BOT ONLINE` sin interrupciones.
