// ============================================================================
// GRAPHICS ENGINE (js/graphics.js)
// - Native WebGL1 context, GLSL Vertex/Fragment shaders (sun, hemisphere, fog,
//   NYSE/QuantInvests HQ interior uplighting, subway shading, night glow)
// - Column-major 4x4 projection/view matrix math
// - Procedural <canvas> textures (Georgia marble, Beaux-Arts windows, pediment
//   sculpted relief, verdigris copper, QuantInvests #00F2C3 billboards/screens)
// - 3D geometry builders (Box, Cylinder, Gable Prism, Hipped Roof, Stairs,
//   2D Ear-Clipping Polygon Extruder) & GPU buffer batch uploader
// ============================================================================

function mulberry32(seed) {
  return () => {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PRESETS = {
  overcast: {
    sunDir:[0.52,0.72,0.46], sunCol:[0.95,0.90,0.82], skyCol:[0.58,0.64,0.70], groundCol:[0.24,0.23,0.21],
    fogCol:[0.56,0.61,0.66], skyTop:[0.34,0.44,0.56], skyMid:[0.48,0.55,0.63], sunGlowCol:[1.0,0.95,0.86],
    waterCol:[0.11,0.20,0.28], fogDensity:0.0021, night:0.0
  },
  sunset: {
    sunDir:[-0.72,0.26,0.64], sunCol:[1.20,0.72,0.40], skyCol:[0.48,0.38,0.46], groundCol:[0.22,0.16,0.14],
    fogCol:[0.66,0.45,0.35], skyTop:[0.16,0.18,0.34], skyMid:[0.44,0.30,0.38], sunGlowCol:[1.0,0.72,0.34],
    waterCol:[0.12,0.19,0.26], fogDensity:0.0022, night:0.38
  },
  night: {
    sunDir:[0.30,0.62,-0.72], sunCol:[0.24,0.31,0.48], skyCol:[0.10,0.15,0.24], groundCol:[0.05,0.06,0.09],
    fogCol:[0.06,0.09,0.14], skyTop:[0.02,0.03,0.07], skyMid:[0.04,0.07,0.12], sunGlowCol:[0.76,0.86,1.0],
    waterCol:[0.04,0.08,0.14], fogDensity:0.0026, night:1.0
  }
};

// Formats keyboard hotkey brackets ([E], [Tab], [B], [P], [ESC], [Alt+C], etc.) into bold high-contrast keycaps!
const HOTKEY_RE = /\[(E|B|P|T|J|F|H|U|K|L|C|V|Y|G|N|X|R|I|M|Q|S|Tab|TAB|ESC|Space|SPACE|Ctrl|CTRL|Alt|ALT|Shift|SHIFT|Alt\+C|Tab\s*\/\s*I|TAB\s*\/\s*I|ESC\s*\/\s*TAB|C\s*\/\s*Alt\+C|J\s*\/\s*E)\]/g;
function formatHotkeys(raw) {
  const esc = String(raw || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return esc.replace(HOTKEY_RE, (m, k) => `<span class="hk${k === 'E' ? ' hk-e' : ''}">[${k}]</span>`);
}
function setHotkeyText(el, str) {
  if (!el) return;
  el.innerHTML = formatHotkeys(str);
}

const toastEl = document.getElementById('toast');
let toastTimer = null;
function showToast(msg) {
  toastEl.innerHTML = formatHotkeys(msg);
  toastEl.style.opacity = '1';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.style.opacity = '0'; }, 2900);
  if (typeof CompanionSystem !== 'undefined' && CompanionSystem.announcements && CompanionSystem.announcements.length) {
    const u = String(msg || '').toUpperCase();
    if (u.includes('PATROL HELICOPTER') || u.includes('FLASH CRASH') || u.includes('WOUNDED') || u.includes('BLEEDING') || u.includes('RADIATION') || u.includes('HAZMAT') || u.includes('UNDER ATTACK')) {
      CompanionSystem.announce(u.includes('CRASH') || u.includes('HELICOPTER') ? 'CATALYST' : 'ALERT', msg, 'rose', false, 'critical');
    } else if (u.includes('SATELLITE') || u.includes('SQUEEZE') || u.includes('PERPETUITY') || u.includes('POWERGRID') || u.includes('CRACKED') || u.includes('CHINOOK') || u.includes('AI CORE')) {
      CompanionSystem.announce(u.includes('SQUEEZE') || u.includes('SATELLITE') || u.includes('PERPETUITY') ? 'CATALYST' : 'PUZZLE', msg, 'gold', false, 'high');
    } else if (u.includes('CATALYST') || u.includes('RATE CUT') || u.includes('EARNINGS') || u.includes('AIRDROP') || u.includes('CARGO SHIP') || u.includes('SUPPLY SIGNAL')) {
      CompanionSystem.announce('CATALYST', msg, 'emerald', false, 'medium');
    } else if (u.includes('GPU') || u.includes('NVDA') || u.includes('TENSOR')) {
      CompanionSystem.announce('GPU', msg, 'cyan', false, 'medium');
    } else if (u.includes('KEYCARD') || u.includes('BREAKER') || u.includes('VAULT') || u.includes('POWER')) {
      CompanionSystem.announce('PUZZLE', msg, 'emerald', false, 'high');
    } else if (u.includes('RANK') || u.includes('TASK') || u.includes('PROMOT')) {
      CompanionSystem.announce('RANK', msg, 'gold', false, 'high');
    } else if (u.includes('HQ') || u.includes('BUILT') || u.includes('ACQUIRED')) {
      CompanionSystem.announce('HQ', msg, 'cyan', false, 'medium');
    } else if (u.includes('EMP')) {
      CompanionSystem.announce('ALERT', msg, 'cyan', false, 'medium');
    }
  }
}

// Zero-Dependency Procedural Web Audio SFX Engine
const SoundFX = {
  ctx: null,
  master: null,
  enabled: true,
  mixer: { master: 1.0, sfx: 1.0, chimes: 1.0, ambient: 1.0 },
  loadMixer() {
    try {
      const raw = localStorage.getItem('wallst3d_audio_mixer_v1');
      if (!raw) return;
      const d = JSON.parse(raw);
      for (const k of ['master', 'sfx', 'chimes', 'ambient']) {
        if (Number.isFinite(d[k])) this.mixer[k] = Math.max(0, Math.min(1.5, d[k]));
      }
    } catch (_) {}
  },
  saveMixer() {
    try { localStorage.setItem('wallst3d_audio_mixer_v1', JSON.stringify(this.mixer)); } catch (_) {}
  },
  setVolume(channel, val) {
    if (!['master', 'sfx', 'chimes', 'ambient'].includes(channel)) return;
    this.mixer[channel] = Math.max(0, Math.min(1.5, Number(val) || 0));
    this.saveMixer();
    this.applyMixer();
  },
  applyMixer() {
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(1.85 * this.mixer.master, this.ctx.currentTime, 0.04);
    }
    if (this.amb && this.ctx) {
      const target = (this.ambientEnabled && this.enabled) ? (0.55 * this.mixer.ambient) : 0.0001;
      this.amb.master.gain.setTargetAtTime(Math.max(0.0001, target), this.ctx.currentTime, 0.08);
    }
  },
  ensure() {
    if (!this.enabled) return null;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -10;
        comp.knee.value = 12;
        comp.ratio.value = 6;
        comp.attack.value = 0.003;
        comp.release.value = 0.12;
        const mg = this.ctx.createGain();
        mg.gain.value = 1.85 * this.mixer.master;
        mg.connect(comp);
        comp.connect(this.ctx.destination);
        this.master = mg;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    } catch (_) { return null; }
  },
  unlock() {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  },
  tone(freq, endFreq, dur, type = 'sine', vol = 0.08, delay = 0, channel = 'sfx') {
    const ctx = this.ensure(); if (!ctx) return;
    const chGain = channel === 'chimes' ? this.mixer.chimes : this.mixer.sfx;
    const finalVol = vol * chGain;
    if (finalVol <= 0.0004) return;
    const schedule = () => {
      try {
        const t0 = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t0);
        if (endFreq && endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(finalVol, t0 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g); g.connect(this.master || ctx.destination);
        osc.start(t0); osc.stop(t0 + dur + 0.03);
      } catch (_) {}
    };
    if (ctx.state === 'running') {
      schedule();
    } else {
      ctx.resume().then(schedule).catch(() => {});
    }
  },
  step(isSubway, isSewer) {
    if (isSewer) {
      this.tone(92 + Math.random() * 22, 44, 0.085, 'triangle', 0.052);
      this.tone(185 + Math.random() * 35, 95, 0.07, 'sine', 0.026, 0.03);
      return;
    }
    const base = isSubway ? 115 : 155;
    this.tone(base + Math.random() * 25, 58, 0.065, isSubway ? 'triangle' : 'sine', 0.045);
  },
  sewerSplash() {
    this.tone(240 + Math.random() * 60, 110, 0.08, 'sine', 0.038);
    this.tone(420 + Math.random() * 140, 180, 0.09, 'triangle', 0.025, 0.025);
  },
  sewerHatch() {
    this.tone(165, 62, 0.16, 'sawtooth', 0.065);
    this.tone(310, 118, 0.18, 'triangle', 0.06, 0.07);
    this.tone(95, 48, 0.22, 'sine', 0.07, 0.16);
  },
  jump() { this.tone(160, 290, 0.09, 'sine', 0.055); },
  land() { this.tone(125, 48, 0.09, 'triangle', 0.06); },
  pickup() { this.tone(540, 820, 0.11, 'triangle', 0.075); this.tone(820, 1120, 0.12, 'sine', 0.06, 0.07); },
  card() { this.tone(660, 660, 0.08, 'square', 0.05); this.tone(990, 1320, 0.14, 'triangle', 0.07, 0.08); },
  power() { this.tone(110, 440, 0.35, 'sawtooth', 0.06); this.tone(440, 660, 0.22, 'triangle', 0.07, 0.25); },
  emp() { this.tone(680, 55, 0.38, 'sawtooth', 0.085); this.tone(240, 42, 0.42, 'sine', 0.09, 0.04); },
  heal() { this.tone(392, 523, 0.14, 'sine', 0.065); this.tone(523, 659, 0.18, 'sine', 0.065, 0.10); },
  trade() { this.tone(880, 1175, 0.07, 'sine', 0.032); },
  // Step 89: Authentic NYSE Cast-Bronze Opening Bell (gavel tap + 4 metallic brass bell strikes & shimmer)
  openingBell() {
    // Crisp ceremonial rosewood gavel tap on sounding block
    this.tone(240, 92, 0.07, 'triangle', 0.11, 0.00);
    this.tone(185, 76, 0.06, 'sine',     0.08, 0.11);
    // 4 rapid metallic cast-bronze strikes with authentic inharmonic bell partials
    const strikes = [0.20, 0.44, 0.68, 0.94];
    strikes.forEach((d, idx) => {
      const tail = idx === strikes.length - 1 ? 1.85 : 0.65;
      const amp  = idx === strikes.length - 1 ? 1.15 : 0.92;
      this.tone(523.25, 521.5, tail,        'sine',     0.12 * amp, d);       // Hum fundamental
      this.tone(1046.5, 1044.0, tail * 0.9, 'triangle', 0.13 * amp, d);       // Prime strike tone
      this.tone(1244.5, 1242.0, tail * 0.7, 'sine',     0.075 * amp, d);      // Minor-third bell partial
      this.tone(1568.0, 1565.0, tail * 0.6, 'sine',     0.068 * amp, d);      // Fifth partial
      this.tone(2093.0, 2088.0, tail * 0.5, 'sine',     0.052 * amp, d);      // Nominal octave shimmer
      this.tone(3136.0, 3110.0, 0.24,       'triangle', 0.038 * amp, d);      // Clapper metallic ping
    });
  },
  subwayChime() { this.tone(587, 587, 0.14, 'sine', 0.045); this.tone(440, 440, 0.18, 'sine', 0.045, 0.14); },
  marketBull() { this.tone(523, 523, 0.11, 'triangle', 0.06); this.tone(659, 659, 0.11, 'triangle', 0.06, 0.09); this.tone(784, 1046, 0.18, 'sine', 0.065, 0.18); },
  marketCrash() { this.tone(440, 293, 0.16, 'sawtooth', 0.065); this.tone(330, 185, 0.24, 'sawtooth', 0.07, 0.14); },
  engineStart() { this.tone(68, 128, 0.26, 'sawtooth', 0.055); this.tone(95, 76, 0.34, 'triangle', 0.05, 0.22); },
  carHorn() { this.tone(392, 390, 0.28, 'sawtooth', 0.055); this.tone(494, 492, 0.28, 'sawtooth', 0.050); },
  sirenPolice() { this.tone(660, 1240, 0.24, 'sawtooth', 0.055); this.tone(1240, 660, 0.24, 'sawtooth', 0.055, 0.24); },
  sirenFire() { this.tone(196, 194, 0.42, 'sawtooth', 0.068); this.tone(246, 244, 0.42, 'sawtooth', 0.060); },
  airdropFlare() { this.tone(240, 820, 0.16, 'triangle', 0.065); this.tone(920, 460, 0.34, 'sawtooth', 0.042, 0.10); },
  planeRoar() { this.tone(72, 58, 0.75, 'sawtooth', 0.055); this.tone(108, 86, 0.72, 'triangle', 0.045, 0.08); },
  shipHorn() { this.tone(98, 95, 0.65, 'sawtooth', 0.072); this.tone(124, 120, 0.65, 'sawtooth', 0.062); this.tone(98, 94, 0.52, 'sawtooth', 0.065, 0.78); },
  satCrash() { this.tone(860, 120, 0.46, 'sawtooth', 0.072); this.tone(95, 36, 0.55, 'triangle', 0.085, 0.38); },
  heliWarning() { this.tone(880, 880, 0.09, 'square', 0.045); this.tone(1175, 1175, 0.11, 'square', 0.048, 0.11); },
  heartbeat() { this.tone(58, 42, 0.11, 'sine', 0.10); this.tone(52, 36, 0.13, 'sine', 0.085, 0.16); },
  drink() { this.tone(360, 520, 0.09, 'sine', 0.05); this.tone(420, 620, 0.10, 'sine', 0.045, 0.11); },
  boatHorn() { this.tone(185, 180, 0.44, 'sawtooth', 0.068); this.tone(233, 228, 0.44, 'sawtooth', 0.058); },
  rotorStart() { this.tone(58, 165, 0.42, 'sawtooth', 0.055); this.tone(110, 220, 0.38, 'triangle', 0.048, 0.18); },
  refuel() { this.tone(220, 310, 0.10, 'sine', 0.055); this.tone(260, 370, 0.11, 'sine', 0.055, 0.11); this.tone(320, 440, 0.12, 'triangle', 0.055, 0.22); },
  castSplash() { this.tone(480, 140, 0.14, 'sine', 0.055); this.tone(260, 95, 0.18, 'triangle', 0.048, 0.08); },
  fishBite() { this.tone(520, 780, 0.09, 'triangle', 0.065); this.tone(780, 1040, 0.11, 'sine', 0.06, 0.09); },
  // Step 95: Bethesda Fountain Wishing-Coin Toss (silver coin ping + water plop + serene harp arpeggio!)
  fountainWish() {
    this.tone(2480, 2240, 0.12, 'sine',     0.07, 0.00);
    this.tone(420,  140,  0.14, 'sine',     0.065, 0.16);
    this.tone(523.3, 523.3, 0.22, 'triangle', 0.065, 0.28);
    this.tone(659.3, 659.3, 0.24, 'triangle', 0.065, 0.38);
    this.tone(784.0, 784.0, 0.26, 'sine',     0.070, 0.48);
    this.tone(1046.5, 1046.5, 0.42, 'sine',   0.075, 0.58);
  },
  // Step 97: Wall Street Safe Brass Combination Dial & Tumbler Lock-Picking Foley
  lockTick(warmth = 0) {
    // Crisp brass detent notch tick; subtly deeper/resonant as dial enters sweet spot!
    const f0 = 1320 - warmth * 420;
    this.tone(f0, f0 * 0.72, 0.024, 'triangle', 0.028 + warmth * 0.022, 0.0);
    if (warmth > 0.65) this.tone(410, 310, 0.036, 'sine', 0.032 * warmth, 0.008);
  },
  lockClick() {
    // Solid brass tumbler pin drop & engage clunk
    this.tone(290, 145, 0.075, 'triangle', 0.095, 0.00);
    this.tone(880, 1320, 0.095, 'sine',    0.075, 0.03);
    this.tone(1760, 1760, 0.11, 'sine',    0.045, 0.06);
  },
  lockScrape() {
    // Tense steel bobby-pin bind & slip
    this.tone(520, 260, 0.09, 'sawtooth', 0.055, 0.00);
    this.tone(310, 180, 0.10, 'square',   0.035, 0.04);
  },
  lockBreak() {
    // Metallic bobby-pin snap!
    this.tone(1680, 420, 0.08, 'sawtooth', 0.09, 0.00);
    this.tone(220,  90,  0.16, 'triangle', 0.085, 0.03);
  },
  safeUnlock() {
    // Heavy vault deadbolt throw + triumphant brass heist chord!
    this.tone(145, 68,  0.18, 'triangle', 0.11, 0.00);
    this.tone(190, 92,  0.16, 'sawtooth', 0.07, 0.12);
    this.tone(523.3, 523.3, 0.18, 'triangle', 0.075, 0.24);
    this.tone(659.3, 659.3, 0.18, 'triangle', 0.075, 0.34);
    this.tone(784.0, 784.0, 0.22, 'sine',     0.080, 0.44);
    this.tone(1046.5, 1046.5, 0.40, 'sine',   0.090, 0.54);
  },
  voiceCadence(pitch = 1.0) {
    const c = this.init();
    if (!c) return;
    if (c.state === 'suspended') { try { c.resume(); } catch (_) {} }
    const f = 210 * Math.max(0.65, Math.min(1.4, pitch));
    // Audible warm Noir cadence motif when OS SpeechSynthesis is unavailable (e.g. embedded IDE preview tabs)
    this.tone(f, f * 1.14, 0.11, 'triangle', 0.18, 0.00, 'chimes');
    this.tone(f * 1.08, f * 0.96, 0.12, 'sine', 0.16, 0.12, 'chimes');
    this.tone(f * 1.18, f * 1.04, 0.15, 'triangle', 0.17, 0.25, 'chimes');
  },

  // Step 52: Tiered AI Companion iPad Event Notification Chimes ('low' | 'medium' | 'high' | 'critical')
  ipadAlert(level = 'medium', delayOffset = 0) {
    const d = Math.max(0, delayOffset || 0);
    if (level === 'low') {
      this.tone(1046.5, 1046.5, 0.16, 'sine',     0.15, d + 0.00, 'chimes');
      this.tone(1568.0, 1568.0, 0.22, 'sine',     0.12, d + 0.08, 'chimes');
    } else if (level === 'high') {
      this.tone(784.0,  784.0,  0.13, 'triangle', 0.20, d + 0.00, 'chimes');
      this.tone(987.8,  987.8,  0.13, 'triangle', 0.21, d + 0.09, 'chimes');
      this.tone(1174.7, 1174.7, 0.15, 'triangle', 0.22, d + 0.18, 'chimes');
      this.tone(1568.0, 1568.0, 0.34, 'sine',     0.24, d + 0.27, 'chimes');
      this.tone(784.0,  784.0,  0.34, 'sine',     0.14, d + 0.27, 'chimes');
    } else if (level === 'critical') {
      for (const burst of [0.00, 0.26]) {
        this.tone(932.3, 880.0, 0.11, 'square',   0.18, d + burst, 'chimes');
        this.tone(622.3, 587.3, 0.14, 'sawtooth', 0.19, d + burst + 0.09, 'chimes');
        this.tone(130.8, 98.0,  0.18, 'triangle', 0.24, d + burst, 'chimes');
      }
      this.tone(932.3, 622.3, 0.22, 'triangle', 0.20, d + 0.52, 'chimes');
    } else {
      this.tone(659.3,  659.3,  0.13, 'triangle', 0.18, d + 0.00, 'chimes');
      this.tone(880.0,  880.0,  0.14, 'triangle', 0.19, d + 0.085, 'chimes');
      this.tone(1108.7, 1108.7, 0.24, 'sine',     0.20, d + 0.17, 'chimes');
    }
  },

  // Step 121: Broadcast TV "BREAKING NEWS ALERT" Kinetic Stinger Chime & Newsroom Brass Chord
  newsStinger(severity = 'high') {
    const isCrit = severity === 'critical';
    // Rapid broadcast alert Morse-pulse preamble (da-da-da-DAAA!)
    const base = isCrit ? 587.33 : 523.25; // D5 or C5
    this.tone(base,         base,         0.08, 'sawtooth', 0.13, 0.00, 'chimes');
    this.tone(base,         base,         0.08, 'sawtooth', 0.14, 0.10, 'chimes');
    this.tone(base,         base,         0.08, 'sawtooth', 0.15, 0.20, 'chimes');
    // Dramatic newsroom impact chord + low sub-hit
    this.tone(isCrit ? 116.54 : 130.81, 82.41, 0.48, 'triangle', 0.24, 0.30, 'chimes');
    this.tone(base * 1.5,   base * 1.5,   0.38, 'triangle', 0.19, 0.30, 'chimes');
    this.tone(base * 2.0,   base * 2.0,   0.46, 'sine',     0.18, 0.32, 'chimes');
    this.tone(base * (isCrit ? 1.189 : 1.259), base * (isCrit ? 1.189 : 1.259), 0.40, 'triangle', 0.14, 0.32, 'chimes');
    // Crisp crystalline broadcast shimmer tail
    this.tone(base * 3.0,   base * 3.0,   0.26, 'sine',     0.10, 0.48, 'chimes');
  },

  // Step 51: Optional Zero-Asset Procedural Ambient City Soundscape (Wall St Traffic, Harbor Surf, B1 Subway Rumble & B2 Sewer Drips!)
  ambientEnabled: false,
  amb: null,
  ambDripTimer: 2.2,
  initAmbient() {
    if (this.amb) return true;
    const ctx = this.ensure();
    if (!ctx) return false;
    try {
      const len = ctx.sampleRate * 3;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.18;
        b6 = white * 0.115926;
      }
      const mkStem = (type, freq, Q) => {
        const src = ctx.createBufferSource();
        src.buffer = buf; src.loop = true;
        const filt = ctx.createBiquadFilter();
        filt.type = type; filt.frequency.value = freq; filt.Q.value = Q;
        const gain = ctx.createGain();
        gain.gain.value = 0.0001;
        src.connect(filt); filt.connect(gain); gain.connect(master);
        src.start();
        return { src, filt, gain };
      };
      const master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(this.master || ctx.destination);
      this.amb = {
        master,
        city:   mkStem('lowpass',  190, 0.7),
        harbor: mkStem('bandpass', 460, 0.65),
        subway: mkStem('lowpass',   88, 1.4),
        sewer:  mkStem('bandpass', 240, 2.2),
        rain:   mkStem('bandpass', 1180, 0.55)
      };
      return true;
    } catch (_) { return false; }
  },
  setAmbient(on) {
    this.ambientEnabled = !!on;
    if (this.ambientEnabled) {
      if (!this.enabled) {
        this.enabled = true;
        const sBtn = document.getElementById('btn-sfx');
        if (sBtn) { sBtn.textContent = 'SFX: ON'; sBtn.classList.add('active'); }
      }
      this.initAmbient();
    }
    if (this.amb && this.ctx) {
      const t = this.ctx.currentTime;
      this.amb.master.gain.cancelScheduledValues(t);
      const ambTarget = (this.ambientEnabled && this.enabled) ? Math.max(0.0001, 0.55 * this.mixer.ambient) : 0.0001;
      this.amb.master.gain.setTargetAtTime(ambTarget, t, 0.25);
    }
    const aBtn = document.getElementById('btn-ambient');
    if (aBtn) {
      aBtn.textContent = this.ambientEnabled ? '🎧 Amb: ON' : '🎧 Amb: OFF';
      aBtn.classList.toggle('active', this.ambientEnabled);
    }
  },
  sewerDrip() {
    const f = 820 + Math.random() * 440;
    this.tone(f, f * 1.48, 0.065, 'sine', 0.028);
    this.tone(f * 0.72, f * 0.92, 0.09, 'sine', 0.014, 0.085);
  },
  updateAmbient(dt, px, py, pz, inIndoors, weatherMode = 'clear') {
    if (!this.ambientEnabled || !this.enabled || !this.amb || !this.ctx) return;
    if (this.ctx.state === 'suspended') return;
    const t = this.ctx.currentTime;
    const isSewer = py < -7.2;
    const isSubway = !isSewer && py < -2.4;
    const nearWater = !isSewer && !isSubway && (pz > 220 || Math.abs(px) > 195);
    const indScale = inIndoors ? 0.35 : 1.0;

    const cityG   = (isSewer || isSubway) ? 0.02 : (0.42 * indScale);
    const harborG = nearWater ? (0.46 * indScale) : 0.005;
    const subG    = isSubway ? 0.65 : 0.005;
    const sewG    = isSewer ? 0.58 : 0.005;
    const rainG   = (!isSewer && !isSubway && weatherMode === 'rain') ? (inIndoors ? 0.14 : 0.52) : 0.002;

    this.amb.master.gain.setTargetAtTime(Math.max(0.0001, 0.55 * this.mixer.ambient), t, 0.3);
    this.amb.city.gain.gain.setTargetAtTime(cityG, t, 0.35);
    this.amb.harbor.gain.gain.setTargetAtTime(harborG, t, 0.40);
    this.amb.subway.gain.gain.setTargetAtTime(subG, t, 0.35);
    this.amb.sewer.gain.gain.setTargetAtTime(sewG, t, 0.35);
    if (this.amb.rain) this.amb.rain.gain.gain.setTargetAtTime(rainG, t, 0.35);

    if (isSewer) {
      this.ambDripTimer -= dt;
      if (this.ambDripTimer <= 0) {
        this.ambDripTimer = 2.0 + Math.random() * 2.8;
        this.sewerDrip();
      }
    }
  }
};
SoundFX.loadMixer();

// Unlock Web Audio context immediately on the user's very first click/tap/keypress
['pointerdown', 'mousedown', 'keydown', 'touchstart'].forEach(ev => {
  window.addEventListener(ev, () => { SoundFX.unlock(); }, { passive: true });
});


// =========================================================================
// 2. NATIVE WEBGL ENGINE & SHADERS
// =========================================================================
const glCanvas = document.getElementById('gl');
const gl = glCanvas.getContext('webgl', { antialias: true, alpha: false });
if (!gl) { document.body.innerHTML = '<div style="color:#fff;padding:24px">WebGL unavailable.</div>'; throw new Error('WebGL unavailable'); }

const VS_SRC = `
  attribute vec3 aPos; attribute vec3 aNorm; attribute vec2 aUV; attribute vec3 aCol; attribute float aEmissive;
  uniform mat4 uVP;
  uniform vec4 uModelPosYaw;
  varying vec3 vWorldPos; varying vec3 vNorm; varying vec2 vUV; varying vec3 vCol; varying float vEmissive;
  void main() {
    float cy = cos(uModelPosYaw.w);
    float sy = sin(uModelPosYaw.w);
    vec3 wp = vec3(aPos.x * cy + aPos.z * sy, aPos.y, -aPos.x * sy + aPos.z * cy) + uModelPosYaw.xyz;
    vec3 wn = vec3(aNorm.x * cy + aNorm.z * sy, aNorm.y, -aNorm.x * sy + aNorm.z * cy);
    vWorldPos = wp; vNorm = wn; vUV = aUV; vCol = aCol; vEmissive = aEmissive;
    gl_Position = uVP * vec4(wp, 1.0);
  }
`;
const FS_SRC = `
  precision mediump float;
  uniform sampler2D uTex;
  uniform vec3 uCamPos; uniform vec3 uSunDir; uniform vec3 uSunCol;
  uniform vec3 uSkyCol; uniform vec3 uGroundCol; uniform vec3 uFogCol;
  uniform vec3 uSunGlowCol;
  uniform float uFogDensity; uniform float uNightFactor; uniform float uAlpha; uniform float uTime; uniform float uWeatherWet;
  uniform float uQiiqPulse;
  varying vec3 vWorldPos; varying vec3 vNorm; varying vec2 vUV; varying vec3 vCol; varying float vEmissive;
  void main() {
    vec4 tex = texture2D(uTex, vUV);
    if (uAlpha > 0.99 && tex.a < 0.35) discard;
    vec3 base = tex.rgb * vCol;
    vec3 n = normalize(vNorm);

    float inSubwayArea = step(-115.0, vWorldPos.x) * step(vWorldPos.x, 32.0) * step(-190.0, vWorldPos.z) * step(vWorldPos.z, 22.0);
    float isSewer = 1.0 - smoothstep(-7.15, -6.45, vWorldPos.y);
    float isSubway = (1.0 - smoothstep(-2.4, -0.7, vWorldPos.y)) * inSubwayArea * (1.0 - isSewer);
    float isUnderground = max(isSubway, isSewer);
    float isSewerWater = isSewer * step(vWorldPos.y, -10.20) * step(0.9, n.y);
    // Step 99 (Nano Banana 4): Reflective Central Park Pond & Lake Water detection
    float inPond = step(4.5, vWorldPos.x) * step(vWorldPos.x, 67.5) * step(-439.5, vWorldPos.z) * step(vWorldPos.z, -396.5);
    float inLake = step(-162.0, vWorldPos.x) * step(vWorldPos.x, 90.0) * step(-613.0, vWorldPos.z) * step(vWorldPos.z, -555.0);
    float isParkWater = max(inPond, inLake) * step(0.21, vWorldPos.y) * step(vWorldPos.y, 0.295) * step(0.94, n.y) * step(base.r, 0.14);
    float inNYSE = step(-29.0, vWorldPos.x) * step(vWorldPos.x, 25.0) * step(-25.0, vWorldPos.z) * step(vWorldPos.z, 15.0) * step(vWorldPos.y, 23.0);
    float inQIHQ = step(26.0, vWorldPos.x) * step(vWorldPos.x, 54.0) * step(42.0, vWorldPos.z) * step(vWorldPos.z, 68.0) * step(vWorldPos.y, 19.6);
    float inCafe = step(-45.5, vWorldPos.x) * step(vWorldPos.x, -22.5) * step(44.5, vWorldPos.z) * step(vWorldPos.z, 67.5) * step(vWorldPos.y, 10.5);
    float inFed  = step(72.0, vWorldPos.x) * step(vWorldPos.x, 116.0) * step(-135.5, vWorldPos.z) * step(vWorldPos.z, -104.5) * step(vWorldPos.y, 14.0);
    float inFul  = step(-33.5, vWorldPos.x) * step(vWorldPos.x, -6.5) * step(-194.5, vWorldPos.z) * step(vWorldPos.z, -169.5) * step(vWorldPos.y, 24.0);
    float inApt  = step(4.5, vWorldPos.x) * step(vWorldPos.x, 23.5) * step(75.5, vWorldPos.z) * step(vWorldPos.z, 96.5) * step(13.0, vWorldPos.y) * step(vWorldPos.y, 19.5);
    float inDumbo = step(475.0, vWorldPos.x) * step(vWorldPos.x, 509.0) * step(-217.0, vWorldPos.z) * step(vWorldPos.z, -173.0) * step(vWorldPos.y, 21.8);
    float inNYPD = step(-44.0, vWorldPos.x) * step(vWorldPos.x, -24.0) * step(78.0, vWorldPos.z) * step(vWorldPos.z, 98.0) * step(vWorldPos.y, 5.4);
    float inFDNY = step(60.0, vWorldPos.x) * step(vWorldPos.x, 82.0) * step(44.0, vWorldPos.z) * step(vWorldPos.z, 66.0) * step(vWorldPos.y, 5.8);
    float inAnyInt = max(max(max(inNYSE, inQIHQ), max(inDumbo, max(inNYPD, inFDNY))), max(max(inCafe, inFed), max(inFul, inApt)));

    vec3 viewDir = normalize(uCamPos - vWorldPos);
    vec3 lit;

    if (isSewerWater > 0.5) {
      // Flowing subterranean storm-water channel ripples moving South toward NY Harbor
      float sw1 = sin(vWorldPos.z * 0.75 - uTime * 2.6 + vWorldPos.x * 0.35);
      float sw2 = cos(vWorldPos.x * 0.85 + uTime * 1.9 - vWorldPos.z * 0.40);
      float sw3 = sin((vWorldPos.x + vWorldPos.z) * 1.2 - uTime * 3.2);
      vec3 swn = normalize(vec3(sw1 * 0.08 + sw3 * 0.04, 1.0, sw2 * 0.08 - sw3 * 0.04));
      float sFres = pow(1.0 - max(dot(swn, viewDir), 0.0), 2.6);
      float lampWave = 0.45 + 0.55 * max(cos(vWorldPos.z * 0.38), cos(vWorldPos.x * 0.38));
      vec3 murkyCol = vec3(0.05, 0.14, 0.12) * (0.85 + 0.22 * sw1 * sw2);
      vec3 lampRefl = mix(vec3(0.18, 0.42, 0.28), vec3(0.68, 0.44, 0.16), lampWave);
      float shimmer = pow(max(0.0, sw1 * 0.5 + sw3 * 0.5), 4.0) * 0.32;
      lit = murkyCol + lampRefl * (0.24 + sFres * 0.58) + vec3(0.55, 0.78, 0.58) * shimmer;
    } else if (isParkWater > 0.5) {
      // Step 99 (Nano Banana 4): Reflective Central Park Pond & Lake with gentle wind ripples, Fresnel sky/sunset mirror & bank AO!
      float pw1 = sin(vWorldPos.x * 0.55 + uTime * 1.35 + cos(vWorldPos.z * 0.32) * 1.4);
      float pw2 = cos(vWorldPos.z * 0.72 - uTime * 1.10 + sin(vWorldPos.x * 0.42) * 1.2);
      float pw3 = sin((vWorldPos.x * 0.88 - vWorldPos.z * 0.76) + uTime * 1.85);
      vec3 pwn = normalize(vec3(pw1 * 0.045 + pw3 * 0.025, 1.0, pw2 * 0.045 - pw3 * 0.025));
      float pFres = 0.08 + 0.82 * pow(1.0 - max(dot(pwn, viewDir), 0.0), 3.2);
      vec3 reflDir = reflect(-viewDir, pwn);
      float sunGlint = pow(max(dot(reflDir, uSunDir), 0.0), 64.0) * (0.68 - uNightFactor * 0.35);
      vec3 deepPond = mix(vec3(0.04, 0.11, 0.13), vec3(0.07, 0.16, 0.17), pw1 * 0.25 + 0.5);
      vec3 skyRefl = mix(uSkyCol * 0.92, uSunGlowCol * 1.05, clamp(pow(max(dot(reflDir, uSunDir), 0.0), 2.2) * 0.75 + 0.18, 0.0, 1.0));
      // Subtle dark shoreline/canopy reflection near water edges
      float bankD = inPond > 0.5
        ? min(min(vWorldPos.x - 5.0, 67.0 - vWorldPos.x), min(vWorldPos.z + 439.0, -397.0 - vWorldPos.z))
        : min(min(vWorldPos.x + 161.0, 89.0 - vWorldPos.x), min(vWorldPos.z + 612.0, -556.0 - vWorldPos.z));
      float bankAO = mix(0.54, 1.0, smoothstep(0.0, 4.5, max(0.0, bankD)));
      lit = mix(deepPond, skyRefl * (1.0 - uNightFactor * 0.45), pFres) * bankAO + uSunCol * sunGlint;
      lit = clamp((lit * (2.51 * lit + 0.03)) / (lit * (2.43 * lit + 0.59) + 0.14), 0.0, 1.0);
    } else {
      float ndl = max(dot(n, uSunDir), 0.0);
      float hemi = n.y * 0.5 + 0.5;
      float ndv = max(dot(n, viewDir), 0.0);
      // Step 70 (Nano Banana Anti-Cartoon): Procedural world-space micro-grain & subtle vertical grime weathering
      float wallMask = 1.0 - abs(n.y);
      float mg1 = sin(vWorldPos.x * 9.7 + vWorldPos.z * 7.3 + vWorldPos.y * 5.1);
      float mg2 = cos(vWorldPos.x * 23.1 - vWorldPos.z * 19.4 + vWorldPos.y * 13.7);
      float microGrain = (mg1 * 0.55 + mg2 * 0.45) * 0.055 * (1.0 - smoothstep(0.35, 0.90, vEmissive));
      float rainGrime = (sin(vWorldPos.x * 2.1 + vWorldPos.z * 1.9) * 0.5 + 0.5) * wallMask * (1.0 - smoothstep(0.0, 14.0, max(0.0, vWorldPos.y))) * (1.0 - isUnderground) * (1.0 - inAnyInt);
      base *= (1.0 + microGrain - rainGrime * 0.12);

      // Step 76 & 81: Multi-Floor Contact AO & Crisp Floor-to-Desk/Wall Crease Shading across ALL stories!
      float localY = vWorldPos.y;
      if (inCafe > 0.5) localY = vWorldPos.y - 0.40;
      else if (inQIHQ > 0.5) {
        localY = vWorldPos.y >= 13.8 ? (vWorldPos.y - 14.0) : (vWorldPos.y >= 8.8 ? (vWorldPos.y - 9.0) : (vWorldPos.y >= 4.4 ? (vWorldPos.y - 4.65) : (vWorldPos.y - 0.45)));
      } else if (inNYSE > 0.5) {
        localY = vWorldPos.y >= 6.8 ? (vWorldPos.y - 7.20) : (vWorldPos.y - 1.20);
      } else if (inApt > 0.5) localY = vWorldPos.y - 14.0;
      else if (inDumbo > 0.5) {
        localY = vWorldPos.y >= 5.45 ? (vWorldPos.y - 5.64) : (vWorldPos.y - 0.24);
      } else if (inFul > 0.5) {
        localY = vWorldPos.y >= 3.85 ? (vWorldPos.y - 4.02) : (vWorldPos.y - 0.22);
      } else if (inFed > 0.5) localY = vWorldPos.y - 0.22;
      else if (inNYPD > 0.5) localY = vWorldPos.y - 0.50;
      else if (inFDNY > 0.5) localY = vWorldPos.y - 0.35;
      else if (isSewer > 0.5) localY = vWorldPos.y + 10.0;
      else if (isSubway > 0.5) localY = vWorldPos.y + 5.8;
      float floorCrease = mix(0.42, 1.0, smoothstep(0.0, 0.48, max(0.0, localY)));
      float intFloorAO = mix(1.0, floorCrease, wallMask * max(inAnyInt, isUnderground));

      // Step 119: Bridge Deck Overhead Ambient Occlusion (casts realistic AO beneath Brooklyn & Manhattan Bridge spans & viaduct arches!)
      float underBK = exp(-pow((vWorldPos.z + 146.0) * 0.085, 2.0)) * step(140.0, vWorldPos.x) * step(vWorldPos.x, 452.0) * (1.0 - smoothstep(12.5, 16.0, vWorldPos.y));
      float underMH = exp(-pow((vWorldPos.z + 245.0) * 0.085, 2.0)) * step(140.0, vWorldPos.x) * step(vWorldPos.x, 452.0) * (1.0 - smoothstep(12.5, 16.0, vWorldPos.y));
      float bridgeUnderAO = 1.0 - max(underBK, underMH) * 0.42 * (1.0 - isUnderground);

      // Deeper height-based contact AO so bridge piers, curbs, desks & walls feel physically grounded to every floor
      float contactAO = mix(1.0, mix(0.40, 1.0, smoothstep(0.0, 3.6, max(0.0, vWorldPos.y))) * floorCrease, wallMask * (1.0 - isUnderground)) * bridgeUnderAO;
      // Step 119: Approximated Multi-Bounce Global Illumination (Hemisphere Sky + Warm Sunset Ground Bounce + Opposing Wall Bounce!)
      vec3 shadowTint = mix(vec3(0.78, 0.84, 1.05), vec3(1.0), smoothstep(0.0, 0.38, ndl));
      float backBounce = max(dot(n, normalize(vec3(-uSunDir.x, 0.32, -uSunDir.z))), 0.0) * (1.0 - isUnderground) * (1.0 - inAnyInt);
      vec3 giBounce = mix(uGroundCol * 0.92, uSunGlowCol * 0.48, 0.45 * (1.0 - uNightFactor * 0.72)) * (0.24 * (1.0 - hemi) + 0.16 * backBounce);
      vec3 ambient = (mix(uGroundCol * 0.86, uSkyCol, hemi) + giBounce) * contactAO * intFloorAO * mix(shadowTint, vec3(1.0), isUnderground);
      vec3 intFill = (vec3(0.34, 0.30, 0.24) * inNYSE * (1.0 - isUnderground)
                   + vec3(0.14, 0.22, 0.25) * inQIHQ * (1.0 - isUnderground)
                   + vec3(0.36, 0.21, 0.12) * inCafe * (1.0 - isUnderground)
                   + vec3(0.36, 0.29, 0.17) * inFed * (1.0 - isUnderground)
                   + vec3(0.30, 0.36, 0.42) * inFul * (1.0 - isUnderground)
                   + vec3(0.36, 0.30, 0.22) * inApt
                   + vec3(0.36, 0.27, 0.18) * inDumbo * (1.0 - isUnderground)
                   + vec3(0.28, 0.32, 0.36) * inNYPD * (1.0 - isUnderground)
                   + vec3(0.34, 0.30, 0.26) * inFDNY * (1.0 - isUnderground)) * intFloorAO;
      vec3 subFill = vec3(0.24, 0.31, 0.34) * isSubway * intFloorAO;
      // Subterranean B2 Brick Sewer ambient + alternating warm amber & mossy emerald tunnel lamp pools
      float sewLamp = 0.45 + 0.55 * max(cos(vWorldPos.z * 0.39), cos(vWorldPos.x * 0.39));
      vec3 sewerFill = mix(vec3(0.16, 0.26, 0.21), vec3(0.50, 0.34, 0.18), sewLamp) * isSewer * intFloorAO;

      vec3 halfV = normalize(uSunDir + viewDir);
      // Step 119: Physically-Based Cook-Torrance GGX Microfacet Specular + Metallic/Roughness Material Model!
      float isWarmMetal = smoothstep(0.08, 0.28, base.r - base.b) * smoothstep(0.18, 0.45, base.r) * (1.0 - smoothstep(0.68, 0.88, base.b));
      float sat = max(base.r, max(base.g, base.b)) - min(base.r, min(base.g, base.b));
      float isBridgeSteel = step(140.0, vWorldPos.x) * step(vWorldPos.x, 452.0) * (step(-256.0, vWorldPos.z) * step(vWorldPos.z, -234.0) + step(-157.0, vWorldPos.z) * step(vWorldPos.z, -135.0));
      float isCoolMetal = clamp(isBridgeSteel, 0.0, 1.0) * (1.0 - smoothstep(0.08, 0.22, sat)) * step(0.18, base.b) * step(base.b, 0.78);
      float metallic = clamp(isWarmMetal * 0.86 + isCoolMetal * 0.72, 0.0, 0.92);
      float rough = mix(0.66, 0.24, max(isWarmMetal, isCoolMetal * 0.85));
      float a2 = rough * rough * rough * rough;
      float ndh = max(dot(n, halfV), 0.0);
      float denom = ndh * ndh * (a2 - 1.0) + 1.0;
      float D_ggx = a2 / max(3.14159 * denom * denom, 0.0005);
      float kG = (rough + 1.0) * (rough + 1.0) * 0.125;
      float G_smith = (ndv / (ndv * (1.0 - kG) + kG)) * (max(ndl, 0.001) / (max(ndl, 0.001) * (1.0 - kG) + kG));
      vec3 F0 = mix(vec3(0.04), base, metallic);
      vec3 F_schlick = F0 + (1.0 - F0) * pow(1.0 - max(dot(halfV, viewDir), 0.0), 5.0);
      vec3 pbrSpec = (D_ggx * G_smith * F_schlick) / max(4.0 * ndv * max(ndl, 0.05), 0.08);
      pbrSpec = clamp(pbrSpec, vec3(0.0), vec3(1.45)) * (1.0 - isUnderground) * (0.48 + 0.52 * ndl);
      // Analytical IBL / SSR-Style Metallic Environment Reflection for bridge cables, steel trusses & bronze statues
      vec3 reflEnv = reflect(-viewDir, n);
      vec3 envSample = mix(uGroundCol * 0.85, mix(uSkyCol, uSunGlowCol, pow(max(dot(reflEnv, uSunDir), 0.0), 2.5) * 0.65), clamp(reflEnv.y * 0.5 + 0.5, 0.0, 1.0));
      vec3 metalIBL = envSample * F0 * (1.0 - rough) * (0.42 + 0.58 * pow(1.0 - ndv, 3.0)) * (1.0 - isUnderground) * metallic;
      // Crisp sunlit architectural & character Fresnel rim highlight for richer 3D silhouette depth
      float fres = pow(1.0 - ndv, 3.2);
      float rim = fres * (1.0 - isUnderground) * (0.10 + uNightFactor * 0.06 + ndl * 0.10 + metallic * 0.16);
      // Subtle specular Fresnel sheen on indoor HQ slate floors (extra cool-cyan datacenter reflection on 4F QIIQ!)
      float isQIFloor = inQIHQ * step(0.92, n.y) * (1.0 - isUnderground);
      float is4FFloor = isQIFloor * step(13.5, vWorldPos.y);
      float tileSpec = pow(1.0 - ndv, 2.6) * (0.18 + is4FFloor * 0.16 + 0.12 * (sin(vWorldPos.x * 0.9) * cos(vWorldPos.z * 0.9) * 0.5 + 0.5)) * isQIFloor;
      vec3 qiFloorRefl = mix(vec3(0.42, 0.62, 0.72), vec3(0.16, 0.72, 0.92), is4FFloor) * tileSpec;
      // Step 99: Soft overhead Fort Knox spotlight pools & deeper cage depth inside Federal Reserve Bullion Vault
      float fedSpot = inFed * (1.0 - isUnderground) * (0.45 + 0.55 * pow(max(0.0, cos((vWorldPos.z + 118.0) * 0.32)), 2.0) * pow(max(0.0, cos((vWorldPos.x - 94.0) * 0.16)), 2.0));
      vec3 fedPool = vec3(0.24, 0.19, 0.10) * fedSpot * intFloorAO;

      // Step 53: Skyscraper dark glass Fresnel sky/sunset reflections + vibrant warm office window glow
      float maxTex = max(tex.r, max(tex.g, tex.b));
      float isGlassPane = (1.0 - smoothstep(0.30, 0.58, maxTex)) * wallMask * step(3.2, vWorldPos.y) * (1.0 - isUnderground) * (1.0 - inAnyInt);
      vec3 glassRefl = mix(uSkyCol, uSunGlowCol, 0.34 * (1.0 - uNightFactor * 0.62)) * (0.10 + fres * 0.52) * isGlassPane;
      float glassSpec = pow(max(dot(n, halfV), 0.0), 56.0) * 0.36 * isGlassPane;

      // Warm lit office windows & QuantInvests teal glass glow at dusk/night
      float warmGlow = smoothstep(0.45, 0.80, tex.r - tex.b * 0.45) * (0.18 + uNightFactor * 0.92) * (1.0 - isSewer);
      float tealGlow = smoothstep(0.45, 0.85, tex.g + tex.b * 0.7 - tex.r * 1.6) * (0.20 + uNightFactor * 0.95) * (1.0 - isSewer);

      // Warm streetlamp ground pools along Wall St, Broad St, Water St, Bridges & DUMBO at golden hour/night
      float duskAmt = smoothstep(0.08, 0.68, uNightFactor) * (1.0 - isUnderground) * step(vWorldPos.y, 18.0);
      float onWall = exp(-pow((vWorldPos.z - 31.0) * 0.062, 2.0)) * step(-115.0, vWorldPos.x) * step(vWorldPos.x, 125.0);
      float onBroad = exp(-pow((vWorldPos.x + 6.0) * 0.052, 2.0)) * step(10.0, vWorldPos.z) * step(vWorldPos.z, 135.0);
      float onDumbo = exp(-pow((vWorldPos.x - 458.0) * 0.048, 2.0)) * step(-275.0, vWorldPos.z) * step(vWorldPos.z, -110.0);
      float lampPulse = 0.54 + 0.46 * cos(vWorldPos.x * 0.175) * cos(vWorldPos.z * 0.175);
      vec3 lampPool = vec3(0.46, 0.32, 0.15) * max(max(onWall, onBroad), onDumbo) * lampPulse * max(duskAmt, max(0.0, uWeatherWet) * 0.42);

      // Soft QuantInvests #00F2FE Electric Cyan plaza neon rim wash at dusk/night/rain
      float qiDist = length(vWorldPos.xz - vec2(40.0, 46.0));
      vec3 qiGlow = vec3(0.0, 0.38, 0.45) * exp(-qiDist * 0.055) * (0.22 + uNightFactor * 0.82 + max(0.0, uWeatherWet) * 0.35) * (1.0 - isUnderground);

      // Warm crimson-amber neon & patio spill outside Café Bellini (SW corner of Broad & Wall) + Bishop's-Crook Bull Lamp
      float cafeDist = length(vWorldPos.xz - vec2(-23.0, 56.0));
      vec3 cafeGlow = vec3(0.62, 0.24, 0.10) * exp(-cafeDist * 0.058) * (0.34 + uNightFactor * 0.88 + max(0.0, uWeatherWet) * 0.42) * (1.0 - isUnderground);
      float bullLampDist = length(vWorldPos.xz - vec2(-43.2, 134.0));
      vec3 bullLampGlow = vec3(0.58, 0.40, 0.18) * exp(-bullLampDist * 0.062) * (0.30 + uNightFactor * 0.92 + max(0.0, uWeatherWet) * 0.46) * (1.0 - isUnderground);
      // Step 93 (Nano Banana 3 Wall St Noir): Warm Art-Deco architectural crown floodlighting on tall spires at dusk/night/rain!
      float spireMask = smoothstep(46.0, 76.0, vWorldPos.y) * wallMask * (1.0 - isUnderground) * (1.0 - inAnyInt);
      vec3 spireFlood = vec3(0.46, 0.35, 0.20) * spireMask * (uNightFactor * 0.72 + max(0.0, uWeatherWet) * 0.36);

      // Step 53 + 93 + 103 + 119 (PBR Analytical SSR-Style Wet Road/Bridge Reflections + Winter Snow):
      float isRoadY = step(-0.15, vWorldPos.y) * step(vWorldPos.y, 0.20);
      float isBridgeY = step(14.5, vWorldPos.y) * step(vWorldPos.y, 16.8) * step(140.0, vWorldPos.x);
      float inBullPlaza = step(-57.5, vWorldPos.x) * step(vWorldPos.x, -33.5) * step(125.5, vWorldPos.z) * step(vWorldPos.z, 150.5) * step(0.18, vWorldPos.y) * step(vWorldPos.y, 0.30);
      float isRoadSurf = max(max(isRoadY, isBridgeY), inBullPlaza) * step(0.88, n.y) * (1.0 - isUnderground) * (1.0 - inAnyInt);
      float p1 = sin(vWorldPos.x * 0.16 + sin(vWorldPos.z * 0.12) * 1.45) * cos(vWorldPos.z * 0.18 - cos(vWorldPos.x * 0.11) * 1.25);
      float p2 = sin((vWorldPos.x * 0.41 - vWorldPos.z * 0.35) + p1 * 1.7);
      float puddle = smoothstep(-0.08, 0.55, p1 * 0.62 + p2 * 0.38);
      float darkSurf = 1.0 - smoothstep(0.48, 0.85, (base.r + base.g + base.b) * 0.333);
      float rainBoost = max(0.0, uWeatherWet);
      float snowAmt = max(0.0, -uWeatherWet);
      float wetMask = isRoadSurf * (0.28 + 0.72 * puddle + rainBoost * 0.64) * (0.38 + 0.62 * darkSurf);
      base *= mix(1.0, 0.44, inBullPlaza * rainBoost); // Wet rain-darkened glossy Belgian-block cobbles under Charging Bull!
      float roadFres = pow(1.0 - ndv, 3.0);
      vec3 roadReflDir = reflect(-viewDir, n);
      float sunAlign = pow(max(dot(roadReflDir, uSunDir), 0.0), 3.0);
      // SSR-style horizon skyline & sunset reflection band mirrored across glossy wet asphalt & bridge decks!
      float horizonMirror = exp(-pow(abs(roadReflDir.y) * 5.2, 2.0));
      vec3 skylineSSR = mix(uSkyCol * 0.72, uSunGlowCol * 1.12, 0.38 + 0.55 * sunAlign * (1.0 - uNightFactor * 0.62)) * (0.45 + 0.55 * horizonMirror);
      vec3 neonPuddleRefl = (lampPool * 1.75 + qiGlow * 2.25 + cafeGlow * 2.35 + bullLampGlow * 1.85) * (0.38 + 0.62 * puddle) * (0.44 + rainBoost * 1.15);
      float roadSpec = pow(max(dot(n, halfV), 0.0), mix(42.0, 110.0, puddle)) * (0.48 + 0.42 * puddle + rainBoost * 0.55) * (1.0 - uNightFactor * 0.28);
      vec3 wetRoadGlow = ((skylineSSR + neonPuddleRefl) * roadFres * (0.40 + 0.40 * puddle + rainBoost * 0.56) + neonPuddleRefl * 0.32 + uSunCol * roadSpec) * wetMask;
      // Optional Winter Snow dusting on upward-facing outdoor surfaces (streets, roofs, sidewalks & bridges)
      float snowCover = snowAmt * step(0.76, n.y) * (1.0 - isUnderground) * (1.0 - inAnyInt) * (0.42 + 0.38 * puddle);
      base = mix(base, vec3(0.88, 0.93, 0.99), clamp(snowCover, 0.0, 0.76));

      vec3 sunTerm = uSunCol * ndl * (1.0 - isUnderground * 0.90) * bridgeUnderAO;
      float qRimBoost = max(0.0, uQiiqPulse - 1.0);
      vec3 qiiqFresnel = vec3(0.10, 0.88, 1.0) * fres * qRimBoost * 0.85;
      lit = base * (1.0 - metallic * 0.38) * (ambient * (1.0 - isUnderground * 0.62) + sunTerm + intFill + fedPool + subFill + sewerFill + lampPool + qiGlow + cafeGlow + bullLampGlow + spireFlood)
          + pbrSpec * uSunCol + metalIBL + uSunCol * glassSpec
          + glassRefl + wetRoadGlow + qiFloorRefl + qiiqFresnel
          + mix(uSkyCol, uSunGlowCol, 0.42) * rim * 0.44
          + base * (vEmissive * uQiiqPulse * (0.86 + uNightFactor * 0.28) + warmGlow + tealGlow);
      // Step 70 (Nano Banana Anti-Cartoon): Subtle cinematic desaturation + Narkowicz ACES Filmic Tone Mapping!
      float lum = dot(lit, vec3(0.2126, 0.7152, 0.0722));
      lit = mix(vec3(lum), lit, 0.87);
      lit *= 1.08;
      lit = clamp((lit * (2.51 * lit + 0.03)) / (lit * (2.43 * lit + 0.59) + 0.14), 0.0, 1.0);
    }

    float dist = length(uCamPos - vWorldPos);
    float fDens = mix(mix(uFogDensity, 0.008, isSubway), 0.014, isSewer);
    // Step 119: Volumetric Atmospheric River Mist + Mie Forward-Scattering Golden Sun-Shafts!
    float sunView = max(dot(-viewDir, uSunDir), 0.0);
    float miePhase = pow(sunView, 4.5) * 0.58 + pow(sunView, 18.0) * 0.42;
    float lowRiverBand = (1.0 - smoothstep(1.0, 26.0, max(0.0, vWorldPos.y))) * (1.0 - isUnderground) * (1.0 - inAnyInt);
    float mistNoise = 0.75 + 0.25 * sin(vWorldPos.x * 0.022 + uTime * 0.22) * cos(vWorldPos.z * 0.025 - uTime * 0.18);
    float riverMist = (1.0 - exp(-dist * 0.0022 * mistNoise)) * lowRiverBand * (0.28 + max(0.0, uWeatherWet) * 0.24);
    vec3 atmFogCol = mix(uFogCol, uSunGlowCol * 1.06, clamp(miePhase * 0.62 * (1.0 - uNightFactor * 0.78), 0.0, 0.85));
    atmFogCol = mix(atmFogCol, vec3(0.72, 0.80, 0.90), max(0.0, -uWeatherWet) * (0.30 - uNightFactor * 0.16));
    vec3 fCol = mix(mix(atmFogCol, vec3(0.05, 0.07, 0.09), isSubway), vec3(0.03, 0.055, 0.048), isSewer);
    float hFade = mix(mix(1.0, 0.72, smoothstep(10.0, 115.0, max(0.0, vWorldPos.y))), 1.0, isUnderground);
    float fogF = clamp((1.0 - exp(-pow(dist * fDens * hFade, 1.55))) + riverMist * 0.55, 0.0, 1.0);
    vec3 volShaft = uSunGlowCol * pow(sunView, 9.0) * smoothstep(28.0, 240.0, dist) * (1.0 - isUnderground) * (1.0 - inAnyInt) * (1.0 - uNightFactor * 0.85) * 0.26;
    gl_FragColor = vec4(clamp(mix(lit, fCol, fogF) + volShaft, 0.0, 1.0), uAlpha * tex.a);
  }
`;

const SKY_VS_SRC = `
  attribute vec2 aQuad;
  varying vec2 vNDC;
  void main() {
    vNDC = aQuad;
    gl_Position = vec4(aQuad, 0.999, 1.0);
  }
`;
const SKY_FS_SRC = `
  precision mediump float;
  uniform vec3 uCamFwd; uniform vec3 uCamRight; uniform vec3 uCamUp;
  uniform float uAspect; uniform float uTanHalfFov;
  uniform vec3 uSunDir; uniform vec3 uSkyTop; uniform vec3 uSkyMid;
  uniform vec3 uFogCol; uniform vec3 uSunGlowCol;
  uniform float uNightFactor; uniform float uTime;
  varying vec2 vNDC;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec3 dir = normalize(uCamFwd + vNDC.x * uAspect * uTanHalfFov * uCamRight + vNDC.y * uTanHalfFov * uCamUp);
    float h = clamp(dir.y, 0.0, 1.0);

    // Seamless vertical sky gradient matching uFogCol exactly at horizon (h == 0)
    vec3 sky = mix(uFogCol, uSkyMid, smoothstep(0.0, 0.32, h));
    sky = mix(sky, uSkyTop, smoothstep(0.22, 0.92, h));

    // Sun / Moon disc + atmospheric Mie halo
    float sunDot = max(dot(dir, uSunDir), 0.0);
    float horizonBoost = 1.0 - smoothstep(0.0, 0.45, h);
    float wideHalo = pow(sunDot, 5.0) * (0.28 + 0.38 * horizonBoost) * (1.0 - uNightFactor * 0.65);
    float tightHalo = pow(sunDot, 42.0) * (0.55 - uNightFactor * 0.25);
    float disc = smoothstep(0.9984, 0.9993, sunDot) * (1.25 - uNightFactor * 0.35);
    sky += uSunGlowCol * (wideHalo + tightHalo + disc);

    // Step 53: Stylized layered sunset cloud ribbons with warm backlit undersides & cool violet tops
    if (dir.y > 0.015) {
      vec2 cuv = dir.xz / (dir.y + 0.22) * 0.52 + vec2(uTime * 0.006, uTime * 0.0025);
      float ribbon1 = sin(cuv.x * 1.45 + cuv.y * 0.95 + sin(cuv.y * 1.6) * 0.85);
      float ribbon2 = cos(cuv.x * 2.85 - cuv.y * 1.90 + sin(cuv.x * 1.1) * 0.75);
      float wisp = sin(cuv.x * 5.2 + cuv.y * 3.6 + uTime * 0.014) * 0.32;
      float rawC = (ribbon1 * 0.58 + ribbon2 * 0.42 + wisp) * 0.5 + 0.46;
      float cloudBody = smoothstep(0.36, 0.62, rawC);
      float cloudTop  = smoothstep(0.56, 0.82, rawC);
      float cloudMask = smoothstep(0.015, 0.16, dir.y) * (1.0 - smoothstep(0.62, 0.96, dir.y) * 0.58);
      vec3 underLit = mix(uFogCol * 1.14, uSunGlowCol * 1.08, 0.28 + 0.56 * pow(sunDot, 2.5));
      vec3 topShade = mix(uSkyMid * 1.06, uSkyTop * 1.18, 0.42);
      vec3 cloudCol = mix(underLit, topShade, cloudTop * 0.65) * (1.0 - uNightFactor * 0.76);
      sky = mix(sky, cloudCol, cloudBody * cloudMask * (0.50 - uNightFactor * 0.26));
    }

    // Crisp circular twinkling starfield in Blackout (Night) mode
    if (uNightFactor > 0.65 && dir.y > 0.06) {
      vec2 sp = (dir.xz / (dir.y + 0.35)) * 92.0;
      vec2 cell = floor(sp);
      vec2 f = fract(sp) - 0.5;
      float r = hash21(cell);
      if (r > 0.986) {
        vec2 jitter = vec2(hash21(cell + 13.7), hash21(cell + 29.3)) * 0.54 - 0.27;
        float starD = length(f - jitter);
        float starPt = smoothstep(0.14, 0.015, starD);
        float twinkle = 0.68 + 0.32 * sin(uTime * 2.6 + r * 900.0);
        float starVis = smoothstep(0.06, 0.32, dir.y) * smoothstep(0.65, 1.0, uNightFactor);
        sky += vec3(0.86, 0.93, 1.0) * starPt * twinkle * starVis * 1.15;
      }
    }

    gl_FragColor = vec4(sky, 1.0);
  }
`;

function mkShader(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('Shader compile error:', gl.getShaderInfoLog(s));
  return s;
}
const prog = gl.createProgram();
gl.attachShader(prog, mkShader(gl.VERTEX_SHADER, VS_SRC));
gl.attachShader(prog, mkShader(gl.FRAGMENT_SHADER, FS_SRC));
gl.linkProgram(prog); gl.useProgram(prog);

const loc = {};
['aPos','aNorm','aUV','aCol','aEmissive'].forEach(k => loc[k] = gl.getAttribLocation(prog, k));
['uVP','uModelPosYaw','uTex','uCamPos','uSunDir','uSunCol','uSkyCol','uGroundCol','uFogCol','uSunGlowCol','uFogDensity','uNightFactor','uAlpha','uTime','uWeatherWet','uQiiqPulse'].forEach(k => loc[k] = gl.getUniformLocation(prog, k));

const skyProg = gl.createProgram();
gl.attachShader(skyProg, mkShader(gl.VERTEX_SHADER, SKY_VS_SRC));
gl.attachShader(skyProg, mkShader(gl.FRAGMENT_SHADER, SKY_FS_SRC));
gl.linkProgram(skyProg);
const skyLoc = { aQuad: gl.getAttribLocation(skyProg, 'aQuad') };
['uCamFwd','uCamRight','uCamUp','uAspect','uTanHalfFov','uSunDir','uSkyTop','uSkyMid','uFogCol','uSunGlowCol','uNightFactor','uTime'].forEach(k => skyLoc[k] = gl.getUniformLocation(skyProg, k));
const skyBuf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, 1,1, -1,-1, 1,1, -1,1]), gl.STATIC_DRAW);

function drawSkyDome(camPos, camTgt, preset, timeSec) {
  let fx = camTgt[0]-camPos[0], fy = camTgt[1]-camPos[1], fz = camTgt[2]-camPos[2];
  let fl = Math.hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl;
  // Right = normalize(cross(fwd, up[0,1,0])) = (-fz, 0, fx)
  let rx = -fz, ry = 0, rz = fx;
  let rl = Math.hypot(rx, ry, rz) || 1; rx /= rl; rz /= rl;
  // Up = cross(right, fwd)
  const ux = ry*fz - rz*fy, uy = rz*fx - rx*fz, uz = rx*fy - ry*fx;
  const sl = Math.hypot(...preset.sunDir) || 1;

  gl.disable(gl.DEPTH_TEST);
  gl.depthMask(false);
  [loc.aPos, loc.aNorm, loc.aUV, loc.aCol, loc.aEmissive].forEach(a => { if (a >= 0) gl.disableVertexAttribArray(a); });
  gl.useProgram(skyProg);
  gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf);
  gl.enableVertexAttribArray(skyLoc.aQuad);
  gl.vertexAttribPointer(skyLoc.aQuad, 2, gl.FLOAT, false, 0, 0);
  gl.uniform3f(skyLoc.uCamFwd, fx, fy, fz);
  gl.uniform3f(skyLoc.uCamRight, rx, ry, rz);
  gl.uniform3f(skyLoc.uCamUp, ux, uy, uz);
  gl.uniform1f(skyLoc.uAspect, glCanvas.width / Math.max(1, glCanvas.height));
  gl.uniform1f(skyLoc.uTanHalfFov, Math.tan(31 * Math.PI / 180));
  gl.uniform3f(skyLoc.uSunDir, preset.sunDir[0]/sl, preset.sunDir[1]/sl, preset.sunDir[2]/sl);
  gl.uniform3fv(skyLoc.uSkyTop, preset.skyTop);
  gl.uniform3fv(skyLoc.uSkyMid, preset.skyMid);
  gl.uniform3fv(skyLoc.uFogCol, preset.fogCol);
  gl.uniform3fv(skyLoc.uSunGlowCol, preset.sunGlowCol);
  gl.uniform1f(skyLoc.uNightFactor, preset.night);
  gl.uniform1f(skyLoc.uTime, timeSec);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
  PERF_STATS.drawCalls++;
  gl.disableVertexAttribArray(skyLoc.aQuad);
  gl.depthMask(true);
  resetMainDrawState();
  gl.enable(gl.DEPTH_TEST);
  gl.useProgram(prog);
}

// =========================================================================
// RUST-INSPIRED WEBGL1 3D GERSTNER OCEAN SHADER & BUOYANCY ENGINE (Step 50)
// - 4-wave trochoidal Gerstner vertex displacement + analytical wave normals
// - Multi-octave scrolling wind ripples (distance-faded for zero aliasing)
// - Beer-Lambert coastal depth absorption + shallow underwater caustics
// - Backlit emerald Subsurface Scattering (SSS) through wave crests
// - Schlick Fresnel sky reflections, dual-lobe sun glitter & night skyline shimmer
// - Dynamic whitecaps + animated shoreline & pier-piling surf foam
// =========================================================================
const OCEAN_BASE_Y = -1.65;
const OCEAN_WAVES = [
  { dx:  0.84, dz:  0.54, freq: 0.072, amp: 0.34,  steep: 0.48, spd: 1.30 },
  { dx: -0.46, dz:  0.89, freq: 0.115, amp: 0.22,  steep: 0.44, spd: 1.65 },
  { dx:  0.26, dz: -0.96, freq: 0.190, amp: 0.12,  steep: 0.36, spd: 2.15 },
  { dx: -0.91, dz: -0.41, freq: 0.295, amp: 0.065, steep: 0.30, spd: 2.60 }
];

// Synchronized CPU Gerstner wave height & slope helper for RHIB speedboat & harbor buoyancy!
function getOceanWaveHeight(x, z, timeSec) {
  let y = 0;
  for (let i = 0; i < OCEAN_WAVES.length; i++) {
    const w = OCEAN_WAVES[i];
    const ph = (x * w.dx + z * w.dz) * w.freq + timeSec * w.spd;
    y += Math.sin(ph) * w.amp;
  }
  return y;
}

const OCEAN_PREC = (gl.getShaderPrecisionFormat && gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT) && gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0)
  ? 'precision highp float;\n'
  : 'precision mediump float;\n';

const OCEAN_VS_SRC = OCEAN_PREC + `
  attribute vec2 aOceanXZ;
  attribute float aShoreDist;
  uniform mat4 uVP;
  uniform float uTime;
  varying vec3 vWorldPos;
  varying vec3 vWaveNorm;
  varying float vCrest;
  varying float vShoreDist;

  void addGerstner(vec2 xz, vec2 dir, float freq, float amp, float steep, float spd, float damp,
                   inout vec3 disp, inout vec3 tangX, inout vec3 tangZ, inout float crestAcc) {
    float ph = dot(xz, dir) * freq + uTime * spd;
    float s = sin(ph), c = cos(ph);
    float a = amp * damp;
    float q = steep * a;
    disp.x += dir.x * q * c;
    disp.z += dir.y * q * c;
    disp.y += a * s;
    float wa = freq * a;
    float qw = freq * q;
    tangX += vec3(-dir.x * dir.x * qw * s, dir.x * wa * c, -dir.x * dir.y * qw * s);
    tangZ += vec3(-dir.x * dir.y * qw * s, dir.y * wa * c, -dir.y * dir.y * qw * s);
    crestAcc += s * a;
  }

  void main() {
    float rDist = length(aOceanXZ);
    float farDamp = 1.0 - smoothstep(500.0, 960.0, rDist);
    float shoreDamp = (0.30 + 0.70 * smoothstep(0.0, 26.0, aShoreDist)) * farDamp;

    vec3 disp = vec3(aOceanXZ.x, ${OCEAN_BASE_Y.toFixed(2)}, aOceanXZ.y);
    vec3 tangX = vec3(1.0, 0.0, 0.0);
    vec3 tangZ = vec3(0.0, 0.0, 1.0);
    float crestAcc = 0.0;

    addGerstner(aOceanXZ, vec2( 0.84,  0.54), 0.072, 0.34,  0.48, 1.30, shoreDamp, disp, tangX, tangZ, crestAcc);
    addGerstner(aOceanXZ, vec2(-0.46,  0.89), 0.115, 0.22,  0.44, 1.65, shoreDamp, disp, tangX, tangZ, crestAcc);
    addGerstner(aOceanXZ, vec2( 0.26, -0.96), 0.190, 0.12,  0.36, 2.15, shoreDamp, disp, tangX, tangZ, crestAcc);
    addGerstner(aOceanXZ, vec2(-0.91, -0.41), 0.295, 0.065, 0.30, 2.60, shoreDamp, disp, tangX, tangZ, crestAcc);

    vWorldPos = disp;
    vWaveNorm = normalize(cross(tangZ, tangX));
    vCrest = clamp((crestAcc + 0.20) / 0.72, 0.0, 1.45) * farDamp;
    vShoreDist = aShoreDist;
    gl_Position = uVP * vec4(disp, 1.0);
  }
`;

const OCEAN_FS_SRC = OCEAN_PREC + `
  uniform vec3 uCamPos;
  uniform vec3 uSunDir;
  uniform vec3 uSunCol;
  uniform vec3 uSkyTop;
  uniform vec3 uSkyMid;
  uniform vec3 uFogCol;
  uniform vec3 uSunGlowCol;
  uniform vec3 uWaterCol;
  uniform float uFogDensity;
  uniform float uNightFactor;
  uniform float uTime;
  varying vec3 vWorldPos;
  varying vec3 vWaveNorm;
  varying float vCrest;
  varying float vShoreDist;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec3 toCam = uCamPos - vWorldPos;
    float camDist = length(toCam);
    vec3 viewDir = toCam / max(camDist, 0.001);

    // 1. Multi-Octave Scrolling Wind Ripples (distance-attenuated for crisp close chop & clean horizon!)
    float detailFade = 1.0 - smoothstep(130.0, 580.0, camDist);
    vec2 p = vWorldPos.xz;
    float r1 = sin(p.x * 0.42 + p.y * 0.28 + uTime * 2.15);
    float r2 = cos(p.x * 0.31 - p.y * 0.56 - uTime * 1.80);
    float r3 = sin(p.x * 0.95 - p.y * 0.82 + uTime * 3.05);
    float r4 = cos((p.x + p.y) * 1.55 - uTime * 3.60);
    float ripX = (r1 * 0.11 + r3 * 0.062 + r4 * 0.032) * detailFade;
    float ripZ = (r2 * 0.11 - r3 * 0.058 + r4 * 0.032) * detailFade;
    vec3 wn = normalize(vWaveNorm + vec3(ripX, 0.0, ripZ));

    // 2. Beer-Lambert Coastal Depth Absorption (shallow emerald-turquoise -> deep Rust harbor slate-navy!)
    float depthT = 1.0 - exp(-max(0.0, vShoreDist) * 0.052);
    vec3 shallowCol = mix(vec3(0.05, 0.42, 0.42), vec3(0.03, 0.19, 0.22), uNightFactor * 0.78);
    vec3 deepCol    = uWaterCol * mix(vec3(0.56, 0.70, 0.82), vec3(0.32, 0.42, 0.58), uNightFactor);
    vec3 bodyCol    = mix(shallowCol, deepCol, depthT);

    // Sunlit underwater caustic shimmer in shallow seawall/pier margins
    float caustic = pow(max(0.0, 0.5 + 0.28 * r1 + 0.28 * r2 + 0.22 * r3), 2.6);
    bodyCol += vec3(0.08, 0.28, 0.25) * caustic * (1.0 - depthT) * (1.0 - uNightFactor * 0.85) * detailFade;

    // Diffuse wave shading (strong trough-to-crest contrast!)
    float ndl = max(dot(wn, uSunDir), 0.0);
    vec3 waterLit = bodyCol * (0.42 + 0.48 * uSkyMid + uSunCol * ndl * 0.62);

    // 3. Rust-Signature Backlit Emerald Subsurface Scattering (SSS) through Wave Crests!
    float sssBack = pow(clamp(dot(viewDir, normalize(-uSunDir + wn * 0.52)), 0.0, 1.0), 2.8);
    float sssTop  = max(0.0, vCrest) * (0.34 + 0.66 * sssBack);
    vec3 sssCol   = mix(vec3(0.04, 0.66, 0.54), vec3(0.18, 0.74, 0.50), 0.35) * uSunCol;
    waterLit += sssCol * sssTop * (0.95 - uNightFactor * 0.72);

    // 4. Schlick Fresnel Reflection against Analytical Sky Dome + Sun Halo
    float nv = max(dot(wn, viewDir), 0.0);
    float fresnel = clamp(0.05 + 0.95 * pow(1.0 - nv, 3.8), 0.0, 0.92);
    vec3 reflDir = reflect(-viewDir, wn);
    float rElev = max(0.0, reflDir.y);
    vec3 skyRefl = mix(uFogCol, mix(uSkyMid, uSkyTop, smoothstep(0.08, 0.65, rElev)), smoothstep(0.0, 0.30, rElev));
    float reflSun = max(dot(reflDir, uSunDir), 0.0);
    skyRefl += uSunGlowCol * pow(reflSun, 9.0) * (0.62 - uNightFactor * 0.32);

    // 5. Dual-Lobe Sun / Moon Specular Glitter Path across choppy waves!
    vec3 halfV = normalize(uSunDir + viewDir);
    float nh = max(dot(wn, halfV), 0.0);
    float specSharp = pow(nh, 140.0) * (2.30 - uNightFactor * 1.15);
    float specBroad = pow(nh, 22.0)  * (0.45 - uNightFactor * 0.20);
    vec3 glitter = uSunGlowCol * (specSharp + specBroad);

    // 6. Night & Sunset Manhattan Skyline Water Reflections (warm amber & subtle QI cyan shimmer near shore!)
    float nearCity = exp(-max(0.0, vShoreDist) * 0.015) * (0.28 + 0.72 * uNightFactor);
    float streak = pow(max(0.0, 0.5 + 0.5 * sin(p.x * 0.16 + r2 * 2.8)), 2.6)
                 * (0.55 + 0.45 * cos(p.y * 0.13 - r1 * 2.4));
    vec3 cityRefl = mix(vec3(1.0, 0.68, 0.26), vec3(0.04, 0.90, 1.0), smoothstep(0.55, 0.90, vnoise(p * 0.035)))
                  * streak * nearCity * (0.36 + 0.62 * fresnel);

    vec3 col = mix(waterLit, skyRefl, fresnel * 0.80) + glitter + cityRefl;

    // 7. Dynamic Whitecap Foam on Steep Wave Crests + Animated Shoreline / Pier Surf Foam!
    float fn1 = vnoise(p * 0.24 + vec2(uTime * 0.24, -uTime * 0.18));
    float fn2 = vnoise(p * 0.68 - vec2(uTime * 0.38,  uTime * 0.30));
    float foamNoise = fn1 * 0.60 + fn2 * 0.40;

    // Shoreline & pier piling lapping surf bands (vShoreDist 0..11m)
    float surfWave = 0.5 + 0.5 * sin(vShoreDist * 1.05 - uTime * 2.45 + foamNoise * 3.2);
    float shoreEdge = 1.0 - smoothstep(0.0, 3.4, vShoreDist);
    float shoreBand = (1.0 - smoothstep(1.4, 11.0, vShoreDist)) * smoothstep(0.36, 0.74, surfWave * 0.74 + foamNoise * 0.48);
    float shoreFoam = clamp(shoreEdge * (0.68 + 0.32 * foamNoise) + shoreBand * 0.75, 0.0, 0.96);

    // Open-ocean steep-crest whitecaps
    float crestFoam = smoothstep(0.56, 0.92, vCrest * 0.84 + foamNoise * 0.44) * detailFade * 0.72;
    float totalFoam = clamp(shoreFoam + crestFoam, 0.0, 0.94);
    vec3 foamCol = mix(vec3(0.88, 0.94, 0.97), uSunGlowCol * 0.98, 0.24 * (1.0 - uNightFactor)) * (0.40 + 0.60 * (1.0 - uNightFactor * 0.62));
    col = mix(col, foamCol, totalFoam);

    // 8. Atmospheric Horizon Fog + Filmic Highlight Rolloff (seamless blend with Sky Dome!)
    float fogF = clamp(exp(-pow(camDist * uFogDensity, 1.45)), 0.0, 1.0);
    col = mix(uFogCol, col, fogF);
    col = (col * (1.0 + col * 0.18)) / (1.0 + col * 0.28);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const oceanProg = gl.createProgram();
gl.attachShader(oceanProg, mkShader(gl.VERTEX_SHADER, OCEAN_VS_SRC));
gl.attachShader(oceanProg, mkShader(gl.FRAGMENT_SHADER, OCEAN_FS_SRC));
gl.linkProgram(oceanProg);
if (!gl.getProgramParameter(oceanProg, gl.LINK_STATUS)) console.error('Ocean program link error:', gl.getProgramInfoLog(oceanProg));
const oceanLoc = {
  aOceanXZ: gl.getAttribLocation(oceanProg, 'aOceanXZ'),
  aShoreDist: gl.getAttribLocation(oceanProg, 'aShoreDist')
};
['uVP','uCamPos','uSunDir','uSunCol','uSkyTop','uSkyMid','uFogCol','uSunGlowCol','uWaterCol','uFogDensity','uNightFactor','uTime']
  .forEach(k => oceanLoc[k] = gl.getUniformLocation(oceanProg, k));

let oceanBuf = null;
let oceanVertCount = 0;

function initRustOceanMesh(islandPolys, piers, pointInPolyFn, distSegFn) {
  // Collect all coastline segments for exact precomputed shore/pier distance!
  const segs = [];
  for (const poly of islandPolys) {
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      segs.push([a[0], a[1], b[0], b[1]]);
    }
  }
  const calcShoreDist = (x, z) => {
    let best = 999.0;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      const d = distSegFn(x, z, s[0], s[1], s[2], s[3]);
      if (d < best) best = d;
    }
    // Also factor in waterfront finger piers & Battery Park pier so surf foam hugs pilings!
    for (let i = 0; i < piers.length; i++) {
      const p = piers[i];
      const dx = x - p.x, dz = z - p.z;
      if (dx * dx + dz * dz > 2600) continue;
      const rot = p.rotY || 0, ca = Math.cos(rot), sa = Math.sin(rot);
      const lx = dx * ca - dz * sa, lz = dx * sa + dz * ca;
      const qx = Math.max(0, Math.abs(lx) - p.w * 0.5);
      const qz = Math.max(0, Math.abs(lz) - p.d * 0.5);
      const d = Math.hypot(qx, qz);
      if (d < best) best = d;
    }
    // Battery Park Main Pier (X: -46..-24, Z: 274..336)
    const bqx = Math.max(0, Math.abs(x + 35) - 11.5);
    const bqz = Math.max(0, Math.abs(z - 305) - 31.5);
    const bd = Math.hypot(bqx, bqz);
    if (bd < best) best = bd;
    return Math.min(200.0, best);
  };
  const isDeepInland = (x, z, dShore) => {
    if (dShore < 12.0) return false;
    for (let i = 0; i < islandPolys.length; i++) {
      if (pointInPolyFn(x, z, islandPolys[i])) return true;
    }
    return false;
  };

  const verts = [];
  const pushTri = (ax, az, ad, bx, bz, bd, cx, cz, cd) => {
    verts.push(ax, az, ad, bx, bz, bd, cx, cz, cd);
  };

  // 1. High-resolution inner harbor & rivers Gerstner mesh (8m grid covering Manhattan, Hudson, East River & Brooklyn!)
  const minX = -540, maxX = 560, minZ = -440, maxZ = 500, step = 8;
  const nx = Math.round((maxX - minX) / step);
  const nz = Math.round((maxZ - minZ) / step);
  const sdGrid = new Float32Array((nx + 1) * (nz + 1));
  const inGrid = new Uint8Array((nx + 1) * (nz + 1));
  for (let iz = 0; iz <= nz; iz++) {
    const z = minZ + iz * step;
    for (let ix = 0; ix <= nx; ix++) {
      const x = minX + ix * step;
      const idx = iz * (nx + 1) + ix;
      const d = calcShoreDist(x, z);
      sdGrid[idx] = d;
      inGrid[idx] = isDeepInland(x, z, d) ? 1 : 0;
    }
  }
  for (let iz = 0; iz < nz; iz++) {
    const z0 = minZ + iz * step, z1 = z0 + step;
    for (let ix = 0; ix < nx; ix++) {
      const i00 = iz * (nx + 1) + ix;
      const i10 = i00 + 1;
      const i01 = i00 + (nx + 1);
      const i11 = i01 + 1;
      // Skip quads completely buried >12m inland under Manhattan/Brooklyn/Jersey (keeps B1 Subway & B2 Sewers 100% dry!)
      if (inGrid[i00] && inGrid[i10] && inGrid[i01] && inGrid[i11]) continue;
      const x0 = minX + ix * step, x1 = x0 + step;
      pushTri(x0, z0, sdGrid[i00], x0, z1, sdGrid[i01], x1, z1, sdGrid[i11]);
      pushTri(x0, z0, sdGrid[i00], x1, z1, sdGrid[i11], x1, z0, sdGrid[i10]);
    }
  }

  // 2. Seamless outer horizon ocean apron extending cleanly out to +-1700m (8-strip outer skirt around the inner mesh)
  const addApron = (ax0, ax1, az0, az1, sx, sz) => {
    for (let iz = 0; iz < sz; iz++) {
      const za = az0 + (az1 - az0) * (iz / sz), zb = az0 + (az1 - az0) * ((iz + 1) / sz);
      for (let ix = 0; ix < sx; ix++) {
        const xa = ax0 + (ax1 - ax0) * (ix / sx), xb = ax0 + (ax1 - ax0) * ((ix + 1) / sx);
        pushTri(xa, za, 160, xa, zb, 160, xb, zb, 160);
        pushTri(xa, za, 160, xb, zb, 160, xb, za, 160);
      }
    }
  };
  const far = 1700;
  addApron(-far, far, -far, minZ, 12, 5);
  addApron(-far, far, maxZ, far,  12, 5);
  addApron(-far, minX, minZ, maxZ, 5, 8);
  addApron(maxX, far,  minZ, maxZ, 5, 8);

  if (oceanBuf) gl.deleteBuffer(oceanBuf);
  oceanBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, oceanBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  oceanVertCount = verts.length / 3;
}

function drawRustOcean(vp, camPos, preset, timeSec) {
  if (!oceanBuf || oceanVertCount <= 0) return;
  const sl = Math.hypot(...preset.sunDir) || 1;
  [loc.aPos, loc.aNorm, loc.aUV, loc.aCol, loc.aEmissive].forEach(a => { if (a >= 0) gl.disableVertexAttribArray(a); });

  gl.useProgram(oceanProg);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.bindBuffer(gl.ARRAY_BUFFER, oceanBuf);
  if (oceanLoc.aOceanXZ >= 0) {
    gl.enableVertexAttribArray(oceanLoc.aOceanXZ);
    gl.vertexAttribPointer(oceanLoc.aOceanXZ, 2, gl.FLOAT, false, 12, 0);
  }
  if (oceanLoc.aShoreDist >= 0) {
    gl.enableVertexAttribArray(oceanLoc.aShoreDist);
    gl.vertexAttribPointer(oceanLoc.aShoreDist, 1, gl.FLOAT, false, 12, 8);
  }
  gl.uniformMatrix4fv(oceanLoc.uVP, false, vp);
  gl.uniform3fv(oceanLoc.uCamPos, camPos);
  gl.uniform3f(oceanLoc.uSunDir, preset.sunDir[0] / sl, preset.sunDir[1] / sl, preset.sunDir[2] / sl);
  gl.uniform3fv(oceanLoc.uSunCol, preset.sunCol);
  gl.uniform3fv(oceanLoc.uSkyTop, preset.skyTop);
  gl.uniform3fv(oceanLoc.uSkyMid, preset.skyMid);
  gl.uniform3fv(oceanLoc.uFogCol, preset.fogCol);
  gl.uniform3fv(oceanLoc.uSunGlowCol, preset.sunGlowCol);
  gl.uniform3fv(oceanLoc.uWaterCol, preset.waterCol);
  gl.uniform1f(oceanLoc.uFogDensity, preset.fogDensity);
  gl.uniform1f(oceanLoc.uNightFactor, preset.night);
  gl.uniform1f(oceanLoc.uTime, timeSec);
  gl.drawArrays(gl.TRIANGLES, 0, oceanVertCount);
  PERF_STATS.drawCalls++;

  if (oceanLoc.aOceanXZ >= 0) gl.disableVertexAttribArray(oceanLoc.aOceanXZ);
  if (oceanLoc.aShoreDist >= 0) gl.disableVertexAttribArray(oceanLoc.aShoreDist);
  gl.useProgram(prog);
  resetMainDrawState();
}

function mat4Perspective(fovy, aspect, near, far) {
  const f = 1/Math.tan(fovy/2), nf = 1/(near-far);
  return new Float32Array([f/aspect,0,0,0, 0,f,0,0, 0,0,(far+near)*nf,-1, 0,0,(2*far*near)*nf,0]);
}
function mat4LookAt(eye, ctr, up) {
  let zx=eye[0]-ctr[0], zy=eye[1]-ctr[1], zz=eye[2]-ctr[2], l=Math.hypot(zx,zy,zz)||1; zx/=l; zy/=l; zz/=l;
  let xx=up[1]*zz-up[2]*zy, xy=up[2]*zx-up[0]*zz, xz=up[0]*zy-up[1]*zx; l=Math.hypot(xx,xy,xz)||1; xx/=l; xy/=l; xz/=l;
  let yx=zy*xz-zz*xy, yy=zz*xx-zx*xz, yz=zx*xy-zy*xx;
  return new Float32Array([xx,yx,zx,0, xy,yy,zy,0, xz,yz,zz,0, -(xx*eye[0]+xy*eye[1]+xz*eye[2]), -(yx*eye[0]+yy*eye[1]+yz*eye[2]), -(zx*eye[0]+zy*eye[1]+zz*eye[2]), 1]);
}
function mat4Mul(a, b) {
  const o = new Float32Array(16);
  for (let c=0;c<4;c++) for (let r=0;r<4;r++) o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];
  return o;
}

// =========================================================================
// 3. PROCEDURAL TEXTURES
// =========================================================================
const anisoExt = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('MOZ_EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
const maxAniso = anisoExt ? Math.min(8, gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 4) : 1;

function makeTex(c, clamp = false) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, clamp ? gl.CLAMP_TO_EDGE : gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, clamp ? gl.CLAMP_TO_EDGE : gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  if (anisoExt && maxAniso > 1) gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
  gl.generateMipmap(gl.TEXTURE_2D);
  return t;
}

function buildTextures() {
  const out = {};
  { const c=document.createElement('canvas'); c.width=4; c.height=4; c.getContext('2d').fillStyle='#fff'; c.getContext('2d').fillRect(0,0,4,4); out.solid=makeTex(c); }
  {
    const c=document.createElement('canvas'); c.width=256; c.height=256; const x=c.getContext('2d');
    x.fillStyle='#ded8cb'; x.fillRect(0,0,256,256); const rng=mulberry32(101);
    for (let r=0;r<16;r++) { for (let col=0;col<8;col++) { const s=212+Math.floor((rng()-0.5)*18); x.fillStyle=`rgb(${s},${s-5},${s-14})`; x.fillRect((col*32+(r%2)*16)%256,r*16,31,15); } x.fillStyle='rgba(72,66,56,0.22)'; x.fillRect(0,r*16,256,1.2); }
    out.marble=makeTex(c);
  }
  // High-Detail Beaux-Arts Limestone Tower Facade w/ Paired 6-over-6 Sash Windows, Keystones, Sills & Interior Depth (1024x1024)
  {
    const c=document.createElement('canvas'); c.width=1024; c.height=1024; const x=c.getContext('2d');
    x.fillStyle='#d8d1c2'; x.fillRect(0,0,1024,1024); const rng=mulberry32(202);
    // Subtle carved Indiana limestone ashlar block coursing
    for (let ry=0; ry<1024; ry+=32) {
      for (let rx=0; rx<1024; rx+=64) {
        const ox = (rx + ((ry/32)%2 ? 32 : 0)) % 1024;
        const v = 212 + Math.floor((rng()-0.5)*14);
        x.fillStyle = `rgb(${v},${v-6},${v-15})`;
        x.fillRect(ox+1, ry+1, 62, 30);
      }
      x.fillStyle = 'rgba(72,64,52,0.16)'; x.fillRect(0, ry, 1024, 1.5);
    }
    for (let fy=0; fy<4; fy++) {
      const y0 = fy * 256;
      // Sculpted floor belt-course cornice & under-cornice drop shadow
      x.fillStyle = 'rgba(42,36,28,0.34)'; x.fillRect(0, y0 + 226, 1024, 14);
      x.fillStyle = '#ece5d6'; x.fillRect(0, y0 + 210, 1024, 10);
      x.fillStyle = '#c4bba8'; x.fillRect(0, y0 + 220, 1024, 7);
      x.fillStyle = 'rgba(255,252,244,0.38)'; x.fillRect(0, y0 + 210, 1024, 3);
      for (let bx=0; bx<4; bx++) {
        const x0 = bx * 256;
        // Recessed architectural limestone pier fluting between paired bays
        x.fillStyle = 'rgba(92,84,70,0.14)'; x.fillRect(x0 + 6, y0 + 18, 12, 188);
        x.fillStyle = 'rgba(255,250,240,0.18)'; x.fillRect(x0 + 18, y0 + 18, 6, 188);
        for (const sub of [42, 134]) {
          const wx = x0 + sub, wy = y0 + 36, ww = 76, wh = 158;
          // Carved stone lintel & central trapezoidal keystone
          x.fillStyle = '#e8e0cf'; x.fillRect(wx - 7, wy - 14, ww + 14, 13);
          x.fillStyle = 'rgba(38,32,24,0.32)'; x.fillRect(wx - 6, wy - 1, ww + 12, 6);
          x.fillStyle = '#f0e9da'; x.fillRect(wx + ww/2 - 11, wy - 18, 22, 18);
          x.strokeStyle = 'rgba(80,72,58,0.35)'; x.lineWidth = 1.5; x.strokeRect(wx + ww/2 - 11, wy - 18, 22, 18);
          // Deep recessed outer window reveal & dark bronze frame
          x.fillStyle = '#36322b'; x.fillRect(wx - 4, wy, ww + 8, wh + 4);
          x.fillStyle = '#1d2228'; x.fillRect(wx, wy + 3, ww, wh - 2);
          // Interior office depth: warm amber lit / cool dusk / blinds / sky-reflective glass
          const r = rng();
          if (r < 0.17) {
            const gLit = x.createLinearGradient(wx, wy, wx, wy + wh);
            gLit.addColorStop(0, '#f3d48c'); gLit.addColorStop(0.55, '#c89242'); gLit.addColorStop(1, '#5c3c1c');
            x.fillStyle = gLit; x.fillRect(wx + 3, wy + 6, ww - 6, wh - 8);
            // Interior ceiling fixture & desk silhouette
            x.fillStyle = 'rgba(255,248,220,0.85)'; x.fillRect(wx + 16, wy + 12, ww - 32, 8);
            x.fillStyle = 'rgba(42,26,16,0.52)'; x.fillRect(wx + 10, wy + wh - 34, ww - 20, 30);
          } else if (r < 0.25) {
            const gCool = x.createLinearGradient(wx, wy, wx, wy + wh);
            gCool.addColorStop(0, '#9ebac8'); gCool.addColorStop(0.6, '#506c7c'); gCool.addColorStop(1, '#1e2c36');
            x.fillStyle = gCool; x.fillRect(wx + 3, wy + 6, ww - 6, wh - 8);
            x.fillStyle = 'rgba(220,245,255,0.65)'; x.fillRect(wx + 14, wy + 14, ww - 28, 6);
          } else {
            const gDark = x.createLinearGradient(wx, wy, wx + ww, wy + wh);
            gDark.addColorStop(0, '#364654'); gDark.addColorStop(0.45, '#1d2730'); gDark.addColorStop(1, '#131920');
            x.fillStyle = gDark; x.fillRect(wx + 3, wy + 6, ww - 6, wh - 8);
            // Crisp diagonal sky reflection streak across glass
            x.fillStyle = 'rgba(175,205,228,0.16)';
            x.beginPath(); x.moveTo(wx + 4, wy + 52); x.lineTo(wx + 44, wy + 6); x.lineTo(wx + 66, wy + 6); x.lineTo(wx + 4, wy + 80); x.closePath(); x.fill();
          }
          // Venetian blinds on ~38% of windows (partial drop)
          if (rng() < 0.38) {
            const drop = 24 + Math.floor(rng() * 58);
            x.fillStyle = 'rgba(218,210,194,0.42)'; x.fillRect(wx + 3, wy + 6, ww - 6, drop);
            x.fillStyle = 'rgba(38,34,28,0.45)';
            for (let sy = wy + 10; sy < wy + 6 + drop; sy += 7) x.fillRect(wx + 3, sy, ww - 6, 2);
          }
          // Top recessed interior shadow under lintel
          const gSh = x.createLinearGradient(0, wy + 3, 0, wy + 26);
          gSh.addColorStop(0, 'rgba(8,10,12,0.65)'); gSh.addColorStop(1, 'rgba(8,10,12,0)');
          x.fillStyle = gSh; x.fillRect(wx + 3, wy + 3, ww - 6, 23);
          // Double-hung bronze window sash & fine 6-over-6 muntin bars
          x.strokeStyle = '#5a5244'; x.lineWidth = 4; x.strokeRect(wx + 2, wy + 4, ww - 4, wh - 6);
          x.fillStyle = '#4e473b'; x.fillRect(wx + 2, wy + Math.floor(wh * 0.48), ww - 4, 6); // Meeting rail
          x.fillStyle = 'rgba(220,210,190,0.28)'; x.fillRect(wx + 2, wy + Math.floor(wh * 0.48), ww - 4, 1.5);
          x.fillStyle = '#4a4338';
          x.fillRect(wx + Math.floor(ww * 0.34), wy + 4, 3, wh - 6);
          x.fillRect(wx + Math.floor(ww * 0.66), wy + 4, 3, wh - 6);
          x.fillRect(wx + 2, wy + Math.floor(wh * 0.24), ww - 4, 2.5);
          x.fillRect(wx + 2, wy + Math.floor(wh * 0.74), ww - 4, 2.5);
          // Protruding carved stone windowsill + under-sill weather streak shadow
          x.fillStyle = '#efe8d8'; x.fillRect(wx - 7, wy + wh, ww + 14, 9);
          x.fillStyle = 'rgba(42,36,28,0.42)'; x.fillRect(wx - 6, wy + wh + 9, ww + 12, 7);
        }
      }
    }
    out.towerWin=makeTex(c);
  }
  // Monumental NYSE & Pre-War Lobby Bronze-Mullioned Curtain Glazing (512x512)
  {
    const c=document.createElement('canvas'); c.width=512; c.height=512; const x=c.getContext('2d');
    const bg=x.createLinearGradient(0,0,0,512);
    bg.addColorStop(0,'#202d38'); bg.addColorStop(0.5,'#172028'); bg.addColorStop(1,'#251e16');
    x.fillStyle=bg; x.fillRect(0,0,512,512);
    // Warm interior chandelier shimmer behind lower panes & diagonal sky sheen
    const warm=x.createRadialGradient(256,340,20,256,340,240);
    warm.addColorStop(0,'rgba(235,186,98,0.34)'); warm.addColorStop(1,'rgba(235,186,98,0)');
    x.fillStyle=warm; x.fillRect(0,0,512,512);
    x.fillStyle='rgba(175,210,235,0.14)';
    x.beginPath(); x.moveTo(0,180); x.lineTo(220,0); x.lineTo(310,0); x.lineTo(0,270); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(180,512); x.lineTo(512,210); x.lineTo(512,285); x.lineTo(265,512); x.closePath(); x.fill();
    // Fine steel muntins & heavy cast-bronze pilasters
    for (let y=0; y<512; y+=64) {
      x.fillStyle='#4a443a'; x.fillRect(0, y, 512, 6);
      x.fillStyle='rgba(220,205,170,0.22)'; x.fillRect(0, y, 512, 1.5);
    }
    for (let i=0; i<=5; i++) {
      const px = Math.round(i * 102.4);
      x.fillStyle='#3c362c'; x.fillRect(px - 7, 0, 14, 512);
      x.fillStyle='#786d58'; x.fillRect(px - 4, 0, 8, 512);
      x.fillStyle='rgba(235,220,185,0.24)'; x.fillRect(px - 4, 0, 2, 512);
      if (i < 5) { x.fillStyle='#3e3932'; x.fillRect(px + 49, 0, 4, 512); }
    }
    out.porticoGlass=makeTex(c);
  }
  {
    const c=document.createElement('canvas'); c.width=512; c.height=256; const x=c.getContext('2d');
    x.fillStyle='#b9ab8f'; x.fillRect(0,0,512,256);
    x.beginPath(); x.moveTo(22,224); x.lineTo(256,28); x.lineTo(490,224); x.closePath(); x.fillStyle='#786b54'; x.fill(); x.lineWidth=10; x.strokeStyle='#d8cfb8'; x.stroke();
    [[256,128,22,92],[214,152,18,68],[298,152,18,68],[174,170,17,50],[338,170,17,50],[134,184,16,36],[378,184,16,36],[92,198,18,22],[420,198,18,22]].forEach(([fx,fy,fw,fh]) => {
      x.fillStyle='rgba(42,35,26,0.55)'; x.fillRect(fx-fw/2+4,fy,fw,fh); x.fillStyle='#cfc3a7'; x.fillRect(fx-fw/2,fy,fw,fh); x.beginPath(); x.arc(fx,fy-7,fw*0.42,0,Math.PI*2); x.fill();
    });
    x.fillStyle='#dfd7c3'; x.fillRect(0,224,512,32); for (let dx=4;dx<512;dx+=12) { x.fillStyle='#6c6251'; x.fillRect(dx,232,5,10); }
    out.pediment=makeTex(c, true);
  }
  {
    const c=document.createElement('canvas'); c.width=256; c.height=256; const x=c.getContext('2d');
    x.fillStyle='#4e7d63'; x.fillRect(0,0,256,256);
    for (let i=0;i<256;i+=16) { x.fillStyle='rgba(28,50,38,0.35)'; x.fillRect(i,0,2,256); x.fillStyle='rgba(130,185,155,0.2)'; x.fillRect(i+2,0,2,256); }
    out.copper=makeTex(c);
  }
  {
    const c=document.createElement('canvas'); c.width=256; c.height=256; const x=c.getContext('2d');
    for (let r=0;r<8;r++) for (let col=0;col<8;col++) { x.fillStyle=(r+col)%2===0?'#cfc5b2':'#9c927f'; x.fillRect(col*32,r*32,32,32); x.strokeStyle='rgba(45,40,32,0.25)'; x.strokeRect(col*32,r*32,32,32); }
    out.floorTile=makeTex(c);
  }
  // High-Detail Historic NYC Subway White Ceramic Brick & Mosaic Tile Wall (512x512)
  {
    const c=document.createElement('canvas'); c.width=512; c.height=512; const x=c.getContext('2d');
    x.fillStyle='#cfd4cd'; x.fillRect(0,0,512,512);
    const rng=mulberry32(616);
    // Individual glossy beveled ceramic subway tiles with subtle shade variation
    for (let y=0;y<512;y+=24) {
      for (let px=0;px<512;px+=56) {
        const ox = (px + ((y/24)%2 ? 28 : 0)) % 512;
        const v = 200 + Math.floor((rng()-0.5)*16);
        x.fillStyle=`rgb(${v},${v+3},${v-2})`;
        x.fillRect(ox+1, y+1, 54, 22);
        x.fillStyle='rgba(255,255,255,0.18)'; x.fillRect(ox+2, y+2, 52, 3);
      }
      x.fillStyle='rgba(44,48,46,0.28)'; x.fillRect(0,y,512,2);
    }
    // Historic NYC IRT Emerald-Green & Gold Terra-Cotta Mosaic Name Frieze
    x.fillStyle='#165232'; x.fillRect(0,118,512,68);
    x.fillStyle='#d4b252'; x.fillRect(0,112,512,6); x.fillRect(0,186,512,6);
    x.fillStyle='#0d3822'; x.fillRect(0,124,512,56);
    // Decorative mosaic geometric diamonds flanking "WALL ST"
    for (let dx=20; dx<512; dx+=64) {
      x.fillStyle='#e2c76e';
      x.fillRect(dx, 128, 6, 6); x.fillRect(dx, 170, 6, 6);
    }
    x.fillStyle='#f6f3ea'; x.font='900 32px sans-serif'; x.textAlign='center'; x.textBaseline='middle';
    x.fillText('WALL ST  •  4  5', 256, 152);
    // Realistic lower concrete splash-zone grime & upper tunnel soot
    const gBot=x.createLinearGradient(0,350,0,512); gBot.addColorStop(0,'rgba(24,22,20,0)'); gBot.addColorStop(1,'rgba(22,20,18,0.58)');
    x.fillStyle=gBot; x.fillRect(0,350,512,162);
    const gTop=x.createLinearGradient(0,0,0,70); gTop.addColorStop(0,'rgba(18,20,22,0.38)'); gTop.addColorStop(1,'rgba(18,20,22,0)');
    x.fillStyle=gTop; x.fillRect(0,0,512,70);
    out.subwayTile=makeTex(c);
  }
  // High-Detail Lower Manhattan Art-Deco & Pre-War Skyscraper Facade (1024x1024: recessed mullions, sills, lintels, blinds, reflections & office interiors)
  {
    const c=document.createElement('canvas'); c.width=1024; c.height=1024; const x=c.getContext('2d');
    x.fillStyle='#6e6c67'; x.fillRect(0,0,1024,1024); const rng=mulberry32(404);
    // Subtle carved masonry ashlar courses across stone piers & spandrels
    for (let ry=0; ry<1024; ry+=16) {
      for (let rx=0; rx<1024; rx+=32) {
        const ox = (rx + ((ry/16)%2 ? 16 : 0)) % 1024;
        const v = 104 + Math.floor((rng()-0.5)*14);
        x.fillStyle = `rgb(${v+3},${v+1},${v-3})`;
        x.fillRect(ox+1, ry+1, 30, 14);
      }
      x.fillStyle = 'rgba(22,20,18,0.14)'; x.fillRect(0, ry, 1024, 1);
    }
    // 8x8 skyscraper bay grid (128x128 px per office window bay!)
    for (let row=0; row<8; row++) {
      const y0 = row * 128;
      // Continuous horizontal spandrel floor ledge w/ top bevel highlight & drop shadow
      x.fillStyle = '#848078'; x.fillRect(0, y0, 1024, 8);
      x.fillStyle = 'rgba(245,240,228,0.22)'; x.fillRect(0, y0, 1024, 2);
      x.fillStyle = 'rgba(18,20,22,0.44)'; x.fillRect(0, y0 + 8, 1024, 6);
      // Recessed vertical architectural pier ribs between columns
      for (let col=0; col<8; col++) {
        const x0 = col * 128;
        x.fillStyle = 'rgba(28,26,24,0.18)'; x.fillRect(x0 + 2, y0 + 14, 7, 114);
        x.fillStyle = 'rgba(240,234,222,0.14)'; x.fillRect(x0 + 9, y0 + 14, 4, 114);

        const wx = x0 + 22, wy = y0 + 22, ww = 84, wh = 84;
        // Protruding carved stone lintel above window
        x.fillStyle = '#8b867d'; x.fillRect(wx - 5, wy - 7, ww + 10, 7);
        x.fillStyle = 'rgba(245,240,230,0.24)'; x.fillRect(wx - 5, wy - 7, ww + 10, 2);
        // Deep recessed dark-iron window opening & jamb shadow
        x.fillStyle = '#202327'; x.fillRect(wx - 3, wy, ww + 6, wh + 3);
        x.fillStyle = '#12161b'; x.fillRect(wx, wy + 2, ww, wh - 2);

        // Rich multi-state window glass & interior depth
        const r = rng();
        if (r < 0.16) {
          // Warm lit golden office interior w/ ceiling light strip & desk silhouette
          const gLit = x.createLinearGradient(wx, wy, wx, wy + wh);
          gLit.addColorStop(0, '#f4d58a'); gLit.addColorStop(0.55, '#c69346'); gLit.addColorStop(1, '#583b1e');
          x.fillStyle = gLit; x.fillRect(wx + 3, wy + 4, ww - 6, wh - 6);
          x.fillStyle = 'rgba(255,250,224,0.88)'; x.fillRect(wx + 14, wy + 9, ww - 28, 6);
          x.fillStyle = 'rgba(34,22,14,0.52)'; x.fillRect(wx + 8, wy + wh - 22, ww - 16, 18);
          if (rng() < 0.5) { x.fillStyle = 'rgba(255,232,165,0.65)'; x.fillRect(wx + 18, wy + wh - 30, 14, 10); }
        } else if (r < 0.25) {
          // Cool fluorescent quant office w/ twin monitor glow pixels
          const gCool = x.createLinearGradient(wx, wy, wx, wy + wh);
          gCool.addColorStop(0, '#8db0c4'); gCool.addColorStop(0.6, '#405b6d'); gCool.addColorStop(1, '#1a2732');
          x.fillStyle = gCool; x.fillRect(wx + 3, wy + 4, ww - 6, wh - 6);
          x.fillStyle = 'rgba(218,244,255,0.72)'; x.fillRect(wx + 16, wy + 9, ww - 32, 5);
          x.fillStyle = 'rgba(40,210,230,0.48)'; x.fillRect(wx + 22, wy + wh - 26, 16, 10);
          x.fillStyle = 'rgba(80,220,160,0.40)'; x.fillRect(wx + 44, wy + wh - 26, 16, 10);
        } else if (r < 0.42) {
          // Deep shadowed dark office glass w/ crisp sky gradient reflection
          const gD = x.createLinearGradient(wx, wy, wx + ww, wy + wh);
          gD.addColorStop(0, '#2a3742'); gD.addColorStop(0.5, '#182028'); gD.addColorStop(1, '#10151b');
          x.fillStyle = gD; x.fillRect(wx + 3, wy + 4, ww - 6, wh - 6);
        } else {
          // Reflective steel-blue Manhattan glass pane catching horizon & neighboring tower light
          const gR = x.createLinearGradient(wx, wy, wx, wy + wh);
          gR.addColorStop(0, '#4d6170'); gR.addColorStop(0.48, '#2d3c47'); gR.addColorStop(1, '#1d262e');
          x.fillStyle = gR; x.fillRect(wx + 3, wy + 4, ww - 6, wh - 6);
        }

        // Angled diagonal glass specular reflection streak
        x.fillStyle = 'rgba(195,220,240,0.13)';
        x.beginPath(); x.moveTo(wx + 3, wy + 42); x.lineTo(wx + 40, wy + 4); x.lineTo(wx + 58, wy + 4); x.lineTo(wx + 3, wy + 60); x.closePath(); x.fill();

        // Realistic interior venetian blinds or side drapes on ~44% of windows
        const bRoll = rng();
        if (bRoll < 0.34) {
          const drop = 18 + Math.floor(rng() * 38);
          x.fillStyle = 'rgba(208,200,184,0.38)'; x.fillRect(wx + 3, wy + 4, ww - 6, drop);
          x.fillStyle = 'rgba(26,24,22,0.44)';
          for (let sy = wy + 8; sy < wy + 4 + drop; sy += 6) x.fillRect(wx + 3, sy, ww - 6, 1.6);
        } else if (bRoll < 0.44) {
          // Soft dark side curtains framing left & right edges
          x.fillStyle = 'rgba(34,28,26,0.52)';
          x.fillRect(wx + 3, wy + 4, 13, wh - 6);
          x.fillRect(wx + ww - 16, wy + 4, 13, wh - 6);
        }

        // Deep top-reveal shadow cast by the stone lintel
        const gTop = x.createLinearGradient(0, wy + 2, 0, wy + 20);
        gTop.addColorStop(0, 'rgba(6,8,10,0.68)'); gTop.addColorStop(1, 'rgba(6,8,10,0)');
        x.fillStyle = gTop; x.fillRect(wx + 3, wy + 2, ww - 6, 18);

        // Crisp dark-bronze outer sash, horizontal meeting rail & vertical center mullion
        x.strokeStyle = '#3b3935'; x.lineWidth = 3.5; x.strokeRect(wx + 1.5, wy + 3, ww - 3, wh - 4);
        x.fillStyle = '#3b3935';
        x.fillRect(wx + 2, wy + Math.floor(wh * 0.48), ww - 4, 5); // Horizontal sash bar
        x.fillRect(wx + Math.floor(ww * 0.5) - 2, wy + 3, 4, wh - 4); // Vertical center mullion
        x.fillStyle = 'rgba(220,214,200,0.22)';
        x.fillRect(wx + 2, wy + Math.floor(wh * 0.48), ww - 4, 1.5); // Specular catch on sash

        // Protruding carved stone windowsill + subtle under-sill shadow & rain-weathering streak
        x.fillStyle = '#928c82'; x.fillRect(wx - 6, wy + wh, ww + 12, 8);
        x.fillStyle = 'rgba(248,242,230,0.26)'; x.fillRect(wx - 6, wy + wh, ww + 12, 2);
        x.fillStyle = 'rgba(18,18,20,0.44)'; x.fillRect(wx - 5, wy + wh + 8, ww + 10, 6);
      }
    }
    out.skyscraper=makeTex(c);
  }
  // High-Detail Manhattan Asphalt Roadway (512x512: tire wear, double-yellow center, dashed lane lines, gutters & manhole)
  {
    const c=document.createElement('canvas'); c.width=512; c.height=512; const x=c.getContext('2d');
    x.fillStyle='#2a2d31'; x.fillRect(0,0,512,512); const rng=mulberry32(505);
    // Subtle gutter darkening near curb edges
    const gL=x.createLinearGradient(0,0,56,0); gL.addColorStop(0,'rgba(12,14,16,0.52)'); gL.addColorStop(1,'rgba(12,14,16,0)');
    x.fillStyle=gL; x.fillRect(0,0,56,512);
    const gR=x.createLinearGradient(456,0,512,0); gR.addColorStop(0,'rgba(12,14,16,0)'); gR.addColorStop(1,'rgba(12,14,16,0.52)');
    x.fillStyle=gR; x.fillRect(456,0,56,512);
    // Subtle dark tire-wear tracks in each driving lane
    x.fillStyle='rgba(16,18,20,0.22)';
    for (const tx of [105, 168, 344, 407]) x.fillRect(tx-14, 0, 28, 512);
    // Asphalt mineral speckle & subtle tar seam cracks
    for (let i=0;i<1400;i++) {
      const v=32+Math.floor(rng()*32);
      x.fillStyle=`rgb(${v},${v},${v+3})`;
      x.fillRect(rng()*512, rng()*512, 2 + (rng()<0.25?2:0), 2 + (rng()<0.25?2:0));
    }
    x.strokeStyle='rgba(14,16,18,0.45)'; x.lineWidth=1.5;
    for (let k=0;k<6;k++) {
      let sx=rng()*512, sy=rng()*512;
      x.beginPath(); x.moveTo(sx,sy);
      for (let s=0;s<4;s++) { sx+=(rng()-0.5)*36; sy+=(rng()-0.5)*42; x.lineTo(sx,sy); }
      x.stroke();
    }
    // ConEd cast-iron Manhattan manhole cover
    x.beginPath(); x.arc(185, 310, 14, 0, Math.PI*2); x.fillStyle='#3c4046'; x.fill();
    x.lineWidth=2; x.strokeStyle='#191c20'; x.stroke();
    // Crisp white edge lines & dashed inner lane dividers
    x.fillStyle='rgba(232,230,222,0.52)';
    x.fillRect(26, 0, 4, 512); x.fillRect(482, 0, 4, 512);
    x.fillStyle='rgba(232,230,222,0.45)';
    for (let dy=12; dy<512; dy+=64) { x.fillRect(136, dy, 4, 30); x.fillRect(372, dy, 4, 30); }
    // Iconic NYC double-yellow centerline
    x.fillStyle='rgba(222,178,54,0.82)';
    x.fillRect(248, 0, 5, 512); x.fillRect(259, 0, 5, 512);
    out.asphalt=makeTex(c);
  }
  // QuantInvests.com Official Brand Billboard (1024x512 — #070B14 Void + #00F2FE Electric Cyan + #D4AF37 Gold)
  {
    const c=document.createElement('canvas'); c.width=1024; c.height=512; const x=c.getContext('2d');
    const bg=x.createLinearGradient(0,0,0,512);
    bg.addColorStop(0,'#060b16'); bg.addColorStop(0.55,'#091426'); bg.addColorStop(1,'#050912');
    x.fillStyle=bg; x.fillRect(0,0,1024,512);
    x.strokeStyle='rgba(0,242,254,0.10)'; x.lineWidth=1.5;
    for (let gx=0;gx<1024;gx+=48) { x.beginPath(); x.moveTo(gx,0); x.lineTo(gx,512); x.stroke(); }
    for (let gy=0;gy<512;gy+=48) { x.beginPath(); x.moveTo(0,gy); x.lineTo(1024,gy); x.stroke(); }
    // Subtle background candlestick bars along bottom third
    const bars=[64,92,80,126,154,136,188,214,176,246,272,304];
    bars.forEach((h,i)=>{ x.fillStyle=i%4===2?'rgba(255,23,68,0.22)':'rgba(0,230,118,0.18)'; x.fillRect(68+i*76,472-h,38,h); });
    // Crisp double neon-cyan & gold-violet perimeter frame
    x.strokeStyle='#00f2fe'; x.lineWidth=9; x.strokeRect(18,18,988,476);
    x.strokeStyle='rgba(212,175,55,0.65)'; x.lineWidth=3; x.strokeRect(32,32,960,448);
    // Corner accent brackets
    x.fillStyle='#d4af37';
    for (const [bx,by] of [[32,32],[976,32],[32,464],[976,464]]) x.fillRect(bx,by,16,16);
    // Main Brand Title with generous left/right margin & maxWidth guard (zero cut-off!)
    x.textAlign='center'; x.textBaseline='middle';
    x.shadowColor='rgba(0,242,254,0.45)'; x.shadowBlur=18;
    x.fillStyle='#00f2fe'; x.font='900 78px sans-serif';
    x.fillText('QUANTINVESTS.COM', 512, 188, 860);
    x.shadowBlur=0;
    // Gold divider rule
    x.fillStyle='#d4af37'; x.fillRect(192, 250, 640, 4);
    // Official Brand Slogan
    x.fillStyle='#f8fafc'; x.font='800 38px sans-serif';
    x.fillText('WHERE THE QUANT INVESTS FOR YOU', 512, 316, 860);
    // Subtle tactical footer
    x.fillStyle='#d4af37'; x.font='700 22px monospace';
    x.fillText('WALL STREET HQ  •  AUTONOMOUS AI TRADING', 512, 398, 840);
    out.qiBrand=makeTex(c, true);
  }
  // QuantInvests Multi-Monitor Workstation Telemetry Texture (#070B14 + #00F2FE + #00E676 + #D4AF37)
  {
    const c=document.createElement('canvas'); c.width=256; c.height=256; const x=c.getContext('2d');
    x.fillStyle='#070b14'; x.fillRect(0,0,256,256);
    x.strokeStyle='rgba(0,242,254,0.28)'; x.strokeRect(4,4,248,248);
    x.fillStyle='#00f2fe'; x.font='800 15px monospace'; x.fillText('QUANTINVESTS // CORE', 14, 26);
    for (let i=0;i<14;i++) {
      const up = (i*7+3)%3 !== 0;
      const bh = 18 + ((i*29)%54), by = 135 - bh + Math.sin(i*0.6)*22;
      x.fillStyle = up ? '#00e676' : '#ff1744';
      x.fillRect(16 + i*16, by, 10, bh);
    }
    x.strokeStyle='#d4af37'; x.lineWidth=2; x.beginPath();
    for (let i=0;i<15;i++) { const px=16+i*16, py=198+Math.sin(i*0.7)*22; if(i===0)x.moveTo(px,py); else x.lineTo(px,py); }
    x.stroke();
    out.qiScreen=makeTex(c, true);
  }
  // QuantInvests HQ Towering Cyan & Violet Holographic Candlestick/Bar Telemetry Wall (512x512 — matches Ref #1 & #2!)
  {
    const c=document.createElement('canvas'); c.width=512; c.height=512; const x=c.getContext('2d');
    const bg=x.createLinearGradient(0,0,0,512); bg.addColorStop(0,'#04101f'); bg.addColorStop(0.55,'#071b30'); bg.addColorStop(1,'#050a16');
    x.fillStyle=bg; x.fillRect(0,0,512,512);
    // Fine holographic coordinate grid
    x.strokeStyle='rgba(0,242,254,0.13)'; x.lineWidth=1;
    for (let g=0;g<512;g+=32) {
      x.beginPath(); x.moveTo(g,0); x.lineTo(g,512); x.stroke();
      x.beginPath(); x.moveTo(0,g); x.lineTo(512,g); x.stroke();
    }
    // Luminous vertical volume / momentum spectrum bars
    for (let i=0;i<24;i++) {
      const h = 80 + Math.round(Math.abs(Math.sin(i*0.42 + 0.6)) * 220 + (i * 5));
      const gr = x.createLinearGradient(0, 480 - h, 0, 480);
      gr.addColorStop(0, i % 5 === 0 ? 'rgba(168,85,247,0.92)' : 'rgba(0,242,254,0.92)');
      gr.addColorStop(1, 'rgba(0,110,190,0.08)');
      x.fillStyle = gr;
      x.fillRect(16 + i * 20, 480 - h, 13, h);
    }
    // Rising glowing candlestick series + dual cyan/amber moving-average ribbons
    for (let i=0;i<18;i++) {
      const cx = 26 + i * 26, base = 330 - i * 9 + Math.sin(i * 0.7) * 38;
      const up = (i * 5 + 1) % 3 !== 0;
      const bh = 22 + ((i * 19) % 44);
      x.strokeStyle = up ? '#00f2fe' : '#ff4d6d'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(cx, base - bh - 16); x.lineTo(cx, base + 14); x.stroke();
      x.fillStyle = up ? '#00e676' : '#ff2e63';
      x.fillRect(cx - 6, base - bh, 12, bh);
    }
    x.strokeStyle='#00f2fe'; x.lineWidth=4; x.beginPath();
    for (let i=0;i<20;i++) { const px=14+i*25, py=310-i*8+Math.sin(i*0.55)*34; if(i===0)x.moveTo(px,py); else x.lineTo(px,py); }
    x.stroke();
    x.strokeStyle='#f5c841'; x.lineWidth=2.5; x.beginPath();
    for (let i=0;i<20;i++) { const px=14+i*25, py=350-i*7+Math.cos(i*0.45)*26; if(i===0)x.moveTo(px,py); else x.lineTo(px,py); }
    x.stroke();
    // Header bar + glowing border
    x.fillStyle='rgba(4,12,24,0.84)'; x.fillRect(0,0,512,48);
    x.fillStyle='#00f2fe'; x.font='900 22px monospace'; x.fillText('QUANTINVESTS // ALPHA FLOW', 18, 32);
    x.fillStyle='#00e676'; x.font='800 18px monospace'; x.fillText('+2.84% LIVE', 376, 32);
    x.strokeStyle='#00f2fe'; x.lineWidth=4; x.strokeRect(2,2,508,508);
    out.qiHoloChart=makeTex(c, true);
  }
  // QuantInvests HQ Stacked Warm Amber LED Quote Matrix + Cyan Order-Book Wall (512x512 — matches Ref #1 right wall!)
  {
    const c=document.createElement('canvas'); c.width=512; c.height=512; const x=c.getContext('2d');
    x.fillStyle='#060911'; x.fillRect(0,0,512,512);
    // Top Half: Warm Amber/Gold Institutional LED Quote Matrix Panels
    x.fillStyle='#0d0a06'; x.fillRect(10,12,492,232);
    x.strokeStyle='#f59e0b'; x.lineWidth=3; x.strokeRect(10,12,492,232);
    x.fillStyle='#fbbf24'; x.font='900 18px monospace'; x.fillText('GLOBAL EQUITIES & MACRO TAPE  •  NYC / LDN / TYO', 22, 38);
    const quotes = [
      ['NVDA', '142.85', '+4.22%', '48.2M'],
      ['SPX ', '5984.4', '+1.14%', '1.84B'],
      ['QQQ ', '524.60', '+1.86%', '62.9M'],
      ['MSFT', '456.12', '+1.48%', '24.1M'],
      ['BTC ', '96,420', '+3.45%', '31.7B'],
      ['VIX ', '13.88 ', '-4.90%', 'LOW  ']
    ];
    quotes.forEach((q, i) => {
      const ry = 68 + i * 29;
      x.fillStyle = i % 2 ? 'rgba(245,158,11,0.08)' : 'rgba(245,158,11,0.03)';
      x.fillRect(16, ry - 18, 480, 24);
      x.fillStyle = '#fde68a'; x.font='900 19px monospace'; x.fillText(q[0], 26, ry);
      x.fillStyle = '#fbbf24'; x.fillText(q[1], 130, ry);
      x.fillStyle = q[2].startsWith('+') ? '#4ade80' : '#fb7185'; x.fillText(q[2], 266, ry);
      x.fillStyle = '#f59e0b'; x.fillText(q[3], 396, ry);
    });
    // Bottom Half: Cool Electric Cyan Order-Book Depth & AI Signal Heatmap
    x.fillStyle='#05111e'; x.fillRect(10,260,492,240);
    x.strokeStyle='#00f2fe'; x.lineWidth=3; x.strokeRect(10,260,492,240);
    x.fillStyle='#00f2fe'; x.font='900 17px monospace'; x.fillText('QUANTINVESTS ORDER BOOK // AI EXECUTION ENGINE', 22, 286);
    for (let r=0;r<7;r++) {
      const y = 304 + r * 26;
      const bw = 70 + ((r * 37 + 45) % 145);
      const aw = 65 + ((r * 53 + 30) % 140);
      x.fillStyle='rgba(0,230,118,0.34)'; x.fillRect(240 - bw, y, bw, 18);
      x.fillStyle='rgba(0,242,254,0.36)'; x.fillRect(268, y, aw, 18);
      x.fillStyle='#e2e8f0'; x.font='700 13px monospace';
      x.fillText(`BID ${(142.8 - r*0.05).toFixed(2)}`, 24, y + 14);
      x.fillText(`ASK ${(142.85 + r*0.05).toFixed(2)}`, 392, y + 14);
    }
    out.qiAmberBoard=makeTex(c, true);
  }
  // High-Detail Modern Wall Street Obsidian Curtain-Wall Glass & Electric Cyan Data-Fins Facade (512x512)
  {
    const c=document.createElement('canvas'); c.width=512; c.height=512; const x=c.getContext('2d');
    x.fillStyle='#0a111d'; x.fillRect(0,0,512,512); const rng=mulberry32(707);
    for (let row=0; row<8; row++) {
      const y = row * 64;
      // Metallic floor spandrel beam + highlight lip
      x.fillStyle='#060a12'; x.fillRect(0, y, 512, 12);
      x.fillStyle='#1f2c3d'; x.fillRect(0, y + 2, 512, 4);
      x.fillStyle='rgba(120,175,210,0.22)'; x.fillRect(0, y + 2, 512, 1.5);
      for (let col=0; col<8; col++) {
        const px = col * 64 + 5, py = y + 14, pw = 54, ph = 46;
        const r = rng();
        if (r < 0.14) {
          const gc = x.createLinearGradient(px, py, px, py + ph);
          gc.addColorStop(0, '#00e5f2'); gc.addColorStop(0.55, '#0b5c78'); gc.addColorStop(1, '#081e30');
          x.fillStyle = gc; x.fillRect(px, py, pw, ph);
          x.fillStyle = 'rgba(200,252,255,0.75)'; x.fillRect(px + 8, py + 4, pw - 16, 4);
        } else if (r < 0.24) {
          const gw = x.createLinearGradient(px, py, px, py + ph);
          gw.addColorStop(0, '#e8c47a'); gw.addColorStop(0.55, '#6e522c'); gw.addColorStop(1, '#1a181c');
          x.fillStyle = gw; x.fillRect(px, py, pw, ph);
          x.fillStyle = 'rgba(255,245,210,0.75)'; x.fillRect(px + 10, py + 4, pw - 20, 3);
        } else {
          const gd = x.createLinearGradient(px, py, px + pw, py + ph);
          gd.addColorStop(0, '#22364d'); gd.addColorStop(0.5, '#132032'); gd.addColorStop(1, '#0c1422');
          x.fillStyle = gd; x.fillRect(px, py, pw, ph);
          // Subtle recessed office ceiling strip & diagonal glass specular sheen
          x.fillStyle = 'rgba(120,175,210,0.16)'; x.fillRect(px + 8, py + 6, pw - 16, 3);
          x.fillStyle = 'rgba(165,215,245,0.14)';
          x.beginPath(); x.moveTo(px, py + 24); x.lineTo(px + 26, py); x.lineTo(px + 38, py); x.lineTo(px, py + 36); x.closePath(); x.fill();
        }
        // Thin anodized aluminum vertical glass sub-mullion
        x.fillStyle = 'rgba(8,14,22,0.75)'; x.fillRect(px + Math.floor(pw * 0.5) - 1, py, 2.5, ph);
        x.strokeStyle = '#182433'; x.lineWidth = 2; x.strokeRect(px, py, pw, ph);
      }
    }
    x.fillStyle='rgba(0,242,254,0.48)'; x.fillRect(0,0,6,512); x.fillRect(506,0,6,512);
    out.qiGlass=makeTex(c);
  }
  // Giant Interactive HQ Cinema Wall Screen Texture: QuantInvests Pipeline Map (1024x512)
  {
    const c=document.createElement('canvas'); c.width=1024; c.height=512; const x=c.getContext('2d');
    x.fillStyle='#070b14'; x.fillRect(0,0,1024,512);
    // Subtle cyan tactical grid
    x.strokeStyle='rgba(0,242,254,0.08)'; x.lineWidth=1;
    for (let gx=0;gx<1024;gx+=32) { x.beginPath(); x.moveTo(gx,0); x.lineTo(gx,512); x.stroke(); }
    for (let gy=0;gy<512;gy+=32) { x.beginPath(); x.moveTo(0,gy); x.lineTo(1024,gy); x.stroke(); }
    // Top Command Header Bar
    x.fillStyle='#0f131e'; x.fillRect(16,14,992,58);
    x.strokeStyle='rgba(0,242,254,0.45)'; x.lineWidth=2; x.strokeRect(16,14,992,58);
    x.fillStyle='#00f2fe'; x.font='900 22px sans-serif'; x.textAlign='left'; x.textBaseline='middle';
    x.fillText('QUANTINVESTS.COM  //  PIPELINE MAP', 34, 43);
    // 3-way pill indicator on top-right
    const pills = [['2D STUDIO FLOW', 560, '#00f2fe', '#070b14'], ['3D BRAIN SPACE', 725, '#a855f7', '#fff'], ['SAFETY NET HUD', 885, '#00e676', '#070b14']];
    pills.forEach(([lbl, px, bg, fg]) => {
      x.fillStyle=bg; x.fillRect(px, 27, 148, 32);
      x.fillStyle=fg; x.font='800 13px monospace'; x.textAlign='center'; x.fillText(lbl, px+74, 43);
    });
    // 5 Stage Lane Headers
    const stages = [
      ['1. INGESTION', '#38bdf8', 36], ['2. HUB AGG', '#00e676', 228],
      ['3. FRICTION', '#a855f7', 420], ['4. DECISION', '#f59e0b', 612], ['5. GOVERNANCE', '#ff1744', 804]
    ];
    stages.forEach(([lbl, col, sx]) => {
      x.fillStyle='#0f131e'; x.fillRect(sx, 86, 178, 28);
      x.fillStyle=col; x.fillRect(sx, 86, 178, 3);
      x.font='800 12px monospace'; x.textAlign='center'; x.fillText(lbl, sx+89, 102);
    });
    // Animated-style arched Bezier conduits between stage nodes
    const colsX = [125, 317, 509, 701, 893];
    const rowsY = [[170, 265, 360], [190, 325], [175, 270, 365], [205, 330], [265]];
    const nodeCols = ['#38bdf8', '#00e676', '#a855f7', '#d4af37', '#ff1744'];
    for (let s=0; s<4; s++) {
      rowsY[s].forEach(y1 => rowsY[s+1].forEach(y2 => {
        x.strokeStyle = s===3 ? 'rgba(212,175,55,0.45)' : 'rgba(0,242,254,0.34)';
        x.lineWidth = 2.5; x.beginPath(); x.moveTo(colsX[s]+52, y1);
        x.bezierCurveTo(colsX[s]+110, y1, colsX[s+1]-110, y2, colsX[s+1]-52, y2); x.stroke();
      }));
    }
    // Frosted Node Cards
    const labels = [
      ['FEED-A1', 'FEED-B2', 'FEED-C3'], ['HUB-CORE', 'HUB-GRID'],
      ['PRESSURE', 'FRICTION', 'ENTROPY'], ['OVERCLOCK', 'WARDEN'], ['ARBITRATOR']
    ];
    colsX.forEach((cx, s) => {
      rowsY[s].forEach((cy, r) => {
        x.fillStyle='#0f131e'; x.fillRect(cx-58, cy-26, 116, 52);
        x.strokeStyle=nodeCols[s]; x.lineWidth=2; x.strokeRect(cx-58, cy-26, 116, 52);
        x.fillStyle='#ffffff'; x.font='800 13px monospace'; x.textAlign='center'; x.fillText(labels[s][r], cx, cy-4);
        x.fillStyle=nodeCols[s]; x.font='700 11px monospace'; x.fillText('SYNCED • +1.4x', cx, cy+14);
      });
    });
    // Concentric 3D Brain Arbitrator Rings around final node
    [48, 66, 84].forEach((rad, i) => {
      x.strokeStyle = i===1 ? 'rgba(212,175,55,0.75)' : 'rgba(168,85,247,0.45)';
      x.lineWidth=2; x.beginPath(); x.arc(893, 265, rad, 0, Math.PI*2); x.stroke();
    });
    // Bottom Interactive Entry Banner
    x.fillStyle='rgba(0,242,254,0.16)'; x.fillRect(16, 434, 992, 60);
    x.strokeStyle='#00f2fe'; x.lineWidth=2.5; x.strokeRect(16, 434, 992, 60);
    x.fillStyle='#00f2fe'; x.font='900 24px monospace'; x.textAlign='center';
    x.fillText('PRESS [E] OR [P]  —  ENTER INTERACTIVE 2D FLOW & 3D NEURAL BRAIN', 512, 465);
    out.pipelineWall = makeTex(c, true);
  }
  // Scrolling NYSE & QuantInvests Live LED Stock Ticker Marquee (1024x64 dynamic canvas)
  {
    tickerCanvas = document.createElement('canvas');
    tickerCanvas.width = 1024; tickerCanvas.height = 64;
    out.ticker = makeTex(tickerCanvas, false);
  }
  // High-Detail Manhattan Granite & Bluestone Sidewalk Flagstones Texture (512x512)
  {
    const c=document.createElement('canvas'); c.width=512; c.height=512; const x=c.getContext('2d');
    x.fillStyle='#8c8a83'; x.fillRect(0,0,512,512); const rng=mulberry32(707);
    const slab = 128;
    for (let r=0;r<4;r++) for (let col=0;col<4;col++) {
      const v=134+Math.floor((rng()-0.5)*18);
      const sx=col*slab, sy=r*slab;
      x.fillStyle=`rgb(${v},${v-1},${v-4})`; x.fillRect(sx+2,sy+2,slab-4,slab-4);
      // Subtle top/left sunlit bevel & bottom/right shadow inside each flagstone
      x.fillStyle='rgba(255,252,245,0.12)'; x.fillRect(sx+2,sy+2,slab-4,4); x.fillRect(sx+2,sy+2,4,slab-4);
      x.fillStyle='rgba(22,24,26,0.14)'; x.fillRect(sx+2,sy+slab-6,slab-4,4); x.fillRect(sx+slab-6,sy+2,4,slab-4);
      // Faint sidewalk broom finish lines & weathered scuff
      x.fillStyle='rgba(30,32,35,0.06)';
      for (let b=12;b<slab-8;b+=12) x.fillRect(sx+6, sy+b, slab-12, 1);
    }
    // Crisp dark expansion joints + occasional hairline crack
    x.strokeStyle='rgba(36,36,34,0.58)'; x.lineWidth=3;
    for (let i=0;i<=512;i+=slab) { x.beginPath(); x.moveTo(i,0); x.lineTo(i,512); x.stroke(); x.beginPath(); x.moveTo(0,i); x.lineTo(512,i); x.stroke(); }
    x.strokeStyle='rgba(28,28,28,0.28)'; x.lineWidth=1.2;
    x.beginPath(); x.moveTo(148, 260); x.lineTo(182, 294); x.lineTo(226, 310); x.stroke();
    // Mineral granite & mica speckle
    for (let i=0;i<1100;i++) {
      const s=98+Math.floor(rng()*72);
      x.fillStyle=`rgba(${s},${s},${s+2},0.28)`;
      x.fillRect(rng()*512,rng()*512,2,2);
    }
    out.sidewalk = makeTex(c);
  }
  // Iconic NYC MTA Subway Entrance Signboard (WALL ST • 4 5 / J Z)
  {
    const c=document.createElement('canvas'); c.width=512; c.height=128; const x=c.getContext('2d');
    x.fillStyle='#0a0d10'; x.fillRect(0,0,512,128);
    x.fillStyle='#e8edf2'; x.fillRect(0,8,512,4);
    x.fillStyle='#ffffff'; x.font='900 34px sans-serif'; x.textBaseline='middle';
    x.fillText('SUBWAY', 22, 46);
    x.fillStyle='#cbd5e1'; x.font='700 22px sans-serif';
    x.fillText('WALL ST • BROAD ST', 22, 92);
    const drawBullet = (bx, by, bg, fg, ch) => {
      x.beginPath(); x.arc(bx, by, 22, 0, Math.PI*2); x.fillStyle=bg; x.fill();
      x.fillStyle=fg; x.font='900 26px sans-serif'; x.textAlign='center'; x.fillText(ch, bx, by+2); x.textAlign='left';
    };
    drawBullet(334, 66, '#00933c', '#fff', '4');
    drawBullet(386, 66, '#00933c', '#fff', '5');
    drawBullet(438, 66, '#996633', '#fff', 'J');
    drawBullet(484, 66, '#996633', '#fff', 'Z');
    out.mtaSign = makeTex(c, true);
  }
  // NYSE Institutional Wall Market Board & Sector Heatmap Display (512x256)
  {
    const c=document.createElement('canvas'); c.width=512; c.height=256; const x=c.getContext('2d');
    x.fillStyle='#07101c'; x.fillRect(0,0,512,256);
    x.fillStyle='#0d2542'; x.fillRect(0,0,512,40);
    x.fillStyle='#f5c841'; x.fillRect(0,38,512,3);
    x.fillStyle='#ffffff'; x.font='900 17px sans-serif'; x.textBaseline='middle';
    x.fillText('NYSE • NEW YORK STOCK EXCHANGE', 14, 20);
    x.fillStyle='#00f2fe'; x.font='800 12px monospace'; x.fillText('LIVE FLOOR', 418, 20);
    // Left half: live quote columns
    const rows = [
      ['NVDA', '142.85', '+4.28%', '#46d278'],
      ['AAPL', '234.10', '+1.94%', '#46d278'],
      ['MSFT', '448.60', '+2.65%', '#46d278'],
      ['TSLA', '318.40', '-1.12%', '#ff5a4f'],
      ['JPM ', '246.20', '+1.80%', '#46d278'],
      ['GS  ', '592.75', '+2.15%', '#46d278'],
      ['SPY ', '604.50', '+1.42%', '#46d278']
    ];
    x.font='800 15px monospace';
    rows.forEach(([sym, px, chg, col], i) => {
      const y = 60 + i * 26;
      x.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0)';
      x.fillRect(10, y-12, 260, 24);
      x.fillStyle='#e2e8f0'; x.fillText(sym, 18, y);
      x.fillStyle='#94a3b8'; x.fillText(px, 84, y);
      x.fillStyle=col; x.fillText(chg, 178, y);
    });
    // Right half: glowing sector heatmap tiles + intraday index curve
    const tiles = [
      [284, 50, 104, 52, '#14532d', '#46d278', 'TECH +3.4%'],
      [396, 50, 104, 52, '#0f4c5c', '#00f2c3', 'AI   +6.2%'],
      [284, 108, 104, 46, '#1e3a5f', '#60a5fa', 'FIN  +1.8%'],
      [396, 108, 104, 46, '#5c1f1f', '#ff6b5e', 'AUTO -1.1%']
    ];
    tiles.forEach(([tx, ty, tw, th, bg, fg, lbl]) => {
      x.fillStyle=bg; x.fillRect(tx, ty, tw, th);
      x.strokeStyle=fg; x.lineWidth=1.5; x.strokeRect(tx+1, ty+1, tw-2, th-2);
      x.fillStyle=fg; x.font='800 13px monospace'; x.fillText(lbl, tx+10, ty+th/2);
    });
    x.strokeStyle='rgba(0,242,195,0.22)'; x.strokeRect(284, 164, 216, 78);
    x.strokeStyle='#00f2c3'; x.lineWidth=2.5; x.beginPath();
    for (let i=0;i<=18;i++) {
      const gx=290+i*11.3, gy=228 - (i*2.6) - Math.sin(i*0.9)*12;
      if (i===0) x.moveTo(gx,gy); else x.lineTo(gx,gy);
    }
    x.stroke();
    out.nyseBoard = makeTex(c, true);
  }
  // Step 89: Ceremonial NYSE Opening Bell Balcony Brass & Navy Plaque (512x128)
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    const bg = x.createLinearGradient(0, 0, 0, 128);
    bg.addColorStop(0, '#0a192f'); bg.addColorStop(0.5, '#0d223f'); bg.addColorStop(1, '#071224');
    x.fillStyle = bg; x.fillRect(0, 0, 512, 128);
    // Double brushed-brass perimeter border & corner rivets
    x.strokeStyle = '#d4af37'; x.lineWidth = 6; x.strokeRect(5, 5, 502, 118);
    x.strokeStyle = 'rgba(245, 208, 96, 0.55)'; x.lineWidth = 1.5; x.strokeRect(14, 14, 484, 100);
    for (const [rx, ry] of [[24, 24], [488, 24], [24, 104], [488, 104]]) {
      x.fillStyle = '#e5c158'; x.beginPath(); x.arc(rx, ry, 4.5, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#7c5d16'; x.beginPath(); x.arc(rx + 1, ry + 1, 2, 0, Math.PI * 2); x.fill();
    }
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#93c5fd'; x.font = '700 13px monospace';
    x.fillText('EST. 1792  •  11 WALL STREET  •  NEW YORK', 256, 32);
    x.fillStyle = '#f8d568'; x.font = '900 28px Georgia, serif';
    x.fillText('NEW YORK STOCK EXCHANGE', 256, 67);
    x.fillStyle = '#e2e8f0'; x.font = '800 13px sans-serif';
    x.fillText('THE OPENING BELL BALCONY', 256, 100);
    out.nyseBellPlaque = makeTex(c, true);
  }
  // Sculpted Staten Island / NYC Harbor Ferry Nameboard (512x128)
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#f4f6f8'; x.fillRect(0, 0, 512, 128);
    x.fillStyle = '#e55b14'; x.fillRect(0, 0, 512, 16); x.fillRect(0, 112, 512, 16);
    x.fillStyle = '#0f2544'; x.fillRect(0, 16, 512, 4); x.fillRect(0, 108, 512, 4);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#0f2544'; x.font = '900 32px sans-serif';
    x.fillText('STATEN ISLAND FERRY', 256, 54, 464);
    x.fillStyle = '#c2410c'; x.font = '800 16px monospace';
    x.fillText('M/V NEW YORK  •  WHITEHALL TERMINAL', 256, 88, 460);
    out.ferrySign = makeTex(c, true);
  }
  // Step 90: Fissured Manhattan London-Plane & Oak Tree Bark Texture (256x256)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#4a3b2c'; x.fillRect(0, 0, 256, 256);
    const rng = mulberry32(904);
    for (let i = 0; i < 160; i++) {
      const bx = rng() * 256, bw = 2 + rng() * 7;
      x.fillStyle = rng() > 0.45 ? 'rgba(32,23,16,0.52)' : 'rgba(104,88,68,0.34)';
      x.fillRect(bx, 0, bw, 256);
    }
    // Exfoliating London-plane pale-olive bark plates & dark vertical bark fissures
    for (let i = 0; i < 85; i++) {
      const px = rng() * 256, py = rng() * 256, pw = 6 + rng() * 14, ph = 18 + rng() * 44;
      x.fillStyle = rng() > 0.35 ? 'rgba(98,86,66,0.28)' : 'rgba(54,64,44,0.22)';
      x.fillRect(px, py, pw, ph);
    }
    for (let i = 0; i < 42; i++) {
      x.strokeStyle = 'rgba(20,14,10,0.62)'; x.lineWidth = 1.5 + rng() * 2.0;
      x.beginPath();
      let sx = rng() * 256;
      x.moveTo(sx, 0);
      for (let sy = 32; sy <= 256; sy += 32) { sx += (rng() - 0.5) * 8; x.lineTo(sx, sy); }
      x.stroke();
    }
    out.treeBark = makeTex(c);
  }
  // Step 90: High-Detail RGBA Alpha-Cutout Leaf Sprig & Twig Cluster Texture (256x256)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
    x.clearRect(0, 0, 256, 256);
    const rng = mulberry32(919);
    // Radiating dark woody branchlets & fine twigs from center
    const twigAngles = [-2.55, -2.05, -1.55, -1.05, -0.55, 0.0, 0.55, 1.10, 1.65, 2.25, 2.80];
    x.lineCap = 'round';
    for (const ang of twigAngles) {
      const len = 62 + rng() * 46;
      const ex = 128 + Math.cos(ang) * len, ey = 128 + Math.sin(ang) * len;
      x.strokeStyle = '#3b2b1d'; x.lineWidth = 3.2;
      x.beginPath(); x.moveTo(128, 128); x.quadraticCurveTo(128 + Math.cos(ang + 0.18) * len * 0.5, 128 + Math.sin(ang + 0.18) * len * 0.5, ex, ey); x.stroke();
    }
    // Helper to paint an individual pointed elliptical leaf w/ center midrib vein
    const drawLeaf = (lx, ly, len, wid, rot, fill, vein) => {
      x.save(); x.translate(lx, ly); x.rotate(rot);
      x.fillStyle = fill;
      x.beginPath();
      x.moveTo(-len * 0.52, 0);
      x.quadraticCurveTo(-len * 0.08, -wid, len * 0.56, 0);
      x.quadraticCurveTo(-len * 0.08,  wid, -len * 0.52, 0);
      x.closePath(); x.fill();
      x.strokeStyle = vein; x.lineWidth = 1.0;
      x.beginPath(); x.moveTo(-len * 0.42, 0); x.lineTo(len * 0.44, 0); x.stroke();
      x.restore();
    };
    const deepCols = ['#1e3818', '#24421c', '#294a1f', '#1c3316'];
    const midCols  = ['#325924', '#3c6829', '#45732d', '#376123'];
    const tipCols  = ['#548534', '#63943a', '#6fa140', '#7ca844'];
    // Layer 1: Deep shaded interior leaves
    for (let i = 0; i < 64; i++) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * 78;
      drawLeaf(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 22 + rng() * 16, 8 + rng() * 6, a + (rng() - 0.5) * 1.1, deepCols[i % deepCols.length], 'rgba(18,32,12,0.55)');
    }
    // Layer 2: Lush mid-canopy emerald/olive leaves
    for (let i = 0; i < 72; i++) {
      const a = rng() * Math.PI * 2, r = 18 + Math.sqrt(rng()) * 86;
      drawLeaf(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 20 + rng() * 15, 7.5 + rng() * 5.5, a + (rng() - 0.5) * 0.9, midCols[i % midCols.length], 'rgba(110,155,70,0.42)');
    }
    // Layer 3: Sunlit outer tip leaves creating crisp serrated leafy edges with sky gaps!
    for (let i = 0; i < 48; i++) {
      const a = rng() * Math.PI * 2, r = 42 + rng() * 66;
      drawLeaf(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 16 + rng() * 12, 6.0 + rng() * 4.5, a + (rng() - 0.5) * 0.75, tipCols[i % tipCols.length], 'rgba(165,205,105,0.48)');
    }
    out.leafBranch = makeTex(c, true);
  }
  // Step 96 + 116 (Nano Banana Central Park): Vibrant Sunlit Emerald Meadow Turf Texture (512x512)
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
    x.fillStyle = '#487634'; x.fillRect(0, 0, 512, 512);
    const rng = mulberry32(9601);
    // Broad organic sunlit meadow, deep emerald shade & clover dapple blotches (anti-flat-slab!)
    for (let i = 0; i < 260; i++) {
      const bx = rng() * 512, by = rng() * 512, r = 14 + rng() * 46;
      const roll = rng();
      x.fillStyle = roll < 0.36 ? 'rgba(54,96,38,0.34)' : (roll < 0.76 ? 'rgba(98,148,58,0.30)' : 'rgba(116,136,56,0.22)');
      x.beginPath(); x.arc(bx, by, r, 0, Math.PI * 2); x.fill();
    }
    // Fine woven grass blade micro-texture & tiny sunlit wildflower/clover flecks
    for (let i = 0; i < 2000; i++) {
      const gx = rng() * 512, gy = rng() * 512, gl = 4 + rng() * 7;
      x.strokeStyle = rng() > 0.35 ? 'rgba(126,174,72,0.44)' : 'rgba(38,68,26,0.44)';
      x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + (rng() - 0.5) * 4, gy - gl); x.stroke();
    }
    for (let i = 0; i < 110; i++) {
      x.fillStyle = rng() > 0.35 ? 'rgba(232,230,188,0.48)' : 'rgba(242,208,96,0.42)';
      x.fillRect(rng() * 512, rng() * 512, 2.2, 2.2);
    }
    out.parkGrass = makeTex(c);
  }
  // Step 96: Compacted Wilderness Dirt & Gravel Footpath Texture (256x256)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#736858'; x.fillRect(0, 0, 256, 256);
    const rng = mulberry32(9602);
    for (let i = 0; i < 180; i++) {
      const rx = rng() * 256, ry = rng() * 256, r = 6 + rng() * 22;
      x.fillStyle = rng() > 0.5 ? 'rgba(136,126,108,0.32)' : 'rgba(84,74,60,0.34)';
      x.beginPath(); x.arc(rx, ry, r, 0, Math.PI * 2); x.fill();
    }
    for (let i = 0; i < 420; i++) {
      x.fillStyle = rng() > 0.45 ? 'rgba(168,160,145,0.45)' : 'rgba(56,50,42,0.42)';
      x.fillRect(rng() * 256, rng() * 256, 2 + rng() * 3, 1.5 + rng() * 2.5);
    }
    out.dirtTrail = makeTex(c);
  }
  // Step 96: Fractured Manhattan Schist & Mossy Cliff Granite Texture (256x256)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#585a5c'; x.fillRect(0, 0, 256, 256);
    const rng = mulberry32(9603);
    for (let i = 0; i < 95; i++) {
      const y = rng() * 256, h = 4 + rng() * 16;
      x.fillStyle = rng() > 0.45 ? 'rgba(116,118,120,0.28)' : 'rgba(42,45,48,0.38)';
      x.fillRect(0, y, 256, h);
    }
    for (let i = 0; i < 65; i++) {
      x.strokeStyle = 'rgba(28,30,32,0.58)'; x.lineWidth = 1.5 + rng() * 2;
      const sx = rng() * 256, sy = rng() * 256;
      x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + (rng() - 0.5) * 65, sy + (rng() - 0.5) * 35); x.stroke();
    }
    for (let i = 0; i < 40; i++) {
      x.fillStyle = 'rgba(72,88,48,0.28)';
      x.beginPath(); x.arc(rng() * 256, rng() * 256, 8 + rng() * 18, 0, Math.PI * 2); x.fill();
    }
    out.schistRock = makeTex(c);
  }
  // Step 96: RGBA Alpha-Cutout Evergreen Pine / Spruce Bough Texture (256x256)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
    x.clearRect(0, 0, 256, 256);
    const rng = mulberry32(9604);
    // Central woody branch ribs fanning downward like real spruce fronds
    const stems = [[-0.85, 88], [-0.45, 102], [0.0, 110], [0.45, 102], [0.85, 88]];
    for (const [ang, len] of stems) {
      const ex = 128 + Math.sin(ang) * len, ey = 28 + Math.cos(ang) * len * 1.65;
      x.strokeStyle = '#382a1e'; x.lineWidth = 3.5;
      x.beginPath(); x.moveTo(128, 22); x.lineTo(ex, ey); x.stroke();
      // Dense radiating pine/spruce needle clusters along each stem
      const steps = 24;
      for (let s = 2; s <= steps; s++) {
        const f = s / steps;
        const bx = 128 + (ex - 128) * f, by = 22 + (ey - 22) * f;
        const spread = (1.1 - f * 0.45) * 30;
        for (const side of [-1, 1]) {
          for (let n = 0; n < 3; n++) {
            const na = ang + side * (0.55 + rng() * 0.65);
            const nl = spread * (0.55 + rng() * 0.65);
            x.strokeStyle = n === 0 ? '#182e1d' : (n === 1 ? '#254229' : '#355936');
            x.lineWidth = 2.6 - n * 0.5;
            x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + Math.sin(na) * nl, by + Math.cos(na) * nl * 0.72); x.stroke();
          }
        }
      }
    }
    out.pineBranch = makeTex(c, true);
  }
  // Step 96: RGBA Alpha-Cutout Tall Wild Meadow Grass & Wildflower Tuft Texture (256x256)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
    x.clearRect(0, 0, 256, 256);
    const rng = mulberry32(9605);
    const grassCols = ['#3c4e24', '#4d602c', '#5e6f34', '#747f3d', '#8a8244'];
    // 85 curved natural grass blades rising from bottom edge (y=252 -> y=28..140)
    for (let i = 0; i < 85; i++) {
      const bx = 18 + rng() * 220;
      const h = 95 + rng() * 135;
      const bend = (rng() - 0.5) * 72;
      x.strokeStyle = grassCols[i % grassCols.length];
      x.lineWidth = 2.6 + rng() * 2.4;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(bx, 254);
      x.quadraticCurveTo(bx + bend * 0.45, 254 - h * 0.58, bx + bend, 254 - h);
      x.stroke();
    }
    // Delicate meadow wildflowers (white daisies, wild crimson poppies & pale violet clover heads!)
    const flowerCols = ['#f4f1dc', '#e8d882', '#c8422e', '#9c7eb8'];
    for (let i = 0; i < 16; i++) {
      const fx = 28 + rng() * 200, fy = 46 + rng() * 115;
      x.fillStyle = flowerCols[i % flowerCols.length];
      x.beginPath(); x.arc(fx, fy, 4.2 + rng() * 3.0, 0, Math.PI * 2); x.fill();
    }
    out.meadowGrass = makeTex(c, true);
  }
  // Step 96: RGBA Alpha-Cutout Shoreline Cattails & Marsh Reeds Texture (256x256)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
    x.clearRect(0, 0, 256, 256);
    const rng = mulberry32(9606);
    // Tall slender lakeside reed blades
    for (let i = 0; i < 42; i++) {
      const bx = 24 + rng() * 208, h = 120 + rng() * 120, bend = (rng() - 0.5) * 58;
      x.strokeStyle = i % 2 === 0 ? '#4e632b' : '#6b7a38';
      x.lineWidth = 3.2 + rng() * 2.0;
      x.beginPath(); x.moveTo(bx, 254); x.quadraticCurveTo(bx + bend * 0.4, 254 - h * 0.6, bx + bend, 254 - h); x.stroke();
    }
    // 7 iconic tall brown fuzzy cattail stalks & seed heads!
    for (let i = 0; i < 7; i++) {
      const sx = 34 + i * 31 + (rng() - 0.5) * 10;
      const topY = 38 + rng() * 52;
      const lean = (rng() - 0.5) * 18;
      x.strokeStyle = '#627236'; x.lineWidth = 3.4;
      x.beginPath(); x.moveTo(sx, 254); x.lineTo(sx + lean, topY); x.stroke();
      // Fuzzy tan/velvet-brown cylindrical cattail head
      x.strokeStyle = i % 2 === 0 ? '#6e4926' : '#a8844c'; x.lineWidth = 11.5; x.lineCap = 'round';
      x.beginPath(); x.moveTo(sx + lean * 0.72, topY + 46); x.lineTo(sx + lean * 0.92, topY + 12); x.stroke();
    }
    out.cattails = makeTex(c, true);
  }
  // Rich Wall Street Mahogany / Walnut Wood Paneling Texture (256x256)
  {
    const c=document.createElement('canvas'); c.width=256; c.height=256; const x=c.getContext('2d');
    x.fillStyle='#4a2c1a'; x.fillRect(0,0,256,256); const rng=mulberry32(808);
    for (let i=0;i<180;i++) {
      const v=rng(); x.fillStyle=v>0.5?'rgba(95,56,32,0.32)':'rgba(34,18,10,0.35)';
      x.fillRect(0, Math.floor(rng()*256), 256, 2 + Math.floor(rng()*3));
    }
    // Raised wainscoting recessed wood panels
    x.strokeStyle='rgba(26,14,8,0.65)'; x.lineWidth=4;
    for (let px=12; px<240; px+=120) {
      x.strokeRect(px, 18, 108, 220);
      x.strokeStyle='rgba(140,90,52,0.35)'; x.lineWidth=2;
      x.strokeRect(px+4, 22, 100, 212);
      x.strokeStyle='rgba(26,14,8,0.65)'; x.lineWidth=4;
    }
    out.woodPanel = makeTex(c);
  }
  // Authentic NYC MTA Overhead LED Train Arrival Countdown Clock (512x128)
  {
    const c=document.createElement('canvas'); c.width=512; c.height=128; const x=c.getContext('2d');
    x.fillStyle='#0a0d12'; x.fillRect(0,0,512,128);
    x.strokeStyle='#334155'; x.lineWidth=6; x.strokeRect(4,4,504,120);
    x.fillStyle='#00933c'; x.beginPath(); x.arc(46, 42, 20, 0, Math.PI*2); x.fill();
    x.fillStyle='#fff'; x.font='900 24px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('4', 46, 44);
    x.fillStyle='#00e676'; x.font='800 22px monospace'; x.textAlign='left';
    x.fillText('WALL ST -> FULTON / TRINITY', 78, 42);
    x.fillStyle='#f5c841'; x.font='900 20px monospace';
    x.fillText('EXPRESS  •  PRESS [E] TO BOARD', 26, 94);
    out.mtaClock = makeTex(c, true);
  }
  // Step 87 (Nano Banana Look-Dev): Crisp 512x512 Lower Manhattan NYC MTA Subway Route Map Lightbox
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
    // Matte charcoal-slate outer board w/ architectural bezel & generous margins
    x.fillStyle = '#0c131d'; x.fillRect(0, 0, 512, 512);
    x.strokeStyle = 'rgba(148,163,184,0.22)'; x.lineWidth = 3; x.strokeRect(10, 10, 492, 492);
    // Bold Helvetica-style Header w/ generous top & side padding
    x.fillStyle = '#f8fafc'; x.font = '900 22px sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle';
    x.fillText('LOWER MANHATTAN • WALL ST', 28, 42);
    // Official NYC MTA Circular Route Bullets Row (generous spacing, crisp white glyphs)
    const mtaBadges = [
      ['4','#00933c'],['5','#00933c'],['2','#ee352e'],['3','#ee352e'],
      ['A','#2850ad'],['C','#2850ad'],['J','#996633'],['Z','#996633']
    ];
    mtaBadges.forEach(([lbl, col], idx) => {
      const bx = 46 + idx * 54, by = 88;
      x.fillStyle = col; x.beginPath(); x.arc(bx, by, 19, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#ffffff'; x.font = '900 21px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(lbl, bx, by + 1);
    });
    // Framed Lower Manhattan Map Viewport (deep harbor slate + peninsula landmass + subtle street grid)
    const mx = 26, my = 124, mw = 460, mh = 360;
    x.fillStyle = '#13202d'; x.fillRect(mx, my, mw, mh);
    // Subtle Manhattan Peninsula Landmass Polygon
    x.fillStyle = '#1e2938';
    x.beginPath();
    x.moveTo(mx + 145, my); x.lineTo(mx + 395, my); x.lineTo(mx + 350, my + 175);
    x.lineTo(mx + 255, my + 322); x.lineTo(mx + 178, my + 328); x.lineTo(mx + 115, my + 245);
    x.lineTo(mx + 130, my + 115); x.closePath(); x.fill();
    // Subtle street grid hairlines clipped inside landmass
    x.strokeStyle = 'rgba(148,163,184,0.10)'; x.lineWidth = 1;
    for (let gx = mx + 130; gx < mx + 380; gx += 22) { x.beginPath(); x.moveTo(gx, my + 4); x.lineTo(gx - 28, my + 318); x.stroke(); }
    for (let gy = my + 24; gy < my + 320; gy += 24) { x.beginPath(); x.moveTo(mx + 122, gy); x.lineTo(mx + 360, gy + 20); x.stroke(); }
    // River labels
    x.fillStyle = 'rgba(148,163,184,0.52)'; x.font = '700 12px sans-serif'; x.textAlign = 'center';
    x.fillText('HUDSON', mx + 64, my + 160); x.fillText('RIVER', mx + 64, my + 176);
    x.fillText('EAST RIVER', mx + 402, my + 224);
    // Clean Orthogonal + 45-Degree Transit Lines (4/5 Green, 2/3 Red, A/C Blue, J/Z Brown, R/W Yellow)
    const drawRoute = (col, pts, w = 6.5) => {
      x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round';
      x.beginPath(); pts.forEach(([px, py], i) => i === 0 ? x.moveTo(px, py) : x.lineTo(px, py)); x.stroke();
    };
    drawRoute('#fccc0a', [[318,128],[358,195],[406,338],[442,478]], 5.0);
    drawRoute('#996633', [[338,128],[292,216],[258,266],[218,358],[332,456],[360,478]], 5.5);
    drawRoute('#2850ad', [[232,128],[242,202],[226,282],[196,356],[228,430],[194,480]], 6.0);
    drawRoute('#ee352e', [[258,128],[236,214],[202,318],[186,392],[214,424],[252,254],[364,378],[426,478]], 6.0);
    drawRoute('#00933c', [[306,128],[286,216],[262,254],[228,312],[204,382],[214,424]], 6.5);
    // Crisp White Transfer Pills & Station Nodes w/ Unobstructed Labels
    const drawNode = (nx, ny, lbl, align = 'left', ox = 12, oy = 0) => {
      x.fillStyle = '#ffffff'; x.beginPath(); x.arc(nx, ny, 7, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#090f18'; x.lineWidth = 2.5; x.stroke();
      x.fillStyle = '#f1f5f9'; x.font = '800 14px sans-serif'; x.textAlign = align; x.textBaseline = 'middle';
      x.fillText(lbl, nx + ox, ny + oy);
    };
    drawNode(306, 156, 'City Hall', 'left', 14, 0);
    drawNode(248, 224, 'Fulton St', 'right', -14, -4);
    drawNode(286, 228, 'Wall St', 'left', 14, 2);
    drawNode(228, 312, 'Bowling Green', 'right', -14, 0);
    drawNode(254, 336, 'Broad St', 'left', 14, 0);
    drawNode(210, 424, 'South Ferry', 'right', -14, 0);
    x.strokeStyle = 'rgba(148,163,184,0.28)'; x.lineWidth = 2; x.strokeRect(mx, my, mw, mh);
    out.mtaMap = makeTex(c, true);
  }
  // Authentic NYC DOT Forest-Green Street Name Sign Blade (256x64)
  {
    const c=document.createElement('canvas'); c.width=256; c.height=64; const x=c.getContext('2d');
    x.fillStyle='#005a2b'; x.fillRect(0,0,256,64);
    x.strokeStyle='#f8fafc'; x.lineWidth=4; x.strokeRect(4,4,248,56);
    x.fillStyle='#ffffff'; x.font='900 26px sans-serif'; x.textAlign='center'; x.textBaseline='middle';
    x.fillText('WALL ST • BROAD', 128, 34);
    out.streetSign = makeTex(c, true);
  }
  // NYC Sidewalk Subway Iron Ventilation Grate Texture (128x128)
  {
    const c=document.createElement('canvas'); c.width=128; c.height=128; const x=c.getContext('2d');
    x.fillStyle='#101418'; x.fillRect(0,0,128,128);
    x.strokeStyle='#4b5563'; x.lineWidth=6; x.strokeRect(3,3,122,122);
    x.fillStyle='#3b424c';
    for (let gx=10; gx<120; gx+=10) x.fillRect(gx, 6, 4, 116);
    for (let gy=24; gy<120; gy+=32) x.fillRect(6, gy, 116, 4);
    out.grate = makeTex(c);
  }
  // Live Dynamic Texture for the Enlarged 3D Held QuantInvests AI iPad Screen (512x512 HD for Live Breaking News + AgentFace!)
  {
    ipadScreenCanvas = document.createElement('canvas');
    ipadScreenCanvas.width = 512; ipadScreenCanvas.height = 512;
    const x = ipadScreenCanvas.getContext('2d');
    x.fillStyle = '#050911'; x.fillRect(0, 0, 512, 512);
    x.strokeStyle = '#00f2fe'; x.lineWidth = 6; x.strokeRect(8, 8, 496, 496);
    x.fillStyle = '#00f2fe'; x.font = '800 32px monospace'; x.textAlign = 'center';
    x.fillText('QI AI iPAD [C]', 256, 256);
    out.ipadScreen = makeTex(ipadScreenCanvas, true);
  }
  // Old-School Lower Manhattan Mobster Café Brick Facade (256x256)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#53251e'; x.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 16; row++) {
      const y = row * 16, off = (row % 2) * 16;
      for (let col = -1; col < 9; col++) {
        const shade = ((row * 17 + col * 31) & 15) - 7;
        x.fillStyle = `rgb(${112 + shade},${48 + Math.floor(shade * 0.5)},${38 + Math.floor(shade * 0.4)})`;
        x.fillRect(col * 32 + off + 2, y + 2, 28, 12);
      }
      x.fillStyle = 'rgba(30,18,14,0.35)'; x.fillRect(0, y, 256, 2);
    }
    out.cafeBrick = makeTex(c);
  }
  // Step 93 (Nano Banana 3 Noir): Deep Crimson Bistro Canvas Awning w/ Forest-Green Valance & Gold Piping (256x256)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
    for (let i = 0; i < 8; i++) {
      x.fillStyle = i % 2 === 0 ? '#7c181d' : '#962228';
      x.fillRect(i * 32, 0, 32, 224);
    }
    x.fillStyle = '#c89e3c'; x.fillRect(0, 220, 256, 6);
    x.fillStyle = '#0f2e1f'; x.fillRect(0, 226, 256, 30);
    x.fillStyle = '#c89e3c'; x.fillRect(0, 251, 256, 5);
    out.cafeAwning = makeTex(c);
  }
  // Step 93 (Nano Banana 3 Noir): Deep Forest-Green Enameled Corner Fascia w/ Coral-Amber Neon CAFÉ BELLINI (512x128)
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#0a2216'); g.addColorStop(0.5, '#0f3020'); g.addColorStop(1, '#081b11');
    x.fillStyle = g; x.fillRect(0, 0, 512, 128);
    x.strokeStyle = '#c8a24a'; x.lineWidth = 4; x.strokeRect(5, 5, 502, 118);
    x.strokeStyle = 'rgba(255, 118, 68, 0.45)'; x.lineWidth = 1.5; x.strokeRect(12, 12, 488, 104);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.shadowColor = 'rgba(255, 92, 44, 0.85)'; x.shadowBlur = 14;
    x.fillStyle = '#ff9860'; x.font = '900 44px Georgia, serif';
    x.fillText('CAFÉ BELLINI', 256, 50, 456);
    x.shadowBlur = 8;
    x.fillStyle = '#ffd5a8'; x.font = '800 18px sans-serif';
    x.fillText('WALL ST. GRILL & LOUNGE  •  ESPRESSO', 256, 94, 460);
    x.shadowBlur = 0;
    out.cafeSign = makeTex(c, true);
  }
  // Step 93: Cantilevered Sidewalk Neon Blade Sign: WALL ST. GRILL & LOUNGE (256x128)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#28080b'; x.fillRect(0, 0, 256, 128);
    x.strokeStyle = '#ff4838'; x.lineWidth = 7; x.strokeRect(6, 6, 244, 116);
    x.strokeStyle = '#ffd1a6'; x.lineWidth = 2; x.strokeRect(14, 14, 228, 100);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.shadowColor = 'rgba(255, 72, 44, 0.85)'; x.shadowBlur = 10;
    x.fillStyle = '#fff1dc'; x.font = '900 32px sans-serif';
    x.fillText('WALL ST.', 128, 46, 212);
    x.fillStyle = '#ff9468'; x.font = '800 18px sans-serif';
    x.fillText('GRILL & LOUNGE', 128, 86, 212);
    x.shadowBlur = 0;
    out.cafeBladeSign = makeTex(c, true);
  }
  // Step 93: Crisp Wall Street Architectural American Flag Texture (256x128)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
    const sh = 128 / 13;
    for (let i = 0; i < 13; i++) {
      x.fillStyle = i % 2 === 0 ? '#9c1c26' : '#e8e2d6';
      x.fillRect(0, i * sh, 256, sh + 0.5);
    }
    x.fillStyle = '#14284e'; x.fillRect(0, 0, 104, sh * 7);
    x.fillStyle = '#f0ebe0';
    for (let r = 0; r < 5; r++) {
      for (let col = 0; col < 6; col++) {
        x.beginPath(); x.arc(10 + col * 16 + (r % 2) * 4, 8 + r * 13, 2.1, 0, Math.PI * 2); x.fill();
      }
    }
    // Subtle woven fabric vertical fold shading
    for (let fx = 0; fx < 256; fx += 32) {
      x.fillStyle = (fx % 64 === 0) ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.06)';
      x.fillRect(fx, 0, 16, 128);
    }
    out.usFlag = makeTex(c, true);
  }
  // Step 95: Central Park Loeb Boathouse Heritage Pavilion Signboard (512x128)
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#0c2718'); g.addColorStop(0.5, '#133a24'); g.addColorStop(1, '#0a1f13');
    x.fillStyle = g; x.fillRect(0, 0, 512, 128);
    x.strokeStyle = '#d4af37'; x.lineWidth = 5; x.strokeRect(5, 5, 502, 118);
    x.strokeStyle = 'rgba(245, 224, 150, 0.45)'; x.lineWidth = 1.5; x.strokeRect(13, 13, 486, 102);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#f8df86'; x.font = '900 34px Georgia, serif';
    x.fillText('THE LOEB BOATHOUSE', 256, 48, 464);
    x.fillStyle = '#e2f5e9'; x.font = '800 16px monospace';
    x.fillText('CENTRAL PARK LAKE  •  ROWBOAT RENTALS [E]', 256, 92, 464);
    out.boathouseSign = makeTex(c, true);
  }
  // Pre-War Luxury Financial District Residential Marquee Plaque: 40 BROAD STREET • RESIDENCES (512x128)
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#12151b'); g.addColorStop(0.5, '#191d24'); g.addColorStop(1, '#0e1116');
    x.fillStyle = g; x.fillRect(0, 0, 512, 128);
    x.strokeStyle = '#c8a454'; x.lineWidth = 5; x.strokeRect(7, 7, 498, 114);
    x.strokeStyle = 'rgba(218,186,108,0.48)'; x.lineWidth = 1.5; x.strokeRect(15, 15, 482, 98);
    // Art-Deco corner diamonds
    x.fillStyle = '#d4af52';
    for (const [dx, dy] of [[24, 24], [488, 24], [24, 104], [488, 104]]) {
      x.beginPath(); x.moveTo(dx, dy - 5); x.lineTo(dx + 5, dy); x.lineTo(dx, dy + 5); x.lineTo(dx - 5, dy); x.closePath(); x.fill();
    }
    x.fillStyle = '#f5e6c4'; x.font = '700 42px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('40 BROAD STREET', 256, 52);
    x.fillStyle = '#d4af52'; x.font = '800 16px monospace';
    x.fillText('RESIDENCES  •  PRIVATE LOBBY  •  LOFT 4B', 256, 94);
    out.apt40Sign = makeTex(c, true);
  }
  // Tier-4 Enterprise AI Datacenter 4U Server Front Bezel: Hex Intake Mesh, 8x Hot-Swap NVMe Sleds & OLED Status (512x256)
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#11161e'; x.fillRect(0, 0, 512, 256);
    // Brushed rack-mount side ears w/ mounting bolt slots
    x.fillStyle = '#2c3440'; x.fillRect(0, 0, 26, 256); x.fillRect(486, 0, 26, 256);
    x.fillStyle = '#0c1016';
    for (const ey of [28, 86, 170, 228]) {
      x.fillRect(7, ey - 7, 12, 14); x.fillRect(493, ey - 7, 12, 14);
    }
    // Top chassis bevel & 400GbE / AI GPU identification strip
    x.fillStyle = '#1c2430'; x.fillRect(26, 4, 460, 24);
    x.fillStyle = '#38bdf8'; x.fillRect(34, 12, 14, 8);
    x.fillStyle = '#cbd5e1'; x.font = '800 13px monospace'; x.textAlign = 'left'; x.textBaseline = 'middle';
    x.fillText('QIIQ-DGX 4U  //  8x TENSOR HBM3e  •  400GbE IB', 56, 16);
    // Mini OLED diagnostic status window (top right)
    x.fillStyle = '#051520'; x.fillRect(392, 7, 86, 18);
    x.strokeStyle = '#0ea5e9'; x.lineWidth = 1.5; x.strokeRect(392, 7, 86, 18);
    x.fillStyle = '#38f8ff'; x.font = '700 11px monospace'; x.fillText('34°C  OK', 399, 17);
    // Left half: 8x Hot-Swap U.3 NVMe Drive Sleds (2 rows x 4 cols) w/ eject latches & tiny activity LEDs
    for (let r = 0; r < 2; r++) {
      for (let col = 0; col < 4; col++) {
        const dx = 34 + col * 58, dy = 38 + r * 102, dw = 52, dh = 92;
        x.fillStyle = '#1a212c'; x.fillRect(dx, dy, dw, dh);
        x.strokeStyle = '#334155'; x.lineWidth = 1.5; x.strokeRect(dx, dy, dw, dh);
        // Ventilated drive carrier slots
        x.fillStyle = '#0a0e14';
        for (let gy = dy + 10; gy < dy + dh - 26; gy += 9) x.fillRect(dx + 6, gy, dw - 12, 5);
        // Brushed-aluminum release latch bar & crimson/cyan latch tab
        x.fillStyle = '#475569'; x.fillRect(dx + 5, dy + dh - 20, dw - 10, 12);
        x.fillStyle = (r + col) % 3 === 0 ? '#00e5ff' : '#ef4444'; x.fillRect(dx + 7, dy + dh - 18, 10, 8);
        // Micro emerald health + amber activity LEDs
        x.fillStyle = '#22c55e'; x.fillRect(dx + dw - 16, dy + 4, 4, 4);
        x.fillStyle = (r * 4 + col) % 2 === 0 ? '#f59e0b' : '#1e293b'; x.fillRect(dx + dw - 10, dy + 4, 4, 4);
      }
    }
    // Right half: Perforated Hex/Slot High-Airflow GPU Radiator Intake Grille + Liquid QD Port Cutouts
    const gx0 = 272, gy0 = 38, gw = 206, gh = 194;
    x.fillStyle = '#0c1016'; x.fillRect(gx0, gy0, gw, gh);
    x.strokeStyle = '#2e3846'; x.lineWidth = 2; x.strokeRect(gx0, gy0, gw, gh);
    x.fillStyle = '#1b2430';
    for (let py = gy0 + 8; py < gy0 + gh - 8; py += 12) {
      const off = ((py / 12) % 2) * 8;
      for (let px = gx0 + 8 + off; px < gx0 + gw - 14; px += 16) {
        x.fillRect(px, py, 10, 6);
      }
    }
    // Subtle recessed dual GPU turbine silhouettes behind mesh
    x.strokeStyle = 'rgba(56,189,248,0.22)'; x.lineWidth = 3;
    for (const cx of [gx0 + 58, gx0 + 148]) {
      x.beginPath(); x.arc(cx, gy0 + 96, 36, 0, Math.PI * 2); x.stroke();
    }
    // Blue cold-inlet & coral warm-return quick-disconnect manifold sockets on bottom-right
    x.fillStyle = '#0284c7'; x.beginPath(); x.arc(gx0 + 168, gy0 + 174, 8, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#e11d48'; x.beginPath(); x.arc(gx0 + 190, gy0 + 174, 8, 0, Math.PI * 2); x.fill();
    out.serverFront = makeTex(c, true);
  }
  // Classic Polished Black & Cream NYC Bistro Checkered Terrazzo Floor (256x256)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
    for (let r = 0; r < 4; r++) for (let col = 0; col < 4; col++) {
      x.fillStyle = (r + col) % 2 === 0 ? '#18181b' : '#ebe3d3';
      x.fillRect(col * 64, r * 64, 64, 64);
      x.strokeStyle = 'rgba(120,110,95,0.22)'; x.strokeRect(col * 64, r * 64, 64, 64);
    }
    out.checkFloor = makeTex(c);
  }
  // Stacked Sovereign Gold Bullion Ingot Texture for Federal Reserve Vault Cages (Step 99 Nano Banana 4 Fort Knox Brushed Bronze-Gold, 256x256)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#181104'; x.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 8; row++) {
      const y = row * 32, off = (row % 2) * 32;
      for (let col = -1; col < 5; col++) {
        const bx = col * 64 + off + 3, by = y + 3;
        // Deep cast shadow between stacked bullion bars
        x.fillStyle = '#0d0902'; x.fillRect(bx - 1, by - 1, 60, 28);
        // Realistic muted brushed metallic 999.9 AU gold gradient (no cartoon neon yellow!)
        const g = x.createLinearGradient(bx, by, bx + 6, by + 26);
        g.addColorStop(0.0, '#d8b04a');
        g.addColorStop(0.28, '#ba8c28');
        g.addColorStop(0.68, '#8d6314');
        g.addColorStop(1.0, '#5a3d0a');
        x.fillStyle = g; x.fillRect(bx, by, 58, 25);
        // Top beveled chamfer highlight + bottom shaded bevel
        x.fillStyle = 'rgba(246,216,130,0.48)'; x.fillRect(bx + 1, by + 1, 56, 2.5);
        x.fillStyle = 'rgba(34,20,4,0.58)'; x.fillRect(bx + 1, by + 22.5, 56, 2.5);
        x.strokeStyle = 'rgba(64,42,8,0.75)'; x.lineWidth = 1.2; x.strokeRect(bx + 0.5, by + 0.5, 57, 24);
        x.fillStyle = 'rgba(48,30,4,0.62)'; x.font = '900 8.5px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText('999.9 AU', bx + 29, by + 13.5);
      }
    }
    out.fedGold = makeTex(c);
  }
  // Monumental Federal Reserve Subterranean Gold Depository Header Plaque (512x128)
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#12151a'; x.fillRect(0, 0, 512, 128);
    x.strokeStyle = '#d4af37'; x.lineWidth = 5; x.strokeRect(6, 6, 500, 116);
    x.strokeStyle = 'rgba(255,36,56,0.75)'; x.lineWidth = 2; x.strokeRect(13, 13, 486, 102);
    x.fillStyle = '#f5d36b'; x.font = '900 28px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('FEDERAL RESERVE BANK', 256, 46);
    x.fillStyle = '#cbd5e1'; x.font = '800 14px monospace';
    x.fillText('SUBTERRANEAN GOLD DEPOSITORY • 33 LIBERTY ST', 256, 78);
    x.fillStyle = '#ff4252'; x.font = '900 12px monospace';
    x.fillText('BIOMETRIC LASER GRID • RED KEYCARD CLEARANCE REQUIRED', 256, 102);
    out.fedSign = makeTex(c, true);
  }
  // Step 87 (Nano Banana Look-Dev): Brushed-Steel Framed 1024x256 Fulton Transit Hub OLED Departure Board
  {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d');
    // Brushed-steel outer architectural frame & deep obsidian OLED panel
    const fg = x.createLinearGradient(0, 0, 1024, 256);
    fg.addColorStop(0, '#64748b'); fg.addColorStop(0.5, '#334155'); fg.addColorStop(1, '#475569');
    x.fillStyle = fg; x.fillRect(0, 0, 1024, 256);
    x.fillStyle = '#090e16'; x.fillRect(14, 14, 996, 228);
    x.strokeStyle = 'rgba(255,255,255,0.12)'; x.lineWidth = 2; x.strokeRect(14, 14, 996, 228);
    // Warm Golden-Amber Header + Crisp Concourse Subtitle + Generous Padding
    x.fillStyle = '#e5b949'; x.font = '900 26px sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle';
    x.fillText('FULTON CENTER • LOWER MANHATTAN TRANSIT', 38, 44);
    x.fillStyle = '#94a3b8'; x.font = '700 14px monospace';
    x.fillText('REAL-TIME DEPARTURES // B1 NORTH TUNNEL & CONCOURSE', 38, 69);
    // Subtle divider under header
    x.strokeStyle = 'rgba(148,163,184,0.28)'; x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(32, 86); x.lineTo(992, 86); x.stroke();
    // 3 Crisp Generously-Spaced Departure Rows w/ Circular MTA Route Bullets & Amber/Emerald ETAs
    const rows = [
      { bullets: [['4','#00933c'],['5','#00933c']], dest: 'WALL ST / NYSE • BOWLING GREEN', eta: '1 MIN', status: 'ON TIME' },
      { bullets: [['2','#ee352e'],['3','#ee352e']], dest: 'BROOKLYN DUMBO / CLARK ST',      eta: '3 MIN', status: 'ON TIME' },
      { bullets: [['A','#2850ad'],['C','#2850ad']], dest: 'HIGH ST • GRAND CENTRAL LINK',   eta: '6 MIN', status: 'ON TIME' }
    ];
    rows.forEach((row, ri) => {
      const ry = 114 + ri * 48;
      if (ri > 0) {
        x.strokeStyle = 'rgba(148,163,184,0.14)'; x.lineWidth = 1;
        x.beginPath(); x.moveTo(32, ry - 24); x.lineTo(992, ry - 24); x.stroke();
      }
      row.bullets.forEach(([bLbl, bCol], bi) => {
        const bx = 54 + bi * 42;
        x.fillStyle = bCol; x.beginPath(); x.arc(bx, ry, 16, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#ffffff'; x.font = '900 18px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText(bLbl, bx, ry + 1);
      });
      x.fillStyle = '#f1f5f9'; x.font = '800 22px monospace'; x.textAlign = 'left';
      x.fillText(row.dest, 132, ry + 1);
      x.fillStyle = '#f0be4a'; x.font = '900 23px monospace'; x.textAlign = 'right';
      x.fillText(row.eta, 982, ry - 5);
      x.fillStyle = '#34d399'; x.font = '800 11px monospace';
      x.fillText(row.status, 982, ry + 13);
    });
    out.fultonBoard = makeTex(c, true);
  }
  // NYPD 1st Precinct Fascia Signboard (512x128 — Official NYC Navy Blue, Crisp White & Gold)
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#091b38'; x.fillRect(0, 0, 512, 128);
    x.strokeStyle = '#e5b93c'; x.lineWidth = 5; x.strokeRect(6, 6, 500, 116);
    x.fillStyle = '#144282'; x.fillRect(10, 10, 492, 22);
    x.fillStyle = '#e5b93c'; x.font = '900 13px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('POLICE DEPARTMENT • CITY OF NEW YORK', 256, 22);
    x.fillStyle = '#ffffff'; x.font = '900 40px sans-serif';
    x.fillText('NYPD  •  1ST PRECINCT', 256, 68);
    x.fillStyle = '#7dd3fc'; x.font = '700 15px monospace';
    x.fillText('BROAD ST & FINANCIAL DISTRICT PATROL', 256, 106);
    out.nypdSign = makeTex(c, true);
  }
  // FDNY Engine 10 / Ladder 10 Firehouse Signboard (512x128 — Classic Crimson, Gold Leaf & Maltese Badge)
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#5c0e14'; x.fillRect(0, 0, 512, 128);
    x.strokeStyle = '#f5c841'; x.lineWidth = 5; x.strokeRect(6, 6, 500, 116);
    x.fillStyle = '#8c141d'; x.fillRect(10, 10, 492, 22);
    x.fillStyle = '#f5c841'; x.font = '900 13px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('FIRE DEPARTMENT • CITY OF NEW YORK', 256, 22);
    x.fillStyle = '#fff5e6'; x.font = '900 38px sans-serif';
    x.fillText('FDNY  •  ENGINE 10 / LADDER 10', 256, 68);
    x.fillStyle = '#fde68a'; x.font = '700 15px monospace';
    x.fillText('WALL ST TEN HOUSE • EMERGENCY APPARATUS BAY', 256, 106);
    out.fdnySign = makeTex(c, true);
  }
  // 19th-Century Lower Manhattan Damp Brick-Arched Sewer Masonry (256x256 with mortar, grime & moss patina!)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#25211d'; x.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 16; row++) {
      const y = row * 16, off = (row % 2) * 16;
      const damp = row >= 11 ? (row - 10) * 0.14 : 0;
      for (let col = -1; col < 9; col++) {
        const h = ((row * 37 + col * 53) & 31) - 15;
        const r = Math.max(24, Math.min(140, Math.round(96 + h - damp * 28)));
        const g = Math.max(24, Math.min(120, Math.round(54 + h * 0.55 + damp * 18)));
        const b = Math.max(20, Math.min(95,  Math.round(42 + h * 0.40 - damp * 6)));
        x.fillStyle = `rgb(${r},${g},${b})`;
        x.fillRect(col * 32 + off + 2, y + 2, 28, 12);
        // Subtle aged brick highlight & mortar pitting
        x.fillStyle = 'rgba(255,220,185,0.06)';
        x.fillRect(col * 32 + off + 2, y + 2, 28, 2);
      }
      x.fillStyle = 'rgba(18,16,14,0.48)'; x.fillRect(0, y, 256, 2);
    }
    // Lower damp moss & mineral seepage streaks near catwalk water-line
    const mg = x.createLinearGradient(0, 168, 0, 256);
    mg.addColorStop(0, 'rgba(22,52,32,0)');
    mg.addColorStop(0.55, 'rgba(22,56,34,0.38)');
    mg.addColorStop(1, 'rgba(14,42,26,0.72)');
    x.fillStyle = mg; x.fillRect(0, 168, 256, 88);
    out.sewerBrick = makeTex(c);
  }
  // NYC DEP / ConEd Industrial Stenciled B2 Sewer Trunk Junction Plaque (512x128)
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#141715'; x.fillRect(0, 0, 512, 128);
    x.strokeStyle = '#d97706'; x.lineWidth = 5; x.strokeRect(6, 6, 500, 116);
    x.fillStyle = '#292218'; x.fillRect(10, 10, 492, 24);
    x.fillStyle = '#f59e0b'; x.font = '900 13px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('NYC DEP • LOWER MANHATTAN B2 STORM & UTILITY TRUNK', 256, 23);
    x.fillStyle = '#fef3c7'; x.font = '900 32px monospace';
    x.fillText('B2 SEWER • BROAD & WALL', 256, 66);
    x.fillStyle = '#4ade80'; x.font = '800 14px monospace';
    x.fillText('PORT OUTFALL • BELLINI CELLAR • B1 SUBWAY • HQ • FED VAULT', 256, 104);
    out.sewerSign = makeTex(c, true);
  }
  // Step 87 (Nano Banana Look-Dev): Crisp 1024x512 Tier-4 Linux Root (/) Datacenter Wallboard (Zero Header Overlap!)
  {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
    // Matte Deep-Slate Datacenter Canvas w/ subtle engineering micro-grid & restrained bezel
    x.fillStyle = '#0b111b'; x.fillRect(0, 0, 1024, 512);
    x.strokeStyle = 'rgba(148,163,184,0.065)'; x.lineWidth = 1;
    for (let gx = 24; gx < 1024; gx += 28) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, 512); x.stroke(); }
    for (let gy = 24; gy < 512; gy += 28) { x.beginPath(); x.moveTo(0, gy); x.lineTo(1024, gy); x.stroke(); }
    x.strokeStyle = 'rgba(71,85,105,0.55)'; x.lineWidth = 3; x.strokeRect(14, 14, 996, 484);
    // Clean Header Bar w/ generous margins & zero overlap
    x.fillStyle = '#4fd1c5'; x.font = '900 24px sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle';
    x.fillText('LINUX ROOT (/) • QUANTINVESTS KERNEL & OPS ARCHITECTURE', 38, 48);
    x.fillStyle = '#94a3b8'; x.font = '700 13px monospace';
    x.fillText('SYSTEM ROOT DIRECTORY HIERARCHY // TIER-4 KERNEL & QUANT OPS', 38, 74);
    // Right-aligned subtle [E] badge pill cleanly separated from title
    x.fillStyle = '#122231'; x.fillRect(822, 34, 166, 30);
    x.strokeStyle = 'rgba(79,209,197,0.55)'; x.lineWidth = 1.5; x.strokeRect(822, 34, 166, 30);
    x.fillStyle = '#5eead4'; x.font = '800 13px monospace'; x.textAlign = 'center';
    x.fillText('INTERACTIVE [E]', 905, 49);
    // Centered Root "/" Node Card
    x.fillStyle = '#0f252a'; x.fillRect(432, 102, 160, 62);
    x.strokeStyle = '#38b2ac'; x.lineWidth = 2; x.strokeRect(432, 102, 160, 62);
    x.fillStyle = '#f8fafc'; x.font = '900 26px monospace'; x.textAlign = 'center';
    x.fillText('/', 512, 124);
    x.fillStyle = '#99f6e4'; x.font = '700 11px monospace';
    x.fillText('ROOT DIRECTORY', 512, 148);
    // 7 Generously-Spaced Directory Tree Cards matching Nano Banana Reference
    const dirs = [
      ['/bin',       'Essential binaries',  ['sh, ls, cat',     'coreutils'],     '#38bdf8'],
      ['/etc',       'System config',       ['sysctl.conf',     'network/hosts'], '#f5c841'],
      ['/var/log',   'Logs & metrics',      ['syslog / dmesg',  'telemetry.log'], '#f87171'],
      ['/proc',      'Kernel & proc state', ['cpuinfo/meminfo', 'kernel sched'],  '#a78bfa'],
      ['/dev',       'Hardware devices',    ['nvme0n1',         'eth0 / nic'],    '#34d399'],
      ['/opt/quant', 'HFT quant engine',    ['Quant Engine',    'Core Libs'],     '#2dd4bf'],
      ['/home',      'User environments',   ['ops-admin',       'quant-dev'],     '#cbd5e1']
    ];
    const cardW = 124, cardH = 114, gap = 14, totalW = dirs.length * cardW + (dirs.length - 1) * gap;
    const startX = Math.round((1024 - totalW) * 0.5);
    const busY = 194, cardY = 224;
    const firstCx = startX + cardW * 0.5, lastCx = startX + totalW - cardW * 0.5;
    x.strokeStyle = 'rgba(148,163,184,0.45)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(512, 164); x.lineTo(512, busY); x.moveTo(firstCx, busY); x.lineTo(lastCx, busY); x.stroke();
    dirs.forEach(([d, sub, items, col], i) => {
      const bx = startX + i * (cardW + gap), cx = bx + cardW * 0.5;
      x.strokeStyle = 'rgba(148,163,184,0.45)'; x.lineWidth = 1.8;
      x.beginPath(); x.moveTo(cx, busY); x.lineTo(cx, cardY); x.stroke();
      x.fillStyle = '#5eead4'; x.beginPath(); x.arc(cx, cardY, 3.5, 0, Math.PI * 2); x.fill();
      // Card body + thin top color accent strip
      x.fillStyle = '#131d2b'; x.fillRect(bx, cardY, cardW, cardH);
      x.strokeStyle = 'rgba(148,163,184,0.34)'; x.lineWidth = 1.5; x.strokeRect(bx, cardY, cardW, cardH);
      x.fillStyle = col; x.fillRect(bx + 1, cardY + 1, cardW - 2, 4);
      x.fillStyle = '#f8fafc'; x.font = '900 17px monospace'; x.textAlign = 'left';
      x.fillText(d, bx + 10, cardY + 24);
      x.fillStyle = '#94a3b8'; x.font = '700 10px sans-serif';
      x.fillText(sub, bx + 10, cardY + 44);
      // Indented tree children
      x.strokeStyle = 'rgba(148,163,184,0.35)'; x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(bx + 14, cardY + 56); x.lineTo(bx + 14, cardY + 96); x.stroke();
      items.forEach((it, ii) => {
        const iy = cardY + 72 + ii * 22;
        x.beginPath(); x.moveTo(bx + 14, iy); x.lineTo(bx + 22, iy); x.stroke();
        x.fillStyle = '#cbd5e1'; x.font = '700 11px monospace';
        x.fillText(it, bx + 26, iy);
      });
    });
    // Restrained Bottom Kernel Execution Stack Bar (Hardware -> Linux Kernel -> Bash Shell -> Quant Apps)
    x.fillStyle = '#0e1724'; x.fillRect(36, 376, 952, 92);
    x.strokeStyle = 'rgba(71,85,105,0.45)'; x.lineWidth = 1.5; x.strokeRect(36, 376, 952, 92);
    const layers = [
      ['1. HARDWARE',     'PCIe Gen5 • ECC • NIC', '#38bdf8', 154],
      ['2. LINUX KERNEL', 'PREEMPT_RT • cgroups',  '#34d399', 392],
      ['3. BASH SHELL',   'Pipes • Redirection',   '#f5c841', 630],
      ['4. QUANT APPS',   'Rust Crates • AI Core', '#a78bfa', 868]
    ];
    layers.forEach(([lbl, desc, col, lx], i) => {
      x.fillStyle = '#142131'; x.fillRect(lx - 96, 392, 192, 60);
      x.strokeStyle = col; x.lineWidth = 1.6; x.strokeRect(lx - 96, 392, 192, 60);
      x.fillStyle = col; x.font = '900 14px monospace'; x.textAlign = 'center';
      x.fillText(lbl, lx, 412);
      x.fillStyle = '#cbd5e1'; x.font = '700 11px monospace';
      x.fillText(desc, lx, 434);
      if (i < 3) { x.fillStyle = '#94a3b8'; x.font = '900 22px monospace'; x.fillText('→', lx + 119, 422); }
    });
    out.linuxFsWall = makeTex(c, true);
  }
  // Step 54: 3F Engineering Floor — Live Linux Bash Terminal & 20-Command Monitor (512x256, Video 2)
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#050a0f'; x.fillRect(0, 0, 512, 256);
    x.strokeStyle = '#00f2fe'; x.lineWidth = 3; x.strokeRect(3, 3, 506, 250);
    x.fillStyle = '#0d1a26'; x.fillRect(5, 5, 502, 26);
    x.fillStyle = '#ff5f56'; x.beginPath(); x.arc(18, 18, 4.5, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ffbd2e'; x.beginPath(); x.arc(32, 18, 4.5, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#27c93f'; x.beginPath(); x.arc(46, 18, 4.5, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#94a3b8'; x.font = '800 12px monospace'; x.textAlign = 'left'; x.textBaseline = 'middle';
    x.fillText('quant@wallst-hq-3f: ~ (bash)', 64, 18);
    const lines = [
      ['$ pwd && ls -la /etc /var/log', '#00e676'],
      ['/home/quant  ->  quant.conf  trading.log  .alpha_key', '#cbd5e1'],
      ['$ cat /var/log/trading.log | grep ERROR', '#00f2fe'],
      ['[ERR] PID 4092 rogue_arb_bot CPU 98.4% latency spike!', '#ff6b6b'],
      ['$ chmod +x deploy.sh && ps aux && kill 4092', '#f5c841'],
      ['[OK] Process 4092 terminated • permissions 755 locked', '#4ade80'],
      ['$ df -h && sudo apt update && man grep', '#a855f7'],
      ['3F LINUX CLUSTER READY • PRESS [E] TO RUN TASKS _', '#00f2fe']
    ];
    lines.forEach(([txt, col], idx) => {
      x.fillStyle = col; x.font = (idx % 2 === 0 ? '800 ' : '700 ') + '12.5px monospace';
      x.fillText(txt, 14, 52 + idx * 25);
    });
    out.linuxTermScreen = makeTex(c, true);
  }
  // 256x256 Rust Cargo Shipping Crate Texture (Cargo.toml, Rust gear emblem, crates.io stencil & wood slats)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const x = c.getContext('2d');
    // Warm timber/cardboard Cargo shipping crate base
    x.fillStyle = '#8b5e34'; x.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      x.fillStyle = (y / 32) % 2 === 0 ? 'rgba(255,220,170,0.08)' : 'rgba(20,12,6,0.12)';
      x.fillRect(0, y, 256, 30);
      x.fillStyle = 'rgba(25,14,6,0.45)';
      x.fillRect(0, y + 30, 256, 2);
    }
    // Reinforced dark steel outer frame & corner brackets
    x.strokeStyle = '#2b2017'; x.lineWidth = 14; x.strokeRect(7, 7, 242, 242);
    x.fillStyle = '#3a2d22';
    [[4,4],[228,4],[4,228],[228,228]].forEach(([bx,by]) => x.fillRect(bx, by, 24, 24));
    // Crisp dark shipping label panel
    x.fillStyle = '#181410'; x.fillRect(24, 26, 208, 204);
    x.strokeStyle = '#dea584'; x.lineWidth = 3; x.strokeRect(27, 29, 202, 198);
    // Rust orange/copper header bar
    x.fillStyle = '#ce422b'; x.fillRect(30, 32, 196, 36);
    x.fillStyle = '#fff7ed'; x.font = '900 22px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('RUST CARGO', 128, 51);
    // Stylized Rust Cog Wheel emblem
    x.save(); x.translate(128, 118);
    x.strokeStyle = '#f59e0b'; x.lineWidth = 7;
    x.beginPath(); x.arc(0, 0, 28, 0, Math.PI * 2); x.stroke();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      x.fillStyle = '#f59e0b';
      x.save(); x.rotate(a); x.fillRect(-4, -38, 8, 12); x.restore();
    }
    x.fillStyle = '#fef3c7'; x.font = '900 26px monospace'; x.fillText('R', 0, 2);
    x.restore();
    // Cargo.toml & crates.io stencil footer
    x.fillStyle = '#00f2fe'; x.font = '800 16px monospace';
    x.fillText('Cargo.toml • CRATE', 128, 174);
    x.fillStyle = '#94a3b8'; x.font = '700 13px monospace';
    x.fillText('crates.io // [dependencies]', 128, 198);
    // Shipping barcode ticks
    x.fillStyle = '#e2e8f0';
    for (let bx = 46; bx < 210; bx += 6) {
      x.fillRect(bx, 210, (bx % 12 === 0) ? 3 : 1.5, 10);
    }
    out.cargoCrate = makeTex(c);
  }
  // 256x256 Weathered Harbor Pier Timber Boardwalk Decking Texture (Step 64!)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#5f4936'; x.fillRect(0, 0, 256, 256);
    for (let py = 0; py < 256; py += 16) {
      const tone = 82 + ((py * 19) % 24);
      x.fillStyle = `rgb(${tone + 18}, ${tone + 2}, ${tone - 14})`;
      x.fillRect(0, py, 256, 14);
      // Subtle weathered wood grain streaks
      x.fillStyle = 'rgba(255,235,205,0.06)';
      x.fillRect(0, py + 3, 256, 2);
      x.fillStyle = 'rgba(22,15,9,0.22)';
      x.fillRect(0, py + 10, 256, 2);
      // Deep plank gap seam
      x.fillStyle = '#241a12';
      x.fillRect(0, py + 14, 256, 2);
      // Staggered butt-joint + galvanized deck nail pairs
      const jx = ((py * 43) % 192) + 32;
      x.fillStyle = '#241a12'; x.fillRect(jx, py, 2, 14);
      x.fillStyle = '#333840';
      for (const nx of [jx - 7, jx + 7]) {
        x.fillRect(nx, py + 3, 2, 2);
        x.fillRect(nx, py + 9, 2, 2);
      }
    }
    out.pierDeck = makeTex(c);
  }
  // 256x256 Industrial Grey Acoustic Office Cubicle Fabric + Aluminum Frame + Sprint Sticky Notes (Step 66!)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#5c636e'; x.fillRect(0, 0, 256, 256);
    // Fine woven acoustic fabric grain
    for (let y = 0; y < 256; y += 3) {
      x.fillStyle = (y % 6 === 0) ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.055)';
      x.fillRect(0, y, 256, 2);
    }
    for (let gx = 0; gx < 256; gx += 4) {
      x.fillStyle = (gx % 8 === 0) ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.035)';
      x.fillRect(gx, 0, 2, 256);
    }
    // Lower darker kickplate rail & upper brushed-aluminum cubicle cap frame
    x.fillStyle = '#2d323a'; x.fillRect(0, 224, 256, 32);
    x.fillStyle = '#9aa3b2'; x.fillRect(0, 0, 256, 12);
    x.fillStyle = '#3b424d'; x.fillRect(0, 12, 256, 5);
    x.fillStyle = '#737c8c'; x.fillRect(0, 0, 8, 256); x.fillRect(248, 0, 8, 256);
    // Mid-height tack strip & subtle pinned dev sprint sticky notes
    x.fillStyle = '#3e4550'; x.fillRect(8, 124, 240, 6);
    const notes = [
      [26, 36, 34, 34, '#fde047'], [68, 42, 30, 30, '#67e8f9'],
      [112, 34, 36, 32, '#f9a8d4'], [166, 40, 32, 32, '#86efac'], [206, 36, 28, 30, '#fde047']
    ];
    for (const [nx, ny, nw, nh, col] of notes) {
      x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(nx + 2, ny + 2, nw, nh);
      x.fillStyle = col; x.fillRect(nx, ny, nw, nh);
      x.fillStyle = 'rgba(15,23,42,0.45)';
      x.fillRect(nx + 5, ny + 9, nw - 10, 3);
      x.fillRect(nx + 5, ny + 16, nw - 14, 3);
      x.fillRect(nx + 5, ny + 23, nw - 12, 2);
    }
    out.cubicleFabric = makeTex(c);
  }
  // 256x256 Live AI Coding Agent IDE & Terminal Monitor Screen (VS Code / Claude Code / Agent Telemetry!)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#090e17'; x.fillRect(0, 0, 256, 256);
    // Top IDE tab bar
    x.fillStyle = '#111827'; x.fillRect(0, 0, 256, 24);
    x.fillStyle = '#00f2fe'; x.fillRect(6, 21, 74, 3);
    x.fillStyle = '#e2e8f0'; x.font = 'bold 11px monospace';
    x.fillText('agent_main.rs', 10, 16);
    x.fillStyle = '#4ade80'; x.fillText('● AI ACTIVE', 168, 16);
    // Left File Explorer sidebar
    x.fillStyle = '#0d1420'; x.fillRect(0, 24, 52, 168);
    for (let i = 0; i < 9; i++) {
      x.fillStyle = i === 2 ? '#1e3a5f' : '#1e293b';
      x.fillRect(6, 32 + i * 16, 40, 9);
    }
    // Main syntax-highlighted code editor lines
    const codeCols = ['#38bdf8', '#a855f7', '#4ade80', '#f5c841', '#e2e8f0', '#fb7185'];
    for (let r = 0; r < 11; r++) {
      const y = 34 + r * 14;
      const indent = (r % 4) * 10;
      x.fillStyle = codeCols[r % codeCols.length];
      x.fillRect(60 + indent, y, 36 + ((r * 29) % 44), 6);
      x.fillStyle = codeCols[(r + 2) % codeCols.length];
      x.fillRect(114 + indent, y, 28 + ((r * 19) % 58), 6);
    }
    // Bottom AI Agent Terminal & Build Progress Bar
    x.fillStyle = '#060a10'; x.fillRect(0, 192, 256, 64);
    x.fillStyle = '#1f2937'; x.fillRect(0, 192, 256, 2);
    x.fillStyle = '#4ade80'; x.font = 'bold 10px monospace';
    x.fillText('> cargo build --release [OK]', 8, 210);
    x.fillStyle = '#38bdf8';
    x.fillText('> AGENT SYNC: 142 tok/s • 0 ERR', 8, 226);
    x.fillStyle = '#1e293b'; x.fillRect(8, 236, 240, 10);
    x.fillStyle = '#00e676'; x.fillRect(8, 236, 196, 10);
    out.agentDeskCode = makeTex(c, true);
  }
  // Step 67: QIIQ (QuantInvests IQ) 4F Mining Floor Hero Wallboard Texture (512x256, Power-of-Two!)
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
    const bg = x.createLinearGradient(0, 0, 512, 256);
    bg.addColorStop(0, '#060c1a'); bg.addColorStop(0.55, '#0b1429'); bg.addColorStop(1, '#120a24');
    x.fillStyle = bg; x.fillRect(0, 0, 512, 256);
    // Subtle blueprint grid
    x.strokeStyle = 'rgba(0, 242, 254, 0.08)'; x.lineWidth = 1;
    for (let gx = 0; gx < 512; gx += 32) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, 256); x.stroke(); }
    for (let gy = 0; gy < 256; gy += 32) { x.beginPath(); x.moveTo(0, gy); x.lineTo(512, gy); x.stroke(); }
    // Top cyan accent header bar
    x.fillStyle = '#00f2fe'; x.fillRect(0, 0, 512, 4);
    x.fillStyle = '#a855f7'; x.fillRect(0, 252, 512, 4);

    // Left Hero Emblem: Faithful 2D render of the user's QIIQ 3D Sculpture (Metal Frame + Cyan Neon Core!)
    const ex = 98, ey = 122;
    const glow = x.createRadialGradient(ex, ey, 8, ex, ey, 84);
    glow.addColorStop(0, 'rgba(0, 242, 254, 0.42)');
    glow.addColorStop(0.6, 'rgba(56, 189, 248, 0.14)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    x.fillStyle = glow; x.beginPath(); x.arc(ex, ey, 84, 0, Math.PI * 2); x.fill();
    // Twin arched stand
    x.strokeStyle = '#94a3b8'; x.lineWidth = 7; x.lineCap = 'round';
    x.beginPath(); x.moveTo(ex - 46, ey + 78); x.quadraticCurveTo(ex, ey + 48, ex + 46, ey + 78); x.stroke();
    x.strokeStyle = '#00f2fe'; x.lineWidth = 2.5;
    x.beginPath(); x.moveTo(ex - 42, ey + 78); x.quadraticCurveTo(ex, ey + 52, ex + 42, ey + 78); x.stroke();
    // Outer split Q ring + curled Q-tail hook
    x.strokeStyle = '#cbd5e1'; x.lineWidth = 10;
    x.beginPath(); x.arc(ex, ey, 54, 0.42, Math.PI * 2 - 0.46, false); x.stroke();
    x.beginPath(); x.moveTo(ex + 41, ey + 34); x.quadraticCurveTo(ex + 74, ey + 28, ex + 64, ey - 10); x.stroke();
    x.strokeStyle = '#00f2fe'; x.lineWidth = 3.5;
    x.beginPath(); x.arc(ex, ey, 49, 0.45, Math.PI * 2 - 0.48, false); x.stroke();
    x.beginPath(); x.moveTo(ex + 40, ey + 30); x.quadraticCurveTo(ex + 68, ey + 24, ex + 60, ey - 8); x.stroke();
    // Inner crescent arc
    x.strokeStyle = '#e2e8f0'; x.lineWidth = 8;
    x.beginPath(); x.arc(ex, ey - 6, 30, 1.15, Math.PI * 2 - 0.18, false); x.stroke();
    x.strokeStyle = '#38bdf8'; x.lineWidth = 3;
    x.beginPath(); x.arc(ex, ey - 6, 26, 1.18, Math.PI * 2 - 0.20, false); x.stroke();
    // Central vertical titanium spine + neon edge
    x.fillStyle = '#94a3b8'; x.fillRect(ex - 5, ey - 72, 10, 134);
    x.fillStyle = '#00f2fe'; x.fillRect(ex - 1.5, ey - 70, 3, 130);

    // Right Telemetry & Brand Typography
    x.fillStyle = '#00f2fe'; x.font = '900 32px sans-serif'; x.textBaseline = 'middle';
    x.fillText('QIIQ', 194, 48);
    x.fillStyle = '#f8fafc'; x.font = '800 16px sans-serif';
    x.fillText('QUANTINVESTS IQ • 4F MINING', 280, 48);
    x.fillStyle = '#94a3b8'; x.font = '700 12px monospace';
    x.fillText('SIMULATED COMPUTE BLOCKS • FORGE • STORE • LEDGER', 194, 78);
    const cards = [
      [194, 102, 146, 56, '#0d2238', '#00f2fe', 'BLOCK REWARD', '60s POOL SPLIT'],
      [350, 102, 146, 56, '#23143c', '#c084fc', 'RIG FORGE', 'MERGE → MYTHIC'],
      [194, 170, 146, 56, '#0e2d26', '#4ade80', 'CRYO COOLANT', 'CONED -50% DRAIN'],
      [350, 170, 146, 56, '#361a1a', '#fbbf24', 'FLASH STORE', 'PRESS [Q] / [E]']
    ];
    cards.forEach(([cx0, cy0, cw, ch, bgC, fgC, t1, t2]) => {
      x.fillStyle = bgC; x.fillRect(cx0, cy0, cw, ch);
      x.strokeStyle = fgC; x.lineWidth = 1.6; x.strokeRect(cx0 + 1, cy0 + 1, cw - 2, ch - 2);
      x.fillStyle = fgC; x.font = '900 11px monospace'; x.fillText(t1, cx0 + 10, cy0 + 20);
      x.fillStyle = '#e2e8f0'; x.font = '800 12px monospace'; x.fillText(t2, cx0 + 10, cy0 + 40);
    });
    out.qiiqWall = makeTex(c, true);
  }
  // Step 82: Custom 75% Mechanical Keyboard Top Plate Texture (512x256, Power-of-Two!)
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
    // Anodized dark-gunmetal CNC aluminum bezel + recessed switch plate w/ subtle cyan backlight bleed in key gaps
    x.fillStyle = '#1b1e24'; x.fillRect(0, 0, 512, 256);
    x.strokeStyle = '#323842'; x.lineWidth = 4; x.strokeRect(4, 4, 504, 248);
    x.fillStyle = '#09242d'; x.fillRect(14, 14, 484, 228); // Subtle recessed switch-plate backlight
    const drawKey = (kx, ky, kw, kh, topCol, sideCol, label = '', accentLed = '#19b6c8') => {
      // Subtle underglow halo in the 2px gap around each keycap
      x.fillStyle = accentLed; x.globalAlpha = 0.28; x.fillRect(kx - 1, ky - 1, kw + 2, kh + 2); x.globalAlpha = 1.0;
      x.fillStyle = sideCol; x.fillRect(kx, ky, kw, kh);
      x.fillStyle = topCol;  x.fillRect(kx + 2, ky + 2, kw - 4, kh - 6);
      x.fillStyle = 'rgba(255,255,255,0.06)'; x.fillRect(kx + 3, ky + 2, kw - 6, 3);
      if (label) {
        x.fillStyle = '#cbd5e1'; x.font = 'bold 9px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText(label, kx + kw * 0.5, ky + kh * 0.45);
      }
    };
    const u = 30.2, gap = 3, ox = 17, oy = 18;
    // Row 0: ESC (terracotta accent) + F1-F12 + DEL + Rotary Knob recess
    drawKey(ox, oy, u - gap, 32, '#b4532a', '#7c2d12', 'ESC', '#f59e0b');
    const fLabels = ['F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11','F12','DEL'];
    for (let i = 0; i < fLabels.length; i++) {
      const gx = ox + (i + 1.25) * u;
      drawKey(gx, oy, u - gap, 32, (i >= 4 && i <= 7) ? '#2a303a' : '#232830', '#12151a', fLabels[i]);
    }
    // Circular rotary knob housing in top-right corner
    x.fillStyle = '#0f1217'; x.beginPath(); x.arc(478, 34, 15, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#b69044'; x.beginPath(); x.arc(478, 34, 11, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#6b5324'; x.lineWidth = 2; x.beginPath(); x.arc(478, 34, 8, 0, Math.PI * 2); x.stroke();
    // Row 1: Number row + Backspace + Home
    const r1 = ['`','1','2','3','4','5','6','7','8','9','0','-','='];
    for (let i = 0; i < r1.length; i++) drawKey(ox + i * u, oy + 38, u - gap, 34, '#242932', '#13161c', r1[i]);
    drawKey(ox + 13 * u, oy + 38, 1.85 * u - gap, 34, '#1c2028', '#0f1217', 'BKSP');
    drawKey(ox + 14.85 * u, oy + 38, u - gap, 34, '#1c2028', '#0f1217', 'HM');
    // Row 2: TAB + QWERTY + \ + PgUp
    drawKey(ox, oy + 76, 1.45 * u - gap, 34, '#1c2028', '#0f1217', 'TAB');
    const r2 = ['Q','W','E','R','T','Y','U','I','O','P','[',']'];
    for (let i = 0; i < r2.length; i++) drawKey(ox + (1.45 + i) * u, oy + 76, u - gap, 34, '#242932', '#13161c', r2[i]);
    drawKey(ox + 13.45 * u, oy + 76, 1.4 * u - gap, 34, '#242932', '#13161c', '\\');
    drawKey(ox + 14.85 * u, oy + 76, u - gap, 34, '#1c2028', '#0f1217', 'PU');
    // Row 3: CAPS + ASDF + Amber ENTER + PgDn
    drawKey(ox, oy + 114, 1.75 * u - gap, 34, '#1c2028', '#0f1217', 'CAPS');
    const r3 = ['A','S','D','F','G','H','J','K','L',';',"'"];
    for (let i = 0; i < r3.length; i++) drawKey(ox + (1.75 + i) * u, oy + 114, u - gap, 34, '#242932', '#13161c', r3[i]);
    drawKey(ox + 12.75 * u, oy + 114, 2.1 * u - gap, 34, '#9a5b1e', '#653810', 'ENTER', '#f59e0b');
    drawKey(ox + 14.85 * u, oy + 114, u - gap, 34, '#1c2028', '#0f1217', 'PD');
    // Row 4: SHIFT + ZXCV + SHIFT + UP + END
    drawKey(ox, oy + 152, 2.2 * u - gap, 34, '#1c2028', '#0f1217', 'SHIFT');
    const r4 = ['Z','X','C','V','B','N','M',',','.','/'];
    for (let i = 0; i < r4.length; i++) drawKey(ox + (2.2 + i) * u, oy + 152, u - gap, 34, '#242932', '#13161c', r4[i]);
    drawKey(ox + 12.2 * u, oy + 152, 1.65 * u - gap, 34, '#1c2028', '#0f1217', 'SHFT');
    drawKey(ox + 13.85 * u, oy + 152, u - gap, 34, '#29303b', '#13161c', '▲');
    drawKey(ox + 14.85 * u, oy + 152, u - gap, 34, '#1c2028', '#0f1217', 'END');
    // Row 5: CTRL/WIN/ALT + SPACEBAR + ALT/FN + Arrow Cluster
    drawKey(ox, oy + 190, 1.25 * u - gap, 34, '#1c2028', '#0f1217', 'CTL');
    drawKey(ox + 1.25 * u, oy + 190, 1.25 * u - gap, 34, '#1c2028', '#0f1217', 'WIN');
    drawKey(ox + 2.50 * u, oy + 190, 1.25 * u - gap, 34, '#1c2028', '#0f1217', 'ALT');
    drawKey(ox + 3.75 * u, oy + 190, 6.25 * u - gap, 34, '#282e38', '#14171d', '');
    drawKey(ox + 10.0 * u, oy + 190, 1.25 * u - gap, 34, '#1c2028', '#0f1217', 'ALT');
    drawKey(ox + 11.25 * u, oy + 190, 1.25 * u - gap, 34, '#1c2028', '#0f1217', 'FN');
    drawKey(ox + 12.85 * u, oy + 190, u - gap, 34, '#29303b', '#13161c', '◀');
    drawKey(ox + 13.85 * u, oy + 190, u - gap, 34, '#29303b', '#13161c', '▼');
    drawKey(ox + 14.85 * u, oy + 190, u - gap, 34, '#29303b', '#13161c', '▶');
    out.keyboard = makeTex(c, true);
  }
  // Step 82: Custom Quant Workstation PC Mesh Front Intake Panel Texture (256x512, Power-of-Two!)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
    x.fillStyle = '#12151a'; x.fillRect(0, 0, 256, 512);
    // Machined brushed-aluminum chamfer perimeter + top front-I/O strip
    x.strokeStyle = '#2d333d'; x.lineWidth = 8; x.strokeRect(4, 4, 248, 504);
    x.fillStyle = '#1c2129'; x.fillRect(16, 14, 224, 34);
    // Power ring LED + USB-C + 2x USB-A + 3.5mm jacks
    x.strokeStyle = '#22d3ee'; x.lineWidth = 2.5; x.beginPath(); x.arc(42, 31, 8, 0, Math.PI * 2); x.stroke();
    x.fillStyle = '#090b0f'; x.fillRect(74, 25, 22, 11); x.fillRect(106, 25, 22, 11);
    x.fillStyle = '#0ea5e9'; x.fillRect(76, 27, 18, 3);  x.fillRect(108, 27, 18, 3);
    x.fillStyle = '#090b0f'; x.fillRect(142, 27, 18, 7); // USB-C
    x.beginPath(); x.arc(182, 31, 4, 0, Math.PI * 2); x.arc(198, 31, 4, 0, Math.PI * 2); x.fill();
    // Recessed dark airflow intake chamber + 3 glowing 120mm curved-blade intake fans!
    x.fillStyle = '#07090d'; x.fillRect(22, 58, 212, 396);
    for (const fy of [126, 256, 386]) {
      // Subtle cool-cyan ARGB perimeter ring behind mesh
      const g = x.createRadialGradient(128, fy, 38, 128, fy, 64);
      g.addColorStop(0, 'rgba(6, 182, 212, 0.0)');
      g.addColorStop(0.72, 'rgba(34, 211, 238, 0.36)');
      g.addColorStop(0.86, 'rgba(56, 189, 248, 0.65)');
      g.addColorStop(1, 'rgba(6, 182, 212, 0.0)');
      x.fillStyle = g; x.beginPath(); x.arc(128, fy, 64, 0, Math.PI * 2); x.fill();
      // 7 Curved dark-composite fan blades
      x.save(); x.translate(128, fy);
      for (let b = 0; b < 7; b++) {
        x.rotate((Math.PI * 2) / 7);
        x.fillStyle = '#181d26';
        x.beginPath(); x.moveTo(10, -4); x.quadraticCurveTo(38, -16, 52, 6); x.quadraticCurveTo(30, 12, 10, 5); x.fill();
      }
      x.fillStyle = '#252b36'; x.beginPath(); x.arc(0, 0, 15, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#64748b'; x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, 11, 0, Math.PI * 2); x.stroke();
      x.restore();
    }
    // Fine dark perforated airflow mesh overlay across the entire intake bay
    x.fillStyle = 'rgba(14, 17, 22, 0.68)';
    for (let my = 60; my < 454; my += 6) x.fillRect(22, my, 212, 2.5);
    for (let mx = 24; mx < 234; mx += 6) x.fillRect(mx, 58, 2.5, 396);
    // Subtle brushed-aluminum bottom nameplate badge
    x.fillStyle = '#1d222b'; x.fillRect(68, 468, 120, 24);
    x.fillStyle = '#94a3b8'; x.font = 'bold 11px monospace'; x.textAlign = 'center';
    x.fillText('QI // WORKSTATION', 128, 484);
    out.pcFront = makeTex(c, true);
  }
  // Soft Volumetric Steam & Smoke Billboard Puff Sprite (256x256 RGBA w/ feathered multi-lobe cloud alpha — zero blocky cubes!)
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
    g.clearRect(0, 0, 256, 256);
    const lobes = [
      [128, 128, 114, 0.42],
      [102, 116,  76, 0.34],
      [156, 122,  74, 0.32],
      [124,  94,  68, 0.30],
      [134, 158,  72, 0.28],
      [ 92, 148,  58, 0.24],
      [164, 148,  56, 0.22],
      [128, 126,  46, 0.32]
    ];
    for (const [lx, ly, lr, a] of lobes) {
      const rg = g.createRadialGradient(lx, ly, lr * 0.06, lx, ly, lr);
      rg.addColorStop(0.0, `rgba(255,255,255,${a})`);
      rg.addColorStop(0.45, `rgba(255,255,255,${(a * 0.58).toFixed(3)})`);
      rg.addColorStop(0.78, `rgba(255,255,255,${(a * 0.16).toFixed(3)})`);
      rg.addColorStop(1.0, 'rgba(255,255,255,0)');
      g.fillStyle = rg;
      g.beginPath(); g.arc(lx, ly, lr, 0, Math.PI * 2); g.fill();
    }
    out.steamPuff = makeTex(c, true);
  }
  // Step 115: Salvaged Rust Minicopter Analog/Backlit Avionics Instrument Cluster (512x256 Power-of-Two, Nano Banana Look-Dev!)
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
    // Weathered dark gunmetal sheet-metal chassis + chamfered rivet border
    x.fillStyle = '#181b20'; x.fillRect(0, 0, 512, 256);
    const pat = x.createLinearGradient(0, 0, 512, 256);
    pat.addColorStop(0, 'rgba(92,58,36,0.22)'); pat.addColorStop(0.5, 'rgba(20,24,30,0.0)'); pat.addColorStop(1, 'rgba(84,48,28,0.24)');
    x.fillStyle = pat; x.fillRect(0, 0, 512, 256);
    x.strokeStyle = '#3b414c'; x.lineWidth = 8; x.strokeRect(8, 8, 496, 240);
    x.strokeStyle = '#0c0e12'; x.lineWidth = 3; x.strokeRect(16, 16, 480, 224);
    // Corner slotted steel panel screws
    for (const [rx, ry] of [[28, 28], [484, 28], [28, 228], [484, 228], [256, 24], [256, 232]]) {
      x.fillStyle = '#4b5563'; x.beginPath(); x.arc(rx, ry, 7, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#111827'; x.lineWidth = 2; x.beginPath(); x.moveTo(rx - 4, ry - 2); x.lineTo(rx + 4, ry + 2); x.stroke();
    }
    const drawBezel = (cx, cy, r) => {
      x.fillStyle = '#0a0c10'; x.beginPath(); x.arc(cx, cy, r + 6, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#47505c'; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, r + 4, 0, Math.PI * 2); x.stroke();
      x.fillStyle = '#0f1318'; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
    };
    // 1. Left Large Dial: Altimeter / Airspeed Indicator (cx=116, cy=88, r=50)
    drawBezel(116, 88, 50);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      x.strokeStyle = i % 3 === 0 ? '#e2e8f0' : '#64748b'; x.lineWidth = i % 3 === 0 ? 3 : 1.5;
      x.beginPath(); x.moveTo(116 + Math.cos(a) * 36, 88 + Math.sin(a) * 36); x.lineTo(116 + Math.cos(a) * 46, 88 + Math.sin(a) * 46); x.stroke();
    }
    x.fillStyle = '#94a3b8'; x.font = 'bold 11px monospace'; x.textAlign = 'center'; x.fillText('ALT', 116, 118);
    x.strokeStyle = '#f8fafc'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(116, 88); x.lineTo(116 + 26, 88 - 22); x.stroke();
    x.strokeStyle = '#38bdf8'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(116, 88); x.lineTo(116 - 14, 88 - 24); x.stroke();
    x.fillStyle = '#cbd5e1'; x.beginPath(); x.arc(116, 88, 5, 0, Math.PI * 2); x.fill();

    // 2. Center Large Dial: Artificial Horizon Attitude Indicator (cx=256, cy=88, r=50)
    drawBezel(256, 88, 50);
    x.save(); x.beginPath(); x.arc(256, 88, 48, 0, Math.PI * 2); x.clip();
    x.fillStyle = '#0284c7'; x.fillRect(204, 38, 104, 52); // Sky blue upper hemisphere
    x.fillStyle = '#7c4a26'; x.fillRect(204, 90, 104, 52); // Earth ochre lower hemisphere
    x.strokeStyle = '#f8fafc'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(206, 90); x.lineTo(306, 90); x.stroke();
    for (const dy of [-22, -11, 11, 22]) {
      const hw = Math.abs(dy) > 15 ? 14 : 22;
      x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 1.6;
      x.beginPath(); x.moveTo(256 - hw, 90 + dy); x.lineTo(256 + hw, 90 + dy); x.stroke();
    }
    x.restore();
    // Amber miniature aircraft wings reticle
    x.strokeStyle = '#facc15'; x.lineWidth = 3.5;
    x.beginPath(); x.moveTo(228, 90); x.lineTo(246, 90); x.lineTo(250, 96); x.moveTo(284, 90); x.lineTo(266, 90); x.lineTo(262, 96); x.stroke();
    x.fillStyle = '#facc15'; x.beginPath(); x.arc(256, 90, 3.5, 0, Math.PI * 2); x.fill();

    // 3. Right Large Dial: Rotor RPM Tachometer (cx=396, cy=88, r=50)
    drawBezel(396, 88, 50);
    x.strokeStyle = '#22c55e'; x.lineWidth = 6; x.beginPath(); x.arc(396, 88, 41, Math.PI * 0.85, Math.PI * 1.95); x.stroke();
    x.strokeStyle = '#ef4444'; x.lineWidth = 6; x.beginPath(); x.arc(396, 88, 41, Math.PI * 1.95, Math.PI * 2.22); x.stroke();
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * 0.80 + (i / 10) * Math.PI * 1.42;
      x.strokeStyle = '#e2e8f0'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(396 + Math.cos(a) * 32, 88 + Math.sin(a) * 32); x.lineTo(396 + Math.cos(a) * 44, 88 + Math.sin(a) * 44); x.stroke();
    }
    x.fillStyle = '#86efac'; x.font = 'bold 11px monospace'; x.fillText('RPM', 396, 118);
    x.strokeStyle = '#fb923c'; x.lineWidth = 3.2; x.beginPath(); x.moveTo(396, 88); x.lineTo(396 + 26, 88 - 20); x.stroke();
    x.fillStyle = '#cbd5e1'; x.beginPath(); x.arc(396, 88, 5, 0, Math.PI * 2); x.fill();

    // 4. Lower Backlit Sub-Gauges: LGF Fuel & Oil Temp (cx=148 & cx=238, cy=190, r=30)
    for (const [gx, col, lbl, ang] of [[148, '#22c55e', 'LGF', -0.55], [238, '#f59e0b', 'TMP', -0.95]]) {
      drawBezel(gx, 190, 29);
      x.strokeStyle = col; x.lineWidth = 4.5; x.beginPath(); x.arc(gx, 190, 22, Math.PI * 0.85, Math.PI * 2.15); x.stroke();
      x.strokeStyle = '#ffffff'; x.lineWidth = 2.5;
      x.beginPath(); x.moveTo(gx, 190); x.lineTo(gx + Math.cos(ang) * 20, 190 + Math.sin(ang) * 20); x.stroke();
      x.fillStyle = col; x.font = 'bold 10px monospace'; x.fillText(lbl, gx, 212);
    }

    // 5. Lower-Right Industrial Switchgear Plate: 4 Metal Toggle Switches, Green Avionics LED & Glowing Red Master Lamp!
    x.fillStyle = '#111419'; x.fillRect(298, 156, 168, 66);
    x.strokeStyle = '#334155'; x.lineWidth = 2; x.strokeRect(298, 156, 168, 66);
    for (let si = 0; si < 4; si++) {
      const sx = 320 + si * 32;
      x.fillStyle = '#64748b'; x.beginPath(); x.arc(sx, 202, 7, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#e2e8f0'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(sx, 202); x.lineTo(sx + (si % 2 ? 4 : -3), 186); x.stroke();
      x.fillStyle = si === 0 ? '#22c55e' : '#38bdf8'; x.beginPath(); x.arc(sx, 172, 4.5, 0, Math.PI * 2); x.fill();
    }
    // Bright Red Master Warning / Rotor Armed Jewel Lamp
    const rg = x.createRadialGradient(446, 180, 2, 446, 180, 16);
    rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.35, '#ff453a'); rg.addColorStop(1, 'rgba(239,68,68,0)');
    x.fillStyle = rg; x.beginPath(); x.arc(446, 180, 16, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ef4444'; x.beginPath(); x.arc(446, 180, 7, 0, Math.PI * 2); x.fill();
    out.heliAvionics = makeTex(c, true);
  }
  // Step 119 (Nano Banana Bridges): NYC DOT Reflective Highway Overhead Gantry Signs (512x128 Power-of-Two!)
  const makeBridgeGantryTex = (line1, line2) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
    x.fillStyle = '#006241'; x.fillRect(0, 0, 512, 128);
    x.strokeStyle = '#f8fafc'; x.lineWidth = 7; x.strokeRect(8, 8, 496, 112);
    x.fillStyle = '#ffffff'; x.textAlign = 'center';
    x.font = 'bold 34px "Segoe UI", Arial, sans-serif'; x.fillText(line1, 256, 62);
    x.fillStyle = '#fde68a';
    x.font = 'bold 24px "Segoe UI", Arial, sans-serif'; x.fillText(line2, 256, 100);
    return makeTex(c, true);
  };
  out.bridgeGantryBK = makeBridgeGantryTex('BROOKLYN BRIDGE', '← TO MANHATTAN • WALL ST');
  out.bridgeGantryMH = makeBridgeGantryTex('MANHATTAN BRIDGE', '← TO MANHATTAN • CANAL ST');
  return out;
}
let tickerCanvas = null;
let ipadScreenCanvas = null;
const TEX = buildTextures();

function updateTickerTexture(borderCol, items) {
  const c = tickerCanvas;
  if (!c || !TEX.ticker) return;
  const x = c.getContext('2d');
  x.fillStyle = '#070c12'; x.fillRect(0, 0, 1024, 64);
  x.fillStyle = borderCol || '#00f2c3';
  x.fillRect(0, 0, 1024, 4); x.fillRect(0, 60, 1024, 4);
  x.fillStyle = 'rgba(255,255,255,0.045)';
  for (let gy = 6; gy < 60; gy += 4) x.fillRect(0, gy, 1024, 1);
  x.font = '900 23px monospace'; x.textBaseline = 'middle'; x.textAlign = 'left';
  let cx = 14;
  for (const [txt, col] of items) {
    x.fillStyle = col;
    x.fillText(txt, cx, 33);
    cx += x.measureText(txt).width + 20;
    if (cx > 1010) break;
  }
  gl.bindTexture(gl.TEXTURE_2D, TEX.ticker);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  gl.generateMipmap(gl.TEXTURE_2D);
}
updateTickerTexture('#00f2c3', [
  ['NYSE LIVE', '#f5c841'], ['•', '#475569'],
  ['NVDA +4.3%', '#46d278'], ['AAPL +1.9%', '#46d278'],
  ['TSLA -1.1%', '#ff5a4f'], ['MSFT +2.6%', '#46d278'],
  ['QUANTINVESTS AI +18.4%', '#00f2c3'], ['JPM +1.8%', '#46d278'], ['SPY +1.4%', '#46d278']
]);

// =========================================================================
// 4. GEOMETRY BATCHERS, COLLIDERS, FLOORS & MONUMENT INTERACTABLES
// =========================================================================
function mkGroup() { const b = {}; Object.keys(TEX).forEach(k => b[k] = []); return b; }
const baseWorld = mkGroup();
const procCity = mkGroup();     // Procedural city filler blocks (swappable when GeoJSON is imported!)
const exteriorShell = mkGroup();
const rustProps = mkGroup();

const colliders = [];   // { minX, maxX, minZ, maxZ, minY, maxY, doorId?, isProc? }
const floorZones = [];  // { minX, maxX, minZ, maxZ, y0, y1, axis }

// Data-driven Monument Spawners (resettable with "Reset Run"!)
const pickups = [];     // { id, kind:'fuse'|'green'|'blue'|'red', x, y, z, taken, label, col }
const lootCrates = [];  // { id, x, y, z, tier, col, scrap, tech, label, looted }
const buildingFootprints = []; // { x, z, w, d, h } for Procedural Cyanotype Blueprint
const geoState = {
  loaded: false,
  replaceProc: true,
  draws: [],
  polys: [],      // [ [ [x,z], ... ], ... ] for Blueprint Map rendering
  roads: [],      // [ [ [x,z], ... ], ... ]
  colliders: [],  // AABB colliders for imported GeoJSON buildings
  tris: 0,
  bCount: 0,
  rCount: 0
};

function pushV(arr, x, y, z, nx, ny, nz, u, v, c, em = 0) { arr.push(x,y,z,nx,ny,nz,u,v,c[0],c[1],c[2],em); }
function pushQ(arr, p0, p1, p2, p3, n, uv0, uv1, uv2, uv3, c, em = 0) {
  pushV(arr,p0[0],p0[1],p0[2],n[0],n[1],n[2],uv0[0],uv0[1],c,em);
  pushV(arr,p1[0],p1[1],p1[2],n[0],n[1],n[2],uv1[0],uv1[1],c,em);
  pushV(arr,p2[0],p2[1],p2[2],n[0],n[1],n[2],uv2[0],uv2[1],c,em);
  pushV(arr,p0[0],p0[1],p0[2],n[0],n[1],n[2],uv0[0],uv0[1],c,em);
  pushV(arr,p2[0],p2[1],p2[2],n[0],n[1],n[2],uv2[0],uv2[1],c,em);
  pushV(arr,p3[0],p3[1],p3[2],n[0],n[1],n[2],uv3[0],uv3[1],c,em);
}

function addBox(group, mat, cx, cy, cz, w, h, d, col = [1,1,1], opts = {}) {
  const arr = group[mat] || group.solid, hw = w/2, hh = h/2, hd = d/2;
  const rotY = opts.rotY || 0, ca = Math.cos(rotY), sa = Math.sin(rotY);
  const em = opts.emissive || 0, tile = opts.uvTile || 12;
  const uW = opts.uvStretch ? 1 : Math.max(0.25, w/tile), uH = opts.uvStretch ? 1 : Math.max(0.25, h/tile), uD = opts.uvStretch ? 1 : Math.max(0.25, d/tile);
  const pt = (lx, ly, lz) => [cx + lx*ca + lz*sa, cy + ly, cz - lx*sa + lz*ca];
  const rn = (nx, ny, nz) => [nx*ca + nz*sa, ny, -nx*sa + nz*ca];

  pushQ(arr, pt(-hw,-hh,hd),  pt(hw,-hh,hd),  pt(hw,hh,hd),  pt(-hw,hh,hd),  rn(0,0,1),  [0,0],[uW,0],[uW,uH],[0,uH], col, em);
  pushQ(arr, pt(hw,-hh,-hd),  pt(-hw,-hh,-hd),pt(-hw,hh,-hd),pt(hw,hh,-hd),  rn(0,0,-1), [0,0],[uW,0],[uW,uH],[0,uH], col, em);
  pushQ(arr, pt(hw,-hh,hd),   pt(hw,-hh,-hd), pt(hw,hh,-hd), pt(hw,hh,hd),   rn(1,0,0),  [0,0],[uD,0],[uD,uH],[0,uH], col, em);
  pushQ(arr, pt(-hw,-hh,-hd), pt(-hw,-hh,hd), pt(-hw,hh,hd), pt(-hw,hh,-hd), rn(-1,0,0), [0,0],[uD,0],[uD,uH],[0,uH], col, em);
  const isFacadeMat = (mat === 'skyscraper' || mat === 'towerWin' || mat === 'qiGlass');
  const roofMat = opts.roofMat || (isFacadeMat && group.solid ? 'solid' : mat);
  const roofCol = opts.roofCol || (isFacadeMat ? [0.28, 0.29, 0.31] : col);
  pushQ(group[roofMat], pt(-hw,hh,hd), pt(hw,hh,hd), pt(hw,hh,-hd), pt(-hw,hh,-hd), [0,1,0], [0,0],[uW,0],[uW,uD],[0,uD], roofCol, isFacadeMat ? 0 : em);
  if (opts.bottomFace) pushQ(arr, pt(-hw,-hh,-hd), pt(hw,-hh,-hd), pt(hw,-hh,hd), pt(-hw,-hh,hd), [0,-1,0], [0,0],[uW,0],[uW,uD],[0,uD], col, em);

  if (opts.collide && rotY === 0) {
    colliders.push({ minX: cx-hw, maxX: cx+hw, minZ: cz-hd, maxZ: cz+hd, minY: cy-hh, maxY: cy+hh, doorId: opts.doorId || null, isProc: !!opts.isProc });
  }
}

function addCylinder(group, mat, cx, cy, cz, rT, rB, h, segs, col = [1,1,1], em = 0) {
  const arr = group[mat], y0 = cy - h/2, y1 = cy + h/2;
  for (let i=0;i<segs;i++) {
    const a0=(i/segs)*Math.PI*2, a1=((i+1)/segs)*Math.PI*2, c0=Math.cos(a0), s0=Math.sin(a0), c1=Math.cos(a1), s1=Math.sin(a1);
    const p0=[cx+c0*rB,y0,cz+s0*rB], p1=[cx+c1*rB,y0,cz+s1*rB], p2=[cx+c1*rT,y1,cz+s1*rT], p3=[cx+c0*rT,y1,cz+s0*rT];
    const nx=(c0+c1)*0.5, nz=(s0+s1)*0.5, l=Math.hypot(nx,0.12,nz)||1;
    pushQ(arr, p0,p1,p2,p3, [nx/l,0.12/l,nz/l], [i/segs,0],[(i+1)/segs,0],[(i+1)/segs,h/8],[i/segs,h/8], col, em);
    if (rT > 0.05) { pushV(arr,cx,y1,cz,0,1,0,0.5,0.5,col,em); pushV(arr,p3[0],p3[1],p3[2],0,1,0,0,0,col,em); pushV(arr,p2[0],p2[1],p2[2],0,1,0,1,0,col,em); }
  }
}

function addGablePrism(group, matF, matR, cx, yB, cz, w, h, d, colF=[1,1,1], colR=[1,1,1]) {
  const hw=w/2, hd=d/2, zF=cz+hd, zB=cz-hd, topY=yB+h;
  pushV(group[matF], cx-hw,yB,zF, 0,0,1, 0,0, colF); pushV(group[matF], cx+hw,yB,zF, 0,0,1, 1,0, colF); pushV(group[matF], cx,topY,zF, 0,0,1, 0.5,1, colF);
  pushV(group[matF], cx+hw,yB,zB, 0,0,-1,0,0, colF); pushV(group[matF], cx-hw,yB,zB, 0,0,-1,1,0, colF); pushV(group[matF], cx,topY,zB, 0,0,-1,0.5,1, colF);
  const sl=Math.hypot(hw,h), nx=h/sl, ny=hw/sl;
  pushQ(group[matR], [cx+hw,yB,zF],[cx+hw,yB,zB],[cx,topY,zB],[cx,topY,zF], [nx,ny,0], [0,0],[d/6,0],[d/6,sl/6],[0,sl/6], colR);
  pushQ(group[matR], [cx-hw,yB,zB],[cx-hw,yB,zF],[cx,topY,zF],[cx,topY,zB], [-nx,ny,0],[0,0],[d/6,0],[d/6,sl/6],[0,sl/6], colR);
}

function addHippedRoof(group, mat, cx, yB, cz, wB, dB, wT, dT, h, col=[1,1,1]) {
  const arr=group[mat], yT=yB+h;
  const b0=[cx-wB/2,yB,cz+dB/2],b1=[cx+wB/2,yB,cz+dB/2],b2=[cx+wB/2,yB,cz-dB/2],b3=[cx-wB/2,yB,cz-dB/2];
  const t0=[cx-wT/2,yT,cz+dT/2],t1=[cx+wT/2,yT,cz+dT/2],t2=[cx+wT/2,yT,cz-dT/2],t3=[cx-wT/2,yT,cz-dT/2];
  pushQ(arr,b0,b1,t1,t0,[0,0.7,0.7],[0,0],[2,0],[2,1],[0,1],col);
  pushQ(arr,b1,b2,t2,t1,[0.7,0.7,0],[0,0],[2,0],[2,1],[0,1],col);
  pushQ(arr,b2,b3,t3,t2,[0,0.7,-0.7],[0,0],[2,0],[2,1],[0,1],col);
  pushQ(arr,b3,b0,t0,t3,[-0.7,0.7,0],[0,0],[2,0],[2,1],[0,1],col);
  pushQ(arr,t0,t1,t2,t3,[0,1,0],[0,0],[2,0],[2,2],[0,2],col);
}

// Smooth-shaded 3D oriented tapered limb/bone capsule connecting any two 3D joints p0 -> p1
function addLimbSegment(group, mat, p0, p1, r0, r1, segs, col = [1,1,1], em = 0) {
  const arr = group[mat];
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-4) return;
  const ax = dx / len, ay = dy / len, az = dz / len;
  // Build orthonormal frame (u, v) perpendicular to bone axis a
  const rx = Math.abs(ay) > 0.92 ? 1 : 0, ry = Math.abs(ay) > 0.92 ? 0 : 1, rz = 0;
  let ux = ry * az - rz * ay, uy = rz * ax - rx * az, uz = rx * ay - ry * ax;
  const ul = Math.hypot(ux, uy, uz) || 1;
  ux /= ul; uy /= ul; uz /= ul;
  const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;

  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
    const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    const n0x = c0 * ux + s0 * vx, n0y = c0 * uy + s0 * vy, n0z = c0 * uz + s0 * vz;
    const n1x = c1 * ux + s1 * vx, n1y = c1 * uy + s1 * vy, n1z = c1 * uz + s1 * vz;
    const b0 = [p0[0] + n0x * r0, p0[1] + n0y * r0, p0[2] + n0z * r0];
    const b1 = [p0[0] + n1x * r0, p0[1] + n1y * r0, p0[2] + n1z * r0];
    const t1 = [p1[0] + n1x * r1, p1[1] + n1y * r1, p1[2] + n1z * r1];
    const t0 = [p1[0] + n0x * r1, p1[1] + n0y * r1, p1[2] + n0z * r1];
    // Smooth Gouraud-interpolated curved cylinder normals
    pushV(arr, b0[0], b0[1], b0[2], n0x, n0y, n0z, i/segs, 0, col, em);
    pushV(arr, b1[0], b1[1], b1[2], n1x, n1y, n1z, (i+1)/segs, 0, col, em);
    pushV(arr, t1[0], t1[1], t1[2], n1x, n1y, n1z, (i+1)/segs, 1, col, em);
    pushV(arr, b0[0], b0[1], b0[2], n0x, n0y, n0z, i/segs, 0, col, em);
    pushV(arr, t1[0], t1[1], t1[2], n1x, n1y, n1z, (i+1)/segs, 1, col, em);
    pushV(arr, t0[0], t0[1], t0[2], n0x, n0y, n0z, i/segs, 1, col, em);
  }
}

// Smooth-shaded sculpted 3D ellipsoid (rounded heads, shoulder deltoids, knees, elbows, palms & domes)
function addEllipsoid(group, mat, cx, cy, cz, rx, ry, rz, rotY = 0, col = [1,1,1], em = 0, segs = 10, rings = 6) {
  const arr = group[mat];
  const ca = Math.cos(rotY), sa = Math.sin(rotY);
  const pt = (lat, lon) => {
    const cl = Math.cos(lat), sl = Math.sin(lat), co = Math.cos(lon), so = Math.sin(lon);
    const lx = cl * co * rx, ly = sl * ry, lz = cl * so * rz;
    const wx = cx + lx * ca + lz * sa, wy = cy + ly, wz = cz - lx * sa + lz * ca;
    const nlx = cl * co / rx, nly = sl / ry, nlz = cl * so / rz;
    const nl = Math.hypot(nlx, nly, nlz) || 1;
    const rnx = (nlx * ca + nlz * sa) / nl, rny = nly / nl, rnz = (-nlx * sa + nlz * ca) / nl;
    return [wx, wy, wz, rnx, rny, rnz];
  };
  for (let r = 0; r < rings; r++) {
    const lat0 = -Math.PI / 2 + (r / rings) * Math.PI;
    const lat1 = -Math.PI / 2 + ((r + 1) / rings) * Math.PI;
    for (let s = 0; s < segs; s++) {
      const lon0 = (s / segs) * Math.PI * 2;
      const lon1 = ((s + 1) / segs) * Math.PI * 2;
      const a = pt(lat0, lon0), b = pt(lat0, lon1), c = pt(lat1, lon1), d = pt(lat1, lon0);
      pushV(arr, a[0], a[1], a[2], a[3], a[4], a[5], 0, 0, col, em);
      pushV(arr, b[0], b[1], b[2], b[3], b[4], b[5], 1, 0, col, em);
      pushV(arr, c[0], c[1], c[2], c[3], c[4], c[5], 1, 1, col, em);
      pushV(arr, a[0], a[1], a[2], a[3], a[4], a[5], 0, 0, col, em);
      pushV(arr, c[0], c[1], c[2], c[3], c[4], c[5], 1, 1, col, em);
      pushV(arr, d[0], d[1], d[2], d[3], d[4], d[5], 0, 1, col, em);
    }
  }
}

// Smooth-shaded continuous 3D lofted sculpture mesh (connects arbitrary cross-section rings w/ averaged outward vertex normals & end-caps!)
function addLoftedSculpt(group, mat, rings, capStart = true, capEnd = true) {
  if (!rings || rings.length < 2) return;
  const arr = group[mat] || group.solid;
  const R = rings.length, M = rings[0].pts.length;
  const norms = [];
  for (let r = 0; r < R; r++) {
    const rN = [];
    const rPrev = Math.max(0, r - 1), rNext = Math.min(R - 1, r + 1);
    const cen = rings[r].center;
    for (let i = 0; i < M; i++) {
      const iPrev = (i - 1 + M) % M, iNext = (i + 1) % M;
      const p = rings[r].pts[i];
      const pL = rings[rPrev].pts[i], pR = rings[rNext].pts[i];
      const pU = rings[r].pts[iPrev], pD = rings[r].pts[iNext];
      const tx = pR[0] - pL[0], ty = pR[1] - pL[1], tz = pR[2] - pL[2];
      const bx = pD[0] - pU[0], by = pD[1] - pU[1], bz = pD[2] - pU[2];
      let nx = by * tz - bz * ty, ny = bz * tx - bx * tz, nz = bx * ty - by * tx;
      const nl = Math.hypot(nx, ny, nz);
      if (nl > 1e-5) { nx /= nl; ny /= nl; nz /= nl; }
      else {
        nx = p[0] - cen[0]; ny = p[1] - cen[1]; nz = p[2] - cen[2];
        const cl = Math.hypot(nx, ny, nz) || 1;
        nx /= cl; ny /= cl; nz /= cl;
      }
      // Guarantee outward-pointing normal relative to ring center
      if (nx * (p[0] - cen[0]) + ny * (p[1] - cen[1]) + nz * (p[2] - cen[2]) < 0) {
        nx = -nx; ny = -ny; nz = -nz;
      }
      rN.push([nx, ny, nz]);
    }
    norms.push(rN);
  }
  for (let r = 0; r < R - 1; r++) {
    const c0 = rings[r].col, c1 = rings[r + 1].col;
    const e0 = rings[r].em || 0, e1 = rings[r + 1].em || 0;
    const v0 = r / (R - 1), v1 = (r + 1) / (R - 1);
    for (let i = 0; i < M; i++) {
      const i1 = (i + 1) % M;
      const a = rings[r].pts[i], b = rings[r].pts[i1], c = rings[r + 1].pts[i1], d = rings[r + 1].pts[i];
      const na = norms[r][i], nb = norms[r][i1], nc = norms[r + 1][i1], nd = norms[r + 1][i];
      const u0 = i / M, u1 = (i + 1) / M;
      pushV(arr, a[0], a[1], a[2], na[0], na[1], na[2], u0, v0, c0, e0);
      pushV(arr, b[0], b[1], b[2], nb[0], nb[1], nb[2], u1, v0, c0, e0);
      pushV(arr, c[0], c[1], c[2], nc[0], nc[1], nc[2], u1, v1, c1, e1);
      pushV(arr, a[0], a[1], a[2], na[0], na[1], na[2], u0, v0, c0, e0);
      pushV(arr, c[0], c[1], c[2], nc[0], nc[1], nc[2], u1, v1, c1, e1);
      pushV(arr, d[0], d[1], d[2], nd[0], nd[1], nd[2], u0, v1, c1, e1);
    }
  }
  const emitCap = (ringIdx, dirSign) => {
    const rg = rings[ringIdx], c = rg.col, e = rg.em || 0;
    const nb = rings[ringIdx === 0 ? 1 : R - 2];
    let cx = rg.center[0] - nb.center[0], cy = rg.center[1] - nb.center[1], cz = rg.center[2] - nb.center[2];
    const cl = Math.hypot(cx, cy, cz) || 1;
    cx /= cl; cy /= cl; cz /= cl;
    const tip = [rg.center[0] + cx * 0.04, rg.center[1] + cy * 0.04, rg.center[2] + cz * 0.04];
    for (let i = 0; i < M; i++) {
      const i1 = (i + 1) % M;
      const p0 = rg.pts[i], p1 = rg.pts[i1], n0 = norms[ringIdx][i], n1 = norms[ringIdx][i1];
      pushV(arr, tip[0], tip[1], tip[2], cx, cy, cz, 0.5, 0.5, c, e);
      pushV(arr, p0[0], p0[1], p0[2], n0[0], n0[1], n0[2], 0, 0, c, e);
      pushV(arr, p1[0], p1[1], p1[2], n1[0], n1[1], n1[2], 1, 0, c, e);
    }
  };
  if (capStart) emitCap(0, -1);
  if (capEnd) emitCap(R - 1, 1);
}

// Step 89: Smooth-Lofted Animated Cast-Bronze NYSE Opening Bell + Articulated Clapper + Gavel + Chime Rings
function drawOpeningBell(group, cx, pivotY, cz, swingRad = 0, clapperRad = 0, gavelDrop = 0, glowPulse = 0) {
  const sinB = Math.sin(swingRad), cosB = Math.cos(swingRad);
  const bellColTop = [0.76 + glowPulse * 0.14, 0.58 + glowPulse * 0.12, 0.20 + glowPulse * 0.08];
  const bellColMid = [0.88 + glowPulse * 0.10, 0.70 + glowPulse * 0.10, 0.26 + glowPulse * 0.08];
  const bellColRim = [0.96, 0.80, 0.34];
  const bellEm = glowPulse * 0.38;

  // Classic cast-bronze tulip bell profile (dy below pivotY, radius)
  const profile = [
    [0.05, 0.045, bellColTop, bellEm * 0.6],   // Crown lug
    [0.10, 0.115, bellColTop, bellEm * 0.7],   // Upper shoulder
    [0.16, 0.168, bellColMid, bellEm * 0.8],   // Shoulder bead
    [0.24, 0.175, bellColTop, bellEm * 0.7],   // Sculpted waist top
    [0.36, 0.198, bellColMid, bellEm * 0.85],  // Waist mid
    [0.44, 0.224, bellColRim, bellEm * 0.95],  // Decorative double-band rib
    [0.52, 0.262, bellColMid, bellEm * 0.9],   // Concave sound-bow transition
    [0.60, 0.332, bellColRim, bellEm],         // Flared sound bow
    [0.66, 0.392, bellColRim, bellEm],         // Outer lip flare
    [0.69, 0.376, [0.58, 0.43, 0.14], bellEm * 0.4], // Thickened cast rim underside
  ];
  const M = 14;
  const rings = profile.map(([dy, rad, col, em]) => {
    // Rotate center & radial ring in Y-Z plane (bell swings toward/away from trading floor!)
    const rcY = pivotY - dy * cosB;
    const rcZ = cz + dy * sinB;
    const pts = [];
    for (let i = 0; i < M; i++) {
      const a = (i / M) * Math.PI * 2;
      const lx = Math.cos(a) * rad;
      const lz = Math.sin(a) * rad;
      pts.push([cx + lx, rcY + lz * sinB, rcZ + lz * cosB]);
    }
    return { center: [cx, rcY, rcZ], pts, col, em };
  });
  addLoftedSculpt(group, 'solid', rings, true, false);

  // Brass clevis hanger block & pivot axle pins inside the arch yoke
  addBox(group, 'solid', cx, pivotY + 0.02, cz, 0.16, 0.10, 0.12, [0.52, 0.39, 0.15]);
  addLimbSegment(group, 'solid', [cx - 0.16, pivotY + 0.02, cz], [cx + 0.16, pivotY + 0.02, cz], 0.026, 0.026, 6, [0.78, 0.62, 0.24]);

  // Articulated Hanging Brass Clapper Rod & Heavy Cast-Bronze Strike Ball
  const cSin = Math.sin(clapperRad), cCos = Math.cos(clapperRad);
  const cTop = [cx, pivotY - 0.10, cz];
  const cEnd = [cx, pivotY - 0.67 * cCos, cz + 0.67 * cSin];
  addLimbSegment(group, 'solid', cTop, cEnd, 0.018, 0.022, 6, [0.46, 0.34, 0.14]);
  addEllipsoid(group, 'solid', cEnd[0], cEnd[1] - 0.02, cEnd[2], 0.072, 0.072, 0.072, 0, [0.95, 0.78, 0.30], 0.15 + glowPulse * 0.45, 8, 6);

  // Animated Ceremonial Rosewood Gavel on Sounding Block (right of bell at cx+1.05, Z=cz+0.20)
  const gx = cx + 1.05, gy = 8.66, gz = cz + 0.20;
  const lift = Math.max(0, Math.min(1, gavelDrop));
  const pitch = 0.06 + lift * 0.68;
  const gTail = [gx + 0.28, gy + 0.05 + lift * 0.06, gz - 0.08];
  const gHead = [gx - 0.02, gy + 0.07 + Math.sin(pitch) * 0.34, gz + 0.02];
  addLimbSegment(group, 'solid', gTail, gHead, 0.018, 0.022, 6, [0.42, 0.21, 0.11]); // Turned rosewood handle
  // Double-ferrule rosewood gavel head perpendicular to handle
  addLimbSegment(group, 'solid', [gHead[0] - 0.02, gHead[1], gHead[2] - 0.11], [gHead[0] + 0.02, gHead[1], gHead[2] + 0.11], 0.048, 0.048, 8, [0.36, 0.16, 0.09]);
  addLimbSegment(group, 'solid', [gHead[0] - 0.01, gHead[1], gHead[2] - 0.055], [gHead[0] + 0.01, gHead[1], gHead[2] + 0.055], 0.051, 0.051, 8, [0.88, 0.72, 0.26]); // Brass center band

  // Ceremonial Crimson NYSE Push-Button glow pulse (left of bell at cx-0.88, Z=cz+0.18)
  const bx = cx - 0.88, bz = cz + 0.18;
  const btnPress = glowPulse > 0.65 ? 0.014 : 0;
  addEllipsoid(group, 'solid', bx, 8.695 - btnPress, bz, 0.058, 0.032, 0.058, 0, [0.95, 0.16 + glowPulse * 0.24, 0.14], 0.45 + glowPulse * 0.55, 8, 5);

  // Expanding Golden Acoustic Chime Rings when ringing!
  if (glowPulse > 0.04) {
    const waveR = 0.42 + (1.0 - glowPulse) * 1.15;
    const waveY = pivotY - 0.62;
    const wSegs = 16;
    for (let i = 0; i < wSegs; i++) {
      const a0 = (i / wSegs) * Math.PI * 2, a1 = ((i + 1) / wSegs) * Math.PI * 2;
      addLimbSegment(group, 'solid',
        [cx + Math.cos(a0) * waveR, waveY, cz + Math.sin(a0) * waveR],
        [cx + Math.cos(a1) * waveR, waveY, cz + Math.sin(a1) * waveR],
        0.012 * glowPulse, 0.012 * glowPulse, 4, [1.0, 0.86, 0.36], 0.98);
    }
  }
}

// Step 90: Alpha-Cutout 3D Foliage Card + Lush Leafy Manhattan Tree & Shrub Builders!
function addLeafCard(group, cx, cy, cz, w, h, yaw, tilt, normVec, col) {
  const arr = group.leafBranch || group.solid;
  const hw = w * 0.5, hh = h * 0.5;
  const cyw = Math.cos(yaw), syw = Math.sin(yaw);
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  // Local quad corners (lx, ly, 0) tilted around X then rotated around Y
  const xform = (lx, ly) => {
    const y1 = ly * ct;
    const z1 = ly * st;
    return [cx + lx * cyw + z1 * syw, cy + y1, cz - lx * syw + z1 * cyw];
  };
  const p0 = xform(-hw, -hh), p1 = xform(hw, -hh), p2 = xform(hw, hh), p3 = xform(-hw, hh);
  pushQ(arr, p0, p1, p2, p3, normVec, [0, 0], [1, 0], [1, 1], [0, 1], col, 0);
}

function addGreeneryShrub(group, cx, floorY, cz, radius = 0.85, height = 0.72, tint = [1.0, 1.0, 1.0], seed = 1) {
  const rng = mulberry32(Math.floor(Math.abs(seed * 7919 + cx * 31 + cz * 17)) + 11);
  const cy = floorY + height * 0.50;
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI + (rng() - 0.5) * 0.35;
    const ox = (rng() - 0.5) * radius * 0.38, oz = (rng() - 0.5) * radius * 0.38;
    const tilt = (i % 2 === 0 ? 0.24 : -0.32) + (rng() - 0.5) * 0.2;
    const shade = 0.84 + rng() * 0.26;
    const nLen = Math.hypot(ox, 0.75, oz) || 1;
    addLeafCard(group, cx + ox, cy + (rng() - 0.4) * 0.12, cz + oz,
      radius * (1.35 + rng() * 0.35), height * (1.10 + rng() * 0.25),
      ang, tilt, [ox / nLen, 0.75 / nLen, oz / nLen],
      [tint[0] * shade, tint[1] * shade, tint[2] * shade]);
  }
}

function addLeafyTree(group, tx, floorY, tz, scale = 1.0, seed = 1, hasPit = true, tintCol = null) {
  const rng = mulberry32(Math.floor(Math.abs(seed * 104729 + tx * 41 + tz * 29)) + 7);
  if (hasPit) {
    // Granite tree-pit curb + dark mulch soil + wrought-iron NYC perimeter tree guard fence
    addBox(group, 'solid', tx, floorY + 0.06, tz, 2.20, 0.20, 2.20, [0.68, 0.67, 0.64]);
    addBox(group, 'solid', tx, floorY + 0.12, tz, 1.72, 0.12, 1.72, [0.20, 0.16, 0.12]);
    for (const sgn of [-0.98, 0.98]) {
      addBox(group, 'solid', tx, floorY + 0.48, tz + sgn, 2.02, 0.055, 0.055, [0.16, 0.18, 0.20]);
      addBox(group, 'solid', tx + sgn, floorY + 0.48, tz, 0.055, 0.055, 2.02, [0.16, 0.18, 0.20]);
      addCylinder(group, 'solid', tx + sgn, floorY + 0.32, tz + sgn, 0.038, 0.038, 0.42, 5, [0.16, 0.18, 0.20]);
      addCylinder(group, 'solid', tx + sgn, floorY + 0.32, tz - sgn, 0.038, 0.038, 0.42, 5, [0.16, 0.18, 0.20]);
    }
    // Lush understory tree-pit ivy/hosta greenery & seasonal flower accents!
    addGreeneryShrub(group, tx - 0.38, floorY + 0.14, tz + 0.34, 0.54, 0.42, [0.92, 1.02, 0.86], seed + 3);
    addGreeneryShrub(group, tx + 0.40, floorY + 0.14, tz - 0.32, 0.52, 0.38, [0.88, 0.98, 0.84], seed + 9);
  }
  const s = scale;
  const barkTint = [0.92, 0.88, 0.84];
  // Flared root buttress + fissured bark trunk + 5 organic forked primary & secondary boughs
  addCylinder(group, 'treeBark', tx, floorY + 0.28 * s, tz, 0.22 * s, 0.34 * s, 0.56 * s, 8, barkTint);
  addCylinder(group, 'treeBark', tx, floorY + 1.68 * s, tz, 0.13 * s, 0.24 * s, 2.88 * s, 8, barkTint);
  const boughBaseY = floorY + 2.55 * s;
  const crownCY = floorY + 4.55 * s;
  const boughs = [];
  for (let b = 0; b < 5; b++) {
    const ba = (b / 5) * Math.PI * 2 + (rng() - 0.5) * 0.45;
    const rad = (1.15 + rng() * 0.55) * s;
    const by = floorY + (4.15 + rng() * 0.85) * s;
    const bx = Math.cos(ba) * rad, bz = Math.sin(ba) * rad;
    boughs.push([bx, by, bz, ba]);
    addLimbSegment(group, 'treeBark', [tx, boughBaseY, tz], [tx + bx, by, tz + bz], 0.105 * s, 0.042 * s, 6, barkTint);
    // Secondary upward-spreading fork twig
    const ba2 = ba + (b % 2 === 0 ? 0.55 : -0.55);
    addLimbSegment(group, 'treeBark', [tx + bx * 0.55, boughBaseY + (by - boughBaseY) * 0.58, tz + bz * 0.55],
      [tx + Math.cos(ba2) * rad * 1.15, by + 0.55 * s, tz + Math.sin(ba2) * rad * 1.15], 0.052 * s, 0.022 * s, 5, barkTint);
  }
  // 28 Intersecting 3D Alpha-Cutout Leaf Sprig Cards w/ Soft Spherical Canopy Normals (Zero Balloon Spheres!)
  const emitLeafCluster = (lx, ly, lz, sz, shadeBoost) => {
    const dx = lx - tx, dy = ly - crownCY, dz = lz - tz;
    const nLen = Math.hypot(dx, dy + 0.85 * s, dz) || 1;
    const norm = [dx / nLen, (dy + 0.85 * s) / nLen, dz / nLen];
    const warm = 0.86 + rng() * 0.24;
    const tR = tintCol ? tintCol[0] : 0.98, tG = tintCol ? tintCol[1] : 1.04, tB = tintCol ? tintCol[2] : 0.88;
    const col = [Math.min(1.38, warm * shadeBoost * tR), Math.min(1.26, warm * shadeBoost * tG), Math.min(1.12, warm * shadeBoost * tB)];
    const yaw = rng() * Math.PI;
    // Two crossed angled leaf cards + one tilted horizontal canopy bough card per cluster!
    addLeafCard(group, lx, ly, lz, sz, sz * 0.92, yaw, 0.18 + (rng() - 0.5) * 0.28, norm, col);
    addLeafCard(group, lx, ly + 0.06 * s, lz, sz * 0.95, sz * 0.88, yaw + Math.PI * 0.52, -0.22 + (rng() - 0.5) * 0.28, norm, [col[0]*0.92, col[1]*0.95, col[2]*0.92]);
    addLeafCard(group, lx, ly + 0.14 * s, lz, sz * 0.92, sz * 0.92, yaw + 0.78, 1.08 + (rng() - 0.5) * 0.24, norm, [col[0]*1.04, col[1]*1.05, col[2]*0.96]);
  };
  // Inner dense shaded crown core + 5 outer bough leaf canopies + 3 sunlit upper crown tufts + 2 lower skirts
  emitLeafCluster(tx, crownCY - 0.15 * s, tz, 2.35 * s, 0.74);
  for (const [bx, by, bz] of boughs) {
    emitLeafCluster(tx + bx * 1.05, by + 0.20 * s, tz + bz * 1.05, (2.05 + rng() * 0.45) * s, 0.96);
    emitLeafCluster(tx + bx * 0.55, by + 0.75 * s, tz + bz * 0.55, (1.85 + rng() * 0.35) * s, 1.08);
  }
  emitLeafCluster(tx + (rng() - 0.5) * 0.4 * s, crownCY + 1.15 * s, tz + (rng() - 0.5) * 0.4 * s, 2.15 * s, 1.12);
}

// Step 107: Universal Default 3D Potted Plant Model (replaces ALL ellipsoid blob plants across Manhattan & HQ!)
// Features grounded contact shadow, multi-tier sculpted planter urn/pot, river-pebble potting soil,
// curved gnarled woody trunk & forked branches (TEX.treeBark), and crisp alpha-cutout botanical leaf-sprig cards (TEX.leafBranch)!
function addPottedPlant(group, cx, floorY, cz, opts = {}) {
  const s = opts.scale != null ? opts.scale : 1.0;
  const pot = opts.pot || 'terracotta';
  const style = opts.style || 'olive';
  const rotY = opts.rotY || 0;
  const rng = mulberry32(Math.floor(Math.abs((opts.seed || 1) * 7919 + cx * 43 + cz * 29)) + 17);

  // --- A. COMPACT DESK SUCCULENT ROSETTE VARIANT (scale ~0.18..0.32 for AI Agent Cubicles & Desks!) ---
  if (style === 'succulent') {
    const potH = 0.62 * s, potRTop = 0.36 * s, potRBot = 0.28 * s;
    const potCol = pot === 'obsidian' ? [0.16, 0.19, 0.24] : (pot === 'terracotta' ? [0.70, 0.36, 0.22] : [0.84, 0.85, 0.82]);
    const rimCol = pot === 'obsidian' ? [0.72, 0.58, 0.28] : [0.74, 0.76, 0.72];
    addCylinder(group, 'solid', cx, floorY + 0.004, cz, potRBot * 1.12, potRBot * 1.12, 0.008, 8, [0.06, 0.07, 0.09]);
    addCylinder(group, 'solid', cx, floorY + potH * 0.50, cz, potRTop, potRBot, potH, 10, potCol);
    addCylinder(group, 'solid', cx, floorY + potH, cz, potRTop * 1.06, potRTop * 1.02, 0.08 * s, 10, rimCol);
    addCylinder(group, 'solid', cx, floorY + potH - 0.01 * s, cz, potRTop * 0.88, potRTop * 0.88, 0.04 * s, 8, [0.22, 0.16, 0.12]);
    // Sculpted 2-tier botanical rosette of pointed architectural succulent leaves (14 radiating tapered blades!)
    const baseY = floorY + potH + 0.02 * s;
    for (let ring = 0; ring < 2; ring++) {
      const cnt = ring === 0 ? 8 : 6;
      const tilt = ring === 0 ? 0.58 : 0.96;
      const len = (ring === 0 ? 0.44 : 0.30) * s;
      const rad = (ring === 0 ? 0.09 : 0.065) * s;
      const col = ring === 0 ? [0.24, 0.48, 0.30] : [0.34, 0.62, 0.38];
      for (let i = 0; i < cnt; i++) {
        const a = rotY + (i / cnt) * Math.PI * 2 + ring * 0.42;
        const dx = Math.cos(a) * len * Math.cos(tilt);
        const dy = len * Math.sin(tilt) + ring * 0.05 * s;
        const dz = Math.sin(a) * len * Math.cos(tilt);
        addLimbSegment(group, 'solid', [cx, baseY, cz], [cx + dx, baseY + dy, cz + dz], rad, 0.012 * s, 5, col);
      }
    }
    return;
  }

  // --- B. ARCHITECTURAL PLANTER POT / URN + GROUNDED CONTACT SHADOW + SOIL & PEBBLES ---
  const brass = [0.80, 0.64, 0.28];
  const soilCol = [0.17, 0.12, 0.09];
  let potTopY = floorY + 0.72 * s;
  let soilR = 0.33 * s;

  // Grounded floor contact shadow pad
  addCylinder(group, 'solid', cx, floorY + 0.008, cz, 0.52 * s, 0.52 * s, 0.014, 12, [0.05, 0.06, 0.08]);

  if (pot === 'designer') {
    const acc = opts.accentCol || [0.00, 0.92, 0.96];
    addBox(group, 'marble', cx, floorY + 0.34 * s, cz, 0.84 * s, 0.68 * s, 0.84 * s, [0.78, 0.78, 0.76], { rotY });
    addBox(group, 'solid',  cx, floorY + 0.69 * s, cz, 0.88 * s, 0.055 * s, 0.88 * s, acc, { rotY, emissive: 0.75 });
    addBox(group, 'solid',  cx, floorY + 0.67 * s, cz, 0.72 * s, 0.04 * s, 0.72 * s, soilCol, { rotY });
    potTopY = floorY + 0.70 * s;
    soilR = 0.34 * s;
  } else {
    const palettes = {
      terracotta: { plinth: [0.22, 0.21, 0.20], bodyLo: [0.58, 0.30, 0.18], bodyHi: [0.70, 0.38, 0.23], band: brass, lip: [0.74, 0.41, 0.25], mat: 'solid', hasPlinth: true },
      limestone:  { plinth: [0.46, 0.45, 0.43], bodyLo: [0.76, 0.73, 0.66], bodyHi: [0.84, 0.81, 0.74], band: brass, lip: [0.88, 0.85, 0.78], mat: 'marble', hasPlinth: true },
      obsidian:   { plinth: [0.10, 0.12, 0.15], bodyLo: [0.14, 0.17, 0.22], bodyHi: [0.19, 0.22, 0.28], band: brass, lip: [0.72, 0.58, 0.28], mat: 'solid', hasPlinth: false },
      aluminum:   { plinth: [0.18, 0.20, 0.24], bodyLo: [0.58, 0.62, 0.66], bodyHi: [0.70, 0.74, 0.78], band: [0.18, 0.20, 0.24], lip: [0.22, 0.25, 0.30], mat: 'solid', hasPlinth: false }
    };
    const pal = palettes[pot] || palettes.terracotta;
    const baseOff = pal.hasPlinth ? 0.10 * s : 0.0;
    if (pal.hasPlinth) {
      addBox(group, 'solid', cx, floorY + 0.055 * s, cz, 0.62 * s, 0.11 * s, 0.62 * s, pal.plinth, { rotY });
    }
    addCylinder(group, pal.mat, cx, floorY + baseOff + 0.16 * s, cz, 0.31 * s, 0.23 * s, 0.32 * s, 14, pal.bodyLo);
    addCylinder(group, pal.mat, cx, floorY + baseOff + 0.44 * s, cz, 0.38 * s, 0.31 * s, 0.30 * s, 14, pal.bodyHi);
    addCylinder(group, 'solid', cx, floorY + baseOff + 0.34 * s, cz, 0.355 * s, 0.345 * s, 0.042 * s, 14, pal.band);
    addCylinder(group, pal.mat, cx, floorY + baseOff + 0.61 * s, cz, 0.42 * s, 0.39 * s, 0.08 * s, 14, pal.lip);
    potTopY = floorY + baseOff + 0.63 * s;
    soilR = 0.34 * s;
    addCylinder(group, 'solid', cx, potTopY, cz, soilR, soilR, 0.04 * s, 12, soilCol);
  }
  // Subtle decorative river pebbles / bark mulch chips on top of soil
  for (let pi = 0; pi < 5; pi++) {
    const a = (pi / 5) * Math.PI * 2 + rng() * 0.7;
    const pr = soilR * (0.38 + rng() * 0.38);
    addEllipsoid(group, 'solid', cx + Math.cos(a) * pr, potTopY + 0.025 * s, cz + Math.sin(a) * pr, 0.045 * s, 0.022 * s, 0.038 * s, a, [0.46, 0.44, 0.40], 0, 5, 3);
  }

  // --- C. PALM FROND VARIANT (Arching Botanical Fronds + Crisp Alpha-Cutout Leaf Sprays!) ---
  const barkTint = [0.88, 0.80, 0.72];
  if (style === 'palm') {
    const fronds = 8;
    for (let fi = 0; fi < fronds; fi++) {
      const a = rotY + (fi / fronds) * Math.PI * 2 + (rng() - 0.5) * 0.25;
      const tierUp = fi % 2 === 0 ? 1.05 : 0.72;
      const midR = 0.22 * s, tipR = (0.58 + rng() * 0.14) * s;
      const p0 = [cx + Math.cos(a) * 0.04 * s, potTopY + 0.02 * s, cz + Math.sin(a) * 0.04 * s];
      const p1 = [cx + Math.cos(a) * midR, potTopY + 0.68 * s * tierUp, cz + Math.sin(a) * midR];
      const p2 = [cx + Math.cos(a) * tipR, potTopY + 0.96 * s * tierUp, cz + Math.sin(a) * tipR];
      addLimbSegment(group, 'treeBark', p0, p1, 0.028 * s, 0.018 * s, 5, [0.48, 0.56, 0.32]);
      addLimbSegment(group, 'treeBark', p1, p2, 0.018 * s, 0.009 * s, 5, [0.42, 0.54, 0.28]);
      const shade = 0.86 + rng() * 0.24;
      const col = [0.88 * shade, 1.06 * shade, 0.84 * shade];
      const mx = (p1[0] + p2[0]) * 0.5, my = (p1[1] + p2[1]) * 0.5 + 0.04 * s, mz = (p1[2] + p2[2]) * 0.5;
      const nL = Math.hypot(Math.cos(a), 0.75, Math.sin(a)) || 1;
      const nV = [Math.cos(a) / nL, 0.75 / nL, Math.sin(a) / nL];
      addLeafCard(group, mx, my, mz, 0.66 * s, 0.54 * s, a + Math.PI * 0.5, 0.42, nV, col);
      addLeafCard(group, p2[0], p2[1] - 0.04 * s, p2[2], 0.58 * s, 0.48 * s, a, -0.58, nV, [col[0] * 1.06, col[1] * 1.05, col[2] * 0.96]);
    }
    if (opts.collide && typeof colliders !== 'undefined') {
      colliders.push({ minX: cx - 0.44 * s, maxX: cx + 0.44 * s, minY: floorY, maxY: floorY + 2.1 * s, minZ: cz - 0.44 * s, maxZ: cz + 0.44 * s });
    }
    return;
  }

  // --- D. WOODY MULTI-STEM TRUNK & FORKED BOUGHS (TEX.treeBark) + CRISP ALPHA-CUTOUT BOTANICAL LEAF SPRIGS (TEX.leafBranch)! ---
  const isBoxwood = style === 'boxwood';
  const isFiddle  = style === 'fiddle';
  const trunkH    = (isBoxwood ? 0.30 : (isFiddle ? 0.78 : 0.62)) * s;
  const leanX     = (rng() - 0.5) * 0.06 * s, leanZ = (rng() - 0.5) * 0.06 * s;
  const tBase     = [cx, potTopY - 0.02 * s, cz];
  const tMid      = [cx + leanX * 0.6, potTopY + trunkH * 0.55, cz + leanZ * 0.6];
  const tFork     = [cx + leanX, potTopY + trunkH, cz + leanZ];

  addLimbSegment(group, 'treeBark', tBase, tMid, 0.064 * s, 0.050 * s, 7, barkTint);
  addLimbSegment(group, 'treeBark', tMid, tFork, 0.050 * s, 0.038 * s, 7, barkTint);

  // 5 Organic Forked Primary Branches radiating cleanly into the leafy crown
  const boughSpecs = isBoxwood
    ? [[-0.16, 0.24, 0.14], [0.16, 0.26, 0.13], [-0.14, 0.22, -0.15], [0.15, 0.25, -0.14], [0.0, 0.44, 0.0]]
    : [[-0.24, 0.34, 0.18], [0.25, 0.38, 0.16], [-0.20, 0.36, -0.22], [0.22, 0.32, -0.20], [0.03, 0.54, 0.02]];

  const tintBase = style === 'olive' ? [0.92, 0.96, 0.80] : (isFiddle ? [0.84, 1.04, 0.84] : [0.88, 1.02, 0.82]);
  const emitBotanicalSprig = (lx, ly, lz, cardSz, lightMul) => {
    const yaw = rng() * Math.PI;
    const dx = lx - cx, dz = lz - cz;
    const nL = Math.hypot(dx, 0.85, dz) || 1;
    const norm = [dx / nL, 0.85 / nL, dz / nL];
    const sh = (0.86 + rng() * 0.24) * lightMul;
    const c1 = [tintBase[0] * sh, tintBase[1] * sh, tintBase[2] * sh];
    const c2 = [c1[0] * 0.91, c1[1] * 0.94, c1[2] * 0.92];
    const c3 = [c1[0] * 1.06, c1[1] * 1.07, c1[2] * 0.98];
    // 3 crossed angled alpha-cutout leaf cards per branch cluster -> rich 3D silhouette from every angle, zero lumpy meatballs!
    addLeafCard(group, lx, ly, lz, cardSz, cardSz * 0.92, yaw, 0.22 + (rng() - 0.5) * 0.25, norm, c1);
    addLeafCard(group, lx, ly + 0.03 * s, lz, cardSz * 0.94, cardSz * 0.88, yaw + Math.PI * 0.52, -0.24 + (rng() - 0.5) * 0.25, norm, c2);
    addLeafCard(group, lx, ly + 0.07 * s, lz, cardSz * 0.90, cardSz * 0.90, yaw + 0.82, 1.05 + (rng() - 0.5) * 0.22, norm, c3);
  };

  // Shaded inner canopy heart + 5 forked branch sprays + sunlit crown apex
  const baseCard = (isBoxwood ? 0.54 : (isFiddle ? 0.68 : 0.60)) * s;
  emitBotanicalSprig(tFork[0], tFork[1] + 0.16 * s, tFork[2], baseCard * 0.95, 0.82);
  for (let bi = 0; bi < boughSpecs.length; bi++) {
    const [bx, by, bz] = boughSpecs[bi];
    const tip = [tFork[0] + bx * s, tFork[1] + by * s, tFork[2] + bz * s];
    addLimbSegment(group, 'treeBark', tFork, tip, 0.028 * s, 0.013 * s, 5, barkTint);
    emitBotanicalSprig(tip[0], tip[1] + 0.04 * s, tip[2], baseCard * (bi === 4 ? 0.92 : (0.86 + rng() * 0.18)), bi === 4 ? 1.12 : 1.00);
  }

  // Optional warm golden café fairy-light micro-bulbs nestled gracefully among the leaves!
  if (opts.fairyLights) {
    for (const [fx, fy, fz] of [[0.24, 0.36, 0.15], [-0.22, 0.40, -0.14], [0.14, 0.56, -0.16], [-0.15, 0.52, 0.17]]) {
      addEllipsoid(group, 'solid', tFork[0] + fx * s, tFork[1] + fy * s, tFork[2] + fz * s, 0.022 * s, 0.022 * s, 0.022 * s, 0, [1.0, 0.84, 0.46], 0.94, 5, 3);
    }
  }

  if (opts.collide && typeof colliders !== 'undefined') {
    colliders.push({ minX: cx - 0.42 * s, maxX: cx + 0.42 * s, minY: floorY, maxY: floorY + 2.0 * s, minZ: cz - 0.42 * s, maxZ: cz + 0.42 * s });
  }
}

// Step 96: Generalized Alpha-Cutout Foliage Card + Evergreen Conifer, Tall Meadow Grass, Cattails & Rolling Terrain Knolls!
function addFoliageCard(group, mat, cx, cy, cz, w, h, yaw, tilt, normVec, col) {
  const arr = group[mat] || group.solid;
  const hw = w * 0.5, hh = h * 0.5;
  const cyw = Math.cos(yaw), syw = Math.sin(yaw);
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  const xform = (lx, ly) => {
    const y1 = ly * ct, z1 = ly * st;
    return [cx + lx * cyw + z1 * syw, cy + y1, cz - lx * syw + z1 * cyw];
  };
  const p0 = xform(-hw, -hh), p1 = xform(hw, -hh), p2 = xform(hw, hh), p3 = xform(-hw, hh);
  pushQ(arr, p0, p1, p2, p3, normVec, [0, 0], [1, 0], [1, 1], [0, 1], col, 0);
}

function addConiferTree(group, tx, floorY, tz, height = 11.0, seed = 1) {
  const rng = mulberry32(Math.floor(Math.abs(seed * 9187 + tx * 37 + tz * 53)) + 19);
  const h = height;
  const barkTint = [0.76, 0.68, 0.60];
  addCylinder(group, 'treeBark', tx, floorY + h * 0.46, tz, 0.06, 0.28, h * 0.92, 7, barkTint);
  // 6 tiered whorls of drooping evergreen pine/spruce boughs tapering to a natural spire tip!
  const tiers = 6;
  for (let ti = 0; ti < tiers; ti++) {
    const f = ti / (tiers - 1); // 0 = lower wide skirt, 1 = spire top
    const ty = floorY + h * (0.24 + f * 0.70);
    const rad = h * (0.26 * (1.0 - f * 0.72));
    const cardW = rad * 1.45, cardH = rad * 1.25;
    const branches = ti === tiers - 1 ? 3 : 5;
    for (let bi = 0; bi < branches; bi++) {
      const a = (bi / branches) * Math.PI * 2 + ti * 0.68 + (rng() - 0.5) * 0.35;
      const bx = tx + Math.cos(a) * rad * 0.52, bz = tz + Math.sin(a) * rad * 0.52;
      const shade = 0.76 + f * 0.32 + (rng() - 0.5) * 0.14;
      const nLen = Math.hypot(Math.cos(a), 0.72, Math.sin(a)) || 1;
      const norm = [Math.cos(a) / nLen, 0.72 / nLen, Math.sin(a) / nLen];
      const col = [shade * 0.94, shade * 1.02, shade * 0.92];
      addFoliageCard(group, 'pineBranch', bx, ty, bz, cardW, cardH, a + Math.PI * 0.5, 0.68 + (rng() - 0.5) * 0.16, norm, col);
      addFoliageCard(group, 'pineBranch', bx, ty + 0.12, bz, cardW * 0.88, cardH * 0.92, a, 0.22, norm, [col[0]*0.92, col[1]*0.96, col[2]*0.92]);
    }
  }
}

function addMeadowTuft(group, cx, floorY, cz, width = 1.65, height = 0.92, tint = [1.0, 1.0, 1.0], seed = 1) {
  const rng = mulberry32(Math.floor(Math.abs(seed * 6131 + cx * 23 + cz * 47)) + 5);
  const cy = floorY + height * 0.46;
  const yaw0 = rng() * Math.PI;
  const shade = 0.86 + rng() * 0.24;
  const col = [tint[0] * shade, tint[1] * shade, tint[2] * shade];
  for (let i = 0; i < 3; i++) {
    addFoliageCard(group, 'meadowGrass', cx, cy, cz, width, height, yaw0 + (i * Math.PI) / 3, 0.08, [0, 1, 0], col);
  }
}

function addCattailCluster(group, cx, floorY, cz, width = 1.25, height = 1.42, seed = 1) {
  const rng = mulberry32(Math.floor(Math.abs(seed * 4999 + cx * 19 + cz * 61)) + 3);
  const cy = floorY + height * 0.46;
  const yaw0 = rng() * Math.PI;
  for (let i = 0; i < 3; i++) {
    addFoliageCard(group, 'cattails', cx, cy, cz, width, height, yaw0 + (i * Math.PI) / 3, 0.05, [0, 1, 0], [0.96, 0.98, 0.90]);
  }
}

function addTerrainKnoll(group, cx, baseY, cz, rx, ry, rz, mat = 'parkGrass', col = [1, 1, 1], segs = 14) {
  // Smooth organic terrain dome/hill using addLoftedSculpt (4 contour rings rising smoothly from ground to crown!)
  const levels = [
    [0.00, 1.00], [0.38, 0.82], [0.76, 0.54], [0.97, 0.22]
  ];
  const rings = levels.map(([hf, rf]) => {
    const y = baseY + ry * hf;
    const pts = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const wobble = 1.0 + 0.10 * Math.sin(a * 3.0 + cx * 0.1) + 0.06 * Math.cos(a * 5.0 + cz * 0.1);
      pts.push([cx + Math.cos(a) * rx * rf * wobble, y, cz + Math.sin(a) * rz * rf * wobble]);
    }
    return { center: [cx, y, cz], pts, col, em: 0 };
  });
  addLoftedSculpt(group, mat, rings, false, true);
}

function clipPolyHalfPlane(pts, fnVal) {
  if (!pts || pts.length < 3) return [];
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const va = fnVal(a), vb = fnVal(b);
    if (va >= 0) out.push(a);
    if ((va >= 0 && vb < 0) || (va < 0 && vb >= 0)) {
      const t = va / (va - vb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

// Step 67 + 68: True 3D Extruded Chamfered Dual-Bevel QIIQ (QuantInvests IQ) Emblem Sculpture
// Builds clean 8-facet octagonal chamfered metallic frames + recessed cyan neon channels for crisp Fresnel rim highlights!
function addBeveledPath2D(group, pts2d, halfW, halfD, bev, col, emissive = 0, cx = 0, baseY = 0, cz = 0, rotY = 0) {
  if (!pts2d || pts2d.length < 2) return;
  const arr = group.solid;
  const cR = Math.cos(rotY), sR = Math.sin(rotY);
  const toWorld = (lx, ly, lz) => [cx + lx * cR + lz * sR, baseY + ly, cz - lx * sR + lz * cR];
  const nToWorld = (nx, ny, nz) => [nx * cR + nz * sR, ny, -nx * sR + nz * cR];
  // 8-point chamfered octagon profile in (radialOffset u, depthOffset z)
  const b = Math.min(bev, halfW * 0.48, halfD * 0.48);
  const prof = [
    [ halfW - b,  halfD    ],
    [ halfW,      halfD - b],
    [ halfW,     -halfD + b],
    [ halfW - b, -halfD    ],
    [-halfW + b, -halfD    ],
    [-halfW,     -halfD + b],
    [-halfW,      halfD - b],
    [-halfW + b,  halfD    ]
  ];
  // Precompute smoothed 2D perpendiculars at each path vertex
  const perps = [];
  for (let i = 0; i < pts2d.length; i++) {
    let tx = 0, ty = 0;
    if (i > 0) {
      const dx = pts2d[i][0] - pts2d[i - 1][0], dy = pts2d[i][1] - pts2d[i - 1][1];
      const l = Math.hypot(dx, dy) || 1; tx += dx / l; ty += dy / l;
    }
    if (i < pts2d.length - 1) {
      const dx = pts2d[i + 1][0] - pts2d[i][0], dy = pts2d[i + 1][1] - pts2d[i][1];
      const l = Math.hypot(dx, dy) || 1; tx += dx / l; ty += dy / l;
    }
    const tl = Math.hypot(tx, ty) || 1;
    perps.push([-ty / tl, tx / tl]);
  }
  // Extrude 8 chamfered side faces along path segments
  for (let i = 0; i < pts2d.length - 1; i++) {
    const a = pts2d[i], bPt = pts2d[i + 1];
    const pa = perps[i], pb = perps[i + 1];
    const wa = a[2] || 1, wb = bPt[2] || 1;
    for (let k = 0; k < 8; k++) {
      const k2 = (k + 1) % 8;
      const [u0, z0] = prof[k], [u1, z1] = prof[k2];
      const p0 = toWorld(a[0] + pa[0] * u0 * wa, a[1] + pa[1] * u0 * wa, z0 * wa);
      const p1 = toWorld(bPt[0] + pb[0] * u0 * wb, bPt[1] + pb[1] * u0 * wb, z0 * wb);
      const p2 = toWorld(bPt[0] + pb[0] * u1 * wb, bPt[1] + pb[1] * u1 * wb, z1 * wb);
      const p3 = toWorld(a[0] + pa[0] * u1 * wa, a[1] + pa[1] * u1 * wa, z1 * wa);
      const mu = (u0 + u1) * 0.5, mz = (z0 + z1) * 0.5;
      const nl = Math.hypot(mu, mz) || 1;
      const nxL = ((pa[0] + pb[0]) * 0.5) * (mu / nl);
      const nyL = ((pa[1] + pb[1]) * 0.5) * (mu / nl);
      const nzL = mz / nl;
      const nW = nToWorld(nxL, nyL, nzL);
      pushQ(arr, p0, p1, p2, p3, nW, [0,0],[1,0],[1,1],[0,1], col, emissive);
    }
  }
  // End-caps at start and finish
  const capEnd = (idx, flip) => {
    const pt0 = pts2d[idx], pr = perps[idx], wS = pt0[2] || 1;
    const ctr = toWorld(pt0[0], pt0[1], 0);
    const nW = nToWorld((flip ? -pr[1] : pr[1]), (flip ? pr[0] : -pr[0]), 0);
    for (let k = 0; k < 8; k++) {
      const k2 = (k + 1) % 8;
      const [u0, z0] = prof[k], [u1, z1] = prof[k2];
      const v0 = toWorld(pt0[0] + pr[0] * u0 * wS, pt0[1] + pr[1] * u0 * wS, z0 * wS);
      const v1 = toWorld(pt0[0] + pr[0] * u1 * wS, pt0[1] + pr[1] * u1 * wS, z1 * wS);
      pushV(arr, ctr[0], ctr[1], ctr[2], nW[0], nW[1], nW[2], 0.5, 0.5, col, emissive);
      if (flip) {
        pushV(arr, v1[0], v1[1], v1[2], nW[0], nW[1], nW[2], 1, 0, col, emissive);
        pushV(arr, v0[0], v0[1], v0[2], nW[0], nW[1], nW[2], 0, 1, col, emissive);
      } else {
        pushV(arr, v0[0], v0[1], v0[2], nW[0], nW[1], nW[2], 0, 1, col, emissive);
        pushV(arr, v1[0], v1[1], v1[2], nW[0], nW[1], nW[2], 1, 0, col, emissive);
      }
    }
  };
  capEnd(0, true);
  capEnd(pts2d.length - 1, false);
}

function addQIIQEmblem(group, cx, baseY, cz, scale = 1.0, rotY = 0, glowBoost = 1.0) {
  const s = scale;
  const metal = [0.36, 0.42, 0.50];
  const metalHi = [0.60, 0.68, 0.78];
  const neon = [0.06 * glowBoost, 0.94 * glowBoost, 1.00];
  const neonCore = [0.54, 0.98, 1.00];

  // 1. Twin Curved Arched Support Stand (Chamfered Gunmetal + Underside Cyan Neon)
  for (const sgn of [-1, 1]) {
    const legPts = [
      [sgn * 0.04 * s, 0.44 * s, 1.0],
      [sgn * 0.28 * s, 0.40 * s, 0.96],
      [sgn * 0.56 * s, 0.30 * s, 0.90],
      [sgn * 0.80 * s, 0.16 * s, 0.84],
      [sgn * 0.96 * s, 0.04 * s, 0.78]
    ];
    addBeveledPath2D(group, legPts, 0.088 * s, 0.125 * s, 0.032 * s, metal, 0, cx, baseY, cz, rotY);
    const legNeon = legPts.map(([lx, ly, w]) => [lx, ly - 0.056 * s, w]);
    addBeveledPath2D(group, legNeon, 0.028 * s, 0.046 * s, 0.012 * s, neon, 1.0, cx, baseY, cz, rotY);
  }

  // 2. Outer Split 'Q' Ring (True Dual-Bevel Octagonal Gunmetal Frame + Inner Electric Cyan Neon Channel)
  const cy = 1.48 * s, rOut = 0.96 * s;
  const aStart = 0.42, aEnd = Math.PI * 2 - 0.46, segs = 24;
  const outerPts = [], outerNeonPts = [];
  const rN = rOut - 0.086 * s;
  for (let i = 0; i <= segs; i++) {
    const a = aStart + (aEnd - aStart) * (i / segs);
    outerPts.push([Math.cos(a) * rOut, cy + Math.sin(a) * rOut, 1.0]);
    outerNeonPts.push([Math.cos(a) * rN, cy + Math.sin(a) * rN, 1.0]);
  }
  addBeveledPath2D(group, outerPts, 0.105 * s, 0.145 * s, 0.038 * s, metal, 0, cx, baseY, cz, rotY);
  addBeveledPath2D(group, outerNeonPts, 0.034 * s, 0.068 * s, 0.014 * s, neon, 1.0, cx, baseY, cz, rotY);

  // 3. Curled 'Q' Tail Hook on Lower-Right Outer Rim (Chamfered Sweep + Cyan Inner Rim)
  const tailPts = [
    [Math.cos(aEnd) * rOut, cy + Math.sin(aEnd) * rOut, 1.0],
    [1.06 * s, cy - 0.24 * s, 0.94],
    [1.19 * s, cy - 0.02 * s, 0.88],
    [1.12 * s, cy + 0.22 * s, 0.80],
    [0.95 * s, cy + 0.34 * s, 0.72]
  ];
  const tailNeon = tailPts.map(([lx, ly, w]) => [lx - 0.052 * s, ly + 0.022 * s, w]);
  addBeveledPath2D(group, tailPts, 0.095 * s, 0.132 * s, 0.034 * s, metal, 0, cx, baseY, cz, rotY);
  addBeveledPath2D(group, tailNeon, 0.030 * s, 0.060 * s, 0.012 * s, neon, 1.0, cx, baseY, cz, rotY);

  // 4. Inner Concentric Crescent Arc (Brushed Titanium Chamfer + Glowing Ice-Cyan Core)
  const cInY = 1.56 * s, rIn = 0.54 * s;
  const iStart = 1.16, iEnd = Math.PI * 2 - 0.16, iSegs = 18;
  const inPts = [], inNeonPts = [];
  const rIN = rIn - 0.062 * s;
  for (let i = 0; i <= iSegs; i++) {
    const a = iStart + (iEnd - iStart) * (i / iSegs);
    inPts.push([Math.cos(a) * rIn, cInY + Math.sin(a) * rIn, 1.0]);
    inNeonPts.push([Math.cos(a) * rIN, cInY + Math.sin(a) * rIN, 1.0]);
  }
  addBeveledPath2D(group, inPts, 0.082 * s, 0.125 * s, 0.030 * s, metalHi, 0, cx, baseY, cz, rotY);
  addBeveledPath2D(group, inNeonPts, 0.028 * s, 0.060 * s, 0.012 * s, neonCore, 1.0, cx, baseY, cz, rotY);

  // 5. Central Vertical Titanium Spine Pillar ('I' beam piercing above the outer ring down to the stand!)
  const spinePts = [[0, 0.22 * s, 0.92], [0, 1.44 * s, 1.05], [0, 2.68 * s, 0.92]];
  addBeveledPath2D(group, spinePts, 0.095 * s, 0.140 * s, 0.036 * s, metalHi, 0, cx, baseY, cz, rotY);
  addBeveledPath2D(group, [[0, 0.26 * s, 1.0], [0, 2.64 * s, 1.0]], 0.032 * s, 0.158 * s, 0.012 * s, neon, 1.0, cx, baseY, cz, rotY);
  addEllipsoid(group, 'solid', cx, baseY + 1.48 * s, cz, 0.13 * s, 0.13 * s, 0.16 * s, rotY, neonCore, 1.0, 10, 6);
}

// Step 100: Reusable Blueprint-Exact Wall Street Double-Pedestal Executive Partner's Desk
// Features: 3-step overhanging cornice desktop w/ 3 recessed gold-tooled leather inlay panels,
// stepped plinth bases, fluted corner pilasters, recessed raised-panel flanks & guest modesty bay,
// center knee-well pencil drawer & graduated 3-drawer twin pedestals w/ curved brass bail drop-pulls!
function addExecutivePartnersDesk(group, cx, floorY, cz, opts = {}) {
  const W = opts.w || 3.20;
  const D = opts.d || 1.38;
  const H = opts.h || 0.825;
  const rotY = opts.rotY || 0;
  const collide = opts.collide !== false;
  const ca = Math.cos(rotY), sa = Math.sin(rotY);
  const wp = (lx, ly, lz) => [cx + lx * ca + lz * sa, floorY + ly, cz - lx * sa + lz * ca];
  const box = (mat, lx, ly, lz, bw, bh, bd, col, extra = {}) => {
    const [wx, wy, wz] = wp(lx, ly, lz);
    addBox(group, mat, wx, wy, wz, bw, bh, bd, col, { rotY, ...extra });
  };
  const seg = (p0, p1, r0, r1, col, em = 0) => {
    addLimbSegment(group, 'solid', wp(p0[0], p0[1], p0[2]), wp(p1[0], p1[1], p1[2]), r0, r1, 6, col, em);
  };

  // Rich mahogany / walnut & brushed-brass palette (customizable per room!)
  const woodMain  = opts.woodCol  || [0.46, 0.28, 0.17];
  const woodDark  = opts.darkCol  || [0.24, 0.14, 0.08];
  const woodTrim  = opts.trimCol  || [0.34, 0.20, 0.12];
  const woodPanel = opts.panelCol || [0.58, 0.40, 0.26];
  const leather   = opts.leather  || [0.10, 0.14, 0.13]; // Deep banker's hunter/obsidian leather inlay
  const brass     = opts.brass    || [0.84, 0.68, 0.28];
  const brassHi   = [0.94, 0.78, 0.36];
  const shadowC   = [0.05, 0.05, 0.06];

  // Helper: True Curved Brushed-Brass Bail Drop-Pull Handle (twin rosettes + 3-segment bail loop on +Z drawer face!)
  const addBrassBailPull = (lx, ly, lzFace, span = 0.13) => {
    const hs = span * 0.5;
    // Left & Right stamped brass rosette backplates
    box('solid', lx - hs, ly, lzFace + 0.008, 0.028, 0.028, 0.012, brass);
    box('solid', lx + hs, ly, lzFace + 0.008, 0.028, 0.028, 0.012, brass);
    // Curved downward brass bail handle arc (exact CAD silhouette!)
    const zOut = lzFace + 0.028, drop = Math.min(0.036, span * 0.28);
    seg([lx - hs, ly, lzFace + 0.012], [lx - hs * 0.72, ly - drop, zOut], 0.007, 0.007, brassHi);
    seg([lx - hs * 0.72, ly - drop, zOut], [lx + hs * 0.72, ly - drop, zOut], 0.007, 0.007, brassHi);
    seg([lx + hs * 0.72, ly - drop, zOut], [lx + hs, ly, lzFace + 0.012], 0.007, 0.007, brassHi);
  };

  // Vertical structural proportions matching the blueprint elevation markers!
  const plinthH = H * 0.135;
  const topH    = Math.min(0.078, H * 0.095);
  const apronH  = H * 0.145;
  const bodyBot = plinthH;
  const bodyTop = H - topH;
  const bodyH   = bodyTop - bodyBot;
  const pedW    = W * 0.275;         // Twin deep pedestals
  const pedD    = D * 0.88;          // Slightly inset beneath overhanging top cornice
  const pedX    = W * 0.5 - pedW * 0.5 - 0.04;
  const kneeW   = Math.max(0.4, (pedX - pedW * 0.5) * 2.0);
  const faceZ   = pedD * 0.5;        // User-facing drawer plane (+Z)

  // 1. Grounded Dark Floor Contact Shadow Pads under Twin Pedestals
  for (const sgn of [-1, 1]) {
    box('solid', sgn * pedX, 0.007, 0, pedW + 0.16, 0.014, pedD + 0.16, shadowC);
  }

  // 2. Twin Symmetrical Deep Pedestals (Stepped Plinths, Fluted Corner Pilasters, 3 Graduated Paneled Drawers & Flank Wainscoting!)
  for (const sgn of [-1, 1]) {
    const px = sgn * pedX;
    // 3-Step Architectural Plinth Base (widest shoe molding -> recessed riser -> upper plinth cap)
    box('solid', px, plinthH * 0.22, 0, pedW + 0.09, plinthH * 0.44, pedD + 0.09, woodDark);
    box('solid', px, plinthH * 0.62, 0, pedW + 0.045, plinthH * 0.42, pedD + 0.045, woodTrim);
    box('solid', px, plinthH * 0.90, 0, pedW + 0.02, plinthH * 0.20, pedD + 0.02, woodDark);

    // Main Pedestal Carcass (solid collider on each pedestal)
    box('woodPanel', px, bodyBot + bodyH * 0.5, 0, pedW - 0.02, bodyH, pedD - 0.02, woodPanel, { collide, uvTile: 2.0 });

    // 4 Sculpted Corner Pilasters w/ Fluted Reveal Grooves framing each pedestal!
    const pilW = Math.min(0.085, pedW * 0.11);
    for (const cxS of [-1, 1]) for (const czS of [-1, 1]) {
      const pilX = px + cxS * (pedW * 0.5 - pilW * 0.35);
      const pilZ = czS * (pedD * 0.5 - pilW * 0.35);
      box('solid', pilX, bodyBot + bodyH * 0.5, pilZ, pilW, bodyH, pilW, woodTrim);
      box('solid', pilX + cxS * (pilW * 0.35), bodyBot + bodyH * 0.5, pilZ + czS * (pilW * 0.35), pilW * 0.35, bodyH * 0.92, pilW * 0.35, woodDark);
    }

    // Outer Flank Recessed Architectural Wainscot Panel (+X on right ped, -X on left ped)
    const outX = px + sgn * (pedW * 0.5);
    const sidePanD = pedD - pilW * 2.4;
    const lowerSideH = bodyH - apronH - 0.05;
    const lowerSideY = bodyBot + lowerSideH * 0.5 + 0.02;
    // Outer raised picture-frame molding + dark recessed groove + inner beveled panel
    box('solid', outX + sgn * 0.008, lowerSideY, 0, 0.020, lowerSideH, sidePanD, woodDark);
    box('solid', outX + sgn * 0.016, lowerSideY, 0, 0.018, lowerSideH - 0.07, sidePanD - 0.09, woodMain);
    box('solid', outX + sgn * 0.024, lowerSideY, 0, 0.014, lowerSideH - 0.14, sidePanD - 0.18, woodTrim);
    // Upper flank frieze bay aligning with the top utility drawers!
    const upSideY = bodyTop - apronH * 0.5;
    box('solid', outX + sgn * 0.008, upSideY, 0, 0.020, apronH - 0.04, sidePanD, woodDark);
    box('solid', outX + sgn * 0.016, upSideY, 0, 0.016, apronH - 0.09, sidePanD - 0.08, woodMain);

    // 3 Graduated Recessed Paneled Drawers on the User Side (+Z) matching the blueprint!
    // Top utility drawer (apronH), Middle box drawer (34% of remaining), Tall Bottom File Drawer (58% of remaining)
    const dW = pedW - pilW * 2.15;
    const remH = bodyH - apronH;
    const drawers = [
      { cy: bodyTop - apronH * 0.5,                     dh: apronH * 0.80, pullSpan: dW * 0.28 },
      { cy: bodyBot + remH * 0.77,                      dh: remH * 0.36,   pullSpan: dW * 0.30 },
      { cy: bodyBot + remH * 0.29,                      dh: remH * 0.50,   pullSpan: dW * 0.32 }
    ];
    for (const dr of drawers) {
      // Dark drawer gap shadow + mitered outer frame + recessed raised panel + brass bail pull!
      box('solid', px, dr.cy, faceZ + 0.004, dW + 0.02, dr.dh + 0.018, 0.016, woodDark);
      box('solid', px, dr.cy, faceZ + 0.014, dW,        dr.dh,         0.018, woodMain);
      box('solid', px, dr.cy, faceZ + 0.022, dW - 0.07, dr.dh - 0.055, 0.012, woodTrim);
      addBrassBailPull(px, dr.cy + dr.dh * 0.06, faceZ + 0.026, dr.pullSpan);
    }
  }

  // 3. Center Knee-Well Pencil Drawer (User Side +Z w/ Dual Brass Bail Pulls!) & Rear Recessed Guest Modesty Panel (-Z)
  const kneeDrawerY = bodyTop - apronH * 0.5;
  box('woodPanel', 0, kneeDrawerY, 0, kneeW + 0.04, apronH, pedD - 0.04, woodPanel, { uvTile: 2.0 });
  const kwFaceW = kneeW - 0.06;
  box('solid', 0, kneeDrawerY, faceZ + 0.004, kwFaceW + 0.02, apronH * 0.82, 0.016, woodDark);
  box('solid', 0, kneeDrawerY, faceZ + 0.014, kwFaceW,        apronH * 0.74, 0.018, woodMain);
  box('solid', 0, kneeDrawerY, faceZ + 0.022, kwFaceW - 0.08, apronH * 0.52, 0.012, woodTrim);
  addBrassBailPull(-kwFaceW * 0.28, kneeDrawerY + apronH * 0.05, faceZ + 0.026, Math.min(0.16, kwFaceW * 0.14));
  addBrassBailPull( kwFaceW * 0.28, kneeDrawerY + apronH * 0.05, faceZ + 0.026, Math.min(0.16, kwFaceW * 0.14));

  // Rear Guest-Facing Architectural Raised-Panel Modesty Facade (-Z, inset slightly for authentic partner's desk depth)
  const modH = bodyH - apronH - 0.03;
  const modY = bodyBot + modH * 0.5 + 0.02;
  const modZ = -pedD * 0.42;
  box('woodPanel', 0, modY, modZ, kneeW + 0.04, modH, 0.08, woodPanel, { uvTile: 2.0 });
  // 2 Framed Architectural Guest Panels on Rear Modesty Wall + Baseboard Rail
  box('solid', 0, bodyBot + 0.04, modZ - 0.03, kneeW + 0.04, 0.08, 0.05, woodDark);
  for (const gxS of [-1, 1]) {
    const gx = gxS * (kneeW * 0.24);
    const gw = kneeW * 0.42;
    box('solid', gx, modY + 0.02, modZ - 0.042, gw, modH - 0.12, 0.018, woodDark);
    box('solid', gx, modY + 0.02, modZ - 0.050, gw - 0.08, modH - 0.20, 0.016, woodMain);
  }

  // 4. Stepped Overhanging Cornice Desktop + 3 Recessed Gold-Tooled Leather Inlay Panels (Exact Blueprint Top!)
  // Under-bevel cove molding + main overhanging mahogany slab
  box('solid',     0, bodyTop + topH * 0.20, 0, W - 0.07, topH * 0.40, D - 0.07, woodDark);
  box('woodPanel', 0, bodyTop + topH * 0.65, 0, W,        topH * 0.70, D,        woodPanel, { collide, uvTile: 3.0 });
  // Crisp mitered cornice lip trim around all 4 edges
  box('solid', 0, H - 0.014,  D * 0.5 - 0.012, W + 0.01, 0.028, 0.026, woodDark);
  box('solid', 0, H - 0.014, -D * 0.5 + 0.012, W + 0.01, 0.028, 0.026, woodDark);
  box('solid',  W * 0.5 - 0.012, H - 0.014, 0, 0.026, 0.028, D + 0.01, woodDark);
  box('solid', -W * 0.5 + 0.012, H - 0.014, 0, 0.026, 0.028, D + 0.01, woodDark);

  // 3-Bay Recessed Leather Inlay Panels on Top Surface w/ Hairline Brushed-Gold Tooling (Left, Wide Center, Right!)
  const inlayD = D - 0.20;
  const sideInW = pedW - 0.08;
  const ctrInW  = kneeW - 0.06;
  const topY = H;
  for (const [ix, iw] of [[-pedX, sideInW], [0, ctrInW], [pedX, sideInW]]) {
    box('solid', ix, topY + 0.002, 0, iw + 0.024, 0.004, inlayD + 0.024, brass);   // Gold-tooled border line
    box('solid', ix, topY + 0.004, 0, iw,         0.005, inlayD,         leather); // Recessed leather writing inlay
  }
}

// Step 68: Cached Static Local-Space 3D QIIQ Sculpture Mesh (drawn via uModelPosYaw with 0 per-frame CPU verts!)
let qiiqStatueDraws = null;
function getQIIQStatueDraws() {
  if (!qiiqStatueDraws && typeof TEX !== 'undefined' && TEX && TEX.solid) {
    const g = { solid: [] };
    addQIIQEmblem(g, 0, 0, 0, 1.18, 0, 1.0);
    qiiqStatueDraws = uploadGroup(g, false);
  }
  return qiiqStatueDraws;
}

// Step 98: Static GPU Mesh Cache for Vehicles & Idle Opening Bell (eliminates ~60k+ dynV/frame on Broad & Wall St!)
const _vehDrawsCache = Object.create(null);
function getCachedVehicleDraws(type, bodyCol = null, parked = false) {
  if (typeof TEX === 'undefined' || !TEX || !TEX.solid) return null;
  const colKey = bodyCol ? bodyCol.map(c => Math.round(c * 100)).join(',') : 'def';
  const key = `${type}|${colKey}|${parked ? 1 : 0}`;
  if (!_vehDrawsCache[key]) {
    const g = { solid: [] };
    if (type === 'rowboat') drawSculptedRowboat(g, 0, 0, 0, 0, { speed: 0, timeSec: 0, occupied: false });
    else if (type === 'rhib') drawSculptedRHIB(g, 0, 0, 0, 0, { speed: 0, timeSec: 0, occupied: false });
    else if (type === 'minicopter') drawSculptedMinicopter(g, 0, 0, 0, 0, { rotorAngle: 0, spinning: false });
    else drawSculptedVehicle(g, 0, 0, 0, 0, type, { bodyCol, parked, steer: 0, pitchTilt: 0, rollTilt: 0, braking: false, timeSec: 0 });
    _vehDrawsCache[key] = uploadGroup(g, false);
  }
  return _vehDrawsCache[key];
}
let _idleBellDraws = null;
function getCachedIdleBellDraws() {
  if (!_idleBellDraws && typeof TEX !== 'undefined' && TEX && TEX.solid && typeof drawOpeningBell === 'function') {
    const g = { solid: [] };
    drawOpeningBell(g, -11.50, 9.52, -15.40, 0, 0, 0, 0);
    _idleBellDraws = uploadGroup(g, false);
  }
  return _idleBellDraws;
}

function freeDraws(draws) {
  if (!Array.isArray(draws)) return;
  for (const d of draws) {
    if (d && d.buf) { try { gl.deleteBuffer(d.buf); } catch (_) {} }
  }
}

function addPolyIsland(group, poly, yTop, depth, colTop, colSide, holes = []) {
  const arr = group.solid; let cx=0, cz=0; poly.forEach(p=>{cx+=p[0];cz+=p[1];}); cx/=poly.length; cz/=poly.length;
  for (let i=0;i<poly.length;i++) {
    const a=poly[i], b=poly[(i+1)%poly.length];
    // Punch exact rectangular openings (e.g., sunken MTA subway stairwells!) out of the top ground surface
    let pieces = [[[cx, cz], a, b]];
    for (const h of holes) {
      const next = [];
      for (const p of pieces) {
        let mnX = 1e9, mxX = -1e9, mnZ = 1e9, mxZ = -1e9;
        for (const pt of p) { if (pt[0]<mnX) mnX=pt[0]; if (pt[0]>mxX) mxX=pt[0]; if (pt[1]<mnZ) mnZ=pt[1]; if (pt[1]>mxZ) mxZ=pt[1]; }
        if (mxX <= h.x0 || mnX >= h.x1 || mxZ <= h.z0 || mnZ >= h.z1) { next.push(p); continue; }
        const left = clipPolyHalfPlane(p, pt => h.x0 - pt[0]);
        if (left.length >= 3) next.push(left);
        const midX = clipPolyHalfPlane(p, pt => pt[0] - h.x0);
        const right = clipPolyHalfPlane(midX, pt => pt[0] - h.x1);
        if (right.length >= 3) next.push(right);
        const inX = clipPolyHalfPlane(midX, pt => h.x1 - pt[0]);
        const north = clipPolyHalfPlane(inX, pt => h.z0 - pt[1]);
        if (north.length >= 3) next.push(north);
        const south = clipPolyHalfPlane(inX, pt => pt[1] - h.z1);
        if (south.length >= 3) next.push(south);
      }
      pieces = next;
    }
    for (const p of pieces) {
      for (let k = 1; k < p.length - 1; k++) {
        pushV(arr, p[0][0], yTop, p[0][1], 0,1,0, 0.5,0.5, colTop);
        pushV(arr, p[k][0], yTop, p[k][1], 0,1,0, 0,0, colTop);
        pushV(arr, p[k+1][0], yTop, p[k+1][1], 0,1,0, 1,0, colTop);
      }
    }
    const dx=b[0]-a[0], dz=b[1]-a[1], l=Math.hypot(dx,dz)||1;
    pushQ(arr,[a[0],yTop-depth,a[1]],[b[0],yTop-depth,b[1]],[b[0],yTop,b[1]],[a[0],yTop,a[1]],[dz/l,0,-dx/l],[0,0],[1,0],[1,1],[0,1],colSide);
  }
}

function addStairs(group, mat, x1, x2, zStart, zEnd, yStart, yEnd, steps, col) {
  const cx=(x1+x2)/2, w=Math.abs(x2-x1), dz=(zEnd-zStart)/steps, dy=(yEnd-yStart)/steps;
  for (let i=0;i<steps;i++) {
    const sz = zStart + (i+0.5)*dz, topY = yStart + (i+1)*dy, th = Math.max(0.45, Math.abs(dy)+0.25);
    addBox(group, mat, cx, topY-th/2, sz, w, th, Math.abs(dz)+0.12, col, { uvTile: 6 });
  }
  const minZ = Math.min(zStart, zEnd), maxZ = Math.max(zStart, zEnd);
  floorZones.push({ minX: Math.min(x1,x2), maxX: Math.max(x1,x2), minZ, maxZ, y0: zStart<zEnd?yStart:yEnd, y1: zStart<zEnd?yEnd:yStart, axis: 'z' });
}

// Step 62: Authentic Rust Cargo Crates Catalog (Library Crates src/lib.rs & Binary Crates src/main.rs!)
const CARGO_CRATE_CATALOG = {
  1: [
    { name: 'rand',      ver: '0.8.5',  kind: 'lib', deps: [], summary: 'Random number generators & Monte Carlo sampling for quant simulations.', snippet: 'use rand::Rng;\nfn main() {\n    let n = rand::thread_rng().gen_range(1..=10);\n    println!("Random number: {}", n);\n}' },
    { name: 'serde',     ver: '1.0.210',kind: 'lib', deps: [['serde_derive', '1.0']], summary: 'Zero-overhead Rust serialization/deserialization for market JSON & binary ticks.', snippet: 'use serde::{Serialize, Deserialize};\n#[derive(Serialize, Deserialize)]\npub struct Tick { pub sym: String, pub px: f64 }' },
    { name: 'chrono',    ver: '0.4.38', kind: 'lib', deps: [], summary: 'Timezone-aware NYSE market clock timestamps & settlement calendars.', snippet: 'use chrono::Utc;\npub fn market_now() -> String {\n    Utc::now().to_rfc3339()\n}' },
    { name: 'thiserror', ver: '2.0.3',  kind: 'lib', deps: [], summary: 'Ergonomic derive macro for typed order-routing & risk error enums.', snippet: 'use thiserror::Error;\n#[derive(Error, Debug)]\npub enum DeskErr { #[error("risk cap exceeded")] RiskCap }' },
    { name: 'log',       ver: '0.4.22', kind: 'lib', deps: [], summary: 'Lightweight structured logging facade for Wall St production daemons.', snippet: 'use log::info;\npub fn boot() { info!("Quant daemon initialized"); }' }
  ],
  2: [
    { name: 'tokio',         ver: '1.41.0', kind: 'lib', deps: [['mio', '1.0']], summary: 'Multi-threaded async runtime powering low-latency order & socket streams.', snippet: '#[tokio::main]\nasync fn main() {\n    println!("Async order feed online");\n}' },
    { name: 'reqwest',       ver: '0.12.9', kind: 'lib', deps: [['tokio', '1.41.0'], ['serde', '1.0.210']], summary: 'Ergonomic async HTTP/TLS client for market telemetry & health probes.', snippet: 'pub async fn check_health(url: &str) -> bool {\n    reqwest::get(url).await.is_ok()\n}' },
    { name: 'clap',          ver: '4.5.20', kind: 'lib', deps: [], summary: 'Fast CLI argument parser for 3F Linux quant engineering tools.', snippet: 'use clap::Parser;\n#[derive(Parser)]\nstruct Args { #[arg(short)] symbol: String }' },
    { name: 'rayon',         ver: '1.10.0', kind: 'lib', deps: [], summary: 'Data-parallelism library turning iterators into multi-core backtests.', snippet: 'use rayon::prelude::*;\npub fn sum_sq(v: &[f64]) -> f64 {\n    v.par_iter().map(|x| x * x).sum()\n}' },
    { name: 'quant_feed',    ver: '0.3.2',  kind: 'bin', deps: [['tokio', '1.41.0'], ['serde', '1.0.210']], summary: 'Binary crate executable streaming real-time NYSE/NASDAQ L2 orderbook ticks.', snippet: 'use quant_feed::stream;\nfn main() {\n    println!("Streaming Wall St L2 feed...");\n}' },
    { name: 'orderbook_cli', ver: '0.4.0',  kind: 'bin', deps: [['clap', '4.5.20'], ['rand', '0.8.5']], summary: 'Binary crate CLI inspecting bid/ask depth and VWAP fills on Broad St.', snippet: 'fn main() {\n    println!("VWAP NVDA: 138.42 | Spread: 0.01");\n}' },
    { name: 'fix_parser',    ver: '0.5.0',  kind: 'lib', deps: [['thiserror', '2.0.3']], summary: 'Zero-copy FIX 4.4 protocol library crate for institutional execution.', snippet: 'pub fn parse_tag(msg: &str, tag: &str) -> Option<&str> {\n    msg.split(\'|\').find(|p| p.starts_with(tag))\n}' },
    { name: 'market_sim',    ver: '0.2.1',  kind: 'bin', deps: [['rand', '0.8.5'], ['chrono', '0.4.38']], summary: 'Binary crate running offline Monte Carlo stress shocks & liquidity cycles.', snippet: 'use rand::Rng;\nfn main() {\n    let shock = rand::thread_rng().gen_range(-4.5..4.5);\n    println!("Sim shock: {:+.2}%", shock);\n}' }
  ],
  3: [
    { name: 'quant_alpha',      ver: '1.0.0', kind: 'lib', deps: [['rayon', '1.10.0'], ['serde', '1.0.210']], summary: 'Reusable workspace library crate computing multi-factor alpha & Sharpe signals.', snippet: 'pub fn greet_desk(name: &str) -> String {\n    format!("Quant Alpha v1.0 ready for {}!", name)\n}' },
    { name: 'wallst_engine',    ver: '1.2.0', kind: 'bin', deps: [['quant_alpha', '{ path = "../quant_alpha" }'], ['tokio', '1.41.0']], summary: 'Flagship binary crate importing local path library quant_alpha for HQ execution.', snippet: 'use quant_alpha::greet_desk;\nfn main() {\n    println!("{}", greet_desk("QuantInvests HQ"));\n}' },
    { name: 'nvda_tensor_rs',   ver: '0.9.4', kind: 'lib', deps: [['rayon', '1.10.0']], summary: 'Safe Rust FFI bindings for Tensor GPU matrix inference inside HQ AI Lab.', snippet: 'pub fn infer_regime(vix: f32) -> &\'static str {\n    if vix > 30.0 { "CRASH" } else { "BULL" }\n}' },
    { name: 'hft_router',       ver: '2.1.0', kind: 'bin', deps: [['tokio', '1.41.0'], ['fix_parser', '0.5.0']], summary: 'Ultra-low-latency PREEMPT_RT binary crate routing orders over 100GbE fiber.', snippet: 'fn main() {\n    println!("HFT Router armed: 14us p99 latency");\n}' },
    { name: 'fed_vault_crypto', ver: '1.4.2', kind: 'lib', deps: [['thiserror', '2.0.3']], summary: 'Zero-allocation cryptographic signing library protecting bullion settlements.', snippet: 'pub fn verify_seal(sig: u64) -> bool {\n    sig ^ 0x9999_AU00 != 0\n}' },
    { name: 'dumbo_node',       ver: '0.8.0', kind: 'bin', deps: [['tokio', '1.41.0'], ['reqwest', '0.12.9']], summary: 'Brooklyn DUMBO edge relay binary syncing East River bridge telemetry.', snippet: 'fn main() {\n    println!("DUMBO Empire Edge Node synced!");\n}' }
  ]
};
const _cargoTierIdx = { 1: 0, 2: 0, 3: 0 };

function addCrate(x, y, z, tier) {
  const t = tier === 3 ? 3 : (tier === 2 ? 2 : 1);
  const pool = CARGO_CRATE_CATALOG[t] || CARGO_CRATE_CATALOG[1];
  const spec = pool[_cargoTierIdx[t] % pool.length];
  _cargoTierIdx[t]++;
  const isBin = spec.kind === 'bin';
  // Warm Cargo copper/wood tint for lib crates, sleek cyan-steel tint for bin crates, emerald-gold tint for tier 3!
  const col = t === 3 ? [0.76, 0.96, 0.80] : (isBin ? [0.76, 0.92, 1.00] : [1.00, 0.90, 0.76]);
  const scrap = t === 3 ? 50 : t === 2 ? 25 : 12;
  const tech = t === 3 ? 2 : t === 2 ? 1 : 0;
  const gpu = t === 3 ? 1 : 0;
  const fiber = t >= 2 ? 1 : 0;
  const entryFile = isBin ? 'src/main.rs' : 'src/lib.rs';
  const kindTag = isBin ? 'BIN' : 'LIB';
  const label = `CARGO ${kindTag} CRATE: ${spec.name} v${spec.ver} (${entryFile})`;
  lootCrates.push({
    id: `crate-${lootCrates.length}`, x, y, z, tier: t, col, scrap, tech, gpu, fiber, label, looted: false,
    crateName: spec.name, crateVer: spec.ver, crateKind: spec.kind, entryFile,
    deps: spec.deps, summary: spec.summary, snippet: spec.snippet
  });
}

function addPickup(kind, x, y, z, label) {
  const cols = {
    fuse:  [0.98, 0.80, 0.20],
    green: [0.18, 0.96, 0.42],
    blue:  [0.24, 0.68, 1.00],
    red:   [1.00, 0.26, 0.20],
    gpu:     [0.00, 0.95, 0.76],
    fiber:   [0.22, 0.85, 1.00],
    cargo:   [1.00, 0.62, 0.14],
    hw_ram:  [0.00, 0.92, 1.00],
    hw_nvme: [0.92, 0.56, 0.24],
    hw_240v: [1.00, 0.78, 0.14]
  };
  pickups.push({ id: `pk-${pickups.length}`, kind, x, y, z, taken: false, label, col: cols[kind] });
}

// Build a Rust-style Recycler prop (industrial yellow/rust grinder machine)
function addRecyclerModel(x, y, z) {
  const yel = [0.76, 0.56, 0.14], steel = [0.22, 0.25, 0.29], darkSt = [0.11, 0.13, 0.16], alum = [0.54, 0.58, 0.64];
  // Grounded shadow pad + 4 heavy H-beam rubber-footed skid pads
  addBox(baseWorld, 'solid', x, y + 0.014, z, 2.55, 0.02, 1.85, [0.05, 0.06, 0.08]);
  for (const lx of [-0.96, 0.96]) for (const lz of [-0.62, 0.62]) {
    addBox(baseWorld, 'solid', x + lx, y + 0.12, z + lz, 0.22, 0.22, 0.22, darkSt);
  }
  // Main heavy welded industrial shredder cabinet + corner steel reinforcement ribs & hazard bumper rail
  addBox(baseWorld, 'solid', x, y + 0.92, z, 2.12, 1.38, 1.42, yel, { collide: true });
  for (const cx of [-1.04, 1.04]) for (const cz of [-0.69, 0.69]) {
    addBox(baseWorld, 'solid', x + cx, y + 0.92, z + cz, 0.10, 1.44, 0.10, steel);
  }
  addBox(baseWorld, 'solid', x, y + 0.24, z, 2.24, 0.10, 1.52, steel);
  // Tapered Top Intake Hopper Funnel w/ Recessed Dark Shredder Cavity & Twin Steel Grinding Rollers!
  addBox(baseWorld, 'solid', x - 0.14, y + 1.66, z, 1.56, 0.14, 1.12, darkSt); // Recessed shredder pit
  addLimbSegment(baseWorld, 'solid', [x - 0.78, y + 1.69, z - 0.18], [x + 0.50, y + 1.69, z - 0.18], 0.12, 0.12, 8, alum); // Roller 1
  addLimbSegment(baseWorld, 'solid', [x - 0.78, y + 1.69, z + 0.18], [x + 0.50, y + 1.69, z + 0.18], 0.12, 0.12, 8, alum); // Roller 2
  addBox(baseWorld, 'solid', x - 0.14, y + 1.88, z - 0.56, 1.62, 0.42, 0.08, steel); // North hopper wall
  addBox(baseWorld, 'solid', x - 0.14, y + 1.88, z + 0.56, 1.62, 0.42, 0.08, steel); // South hopper wall
  addBox(baseWorld, 'solid', x - 0.92, y + 1.88, z, 0.08, 0.42, 1.18, steel);        // West hopper wall
  addBox(baseWorld, 'solid', x + 0.64, y + 1.88, z, 0.08, 0.42, 1.18, steel);        // East hopper wall
  addBox(baseWorld, 'solid', x - 0.14, y + 2.09, z, 1.72, 0.06, 1.24, [0.92, 0.72, 0.14]); // Safety yellow hopper rim
  // Side Cylindrical Electric Drive Motor + Cooling Fins & Vertical Belt Guard Housing (West side)
  addLimbSegment(baseWorld, 'solid', [x - 1.38, y + 0.78, z], [x - 1.04, y + 0.78, z], 0.24, 0.24, 10, [0.18, 0.26, 0.34]);
  addBox(baseWorld, 'solid', x - 1.10, y + 1.15, z, 0.14, 0.78, 0.38, steel); // Drive belt guard
  // Front Output Scrap Dispenser Chute & Hinged Steel Flap (Left Front)
  addBox(baseWorld, 'solid', x - 0.36, y + 0.66, z + 0.74, 0.88, 0.44, 0.18, darkSt);
  addBox(baseWorld, 'solid', x - 0.36, y + 0.44, z + 0.86, 0.84, 0.06, 0.26, alum); // Sloped output tray
  addBox(baseWorld, 'solid', x - 0.36, y + 0.86, z + 0.80, 0.80, 0.08, 0.06, steel); // Flap hinge
  // Front Electrical Control Box w/ E-Stop Red Button, Green RUN Indicator & Side Steel Conduit (Right Front)
  addBox(baseWorld, 'solid', x + 0.70, y + 1.18, z + 0.74, 0.48, 0.56, 0.12, darkSt);
  addBox(baseWorld, 'solid', x + 0.70, y + 1.34, z + 0.81, 0.28, 0.10, 0.03, [0.16, 0.96, 0.44], { emissive: 0.92 }); // Active RUN lamp
  addCylinder(baseWorld, 'solid', x + 0.58, y + 1.08, z + 0.82, 0.045, 0.045, 0.06, 8, [0.88, 0.16, 0.14]); // Red E-Stop button
  addBox(baseWorld, 'solid', x + 0.80, y + 1.08, z + 0.81, 0.08, 0.14, 0.04, alum); // Breaker toggle
}


// 2D Ear-Clipping Triangulator for arbitrary concave NYC building roofs
function triangulateRing2D(ring) {
  let pts = ring.slice();
  if (pts.length > 2) {
    const a = pts[0], b = pts[pts.length - 1];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-4) pts.pop();
  }
  if (pts.length < 3) return [];
  // Compute signed area in XZ; ensure CCW (area > 0)
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    area += p[0] * q[1] - q[0] * p[1];
  }
  if (area < 0) pts.reverse();

  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const inTri = (p, a, b, c) => {
    const c1 = cross(a, b, p), c2 = cross(b, c, p), c3 = cross(c, a, p);
    return c1 >= -1e-6 && c2 >= -1e-6 && c3 >= -1e-6;
  };

  const idx = pts.map((_, i) => i);
  const tris = [];
  let guard = pts.length * pts.length + 10;
  while (idx.length > 3 && guard-- > 0) {
    let earFound = false;
    for (let i = 0; i < idx.length; i++) {
      const i0 = idx[(i - 1 + idx.length) % idx.length];
      const i1 = idx[i];
      const i2 = idx[(i + 1) % idx.length];
      const a = pts[i0], b = pts[i1], c = pts[i2];
      if (cross(a, b, c) <= 1e-6) continue;
      let contains = false;
      for (let j = 0; j < idx.length; j++) {
        const k = idx[j];
        if (k === i0 || k === i1 || k === i2) continue;
        if (inTri(pts[k], a, b, c)) { contains = true; break; }
      }
      if (!contains) {
        tris.push([a, b, c]);
        idx.splice(i, 1);
        earFound = true;
        break;
      }
    }
    if (!earFound) break;
  }
  if (idx.length === 3) tris.push([pts[idx[0]], pts[idx[1]], pts[idx[2]]]);
  else if (tris.length === 0) {
    // Fallback centroid fan if polygon is self-intersecting
    let cx = 0, cz = 0; pts.forEach(p => { cx += p[0]; cz += p[1]; }); cx /= pts.length; cz /= pts.length;
    for (let i = 0; i < pts.length; i++) tris.push([[cx, cz], pts[i], pts[(i + 1) % pts.length]]);
  }
  return tris;
}


function extrudeGeoRing(group, ringXZ, h, mat, tint, roofCol) {
  if (ringXZ.length < 3) return;
  const arr = group[mat];
  // Ensure CCW so outward normals face away from building interior
  let pts = ringXZ.slice();
  if (Math.hypot(pts[0][0]-pts[pts.length-1][0], pts[0][1]-pts[pts.length-1][1]) < 1e-4) pts.pop();
  if (pts.length < 3) return;
  let area = 0;
  for (let i=0;i<pts.length;i++) { const a=pts[i], b=pts[(i+1)%pts.length]; area += a[0]*b[1] - b[0]*a[1]; }
  if (area < 0) pts.reverse();

  const uvH = Math.max(0.5, h / 15);
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
    if (len < 0.05) continue;
    // Outward normal for CCW polygon in XZ plane (Y up): (+dz, 0, -dx)
    const nx = dz / len, nz = -dx / len;
    const uvW = Math.max(0.25, len / 14);
    pushQ(arr, [a[0],0,a[1]], [b[0],0,b[1]], [b[0],h,b[1]], [a[0],h,a[1]], [nx,0,nz], [0,0],[uvW,0],[uvW,uvH],[0,uvH], tint);
  }
  // Roof cap
  const roofArr = group.solid;
  const tris = triangulateRing2D(pts);
  for (const [a, b, c] of tris) {
    pushV(roofArr, a[0],h,a[1], 0,1,0, 0,0, roofCol);
    pushV(roofArr, b[0],h,b[1], 0,1,0, 1,0, roofCol);
    pushV(roofArr, c[0],h,c[1], 0,1,0, 0.5,1, roofCol);
  }
}


let totalTris = 0;
function uploadGroup(group, addToBase = true) {
  const draws = [];
  for (const [mat, arr] of Object.entries(group)) {
    if (!arr.length) continue;
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
    if (addToBase) totalTris += arr.length / 36;
    draws.push({ tex: TEX[mat], buf, count: arr.length / 12 });
  }
  _lastBoundBuf = null;
  return draws;
}

// Step 61 + 86 (Nano Banana Optimization): WebGL1 State Caching, Zero-GC Dynamic Scratch Buffer & Perf Telemetry
let _mainAttribsEnabled = false;
let _lastBoundBuf = null;
let _lastAttribBuf = null;
let _lastBoundTex = null;
let _lastBoundAlpha = -1;
let _dynScratch = new Float32Array(32768);
let _dynGpuCapacity = 0;

const PERF_STATS = {
  drawCalls: 0,
  dynVerts: 0,
  dynUploads: 0,
  frameMs: 0,
  detailed: false,
  reset() { this.drawCalls = 0; this.dynVerts = 0; this.dynUploads = 0; }
};
try { PERF_STATS.detailed = localStorage.getItem('qi_perf_detailed') === '1'; } catch (_) {}

function resetMainDrawState() {
  _mainAttribsEnabled = false;
  _lastBoundBuf = null;
  _lastAttribBuf = null;
  _lastBoundTex = null;
  _lastBoundAlpha = -1;
}

function bindDraw(buf, tex, count, alpha = 1.0) {
  if (tex !== _lastBoundTex) {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    _lastBoundTex = tex;
  }
  const needAttribs = !_mainAttribsEnabled;
  if (needAttribs) {
    gl.enableVertexAttribArray(loc.aPos);
    gl.enableVertexAttribArray(loc.aNorm);
    gl.enableVertexAttribArray(loc.aUV);
    gl.enableVertexAttribArray(loc.aCol);
    gl.enableVertexAttribArray(loc.aEmissive);
    _mainAttribsEnabled = true;
  }
  if (buf !== _lastBoundBuf) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    _lastBoundBuf = buf;
  }
  if (buf !== _lastAttribBuf || needAttribs) {
    gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 48, 0);
    gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, false, 48, 12);
    gl.vertexAttribPointer(loc.aUV, 2, gl.FLOAT, false, 48, 24);
    gl.vertexAttribPointer(loc.aCol, 3, gl.FLOAT, false, 48, 32);
    gl.vertexAttribPointer(loc.aEmissive, 1, gl.FLOAT, false, 48, 44);
    _lastAttribBuf = buf;
  }
  if (alpha !== _lastBoundAlpha) {
    gl.uniform1f(loc.uAlpha, alpha);
    _lastBoundAlpha = alpha;
  }
  gl.drawArrays(gl.TRIANGLES, 0, count);
  PERF_STATS.drawCalls++;
}

// Zero-GC Dynamic Upload Helper (reuses _dynScratch & gl.bufferSubData to avoid 600+/sec Float32Array allocations!)
function drawDynamic(buf, arr, tex, alpha = 1.0) {
  const n = arr.length;
  if (!n) return;
  if (n > _dynScratch.length) {
    let nextCap = _dynScratch.length;
    while (nextCap < n) nextCap *= 2;
    _dynScratch = new Float32Array(nextCap);
  }
  for (let i = 0; i < n; i++) _dynScratch[i] = arr[i];
  if (buf !== _lastBoundBuf) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    _lastBoundBuf = buf;
  }
  if (n > _dynGpuCapacity) {
    _dynGpuCapacity = _dynScratch.length;
    gl.bufferData(gl.ARRAY_BUFFER, _dynScratch, gl.DYNAMIC_DRAW);
  } else {
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, _dynScratch.subarray(0, n));
  }
  const verts = n / 12;
  PERF_STATS.dynUploads++;
  PERF_STATS.dynVerts += verts;
  bindDraw(buf, tex, verts, alpha);
}

// =========================================================================
// 4B. SCULPTED 3D NYC VEHICLE RENDERER (ZERO MATCHBOXES!)
// Shared by BOTH moving NYC traffic (js/main.js) & parked cars (js/world.js)
// Features true round 3D cylindrical wheels, sloped aerodynamic hoods,
// angled windshields & fastback windows, sculpted bumpers, chrome grilles,
// side wing mirrors, glowing LED headlamps/taillights & NYC license plates!
// =========================================================================
function drawSculptedVehicle(targetG, vx, vy, vz, rotY, type = 'cab', opts = {}) {
  const ca = Math.cos(rotY), sa = Math.sin(rotY);
  const steerAng = (opts.steer || 0) * 0.42; // Front wheel turn angle (positive = left, matching +lx left!)
  const pitch = opts.pitchTilt || 0;
  const roll  = opts.rollTilt  || 0;
  const wp3Raw = (lx, ly, lz) => [vx + lx * ca + lz * sa, vy + ly, vz - lx * sa + lz * ca];
  const wp3 = (lx, ly, lz) => {
    const lyTilt = ly + lx * roll + lz * pitch;
    return [vx + lx * ca + lz * sa, vy + lyTilt, vz - lx * sa + lz * ca];
  };
  const rn3 = (nx, ny, nz) => {
    const l = Math.hypot(nx, ny, nz) || 1;
    const rx = nx / l, ry = ny / l, rz = nz / l;
    return [rx * ca + rz * sa, ry, -rx * sa + rz * ca];
  };
  const arr = targetG.solid;
  const parked = !!opts.parked;
  const lightEm = parked ? 0.08 : 0.72;
  const brakeEm = opts.braking ? 0.95 : lightEm;

  const darkGlass = [0.06, 0.09, 0.13];
  const tireCol   = [0.06, 0.065, 0.075];
  const rimCol    = [0.68, 0.72, 0.76];
  const hubCol    = [0.18, 0.20, 0.23];
  const trimCol   = [0.11, 0.12, 0.14];
  const chromeCol = [0.68, 0.72, 0.76];
  const plateCol  = [0.80, 0.64, 0.18];

  // Grounded dark under-chassis AO contact shadow pad so vehicles sit planted on asphalt!
  const addShadowPad = (w, len) => {
    const hw = w * 0.52, hl = len * 0.52;
    const p0 = wp3Raw(-hw, 0.032, -hl), p1 = wp3Raw(hw, 0.032, -hl), p2 = wp3Raw(hw, 0.032, hl), p3 = wp3Raw(-hw, 0.032, hl);
    pushQ(arr, p0, p1, p2, p3, [0, 1, 0], [0,0],[1,0],[1,1],[0,1], [0.03, 0.035, 0.04], 0);
  };

  // True 3D sloped trapezoid hull helper (eliminates boxy matchbox profiles!)
  const addSlopedHull = (y0, y1, wBot, wTop, zBotB, zBotF, zTopB, zTopF, col, em = 0) => {
    const hb = wBot * 0.5, ht = wTop * 0.5;
    const bBL = wp3(-hb, y0, zBotB), bBR = wp3(hb, y0, zBotB), bFL = wp3(-hb, y0, zBotF), bFR = wp3(hb, y0, zBotF);
    const tBL = wp3(-ht, y1, zTopB), tBR = wp3(ht, y1, zTopB), tFL = wp3(-ht, y1, zTopF), tFR = wp3(ht, y1, zTopF);
    // Top roof / hood deck
    pushQ(arr, tFL, tFR, tBR, tBL, rn3(0, 1, 0), [0,0],[1,0],[1,1],[0,1], col, em);
    // Front sloped face (windshield / aerodynamic nose)
    const fDz = zBotF - zTopF, fDy = y1 - y0;
    pushQ(arr, bFL, bFR, tFR, tFL, rn3(0, fDz, fDy), [0,0],[1,0],[1,1],[0,1], col, em);
    // Rear sloped face (rear fastback glass / trunk deck)
    const rDz = zTopB - zBotB;
    pushQ(arr, bBR, bBL, tBL, tBR, rn3(0, rDz, -fDy), [0,0],[1,0],[1,1],[0,1], col, em);
    // Left & Right inward-tapered doors/flanks
    const sDx = hb - ht;
    pushQ(arr, bBL, bFL, tFL, tBL, rn3(-fDy, sDx, 0), [0,0],[1,0],[1,1],[0,1], col, em);
    pushQ(arr, bFR, bBR, tBR, tFR, rn3( fDy, sDx, 0), [0,0],[1,0],[1,1],[0,1], col, em);
  };

  // True round 3D cylindrical wheel + alloy rim + center lug hub + dark wheel arch!
  // Front wheels (wz > 0) smoothly pivot along steerAng when driving!
  const addRoundWheel = (sideX, wz, rad, width, segs = 10) => {
    const sgn = sideX >= 0 ? 1 : -1;
    const wTurn = wz > 0 ? steerAng : 0;
    const axX = Math.cos(wTurn) * sgn;
    const axZ = -Math.sin(wTurn) * sgn;
    const pIn  = wp3Raw(sideX - axX * width * 0.55, rad, wz - axZ * width * 0.55);
    const pOut = wp3Raw(sideX + axX * width * 0.45, rad, wz + axZ * width * 0.45);
    const pRim = wp3Raw(sideX + axX * (width * 0.48), rad, wz + axZ * (width * 0.48));
    const pHub = wp3Raw(sideX + axX * (width * 0.52), rad, wz + axZ * (width * 0.52));
    addLimbSegment(targetG, 'solid', pIn, pOut, rad, rad, segs, tireCol);
    // Sidewall + silver alloy rim disc + center hub
    addLimbSegment(targetG, 'solid', pOut, pRim, rad * 0.64, rad * 0.60, segs, rimCol);
    addLimbSegment(targetG, 'solid', pRim, pHub, rad * 0.24, rad * 0.20, 6, hubCol);
    // Subtle dark wheel-well flare arch above tire
    const archC = wp3(sideX + sgn * 0.02, rad * 1.48, wz);
    addEllipsoid(targetG, 'solid', archC[0], archC[1], archC[2], 0.14, rad * 0.42, rad * 1.12, rotY, trimCol, 0, 8, 4);
  };

  // --- 1. NYC MTA CITY BUS (9.6m Sculpted Coach with Round Wheels, HVAC Pods & M15 LED) ---
  if (type === 'bus') {
    addShadowPad(2.58, 9.8);
    const busWhite = [0.84, 0.86, 0.88], mtaBlue = [0.07, 0.28, 0.58];
    addSlopedHull(0.46, 1.34, 2.48, 2.46, -4.82, 4.86, -4.80, 4.78, mtaBlue);
    addSlopedHull(1.34, 2.66, 2.46, 2.34, -4.80, 4.78, -4.72, 4.56, busWhite);
    addSlopedHull(2.66, 2.86, 2.34, 2.12, -4.72, 4.56, -4.58, 4.40, busWhite);
    // Panoramic side windows & sloped front windshield
    addSlopedHull(1.52, 2.38, 2.48, 2.40, -4.35, 4.15, -4.30, 4.02, darkGlass);
    addSlopedHull(1.42, 2.46, 2.30, 2.22, 4.46, 4.80, 4.35, 4.59, darkGlass);
    // Rooftop HVAC climate pods
    for (const hz of [-2.0, 1.6]) {
      const [hx, hy, hzW] = wp3(0, 2.98, hz);
      addEllipsoid(targetG, 'solid', hx, hy, hzW, 0.88, 0.20, 1.45, rotY, [0.84, 0.86, 0.89], 0, 8, 4);
    }
    // Front/rear bumpers & amber M15 destination sign
    const [bfx, bfy, bfz] = wp3(0, 0.56, 4.90), [brx, bry, brz] = wp3(0, 0.56, -4.86);
    addBox(targetG, 'solid', bfx, bfy, bfz, 2.46, 0.28, 0.20, trimCol, { rotY });
    addBox(targetG, 'solid', brx, bry, brz, 2.46, 0.28, 0.18, trimCol, { rotY });
    const [sx, sy, sz] = wp3(0, 2.56, 4.62);
    addBox(targetG, 'solid', sx, sy, sz, 1.84, 0.28, 0.08, [1.0, 0.74, 0.16], { rotY, emissive: parked ? 0.35 : 0.95 });
    // Bus side mirrors on curved stalks + headlamps/taillights
    for (const side of [-1.26, 1.26]) {
      addLimbSegment(targetG, 'solid', wp3(side * 0.94, 2.15, 4.55), wp3(side * 1.12, 2.02, 4.86), 0.03, 0.03, 5, trimCol);
      const mp = wp3(side * 1.12, 1.92, 4.88);
      addEllipsoid(targetG, 'solid', mp[0], mp[1], mp[2], 0.08, 0.18, 0.10, rotY, trimCol, 0, 6, 4);
      const [hx, hy, hz] = wp3(side * 0.72, 0.84, 4.86), [tx, ty, tz] = wp3(side * 0.74, 0.90, -4.84);
      addEllipsoid(targetG, 'solid', hx, hy, hz, 0.20, 0.12, 0.08, rotY, [1.0, 0.97, 0.86], lightEm, 6, 4);
      addEllipsoid(targetG, 'solid', tx, ty, tz, 0.22, 0.14, 0.08, rotY, [1.0, 0.16, 0.12], lightEm, 6, 4);
    }
    for (const wx of [-1.22, 1.22]) for (const wz of [-3.05, 2.95]) addRoundWheel(wx, wz, 0.46, 0.30, 10);
    return;
  }

  // --- 2. NYC DELIVERY TRUCK (Aerodynamic Sloped Cab + Wind Fairing + Cargo Box) ---
  if (type === 'truck') {
    addShadowPad(2.38, 6.4);
    const cabCol = opts.bodyCol || [0.74, 0.77, 0.80], boxCol = [0.84, 0.84, 0.82];
    // Aerodynamic cab + sloped nose + wind deflector fairing
    addSlopedHull(0.46, 1.25, 2.06, 2.02, 1.05, 3.12, 1.05, 2.94, cabCol);
    addSlopedHull(1.25, 2.18, 2.00, 1.82, 1.05, 2.94, 1.10, 2.48, cabCol);
    addSlopedHull(1.36, 2.06, 1.92, 1.78, 2.46, 2.90, 2.34, 2.52, darkGlass);
    addSlopedHull(2.18, 2.86, 1.80, 1.56, 1.06, 2.36, 1.06, 1.38, cabCol); // Roof aero fairing
    // Rear corrugated aluminum box + DOT red/white rear safety bumper
    addSlopedHull(0.76, 2.98, 2.30, 2.26, -3.22, 1.02, -3.20, 1.02, boxCol);
    const [cgx, cgy, cgz] = wp3(0, 0.92, 3.10), [rbX, rbY, rbZ] = wp3(0, 0.62, -3.26);
    addBox(targetG, 'solid', cgx, cgy, cgz, 1.18, 0.44, 0.10, chromeCol, { rotY });
    addBox(targetG, 'solid', rbX, rbY, rbZ, 2.24, 0.24, 0.16, trimCol, { rotY });
    addBox(targetG, 'solid', rbX, rbY + 0.18, rbZ - 0.02, 2.16, 0.08, 0.06, [0.95, 0.18, 0.14], { rotY, emissive: 0.35 });
    for (const side of [-1.04, 1.04]) {
      addLimbSegment(targetG, 'solid', wp3(side * 0.96, 1.76, 2.42), wp3(side * 1.16, 1.74, 2.52), 0.025, 0.025, 5, trimCol);
      const mp = wp3(side * 1.16, 1.72, 2.52);
      addEllipsoid(targetG, 'solid', mp[0], mp[1], mp[2], 0.06, 0.15, 0.08, rotY, trimCol, 0, 6, 4);
      const [hx, hy, hz] = wp3(side * 0.72, 0.80, 3.08), [tx, ty, tz] = wp3(side * 0.82, 0.86, -3.24);
      addEllipsoid(targetG, 'solid', hx, hy, hz, 0.18, 0.11, 0.08, rotY, [1.0, 0.96, 0.84], lightEm, 6, 4);
      addEllipsoid(targetG, 'solid', tx, ty, tz, 0.18, 0.11, 0.08, rotY, [1.0, 0.16, 0.12], lightEm, 6, 4);
    }
    for (const wx of [-1.06, 1.06]) for (const wz of [-2.02, 2.02]) addRoundWheel(wx, wz, 0.43, 0.28, 10);
    return;
  }

  // --- 2B. SCULPTED FDNY LADDER FIRE TRUCK ('fire' — Crimson/White Cab, Chrome Bumper, Rooftop Aluminum Ladder & Flashing Lightbar!) ---
  if (type === 'fire') {
    addShadowPad(2.44, 7.5);
    const fdRed = [0.72, 0.11, 0.12], fdWhite = [0.88, 0.89, 0.90], gold = [0.84, 0.66, 0.18];
    // Heavy crew cab + white upper stripe + sloped windshield + rear apparatus equipment body
    addSlopedHull(0.48, 1.48, 2.32, 2.28,  1.25, 3.65,  1.25, 3.48, fdRed);
    addSlopedHull(1.48, 2.48, 2.26, 2.12,  1.25, 3.48,  1.30, 3.12, fdWhite);
    addSlopedHull(1.56, 2.28, 2.18, 2.08,  3.08, 3.46,  2.96, 3.16, darkGlass);
    addSlopedHull(0.54, 2.38, 2.36, 2.32, -3.75, 1.22, -3.72, 1.22, fdRed);
    // Silver roll-up equipment compartment doors along both flanks + gold pinstripe
    for (const sgn of [-1, 1]) {
      for (const cz of [-2.6, -0.9, 0.5]) {
        const [sx, sy, sz] = wp3(sgn * 1.19, 1.46, cz);
        addBox(targetG, 'solid', sx, sy, sz, 0.06, 1.22, 1.15, [0.76, 0.79, 0.83], { rotY });
      }
      addLimbSegment(targetG, 'solid', wp3(sgn * 1.18, 1.05, -3.6), wp3(sgn * 1.18, 1.05, 3.4), 0.035, 0.035, 5, gold);
    }
    // Iconic Extendable Brushed-Aluminum Aerial Ladder Rack mounted atop rear deck!
    for (const sgn of [-0.42, 0.42]) {
      addLimbSegment(targetG, 'solid', wp3(sgn, 2.58, -3.55), wp3(sgn, 2.78, 2.15), 0.06, 0.06, 6, chromeCol);
    }
    for (let lz = -3.3; lz <= 1.9; lz += 0.55) {
      const ly = 2.58 + ((lz + 3.55) / 5.7) * 0.20;
      addLimbSegment(targetG, 'solid', wp3(-0.42, ly, lz), wp3(0.42, ly, lz), 0.03, 0.03, 5, chromeCol);
    }
    // Extended chrome front bumper + grille + emergency flashing red/white cab lightbar!
    const [fbx, fby, fbz] = wp3(0, 0.68, 3.74);
    addBox(targetG, 'solid', fbx, fby, fbz, 2.36, 0.34, 0.34, chromeCol, { rotY });
    const [grx, gry, grz] = wp3(0, 1.12, 3.60);
    addBox(targetG, 'solid', grx, gry, grz, 1.42, 0.52, 0.10, chromeCol, { rotY });
    const flash = Math.floor((opts.timeSec || 0) * 7.0) % 2 === 0;
    const emL = parked ? 0.45 : (flash ? 1.0 : 0.25);
    const emR = parked ? 0.45 : (flash ? 0.25 : 1.0);
    const [lbL, lbLY, lbLZ] = wp3( 0.52, 2.60, 2.95);
    const [lbR, lbRY, lbRZ] = wp3(-0.52, 2.60, 2.95);
    addBox(targetG, 'solid', lbL, lbLY, lbLZ, 0.68, 0.16, 0.28, [1.0, 0.12, 0.10], { rotY, emissive: emL });
    addBox(targetG, 'solid', lbR, lbRY, lbRZ, 0.68, 0.16, 0.28, [1.0, 0.96, 0.92], { rotY, emissive: emR });
    for (const sgn of [-1, 1]) {
      const [hx, hy, hz] = wp3(sgn * 0.84, 0.92, 3.64), [tx, ty, tz] = wp3(sgn * 0.92, 0.96, -3.76);
      addEllipsoid(targetG, 'solid', hx, hy, hz, 0.18, 0.12, 0.08, rotY, [1.0, 0.97, 0.86], lightEm, 6, 4);
      addEllipsoid(targetG, 'solid', tx, ty, tz, 0.18, 0.14, 0.08, rotY, [1.0, 0.14, 0.10], lightEm, 6, 4);
    }
    for (const wx of [-1.14, 1.14]) for (const wz of [-2.45, 2.45]) addRoundWheel(wx, wz, 0.48, 0.30, 10);
    return;
  }

  // --- 3. SCULPTED NYC YELLOW CAB ('cab'), NYPD CRUISER ('police'), BLACK SUV ('suv'), 1940s NOIR SEDAN ('noir') OR EXECUTIVE SEDAN ('sedan') ---
  const isCab = type === 'cab';
  const isPolice = type === 'police';
  const isSuv = type === 'suv';
  const isNoir = type === 'noir';
  const bodyCol = opts.bodyCol || (isNoir ? [0.06, 0.07, 0.09] : (isPolice ? [0.86, 0.88, 0.90] : (isCab ? [0.78, 0.56, 0.10] : (isSuv ? [0.09, 0.11, 0.14] : [0.20, 0.23, 0.28]))));
  const roofCol = [bodyCol[0] * 0.92, bodyCol[1] * 0.92, bodyCol[2] * 0.92];
  const halfLen = isSuv ? 2.46 : (isNoir ? 2.42 : 2.28);
  const wBody   = isSuv ? 1.98 : (isNoir ? 1.84 : 1.88);
  const waistY  = isSuv ? 1.02 : (isNoir ? 0.96 : 0.90);
  addShadowPad(wBody + 0.18, halfLen * 2.04);
  const roofY   = isSuv ? 1.72 : (isNoir ? 1.58 : 1.44);
  const cabBack = isSuv ? -2.14 : (isNoir ? -1.68 : -1.50);
  const cabTopB = isSuv ? -1.86 : (isNoir ? -1.08 : -1.04);
  const cabFront= isSuv ? 0.92 : (isNoir ? 0.62 : 0.78);
  const cabTopF = isSuv ? 0.34 : (isNoir ? 0.14 : 0.16);

  // Lower rocker skirt + sculpted main body hull (tapers gently at hood & tail!)
  addSlopedHull(0.28, 0.46, wBody - 0.08, wBody, -halfLen + 0.14, halfLen - 0.12, -halfLen + 0.04, halfLen - 0.02, trimCol);
  addSlopedHull(0.46, waistY, wBody, wBody - 0.12, -halfLen + 0.04, halfLen - 0.02, -halfLen + 0.12, halfLen - 0.14, bodyCol);
  // Sculpted sloped hood cowl (rises smoothly from front nose back to base of windshield!)
  addSlopedHull(waistY - 0.08, waistY + 0.05, wBody - 0.18, wBody - 0.26, cabFront - 0.05, halfLen - 0.18, cabFront - 0.08, cabFront + 0.72, bodyCol);
  // Tapered aerodynamic glass cabin (sloped windshield + angled rear glass + sculpted roof panel!)
  addSlopedHull(waistY, roofY - 0.05, wBody - 0.20, wBody - 0.46, cabBack, cabFront, cabTopB, cabTopF, darkGlass);
  addSlopedHull(roofY - 0.06, roofY + 0.03, wBody - 0.44, wBody - 0.56, cabTopB - 0.02, cabTopF + 0.02, cabTopB + 0.08, cabTopF - 0.08, roofCol);

  // Sculpted A-pillars & B-pillars along the greenhouse flanks for crisp car silhouette
  for (const sgn of [-1, 1]) {
    const xBot = sgn * (wBody * 0.5 - 0.12), xTop = sgn * (wBody * 0.5 - 0.24);
    addLimbSegment(targetG, 'solid', wp3(xBot, waistY, cabFront - 0.04), wp3(xTop, roofY - 0.03, cabTopF), 0.045, 0.038, 6, bodyCol);
    addLimbSegment(targetG, 'solid', wp3(xBot, waistY, cabBack + 0.06),  wp3(xTop, roofY - 0.03, cabTopB), 0.055, 0.044, 6, bodyCol);
    // Chrome beltline door trim + door handle
    addLimbSegment(targetG, 'solid', wp3(sgn * (wBody * 0.5 - 0.04), waistY - 0.03, cabBack + 0.15), wp3(sgn * (wBody * 0.5 - 0.04), waistY - 0.03, cabFront), 0.022, 0.022, 5, chromeCol);
    // Sculpted side wing mirrors!
    const mBase = wp3(sgn * (wBody * 0.5 - 0.08), waistY + 0.02, cabFront - 0.16);
    const mHead = wp3(sgn * (wBody * 0.5 + 0.14), waistY + 0.07, cabFront - 0.22);
    addLimbSegment(targetG, 'solid', mBase, mHead, 0.024, 0.022, 5, trimCol);
    addEllipsoid(targetG, 'solid', mHead[0], mHead[1], mHead[2], 0.095, 0.065, 0.075, rotY, bodyCol, 0, 7, 4);
  }

  // Taxi Roof Medallion Dome + NYC Checker Accent, NYPD Blue Stripes + Red/Blue Lightbar, OR SUV Roof Rails!
  if (isPolice) {
    const nypdBlue = [0.06, 0.32, 0.78];
    const flash = Math.floor((opts.timeSec || 0) * 8.0) % 2 === 0;
    const emRed  = parked ? 0.55 : (flash ? 1.0 : 0.22);
    const emBlue = parked ? 0.55 : (flash ? 0.22 : 1.0);
    const [lrX, lrY, lrZ] = wp3( 0.34, roofY + 0.11, (cabTopB + cabTopF) * 0.5 + 0.05);
    const [lbX, lbY, lbZ] = wp3(-0.34, roofY + 0.11, (cabTopB + cabTopF) * 0.5 + 0.05);
    addBox(targetG, 'solid', lrX, lrY, lrZ, 0.52, 0.13, 0.22, [1.0, 0.14, 0.14], { rotY, emissive: emRed });
    addBox(targetG, 'solid', lbX, lbY, lbZ, 0.52, 0.13, 0.22, [0.12, 0.52, 1.0], { rotY, emissive: emBlue });
    // Iconic NYPD Blue Side Stripes & Front Push-Bar Bumper!
    for (const sgn of [-1, 1]) {
      const [sx, sy, sz] = wp3(sgn * (wBody * 0.5 - 0.02), waistY - 0.18, -0.05);
      addBox(targetG, 'solid', sx, sy, sz, 0.05, 0.16, halfLen * 1.65, nypdBlue, { rotY });
    }
    const [pbx, pby, pbz] = wp3(0, 0.62, halfLen + 0.12);
    addBox(targetG, 'solid', pbx, pby, pbz, 0.96, 0.38, 0.10, trimCol, { rotY });
  } else if (isCab) {
    const [tx, ty, tz] = wp3(0, roofY + 0.11, (cabTopB + cabTopF) * 0.5 + 0.08);
    addEllipsoid(targetG, 'solid', tx, ty, tz, 0.30, 0.11, 0.13, rotY, [0.86, 0.76, 0.36], parked ? 0.18 : 0.62, 8, 5);
    for (const sgn of [-1, 1]) {
      for (let cz = -0.9; cz <= 0.7; cz += 0.36) {
        const [cx, cy, czW] = wp3(sgn * (wBody * 0.5 - 0.03), waistY - 0.16, cz);
        addBox(targetG, 'solid', cx, cy, czW, 0.04, 0.09, 0.16, [0.10, 0.11, 0.13], { rotY });
      }
    }
  } else if (isSuv) {
    for (const sgn of [-1, 1]) {
      addLimbSegment(targetG, 'solid', wp3(sgn * 0.62, roofY + 0.06, cabTopB + 0.18), wp3(sgn * 0.62, roofY + 0.06, cabTopF - 0.12), 0.03, 0.03, 5, chromeCol);
    }
  } else if (isNoir) {
    // Step 93 (Nano Banana 3): Classic 1940s Wall Street Noir Sedan — Flared Fenders, Chrome Running Boards, Vertical Waterfall Grille, Round Halogen Pods & Whitewall Tires!
    for (const sgn of [-1, 1]) {
      // Sculpted rounded front & rear teardrop fenders aligned strictly to wheelZ=1.38 + chrome running board
      const [ffx, ffy, ffz] = wp3(sgn * 0.86, 0.62, 1.38);
      const [rfx, rfy, rfz] = wp3(sgn * 0.86, 0.62, -1.38);
      addEllipsoid(targetG, 'solid', ffx, ffy, ffz, 0.20, 0.24, 0.62, rotY, bodyCol, 0, 8, 5);
      addEllipsoid(targetG, 'solid', rfx, rfy, rfz, 0.20, 0.22, 0.60, rotY, bodyCol, 0, 8, 5);
      const [rbx, rby, rbz] = wp3(sgn * 0.92, 0.34, 0.0);
      addBox(targetG, 'solid', rbx, rby, rbz, 0.18, 0.06, 1.56, chromeCol, { rotY });
      // Freestanding round chrome-rimmed warm halogen headlamp pods!
      const [podX, podY, podZ] = wp3(sgn * 0.68, 0.82, halfLen - 0.22);
      addEllipsoid(targetG, 'solid', podX, podY, podZ, 0.15, 0.15, 0.22, rotY, chromeCol, 0, 8, 5);
      const [hlX, hlY, hlZ] = wp3(sgn * 0.68, 0.82, halfLen - 0.04);
      addEllipsoid(targetG, 'solid', hlX, hlY, hlZ, 0.125, 0.125, 0.06, rotY, [1.0, 0.92, 0.68], parked ? 0.62 : 1.0, 8, 5);
    }
    // Tall vertical chrome waterfall radiator grille + polished bullnose chrome hood ornament + heavy chrome front bumper!
    for (let gi = -2; gi <= 2; gi++) {
      const [gx, gy, gz] = wp3(gi * 0.11, 0.72, halfLen + 0.01);
      addBox(targetG, 'solid', gx, gy, gz, 0.045, 0.50, 0.08, chromeCol, { rotY });
    }
    const [hox, hoy, hoz] = wp3(0, 1.02, halfLen - 0.10);
    addEllipsoid(targetG, 'solid', hox, hoy, hoz, 0.05, 0.05, 0.22, rotY, chromeCol, 0.15, 6, 4);
    const [nbx, nby, nbz] = wp3(0, 0.42, halfLen + 0.08);
    addBox(targetG, 'solid', nbx, nby, nbz, 1.92, 0.14, 0.14, chromeCol, { rotY });
    // Flush Classic Whitewall Rings + Chrome Hubcaps centered cleanly on the outer face of each wheel (wheelZ=1.38, wheelR=0.34)!
    for (const sgn of [-1, 1]) {
      const wwSide = sgn * (wBody * 0.48 + 0.122);
      const hcSide = sgn * (wBody * 0.48 + 0.132);
      for (const wz of [-1.38, 1.38]) {
        const [wwx, wwy, wwz] = wp3(wwSide, 0.34, wz);
        const [hcx, hcy, hcz] = wp3(hcSide, 0.34, wz);
        addEllipsoid(targetG, 'solid', wwx, wwy, wwz, 0.018, 0.24, 0.24, rotY, [0.92, 0.90, 0.84], 0, 10, 5);
        addEllipsoid(targetG, 'solid', hcx, hcy, hcz, 0.022, 0.135, 0.135, rotY, chromeCol, 0.08, 8, 4);
      }
    }
  }

  // Sculpted Front Chrome Grille, Lower Air Dam, Dual Curved Headlamps, Red Taillights, Exhaust & NYC Plate!
  const [grx, gry, grz] = wp3(0, 0.66, halfLen - 0.02);
  const [g1x, g1y, g1z] = wp3(0, 0.70, halfLen + 0.03);
  const [g2x, g2y, g2z] = wp3(0, 0.62, halfLen + 0.03);
  addEllipsoid(targetG, 'solid', grx, gry, grz, 0.44, 0.15, 0.10, rotY, [0.16, 0.18, 0.21], 0, 8, 4);
  addBox(targetG, 'solid', g1x, g1y, g1z, 0.74, 0.04, 0.06, chromeCol, { rotY });
  addBox(targetG, 'solid', g2x, g2y, g2z, 0.68, 0.04, 0.06, chromeCol, { rotY });
  // NYC Gold License Plates (front & rear) + twin chrome exhaust tips
  const [fpx, fpy, fpz] = wp3(0, 0.44, halfLen + 0.02);
  const [rpx, rpy, rpz] = wp3(0, 0.56, -halfLen - 0.01);
  addBox(targetG, 'solid', fpx, fpy, fpz, 0.34, 0.15, 0.04, plateCol, { rotY });
  addBox(targetG, 'solid', rpx, rpy, rpz, 0.34, 0.15, 0.04, plateCol, { rotY });
  for (const sgn of [-1, 1]) {
    // Curved glowing headlamps + amber corner marker
    const [hx, hy, hz] = wp3(sgn * 0.66, 0.72, halfLen - 0.08);
    addEllipsoid(targetG, 'solid', hx, hy, hz, 0.21, 0.095, 0.12, rotY, [1.0, 0.97, 0.88], lightEm, 7, 4);
    // Sculpted rear LED tail-light bar (brightens on braking/drift!)
    const [tlx, tly, tlz] = wp3(sgn * 0.66, 0.76, -halfLen + 0.04);
    addEllipsoid(targetG, 'solid', tlx, tly, tlz, 0.23, 0.095, 0.10, rotY, opts.braking ? [1.0, 0.06, 0.04] : [1.0, 0.14, 0.10], brakeEm, 7, 4);
    // Chrome twin exhaust tips
    addLimbSegment(targetG, 'solid', wp3(sgn * 0.56, 0.34, -halfLen + 0.12), wp3(sgn * 0.56, 0.34, -halfLen - 0.06), 0.045, 0.045, 6, chromeCol);
  }
  // 4 True Round 3D Cylindrical Wheels + Alloy Rims + Wheel Arches!
  const wheelR = isSuv ? 0.39 : 0.34;
  const wheelZ = isSuv ? 1.48 : 1.38;
  for (const wx of [-(wBody * 0.48), wBody * 0.48]) {
    for (const wz of [-wheelZ, wheelZ]) addRoundWheel(wx, wz, wheelR, 0.24, 10);
  }
}

// =========================================================================
// Step 95: SCULPTED CENTRAL PARK WOODEN ROWBOAT (Animated Dipping Oars!)
// & CENTRAL PARK HORSE-DRAWN VICTORIA CARRIAGE!
// =========================================================================
function drawSculptedRowboat(targetG, vx, vy, vz, rotY, opts = {}) {
  const ca = Math.cos(rotY), sa = Math.sin(rotY);
  const spd = Math.abs(opts.speed || 0);
  const t = opts.timeSec || 0;
  const bob = Math.sin(t * 2.2 + vx * 0.2) * 0.035;
  const pitch = (opts.pitchTilt || 0) + Math.sin(t * 1.9) * 0.015;
  const roll  = (opts.rollTilt  || 0) + Math.cos(t * 1.7) * 0.015;
  const wp3 = (lx, ly, lz) => {
    const yT = ly + bob + lx * roll + lz * pitch;
    return [vx + lx * ca + lz * sa, vy + yT, vz - lx * sa + lz * ca];
  };
  const hullGreen = [0.11, 0.30, 0.19], cedar = [0.56, 0.35, 0.18], cedarDark = [0.38, 0.22, 0.11], brass = [0.84, 0.68, 0.28];
  // Curved tapered clinker-built wooden rowboat hull (forest green outside, warm cedar gunwales & interior floorboards)
  const [hx, hy, hz] = wp3(0, 0.18, 0);
  addEllipsoid(targetG, 'solid', hx, hy, hz, 0.92, 0.38, 2.28, rotY, hullGreen, 0, 12, 5);
  const [ix, iy, iz] = wp3(0, 0.26, 0);
  addEllipsoid(targetG, 'solid', ix, iy, iz, 0.78, 0.24, 1.96, rotY, cedarDark, 0, 10, 4);
  // Swept cedar gunwale rails & curved bow/stern stems
  for (const sgn of [-1, 1]) {
    addLimbSegment(targetG, 'solid', wp3(sgn * 0.84, 0.42, -1.45), wp3(sgn * 0.84, 0.42, 1.45), 0.045, 0.045, 6, cedar);
    addLimbSegment(targetG, 'solid', wp3(sgn * 0.84, 0.42,  1.45), wp3(0, 0.56, 2.28), 0.045, 0.038, 6, cedar);
    addLimbSegment(targetG, 'solid', wp3(sgn * 0.84, 0.42, -1.45), wp3(0, 0.50, -2.20), 0.045, 0.038, 6, cedar);
    // Brass oarlock pin on gunwale
    const [ox, oy, oz] = wp3(sgn * 0.84, 0.50, 0.10);
    addCylinder(targetG, 'solid', ox, oy, oz, 0.025, 0.025, 0.12, 5, brass);
  }
  // 3 Oak thwart bench seats + bow mooring ring
  for (const sz of [-1.25, 0.0, 1.18]) {
    const [sx, sy, szw] = wp3(0, 0.36, sz);
    addBox(targetG, 'solid', sx, sy, szw, sz === 0 ? 1.42 : 1.04, 0.06, 0.34, cedar, { rotY });
  }
  // Animated Twin Wooden Oars (sweeping & dipping smoothly when rowing!)
  const strokePhase = spd > 0.3 ? (t * (3.2 + spd * 0.35)) : (t * 0.4);
  const sweep = spd > 0.3 ? Math.sin(strokePhase) * 0.55 : 0.0;
  const dip   = spd > 0.3 ? (Math.cos(strokePhase) * 0.22 - 0.10) : 0.16;
  for (const sgn of [-1, 1]) {
    const grip = wp3(sgn * 0.22, 0.54 - dip * 0.4, 0.12 - sweep * 0.35);
    const tip  = wp3(sgn * 1.95, 0.26 + dip,       0.06 + sweep * 1.05);
    addLimbSegment(targetG, 'solid', grip, tip, 0.024, 0.028, 6, cedar);
    // Flat varnished oar blade at outer tip
    addEllipsoid(targetG, 'solid', tip[0], tip[1], tip[2], 0.26, 0.04, 0.10, rotY + sgn * sweep * 0.4, [0.76, 0.56, 0.30], 0, 6, 4);
  }
  // Seated rower silhouette when occupied in 3rd-person chase view
  if (opts.occupied) {
    const [px, py, pz] = wp3(0, 0.84, -0.04);
    addBox(targetG, 'solid', px, py, pz, 0.42, 0.56, 0.26, opts.pilotJacket || [0.16, 0.26, 0.36], { rotY });
    const [hdx, hdy, hdz] = wp3(0, 1.24, -0.04);
    addEllipsoid(targetG, 'solid', hdx, hdy, hdz, 0.14, 0.16, 0.15, rotY, [0.80, 0.64, 0.52], 0, 7, 5);
  }
}

function drawCentralParkCarriage(targetG, cx, cy, cz, yaw, timeSec) {
  const ca = Math.cos(yaw), sa = Math.sin(yaw);
  const wp = (lx, ly, lz) => [cx + lx * ca + lz * sa, cy + ly, cz - lx * sa + lz * ca];
  const carGreen = [0.09, 0.22, 0.14], velvet = [0.58, 0.11, 0.14], brass = [0.88, 0.72, 0.28];
  const horseCoat = [0.42, 0.21, 0.11], maneCol = [0.12, 0.08, 0.06], darkLth = [0.10, 0.10, 0.12];

  // 1. Open Lacquered Victoria Carriage Body + Tufted Crimson Bench + Folded Black Hood + Brass Lanterns!
  addBox(targetG, 'solid', ...wp(0, 0.82, -1.15), 1.56, 0.34, 2.25, carGreen, { rotY: yaw }); // Carriage floor & lower tub
  addBox(targetG, 'solid', ...wp(0, 1.18, -1.78), 1.52, 0.62, 0.86, carGreen, { rotY: yaw }); // Rear passenger seat tub
  addBox(targetG, 'solid', ...wp(0, 1.28, -1.72), 1.38, 0.34, 0.68, velvet,   { rotY: yaw }); // Crimson velvet passenger bench
  addBox(targetG, 'solid', ...wp(0, 1.66, -2.18), 1.56, 0.48, 0.42, darkLth,  { rotY: yaw }); // Folded black leather canopy hood
  addBox(targetG, 'solid', ...wp(0, 1.38, -0.18), 1.36, 0.42, 0.56, carGreen, { rotY: yaw }); // Elevated coachman box seat
  // Twin glowing warm brass carriage side lanterns
  for (const sgn of [-0.84, 0.84]) {
    addBox(targetG, 'solid', ...wp(sgn, 1.44, -0.15), 0.12, 0.22, 0.12, brass, { rotY: yaw });
    addEllipsoid(targetG, 'solid', ...wp(sgn, 1.44, -0.15), 0.085, 0.095, 0.085, yaw, [1.0, 0.90, 0.58], 1.0, 6, 4);
  }
  // Coachman in dark coat & classic Central Park top hat!
  addBox(targetG, 'solid', ...wp(0, 1.84, -0.18), 0.42, 0.54, 0.28, [0.12, 0.14, 0.18], { rotY: yaw });
  addEllipsoid(targetG, 'solid', ...wp(0, 2.22, -0.18), 0.13, 0.15, 0.14, yaw, [0.80, 0.64, 0.52], 0, 7, 4);
  addCylinder(targetG, 'solid', ...wp(0, 2.40, -0.18), 0.13, 0.12, 0.22, 8, darkLth); // Top hat crown
  addCylinder(targetG, 'solid', ...wp(0, 2.30, -0.18), 0.22, 0.22, 0.03, 8, darkLth); // Top hat brim
  // 4 Spoked Brass-Rimmed Carriage Wheels (larger rear wheels, smaller steerable front wheels)
  for (const [wz, r] of [[-1.75, 0.58], [-0.25, 0.44]]) {
    for (const sgn of [-0.86, 0.86]) {
      addLimbSegment(targetG, 'solid', wp(sgn - 0.04, r, wz), wp(sgn + 0.04, r, wz), r, r, 10, darkLth);
      addLimbSegment(targetG, 'solid', wp(sgn - 0.05, r, wz), wp(sgn + 0.05, r, wz), r * 0.72, r * 0.72, 8, brass);
    }
  }
  // Twin Wooden Harness Shafts linking Carriage to Horse
  for (const sgn of [-0.44, 0.44]) {
    addLimbSegment(targetG, 'solid', wp(sgn, 0.92, -0.10), wp(sgn * 0.86, 1.18, 2.35), 0.035, 0.03, 5, [0.28, 0.18, 0.10]);
  }

  // 2. Sculpted Trotting Chestnut Carriage Horse (Animated 4-Leg Trot Cycle + Head Bob + Flowing Tail!)
  const trot = timeSec * 5.8;
  const bob = Math.abs(Math.sin(trot)) * 0.05;
  addEllipsoid(targetG, 'solid', ...wp(0, 1.32 + bob, 1.95), 0.40, 0.42, 0.96, yaw, horseCoat, 0, 10, 5); // Horse barrel torso
  addLimbSegment(targetG, 'solid', wp(0, 1.46 + bob, 2.65), wp(0, 1.98 + bob * 1.4, 3.16), 0.22, 0.15, 7, horseCoat); // Arched neck
  addLimbSegment(targetG, 'solid', wp(0, 1.62 + bob, 2.62), wp(0, 2.08 + bob * 1.4, 3.06), 0.07, 0.05, 5, maneCol);   // Flowing dark mane
  addLimbSegment(targetG, 'solid', wp(0, 2.02 + bob * 1.4, 3.12), wp(0, 1.84 + bob * 1.4, 3.58), 0.14, 0.085, 7, horseCoat); // Sculpted equine muzzle
  for (const sgn of [-0.08, 0.08]) addEllipsoid(targetG, 'solid', ...wp(sgn, 2.18 + bob * 1.4, 3.14), 0.035, 0.09, 0.04, yaw, horseCoat, 0, 5, 4); // Ears
  addLimbSegment(targetG, 'solid', wp(0, 1.42 + bob, 1.06), wp(Math.sin(trot * 0.5) * 0.08, 0.72, 0.82), 0.075, 0.04, 6, maneCol); // Swishing tail
  // 4 Animated Trotting Legs (diagonal pair trot gait!)
  for (const [lx, lz, ph] of [[-0.22, 2.52, 0], [0.22, 2.52, Math.PI], [-0.22, 1.32, Math.PI], [0.22, 1.32, 0]]) {
    const sw = Math.sin(trot + ph) * 0.34;
    const lift = Math.max(0, Math.cos(trot + ph)) * 0.14;
    const knee = wp(lx, 0.62 + lift, lz + sw * 0.55);
    const hoof = wp(lx, 0.06 + lift, lz + sw);
    addLimbSegment(targetG, 'solid', wp(lx, 1.15 + bob, lz), knee, 0.085, 0.055, 6, horseCoat);
    addLimbSegment(targetG, 'solid', knee, hoof, 0.052, 0.045, 6, horseCoat);
    addCylinder(targetG, 'solid', hoof[0], hoof[1], hoof[2], 0.055, 0.062, 0.09, 6, darkLth); // Hoof
  }
}

// =========================================================================
// Step 64: HIGH-DETAIL 3D SCULPTED RUST HARBOR RHIB SPEEDBOAT (Tactical Rigid-Hulled Inflatable Boat!)
// =========================================================================
function drawSculptedRHIB(targetG, x, y, z, rotY, opts = {}) {
  const ca = Math.cos(rotY), sa = Math.sin(rotY);
  const pitch = opts.pitchTilt || 0;
  const roll = opts.rollTilt || 0;
  const wp3 = (lx, ly, lz) => {
    const py = ly + lz * Math.sin(pitch) - lx * Math.sin(roll);
    return [x + lx * ca + lz * sa, y + py, z - lx * sa + lz * ca];
  };
  const hullNavy  = [0.11, 0.16, 0.24];
  const hullWhite = [0.88, 0.91, 0.94];
  const tubeDark  = [0.18, 0.20, 0.23];
  const tubeBand  = [0.10, 0.12, 0.15];
  const deckGray  = [0.34, 0.38, 0.43];
  const deckTread = [0.24, 0.28, 0.33];
  const rescueOrg = [0.94, 0.34, 0.12];
  const accent    = [0.00, 0.94, 1.00];
  const chrome    = [0.80, 0.84, 0.88];
  const cowlDark  = [0.13, 0.15, 0.19];
  const spd = Math.abs(opts.speed || 0);
  const tSec = opts.timeSec || 0;

  // 1. Deep-V Fiberglass Hull, Crisp White Waterline Chine & Recessed Non-Skid Deck
  const [hx, hy, hz] = wp3(0, 0.30, -0.20);
  addBox(targetG, 'solid', hx, hy, hz, 2.28, 0.62, 6.20, hullNavy, { rotY });
  const [wlx, wly, wlz] = wp3(0, 0.56, -0.20);
  addBox(targetG, 'solid', wlx, wly, wlz, 2.36, 0.10, 6.10, hullWhite, { rotY });
  const [dx, dy, dz] = wp3(0, 0.72, -0.20);
  addBox(targetG, 'solid', dx, dy, dz, 2.12, 0.14, 5.85, deckGray, { rotY });
  const [tx, ty, tz] = wp3(0, 0.80, -0.35);
  addBox(targetG, 'solid', tx, ty, tz, 1.72, 0.04, 4.90, deckTread, { rotY });
  // Sculpted Bow Locker & Tapered Deep-V Bow Stem
  const [bnx, bny, bnz] = wp3(0, 0.52, 3.35);
  addEllipsoid(targetG, 'solid', bnx, bny, bnz, 1.08, 0.54, 1.38, rotY, hullNavy, 0, 10, 5);
  const [blx, bly, blz] = wp3(0, 0.96, 2.35);
  addBox(targetG, 'solid', blx, bly, blz, 1.48, 0.36, 1.35, hullWhite, { rotY });

  // 2. Sculpted Multi-Section Hypalon Inflatable Pontoons + Conical End-Caps + Rescue Rub-Strake & Safety Grab-Lines!
  for (const sgn of [-1, 1]) {
    // Stern conical end-cap -> main aft/mid pontoon -> upward-swept bow collar
    const stTip = wp3(sgn * 1.24, 0.86, -3.55);
    const stBase = wp3(sgn * 1.24, 0.86, -3.05);
    const midFwd = wp3(sgn * 1.20, 0.94, 1.85);
    const bowTip = wp3(sgn * 0.44, 1.08, 3.68);
    addLimbSegment(targetG, 'solid', stTip, stBase, 0.12, 0.41, 10, tubeBand);
    addLimbSegment(targetG, 'solid', stBase, midFwd, 0.41, 0.39, 12, tubeDark);
    addLimbSegment(targetG, 'solid', midFwd, bowTip, 0.39, 0.34, 10, tubeDark);
    // Double Rub-Strake Bumper Bands (black fender + vibrant marine rescue orange stripe!)
    addLimbSegment(targetG, 'solid', wp3(sgn * 1.60, 0.86, -2.90), wp3(sgn * 1.56, 0.94, 1.80), 0.085, 0.085, 6, tubeBand);
    addLimbSegment(targetG, 'solid', wp3(sgn * 1.63, 0.90, -2.75), wp3(sgn * 1.58, 0.98, 1.72), 0.045, 0.045, 5, rescueOrg, 0.35);
    // White Nylon Marine Grab-Lines & Stainless D-Ring Patches along top of pontoons
    addLimbSegment(targetG, 'solid', wp3(sgn * 1.22, 1.28, -2.40), wp3(sgn * 1.18, 1.35, 1.65), 0.024, 0.024, 5, hullWhite);
    for (const gz of [-2.35, -1.05, 0.25, 1.55]) {
      const [px, py, pz] = wp3(sgn * 1.20, 1.26, gz);
      addBox(targetG, 'solid', px, py, pz, 0.14, 0.05, 0.18, tubeBand, { rotY });
    }
    // Reinforced Bow Fender Patch
    const [fpX, fpY, fpZ] = wp3(sgn * 0.92, 1.02, 2.82);
    addEllipsoid(targetG, 'solid', fpX, fpY, fpZ, 0.24, 0.22, 0.42, rotY, rescueOrg, 0.22, 6, 4);
  }
  const [btx, bty, btz] = wp3(0, 1.10, 3.88);
  addEllipsoid(targetG, 'solid', btx, bty, btz, 0.62, 0.34, 0.48, rotY, tubeDark, 0, 10, 5);
  const [bbx, bby, bbz] = wp3(0, 1.12, 4.24);
  addBox(targetG, 'solid', bbx, bby, bbz, 0.54, 0.18, 0.14, rescueOrg, { rotY, emissive: 0.25 });

  // 3. Sculpted Center Helm Console, Raked Acrylic Windshield, Dual Glowing Chartplotters, Bolster Seats & Optional Seated Pilot!
  const [cx, cy, cz] = wp3(0, 1.28, 0.48);
  addBox(targetG, 'solid', cx, cy, cz, 1.12, 0.96, 0.96, hullWhite, { rotY });
  const [cbx, cby, cbz] = wp3(0, 1.78, 0.54);
  addBox(targetG, 'solid', cbx, cby, cbz, 1.16, 0.12, 0.86, [0.14, 0.18, 0.23], { rotY }); // Dark anti-glare dash brow
  // Sloped Dark-Tinted Windshield + Stainless Grab-Rail Frame
  const [wsx, wsy, wsz] = wp3(0, 2.10, 0.72);
  addBox(targetG, 'solid', wsx, wsy, wsz, 1.06, 0.54, 0.08, [0.08, 0.22, 0.32], { rotY, emissive: 0.32 });
  for (const sgn of [-0.55, 0.55]) {
    addLimbSegment(targetG, 'solid', wp3(sgn, 1.78, 0.84), wp3(sgn, 2.38, 0.62), 0.028, 0.028, 6, chrome);
  }
  addLimbSegment(targetG, 'solid', wp3(-0.55, 2.38, 0.62), wp3(0.55, 2.38, 0.62), 0.028, 0.028, 6, chrome);
  // Dual Glowing Cyan Marine Radar / Chartplotter MFDs (crisp from 3RD stern view!) + Helm Wheel & Red Throttle
  const [g1x, g1y, g1z] = wp3( 0.24, 1.62, -0.02);
  const [g2x, g2y, g2z] = wp3(-0.24, 1.62, -0.02);
  addBox(targetG, 'solid', g1x, g1y, g1z, 0.40, 0.24, 0.06, accent, { rotY, emissive: 0.94 });
  addBox(targetG, 'solid', g2x, g2y, g2z, 0.36, 0.22, 0.06, [0.12, 0.92, 0.58], { rotY, emissive: 0.88 });
  const [whx, why, whz] = wp3(-0.22, 1.44, -0.14);
  addEllipsoid(targetG, 'solid', whx, why, whz, 0.16, 0.16, 0.04, rotY, chrome, 0, 8, 4);
  addLimbSegment(targetG, 'solid', wp3(0.38, 1.42, -0.06), wp3(0.42, 1.62, -0.02), 0.022, 0.026, 5, rescueOrg);

  // Twin Cushioned Marine Leaning-Bolster Seats + Stainless Backrest Bar + Compact Stowed LGF Jerrycan
  const [bsx, bsy, bsz] = wp3(0, 1.12, -0.92);
  addBox(targetG, 'solid', bsx, bsy, bsz, 1.14, 0.64, 0.54, hullWhite, { rotY });
  const [bcx, bcy, bcz] = wp3(0, 1.50, -0.92);
  addBox(targetG, 'solid', bcx, bcy, bcz, 1.16, 0.18, 0.56, [0.12, 0.16, 0.24], { rotY });
  addLimbSegment(targetG, 'solid', wp3(-0.56, 1.48, -1.16), wp3(-0.56, 1.88, -1.24), 0.028, 0.028, 5, chrome);
  addLimbSegment(targetG, 'solid', wp3( 0.56, 1.48, -1.16), wp3( 0.56, 1.88, -1.24), 0.028, 0.028, 5, chrome);
  addLimbSegment(targetG, 'solid', wp3(-0.56, 1.88, -1.24), wp3( 0.56, 1.88, -1.24), 0.042, 0.042, 6, [0.12, 0.16, 0.24]);
  // Compact Low-Grade Fuel Marine Tank strapped securely on Port Aft Deck
  const [fx, fy, fz] = wp3(0.76, 0.98, -1.85);
  addBox(targetG, 'solid', fx, fy, fz, 0.30, 0.38, 0.44, [0.84, 0.16, 0.12], { rotY });
  addCylinder(targetG, 'solid', fx, fy + 0.22, fz, 0.05, 0.06, 0.08, 6, chrome);

  // Seated Survivor Pilot visible at the helm in 3RD CHASE view!
  if (opts.occupied) {
    const pCol = opts.pilotJacket || [0.18, 0.24, 0.22];
    const [ptx, pty, ptz] = wp3(-0.18, 1.92, -0.78);
    addEllipsoid(targetG, 'solid', ptx, pty, ptz, 0.22, 0.28, 0.16, rotY, pCol, 0, 8, 5);
    const [phx, phy, phz] = wp3(-0.18, 2.34, -0.76);
    addEllipsoid(targetG, 'solid', phx, phy, phz, 0.14, 0.16, 0.14, rotY, [0.22, 0.26, 0.24], 0, 8, 5);
    addLimbSegment(targetG, 'solid', wp3(-0.36, 2.02, -0.76), wp3(-0.34, 1.48, -0.16), 0.06, 0.048, 6, pCol);
    addLimbSegment(targetG, 'solid', wp3( 0.00, 2.02, -0.76), wp3(-0.08, 1.48, -0.16), 0.06, 0.048, 6, pCol);
  }

  // 4. Swept-Back Brushed-Aluminum Marine Radar Arch, Spinning Radar Dome, Twin VHF Antennas & Rescue Lifebuoy!
  for (const sgn of [-1, 1]) {
    addLimbSegment(targetG, 'solid', wp3(sgn * 1.06, 1.08, -2.05), wp3(sgn * 0.84, 2.72, -2.52), 0.055, 0.048, 7, chrome);
    addLimbSegment(targetG, 'solid', wp3(sgn * 1.06, 1.08, -2.52), wp3(sgn * 0.86, 2.24, -2.58), 0.040, 0.036, 6, chrome); // Rear A-frame brace
    // Sleek Port (Red) & Starboard (Green) Marine Navigation Light Housings
    const [nhx, nhy, nhz] = wp3(sgn * 0.92, 2.72, -2.52);
    addBox(targetG, 'solid', nhx, nhy, nhz, 0.16, 0.12, 0.18, cowlDark, { rotY });
    const [nx, ny, nz] = wp3(sgn * 0.96, 2.74, -2.44);
    addEllipsoid(targetG, 'solid', nx, ny, nz, 0.065, 0.065, 0.065, 0, sgn > 0 ? [1.0, 0.18, 0.14] : [0.14, 0.98, 0.44], 1.0, 6, 4);
    // Slender White Fiberglass VHF Marine Whip Antennas sweeping aft!
    addLimbSegment(targetG, 'solid', wp3(sgn * 0.72, 2.74, -2.52), wp3(sgn * 0.92, 3.85, -2.95), 0.016, 0.008, 4, hullWhite);
  }
  addLimbSegment(targetG, 'solid', wp3(-0.86, 2.72, -2.52), wp3(0.86, 2.72, -2.52), 0.052, 0.052, 7, chrome);
  addLimbSegment(targetG, 'solid', wp3(-0.89, 2.50, -2.52), wp3(0.89, 2.50, -2.52), 0.032, 0.032, 6, chrome);
  // White Marine Radar Dome Pedestal + Spinning Radar Scanner Bar + Masthead Beacon
  const [rdx, rdy, rdz] = wp3(0, 2.86, -2.52);
  addCylinder(targetG, 'solid', rdx, rdy, rdz, 0.28, 0.30, 0.20, 10, hullWhite);
  addBox(targetG, 'solid', rdx, rdy + 0.15, rdz, 0.78, 0.08, 0.12, hullWhite, { rotY: rotY + tSec * 3.8 });
  addCylinder(targetG, 'solid', rdx, rdy + 0.34, rdz, 0.03, 0.04, 0.32, 6, chrome);
  addEllipsoid(targetG, 'solid', rdx, rdy + 0.52, rdz, 0.08, 0.08, 0.08, 0, [1.0, 0.96, 0.78], 1.0, 6, 4);
  // Bright Orange-White Marine Rescue Lifebuoy Ring strapped on Starboard Arch!
  const [lbx, lby, lbz] = wp3(-0.98, 1.88, -2.26);
  addEllipsoid(targetG, 'solid', lbx, lby, lbz, 0.10, 0.30, 0.30, rotY, rescueOrg, 0.25, 8, 5);
  addEllipsoid(targetG, 'solid', lbx, lby, lbz, 0.11, 0.14, 0.14, rotY, hullWhite, 0.15, 6, 4);

  // 5. Twin Sculpted 250HP Aerodynamic Marine Outboard Motors (Contoured Hoods, Cyan Trim Stripes & Skegs!)
  for (const sgn of [-0.54, 0.54]) {
    const [mx, my, mz] = wp3(sgn, 1.06, -3.44);
    addBox(targetG, 'solid', mx, my, mz, 0.38, 0.58, 0.54, cowlDark, { rotY });
    addEllipsoid(targetG, 'solid', mx, my + 0.30, mz + 0.02, 0.20, 0.18, 0.30, rotY, cowlDark, 0, 8, 5); // Sculpted aero hood
    addBox(targetG, 'solid', mx, my + 0.12, mz - 0.26, 0.32, 0.10, 0.06, accent, { rotY, emissive: 0.72 }); // 250HP cyan stripe
    addBox(targetG, 'solid', mx, my - 0.06, mz - 0.26, 0.30, 0.06, 0.05, chrome, { rotY });
    addLimbSegment(targetG, 'solid', wp3(sgn, 0.76, -3.44), wp3(sgn, 0.06, -3.52), 0.12, 0.07, 6, [0.22, 0.25, 0.30]); // Lower unit leg
    addBox(targetG, 'solid', mx, my - 0.82, mz - 0.08, 0.26, 0.05, 0.36, chrome, { rotY }); // Cavitation plate
    const [ppx, ppy, ppz] = wp3(sgn, 0.14, -3.70);
    addEllipsoid(targetG, 'solid', ppx, ppy, ppz, 0.09, 0.09, 0.14, rotY, chrome, 0, 6, 4); // Prop hub
  }

  // 6. Dynamic Multi-Ribbon Planing V-Wake & Central Prop Wash Roostertail!
  if (spd > 1.2) {
    const wLen = Math.min(11.5, 2.2 + spd * 0.42);
    const pulse = 0.85 + Math.sin(tSec * 14.0) * 0.15;
    for (const sgn of [-0.92, 0.92]) {
      addLimbSegment(targetG, 'solid', wp3(sgn, 0.08, -3.55), wp3(sgn * (1.85 + spd * 0.04), 0.04, -3.55 - wLen), 0.18, 0.54 * pulse, 5, [0.90, 0.97, 1.0], 0.58);
      addLimbSegment(targetG, 'solid', wp3(sgn * 0.55, 0.09, -3.65), wp3(sgn * 0.95, 0.04, -3.65 - wLen * 0.72), 0.12, 0.32 * pulse, 5, [0.80, 0.93, 0.99], 0.48);
    }
    addLimbSegment(targetG, 'solid', wp3(0, 0.14, -3.68), wp3(0, 0.05, -3.68 - wLen * 0.55), 0.16 * pulse, 0.36, 5, [0.95, 0.99, 1.0], 0.65);
  }
}

// =========================================================================
// 3D SCULPTED RUST MINICOPTER (Open Scrap-Metal Gyrocopter + Spinning Rotors!)
// =========================================================================
function drawSculptedMinicopter(targetG, x, y, z, rotY, opts = {}) {
  const ca = Math.cos(rotY), sa = Math.sin(rotY);
  const pitch = opts.pitchTilt || 0;
  const roll  = opts.rollTilt || 0;
  const wp3 = (lx, ly, lz) => {
    const py = ly + lz * Math.sin(pitch) - lx * Math.sin(roll);
    return [x + lx * ca + lz * sa, y + py, z - lx * sa + lz * ca];
  };
  const rustMetal = [0.42, 0.32, 0.24];
  const darkSteel = [0.16, 0.18, 0.21];
  const seatCol   = [0.24, 0.18, 0.14];
  const accent    = [0.98, 0.74, 0.18];
  const rotorAng  = opts.rotorAngle || 0;
  const spinning  = !!opts.spinning;

  // 1. Twin Tubular Steel Landing Skids & Cross-Struts
  for (const sgn of [-0.92, 0.92]) {
    addLimbSegment(targetG, 'solid', wp3(sgn, 0.10, -1.75), wp3(sgn, 0.10, 1.85), 0.06, 0.06, 6, darkSteel);
    addLimbSegment(targetG, 'solid', wp3(sgn, 0.10, 1.85),  wp3(sgn, 0.32, 2.25), 0.055, 0.05, 5, darkSteel);
    addLimbSegment(targetG, 'solid', wp3(sgn, 0.10, -0.75), wp3(sgn * 0.55, 0.68, -0.60), 0.05, 0.05, 5, rustMetal);
    addLimbSegment(targetG, 'solid', wp3(sgn, 0.10,  0.85), wp3(sgn * 0.55, 0.68,  0.70), 0.05, 0.05, 5, rustMetal);
  }

  // 2. Open Scrap-Metal Chassis Floor, Bucket Seats, Nose Cone & Spotlight
  const [flx, fly, flz] = wp3(0, 0.68, 0.25);
  addBox(targetG, 'solid', flx, fly, flz, 1.15, 0.16, 2.65, rustMetal, { rotY });
  // Front Nose Fairing + Glowing LED Landing Searchlight
  const [nx, ny, nz] = wp3(0, 0.88, 1.72);
  addEllipsoid(targetG, 'solid', nx, ny, nz, 0.48, 0.32, 0.68, rotY, [0.58, 0.24, 0.16], 0, 8, 5);
  const [lx, ly, lz] = wp3(0, 0.82, 2.34);
  addEllipsoid(targetG, 'solid', lx, ly, lz, 0.14, 0.14, 0.10, rotY, [1.0, 0.96, 0.82], spinning ? 1.0 : 0.35, 6, 4);
  // Pilot & Front Passenger Bucket Seats
  for (const sz of [-0.35, 0.62]) {
    const [sx, sy, szW] = wp3(0, 0.92, sz);
    addBox(targetG, 'solid', sx, sy, szW, 0.56, 0.14, 0.48, seatCol, { rotY });
    const [sbx, sby, sbz] = wp3(0, 1.28, sz - 0.22);
    addBox(targetG, 'solid', sbx, sby, sbz, 0.52, 0.64, 0.12, seatCol, { rotY });
  }

  // 3. Tubular Open Roll-Cage Frame, Rear Engine Block & Red Low-Grade Fuel Tank!
  for (const sgn of [-0.54, 0.54]) {
    addLimbSegment(targetG, 'solid', wp3(sgn, 0.74, 1.48), wp3(sgn * 0.78, 1.98, 0.15), 0.042, 0.042, 5, darkSteel);
    addLimbSegment(targetG, 'solid', wp3(sgn * 0.78, 1.98, 0.15), wp3(sgn * 0.65, 2.02, -0.95), 0.042, 0.042, 5, darkSteel);
    addLimbSegment(targetG, 'solid', wp3(sgn, 0.74, -0.95), wp3(sgn * 0.65, 2.02, -0.95), 0.045, 0.045, 5, darkSteel);
  }
  addLimbSegment(targetG, 'solid', wp3(-0.42, 1.98, 0.15), wp3(0.42, 1.98, 0.15), 0.04, 0.04, 5, darkSteel);
  // Exposed Rear Engine & Bright Red Low-Grade Fuel Drum
  const [ex, ey, ez] = wp3(0, 1.18, -1.18);
  addBox(targetG, 'solid', ex, ey, ez, 0.78, 0.72, 0.78, [0.22, 0.25, 0.28], { rotY });
  const [ftx, fty, ftz] = wp3(0.48, 1.32, -0.82);
  addCylinder(targetG, 'solid', ftx, fty, ftz, 0.16, 0.16, 0.56, 8, [0.88, 0.18, 0.14], 0.15);

  // 4. Tail Boom, Vertical Fin, Glowing Red Tail Beacon & Spinning Tail Rotor
  addLimbSegment(targetG, 'solid', wp3(0, 1.15, -1.35), wp3(0, 1.28, -4.15), 0.16, 0.09, 7, rustMetal);
  const [tfx, tfy, tfz] = wp3(0, 1.62, -4.05);
  addBox(targetG, 'solid', tfx, tfy, tfz, 0.09, 0.92, 0.68, [0.58, 0.24, 0.16], { rotY });
  const [tbx, tby, tbz] = wp3(0, 2.12, -4.05);
  addEllipsoid(targetG, 'solid', tbx, tby, tbz, 0.09, 0.09, 0.09, 0, [1.0, 0.22, 0.16], 1.0, 6, 4);
  const trC = wp3(0.20, 1.32, -4.08);
  const trA = rotorAng * 2.4;
  addLimbSegment(targetG, 'solid',
    [trC[0], trC[1] + Math.sin(trA) * 0.55, trC[2] + Math.cos(trA) * 0.55 * ca],
    [trC[0], trC[1] - Math.sin(trA) * 0.55, trC[2] - Math.cos(trA) * 0.55 * ca],
    0.04, 0.04, 4, darkSteel
  );

  // 5. Tall Main Rotor Mast & Twin Spinning Main Rotor Blades!
  addLimbSegment(targetG, 'solid', wp3(0, 1.42, -0.88), wp3(0, 2.52, -0.88), 0.10, 0.08, 7, darkSteel);
  const [mhx, mhy, mhz] = wp3(0, 2.56, -0.88);
  addCylinder(targetG, 'solid', mhx, mhy, mhz, 0.22, 0.22, 0.16, 8, accent, 0.25);
  const bladeLen = 6.8;
  addBox(targetG, 'solid', mhx, mhy + 0.06, mhz, bladeLen, 0.055, spinning ? 0.34 : 0.22, [0.12, 0.14, 0.17], { rotY: rotorAng });
  if (spinning) {
    addBox(targetG, 'solid', mhx, mhy + 0.05, mhz, 0.34, 0.045, bladeLen, [0.14, 0.16, 0.20], { rotY: rotorAng + 0.5 });
  }
}

// =========================================================================
// DEFAULT 3D MODEL #3: BLUEPRINT SUBWAY / METRO CAR (Step 118 — CAD Cutaway Spec!)
// Includes: Driver Cabin, Passenger Saloon w/ benches & hanging grab-straps,
// Sliding Pocket Doors + Door Actuators, Rooftop Air Conditioning Units,
// High-Voltage Roof Equipment & Folded/Raised Pantograph Assembly,
// Bogie Wheel Trucks w/ Wheelsets & Suspension Springs, Traction Motors &
// Undercarriage Electrical Bay!
// =========================================================================
function addBlueprintSubwayCar(group, cx, railY, cz, opts = {}) {
  const doorOpen = opts.doorOpen || 0.0;
  const atPlatform = !!opts.atPlatform;
  const cabEnd = opts.cabEnd || 0; // -1 = lead front cab on -X, +1 = rear cab on +X, 0 = middle car
  const withGangway = !!opts.withGangway;
  const pantographRaised = !!opts.pantographRaised;
  const showPantograph = opts.showPantograph !== false;

  const steelCar  = opts.bodyCol || [0.73, 0.77, 0.81];
  const steelRib  = [0.58, 0.62, 0.67];
  const steelDoor = [0.66, 0.70, 0.75];
  const mtaBlue   = opts.stripeCol || [0.04, 0.32, 0.72];
  const rubberBlk = [0.08, 0.09, 0.11];
  const underDark = [0.14, 0.16, 0.19];
  const ceramic   = [0.68, 0.72, 0.76];

  // Vertical anchors relative to top-of-rail (railY = -6.94 in B1 Wall St Station)
  const hullY   = railY + 2.02; // -4.92
  const roofY   = railY + 3.56; // -3.38
  const northZ  = cz - 1.52;    // 8.58 (platform-facing side)

  // 1. Brushed Stainless-Steel Car Shell, Arched 3-Step Roof, Fluting Ribs & MTA Beltline
  addBox(group, 'solid', cx, hullY, cz, 13.2, 2.95, 3.00, steelCar);
  addBox(group, 'solid', cx, roofY, cz, 13.1, 0.18, 2.74, [0.44, 0.48, 0.52]);
  addBox(group, 'solid', cx, roofY + 0.14, cz, 12.8, 0.16, 2.28, [0.34, 0.37, 0.41]);
  addBox(group, 'solid', cx, railY + 3.34, northZ, 13.22, 0.07, 0.06, [0.84, 0.88, 0.92]);
  for (const ryOff of [1.66, 1.52, 1.38]) {
    addBox(group, 'solid', cx, railY + ryOff, northZ, 13.22, 0.055, 0.05, steelRib);
  }
  addBox(group, 'solid', cx, railY + 1.10, northZ - 0.02, 13.24, 0.26, 0.07, mtaBlue);
  addBox(group, 'solid', cx, railY + 0.92, northZ - 0.01, 13.22, 0.06, 0.06, [0.86, 0.90, 0.94]);

  // 2. Rooftop Air Conditioning Units (HVAC Pods w/ Dual Condenser Fan Grilles)
  for (const hx of [-2.4, 2.2]) {
    addBox(group, 'solid', cx + hx, roofY + 0.30, cz, 2.85, 0.22, 1.72, [0.48, 0.52, 0.56]);
    addBox(group, 'solid', cx + hx, roofY + 0.30, cz - 0.87, 2.35, 0.12, 0.04, [0.18, 0.20, 0.24]);
    for (const fx of [-0.65, 0.65]) {
      addCylinder(group, 'solid', cx + hx + fx, roofY + 0.42, cz, 0.42, 0.42, 0.04, 8, [0.22, 0.25, 0.29]);
    }
  }

  // 3. High-Voltage Roof Equipment (Ceramic Insulators + Arrestor Box) & Articulated Pantograph Assembly!
  if (showPantograph) {
    const px = cx + 4.9;
    const py0 = roofY + 0.24;
    // High-voltage roof equipment bay & ceramic standoff insulators
    addBox(group, 'solid', px + 0.85, py0 + 0.10, cz, 0.82, 0.22, 1.18, [0.26, 0.30, 0.35]);
    for (const iz of [-0.46, 0.46]) {
      addCylinder(group, 'solid', px - 0.35, py0 + 0.08, cz + iz, 0.07, 0.09, 0.16, 6, ceramic);
      addCylinder(group, 'solid', px + 0.25, py0 + 0.08, cz + iz, 0.07, 0.09, 0.16, 6, ceramic);
    }
    // Pantograph base frame + folded (in low tunnels) or raised single-arm collector head!
    const pLift = pantographRaised ? 0.82 : 0.22;
    addBox(group, 'solid', px - 0.05, py0 + 0.16, cz, 0.88, 0.06, 1.10, [0.24, 0.27, 0.31]);
    addLimbSegment(group, 'solid', [px - 0.32, py0 + 0.18, cz], [px + 0.36, py0 + 0.18 + pLift * 0.55, cz], 0.032, 0.028, 5, [0.58, 0.62, 0.68]);
    addLimbSegment(group, 'solid', [px + 0.36, py0 + 0.18 + pLift * 0.55, cz], [px - 0.12, py0 + 0.18 + pLift, cz], 0.026, 0.024, 5, [0.68, 0.72, 0.76]);
    addBox(group, 'solid', px - 0.12, py0 + 0.20 + pLift, cz, 0.16, 0.04, 1.48, [0.84, 0.62, 0.24]); // Carbon collector shoe
  }

  // 4. Undercarriage Electrical Bay, Bogie Wheel Trucks, Suspension Springs, Traction Motors & Steel Wheelsets!
  addBox(group, 'solid', cx, railY + 0.60, cz, 4.95, 0.46, 2.28, underDark); // Main undercarriage electrical bay
  for (const bx of [-1.45, 0.0, 1.45]) {
    addBox(group, 'solid', cx + bx, railY + 0.60, cz - 1.15, 1.24, 0.34, 0.04, [0.24, 0.27, 0.32]); // Louvered bay hatches
  }
  for (const bogX of [-3.9, 3.9]) {
    // Bogie wheel truck side-frames + twin helical coil suspension springs + inline Traction Motor cylinder!
    addBox(group, 'solid', cx + bogX, railY + 0.56, cz - 1.34, 2.42, 0.32, 0.18, [0.18, 0.20, 0.23]);
    addBox(group, 'solid', cx + bogX, railY + 0.56, cz + 1.34, 2.42, 0.32, 0.18, [0.18, 0.20, 0.23]);
    for (const spX of [-0.42, 0.42]) {
      addCylinder(group, 'solid', cx + bogX + spX, railY + 0.64, cz - 1.34, 0.11, 0.11, 0.26, 6, [0.34, 0.38, 0.44]); // Suspension coil
    }
    addLimbSegment(group, 'solid', [cx + bogX, railY + 0.46, cz - 0.85], [cx + bogX, railY + 0.46, cz + 0.85], 0.24, 0.24, 7, [0.22, 0.26, 0.32]); // Traction motor
  }
  for (const wx of [-4.6, -3.2, 3.2, 4.6]) {
    addLimbSegment(group, 'solid', [cx + wx, railY + 0.36, cz - 1.35], [cx + wx, railY + 0.36, cz + 1.35], 0.36, 0.36, 8, [0.22, 0.24, 0.28]);
  }

  // 5. Pleated Flexible Rubber Accordion Gangway Connector & Drawbar (between coupled cars)
  if (withGangway) {
    for (const gx of [6.65, 6.90, 7.15]) {
      addBox(group, 'solid', cx + gx, hullY, cz, 0.16, 2.62, 2.18, [0.13, 0.14, 0.16]);
    }
    addBox(group, 'solid', cx + 6.90, hullY, cz, 0.72, 2.52, 2.02, [0.18, 0.19, 0.21]);
    addBox(group, 'solid', cx + 6.90, railY + 0.72, cz, 0.78, 0.24, 0.42, [0.24, 0.26, 0.30]);
  }

  // 6. Passenger Saloon Windows (Longitudinal Seating, Overhead Grab-Rails, Hanging Strap Loops & Warm Lighting!)
  for (const wi of [-5.0, 0.0, 5.0]) {
    addBox(group, 'solid', cx + wi, railY + 2.46, northZ - 0.01, 2.14, 1.08, 0.06, rubberBlk);
    addBox(group, 'solid', cx + wi, railY + 2.46, northZ - 0.046, 1.94, 0.90, 0.02, [0.22, 0.30, 0.38], { emissive: atPlatform ? 0.48 : 0.34 });
    addBox(group, 'solid', cx + wi, railY + 2.83, northZ - 0.058, 1.88, 0.14, 0.015, [1.0, 0.95, 0.80], { emissive: atPlatform ? 0.94 : 0.78 });
    // Overhead stainless grab-rail + 3 hanging passenger strap loops visible inside top of saloon window
    addBox(group, 'solid', cx + wi, railY + 2.71, northZ - 0.062, 1.82, 0.028, 0.015, [0.78, 0.82, 0.88], { emissive: 0.28 });
    for (const hs of [-0.54, 0.0, 0.54]) {
      addBox(group, 'solid', cx + wi + hs, railY + 2.61, northZ - 0.062, 0.045, 0.15, 0.015, [0.72, 0.76, 0.82], { emissive: 0.24 });
    }
    // Longitudinal MTA bright-blue bench seating + vertical brushed-stainless grab poles
    addBox(group, 'solid', cx + wi, railY + 2.12, northZ - 0.058, 1.76, 0.20, 0.015, [0.16, 0.52, 0.88], { emissive: 0.32 });
    for (const gp of [-0.48, 0.48]) {
      addBox(group, 'solid', cx + wi + gp, railY + 2.46, northZ - 0.062, 0.036, 0.86, 0.015, [0.80, 0.84, 0.88], { emissive: 0.24 });
    }
    addBox(group, 'solid', cx + wi - 0.55, railY + 2.60, northZ - 0.066, 0.10, 0.54, 0.010, [0.74, 0.88, 0.98], { emissive: 0.28 });
  }

  // 7. Physically Sliding Double Pocket Doors + Overhead Door Actuators + Amber Open Lamps!
  for (const dx of [-2.5, 2.5]) {
    addBox(group, 'solid', cx + dx, hullY, northZ, 1.72, 2.28, 0.04, rubberBlk);
    addBox(group, 'solid', cx + dx, hullY, northZ - 0.025, 1.54, 2.14, 0.02, [0.90, 0.84, 0.68], { emissive: 0.72 });
    // Overhead pneumatic Door Actuator rail & drive motor box above pocket door header!
    addBox(group, 'solid', cx + dx, railY + 3.10, northZ - 0.03, 1.76, 0.14, 0.09, [0.22, 0.25, 0.30]);
    if (doorOpen > 0.12) {
      addCylinder(group, 'solid', cx + dx, hullY, northZ - 0.04, 0.028, 0.028, 2.10, 6, [0.82, 0.86, 0.90]);
    }
    const slide = doorOpen * 0.66;
    for (const ds of [-1, 1]) {
      const leafX = cx + dx + ds * (0.39 + slide);
      addBox(group, 'solid', leafX, hullY, northZ - 0.05, 0.74, 2.16, 0.07, steelDoor);
      addBox(group, 'solid', leafX - ds * 0.36, hullY, northZ - 0.07, 0.045, 2.16, 0.08, rubberBlk);
      addBox(group, 'solid', leafX, railY + 2.50, northZ - 0.08, 0.48, 0.94, 0.04, rubberBlk);
      addBox(group, 'solid', leafX, railY + 2.50, northZ - 0.09, 0.38, 0.82, 0.03, [0.22, 0.30, 0.38], { emissive: 0.38 });
      addBox(group, 'solid', leafX, railY + 2.86, northZ - 0.095, 0.34, 0.10, 0.02, [1.0, 0.94, 0.78], { emissive: 0.85 });
    }
    addBox(group, 'solid', cx + dx, railY + 3.22, northZ - 0.03, 0.18, 0.09, 0.06, doorOpen > 0.05 ? [1.0, 0.62, 0.10] : [0.22, 0.14, 0.08], { emissive: doorOpen > 0.05 ? 0.98 : 0.05 });
  }

  // 8. Side Electronic Route & Destination LED Matrix ((4) Bullet + Amber Banner)
  addBox(group, 'solid', cx, railY + 3.22, northZ - 0.02, 1.82, 0.30, 0.07, rubberBlk);
  addEllipsoid(group, 'solid', cx - 0.64, railY + 3.22, northZ - 0.06, 0.11, 0.11, 0.03, 0, [0.02, 0.68, 0.28], 0.96, 8, 5);
  addBox(group, 'solid', cx + 0.16, railY + 3.22, northZ - 0.06, 1.18, 0.12, 0.03, [1.0, 0.76, 0.14], { emissive: 0.94 });

  // 9. Sculpted Driver Cabin Front / Rear Mask (Split Windshields, Control Desk Glow, Headlights, Anti-Climber & Coupler!)
  if (cabEnd !== 0) {
    const ex = cx + cabEnd * 6.62;
    const isFront = cabEnd < 0;
    addBox(group, 'solid', ex, railY + 2.16, cz, 0.16, 2.72, 2.94, [0.10, 0.12, 0.15]);
    addBox(group, 'solid', ex + cabEnd * 0.06, railY + 2.60, cz - 0.85, 0.06, 0.96, 0.88, [0.14, 0.22, 0.30], { emissive: 0.26 });
    addBox(group, 'solid', ex + cabEnd * 0.06, railY + 2.60, cz + 0.85, 0.06, 0.96, 0.88, [0.14, 0.22, 0.30], { emissive: 0.26 });
    addBox(group, 'solid', ex + cabEnd * 0.06, railY + 2.54, cz,        0.06, 0.86, 0.56, [0.14, 0.22, 0.30], { emissive: 0.26 });
    // Subtle Driver Cabin Console Telemetry Glow visible behind right operator windshield
    addBox(group, 'solid', ex + cabEnd * 0.04, railY + 2.26, cz - 0.85, 0.03, 0.18, 0.54, [0.12, 0.76, 0.88], { emissive: 0.55 });
    addEllipsoid(group, 'solid', ex + cabEnd * 0.09, railY + 3.28, cz - 0.68, 0.05, 0.20, 0.20, 0, [0.02, 0.78, 0.34], 1.0, 8, 5);
    addBox(group, 'solid', ex + cabEnd * 0.09, railY + 3.28, cz + 0.25, 0.05, 0.22, 1.25, [1.0, 0.76, 0.14], { emissive: 0.94 });
    const lCol = isFront ? [1.0, 0.98, 0.86] : [1.0, 0.16, 0.12];
    addEllipsoid(group, 'solid', ex + cabEnd * 0.10, railY + 1.70, cz - 0.86, 0.08, 0.17, 0.17, 0, lCol, 1.0, 7, 4);
    addEllipsoid(group, 'solid', ex + cabEnd * 0.10, railY + 1.70, cz + 0.86, 0.08, 0.17, 0.17, 0, lCol, 1.0, 7, 4);
    addBox(group, 'solid', ex + cabEnd * 0.12, railY + 1.06, cz, 0.26, 0.26, 2.86, [0.34, 0.37, 0.41]);
    addBox(group, 'solid', ex + cabEnd * 0.34, railY + 0.76, cz, 0.42, 0.24, 0.48, [0.20, 0.22, 0.26]);
  }
}

// =========================================================================
// CANONICAL DEFAULT 3D MODELS INVENTORY REGISTRY (Step 118)
// See docs/DEFAULT_3D_MODELS_INVENTORY.md for full CAD specs & placements!
// =========================================================================
const DEFAULT_3D_MODELS = {
  partnersDesk: {
    id: 'partnersDesk',
    index: 1,
    name: "Executive Double-Pedestal Partner's Desk",
    category: 'Furniture / Executive Office',
    builder: addExecutivePartnersDesk,
    dimensions: { w: 2.56, d: 1.24, h: 0.84 },
    subAssemblies: ['3-Step Overhanging Cornice', '3 Gold-Tooled Leather Inlays', 'Twin Graduated 3-Drawer Pedestals', 'Curved Brass Bail Pulls', 'Fluted Corner Pilasters', 'Stepped Plinth Bases', 'Rear Guest Modesty Facade', 'Knee-Well Pencil Drawer']
  },
  pottedPlant: {
    id: 'pottedPlant',
    index: 2,
    name: 'Universal Botanical Potted Plant',
    category: 'Greenery / Architectural Prop',
    builder: addPottedPlant,
    dimensions: { w: 0.90, d: 0.90, h: 1.65 },
    variants: ['olive', 'fiddle', 'boxwood', 'palm', 'succulent'],
    pots: ['terracotta', 'limestone', 'obsidian', 'aluminum', 'designer', 'ceramic'],
    subAssemblies: ['Grounded Contact Shadow', 'Multi-Tier Sculpted Urn/Pot', 'River-Pebble Soil Bed', 'Fissured Bark Forked Trunk (TEX.treeBark)', 'Crossed Alpha-Cutout Leaf Sprigs (TEX.leafBranch)']
  },
  subwayCar: {
    id: 'subwayCar',
    index: 3,
    name: 'Blueprint Subway / Metro Rail Car (R142A)',
    category: 'Transit / Rolling Stock',
    builder: addBlueprintSubwayCar,
    dimensions: { l: 13.2, w: 3.00, h: 3.92 },
    subAssemblies: ['Driver Cabin & Control Desk', 'Passenger Saloon w/ Benches & Hanging Grab-Straps', 'Sliding Pocket Doors & Door Actuators', 'Rooftop Air Conditioning Units', 'High-Voltage Roof Equipment & Pantograph Assembly', 'Bogie Wheel Trucks w/ Wheelsets & Suspension Coils', 'Inline Traction Motors', 'Undercarriage Electrical Bay', 'Scharfenberg Coupler & Gangway']
  }
};

