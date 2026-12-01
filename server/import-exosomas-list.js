const fs = require('fs');
const path = require('path');
const os = require('os');
const db = require('./database');

db.pragma('busy_timeout = 5000');

function decodeQuotedPrintable(str) {
    if (!str) return '';
    const cleaned = str.replace(/=\r?\n/g, '');
    try {
        return cleaned.replace(/(?:=[0-9A-F]{2})+/gi, (match) => {
            const bytes = match.split('=').slice(1).map(hex => parseInt(hex, 16));
            return Buffer.from(bytes).toString('utf-8');
        });
    } catch (e) {
        return cleaned;
    }
}

function parseVCFClean(vcfContent) {
    const rawLines = vcfContent.split(/\r?\n/);
    const lines = [];
    for (let i = 0; i < rawLines.length; i++) {
        const line = rawLines[i];
        if (lines.length > 0 && /^[ \t]/.test(line)) {
            lines[lines.length - 1] += line.substring(1);
        } else if (
            lines.length > 0 &&
            lines[lines.length - 1].includes('QUOTED-PRINTABLE') &&
            lines[lines.length - 1].endsWith('=')
        ) {
            // Unfold Quoted-Printable soft line breaks (even when continuation starts without leading space)
            lines[lines.length - 1] = lines[lines.length - 1].slice(0, -1) + line;
        } else {
            lines.push(line);
        }
    }

    const contacts = [];
    let current = null;

    for (let line of lines) {
        line = line.trim();
        if (!line) continue;

        if (line.toUpperCase() === 'BEGIN:VCARD') {
            current = { name: '', numbers: [], note: '', org: '' };
            continue;
        }

        if (line.toUpperCase() === 'END:VCARD') {
            if (current && current.numbers.length > 0) {
                contacts.push(current);
            }
            current = null;
            continue;
        }

        if (!current) continue;

        const colonIdx = line.indexOf(':');
        if (colonIdx === -1) continue;

        const keyPart = line.substring(0, colonIdx);
        let valuePart = line.substring(colonIdx + 1);
        const keyParts = keyPart.split(';');
        const propName = keyParts[0].toUpperCase();
        const isQP = keyParts.some(p => p.toUpperCase() === 'ENCODING=QUOTED-PRINTABLE');

        if (isQP) {
            valuePart = decodeQuotedPrintable(valuePart);
        }

        if (propName === 'FN') {
            current.name = valuePart.trim();
        } else if (propName === 'N' && !current.name) {
            const parts = valuePart.split(';').map(p => p.trim()).filter(Boolean);
            current.name = (parts.length > 1 ? parts.slice(1).join(' ') + ' ' + parts[0] : parts.join(' ')).trim();
        } else if (propName === 'TEL') {
            current.numbers.push(valuePart.trim());
        } else if (propName === 'NOTE') {
            current.note = valuePart.trim();
        } else if (propName === 'ORG') {
            current.org = valuePart.trim();
        }
    }

    return contacts;
}

function normalizePhoneNumber(num) {
    if (!num) return null;
    let cleaned = String(num).replace(/\D/g, '');
    if (!cleaned) return null;

    if (cleaned.startsWith('00')) cleaned = cleaned.substring(2);
    while (cleaned.startsWith('0')) cleaned = cleaned.substring(1);

    if (cleaned.startsWith('54')) {
        let rest = cleaned.substring(2);
        if (rest.startsWith('9')) rest = rest.substring(1);
        if (rest.startsWith('15')) rest = rest.substring(2);
        else if (rest.includes('15')) {
            const idx = rest.indexOf('15');
            if (idx >= 2 && idx <= 4) {
                rest = rest.substring(0, idx) + rest.substring(idx + 2);
            }
        }
        if (rest.startsWith('1111')) rest = rest.substring(2);
        if (rest.length === 8 && !rest.startsWith('11')) rest = '11' + rest;
        cleaned = '549' + rest;
    } else if (cleaned.startsWith('15')) {
        let rest = cleaned.substring(2);
        if (rest.startsWith('1111')) rest = rest.substring(2);
        if (rest.length === 8 && !rest.startsWith('11')) cleaned = '54911' + rest;
        else cleaned = '549' + rest;
    } else if (cleaned.includes('15')) {
        const idx = cleaned.indexOf('15');
        if (idx >= 2 && idx <= 4) {
            const without15 = cleaned.substring(0, idx) + cleaned.substring(idx + 2);
            if (without15.length === 10) cleaned = '549' + without15;
        }
    } else {
        if (cleaned.startsWith('1111')) cleaned = cleaned.substring(2);
        if (cleaned.length === 10) cleaned = '549' + cleaned;
        else if (cleaned.length === 8 && !cleaned.startsWith('11')) cleaned = '54911' + cleaned;
        else if (cleaned.length === 8 && cleaned.startsWith('11')) cleaned = '549' + cleaned;
    }

    // Validación estricta para descartar números truncados/inválidos (evita fallos al enviar)
    if (cleaned.startsWith('549') && cleaned.length !== 13) return null;
    if (cleaned.length < 10 || cleaned.length > 15) return null;

    return cleaned + '@c.us';
}

const EXCLUDE_PROVIDERS_RX = /(post-?venta|tecnico|maquina|alquiler|starbene|ambo\s*mio|biodesc|distribuidor|proveedor|mayorista|insumos|centro\s*mesoterapia|nextemarketing|comunity|community|maneja\s*instagram|medicina\s*estetica|dermatolog|cosmetolog|cosmiatr|service|reparac|vendedor|venta\s*de\s*equipo|equipos|aparatolog)/i;
const LUZ_HIFU_RX = /(luz|hifu|pulsada|luxpulsada|lyzpulsada|lizpulsada|higu25|hofu26|hixu25|hicu)/i;

const CATEGORIES = [
    { name: 'Exosomas', rx: /(exosom|ecosom|ecocsp|exos9|\bexo\b|exocap|exofac|andyexo)/i },
    { name: 'Fraxface', rx: /(frax|fracface|fracgace|fraccion)/i },
    { name: 'Dermapen', rx: /(dermapen)/i },
    { name: 'Exilis', rx: /(exilis|exilid)/i },
    { name: 'Capilar / Mesoterapia', rx: /(capilar|mesoterap|danymeso|interiormeso|exos9maspelo)/i },
    { name: 'Arañitas / Láser', rx: /(aranit|aranigas|aranad|araniss|arana.*laser|laser.*arana)/i },
    { name: 'Vela / VelaSlim / Vela Up', rx: /(vela(?!z|sq|rd|sc))/i },
    { name: 'Crio / Crioradio / Criolipólisis', rx: /(crio)/i },
    { name: 'Radiofrecuencia', rx: /(radio(?!taxi))/i },
    { name: 'Depilación / Láser / Soprano', rx: /(depi|laser|soprano)/i },
    { name: 'Limpieza / Cutis / Facial / Rostro', rx: /(limpieza|limpirza|limpcutis|cutis|facial|diamante|punta\s*de\s*diam|rostro)/i },
    { name: 'Masajes / Drenaje / Reductor', rx: /(masaj|drenaje|reductor)/i },
    { name: 'Corporal / Body Up / Mío Up / Electrodos / HIMFU / Yeso', rx: /(body\s*up|\bbody\b|mio\s*up|electrodo|corporal|yeso|ultracav|himfu|celulitis)/i },
    { name: 'Botox', rx: /(botox)/i },
    { name: 'Leads Estética (Spa / Groupon / Instagram / Promo / Cartel)', rx: /(groupon|gtoupon|\bspa\b|cartel|promo|instagram|\binsta\b|\bcara\b)/i }
];

function resolveVcfPath() {
    const cliArg = process.argv[2];
    if (cliArg && fs.existsSync(cliArg)) return cliArg;

    const candidates = [
        path.join(os.homedir(), 'Downloads', 'contacts2 (1).vcf'),
        path.join(os.homedir(), 'Downloads', 'contacts2.vcf'),
        path.join(__dirname, '..', 'contacts2.vcf')
    ];
    for (const p of candidates) {
        if (fs.existsSync(p)) return p;
    }
    return null;
}

function run() {
    const vcfPath = resolveVcfPath();
    if (!vcfPath) {
        console.error('[IMPORT-EXO-01] Error: No se encontró el archivo contacts2 VCF.');
        process.exit(1);
    }

    console.log(`[IMPORT-EXO-01] Leyendo archivo: ${vcfPath}`);
    const fileContent = fs.readFileSync(vcfPath, 'utf-8');
    const parsedContacts = parseVCFClean(fileContent);
    console.log(`[IMPORT-EXO-02] vCards leídas: ${parsedContacts.length}`);

    // Deduplicar por número normalizado y válido
    const byPhone = new Map();
    let invalidPhoneCount = 0;

    for (const c of parsedContacts) {
        for (const rawNum of c.numbers) {
            const normalized = normalizePhoneNumber(rawNum);
            if (!normalized) {
                invalidPhoneCount++;
                continue;
            }
            if (!byPhone.has(normalized)) {
                byPhone.set(normalized, {
                    id: normalized,
                    number: normalized.split('@')[0],
                    name: c.name || '',
                    note: c.note || '',
                    org: c.org || '',
                    allNames: c.name ? [c.name] : []
                });
            } else {
                const existing = byPhone.get(normalized);
                if (c.name && !existing.allNames.includes(c.name)) {
                    existing.allNames.push(c.name);
                    if (c.name.length > existing.name.length) existing.name = c.name;
                }
                if (c.note && !existing.note.includes(c.note)) existing.note = (existing.note + ' ' + c.note).trim();
                if (c.org && !existing.org.includes(c.org)) existing.org = (existing.org + ' ' + c.org).trim();
            }
        }
    }

    console.log(`[IMPORT-EXO-03] Teléfonos únicos válidos: ${byPhone.size} (descartados por formato/longitud inválida: ${invalidPhoneCount})`);

    // Obtener contactos de la lista virtual "Luz o Hifu" para evitar solapamientos
    const luzHifuList = db.prepare("SELECT id FROM virtual_lists WHERE name = 'Luz o Hifu'").get();
    const luzHifuMembers = new Set(
        luzHifuList
            ? db.prepare('SELECT contact_id FROM virtual_list_members WHERE list_id = ?').all(luzHifuList.id).map(r => r.contact_id)
            : []
    );

    // Obtener contactos ya enviados en los últimos 60 días
    const sentLogs = db.prepare("SELECT DISTINCT contact_id FROM logs WHERE status = 'sent' AND created_at > datetime('now', '-60 days')").all();
    const sentRecentIds = new Set(sentLogs.map(r => r.contact_id));

    const listName = 'Exosomas y Otros';
    const listColor = '#06b6d4';

    let listId;
    const existingList = db.prepare('SELECT id FROM virtual_lists WHERE name = ?').get(listName);
    if (existingList) {
        listId = existingList.id;
        console.log(`[IMPORT-EXO-04] Usando lista virtual existente "${listName}" (ID: ${listId})`);
    } else {
        const info = db.prepare('INSERT INTO virtual_lists (name, color) VALUES (?, ?)').run(listName, listColor);
        listId = info.lastInsertRowid;
        console.log(`[IMPORT-EXO-04] Creada nueva lista virtual "${listName}" (ID: ${listId})`);
    }

    // Upsert seguro: NUNCA pisa last_sent_at ni sent_count de contactos ya existentes
    const upsertContact = db.prepare(`
        INSERT INTO contacts (id, name, number, pushname)
        VALUES (?, ?, ?, '')
        ON CONFLICT(id) DO UPDATE SET
            name = CASE WHEN contacts.name IS NULL OR contacts.name = '' THEN excluded.name ELSE contacts.name END,
            number = CASE WHEN contacts.number IS NULL OR contacts.number = '' THEN excluded.number ELSE contacts.number END
    `);

    const insertMember = db.prepare(`
        INSERT OR IGNORE INTO virtual_list_members (list_id, contact_id)
        VALUES (?, ?)
    `);

    const categoryCounts = {};
    for (const cat of CATEGORIES) categoryCounts[cat.name] = 0;

    let addedMembers = 0;
    let totalMatched = 0;
    let excludedLuzHifu = 0;
    let excludedRecentSent = 0;
    let excludedProviders = 0;

    const transaction = db.transaction(() => {
        for (const c of byPhone.values()) {
            const searchText = (c.allNames.join(' ') + ' ' + c.note + ' ' + c.org)
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '');

            if (EXCLUDE_PROVIDERS_RX.test(searchText)) {
                excludedProviders++;
                continue;
            }

            if (LUZ_HIFU_RX.test(searchText) || luzHifuMembers.has(c.id)) {
                excludedLuzHifu++;
                continue;
            }

            const matchedCats = [];
            for (const cat of CATEGORIES) {
                if (cat.rx.test(searchText)) {
                    matchedCats.push(cat.name);
                }
            }

            if (matchedCats.length === 0) continue;

            if (sentRecentIds.has(c.id)) {
                excludedRecentSent++;
                continue;
            }

            totalMatched++;
            // Contar en categoría principal (primera coincidencia por prioridad)
            categoryCounts[matchedCats[0]]++;

            upsertContact.run(c.id, c.name, c.number);
            const info = insertMember.run(listId, c.id);
            if (info.changes > 0) addedMembers++;
        }
    });

    transaction();

    const finalCount = db.prepare('SELECT COUNT(*) as count FROM virtual_list_members WHERE list_id = ?').get(listId).count;

    console.log('\n=== RESUMEN IMPORTACIÓN LISTA VIRTUAL ===');
    console.log(`Lista Virtual: "${listName}" (ID: ${listId})`);
    console.log(`Total contactos en la lista: ${finalCount} (nuevos asociados en esta corrida: ${addedMembers})`);
    console.log(`Omitidos por pertenecer a Luz/HIFU: ${excludedLuzHifu}`);
    console.log(`Omitidos por envío reciente (<60d): ${excludedRecentSent}`);
    console.log(`Omitidos por ser proveedores/técnicos/agencia: ${excludedProviders}`);
    console.log('\nDesglose por categoría principal:');
    for (const [catName, count] of Object.entries(categoryCounts)) {
        if (count > 0) console.log(`  - ${catName}: ${count}`);
    }
}

run();
