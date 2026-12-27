// ============================================================================
// QUANTINVESTS.COM // NEURAL CORE & SIGNAL ROUTING PIPELINE (js/pipeline.js)
// - Zero-dependency, backend-agnostic Cyberpunk Tactical Pipeline Visualizer
// - 3-Way Viewport: 2D Studio Flow | 3D Brain Space (Conveyor/Sphere) | Safety Net HUD
// - Collapsible Shock Injector Sandbox, 5-Stage Lane Progress, Time-Travel DVR
// - 60s Guided 3D Tour, 3-Column War Room Dialectic Arena (with live VETO)
// - Bottom Full-Width Node Forensic Inspector with Live Telemetry Chart & Ledger
// ============================================================================

const PIPELINE_STAGES = [
  { id: 1, name: '1. Data Ingestion',        color: '#38bdf8', short: 'INGEST' },
  { id: 2, name: '2. Hub Aggregation',       color: '#00e676', short: 'HUBS' },
  { id: 3, name: '3. Metric & Friction Eval',color: '#a855f7', short: 'EVAL' },
  { id: 4, name: '4. Decision Engine',       color: '#d4af37', short: 'DECIDE' },
  { id: 5, name: '5. Core Governance',       color: '#ff1744', short: 'GOVERN' }
];

const PIPELINE_NODES = [
  // Stage 1 — Data Ingestion (x ~ 140)
  { id: 'ALPHA-01',      name: 'Alpha Grid Relay',     stage: 1, type: 'RELAY',   scope: 'CORE',    branch: 'Grid Sector A',  x2d: 145, y2d: 135, gain:  1.45, pulse:  1, floor: 0.40, baseLoad: 42 },
  { id: 'SOLAR-HUB',     name: 'Solar Array Feed',     stage: 1, type: 'ENERGY',  scope: 'ENERGY',  branch: 'Grid Sector B',  x2d: 145, y2d: 335, gain:  1.18, pulse:  1, floor: 0.35, baseLoad: 38 },
  { id: 'GRID-WEST',     name: 'West Corridor Sensor', stage: 1, type: 'SENSOR',  scope: 'DEFENSE', branch: 'Grid Sector C',  x2d: 145, y2d: 535, gain: -0.65, pulse:  0, floor: 0.50, baseLoad: 54 },
  { id: 'PULSE-04',      name: 'Telemetry Stream 04',  stage: 1, type: 'STREAM',  scope: 'CORE',    branch: 'Grid Sector D',  x2d: 145, y2d: 735, gain:  0.92, pulse:  1, floor: 0.45, baseLoad: 46 },

  // Stage 2 — Hub Aggregation (x ~ 515)
  { id: 'HUB-CORE',      name: 'Core Nexus Hub',       stage: 2, type: 'HUB',     scope: 'HUBS',    branch: 'Cluster Branch', x2d: 515, y2d: 195, gain:  1.62, pulse:  1, floor: 0.55, baseLoad: 51, children: ['ALPHA-01', 'PULSE-04'] },
  { id: 'HUB-ENERGY',    name: 'Energy Reactor Hub',   stage: 2, type: 'HUB',     scope: 'ENERGY',  branch: 'Cluster Branch', x2d: 515, y2d: 440, gain:  1.24, pulse:  1, floor: 0.48, baseLoad: 59, children: ['SOLAR-HUB', 'ALPHA-01'] },
  { id: 'HUB-DEFENSE',   name: 'Shield Perimeter Hub', stage: 2, type: 'HUB',     scope: 'DEFENSE', branch: 'Cluster Branch', x2d: 515, y2d: 685, gain: -0.42, pulse:  0, floor: 0.62, baseLoad: 48, children: ['GRID-WEST', 'PULSE-04'] },

  // Stage 3 — Metric & Friction Eval (x ~ 915)
  { id: 'GRID-PRESSURE', name: 'Grid Pressure Gauge',  stage: 3, type: 'GAUGE',   scope: 'CORE',    branch: 'Breadth Bus',    x2d: 915, y2d: 150, gain:  1.54, pulse:  1, floor: 0.50, baseLoad: 47 },
  { id: 'CHAOS-STRESS',  name: 'Chaos Stress Index',   stage: 3, type: 'STRESS',  scope: 'DEFENSE', branch: 'Risk Envelope',  x2d: 915, y2d: 350, gain: -1.12, pulse: -1, floor: 0.68, baseLoad: 64 },
  { id: 'ENTROPY-SCAN',  name: 'Entropy Scanner',      stage: 3, type: 'METRIC',  scope: 'ENERGY',  branch: 'Noise Filter',   x2d: 915, y2d: 550, gain:  0.84, pulse:  0, floor: 0.52, baseLoad: 44 },
  { id: 'FRICTION-GATE', name: 'Latency Friction Gate',stage: 3, type: 'GATE',    scope: 'CORE',    branch: 'Flow Limiter',   x2d: 915, y2d: 740, gain:  1.05, pulse:  1, floor: 0.58, baseLoad: 53 },

  // Stage 4 — Decision Engine (x ~ 1320)
  { id: 'OVERCLOCK-CMD', name: 'Overclock Commander',  stage: 4, type: 'AGENT',   scope: 'AGENTS',  branch: 'Offense AI',     x2d: 1320, y2d: 210, gain:  1.88, pulse:  1, floor: 0.60, baseLoad: 61, hero: 'offense' },
  { id: 'WARDEN-SHIELD', name: 'Containment Warden',   stage: 4, type: 'AGENT',   scope: 'AGENTS',  branch: 'Defense AI',     x2d: 1320, y2d: 450, gain: -1.35, pulse: -1, floor: 0.72, baseLoad: 66, hero: 'defense' },
  { id: 'PWR-DIST',      name: 'Power Distribution',   stage: 4, type: 'ROUTER',  scope: 'ENERGY',  branch: 'Load Balancer',  x2d: 1320, y2d: 690, gain:  1.15, pulse:  1, floor: 0.50, baseLoad: 49 },

  // Stage 5 — Core Governance & Output (x ~ 1690)
  { id: 'ARBITRATOR-0',  name: 'Core Arbitrator',      stage: 5, type: 'CORE',    scope: 'AGENTS',  branch: 'Command Apex',   x2d: 1695, y2d: 300, gain:  1.94, pulse:  1, floor: 0.75, baseLoad: 58, hero: 'arbitrator', children: ['OVERCLOCK-CMD', 'WARDEN-SHIELD', 'PWR-DIST'] },
  { id: 'SHIELD-FLOOR',  name: 'Shield Containment',   stage: 5, type: 'SHIELD',  scope: 'DEFENSE', branch: 'Safety Net',     x2d: 1695, y2d: 530, gain:  0.76, pulse:  0, floor: 0.80, baseLoad: 45 },
  { id: 'SIGNAL-OUT',    name: 'Autonomous Signal Bus',stage: 5, type: 'OUTPUT',  scope: 'CORE',    branch: 'Execution Core', x2d: 1695, y2d: 725, gain:  1.72, pulse:  1, floor: 0.62, baseLoad: 52 }
];

const PIPELINE_EDGES = [
  ['ALPHA-01','HUB-CORE'], ['PULSE-04','HUB-CORE'], ['SOLAR-HUB','HUB-ENERGY'], ['ALPHA-01','HUB-ENERGY'],
  ['GRID-WEST','HUB-DEFENSE'], ['PULSE-04','HUB-DEFENSE'],
  ['HUB-CORE','GRID-PRESSURE'], ['HUB-CORE','FRICTION-GATE'],
  ['HUB-ENERGY','GRID-PRESSURE'], ['HUB-ENERGY','ENTROPY-SCAN'],
  ['HUB-DEFENSE','CHAOS-STRESS'], ['HUB-DEFENSE','FRICTION-GATE'],
  ['GRID-PRESSURE','OVERCLOCK-CMD'], ['ENTROPY-SCAN','OVERCLOCK-CMD'],
  ['CHAOS-STRESS','WARDEN-SHIELD'], ['FRICTION-GATE','WARDEN-SHIELD'],
  ['ENTROPY-SCAN','PWR-DIST'], ['FRICTION-GATE','PWR-DIST'],
  ['OVERCLOCK-CMD','ARBITRATOR-0'], ['WARDEN-SHIELD','ARBITRATOR-0'], ['PWR-DIST','ARBITRATOR-0'],
  ['WARDEN-SHIELD','SHIELD-FLOOR'], ['ARBITRATOR-0','SIGNAL-OUT'], ['SHIELD-FLOOR','SIGNAL-OUT'], ['PWR-DIST','SIGNAL-OUT']
];

const TRACE_CHAINS = {
  red:  { name: 'Red Overload Trace', color: '#ff1744', path: ['GRID-WEST', 'HUB-DEFENSE', 'CHAOS-STRESS', 'WARDEN-SHIELD', 'SHIELD-FLOOR'] },
  gold: { name: 'Gold Boost Trace',   color: '#d4af37', path: ['ALPHA-01', 'HUB-CORE', 'GRID-PRESSURE', 'OVERCLOCK-CMD', 'ARBITRATOR-0', 'SIGNAL-OUT'] }
};

const SHOCK_PRESETS = {
  surge:    { name: 'Reactor Surge',  load: 92, latency: 48, stability: 34, entropy: 2.1, desc: 'Massive power surge across Stage 2–4 energy hubs' },
  blackout: { name: 'Grid Blackout',  load: 86, latency: 140, stability: 18, entropy: 2.6, desc: 'Severe latency spike & shield containment stress' },
  jam:      { name: 'Signal Jam',     load: 68, latency: 185, stability: 42, entropy: 2.9, desc: 'High noise entropy distorting decision conduits' },
  overdrive:{ name: 'Overdrive Core', load: 96, latency: 22, stability: 76, entropy: 1.4, desc: 'Maximum overclock gain — high reward, tight ceiling' }
};

const TIMELINE_SCENARIOS = {
  standard: {
    name: 'Standard Cycle',
    frames: [
      { t: 'T+00', note: 'Baseline telemetry nominal', load: 45, lat: 14, stab: 88, ent: 1.0, pressure: 42 },
      { t: 'T+01', note: 'Alpha relay surge detected', load: 54, lat: 16, stab: 84, ent: 1.1, pressure: 78 },
      { t: 'T+02', note: 'Core Nexus aggregating signal', load: 60, lat: 18, stab: 82, ent: 1.1, pressure: 112 },
      { t: 'T+03', note: 'Overclock Commander boosts gain', load: 66, lat: 20, stab: 79, ent: 1.2, pressure: 145 },
      { t: 'T+04', note: 'Arbitrator consensus SYNCED', load: 62, lat: 17, stab: 85, ent: 1.0, pressure: 128 },
      { t: 'T+05', note: 'Signal Bus dispatching output', load: 56, lat: 15, stab: 87, ent: 1.0, pressure: 96 },
      { t: 'T+06', note: 'Load balancer stabilizing', load: 50, lat: 14, stab: 90, ent: 0.9, pressure: 64 },
      { t: 'T+07', note: 'Steady-state optimal lock', load: 46, lat: 13, stab: 92, ent: 0.9, pressure: 50 },
      { t: 'T+08', note: 'Cycle complete — zero breaches', load: 44, lat: 12, stab: 93, ent: 0.9, pressure: 45 }
    ]
  },
  blackout: {
    name: 'Blackout Crisis',
    frames: [
      { t: 'T+00', note: 'Pre-crisis grid nominal', load: 48, lat: 15, stab: 85, ent: 1.0, pressure: 20 },
      { t: 'T+01', note: 'West sensor drop (-42%)', load: 64, lat: 52, stab: 62, ent: 1.5, pressure: -45 },
      { t: 'T+02', note: 'Chaos Stress spiking red', load: 78, lat: 95, stab: 40, ent: 2.0, pressure: -115 },
      { t: 'T+03', note: 'BREACH: Shield Perimeter stressed', load: 90, lat: 145, stab: 22, ent: 2.5, pressure: -168 },
      { t: 'T+04', note: 'Warden engages Containment Lock', load: 94, lat: 162, stab: 18, ent: 2.7, pressure: -184 },
      { t: 'T+05', note: 'Arbitrator reroutes via Reserve', load: 82, lat: 112, stab: 36, ent: 2.1, pressure: -110 },
      { t: 'T+06', note: 'Grid pressure recovering', load: 70, lat: 68, stab: 58, ent: 1.6, pressure: -42 },
      { t: 'T+07', note: 'Conduits re-synchronized', load: 58, lat: 32, stab: 76, ent: 1.2, pressure: 18 },
      { t: 'T+08', note: 'Recovery confirmed — Shield OK', load: 50, lat: 18, stab: 86, ent: 1.0, pressure: 44 }
    ]
  },
  overload: {
    name: 'Overload Spike',
    frames: [
      { t: 'T+00', note: 'High-gain surge incoming', load: 58, lat: 16, stab: 80, ent: 1.1, pressure: 68 },
      { t: 'T+01', note: 'Energy hub running at 82%', load: 76, lat: 26, stab: 68, ent: 1.4, pressure: 132 },
      { t: 'T+02', note: 'Overclock pushing +1.95x gain', load: 88, lat: 38, stab: 54, ent: 1.8, pressure: 174 },
      { t: 'T+03', note: 'CRITICAL: Reactor ceiling hit', load: 97, lat: 64, stab: 32, ent: 2.3, pressure: 196 },
      { t: 'T+04', note: 'Friction Gate throttling pulse', load: 91, lat: 55, stab: 44, ent: 2.0, pressure: 158 },
      { t: 'T+05', note: 'Warden dampens excess load', load: 79, lat: 36, stab: 62, ent: 1.5, pressure: 110 },
      { t: 'T+06', note: 'Core Arbitrator balances output', load: 68, lat: 24, stab: 74, ent: 1.2, pressure: 84 },
      { t: 'T+07', note: 'Nominal thermal margins', load: 56, lat: 18, stab: 84, ent: 1.0, pressure: 60 },
      { t: 'T+08', note: 'Overload absorbed cleanly', load: 49, lat: 15, stab: 88, ent: 1.0, pressure: 48 }
    ]
  },
  trap: {
    name: 'Trap Event',
    frames: [
      { t: 'T+00', note: 'False boost pulse on Feed-A1', load: 50, lat: 18, stab: 82, ent: 1.2, pressure: 85 },
      { t: 'T+01', note: 'Entropy divergence rising', load: 62, lat: 34, stab: 68, ent: 1.9, pressure: 118 },
      { t: 'T+02', note: 'Overclock lured into peak gain', load: 74, lat: 52, stab: 52, ent: 2.4, pressure: 140 },
      { t: 'T+03', note: 'TRAP REVERSAL: Pressure flips!', load: 88, lat: 118, stab: 28, ent: 2.8, pressure: -142 },
      { t: 'T+04', note: 'Warden triggers Manual VETO', load: 84, lat: 96, stab: 38, ent: 2.5, pressure: -120 },
      { t: 'T+05', note: 'Shield Floor absorbs drawdown', load: 72, lat: 64, stab: 56, ent: 1.9, pressure: -65 },
      { t: 'T+06', note: 'Noise filter isolates fault', load: 60, lat: 36, stab: 72, ent: 1.4, pressure: -18 },
      { t: 'T+07', note: 'Arbitrator resumes boost path', load: 52, lat: 22, stab: 82, ent: 1.1, pressure: 28 },
      { t: 'T+08', note: 'Trap neutralized — Shield intact', load: 46, lat: 16, stab: 88, ent: 1.0, pressure: 52 }
    ]
  }
};

const TOUR_STOPS = [
  { yaw: 0.35, pitch: 0.32, dist: 920, title: '1/5 — Neural Core Overview', caption: 'Full 5-stage QuantInvests signal pipeline from Ingestion Relays to Core Governance.' },
  { yaw: -0.55, pitch: 0.25, dist: 620, title: '2/5 — Ingestion & Cluster Hubs', caption: 'Stages 1 & 2 aggregate synthetic sector feeds into Core, Energy & Shield Hubs.' },
  { yaw: 0.08, pitch: 0.48, dist: 650, title: '3/5 — Metric & Friction Gate', caption: 'Stage 3 evaluates Grid Pressure, Chaos Stress, and Entropy before authorizing gain.' },
  { yaw: 0.78, pitch: 0.24, dist: 560, title: '4/5 — Overclock vs Containment Warden', caption: 'Stage 4 pits Offense AI against Defense AI inside the Dialectic War Room.' },
  { yaw: 1.25, pitch: 0.38, dist: 520, title: '5/5 — Core Arbitrator & Safety Net', caption: 'Stage 5 Arbitrator rings enforce Shield Containment and dispatch autonomous signals.' }
];

const PipelineApp = {
  open: false,
  view: '3d',             // '3d' (default) | '2d' | 'safety'
  topology: 'conveyor',   // 'conveyor' | 'sphere'
  scope: 'ALL',           // 'ALL' | 'HUBS' | 'CORE' | 'ENERGY' | 'DEFENSE' | 'AGENTS'
  campaignMode: false,    // false = Baseline Mock | true = Campaign Loadout
  streaming: true,
  speed: 1,               // 0.5 | 1 | 2
  activeStage: 1,
  stageTimer: 0,
  fit2D: true,
  selectedId: 'ARBITRATOR-0',
  traceKey: null,         // null | 'red' | 'gold'
  traceStep: 0,

  // Shock Sandbox
  shockOpen: false,
  shockActive: false,
  shockPreset: 'surge',
  shock: { load: 48, latency: 16, stability: 86, entropy: 1.0 },

  // Time-Travel DVR
  ttActive: false,
  ttScenario: 'standard',
  ttFrame: 0,
  ttPlaying: false,
  ttTimer: 0,

  // 3D Brain Space State
  cam3D: { yaw: 0.32, pitch: 0.28, dist: 880, panX: 0, panY: 0, targetYaw: null, targetPitch: null, targetDist: null },
  autoRotate: true,
  tension: 1.0,           // 0.5 | 1.0 | 1.8
  breathe: true,
  photonsOn: true,
  tourActive: false,
  tourTimer: 0,
  warRoomOpen: false,
  warConviction: 72,
  warSensitivity: 'BALANCED',
  warVeto: false,

  // Runtime & DOM refs
  rafId: null,
  lastT: 0,
  simTime: 0,
  stars3D: [],
  drag3D: { active: false, btn: 0, lx: 0, ly: 0 },
  ledger: [],
  initialized: false,

  init() {
    if (this.initialized) return;
    this.initialized = true;
    const rng = mulberry32(99173);
    for (let i = 0; i < 350; i++) {
      this.stars3D.push({
        x: (rng() - 0.5) * 1650,
        y: (rng() - 0.5) * 820,
        z: (rng() - 0.5) * 1250,
        sz: 1.0 + rng() * 1.4,
        al: 0.25 + rng() * 0.65
      });
    }
    this.pushLedger('SYSTEM', 'Pipeline Visualizer initialized (GAME CORE v1)');
    this.bindUI();
    this.build2DNodes();
    this.renderAllStatic();
  },

  pushLedger(nodeId, msg, level = 'ok') {
    const ts = new Date().toTimeString().slice(0, 8);
    this.ledger.unshift({ ts, nodeId, msg, level });
    if (this.ledger.length > 8) this.ledger.pop();
  },

  getNodeMetrics(n) {
    const tt = this.ttActive ? TIMELINE_SCENARIOS[this.ttScenario].frames[this.ttFrame] : null;
    const loadBase = tt ? tt.load : (this.shockActive ? this.shock.load : 48);
    const latBase  = tt ? tt.lat  : (this.shockActive ? this.shock.latency : 16);
    const stabBase = tt ? tt.stab : (this.shockActive ? this.shock.stability : 86);
    const entBase  = tt ? tt.ent  : (this.shockActive ? this.shock.entropy : 1.0);

    const wave = Math.sin(this.simTime * 1.4 + n.stage * 1.1 + n.y2d * 0.01) * 0.16;
    const load = Math.min(100, Math.max(10, Math.round(n.baseLoad * 0.55 + loadBase * 0.55 + wave * 18)));
    const campBoost = this.campaignMode ? 1.25 : 1.0;
    const vetoFlip = (this.warVeto && (n.id === 'ARBITRATOR-0' || n.id === 'SIGNAL-OUT')) ? -0.85 : 1.0;
    const stressDrag = this.shockActive ? (1.0 - (100 - stabBase) * 0.008) : 1.0;
    const gain = Math.max(-2.0, Math.min(2.0, +(n.gain * campBoost * stressDrag * vetoFlip + wave).toFixed(2)));
    const breach = (load >= 84 || stabBase < 38 || latBase > 125 || (entBase > 2.3 && n.stage >= 3)) || (this.warVeto && n.id === 'ARBITRATOR-0');
    const pressure = tt ? tt.pressure : Math.round((stabBase - 50) * 3.2 - (loadBase - 50) * 1.6 + Math.sin(this.simTime) * 14);
    const pulse = breach ? -1 : (gain > 0.35 ? 1 : (gain < -0.35 ? -1 : 0));
    return { load, latency: Math.round(latBase + n.stage * 3), stability: Math.round(stabBase), entropy: +entBase.toFixed(1), gain, breach, pressure, pulse };
  },

  bindUI() {
    const $ = id => document.getElementById(id);
    $('pl-close').onclick = () => togglePipelineModal(false);

    // 3-Way Viewport Switcher
    ['2d','3d','safety'].forEach(v => {
      $('pl-view-' + v).onclick = () => this.setView(v);
    });

    // Quick Trace Triggers
    $('pl-trace-red').onclick = () => this.toggleTrace('red');
    $('pl-trace-gold').onclick = () => this.toggleTrace('gold');

    // Shock Toggle + Collapsible Drawer
    $('pl-shock-btn').onclick = () => this.toggleShock(!this.shockActive);
    $('pl-shock-toggle').onclick = () => {
      this.shockOpen = !this.shockOpen;
      $('pl-shock-body').classList.toggle('open', this.shockOpen);
      $('pl-shock-chev').textContent = this.shockOpen ? '▲' : '▼';
    };
    $('pl-shock-engage').onclick = () => this.toggleShock(!this.shockActive);
    $('pl-shock-reset').onclick = () => {
      this.shockActive = false;
      this.shock = { load: 48, latency: 16, stability: 86, entropy: 1.0 };
      this.syncShockSliders();
      this.pushLedger('SANDBOX', 'Reset to Baseline Standby', 'ok');
      this.renderAllStatic();
    };
    Object.keys(SHOCK_PRESETS).forEach(k => {
      const btn = $('pl-preset-' + k);
      if (btn) btn.onclick = () => {
        const pr = SHOCK_PRESETS[k];
        this.shockPreset = k;
        this.shock = { load: pr.load, latency: pr.latency, stability: pr.stability, entropy: pr.entropy };
        this.shockActive = true;
        this.syncShockSliders();
        this.pushLedger('SHOCK', `Injected ${pr.name} cascade`, 'warn');
        if (typeof SoundFX !== 'undefined') SoundFX.marketCrash();
        this.renderAllStatic();
      };
    });
    [['load','pl-sl-load','%'], ['latency','pl-sl-lat','ms'], ['stability','pl-sl-stab',''], ['entropy','pl-sl-ent','x']].forEach(([k, id, unit]) => {
      const el = $(id);
      if (el) el.oninput = () => {
        this.shock[k] = parseFloat(el.value);
        $(id + '-v').textContent = el.value + unit;
        if (!this.shockActive) this.shockActive = true;
        this.renderAllStatic();
      };
    });

    // Stream / Speed / Manual Step / Mode
    [0.5, 1, 2].forEach(s => {
      $('pl-spd-' + String(s).replace('.','_')).onclick = () => {
        this.speed = s;
        [0.5,1,2].forEach(x => $('pl-spd-' + String(x).replace('.','_')).classList.toggle('active', x === s));
      };
    });
    $('pl-stream-btn').onclick = () => {
      this.streaming = !this.streaming;
      $('pl-stream-btn').textContent = this.streaming ? '⏸ Streaming' : '▶ Paused';
      $('pl-stream-btn').classList.toggle('active', this.streaming);
      $('pl-stream-dot').classList.toggle('paused', !this.streaming);
      $('pl-stream-lbl').textContent = this.streaming ? 'Telemetry Active' : 'Mock Paused';
    };
    $('pl-step-btn').onclick = () => {
      this.activeStage = (this.activeStage % 5) + 1;
      if (this.traceKey) {
        const path = TRACE_CHAINS[this.traceKey].path;
        this.traceStep = (this.traceStep + 1) % path.length;
        this.selectNode(path[this.traceStep]);
      }
      this.renderStageBar();
    };
    $('pl-mode-btn').onclick = () => {
      this.campaignMode = !this.campaignMode;
      $('pl-mode-btn').textContent = this.campaignMode ? 'Campaign Loadout' : 'Baseline Mock';
      $('pl-mode-btn').classList.toggle('active', this.campaignMode);
      this.renderAllStatic();
    };
    $('pl-fit-btn').onclick = () => {
      this.fit2D = !this.fit2D;
      $('pl-fit-btn').textContent = this.fit2D ? 'Fit Plane' : '1:1 Scroll';
      this.apply2DScale();
    };

    // Scope Filter Chips
    document.querySelectorAll('.pl-scope-chip').forEach(btn => {
      btn.onclick = () => {
        this.scope = btn.dataset.scope;
        document.querySelectorAll('.pl-scope-chip').forEach(b => b.classList.toggle('active', b === btn));
        this.renderAllStatic();
      };
    });

    // Time-Travel DVR
    $('pl-tt-toggle').onclick = () => {
      this.ttActive = !this.ttActive;
      $('pl-tt-toggle').classList.toggle('active', this.ttActive);
      $('pl-tt-toggle').textContent = this.ttActive ? 'Time-Travel: ON' : 'Time-Travel: OFF';
      if (!this.ttActive) this.ttPlaying = false;
      this.renderAllStatic();
    };
    $('pl-tt-scenario').onchange = e => {
      this.ttScenario = e.target.value;
      this.ttFrame = 0; this.ttActive = true;
      $('pl-tt-toggle').classList.add('active'); $('pl-tt-toggle').textContent = 'Time-Travel: ON';
      $('pl-tt-scrubber').value = 0;
      this.renderAllStatic();
    };
    $('pl-tt-scrubber').oninput = e => {
      this.ttFrame = parseInt(e.target.value, 10);
      if (!this.ttActive) { this.ttActive = true; $('pl-tt-toggle').classList.add('active'); $('pl-tt-toggle').textContent = 'Time-Travel: ON'; }
      this.renderAllStatic();
    };
    $('pl-tt-play').onclick = () => {
      if (!this.ttActive) { this.ttActive = true; $('pl-tt-toggle').classList.add('active'); $('pl-tt-toggle').textContent = 'Time-Travel: ON'; }
      this.ttPlaying = !this.ttPlaying;
      $('pl-tt-play').textContent = this.ttPlaying ? '⏸' : '▶';
    };
    $('pl-tt-prev').onclick = () => { this.ttActive = true; this.ttFrame = Math.max(0, this.ttFrame - 1); $('pl-tt-scrubber').value = this.ttFrame; this.renderAllStatic(); };
    $('pl-tt-next').onclick = () => { this.ttActive = true; this.ttFrame = Math.min(8, this.ttFrame + 1); $('pl-tt-scrubber').value = this.ttFrame; this.renderAllStatic(); };

    // 3D Brain Space Toolbar
    $('pl-3d-topo').onclick = () => {
      this.topology = this.topology === 'conveyor' ? 'sphere' : 'conveyor';
      $('pl-3d-topo').textContent = this.topology === 'conveyor' ? 'CONVEYOR' : 'SPHERE';
      this.pushLedger('3D BRAIN', `Switched spatial topology -> ${this.topology.toUpperCase()}`, 'ok');
      this.renderInspector();
    };
    $('pl-3d-tension').onclick = () => {
      this.tension = this.tension === 1.0 ? 1.8 : (this.tension === 1.8 ? 0.5 : 1.0);
      $('pl-3d-tension').textContent = `TENSION: ${this.tension.toFixed(1)}x`;
    };
    $('pl-3d-breathe').onclick = () => {
      this.breathe = !this.breathe;
      $('pl-3d-breathe').textContent = `BREATHE: ${this.breathe ? 'ON' : 'OFF'}`;
      $('pl-3d-breathe').classList.toggle('active', this.breathe);
    };
    $('pl-3d-photons').onclick = () => {
      this.photonsOn = !this.photonsOn;
      $('pl-3d-photons').textContent = `PHOTONS: ${this.photonsOn ? 'ON' : 'OFF'}`;
      $('pl-3d-photons').classList.toggle('active', this.photonsOn);
    };
    $('pl-3d-tour').onclick = () => {
      this.tourActive = !this.tourActive;
      this.tourTimer = 0;
      $('pl-3d-tour').classList.toggle('active', this.tourActive);
      $('pl-tour-banner').style.display = this.tourActive ? 'flex' : 'none';
      if (this.tourActive) this.autoRotate = false;
    };
    $('pl-3d-warroom').onclick = () => this.toggleWarRoom(true);
    $('pl-war-close').onclick = () => this.toggleWarRoom(false);
    $('pl-war-conv').oninput = e => { this.warConviction = parseInt(e.target.value, 10); $('pl-war-conv-v').textContent = this.warConviction + '%'; this.renderWarRoom(); };
    $('pl-war-veto').onclick = () => {
      this.warVeto = !this.warVeto;
      this.pushLedger('WAR ROOM', this.warVeto ? 'MANUAL VETO ENGAGED — Arbitrator locked!' : 'Manual Veto released — Consensus restored', this.warVeto ? 'warn' : 'ok');
      this.renderWarRoom();
      this.renderAllStatic();
    };
    document.querySelectorAll('.pl-war-sens').forEach(b => {
      b.onclick = () => {
        this.warSensitivity = b.dataset.sens;
        document.querySelectorAll('.pl-war-sens').forEach(x => x.classList.toggle('active', x === b));
        this.renderWarRoom();
      };
    });

    $('pl-3d-iso').onclick   = () => { this.tourActive = false; this.setCamTarget(0.35, 0.30, 880); };
    $('pl-3d-front').onclick = () => { this.tourActive = false; this.setCamTarget(0.0, 0.04, 860); };
    $('pl-3d-top').onclick   = () => { this.tourActive = false; this.setCamTarget(0.0, 1.32, 920); };
    $('pl-3d-rot').onclick   = () => { this.autoRotate = !this.autoRotate; $('pl-3d-rot').classList.toggle('active', this.autoRotate); };
    $('pl-3d-zin').onclick   = () => { this.cam3D.dist = Math.max(280, this.cam3D.dist * 0.84); };
    $('pl-3d-zout').onclick  = () => { this.cam3D.dist = Math.min(1500, this.cam3D.dist * 1.18); };
    $('pl-3d-reset').onclick = () => { this.tourActive = false; this.cam3D.panX = 0; this.cam3D.panY = 0; this.setCamTarget(0.32, 0.28, 880); };

    // Trace Stepper inside 3D / 2D ribbon
    $('pl-tr-prev').onclick = () => { if (!this.traceKey) return; const p = TRACE_CHAINS[this.traceKey].path; this.traceStep = (this.traceStep - 1 + p.length) % p.length; this.selectNode(p[this.traceStep]); };
    $('pl-tr-next').onclick = () => { if (!this.traceKey) return; const p = TRACE_CHAINS[this.traceKey].path; this.traceStep = (this.traceStep + 1) % p.length; this.selectNode(p[this.traceStep]); };
    $('pl-tr-exit').onclick = () => this.toggleTrace(null);

    // 3D Canvas Mouse Controls (Left-Orbit, Right-Pan, Wheel-Zoom)
    const c3d = $('pl-3d-canvas');
    c3d.addEventListener('contextmenu', e => e.preventDefault());
    c3d.addEventListener('mousedown', e => {
      this.drag3D = { active: true, btn: e.button, lx: e.clientX, ly: e.clientY };
      this.cam3D.targetYaw = null; this.tourActive = false;
      $('pl-tour-banner').style.display = 'none';
      $('pl-3d-tour').classList.remove('active');
    });
    window.addEventListener('mouseup', () => { this.drag3D.active = false; });
    window.addEventListener('mousemove', e => {
      if (!this.open || this.view !== '3d' || !this.drag3D.active) return;
      const dx = e.clientX - this.drag3D.lx, dy = e.clientY - this.drag3D.ly;
      this.drag3D.lx = e.clientX; this.drag3D.ly = e.clientY;
      if (this.drag3D.btn === 2 || e.shiftKey) {
        this.cam3D.panX += dx * 0.9;
        this.cam3D.panY += dy * 0.9;
      } else {
        this.cam3D.yaw -= dx * 0.006;
        this.cam3D.pitch = Math.max(-0.35, Math.min(1.42, this.cam3D.pitch + dy * 0.0055));
      }
    });
    c3d.addEventListener('wheel', e => {
      if (!this.open || this.view !== '3d') return;
      e.preventDefault();
      this.cam3D.dist = Math.max(260, Math.min(1550, this.cam3D.dist * (e.deltaY > 0 ? 1.1 : 0.91)));
    }, { passive: false });

    // Forensic Inspector Controls
    $('pl-insp-search').oninput = e => {
      const q = e.target.value.trim().toUpperCase();
      if (!q) return;
      const found = PIPELINE_NODES.find(n => n.id.includes(q) || n.name.toUpperCase().includes(q));
      if (found) this.selectNode(found.id, false);
    };
    $('pl-insp-speak').onclick = () => {
      const n = PIPELINE_NODES.find(x => x.id === this.selectedId) || PIPELINE_NODES[0];
      const m = this.getNodeMetrics(n);
      const txt = `${n.name}, status ${m.breach ? 'breach alert' : 'synced'}, signal gain ${m.gain > 0 ? 'plus ' : ''}${m.gain}x, reactor load ${m.load} percent.`;
      if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); window.speechSynthesis.speak(new SpeechSynthesisUtterance(txt)); } catch (_) {}
      }
      showToast(`🔊 ${txt}`);
    };
    $('pl-insp-war').onclick = () => { this.setView('3d'); this.toggleWarRoom(true); };
    $('pl-insp-sphere').onclick = () => {
      this.topology = 'sphere';
      $('pl-3d-topo').textContent = 'SPHERE';
      this.setView('3d');
      this.setCamTarget(0.45, 0.34, 780);
    };
  },

  setCamTarget(yaw, pitch, dist) {
    this.cam3D.targetYaw = yaw;
    this.cam3D.targetPitch = pitch;
    this.cam3D.targetDist = dist;
  },

  toggleTrace(key) {
    if (!key || this.traceKey === key) {
      this.traceKey = null;
      document.getElementById('pl-trace-red').classList.remove('active');
      document.getElementById('pl-trace-gold').classList.remove('active');
      document.getElementById('pl-trace-ribbon').style.display = 'none';
    } else {
      this.traceKey = key;
      this.traceStep = 0;
      document.getElementById('pl-trace-red').classList.toggle('active', key === 'red');
      document.getElementById('pl-trace-gold').classList.toggle('active', key === 'gold');
      document.getElementById('pl-trace-ribbon').style.display = 'flex';
      this.selectNode(TRACE_CHAINS[key].path[0]);
      this.pushLedger('TRACE', `Following ${TRACE_CHAINS[key].name}`, key === 'red' ? 'warn' : 'ok');
    }
    this.renderAllStatic();
  },

  toggleShock(on) {
    this.shockActive = !!on;
    if (this.shockActive && this.shock.load < 65) {
      const pr = SHOCK_PRESETS[this.shockPreset];
      this.shock = { load: pr.load, latency: pr.latency, stability: pr.stability, entropy: pr.entropy };
      this.syncShockSliders();
    }
    this.pushLedger('SANDBOX', this.shockActive ? 'ACTIVE CASCADE ENGAGED' : 'Shock Disengaged -> Baseline', this.shockActive ? 'warn' : 'ok');
    if (typeof SoundFX !== 'undefined') this.shockActive ? SoundFX.marketCrash() : SoundFX.marketBull();
    this.renderAllStatic();
  },

  syncShockSliders() {
    const $ = id => document.getElementById(id);
    $('pl-sl-load').value = this.shock.load;       $('pl-sl-load-v').textContent = this.shock.load + '%';
    $('pl-sl-lat').value  = this.shock.latency;    $('pl-sl-lat-v').textContent  = this.shock.latency + 'ms';
    $('pl-sl-stab').value = this.shock.stability;  $('pl-sl-stab-v').textContent = this.shock.stability;
    $('pl-sl-ent').value  = this.shock.entropy;    $('pl-sl-ent-v').textContent  = this.shock.entropy + 'x';
  },

  toggleWarRoom(open) {
    this.warRoomOpen = !!open;
    document.getElementById('pl-warroom-modal').classList.toggle('open', this.warRoomOpen);
    if (this.warRoomOpen) this.renderWarRoom();
  },

  renderWarRoom() {
    const offScore = Math.min(99, Math.round(this.warConviction * (this.warSensitivity === 'AGGRESSIVE' ? 1.15 : this.warSensitivity === 'DEFENSIVE' ? 0.85 : 1.0)));
    const defScore = Math.min(99, Math.round((this.shockActive ? 86 : 48) * (this.warSensitivity === 'DEFENSIVE' ? 1.2 : 0.92)));
    const verdict = this.warVeto ? 'MANUAL VETO — SHIELD LOCK' : (offScore > defScore ? 'APPROVED — OVERCLOCK BOOST' : 'THROTTLED — CONTAINMENT HOLD');
    const vCol = this.warVeto ? '#ff1744' : (offScore > defScore ? '#00e676' : '#d4af37');
    document.getElementById('pl-war-off-score').textContent = `${offScore}%`;
    document.getElementById('pl-war-def-score').textContent = `${defScore}%`;
    const vEl = document.getElementById('pl-war-verdict');
    vEl.textContent = verdict;
    vEl.style.color = vCol;
    const vb = document.getElementById('pl-war-veto');
    vb.textContent = this.warVeto ? '🛡 RELEASE VETO' : '⛔ ENGAGE MANUAL VETO';
    vb.classList.toggle('active', this.warVeto);
  },

  setView(v) {
    this.view = v;
    ['2d','3d','safety'].forEach(k => {
      document.getElementById('pl-view-' + k).classList.toggle('active', k === v);
      document.getElementById('pl-pane-' + k).style.display = k === v ? 'block' : 'none';
    });
    document.getElementById('pl-fit-btn').style.display = v === '2d' ? 'inline-block' : 'none';
    if (v === '2d') this.apply2DScale();
    if (v === '3d') this.resize3D();
    if (v === 'safety') this.renderSafetyNet();
  },

  selectNode(id, clearSearch = true) {
    this.selectedId = id;
    if (clearSearch) {
      const s = document.getElementById('pl-insp-search');
      if (s) s.value = '';
    }
    this.renderInspector();
    this.update2DCardStates();
  },

  build2DNodes() {
    const layer = document.getElementById('pl-2d-nodes');
    layer.innerHTML = '';
    PIPELINE_NODES.forEach(n => {
      const st = PIPELINE_STAGES[n.stage - 1];
      const div = document.createElement('div');
      div.className = 'pl-node' + (n.type === 'HUB' || n.hero ? ' hub' : '');
      div.id = 'pl-node-' + n.id;
      div.style.left = n.x2d + 'px';
      div.style.top = n.y2d + 'px';
      div.style.setProperty('--nc', st.color);
      div.innerHTML = `
        <div class="pl-node-top">
          <span class="pl-node-type" style="color:${st.color}">${n.type}</span>
          <span class="pl-node-led"></span>
        </div>
        <div class="pl-node-name">${n.name}</div>
        <div class="pl-node-branch">↳ ${n.branch}</div>
        <div class="pl-node-metrics">
          <span class="pl-m-gain">+1.2x</span>
          <span class="pl-m-load">48%</span>
        </div>
        <div class="pl-breach-tag">BREACH</div>
      `;
      div.onclick = () => this.selectNode(n.id);
      layer.appendChild(div);
    });
  },

  apply2DScale() {
    const wrap = document.getElementById('pl-pane-2d');
    const plane = document.getElementById('pl-2d-plane');
    if (!wrap || !plane) return;
    if (this.fit2D) {
      const w = wrap.clientWidth || 1100;
      const h = wrap.clientHeight || 520;
      const sc = Math.min((w - 16) / 1880, (h - 12) / 880, 1.0);
      plane.style.transform = `scale(${sc.toFixed(4)})`;
      wrap.style.overflow = 'hidden';
      document.getElementById('pl-fit-btn').textContent = `Fit Plane (${Math.round(sc * 100)}%)`;
    } else {
      plane.style.transform = 'scale(1)';
      wrap.style.overflow = 'auto';
      document.getElementById('pl-fit-btn').textContent = '1:1 Scroll';
    }
  },

  update2DCardStates() {
    const tracePath = this.traceKey ? TRACE_CHAINS[this.traceKey].path : null;
    let breaches = 0;
    PIPELINE_NODES.forEach(n => {
      const el = document.getElementById('pl-node-' + n.id);
      if (!el) return;
      const m = this.getNodeMetrics(n);
      if (m.breach) breaches++;
      const inScope = this.scope === 'ALL' || n.scope === this.scope;
      const inTrace = !tracePath || tracePath.includes(n.id);
      el.classList.toggle('selected', n.id === this.selectedId);
      el.classList.toggle('breach', m.breach);
      el.classList.toggle('dimmed', !inScope || !inTrace);
      el.classList.toggle('pulsing', n.stage === this.activeStage);
      const gEl = el.querySelector('.pl-m-gain');
      const lEl = el.querySelector('.pl-m-load');
      if (gEl) {
        gEl.textContent = `${m.gain > 0 ? '+' : ''}${m.gain.toFixed(2)}x`;
        gEl.style.color = m.gain >= 0 ? '#00e676' : '#ff5252';
      }
      if (lEl) lEl.textContent = `${m.load}%`;
    });
    const imp = document.getElementById('pl-shock-impact');
    if (imp) {
      imp.textContent = breaches > 0
        ? `⚠ ${breaches} / ${PIPELINE_NODES.length} NODES BREACHED — Shield Auto-Containment Engaged`
        : `✓ 0 / ${PIPELINE_NODES.length} Breaches — All Conduits Nominal`;
      imp.style.color = breaches > 0 ? '#ff5252' : '#00e676';
    }
  },

  renderStageBar() {
    PIPELINE_STAGES.forEach(st => {
      const el = document.getElementById('pl-stage-' + st.id);
      if (el) el.classList.toggle('active', st.id === this.activeStage);
    });
  },

  renderSafetyNet() {
    const grid = document.getElementById('pl-safety-grid');
    if (!grid) return;
    grid.innerHTML = PIPELINE_NODES.map(n => {
      const st = PIPELINE_STAGES[n.stage - 1];
      const m = this.getNodeMetrics(n);
      const pulseLbl = m.pulse > 0 ? 'BOOST +1' : (m.pulse < 0 ? 'DRAIN -1' : 'IDLE 0');
      const pulseCol = m.pulse > 0 ? '#00e676' : (m.pulse < 0 ? '#ff5252' : '#94a3b8');
      return `
        <div class="pl-sn-card ${m.breach ? 'breach' : ''} ${n.id === this.selectedId ? 'selected' : ''}" onclick="PipelineApp.selectNode('${n.id}')">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:10px; font-family:monospace; color:${st.color}; font-weight:800;">${n.id} • ${st.short}</span>
            <span class="pl-badge ${m.breach ? 'red' : 'green'}">${m.breach ? 'BREACH' : 'SYNCED'}</span>
          </div>
          <div style="font-size:12px; font-weight:800; color:#f8fafc;">${n.name}</div>
          <div style="display:flex; justify-content:space-between; font-family:monospace; font-size:10.5px;">
            <span style="color:${pulseCol};">${pulseLbl}</span>
            <span style="color:#00f2fe;">Gain ${m.gain > 0 ? '+' : ''}${m.gain}x</span>
          </div>
          <div style="height:4px; background:rgba(255,255,255,0.08); border-radius:2px; overflow:hidden;">
            <div style="height:100%; width:${m.load}%; background:${m.breach ? '#ff1744' : st.color};"></div>
          </div>
          <div style="display:flex; justify-content:space-between; font-family:monospace; font-size:9.5px; color:#94a3b8;">
            <span>Load: ${m.load}%</span>
            <span>Shield Floor: ${Math.round(n.floor * 100)}%</span>
          </div>
        </div>
      `;
    }).join('');
  },

  renderInspector() {
    const n = PIPELINE_NODES.find(x => x.id === this.selectedId) || PIPELINE_NODES[0];
    const st = PIPELINE_STAGES[n.stage - 1];
    const m = this.getNodeMetrics(n);
    const $ = id => document.getElementById(id);
    $('pl-insp-stage').textContent = st.name;
    $('pl-insp-stage').style.background = st.color + '26';
    $('pl-insp-stage').style.borderColor = st.color;
    $('pl-insp-stage').style.color = st.color;
    $('pl-insp-status').textContent = m.breach ? 'BREACH' : 'SYNCED';
    $('pl-insp-status').className = 'pl-badge ' + (m.breach ? 'red' : 'green');
    $('pl-insp-name').textContent = n.name;
    $('pl-insp-id').textContent = n.id;
    $('pl-insp-type').textContent = `${n.type} • ${n.branch}`;

    // Cluster child chips
    const kidsEl = $('pl-insp-children');
    if (n.children && n.children.length) {
      kidsEl.innerHTML = `<span style="font-size:10px; color:#94a3b8; margin-right:6px;">CONSTITUENTS:</span>` +
        n.children.map(cid => `<button class="pl-mini-chip" onclick="PipelineApp.selectNode('${cid}')">${cid}</button>`).join('');
    } else {
      kidsEl.innerHTML = `<span style="font-size:10px; color:#94a3b8; font-family:monospace;">SIGNAL GAIN: <b style="color:#00f2fe">${m.gain>0?'+':''}${m.gain}x</b> &nbsp;|&nbsp; GRID PRESSURE: <b style="color:${m.pressure>=0?'#00e676':'#ff5252'}">${m.pressure>0?'+':''}${m.pressure}</b> &nbsp;|&nbsp; REACTOR LOAD: <b>${m.load}%</b> &nbsp;|&nbsp; SHIELD FLOOR: <b>${Math.round(n.floor*100)}%</b></span>`;
    }

    // Draw mini forensic Signal Gain vs Shield Envelope Chart
    const ch = $('pl-insp-chart');
    if (ch) {
      const ctx = ch.getContext('2d');
      const W = ch.width = ch.clientWidth || 420;
      const H = ch.height = 86;
      ctx.fillStyle = '#070b14'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1;
      for (let y = 18; y < H; y += 22) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      // Shield containment threshold line (dashed gold)
      const flY = H - n.floor * (H - 16) - 8;
      ctx.setLineDash([4, 4]); ctx.strokeStyle = '#d4af37'; ctx.beginPath(); ctx.moveTo(0, flY); ctx.lineTo(W, flY); ctx.stroke(); ctx.setLineDash([]);
      // Signal curve
      ctx.strokeStyle = m.breach ? '#ff1744' : '#00f2fe'; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i <= 28; i++) {
        const px = (i / 28) * W;
        const val = 0.5 + 0.25 * Math.sin(i * 0.45 + this.simTime * 0.9 + n.stage) + (m.gain * 0.14);
        const py = Math.max(8, Math.min(H - 8, H - val * (H - 14) - 6));
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.fillStyle = '#94a3b8'; ctx.font = '700 9px monospace';
      ctx.fillText(`SIGNAL GAIN (${m.gain>0?'+':''}${m.gain}x) vs SHIELD FLOOR (${Math.round(n.floor*100)}%)`, 8, 12);
    }

    // Event Audit Ledger
    const led = $('pl-insp-ledger');
    if (led) {
      led.innerHTML = this.ledger.slice(0, 5).map(r => `
        <div class="pl-led-row">
          <span style="color:#64748b;">${r.ts}</span>
          <span style="color:#00f2fe; font-weight:700;">${r.nodeId}</span>
          <span style="color:${r.level==='warn'?'#ff5252':'#cbd5e1'};">${r.msg}</span>
        </div>
      `).join('');
    }
  },

  renderAllStatic() {
    const $ = id => document.getElementById(id);
    const shBtn = $('pl-shock-btn');
    shBtn.textContent = this.shockActive ? '⚡ SHOCK: ON' : '⚡ SHOCK: OFF';
    shBtn.classList.toggle('danger', this.shockActive);
    $('pl-shock-status').textContent = this.shockActive ? 'ACTIVE CASCADE' : 'BASELINE STANDBY';
    $('pl-shock-status').className = 'pl-badge ' + (this.shockActive ? 'red' : 'cyan');
    $('pl-shock-engage').textContent = this.shockActive ? 'Disengage Shock' : 'Engage Shock';
    $('pl-shock-banner').style.display = this.shockActive ? 'flex' : 'none';

    const ttBtn = $('pl-tt-toggle');
    if (ttBtn) { ttBtn.classList.toggle('active', this.ttActive); ttBtn.textContent = this.ttActive ? 'Time-Travel: ON' : 'Time-Travel: OFF'; }
    const tt = TIMELINE_SCENARIOS[this.ttScenario].frames[this.ttFrame];
    $('pl-tt-info').textContent = `${tt.t} • ${tt.note} (Pressure ${tt.pressure > 0 ? '+' : ''}${tt.pressure})`;
    $('pl-tt-banner').style.display = this.ttActive ? 'flex' : 'none';
    if (this.ttActive) $('pl-tt-banner-txt').textContent = `⏱ REPLAY ${tt.t}: ${tt.note}`;

    if (this.traceKey) {
      const tr = TRACE_CHAINS[this.traceKey];
      $('pl-tr-lbl').textContent = `${tr.name}: Step ${this.traceStep + 1}/${tr.path.length} (${tr.path[this.traceStep]})`;
    }

    this.renderStageBar();
    this.update2DCardStates();
    this.renderInspector();
    if (this.view === 'safety') this.renderSafetyNet();
  },

  draw2DCanvas() {
    const c = document.getElementById('pl-2d-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 1880, 880);
    // Subtle schematic grid
    ctx.strokeStyle = 'rgba(0, 242, 254, 0.05)'; ctx.lineWidth = 1;
    for (let x = 0; x <= 1880; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 880); ctx.stroke(); }
    for (let y = 0; y <= 880; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1880, y); ctx.stroke(); }

    const tracePath = this.traceKey ? TRACE_CHAINS[this.traceKey].path : null;
    const nodeMap = {}; PIPELINE_NODES.forEach(n => nodeMap[n.id] = n);

    PIPELINE_EDGES.forEach(([aId, bId], idx) => {
      const a = nodeMap[aId], b = nodeMap[bId];
      if (!a || !b) return;
      const inTrace = tracePath && tracePath.includes(aId) && tracePath.includes(bId);
      const isSelected = aId === this.selectedId || bId === this.selectedId;
      const mB = this.getNodeMetrics(b);
      const col = inTrace ? TRACE_CHAINS[this.traceKey].color : (mB.breach ? '#ff1744' : (isSelected ? '#00f2fe' : 'rgba(0, 242, 254, 0.34)'));

      const x1 = a.x2d + 80, y1 = a.y2d, x2 = b.x2d - 80, y2 = b.y2d;
      const mx = (x1 + x2) * 0.5;
      ctx.strokeStyle = col;
      ctx.lineWidth = inTrace ? 3.5 : (isSelected ? 2.6 : 1.7);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.bezierCurveTo(mx, y1, mx, y2, x2, y2); ctx.stroke();

      // Animated moving photon dots along Bezier curve
      const spd = (0.35 + (idx % 3) * 0.08) * this.speed * (this.shockActive ? 1.55 : 1.0);
      for (let p = 0; p < 2; p++) {
        const t = ((this.simTime * spd + idx * 0.17 + p * 0.5) % 1.0);
        const it = 1 - t;
        const px = it*it*it*x1 + 3*it*it*t*mx + 3*it*t*t*mx + t*t*t*x2;
        const py = it*it*it*y1 + 3*it*it*t*y1 + 3*it*t*t*y2 + t*t*t*y2;
        ctx.beginPath(); ctx.arc(px, py, inTrace ? 5.2 : 3.6, 0, Math.PI * 2);
        ctx.fillStyle = mB.breach ? '#ff5252' : (inTrace ? TRACE_CHAINS[this.traceKey].color : '#00f2fe');
        ctx.fill();
      }
    });
  },

  resize3D() {
    const wrap = document.getElementById('pl-pane-3d');
    const c = document.getElementById('pl-3d-canvas');
    if (!wrap || !c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.max(300, Math.floor(wrap.clientWidth * dpr));
    c.height = Math.max(300, Math.floor(wrap.clientHeight * dpr));
  },

  getNodePos3D(n) {
    const breath = this.breathe ? (1.0 + Math.sin(this.simTime * 1.4 + n.stage) * 0.045) : 1.0;
    if (this.topology === 'conveyor') {
      const stageX = [-500, -280, -30, 220, 480][n.stage - 1];
      const same = PIPELINE_NODES.filter(x => x.stage === n.stage);
      const idx = same.indexOf(n);
      const span = same.length > 1 ? (idx / (same.length - 1) - 0.5) : 0;
      return [
        stageX * breath,
        (n.hero === 'arbitrator' ? 75 : -span * 155) * breath,
        Math.sin(idx * 1.7 + n.stage) * 145 * breath
      ];
    }
    // SPHERE Gravitational Orbital Mesh
    if (n.hero === 'arbitrator') return [0, 145 * breath, 0];
    if (n.stage === 5) {
      const a = n.id === 'SHIELD-FLOOR' ? -0.9 : 0.9;
      return [Math.cos(a) * 150 * this.tension, 110, Math.sin(a) * 150 * this.tension];
    }
    const ringR = (n.stage === 4 ? 210 : (n.stage === 3 ? 315 : (n.stage === 2 ? 390 : 465))) * (0.75 + this.tension * 0.25) * breath;
    const ringY = (n.stage === 4 ? 55 : (n.stage === 3 ? -15 : (n.stage === 2 ? -65 : -110)));
    const same = PIPELINE_NODES.filter(x => x.stage === n.stage);
    const ang = (same.indexOf(n) / Math.max(1, same.length)) * Math.PI * 2 + n.stage * 0.65;
    return [Math.cos(ang) * ringR, ringY, Math.sin(ang) * ringR];
  },

  draw3DBrain() {
    const c = document.getElementById('pl-3d-canvas');
    const wrap = document.getElementById('pl-pane-3d');
    if (!c || !wrap) return;
    if (c.width < 10) this.resize3D();
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;
    const dpr = W / Math.max(1, wrap.clientWidth);

    // #070B14 Tactical Void Backdrop + Soft Ambient Point-Light Glows
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, W, H);
    const stateGlow = this.warVeto || this.shockActive ? 'rgba(255,23,68,0.12)' : 'rgba(0,242,254,0.10)';
    const g1 = ctx.createRadialGradient(W * 0.25, H * 0.35, 10, W * 0.25, H * 0.35, W * 0.45);
    g1.addColorStop(0, 'rgba(0,242,254,0.10)'); g1.addColorStop(1, 'rgba(7,11,20,0)');
    ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
    const g2 = ctx.createRadialGradient(W * 0.78, H * 0.55, 10, W * 0.78, H * 0.55, W * 0.42);
    g2.addColorStop(0, stateGlow); g2.addColorStop(1, 'rgba(7,11,20,0)');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);

    // 3D Perspective Projection Camera
    const cy = Math.cos(this.cam3D.yaw), sy = Math.sin(this.cam3D.yaw);
    const cp = Math.cos(this.cam3D.pitch), sp = Math.sin(this.cam3D.pitch);
    const camX = sy * cp * this.cam3D.dist;
    const camY = sp * this.cam3D.dist;
    const camZ = cy * cp * this.cam3D.dist;
    // Basis: fwd toward origin, right, up
    const fl = Math.hypot(camX, camY, camZ) || 1;
    const fx = -camX / fl, fy = -camY / fl, fz = -camZ / fl;
    let rx = -fz, rz = fx; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl;
    const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
    const fovScale = (H * 0.92);

    const project = (wx, wy, wz) => {
      const dx = wx - camX, dy = wy - camY, dz = wz - camZ;
      const cz = dx * fx + dy * fy + dz * fz;
      if (cz < 20) return null;
      const cx = dx * rx + dz * rz;
      const cyP = dx * ux + dy * uy + dz * uz;
      const sc = fovScale / cz;
      return { x: W * 0.5 + cx * sc + this.cam3D.panX * dpr, y: H * 0.5 - cyP * sc + this.cam3D.panY * dpr, z: cz, sc };
    };

    // 1. 350 Starfield Particles
    for (const s of this.stars3D) {
      const p = project(s.x, s.y, s.z);
      if (!p) continue;
      ctx.fillStyle = `rgba(186,230,253,${s.al * 0.55})`;
      ctx.fillRect(p.x, p.y, s.sz * dpr, s.sz * dpr);
    }

    // 2. Floor Grid (y = -220) + Undulating Cyber Wave Plane (y = -212)
    ctx.strokeStyle = 'rgba(0, 242, 254, 0.13)'; ctx.lineWidth = 1 * dpr;
    for (let g = -650; g <= 650; g += 130) {
      const a = project(g, -220, -650), b = project(g, -220, 650);
      if (a && b) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      const c1 = project(-650, -220, g), c2 = project(650, -220, g);
      if (c1 && c2) { ctx.beginPath(); ctx.moveTo(c1.x, c1.y); ctx.lineTo(c2.x, c2.y); ctx.stroke(); }
    }
    ctx.strokeStyle = 'rgba(0, 242, 254, 0.22)'; ctx.lineWidth = 1.1 * dpr;
    for (let wz = -140; wz <= 140; wz += 70) {
      ctx.beginPath(); let started = false;
      for (let wx = -640; wx <= 640; wx += 40) {
        const wy = -210 + Math.sin(wx * 0.012 + this.simTime * 1.8 + wz * 0.015) * 18;
        const p = project(wx, wy, wz);
        if (!p) continue;
        if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }

    // Compute 3D positions & projections for all nodes
    const pos3D = {}, projMap = {};
    PIPELINE_NODES.forEach(n => {
      const p3 = this.getNodePos3D(n);
      pos3D[n.id] = p3;
      projMap[n.id] = project(p3[0], p3[1], p3[2]);
    });

    // 3. Arched Quadratic Bezier Conduits & Glowing Photon Pulses
    const tracePath = this.traceKey ? TRACE_CHAINS[this.traceKey].path : null;
    PIPELINE_EDGES.forEach(([aId, bId], idx) => {
      const a3 = pos3D[aId], b3 = pos3D[bId];
      if (!a3 || !b3) return;
      const dist = Math.hypot(b3[0]-a3[0], b3[1]-a3[1], b3[2]-a3[2]);
      const mid = [(a3[0]+b3[0])*0.5, (a3[1]+b3[1])*0.5 + Math.min(72, dist * 0.16), (a3[2]+b3[2])*0.5 + ((idx%3)-1)*14];
      const inTrace = tracePath && tracePath.includes(aId) && tracePath.includes(bId);
      const isSel = aId === this.selectedId || bId === this.selectedId;
      const bNode = PIPELINE_NODES.find(x => x.id === bId);
      const breach = bNode && this.getNodeMetrics(bNode).breach;

      ctx.strokeStyle = inTrace ? TRACE_CHAINS[this.traceKey].color : (breach ? 'rgba(255,23,68,0.65)' : (isSel ? 'rgba(0,242,254,0.72)' : 'rgba(0,242,254,0.22)'));
      ctx.lineWidth = (inTrace ? 2.6 : (isSel ? 2.0 : 1.1)) * dpr;
      ctx.beginPath();
      let started = false;
      for (let s = 0; s <= 12; s++) {
        const t = s / 12, it = 1 - t;
        const qx = it*it*a3[0] + 2*it*t*mid[0] + t*t*b3[0];
        const qy = it*it*a3[1] + 2*it*t*mid[1] + t*t*b3[1];
        const qz = it*it*a3[2] + 2*it*t*mid[2] + t*t*b3[2];
        const p = project(qx, qy, qz);
        if (!p) continue;
        if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();

      if (this.photonsOn) {
        const spd = (0.34 + (idx % 3) * 0.08) * this.speed * (this.shockActive ? 1.55 : 1.0);
        for (let ph = 0; ph < 2; ph++) {
          const t = (this.simTime * spd + idx * 0.19 + ph * 0.5) % 1.0, it = 1 - t;
          const qx = it*it*a3[0] + 2*it*t*mid[0] + t*t*b3[0];
          const qy = it*it*a3[1] + 2*it*t*mid[1] + t*t*b3[1];
          const qz = it*it*a3[2] + 2*it*t*mid[2] + t*t*b3[2];
          const p = project(qx, qy, qz);
          if (!p) continue;
          const pr = Math.max(2.2, 5.2 * p.sc);
          ctx.beginPath(); ctx.arc(p.x, p.y, pr, 0, Math.PI * 2);
          ctx.fillStyle = breach ? '#ff5252' : (inTrace ? TRACE_CHAINS[this.traceKey].color : '#00f2fe');
          ctx.fill();
        }
      }
    });

    // 4. Depth-Sorted 3D Node Spheres, Auras & Special Hero Rings/Spikes
    const drawList = PIPELINE_NODES.map(n => ({ n, p: projMap[n.id], p3: pos3D[n.id] })).filter(o => o.p);
    drawList.sort((a, b) => b.p.z - a.p.z);

    const drawRing3D = (cx, cy3, cz, rad, rxA, rzA, col, lw) => {
      ctx.strokeStyle = col; ctx.lineWidth = lw * dpr;
      ctx.beginPath(); let st = false;
      for (let i = 0; i <= 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        let lx = Math.cos(a) * rad, ly = 0, lz = Math.sin(a) * rad;
        // Tilt around X then Z
        const y1 = ly * Math.cos(rxA) - lz * Math.sin(rxA);
        const z1 = ly * Math.sin(rxA) + lz * Math.cos(rxA);
        const x2 = lx * Math.cos(rzA) - y1 * Math.sin(rzA);
        const y2 = lx * Math.sin(rzA) + y1 * Math.cos(rzA);
        const pt = project(cx + x2, cy3 + y2, cz + z1);
        if (!pt) continue;
        if (!st) { ctx.moveTo(pt.x, pt.y); st = true; } else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
    };

    const badgeLayer = document.getElementById('pl-3d-badges');
    let badgeHtml = '';

    for (const { n, p, p3 } of drawList) {
      const st = PIPELINE_STAGES[n.stage - 1];
      const m = this.getNodeMetrics(n);
      const col = m.breach ? '#ff1744' : (n.hero === 'arbitrator' ? '#d4af37' : st.color);
      const inScope = this.scope === 'ALL' || n.scope === this.scope;
      const alpha = inScope ? 1.0 : 0.25;
      const coreR = Math.max(5, (n.hero ? 19 : (n.type === 'HUB' ? 16 : 13)) * p.sc);
      const auraR = coreR * 1.65;

      // Special Hero Geometry
      if (n.hero === 'arbitrator') {
        const arbCol = this.warVeto ? '#ff1744' : '#d4af37';
        drawRing3D(p3[0], p3[1], p3[2], 42, 0.5 + this.simTime * 0.7, this.simTime * 0.4, arbCol, 2.0);
        drawRing3D(p3[0], p3[1], p3[2], 64, -0.7 - this.simTime * 0.5, 0.6 + this.simTime * 0.3, 'rgba(168,85,247,0.85)', 1.6);
        drawRing3D(p3[0], p3[1], p3[2], 88, 1.1 + this.simTime * 0.35, -0.4, 'rgba(0,242,254,0.55)', 1.2);
      } else if (n.hero === 'offense') {
        ctx.strokeStyle = 'rgba(0,242,254,0.85)'; ctx.lineWidth = 1.6 * dpr;
        for (let k = 0; k < 6; k++) {
          const ka = (k / 6) * Math.PI * 2 + this.simTime * 0.9;
          const tip = project(p3[0] + Math.cos(ka) * 44, p3[1] + Math.sin(ka * 2) * 18, p3[2] + Math.sin(ka) * 44);
          if (tip) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(tip.x, tip.y); ctx.stroke(); }
        }
      } else if (n.hero === 'defense') {
        drawRing3D(p3[0], p3[1], p3[2], 36, 0.8, this.simTime * 0.6, 'rgba(255,23,68,0.85)', 1.8);
        drawRing3D(p3[0], p3[1], p3[2], 36, -0.8, -this.simTime * 0.5, 'rgba(255,82,82,0.70)', 1.5);
      }

      ctx.globalAlpha = alpha;
      // Outer glowing aura
      const ag = ctx.createRadialGradient(p.x, p.y, coreR * 0.2, p.x, p.y, auraR);
      ag.addColorStop(0, col); ag.addColorStop(1, 'rgba(7,11,20,0)');
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(p.x, p.y, auraR, 0, Math.PI * 2); ctx.fill();
      // Crisp 3D lit sphere core
      const sg = ctx.createRadialGradient(p.x - coreR * 0.3, p.y - coreR * 0.3, coreR * 0.1, p.x, p.y, coreR);
      sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.35, col); sg.addColorStop(1, '#0b1220');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(p.x, p.y, coreR, 0, Math.PI * 2); ctx.fill();
      if (n.id === this.selectedId) {
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2 * dpr;
        ctx.beginPath(); ctx.arc(p.x, p.y, coreR + 4 * dpr, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1.0;

      // Projected crisp DOM Badge Pill
      const sx = p.x / dpr, sy = p.y / dpr;
      if (sx > -40 && sx < wrap.clientWidth + 40 && sy > 20 && sy < wrap.clientHeight - 10) {
        badgeHtml += `<button class="pl-3d-pill ${n.id === this.selectedId ? 'selected' : ''} ${m.breach ? 'breach' : ''}" style="left:${sx.toFixed(1)}px; top:${(sy - coreR/dpr - 6).toFixed(1)}px; border-color:${col}; opacity:${alpha}" onclick="PipelineApp.selectNode('${n.id}')"><span style="color:${col}">●</span> ${n.id} <span style="color:#94a3b8">${m.gain>0?'+':''}${m.gain}x</span></button>`;
      }
    }
    if (badgeLayer) badgeLayer.innerHTML = badgeHtml;
  },

  loop(now) {
    if (!this.open) return;
    this.rafId = requestAnimationFrame(t => this.loop(t));
    const dt = Math.min(0.05, (now - this.lastT) / 1000);
    this.lastT = now;

    if (this.streaming) {
      this.simTime += dt * this.speed;
      this.stageTimer += dt * this.speed;
      if (this.stageTimer >= 1.6) {
        this.stageTimer = 0;
        this.activeStage = (this.activeStage % 5) + 1;
        this.renderStageBar();
        this.update2DCardStates();
      }
    }

    if (this.ttActive && this.ttPlaying) {
      this.ttTimer += dt * this.speed;
      if (this.ttTimer >= 1.3) {
        this.ttTimer = 0;
        this.ttFrame = (this.ttFrame + 1) % 9;
        document.getElementById('pl-tt-scrubber').value = this.ttFrame;
        this.renderAllStatic();
      }
    }

    if (this.view === '2d') {
      this.draw2DCanvas();
    } else if (this.view === '3d') {
      if (this.tourActive) {
        this.tourTimer += dt;
        const idx = Math.floor(this.tourTimer / 6.0) % TOUR_STOPS.length;
        const stop = TOUR_STOPS[idx];
        this.cam3D.yaw += (stop.yaw - this.cam3D.yaw) * Math.min(1, dt * 2.5);
        this.cam3D.pitch += (stop.pitch - this.cam3D.pitch) * Math.min(1, dt * 2.5);
        this.cam3D.dist += (stop.dist - this.cam3D.dist) * Math.min(1, dt * 2.5);
        document.getElementById('pl-tour-title').textContent = stop.title;
        document.getElementById('pl-tour-cap').textContent = stop.caption;
      } else if (this.cam3D.targetYaw !== null) {
        this.cam3D.yaw += (this.cam3D.targetYaw - this.cam3D.yaw) * Math.min(1, dt * 5);
        this.cam3D.pitch += (this.cam3D.targetPitch - this.cam3D.pitch) * Math.min(1, dt * 5);
        this.cam3D.dist += (this.cam3D.targetDist - this.cam3D.dist) * Math.min(1, dt * 5);
        if (Math.abs(this.cam3D.targetYaw - this.cam3D.yaw) < 0.01) this.cam3D.targetYaw = null;
      } else if (this.autoRotate && !this.drag3D.active) {
        this.cam3D.yaw += dt * 0.24;
      }
      this.draw3DBrain();
    }
  },

  show(open) {
    this.init();
    this.open = !!open;
    const modal = document.getElementById('pipeline-modal');
    modal.classList.toggle('open', this.open);
    if (this.open) {
      this.lastT = performance.now();
      this.renderAllStatic();
      this.setView(this.view);
      requestAnimationFrame(() => { if (this.open && this.view === '3d') this.resize3D(); });
      this.rafId = requestAnimationFrame(t => this.loop(t));
    } else if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
};

const pipelineModal = document.getElementById('pipeline-modal');
function togglePipelineModal(force) {
  const next = typeof force === 'boolean' ? force : !pipelineModal.classList.contains('open');
  if (next) {
    closeAllModals('pipeline');
    clearHeldKeys();
    if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('pipeline_hedge');
  }
  PipelineApp.show(next);
}
window.addEventListener('resize', () => {
  if (PipelineApp.open) {
    if (PipelineApp.view === '2d') PipelineApp.apply2DScale();
    if (PipelineApp.view === '3d') PipelineApp.resize3D();
  }
});
