// ============================================================================
// QUANTINVESTS AI COMPANION iPAD OS (js/companion.js)
// Zero-CDN, offline-capable interactive AI Assistant Tablet for Wall Street 3D:
// - 7-Layer 60 FPS Holographic Avatar (AgentFace) + Live 3D Held iPad Texture
// - Real-Time Game Announcements, Next-Step Hints & Market Analysis (HoloMessageCard)
// - Interactive 60 FPS Force-Directed Neural Constellation (MIND / CORE / FACE)
// - 32-Bar + Oscilloscope Audio Visualizer & Web Speech Voice HUD (VOICE)
// - 4-Card & Compact TelemetryRings + 7-Persona Roster (CORE)
// - 3 Window Modes: Full iPad Overlay, Draggable/Resizable Floating HUD, Minimized Pill
// - Glassmorphic Dimmer (Solid / Glass / Clear) & Quant vs Retail Vocabulary Switcher
// ============================================================================

const COMPANION_PALETTES = {
  neutral: { primary: '#00f2fe', secondary: '#a855f7', dark: '#061a2b', rgb: '0,242,254', label: 'NEUTRAL • SYNCED' },
  bullish: { primary: '#00e676', secondary: '#00f2fe', dark: '#06261a', rgb: '0,230,118', label: 'BULLISH (+1) • SURGE' },
  bearish: { primary: '#ff5252', secondary: '#f59e0b', dark: '#2a0910', rgb: '255,82,82', label: 'ALERT (-1) • STRESS' }
};

const COMPANION_PERSONAS = [
  { id: 'strategist', icon: '◈', title: 'Quant Strategist',   sub: 'Signal & catalyst alpha',   col: '#00f2fe', badge: 'ONLINE',    query: 'market' },
  { id: 'scout',      icon: '⌖', title: 'Monument Scout',     sub: 'Keycards, GPUs & routes',   col: '#00e676', badge: 'TRACKING',  query: 'hint' },
  { id: 'sentinel',   icon: '⛨', title: 'Risk Sentinel',      sub: 'Radiation & Hazmat guard',  col: '#ff5252', badge: 'WATCHING',  query: 'threats' },
  { id: 'architect',  icon: '⬡', title: 'HQ Architect',       sub: 'Servers, GPU cluster & AI', col: '#d4af37', badge: 'BLUEPRINT', query: 'hq' },
  { id: 'macro',      icon: '≈', title: 'Macro Economist',    sub: 'NYSE & Fed regime brief',   col: '#a855f7', badge: 'LIVE FEED', query: 'briefing' },
  { id: 'hardware',   icon: '▣', title: 'NVDA GPU Specialist',sub: 'Tensor GPU & Fiber scan',   col: '#38bdf8', badge: 'LINKED',    query: 'loot' },
  { id: 'navigator',  icon: '🚇', title: 'Subway Navigator',  sub: '4/5 Express & B1 tunnels',  col: '#f59e0b', badge: 'ACTIVE',    query: 'subway' }
];

// 5 Radial Constellation Tiers for the Interactive MIND Viewport
const MIND_NODES_TEMPLATE = [
  // Tier 1: Agents (r=80, #A855F7)
  { id: 'ag-core',  label: 'AI Arbitrator',   tier: 'agents',     col: '#a855f7', r: 19, ring: 80,  ang: 0.0,  desc: 'Central QuantInvests Companion arbiter coordinating hints, risk alerts & autonomous strategy.', spot: 'qiHQ', query: 'briefing' },
  { id: 'ag-hunt',  label: 'Alpha Hunter',    tier: 'agents',     col: '#a855f7', r: 15, ring: 80,  ang: 2.1,  desc: 'Identifies high-yield Market Catalysts, Gamma Squeezes & Earnings Breakouts.', spot: 'trading', query: 'market' },
  { id: 'ag-guard', label: 'Risk Guardian',   tier: 'agents',     col: '#a855f7', r: 15, ring: 80,  ang: 4.2,  desc: 'Monitors NYSE radiation zones, B1 breaker timer & patrolling Hazmat Scientists.', spot: 'trinity', query: 'threats' },
  // Tier 2: Strategies (r=160, #F59E0B)
  { id: 'st-mon',   label: 'Monument Chain',  tier: 'strategies', col: '#f59e0b', r: 16, ring: 160, ang: 0.4,  desc: 'Fuse -> Green Office -> Blue Vault -> 16F Chinook Crate -> Fed Red Vault progression.', spot: 'subway', query: 'hint' },
  { id: 'st-hq',    label: 'HQ Scale-Up',     tier: 'strategies', col: '#f59e0b', r: 16, ring: 160, ang: 2.5,  desc: 'Craft Offices, 6-Monitor PCs, Fiber, Servers, Tensor GPUs & Autonomous AI Core.', spot: 'qiHQ', query: 'hq' },
  { id: 'st-mna',   label: 'M&A Flywheel',    tier: 'strategies', col: '#f59e0b', r: 15, ring: 160, ang: 4.6,  desc: 'Acquire Wall Street desks to unlock 5x Autonomous AI Core compounding toward $1B AUM.', spot: 'qiHQ', query: 'hq' },
  // Tier 3: Monuments / Sectors (r=240, #00E676)
  { id: 'sec-nyse', label: 'NYSE Complex',    tier: 'sectors',    col: '#00e676', r: 17, ring: 240, ang: 0.15, desc: '18 Broad & 11 Wall St: 1F Trading Floor, 2F Green Office, 1F Blue Vault & 16F Roof.', spot: 'trading', query: 'hint' },
  { id: 'sec-qi',   label: 'QuantInvests HQ', tier: 'sectors',    col: '#00e676', r: 17, ring: 240, ang: 1.45, desc: 'Your brick-and-mortar headquarters with Pipeline Cinema Wall & AI Core sanctuary.', spot: 'qiHQ', query: 'hq' },
  { id: 'sec-fed',  label: 'Federal Reserve', tier: 'sectors',    col: '#00e676', r: 16, ring: 240, ang: 2.85, desc: '33 Liberty St East Fortress: requires Red Keycard to crack the Sovereign Bullion Vault.', spot: 'fedVault', query: 'hint' },
  { id: 'sec-sub',  label: 'B1 Subway Hub',   tier: 'sectors',    col: '#00e676', r: 15, ring: 240, ang: 4.15, desc: 'Wall St 4/5 Express platform, NYSE Fuse Breaker & safe underground tunnels.', spot: 'subway', query: 'subway' },
  { id: 'sec-trin', label: 'Trinity Safe',    tier: 'sectors',    col: '#00e676', r: 15, ring: 240, ang: 5.35, desc: 'Zero-radiation Safe Zone with friendly turret & rapid health regeneration.', spot: 'tunnelWest', query: 'threats' },
  { id: 'sec-cafe', label: 'Café Bellini',    tier: 'sectors',    col: '#ff5252', r: 16, ring: 240, ang: 0.80, desc: 'Old-school Broad St mobster café: Marco Double Espresso buff & Don Sal Syndicate Story Quest.', spot: 'cafe', query: 'cafe' },
  // Tier 4: Subsystems / Asset ETFs (r=310, #00F2FE)
  { id: 'sub-pipe', label: 'Pipeline Brain',  tier: 'etfs',       col: '#00f2fe', r: 14, ring: 310, ang: 0.85, desc: 'Interactive 2D Studio Flow, 3D Orbital Brain & War Room inside HQ [P].', spot: 'pipelineWall', query: 'market' },
  { id: 'sub-mkt',  label: 'Market Tape',     tier: 'etfs',       col: '#00f2fe', r: 14, ring: 310, ang: 2.15, desc: 'Live Wall Street catalysts shifting AI P&L multipliers & scrap yield [N].', spot: 'street', query: 'market' },
  { id: 'sub-emp',  label: 'EMP & Medkit',    tier: 'etfs',       col: '#00f2fe', r: 14, ring: 310, ang: 3.55, desc: 'Tactical EMP pulse [F] stuns Hazmat Scientists; Medkit [H] restores health.', spot: 'street', query: 'threats' },
  { id: 'sub-road', label: '10-Stage Tasks',  tier: 'etfs',       col: '#00f2fe', r: 14, ring: 310, ang: 4.95, desc: 'Evolution Roadmap [T]: Intern -> Quant Partner via live monument objectives & quizzes.', spot: 'street', query: 'briefing' },
  // Tier 5: Pickups / Equities & GPUs (r=370, #38BDF8)
  { id: 'eq-gpu',   label: 'NVDA Tensor GPU', tier: 'equities',   col: '#38bdf8', r: 14, ring: 370, ang: 0.50, desc: 'High-value Tensor GPU pickups powering HQ workstations, servers & AI Core.', spot: 'qiHQ', query: 'loot' },
  { id: 'eq-cards', label: 'Keycards G/B/R',  tier: 'equities',   col: '#38bdf8', r: 14, ring: 370, ang: 1.90, desc: 'Green (Lobby/Bull) -> Blue (2F Office) -> Red (1F Gold Vault) security chain.', spot: 'lobby', query: 'loot' },
  { id: 'eq-fiber', label: 'Optical Fiber',   tier: 'equities',   col: '#38bdf8', r: 13, ring: 370, ang: 3.25, desc: 'Co-Lo low-latency optical relays linking NYSE direct feeds to QuantInvests HQ.', spot: 'fultonInt', query: 'loot' },
  { id: 'eq-fuse',  label: 'Electric Fuse',   tier: 'equities',   col: '#38bdf8', r: 13, ring: 370, ang: 4.70, desc: 'Powers the B1 NYSE Breaker for 120s, activating keycard readers & 11 Wall Elevator.', spot: 'subway', query: 'loot' }
];

const MIND_EDGES = [
  ['ag-core','ag-hunt'], ['ag-core','ag-guard'], ['ag-core','st-mon'], ['ag-core','st-hq'], ['ag-core','st-mna'],
  ['ag-hunt','sub-mkt'], ['ag-hunt','sub-pipe'], ['ag-hunt','sec-nyse'],
  ['ag-guard','sec-trin'], ['ag-guard','sub-emp'], ['ag-guard','sec-sub'],
  ['st-mon','sec-nyse'], ['st-mon','sec-fed'], ['st-mon','sec-sub'], ['st-mon','eq-cards'], ['st-mon','eq-fuse'],
  ['st-hq','sec-qi'], ['st-hq','eq-gpu'], ['st-hq','eq-fiber'], ['st-hq','sub-pipe'],
  ['st-mna','sec-qi'], ['st-mna','sub-road'], ['st-mna','sub-mkt'],
  ['sec-nyse','eq-cards'], ['sec-sub','eq-fuse'], ['sec-qi','eq-gpu'], ['sec-fed','eq-cards'], ['sec-nyse','sub-mkt'], ['ag-core','sec-cafe'], ['st-mon','sec-cafe']
];

// =========================================================================
// 1. 7-LAYER 60 FPS HOLOGRAPHIC AVATAR ENGINE (AgentFace)
// =========================================================================
const AGENT_PARTICLES = Array.from({ length: 40 }, (_, i) => ({
  angle: (i / 40) * Math.PI * 2 + (i % 3) * 0.17,
  radiusF: 0.44 + ((i * 37) % 100) / 210,
  speed: (i % 2 === 0 ? 1 : -1) * (0.22 + ((i * 19) % 100) / 240),
  size: 1.1 + (i % 3) * 0.55,
  phase: i * 0.83
}));

function drawAgentFaceCanvas(ctx, w, h, t, mood, state, opts = {}) {
  const pal = COMPANION_PALETTES[mood] || COMPANION_PALETTES.neutral;
  const cx = w * 0.5, cy = h * 0.5;
  const outerR = Math.min(w, h) * 0.41;
  const speedMult = state === 'thinking' ? 1.55 : state === 'speaking' ? 0.95 : state === 'listening' ? 1.15 : state === 'alert' ? 1.35 : 0.38;
  const pCount = opts.particles || (w < 70 ? 14 : w < 140 ? 22 : 36);

  ctx.clearRect(0, 0, w, h);

  // Layer 1: Ambient Radial Halo (1.18x radius)
  const halo = ctx.createRadialGradient(cx, cy, outerR * 0.1, cx, cy, outerR * 1.18);
  halo.addColorStop(0, `rgba(${pal.rgb},0.22)`);
  halo.addColorStop(0.6, `rgba(${pal.rgb},0.06)`);
  halo.addColorStop(1, 'rgba(5,9,17,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(cx, cy, outerR * 1.18, 0, Math.PI * 2); ctx.fill();

  // Layer 2: Rotating Outer Tech Ring with 28 Inward Ticks (major every 7th)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * 0.22 * speedMult);
  ctx.strokeStyle = `rgba(${pal.rgb},0.48)`;
  ctx.lineWidth = Math.max(1, w * 0.012);
  ctx.beginPath(); ctx.arc(0, 0, outerR, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const major = i % 7 === 0;
    const len = outerR * (major ? 0.14 : 0.07);
    ctx.strokeStyle = major ? pal.primary : `rgba(${pal.rgb},0.35)`;
    ctx.lineWidth = major ? Math.max(1.4, w * 0.015) : Math.max(0.8, w * 0.008);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
    ctx.lineTo(Math.cos(a) * (outerR - len), Math.sin(a) * (outerR - len));
    ctx.stroke();
  }
  ctx.restore();

  // Layer 3: Counter-Rotating Orbital Arcs (0.78 * outerR)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-t * 0.65 * speedMult);
  ctx.strokeStyle = pal.secondary;
  ctx.lineWidth = Math.max(1.5, w * 0.02);
  ctx.shadowColor = pal.secondary;
  ctx.shadowBlur = w < 70 ? 4 : 10;
  for (let k = 0; k < 2; k++) {
    const baseA = k * Math.PI;
    ctx.beginPath();
    ctx.arc(0, 0, outerR * 0.78, baseA + 0.18, baseA + 1.25);
    ctx.stroke();
  }
  ctx.restore();

  // Layer 4: Orbital Constellation Lattice + Proximity Synapse Lines
  const pts = [];
  const synSpeed = state === 'thinking' ? 2.8 : speedMult;
  for (let i = 0; i < pCount; i++) {
    const p = AGENT_PARTICLES[i];
    const ang = p.angle + t * p.speed * synSpeed;
    const rad = outerR * (p.radiusF + Math.sin(t * 1.4 + p.phase) * 0.04);
    pts.push({ x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad, sz: p.size * (w < 70 ? 0.65 : 1) });
  }
  const maxDist = outerR * 0.38;
  ctx.lineWidth = 0.75;
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      if (d < maxDist) {
        const a = (1 - d / maxDist) * (state === 'thinking' ? 0.45 : 0.26);
        ctx.strokeStyle = `rgba(${pal.rgb},${a.toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
      }
    }
  }
  ctx.fillStyle = pal.primary;
  for (const pt of pts) {
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.sz, 0, Math.PI * 2); ctx.fill();
  }

  // Layer 5: Acoustic Speech / Mic Ripples (4 expanding concentric rings)
  if (state === 'speaking' || state === 'listening' || state === 'alert') {
    const rippleCol = state === 'listening' ? '0,230,118' : state === 'alert' ? '255,82,82' : pal.rgb;
    for (let r = 0; r < 4; r++) {
      const phase = ((t * 1.1 + r * 0.25) % 1.0);
      const rad = outerR * (0.32 + phase * 0.72);
      ctx.strokeStyle = `rgba(${rippleCol},${((1 - phase) * 0.55).toFixed(3)})`;
      ctx.lineWidth = Math.max(1, (1 - phase) * 2.2);
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
    }
  }

  // Layer 6: Pulsing Cybernetic Iris (White -> Primary -> Secondary -> Dark Rim)
  const pulseAmp = state === 'speaking' ? 0.16 : state === 'thinking' ? 0.11 : 0.055;
  const pulseFreq = state === 'speaking' ? 11.0 : state === 'thinking' ? 6.0 : 2.6;
  const irisR = outerR * 0.35 * (1 + Math.sin(t * pulseFreq) * pulseAmp);
  const irisG = ctx.createRadialGradient(cx - irisR * 0.18, cy - irisR * 0.18, irisR * 0.08, cx, cy, irisR);
  irisG.addColorStop(0, '#ffffff');
  irisG.addColorStop(0.32, pal.primary);
  irisG.addColorStop(0.72, pal.secondary);
  irisG.addColorStop(1, pal.dark);
  ctx.save();
  ctx.shadowColor = pal.primary;
  ctx.shadowBlur = w < 70 ? 8 : 20;
  ctx.fillStyle = irisG;
  ctx.beginPath(); ctx.arc(cx, cy, irisR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = pal.primary;
  ctx.lineWidth = Math.max(1.2, w * 0.016);
  ctx.stroke();
  ctx.restore();

  // Centered Neural Sparkle Star
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * (state === 'thinking' ? 2.4 : 0.6));
  const spR = irisR * 0.42;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rr = i % 2 === 0 ? spR : spR * 0.28;
    const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();

  // Layer 7: Holographic Scanline Sweep
  const scanY = ((t * 48) % h);
  ctx.fillStyle = `rgba(${pal.rgb},0.09)`;
  ctx.fillRect(0, scanY, w, 3);
}

// =========================================================================
// 2. COMPANION iPAD SYSTEM CONTROLLER
// =========================================================================
const ALERT_TIER_META = {
  low:      { rank: 1, tag: 'INFO', label: 'INFO PING',      color: '#38bdf8', flashMs: 2800 },
  medium:   { rank: 2, tag: 'MED',  label: 'MEDIUM ALERT',   color: '#00f2fe', flashMs: 3600 },
  high:     { rank: 3, tag: 'HIGH', label: 'HIGH PRIORITY',  color: '#f5c841', flashMs: 4800 },
  critical: { rank: 4, tag: 'CRIT', label: 'CRITICAL ALERT', color: '#ff5252', flashMs: 5600 }
};

const CompanionSystem = {
  mode: 'minimized',        // 'minimized' | 'ipad' | 'floating'
  activeTab: 'feed',        // 'feed' | 'mind' | 'voice' | 'core'
  mindSubView: 'mind',      // 'mind' | 'core' | 'face'
  dimmer: 'glass',          // 'solid' | 'glass' | 'clear'
  vocab: 'quant',           // 'quant' | 'retail'
  moodOverride: null,       // null (auto from live game) | 'neutral' | 'bullish' | 'bearish'
  activity: 'idle',         // 'idle' | 'thinking' | 'speaking' | 'listening' | 'alert'
  unreadCount: 0,
  messages: [],
  announcements: [],
  lastAnnounceKey: '',
  lastAnnounceTime: 0,
  lastIpadTexTime: 0,
  alertChimes: true,        // Tiered Web Audio iPad alert chimes on live events (default ON)
  alertFlash: null,         // { level, until, label, color, cat } for 3D held iPad & launcher glow
  lastAlertSoundTime: 0,
  lastAlertSoundRank: 0,

  // Voice & Audio Visualizer State
  audioMode: 'hybrid',      // 'hybrid' | 'bars' | 'wave'
  speechRate: 1.05,
  speechPitch: 1.0,
  selectedVoiceURI: '',
  autoSpeakCatalysts: false,
  histDrawerOpen: false,
  histFilter: 'ALL',
  overclockOn: false,
  micActive: false,
  micCtx: null,
  micAnalyser: null,
  micData: null,
  micStream: null,

  // Force-Directed Mind Constellation State
  mindNodes: [],
  mindParticles: [],
  mindSelected: 'ag-core',
  mindDragging: null,
  mindFilters: { agents: true, strategies: true, sectors: true, etfs: true, equities: true },

  // Floating Window Geometry (persisted in localStorage)
  floatRect: { x: null, y: 74, w: 460, h: 610 },

  init() {
    this.restoreFloatRect();
    this.restorePrefs();
    this.resetMindLayout();
    this.bindUI();
    this.seedWelcomeFeed();
    this.populateVoices();
    if ('speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.addEventListener) {
          window.speechSynthesis.addEventListener('voiceschanged', () => this.populateVoices());
        } else {
          window.speechSynthesis.onvoiceschanged = () => this.populateVoices();
        }
      } catch (_) {}
    }
    this.updateModeClasses();
    this.renderAllStatic();
  },

  restorePrefs() {
    try {
      const raw = localStorage.getItem('quantinvests_ipad_prefs_v2');
      if (!raw) return;
      const p = JSON.parse(raw);
      if (typeof p.selectedVoiceURI === 'string') this.selectedVoiceURI = p.selectedVoiceURI;
      if (typeof p.autoSpeakCatalysts === 'boolean') this.autoSpeakCatalysts = p.autoSpeakCatalysts;
      if (typeof p.overclockOn === 'boolean') this.overclockOn = p.overclockOn;
      if (typeof p.alertChimes === 'boolean') this.alertChimes = p.alertChimes;
    } catch (_) {}
  },

  savePrefs() {
    try {
      localStorage.setItem('quantinvests_ipad_prefs_v2', JSON.stringify({
        selectedVoiceURI: this.selectedVoiceURI,
        autoSpeakCatalysts: this.autoSpeakCatalysts,
        overclockOn: this.overclockOn,
        alertChimes: this.alertChimes
      }));
    } catch (_) {}
  },

  getOverclockMult() {
    const ms = typeof MonumentSystem !== 'undefined' ? MonumentSystem : { inv: { gpu: 0 } };
    const hs = typeof QuantHQSystem !== 'undefined' && QuantHQSystem.getHardwareStats ? QuantHQSystem.getHardwareStats() : { vramGB: 0 };
    const hasGpu = (ms.inv && ms.inv.gpu > 0) || hs.vramGB > 0 || (typeof QuantHQSystem !== 'undefined' && QuantHQSystem.built && QuantHQSystem.built.gpuCluster);
    return (this.overclockOn && hasGpu) ? 1.15 : 1.0;
  },

  populateVoices() {
    const sel = document.getElementById('cmp-voice-select');
    if (!sel || !('speechSynthesis' in window)) return;
    const raw = window.speechSynthesis.getVoices() || [];
    const sorted = [...raw].sort((a, b) => {
      const aEn = /^en/i.test(a.lang) ? 1 : 0;
      const bEn = /^en/i.test(b.lang) ? 1 : 0;
      if (aEn !== bEn) return bEn - aEn;
      if (a.localService !== b.localService) return a.localService ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    sel.innerHTML = `<option value="">Auto (Recommended Local English${sorted.length ? ` • ${sorted.length} OS voices` : ''})</option>` +
      sorted.map(v => {
        const uri = v.voiceURI || v.name;
        const safeUri = uri.replace(/"/g, '&quot;');
        const tag = v.localService ? 'LOCAL' : 'CLOUD';
        const label = `${v.name} (${v.lang} • ${tag})`;
        return `<option value="${safeUri}">${label}</option>`;
      }).join('');
    if (this.selectedVoiceURI && sorted.some(v => (v.voiceURI || v.name) === this.selectedVoiceURI)) {
      sel.value = this.selectedVoiceURI;
    } else {
      sel.value = '';
    }
  },

  restoreFloatRect() {
    try {
      const raw = localStorage.getItem('quantinvests_ipad_float_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.w === 'number') this.floatRect = parsed;
      }
    } catch (_) {}
    if (this.floatRect.x === null) {
      this.floatRect.x = Math.max(16, window.innerWidth - this.floatRect.w - 22);
    }
  },

  saveFloatRect() {
    try { localStorage.setItem('quantinvests_ipad_float_v1', JSON.stringify(this.floatRect)); } catch (_) {}
  },

  getLiveMood() {
    if (this.moodOverride) return this.moodOverride;
    const reg = (typeof MarketEventSystem !== 'undefined') ? MarketEventSystem.getActive() : null;
    if (typeof player !== 'undefined' && player.hp < 45) return 'bearish';
    if (reg && (reg.id === 'FLASH_CRASH' || reg.id === 'crash')) return 'bearish';
    if (reg && (reg.id === 'EARNINGS' || reg.id === 'SHORT_SQUEEZE' || reg.id === 'FOMC_CUT' || (reg.aiMult && reg.aiMult > 1.1))) return 'bullish';
    if (typeof QuantHQSystem !== 'undefined' && QuantHQSystem.built.aiCore) return 'bullish';
    return 'neutral';
  },

  getTelemetry() {
    const ms = typeof MonumentSystem !== 'undefined' ? MonumentSystem : { powerTimer: 0, greenOpen: false, blueOpen: false, fedCracked: false, hackState: 'locked', inv: { fuses: 0, green: false, blue: false, red: false, tech: 0, gpu: 0, fiber: 0 } };
    const rm = typeof RoadmapSystem !== 'undefined' ? RoadmapSystem : { done: {}, netWorth: 10000, getRank: () => ({ id: 1, title: 'Rank 1: Street Intern' }) };
    const hq = typeof QuantHQSystem !== 'undefined' ? QuantHQSystem : { built: {}, acquired: {}, getTier: () => 1 };
    const rawReg = typeof MarketEventSystem !== 'undefined' ? MarketEventSystem.getActive() : { name: 'STEADY SESSION', aiMult: 1.0, id: 'NORMAL' };
    const reg = { ...rawReg, title: rawReg.name || rawReg.title || 'STEADY WALL ST SESSION' };
    const aliveSci = typeof NPCSystem !== 'undefined' ? NPCSystem.scientists.filter(s => s.alive).length : 0;

    const monDone = [ms.powerTimer > 0 || ms.greenOpen || ms.blueOpen, ms.greenOpen, ms.blueOpen, ms.hackState === 'looted', ms.fedCracked].filter(Boolean).length;
    const buildsDone = Object.values(hq.built).filter(Boolean).length;
    const scoreRaw = 2.4 + monDone * 0.9 + buildsDone * 0.5 + (ms.inv.gpu > 0 ? 0.5 : 0) + (player.hp / 100) * 1.1;
    const readiness = Math.max(0.5, Math.min(10.0, Number(scoreRaw.toFixed(1))));

    const signalDir = reg.id === 'FLASH_CRASH' ? -1 : (reg.aiMult > 1.05 ? 1 : 0);
    const craftReady = typeof HQ_BUILDS !== 'undefined' ? HQ_BUILDS.filter(b => !hq.built[b.id] && player.scrap >= b.cost.scrap && ms.inv.tech >= b.cost.tech && ms.inv.gpu >= b.cost.gpu && ms.inv.fiber >= b.cost.fiber && ms.inv.fuses >= b.cost.fuse).length : 0;
    const driftStatus = player.hp < 50 ? 'REBALANCE' : (craftReady > 0 ? 'DRIFT' : 'OPTIMAL');
    const driftPct = player.hp < 50 ? `-${100 - Math.round(player.hp)}% HP` : (craftReady > 0 ? `${craftReady} HQ READY` : '0.0% NOMINAL');
    const volRegime = reg.id === 'FLASH_CRASH' ? 'ELEVATED' : (aliveSci >= 3 && player.hp < 80 ? 'ELEVATED' : reg.aiMult > 1.2 ? 'NORMAL' : 'LOW');
    const winRate = Math.min(99, 58 + buildsDone * 5 + Object.values(hq.acquired).filter(Boolean).length * 4);

    return { readiness, signalDir, mult: reg.aiMult || 1.0, reg, driftStatus, driftPct, volRegime, winRate, monDone, buildsDone, craftReady, aliveSci, ms, rm, hq };
  },

  // Compute smart contextual hint + autonomous navigation target based on live game state
  buildSmartAnalysis(topic = 'hint') {
    const t = this.getTelemetry();
    const { ms, rm, hq, reg } = t;
    const isQ = this.vocab === 'quant';
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const mkSteps = (s1, s2, s3, s4, s5) => [
      { code: 'S1', label: s1[0], tone: s1[1] },
      { code: 'S2', label: s2[0], tone: s2[1] },
      { code: 'S3', label: s3[0], tone: s3[1] },
      { code: 'S4', label: s4[0], tone: s4[1] },
      { code: 'S5', label: s5[0], tone: s5[1] }
    ];

    if (topic === 'market' || topic === 'briefing') {
      const mSys = typeof MarketEventSystem !== 'undefined' ? MarketEventSystem : null;
      const bullish = reg.aiMult >= 1.2;
      const bearish = reg.id === 'FLASH_CRASH' || reg.id === 'crash';
      const pb = reg.playbook || {};
      const timeLeft = mSys ? mSys.formatMMSS(mSys.timer) : '4:00';
      const perpStr = mSys ? mSys.getPerpetualSummary() : '';
      const doneNote = mSys && mSys.completedThisEvent ? 'STATUS: COMPLETED & KEPT IN PERPETUITY!' : (pb.nextStep || '');
      const title = topic === 'briefing'
        ? (isQ ? 'MORNING INSTITUTIONAL TELEMETRY BRIEFING' : 'WALL STREET DAILY GAME BRIEFING')
        : (isQ ? `LIQUIDITY PLAYBOOK: ${reg.title} (${timeLeft})` : `WHAT TO DO NEXT: ${reg.title} (${timeLeft})`);
      const body = isQ
        ? `Active Regime: ${reg.title} (${(mSys ? mSys.getAiMult() : reg.aiMult).toFixed(2)}× effective AI Alpha | Window: ${timeLeft}). ${doneNote} ${pb.permLabel ? `Perpetual Unlock: ${pb.permLabel}.` : ''} ${perpStr}`
        : `Active Liquidity Event: "${reg.title}" (${timeLeft} remaining — click ⏸ Hold on the Market Tape anytime if you want extra time!). ${doneNote} ${pb.permLabel ? `Completing this locks "${pb.permLabel}" permanently in perpetuity.` : ''} ${perpStr}`;
      return {
        id: 'msg-' + Date.now() + Math.random().toString(16).slice(2, 6),
        kind: 'verdict',
        tag: topic === 'briefing' ? 'MORNING BRIEFING' : 'LIQUIDITY PLAYBOOK',
        persona: 'Quant Strategist',
        time: timeStr,
        tone: (mSys && mSys.completedThisEvent) ? 'emerald' : (bearish ? 'rose' : bullish ? 'emerald' : 'cyan'),
        title, body,
        kpis: [
          { lbl: 'AI MULT', val: `${(mSys ? mSys.getAiMult() : reg.aiMult).toFixed(2)}×`, col: bullish ? '#00e676' : bearish ? '#ff5252' : '#00f2fe' },
          { lbl: 'WINDOW', val: timeLeft, col: '#f5c841' },
          { lbl: 'KEPT ∞', val: `${mSys ? mSys.completedTotal : 0} DONE`, col: '#00e676' },
          { lbl: 'HQ TIER', val: `T${hq.getTier()}`, col: '#a855f7' }
        ],
        steps: mkSteps(
          ['Tape Ingest', 'cyan'],
          [reg.id.toUpperCase(), bearish ? 'rose' : 'emerald'],
          [`${timeLeft}`, 'cyan'],
          [mSys && mSys.completedThisEvent ? 'Kept ∞' : 'Act Now', mSys && mSys.completedThisEvent ? 'emerald' : 'rose'],
          ['Trace 3D', 'cyan']
        ),
        nav: { label: 'Open 3D Pipeline Brain [P]', action: 'pipeline' }
      };
    }

    if (topic === 'hq') {
      const nextBuild = typeof HQ_BUILDS !== 'undefined' ? HQ_BUILDS.find(b => !hq.built[b.id]) : null;
      const body = nextBuild
        ? (isQ
          ? `Next Capital Allocation Target: ${nextBuild.name}. Required CapEx: ${nextBuild.cost.scrap} Scrap, ${nextBuild.cost.tech} Tech, ${nextBuild.cost.gpu} Tensor GPU, ${nextBuild.cost.fiber} Fiber, ${nextBuild.cost.fuse} Fuse. Current Inventory: ${Math.floor(player.scrap)} Scrap, ${ms.inv.tech} Tech, ${ms.inv.gpu} GPU, ${ms.inv.fiber} Fiber, ${ms.inv.fuses} Fuse. ${t.craftReady > 0 ? 'STATUS: FULLY FUNDED — execute build inside QI HQ [B] immediately.' : 'Action: Scavenge highlighted NVDA GPU & Optical Fiber pickups around NYSE, Fulton & Battery Park.'}`
          : `Next HQ upgrade to build: "${nextBuild.name}". You need ${nextBuild.cost.scrap} Scrap, ${nextBuild.cost.tech} Tech, ${nextBuild.cost.gpu} GPU, and ${nextBuild.cost.fiber} Fiber. You currently have ${Math.floor(player.scrap)} Scrap, ${ms.inv.tech} Tech, ${ms.inv.gpu} GPU, ${ms.inv.fiber} Fiber. ${t.craftReady > 0 ? 'You have everything ready — open QI HQ [B] and click Build!' : 'Loot crates and glowing cyan/blue GPU pickups around the map to finish it!'}`)
        : 'All 6 QuantInvests.com HQ subsystems & the Autonomous AI Model Core are ONLINE! Focus on M&A acquisitions inside QI HQ [B] to unlock the 5× Sovereign Investment Bank multiplier.';
      return {
        id: 'msg-' + Date.now() + Math.random().toString(16).slice(2, 6),
        kind: 'verdict',
        tag: 'HQ ARCHITECT',
        persona: 'HQ Architect',
        time: timeStr,
        tone: t.craftReady > 0 ? 'emerald' : 'cyan',
        title: nextBuild ? `HQ BUILD PLAN: ${nextBuild.name.toUpperCase()}` : 'QUANTINVESTS HQ — MAX TIER ONLINE',
        body,
        kpis: [
          { lbl: 'SCRAP', val: `${Math.floor(player.scrap)}`, col: '#d4af37' },
          { lbl: 'TECH', val: `${ms.inv.tech}`, col: '#00f2fe' },
          { lbl: 'NVDA GPU', val: `${ms.inv.gpu}`, col: '#38bdf8' },
          { lbl: 'FIBER', val: `${ms.inv.fiber}`, col: '#a855f7' }
        ],
        steps: mkSteps(
          ['Offices', hq.built.offices ? 'emerald' : 'cyan'],
          ['6-Mon PCs', hq.built.workstations ? 'emerald' : 'cyan'],
          ['Co-Lo Fiber', hq.built.fiber ? 'emerald' : 'cyan'],
          ['GPU Cluster', hq.built.gpuCluster ? 'emerald' : 'cyan'],
          ['AI Core', hq.built.aiCore ? 'emerald' : 'rose']
        ),
        nav: { label: 'Open QuantInvests HQ [B]', action: 'hq' }
      };
    }

    if (topic === 'threats') {
      const body = isQ
        ? `Perimeter Threat Assessment: ${t.aliveSci} hostile Hazmat Scientist patrols active (NYSE & Fed Reserve sectors). Operator Vitals: ${Math.round(player.hp)}% HP. Countermeasures: Deploy tactical EMP [F] to disable nearby patrols, use Medkit [H] to restore integrity, or relocate to Trinity Church Safe Zone (zero radiation, active friendly auto-turret).`
        : `There are ${t.aliveSci} Hazmat Scientists patrolling near NYSE & the Fed Reserve, and your health is ${Math.round(player.hp)}%. Press [F] to stun them with your EMP pulse, press [H] to heal, or head west down Wall St to Trinity Church Safe Zone to recover safely!`;
      return {
        id: 'msg-' + Date.now() + Math.random().toString(16).slice(2, 6),
        kind: 'verdict',
        tag: 'RISK SENTINEL',
        persona: 'Risk Sentinel',
        time: timeStr,
        tone: player.hp < 60 ? 'rose' : 'emerald',
        title: player.hp < 60 ? 'DEFENSIVE ALERT — LOW OPERATOR VITALS' : 'PERIMETER SCAN — THREAT MATRIX',
        body,
        kpis: [
          { lbl: 'HEALTH', val: `${Math.round(player.hp)}%`, col: player.hp < 60 ? '#ff5252' : '#00e676' },
          { lbl: 'HAZMATS', val: `${t.aliveSci} ACTIVE`, col: '#f59e0b' },
          { lbl: 'SAFE ZONE', val: 'TRINITY', col: '#00e676' },
          { lbl: 'EMP KEY', val: '[F] READY', col: '#00f2fe' }
        ],
        steps: mkSteps(['Bio-Scan', 'cyan'], [`HP ${Math.round(player.hp)}%`, player.hp < 60 ? 'rose' : 'emerald'], ['EMP [F]', 'cyan'], ['Heal [H]', 'emerald'], ['Trinity Safe', 'emerald']),
        nav: { label: 'Jump to Trinity Safe Tunnel', action: 'spot', spot: 'tunnelWest' }
      };
    }

    if (topic === 'loot') {
      const remaining = typeof pickups !== 'undefined' ? pickups.filter(p => !p.taken) : [];
      const nearestGpu = remaining.find(p => p.kind === 'gpu');
      const nearestCard = remaining.find(p => p.kind === 'green' || p.kind === 'blue' || p.kind === 'red');
      const nearestFuse = remaining.find(p => p.kind === 'fuse');
      const list = [nearestGpu, nearestCard, nearestFuse].filter(Boolean).map(p => `${p.label} @ (${Math.round(p.x)}, ${Math.round(p.z)})`).join(' • ');
      const body = remaining.length
        ? `Active Scanner Lock (${remaining.length} uncollected pickups across Lower Manhattan): ${list || remaining.slice(0, 3).map(p => p.label).join(' • ')}. Every NVDA Tensor GPU & Fiber Relay directly accelerates your QuantInvests HQ AI Core build.`
        : 'All field pickups have been harvested! Check loot crates or open QI HQ [B] to invest your scavenged electronics.';
      return {
        id: 'msg-' + Date.now() + Math.random().toString(16).slice(2, 6),
        kind: 'verdict',
        tag: 'HARDWARE SCAN',
        persona: 'NVDA GPU Specialist',
        time: timeStr,
        tone: 'cyan',
        title: `NVDA GPU & KEYCARD RADAR (${remaining.length} SIGNALS)`,
        body,
        kpis: [
          { lbl: 'GPUs HELD', val: `${ms.inv.gpu}`, col: '#38bdf8' },
          { lbl: 'FIBER HELD', val: `${ms.inv.fiber}`, col: '#a855f7' },
          { lbl: 'FUSES', val: `${ms.inv.fuses}`, col: '#f59e0b' },
          { lbl: 'OPEN SIGNALS', val: `${remaining.length}`, col: '#00f2fe' }
        ],
        steps: mkSteps(['Radar Sweep', 'cyan'], ['NVDA GPUs', 'cyan'], ['Keycards', 'emerald'], ['Optical Fiber', 'cyan'], ['Pin Waypoint', 'emerald']),
        nav: nearestGpu
          ? { label: `Pin Waypoint: ${nearestGpu.label}`, action: 'waypoint', x: nearestGpu.x, z: nearestGpu.z, name: nearestGpu.label, color: '#38bdf8' }
          : { label: 'Open Blueprint Map [G]', action: 'map' }
      };
    }

    if (topic === 'cafe') {
      const done = typeof StoryDialogue !== 'undefined' && StoryDialogue.donDealDone;
      const body = done
        ? 'Your Broad Street Syndicate handshake with Don Salvatore Bellini is complete! Stop by Marco at the mahogany espresso bar anytime for a free Double Wall Street Espresso (+35 HP & 100% Stamina), or check in with Vinny on the sidewalk for live Hazmat lookout reports.'
        : 'Café Bellini sits on the SW corner of Broad & Wall St (red-and-cream striped awning). Talk to Vinny on the curb, grab a Double Espresso from Marco (+35 HP & full stamina), and walk past the crimson velvet curtain to meet Don Salvatore Bellini for +75 Scrap, +1 B1 Electric Fuse, +$5,000 Net Worth & Syndicate Co-Lo Fiber!';
      return {
        id: 'msg-' + Date.now() + Math.random().toString(16).slice(2, 6),
        kind: 'verdict',
        tag: 'SYNDICATE INTEL',
        persona: 'Monument Scout',
        time: timeStr,
        tone: 'rose',
        title: 'CAFÉ BELLINI — MOBSTER LOUNGE & STORY BRIEF',
        body,
        kpis: [
          { lbl: 'CORNER', val: 'SW BROAD', col: '#ff5252' },
          { lbl: 'ESPRESSO', val: '+35 HP', col: '#00e676' },
          { lbl: 'DON SAL', val: done ? 'ALLIED' : 'WAITING', col: '#f5c841' },
          { lbl: 'LOOT', val: '1 FIBER', col: '#00f2fe' }
        ],
        steps: mkSteps(['Vinny Curb', 'cyan'], ['Marco Bar', 'emerald'], ['Velvet Arch', 'rose'], ['Don Sal', done ? 'emerald' : 'rose'], ['Syndicate Deal', done ? 'emerald' : 'cyan']),
        nav: { label: 'Jump to Café Bellini', action: 'spot', spot: 'cafe' }
      };
    }

    if (topic === 'subway') {
      const body = 'Walk down the green NYC MTA stairs on Wall St (or jump to B1 Subway) to reach the 4/5 Express Platform. Stand on the yellow safety edge when the 3-car stainless-steel train arrives and press [E] to ride straight to Trinity, Fulton Oculus, Battery Park Harbor, or QuantInvests.com HQ — plus insert an Electric Fuse in the B1 Breaker Box to power up NYSE!';
      return {
        id: 'msg-' + Date.now() + Math.random().toString(16).slice(2, 6),
        kind: 'verdict',
        tag: 'TRANSIT ROUTER',
        persona: 'Subway Navigator',
        time: timeStr,
        tone: 'emerald',
        title: 'NYC MTA 4/5 EXPRESS & B1 SUBWAY GUIDE',
        body,
        kpis: [
          { lbl: 'LINE', val: '4/5 EXP', col: '#00e676' },
          { lbl: 'LEVEL', val: 'B1 (-5.8m)', col: '#00f2fe' },
          { lbl: 'POWER', val: ms.powerTimer > 0 ? `${Math.ceil(ms.powerTimer)}s` : 'OFF', col: ms.powerTimer > 0 ? '#00e676' : '#ff5252' },
          { lbl: 'STOPS', val: '4 HUBS', col: '#d4af37' }
        ],
        steps: mkSteps(['Wall St Entry', 'emerald'], ['B1 Platform', 'cyan'], ['Wait 4/5 Train', 'cyan'], ['Press [E]', 'emerald'], ['Fast Transit', 'emerald']),
        nav: { label: 'Jump to B1 Wall St Subway', action: 'spot', spot: 'subway' }
      };
    }

    // Default: Smart Contextual Next-Step Hint!
    let hintTitle = 'NEXT OBJECTIVE: EXPLORE & GROW QUANTINVESTS HQ';
    let hintBody = '';
    let nav = { label: 'Jump to QuantInvests HQ', action: 'spot', spot: 'qiHQ' };
    let tone = 'cyan';

    if (ms.inv.fuses === 0 && ms.powerTimer <= 0 && !ms.greenOpen) {
      hintTitle = 'HINT 1: GRAB AN ELECTRIC FUSE & POWER B1 BREAKER';
      hintBody = isQ
        ? 'NYSE grid circuits are offline. Acquire an Electric Fuse (Charging Bull Plaza or B1 Subway platform) and engage the B1 Subway Fuse Breaker to energize 2F Green/1F Blue card readers and the 11 Wall Service Elevator for 120s.'
        : 'First step: grab a glowing yellow Electric Fuse near Charging Bull Plaza or down in the B1 Subway, then walk up to the B1 Fuse Breaker Box and press [E] to turn NYSE power on for 120 seconds!';
      nav = { label: 'Jump to B1 Subway & Fuse Breaker', action: 'spot', spot: 'subway' };
    } else if (ms.powerTimer <= 0 && ms.inv.fuses > 0 && !ms.greenOpen) {
      hintTitle = 'HINT 2: INSERT YOUR FUSE IN THE B1 SUBWAY BREAKER';
      hintBody = 'You already have an Electric Fuse! Head to the B1 Subway Fuse Breaker Box (red LED) and press [E] to power the NYSE security doors and elevator.';
      nav = { label: 'Jump to B1 Fuse Breaker', action: 'spot', spot: 'subway' };
      tone = 'emerald';
    } else if (!ms.greenOpen) {
      hintTitle = 'HINT 3: SWIPE GREEN KEYCARD AT 2F MEZZANINE OFFICE';
      hintBody = ms.inv.green
        ? 'You hold the Green Keycard! Climb to the NYSE 2F Opening Bell Mezzanine and swipe the West Executive Office door [E] to claim the Blue Keycard & Tensor GPU.'
        : 'Find the Green Keycard in the 11 Wall St Art-Deco Lobby (or Charging Bull Plaza), then bring it up to the NYSE 2F Mezzanine Office.';
      nav = { label: ms.inv.green ? 'Jump to 2F Mezzanine Office' : 'Jump to 11 Wall Lobby [GREEN]', action: 'spot', spot: ms.inv.green ? 'mezzanine' : 'lobby' };
      tone = 'emerald';
    } else if (!ms.blueOpen) {
      hintTitle = 'HINT 4: UNLOCK THE 1F GOLD VAULT WITH BLUE KEYCARD';
      hintBody = 'Bring your Blue Keycard from the 2F Executive Office down to the NYSE 1F Gold Vault Door (East side) and press [E] to secure the Red Keycard & bullion scrap.';
      nav = { label: 'Jump to 1F Gold Vault Door', action: 'spot', spot: 'vault' };
    } else if (ms.hackState !== 'looted') {
      hintTitle = 'HINT 5: RIDE 11 WALL ELEVATOR & HACK 16F CHINOOK CRATE';
      hintBody = 'With NYSE power online, take the 11 Wall St Art-Deco Service Elevator up to the 16F Roof Terrace and press [E] on the Chinook Crate (15s hack timer) for elite GPUs & scrap!';
      nav = { label: 'Jump to 16F Roof Chinook Crate', action: 'spot', spot: 'roof' };
    } else if (!ms.fedCracked) {
      hintTitle = 'HINT 6: CRACK THE FEDERAL RESERVE RED BULLION VAULT';
      hintBody = 'You hold the Red Keycard! Head east to 33 Liberty St (Federal Reserve Bank) and press [E] on the armored Red Vault Door to complete all 5 Monument Stages.';
      nav = { label: 'Jump to Fed Reserve Vault', action: 'spot', spot: 'fedVault' };
      tone = 'rose';
    } else {
      hintTitle = 'ENDGAME: SCALE QUANTINVESTS.COM HQ TO $1B AUM';
      hintBody = 'All 5 Monument puzzles solved! Open QI HQ [B] to finish your Autonomous AI Core and execute M&A deals — or press [P] to inspect the live 3D Neural Pipeline Brain.';
      nav = { label: 'Open QuantInvests HQ [B]', action: 'hq' };
      tone = 'emerald';
    }

    return {
      id: 'msg-' + Date.now() + Math.random().toString(16).slice(2, 6),
      kind: 'verdict',
      tag: 'MISSION HINT',
      persona: 'Monument Scout',
      time: timeStr,
      tone,
      title: hintTitle,
      body: hintBody,
      kpis: [
        { lbl: 'MONUMENTS', val: `${t.monDone}/5`, col: '#00e676' },
        { lbl: 'POWER', val: ms.powerTimer > 0 ? `${Math.ceil(ms.powerTimer)}s` : 'OFF', col: ms.powerTimer > 0 ? '#00e676' : '#ff5252' },
        { lbl: 'READINESS', val: `${t.readiness}/10`, col: '#00f2fe' },
        { lbl: 'RANK', val: `R${rm.getRank().id}`, col: '#d4af37' }
      ],
      steps: mkSteps(
        ['Fuse', ms.powerTimer > 0 || ms.greenOpen ? 'emerald' : 'rose'],
        ['Green 2F', ms.greenOpen ? 'emerald' : 'cyan'],
        ['Blue 1F', ms.blueOpen ? 'emerald' : 'cyan'],
        ['16F Crate', ms.hackState === 'looted' ? 'emerald' : 'cyan'],
        ['Fed Red', ms.fedCracked ? 'emerald' : 'rose']
      ),
      nav
    };
  },

  seedWelcomeFeed() {
    this.messages = [
      this.buildSmartAnalysis('briefing'),
      this.buildSmartAnalysis('hint')
    ];
    this.announcements = [
      { time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), cat: 'SYSTEM', tone: 'cyan', importance: 'low', unread: false, text: 'QuantInvests AI iPad OS online — NVDA Tensor GPU Companion linked. Press [C] anytime for hints, analysis & announcements.' }
    ];
  },

  classifyAlertImportance(cat, text, tone, explicitLevel) {
    if (explicitLevel && ALERT_TIER_META[explicitLevel]) return explicitLevel;
    const c = String(cat || '').toUpperCase();
    const t = String(text || '').toUpperCase();
    if (tone === 'rose' || tone === 'red' || c === 'ALERT' ||
        t.includes('FLASH CRASH') || t.includes('PATROL HELICOPTER') || t.includes('RADIATION') ||
        t.includes('HAZMAT') || t.includes('BLEEDING') || t.includes('WOUNDED') || t.includes('EMERGENCY')) {
      return 'critical';
    }
    if (c === 'RANK' || c === 'PUZZLE' ||
        t.includes('SATELLITE') || t.includes('SQUEEZE') || t.includes('VAULT') || t.includes('CRACKED') ||
        t.includes('MASTERED') || t.includes('PERPETUITY') || t.includes('POWERGRID') || t.includes('AI CORE') ||
        t.includes('CHINOOK') || t.includes('ACT ') || t.includes('MISSION ') || t.includes('EMP JAM') ||
        t.includes('SMUGGLING RUN DELIVERED') || t.includes('ACQUIRED')) {
      return 'high';
    }
    if (c === 'CATALYST' || c === 'MARKET' || c === 'GPU' || c === 'HQ' || c === 'STORY' ||
        t.includes('AIRDROP') || t.includes('CARGO SHIP') || t.includes('SUPPLY SIGNAL') ||
        t.includes('HARDWARE LAB') || t.includes('ALPHA REALIZED')) {
      return 'medium';
    }
    return 'low';
  },

  triggerAlertChime(level, cat = 'EVENT', text = '', isPreview = false) {
    const tier = ALERT_TIER_META[level] ? level : 'medium';
    const meta = ALERT_TIER_META[tier];
    const now = performance.now();

    // Prevent duplicate chimes when showToast() and direct announce() fire back-to-back for the same event,
    // while still allowing a higher-priority alert to interrupt a lower-priority one immediately!
    const withinCooldown = !isPreview && (now - this.lastAlertSoundTime < 1250) && (meta.rank <= this.lastAlertSoundRank);
    if (!withinCooldown) {
      if (isPreview && typeof SoundFX !== 'undefined' && !SoundFX.enabled) {
        SoundFX.enabled = true;
        const sBtn = document.getElementById('btn-sfx');
        if (sBtn) { sBtn.textContent = 'SFX: ON'; sBtn.classList.add('active'); }
      }
      if ((this.alertChimes || isPreview) && typeof SoundFX !== 'undefined' && SoundFX.ipadAlert) {
        SoundFX.ipadAlert(tier, isPreview ? 0 : 0.18);
      }
      this.lastAlertSoundTime = now;
      this.lastAlertSoundRank = meta.rank;
    }

    // Visual flash on the 3D held iPad screen (TEX.ipadScreen) and corner launcher pill!
    this.alertFlash = { level: tier, until: now + meta.flashMs, label: meta.label, color: meta.color, cat: String(cat || 'EVENT').toUpperCase() };
    const pill = document.getElementById('cmp-launcher-pill');
    if (pill) {
      pill.classList.remove('alert-low', 'alert-medium', 'alert-high', 'alert-critical');
      void pill.offsetWidth; // Restart CSS pulse animation
      pill.classList.add('alert-' + tier);
      clearTimeout(this._pillFlashTimer);
      this._pillFlashTimer = setTimeout(() => {
        pill.classList.remove('alert-low', 'alert-medium', 'alert-high', 'alert-critical');
      }, meta.flashMs);
    }
    this.updateHeldIpadTexture(true);
  },

  matchesHistFilter(cat, flt) {
    const c = String(cat || '').toUpperCase();
    if (!flt || flt === 'ALL') return true;
    if (flt === 'CATALYSTS') return c === 'CATALYST' || c === 'MARKET';
    if (flt === 'GPU/LOOT') return c === 'GPU' || c === 'LOOT' || c === 'FIBER' || c === 'SALVAGE';
    if (flt === 'PUZZLES') return c === 'PUZZLE' || c === 'STORY' || c === 'ALERT';
    if (flt === 'HQ') return c === 'HQ' || c === 'RANK' || c === 'SYSTEM';
    return true;
  },

  announce(cat, text, tone = 'cyan', speak = false, importance = null) {
    const now = performance.now();
    const key = cat + ':' + text;
    if (key === this.lastAnnounceKey && now - this.lastAnnounceTime < 2500) return;
    this.lastAnnounceKey = key;
    this.lastAnnounceTime = now;

    const imp = this.classifyAlertImportance(cat, text, tone, importance);
    const normTone = tone === 'red' ? 'rose' : tone;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    this.announcements.unshift({ time, cat, tone: normTone, importance: imp, unread: this.mode === 'minimized', text });
    if (this.announcements.length > 60) this.announcements.pop();

    // Push notable game events into the main HoloMessageCard stream too
    if (cat === 'CATALYST' || cat === 'HQ' || cat === 'RANK' || cat === 'PUZZLE' || cat === 'GPU' || imp === 'critical' || imp === 'high') {
      this.messages.unshift({
        id: 'ann-' + Date.now() + Math.random().toString(16).slice(2, 5),
        kind: 'announce',
        tag: `LIVE ${cat}`,
        importance: imp,
        persona: 'AI-OS Announcer',
        time,
        tone: normTone,
        title: `${cat} ANNOUNCEMENT`,
        body: text,
        kpis: [],
        steps: null,
        nav: cat === 'HQ' ? { label: 'Open QuantInvests HQ [B]', action: 'hq' }
           : cat === 'CATALYST' ? { label: 'Inspect 3D Pipeline [P]', action: 'pipeline' }
           : null
      });
      if (this.messages.length > 18) this.messages.pop();
    }

    if (this.mode === 'minimized') {
      this.unreadCount = Math.min(99, this.unreadCount + 1);
      this.pulseLauncherBadge();
    }
    this.activity = (imp === 'critical' || normTone === 'rose') ? 'alert' : 'thinking';
    clearTimeout(this._actTimer);
    this._actTimer = setTimeout(() => { if (this.activity !== 'speaking' && !this.micActive) this.activity = 'idle'; }, imp === 'critical' ? 3800 : 2400);

    // Fire tiered iPad event alert chime + 3D/HUD urgency pulse!
    this.triggerAlertChime(imp, cat, text, false);

    if (speak || (this.autoSpeakCatalysts && (cat === 'CATALYST' || cat === 'MARKET' || imp === 'critical'))) this.speakText(text);
    this.renderFeed();
    this.renderAnnouncementsStrip();
    this.renderHistoryDrawer();
    this.updateHeldIpadTexture(true);
  },

  askPrompt(rawText) {
    const q = (rawText || '').trim();
    if (!q) return;
    const ql = q.toLowerCase();
    this.activity = 'thinking';
    let topic = 'hint';
    if (ql.includes('market') || ql.includes('catalyst') || ql.includes('vix') || ql.includes('stock') || ql.includes('pipeline')) topic = 'market';
    else if (ql.includes('brief') || ql.includes('summary') || ql.includes('status') || ql.includes('morning')) topic = 'briefing';
    else if (ql.includes('hq') || ql.includes('build') || ql.includes('craft') || ql.includes('server') || ql.includes('m&a') || ql.includes('ai core')) topic = 'hq';
    else if (ql.includes('threat') || ql.includes('rad') || ql.includes('hazmat') || ql.includes('heal') || ql.includes('emp') || ql.includes('safe')) topic = 'threats';
    else if (ql.includes('gpu') || ql.includes('nvda') || ql.includes('card') || ql.includes('fuse') || ql.includes('fiber') || ql.includes('loot')) topic = 'loot';
    else if (ql.includes('subway') || ql.includes('train') || ql.includes('4/5') || ql.includes('tunnel') || ql.includes('mta')) topic = 'subway';
    else if (ql.includes('cafe') || ql.includes('café') || ql.includes('mob') || ql.includes('bellini') || ql.includes('espresso') || ql.includes('story') || ql.includes('don')) topic = 'cafe';

    const card = this.buildSmartAnalysis(topic);
    card.promptEcho = q;
    this.messages.unshift(card);
    if (this.messages.length > 18) this.messages.pop();
    if (this.activeTab !== 'feed') this.setTab('feed');
    this.renderFeed();
    this.renderTelemetry();
    this.updateHeldIpadTexture(true);
    if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    clearTimeout(this._actTimer);
    this._actTimer = setTimeout(() => { if (this.activity === 'thinking') this.activity = 'idle'; }, 1400);
  },

  runNavAction(nav) {
    if (!nav) return;
    if (nav.action === 'pipeline' && typeof togglePipelineModal === 'function') {
      this.setMode('minimized');
      togglePipelineModal(true);
    } else if (nav.action === 'hq' && typeof toggleHQModal === 'function') {
      this.setMode('minimized');
      toggleHQModal(true);
    } else if (nav.action === 'map' && typeof toggleMap === 'function') {
      this.setMode('minimized');
      toggleMap(true);
    } else if (nav.action === 'spot' && nav.spot && typeof SPOTS !== 'undefined' && SPOTS[nav.spot]) {
      const s = SPOTS[nav.spot];
      player.x = s.x; player.footY = s.y; player.z = s.z;
      if (typeof snapPlayerHeading === 'function') snapPlayerHeading(s.yaw, s.pitch);
      [orbit.targetX, orbit.targetY, orbit.targetZ, orbit.yaw, orbit.pitch, orbit.dist] = s.orbit;
      setMode(s.mode);
      if (this.mode === 'ipad') this.setMode('minimized');
      showToast(`AI iPAD NAVIGATION -> ${s.label.toUpperCase()}`);
    } else if (nav.action === 'waypoint') {
      activeWaypoint = { x: nav.x, z: nav.z, name: nav.name || 'AI PIN', color: nav.color || '#00f2fe' };
      showToast(`AI iPAD WAYPOINT PINNED: ${activeWaypoint.name}`);
    }
  },

  // Speech Synthesis & Mic FFT (Chromium-safe: local voice priority, cancel/resume delay & GC guard!)
  speakText(text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    if (!('speechSynthesis' in window)) {
      if (typeof SoundFX !== 'undefined' && SoundFX.voiceCadence) SoundFX.voiceCadence(1.1);
      showToast('🔇 Browser Speech Synthesis unavailable — open http://127.0.0.1:8123/ in Chrome or Edge for Voice HUD!');
      return;
    }
    try {
      const ss = window.speechSynthesis;
      const wasBusy = ss.speaking || ss.pending;
      clearTimeout(this._ttsTimer);
      clearTimeout(this._ttsWatchdog);
      if (wasBusy) ss.cancel();
      const fire = (useDefaultVoice = false) => {
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = 'en-US';
        u.rate = this.speechRate;
        u.pitch = this.speechPitch;
        u.volume = 1.0;
        if (!useDefaultVoice) {
          const vs = ss.getVoices() || [];
          let pick = null;
          if (this.selectedVoiceURI) {
            pick = vs.find(v => (v.voiceURI || v.name) === this.selectedVoiceURI) || null;
          }
          if (!pick) {
            pick = vs.find(v => v.localService && /^en/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || vs[0];
          }
          if (pick) u.voice = pick;
        }
        this._curUtterance = u;
        let started = false;
        u.onstart = () => { started = true; clearTimeout(this._ttsWatchdog); this.activity = 'speaking'; this.syncVoiceUI(); };
        u.onend = () => { clearTimeout(this._ttsWatchdog); this.activity = this.micActive ? 'listening' : 'idle'; this.syncVoiceUI(); };
        u.onerror = () => {
          clearTimeout(this._ttsWatchdog);
          if (!useDefaultVoice) { fire(true); return; }
          this.activity = this.micActive ? 'listening' : 'idle'; this.syncVoiceUI();
          if (typeof SoundFX !== 'undefined' && SoundFX.voiceCadence) SoundFX.voiceCadence(1.1);
        };
        try { if (ss.paused) ss.resume(); } catch (_) {}
        ss.speak(u);
        this.activity = 'speaking';
        this.syncVoiceUI();
        this._ttsWatchdog = setTimeout(() => {
          if (started || this._curUtterance !== u) return;
          if (!useDefaultVoice) { try { ss.cancel(); } catch (_) {} this._ttsTimer = setTimeout(() => fire(true), 60); }
          else {
            this.activity = this.micActive ? 'listening' : 'idle'; this.syncVoiceUI();
            if (typeof SoundFX !== 'undefined' && SoundFX.voiceCadence) SoundFX.voiceCadence(1.1);
            showToast('🔇 Browser Speech TTS is muted in this embedded tab — open http://127.0.0.1:8123/ in Chrome or Edge for full voice!');
          }
        }, 950);
      };
      if (wasBusy) this._ttsTimer = setTimeout(() => fire(false), 60);
      else fire(false);
    } catch (_) {}
  },

  stopSpeech() {
    clearTimeout(this._ttsTimer);
    clearTimeout(this._ttsWatchdog);
    this._curUtterance = null;
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    this.activity = this.micActive ? 'listening' : 'idle';
    this.syncVoiceUI();
  },

  async toggleMic() {
    if (this.micActive) {
      this.micActive = false;
      if (this.micStream) { this.micStream.getTracks().forEach(t => t.stop()); this.micStream = null; }
      if (this.micCtx) { try { this.micCtx.close(); } catch (_) {} this.micCtx = null; }
      this.micAnalyser = null; this.micData = null;
      this.activity = 'idle';
      this.syncVoiceUI();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('Microphone unavailable in this browser context — using synthesized audio wave.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      const src = ctx.createMediaStreamSource(stream);
      const an = ctx.createAnalyser();
      an.fftSize = 128;
      src.connect(an);
      this.micStream = stream; this.micCtx = ctx; this.micAnalyser = an;
      this.micData = new Uint8Array(an.frequencyBinCount);
      this.micActive = true;
      this.activity = 'listening';
      this.syncVoiceUI();
      showToast('AI iPAD MIC ACTIVE — Live audio spectrum engaged!');
    } catch (_) {
      showToast('Mic permission declined — staying on synthesized telemetry waveform.');
    }
  },

  syncVoiceUI() {
    const st = document.getElementById('cmp-voice-status');
    if (st) {
      st.textContent = this.activity === 'speaking' ? '● BROADCASTING (TTS)' : this.micActive ? '● MIC ACTIVE' : '● IDLE STANDBY';
      st.style.color = this.activity === 'speaking' ? '#a855f7' : this.micActive ? '#00e676' : '#00f2fe';
    }
    const mb = document.getElementById('cmp-mic-btn');
    if (mb) {
      mb.classList.toggle('active', this.micActive);
      mb.textContent = this.micActive ? '🎙 Mic Active' : '🎙 Audio Input';
    }
    const pb = document.getElementById('cmp-speak-btn');
    if (pb) pb.textContent = this.activity === 'speaking' ? '■ Stop Speech' : '🔊 Play Voice';
    const vcBtn = document.getElementById('cmp-voice-chime-toggle');
    if (vcBtn) {
      vcBtn.classList.toggle('active', this.alertChimes);
      vcBtn.textContent = this.alertChimes ? '🔔 Alert Chimes: ON' : '🔕 Alert Chimes: OFF';
    }
    const hcBtn = document.getElementById('cmp-chime-toggle');
    if (hcBtn) {
      hcBtn.classList.toggle('active', this.alertChimes);
      hcBtn.textContent = this.alertChimes ? '🔔 Chimes: ON' : '🔕 Chimes: OFF';
    }
  },

  // Window Modes & Chrome
  setMode(newMode) {
    this.mode = newMode;
    if (newMode === 'ipad') {
      if (typeof closeAllModals === 'function') closeAllModals('companion');
      if (typeof clearHeldKeys === 'function') clearHeldKeys();
      this.unreadCount = 0;
    } else if (newMode === 'floating') {
      this.unreadCount = 0;
      this.applyFloatRect();
    }
    this.updateModeClasses();
    this.renderTelemetry();
    this.renderFeed();
    this.renderAnnouncementsStrip();
    this.renderHistoryDrawer();
    if (this.activeTab === 'core') this.renderCoreView();
    this.pulseLauncherBadge();
  },

  toggle(forceMode) {
    if (typeof forceMode === 'string') { this.setMode(forceMode); return; }
    if (this.mode === 'minimized') this.setMode('ipad');
    else this.setMode('minimized');
  },

  setTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll('.cmp-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    document.querySelectorAll('.cmp-pane').forEach(p => p.classList.toggle('active', p.id === 'cmp-pane-' + tab));
    if (tab === 'core') this.renderCoreView();
    if (tab === 'mind') this.renderMindBar();
    if (tab === 'voice') { this.populateVoices(); this.syncVoiceUI(); }
  },

  setDimmer(d) {
    this.dimmer = d;
    const shell = document.getElementById('cmp-ipad-shell');
    if (shell) {
      shell.classList.remove('dim-solid', 'dim-glass', 'dim-clear');
      shell.classList.add('dim-' + d);
    }
    document.querySelectorAll('.cmp-dim-btn').forEach(b => b.classList.toggle('active', b.dataset.dim === d));
  },

  setVocab(v) {
    this.vocab = v;
    document.querySelectorAll('.cmp-voc-btn').forEach(b => b.classList.toggle('active', b.dataset.voc === v));
    const inp = document.getElementById('cmp-prompt-input');
    if (inp) {
      inp.placeholder = v === 'quant'
        ? 'Ask Quant Companion (e.g. "Catalyst alpha?", "HQ build CapEx?", "NVDA GPU scan")...'
        : 'Ask your Wall St Assistant (e.g. "What should I do next?", "Where are keycards?", "Subway?")...';
    }
    this.renderFollowupChips();
  },

  updateModeClasses() {
    const bd = document.getElementById('companion-backdrop');
    const shell = document.getElementById('cmp-ipad-shell');
    const pill = document.getElementById('cmp-launcher-pill');
    const hudBtn = document.getElementById('btn-companion');
    if (!bd || !shell || !pill) return;

    bd.classList.toggle('open', this.mode === 'ipad');
    shell.classList.toggle('mode-ipad', this.mode === 'ipad');
    shell.classList.toggle('mode-floating', this.mode === 'floating');
    shell.classList.toggle('open', this.mode !== 'minimized');
    pill.style.display = this.mode === 'minimized' ? 'flex' : 'none';
    if (hudBtn) hudBtn.classList.toggle('active', this.mode !== 'minimized');

    if (this.mode === 'ipad') {
      shell.style.left = ''; shell.style.top = ''; shell.style.width = ''; shell.style.height = '';
    } else if (this.mode === 'floating') {
      this.applyFloatRect();
    }
    const modeBtn = document.getElementById('cmp-detach-btn');
    if (modeBtn) modeBtn.textContent = this.mode === 'floating' ? '⬚ Dock iPad' : '❐ Float HUD';
  },

  applyFloatRect() {
    const shell = document.getElementById('cmp-ipad-shell');
    if (!shell || this.mode !== 'floating') return;
    const w = Math.max(340, Math.min(920, this.floatRect.w));
    const h = Math.max(420, Math.min(Math.floor(window.innerHeight * 0.90), this.floatRect.h));
    let x = this.floatRect.x === null ? window.innerWidth - w - 20 : this.floatRect.x;
    let y = this.floatRect.y;
    // Magnetic 35px edge snap & viewport clamp
    if (x < 35) x = 14;
    else if (window.innerWidth - (x + w) < 35) x = window.innerWidth - w - 14;
    if (y < 60) y = 56;
    else if (window.innerHeight - (y + h) < 35) y = window.innerHeight - h - 14;
    x = Math.max(10, Math.min(window.innerWidth - w - 10, x));
    y = Math.max(54, Math.min(window.innerHeight - h - 10, y));
    this.floatRect = { x, y, w, h };
    shell.style.left = x + 'px';
    shell.style.top = y + 'px';
    shell.style.width = w + 'px';
    shell.style.height = h + 'px';
  },

  pulseLauncherBadge() {
    const b = document.getElementById('cmp-unread-badge');
    if (!b) return;
    b.style.display = this.unreadCount > 0 ? 'flex' : 'none';
    b.textContent = this.unreadCount > 9 ? '9+' : String(this.unreadCount);
  },

  // =========================================================================
  // 3. DOM RENDERERS (TelemetryRings, HoloMessageCard, Announcements, Roster)
  // =========================================================================
  renderTelemetry() {
    const t = this.getTelemetry();
    const pal = COMPANION_PALETTES[this.getLiveMood()];

    // Compact header strip
    const compact = document.getElementById('cmp-compact-rings');
    if (compact) {
      const sigTxt = t.signalDir > 0 ? '+1 SURGE' : t.signalDir < 0 ? '-1 STRESS' : '0 NEUTRAL';
      const sigCol = t.signalDir > 0 ? '#00e676' : t.signalDir < 0 ? '#ff5252' : '#00f2fe';
      const drCol = t.driftStatus === 'OPTIMAL' ? '#00e676' : t.driftStatus === 'DRIFT' ? '#f59e0b' : '#ff5252';
      compact.innerHTML = `
        <span class="cmp-ring-pill" style="border-color:rgba(${pal.rgb},0.45); color:${pal.primary};">SCORE <b>${t.readiness.toFixed(1)}</b>/10</span>
        <span class="cmp-ring-pill" style="color:${sigCol};">SIG <b>${sigTxt}</b> (${t.mult.toFixed(1)}×)</span>
        <span class="cmp-ring-pill" style="color:${drCol};">DRIFT <b>${t.driftStatus}</b></span>
        <span class="cmp-ring-pill" style="color:#a855f7;">VOL <b>${t.volRegime}</b></span>
      `;
    }

    // Mini launcher score readout
    const miniSub = document.getElementById('cmp-launcher-sub');
    if (miniSub) miniSub.textContent = `${t.readiness.toFixed(1)}/10 • ${t.mult.toFixed(1)}× • Alt+C`;

    // Hero status pills
    const stPill = document.getElementById('cmp-state-pill');
    if (stPill) {
      const map = { idle: 'ONLINE', thinking: 'SYNTHESIZING...', speaking: 'SPEAKING (TTS)', listening: 'LISTENING', alert: 'ALERT TRIGGERED' };
      stPill.textContent = map[this.activity] || 'ONLINE';
      stPill.style.color = this.activity === 'alert' ? '#ff5252' : this.activity === 'speaking' ? '#a855f7' : pal.primary;
    }
    const rgPill = document.getElementById('cmp-regime-pill');
    if (rgPill) {
      rgPill.textContent = pal.label;
      rgPill.style.color = pal.primary;
    }

    // 4-Card TelemetryRings HTML (used in CORE tab & MIND->CORE subview)
    const pct = (t.readiness / 10);
    const circ = 2 * Math.PI * 26;
    const offset = circ * (1 - pct);
    const sigCol = t.signalDir > 0 ? '#00e676' : t.signalDir < 0 ? '#ff5252' : '#00f2fe';
    const drCol = t.driftStatus === 'OPTIMAL' ? '#00e676' : t.driftStatus === 'DRIFT' ? '#f59e0b' : '#ff5252';
    const cardsHtml = `
      <div class="cmp-kpi-card">
        <div class="cmp-kpi-lbl">READINESS INDEX</div>
        <div style="display:flex; align-items:center; gap:10px; margin-top:4px;">
          <svg width="62" height="62" viewBox="0 0 64 64" style="transform:rotate(-90deg); flex-shrink:0;">
            <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="5"></circle>
            <circle cx="32" cy="32" r="26" fill="none" stroke="${pal.primary}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
          </svg>
          <div>
            <div style="font-size:20px; font-weight:900; font-family:monospace; color:${pal.primary};">${t.readiness.toFixed(1)}<span style="font-size:11px; color:#64748b;">/10</span></div>
            <div style="font-size:10px; color:#94a3b8;">${t.monDone}/5 Monuments • ${t.buildsDone}/6 HQ</div>
          </div>
        </div>
      </div>
      <div class="cmp-kpi-card">
        <div class="cmp-kpi-lbl">SIGNAL &amp; GAIN</div>
        <div style="display:flex; align-items:center; gap:8px; margin-top:8px;">
          <span class="cmp-badge-pill" style="background:rgba(0,242,254,0.12); color:${sigCol}; border-color:${sigCol};">${t.signalDir > 0 ? '+1 BULL' : t.signalDir < 0 ? '-1 STRESS' : '0 FLAT'}</span>
          <span style="font-size:20px; font-weight:900; font-family:monospace; color:#f8fafc;">${t.mult.toFixed(1)}×</span>
        </div>
        <div style="font-size:10px; color:#94a3b8; margin-top:6px;">${t.reg.title}</div>
      </div>
      <div class="cmp-kpi-card">
        <div class="cmp-kpi-lbl">DRIFT &amp; CAPEX</div>
        <div style="font-size:18px; font-weight:900; font-family:monospace; color:${drCol}; margin-top:8px;">${t.driftStatus}</div>
        <div style="font-size:11px; font-family:monospace; color:#cbd5e1; margin-top:4px;">${t.driftPct}</div>
        <div style="font-size:10px; color:#64748b; margin-top:2px;">NVDA GPUs: ${t.ms.inv.gpu} • Tech: ${t.ms.inv.tech}</div>
      </div>
      <div class="cmp-kpi-card">
        <div class="cmp-kpi-lbl">VOLATILITY &amp; EDGE</div>
        <div style="display:flex; justify-content:space-between; align-items:baseline; margin-top:8px;">
          <span style="font-size:16px; font-weight:900; font-family:monospace; color:#a855f7;">${t.volRegime}</span>
          <span style="font-size:18px; font-weight:900; font-family:monospace; color:#00e676;">${t.winRate}%</span>
        </div>
        <div style="font-size:10px; color:#94a3b8; margin-top:6px;">AI Model Win Rate • ${t.aliveSci} Hazmats Active</div>
      </div>
    `;
    const coreRings = document.getElementById('cmp-core-rings');
    if (coreRings) coreRings.innerHTML = cardsHtml;
    const mindCoreRings = document.getElementById('cmp-mind-core-rings');
    if (mindCoreRings) mindCoreRings.innerHTML = cardsHtml;
  },

  renderAnnouncementsStrip() {
    const el = document.getElementById('cmp-announce-ticker');
    const cnt = document.getElementById('cmp-hist-count');
    if (cnt) cnt.textContent = String(this.announcements.length);
    if (!el) return;
    const latest = this.announcements[0];
    if (!latest) return;
    const col = latest.tone === 'emerald' ? '#00e676' : latest.tone === 'rose' ? '#ff5252' : latest.tone === 'gold' ? '#d4af37' : '#00f2fe';
    const imp = latest.importance && ALERT_TIER_META[latest.importance] ? latest.importance : 'low';
    const impTag = ALERT_TIER_META[imp].tag;
    el.innerHTML = `<span class="cmp-imp-badge imp-${imp}">${impTag}</span><span class="cmp-ann-tag" style="color:${col}; border-color:${col};">● ${latest.cat}</span><span class="cmp-ann-txt">${latest.text}</span><span class="cmp-ann-time">${latest.time}</span>`;
  },

  renderHistoryDrawer() {
    const drawer = document.getElementById('cmp-hist-drawer');
    const list = document.getElementById('cmp-hist-list');
    const autoBtn = document.getElementById('cmp-autospeak-btn');
    const chimeBtn = document.getElementById('cmp-chime-toggle');
    if (drawer) drawer.classList.toggle('open', this.histDrawerOpen);
    if (autoBtn) {
      autoBtn.classList.toggle('active', this.autoSpeakCatalysts);
      autoBtn.textContent = this.autoSpeakCatalysts ? '🔊 Auto-Speak: ON' : '🔊 Auto-Speak: OFF';
    }
    if (chimeBtn) {
      chimeBtn.classList.toggle('active', this.alertChimes);
      chimeBtn.textContent = this.alertChimes ? '🔔 Chimes: ON' : '🔕 Chimes: OFF';
    }
    document.querySelectorAll('.cmp-hflt').forEach(b => b.classList.toggle('active', b.dataset.hflt === this.histFilter));
    if (!list) return;
    const rows = this.announcements.filter(a => this.matchesHistFilter(a.cat, this.histFilter));
    if (!rows.length) {
      list.innerHTML = `<div class="cmp-hist-empty">No announcements recorded in "${this.histFilter}" yet. Explore Lower Manhattan or trigger a Market Catalyst [N]!</div>`;
      return;
    }
    list.innerHTML = rows.map((a, idx) => {
      const col = a.tone === 'emerald' ? '#00e676' : a.tone === 'rose' ? '#ff5252' : a.tone === 'gold' ? '#d4af37' : '#00f2fe';
      const imp = a.importance && ALERT_TIER_META[a.importance] ? a.importance : 'low';
      const impTag = ALERT_TIER_META[imp].tag;
      return `
        <div class="cmp-hist-item ${a.unread ? 'unread' : ''}">
          <span class="cmp-imp-badge imp-${imp}">${impTag}</span>
          <span class="cmp-ann-tag" style="color:${col}; border-color:${col};">${a.cat}</span>
          <span style="flex:1; line-height:1.35;">${a.text}</span>
          <span class="cmp-ann-time">${a.time}</span>
          <button class="cmp-mini-ico" data-hspeak="${idx}" title="Speak announcement">🔊</button>
        </div>
      `;
    }).join('');
    list.querySelectorAll('[data-hspeak]').forEach(btn => {
      btn.onclick = () => {
        const item = rows[Number(btn.dataset.hspeak)];
        if (item) this.speakText(item.text);
      };
    });
  },

  renderGpuRadarWidget() {
    const statsEl = document.getElementById('cmp-gpu-stats-strip');
    const listEl = document.getElementById('cmp-gpu-radar-list');
    const ocBtn = document.getElementById('cmp-gpu-oc-btn');
    const ocPill = document.getElementById('cmp-gpu-oc-pill');
    if (!statsEl || !listEl) return;

    const ms = typeof MonumentSystem !== 'undefined' ? MonumentSystem : { inv: { gpu: 0, fiber: 0, tech: 0 } };
    const hq = typeof QuantHQSystem !== 'undefined' ? QuantHQSystem : { built: {}, getHardwareStats: () => ({ installedCount: 0, totalCount: 18, vramGB: 0, tokPerSec: 0 }) };
    const hs = hq.getHardwareStats ? hq.getHardwareStats() : { installedCount: 0, totalCount: 18, vramGB: 0, tokPerSec: 0 };
    const ocMult = this.getOverclockMult();
    const effTok = Math.round((hs.tokPerSec || 0) * ocMult);
    const perGpuBonus = (ms.inv.gpu * 10) + (ocMult > 1 ? 15 : 0);
    const hasGpuSource = ms.inv.gpu > 0 || hs.vramGB > 0 || (hq.built && hq.built.gpuCluster);

    if (ocBtn) {
      ocBtn.classList.toggle('active', this.overclockOn && hasGpuSource);
      ocBtn.textContent = !hasGpuSource ? '⚡ Need 1 GPU' : (this.overclockOn ? '⚡ Overclock: ON (+15%)' : '⚡ Overclock: OFF');
    }
    if (ocPill) {
      if (this.overclockOn && hasGpuSource) {
        ocPill.textContent = 'OVERCLOCKED +15% • 68°C';
        ocPill.style.color = '#f5c841';
        ocPill.style.borderColor = 'rgba(245,200,65,0.65)';
      } else {
        ocPill.textContent = hasGpuSource ? 'BASE CLOCK • NOMINAL' : 'NO GPU MOUNTED';
        ocPill.style.color = '#00e676';
        ocPill.style.borderColor = 'rgba(0,230,118,0.5)';
      }
    }

    statsEl.innerHTML = `
      <div class="cmp-gpu-stat"><span>HELD TENSOR GPUs</span><b style="color:#38bdf8;">${ms.inv.gpu} GPU</b></div>
      <div class="cmp-gpu-stat"><span>OPTICAL FIBERS</span><b style="color:#a855f7;">${ms.inv.fiber} RELAY</b></div>
      <div class="cmp-gpu-stat"><span>HQ LAB VRAM / SPEED</span><b style="color:#00e676;">${hs.vramGB}GB • ${effTok} tok/s</b></div>
      <div class="cmp-gpu-stat"><span>GPU ALPHA BONUS</span><b style="color:#f5c841;">+${perGpuBonus}% (${ocMult.toFixed(2)}×)</b></div>
    `;

    const px = typeof player !== 'undefined' ? player.x : 0;
    const pz = typeof player !== 'undefined' ? player.z : 0;
    const targets = (typeof pickups !== 'undefined' ? pickups : [])
      .filter(p => !p.taken && (p.kind === 'gpu' || p.kind === 'fiber' || p.kind === 'hw_ram' || p.kind === 'hw_nvme' || p.kind === 'hw_240v'))
      .map(p => ({ p, dist: Math.round(Math.hypot(p.x - px, p.z - pz)) }))
      .sort((a, b) => a.dist - b.dist);

    if (!targets.length) {
      listEl.innerHTML = `<div class="cmp-hist-empty" style="grid-column:1/-1; color:#6ce88b;">✅ All Lower Manhattan Tensor GPUs, Optical Fibers &amp; Field Hardware Salvage collected! Open HQ Lab [B] to mount or hunt Harbor Cargo Ship / Airdrops.</div>`;
      return;
    }

    listEl.innerHTML = targets.map(({ p, dist }, i) => {
      const flr = p.y < -7 ? 'B2 SEWER' : p.y < -2.5 ? 'B1 SUBWAY' : p.y > 55 ? '16F ROOF' : p.y > 4.2 ? '2F' : p.y > 1.0 ? '1F' : 'STREET';
      const isGpu = p.kind === 'gpu';
      const isFiber = p.kind === 'fiber';
      const col = isGpu ? '#38bdf8' : isFiber ? '#a855f7' : '#00e676';
      const tag = isGpu ? 'NVDA GPU' : isFiber ? 'FIBER' : 'FREE SALVAGE';
      return `
        <div class="cmp-radar-row">
          <div class="cmp-radar-info">
            <div class="cmp-radar-name"><span style="color:${col};">[${tag}]</span> ${p.label}</div>
            <div class="cmp-radar-meta">${dist}m away • ${flr} • (${Math.round(p.x)}, ${Math.round(p.z)})</div>
          </div>
          <button class="cmp-mini-btn cyan" data-rpin="${i}" title="Pin 3D compass waypoint to this signal">📍 Pin</button>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('[data-rpin]').forEach(btn => {
      btn.onclick = () => {
        const entry = targets[Number(btn.dataset.rpin)];
        if (!entry) return;
        const p = entry.p;
        const col = p.kind === 'gpu' ? '#38bdf8' : p.kind === 'fiber' ? '#a855f7' : '#00e676';
        activeWaypoint = { x: p.x, y: p.y, z: p.z, name: p.label, color: col };
        if (typeof SoundFX !== 'undefined') SoundFX.pickup();
        showToast(`📡 GPU RADAR LOCKED: ${p.label} (${entry.dist}m) — Follow Compass & 3D Waypoint!`);
        if (this.mode === 'ipad') this.setMode('minimized');
      };
    });
  },

  renderFeed() {
    const el = document.getElementById('cmp-feed-list');
    if (!el) return;
    el.innerHTML = this.messages.map((m, idx) => {
      const accent = m.tone === 'emerald' ? '#00e676' : m.tone === 'rose' ? '#ff5252' : m.tone === 'gold' ? '#d4af37' : '#00f2fe';
      const isLatest = idx === 0;
      const kpisHtml = (m.kpis && m.kpis.length) ? `<div class="cmp-msg-kpis">${m.kpis.map(k => `<div class="cmp-msg-kpi"><span>${k.lbl}</span><b style="color:${k.col};">${k.val}</b></div>`).join('')}</div>` : '';
      const stepsHtml = m.steps ? `
        <div class="cmp-sflow">
          ${m.steps.map(s => `<div class="cmp-sflow-step ${s.tone}"><span>${s.code}</span><b>${s.label}</b></div>`).join('')}
        </div>
      ` : '';
      const navHtml = m.nav ? `<button class="cmp-nav-pill" data-msgidx="${idx}">⚡ ${m.nav.label} →</button>` : '';
      return `
        <div class="cmp-holo-card ${isLatest ? 'latest' : ''}" style="border-color:rgba(${m.tone==='emerald'?'0,230,118':m.tone==='rose'?'255,82,82':'0,242,254'},0.32);">
          <div class="cmp-holo-hdr">
            <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
              ${isLatest ? '<span class="cmp-live-dot"></span>' : ''}
              ${m.importance && ALERT_TIER_META[m.importance] ? `<span class="cmp-imp-badge imp-${m.importance}">${ALERT_TIER_META[m.importance].tag}</span>` : ''}
              <span style="color:${accent}; font-weight:900; letter-spacing:0.7px;">AI-OS • ${m.tag}</span>
              <span style="color:#64748b;">| ${m.persona}</span>
            </div>
            <div style="display:flex; align-items:center; gap:6px;">
              <span style="color:#64748b; font-size:9.5px;">${m.time}</span>
              <button class="cmp-mini-ico" data-speakidx="${idx}" title="Read Aloud">🔊</button>
            </div>
          </div>
          ${m.promptEcho ? `<div class="cmp-prompt-echo">▸ "${m.promptEcho}"</div>` : ''}
          <div class="cmp-holo-title">${m.title}</div>
          <div class="cmp-holo-body">${m.body}</div>
          ${kpisHtml}
          ${stepsHtml}
          <div class="cmp-holo-foot">
            ${navHtml}
            ${m.steps ? '<button class="cmp-trace-cta" data-trace3d="1">◎ Trace Live in 3D</button>' : ''}
          </div>
        </div>
      `;
    }).join('');

    el.querySelectorAll('[data-speakidx]').forEach(btn => {
      btn.onclick = () => {
        const m = this.messages[Number(btn.dataset.speakidx)];
        if (m) this.speakText(`${m.title}. ${m.body}`);
      };
    });
    el.querySelectorAll('[data-msgidx]').forEach(btn => {
      btn.onclick = () => {
        const m = this.messages[Number(btn.dataset.msgidx)];
        if (m && m.nav) this.runNavAction(m.nav);
      };
    });
    el.querySelectorAll('[data-trace3d]').forEach(btn => {
      btn.onclick = () => this.runNavAction({ action: 'pipeline' });
    });
  },

  renderFollowupChips() {
    const el = document.getElementById('cmp-followup-chips');
    if (!el) return;
    const isQ = this.vocab === 'quant';
    const chips = isQ
      ? [
          ['Next Objective Hint', 'hint'],
          ['Catalyst Alpha Analysis', 'market'],
          ['NVDA GPU & Keycard Radar', 'loot'],
          ['HQ CapEx Advisor', 'hq'],
          ['Perimeter Risk Scan', 'threats'],
          ['4/5 Subway Routing', 'subway']
        ]
      : [
          ['What should I do next?', 'hint'],
          ['Explain the market now', 'market'],
          ['Where are GPUs & Keycards?', 'loot'],
          ['What to build in HQ?', 'hq'],
          ['Am I safe right now?', 'threats'],
          ['How to ride the Subway?', 'subway']
        ];
    el.innerHTML = chips.map(([lbl, topic]) =>
      `<button class="cmp-chip ${isQ ? 'quant' : 'retail'}" data-topic="${topic}">${lbl}</button>`
    ).join('');
    el.querySelectorAll('.cmp-chip').forEach(b => {
      b.onclick = () => this.askPrompt(b.textContent);
    });
  },

  renderCoreView() {
    this.renderTelemetry();
    this.renderGpuRadarWidget();
    const grid = document.getElementById('cmp-persona-grid');
    if (!grid) return;
    grid.innerHTML = COMPANION_PERSONAS.map(p => `
      <button class="cmp-persona-card" data-pquery="${p.query}" style="border-color:${p.col}44;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:18px; color:${p.col};">${p.icon}</span>
          <span class="cmp-p-badge" style="color:${p.col}; border-color:${p.col}66;">${p.badge}</span>
        </div>
        <div style="font-size:12px; font-weight:800; color:#f8fafc; margin-top:6px;">${p.title}</div>
        <div style="font-size:10px; color:#94a3b8; margin-top:2px;">${p.sub}</div>
      </button>
    `).join('');
    grid.querySelectorAll('.cmp-persona-card').forEach(btn => {
      btn.onclick = () => {
        const card = this.buildSmartAnalysis(btn.dataset.pquery);
        this.messages.unshift(card);
        if (this.messages.length > 18) this.messages.pop();
        this.setTab('feed');
        this.renderFeed();
      };
    });
  },

  renderAllStatic() {
    this.renderTelemetry();
    this.renderAnnouncementsStrip();
    this.renderHistoryDrawer();
    this.renderFeed();
    this.renderFollowupChips();
    this.renderCoreView();
    this.renderMindBar();
    this.syncVoiceUI();
  },

  // =========================================================================
  // 4. INTERACTIVE 60 FPS FORCE-DIRECTED NEURAL CONSTELLATION (MIND)
  // =========================================================================
  resetMindLayout() {
    const cx = 420, cy = 240;
    this.mindNodes = MIND_NODES_TEMPLATE.map(n => ({
      ...n,
      x: cx + Math.cos(n.ang) * (n.ring * 0.56),
      y: cy + Math.sin(n.ang) * (n.ring * 0.48),
      vx: 0, vy: 0
    }));
    this.mindParticles = Array.from({ length: 28 }, (_, i) => ({
      edgeIdx: i % MIND_EDGES.length,
      t: Math.random(),
      spd: 0.22 + (i % 5) * 0.06
    }));
  },

  renderMindBar() {
    const bar = document.getElementById('cmp-mind-telemetry');
    if (!bar) return;
    const node = this.mindNodes.find(n => n.id === this.mindSelected) || this.mindNodes[0];
    if (!node) return;
    bar.innerHTML = `
      <div style="display:flex; align-items:center; gap:8px; min-width:0;">
        <span style="width:10px; height:10px; border-radius:50%; background:${node.col}; box-shadow:0 0 8px ${node.col}; flex-shrink:0;"></span>
        <div style="min-width:0;">
          <div style="font-size:11.5px; font-weight:800; color:#f8fafc;">${node.label} <span style="font-family:monospace; font-size:9.5px; color:${node.col}; text-transform:uppercase;">[${node.tier}]</span></div>
          <div style="font-size:10px; color:#94a3b8; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${node.desc}</div>
        </div>
      </div>
      <div style="display:flex; gap:6px; flex-shrink:0;">
        <button id="cmp-mind-ask" class="cmp-mini-btn cyan">Analyze Node</button>
        <button id="cmp-mind-go" class="cmp-mini-btn green">Navigate →</button>
      </div>
    `;
    const ask = document.getElementById('cmp-mind-ask');
    if (ask) ask.onclick = () => {
      const card = this.buildSmartAnalysis(node.query || 'hint');
      this.messages.unshift(card);
      this.setTab('feed');
      this.renderFeed();
    };
    const go = document.getElementById('cmp-mind-go');
    if (go) go.onclick = () => this.runNavAction({ action: 'spot', spot: node.spot || 'qiHQ' });
  },

  stepAndDrawMind(dt, t) {
    const cv = document.getElementById('cmp-mind-canvas');
    if (!cv || this.mode === 'minimized' || this.activeTab !== 'mind' || this.mindSubView !== 'mind') return;
    const rect = cv.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width)), h = Math.max(240, Math.floor(rect.height));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const ctx = cv.getContext('2d');
    const cx = w * 0.5, cy = h * 0.5;

    // Force-directed physics (centering gravity + pairwise repulsion + 0.88 damping)
    const activeNodes = this.mindNodes.filter(n => this.mindFilters[n.tier]);
    for (let i = 0; i < activeNodes.length; i++) {
      const a = activeNodes[i];
      if (this.mindDragging === a.id) continue;
      a.vx += (cx - a.x) * 0.0014;
      a.vy += (cy - a.y) * 0.0014;
      for (let j = i + 1; j < activeNodes.length; j++) {
        const b = activeNodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d = Math.hypot(dx, dy) || 1;
        const minD = a.r + b.r + 54;
        if (d < minD) {
          const push = (minD - d) * 0.018;
          const nx = dx / d, ny = dy / d;
          if (this.mindDragging !== a.id) { a.vx += nx * push; a.vy += ny * push; }
          if (this.mindDragging !== b.id) { b.vx -= nx * push; b.vy -= ny * push; }
        }
      }
    }
    for (const n of activeNodes) {
      if (this.mindDragging === n.id) continue;
      n.vx *= 0.88; n.vy *= 0.88;
      n.x = Math.max(n.r + 14, Math.min(w - n.r - 14, n.x + n.vx));
      n.y = Math.max(n.r + 14, Math.min(h - n.r - 14, n.y + n.vy));
    }

    // Background + 40px Cyan Grid
    ctx.fillStyle = '#060b13'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(0,242,254,0.06)'; ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
    for (let gy = 0; gy < h; gy += 40) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }

    const byId = {};
    for (const n of activeNodes) byId[n.id] = n;

    // Edges
    for (const [uId, vId] of MIND_EDGES) {
      const u = byId[uId], v = byId[vId];
      if (!u || !v) continue;
      const hi = (uId === this.mindSelected || vId === this.mindSelected);
      ctx.save();
      ctx.strokeStyle = hi ? '#00f2fe' : 'rgba(148,163,184,0.22)';
      ctx.lineWidth = hi ? 2.0 : 1.0;
      if (hi) { ctx.shadowColor = '#00f2fe'; ctx.shadowBlur = 10; }
      ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(v.x, v.y); ctx.stroke();
      ctx.restore();
    }

    // 28 Traveling Cyan Pulse Particles
    ctx.fillStyle = '#00f2fe';
    for (const p of this.mindParticles) {
      p.t = (p.t + dt * p.spd) % 1.0;
      const [uId, vId] = MIND_EDGES[p.edgeIdx];
      const u = byId[uId], v = byId[vId];
      if (!u || !v) continue;
      const px = u.x + (v.x - u.x) * p.t, py = u.y + (v.y - u.y) * p.t;
      ctx.beginPath(); ctx.arc(px, py, 2.3, 0, Math.PI * 2); ctx.fill();
    }

    // Nodes
    for (const n of activeNodes) {
      const sel = n.id === this.mindSelected;
      ctx.save();
      ctx.shadowColor = n.col;
      ctx.shadowBlur = sel ? 18 : 8;
      ctx.fillStyle = '#0b1220';
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = sel ? '#ffffff' : n.col;
      ctx.lineWidth = sel ? 2.6 : 1.8;
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = n.col;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r * 0.36, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = sel ? '#ffffff' : '#dbeafe';
      ctx.font = (sel ? '800 ' : '600 ') + '10.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(n.label, n.x, n.y + n.r + 13);
    }
  },

  // =========================================================================
  // 5. 32-BAR + OSCILLOSCOPE AUDIO VISUALIZER HUD (VOICE)
  // =========================================================================
  drawAudioHud(t) {
    const cv = document.getElementById('cmp-audio-canvas');
    if (!cv || this.mode === 'minimized' || this.activeTab !== 'voice') return;
    const rect = cv.getBoundingClientRect();
    const w = Math.max(260, Math.floor(rect.width)), h = Math.max(150, Math.floor(rect.height));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const ctx = cv.getContext('2d');

    // Deep dark canvas + 16px cyber grid
    ctx.fillStyle = '#060a12'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(0,242,254,0.06)'; ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 16) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
    for (let gy = 0; gy < h; gy += 16) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }

    const bars = 32;
    const vals = new Array(bars);
    if (this.micActive && this.micAnalyser && this.micData) {
      this.micAnalyser.getByteFrequencyData(this.micData);
      for (let i = 0; i < bars; i++) vals[i] = Math.max(0.08, this.micData[i] / 255);
    } else {
      const energy = this.activity === 'speaking' ? 0.85 : this.activity === 'thinking' ? 0.55 : 0.24;
      for (let i = 0; i < bars; i++) {
        const wave = Math.sin(t * (this.activity === 'speaking' ? 7.5 : 2.6) + i * 0.42) * 0.5 + 0.5;
        const harm = Math.cos(t * 4.1 - i * 0.27) * 0.5 + 0.5;
        const env = 1 - Math.abs((i / (bars - 1)) * 2 - 1) * 0.45;
        vals[i] = Math.min(0.95, (0.10 + (wave * 0.6 + harm * 0.4) * energy) * env);
      }
    }

    // 32 Rounded-Top Neon Frequency Bars
    if (this.audioMode === 'hybrid' || this.audioMode === 'bars') {
      const gap = 4, bw = Math.max(3, (w - gap * (bars + 1)) / bars);
      const grad = ctx.createLinearGradient(0, h, 0, 12);
      if (this.micActive) {
        grad.addColorStop(0, '#00e676'); grad.addColorStop(0.65, '#00f2fe'); grad.addColorStop(1, '#d4af37');
      } else if (this.activity === 'speaking') {
        grad.addColorStop(0, '#a855f7'); grad.addColorStop(0.55, '#00f2fe'); grad.addColorStop(1, '#d4af37');
      } else {
        grad.addColorStop(0, 'rgba(0,242,254,0.35)'); grad.addColorStop(0.7, '#00f2fe'); grad.addColorStop(1, '#d4af37');
      }
      ctx.fillStyle = grad;
      for (let i = 0; i < bars; i++) {
        const bh = Math.max(5, vals[i] * (h - 24));
        const bx = gap + i * (bw + gap), by = h - 8 - bh;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, [4, 4, 0, 0]);
        else ctx.rect(bx, by, bw, bh);
        ctx.fill();
      }
    }

    // Smooth Glowing Oscilloscope Sine Wave
    if (this.audioMode === 'hybrid' || this.audioMode === 'wave') {
      ctx.save();
      ctx.strokeStyle = this.micActive ? '#00e676' : this.activity === 'speaking' ? '#a855f7' : '#00f2fe';
      ctx.lineWidth = 2.2;
      ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 10;
      ctx.beginPath();
      const midY = h * 0.46;
      const amp = (this.activity === 'speaking' || this.micActive) ? h * 0.24 : h * 0.09;
      for (let px = 0; px <= w; px += 4) {
        const u = px / w;
        const env = Math.sin(u * Math.PI);
        const idx = Math.min(bars - 1, Math.floor(u * bars));
        const y = midY + Math.sin(u * Math.PI * 6 + t * 6.5) * amp * env * (0.45 + vals[idx]);
        if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
      ctx.stroke();
      ctx.restore();
    }
  },

  // =========================================================================
  // 6. LIVE 3D HELD QUANTINVESTS iPAD GLASS SCREEN TEXTURE (TEX.ipadScreen)
  // =========================================================================
  updateHeldIpadTexture(force = false) {
    if (typeof ipadScreenCanvas === 'undefined' || !ipadScreenCanvas || !TEX || !TEX.ipadScreen) return;
    const now = performance.now();
    if (!force && now - this.lastIpadTexTime < 110) return; // ~9 FPS smooth live tablet screen
    this.lastIpadTexTime = now;

    const c = ipadScreenCanvas;
    const x = c.getContext('2d');
    const mood = this.getLiveMood();
    const pal = COMPANION_PALETTES[mood];
    const t = now * 0.001;
    const tel = this.getTelemetry();
    const af = this.alertFlash && now < this.alertFlash.until ? this.alertFlash : null;
    const pulseOn = af ? (Math.sin(t * (af.level === 'critical' ? 16 : af.level === 'high' ? 10 : 6)) > -0.15) : false;
    const frameCol = (af && pulseOn) ? af.color : pal.primary;

    // Step 70 (Nano Banana Anti-Cartoon): Deep tactical navy glass screen w/ fine instrument grid & restrained cyan HUD border
    x.fillStyle = '#040a14'; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = 'rgba(56, 189, 248, 0.09)'; x.lineWidth = 1;
    for (let gx = 16; gx < 256; gx += 24) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, 256); x.stroke(); }
    for (let gy = 16; gy < 256; gy += 24) { x.beginPath(); x.moveTo(0, gy); x.lineTo(256, gy); x.stroke(); }
    x.strokeStyle = (af && pulseOn) ? frameCol : 'rgba(56, 189, 248, 0.48)'; x.lineWidth = af ? 4 : 2; x.strokeRect(4, 4, 248, 248);

    // Top tactical tablet status bar
    x.fillStyle = (af && af.level === 'critical' && pulseOn) ? '#320d14' : '#0a1220';
    x.fillRect(6, 6, 244, 26);
    x.fillStyle = (af && pulseOn) ? frameCol : '#7dd3fc'; x.font = '800 11px monospace'; x.textAlign = 'left'; x.textBaseline = 'middle';
    x.fillText(af ? `🔔 ${af.label}` : 'QI AI iPAD [C]', 14, 19);
    x.fillStyle = af ? af.color : (tel.ms.inv.gpu > 0 ? '#4ade80' : '#a78bfa'); x.textAlign = 'right';
    x.fillText(af ? af.cat : (tel.ms.inv.gpu > 0 ? `NVDA GPU x${tel.ms.inv.gpu}` : `SCORE ${tel.readiness.toFixed(1)}`), 242, 19);

    // Mini Holographic AgentFace right in the center of the held 3D iPad!
    x.save();
    x.translate(58, 34);
    drawAgentFaceCanvas(x, 140, 140, t, (af && af.level === 'critical') ? 'bearish' : mood, this.activity, { particles: 16 });
    x.restore();

    // Mini 16-bar live waveform strip above bottom readout
    for (let i = 0; i < 16; i++) {
      const h = 6 + (Math.sin(t * (af ? 9.5 : 5.2) + i * 0.55) * 0.5 + 0.5) * (af ? 24 : 20);
      x.fillStyle = af ? af.color : (i % 3 === 0 ? pal.secondary : pal.primary);
      x.fillRect(18 + i * 14, 206 - h, 8, h);
    }

    // Bottom live catalyst & hint ticker bar
    x.fillStyle = (af && pulseOn) ? '#141926' : '#0f131e';
    x.fillRect(6, 212, 244, 38);
    x.fillStyle = af ? af.color : '#f8fafc'; x.font = '800 11px monospace'; x.textAlign = 'center';
    x.fillText((af ? `${af.label} • ${af.cat}` : tel.reg.title).slice(0, 26), 128, 224);
    x.fillStyle = pal.primary; x.font = '700 10px monospace';
    x.fillText('PRESS [C] FOR HINTS & ANALYSIS', 128, 240);

    gl.bindTexture(gl.TEXTURE_2D, TEX.ipadScreen);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
  },

  // =========================================================================
  // 7. 60 FPS ANIMATION TICK (Called from main.js requestAnimationFrame loop)
  // =========================================================================
  tick(dt, timeSec) {
    const mood = this.getLiveMood();

    // 1. Live Mini AgentFace inside bottom-right launcher pill
    if (this.mode === 'minimized') {
      const mini = document.getElementById('cmp-mini-face');
      if (mini) drawAgentFaceCanvas(mini.getContext('2d'), mini.width, mini.height, timeSec, mood, this.activity, { particles: 14 });
    } else {
      // 2. Hero AgentFace inside iPad Header
      const hero = document.getElementById('cmp-hero-face');
      if (hero) drawAgentFaceCanvas(hero.getContext('2d'), hero.width, hero.height, timeSec, mood, this.activity, { particles: 24 });

      // 3. XL Showcase AgentFace inside MIND -> FACE view
      if (this.activeTab === 'mind' && this.mindSubView === 'face') {
        const xl = document.getElementById('cmp-xl-face');
        if (xl) drawAgentFaceCanvas(xl.getContext('2d'), xl.width, xl.height, timeSec, mood, this.activity, { particles: 38 });
      }
      // 4. Interactive Force-Directed Constellation
      this.stepAndDrawMind(dt, timeSec);
      // 5. Audio Visualizer HUD
      this.drawAudioHud(timeSec);
    }

    // 6. Keep the 3D held iPad & HQ Founder's Desk Dock screen glowing live!
    const nearHqDock = typeof player !== 'undefined' && player.x > 24 && player.x < 56 && player.z > 40 && player.z < 69;
    if ((camMode === 'fps' && !player.thirdPerson) || nearHqDock || camMode === 'cutaway') {
      this.updateHeldIpadTexture(false);
    }
  },

  // =========================================================================
  // 8. UI EVENT WIRING (Drag, Resize, Tabs, Constellation Drag, Hotkeys)
  // =========================================================================
  bindUI() {
    const hudBtn = document.getElementById('btn-companion');
    if (hudBtn) hudBtn.onclick = () => this.toggle();

    const pill = document.getElementById('cmp-launcher-pill');
    if (pill) pill.onclick = () => this.setMode('ipad');

    const closeBtn = document.getElementById('cmp-close-btn');
    if (closeBtn) closeBtn.onclick = () => this.setMode('minimized');

    const bd = document.getElementById('companion-backdrop');
    if (bd) bd.onclick = e => { if (e.target === bd) this.setMode('minimized'); };

    const detachBtn = document.getElementById('cmp-detach-btn');
    if (detachBtn) detachBtn.onclick = () => this.setMode(this.mode === 'floating' ? 'ipad' : 'floating');

    // Click AgentFace to cycle preview moods (Auto -> Bullish -> Bearish -> Neutral)
    const cycleMood = () => {
      const order = [null, 'bullish', 'bearish', 'neutral'];
      const idx = order.indexOf(this.moodOverride);
      this.moodOverride = order[(idx + 1) % order.length];
      this.renderTelemetry();
      showToast(`AI AVATAR MOOD: ${(this.moodOverride || 'AUTO-SYNC').toUpperCase()}`);
    };
    const heroFace = document.getElementById('cmp-hero-face');
    if (heroFace) heroFace.onclick = cycleMood;
    const xlFace = document.getElementById('cmp-xl-face');
    if (xlFace) xlFace.onclick = cycleMood;

    // Tabs, Dimmer, Vocab
    document.querySelectorAll('.cmp-tab-btn').forEach(b => { b.onclick = () => this.setTab(b.dataset.tab); });
    document.querySelectorAll('.cmp-dim-btn').forEach(b => { b.onclick = () => this.setDimmer(b.dataset.dim); });
    document.querySelectorAll('.cmp-voc-btn').forEach(b => { b.onclick = () => this.setVocab(b.dataset.voc); });

    // Prompt input & Send button
    const inp = document.getElementById('cmp-prompt-input');
    const send = document.getElementById('cmp-prompt-send');
    if (send && inp) {
      const submit = () => { const v = inp.value.trim(); if (v) { inp.value = ''; this.askPrompt(v); } };
      send.onclick = submit;
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    }

    // MIND sub-view switcher (MIND | CORE | FACE), filters & Reset Orbit
    document.querySelectorAll('.cmp-mind-sub').forEach(b => {
      b.onclick = () => {
        this.mindSubView = b.dataset.sub;
        document.querySelectorAll('.cmp-mind-sub').forEach(x => x.classList.toggle('active', x.dataset.sub === this.mindSubView));
        document.getElementById('cmp-mind-canvas-wrap').style.display = this.mindSubView === 'mind' ? 'block' : 'none';
        document.getElementById('cmp-mind-core-wrap').style.display = this.mindSubView === 'core' ? 'block' : 'none';
        document.getElementById('cmp-mind-face-wrap').style.display = this.mindSubView === 'face' ? 'flex' : 'none';
        if (this.mindSubView === 'core') this.renderTelemetry();
      };
    });
    document.querySelectorAll('.cmp-mflt').forEach(b => {
      b.onclick = () => {
        const tier = b.dataset.tier;
        this.mindFilters[tier] = !this.mindFilters[tier];
        b.classList.toggle('off', !this.mindFilters[tier]);
      };
    });
    const resetMind = document.getElementById('cmp-mind-reset');
    if (resetMind) resetMind.onclick = () => this.resetMindLayout();

    // MIND Canvas Grab & Drag Node Interactions
    const mindCv = document.getElementById('cmp-mind-canvas');
    if (mindCv) {
      const getPos = e => {
        const r = mindCv.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
      };
      mindCv.addEventListener('mousedown', e => {
        const [mx, my] = getPos(e);
        for (const n of this.mindNodes) {
          if (!this.mindFilters[n.tier]) continue;
          if (Math.hypot(mx - n.x, my - n.y) <= n.r + 6) {
            this.mindDragging = n.id;
            this.mindSelected = n.id;
            this.renderMindBar();
            break;
          }
        }
      });
      window.addEventListener('mousemove', e => {
        if (!this.mindDragging) return;
        const [mx, my] = getPos(e);
        const n = this.mindNodes.find(x => x.id === this.mindDragging);
        if (n) { n.x = mx; n.y = my; n.vx = 0; n.vy = 0; }
      });
      window.addEventListener('mouseup', () => { this.mindDragging = null; });
    }

    // VOICE Controls (Mode, Play/Stop, Mic, Speed, Pitch)
    document.querySelectorAll('.cmp-amode').forEach(b => {
      b.onclick = () => {
        this.audioMode = b.dataset.amode;
        document.querySelectorAll('.cmp-amode').forEach(x => x.classList.toggle('active', x.dataset.amode === this.audioMode));
      };
    });
    document.querySelectorAll('.cmp-rate').forEach(b => {
      b.onclick = () => {
        this.speechRate = parseFloat(b.dataset.rate);
        document.querySelectorAll('.cmp-rate').forEach(x => x.classList.toggle('active', x === b));
      };
    });
    document.querySelectorAll('.cmp-pitch').forEach(b => {
      b.onclick = () => {
        this.speechPitch = parseFloat(b.dataset.pitch);
        document.querySelectorAll('.cmp-pitch').forEach(x => x.classList.toggle('active', x === b));
      };
    });
    const speakBtn = document.getElementById('cmp-speak-btn');
    if (speakBtn) speakBtn.onclick = () => {
      if (this.activity === 'speaking') this.stopSpeech();
      else {
        const latest = this.messages[0];
        this.speakText(latest ? `${latest.title}. ${latest.body}` : 'QuantInvests AI Companion online and ready.');
      }
    };
    const micBtn = document.getElementById('cmp-mic-btn');
    if (micBtn) micBtn.onclick = () => this.toggleMic();

    // Iteration 2: OS Voice Persona Dropdown + Test Button
    const voiceSel = document.getElementById('cmp-voice-select');
    if (voiceSel) {
      voiceSel.onchange = () => {
        this.selectedVoiceURI = voiceSel.value || '';
        this.savePrefs();
        showToast(this.selectedVoiceURI ? `🔊 OS Voice selected: ${voiceSel.options[voiceSel.selectedIndex].text}` : '🔊 OS Voice set to Auto (Local English)');
      };
    }
    const voiceTest = document.getElementById('cmp-voice-test');
    if (voiceTest) {
      voiceTest.onclick = () => this.speakText('QuantInvests AI Companion voice check online. Ready for Wall Street telemetry.');
    }

    // Iteration 2: Announcements History Filter Drawer
    const toggleHist = () => {
      this.histDrawerOpen = !this.histDrawerOpen;
      this.renderHistoryDrawer();
    };
    const histToggleBtn = document.getElementById('cmp-hist-toggle');
    if (histToggleBtn) histToggleBtn.onclick = toggleHist;
    const annTicker = document.getElementById('cmp-announce-ticker');
    if (annTicker) annTicker.onclick = toggleHist;
    const histCloseBtn = document.getElementById('cmp-hist-close');
    if (histCloseBtn) histCloseBtn.onclick = () => { this.histDrawerOpen = false; this.renderHistoryDrawer(); };
    document.querySelectorAll('.cmp-hflt').forEach(b => {
      b.onclick = () => { this.histFilter = b.dataset.hflt; this.renderHistoryDrawer(); };
    });
    const autoSpeakBtn = document.getElementById('cmp-autospeak-btn');
    if (autoSpeakBtn) {
      autoSpeakBtn.onclick = () => {
        this.autoSpeakCatalysts = !this.autoSpeakCatalysts;
        this.savePrefs();
        this.renderHistoryDrawer();
        showToast(this.autoSpeakCatalysts ? '🔊 Auto-Speak Catalysts ENABLED — Major Market Catalysts will read aloud!' : '🔇 Auto-Speak Catalysts disabled.');
      };
    }
    const toggleChimes = () => {
      this.alertChimes = !this.alertChimes;
      this.savePrefs();
      this.renderHistoryDrawer();
      this.syncVoiceUI();
      if (this.alertChimes && typeof SoundFX !== 'undefined' && SoundFX.ipadAlert) SoundFX.ipadAlert('low', 0);
      showToast(this.alertChimes ? '🔔 iPad Event Alert Chimes ENABLED (Low / Med / High / Critical)!' : '🔕 iPad Event Alert Chimes muted.');
    };
    const chimeBtn = document.getElementById('cmp-chime-toggle');
    if (chimeBtn) chimeBtn.onclick = toggleChimes;
    const voiceChimeBtn = document.getElementById('cmp-voice-chime-toggle');
    if (voiceChimeBtn) voiceChimeBtn.onclick = toggleChimes;
    document.querySelectorAll('[data-test-chime]').forEach(btn => {
      btn.onclick = () => {
        const lvl = btn.dataset.testChime || 'medium';
        const meta = ALERT_TIER_META[lvl] || ALERT_TIER_META.medium;
        this.triggerAlertChime(lvl, 'PREVIEW', `Testing ${meta.label}`, true);
        showToast(`🔔 iPAD ${meta.label} CHIME PREVIEW`);
      };
    });

    // Step 57: Independent Sound Volume Mixer Sliders inside Voice HUD
    const bindMixer = (ch) => {
      const inp = document.getElementById('mix-' + ch);
      const valEl = document.getElementById('mix-' + ch + '-val');
      if (!inp || typeof SoundFX === 'undefined' || !SoundFX.mixer) return;
      const cur = Math.round((SoundFX.mixer[ch] ?? 1.0) * 100);
      inp.value = String(cur);
      if (valEl) valEl.textContent = `${cur}%`;
      inp.oninput = () => {
        const pct = Math.max(0, Math.min(150, Number(inp.value) || 0));
        if (valEl) valEl.textContent = `${pct}%`;
        SoundFX.setVolume(ch, pct / 100);
      };
    };
    ['master', 'sfx', 'chimes', 'ambient'].forEach(bindMixer);

    // Step 57: Pop-Out Second-Monitor Companion Window & Printable Session Debrief
    const popBtn = document.getElementById('cmp-popout-btn');
    if (popBtn) popBtn.onclick = () => this.openPopoutWindow();
    const debBtn = document.getElementById('cmp-debrief-btn');
    if (debBtn) debBtn.onclick = () => this.openPrintableDebrief();
    const clearUnreadBtn = document.getElementById('cmp-clear-unread');
    if (clearUnreadBtn) {
      clearUnreadBtn.onclick = () => {
        this.unreadCount = 0;
        this.announcements.forEach(a => { a.unread = false; });
        this.pulseLauncherBadge();
        this.renderHistoryDrawer();
        showToast('✓ All AI Companion announcements marked read!');
      };
    }

    // Iteration 2: NVDA GPU Overclock & Radar Widget Controls
    const ocBtn = document.getElementById('cmp-gpu-oc-btn');
    if (ocBtn) {
      ocBtn.onclick = () => {
        const ms = typeof MonumentSystem !== 'undefined' ? MonumentSystem : { inv: { gpu: 0 } };
        const hs = typeof QuantHQSystem !== 'undefined' && QuantHQSystem.getHardwareStats ? QuantHQSystem.getHardwareStats() : { vramGB: 0 };
        const hasGpu = (ms.inv && ms.inv.gpu > 0) || hs.vramGB > 0 || (typeof QuantHQSystem !== 'undefined' && QuantHQSystem.built && QuantHQSystem.built.gpuCluster);
        if (!hasGpu) {
          showToast('⚡ Pin any NVDA Tensor GPU on the radar below or mount one in HQ Lab [B] to unlock Overclock!');
          return;
        }
        this.overclockOn = !this.overclockOn;
        this.savePrefs();
        this.renderGpuRadarWidget();
        this.updateHeldIpadTexture(true);
        if (typeof SoundFX !== 'undefined') SoundFX.pickup();
        showToast(this.overclockOn ? '⚡ NVDA TENSOR OVERCLOCK ENGAGED (+15% AI Throughput)!' : '❄️ NVDA Tensor Clocks returned to nominal base profile.');
      };
    }
    const rescanBtn = document.getElementById('cmp-gpu-rescan');
    if (rescanBtn) rescanBtn.onclick = () => { this.renderGpuRadarWidget(); showToast('📡 Lower Manhattan GPU & Optical Fiber Radar refreshed!'); };
    const gpuHqBtn = document.getElementById('cmp-gpu-hq-btn');
    if (gpuHqBtn) gpuHqBtn.onclick = () => {
      if (typeof QuantHQSystem !== 'undefined') QuantHQSystem.tab = 'hw';
      this.runNavAction({ action: 'hq' });
    };

    // Floating HUD Drag (Header) & Resize (Corner Grip)
    const dragBar = document.getElementById('cmp-ipad-dragbar');
    const resizeGrip = document.getElementById('cmp-resize-grip');
    let dragMode = null, startX = 0, startY = 0, startRect = null;
    if (dragBar) {
      dragBar.addEventListener('mousedown', e => {
        if (this.mode !== 'floating' || e.target.closest('button')) return;
        dragMode = 'move'; startX = e.clientX; startY = e.clientY; startRect = { ...this.floatRect };
        e.preventDefault();
      });
    }
    if (resizeGrip) {
      resizeGrip.addEventListener('mousedown', e => {
        if (this.mode !== 'floating') return;
        dragMode = 'resize'; startX = e.clientX; startY = e.clientY; startRect = { ...this.floatRect };
        e.preventDefault(); e.stopPropagation();
      });
    }
    window.addEventListener('mousemove', e => {
      if (!dragMode) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      if (dragMode === 'move') {
        this.floatRect.x = startRect.x + dx;
        this.floatRect.y = startRect.y + dy;
      } else if (dragMode === 'resize') {
        this.floatRect.w = startRect.w + dx;
        this.floatRect.h = startRect.h + dy;
      }
      this.applyFloatRect();
    });
    window.addEventListener('mouseup', () => {
      if (dragMode) { dragMode = null; this.saveFloatRect(); }
    });
    window.addEventListener('resize', () => { if (this.mode === 'floating') this.applyFloatRect(); });
  },

  // Step 57: Live-Synced Second-Monitor Pop-Out Companion Window
  popoutWin: null,
  popoutTimer: null,
  openPopoutWindow() {
    try {
      if (this.popoutWin && !this.popoutWin.closed) {
        this.popoutWin.focus();
        this.syncPopoutWindow();
        return;
      }
      const w = window.open('', 'quantinvests_companion_popout', 'width=540,height=760,resizable=yes,scrollbars=yes');
      if (!w) {
        showToast('⚠️ Pop-up blocked by browser — allow pop-ups for this page to open the 2nd-Monitor Companion!');
        return;
      }
      this.popoutWin = w;
      w.document.open();
      w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>QuantInvests AI Companion // 2nd Monitor HUD</title>
<style>
  *{box-sizing:border-box} body{margin:0;background:#060c14;color:#e2e8f0;font-family:system-ui,-apple-system,Segoe UI,sans-serif;padding:14px;display:flex;flex-direction:column;gap:10px}
  .hdr{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(0,242,254,.35);padding-bottom:8px}
  .badge{font-family:monospace;font-size:10px;font-weight:900;padding:3px 7px;border-radius:4px;background:rgba(0,242,254,.14);border:1px solid #00f2fe;color:#67e8f9}
  .grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
  .card{background:rgba(13,22,34,.94);border:1px solid rgba(255,255,255,.11);border-radius:6px;padding:9px 10px}
  .lbl{font-family:monospace;font-size:9.5px;color:#94a3b8;text-transform:uppercase;letter-spacing:.7px}
  .val{font-size:15px;font-weight:900;margin-top:3px;color:#f8fafc}
  .log{display:flex;flex-direction:column;gap:5px;max-height:310px;overflow-y:auto;font-family:monospace;font-size:11px}
  .item{padding:6px 8px;border-radius:4px;background:rgba(255,255,255,.03);border-left:3px solid #00f2fe}
</style></head><body>
  <div class="hdr"><div><b style="color:#00f2fe;letter-spacing:.8px;">QUANTINVESTS AI COMPANION</b><div style="font-size:10px;color:#94a3b8;font-family:monospace;">LIVE 2ND-MONITOR TELEMETRY LINK</div></div><span id="p-time" class="badge">LIVE</span></div>
  <div class="grid" id="p-kpis"></div>
  <div class="card"><div class="lbl">ACTIVE OBJECTIVE &amp; MARKET REGIME</div><div id="p-mission" style="margin-top:5px;font-size:12px;line-height:1.4;"></div></div>
  <div class="card"><div class="lbl">SURVIVAL VITALS &amp; RUST_HUMAN BIO</div><div id="p-vitals" style="margin-top:5px;font-size:11.5px;font-family:monospace;line-height:1.5;"></div></div>
  <div class="card" style="flex:1;"><div class="lbl" style="margin-bottom:6px;">LIVE ANNOUNCEMENTS FEED</div><div id="p-log" class="log"></div></div>
</body></html>`);
      w.document.close();
      this.syncPopoutWindow();
      if (this.popoutTimer) clearInterval(this.popoutTimer);
      this.popoutTimer = setInterval(() => this.syncPopoutWindow(), 900);
      showToast('↗ Second-Monitor AI Companion HUD opened (live synced)!');
    } catch (_) {
      showToast('⚠️ Unable to open pop-out window in this browser context.');
    }
  },
  syncPopoutWindow() {
    if (!this.popoutWin || this.popoutWin.closed) {
      if (this.popoutTimer) { clearInterval(this.popoutTimer); this.popoutTimer = null; }
      this.popoutWin = null;
      return;
    }
    try {
      const d = this.popoutWin.document;
      const aum = typeof RoadmapSystem !== 'undefined' ? RoadmapSystem.netWorth : 10000;
      const rank = (typeof RoadmapSystem !== 'undefined' && RoadmapSystem.getRank) ? (RoadmapSystem.getRank().title || 'Street Intern') : 'Street Intern';
      const reg = typeof MarketEventSystem !== 'undefined' ? MarketEventSystem.getActive() : { title: 'Steady Session', effect: '1.0x' };
      const surv = typeof SurvivalSystem !== 'undefined' ? SurvivalSystem : null;
      const curM = typeof MissionSystem !== 'undefined' && MissionSystem.getCurrent ? MissionSystem.getCurrent() : null;
      const engDone = typeof EngFloorSystem !== 'undefined' ? Object.keys(EngFloorSystem.done || {}).length : 0;
      const hp = typeof player !== 'undefined' ? Math.round(player.hp) : 100;
      const scrap = typeof player !== 'undefined' ? Math.round(player.scrap) : 0;
      const tEl = d.getElementById('p-time');
      if (tEl) tEl.textContent = new Date().toLocaleTimeString();
      const kEl = d.getElementById('p-kpis');
      if (kEl) {
        kEl.innerHTML = `
          <div class="card"><div class="lbl">FUND AUM</div><div class="val" style="color:#4ade80;">$${aum.toLocaleString()}</div></div>
          <div class="card"><div class="lbl">EVOLUTION RANK</div><div class="val" style="color:#f5c841;font-size:13px;">${rank}</div></div>
          <div class="card"><div class="lbl">SCRAP / 3F LINUX</div><div class="val" style="color:#38bdf8;">${scrap} SCRAP • ${engDone}/12</div></div>
          <div class="card"><div class="lbl">WEATHER / TIME</div><div class="val" style="color:#c084fc;font-size:13px;">${(typeof activeWeather !== 'undefined' ? activeWeather : 'clear').toUpperCase()} • ${(typeof activePreset !== 'undefined' ? activePreset : 'overcast').toUpperCase()}</div></div>
        `;
      }
      const mEl = d.getElementById('p-mission');
      if (mEl) {
        mEl.innerHTML = `<b style="color:#67e8f9;">${curM ? `Mission ${curM.step}: ${curM.title}` : 'Free-Roam Sovereign Empire'}</b><br><span style="color:#cbd5e1;">Regime: ${reg.title} (${reg.effect || ''})</span>`;
      }
      const vEl = d.getElementById('p-vitals');
      if (vEl && surv) {
        const tempStr = Number.isFinite(surv.bodyTemp) ? `${surv.bodyTemp.toFixed(1)}°C` : '21.0°C';
        const beh = (typeof HumanSimSystem !== 'undefined') ? HumanSimSystem.autoBehLabel : 'Idle';
        vEl.innerHTML = `HP: <b>${hp}/100</b> • CAL: <b>${Math.round(surv.calories)}/500</b> • H2O: <b>${Math.round(surv.hydration)}/250</b><br>TEMP: <b>${tempStr}</b> • COMFORT: <b>${Math.round(surv.comfort)}%</b> • RAD: <b>${Math.round(surv.radiation)}</b> • GEAR: <b>${surv.getGear().name}</b><br>BIO: <span style="color:#5eead4;">${beh}</span>`;
      }
      const lEl = d.getElementById('p-log');
      if (lEl) {
        lEl.innerHTML = (this.announcements || []).slice(0, 14).map(a =>
          `<div class="item"><b>[${a.tag || 'INFO'}]</b> ${a.text || ''}</div>`
        ).join('');
      }
    } catch (_) {}
  },

  // Step 57: Printable Wall Street Session Debrief Log
  openPrintableDebrief() {
    try {
      const w = window.open('', 'quantinvests_debrief', 'width=820,height=920,resizable=yes,scrollbars=yes');
      if (!w) {
        showToast('⚠️ Pop-up blocked — allow pop-ups to open the Printable Session Debrief!');
        return;
      }
      const aum = typeof RoadmapSystem !== 'undefined' ? RoadmapSystem.netWorth : 10000;
      const rank = (typeof RoadmapSystem !== 'undefined' && RoadmapSystem.getRank) ? (RoadmapSystem.getRank().title || 'Street Intern') : 'Street Intern';
      const ms = typeof MonumentSystem !== 'undefined' ? MonumentSystem : { solved: {}, inv: {} };
      const solvedCount = Object.values(ms.solved || {}).filter(Boolean).length;
      const hq = typeof QuantHQSystem !== 'undefined' ? QuantHQSystem : { built: {}, getHardwareStats: () => ({ mounted: 0, vramGB: 0, tokPerSec: 0 }) };
      const hw = hq.getHardwareStats ? hq.getHardwareStats() : { mounted: 0, vramGB: 0, tokPerSec: 0 };
      const engDone = typeof EngFloorSystem !== 'undefined' ? Object.keys(EngFloorSystem.done || {}).length : 0;
      const td = typeof TradeDeskSystem !== 'undefined' ? TradeDeskSystem : { history: [] };
      const wins = (td.history || []).filter(h => h.pnl > 0).length;
      const totalTrades = (td.history || []).length;
      const surv = typeof SurvivalSystem !== 'undefined' ? SurvivalSystem : null;
      const bioDump = (typeof HumanSimSystem !== 'undefined') ? HumanSimSystem.buildAssemblyReport(HumanSimSystem.getActiveSubject()) : 'HumanSimSystem offline';
      const anns = (this.announcements || []).slice(0, 20).map(a => `<li><b>[${a.tag || 'INFO'}]</b> ${a.text || ''}</li>`).join('');
      w.document.open();
      w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Wall Street 3D — Session Debrief Report</title>
<style>
  body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#0f172a;background:#f8fafc;margin:0;padding:24px;line-height:1.5}
  .sheet{max-width:760px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-radius:8px;padding:24px 28px}
  h1{margin:0 0 4px;font-size:20px;color:#0f172a} h2{font-size:13px;text-transform:uppercase;letter-spacing:.8px;color:#0369a1;border-bottom:1px solid #e2e8f0;padding-bottom:4px;margin-top:18px}
  .meta{font-family:monospace;font-size:11px;color:#64748b;margin-bottom:14px}
  .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
  .box{background:#f1f5f9;border-radius:6px;padding:10px 12px}
  .box small{display:block;font-family:monospace;font-size:10px;color:#475569} .box b{font-size:15px}
  pre{background:#0f172a;color:#a7f3d0;padding:12px;border-radius:6px;font-size:11px;overflow-x:auto}
  .noprint{margin-bottom:14px;display:flex;gap:8px}
  .noprint button{padding:7px 14px;border-radius:5px;border:1px solid #0284c7;background:#0284c7;color:#fff;font-weight:700;cursor:pointer}
  @media print{.noprint{display:none} body{background:#fff;padding:0} .sheet{border:none;padding:0}}
</style></head><body><div class="sheet">
  <div class="noprint"><button onclick="window.print()">🖨️ Print / Save as PDF</button></div>
  <h1>QuantInvests // Wall Street 3D — Session Debrief Report</h1>
  <div class="meta">Generated: ${new Date().toLocaleString()} • 100% Offline Fictional Simulation Telemetry</div>
  <div class="grid">
    <div class="box"><small>FUND AUM</small><b>$${aum.toLocaleString()}</b></div>
    <div class="box"><small>EVOLUTION RANK</small><b>${rank}</b></div>
    <div class="box"><small>MONUMENTS CRACKED</small><b>${solvedCount} / 5</b></div>
    <div class="box"><small>AI HARDWARE LAB</small><b>${hw.mounted}/18 • ${hw.vramGB}GB VRAM</b></div>
    <div class="box"><small>3F LINUX OPS</small><b>${engDone} / 12 Tasks</b></div>
    <div class="box"><small>LIVE TRADE DESK</small><b>${totalTrades ? `${wins}/${totalTrades} Wins` : 'No Settled Trades'}</b></div>
  </div>
  <h2>Survival Vitals &amp; Environment</h2>
  <p>HP: <b>${typeof player !== 'undefined' ? Math.round(player.hp) : 100}/100</b> • Calories: <b>${surv ? Math.round(surv.calories) : 380}/500</b> • Hydration: <b>${surv ? Math.round(surv.hydration) : 210}/250</b> • Body Temp: <b>${surv && Number.isFinite(surv.bodyTemp) ? surv.bodyTemp.toFixed(1) : '21.0'}°C</b> • Comfort: <b>${surv ? Math.round(surv.comfort) : 0}%</b> • Radiation: <b>${surv ? Math.round(surv.radiation) : 0}</b> • Equipped Gear: <b>${surv ? surv.getGear().name : 'Tactical'}</b></p>
  <h2>Rust_Human ShowBodyAssembly Snapshot</h2>
  <pre>${bioDump.replace(/</g, '&lt;')}</pre>
  <h2>Recent AI Companion Event Log</h2>
  <ul>${anns || '<li>No recorded session events yet.</li>'}</ul>
</div></body></html>`);
      w.document.close();
      showToast('🖨️ Printable Session Debrief Report opened!');
    } catch (_) {
      showToast('⚠️ Unable to open printable debrief window.');
    }
  }
};
