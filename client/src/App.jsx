import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import QRCode from 'react-qr-code';

const API_URL = (window.location.port === '5173' || window.location.port === '8989') 
  ? `${window.location.protocol}//${window.location.hostname}:3001` 
  : window.location.origin;
const socket = io(API_URL);

// --- ICONOS SVG PREMIUM ---
const Icon = ({ name, size = 20, color = "currentColor", onClick, style, className }) => {
  const icons = {
    zap: <><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="var(--primary)" stroke="none" /></>,
    home: <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></>,
    connection: <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></>,
    history: <><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1-2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></>,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></>,
    trash: <><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></>,
    eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
    refresh: <><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></>,
    user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
    clock: <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
    message: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>,
    clip: <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>,
    plus: <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    search: <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
    qr: <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></>,
    x: <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    check: <polyline points="20 6 9 17 4 12"/>,
    save: <><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></>,
    copy: <><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></>,
    phone: <><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></>,
    play: <polygon points="5 3 19 12 5 21 5 3" fill={color} stroke="none" />,
    stop: <rect x="5" y="5" width="14" height="14" fill={color} stroke="none" rx="2" />,
    power: <><path d="M18.36 6.64a9 9 0 1 1-12.73 0" /><line x1="12" y1="2" x2="12" y2="12" /></>
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" onClick={onClick} className={className} style={{ cursor: onClick ? 'pointer' : 'default', ...style }}>
      {icons[name] || <circle cx="12" cy="12" r="5" />}
    </svg>
  );
};

// Función Spintax Local (para el botón del ojo)
const resolveSpintaxLocal = (text) => {
  if (!text) return "";
  let loopCount = 0;
  while (text.includes('{') && text.includes('}') && loopCount < 10) {
    text = text.replace(/\{([^{}|]*\|[^{}]*)\}/g, (match, options) => {
      const choices = options.split('|');
      return choices[Math.floor(Math.random() * choices.length)];
    });
    loopCount++;
  }
  return text;
};

// --- HELPERS PARA VARIANTES ---
// Normaliza flujos antiguos a la nueva estructura de [variants]
const normalizeSteps = (steps) => {
  return steps.map(s => {
    if (s.variants) return s;
    // Si es un flow viejo, convertimos content a un array de variantes
    const content = s.content || "";
    // Si ya era un spintax manual, lo dejamos como 1 sola variante. El backend lo resolverá igual.
    return { ...s, variants: [content] };
  });
};

// Ahora las variantes viajan crudas al backend, el bot elegirá una al azar independientemente
const prepareSteps = (steps) => {
  return steps.map(step => {
    return { ...step, variants: step.variants.filter(v => v.trim() !== "") };
  });
};

function App() {
  // Acceso directo: sin pantalla de usuario y contraseña
  const [user, setUser] = useState({ id: 1, username: 'admin', role: 'admin' });
  const [status, setStatus] = useState('VERIFICANDO...');
  const [qr, setQr] = useState(null);
  const [showQrModal, setShowQrModal] = useState(false);
  const [pairingCode, setPairingCode] = useState(null);
  const [phoneToPair, setPhoneToPair] = useState('');
  const [isRequestingPairing, setIsRequestingPairing] = useState(false);
  const [pairingError, setPairingError] = useState('');
  const [isBotActionLoading, setIsBotActionLoading] = useState(false);
  const [botFeedback, setBotFeedback] = useState(null); // { type: 'success' | 'info' | 'error', text: '' }
  const [connectTab, setConnectTab] = useState('qr'); // 'qr' | 'phone'
  const [copiedCode, setCopiedCode] = useState(false);
  const [mobileBuilderTab, setMobileBuilderTab] = useState('flow'); // 'flow' | 'audience'
  const [labels, setLabels] = useState([]);
  const [isSyncingLabels, setIsSyncingLabels] = useState(false);
  const [activeTab, setActiveTab] = useState('builder');
  const [campaigns, setCampaigns] = useState([]);
  const [savedFlows, setSavedFlows] = useState([]);
  const [activeCampaign, setActiveCampaign] = useState(null);
  const [lastCampaignResult, setLastCampaignResult] = useState(null);
  const [isLaunchingCampaign, setIsLaunchingCampaign] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [expandedCampaign, setExpandedCampaign] = useState(null);
  const [tagProgress, setTagProgress] = useState(null);
  const [previews, setPreviews] = useState({});
  const [importFile, setImportFile] = useState(null);
  const fileInputRefs = useRef({});

  // --- ESTADOS DE BÚSQUEDA INTELIGENTE (ESCENARIO B) ---
  const [searchWord, setSearchWord] = useState('');
  const [searchChatsLimit, setSearchChatsLimit] = useState(100);
  const [searchMsgsLimit, setSearchMsgsLimit] = useState(50);
  const [searchProgress, setSearchProgress] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchSelectedLabel, setSearchSelectedLabel] = useState('');
  const [bulkTagProgress, setBulkTagProgress] = useState(null);
  const [isBulkTagging, setIsBulkTagging] = useState(false);
  const [expandedChats, setExpandedChats] = useState({});
  const [quickSendTexts, setQuickSendTexts] = useState({});
  const [quickTagLabels, setQuickTagLabels] = useState({});

  const [selectedLabels, setSelectedLabels] = useState(() => {
    try { return JSON.parse(localStorage.getItem('selectedLabels') || '[]'); } catch(e) { return []; }
  });
  const [virtualLists, setVirtualLists] = useState([]);
  const [selectedVirtualLists, setSelectedVirtualLists] = useState([]);
  
  // Nuevo Estado Inicial: Soporta 'variants' en lugar de un solo 'content'
  const [flowSteps, setFlowSteps] = useState(() => {
    try { 
      const stored = JSON.parse(localStorage.getItem('flowSteps') || '[]');
      if(stored.length > 0) return normalizeSteps(stored);
      return [{"id":1,"type":"message","variants":["¡Hola! 🚀"],"mediaPath":null}]; 
    } catch(e) { 
      return [{"id":1,"type":"message","variants":["¡Hola! 🚀"],"mediaPath":null}]; 
    }
  });

  const [config, setConfig] = useState(() => {
    try { 
      const parsed = JSON.parse(localStorage.getItem('antiSpamConfig') || '{}');
      return {
        minLeadDelay: parsed.minLeadDelay ?? 30,
        maxLeadDelay: parsed.maxLeadDelay ?? 90,
        minStepDelay: parsed.minStepDelay ?? 5,
        maxStepDelay: parsed.maxStepDelay ?? 15,
        batchLimit: parsed.batchLimit,
        autoRemove: parsed.autoRemove ?? false,
        exclusionPeriod: parsed.exclusionPeriod || '60d'
      };
    } catch(e) { 
      return { minLeadDelay: 30, maxLeadDelay: 90, minStepDelay: 5, maxStepDelay: 15, exclusionPeriod: '60d' }; 
    }
  });

  const [audienceStats, setAudienceStats] = useState(null);
  const [isCalculatingAudience, setIsCalculatingAudience] = useState(false);

  useEffect(() => {
    if (!user) return;
    localStorage.setItem('selectedLabels', JSON.stringify(selectedLabels));
    localStorage.setItem('flowSteps', JSON.stringify(flowSteps));
    localStorage.setItem('antiSpamConfig', JSON.stringify(config));
  }, [selectedLabels, flowSteps, config, user]);

  useEffect(() => {
    if (!user) return;
    axios.get(`${API_URL}/api/settings`).then(res => {
      if (res.data && res.data.exclusionPeriod) {
        setConfig(prev => ({ ...prev, exclusionPeriod: prev.exclusionPeriod || res.data.exclusionPeriod }));
      }
    }).catch(() => {});
  }, [user]);

  useEffect(() => {
    if (!user) return;
    if (selectedLabels.length === 0 && selectedVirtualLists.length === 0) {
      setAudienceStats(null);
      return;
    }
    let cancel = false;
    setIsCalculatingAudience(true);
    axios.post(`${API_URL}/api/campaigns/preview-audience`, {
      labelIds: selectedLabels,
      virtualListIds: selectedVirtualLists,
      exclusionPeriod: config.exclusionPeriod || '60d'
    }).then(res => {
      if (!cancel) {
        setAudienceStats(res.data);
        setIsCalculatingAudience(false);
      }
    }).catch(() => {
      if (!cancel) setIsCalculatingAudience(false);
    });
    return () => { cancel = true; };
  }, [selectedLabels, selectedVirtualLists, config.exclusionPeriod, user]);

  useEffect(() => {
    if (!user) return;
    axios.get(`${API_URL}/api/whatsapp/status`).then(res => {
      setStatus(res.data.status); 
      setQr(res.data.qr);
      if (res.data.pairingCode) {
        setPairingCode(res.data.pairingCode);
        setConnectTab('phone');
      }
      if (res.data.activeCampaign) setActiveCampaign(res.data.activeCampaign);
      if (res.data.lastCampaignResult && !res.data.activeCampaign) setLastCampaignResult(res.data.lastCampaignResult);
      if (res.data.activeSearch && res.data.activeSearch.status === 'running') {
        setIsSearching(true);
        setSearchWord(res.data.activeSearch.query);
      }
      if (res.data.status === 'BOT ONLINE') fetchLabels();
    }).catch(() => setStatus('ERROR'));

    socket.on('status', (s) => {
      setStatus(s);
      if (s === 'DESCONECTADO') {
        setPairingCode(null);
      }
    });
    socket.on('qr', (data) => { 
      setQr(data); 
      setStatus(prev => (prev === 'CÓDIGO GENERADO' || prev === 'CONECTANDO...' || prev === 'BOT ONLINE' ? prev : 'ESPERANDO ESCANEO')); 
    });
    socket.on('pairing_code', (code) => {
      setPairingCode(code);
      setIsRequestingPairing(false);
      setConnectTab('phone');
      setShowQrModal(true);
    });
    socket.on('authenticated', () => {
      setStatus('CONECTANDO...');
      setPairingCode(null);
    });
    socket.on('ready', () => { 
      setStatus('BOT ONLINE'); 
      setQr(null); 
      setPairingCode(null);
      fetchLabels(); 
      setTimeout(() => setShowQrModal(false), 1200);
    });
    socket.on('labels', (data) => setLabels(data || []));
    socket.on('campaign_progress', (data) => {
      setActiveCampaign(data);
      if (data) setLastCampaignResult(null);
    });
    socket.on('campaign_finished', (data) => { 
      setActiveCampaign(null); 
      setLastCampaignResult(data);
      fetchCampaigns();
    });
    
    socket.on('tag_progress', (data) => {
      setTagProgress(data);
      if (data.status === 'finished') {
        alert(`✅ ¡Etiquetado finalizado! Se procesaron ${data.current} contactos.`);
        setTagProgress(null);
      }
    });

    socket.on('search_status', (data) => {
      if (data.status === 'running') {
        setIsSearching(true);
        setSearchProgress({ current: data.current, total: data.total, matches: 0 });
      } else if (data.status === 'finished') {
        setIsSearching(false);
        setSearchProgress(null);
        alert(`🔍 ¡Búsqueda finalizada! Se encontraron ${data.matches} chats con coincidencias.`);
      } else if (data.status === 'cancelled') {
        setIsSearching(false);
        setSearchProgress(null);
        alert('🔍 Búsqueda cancelada.');
      } else if (data.status === 'error') {
        setIsSearching(false);
        setSearchProgress(null);
        alert(`❌ Error en búsqueda: ${data.error}`);
      }
    });

    socket.on('search_progress', (data) => {
      setSearchProgress(data);
    });

    socket.on('search_match', (match) => {
      setSearchResults(prev => {
        if (prev.some(x => x.id === match.id)) return prev;
        return [...prev, match];
      });
    });

    socket.on('bulk_tag_progress', (data) => {
      setBulkTagProgress(data);
      setIsBulkTagging(data.status === 'running');
      if (data.status === 'finished') {
        alert(`🏷️ ¡Etiquetado masivo finalizado! Se procesaron ${data.current} de ${data.total} chats.`);
        setBulkTagProgress(null);
        setIsBulkTagging(false);
        fetchLabels();
      }
    });
    
    fetchCampaigns(); fetchFlows(); fetchVirtualLists();
    return () => { 
      socket.off('status'); 
      socket.off('qr'); 
      socket.off('ready'); 
      socket.off('labels'); 
      socket.off('campaign_progress'); 
      socket.off('campaign_finished'); 
      socket.off('tag_progress'); 
      socket.off('search_status'); 
      socket.off('search_progress'); 
      socket.off('search_match'); 
      socket.off('bulk_tag_progress'); 
      socket.off('pairing_code');
      socket.off('authenticated');
    };
}, [user]);

  // Función de actualización y sincronización de estado de WhatsApp
  const refreshStatus = useCallback(async () => {
    if (!user) return;
    try {
      const res = await axios.get(`${API_URL}/api/whatsapp/status`);
      if (res.data) {
        if (res.data.status) {
          setStatus(prev => {
            if (prev !== res.data.status) {
              if (res.data.status === 'BOT ONLINE') fetchLabels();
              return res.data.status;
            }
            return prev;
          });
        }
        if (res.data.qr !== undefined && res.data.status === 'ESPERANDO ESCANEO') setQr(res.data.qr);
        if (res.data.pairingCode !== undefined && res.data.status === 'CÓDIGO GENERADO') setPairingCode(res.data.pairingCode);
        if (res.data.activeCampaign) {
          setActiveCampaign(res.data.activeCampaign);
        } else if (activeCampaign && !res.data.activeCampaign) {
          setActiveCampaign(null);
          if (res.data.lastCampaignResult) setLastCampaignResult(res.data.lastCampaignResult);
        }
      }
    } catch (e) {
      // Ignorar caídas momentáneas de red
    }
  }, [user, activeCampaign]);

  // Sincronización periódica y Heartbeat continuo (con recuperación inmediata por foco de ventana y reconexión socket)
  useEffect(() => {
    if (!user) return;
    const isHighPriority = showQrModal || 
                          status === 'INICIANDO' || 
                          status === 'GENERANDO CÓDIGO' || 
                          status === 'CONECTANDO...' || 
                          Boolean(activeCampaign);
    const intervalTime = isHighPriority ? 2000 : 5000;

    const interval = setInterval(() => {
      refreshStatus();
    }, intervalTime);

    const onFocus = () => refreshStatus();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') refreshStatus();
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    socket.on('connect', onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
      socket.off('connect', onFocus);
    };
  }, [user, showQrModal, status, activeCampaign, refreshStatus]);

  const getStatusInfo = (st) => {
    switch (st) {
      case 'BOT ONLINE':
        return {
          title: 'BOT EN LÍNEA',
          statusText: 'CONECTADO Y LISTO',
          desc: 'WhatsApp está 100% conectado y sincronizado con tu línea. Listo para enviar campañas.',
          color: 'var(--primary)',
          bg: 'rgba(0, 255, 136, 0.08)',
          border: 'rgba(0, 255, 136, 0.3)',
          dotClass: 'dot-ready'
        };
      case 'INICIANDO':
        return {
          title: 'INICIANDO MOTOR...',
          statusText: 'ABRIENDO CHROMIUM',
          desc: 'Abriendo el navegador y cargando WhatsApp Web en el servidor. Aguardá unos segundos...',
          color: '#00d2ff',
          bg: 'rgba(0, 210, 255, 0.08)',
          border: 'rgba(0, 210, 255, 0.3)',
          dotClass: 'dot-waiting'
        };
      case 'ESPERANDO ESCANEO':
        return {
          title: 'LISTO PARA VINCULAR',
          statusText: 'ESPERANDO ESCANEO QR',
          desc: 'El motor está encendido. Escaneá el código QR con tu celular o cambiá a "Vincular con Teléfono".',
          color: '#ffaa00',
          bg: 'rgba(255, 170, 0, 0.1)',
          border: 'rgba(255, 170, 0, 0.35)',
          dotClass: 'dot-waiting'
        };
      case 'GENERANDO CÓDIGO':
        return {
          title: 'SOLICITANDO CÓDIGO...',
          statusText: 'GENERANDO CÓDIGO DE 8 DÍGITOS',
          desc: 'Solicitando código de vinculación para tu línea a WhatsApp (demora 10-15s)...',
          color: '#a78bfa',
          bg: 'rgba(167, 139, 250, 0.1)',
          border: 'rgba(167, 139, 250, 0.35)',
          dotClass: 'dot-waiting'
        };
      case 'CÓDIGO GENERADO':
        return {
          title: 'CÓDIGO ACTIVO',
          statusText: 'CÓDIGO DE 8 DÍGITOS LISTO',
          desc: 'Ingresá este código en tu WhatsApp > Dispositivos Vinculados > Vincular con teléfono.',
          color: 'var(--primary)',
          bg: 'rgba(0, 255, 136, 0.08)',
          border: 'rgba(0, 255, 136, 0.3)',
          dotClass: 'dot-ready'
        };
      case 'CONECTANDO...':
        return {
          title: 'VINCULANDO SESIÓN...',
          statusText: 'CÓDIGO ACEPTADO EN EL CELULAR',
          desc: 'Sincronizando chats e historial de WhatsApp. Aguardá un instante...',
          color: '#00d2ff',
          bg: 'rgba(0, 210, 255, 0.08)',
          border: 'rgba(0, 210, 255, 0.3)',
          dotClass: 'dot-ready'
        };
      case 'DESCONECTADO':
      default:
        return {
          title: 'BOT DESCONECTADO',
          statusText: 'MOTOR DETENIDO',
          desc: 'El motor está apagado. Hacé clic en "INICIAR BOT" para encenderlo y ver el QR o código.',
          color: 'var(--text-dim)',
          bg: 'rgba(255, 255, 255, 0.03)',
          border: 'var(--glass-border)',
          dotClass: 'dot-offline'
        };
    }
  };

  const statusInfo = getStatusInfo(status);

  const handleStartBot = async () => {
    setIsBotActionLoading(true);
    setStatus('INICIANDO');
    setPairingCode(null);
    setPairingError('');
    setShowQrModal(true);
    try {
      await axios.post(`${API_URL}/api/whatsapp/start`);
      setBotFeedback({ type: 'info', text: '🚀 Motor iniciado. Abriendo navegador y conectando con WhatsApp...' });
      setTimeout(() => setBotFeedback(null), 5000);
    } catch (e) {
      setStatus('DESCONECTADO');
      setBotFeedback({ type: 'error', text: 'Error al iniciar el bot: ' + (e.response?.data?.error || e.message) });
      setTimeout(() => setBotFeedback(null), 6000);
    } finally {
      setIsBotActionLoading(false);
    }
  };

  const handleRestartBot = async () => {
    if (!confirm('¿Deseas reiniciar el motor de WhatsApp? Esto cerrará y volverá a abrir Chromium de forma limpia.')) return;
    setIsBotActionLoading(true);
    setStatus('INICIANDO');
    setQr(null);
    setPairingCode(null);
    setPairingError('');
    setIsRequestingPairing(false);
    setShowQrModal(true);
    try {
      await axios.post(`${API_URL}/api/whatsapp/restart`);
      setBotFeedback({ type: 'info', text: '🔄 Motor reiniciado. Cargando nueva sesión limpia...' });
      setTimeout(() => setBotFeedback(null), 5000);
    } catch (e) {
      setStatus('DESCONECTADO');
      setBotFeedback({ type: 'error', text: 'Error al reiniciar el bot: ' + (e.response?.data?.error || e.message) });
      setTimeout(() => setBotFeedback(null), 6000);
    } finally {
      setIsBotActionLoading(false);
    }
  };

  const handleStopBot = async () => {
    if (!confirm('¿Deseas detener el bot de WhatsApp? El proceso del navegador se cerrará completamente.')) return;
    setIsBotActionLoading(true);
    try {
      await axios.post(`${API_URL}/api/whatsapp/stop`);
      setStatus('DESCONECTADO');
      setQr(null);
      setPairingCode(null);
      setPairingError('');
      setIsRequestingPairing(false);
      setBotFeedback({ type: 'success', text: '⏹️ El bot fue detenido correctamente y el navegador está apagado.' });
      setTimeout(() => setBotFeedback(null), 5000);
    } catch (e) {
      setBotFeedback({ type: 'error', text: 'Error al detener el bot: ' + (e.response?.data?.error || e.message) });
      setTimeout(() => setBotFeedback(null), 6000);
    } finally {
      setIsBotActionLoading(false);
    }
  };

  const handleRequestPairingCode = async (e, forceNew = false) => {
    if (e) e.preventDefault();
    if (isRequestingPairing) return;
    if (!phoneToPair.trim()) {
      setPairingError('Por favor ingresá tu número de WhatsApp.');
      return;
    }
    setIsRequestingPairing(true);
    setPairingError('');
    try {
      const res = await axios.post(`${API_URL}/api/whatsapp/pair-phone`, { 
        phoneNumber: phoneToPair,
        forceNew 
      });
      if (res.data && res.data.code) {
        setPairingCode(res.data.code);
        setBotFeedback({ type: 'success', text: `📲 Código generado: ${res.data.code}` });
        setTimeout(() => setBotFeedback(null), 6000);
      } else if (res.data && res.data.aborted) {
        setPairingCode(null);
        setBotFeedback({ type: 'info', text: 'ℹ️ Solicitud de código cancelada.' });
        setTimeout(() => setBotFeedback(null), 4000);
      }
    } catch (err) {
      setPairingError(err.response?.data?.error || err.message || 'Error al solicitar código.');
    } finally {
      setIsRequestingPairing(false);
    }
  };

  const handleCopyCode = (code) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const renderConnectionBody = () => {
    if (status === 'BOT ONLINE') {
      return (
        <div className="success-badge" style={{ padding: '1.5rem', margin: '1rem 0', textAlign: 'center' }}>
          <Icon name="check" size={40} color="var(--primary)" style={{ margin: '0 auto 0.5rem' }} />
          <div style={{ fontSize: '1.05rem', fontWeight: 800 }}>¡WhatsApp Conectado!</div>
          <div style={{ fontSize: '0.8rem', opacity: 0.8, marginTop: '4px' }}>El bot está en línea y sincronizado con tu teléfono.</div>
        </div>
      );
    }

    if (status === 'CONECTANDO...') {
      return (
        <div className="success-badge" style={{ padding: '1.5rem', margin: '1rem 0', textAlign: 'center' }}>
          <Icon name="refresh" size={40} color="var(--primary)" className="spin-animation" style={{ margin: '0 auto 0.5rem' }} />
          <div style={{ fontSize: '1.05rem', fontWeight: 800 }}>¡Código ingresado en tu celular!</div>
          <div style={{ fontSize: '0.8rem', opacity: 0.8, marginTop: '4px' }}>Vinculando WhatsApp Web y cargando chats. Aguardá unos segundos...</div>
        </div>
      );
    }

    return (
      <div>
        <div className="connect-mode-switch">
          <button 
            type="button"
            className={`connect-mode-btn ${connectTab === 'qr' ? 'active' : ''}`}
            onClick={() => {
              setConnectTab('qr');
              if (!qr && status !== 'BOT ONLINE') {
                axios.post(`${API_URL}/api/whatsapp/start`).catch(() => {});
              }
            }}
          >
            <Icon name="qr" size={16} /> Escanear QR
          </button>
          <button 
            type="button"
            className={`connect-mode-btn ${connectTab === 'phone' ? 'active' : ''}`}
            onClick={() => setConnectTab('phone')}
          >
            <Icon name="phone" size={16} /> Vincular con Teléfono
          </button>
        </div>

        {connectTab === 'qr' ? (
          qr ? (
            <div>
              <div className="qr-container">
                <QRCode 
                  value={qr} 
                  size={240} 
                  style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                  viewBox={`0 0 256 256`}
                />
              </div>
              <div className="qr-step-box">
                <div><b>1.</b> Abrí <b>WhatsApp</b> en tu celular</div>
                <div><b>2.</b> Tocá <b>Menú ⋮</b> (Android) o <b>Configuración ⚙️</b> (iPhone)</div>
                <div><b>3.</b> Entrá en <b>Dispositivos vinculados</b> y elegí <b>Vincular un dispositivo</b></div>
                <div><b>4.</b> Apuntá la cámara a este código QR</div>
              </div>
              <div style={{ marginTop: '0.75rem', textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', opacity: 0.65 }}>
                  ¿Tu celular dice <i>"no está disponible"</i>? Tocá la pestaña <b>"Vincular con Teléfono"</b> arriba.
                </span>
              </div>
            </div>
          ) : status === 'INICIANDO' ? (
            <div style={{ padding: '2.5rem 1.25rem', background: 'rgba(0, 210, 255, 0.04)', borderRadius: '16px', border: '1px dashed rgba(0, 210, 255, 0.3)', margin: '1rem 0', textAlign: 'center' }}>
              <Icon name="refresh" size={36} color="#00d2ff" className="spin-animation" style={{ margin: '0 auto 0.75rem' }} />
              <div style={{ fontWeight: 800, fontSize: '1rem', color: '#00d2ff', marginBottom: '6px' }}>Iniciando Motor de WhatsApp...</div>
              <p style={{ opacity: 0.85, fontSize: '0.82rem', maxWidth: '340px', margin: '0 auto', color: '#fff', lineHeight: 1.4 }}>
                Abriendo Chromium y conectando con WhatsApp Web. El código QR aparecerá automáticamente en 5 a 10 segundos.
              </p>
            </div>
          ) : (
            <div style={{ padding: '2.5rem 1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px dashed var(--glass-border)', margin: '1rem 0', textAlign: 'center' }}>
              <Icon name="power" size={32} color="var(--text-dim)" style={{ margin: '0 auto 0.75rem', opacity: 0.6 }} />
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#fff', marginBottom: '6px' }}>Motor de WhatsApp Detenido</div>
              <p style={{ opacity: 0.7, fontSize: '0.82rem', marginBottom: '1.25rem', maxWidth: '320px', margin: '0 auto 1.25rem' }}>
                Hacé clic en el botón para encender el motor y generar el código QR de vinculación.
              </p>
              <button 
                type="button"
                className="btn btn-primary" 
                style={{ width: '100%', fontWeight: 800, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '0.85rem' }}
                onClick={handleStartBot}
                disabled={isBotActionLoading}
              >
                <Icon name="play" size={16} color="#000" />
                ENCENDER BOT Y GENERAR QR
              </button>
            </div>
          )
        ) : (
          (pairingCode || isRequestingPairing) ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-dim)', marginBottom: '0.25rem' }}>
                Código de vinculación para: <b style={{ color: '#fff' }}>{phoneToPair}</b>
              </div>

              <div className="pairing-code-box">
                <div className="pairing-code-digits">
                  {isRequestingPairing ? (
                    <span style={{ fontSize: '1.05rem', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <Icon name="refresh" size={20} className="spin-animation" /> GENERANDO NUEVO CÓDIGO...
                    </span>
                  ) : (
                    pairingCode && (pairingCode.length === 8 
                      ? `${pairingCode.slice(0, 4)} - ${pairingCode.slice(4)}` 
                      : pairingCode)
                  )}
                </div>
                <button 
                  type="button"
                  className="btn" 
                  onClick={() => handleCopyCode(pairingCode)}
                  disabled={isRequestingPairing || !pairingCode}
                  style={{ 
                    marginTop: '0.9rem', 
                    background: copiedCode ? 'var(--primary)' : 'rgba(255,255,255,0.08)', 
                    color: copiedCode ? '#000' : '#fff', 
                    fontWeight: 700, 
                    fontSize: '0.82rem' 
                  }}
                >
                  <Icon name={copiedCode ? "check" : "copy"} size={14} /> {copiedCode ? '¡CÓDIGO COPIADO!' : 'COPIAR CÓDIGO'}
                </button>
              </div>

              <div className="qr-step-box">
                <div style={{ fontWeight: 800, color: 'var(--primary)', marginBottom: '6px' }}>📲 ¿Cómo ingresar el código en tu celular?</div>
                <div><b>1.</b> Abrí <b>WhatsApp</b> en tu celular</div>
                <div><b>2.</b> Tocá <b>Menú ⋮</b> o <b>Configuración ⚙️</b> &gt; <b>Dispositivos vinculados</b></div>
                <div><b>3.</b> Tocá <b>Vincular un dispositivo</b></div>
                <div><b>4.</b> Abajo del recuadro de la cámara, tocá <b>"¿Vincular con el número de teléfono?"</b></div>
                <div><b>5.</b> Ingresá este código de 8 dígitos en la pantalla de tu celular</div>
              </div>

              {pairingError && (
                <div style={{ color: '#ff4d4f', fontSize: '0.8rem', marginTop: '0.75rem', textAlign: 'center', background: 'rgba(255, 77, 79, 0.1)', padding: '0.5rem', borderRadius: '8px' }}>
                  {pairingError}
                </div>
              )}

              <div style={{ display: 'flex', gap: '8px', marginTop: '1rem' }}>
                <button 
                  type="button"
                  className="btn" 
                  style={{ flex: 1, background: 'rgba(255,255,255,0.05)', fontSize: '0.8rem' }}
                  onClick={() => { 
                    setPairingCode(null); 
                    setIsRequestingPairing(false);
                    setPairingError('');
                    axios.post(`${API_URL}/api/whatsapp/cancel-pair-phone`).catch(() => {});
                  }}
                >
                  Cambiar número
                </button>
                <button 
                  type="button"
                  className="btn btn-primary" 
                  style={{ flex: 1, fontSize: '0.8rem' }}
                  onClick={() => handleRequestPairingCode(null, true)}
                  disabled={isRequestingPairing}
                >
                  {isRequestingPairing ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <Icon name="refresh" size={14} className="spin-animation" /> Generando...
                    </span>
                  ) : (
                    'Re-generar código'
                  )}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRequestPairingCode} style={{ textAlign: 'left', marginTop: '0.5rem' }}>
              <div style={{ padding: '0.85rem 1rem', background: 'rgba(0, 255, 136, 0.05)', border: '1px solid rgba(0, 255, 136, 0.15)', borderRadius: '12px', marginBottom: '1.25rem' }}>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Icon name="phone" size={16} /> Vinculación directa sin escanear QR
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: '4px', lineHeight: 1.4 }}>
                  Ideal si tu teléfono dice <i>"no está disponible"</i> al escanear. Ingresá el número y WhatsApp te dará un código de 8 caracteres para vincular.
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: '6px', color: '#fff' }}>
                  Número de WhatsApp a vincular:
                </label>
                <input 
                  type="tel"
                  className="styled-input"
                  placeholder="Ej: 11 2345 6789 o 5491123456789"
                  value={phoneToPair}
                  onChange={e => setPhoneToPair(e.target.value)}
                  disabled={isRequestingPairing}
                  style={{ width: '100%', fontSize: '1rem', padding: '0.75rem 1rem', letterSpacing: '0.5px' }}
                />
                <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', display: 'block', marginTop: '5px' }}>
                  🇦🇷 Para Argentina podés escribirlo simple (ej: 1123456789, sin 0 ni 15).
                </span>
              </div>

              {pairingError && (
                <div style={{ background: 'rgba(255, 183, 77, 0.12)', color: '#ffb74d', padding: '12px 14px', borderRadius: '10px', fontSize: '0.82rem', marginBottom: '1rem', border: '1px solid rgba(255, 183, 77, 0.3)', lineHeight: 1.4 }}>
                  <div style={{ fontWeight: 600 }}>⚠️ {pairingError}</div>
                  <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255, 183, 77, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ fontSize: '0.76rem', color: '#fff', opacity: 0.85 }}>¿No querés esperar? Podés escanear el QR ahora mismo:</span>
                    <button 
                      type="button" 
                      onClick={() => {
                        setConnectTab('qr');
                        handleStartBot();
                      }}
                      style={{ background: 'var(--primary)', border: 'none', color: '#000', borderRadius: '6px', padding: '6px 14px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Icon name="qr" size={14} color="#000" /> Vincular con QR ahora (Sin esperar)
                    </button>
                  </div>
                </div>
              )}

              <button 
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.85rem', fontWeight: 800, fontSize: '0.88rem' }}
                disabled={isRequestingPairing}
              >
                {isRequestingPairing ? (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <Icon name="refresh" size={16} className="spin-animation" /> GENERANDO CÓDIGO (AGUARDA 10-15s)...
                  </span>
                ) : status === 'DESCONECTADO' ? (
                  'ENCENDER BOT Y GENERAR CÓDIGO'
                ) : (
                  'GENERAR CÓDIGO DE 8 DÍGITOS'
                )}
              </button>
            </form>
          )
        )}
      </div>
    );
  };

  const fetchLabels = async (sync = false) => { 
    try { 
      if (sync) setIsSyncingLabels(true);
      const res = await axios.get(`${API_URL}/api/labels${sync ? '?sync=true' : ''}`); 
      setLabels(res.data || []); 
    } catch (e) {
      console.error(e);
    } finally {
      if (sync) setIsSyncingLabels(false);
    }
  };
  const fetchVirtualLists = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/virtual-lists`);
      setVirtualLists(res.data || []);
    } catch (e) {}
  };
  const fetchCampaigns = async () => { try { const res = await axios.get(`${API_URL}/api/campaigns`); setCampaigns(res.data || []); } catch (e) {} };
  const fetchFlows = async () => { try { const res = await axios.get(`${API_URL}/api/flows`); setSavedFlows(res.data || []); } catch (e) {} };

  const startCampaign = async () => {
    // 1. Verificación en tiempo real contra el servidor antes de proceder
    try {
      const statusRes = await axios.get(`${API_URL}/api/whatsapp/status`);
      if (statusRes.data && statusRes.data.status !== 'BOT ONLINE') {
        setStatus(statusRes.data.status);
        return alert(`El bot de WhatsApp no está conectado (Estado actual: ${statusRes.data.status}). Verificá que esté "BOT EN LÍNEA" antes de lanzar.`);
      }
    } catch (err) {
      return alert('No se pudo verificar la conexión con el bot. Por favor recargá la página.');
    }

    if (selectedLabels.length === 0 && selectedVirtualLists.length === 0) return alert('Seleccioná al menos una etiqueta nativa o una lista virtual');
    
    setIsLaunchingCampaign(true);
    setLastCampaignResult(null);
    try {
      const pSteps = prepareSteps(flowSteps); // Variantes directas al motor
      const flowRes = await axios.post(`${API_URL}/api/flows`, { name: `Camp. ${new Date().toLocaleTimeString()}`, steps: pSteps });
      const campRes = await axios.post(`${API_URL}/api/campaigns`, { 
        flowId: flowRes.data.id, 
        labelIds: selectedLabels, 
        virtualListIds: selectedVirtualLists, 
        config 
      });
      if (campRes.data && campRes.data.activeCampaign) {
        setActiveCampaign(campRes.data.activeCampaign);
      }
      setBotFeedback({ 
        type: 'success', 
        text: `🚀 ¡Campaña iniciada con éxito! Enviando a ${campRes.data?.contactCount || ''} contactos en tiempo real.` 
      });
      setTimeout(() => setBotFeedback(null), 6000);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { 
      const errMsg = e.response?.data?.error || e.message;
      alert("Error al lanzar: " + errMsg); 
    } finally {
      setIsLaunchingCampaign(false);
    }
  };

  const handleFileUpload = async (stepId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await axios.post(`${API_URL}/api/upload`, formData);
      setFlowSteps(flowSteps.map(s => s.id === stepId ? { ...s, mediaPath: res.data.url, mediaName: file.name } : s));
    } catch (e) { alert("Error al subir archivo"); }
  };

  return (
    <div className="app-wrapper">
      {/* Navegación (Sidebar en PC / Barra Inferior Fija en Celular) */}
      <nav className="nav-sidebar">
        <div className="nav-item active nav-logo-desktop" style={{ marginBottom: '1.5rem' }}><Icon name="zap" size={26} /></div>
        <div className={`nav-item ${activeTab === 'builder' ? 'active' : ''}`} onClick={() => setActiveTab('builder')} title="Constructor de Campañas"><Icon name="home" /></div>
        <div className={`nav-item ${activeTab === 'connection' ? 'active' : ''}`} onClick={() => { setActiveTab('connection'); setShowQrModal(true); }} title="Conexión WhatsApp">
          <Icon name="connection" />
          {qr && <div className="nav-badge" />}
        </div>
        <div className={`nav-item ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')} title="Historial"><Icon name="history" /></div>
        <div className={`nav-item ${activeTab === 'smart-tag' ? 'active' : ''}`} onClick={() => setActiveTab('smart-tag')} title="Smart Tagging"><Icon name="user" /></div>
        <div className={`nav-item ${activeTab === 'vcf-import' ? 'active' : ''}`} onClick={() => setActiveTab('vcf-import')} title="Importador VCF/CSV"><Icon name="clip" /></div>
        <div className={`nav-item ${activeTab === 'smart-search' ? 'active' : ''}`} onClick={() => setActiveTab('smart-search')} title="Buscador Mensajes"><Icon name="search" /></div>
        <div className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')} title="Configuración"><Icon name="settings" /></div>
      </nav>

      <div className="main-layout">
        <header className="top-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap', flex: 1 }}>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>NatohReMKT</h1>
            
            {/* Indicador de Estado / Botón rápido de QR */}
            <div 
              className={`status-pill ${status === 'BOT ONLINE' ? 'status-online' : (status === 'ESPERANDO ESCANEO' || qr || pairingCode) ? 'status-qr' : 'status-offline'}`}
              onClick={() => setShowQrModal(true)}
              title="Tocar para ver panel de control y estado de WhatsApp"
              style={{ cursor: 'pointer' }}
            >
              <div className={`dot ${statusInfo.dotClass}`} />
              <span>{statusInfo.title}</span>
            </div>

            {/* BOTÓN MANUAL DE CONTROL DEL BOT */}
            {status === 'DESCONECTADO' ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleStartBot}
                disabled={isBotActionLoading}
                style={{
                  padding: '6px 14px',
                  fontSize: '0.78rem',
                  fontWeight: 900,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 0 15px rgba(0, 255, 136, 0.35)',
                  letterSpacing: '0.4px'
                }}
              >
                {isBotActionLoading ? (
                  <>
                    <Icon name="refresh" size={14} className="spin-animation" color="#000" />
                    <span>INICIANDO...</span>
                  </>
                ) : (
                  <>
                    <Icon name="play" size={14} color="#000" />
                    <span>INICIAR BOT</span>
                  </>
                )}
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  className="btn"
                  onClick={handleRestartBot}
                  disabled={isBotActionLoading || status === 'INICIANDO' || isRequestingPairing}
                  title="Reiniciar navegador y destrabar procesos"
                  style={{
                    padding: '6px 12px',
                    fontSize: '0.75rem',
                    background: 'rgba(255, 255, 255, 0.06)',
                    color: '#fff',
                    border: '1px solid var(--glass-border)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  <Icon name="refresh" size={13} className={isBotActionLoading ? 'spin-animation' : ''} />
                  <span>Reiniciar</span>
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={handleStopBot}
                  disabled={isBotActionLoading}
                  title="Detener y apagar el navegador"
                  style={{
                    padding: '6px 12px',
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    background: 'rgba(255, 68, 68, 0.15)',
                    color: '#ff4d4f',
                    border: '1px solid rgba(255, 68, 68, 0.3)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  <Icon name="stop" size={12} color="#ff4d4f" />
                  <span>{isBotActionLoading ? 'Deteniendo...' : 'Detener'}</span>
                </button>
              </div>
            )}

            {activeCampaign && (
              <div 
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(0, 255, 136, 0.15)',
                  border: '1px solid var(--primary)',
                  color: 'var(--primary)',
                  padding: '4px 10px',
                  borderRadius: '20px',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  boxShadow: '0 0 10px rgba(0, 255, 136, 0.3)'
                }}
              >
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)', boxShadow: '0 0 8px var(--primary)' }} />
                <span>ENVIANDO EN TIEMPO REAL: {activeCampaign.sentCount} / {activeCampaign.total}</span>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {status === 'BOT ONLINE' && (
              <button 
                className="btn" 
                onClick={() => fetchLabels(true)} 
                disabled={isSyncingLabels}
                style={{ background: 'var(--glass)', color: '#fff', padding: '6px 12px', minHeight: '34px', fontSize: '0.78rem', opacity: isSyncingLabels ? 0.7 : 1 }}
              >
                <Icon 
                  name="refresh" 
                  size={14} 
                  className={isSyncingLabels ? "spin-animation" : ""}
                /> 
                <span>{isSyncingLabels ? 'Sincronizando...' : 'Sincronizar'}</span>
              </button>
            )}
          </div>
        </header>

        {/* PANEL / HUD EN TIEMPO REAL DE CAMPAÑA ACTIVA */}
        {activeCampaign && (
          <div 
            style={{
              background: 'linear-gradient(90deg, rgba(0, 25, 15, 0.98), rgba(5, 35, 20, 0.98))',
              borderBottom: '2px solid var(--primary)',
              padding: '12px 24px',
              boxShadow: '0 4px 25px rgba(0, 255, 136, 0.25)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '6px', 
                  background: 'rgba(0, 255, 136, 0.25)', 
                  color: 'var(--primary)', 
                  padding: '3px 10px', 
                  borderRadius: '20px', 
                  fontSize: '0.72rem', 
                  fontWeight: 900,
                  boxShadow: '0 0 10px rgba(0, 255, 136, 0.35)',
                  letterSpacing: '0.5px'
                }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)', display: 'inline-block', boxShadow: '0 0 8px var(--primary)' }} />
                  EN VIVO
                </span>
                <span style={{ fontWeight: 800, fontSize: '0.92rem', color: '#fff' }}>
                  🚀 Campaña: <b style={{ color: 'var(--primary)' }}>{activeCampaign.flowName || 'Remarketing'}</b> {activeCampaign.labelName ? `(${activeCampaign.labelName})` : ''}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>
                  ⚡ Enviados: <b style={{ color: 'var(--primary)', fontSize: '1rem' }}>{activeCampaign.sentCount}</b> de <b>{activeCampaign.total}</b>
                  {activeCampaign.total > 0 && ` (${Math.min(100, Math.round(((activeCampaign.sentCount + (activeCampaign.skippedCount || 0)) / activeCampaign.total) * 100))}%)`}
                </span>
                {activeCampaign.skippedCount > 0 && (
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#ffa726', background: 'rgba(255, 167, 38, 0.15)', border: '1px solid rgba(255, 167, 38, 0.3)', padding: '2px 8px', borderRadius: '6px' }}>
                    ⏭️ {activeCampaign.skippedCount} excluidos
                  </span>
                )}
                {activeCampaign.errorCount > 0 && (
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#ff5252', background: 'rgba(255, 82, 82, 0.15)', border: '1px solid rgba(255, 82, 82, 0.3)', padding: '2px 8px', borderRadius: '6px' }}>
                    ⚠️ {activeCampaign.errorCount} fallos
                  </span>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm('¿Seguro que deseas detener la campaña activa? No se enviarán más mensajes.')) {
                      try {
                        await axios.post(`${API_URL}/api/campaigns/stop`);
                      } catch (e) {}
                      setActiveCampaign(null);
                    }
                  }}
                  style={{
                    background: '#ff4444',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '5px 14px',
                    fontWeight: 900,
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                    boxShadow: '0 0 12px rgba(255, 68, 68, 0.45)',
                    letterSpacing: '0.5px'
                  }}
                >
                  ⏹️ DETENER CAMPAÑA
                </button>
              </div>
            </div>

            {/* Sub-barra de acción en tiempo real */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'rgba(255,255,255,0.9)', flexWrap: 'wrap', gap: '6px' }}>
              <div>
                <span style={{ opacity: 0.7 }}>Estado actual: </span>
                <b style={{ color: '#00ffd0' }}>{activeCampaign.currentAction || 'Procesando envíos...'}</b>
              </div>
              {activeCampaign.currentContact && (
                <div style={{ fontSize: '0.78rem', background: 'rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: '4px' }}>
                  Destinatario actual: <b style={{ color: '#fff' }}>{activeCampaign.currentContact}</b>
                </div>
              )}
            </div>

            {/* Barra de progreso gruesa y brillante */}
            <div style={{ height: '7px', background: 'rgba(255,255,255,0.08)', borderRadius: '10px', overflow: 'hidden' }}>
              <div 
                style={{ 
                  width: `${Math.min(100, Math.max(3, (((activeCampaign.sentCount + (activeCampaign.skippedCount || 0)) / (activeCampaign.total || 1)) * 100))).toFixed(1)}%`, 
                  height: '100%', 
                  background: 'linear-gradient(90deg, #00ff88, #00d4ff)', 
                  boxShadow: '0 0 12px var(--primary)',
                  transition: 'width 0.4s ease'
                }} 
              />
            </div>
          </div>
        )}

        {/* Resumen persistente de Última Campaña Finalizada */}
        {lastCampaignResult && !activeCampaign && (
          <div
            style={{
              background: lastCampaignResult.status === 'completed' ? 'rgba(0, 255, 136, 0.12)' : 'rgba(255, 68, 68, 0.12)',
              borderBottom: `2px solid ${lastCampaignResult.status === 'completed' ? 'var(--primary)' : '#ff4444'}`,
              padding: '10px 24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '0.82rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '1.2rem' }}>{lastCampaignResult.status === 'completed' ? '🎉' : '⏹️'}</span>
              <span>
                <b>{lastCampaignResult.status === 'completed' ? '¡Campaña Finalizada!' : 'Campaña Detenida:'}</b> Se enviaron <b>{lastCampaignResult.sentCount}</b> de <b>{lastCampaignResult.total}</b> mensajes exitosamente
                {lastCampaignResult.skippedCount > 0 && ` (${lastCampaignResult.skippedCount} excluidos por filtro anti-spam)`}
                {lastCampaignResult.errorCount > 0 && ` (${lastCampaignResult.errorCount} con error)`}.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLastCampaignResult(null)}
              style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', opacity: 0.7, fontSize: '0.8rem', padding: '2px 8px', textDecoration: 'underline' }}
            >
              Cerrar
            </button>
          </div>
        )}

        {/* Notificación reactiva de acciones del bot */}
        {botFeedback && (
          <div 
            style={{
              background: botFeedback.type === 'success' ? '#00e676' : botFeedback.type === 'error' ? '#ff4d4f' : '#00b0ff',
              color: '#000',
              fontWeight: 800,
              fontSize: '0.82rem',
              padding: '9px 16px',
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
              letterSpacing: '0.3px'
            }}
          >
            <span>{botFeedback.text}</span>
          </div>
        )}

        {/* Banner flotante de vinculación cuando el modal está cerrado */}
        {(qr || pairingCode) && !showQrModal && (
          <div 
            onClick={() => setShowQrModal(true)}
            style={{
              background: '#ffaa00',
              color: '#000',
              fontWeight: 800,
              fontSize: '0.8rem',
              padding: '8px 16px',
              textAlign: 'center',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <Icon name="connection" size={16} color="#000" />
            <span>⚠️ VINCULACIÓN LISTA: TOCÁ ACÁ PARA VINCULAR TU WHATSAPP (QR O TELÉFONO)</span>
          </div>
        )}

        {/* MODAL RESPONSIVO DE CONEXIÓN */}
        {showQrModal && (
          <div className="qr-modal-backdrop" onClick={() => setShowQrModal(false)}>
            <div className="qr-modal-card" onClick={e => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Icon name="connection" size={22} color={status === 'BOT ONLINE' ? 'var(--primary)' : '#ffaa00'} />
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Conexión WhatsApp</h3>
                </div>
                <button 
                  onClick={() => setShowQrModal(false)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', padding: '4px' }}
                >
                  <Icon name="x" size={20} />
                </button>
              </div>

              {/* PANEL DE CONTROL Y ESTADO EN VIVO DEL MOTOR */}
              <div style={{
                background: statusInfo.bg,
                border: `1px solid ${statusInfo.border}`,
                borderRadius: '14px',
                padding: '0.9rem 1.1rem',
                marginBottom: '1.25rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div className={`dot ${statusInfo.dotClass}`} style={{ width: '10px', height: '10px' }} />
                    <span style={{ fontWeight: 800, fontSize: '0.88rem', color: statusInfo.color, letterSpacing: '0.3px' }}>
                      {statusInfo.title}
                    </span>
                    <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '12px', background: 'rgba(255,255,255,0.06)', color: '#fff', opacity: 0.85 }}>
                      {statusInfo.statusText}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {status === 'DESCONECTADO' ? (
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleStartBot}
                        disabled={isBotActionLoading}
                        style={{ padding: '6px 14px', fontSize: '0.78rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                      >
                        <Icon name="play" size={13} color="#000" />
                        <span>INICIAR BOT</span>
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="btn"
                          onClick={handleRestartBot}
                          disabled={isBotActionLoading || status === 'INICIANDO'}
                          style={{ padding: '5px 10px', fontSize: '0.75rem', background: 'rgba(255,255,255,0.08)', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                          title="Cerrar y abrir Chromium limpiamente"
                        >
                          <Icon name="refresh" size={12} className={isBotActionLoading ? 'spin-animation' : ''} />
                          <span>Reiniciar</span>
                        </button>
                        <button
                          type="button"
                          className="btn"
                          onClick={handleStopBot}
                          disabled={isBotActionLoading}
                          style={{ padding: '5px 12px', fontSize: '0.75rem', fontWeight: 800, background: 'rgba(255, 68, 68, 0.15)', color: '#ff4d4f', border: '1px solid rgba(255,68,68,0.3)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                          title="Detener y apagar el navegador"
                        >
                          <Icon name="stop" size={12} color="#ff4d4f" />
                          <span>{isBotActionLoading ? 'Deteniendo...' : 'Detener'}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <div style={{ fontSize: '0.78rem', opacity: 0.85, marginTop: '6px', lineHeight: 1.4, color: '#fff' }}>
                  {statusInfo.desc}
                </div>

                {botFeedback && (
                  <div style={{
                    marginTop: '10px',
                    padding: '8px 12px',
                    borderRadius: '10px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    background: botFeedback.type === 'success' ? 'rgba(0, 255, 136, 0.15)' : botFeedback.type === 'error' ? 'rgba(255, 68, 68, 0.15)' : 'rgba(0, 210, 255, 0.15)',
                    color: botFeedback.type === 'success' ? 'var(--primary)' : botFeedback.type === 'error' ? '#ff4d4f' : '#00d2ff',
                    border: `1px solid ${botFeedback.type === 'success' ? 'rgba(0, 255, 136, 0.3)' : botFeedback.type === 'error' ? 'rgba(255, 68, 68, 0.3)' : 'rgba(0, 210, 255, 0.3)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <span>{botFeedback.text}</span>
                  </div>
                )}
              </div>

              {renderConnectionBody()}

              <div style={{ display: 'flex', gap: '8px', marginTop: '1.25rem', flexWrap: 'wrap' }}>
                {connectTab === 'qr' && qr && (
                  <button 
                    className="btn" 
                    style={{ flex: 1, minWidth: '120px', background: 'rgba(255,255,255,0.05)', fontSize: '0.8rem' }}
                    onClick={() => axios.post(`${API_URL}/api/whatsapp/start`)}
                  >
                    <Icon name="refresh" size={14} /> Regenerar QR
                  </button>
                )}
                {status === 'BOT ONLINE' && (
                  <button 
                    className="btn" 
                    style={{ flex: 1, minWidth: '120px', background: 'rgba(255,68,68,0.1)', color: '#ff4444', border: '1px solid rgba(255,68,68,0.2)', fontSize: '0.8rem' }}
                    onClick={() => {
                      if (confirm('¿Cerrar sesión de WhatsApp y desvincular el bot?')) {
                        axios.post(`${API_URL}/api/whatsapp/logout`).then(() => window.location.reload());
                      }
                    }}
                  >
                    Desvincular WhatsApp
                  </button>
                )}
                <button 
                  className="btn" 
                  style={{ flex: 1, minWidth: '80px', background: 'var(--glass)', color: 'var(--text-dim)', fontSize: '0.8rem' }}
                  onClick={() => setShowQrModal(false)}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="content-body">
          {activeTab === 'builder' && (
            <div>
              {/* Selector Móvil de Sub-Pestañas en Builder */}
              <div className="mobile-builder-nav">
                <button 
                  className={`mobile-tab-btn ${mobileBuilderTab === 'flow' ? 'active' : ''}`}
                  onClick={() => setMobileBuilderTab('flow')}
                >
                  📝 Mensajes ({flowSteps.length})
                </button>
                <button 
                  className={`mobile-tab-btn ${mobileBuilderTab === 'audience' ? 'active' : ''}`}
                  onClick={() => setMobileBuilderTab('audience')}
                >
                  👥 Destinatarios ({selectedLabels.length + selectedVirtualLists.length})
                </button>
              </div>

              <div className="builder-layout">
                <aside className={`sub-sidebar ${mobileBuilderTab !== 'audience' ? 'mobile-hidden' : ''}`}>
                  <h3 className="section-title">Flujos Guardados</h3>
                  {savedFlows.map(f => (
                    <div key={f.id} className="label-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                       <span onClick={() => { setFlowSteps(normalizeSteps(JSON.parse(f.steps))); setMobileBuilderTab('flow'); }} style={{ cursor: 'pointer', flex: 1 }}>{f.name}</span>
                       {user.role === 'admin' && <Icon name="trash" size={12} onClick={() => { if(confirm("¿Borrar?")) axios.delete(`${API_URL}/api/flows/${f.id}`).then(fetchFlows) }} style={{ opacity: 0.3 }} />}
                    </div>
                  ))}
                  <h3 className="section-title" style={{ marginTop: '2rem' }}>Etiquetas WA</h3>
                  {labels.map(l => (
                    <div key={l.id} className={`label-item ${selectedLabels.includes(l.id) ? 'active' : ''}`} onClick={() => setSelectedLabels(selectedLabels.includes(l.id) ? selectedLabels.filter(x => x !== l.id) : [...selectedLabels, l.id])}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                        <span>{l.name}</span>
                        <span style={{ fontSize: '0.65rem', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px', opacity: 0.6 }}>{l.memberCount || 0}</span>
                      </div>
                    </div>
                  ))}

                  <h3 className="section-title" style={{ marginTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Listas Virtuales</span>
                    <button className="btn" style={{ fontSize: '0.65rem', padding: '2px 6px', minHeight: 'auto', background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', cursor: 'pointer' }} onClick={async () => {
                      const name = prompt("Nombre de la nueva lista virtual:");
                      if (!name) return;
                      try {
                        await axios.post(`${API_URL}/api/virtual-lists`, { name });
                        fetchVirtualLists();
                      } catch (e) {
                        alert("Error al crear lista virtual");
                      }
                    }}>
                      + NUEVA
                    </button>
                  </h3>
                  {virtualLists.map(vl => (
                    <div key={vl.id} className={`label-item ${selectedVirtualLists.includes(vl.id) ? 'active' : ''}`} style={{ borderColor: vl.color || 'var(--primary)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                        <span onClick={() => setSelectedVirtualLists(selectedVirtualLists.includes(vl.id) ? selectedVirtualLists.filter(x => x !== vl.id) : [...selectedVirtualLists, vl.id])} style={{ flex: 1, cursor: 'pointer' }}>
                          📁 {vl.name}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '0.65rem', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px', opacity: 0.6 }}>{vl.memberCount || 0}</span>
                          {user.role === 'admin' && (
                            <Icon name="trash" size={12} onClick={async (e) => {
                              e.stopPropagation();
                              if (confirm(`¿Borrar la lista virtual "${vl.name}"?`)) {
                                try {
                                  await axios.delete(`${API_URL}/api/virtual-lists/${vl.id}`);
                                  setSelectedVirtualLists(selectedVirtualLists.filter(x => x !== vl.id));
                                  fetchVirtualLists();
                                } catch(e) {
                                  alert("Error al borrar lista virtual");
                                }
                              }
                            }} style={{ opacity: 0.3, cursor: 'pointer' }} />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </aside>

                <main className={`workspace ${mobileBuilderTab !== 'flow' ? 'mobile-hidden' : ''}`}>
                  {/* Recordatorio táctil en Celular */}
                  <div 
                    onClick={() => setMobileBuilderTab('audience')}
                    className="mobile-builder-nav"
                    style={{ background: 'rgba(0,255,136,0.06)', border: '1px solid rgba(0,255,136,0.2)', padding: '10px 14px', borderRadius: '12px', marginBottom: '1rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <span style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>
                      👥 Destinatarios: <b>{selectedLabels.length} etiquetas</b>, <b>{selectedVirtualLists.length} listas</b>
                    </span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)' }}>Cambiar ›</span>
                  </div>

                  {/* Cálculo en Vivo de Audiencia y Exclusiones Anti-Spam */}
                  {(selectedLabels.length > 0 || selectedVirtualLists.length > 0) && (
                    <div className="glass-card" style={{ marginBottom: '1rem', background: 'rgba(0, 255, 136, 0.03)', border: '1px solid rgba(0, 255, 136, 0.2)', padding: '12px 16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Icon name="user" size={16} color="var(--primary)" />
                          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>Audiencia Calculada:</span>
                        </div>
                        {isCalculatingAudience ? (
                          <span style={{ fontSize: '0.75rem', opacity: 0.7, color: 'var(--primary)' }}>Calculando filtros anti-spam en base de datos...</span>
                        ) : audienceStats ? (
                          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap', fontSize: '0.8rem' }}>
                            <span style={{ opacity: 0.8 }}>Total en lista: <b style={{ color: '#fff' }}>{audienceStats.total}</b></span>
                            <span style={{ color: '#ffaa00' }}>
                              🛡️ Excluidos ({audienceStats.exclusionPeriod === '60d' ? 'últimos 2 meses' : audienceStats.exclusionPeriod === '30d' ? 'último mes' : audienceStats.exclusionPeriod === '15d' ? 'últimos 15 días' : audienceStats.exclusionPeriod === '7d' ? 'últimos 7 días' : audienceStats.exclusionPeriod === '48h' ? 'últimas 48h' : audienceStats.exclusionPeriod === 'ever' ? 'histórico' : 'ninguno'}): <b>{audienceStats.excluded}</b>
                            </span>
                            <span style={{ color: 'var(--primary)', fontWeight: 700 }}>
                              🚀 Listos para enviar: <b style={{ fontSize: '0.95rem' }}>{audienceStats.eligible}</b>
                            </span>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  )}

                  <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
                    <div className="delays-grid">
                      <div className="styled-input-group">
                        <label className="input-label"><Icon name="user" size={14} /> Delay entre Leads (Franja seg)</label>
                        <div className="range-container">
                          <input type="number" value={config.minLeadDelay} onChange={(e) => setConfig({...config, minLeadDelay: parseInt(e.target.value)})} className="styled-input" placeholder="MÍN" />
                          <div className="range-divider" />
                          <input type="number" value={config.maxLeadDelay} onChange={(e) => setConfig({...config, maxLeadDelay: parseInt(e.target.value)})} className="styled-input" placeholder="MÁX" />
                        </div>
                      </div>
                      <div className="styled-input-group">
                        <label className="input-label"><Icon name="message" size={14} /> Delay entre Pasos (Franja seg)</label>
                        <div className="range-container">
                          <input type="number" value={config.minStepDelay} onChange={(e) => setConfig({...config, minStepDelay: parseInt(e.target.value)})} className="styled-input" placeholder="MÍN" />
                          <div className="range-divider" />
                          <input type="number" value={config.maxStepDelay} onChange={(e) => setConfig({...config, maxStepDelay: parseInt(e.target.value)})} className="styled-input" placeholder="MÁX" />
                        </div>
                      </div>
                    </div>
                    <div className="delays-grid" style={{ marginTop: '1.5rem' }}>
                      <div className="styled-input-group">
                        <label className="input-label"><Icon name="zap" size={14} /> Límite de envíos (Lote)</label>
                        <input type="number" value={config.batchLimit || ''} onChange={(e) => setConfig({...config, batchLimit: parseInt(e.target.value)})} className="styled-input" placeholder="Ej: 50 (Vacio = Todos)" />
                        <p style={{ fontSize: '0.6rem', opacity: 0.5, marginTop: '5px' }}>Ideal para enviar de a 50 leads por día.</p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', justifyContent: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <input type="checkbox" id="auto-remove" checked={config.autoRemove || false} onChange={(e) => setConfig({...config, autoRemove: e.target.checked})} style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                          <label htmlFor="auto-remove" style={{ fontSize: '0.85rem', cursor: 'pointer', userSelect: 'none' }}>Quitar de la etiqueta al enviar</label>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <label htmlFor="exclusion-period" style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary)' }}>Filtro de Exclusión Anti-Spam:</label>
                          <select 
                            id="exclusion-period"
                            value={config.exclusionPeriod || '60d'}
                            onChange={(e) => {
                              const newPeriod = e.target.value;
                              setConfig({...config, exclusionPeriod: newPeriod, excludeEver: newPeriod === 'ever'});
                              axios.post(`${API_URL}/api/settings`, { exclusionPeriod: newPeriod }).catch(() => {});
                            }}
                            style={{ background: 'var(--glass)', color: '#fff', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', padding: '6px 10px', fontSize: '0.8rem', cursor: 'pointer', outline: 'none' }}
                          >
                            <option value="60d">🌟 Evitar si se envió en los últimos 2 meses (60 días) [Recomendado]</option>
                            <option value="30d">Evitar si se envió en el último mes (30 días)</option>
                            <option value="15d">Evitar si se envió en los últimos 15 días</option>
                            <option value="7d">Evitar si se envió en los últimos 7 días (1 semana)</option>
                            <option value="48h">Evitar si se envió en las últimas 48 horas</option>
                            <option value="ever">Memoria Infinita (Evitar si se envió alguna vez)</option>
                            <option value="none">No excluir (Enviar siempre)</option>
                          </select>
                          <span style={{ fontSize: '0.62rem', opacity: 0.5, marginTop: '2px' }}>
                            Prioriza contactos nunca antes contactados para no repetir siempre los mismos.
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                
                <div className="glass-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '1.2rem' }}>Estrategia de Mensajes</h2>
                    <div style={{ display: 'flex', gap: '10px' }}>
                       <button className="btn" style={{ background: 'var(--glass)', color: '#fff' }} onClick={() => { const n = prompt("Nombre:"); if(n) axios.post(`${API_URL}/api/flows`, {name: n, steps: prepareSteps(flowSteps)}).then(fetchFlows) }}><Icon name="save" size={14}/> Guardar</button>
                       <button className="btn" style={{ background: 'var(--glass)', color: '#fff' }} onClick={() => setFlowSteps([...flowSteps, { id: Date.now(), type: 'message', variants: [''], mediaPath: null }])}>+ Bloque</button>
                    </div>
                  </div>
                  
                  {flowSteps.map((step, i) => (
                    <div key={step.id} className="flow-step" style={{ marginBottom: '2rem', background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                        <span style={{ fontSize: '0.8rem', opacity: 0.6, fontWeight: 800, color: 'var(--primary)' }}>BLOQUE DE MENSAJE #{i+1}</span>
                        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                          <input type="file" ref={el => fileInputRefs.current[step.id] = el} style={{ display: 'none' }} onChange={(e) => handleFileUpload(step.id, e.target.files[0])} />
                          <Icon name="clip" size={16} onClick={() => fileInputRefs.current[step.id].click()} style={{ opacity: step.mediaPath ? 1 : 0.4, color: step.mediaPath ? 'var(--primary)' : 'inherit' }} />
                          <Icon name="eye" size={16} onClick={() => { 
                             const validVars = step.variants.filter(v => v.trim() !== "");
                             const tempContent = validVars.length > 1 ? `{${validVariants.join('|')}}` : validVars[0];
                             const r = resolveSpintaxLocal(tempContent); 
                             setPreviews({...previews, [step.id]: r});
                          }} style={{ opacity: 0.4 }} />
                          <Icon name="trash" size={16} color="#ff4444" onClick={() => setFlowSteps(flowSteps.filter(s => s.id !== step.id))} style={{ opacity: 0.4 }} />
                        </div>
                      </div>

                      {/* Renderizado de Múltiples Tarjetas de Variantes */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {step.variants.map((vText, vIndex) => (
                          <div key={vIndex} style={{ position: 'relative' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', paddingLeft: '0.5rem' }}>
                              <span style={{ fontSize: '0.65rem', opacity: 0.5, fontWeight: 600, letterSpacing: '1px' }}>VARIANTE DE TEXTO {vIndex + 1}</span>
                              {step.variants.length > 1 && (
                                <Icon name="trash" size={12} color="#ff4444" onClick={() => {
                                  const newVars = [...step.variants];
                                  newVars.splice(vIndex, 1);
                                  setFlowSteps(flowSteps.map(s => s.id === step.id ? { ...s, variants: newVars } : s));
                                }} style={{ opacity: 0.5 }} />
                              )}
                            </div>
                            <textarea 
                              value={vText} 
                              onChange={(e) => {
                                const newVars = [...step.variants];
                                newVars[vIndex] = e.target.value;
                                setFlowSteps(flowSteps.map(s => s.id === step.id ? { ...s, variants: newVars } : s));
                              }} 
                              rows={3} 
                              className="styled-textarea" 
                              placeholder={`Escribí la variante ${vIndex + 1} del mensaje...`} 
                              style={{ border: '1px solid rgba(255,255,255,0.05)' }}
                            />
                          </div>
                        ))}
                      </div>

                      {step.variants.length < 5 && (
                        <button className="btn" style={{ background: 'rgba(0,0,0,0.3)', color: 'var(--text-dim)', border: '1px dashed rgba(255,255,255,0.1)', width: '100%', marginTop: '1rem', padding: '10px' }} onClick={() => {
                          setFlowSteps(flowSteps.map(s => s.id === step.id ? { ...s, variants: [...s.variants, ""] } : s));
                        }}>
                          <Icon name="plus" size={14} /> AÑADIR VARIANTE (Máx 5)
                        </button>
                      )}

                      {/* Renderizado de Archivo Adjunto */}
                      {step.mediaPath && (
                        <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0,255,136,0.05)', padding: '10px 15px', borderRadius: '10px', border: '1px solid rgba(0,255,136,0.1)' }}>
                          <Icon name="clip" size={14} color="var(--primary)" />
                          <span style={{ fontSize: '0.8rem', color: 'var(--primary)', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{step.mediaName || "Archivo adjunto"}</span>
                          <Icon name="trash" size={14} color="#ff4444" onClick={() => setFlowSteps(flowSteps.map(s => s.id === step.id ? { ...s, mediaPath: null, mediaName: null } : s))} style={{ cursor: 'pointer' }} />
                        </div>
                      )}
                      
                      {previews[step.id] && <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--primary)', padding: '12px', background: 'rgba(0,255,136,0.05)', borderRadius: '10px', border: '1px dashed var(--primary)' }}><b>Vista Previa Aleatoria:</b> {previews[step.id]}</div>}
                    </div>
                  ))}
                  {config.batchLimit > 0 && (
                    <div style={{ marginTop: '1rem', padding: '10px 14px', background: 'rgba(255, 170, 0, 0.1)', border: '1px solid rgba(255, 170, 0, 0.35)', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: '#ffb300' }}>
                      <span>⚠️ <b>Límite de lote activo:</b> se enviarán como máximo <b>{config.batchLimit} mensajes</b>.</span>
                      <button type="button" onClick={() => setConfig({ ...config, batchLimit: null })} style={{ background: 'rgba(255, 170, 0, 0.2)', border: 'none', color: '#fff', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700 }}>Quitar límite (Enviar a todos)</button>
                    </div>
                  )}
                  <button 
                    className="btn btn-primary" 
                    style={{ width: '100%', height: '55px', marginTop: '1rem', fontWeight: 900, fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} 
                    onClick={startCampaign}
                    disabled={isLaunchingCampaign || (activeCampaign && activeCampaign.status === 'running')}
                  >
                    {isLaunchingCampaign ? (
                      <>
                        <Icon name="refresh" size={18} className="spin-animation" color="#000" />
                        <span>INICIANDO CAMPAÑA...</span>
                      </>
                    ) : activeCampaign ? (
                      <>
                        <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#000', display: 'inline-block' }} />
                        <span>CAMPAÑA EN CURSO ({activeCampaign.sentCount} / {activeCampaign.total})</span>
                      </>
                    ) : (
                      <span>🚀 LANZAR CAMPAÑA</span>
                    )}
                  </button>
                </div>
              </main>
            </div>
          </div>
        )}

        {activeTab === 'connection' && (
           <div className="workspace" style={{ display: 'flex', justifyContent: 'center' }}>
              <div className="glass-card" style={{ maxWidth: '480px', width: '100%' }}>
                <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
                  <Icon name="connection" size={50} color={status === 'BOT ONLINE' ? 'var(--primary)' : '#ffaa00'} />
                  <h2 style={{ margin: '1rem 0 0.5rem 0', fontSize: '1.4rem' }}>Conexión WhatsApp</h2>
                  <p style={{ fontSize: '0.85rem', opacity: 0.6, marginBottom: '1.5rem' }}>
                    Estado actual: <b style={{ color: status === 'BOT ONLINE' ? 'var(--primary)' : '#ffaa00' }}>{status}</b>
                  </p>

                  <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                    <button className="btn btn-primary" style={{ flex: 1, minWidth: '140px' }} onClick={() => axios.post(`${API_URL}/api/whatsapp/start`)}>
                      <Icon name="refresh" size={16} /> ENCENDER / REINICIAR
                    </button>
                    <button className="btn" style={{ flex: 1, minWidth: '120px', background: 'rgba(255,68,68,0.1)', color: '#ff4444', border: '1px solid rgba(255,68,68,0.2)' }} onClick={() => axios.post(`${API_URL}/api/whatsapp/stop`)}>
                      APAGAR
                    </button>
                  </div>
                </div>

                {renderConnectionBody()}

                {status === 'BOT ONLINE' && (
                  <button className="btn" style={{ marginTop: '1.5rem', width: '100%', background: 'rgba(255,255,255,0.04)', color: '#ff4444', border: '1px solid rgba(255,68,68,0.15)', fontSize: '0.82rem' }} onClick={() => { if(confirm("¿Cerrar sesión de WhatsApp en el servidor y desvincular?")) axios.post(`${API_URL}/api/whatsapp/logout`).then(() => window.location.reload()) }}>
                    DESVINCULAR / CERRAR SESIÓN DE WHATSAPP
                  </button>
                )}
              </div>
           </div>
        )}

          {activeTab === 'history' && (
             <div className="workspace">
                <div className="glass-card">
                  <h2 style={{ marginBottom: '2rem' }}>Historial de Envíos</h2>
                  {campaigns.map(c => (
                    <div key={c.id} style={{ marginBottom: '1rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
                      <div className="label-item" onClick={() => setExpandedCampaign(expandedCampaign === c.id ? null : c.id)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div style={{ fontWeight: 700 }}>{c.flow_name}</div>
                          <div style={{ fontSize: '0.7rem', opacity: 0.4 }}>{new Date(c.created_at).toLocaleString()}</div>
                        </div>
                        <div style={{ fontWeight: 800, color: 'var(--primary)', background: 'rgba(0,255,136,0.1)', padding: '5px 12px', borderRadius: '20px' }}>{c.sent_count} / {c.total_count}</div>
                      </div>
                      {expandedCampaign === c.id && (
                        <div style={{ marginTop: '1rem', background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '15px' }}>
                          {JSON.parse(c.steps).map((s, idx) => (
                            <div key={idx} style={{ marginBottom: '10px', fontSize: '0.85rem', background: 'var(--glass)', padding: '12px', borderRadius: '10px', border: '1px solid var(--glass-border)' }}>
                              {s.content}
                              {s.mediaPath && <div style={{ marginTop: '8px', color: 'var(--primary)', fontSize: '0.7rem' }}>📎 Con archivo adjunto</div>}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
             </div>
          )}

          {activeTab === 'smart-tag' && (
             <div className="workspace">
                <div className="glass-card" style={{ maxWidth: '600px' }}>
                  <Icon name="user" size={60} />
                  <h2 style={{ margin: '1.5rem 0' }}>Smart Tagging (Etiquetado Masivo)</h2>
                  <p style={{ opacity: 0.5, marginBottom: '2rem' }}>Buscá palabras clave en los nombres de tus contactos y asignales una etiqueta de forma automática.</p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="styled-input-group">
                      <label className="input-label">Palabra a buscar en el nombre</label>
                      <input type="text" className="styled-input" placeholder="Ej: Mayorista, Dr, Gimnasio..." id="smart-tag-query" />
                    </div>
                    
                    <div className="styled-input-group">
                      <label className="input-label">Etiqueta a asignar</label>
                      <select className="styled-input" id="smart-tag-label" style={{ appearance: 'auto' }}>
                        <option value="">Seleccioná una etiqueta...</option>
                        {labels.map(l => <option key={l.id} value={l.id}>{l.name} ({l.memberCount || 0})</option>)}
                      </select>
                    </div>

                    <div className="styled-input-group">
                      <label className="input-label">Límite de personas a etiquetar</label>
                      <input type="number" className="styled-input" defaultValue="200" id="smart-tag-limit" />
                      <p style={{ fontSize: '0.65rem', opacity: 0.5, marginTop: '5px' }}>Se recomienda no superar los 250 por lote para mayor seguridad.</p>
                    </div>

                    <button className="btn btn-primary" style={{ height: '55px' }} disabled={tagProgress?.status === 'running'} onClick={async () => {
                      const query = document.getElementById('smart-tag-query').value;
                      const labelId = document.getElementById('smart-tag-label').value;
                      const limit = parseInt(document.getElementById('smart-tag-limit').value);
                      if (!query || !labelId) return alert("Completá los campos");
                      if (status !== 'BOT ONLINE') return alert("Bot desconectado");
                      
                      if (!confirm(`Se etiquetarán un máximo de ${limit} contactos que contengan "${query}". ¿Continuar?`)) return;
                      
                      try {
                        await axios.post(`${API_URL}/api/contacts/smart-tag`, { query, labelId, limit });
                        // El feedback vendrá por Socket
                      } catch (e) { alert("Error al iniciar el proceso"); }
                    }}>
                      {tagProgress?.status === 'running' ? 'PROCESANDO...' : 'EJECUTAR ETIQUETADO MASIVO'}
                    </button>

                    {tagProgress && (
                      <div style={{ marginTop: '1rem', background: 'rgba(0,255,136,0.05)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(0,255,136,0.2)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '8px' }}>
                          <span style={{ fontWeight: 800 }}>Etiquetando: {tagProgress.current} / {tagProgress.total}</span>
                        </div>
                        <div style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '10px', overflow: 'hidden' }}>
                          <div style={{ width: `${(tagProgress.current / tagProgress.total) * 100}%`, height: '100%', background: 'var(--primary)', boxShadow: '0 0 10px var(--primary)' }} />
                        </div>
                      </div>
                    )}


                    <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid var(--glass-border)' }}>
                      <h4 style={{ marginBottom: '1rem' }}>Sincronización de Base de Datos</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                          <p style={{ fontSize: '0.7rem', opacity: 0.6, marginBottom: '1rem' }}>Sincroniza nombres y números de todos tus contactos.</p>
                          <button className="btn" style={{ background: 'var(--glass)', color: '#fff', width: '100%', fontSize: '0.8rem' }} onClick={() => axios.post(`${API_URL}/api/contacts/sync`).then(() => alert("Sincronización de agenda iniciada"))}>SINC. CONTACTOS</button>
                        </div>
                        <div>
                          <p style={{ fontSize: '0.7rem', opacity: 0.6, marginBottom: '1rem' }}>Escanea todas las etiquetas para detectar a TODOS sus miembros.</p>
                          <button className="btn" style={{ background: 'var(--glass)', color: '#fff', width: '100%', fontSize: '0.8rem' }} onClick={() => axios.post(`${API_URL}/api/contacts/deep-sync`).then(() => alert("Sincronización profunda de etiquetas iniciada"))}>SINC. PROFUNDA ETIQUETAS</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
             </div>
          )}


          {activeTab === 'smart-search' && (
             <div className="workspace smart-search-grid">
                <div className="glass-card" style={{ height: 'fit-content' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                    <Icon name="search" size={28} color="var(--primary)" />
                    <h2 style={{ fontSize: '1.3rem', margin: 0 }}>Smart Message Search</h2>
                  </div>
                  <p style={{ opacity: 0.5, fontSize: '0.8rem', marginBottom: '1.5rem' }}>
                    Busca términos clave dentro del historial de tus chats y aplica etiquetas masivas a quienes lo mencionaron.
                  </p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                    <div className="styled-input-group">
                      <label className="input-label">Palabra clave (Término a buscar)</label>
                      <input 
                        type="text" 
                        className="styled-input" 
                        placeholder="Ej: presupuesto, precio, info..." 
                        value={searchWord}
                        onChange={(e) => setSearchWord(e.target.value)}
                        disabled={isSearching}
                      />
                    </div>
                    
                    <div className="styled-input-group">
                      <label className="input-label">Cantidad de Chats a Analizar</label>
                      <select 
                        className="styled-input" 
                        style={{ appearance: 'auto' }}
                        value={searchChatsLimit}
                        onChange={(e) => setSearchChatsLimit(e.target.value)}
                        disabled={isSearching}
                      >
                        <option value="50">Últimos 50 chats activos</option>
                        <option value="100">Últimos 100 chats activos</option>
                        <option value="250">Últimos 250 chats activos</option>
                        <option value="500">Últimos 500 chats activos</option>
                        <option value="all">Escanear TODOS los chats</option>
                      </select>
                    </div>

                    <div className="styled-input-group">
                      <label className="input-label">Profundidad (Mensajes por Chat)</label>
                      <select 
                        className="styled-input" 
                        style={{ appearance: 'auto' }}
                        value={searchMsgsLimit}
                        onChange={(e) => setSearchMsgsLimit(e.target.value)}
                        disabled={isSearching}
                      >
                        <option value="20">Últimos 20 mensajes</option>
                        <option value="50">Últimos 50 mensajes</option>
                        <option value="100">Últimos 100 mensajes</option>
                        <option value="200">Últimos 200 mensajes</option>
                      </select>
                    </div>

                    <div style={{ marginTop: '0.5rem', display: 'flex', gap: '10px' }}>
                      {!isSearching ? (
                        <button 
                          className="btn btn-primary" 
                          style={{ flex: 1, height: '48px' }} 
                          onClick={async () => {
                            if (!searchWord.trim()) return alert("Ingresá una palabra clave a buscar.");
                            if (status !== 'BOT ONLINE') return alert("El bot debe estar encendido para buscar.");
                            setSearchResults([]);
                            try {
                              await axios.post(`${API_URL}/api/whatsapp/search-messages`, {
                                query: searchWord,
                                chatLimit: searchChatsLimit,
                                messageLimit: searchMsgsLimit
                              });
                              setIsSearching(true);
                            } catch (e) { alert("Error al iniciar búsqueda."); }
                          }}
                        >
                          🔍 INICIAR BÚSQUEDA
                        </button>
                      ) : (
                        <button 
                          className="btn" 
                          style={{ flex: 1, height: '48px', background: 'rgba(255,68,68,0.15)', color: '#ff4444', border: '1px solid rgba(255,68,68,0.3)' }} 
                          onClick={async () => {
                            try {
                              await axios.post(`${API_URL}/api/whatsapp/cancel-search`);
                            } catch (e) {}
                          }}
                        >
                          ⏹️ CANCELAR BÚSQUEDA
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%', overflowY: 'auto', paddingRight: '0.5rem' }}>
                  {searchProgress && (
                    <div className="glass-card" style={{ background: 'rgba(0,255,136,0.02)', border: '1px solid rgba(0,255,136,0.15)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '8px' }}>
                        <span style={{ fontWeight: 800 }}>Escaneando: {searchProgress.current} / {searchProgress.total} chats</span>
                        <span style={{ fontWeight: 800, color: 'var(--primary)' }}>{searchProgress.matches || 0} Coincidencias</span>
                      </div>
                      <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                        <div 
                          style={{ 
                            width: `${(searchProgress.current / searchProgress.total) * 100}%`, 
                            height: '100%', 
                            background: 'var(--primary)', 
                            boxShadow: '0 0 10px var(--primary)', 
                            transition: 'width 0.3s ease' 
                          }} 
                        />
                      </div>
                    </div>
                  )}

                  {searchResults.length > 0 && (
                    <div className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.2rem', gap: '1rem', background: 'rgba(255, 255, 255, 0.03)' }}>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--primary)' }}>🏷️ ETIQUETADO MASIVO</span>
                        <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>Asigna etiqueta a los {searchResults.length} chats coincidentes</span>
                      </div>
                      <div style={{ display: 'flex', gap: '10px', flex: 1, maxWidth: '400px', alignItems: 'center' }}>
                        <select 
                          className="styled-input" 
                          style={{ appearance: 'auto', margin: 0, height: '40px' }}
                          value={searchSelectedLabel}
                          onChange={(e) => setSearchSelectedLabel(e.target.value)}
                          disabled={isBulkTagging}
                        >
                          <option value="">Selecciona etiqueta...</option>
                          {labels.map(l => <option key={l.id} value={l.id}>{l.name} ({l.memberCount || 0})</option>)}
                        </select>
                        <button 
                          className="btn btn-primary" 
                          style={{ height: '40px', padding: '0 20px', whiteSpace: 'nowrap', opacity: searchSelectedLabel ? 1 : 0.5 }}
                          disabled={!searchSelectedLabel || isBulkTagging}
                          onClick={async () => {
                            if (!searchSelectedLabel) return;
                            if (!confirm(`Se asignará esta etiqueta a ${searchResults.length} chats. ¿Continuar?`)) return;
                            try {
                              setIsBulkTagging(true);
                              await axios.post(`${API_URL}/api/whatsapp/bulk-tag`, {
                                chatIds: searchResults.map(r => r.id),
                                labelId: searchSelectedLabel
                              });
                            } catch (e) {
                              setIsBulkTagging(false);
                              alert("Error al iniciar el etiquetado masivo.");
                            }
                          }}
                        >
                          {isBulkTagging ? 'ETIQUETANDO...' : 'ETIQUETAR TODOS'}
                        </button>
                      </div>
                    </div>
                  )}

                  {bulkTagProgress && (
                    <div className="glass-card" style={{ background: 'rgba(0, 255, 136, 0.05)', border: '1px solid var(--primary)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
                        <span style={{ fontWeight: 800 }}>Etiquetando masivamente: {bulkTagProgress.current} / {bulkTagProgress.total}</span>
                      </div>
                      <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                        <div 
                          style={{ 
                            width: `${(bulkTagProgress.current / bulkTagProgress.total) * 100}%`, 
                            height: '100%', 
                            background: 'var(--primary)', 
                            boxShadow: '0 0 10px var(--primary)' 
                          }} 
                        />
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    {searchResults.length === 0 ? (
                      <div style={{ textAlign: 'center', opacity: 0.4, padding: '4rem 1rem' }}>
                        <Icon name="search" size={50} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                        <p>{isSearching ? 'Buscando coincidencias en los mensajes...' : 'No hay búsquedas activas. Introduce un término para buscar.'}</p>
                      </div>
                    ) : (
                      searchResults.map((chat) => (
                        <div 
                          key={chat.id} 
                          className="glass-card" 
                          style={{ 
                            padding: '1.2rem', 
                            background: 'rgba(255, 255, 255, 0.02)', 
                            border: expandedChats[chat.id] ? '1px solid rgba(0, 255, 136, 0.2)' : '1px solid var(--glass-border)',
                            transition: 'all 0.3s ease'
                          }}
                        >
                          <div 
                            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                            onClick={() => setExpandedChats({...expandedChats, [chat.id]: !expandedChats[chat.id]})}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                              <div 
                                style={{ 
                                  width: '42px', 
                                  height: '42px', 
                                  borderRadius: '50%', 
                                  background: 'linear-gradient(135deg, var(--primary) 0%, #0099ff 100%)', 
                                  display: 'flex', 
                                  alignItems: 'center', 
                                  justifyContent: 'center', 
                                  fontWeight: 800,
                                  fontSize: '0.9rem',
                                  color: '#fff',
                                  textShadow: '0 2px 4px rgba(0,0,0,0.2)'
                                }}
                              >
                                {chat.name ? chat.name.slice(0, 2).toUpperCase() : 'WA'}
                              </div>
                              <div>
                                <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>{chat.name || 'Usuario WhatsApp'}</h3>
                                <p style={{ fontSize: '0.7rem', opacity: 0.4, margin: '2px 0 0 0' }}>ID: {chat.id}</p>
                              </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                              <span 
                                style={{ 
                                  fontSize: '0.75rem', 
                                  fontWeight: 800, 
                                  color: 'var(--primary)', 
                                  background: 'rgba(0, 255, 136, 0.08)', 
                                  padding: '4px 10px', 
                                  borderRadius: '20px',
                                  border: '1px solid rgba(0, 255, 136, 0.15)'
                                }}
                              >
                                {chat.matchCount} {chat.matchCount === 1 ? 'coincidencia' : 'coincidencias'}
                              </span>
                              <span style={{ transform: expandedChats[chat.id] ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', opacity: 0.5 }}>▼</span>
                            </div>
                          </div>

                          {expandedChats[chat.id] && (
                            <div style={{ marginTop: '1.2rem', paddingTop: '1.2rem', borderTop: '1px solid var(--glass-border)' }}>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.5rem' }}>
                                {chat.messages.map((m, idx) => (
                                  <div 
                                    key={idx} 
                                    style={{ 
                                      background: m.fromMe ? 'rgba(0, 255, 136, 0.03)' : 'rgba(255, 255, 255, 0.01)', 
                                      padding: '10px 15px', 
                                      borderRadius: '10px', 
                                      border: m.fromMe ? '1px solid rgba(0, 255, 136, 0.1)' : '1px solid rgba(255,255,255,0.03)',
                                      marginLeft: m.fromMe ? '2rem' : '0',
                                      marginRight: m.fromMe ? '0' : '2rem'
                                    }}
                                  >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', opacity: 0.5, marginBottom: '4px' }}>
                                      <span style={{ fontWeight: 800 }}>{m.fromMe ? 'Tú' : 'Contacto'}</span>
                                      <span>{new Date(m.timestamp).toLocaleString()}</span>
                                    </div>
                                    <p style={{ margin: 0, fontSize: '0.85rem', whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>{m.body}</p>
                                  </div>
                                ))}
                              </div>

                              <div 
                                style={{ 
                                  display: 'grid', 
                                  gridTemplateColumns: '1fr 220px', 
                                  gap: '1rem', 
                                  background: 'rgba(0,0,0,0.1)', 
                                  padding: '1rem', 
                                  borderRadius: '12px', 
                                  border: '1px solid rgba(255,255,255,0.02)' 
                                }}
                              >
                                <div style={{ display: 'flex', gap: '8px' }}>
                                  <input 
                                    type="text" 
                                    className="styled-input" 
                                    placeholder="Redactar respuesta rápida..." 
                                    style={{ margin: 0, height: '40px', fontSize: '0.8rem' }}
                                    value={quickSendTexts[chat.id] || ''}
                                    onChange={(e) => setQuickSendTexts({...quickSendTexts, [chat.id]: e.target.value})}
                                  />
                                  <button 
                                    className="btn btn-primary" 
                                    style={{ height: '40px', padding: '0 15px', fontSize: '0.8rem' }}
                                    onClick={async () => {
                                      const text = quickSendTexts[chat.id];
                                      if (!text || !text.trim()) return;
                                      try {
                                        await axios.post(`${API_URL}/api/whatsapp/send-direct`, {
                                          to: chat.id,
                                          content: text
                                        });
                                        setQuickSendTexts({...quickSendTexts, [chat.id]: ''});
                                        alert("✉️ Mensaje enviado con éxito.");
                                      } catch (e) { alert("Error al enviar mensaje."); }
                                    }}
                                  >
                                    Enviar
                                  </button>
                                </div>

                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                  <select 
                                    className="styled-input" 
                                    style={{ appearance: 'auto', margin: 0, height: '40px', fontSize: '0.8rem', flex: 1 }}
                                    value={quickTagLabels[chat.id] || ''}
                                    onChange={(e) => setQuickTagLabels({...quickTagLabels, [chat.id]: e.target.value})}
                                  >
                                    <option value="">Etiquetar...</option>
                                    {labels.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                                  </select>
                                  <button 
                                    className="btn" 
                                    style={{ height: '40px', padding: '0 12px', background: 'var(--glass)', border: '1px solid var(--glass-border)', fontSize: '0.8rem' }}
                                    onClick={async () => {
                                      const labelId = quickTagLabels[chat.id];
                                      if (!labelId) return;
                                      try {
                                        await axios.post(`${API_URL}/api/whatsapp/bulk-tag`, {
                                          chatIds: [chat.id],
                                          labelId: labelId
                                        });
                                        alert("🏷️ Contacto etiquetado.");
                                        fetchLabels();
                                      } catch (e) { alert("Error al etiquetar."); }
                                    }}
                                  >
                                    OK
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
             </div>
          )}

          {activeTab === 'vcf-import' && (
             <div className="workspace">
                <div className="glass-card" style={{ maxWidth: '650px', width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '1.5rem' }}>
                    <Icon name="clip" size={40} color="var(--primary)" />
                    <h2 style={{ fontSize: '1.6rem', margin: 0 }}>Importador de Agenda (VCF / CSV)</h2>
                  </div>
                  <p style={{ opacity: 0.7, fontSize: '0.9rem', marginBottom: '2.5rem', lineHeight: '1.6' }}>
                    Carga el archivo de contactos de tu celular para segmentarlo y crear listas de remarketing virtuales. El sistema normaliza automáticamente los teléfonos y previene envíos duplicados.
                  </p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    
                    {/* Paso 1: Seleccionar Archivo */}
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '2rem', borderRadius: '15px', border: '2px dashed var(--glass-border)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>1. Sube tu archivo de agenda</span>
                      <p style={{ fontSize: '0.75rem', opacity: 0.5, margin: '0 0 10px 0' }}>Formatos soportados: vCard (.vcf) o Google Contacts (.csv)</p>
                      <input 
                        type="file" 
                        accept=".vcf,.csv" 
                        id="vcf-tab-file-input" 
                        style={{ display: 'none' }} 
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) setImportFile(file);
                        }}
                      />
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '12px 24px', fontSize: '0.85rem' }}
                        onClick={() => document.getElementById('vcf-tab-file-input').click()}
                      >
                        {importFile ? '📂 CAMBIAR ARCHIVO' : '📁 SELECCIONAR ARCHIVO'}
                      </button>
                      {importFile && (
                        <div style={{ marginTop: '8px', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 'bold', background: 'rgba(0,255,136,0.05)', padding: '6px 15px', borderRadius: '20px' }}>
                          ✓ {importFile.name} ({Math.round(importFile.size / 1024)} KB)
                        </div>
                      )}
                    </div>

                    {/* Paso 2: Configurar la Lista Virtual */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', background: 'rgba(255,255,255,0.01)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                      <div className="styled-input-group" style={{ margin: 0 }}>
                        <label className="input-label" style={{ fontWeight: 700 }}>2a. Crear NUEVA Lista Virtual</label>
                        <input type="text" className="styled-input" id="vcf-tab-list-name" placeholder="Ej: Clientes Luz Pulsada" style={{ background: 'rgba(0,0,0,0.2)' }} />
                      </div>
                      
                      <div className="styled-input-group" style={{ margin: 0 }}>
                        <label className="input-label" style={{ fontWeight: 700 }}>2b. O usar una lista existente</label>
                        <select className="styled-input" id="vcf-tab-list-id" style={{ appearance: 'auto', background: 'rgba(0,0,0,0.2)' }}>
                          <option value="">-- Seleccionar lista --</option>
                          {virtualLists.map(vl => <option key={vl.id} value={vl.id}>{vl.name}</option>)}
                        </select>
                      </div>
                    </div>

                    {/* Paso 3: Filtrar por Nombre */}
                    <div className="styled-input-group" style={{ background: 'rgba(255,255,255,0.01)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                      <label className="input-label" style={{ fontWeight: 700 }}>3. Filtrar por palabra clave en el Nombre (Opcional)</label>
                      <input type="text" className="styled-input" id="vcf-tab-filter" placeholder="Ej: luz pulsada" style={{ background: 'rgba(0,0,0,0.2)' }} />
                      <p style={{ fontSize: '0.65rem', opacity: 0.5, marginTop: '8px', lineHeight: '1.4' }}>
                        💡 <strong>Ejemplo de uso:</strong> Si tu archivo contiene a todos tus contactos pero solo quieres agrupar a los que dicen "Luz Pulsada", escribe "luz pulsada" aquí. Solo se importarán esos contactos. Dejar en blanco para importar todo.
                      </p>
                    </div>

                    {/* Paso 4: Control Anti-Spam */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(0, 255, 136, 0.03)', padding: '1.2rem', borderRadius: '12px', border: '1px solid rgba(0, 255, 136, 0.15)' }}>
                      <input type="checkbox" id="vcf-tab-exclude-sent" defaultChecked style={{ width: '20px', height: '20px', cursor: 'pointer' }} />
                      <label htmlFor="vcf-tab-exclude-sent" style={{ fontSize: '0.85rem', cursor: 'pointer', userSelect: 'none', lineHeight: '1.4' }}>
                        <strong>Exclusión Inteligente de Envío (Doble Check)</strong><br/>
                        <span style={{ opacity: 0.6, fontSize: '0.75rem' }}>No agregar a la lista a ningún cliente que ya haya recibido mensajes en campañas anteriores.</span>
                      </label>
                    </div>

                    {/* Botón de Ejecución */}
                    <button 
                      id="btn-vcf-import-run"
                      className="btn btn-primary" 
                      style={{ height: '55px', fontSize: '1rem', fontWeight: 800, letterSpacing: '0.5px' }}
                      onClick={async () => {
                        if (!importFile) return alert("Por favor, selecciona un archivo (.vcf o .csv) primero.");
                        
                        const listName = document.getElementById('vcf-tab-list-name').value;
                        const listId = document.getElementById('vcf-tab-list-id').value;
                        const filterQuery = document.getElementById('vcf-tab-filter').value;
                        const excludeSent = document.getElementById('vcf-tab-exclude-sent').checked;
                        
                        if (!listName && !listId) {
                          return alert("Por favor, ingresa el nombre para la nueva lista o selecciona una lista existente.");
                        }
                        
                        const formData = new FormData();
                        formData.append('file', importFile);
                        if (listName) formData.append('listName', listName);
                        if (listId) formData.append('listId', listId);
                        if (filterQuery) formData.append('filterQuery', filterQuery);
                        formData.append('excludeSent', excludeSent ? 'true' : 'false');
                        
                        try {
                          const btn = document.getElementById('btn-vcf-import-run');
                          btn.innerText = "IMPORTANDO Y FILTRANDO CONTACTOS...";
                          btn.disabled = true;
                          
                          const res = await axios.post(`${API_URL}/api/contacts/import-vcf`, formData);
                          
                          alert(`🎉 ¡Proceso Finalizado con éxito!\n\n` +
                                `• Total contactos en el archivo: ${res.data.parsedCount}\n` +
                                `• Contactos agregados al sistema: ${res.data.insertedPhoneNumbers}\n` +
                                `• Asociados a la lista "${res.data.listName || 'seleccionada'}": ${res.data.associatedCount}\n` +
                                `• Omitidos por mensaje ya enviado (Anti-Spam): ${res.data.skippedCount}`);
                          
                          fetchVirtualLists();
                          setImportFile(null);
                          document.getElementById('vcf-tab-file-input').value = "";
                          document.getElementById('vcf-tab-list-name').value = "";
                          document.getElementById('vcf-tab-filter').value = "";
                        } catch(err) {
                          alert(`❌ Error al importar: ${err.response?.data?.error || err.message}`);
                        } finally {
                          const btn = document.getElementById('btn-vcf-import-run');
                          btn.innerText = "IMPORTAR Y CREAR LISTA";
                          btn.disabled = false;
                        }
                      }}
                    >
                      IMPORTAR Y CREAR LISTA
                    </button>
                    
                  </div>
                </div>
             </div>
          )}

          {activeTab === 'settings' && (
             <div className="workspace">
                <div className="glass-card" style={{ maxWidth: '500px' }}>
                  <Icon name="settings" size={48} color="var(--primary)" />
                  <h2 style={{ margin: '1rem 0 0.5rem 0' }}>Configuración del Sistema</h2>
                  <p style={{ opacity: 0.6, fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                    Acceso directo activo. El sistema no requiere usuario ni contraseña para ingresar.
                  </p>
                  
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--glass-border)', textAlign: 'left', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div><b style={{ color: 'var(--primary)' }}>Dominio:</b> remarketing.nextemarketing.com</div>
                    <div><b style={{ color: 'var(--primary)' }}>Seguridad:</b> SSL / HTTPS (Let's Encrypt)</div>
                    <div><b style={{ color: 'var(--primary)' }}>WhatsApp Engine:</b> Chromium Headless (whatsapp-web.js)</div>
                    <div><b style={{ color: 'var(--primary)' }}>Modo de Acceso:</b> Libre / Directo</div>
                  </div>
                </div>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
