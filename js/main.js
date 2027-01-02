// ============================================================================
// MAIN GAME LOOP & BOOTSTRAP (js/main.js)
// - Connects Graphics, World, Movement, and Story modules
// - Binds keyboard shortcuts (G/M Map, T Roadmap, B HQ, E Interact, F EMP, H Heal)
// - Drives requestAnimationFrame render, dynamic 3D entities, HUD & Compass
// ============================================================================

document.addEventListener('keydown', e => {
  const tag = e.target && e.target.tagName;
  const inpType = (e.target && e.target.type || '').toLowerCase();
  const inTextField = (tag === 'INPUT' && !['checkbox', 'radio', 'button', 'range'].includes(inpType)) || tag === 'TEXTAREA' || tag === 'SELECT';
  if (e.code === 'Escape') {
    if (isModalOpen()) { e.preventDefault(); closeAllModals(null); return; }
    if (typeof CompanionSystem !== 'undefined' && CompanionSystem.mode === 'floating') { e.preventDefault(); CompanionSystem.setMode('minimized'); return; }
    return;
  }
  if (inTextField) return;
  // Auto-blur focused HUD buttons/checkboxes when pressing movement keys so WASD & Space always reach the game!
  if ((e.code === 'KeyW' || e.code === 'KeyA' || e.code === 'KeyS' || e.code === 'KeyD' || e.code === 'Space') && document.activeElement && (document.activeElement.tagName === 'BUTTON' || document.activeElement.type === 'checkbox')) {
    try { document.activeElement.blur(); } catch (_) {}
  }
  if (e.code === 'KeyC' && (e.altKey || !isModalOpen() || (typeof CompanionSystem !== 'undefined' && CompanionSystem.mode === 'ipad'))) {
    e.preventDefault();
    if (typeof CompanionSystem !== 'undefined') CompanionSystem.toggle();
    return;
  }
  if (e.code === 'Tab' || e.code === 'KeyI') { e.preventDefault(); if (typeof toggleBriefcaseModal === 'function') toggleBriefcaseModal(); return; }
  if (e.code === 'KeyG' || e.code === 'KeyM') { e.preventDefault(); toggleMap(); return; }
  if (e.code === 'KeyT') { e.preventDefault(); toggleRoadmap(); return; }
  if (e.code === 'KeyB') { e.preventDefault(); toggleHQModal(); return; }
  if (e.code === 'KeyP') { e.preventDefault(); togglePipelineModal(); return; }
  if (e.code === 'KeyJ') { e.preventDefault(); if (typeof StoryDialogue !== 'undefined') StoryDialogue.toggleJournal(); return; }
  if (e.code === 'KeyO') { e.preventDefault(); if (typeof toggleHumanSimModal === 'function') toggleHumanSimModal(); return; }
  if (e.code === 'KeyQ' && !(typeof DriveSystem !== 'undefined' && DriveSystem.activeCar && DriveSystem.activeCar.category === 'air')) {
    e.preventDefault();
    if (typeof toggleQIIQModal === 'function') toggleQIIQModal();
    return;
  }
  if (typeof QIIQSystem !== 'undefined' && QIIQSystem.open && QIIQSystem.tab === 'arcade' && typeof QIIQArcade !== 'undefined') {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      if (QIIQArcade.running) QIIQArcade.flap();
      else QIIQArcade.start(QIIQArcade.game);
      return;
    }
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); QIIQArcade.keysHeld.left = true; return; }
    if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); QIIQArcade.keysHeld.right = true; return; }
  }
  if (typeof SafeLockSystem !== 'undefined' && SafeLockSystem.open) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); SafeLockSystem.keysHeld.left = true; return; }
    if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); SafeLockSystem.keysHeld.right = true; return; }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { SafeLockSystem.keysHeld.shift = true; return; }
    if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); SafeLockSystem.testTumbler(); return; }
  }
  if (isModalOpen()) return;
  // Step 108: Rust-Style 6-Slot Quick-Equip Tactical Belt ([1]-[6]!)
  if (e.code >= 'Digit1' && e.code <= 'Digit6') {
    const slot = parseInt(e.code.charAt(5), 10);
    if (typeof equipBeltSlot === 'function') equipBeltSlot(slot);
    return;
  }
  if (e.code === 'KeyF') {
    if (typeof equipBeltSlot === 'function') equipBeltSlot(2, true);
    player.actionKick = 1.0; NPCSystem.fireEMP(); return;
  }
  if (e.code === 'KeyH') {
    if (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar) { DriveSystem.honk(); return; }
    if (typeof equipBeltSlot === 'function') equipBeltSlot(3, true);
    player.actionKick = 0.85; NPCSystem.useMedkit(); return;
  }
  if (e.code === 'KeyL') { e.preventDefault(); togglePointerLock(); return; }
  if (e.code === 'KeyV') { e.preventDefault(); toggleBodyView(); return; }
  if (e.code === 'KeyN') { e.preventDefault(); MarketEventSystem.triggerNext(); return; }
  if (e.code === 'KeyX') {
    if (typeof equipBeltSlot === 'function') equipBeltSlot(5, true);
    player.actionKick = 0.9;
    if (typeof WorldEventSystem !== 'undefined') WorldEventSystem.throwSupplySignal(); return;
  }
  if (e.code === 'KeyU') {
    if (typeof equipBeltSlot === 'function') equipBeltSlot(4, true);
    player.actionKick = 0.7;
    if (typeof SurvivalSystem !== 'undefined') SurvivalSystem.drinkWater(); return;
  }
  if (e.code === 'KeyK') { e.preventDefault(); if (typeof SurvivalSystem !== 'undefined') SurvivalSystem.cycleGear(); return; }
  if (e.code === 'KeyR') { e.preventDefault(); if (typeof DriveSystem !== 'undefined') DriveSystem.refuel(); return; }
  if (e.code === 'KeyY') { e.preventDefault(); if (typeof FishingSystem !== 'undefined') FishingSystem.toggle(); return; }
  if (e.code === 'Backspace') { e.preventDefault(); if (typeof unstuckPlayer === 'function') unstuckPlayer(); return; }
  if (e.code === 'Space' && typeof FishingSystem !== 'undefined' && FishingSystem.open && FishingSystem.state === 'idle') {
    e.preventDefault(); FishingSystem.cast(); return;
  }
  if (e.code === 'KeyE') { player.actionKick = 0.65; doInteract(); return; }
  if (camMode === 'fps' && (e.code === 'AltLeft' || e.code === 'AltRight' || e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'Space')) {
    e.preventDefault();
  }
  keys[e.code] = true;
});
document.addEventListener('keyup', e => {
  keys[e.code] = false;
  if (typeof QIIQArcade !== 'undefined') {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') QIIQArcade.keysHeld.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') QIIQArcade.keysHeld.right = false;
  }
  if (typeof SafeLockSystem !== 'undefined') {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') SafeLockSystem.keysHeld.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') SafeLockSystem.keysHeld.right = false;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') SafeLockSystem.keysHeld.shift = false;
  }
});
window.addEventListener('blur', () => clearHeldKeys());


function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  glCanvas.width = Math.floor(window.innerWidth * dpr);
  glCanvas.height = Math.floor(window.innerHeight * dpr);
  gl.viewport(0, 0, glCanvas.width, glCanvas.height);
  const wc = document.getElementById('weather-canvas');
  if (wc) { wc.width = window.innerWidth; wc.height = window.innerHeight; }
  if (mapOpen) { resizeMap(); drawRustMap(); }
}
window.addEventListener('resize', resize); resize();

// Step 58: Dynamic Manhattan Weather Particle Overlay (Rain Streaks & Winter Snowflakes)
const WeatherFX = {
  _dirty: false,
  drops: Array.from({ length: 170 }, () => ({
    x: Math.random(), y: Math.random(), z: 0.45 + Math.random() * 0.95, ph: Math.random() * 6.28
  })),
  render(dt, mode, isIndoors, isUnderground, timeSec) {
    const cv = document.getElementById('weather-canvas');
    if (!cv) return;
    if (mode === 'clear' || isUnderground) {
      if (this._dirty) {
        cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
        this._dirty = false;
      }
      return;
    }
    this._dirty = true;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const alphaScale = isIndoors ? 0.16 : 1.0;
    ctx.save();
    if (mode === 'rain') {
      ctx.lineCap = 'round';
      for (const d of this.drops) {
        d.y += dt * (1.55 + d.z * 0.95);
        d.x -= dt * (0.14 + d.z * 0.06);
        if (d.y > 1.05) { d.y = -0.05; d.x = Math.random(); }
        if (d.x < -0.05) d.x += 1.1;
        const sx = d.x * W, sy = d.y * H;
        const len = 14 + d.z * 18;
        ctx.strokeStyle = `rgba(186, 230, 253, ${(0.22 + d.z * 0.24) * alphaScale})`;
        ctx.lineWidth = 0.8 + d.z * 0.7;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - len * 0.18, sy + len); ctx.stroke();
      }
    } else if (mode === 'snow') {
      for (const d of this.drops) {
        d.y += dt * (0.12 + d.z * 0.14);
        d.x += dt * (Math.sin(timeSec * 1.4 + d.ph) * 0.045 - 0.015);
        if (d.y > 1.04) { d.y = -0.04; d.x = Math.random(); }
        if (d.x < -0.04) d.x += 1.08;
        if (d.x > 1.04) d.x -= 1.08;
        const sx = d.x * W, sy = d.y * H;
        const r = 1.1 + d.z * 2.1;
        ctx.fillStyle = `rgba(241, 248, 255, ${(0.38 + d.z * 0.36) * alphaScale})`;
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }
};

let lastT = performance.now(), fpsF = 0, fpsT = 0, lastSubwayStop = false;

// Realistic NYC Traffic Lanes (Edit speed, phase, or type: 'cab' | 'suv' | 'sedan' | 'bus' | 'truck')
const TRAFFIC_LANES = [
  // Wall Street Eastbound & Westbound (Z=30, width 18: lanes at Z=34.0 & Z=26.0)
  { x1: -72,  z1: 34.0, x2: 195,  z2: 34.0, y: 0.16, spd: 13.5, phase: 0.06, type: 'cab' },
  { x1: -72,  z1: 34.0, x2: 195,  z2: 34.0, y: 0.16, spd: 13.5, phase: 0.56, type: 'suv' },
  { x1: 195,  z1: 26.0, x2: -72,  z2: 26.0, y: 0.16, spd: 12.0, phase: 0.28, type: 'sedan' },
  { x1: 195,  z1: 26.0, x2: -72,  z2: 26.0, y: 0.16, spd: 12.0, phase: 0.78, type: 'truck' },
  // Broad Street Southbound & Northbound (X=-8, width 18: lanes at X=-12.0 & X=-4.0)
  { x1: -12.0, z1: 38,  x2: -12.0, z2: 222, y: 0.16, spd: 12.5, phase: 0.14, type: 'cab' },
  { x1: -12.0, z1: 38,  x2: -12.0, z2: 222, y: 0.16, spd: 12.5, phase: 0.64, type: 'suv' },
  { x1:  -4.0, z1: 222, x2:  -4.0, z2: 38,  y: 0.16, spd: 11.5, phase: 0.38, type: 'sedan' },
  // Broadway (X=-76, width 20: MTA City Bus + Yellow Cabs + Black SUVs)
  { x1: -80.5, z1: -260, x2: -80.5, z2: 218, y: 0.16, spd: 15.0, phase: 0.12, type: 'bus' },
  { x1: -80.5, z1: -260, x2: -80.5, z2: 218, y: 0.16, spd: 15.0, phase: 0.62, type: 'cab' },
  { x1: -71.5, z1: 218,  x2: -71.5, z2: -260,y: 0.16, spd: 14.5, phase: 0.34, type: 'suv' },
  { x1: -71.5, z1: 218,  x2: -71.5, z2: -260,y: 0.16, spd: 14.5, phase: 0.84, type: 'cab' },
  // Liberty Street Eastbound & Westbound (Z=-94, width 16)
  { x1: -195, z1: -90.5, x2: 185, z2: -90.5, y: 0.16, spd: 13.0, phase: 0.22, type: 'cab' },
  { x1:  185, z1: -97.5, x2: -195,z2: -97.5, y: 0.16, spd: 12.5, phase: 0.72, type: 'sedan' },
  // Water Street (X=134, width 18)
  { x1: 130.0, z1: -240, x2: 130.0, z2: 195, y: 0.16, spd: 16.0, phase: 0.35, type: 'truck' },
  // Brooklyn Bridge Elevated Deck (cleanly on flat Y=16.02 span between West & East approach viaducts!)
  { x1: 192,  z1: -149.5, x2: 386,  z2: -149.5, y: 16.02, spd: 17.5, phase: 0.10, type: 'cab' },
  { x1: 386,  z1: -142.5, x2: 192,  z2: -142.5, y: 16.02, spd: 15.5, phase: 0.58, type: 'bus' },
  // Manhattan Bridge Elevated Deck (continuous East River two-bridge traffic loop!)
  { x1: 202,  z1: -248.5, x2: 408,  z2: -248.5, y: 16.02, spd: 18.0, phase: 0.25, type: 'suv' },
  { x1: 408,  z1: -241.5, x2: 202,  z2: -241.5, y: 16.02, spd: 16.0, phase: 0.72, type: 'cab' },
  // Brooklyn DUMBO Waterfront Boulevard connecting both bridge landings!
  { x1: 454.0, z1: -125, x2: 454.0, z2: -265, y: 0.16, spd: 12.5, phase: 0.18, type: 'cab' },
  { x1: 462.0, z1: -265, x2: 462.0, z2: -125, y: 0.16, spd: 12.0, phase: 0.64, type: 'truck' }
];

function drawVehicle(dynG, vx, vy, vz, rotY, type) {
  drawSculptedVehicle(dynG, vx, vy, vz, rotY, type, { parked: false });
}
// Step 91: Ultra-Fast Mid-Range Vehicle LOD (~140 verts vs ~3,500 verts for cars 92m..195m away!)
function drawVehicleLOD(dynG, vx, vy, vz, rotY, type, customCol) {
  const isBus = type === 'bus', isTruck = type === 'truck', isFire = type === 'fire';
  const w = isBus ? 2.45 : isTruck || isFire ? 2.35 : 1.92;
  const l = isBus ? 8.8 : isTruck || isFire ? 6.8 : (type === 'suv' ? 4.6 : 4.25);
  const h = isBus ? 2.35 : isTruck || isFire ? 2.15 : (type === 'suv' ? 1.15 : 0.92);
  const col = customCol || (type === 'cab' ? [0.84, 0.64, 0.14] : type === 'bus' ? [0.88, 0.90, 0.92]
    : type === 'truck' ? [0.72, 0.74, 0.76] : type === 'nypd' ? [0.90, 0.92, 0.95]
    : type === 'fire' ? [0.78, 0.14, 0.14] : type === 'suv' ? [0.14, 0.16, 0.20] : [0.24, 0.28, 0.34]);
  const ca = Math.cos(rotY), sa = Math.sin(rotY);
  addBox(dynG, 'solid', vx, vy + 0.34 + h * 0.48, vz, w, h, l, col, { rotY });
  if (!isBus && !isTruck && !isFire) {
    addBox(dynG, 'solid', vx - sa * 0.22, vy + 0.34 + h + 0.28, vz - ca * 0.22, w * 0.84, 0.56, l * 0.48, [0.14, 0.20, 0.28], { rotY });
  } else {
    addBox(dynG, 'solid', vx, vy + 0.34 + h * 0.66, vz, w + 0.04, h * 0.32, l * 0.82, [0.14, 0.20, 0.28], { rotY });
  }
  // Glowing headlights & taillights so Manhattan traffic streams look crisp at distance!
  addBox(dynG, 'solid', vx + sa * (l * 0.50), vy + 0.68, vz + ca * (l * 0.50), w * 0.72, 0.18, 0.08, [1.0, 0.96, 0.82], { rotY, emissive: 0.92 });
  addBox(dynG, 'solid', vx - sa * (l * 0.50), vy + 0.68, vz - ca * (l * 0.50), w * 0.72, 0.16, 0.08, [1.0, 0.16, 0.14], { rotY, emissive: 0.90 });
}

// Step 91: Ultra-Lean NS-5 Android LOD (~900 verts vs ~14,000 verts for seated/distant HQ agents >12m away!)
function drawAndroidHumanoidLOD(dynG, x, y, z, rotY, cfg) {
  const seated = !!cfg.seated;
  const hipDrop = seated ? 0.38 : 0;
  const ca = Math.cos(rotY), sa = Math.sin(rotY);
  const wp = (lx, ly, lz) => [x + lx * ca + lz * sa, y + ly, z - lx * sa + lz * ca];
  const pearl = [0.85, 0.91, 0.97], myoDark = [0.15, 0.17, 0.21], coreBlue = cfg.accentCol || [0.16, 0.82, 1.00];
  const hy = 0.91 - hipDrop, cy = 1.44 - hipDrop;
  addBox(dynG, 'solid', ...wp(0, cy - 0.14, 0), 0.36, 0.44, 0.22, pearl, { rotY });
  addBox(dynG, 'solid', ...wp(0, cy - 0.12, 0.11), 0.10, 0.10, 0.03, coreBlue, { rotY, emissive: 0.92 });
  addBox(dynG, 'solid', ...wp(0, hy - 0.02, 0), 0.30, 0.16, 0.20, myoDark, { rotY });
  addBox(dynG, 'solid', ...wp(0, cy + 0.24, 0.02), 0.20, 0.24, 0.21, pearl, { rotY });
  for (const sgn of [-1, 1]) {
    addBox(dynG, 'solid', ...wp(sgn * 0.22, cy - 0.12, seated ? 0.18 : 0), 0.10, 0.44, 0.10, pearl, { rotY });
    addBox(dynG, 'solid', ...wp(sgn * 0.13, seated ? 0.48 : 0.46, seated ? 0.22 : 0), 0.12, seated ? 0.14 : 0.78, seated ? 0.40 : 0.12, myoDark, { rotY });
    if (seated) addBox(dynG, 'solid', ...wp(sgn * 0.13, 0.26, 0.36), 0.11, 0.46, 0.11, pearl, { rotY });
  }
}

// Step 104: Ultra-Lean Humanoid LOD (~360 verts vs ~4,800 verts) for Int Cutaway & mid-distance NPCs!
function drawHumanoidLOD(dynG, x, y, z, rotY, cfg) {
  const seated = !!cfg.seated;
  const hipDrop = seated ? 0.38 : 0;
  const ca = Math.cos(rotY), sa = Math.sin(rotY);
  const wp = (lx, ly, lz) => [x + lx * ca + lz * sa, y + ly, z - lx * sa + lz * ca];
  const jCol = cfg.jacketCol || [0.16, 0.20, 0.26];
  const pCol = cfg.pantCol || [0.10, 0.12, 0.16];
  const skin = cfg.isHazmat ? [0.16, 0.20, 0.26] : [0.78, 0.62, 0.50];
  const hy = 0.91 - hipDrop, cy = 1.44 - hipDrop;
  const str = seated ? 0 : (cfg.stride || 0) * 0.22;
  addBox(dynG, 'solid', ...wp(0, cy - 0.14, 0), 0.38, 0.48, 0.22, jCol, { rotY });
  addBox(dynG, 'solid', ...wp(0, hy - 0.02, 0), 0.32, 0.16, 0.20, pCol, { rotY });
  addBox(dynG, 'solid', ...wp(0, cy + 0.25, 0.01), 0.21, 0.24, 0.21, skin, { rotY });
  if (cfg.isMobster && cfg.fedoraCol) {
    addBox(dynG, 'solid', ...wp(0, cy + 0.38, 0.01), 0.34, 0.04, 0.34, cfg.fedoraCol, { rotY });
    addBox(dynG, 'solid', ...wp(0, cy + 0.44, 0.01), 0.21, 0.11, 0.23, cfg.fedoraCol, { rotY });
  } else if (cfg.isHazmat) {
    addBox(dynG, 'solid', ...wp(0, cy + 0.26, 0.11), 0.16, 0.10, 0.04, cfg.accentCol || [0.95, 0.82, 0.16], { rotY, emissive: 0.55 });
  }
  for (const sgn of [-1, 1]) {
    addBox(dynG, 'solid', ...wp(sgn * 0.24, cy - 0.14, seated ? 0.16 : -sgn * str * 0.8), 0.11, 0.44, 0.11, jCol, { rotY });
    addBox(dynG, 'solid', ...wp(sgn * 0.12, seated ? 0.48 : 0.44, seated ? 0.22 : sgn * str), 0.13, seated ? 0.14 : 0.78, seated ? 0.40 : 0.13, pCol, { rotY });
    if (seated) addBox(dynG, 'solid', ...wp(sgn * 0.12, 0.24, 0.36), 0.12, 0.44, 0.12, pCol, { rotY });
  }
}
const compassStrip = document.getElementById('compass-strip');
const zoneAlert = document.getElementById('zone-alert');
const interactEl = document.getElementById('interact-prompt');
const pwrBar = document.getElementById('pwr-indicator');
const pwrTimerEl = document.getElementById('pwr-timer');
const hackBanner = document.getElementById('hack-banner');

// Organic Sculpted Multi-Jointed Humanoid Renderer (User Survivor, Hazmat Scientists & Mobsters!)
// Uses smooth-shaded angled limb capsules (addLimbSegment) & rounded joints/head (addEllipsoid) — ZERO boxy limbs!
// Sculpted I, Robot NS-5 Positronic Android Renderer!
// Translucent pearlescent white/ice-blue cranial, thoracic, forearm & shin shells over an exposed
// gunmetal carbon-weave & polished-chrome hydraulic endoskeleton with wasp-narrow articulated spine & glowing ice-blue positronic core!
// Step 99 (Nano Banana 4): Static GPU Cache for Seated NS-5 Positronic Android Torso/Legs (cuts HQ 1F dynV by ~75%!)
const _seatedAndroidDrawsCache = Object.create(null);
function getCachedSeatedAndroidDraws(accentCol) {
  if (typeof TEX === 'undefined' || !TEX || !TEX.solid || typeof uploadGroup !== 'function') return null;
  const key = accentCol ? accentCol.map(c => Math.round(c * 100)).join(',') : 'def';
  if (!_seatedAndroidDrawsCache[key]) {
    const g = { solid: [] };
    drawAndroidHumanoid(g, 0, 0, 0, 0, { seated: true, hideArms: true, hideHead: true, accentCol });
    _seatedAndroidDrawsCache[key] = uploadGroup(g, false);
  }
  return _seatedAndroidDrawsCache[key];
}

function drawAndroidHumanoid(dynG, x, y, z, rotY, cfg) {
  const stride = cfg.stride || 0;
  const seated = !!cfg.seated;
  const typing = cfg.typing || 0;
  const crouch = cfg.crouch || 0;
  const lean = cfg.lean || 0;
  const landDip = cfg.landDip || 0;
  const inAir = !!cfg.inAir;
  const hipDrop = seated ? 0.38 : (crouch * 0.34 + landDip * 0.52);
  const walkBounce = seated ? 0 : (Math.abs(stride) * 0.030);
  const leanZ = seated ? 0.07 : (lean * 0.13 + crouch * 0.13);

  const hipRotY = rotY + stride * 0.12;
  const upperRotY = rotY - stride * 0.14;
  const hca = Math.cos(hipRotY), hsa = Math.sin(hipRotY);
  const uca = Math.cos(upperRotY), usa = Math.sin(upperRotY);
  const wpHip = (lx, ly, lz) => [x + lx * hca + lz * hsa, y + ly, z - lx * hsa + lz * hca];
  const wpUp  = (lx, ly, lz) => [x + lx * uca + lz * usa, y + ly, z - lx * usa + lz * uca];

  const hideHead = !!cfg.hideHead;
  const hideArms = !!cfg.hideArms;

  // Authentic NS-5 Translucent Ice-Pearl & Exposed Gunmetal/Chrome Endoskeleton Palette
  const pearl      = [0.85, 0.91, 0.97];
  const pearlDim   = [0.72, 0.81, 0.90];
  const subGlow    = [0.46, 0.82, 1.00];
  const coreBlue   = cfg.accentCol || [0.16, 0.82, 1.00];
  const chrome     = [0.64, 0.70, 0.78];
  const chromeHi   = [0.78, 0.83, 0.90];
  const myoDark    = [0.15, 0.17, 0.21];
  const cavity     = [0.08, 0.10, 0.13];

  const hipY   = 0.91 - hipDrop + walkBounce;
  const chestY = 1.45 - hipDrop + walkBounce;

  if (!cfg.headArmsOnly) {
  // 1. SLEEK MECHANICAL LEGS (Exposed Gunmetal/Chrome Thighs -> Chrome Knee Hinges -> Pearlescent White Shin Greaves -> Articulated Android Feet!)
  for (const [side, sw] of [[-0.135, stride], [0.135, -stride]]) {
    const sgn = side > 0 ? 1 : -1;
    const hipPt = wpHip(side, hipY, 0.0);
    const kneeZ = seated ? 0.34 : (sw * 0.27 + crouch * 0.24 + (inAir ? 0.18 : 0.04));
    const kneeY = seated ? 0.49 : (0.50 - hipDrop * 0.46 + Math.max(0, sw) * 0.09 + (inAir ? 0.12 : 0));
    const footZ = seated ? 0.36 : (sw * 0.37 + (inAir ? -0.08 : 0));
    const footLift = seated ? 0 : (Math.max(0, sw) * 0.14 + (inAir ? 0.18 : 0));

    const kneePt  = wpHip(side * 1.03, kneeY, kneeZ);
    const anklePt = wpHip(side * 1.00, 0.13 + footLift, footZ - 0.03);
    const heelPt  = wpHip(side * 1.00, 0.075 + footLift, footZ - 0.075);
    const toePt   = wpHip(side * 1.00, 0.065 + footLift * 0.85, footZ + 0.155);

    // Exposed Chrome Hip Ball-Socket
    addEllipsoid(dynG, 'solid', hipPt[0], hipPt[1], hipPt[2], 0.068, 0.068, 0.068, hipRotY, chrome, 0.05, 8, 5);
    // Exposed Dark Carbon-Weave Myofibril Thigh + Outer Chrome Femur Piston + Pearlescent Outer Thigh Contour
    addLimbSegment(dynG, 'solid', hipPt, kneePt, 0.076, 0.056, 8, myoDark);
    const femurTop = wpHip(side + sgn * 0.044, hipY - 0.03, 0.01);
    const femurBot = wpHip(side * 1.03 + sgn * 0.034, kneeY + 0.03, kneeZ + 0.01);
    addLimbSegment(dynG, 'solid', femurTop, femurBot, 0.020, 0.016, 6, chrome);
    const thighShellT = wpHip(side + sgn * 0.020, hipY - 0.08, 0.030);
    const thighShellB = wpHip(side * 1.03 + sgn * 0.014, kneeY + 0.09, kneeZ + 0.034);
    addLimbSegment(dynG, 'solid', thighShellT, thighShellB, 0.044, 0.030, 7, pearl, 0.12);

    // Polished Chrome Articulated Knee Joint + Dark Rear Hinge Backing
    addEllipsoid(dynG, 'solid', kneePt[0], kneePt[1], kneePt[2], 0.058, 0.056, 0.062, hipRotY, chromeHi, 0.06, 8, 5);
    const kneeBack = wpHip(side * 1.03, kneeY, kneeZ - 0.032);
    addEllipsoid(dynG, 'solid', kneeBack[0], kneeBack[1], kneeBack[2], 0.044, 0.044, 0.040, hipRotY, cavity, 0, 7, 4);

    // Iconic Pearlescent Ice-White Sculpted Shin & Calf Greave + Exposed Dark Rear Achilles Tendon Piston!
    const shinTop = wpHip(side * 1.03, kneeY - 0.03, kneeZ + 0.012);
    const shinBot = wpHip(side * 1.00, 0.16 + footLift, footZ - 0.015);
    addLimbSegment(dynG, 'solid', shinTop, shinBot, 0.064, 0.044, 9, pearl, 0.14);
    const achTop = wpHip(side * 1.03, kneeY - 0.05, kneeZ - 0.036);
    const achBot = wpHip(side * 1.00, 0.13 + footLift, footZ - 0.052);
    addLimbSegment(dynG, 'solid', achTop, achBot, 0.018, 0.014, 6, chrome);

    // Chrome Ankle Gimbal + Sleek Two-Piece Chrome & Pearlescent Android Foot
    addEllipsoid(dynG, 'solid', anklePt[0], anklePt[1], anklePt[2], 0.042, 0.040, 0.044, hipRotY, chrome, 0.05, 7, 4);
    addLimbSegment(dynG, 'solid', heelPt, toePt, 0.052, 0.046, 8, myoDark);
    const footTop = wpHip(side * 1.00, 0.095 + footLift * 0.9, footZ + 0.05);
    addEllipsoid(dynG, 'solid', footTop[0], footTop[1], footTop[2], 0.052, 0.034, 0.095, hipRotY, pearl, 0.12, 8, 4);
    addEllipsoid(dynG, 'solid', toePt[0], toePt[1], toePt[2], 0.050, 0.034, 0.055, hipRotY, chromeHi, 0.06, 7, 4);
  }

  // 2. SCULPTED CHROME PELVIS + ICONIC WASP-NARROW EXPOSED MECHANICAL WAIST & ARTICULATED SPINE!
  const pelPt = wpHip(0, hipY + 0.01, leanZ * 0.20);
  addEllipsoid(dynG, 'solid', pelPt[0], pelPt[1], pelPt[2], 0.165, 0.095, 0.115, hipRotY, myoDark, 0, 10, 5);
  // Front & Rear Pearlescent Pelvic Armor Plates + Chrome Side Hip Brackets
  const pelF = wpHip(0, hipY - 0.01, leanZ * 0.20 + 0.055);
  const pelB = wpHip(0, hipY - 0.01, leanZ * 0.20 - 0.055);
  addEllipsoid(dynG, 'solid', pelF[0], pelF[1], pelF[2], 0.125, 0.088, 0.070, hipRotY, pearlDim, 0.10, 9, 5);
  addEllipsoid(dynG, 'solid', pelB[0], pelB[1], pelB[2], 0.135, 0.088, 0.072, hipRotY, pearl, 0.12, 9, 5);

  // Wasp-Narrow Exposed Chrome Articulated Spinal Column (4 Vertebrae Discs + Glowing Ice-Blue Dorsal Telemetry!)
  const spineBot = wpHip(0, hipY + 0.06, leanZ * 0.22 - 0.015);
  const spineTop = wpUp(0, chestY - 0.14, leanZ * 0.68 - 0.015);
  addLimbSegment(dynG, 'solid', spineBot, spineTop, 0.038, 0.042, 8, chrome);
  for (let v = 0; v < 4; v++) {
    const f = 0.18 + v * 0.22;
    const vx = spineBot[0] + (spineTop[0] - spineBot[0]) * f;
    const vy = spineBot[1] + (spineTop[1] - spineBot[1]) * f;
    const vz = spineBot[2] + (spineTop[2] - spineBot[2]) * f;
    addEllipsoid(dynG, 'solid', vx, vy, vz, 0.054, 0.022, 0.048, upperRotY, chromeHi, 0.06, 8, 4);
    const vDot = wpUp(0, vy - y, leanZ * (0.25 + f * 0.45) - 0.058);
    addEllipsoid(dynG, 'solid', vDot[0], vDot[1], vDot[2], 0.015, 0.012, 0.014, upperRotY, coreBlue, 0.95, 6, 3);
  }
  // Dual Angled Chrome Hydraulic Lumbar/Abdomen Pistons + Dark Oblique Myofibril Cables (Negative-Space Waist!)
  for (const sgn of [-1, 1]) {
    const pisBot = wpHip(sgn * 0.095, hipY + 0.05, leanZ * 0.24 + 0.025);
    const pisTop = wpUp(sgn * 0.118, chestY - 0.14, leanZ * 0.66 + 0.030);
    addLimbSegment(dynG, 'solid', pisBot, pisTop, 0.018, 0.016, 6, chromeHi);
    const oblBot = wpHip(sgn * 0.088, hipY + 0.05, leanZ * 0.24 - 0.035);
    const oblTop = wpUp(sgn * 0.108, chestY - 0.15, leanZ * 0.66 - 0.040);
    addLimbSegment(dynG, 'solid', oblBot, oblTop, 0.024, 0.020, 6, myoDark);
  }

  // 3. BROAD TRANSLUCENT PEARLESCENT THORAX (Front Breastplate, Soft Ice-Blue Positronic Core & Twin Dorsal Scapula Shells!)
  const ribCore = wpUp(0, chestY - 0.02, leanZ * 0.78);
  addEllipsoid(dynG, 'solid', ribCore[0], ribCore[1], ribCore[2], 0.175, 0.185, 0.115, upperRotY, cavity, 0, 10, 6);
  // Subtle Translucent Ice-Blue Positronic Core Glow inside Thoracic Cavity
  const corePt = wpUp(0, chestY - 0.01, leanZ * 0.78 + 0.05);
  addEllipsoid(dynG, 'solid', corePt[0], corePt[1], corePt[2], 0.125, 0.125, 0.095, upperRotY, subGlow, 0.45, 9, 5);
  // Front Contoured Translucent Pearlescent Breastplate
  const chestF = wpUp(0, chestY - 0.01, leanZ * 0.78 + 0.068);
  addEllipsoid(dynG, 'solid', chestF[0], chestF[1], chestF[2], 0.210, 0.195, 0.105, upperRotY, pearl, 0.15, 11, 7);
  // Soft glowing cyan chest matrix emblem peeking through the translucent breastplate
  const chestGlow = wpUp(0, chestY + 0.01, leanZ * 0.78 + 0.165);
  addEllipsoid(dynG, 'solid', chestGlow[0], chestGlow[1], chestGlow[2], 0.052, 0.062, 0.016, upperRotY, subGlow, 0.58, 8, 4);

  // Back Twin Sculpted Pearlescent Dorsal Scapula Shells (HERO SILHOUETTE in 3RD RUST Chase Cam!)
  for (const sgn of [-1, 1]) {
    const scapPt = wpUp(sgn * 0.102, chestY + 0.01, leanZ * 0.78 - 0.068);
    addEllipsoid(dynG, 'solid', scapPt[0], scapPt[1], scapPt[2], 0.112, 0.178, 0.092, upperRotY + sgn * 0.14, pearl, 0.15, 10, 6);
    // Lower dorsal taper rib hugging into the exposed mechanical waist
    const lRib = wpUp(sgn * 0.088, chestY - 0.13, leanZ * 0.70 - 0.058);
    addEllipsoid(dynG, 'solid', lRib[0], lRib[1], lRib[2], 0.072, 0.078, 0.058, upperRotY, pearlDim, 0.12, 8, 4);
  }
  // Upper Dorsal Recessed Chrome Spine Strip + 3 Glowing Ice-Blue Positronic Spine Nodes!
  const upSpB = wpUp(0, chestY - 0.14, leanZ * 0.70 - 0.115);
  const upSpT = wpUp(0, chestY + 0.14, leanZ * 0.84 - 0.105);
  addLimbSegment(dynG, 'solid', upSpB, upSpT, 0.032, 0.026, 7, cavity);
  for (let i = 0; i < 3; i++) {
    const f = 0.22 + i * 0.28;
    const spN = wpUp(0, (chestY - 0.14) + f * 0.28, leanZ * (0.70 + f * 0.14) - 0.136);
    addEllipsoid(dynG, 'solid', spN[0], spN[1], spN[2], 0.016, 0.024, 0.014, upperRotY, coreBlue, 0.92, 6, 3);
  }
  // Exposed Polished-Chrome Clavicle / Collarbone Struts connecting Throat Collar -> Both Shoulders!
  for (const sgn of [-1, 1]) {
    const clIn  = wpUp(sgn * 0.058, chestY + 0.155, leanZ * 0.84 + 0.015);
    const clOut = wpUp(sgn * 0.245, chestY + 0.090, leanZ * 0.82 - 0.005);
    addLimbSegment(dynG, 'solid', clIn, clOut, 0.024, 0.028, 7, chromeHi);
    const clBackIn = wpUp(sgn * 0.058, chestY + 0.150, leanZ * 0.84 - 0.045);
    addLimbSegment(dynG, 'solid', clBackIn, clOut, 0.020, 0.024, 6, chrome);
  }
  } // end !cfg.headArmsOnly

  // 4. EXPOSED MECHANICAL UPPER ARMS (Dark Myofibrils + Chrome Rods) -> CHROME ELBOWS -> PEARLESCENT FOREARM SHELLS!
  if (!hideArms) {
    const shY = chestY + 0.06;
    for (const [side, sw, isRight] of [[-0.265, -stride, false], [0.265, stride, true]]) {
      const sgn = side > 0 ? 1 : -1;
      const shPt = wpUp(side, shY, leanZ * 0.82);
      let elPt, wrPt, palmPt;
      if (seated) {
        const tap = Math.sin(typing + (isRight ? 0 : 2.1)) * 0.022;
        elPt   = wpUp(side * 1.04, shY - 0.24, leanZ * 0.85 + 0.14);
        wrPt   = wpUp(side * 0.58, shY - 0.30 + tap, leanZ * 0.90 + 0.42);
        palmPt = wpUp(side * 0.52, shY - 0.31 + tap, leanZ * 0.92 + 0.50);
      } else if (cfg.heldColor && isRight) {
        elPt   = wpUp(side + 0.03, shY - 0.25, leanZ * 0.85 + 0.08 + sw * 0.08);
        wrPt   = wpUp(side - 0.02, shY - 0.30, leanZ * 0.90 + 0.30 + sw * 0.10);
        palmPt = wpUp(side - 0.03, shY - 0.28, leanZ * 0.92 + 0.38 + sw * 0.10);
      } else {
        const elZ = sw * 0.19 - 0.04 + leanZ * 0.75;
        const elY = shY - 0.27 + Math.max(0, sw) * 0.04;
        const wrZ = sw * 0.31 + 0.11 + leanZ * 0.85;
        const wrY = elY - 0.25 + Math.max(0, sw) * 0.11;
        elPt   = wpUp(side * 1.07, elY, elZ);
        wrPt   = wpUp(side * 1.01, wrY, wrZ);
        palmPt = wpUp(side * 0.99, wrY - 0.04, wrZ + 0.06);
      }
      // Sculpted Dark-Alloy & Chrome Mechanical Shoulder Cap (NO blocky blue balls!)
      addEllipsoid(dynG, 'solid', shPt[0], shPt[1], shPt[2], 0.076, 0.072, 0.076, upperRotY, myoDark, 0, 8, 5);
      const capPt = wpUp(side + sgn * 0.018, shY + 0.028, leanZ * 0.82);
      addEllipsoid(dynG, 'solid', capPt[0], capPt[1], capPt[2], 0.072, 0.038, 0.068, upperRotY, chromeHi, 0.06, 8, 4);

      // Exposed Dark Carbon-Weave Bicep/Tricep + Dual Slim Chrome Hydraulic Actuator Rods!
      addLimbSegment(dynG, 'solid', shPt, elPt, 0.056, 0.044, 8, myoDark);
      const rodOffX = sgn * 0.034 * uca, rodOffZ = -sgn * 0.034 * usa;
      addLimbSegment(dynG, 'solid', [shPt[0] + rodOffX, shPt[1] - 0.02, shPt[2] + rodOffZ], [elPt[0] + rodOffX * 0.8, elPt[1] + 0.02, elPt[2] + rodOffZ * 0.8], 0.014, 0.012, 5, chrome);

      // Exposed Polished-Chrome Elbow Joint!
      addEllipsoid(dynG, 'solid', elPt[0], elPt[1], elPt[2], 0.048, 0.048, 0.048, upperRotY, chromeHi, 0.06, 7, 4);

      // Sleek Translucent Pearlescent White Forearm Armor Gauntlet + Glowing Blue Wrist Cuff!
      addLimbSegment(dynG, 'solid', elPt, wrPt, 0.052, 0.036, 8, pearl, 0.14);
      addEllipsoid(dynG, 'solid', wrPt[0], wrPt[1], wrPt[2], 0.036, 0.034, 0.036, upperRotY, chrome, 0.05, 6, 4);

      // Articulated Android Hand (Pearlescent Dorsal Shell + Dark Palm + Metallic Thumb & Fingers)
      addEllipsoid(dynG, 'solid', palmPt[0], palmPt[1], palmPt[2], 0.044, 0.034, 0.052, upperRotY, pearl, 0.12, 7, 4);
      const fingEnd = [palmPt[0] + (palmPt[0] - wrPt[0]) * 0.65, palmPt[1] - 0.040, palmPt[2] + (palmPt[2] - wrPt[2]) * 0.65];
      addLimbSegment(dynG, 'solid', palmPt, fingEnd, 0.030, 0.020, 6, chromeHi);
      const inX = -sgn * 0.042;
      const thmEnd = [palmPt[0] + inX * uca + (palmPt[0] - wrPt[0]) * 0.45, palmPt[1] + 0.012, palmPt[2] - inX * usa + (palmPt[2] - wrPt[2]) * 0.45];
      addLimbSegment(dynG, 'solid', palmPt, thmEnd, 0.018, 0.013, 6, chromeHi);
    }

    if (cfg.heldColor) {
      // Sleek QuantInvests AI Companion iPad cradled cleanly in the android's right hand!
      const pPt = wpUp(0.24, chestY - 0.18, leanZ * 0.92 + 0.44);
      addBox(dynG, 'solid', pPt[0], pPt[1], pPt[2], 0.20, 0.26, 0.032, [0.10, 0.13, 0.18], { rotY: upperRotY });
      addBox(dynG, 'solid', pPt[0], pPt[1], pPt[2], 0.16, 0.21, 0.038, cfg.heldColor, { rotY: upperRotY, emissive: 0.92 });
    }
  }

  // 5. SCULPTED TRANSLUCENT PEARLESCENT HUMANOID CRANIUM, EXPOSED MECHANICAL NECK & POSITRONIC BLUE EYES!
  if (!hideHead) {
    const headYaw = Math.max(-1.18, Math.min(1.18, cfg.headYaw || 0));
    const headPitch = Math.max(-0.42, Math.min(0.42, cfg.headPitch || 0));
    const headRotY = rotY + headYaw;
    const hca2 = Math.cos(headRotY), hsa2 = Math.sin(headRotY);
    const neckBot = wpUp(0, chestY + 0.14, leanZ * 0.84);
    const headCtr = [neckBot[0], neckBot[1] + 0.22, neckBot[2]];
    const hwp = (lx, ly, lz) => [headCtr[0] + lx * hca2 + lz * hsa2, headCtr[1] + ly, headCtr[2] - lx * hsa2 + lz * hca2];
    const nodY = headPitch * 0.055;

    // Exposed Mechanical Neck (Central Chrome Cervical Spine + 4 Angled Dark Hydraulic Tendons + Throat Collar Clips!)
    addLimbSegment(dynG, 'solid', neckBot, [headCtr[0], headCtr[1] - 0.07, headCtr[2]], 0.036, 0.030, 8, chromeHi);
    for (const [nx, nz] of [[-0.044, 0.025], [0.044, 0.025], [-0.040, -0.030], [0.040, -0.030]]) {
      const tBot = wpUp(nx * 1.35, chestY + 0.13, leanZ * 0.84 + nz * 1.2);
      const tTop = hwp(nx * 0.85, -0.085, nz * 0.85);
      addLimbSegment(dynG, 'solid', tBot, tTop, 0.015, 0.012, 5, myoDark);
    }
    const collarPt = wpUp(0, chestY + 0.16, leanZ * 0.84);
    addEllipsoid(dynG, 'solid', collarPt[0], collarPt[1], collarPt[2], 0.072, 0.022, 0.068, upperRotY, chrome, 0.05, 8, 4);

    // Smooth Translucent Pearlescent Upper Cranium + Narrower Sculpted Lower Face & Jawline (True Humanoid Oval!)
    const cranPt = hwp(0, 0.030 + nodY * 0.4, -0.004);
    addEllipsoid(dynG, 'solid', cranPt[0], cranPt[1], cranPt[2], 0.118, 0.138, 0.134, headRotY, pearl, 0.16, 12, 8);
    const jawPt = hwp(0, -0.052 + nodY * 0.6, 0.022);
    addEllipsoid(dynG, 'solid', jawPt[0], jawPt[1], jawPt[2], 0.086, 0.095, 0.106, headRotY, pearl, 0.15, 10, 6);
    // Side Temple / Ear Acoustic Recessed Plates
    for (const sgn of [-1, 1]) {
      const earPt = hwp(sgn * 0.110, 0.005 + nodY * 0.4, -0.006);
      addEllipsoid(dynG, 'solid', earPt[0], earPt[1], earPt[2], 0.016, 0.044, 0.038, headRotY, chrome, 0.06, 7, 4);
    }
    // Rear Occipital Seam + Subtle Glowing Positronic Blue Nape Telemetry Slit (Crisp in 3RD RUST!)
    const occBot = hwp(0, -0.072 + nodY * 0.2, -0.108);
    const occTop = hwp(0,  0.115 + nodY * 0.2, -0.100);
    addLimbSegment(dynG, 'solid', occBot, occTop, 0.012, 0.010, 5, cavity);
    const napeGlow = hwp(0, -0.055 + nodY * 0.2, -0.118);
    addEllipsoid(dynG, 'solid', napeGlow[0], napeGlow[1], napeGlow[2], 0.036, 0.012, 0.012, headRotY, coreBlue, 0.92, 6, 3);

    // Front Sculpted Humanoid Facial Features (Brow, Nose Bridge, Icy-Blue NS-5 Eyes & Subtle Lip Seam!)
    const noseTop = hwp(0, 0.020 + nodY, 0.122);
    const noseTip = hwp(0, -0.018 + nodY, 0.140);
    addLimbSegment(dynG, 'solid', noseTop, noseTip, 0.014, 0.012, 6, pearl);
    for (const sgn of [-1, 1]) {
      const sockPt = hwp(sgn * 0.044, 0.022 + nodY, 0.114);
      addEllipsoid(dynG, 'solid', sockPt[0], sockPt[1], sockPt[2], 0.028, 0.018, 0.014, headRotY, pearlDim, 0.05, 6, 4);
      const eyeW = hwp(sgn * 0.044, 0.022 + nodY, 0.122);
      addEllipsoid(dynG, 'solid', eyeW[0], eyeW[1], eyeW[2], 0.022, 0.013, 0.010, headRotY, [0.95, 0.98, 1.0], 0.35, 6, 4);
      const irisPt = hwp(sgn * 0.044, 0.022 + nodY, 0.128);
      addEllipsoid(dynG, 'solid', irisPt[0], irisPt[1], irisPt[2], 0.012, 0.012, 0.008, headRotY, coreBlue, 0.95, 6, 4);
      const pupPt = hwp(sgn * 0.044, 0.022 + nodY, 0.132);
      addEllipsoid(dynG, 'solid', pupPt[0], pupPt[1], pupPt[2], 0.005, 0.005, 0.005, headRotY, cavity, 0, 5, 3);
    }
    const mouthPt = hwp(0, -0.062 + nodY, 0.122);
    addEllipsoid(dynG, 'solid', mouthPt[0], mouthPt[1], mouthPt[2], 0.032, 0.007, 0.008, headRotY, pearlDim, 0, 6, 3);
  }
}

function drawRustHumanoid(dynG, x, y, z, rotY, cfg) {
  if (cfg.isAndroid) { drawAndroidHumanoid(dynG, x, y, z, rotY, cfg); return; }
  const stride = cfg.stride || 0; // -1..+1 walking/sprinting cycle
  const seated = !!cfg.seated;
  const typing = cfg.typing || 0;
  const crouch = cfg.crouch || 0; // 0..1 crouch squat blend
  const lean = cfg.lean || 0;     // 0..1 forward sprint lean
  const landDip = cfg.landDip || 0;
  const inAir = !!cfg.inAir;
  const hipDrop = seated ? 0.36 : (crouch * 0.34 + landDip * 0.52);
  const walkBounce = seated ? 0 : (Math.abs(stride) * 0.032);
  const leanZ = seated ? 0.07 : (lean * 0.13 + crouch * 0.13);

  // Natural human hip & shoulder counter-rotation during stride!
  const hipRotY = rotY + stride * 0.13;
  const upperRotY = rotY - stride * 0.15;
  const hca = Math.cos(hipRotY), hsa = Math.sin(hipRotY);
  const uca = Math.cos(upperRotY), usa = Math.sin(upperRotY);
  const wpHip = (lx, ly, lz) => [x + lx * hca + lz * hsa, y + ly, z - lx * hsa + lz * hca];
  const wpUp  = (lx, ly, lz) => [x + lx * uca + lz * usa, y + ly, z - lx * usa + lz * uca];

  const hideHead = !!cfg.hideHead;
  const hideArms = !!cfg.hideArms;
  const bootCol = cfg.bootCol || [0.14, 0.12, 0.10];
  const pantCol = cfg.pantCol || [0.22, 0.24, 0.22];
  const kneeCol = cfg.kneeCol || [0.15, 0.16, 0.16];
  const jacketCol = cfg.jacketCol || [0.26, 0.30, 0.24];
  const vestCol = cfg.vestCol || [0.17, 0.19, 0.21];
  const skinCol = cfg.skinCol || [0.76, 0.60, 0.48];
  const gloveCol = cfg.gloveCol || [0.15, 0.14, 0.14];
  const accentCol = cfg.accentCol || [0.00, 0.95, 0.76];

  const hipY = 0.88 - hipDrop + walkBounce;
  const chestY = 1.40 - hipDrop + walkBounce;

  // 1. Organic Angled 2-Segment Legs (Hip -> Tapered Thigh -> Rounded Knee -> Tapered Shin -> Sculpted Boot!)
  for (const [side, sw] of [[-0.145, stride], [0.145, -stride]]) {
    const hipPt = wpHip(side, hipY, 0.0);
    const kneeZ = seated ? 0.34 : (sw * 0.26 + crouch * 0.24 + (inAir ? 0.18 : 0.04));
    const kneeY = seated ? 0.48 : (0.49 - hipDrop * 0.46 + Math.max(0, sw) * 0.09 + (inAir ? 0.12 : 0));
    const footZ = seated ? 0.36 : (sw * 0.36 + (inAir ? -0.08 : 0));
    const footLift = seated ? 0 : (Math.max(0, sw) * 0.14 + (inAir ? 0.18 : 0));

    const kneePt  = wpHip(side * 1.04, kneeY, kneeZ);
    const anklePt = wpHip(side * 1.02, 0.14 + footLift, footZ - 0.03);
    const heelPt  = wpHip(side * 1.02, 0.09 + footLift, footZ - 0.08);
    const toePt   = wpHip(side * 1.02, 0.08 + footLift * 0.85, footZ + 0.16);

    addLimbSegment(dynG, 'solid', hipPt, kneePt, 0.105, 0.082, 8, pantCol);
    addEllipsoid(dynG, 'solid', kneePt[0], kneePt[1], kneePt[2], 0.085, 0.082, 0.092, hipRotY, kneeCol, 0, 8, 5);
    addLimbSegment(dynG, 'solid', kneePt, anklePt, 0.080, 0.062, 8, pantCol);
    // Sculpted rounded combat boot / dress shoe
    addLimbSegment(dynG, 'solid', heelPt, toePt, 0.075, 0.068, 8, bootCol);
    addEllipsoid(dynG, 'solid', toePt[0], toePt[1], toePt[2], 0.072, 0.056, 0.082, hipRotY, bootCol, 0, 8, 4);
  }

  // 2. Sculpted Athletic Pelvis, Tapered Waist & Broad Ribcage/Chest (NOT a boxy fridge!)
  const pelPt = wpHip(0, hipY, leanZ * 0.2);
  const waistPt = wpUp(0, hipY + 0.10, leanZ * 0.35);
  const upperChestPt = wpUp(0, chestY, leanZ * 0.80);
  addEllipsoid(dynG, 'solid', pelPt[0], pelPt[1], pelPt[2], 0.22, 0.13, 0.14, hipRotY, [0.15, 0.14, 0.13], 0, 10, 5);
  addLimbSegment(dynG, 'solid', waistPt, upperChestPt, 0.185, 0.235, 10, jacketCol);
  addEllipsoid(dynG, 'solid', upperChestPt[0], upperChestPt[1] - 0.04, upperChestPt[2], 0.255, 0.19, 0.165, upperRotY, cfg.isMobster ? jacketCol : vestCol, 0, 10, 6);

  if (cfg.isMobster) {
    // Step 75: Tailored Italian Suit Torso — White Dress-Shirt Collar, V-Lapels, Silk Tie w/ Knot & Brass Tie Bar, Pocket Square & Buttons!
    const shPt = wpUp(0, chestY - 0.01, leanZ * 0.80 + 0.142);
    addBox(dynG, 'solid', shPt[0], shPt[1], shPt[2], 0.13, 0.25, 0.036, [0.92, 0.91, 0.87], { rotY: upperRotY });
    // Tailored dark-suit V-lapels framing the white shirt cleanly
    const lapelCol = [jacketCol[0] * 0.78, jacketCol[1] * 0.78, jacketCol[2] * 0.78];
    for (const sgn of [-1, 1]) {
      addLimbSegment(dynG, 'solid', wpUp(sgn * 0.095, chestY + 0.10, leanZ * 0.82 + 0.148), wpUp(sgn * 0.030, chestY - 0.14, leanZ * 0.68 + 0.162), 0.042, 0.030, 5, lapelCol);
    }
    // Silk tie knot + tapered tie blade + brushed brass tie clip
    const knotPt = wpUp(0, chestY + 0.09, leanZ * 0.82 + 0.165);
    const tieBot = wpUp(0, hipY + 0.16, leanZ * 0.45 + 0.168);
    addEllipsoid(dynG, 'solid', knotPt[0], knotPt[1], knotPt[2], 0.028, 0.024, 0.022, upperRotY, cfg.tieCol || [0.72, 0.12, 0.15], 0, 6, 4);
    addLimbSegment(dynG, 'solid', knotPt, tieBot, 0.024, 0.036, 6, cfg.tieCol || [0.72, 0.12, 0.15]);
    const barPt = wpUp(0, chestY - 0.05, leanZ * 0.74 + 0.175);
    addBox(dynG, 'solid', barPt[0], barPt[1], barPt[2], 0.062, 0.012, 0.014, [0.86, 0.70, 0.24], { rotY: upperRotY });
    // White folded silk pocket square & gold lapel pin on left breast
    const psPt = wpUp(0.135, chestY + 0.015, leanZ * 0.80 + 0.152);
    addBox(dynG, 'solid', psPt[0], psPt[1], psPt[2], 0.062, 0.022, 0.018, [0.94, 0.93, 0.90], { rotY: upperRotY });
    // Suit buttons along waist
    for (const byOff of [-0.17, -0.25]) {
      const btPt = wpUp(0, chestY + byOff, leanZ * 0.58 + 0.166);
      addEllipsoid(dynG, 'solid', btPt[0], btPt[1], btPt[2], 0.014, 0.014, 0.010, upperRotY, [0.10, 0.10, 0.11], 0, 5, 3);
    }
  } else {
    // Tactical chest vest plates + glowing QuantInvests / Hazmat indicator strip
    const chPt = wpUp(0, chestY - 0.14, leanZ * 0.70 + 0.165);
    addEllipsoid(dynG, 'solid', chPt[0], chPt[1], chPt[2], 0.17, 0.09, 0.055, upperRotY, [0.22, 0.21, 0.19], 0, 8, 4);
    const axPt = wpUp(0.11, chestY + 0.01, leanZ * 0.80 + 0.165);
    addBox(dynG, 'solid', axPt[0], axPt[1], axPt[2], 0.11, 0.055, 0.035, accentCol, { rotY: upperRotY, emissive: cfg.accentGlow || 0.75 });
  }

  // 3. Organic Survival Backpack + Rolled Bedroll (User) OR Twin Oxygen Tanks (Hazmat)
  if (cfg.isHazmat) {
    for (const oside of [-0.11, 0.11]) {
      const tBot = wpUp(oside, hipY + 0.12, leanZ * 0.55 - 0.22);
      const tTop = wpUp(oside, chestY + 0.12, leanZ * 0.75 - 0.22);
      addLimbSegment(dynG, 'solid', tBot, tTop, 0.082, 0.082, 8, [0.88, 0.74, 0.16]);
      addEllipsoid(dynG, 'solid', tTop[0], tTop[1], tTop[2], 0.08, 0.06, 0.08, upperRotY, [0.35, 0.38, 0.42], 0, 8, 4);
    }
  } else if (!cfg.isMobster) {
    const pkPt = wpUp(0, chestY - 0.14, leanZ * 0.65 - 0.21);
    addEllipsoid(dynG, 'solid', pkPt[0], pkPt[1], pkPt[2], 0.19, 0.24, 0.12, upperRotY, [0.27, 0.24, 0.20], 0, 10, 6);
    const bedL = wpUp(-0.20, chestY + 0.11, leanZ * 0.75 - 0.20);
    const bedR = wpUp( 0.20, chestY + 0.11, leanZ * 0.75 - 0.20);
    addLimbSegment(dynG, 'solid', bedL, bedR, 0.068, 0.068, 8, [0.39, 0.34, 0.26]); // Rolled bedroll cylinder!
  }

  // 4. Seamless Tailored Shoulder Yoke + 2-Segment Arms + Anatomical Gloved/Human Hands!
  if (!hideArms) {
    const shY = chestY + 0.055;
    // Continuous trapezius/shoulder yoke bridging seamlessly across the upper chest (ZERO detached shoulder balls!)
    const shCol = cfg.isMobster ? jacketCol : vestCol;
    addLimbSegment(dynG, 'solid', wpUp(-0.235, shY, leanZ * 0.82), wpUp(0.235, shY, leanZ * 0.82), 0.088, 0.088, 8, shCol);
    for (const [side, sw, isRight] of [[-0.240, -stride, false], [0.240, stride, true]]) {
      const shPt = wpUp(side, shY, leanZ * 0.82);
      let elPt, wrPt, palmPt;
      if (seated) {
        const tap = Math.sin(typing + (isRight ? 0 : 2.1)) * 0.022;
        elPt   = wpUp(side * 1.04, shY - 0.24, leanZ * 0.85 + 0.14);
        wrPt   = wpUp(side * 0.58, shY - 0.30 + tap, leanZ * 0.90 + 0.42);
        palmPt = wpUp(side * 0.52, shY - 0.31 + tap, leanZ * 0.92 + 0.50);
      } else if (cfg.isHazmat && isRight) {
        elPt   = wpUp(side + 0.02, shY - 0.24, leanZ * 0.85 + 0.12);
        wrPt   = wpUp(side - 0.04, shY - 0.26, leanZ * 0.90 + 0.36);
        palmPt = wpUp(side - 0.05, shY - 0.25, leanZ * 0.92 + 0.44);
      } else if (cfg.heldColor && isRight) {
        // Natural bent-elbow tablet-holding posture for the User's right arm!
        elPt   = wpUp(side + 0.03, shY - 0.25, leanZ * 0.85 + 0.08 + sw * 0.08);
        wrPt   = wpUp(side - 0.02, shY - 0.30, leanZ * 0.90 + 0.30 + sw * 0.10);
        palmPt = wpUp(side - 0.03, shY - 0.28, leanZ * 0.92 + 0.38 + sw * 0.10);
      } else {
        const elZ = sw * 0.18 - 0.04 + leanZ * 0.75;
        const elY = shY - 0.27 + Math.max(0, sw) * 0.04;
        const wrZ = sw * 0.30 + 0.11 + leanZ * 0.85;
        const wrY = elY - 0.25 + Math.max(0, sw) * 0.11;
        elPt   = wpUp(side * 1.08, elY, elZ);
        wrPt   = wpUp(side * 1.02, wrY, wrZ);
        palmPt = wpUp(side * 1.00, wrY - 0.04, wrZ + 0.06);
      }
      // Deltoid shoulder -> Bicep -> Rounded Elbow -> Forearm -> Sculpted Hand + Thumb + Curled Fingers
      addEllipsoid(dynG, 'solid', shPt[0], shPt[1], shPt[2], 0.098, 0.095, 0.098, upperRotY, cfg.isMobster ? jacketCol : vestCol, 0, 8, 5);
      addLimbSegment(dynG, 'solid', shPt, elPt, 0.076, 0.064, 8, jacketCol);
      addEllipsoid(dynG, 'solid', elPt[0], elPt[1], elPt[2], 0.064, 0.062, 0.064, upperRotY, jacketCol, 0, 7, 4);
      addLimbSegment(dynG, 'solid', elPt, wrPt, 0.062, 0.048, 8, jacketCol);
      // Rounded palm + anatomical thumb + curled finger cluster (oriented cleanly in character local space!)
      const handCol = cfg.isHazmat ? gloveCol : (cfg.isMobster ? skinCol : gloveCol);
      const tipCol  = cfg.isHazmat ? gloveCol : skinCol;
      addEllipsoid(dynG, 'solid', palmPt[0], palmPt[1], palmPt[2], 0.048, 0.038, 0.056, upperRotY, handCol, 0, 7, 4);
      const fingEnd = [palmPt[0] + (palmPt[0] - wrPt[0]) * 0.65, palmPt[1] - 0.042, palmPt[2] + (palmPt[2] - wrPt[2]) * 0.65];
      addLimbSegment(dynG, 'solid', palmPt, fingEnd, 0.035, 0.024, 6, tipCol);
      const inX = -(side > 0 ? 1 : -1) * 0.045;
      const thmEnd = [palmPt[0] + inX * uca + (palmPt[0] - wrPt[0]) * 0.45, palmPt[1] + 0.012, palmPt[2] - inX * usa + (palmPt[2] - wrPt[2]) * 0.45];
      addLimbSegment(dynG, 'solid', palmPt, thmEnd, 0.021, 0.015, 6, tipCol);
    }

    if (cfg.isHazmat) {
      const gStart = wpUp(0.20, chestY - 0.18, leanZ * 0.88 + 0.18);
      const gEnd   = wpUp(0.20, chestY - 0.16, leanZ * 0.88 + 0.88);
      addLimbSegment(dynG, 'solid', gStart, gEnd, 0.052, 0.036, 6, [0.16, 0.18, 0.20]);
      addEllipsoid(dynG, 'solid', gEnd[0], gEnd[1] + 0.03, gEnd[2], 0.032, 0.032, 0.032, upperRotY, [1.0, 0.22, 0.18], 1.0, 6, 4);
    } else if (cfg.heldColor) {
      // Sleek QuantInvests AI Companion iPad cradled cleanly in right hand!
      const pPt = wpUp(0.24, chestY - 0.18, leanZ * 0.92 + 0.44);
      addBox(dynG, 'solid', pPt[0], pPt[1], pPt[2], 0.20, 0.26, 0.032, [0.10, 0.13, 0.18], { rotY: upperRotY });
      addBox(dynG, 'solid', pPt[0], pPt[1], pPt[2], 0.16, 0.21, 0.038, cfg.heldColor, { rotY: upperRotY, emissive: 0.92 });
    }
  }

  // 5. Smooth Rounded Human Head, Tapered Neck, Curved Helmet / Fedora & Visor (Supports ±68° Alt Free-Look!)
  if (!hideHead) {
    const headYaw = Math.max(-1.18, Math.min(1.18, cfg.headYaw || 0));
    const headPitch = Math.max(-0.42, Math.min(0.42, cfg.headPitch || 0));
    const headRotY = rotY + headYaw;
    const hca2 = Math.cos(headRotY), hsa2 = Math.sin(headRotY);
    const neckBot = wpUp(0, chestY + 0.12, leanZ * 0.84);
    const headCtr = [neckBot[0], neckBot[1] + 0.22, neckBot[2]];
    const hwp = (lx, ly, lz) => [headCtr[0] + lx * hca2 + lz * hsa2, headCtr[1] + ly, headCtr[2] - lx * hsa2 + lz * hca2];
    const nodY = headPitch * 0.055;

    addLimbSegment(dynG, 'solid', neckBot, [headCtr[0], headCtr[1] - 0.08, headCtr[2]], 0.078, 0.068, 8, cfg.isHazmat ? [0.14, 0.16, 0.18] : skinCol);
    if (cfg.isHazmat) {
      addEllipsoid(dynG, 'solid', headCtr[0], headCtr[1] + 0.02, headCtr[2], 0.18, 0.20, 0.19, headRotY, [0.92, 0.78, 0.18], 0, 10, 6);
      const vp = hwp(0, 0.03 + nodY, 0.155);
      addEllipsoid(dynG, 'solid', vp[0], vp[1], vp[2], 0.135, 0.072, 0.055, headRotY, [0.18, 0.98, 1.0], 0.95, 8, 5);
      for (const fx of [-0.11, 0.11]) {
        const rp = hwp(fx, -0.07 + nodY * 0.6, 0.15);
        addEllipsoid(dynG, 'solid', rp[0], rp[1], rp[2], 0.055, 0.055, 0.06, headRotY, [0.16, 0.18, 0.20], 0, 7, 4);
      }
    } else if (cfg.isMobster) {
      // Step 75: Sculpted Realistic Human Head & Face (jawline, ears, nose, eyebrows, twin-lens gold-rimmed sunglasses, mustache, hair & fedora!)
      const hairCol = [0.11, 0.09, 0.08];
      const goldFrame = [0.84, 0.68, 0.26];
      // White dress-shirt collar ring around base of neck
      addCylinder(dynG, 'solid', neckBot[0], neckBot[1] + 0.045, neckBot[2], 0.092, 0.105, 0.065, 10, [0.92, 0.91, 0.87]);
      // Sculpted cranium + tapered lower jaw/chin
      addEllipsoid(dynG, 'solid', headCtr[0], headCtr[1] + 0.015, headCtr[2], 0.132, 0.155, 0.142, headRotY, skinCol, 0, 12, 7);
      const jawPt = hwp(0, -0.075 + nodY * 0.4, 0.032);
      addEllipsoid(dynG, 'solid', jawPt[0], jawPt[1], jawPt[2], 0.095, 0.075, 0.102, headRotY, skinCol, 0, 10, 5);
      // Tapered dark hair wrapping back & sides under the fedora
      const hairPt = hwp(0, 0.035 + nodY * 0.2, -0.036);
      addEllipsoid(dynG, 'solid', hairPt[0], hairPt[1], hairPt[2], 0.138, 0.135, 0.136, headRotY, hairCol, 0, 10, 6);
      // Left & Right sculpted ears
      for (const es of [-1, 1]) {
        const earPt = hwp(es * 0.132, -0.005 + nodY * 0.4, 0.0);
        addEllipsoid(dynG, 'solid', earPt[0], earPt[1], earPt[2], 0.022, 0.040, 0.028, headRotY, [skinCol[0]*0.93, skinCol[1]*0.90, skinCol[2]*0.88], 0, 6, 4);
      }
      // Sculpted nose bridge + nostrils
      const nosePt = hwp(0, -0.015 + nodY, 0.140);
      addEllipsoid(dynG, 'solid', nosePt[0], nosePt[1], nosePt[2], 0.022, 0.034, 0.026, headRotY, [skinCol[0]*0.95, skinCol[1]*0.92, skinCol[2]*0.90], 0, 7, 4);
      // Sleek twin-lens gold-rimmed aviator/noir sunglasses (replaces flat black brick!) + eyebrows
      for (const es of [-1, 1]) {
        const lensPt = hwp(es * 0.052, 0.022 + nodY, 0.130);
        const browPt = hwp(es * 0.054, 0.062 + nodY, 0.125);
        addEllipsoid(dynG, 'solid', lensPt[0], lensPt[1], lensPt[2], 0.044, 0.028, 0.018, headRotY, [0.06, 0.08, 0.11], 0, 8, 4);
        addEllipsoid(dynG, 'solid', browPt[0], browPt[1], browPt[2], 0.038, 0.010, 0.014, headRotY, hairCol, 0, 6, 3);
        addLimbSegment(dynG, 'solid', hwp(es * 0.095, 0.028 + nodY, 0.115), hwp(es * 0.128, 0.022 + nodY * 0.5, 0.005), 0.006, 0.006, 4, goldFrame);
      }
      addLimbSegment(dynG, 'solid', hwp(-0.020, 0.028 + nodY, 0.138), hwp(0.020, 0.028 + nodY, 0.138), 0.007, 0.007, 4, goldFrame); // Gold bridge
      // Tailored Italian mustache & subtle mouth shadow
      const mustPt = hwp(0, -0.054 + nodY, 0.132);
      addEllipsoid(dynG, 'solid', mustPt[0], mustPt[1], mustPt[2], 0.048, 0.014, 0.018, headRotY, hairCol, 0, 7, 4);
      const mouthPt = hwp(0, -0.072 + nodY, 0.124);
      addEllipsoid(dynG, 'solid', mouthPt[0], mouthPt[1], mouthPt[2], 0.032, 0.008, 0.014, headRotY, [0.46, 0.25, 0.22], 0, 6, 3);
      // Classic Italian Fedora with ribbon band
      const fedCol = cfg.fedoraCol || [0.13, 0.12, 0.14];
      const brimPt = hwp(0, 0.118 + nodY * 0.3, 0);
      addEllipsoid(dynG, 'solid', brimPt[0], brimPt[1], brimPt[2], 0.24, 0.022, 0.26, headRotY, fedCol, 0, 12, 4);
      addEllipsoid(dynG, 'solid', brimPt[0], brimPt[1] + 0.072, brimPt[2], 0.148, 0.092, 0.162, headRotY, fedCol, 0, 10, 5);
      addCylinder(dynG, 'solid', brimPt[0], brimPt[1] + 0.028, brimPt[2], 0.150, 0.155, 0.030, 10, cfg.tieCol || [0.72, 0.12, 0.15]);
    } else {
      // Sculpted Organic Survivor Head + Rounded Tactical Helmet Dome + Curved Glowing HUD Goggles
      addEllipsoid(dynG, 'solid', headCtr[0], headCtr[1], headCtr[2], 0.142, 0.172, 0.152, headRotY, skinCol, 0, 10, 6);
      const hmPt = hwp(0, 0.08 + nodY * 0.4, -0.015 - headPitch * 0.025);
      addEllipsoid(dynG, 'solid', hmPt[0], hmPt[1], hmPt[2], 0.172, 0.122, 0.184, headRotY, [0.22, 0.25, 0.22], 0, 10, 5);
      const gp = hwp(0, 0.025 + nodY, 0.138);
      addEllipsoid(dynG, 'solid', gp[0], gp[1], gp[2], 0.128, 0.048, 0.042, headRotY, [0.12, 0.15, 0.18], 0, 8, 4);
      const glp = hwp(0, 0.025 + nodY, 0.152);
      addEllipsoid(dynG, 'solid', glp[0], glp[1], glp[2], 0.102, 0.028, 0.034, headRotY, accentCol, 0.88, 8, 4);
    }
  }
}

// Detailed 3D Vehicle Interior Cockpit Renderer (1st-Person Driving View!)
// Draws painted exterior hood, leather dashboard, glowing digital gauges, QuantInvests Nav screen,
// animated 12-segment steering wheel + gloved 9-and-3 hands, gear shifter, A-pillars, rearview mirror & passenger seat!
function drawVehicleInterior(car, timeSec) {
  const cab = [], cabG = { solid: cab };
  const scr = [];
  const ca = Math.cos(car.yaw), sa = Math.sin(car.yaw);
  const wp3 = (lx, ly, lz) => [car.x + lx * ca + lz * sa, car.y + ly, car.z - lx * sa + lz * ca];

  // A. 1ST-PERSON RUST RHIB HELM COCKPIT (Inflatable Bow Tubes, Cyan Chartplotter, Helm Wheel & Throttle!)
  if (car.type === 'rhib') {
    const tubeCol = [0.22, 0.24, 0.26], consoleCol = [0.84, 0.87, 0.90], chrome = [0.76, 0.80, 0.85], glove = [0.14, 0.13, 0.13];
    for (const sgn of [-1, 1]) {
      addLimbSegment(cabG, 'solid', wp3(sgn * 1.18, 0.94, 0.0), wp3(sgn * 1.12, 1.02, 2.0), 0.36, 0.34, 8, tubeCol);
      addLimbSegment(cabG, 'solid', wp3(sgn * 1.12, 1.02, 2.0), wp3(sgn * 0.42, 1.14, 3.65), 0.34, 0.30, 7, tubeCol);
      addLimbSegment(cabG, 'solid', wp3(sgn * 0.62, 1.48, 0.56), wp3(sgn * 0.56, 2.04, 0.72), 0.03, 0.03, 5, chrome);
    }
    const [btx, bty, btz] = wp3(0, 1.16, 3.85);
    addEllipsoid(cabG, 'solid', btx, bty, btz, 0.58, 0.30, 0.44, car.yaw, tubeCol, 0, 8, 4);
    const [cx, cy, cz] = wp3(0, 1.34, 0.35);
    addBox(cabG, 'solid', cx, cy, cz, 1.08, 0.72, 0.78, consoleCol, { rotY: car.yaw });
    // Glowing Cyan Marine Chartplotter Screen + Steering Wheel + Throttle Lever!
    const [gx, gy, gz] = wp3(0.22, 1.68, 0.12);
    addBox(cabG, 'solid', gx, gy, gz, 0.40, 0.22, 0.06, [0.06, 0.12, 0.18], { rotY: car.yaw });
    const [glx, gly, glz] = wp3(0.22, 1.68, 0.08);
    addBox(cabG, 'solid', glx, gly, glz, 0.34, 0.16, 0.02, [0.00, 0.94, 1.00], { rotY: car.yaw, emissive: 0.95 });
    // RHIB Marine Helm Wheel — negative sign matches +lx=LEFT so pressing A turns top of helm LEFT!
    const wAng = -car.steer * 1.55;
    const hub = wp3(-0.18, 1.62, -0.02);
    const rhibRimPt = (ang, r = 0.17) => wp3(-0.18 + Math.cos(ang) * r, 1.62 + Math.sin(ang) * r, -0.04);
    addEllipsoid(cabG, 'solid', hub[0], hub[1], hub[2], 0.05, 0.05, 0.03, car.yaw, chrome, 0, 6, 4);
    for (let i = 0; i < 10; i++) {
      const a0 = wAng + (i / 10) * Math.PI * 2, a1 = wAng + ((i + 1) / 10) * Math.PI * 2;
      addLimbSegment(cabG, 'solid', rhibRimPt(a0), rhibRimPt(a1), 0.018, 0.018, 5, (i === 2 || i === 3) ? [0.00, 0.94, 1.00] : chrome);
    }
    for (const sp of [0, Math.PI * 2 / 3, -Math.PI * 2 / 3]) {
      addLimbSegment(cabG, 'solid', hub, rhibRimPt(wAng + sp, 0.16), 0.014, 0.012, 5, chrome);
    }
    const [tx, ty, tz] = wp3(-0.48, 1.62 + Math.min(0.10, Math.max(-0.08, car.speed * 0.004)), 0.12);
    addLimbSegment(cabG, 'solid', wp3(-0.48, 1.48, 0.12), [tx, ty, tz], 0.018, 0.018, 5, chrome);
    addEllipsoid(cabG, 'solid', tx, ty, tz, 0.04, 0.03, 0.04, car.yaw, [0.92, 0.20, 0.16], 0.35, 6, 4);
    const lHelm = rhibRimPt(wAng + 0.12, 0.17), rHelm = rhibRimPt(wAng + Math.PI - 0.12, 0.17);
    addEllipsoid(cabG, 'solid', lHelm[0], lHelm[1], lHelm[2], 0.04, 0.035, 0.04, car.yaw, glove, 0, 6, 4);
    addEllipsoid(cabG, 'solid', rHelm[0], rHelm[1], rHelm[2], 0.04, 0.035, 0.04, car.yaw, glove, 0, 6, 4);
    if (cab.length) drawDynamic(dynBuf, cab, TEX.solid, 1.0);
    return;
  }

  // B. 1ST-PERSON RUST MINICOPTER OPEN-FRAME COCKPIT (Step 115 Nano Banana Overhaul: Wide Unobstructed Horizon, Welded A-Pillars, Analog Avionics Pod, Cyclic + Collective w/ Gloved Hands & Rudder Pedals!)
  if (car.type === 'minicopter') {
    const grateBuf = [], avioBuf = [];
    const miniG = { solid: cab, grate: grateBuf, heliAvionics: avioBuf };
    const steel = [0.18, 0.20, 0.23], weldSteel = [0.27, 0.25, 0.24], rustTube = [0.36, 0.26, 0.20];
    const gunmetal = [0.11, 0.13, 0.16], accent = [0.98, 0.78, 0.16], glove = [0.18, 0.15, 0.12], gripCol = [0.09, 0.10, 0.12];
    const gPilot = (typeof SurvivalSystem !== 'undefined' && SurvivalSystem.getGear) ? SurvivalSystem.getGear() : null;
    const sleeveCol = gPilot && gPilot.jacketCol ? gPilot.jacketCol : [0.28, 0.24, 0.18];

    // 1. Wide-Splayed Welded Tubular Roll-Cage framing ONLY the far-left & far-right viewport edges (zero center obstruction!)
    for (const sgn of [-1, 1]) {
      // Main outer A-pillar sweeping cleanly along far screen margins (+lx = left, -lx = right)
      addLimbSegment(miniG, 'solid', wp3(sgn * 0.64, 0.86, 0.94), wp3(sgn * 0.86, 1.54, 0.56), 0.036, 0.034, 7, weldSteel);
      addLimbSegment(miniG, 'solid', wp3(sgn * 0.86, 1.54, 0.56), wp3(sgn * 0.66, 2.02, 0.34), 0.034, 0.034, 7, rustTube);
      // Bolted gusset clamp sleeves at mid-pillar & top brow joint
      addLimbSegment(miniG, 'solid', wp3(sgn * 0.83, 1.46, 0.60), wp3(sgn * 0.87, 1.58, 0.54), 0.044, 0.044, 7, steel);
      addLimbSegment(miniG, 'solid', wp3(sgn * 0.69, 1.96, 0.36), wp3(sgn * 0.64, 2.04, 0.33), 0.043, 0.043, 7, steel);
      // Side waist tubular guard rail + lower floor frame rail
      addLimbSegment(miniG, 'solid', wp3(sgn * 0.64, 0.86, 0.94), wp3(sgn * 0.72, 1.00, 0.06), 0.032, 0.032, 6, rustTube);
      addLimbSegment(miniG, 'solid', wp3(sgn * 0.52, 0.68, 0.98), wp3(sgn * 0.58, 0.70, 0.05), 0.028, 0.028, 6, steel);
      // Low curved front nose bumper hoop sweeping neatly BELOW the horizon & avionics pod
      addLimbSegment(miniG, 'solid', wp3(sgn * 0.64, 0.86, 0.94), wp3(sgn * 0.34, 0.91, 1.06), 0.028, 0.026, 6, weldSteel);
      // Upturned tubular landing skid tips peeking cleanly at bottom-left & bottom-right corners
      addLimbSegment(miniG, 'solid', wp3(sgn * 0.72, 0.42, 0.78), wp3(sgn * 0.76, 0.56, 1.38), 0.036, 0.034, 6, steel);
      addLimbSegment(miniG, 'solid', wp3(sgn * 0.76, 0.56, 1.38), wp3(sgn * 0.78, 0.76, 1.54), 0.034, 0.030, 6, rustTube);
    }
    // High upper brow crossbar well above the skyline + lower bumper bridge
    addLimbSegment(miniG, 'solid', wp3(-0.66, 2.02, 0.34), wp3(0.66, 2.02, 0.34), 0.032, 0.032, 6, weldSteel);
    addLimbSegment(miniG, 'solid', wp3(-0.34, 0.91, 1.06), wp3(0.34, 0.91, 1.06), 0.026, 0.026, 6, steel);

    // 2. Perforated Anti-Slip Steel Floorplate (`TEX.grate`), Center Rib & Articulated Anti-Torque Rudder Pedals!
    const [flx, fly, flz] = wp3(0, 0.69, 0.62);
    addBox(miniG, 'grate', flx, fly, flz, 0.98, 0.035, 0.92, [0.46, 0.42, 0.38], { rotY: car.yaw, uvTile: 1.4 });
    const [rbx, rby, rbz] = wp3(0, 0.71, 0.62);
    addBox(miniG, 'solid', rbx, rby, rbz, 0.14, 0.04, 0.92, rustTube, { rotY: car.yaw });
    for (const sgn of [-1, 1]) {
      const pedShift = sgn * (car.steer || 0) * 0.05;
      addLimbSegment(miniG, 'solid', wp3(sgn * 0.25, 0.70, 0.84 + pedShift), wp3(sgn * 0.25, 0.84, 0.88 + pedShift), 0.016, 0.014, 5, steel);
      const [pdx, pdy, pdz] = wp3(sgn * 0.25, 0.87, 0.89 + pedShift);
      addBox(miniG, 'solid', pdx, pdy, pdz, 0.11, 0.12, 0.022, [0.24, 0.25, 0.28], { rotY: car.yaw });
    }

    // 3. Low-Mounted Salvaged Analog & Backlit Avionics Console Pod (`TEX.heliAvionics`) on Welded Pedestal Stanchion!
    addLimbSegment(miniG, 'solid', wp3(-0.08, 0.70, 0.76), wp3(-0.08, 0.96, 0.76), 0.020, 0.018, 5, steel);
    addLimbSegment(miniG, 'solid', wp3( 0.08, 0.70, 0.76), wp3( 0.08, 0.96, 0.76), 0.020, 0.018, 5, steel);
    // Braided red & dark instrumentation wiring loops tucked underneath the console
    addLimbSegment(miniG, 'solid', wp3(-0.11, 0.95, 0.74), wp3(-0.14, 0.72, 0.80), 0.008, 0.008, 4, [0.76, 0.18, 0.14]);
    addLimbSegment(miniG, 'solid', wp3( 0.11, 0.95, 0.74), wp3( 0.14, 0.72, 0.80), 0.008, 0.008, 4, [0.14, 0.16, 0.20]);
    const [px, py, pz] = wp3(0, 1.05, 0.74);
    addBox(miniG, 'solid', px, py, pz, 0.39, 0.21, 0.075, gunmetal, { rotY: car.yaw });
    const [phx, phy, phz] = wp3(0, 1.158, 0.725);
    addBox(miniG, 'solid', phx, phy, phz, 0.40, 0.018, 0.105, weldSteel, { rotY: car.yaw }); // Glare shield lip
    const [pfx, pfy, pfz] = wp3(0, 1.05, 0.70);
    addBox(miniG, 'heliAvionics', pfx, pfy, pfz, 0.365, 0.185, 0.008, [1, 1, 1], { rotY: car.yaw, uvStretch: true, emissive: 0.76 });
    // Live Dynamic LGF Fuel Bar Strip along the lower bezel lip (turns red when LGF < 22%!)
    const fuelFrac = Math.max(0.06, Math.min(1.0, (car.fuel || 0) / 100));
    const [flbx, flby, flbz] = wp3(0, 0.946, 0.70);
    addBox(miniG, 'solid', flbx, flby, flbz, 0.34, 0.018, 0.012, [0.05, 0.06, 0.08], { rotY: car.yaw });
    const [flgx, flgy, flgz] = wp3((1 - fuelFrac) * 0.16, 0.946, 0.692);
    addBox(miniG, 'solid', flgx, flgy, flgz, 0.32 * fuelFrac, 0.012, 0.008, car.fuel < 22 ? [1.0, 0.22, 0.18] : [0.14, 0.95, 0.56], { rotY: car.yaw, emissive: 0.95 });

    // 4. Sculpted Center Cyclic Flight Stick + Right Gloved Hand & Forearm Sleeve (tilts live with steering & airspeed!)
    const stX = (car.steer || 0) * 0.08, stZ = Math.max(-0.07, Math.min(0.07, (car.speed || 0) * 0.0025));
    const stickBase = wp3(0, 0.72, 0.34);
    const stickMid  = wp3(stX * 0.55, 0.96, 0.35 + stZ * 0.55);
    const stickTop  = wp3(stX, 1.13, 0.36 + stZ);
    const [sbx, sby, sbz] = wp3(0, 0.76, 0.34);
    addCylinder(miniG, 'solid', sbx, sby, sbz, 0.036, 0.052, 0.09, 8, gripCol); // Rubber accordion boot
    addLimbSegment(miniG, 'solid', stickBase, stickMid, 0.016, 0.014, 6, [0.58, 0.62, 0.66]); // Chrome shaft
    addLimbSegment(miniG, 'solid', stickMid, stickTop, 0.024, 0.026, 7, gripCol); // Ribbed pistol grip
    const [btx, bty, btz] = wp3(stX + 0.015, 1.145, 0.355 + stZ);
    addEllipsoid(miniG, 'solid', btx, bty, btz, 0.012, 0.012, 0.012, car.yaw, [0.96, 0.18, 0.14], 0.85, 6, 4); // Red PTT button
    // Right Gloved Hand gripping Cyclic Stick + Right Forearm Sleeve extending down-right (-lx = right)
    const rWrist = wp3(stX - 0.045, 1.03, 0.28 + stZ * 0.7);
    const rElbow = wp3(-0.22, 0.84, -0.06);
    addEllipsoid(miniG, 'solid', stickTop[0] - 0.012 * ca, stickTop[1] - 0.035, stickTop[2] + 0.012 * sa, 0.044, 0.042, 0.046, car.yaw, glove, 0, 7, 5);
    addLimbSegment(miniG, 'solid', rWrist, rElbow, 0.038, 0.052, 7, sleeveCol);

    // 5. Left-Side Collective Pitch / Throttle Lever + Left Gloved Hand & Forearm (+lx = left)
    const climbLift = Math.max(-0.04, Math.min(0.08, (car.vy || 0) * 0.008));
    const colBase = wp3(0.46, 0.78, 0.14);
    const colGrip = wp3(0.44, 1.07 + climbLift, 0.38);
    addLimbSegment(miniG, 'solid', colBase, colGrip, 0.018, 0.022, 6, steel);
    addLimbSegment(miniG, 'solid', wp3(0.44, 1.05 + climbLift, 0.34), wp3(0.42, 1.08 + climbLift, 0.44), 0.026, 0.024, 7, gripCol);
    addEllipsoid(miniG, 'solid', colGrip[0], colGrip[1] + 0.01, colGrip[2], 0.044, 0.038, 0.048, car.yaw, glove, 0, 7, 5);
    addLimbSegment(miniG, 'solid', wp3(0.46, 1.04 + climbLift, 0.30), wp3(0.48, 0.84, -0.06), 0.038, 0.052, 7, sleeveCol);

    // 6. Overhead Spinning Main Rotor Blades passing cleanly across the top edge of the open canopy!
    const [mhx, mhy, mhz] = wp3(0, 2.22, 0.32);
    const rSpin = (car.rotorSpd || 0) > 1.5;
    addBox(miniG, 'solid', mhx, mhy, mhz, 6.2, 0.032, rSpin ? 0.22 : 0.18, [0.11, 0.13, 0.17], { rotY: car.rotorAngle || 0 });
    if (rSpin) {
      addBox(miniG, 'solid', mhx, mhy - 0.01, mhz, 0.20, 0.022, 6.2, [0.14, 0.16, 0.20], { rotY: (car.rotorAngle || 0) + 0.55 });
    }

    if (cab.length) drawDynamic(dynBuf, cab, TEX.solid, 1.0);
    if (grateBuf.length) drawDynamic(dynBuf, grateBuf, TEX.grate, 1.0);
    if (avioBuf.length) drawDynamic(dynBuf, avioBuf, TEX.heliAvionics, 1.0);
    return;
  }

  const isSuv = car.type === 'suv';
  const isCab = car.type === 'cab';
  const isPolice = car.type === 'police';
  const isFire = car.type === 'fire';
  const baseY = isFire ? 0.68 : (isSuv ? 0.18 : 0.0);

  const leather = [0.11, 0.12, 0.14];
  const dashTop = [0.08, 0.09, 0.11];
  const trimCol = [0.22, 0.25, 0.29];
  const chrome  = [0.74, 0.78, 0.82];
  const accent  = isFire ? [1.0, 0.20, 0.16] : (isPolice ? [0.14, 0.56, 1.0] : (isCab ? [0.98, 0.78, 0.14] : [0.00, 0.95, 1.00]));
  const glove   = [0.14, 0.13, 0.13];
  const skin    = [0.78, 0.61, 0.49];

  // 1. Visible Painted Sloped Hood extending out beyond the windshield (in exact car paint color!)
  const hY = 0.90 + baseY;
  const hBL = wp3(-0.78, hY, 0.76), hBR = wp3(0.78, hY, 0.76);
  const hFL = wp3(-0.70, hY - 0.12, 2.15), hFR = wp3(0.70, hY - 0.12, 2.15);
  pushQ(cab, hBL, hBR, hFR, hFL, [0, 0.98, 0.15], [0,0],[1,0],[1,1],[0,1], car.bodyCol, 0);
  // Subtle raised hood contour lines + chrome nose ornament
  addLimbSegment(cabG, 'solid', wp3(-0.42, hY + 0.015, 0.82), wp3(-0.38, hY - 0.10, 2.08), 0.025, 0.020, 5, [car.bodyCol[0]*1.15, car.bodyCol[1]*1.15, car.bodyCol[2]*1.15]);
  addLimbSegment(cabG, 'solid', wp3( 0.42, hY + 0.015, 0.82), wp3( 0.38, hY - 0.10, 2.08), 0.025, 0.020, 5, [car.bodyCol[0]*1.15, car.bodyCol[1]*1.15, car.bodyCol[2]*1.15]);

  // 2. Sculpted Leather Dashboard Cowl, Hooded Digital Instrument Cluster & Center Infotainment Console
  const [dx, dy, dz] = wp3(0, 0.82 + baseY, 0.56);
  addBox(cabG, 'solid', dx, dy, dz, 1.54, 0.30, 0.46, dashTop, { rotY: car.yaw });
  const [tx, ty, tz] = wp3(0, 0.84 + baseY, 0.34);
  addBox(cabG, 'solid', tx, ty, tz, 1.50, 0.035, 0.04, accent, { rotY: car.yaw, emissive: 0.85 }); // Ambient cabin LED strip
  // Hooded Driver Instrument Cluster Binnacle (directly in front of steering wheel at lx = +0.42!)
  const [gx, gy, gz] = wp3(0.42, 0.99 + baseY, 0.50);
  addBox(cabG, 'solid', gx, gy, gz, 0.44, 0.16, 0.24, leather, { rotY: car.yaw });
  const [gsx, gsy, gsz] = wp3(0.42, 0.97 + baseY, 0.38);
  addBox(cabG, 'solid', gsx, gsy, gsz, 0.38, 0.11, 0.03, [0.04, 0.08, 0.14], { rotY: car.yaw });
  // Live Speed & RPM Glowing Bars inside the 3D Instrument Cluster!
  const rpmFrac = Math.min(1.0, Math.abs(car.speed) / Math.max(1, car.maxSpd));
  const [rsx, rsy, rsz] = wp3(0.42, 0.99 + baseY, 0.36);
  addBox(cabG, 'solid', rsx, rsy, rsz, 0.32 * Math.max(0.15, rpmFrac), 0.035, 0.02, car.boost ? [0.00, 0.96, 1.00] : [0.00, 0.92, 0.50], { rotY: car.yaw, emissive: 1.0 });

  // Center Infotainment Navigation Display (TEX.qiScreen) + Yellow TLC Taxi Meter if Yellow Cab!
  const [nx, ny, nz] = wp3(-0.02, 0.94 + baseY, 0.44);
  addBox(cabG, 'solid', nx, ny, nz, 0.36, 0.23, 0.06, trimCol, { rotY: car.yaw });
  // Screen quad facing back toward driver (-Z in car space!)
  const sw = 0.16, sh = 0.095;
  const sBL = wp3(-0.02 + sw, 0.94 + baseY - sh, 0.405), sBR = wp3(-0.02 - sw, 0.94 + baseY - sh, 0.405);
  const sTL = wp3(-0.02 + sw, 0.94 + baseY + sh, 0.405), sTR = wp3(-0.02 - sw, 0.94 + baseY + sh, 0.405);
  pushQ(scr, sBL, sBR, sTR, sTL, [-sa, 0, -ca], [0,1],[1,1],[1,0],[0,0], [1,1,1], 0.92);
  if (isCab) {
    const [mx, my, mz] = wp3(-0.02, 1.11 + baseY, 0.48);
    addBox(cabG, 'solid', mx, my, mz, 0.24, 0.10, 0.12, [0.14, 0.14, 0.16], { rotY: car.yaw });
    addBox(cabG, 'solid', mx - sa * 0.06, my, mz - ca * 0.06, 0.19, 0.05, 0.02, [1.0, 0.82, 0.14], { rotY: car.yaw, emissive: 1.0 });
  }

  // 3. Center Console, Cupholders & Animated Automatic Gear Shifter Stalk (tilts with R / P / D!)
  const [ccx, ccy, ccz] = wp3(0.0, 0.62 + baseY, 0.08);
  addBox(cabG, 'solid', ccx, ccy, ccz, 0.30, 0.22, 0.92, leather, { rotY: car.yaw });
  const shiftTilt = car.speed < -0.4 ? 0.06 : (car.speed > 0.4 ? -0.05 : 0.0);
  const shBase = wp3(0.02, 0.72 + baseY, 0.22);
  const shTop  = wp3(0.02, 0.87 + baseY, 0.22 + shiftTilt);
  addLimbSegment(cabG, 'solid', shBase, shTop, 0.016, 0.014, 6, chrome);
  addEllipsoid(cabG, 'solid', shTop[0], shTop[1], shTop[2], 0.036, 0.028, 0.042, car.yaw, leather, 0, 7, 4);

  // 4. ANIMATED 12-SEGMENT 3D STEERING WHEEL + DRIVER'S GLOVED HANDS GRIPPING 9-AND-3!
  {
    const swX = 0.42, swY = 0.92 + baseY, swZ = 0.20;
    const swRad = 0.175;
    // Negative sign matches +lx=LEFT: pressing A (car.steer > 0) turns the top of the wheel LEFT!
    const wheelAngle = -car.steer * 1.40; // Smooth ~80° lock-to-lock so 9-and-3 hands never cross awkwardly!
    const tiltCos = Math.cos(0.32), tiltSin = Math.sin(0.32); // Authentic 18° driver steering column tilt
    const swPt = (ang, r = swRad) => {
      const lx = Math.cos(ang) * r;
      const ly = Math.sin(ang) * r;
      return wp3(swX + lx, swY + ly * tiltCos, swZ + ly * tiltSin);
    };
    // Steering column shaft + center horn boss + cyan QuantInvests badge
    addLimbSegment(cabG, 'solid', wp3(swX, swY + 0.02, swZ + 0.26), wp3(swX, swY, swZ + 0.02), 0.038, 0.044, 8, trimCol);
    const hubC = wp3(swX, swY, swZ);
    addEllipsoid(cabG, 'solid', hubC[0], hubC[1], hubC[2], 0.058, 0.058, 0.035, car.yaw, leather, 0, 8, 5);
    addEllipsoid(cabG, 'solid', hubC[0] - sa * 0.03, hubC[1], hubC[2] - ca * 0.03, 0.022, 0.022, 0.012, car.yaw, accent, 0.95, 6, 4);
    // 12-segment circular steering wheel rim
    for (let i = 0; i < 12; i++) {
      const a0 = wheelAngle + (i / 12) * Math.PI * 2;
      const a1 = wheelAngle + ((i + 1) / 12) * Math.PI * 2;
      addLimbSegment(cabG, 'solid', swPt(a0), swPt(a1), 0.019, 0.019, 6, (i === 2 || i === 3) ? accent : leather, (i === 2 || i === 3) ? 0.35 : 0);
    }
    // 3 Sport Spokes rotating with steering wheel
    for (const spAng of [0, Math.PI, -Math.PI / 2]) {
      addLimbSegment(cabG, 'solid', hubC, swPt(wheelAngle + spAng, swRad - 0.01), 0.016, 0.014, 6, chrome);
    }
    // Driver's Left & Right Hands & Forearms physically gripping the wheel at 9-and-3 (Adapts to NS-5 Android Chassis!)
    const isAndrDrv = (typeof SurvivalSystem !== 'undefined' && SurvivalSystem.getGear && SurvivalSystem.getGear().isAndroid);
    const drvSleeve = isAndrDrv ? [0.62, 0.66, 0.70] : [0.22, 0.25, 0.21];
    const drvHand   = isAndrDrv ? [0.20, 0.23, 0.27] : glove;
    const drvKnuck  = isAndrDrv ? [0.66, 0.70, 0.74] : skin;
    const lGrip = swPt(wheelAngle + 0.10, swRad);         // Left side (+lx)
    const rGrip = swPt(wheelAngle + Math.PI - 0.10, swRad); // Right side (-lx)
    addLimbSegment(cabG, 'solid', wp3(swX + 0.34, swY - 0.26, swZ - 0.24), lGrip, 0.042, 0.032, 7, drvSleeve, 0);
    addLimbSegment(cabG, 'solid', wp3(swX - 0.34, swY - 0.26, swZ - 0.24), rGrip, 0.042, 0.032, 7, drvSleeve, 0);
    addEllipsoid(cabG, 'solid', lGrip[0], lGrip[1], lGrip[2], 0.036, 0.034, 0.040, car.yaw, drvHand, 0, 7, 4);
    addEllipsoid(cabG, 'solid', rGrip[0], rGrip[1], rGrip[2], 0.036, 0.034, 0.040, car.yaw, drvHand, 0, 7, 4);
    addEllipsoid(cabG, 'solid', lGrip[0], lGrip[1] + 0.015, lGrip[2], 0.022, 0.018, 0.022, car.yaw, drvKnuck, 0, 6, 3);
    addEllipsoid(cabG, 'solid', rGrip[0], rGrip[1] + 0.015, rGrip[2], 0.022, 0.018, 0.022, car.yaw, drvKnuck, 0, 6, 3);
  }

  // 5. Angled A-Pillars, Roof Headliner, Suspended Rearview Mirror, Side Doors, Wing Mirrors & Passenger Seat!
  const roofY = isFire ? 2.28 : (isSuv ? 1.68 : 1.42);
  for (const sgn of [-1, 1]) {
    // Angled A-pillars framing the windshield
    addLimbSegment(cabG, 'solid', wp3(sgn * 0.78, 0.90 + baseY, 0.74), wp3(sgn * 0.68, roofY, 0.14), 0.048, 0.042, 6, dashTop);
    // Interior door panels & armrests on left & right sides
    const [dpx, dpy, dpz] = wp3(sgn * 0.84, 0.74 + baseY, -0.05);
    addBox(cabG, 'solid', dpx, dpy, dpz, 0.10, 0.44, 1.38, leather, { rotY: car.yaw });
    // Exterior side wing mirrors visible right outside both front windows!
    const mP = wp3(sgn * 1.02, 0.96 + baseY, 0.56);
    addLimbSegment(cabG, 'solid', wp3(sgn * 0.84, 0.92 + baseY, 0.58), mP, 0.022, 0.022, 5, trimCol);
    addEllipsoid(cabG, 'solid', mP[0], mP[1], mP[2], 0.09, 0.06, 0.06, car.yaw, car.bodyCol, 0, 7, 4);
  }
  // Roof headliner visor strip & suspended center rearview mirror
  const [rfx, rfy, rfz] = wp3(0, roofY + 0.02, -0.22);
  addBox(cabG, 'solid', rfx, rfy, rfz, 1.42, 0.06, 0.92, [0.16, 0.17, 0.19], { rotY: car.yaw });
  const [rmx, rmy, rmz] = wp3(0, roofY - 0.12, 0.24);
  addLimbSegment(cabG, 'solid', wp3(0, roofY, 0.20), [rmx, rmy + 0.04, rmz], 0.015, 0.015, 5, trimCol);
  addBox(cabG, 'solid', rmx, rmy, rmz, 0.26, 0.075, 0.04, [0.09, 0.13, 0.18], { rotY: car.yaw });
  // Leather Passenger Seat & Headrest on the right side (lx = -0.42) when you glance right!
  const [psx, psy, psz] = wp3(-0.42, 0.86 + baseY, -0.34);
  addBox(cabG, 'solid', psx, psy, psz, 0.48, 0.62, 0.16, leather, { rotY: car.yaw });
  addEllipsoid(cabG, 'solid', psx, psy + 0.40, psz, 0.15, 0.12, 0.08, car.yaw, leather, 0, 7, 4);

  if (cab.length) drawDynamic(dynBuf, cab, TEX.solid, 1.0);
  if (scr.length) drawDynamic(dynBuf, scr, TEX.qiScreen, 1.0);
}

// Sculpted Anatomical First-Person Forearms, Fingered Gloved Hands & Live QuantInvests AI iPad!
// Uses true angled tapered sleeves (addLimbSegment) & sculpted palms/knuckles/fingers (ZERO blocky hands!)
function drawFPSViewmodel(camPos, activeYaw, pitch, timeSec, ms) {
  const vm = [], vmG = { solid: vm };
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const fx = -Math.sin(activeYaw) * cp, fy = sp, fz = -Math.cos(activeYaw) * cp;
  const rx =  Math.cos(activeYaw),       ry = 0,  rz = -Math.sin(activeYaw);
  const ux =  ry * fz - rz * fy,         uy = rz * fx - rx * fz, uz = rx * fy - ry * fx;

  const lagX = Math.max(-0.024, Math.min(0.024, (player.glanceVelX || 0) * 0.028));
  const lagY = Math.max(-0.016, Math.min(0.016, -(player.glanceVelY || 0) * 0.022));
  const swayX = Math.cos(player.bobPhase * 0.5) * player.bobAmt * 0.52 + lagX;
  const swayY = Math.abs(Math.sin(player.bobPhase * 0.5)) * player.bobAmt * 0.60 + lagY;
  const idleY = Math.sin(timeSec * 2.1) * 0.0055;
  const idleX = Math.cos(timeSec * 1.35) * 0.003;
  const sprintTuck = (player.leanAmt || 0) * 0.045;
  const crouchIn = (player.crouchAmt || 0) * 0.025;
  const kick = player.actionKick * 0.11;

  // Convert local camera-space (lx=right, ly=up, lz=forward) to world-space [x,y,z]
  const camPt = (lx, ly, lz) => [
    camPos[0] + rx * lx + ux * ly + fx * lz,
    camPos[1] + ry * lx + uy * ly + fy * lz,
    camPos[2] + rz * lx + uz * ly + fz * lz
  ];

  // Oriented camera-space box (for crisp iPad bezel & keycard hardware)
  const addCamBox = (lx, ly, lz, w, h, d, col, em = 0) => {
    const cx = camPos[0] + rx * lx + ux * ly + fx * lz;
    const cy = camPos[1] + ry * lx + uy * ly + fy * lz;
    const cz = camPos[2] + rz * lx + uz * ly + fz * lz;
    const hw = w/2, hh = h/2, hd = d/2;
    const pt = (ax, ay, az) => [
      cx + rx*ax + ux*ay + fx*az,
      cy + ry*ax + uy*ay + fy*az,
      cz + rz*ax + uz*ay + fz*az
    ];
    const rn = (ax, ay, az) => [rx*ax + ux*ay + fx*az, ry*ax + uy*ay + fy*az, rz*ax + uz*ay + fz*az];
    pushQ(vm, pt(-hw,-hh,hd),  pt(hw,-hh,hd),  pt(hw,hh,hd),  pt(-hw,hh,hd),  rn(0,0,1),  [0,0],[1,0],[1,1],[0,1], col, em);
    pushQ(vm, pt(hw,-hh,-hd),  pt(-hw,-hh,-hd),pt(-hw,hh,-hd),pt(hw,hh,-hd),  rn(0,0,-1), [0,0],[1,0],[1,1],[0,1], col, em);
    pushQ(vm, pt(hw,-hh,hd),   pt(hw,-hh,-hd), pt(hw,hh,-hd), pt(hw,hh,hd),   rn(1,0,0),  [0,0],[1,0],[1,1],[0,1], col, em);
    pushQ(vm, pt(-hw,-hh,-hd), pt(-hw,-hh,hd), pt(-hw,hh,hd), pt(-hw,hh,-hd), rn(-1,0,0), [0,0],[1,0],[1,1],[0,1], col, em);
    pushQ(vm, pt(-hw,hh,hd),   pt(hw,hh,hd),   pt(hw,hh,-hd), pt(-hw,hh,-hd), rn(0,1,0),  [0,0],[1,0],[1,1],[0,1], col, em);
    pushQ(vm, pt(-hw,-hh,-hd), pt(hw,-hh,-hd), pt(hw,-hh,hd), pt(-hw,-hh,hd), rn(0,-1,0), [0,0],[1,0],[1,1],[0,1], col, em);
  };

  // Step 70 (Nano Banana Anti-Cartoon): Satin Brushed-Titanium / Ceramic Plates over Dark Carbon-Weave Palm & Gunmetal Joints!
  const isAndroidVM = (typeof SurvivalSystem !== 'undefined' && SurvivalSystem.getGear && SurvivalSystem.getGear().isAndroid);
  const sleeve = isAndroidVM ? [0.64, 0.68, 0.72] : [0.22, 0.25, 0.21];
  const cuff   = isAndroidVM ? [0.13, 0.15, 0.19] : [0.14, 0.15, 0.17];
  const glove  = isAndroidVM ? [0.19, 0.22, 0.26] : [0.14, 0.13, 0.13];
  const skin   = isAndroidVM ? [0.68, 0.72, 0.76] : [0.74, 0.57, 0.45];
  const vmEm   = 0.0;
  const drawGlovedHand = (wx, wy, wz, sideSign, gripTight = 0.0) => {
    // sideSign: -1 for Left Hand, +1 for Right Hand
    const wrist = camPt(wx, wy, wz);
    const palm  = camPt(wx - sideSign * 0.018, wy + 0.022, wz + 0.068);
    const knuck = camPt(wx - sideSign * 0.024, wy + 0.036, wz + 0.118);

    // Tapered organic palm (wrist -> palm -> knuckle ridge — Step 99 lean tessellation saves ~6k dynV/frame!)
    addLimbSegment(vmG, 'solid', wrist, palm, 0.044, 0.048, 7, glove, isAndroidVM ? 0.06 : 0);
    addLimbSegment(vmG, 'solid', palm, knuck, 0.047, 0.040, 7, isAndroidVM ? sleeve : glove, vmEm);
    addEllipsoid(vmG, 'solid', palm[0], palm[1], palm[2], 0.046, 0.036, 0.052, activeYaw, isAndroidVM ? sleeve : glove, vmEm, 6, 4);

    // Opposable Anatomical Thumb (2 segments + articulated tip)
    const thBase = camPt(wx - sideSign * 0.042, wy + 0.026, wz + 0.058);
    const thMid  = camPt(wx - sideSign * 0.072, wy + 0.052, wz + 0.095);
    const thTip  = camPt(wx - sideSign * (0.082 - gripTight * 0.018), wy + 0.072, wz + 0.132);
    addLimbSegment(vmG, 'solid', thBase, thMid, 0.018, 0.015, 5, glove, isAndroidVM ? 0.06 : 0);
    addLimbSegment(vmG, 'solid', thMid, thTip, 0.014, 0.011, 5, skin, vmEm);
    addEllipsoid(vmG, 'solid', thTip[0], thTip[1], thTip[2], 0.011, 0.011, 0.012, activeYaw, skin, vmEm, 5, 3);

    // 4 Individual Curled Fingers (Index, Middle, Ring, Pinky)
    const fingerSpecs = [
      { offX: -0.028, len: 0.062, curl: 0.024 + gripTight * 0.020 }, // Index
      { offX: -0.009, len: 0.068, curl: 0.028 + gripTight * 0.022 }, // Middle
      { offX:  0.010, len: 0.063, curl: 0.032 + gripTight * 0.024 }, // Ring
      { offX:  0.027, len: 0.050, curl: 0.035 + gripTight * 0.024 }  // Pinky
    ];
    for (const f of fingerSpecs) {
      const fx0 = wx - sideSign * (0.022 - f.offX);
      const pBase = camPt(fx0, wy + 0.038, wz + 0.114);
      const pMid  = camPt(fx0 - sideSign * 0.004, wy + 0.044 - f.curl * 0.45, wz + 0.114 + f.len * 0.55);
      const pTip  = camPt(fx0 - sideSign * (0.010 + gripTight * 0.012), wy + 0.032 - f.curl * 1.15, wz + 0.114 + f.len * 0.92);
      addLimbSegment(vmG, 'solid', pBase, pMid, 0.0115, 0.0098, 5, glove, isAndroidVM ? 0.06 : 0);
      addLimbSegment(vmG, 'solid', pMid, pTip, 0.0095, 0.0078, 5, skin, vmEm);
      addEllipsoid(vmG, 'solid', pTip[0], pTip[1], pTip[2], 0.0078, 0.0078, 0.0085, activeYaw, skin, vmEm, 5, 3);
    }
  };

  // --- LEFT ANGLED FOREARM & ANATOMICAL STEADYING HAND ---
  const lxOff = -0.36 + swayX * 0.72 + idleX + crouchIn, lyOff = -0.34 - swayY + idleY - sprintTuck * 0.5, lzOff = 0.50 + sprintTuck;
  const lElbow = camPt(lxOff - 0.26, lyOff - 0.24, lzOff - 0.32);
  const lCuff  = camPt(lxOff - 0.02, lyOff - 0.02, lzOff - 0.02);
  const lWrist = camPt(lxOff + 0.01, lyOff + 0.01, lzOff + 0.04);
  addLimbSegment(vmG, 'solid', lElbow, lCuff, 0.068, 0.056, 7, sleeve, vmEm);
  addLimbSegment(vmG, 'solid', lCuff, lWrist, 0.058, 0.047, 7, cuff);
  drawGlovedHand(lxOff + 0.01, lyOff + 0.01, lzOff + 0.04, -1, 0.25);

  // --- RIGHT ANGLED FOREARM, TACTICAL WATCH & ANATOMICAL HAND HOLDING QUANTINVESTS AI iPAD ---
  const rxOff = 0.34 + swayX + idleX - crouchIn, ryOff = -0.31 - swayY + idleY + kick * 0.22 - sprintTuck * 0.4, rzOff = 0.50 + kick - sprintTuck * 0.3;
  const rElbow = camPt(rxOff + 0.26, ryOff - 0.24, rzOff - 0.32);
  const rCuff  = camPt(rxOff + 0.02, ryOff - 0.02, rzOff - 0.02);
  const rWatch = camPt(rxOff + 0.00, ryOff + 0.00, rzOff + 0.025);
  const rWrist = camPt(rxOff - 0.01, ryOff + 0.01, rzOff + 0.05);
  addLimbSegment(vmG, 'solid', rElbow, rCuff, 0.068, 0.056, 7, sleeve, vmEm);
  addLimbSegment(vmG, 'solid', rCuff, rWrist, 0.058, 0.047, 7, cuff);
  // Restrained Tactical Wrist Telemetry Band wrapped cleanly around the right wrist!
  addLimbSegment(vmG, 'solid', rWatch, rWrist, 0.052, 0.051, 7, [0.14, 0.68, 0.78], 0.52);
  drawGlovedHand(rxOff - 0.01, ryOff + 0.01, rzOff + 0.05, 1, 0.85);

  // Step 108: Render Currently Equipped Tactical Belt Item in 3D Right Hand ([1] AI iPad, [2] EMP Emitter, [3] Medkit, [4] Water, [5] Supply Signal, [6] Fishing Rod!)
  const eqSlot = player.equippedSlot || 1;
  const padX = rxOff - 0.015, padY = ryOff + 0.095, padZ = rzOff + 0.23;
  const scr = [];
  if (eqSlot === 1) {
    // [1] Ruggedized Matte-Obsidian Tactical AI Tablet Chassis + Corner Bumpers + Live TEX.ipadScreen
    const cardCol = ms.inv.red ? [0.88, 0.22, 0.18] : ms.inv.blue ? [0.22, 0.58, 0.88] : ms.inv.green ? [0.22, 0.78, 0.38] : null;
    addCamBox(padX, padY, padZ, 0.172, 0.204, 0.018, [0.09, 0.11, 0.14]);
    addCamBox(padX, padY, padZ - 0.006, 0.162, 0.192, 0.006, [0.18, 0.22, 0.27]);
    for (const bx of [-0.084, 0.084]) for (const by of [-0.099, 0.099]) {
      addCamBox(padX + bx, padY + by, padZ - 0.002, 0.018, 0.018, 0.022, [0.14, 0.17, 0.21]);
    }
    addCamBox(padX + 0.058, padY + 0.089, padZ - 0.0115, 0.022, 0.007, 0.004, ms.inv.gpu > 0 ? [0.12, 0.82, 0.46] : [0.56, 0.34, 0.82], 0.82);
    if (cardCol) {
      addCamBox(padX - 0.064, padY + 0.100, padZ + 0.004, 0.066, 0.044, 0.010, [0.08, 0.10, 0.14]);
      addCamBox(padX - 0.064, padY + 0.100, padZ - 0.002, 0.055, 0.032, 0.006, cardCol, 0.72);
    }
    const sw = 0.144 * 0.5, sh = 0.172 * 0.5, sz = padZ - 0.011;
    const ptS = (lx, ly) => camPt(padX + lx, padY + ly, sz);
    pushQ(scr, ptS(-sw, -sh), ptS(sw, -sh), ptS(sw, sh), ptS(-sw, sh), [-fx, -fy, -fz], [0, 0], [1, 0], [1, 1], [0, 1], [0.94, 0.97, 1.0], 0.76);
  } else if (eqSlot === 2) {
    // [2] Step 109: Sculpted 3D "Nano-Banana" EMP Pulse Rifle (Peeled Banana Armor Shrouds, Rear Stem, Holo Sight,
    // Glowing Plasma Core, 9-Ring Copper Tesla Coil Barrel, Twin Muzzle Rings & Animated Crackling Lightning Arcs!)
    const banYel  = [0.85, 0.69, 0.16]; // Matte tactical banana-armor yellow
    const banDark = [0.66, 0.52, 0.12]; // Shaded peel underside
    const carbon  = [0.11, 0.13, 0.17]; // Dark carbon-fiber inner frame & grip
    const metal   = [0.30, 0.34, 0.40]; // Brushed gunmetal receiver & muzzle rings
    const copper  = [0.82, 0.43, 0.18]; // Wound copper Tesla induction coils
    const arcBlue = [0.22, 0.90, 1.00]; // High-voltage plasma cyan
    const arcHot  = [0.82, 0.97, 1.00]; // White-hot arc core
    const firing  = (NPCSystem.empFlash > 0 || player.actionKick > 0.25);
    const empPulse = Math.min(1.0, 0.78 + 0.22 * Math.sin(timeSec * 12.0) + (firing ? 0.55 : 0));

    // Anchor coordinates in right-hand camera space (slight upward ergonomic rifle cant)
    const gx = padX - 0.035, gy = padY + 0.025, gz = padZ - 0.02;
    const bp = (lx, ly, lz) => camPt(gx + lx, gy + ly, gz + lz);

    // 1. Ergonomic Carbon Pistol Grip, Trigger Guard & Curved Banana-Yellow Rear Shoulder Stock
    addLimbSegment(vmG, 'solid', bp(0.0, -0.095, -0.045), bp(0.0, -0.005, -0.015), 0.020, 0.023, 7, carbon);
    addCamBox(gx, gy - 0.032, gz + 0.022, 0.014, 0.034, 0.048, carbon); // Trigger guard loop
    addLimbSegment(vmG, 'solid', bp(0.0, 0.015, -0.045), bp(0.010, -0.005, -0.145), 0.028, 0.025, 7, banYel);
    addLimbSegment(vmG, 'solid', bp(0.010, -0.005, -0.145), bp(0.016, -0.038, -0.235), 0.026, 0.032, 7, banYel);
    addCamBox(gx + 0.016, gy - 0.042, gz - 0.242, 0.042, 0.074, 0.018, carbon); // Rubberized stock buttpad

    // 2. Main Sculpted Yellow Banana Receiver, Telemetry Screen & Iconic Curved Rear Banana Stem!
    addCamBox(gx, gy + 0.022, gz - 0.010, 0.056, 0.058, 0.130, banYel);
    addCamBox(gx, gy - 0.004, gz + 0.005, 0.050, 0.026, 0.115, carbon);
    // Side-mounted cyan capacitor telemetry strip on left face of receiver (visible in 1st-person!)
    addCamBox(gx - 0.030, gy + 0.024, gz + 0.008, 0.006, 0.018, 0.054, [0.06, 0.12, 0.18]);
    addCamBox(gx - 0.032, gy + 0.024, gz + 0.008, 0.004, 0.011, 0.044, arcBlue, empPulse);
    // Iconic Upward-Curved Banana Stem at rear top of receiver + dark woody tip cap!
    addLimbSegment(vmG, 'solid', bp(0.0, 0.048, -0.052), bp(0.0, 0.095, -0.078), 0.024, 0.014, 7, banYel);
    addLimbSegment(vmG, 'solid', bp(0.0, 0.095, -0.078), bp(0.0, 0.122, -0.096), 0.014, 0.010, 6, [0.24, 0.20, 0.14]);

    // 3. Top Holographic Reflex Sight (Gunmetal Hood + Glowing Cyan Reticle Crosshair!)
    addCamBox(gx, gy + 0.056, gz + 0.018, 0.034, 0.014, 0.052, carbon);  // Picatinny sight mount
    addCamBox(gx - 0.017, gy + 0.078, gz + 0.018, 0.006, 0.038, 0.034, metal); // Left optic frame
    addCamBox(gx + 0.017, gy + 0.078, gz + 0.018, 0.006, 0.038, 0.034, metal); // Right optic frame
    addCamBox(gx, gy + 0.096, gz + 0.018, 0.040, 0.006, 0.034, metal);         // Top optic hood
    addCamBox(gx, gy + 0.078, gz + 0.018, 0.005, 0.005, 0.004, arcHot, 1.0);   // Crisp cyan reflex dot!
    addCamBox(gx, gy + 0.078, gz + 0.018, 0.020, 0.002, 0.003, arcBlue, 0.85); // Horizontal reticle bar

    // 4. Exposed Glowing Electric-Blue Plasma Core Chamber (center of rifle!)
    addLimbSegment(vmG, 'solid', bp(0.0, 0.024, 0.052), bp(0.0, 0.026, 0.074), 0.034, 0.034, 9, metal); // Rear collar
    addLimbSegment(vmG, 'solid', bp(0.0, 0.026, 0.074), bp(0.0, 0.028, 0.148), 0.029, 0.029, 9, arcBlue, empPulse);
    addLimbSegment(vmG, 'solid', bp(0.0, 0.026, 0.078), bp(0.0, 0.028, 0.144), 0.014, 0.014, 7, arcHot, 1.0);
    addLimbSegment(vmG, 'solid', bp(0.0, 0.028, 0.148), bp(0.0, 0.030, 0.172), 0.036, 0.036, 9, metal); // Front core collar

    // 5. 9-Ring Wound Copper Tesla Induction Coil Barrel + Twin Muzzle Emitter Rings!
    addLimbSegment(vmG, 'solid', bp(0.0, 0.030, 0.170), bp(0.0, 0.036, 0.365), 0.022, 0.020, 9, carbon);
    for (let ci = 0; ci < 9; ci++) {
      const cz0 = 0.178 + ci * 0.0185;
      const cy0 = 0.030 + ci * 0.0006;
      addLimbSegment(vmG, 'solid', bp(0.0, cy0, cz0), bp(0.0, cy0 + 0.0003, cz0 + 0.010), 0.032, 0.032, 9, copper);
    }
    // Twin Open Metallic Muzzle Emitter Halo Rings + Blazing Plasma Emitter Core!
    for (const mz of [0.355, 0.386]) {
      const ringSegs = 10, rr = 0.038;
      for (let ri = 0; ri < ringSegs; ri++) {
        const a0 = (ri / ringSegs) * Math.PI * 2, a1 = ((ri + 1) / ringSegs) * Math.PI * 2;
        addLimbSegment(vmG, 'solid',
          bp(Math.cos(a0) * rr, 0.036 + Math.sin(a0) * rr, mz),
          bp(Math.cos(a1) * rr, 0.036 + Math.sin(a1) * rr, mz),
          0.0055, 0.0055, 5, metal);
      }
    }
    const muzCtr = bp(0.0, 0.036, 0.372);
    addEllipsoid(vmG, 'solid', muzCtr[0], muzCtr[1], muzCtr[2], firing ? 0.044 : 0.026, firing ? 0.044 : 0.026, firing ? 0.048 : 0.026, activeYaw, firing ? arcHot : arcBlue, 1.0, 7, 5);

    // 6. Signature Peeled Upper & Lower Banana-Yellow Armor Shrouds curving open around the Copper Tesla Coils!
    // Upper Peel Shroud (sweeps forward & curls gracefully UPWARD above the coils!)
    const upPts = [
      bp(0.0, 0.056, 0.045), bp(0.0, 0.068, 0.145), bp(0.0, 0.098, 0.255), bp(0.0, 0.146, 0.348)
    ];
    for (let i = 0; i < upPts.length - 1; i++) {
      addLimbSegment(vmG, 'solid', upPts[i], upPts[i + 1], 0.026 - i * 0.004, 0.022 - i * 0.005, 7, banYel);
      addLimbSegment(vmG, 'solid',
        bp(0.0, 0.048 + i * 0.018, 0.052 + i * 0.095),
        bp(0.0, 0.060 + (i + 1) * 0.024, 0.145 + i * 0.095),
        0.014, 0.011, 5, carbon);
    }
    addLimbSegment(vmG, 'solid', upPts[3], bp(0.0, 0.158, 0.362), 0.012, 0.007, 6, carbon); // Dark banana peel tip

    // Lower Peel Shroud (sweeps forward & curves DOWNWARD beneath the coils!)
    const loPts = [
      bp(0.0, -0.006, 0.045), bp(0.0, -0.022, 0.155), bp(0.0, -0.030, 0.265), bp(0.0, -0.018, 0.348)
    ];
    for (let i = 0; i < loPts.length - 1; i++) {
      addLimbSegment(vmG, 'solid', loPts[i], loPts[i + 1], 0.025 - i * 0.004, 0.021 - i * 0.005, 7, banDark);
    }

    // 7. Live Animated Crackling Blue Electric Lightning Arcs dancing along the Copper Coils & Muzzle!
    const arcCount = firing ? 5 : 3;
    for (let ai = 0; ai < arcCount; ai++) {
      const ph = timeSec * (28.0 + ai * 9.0) + ai * 2.1;
      const a0 = ph * 0.9, a1 = ph * 1.4 + 1.1, a2 = ph * 1.9 + 2.3;
      const rA = firing ? 0.054 : 0.040;
      const p0 = bp(Math.cos(a0) * rA, 0.032 + Math.sin(a0) * rA, 0.145 + (ai % 2) * 0.03);
      const p1 = bp(Math.cos(a1) * (rA * 1.18), 0.034 + Math.sin(a1) * (rA * 1.18), 0.245 + Math.sin(ph) * 0.025);
      const p2 = bp(Math.cos(a2) * (rA * 0.95), 0.036 + Math.sin(a2) * (rA * 0.95), firing ? 0.425 : 0.372);
      addLimbSegment(vmG, 'solid', p0, p1, 0.0032, 0.0028, 4, arcHot, 1.0);
      addLimbSegment(vmG, 'solid', p1, p2, 0.0028, 0.0022, 4, arcBlue, 1.0);
    }
  } else if (eqSlot === 3) {
    // [3] 3D Rust Medical Syringe (Glass Cylinder, Glowing Emerald Serum, Chrome Plunger & Needle!)
    const sBot = camPt(padX, padY - 0.05, padZ - 0.02), sTop = camPt(padX, padY + 0.11, padZ + 0.05);
    const sTip = camPt(padX, padY + 0.18, padZ + 0.08);
    addLimbSegment(vmG, 'solid', sBot, sTop, 0.026, 0.026, 8, [0.76, 0.84, 0.86]);
    addLimbSegment(vmG, 'solid', camPt(padX, padY - 0.02, padZ - 0.01), camPt(padX, padY + 0.08, padZ + 0.035), 0.021, 0.021, 8, [0.16, 0.95, 0.46], 0.72);
    addLimbSegment(vmG, 'solid', sTop, sTip, 0.008, 0.003, 5, [0.84, 0.88, 0.92]);
    addCamBox(padX, padY - 0.06, padZ - 0.03, 0.052, 0.014, 0.032, [0.88, 0.20, 0.18]);
  } else if (eqSlot === 4) {
    // [4] 3D Tactical Water Canteen Bottle
    addLimbSegment(vmG, 'solid', camPt(padX, padY - 0.07, padZ), camPt(padX, padY + 0.08, padZ + 0.02), 0.044, 0.042, 8, [0.14, 0.48, 0.78]);
    addLimbSegment(vmG, 'solid', camPt(padX, padY + 0.08, padZ + 0.02), camPt(padX, padY + 0.12, padZ + 0.025), 0.022, 0.022, 8, [0.12, 0.14, 0.18]);
  } else if (eqSlot === 5) {
    // [5] 3D Purple Smoke Supply Signal Flare Canister
    addLimbSegment(vmG, 'solid', camPt(padX, padY - 0.06, padZ), camPt(padX, padY + 0.09, padZ + 0.02), 0.034, 0.034, 8, [0.24, 0.30, 0.22]);
    addLimbSegment(vmG, 'solid', camPt(padX, padY + 0.03, padZ + 0.01), camPt(padX, padY + 0.08, padZ + 0.02), 0.037, 0.037, 8, [0.76, 0.24, 0.98], 0.85);
    addCamBox(padX, padY + 0.105, padZ + 0.025, 0.032, 0.024, 0.032, [0.76, 0.78, 0.82]);
  } else if (eqSlot === 6) {
    // [6] 3D Waterfront Fishing Rod (Cork Grip, Brass Reel & Tapered Graphite Pole!)
    addLimbSegment(vmG, 'solid', camPt(padX, padY - 0.07, padZ - 0.04), camPt(padX, padY + 0.04, padZ + 0.06), 0.018, 0.016, 6, [0.64, 0.46, 0.26]);
    addLimbSegment(vmG, 'solid', camPt(padX, padY + 0.04, padZ + 0.06), camPt(padX - 0.06, padY + 0.34, padZ + 0.56), 0.012, 0.004, 5, [0.16, 0.18, 0.22]);
    addEllipsoid(vmG, 'solid', ...camPt(padX, padY - 0.02, padZ + 0.05), 0.026, 0.026, 0.020, activeYaw, [0.84, 0.68, 0.28], 0, 6, 4);
  }

  if (vm.length) {
    gl.clear(gl.DEPTH_BUFFER_BIT);
    drawDynamic(dynBuf, vm, TEX.solid, 1.0);
    if (scr.length && TEX.ipadScreen) drawDynamic(dynBuf, scr, TEX.ipadScreen, 1.0);
  }
}

// Cached HUD DOM elements & last-rendered strings to eliminate 60 FPS DOM/layout thrashing!
const hudDom = {
  perfBadge: document.getElementById('perf-badge'),
  gridReadout: document.getElementById('grid-readout'),
  zoneReadout: document.getElementById('zone-readout'),
  barHp: document.getElementById('bar-hp'),
  valHp: document.getElementById('val-hp'),
  barStam: document.getElementById('bar-stam'),
  valStam: document.getElementById('val-stam'),
  barScrap: document.getElementById('bar-scrap'),
  valScrap: document.getElementById('val-scrap'),
  missionArrow: document.getElementById('mission-arrow'),
  mhDist: document.getElementById('mh-dist'),
  destMarker: document.getElementById('dest-marker'),
  destDir: document.getElementById('dest-dir'),
  destLabel: document.getElementById('dest-label'),
  destDist: document.getElementById('dest-dist'),
  itemELayer: document.getElementById('item-e-layer'),
  lastCompassHTML: '',
  lastItemEHTML: '',
  lastGrid: '',
  lastZone: '',
  lastInteract: '',
  lastHp: -1,
  lastStam: -1,
  lastScrap: -1
};
if (hudDom.perfBadge) {
  hudDom.perfBadge.title = 'Click to toggle detailed WebGL1 Perf Telemetry (Draw Calls / Dynamic Verts / CPU ms)';
  hudDom.perfBadge.onclick = () => {
    if (typeof PERF_STATS !== 'undefined') {
      PERF_STATS.detailed = !PERF_STATS.detailed;
      try { localStorage.setItem('qi_perf_detailed', PERF_STATS.detailed ? '1' : '0'); } catch (_) {}
      showToast(PERF_STATS.detailed ? '📊 WebGL1 Perf Telemetry: DETAILED (DC / dynV / ms)' : '📊 WebGL1 Perf Telemetry: COMPACT');
    }
  };
}

// Step 86: Zero-GC Persistent Dynamic Vertex Buffers (eliminates per-frame JS array allocations in frame())
const _dynSolid = [], _dynG = { solid: _dynSolid };
const _dynCargo = [], _dynCargoG = { solid: _dynCargo };
const _dynTicker = [];
const _dynBeacon = [], _dynBeaconG = { solid: _dynBeacon };
const _dynSteam = [], _dynEvSmoke = [], _dynEvBeam = [], _dynEvBeamG = { solid: _dynEvBeam };

function frame(now) {
  requestAnimationFrame(frame);
  const frameStartMs = performance.now();
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  const ms = MonumentSystem;

  fpsF++; fpsT += dt;
  if (fpsT >= 0.35) {
    const px = camMode === 'fps' ? player.x : orbit.targetX;
    const py = camMode === 'fps' ? player.footY : orbit.targetY;
    const pz = camMode === 'fps' ? player.z : orbit.targetZ;
    const inApt4B = (py > 12 && px > -4 && px < 22 && pz > 80 && pz < 104);
    const inHQ4F  = (py >= 12.6 && py < 19.5 && px > 26 && px < 54 && pz > 42 && pz < 68);
    const inHQ3F  = (py >= 8.2 && py < 12.6 && px > 26 && px < 54 && pz > 42 && pz < 68);
    const flr = camMode !== 'fps' ? camMode.toUpperCase() : (py < -7.2 ? 'B2 SEWER' : py < -2.5 ? 'B1 SUBWAY' : py > 55 ? '16F ROOF' : inApt4B ? '4F APT' : inHQ4F ? '4F QIIQ' : inHQ3F ? '3F ENG' : py > 12 ? 'BRIDGE' : py > 4.2 ? '2F' : py > 0.8 ? '1F' : 'STREET');
    if (hudDom.perfBadge) {
      const fpsVal = Math.round(fpsF / fpsT);
      if (typeof PERF_STATS !== 'undefined' && PERF_STATS.detailed) {
        hudDom.perfBadge.textContent = `XYZ (${Math.round(px)}, ${py.toFixed(1)}, ${Math.round(pz)}) ${flr} • ${fpsVal} FPS (${PERF_STATS.frameMs.toFixed(1)}ms) • ${PERF_STATS.drawCalls} DC • ${(PERF_STATS.dynVerts / 1000).toFixed(1)}k dynV • ${(totalTris/1000).toFixed(1)}k tris`;
      } else {
        const dcTag = typeof PERF_STATS !== 'undefined' ? ` • ${PERF_STATS.drawCalls} DC` : '';
        hudDom.perfBadge.textContent = `XYZ (${Math.round(px)}, ${py.toFixed(1)}, ${Math.round(pz)}) ${flr} • LOD: ${(totalTris/1000).toFixed(1)}k tris • ${fpsVal} FPS${dcTag}`;
      }
    }
    fpsF = 0; fpsT = 0;
  }
  if (typeof PERF_STATS !== 'undefined') PERF_STATS.reset();

  // Tick Fuse Power Timer & Hackable Crate Countdown (paused while reading Map/Briefcase/iPad/HQ modals!)
  if (ms.powerTimer > 0) {
    const modalPaused = isModalOpen();
    if (!modalPaused) ms.powerTimer = Math.max(0, ms.powerTimer - dt);
    pwrBar.classList.add('on');
    pwrTimerEl.textContent = modalPaused ? `ONLINE (${Math.ceil(ms.powerTimer)}s • PAUSED)` : `ONLINE (${Math.ceil(ms.powerTimer)}s)`;
  } else {
    pwrBar.classList.remove('on');
    pwrTimerEl.textContent = 'OFF (NEED FUSE)';
  }

  if (ms.hackState === 'hacking') {
    ms.hackTimer -= dt;
    hackBanner.style.display = 'block';
    hackBanner.classList.remove('ready');
    hackBanner.textContent = `🔓 16F CHINOOK CRATE HACK: ${Math.max(0, Math.ceil(ms.hackTimer))}s`;
    if (ms.hackTimer <= 0) {
      ms.hackState = 'ready';
      showToast('🟢 16F CHINOOK CRATE UNLOCKED — Press [E] on the roof to claim loot!');
    }
  } else if (ms.hackState === 'ready') {
    hackBanner.style.display = 'block';
    hackBanner.classList.add('ready');
    hackBanner.textContent = '🟢 16F CHINOOK CRATE READY TO CLAIM!';
  } else {
    hackBanner.style.display = 'none';
  }

  // Animate Sliding Puzzle Doors & NYSE Opening Bell Swing / Cooldown
  if (ms.greenOpen && ms.greenSlide < 3.6) ms.greenSlide = Math.min(3.6, ms.greenSlide + 3.4 * dt);
  if (ms.blueOpen  && ms.blueSlide  < 3.9) ms.blueSlide  = Math.min(3.9, ms.blueSlide  + 3.2 * dt);
  if (ms.fedCracked && ms.fedSlide  < 8.2) ms.fedSlide   = Math.min(8.2, ms.fedSlide   + 3.8 * dt);
  if (ms.bellAnimTimer > 0) ms.bellAnimTimer = Math.max(0, ms.bellAnimTimer - dt);
  if (ms.bellRewardCooldown > 0) ms.bellRewardCooldown = Math.max(0, ms.bellRewardCooldown - dt);
  if (ms.fountainWishTimer > 0) ms.fountainWishTimer = Math.max(0, ms.fountainWishTimer - dt);
  if (ms.fountainWishCooldown > 0) ms.fountainWishCooldown = Math.max(0, ms.fountainWishCooldown - dt);
  NPCSystem.tick(dt);
  if (typeof PowerGridSystem !== 'undefined') PowerGridSystem.tick(dt);
  if (typeof FishingSystem !== 'undefined') FishingSystem.tick(dt);
  if (typeof SafehouseSystem !== 'undefined') SafehouseSystem.tick(dt);
  if (typeof SafeLockSystem !== 'undefined') SafeLockSystem.tick(dt);
  if (typeof HumanSimSystem !== 'undefined') HumanSimSystem.tick(dt, now);

  // 1. Update Movement & Camera (js/movement.js)
  updatePlayerMovement(dt);
  const { camPos, camTgt, activeYaw, viewPitch } = computeCamera();

  // Render WebGL
  const p = PRESETS[activePreset];
  const timeSec = now * 0.001;
  const bgSewer = camMode === 'fps' && player.footY < -6.8;
  const bgSub = camMode === 'fps' && player.footY < -2.5;
  gl.clearColor(bgSewer ? 0.03 : (bgSub ? 0.05 : p.fogCol[0]), bgSewer ? 0.055 : (bgSub ? 0.07 : p.fogCol[1]), bgSewer ? 0.048 : (bgSub ? 0.09 : p.fogCol[2]), 1.0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  if (!bgSub) drawSkyDome(camPos, camTgt, p, timeSec);
  gl.useProgram(prog);
  resetMainDrawState();
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);

  const nearClip = (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar && !player.thirdPerson) ? 0.12 : 0.25;
  const proj = mat4Perspective(62 * Math.PI/180, glCanvas.width/glCanvas.height, nearClip, 1400);
  const vp = mat4Mul(proj, mat4LookAt(camPos, camTgt, [0,1,0]));
  gl.uniformMatrix4fv(loc.uVP, false, vp);
  gl.uniform3fv(loc.uCamPos, camPos);
  const sl = Math.hypot(...p.sunDir);
  gl.uniform3f(loc.uSunDir, p.sunDir[0]/sl, p.sunDir[1]/sl, p.sunDir[2]/sl);
  gl.uniform3fv(loc.uSunCol, p.sunCol); gl.uniform3fv(loc.uSkyCol, p.skyCol);
  gl.uniform3fv(loc.uGroundCol, p.groundCol); gl.uniform3fv(loc.uFogCol, p.fogCol);
  gl.uniform3fv(loc.uSunGlowCol, p.sunGlowCol);
  gl.uniform1f(loc.uFogDensity, p.fogDensity); gl.uniform1f(loc.uNightFactor, p.night);
  gl.uniform1f(loc.uTime, timeSec);
  if (loc.uWeatherWet) gl.uniform1f(loc.uWeatherWet, activeWeather === 'rain' ? 1.0 : (activeWeather === 'snow' ? -1.0 : 0.0));
  if (loc.uModelPosYaw) gl.uniform4f(loc.uModelPosYaw, 0, 0, 0, 0);
  if (loc.uQiiqPulse) gl.uniform1f(loc.uQiiqPulse, 1.0);
  gl.uniform1i(loc.uTex, 0);

  for (const d of baseDraws) bindDraw(d.buf, d.tex, d.count, 1.0);
  if (!bgSub && typeof drawRustOcean === 'function') {
    drawRustOcean(vp, camPos, p, timeSec);
    // Restore main shader uniforms & texture binding cleanly after ocean pass
    gl.uniformMatrix4fv(loc.uVP, false, vp);
  }
  // Step 86: Skip surface-only skyscrapers, roofs, HQ interiors & surface Rust props while deep inside sealed B2 Sewers!
  if (!bgSewer) {
    if (!geoState.loaded || !geoState.replaceProc) for (const d of procDraws) bindDraw(d.buf, d.tex, d.count, 1.0);
    if (geoState.loaded) for (const d of geoState.draws) bindDraw(d.buf, d.tex, d.count, 1.0);
    for (const d of QuantHQSystem.drawsInt) bindDraw(d.buf, d.tex, d.count, 1.0);
    if (camMode !== 'cutaway') {
      for (const d of shellDraws) bindDraw(d.buf, d.tex, d.count, 1.0);
      for (const d of QuantHQSystem.drawsTop) bindDraw(d.buf, d.tex, d.count, 1.0);
    }
    if (showRustProps) for (const d of rustDraws) bindDraw(d.buf, d.tex, d.count, 1.0);

    // Step 68: Cached Static GPU Meshes for 4F QIIQ Beveled Sculpture (uModelPosYaw + Fresnel Rim) & 4F Mounted Rigs!
    if (!bgSub) {
      const camDistHQ = Math.hypot(camPos[0] - 40.0, camPos[2] - 55.0);
      if (camDistHQ < 115 && (camMode !== 'fps' || player.footY >= 11.5 || camDistHQ < 42)) {
        const qSys = typeof QIIQSystem !== 'undefined' ? QIIQSystem : null;
        if (qSys && qSys.getRigDraws) {
          const rDraws = qSys.getRigDraws();
          for (const d of rDraws) bindDraw(d.buf, d.tex, d.count, 1.0);
        }
        if (typeof getQIIQStatueDraws === 'function') {
          const sDraws = getQIIQStatueDraws();
          if (sDraws && sDraws.length) {
            const spinSpd = 0.55 + (qSys ? qSys.statueSpinBoost : 0);
            const pulse = 1.08 + 0.24 * (0.5 + 0.5 * Math.sin(timeSec * 3.4)) + (qSys ? Math.min(0.65, qSys.statueSpinBoost * 0.22) : 0);
            if (loc.uModelPosYaw) gl.uniform4f(loc.uModelPosYaw, 40.0, 14.50, 54.2, timeSec * spinSpd);
            if (loc.uQiiqPulse) gl.uniform1f(loc.uQiiqPulse, pulse);
            for (const d of sDraws) bindDraw(d.buf, d.tex, d.count, 1.0);
            if (loc.uModelPosYaw) gl.uniform4f(loc.uModelPosYaw, 0, 0, 0, 0);
            if (loc.uQiiqPulse) gl.uniform1f(loc.uQiiqPulse, 1.0);
          }
        }
      }
    }
  }

  // Dynamic Monument Entities (Doors, LEDs, Pickups, Chinook Crate, Loot Crates — frustum, distance & floor culled!)
  _dynSolid.length = 0;
  const dyn = _dynSolid, dynG = _dynG;
  const camX = camPos[0], camZ = camPos[2];
  const _cfx = camTgt[0] - camPos[0], _cfz = camTgt[2] - camPos[2];
  const _cfl = Math.hypot(_cfx, _cfz) || 1;
  const camFwdX = _cfx / _cfl, camFwdZ = _cfz / _cfl;
  // Fast horizontal frustum check: returns false when object is >14m away and behind camera cone!
  const inHorizView = (ox, oz, nearR = 14) => {
    const dx = ox - camX, dz = oz - camZ;
    const d2 = dx * dx + dz * dz;
    if (d2 <= nearR * nearR) return true;
    const invD = 1.0 / Math.sqrt(d2);
    return (dx * camFwdX + dz * camFwdZ) * invD > -0.22;
  };
  // Detect sealed windowless vaults in FPS mode so outside street traffic/cars aren't emitted needlessly!
  const inFedVaultNow = camMode === 'fps' && player.x > 73 && player.x < 115 && player.z > -134 && player.z < -105 && player.footY < 8.4;
  const inNyseVaultNow = camMode === 'fps' && player.x > 4.5 && player.x < 23.5 && player.z > -23 && player.z < -11.5 && player.footY < 5.5;
  const inSealedVault = inFedVaultNow || inNyseVaultNow;
  const powered = ms.powerTimer > 0;
  const blink = Math.sin(now * 0.01) > 0;
  // Shared Sculpted Dynamic Prop Helpers (Dual-Barrel Auto-Turrets, Tactical Armored Crates & HV Heavy-Fuse Switchgear!)
  const drawAutoTurret = (tx, ty, tz, tYaw, ledCol, bodyCol, withTripod = false) => {
    const ca = Math.cos(tYaw), sa = Math.sin(tYaw);
    const tp = (lx, ly, lz) => [tx + lx * ca + lz * sa, ty + ly, tz - lx * sa + lz * ca];
    if (withTripod) {
      // 3 splayed steel tripod legs + central collar pedestal
      for (let li = 0; li < 3; li++) {
        const la = (li / 3) * Math.PI * 2 + 0.4;
        addLimbSegment(dynG, 'solid', [tx + Math.sin(la) * 0.62, ty + 0.04, tz + Math.cos(la) * 0.62], [tx, ty + 0.92, tz], 0.055, 0.042, 6, [0.22, 0.25, 0.29]);
      }
      addCylinder(dynG, 'solid', tx, ty + 0.96, tz, 0.24, 0.28, 0.24, 10, [0.16, 0.19, 0.24]);
    }
    const gy = withTripod ? 1.38 : 0.0;
    // Articulated Yaw Gimbal Yoke + Armored Gun Receiver + Side Drum Magazine + Twin Cylindrical Barrels + Targeting Eye!
    addCylinder(dynG, 'solid', tx, ty + gy - 0.18, tz, 0.16, 0.18, 0.24, 8, [0.34, 0.38, 0.44]);
    addBox(dynG, 'solid', tx, ty + gy + 0.04, tz, 0.64, 0.38, 0.92, bodyCol, { rotY: tYaw });
    addBox(dynG, 'solid', ...tp(0, gy + 0.25, -0.05), 0.48, 0.08, 0.68, [0.14, 0.16, 0.20], { rotY: tYaw }); // Top armor shroud
    addLimbSegment(dynG, 'solid', tp(-0.36, gy + 0.02, -0.08), tp(-0.56, gy + 0.02, -0.08), 0.15, 0.15, 8, [0.20, 0.23, 0.27]); // Side ammo drum
    // Twin protruding steel rifle barrels w/ muzzle brakes pointing forward (+Z in local frame)
    for (const bx of [-0.14, 0.14]) {
      addLimbSegment(dynG, 'solid', tp(bx, gy + 0.04, 0.42), tp(bx, gy + 0.04, 1.12), 0.036, 0.030, 6, [0.12, 0.14, 0.17]);
      addLimbSegment(dynG, 'solid', tp(bx, gy + 0.04, 1.06), tp(bx, gy + 0.04, 1.18), 0.046, 0.046, 6, [0.36, 0.40, 0.46]);
    }
    // Optical Target-Tracking Camera Pod + Glowing Laser Eye
    addBox(dynG, 'solid', ...tp(0, gy + 0.34, 0.16), 0.26, 0.16, 0.28, [0.10, 0.12, 0.16], { rotY: tYaw });
    addEllipsoid(dynG, 'solid', ...tp(0, gy + 0.34, 0.31), 0.075, 0.075, 0.06, tYaw, ledCol, 1.0, 7, 4);
  };
  const drawTacticalCrate = (cx, cy, cz, w, h, d, bodyCol, ledCol, rotY = 0, hasKeypad = false) => {
    const ca = Math.cos(rotY), sa = Math.sin(rotY);
    const cp = (lx, ly, lz) => [cx + lx * ca + lz * sa, cy + ly, cz - lx * sa + lz * ca];
    // Grounded contact shadow + heavy skid base + main armored case body + stepped lid rim
    addBox(dynG, 'solid', cx, cy + 0.012, cz, w + 0.14, 0.016, d + 0.14, [0.04, 0.05, 0.07], { rotY });
    addBox(dynG, 'solid', cx, cy + 0.07, cz, w * 0.96, 0.10, d * 0.96, [0.12, 0.14, 0.17], { rotY });
    addBox(dynG, 'solid', cx, cy + 0.10 + h * 0.44, cz, w, h * 0.88, d, bodyCol, { rotY });
    addBox(dynG, 'solid', cx, cy + h + 0.04, cz, w + 0.08, 0.12, d + 0.08, [bodyCol[0] * 0.72, bodyCol[1] * 0.74, bodyCol[2] * 0.76], { rotY });
    // Corner exoskeleton steel bumpers & dual front brushed-steel toggle latches
    for (const sx of [-0.48, 0.48]) for (const sz of [-0.48, 0.48]) {
      addBox(dynG, 'solid', ...cp(sx * w, 0.10 + h * 0.46, sz * d), 0.10, h * 0.92, 0.10, [0.16, 0.18, 0.22], { rotY });
    }
    for (const lx of [-0.26, 0.26]) {
      addBox(dynG, 'solid', ...cp(lx * w, h - 0.02, d * 0.52), 0.12, 0.24, 0.06, [0.62, 0.66, 0.72], { rotY });
    }
    if (hasKeypad) {
      // Sculpted Top C4/RFID Biometric Hack Terminal Module w/ Glowing Status Screen & Whip Antenna!
      addBox(dynG, 'solid', ...cp(0, h + 0.18, 0), 0.62, 0.18, 0.44, [0.11, 0.13, 0.16], { rotY });
      addBox(dynG, 'solid', ...cp(-0.10, h + 0.28, 0), 0.30, 0.03, 0.26, ledCol, { rotY, emissive: 0.98 });
      addBox(dynG, 'solid', ...cp(0.18, h + 0.28, 0), 0.16, 0.03, 0.26, [0.24, 0.28, 0.34], { rotY });
      addCylinder(dynG, 'solid', ...cp(0.24, h + 0.46, -0.14), 0.015, 0.020, 0.42, 5, [0.46, 0.50, 0.56]);
    } else {
      addBox(dynG, 'solid', ...cp(0, h + 0.12, 0), w * 0.36, 0.04, 0.16, ledCol, { rotY, emissive: 0.95 });
    }
  };
  const drawHeavyFuseConsole = (fx, fy, fz, ledCol, isFused) => {
    // Grounded HV Switchgear Skid + Sloped NEMA Cabinet + Top Ceramic HV Insulator Bushings + Fuse Socket Bay + Side Lever!
    addBox(dynG, 'solid', fx, fy + 0.014, fz, 1.64, 0.02, 1.04, [0.04, 0.05, 0.07]);
    addBox(dynG, 'solid', fx, fy + 0.10, fz, 1.50, 0.16, 0.92, [0.13, 0.16, 0.20]);
    addBox(dynG, 'solid', fx, fy + 1.02, fz, 1.38, 1.72, 0.78, [0.18, 0.22, 0.26]);
    addBox(dynG, 'solid', fx, fy + 1.92, fz, 1.46, 0.10, 0.86, [0.24, 0.28, 0.33]); // Weather rain hood
    // Twin Ribbed Ceramic High-Voltage Insulator Bushings on Top
    for (const bx of [-0.42, 0.42]) {
      addCylinder(dynG, 'solid', fx + bx, fy + 2.16, fz - 0.12, 0.08, 0.11, 0.38, 8, [0.64, 0.26, 0.18]);
      addCylinder(dynG, 'solid', fx + bx, fy + 2.40, fz - 0.12, 0.045, 0.045, 0.14, 8, [0.84, 0.62, 0.24]);
    }
    // Yellow HV Warning Header + Recessed Heavy-Fuse Bay w/ Copper Clips + Live Status LED Strip!
    addBox(dynG, 'solid', fx, fy + 1.74, fz + 0.40, 1.24, 0.14, 0.04, [0.94, 0.74, 0.12]);
    addBox(dynG, 'solid', fx, fy + 1.48, fz + 0.40, 0.96, 0.16, 0.05, ledCol, { emissive: 0.95 });
    addBox(dynG, 'solid', fx, fy + 0.94, fz + 0.39, 1.04, 0.72, 0.05, [0.08, 0.10, 0.13]); // Recessed fuse bay
    addBox(dynG, 'solid', fx - 0.24, fy + 1.12, fz + 0.42, 0.14, 0.05, 0.08, [0.86, 0.56, 0.22]); // Top copper clip
    addBox(dynG, 'solid', fx - 0.24, fy + 0.74, fz + 0.42, 0.14, 0.05, 0.08, [0.86, 0.56, 0.22]); // Bottom copper clip
    if (isFused) {
      addCylinder(dynG, 'solid', fx - 0.24, fy + 0.93, fz + 0.43, 0.085, 0.085, 0.36, 8, [0.98, 0.78, 0.14], 0.90); // Inserted Heavy Fuse!
    }
    for (let bi = 0; bi < 3; bi++) {
      addBox(dynG, 'solid', fx + 0.22, fy + 1.12 - bi * 0.16, fz + 0.42, 0.32, 0.09, 0.05, [0.28, 0.32, 0.38]); // Breakers
    }
    // Red Heavy-Duty Side Breaker Throw-Lever
    addBox(dynG, 'solid', fx + 0.72, fy + 1.18, fz + 0.08, 0.08, 0.34, 0.12, [0.34, 0.38, 0.44]);
    addCylinder(dynG, 'solid', fx + 0.79, fy + 1.32, fz + 0.10, 0.036, 0.036, 0.32, 8, [0.88, 0.16, 0.14]);
  };

  // B1 Breaker Flush Status Bar + Live Inserted Fuse Cylinder (red off -> emerald on)
  if (camMode !== 'fps' || (player.footY < 1.5 && player.footY > -7.5)) {
    addBox(dynG, 'solid', -3.6, -3.36, -17.09, 0.96, 0.14, 0.04, powered ? [0.18, 0.98, 0.55] : [0.98, 0.22, 0.18], { emissive: 0.95 });
    if (powered) addCylinder(dynG, 'solid', -3.84, -4.27, -17.07, 0.065, 0.065, 0.44, 8, [0.98, 0.78, 0.14], 0.92);
  }
  // NYSE 1F Elevator, 2F Green Keycard & 1F Blue Keycard Doors + Flush Reader LEDs (distance & sewer culled!)
  if (!bgSewer && Math.hypot(camX, camZ + 4.0) < 175) {
    addBox(dynG, 'solid', 4.65, 3.0, 10.29, 0.14, 0.20, 0.04, powered ? [0.18, 0.98, 0.55] : [0.98, 0.22, 0.18], { emissive: 0.95 });

    // Step 89: Sculpted Brushed-Steel & Emerald 2F Green Keycard Armored Door + Flush Reader Status LED
    {
      const gdz = -18.6 - ms.greenSlide;
      const gLed = ms.greenOpen ? [0.18, 0.98, 0.42] : (powered ? [0.98, 0.75, 0.18] : [0.95, 0.20, 0.18]);
      // Armored dark-gunmetal door slab with recessed emerald-enamel panels & brass border trim
      addBox(dynG, 'solid', -18.0,  9.22, gdz, 0.34, 4.02, 3.62, [0.14, 0.18, 0.17]); // Main armored steel core
      addBox(dynG, 'solid', -17.81, 9.22, gdz, 0.04, 3.74, 3.36, [0.16, 0.30, 0.22]); // Recessed emerald architectural face
      addBox(dynG, 'solid', -17.78, 8.28, gdz, 0.04, 1.56, 2.86, [0.11, 0.22, 0.16]); // Lower beveled security panel
      addBox(dynG, 'solid', -17.78, 10.64, gdz, 0.04, 0.68, 2.86, [0.11, 0.22, 0.16]); // Upper beveled security panel
      // Horizontal brushed-brass center rail & top/bottom kickplate
      addBox(dynG, 'solid', -17.77, 9.24, gdz, 0.05, 0.09, 3.38, [0.82, 0.66, 0.28]);
      addBox(dynG, 'solid', -17.77, 7.36, gdz, 0.05, 0.28, 3.38, [0.58, 0.62, 0.66]); // Brushed-steel kickplate
      // Armored Observation Vision-Lite Window w/ Glass Tint & Steel Mullions (lets you glimpse 2F Executive Office!)
      addBox(dynG, 'solid', -17.79, 9.76, gdz, 0.06, 0.72, 2.26, [0.09, 0.12, 0.14]); // Window bezel frame
      addBox(dynG, 'solid', -17.76, 9.76, gdz, 0.03, 0.58, 2.12, [0.16, 0.30, 0.36], { emissive: 0.22 }); // Armored tinted glass
      for (const mz of [-0.70, 0.0, 0.70]) {
        addBox(dynG, 'solid', -17.74, 9.76, gdz + mz, 0.04, 0.60, 0.05, [0.82, 0.66, 0.28]); // Brass mullions
      }
      // Vertical Brushed-Stainless Executive Pull Bar & Heavy Locking Bolts along South Jamb Seam
      addCylinder(dynG, 'solid', -17.68, 8.85, gdz + 1.32, 0.024, 0.024, 0.74, 8, [0.76, 0.80, 0.84]);
      addBox(dynG, 'solid', -17.73, 9.18, gdz + 1.32, 0.10, 0.04, 0.04, [0.76, 0.80, 0.84]);
      addBox(dynG, 'solid', -17.73, 8.52, gdz + 1.32, 0.10, 0.04, 0.04, [0.76, 0.80, 0.84]);
      for (const by of [7.85, 8.85, 10.35]) {
        addBox(dynG, 'solid', -17.76, by, gdz + 1.66, 0.06, 0.14, 0.22, [0.72, 0.76, 0.80]); // Steel locking bolts
      }
      // Horizontal Door Lock Status Strip + Flush Green Keycard Reader Status LED
      addBox(dynG, 'solid', -17.75, 10.88, gdz, 0.04, 0.08, 2.20, gLed, { emissive: 0.95 });
      addBox(dynG, 'solid', -17.34, 9.06, -16.37, 0.04, 0.09, 0.20, gLed, { emissive: 0.95 });
    }

    // Step 89 + 98: Animated Smooth-Lofted Cast-Bronze NYSE Opening Bell (Static GPU Cached when idle -> 0 dynV!)
    if (Math.hypot(camX + 11.5, camZ + 15.4) < 62 && inHorizView(-11.5, -15.4, 16) && typeof drawOpeningBell === 'function') {
      const anim = ms.bellAnimTimer || 0;
      const elapsed = anim > 0 ? (3.6 - anim) : 0;
      const glowPulse = anim > 0 ? Math.max(0, Math.min(1, (anim / 3.6) * (0.65 + 0.35 * Math.sin(elapsed * 18.0)))) : 0;
      if (anim > 0) {
        const decay = Math.exp(-elapsed * 0.95);
        const swingRad = Math.sin(elapsed * 14.5) * 0.34 * decay;
        const clapperRad = Math.sin(elapsed * 14.5 - 0.85) * 0.56 * decay;
        const gavelDrop = (anim > 3.0) ? Math.sin(((3.6 - anim) / 0.6) * Math.PI * 2) * 0.9 : 0;
        drawOpeningBell(dynG, -11.50, 9.52, -15.40, swingRad, clapperRad, Math.max(0, gavelDrop), glowPulse);
      } else {
        const bDraws = typeof getCachedIdleBellDraws === 'function' ? getCachedIdleBellDraws() : null;
        if (bDraws) { for (const d of bDraws) bindDraw(d.buf, d.tex, d.count, 1.0); }
      }

      // Broadcast ENG Camera Sleek Micro ON-AIR Red Tally LED on top of carry handle (pulses bright when bell rings!)
      const tallyBright = anim > 0 ? (0.75 + 0.25 * Math.sin(timeSec * 16.0)) : (0.55 + 0.25 * Math.sin(timeSec * 2.5));
      addBox(dynG, 'solid', -5.50, 9.085, -16.775, 0.042, 0.022, 0.026, [1.0, 0.14 + glowPulse * 0.20, 0.10], { emissive: tallyBright });
    }

    // 1F Blue Keycard Gold Vault Door + Flush Reader Status LED
    addBox(dynG, 'solid', 13.5 + ms.blueSlide, 3.6, -11.0, 4.0, 4.8, 0.45, [0.24, 0.32, 0.42]);
    const bLed = ms.blueOpen ? [0.18,0.98,0.42] : (powered ? [0.24,0.72,1.0] : [0.95,0.20,0.18]);
    addBox(dynG, 'solid', 10.53, 3.16, -10.28, 0.22, 0.09, 0.04, bLed, { emissive: 0.95 });
  }

  // Fed Reserve Sliding Armored Bank Vault Door + Laser Grid (culled when underground or >195m away!)
  if (!bgSub && !bgSewer && Math.hypot(camX - 94.0, camZ + 105.7) < 195) {
    const fdx = 94.0 + ms.fedSlide, fdz = -105.7;
    const fStatusCol = ms.fedCracked ? [0.18, 0.98, 0.42] : [1.0, 0.18, 0.14];
    addBox(dynG, 'solid', fdx, 3.5, fdz, 8.2, 7.0, 0.65, [0.22, 0.25, 0.29]); // Heavy brushed-titanium blast slab
    // Recessed armored panel framing & gold-bronze vault border
    addBox(dynG, 'solid', fdx, 3.5, fdz + 0.34, 7.4, 6.2, 0.08, [0.15, 0.18, 0.22]);
    addBox(dynG, 'solid', fdx, 6.65, fdz + 0.38, 7.8, 0.22, 0.10, [0.84, 0.68, 0.26]); // Top brass trim
    addBox(dynG, 'solid', fdx, 0.38, fdz + 0.38, 7.8, 0.28, 0.10, [0.84, 0.68, 0.26]); // Bottom threshold plate
    // Glowing Lock Status Bar across upper vault door (Red = Sealed / Green = Open!)
    addBox(dynG, 'solid', fdx, 5.95, fdz + 0.40, 5.8, 0.22, 0.08, fStatusCol, { emissive: 1.0 });
    // Heavy Horizontal Chrome Locking Bolts on Left & Right edges of the blast door
    for (const by of [1.6, 2.8, 4.0, 5.2]) {
      addBox(dynG, 'solid', fdx - 3.65, by, fdz + 0.38, 0.72, 0.24, 0.14, [0.72, 0.76, 0.80]);
      addBox(dynG, 'solid', fdx + 3.65, by, fdz + 0.38, 0.72, 0.24, 0.14, [0.72, 0.76, 0.80]);
    }
    // Iconic Circular Bank Vault Locking Wheel (Chrome Outer Ring, Brass Hub & 6 Spokes rotating as door opens!)
    const wSpin = ms.fedSlide * 0.85;
    addEllipsoid(dynG, 'solid', fdx, 3.35, fdz + 0.42, 1.55, 1.55, 0.12, 0, [0.30, 0.34, 0.40], 0, 14, 6);
    addEllipsoid(dynG, 'solid', fdx, 3.35, fdz + 0.50, 0.42, 0.42, 0.16, 0, [0.88, 0.72, 0.26], 0.35, 10, 5);
    for (let si = 0; si < 6; si++) {
      const a = wSpin + (si / 6) * Math.PI * 2;
      addLimbSegment(dynG, 'solid', [fdx, 3.35, fdz + 0.52], [fdx + Math.cos(a) * 1.48, 3.35 + Math.sin(a) * 1.48, fdz + 0.52], 0.08, 0.06, 5, [0.82, 0.86, 0.90]);
    }
    addBox(dynG, 'solid', 88.72, 1.88, -104.14, 0.28, 0.11, 0.04, ms.fedCracked ? [0.18,0.98,0.42] : [1.0,0.22,0.18], { emissive: 0.95 });
    // Emitter tower status pods (crimson armed -> emerald disarmed when Red Keycard is swiped!)
    const laserPodCol = ms.fedCracked ? [0.00, 0.90, 0.46] : [1.0, 0.12, 0.18];
    for (const lx of [89.5, 98.5]) {
      addBox(dynG, 'solid', lx, 5.8, -107.0, 0.34, 0.26, 0.34, laserPodCol, { emissive: 1.0 });
    }
    if (!ms.fedCracked) {
      // Active Biometric Red Laser Grid across vault threshold (deactivates automatically on Red Keycard swipe!)
      const lPulse = 0.85 + 0.15 * Math.sin(timeSec * 8.0);
      for (const ly of [0.95, 1.85, 2.75, 3.65, 4.55]) {
        addBox(dynG, 'solid', 94.0, ly, -107.0, 8.8, 0.055, 0.055, [1.0 * lPulse, 0.08, 0.14], { emissive: 1.0 });
      }
      const scanX1 = 94.0 + Math.sin(timeSec * 1.9) * 3.6;
      const scanX2 = 94.0 - Math.cos(timeSec * 1.6) * 3.6;
      addBox(dynG, 'solid', scanX1, 2.8, -107.0, 0.055, 4.4, 0.055, [1.0, 0.14, 0.22], { emissive: 1.0 });
      addBox(dynG, 'solid', scanX2, 2.8, -107.0, 0.055, 4.4, 0.055, [1.0, 0.14, 0.22], { emissive: 1.0 });
    }
  }

  // Trinity Church Safe-Zone Rotating Dual-Barrel Auto-Turret Head (distance & underground culled!)
  if (!bgSub && !bgSewer && Math.hypot(camX + 99.0, camZ - 19.0) < 180) {
    drawAutoTurret(-99.0, 2.75, 19.0, Math.sin(now * 0.0014) * 1.1, [0.20, 1.0, 0.45], [0.20, 0.30, 0.25], false);
  }

  // User's Articulated Rust-Style Survivor Body (hidden when seated in vehicle OR when looking straight ahead in 1st-person FPS!)
  const isFirstPerson = (camMode === 'fps' && !player.thirdPerson);
  if (!(typeof DriveSystem !== 'undefined' && DriveSystem.activeCar) && (!isFirstPerson || viewPitch < -0.32)) {
    const userRotY = player.bodyYaw + Math.PI;
    const userStride = Math.sin(player.bobPhase) * player.strideAmt;
    const heldCol = ms.inv.red ? [1.0, 0.24, 0.18] : ms.inv.blue ? [0.22, 0.66, 1.0] : ms.inv.green ? [0.22, 0.95, 0.42] : [0.00, 0.95, 0.76];
    const backOff = isFirstPerson ? 0.24 : 0.0;
    const bx = player.x + Math.sin(player.bodyYaw) * backOff;
    const bz = player.z + Math.cos(player.bodyYaw) * backOff;
    const userHeadYaw = camMode === 'fps' ? wrapAngle(activeYaw - player.bodyYaw + player.turnLeadYaw) : 0;
    const userHeadPitch = camMode === 'fps' ? (viewPitch * 0.45) : 0;
    const activeGear = (typeof SurvivalSystem !== 'undefined' && SurvivalSystem.getGear) ? SurvivalSystem.getGear() : null;
    drawRustHumanoid(dynG, bx, player.footY, bz, userRotY, {
      stride: userStride,
      crouch: (typeof SurvivalSystem !== 'undefined' && SurvivalSystem.wounded) ? 1.0 : player.crouchAmt,
      lean: player.leanAmt,
      landDip: player.landDip,
      inAir: !player.onGround,
      headYaw: userHeadYaw,
      headPitch: userHeadPitch,
      hideHead: isFirstPerson,
      hideArms: isFirstPerson,
      isAndroid: activeGear ? !!activeGear.isAndroid : false,
      isHazmat: activeGear ? activeGear.isHazmat : false,
      isMobster: activeGear ? activeGear.isMobster : false,
      jacketCol: activeGear ? activeGear.jacketCol : undefined,
      vestCol: activeGear ? activeGear.vestCol : undefined,
      pantCol: activeGear ? activeGear.pantCol : undefined,
      tieCol: activeGear ? activeGear.tieCol : undefined,
      fedoraCol: activeGear ? activeGear.fedoraCol : undefined,
      heldColor: heldCol,
      accentCol: activeGear ? activeGear.accentCol : [0.00, 0.95, 0.76],
      accentGlow: 0.85
    });
  }

  // Patrolling Hostile Hazmat Scientists (Frustum, Distance, Cutaway LOD & Underground Culled for 60 FPS!)
  if (showRustProps && !bgSewer && !inSealedVault) {
    for (const s of NPCSystem.scientists) {
      const ds = Math.hypot(s.x - camX, s.z - camZ);
      if (!s.alive || ds > 135 || !inHorizView(s.x, s.z, 10)) continue;
      const yawS = Math.atan2(s.bx - s.ax, s.bz - s.az) + (s.dir < 0 ? Math.PI : 0);
      const sCfg = {
        isHazmat: true,
        stride: Math.sin(timeSec * 6.5 + s.ax) * 0.75,
        headYaw: Math.sin(timeSec * 0.9 + s.ax) * 0.24,
        jacketCol: [0.16, 0.44, 0.78],
        vestCol: [0.13, 0.34, 0.62],
        pantCol: [0.14, 0.38, 0.68],
        accentCol: [0.95, 0.82, 0.16],
        accentGlow: 0.55
      };
      if ((camMode !== 'fps' && ds > 20) || ds > 38) drawHumanoidLOD(dynG, s.x, s.y, s.z, yawS, sCfg);
      else drawRustHumanoid(dynG, s.x, s.y, s.z, yawS, sCfg);
    }
    if (NPCSystem.empFlash > 0) {
      const rad = (0.45 - NPCSystem.empFlash) * 34 + 1.5;
      addCylinder(dynG, 'solid', player.x, player.footY + 0.8, player.z, rad, rad, 0.22, 16, [0.00, 0.95, 1.00], 1.0);
    }
  }

  // Café Bellini Wall Street Mobsters (Don Sal, Marco & Vinny — strictly inside/fronting Café Bellini, culled >58m + Cutaway LOD!)
  if (NPCSystem.mobsters && !bgSub && !bgSewer && !inSealedVault && Math.hypot(camX + 34.0, camZ - 56.0) < 62) {
    for (const m of NPCSystem.mobsters) {
      if (!inHorizView(m.x, m.z, 8)) continue;
      const dm = Math.hypot(m.x - camX, m.z - camZ);
      const rotM = m.patrol ? (Math.atan2(m.bx - m.ax, m.bz - m.az) + (m.dir < 0 ? Math.PI : 0)) : m.rotY;
      const mCfg = {
        isMobster: true,
        stride: m.patrol ? Math.sin(timeSec * 5.2) * 0.58 : 0,
        headYaw: Math.sin(timeSec * 0.85 + m.x) * 0.26,
        jacketCol: m.suit,
        vestCol: m.suit,
        pantCol: [0.10, 0.11, 0.13],
        bootCol: [0.07, 0.07, 0.08],
        gloveCol: [0.76, 0.60, 0.48],
        tieCol: m.tie,
        fedoraCol: m.fedora
      };
      if ((camMode !== 'fps' && dm > 18) || dm > 34) drawHumanoidLOD(dynG, m.x, m.y, m.z, rotM, mCfg);
      else drawRustHumanoid(dynG, m.x, m.y, m.z, rotM, mCfg);
    }
  }
  // QuantInvests.com HQ Quantitative Analysts & Seated AI Agents (Step 99 + 104: Static GPU Cache + Int Cutaway 60-FPS Multi-Floor LOD!)
  if (NPCSystem.hqTraders && !bgSub && !bgSewer && !inSealedVault) {
    const hqDist = Math.hypot(camX - 40.0, camZ - 55.0);
    const showHQAgents = (camMode === 'cutaway') ? (hqDist < 85) : (hqDist < 36);
    if (showHQAgents) {
      let _usedAgentYaw = false;
      for (const q of NPCSystem.hqTraders) {
        if (camMode === 'fps' && Math.abs(q.y - player.footY) > 4.6) continue;
        // Step 104: When Int Cutaway zooms into a specific HQ floor, cull distant non-target stories & use ultra-lean LOD!
        if (camMode === 'cutaway' && orbit.dist < 42 && Math.abs(q.y - orbit.targetY) > 7.5) continue;
        if (!inHorizView(q.x, q.z, 8)) continue;
        const qd = Math.hypot(q.x - camX, q.z - camZ);
        const rotQ = q.patrol ? (Math.atan2(q.bx - q.ax, q.bz - q.az) + (q.dir < 0 ? Math.PI : 0)) : q.rotY;
        const qCfg = {
          isAndroid: !!q.isAndroid,
          seated: !!q.seated,
          typing: q.seated ? (timeSec * 14.0 + q.z * 3.1) : 0,
          stride: q.patrol ? Math.sin(timeSec * 5.4 + q.x) * 0.60 : 0,
          headYaw: Math.sin(timeSec * (q.seated ? 1.55 : 0.95) + q.z * 1.7) * (q.seated ? 0.34 : 0.30),
          jacketCol: q.suit,
          vestCol: q.suit,
          pantCol: [0.08, 0.10, 0.14],
          bootCol: [0.06, 0.07, 0.09],
          gloveCol: [0.76, 0.60, 0.48],
          heldColor: q.patrol ? q.accent : null,
          accentCol: q.accent,
          accentGlow: 0.92
        };
        if (q.isAndroid && (qd > 11.5 || (camMode === 'cutaway' && qd > 10.0))) {
          drawAndroidHumanoidLOD(dynG, q.x, q.y, q.z, rotQ, qCfg);
        } else if (!q.isAndroid && ((camMode === 'cutaway' && qd > 12.0) || qd > 24.0)) {
          drawHumanoidLOD(dynG, q.x, q.y, q.z, rotQ, qCfg);
        } else if (q.isAndroid && q.seated && loc.uModelPosYaw) {
          const saDraws = getCachedSeatedAndroidDraws(q.accent);
          if (saDraws) {
            gl.uniform4f(loc.uModelPosYaw, q.x, q.y, q.z, rotQ);
            for (const d of saDraws) bindDraw(d.buf, d.tex, d.count, 1.0);
            _usedAgentYaw = true;
            qCfg.headArmsOnly = true;
            drawAndroidHumanoid(dynG, q.x, q.y, q.z, rotQ, qCfg);
          } else {
            drawRustHumanoid(dynG, q.x, q.y, q.z, rotQ, qCfg);
          }
        } else {
          drawRustHumanoid(dynG, q.x, q.y, q.z, rotQ, qCfg);
        }
      }
      if (_usedAgentYaw && loc.uModelPosYaw) gl.uniform4f(loc.uModelPosYaw, 0, 0, 0, 0);
    }
  }

  // Live 3D Holographic Bio-Scan Ring around inspected Rust_Human subject!
  if (typeof HumanSimSystem !== 'undefined' && HumanSimSystem.worldScanTimer > 0) {
    const subj = HumanSimSystem.getActiveSubject();
    if (subj && Number.isFinite(subj.x) && Number.isFinite(subj.z)) {
      const scanH = (Math.sin(timeSec * 4.5) * 0.5 + 0.5) * 1.85;
      addCylinder(dynG, 'solid', subj.x, subj.y + scanH, subj.z, 0.72, 0.72, 0.06, 16, [0.00, 0.95, 0.76], 1.0);
      addCylinder(dynG, 'solid', subj.x, subj.y + 0.05, subj.z, 0.95, 0.95, 0.04, 16, [0.22, 0.74, 0.97], 0.85);
    }
  }

  // 16F Roof Timed Hackable Chinook Crate (Visible when not in cutaway & culled underground/far)
  if (camMode !== 'cutaway' && ms.hackState !== 'looted' && !bgSub && !bgSewer && (camMode !== 'fps' || player.footY > 18 || Math.hypot(camX - 14.0, camZ - 8.5) < 140)) {
    const cCol = ms.hackState === 'ready' ? [0.18,0.98,0.42] : (ms.hackState === 'hacking' ? (blink ? [1.0,0.76,0.16] : [0.4,0.28,0.05]) : [0.98,0.22,0.18]);
    drawTacticalCrate(14.0, 62.5, 8.5, 2.45, 1.42, 1.72, [0.24, 0.30, 0.20], cCol, 0.18, true);
  }

  // Floating Rotating QuantInvests Autonomous AI Neural Core (inside HQ center once built!)
  if (QuantHQSystem.built.aiCore && !bgSub && !bgSewer && Math.hypot(camX - 40.0, camZ - 55.5) < 95) {
    const hover = Math.sin(now * 0.003) * 0.35;
    addBox(dynG, 'solid', 40.0, 3.2 + hover, 55.5, 1.7, 1.7, 1.7, [0.00, 0.95, 1.00], { rotY: now * 0.0018, emissive: 1.0 });
    addCylinder(dynG, 'solid', 40.0, 1.0, 55.5, 1.4, 1.8, 1.0, 10, [0.06, 0.09, 0.15]);
  }

  // Step 67 + 68: 4F QIIQ Dynamic LED Strips & Cooling Fans ONLY (chassis & beveled sculpture are static GPU cached!)
  if (!bgSub && !bgSewer) {
    const camDistHQ = Math.hypot(camX - 40.0, camZ - 55.0);
    if (camDistHQ < 95 && (camMode !== 'fps' || player.footY >= 11.5 || camDistHQ < 40)) {
      const qSys = typeof QIIQSystem !== 'undefined' ? QIIQSystem : null;
      if (qSys && qSys.rigs.length) {
        const mineY = 14.0;
        const slotIdx = new Array(8).fill(0);
        for (const r of qSys.rigs) {
          if (r.rack < 0 || r.rack >= 8) continue;
          const bay = slotIdx[r.rack]++;
          if (bay >= 4) continue;
          const isWest = r.rack < 4;
          const bi = isWest ? r.rack : (r.rack - 4);
          const rx = isWest ? 32.4 : 47.6;
          const inSign = isWest ? 1 : -1;
          const bz = 51.5 + bi * 3.0;
          const by = mineY + 0.65 + bay * 0.54;
          const rarObj = QIIQ_RARITIES[Math.max(0, Math.min(4, r.rarity || 0))];
          const pulse = qSys.cryo > 25 ? (0.72 + 0.24 * Math.sin(timeSec * 4.2 + r.uid * 1.3)) : 0.25;
          // Crisp slim rarity-tier bezel accent & staggered micro NVMe/InfiniBand activity LEDs (anti-cartoon!)
          addBox(dynG, 'solid', rx + inSign * 0.642, by + 0.178, bz, 0.016, 0.022, 1.56, rarObj.rgb, { emissive: pulse * 0.82 });
          for (let li = 0; li < 4; li++) {
            const blink = Math.sin(timeSec * (5.2 + li * 1.7) + r.uid * 2.1 + li) > -0.15;
            const ledC = qSys.cryo <= 25 ? [1.0, 0.22, 0.18] : (li === 3 ? [0.96, 0.68, 0.14] : [0.14, 0.94, 0.56]);
            addBox(dynG, 'solid', rx + inSign * 0.645, by + 0.12 - li * 0.065, bz - 0.68, 0.016, 0.022, 0.035, ledC, { emissive: blink ? 0.92 : 0.14 });
          }
        }
      }
    }
  }

  // Floating Glowing Pickups (Fuses, Keycards, Tensor GPUs & Fiber Relays — distance & floor culled!)
  for (const pk of pickups) {
    if (pk.taken) continue;
    if (bgSewer && pk.y > -4.0) continue;
    if (camMode === 'fps' && !bgSub && pk.y < -3.5) continue;
    if (Math.hypot(pk.x - camX, pk.z - camZ) > 165) continue;
    const bob = Math.sin(now * 0.004 + pk.x) * 0.08;
    if (pk.kind === 'fuse') addCylinder(dynG, 'solid', pk.x, pk.y + bob, pk.z, 0.14, 0.14, 0.48, 8, pk.col, 0.9);
    else if (pk.kind === 'hfuse') {
      // Heavy-Duty 2026 Rust Island Powergrid Heavy Fuse (Industrial Yellow/Cyan High-Voltage Cylinder!)
      addCylinder(dynG, 'solid', pk.x, pk.y + bob, pk.z, 0.22, 0.22, 0.68, 8, [0.98, 0.78, 0.12], 0.92);
      addCylinder(dynG, 'solid', pk.x, pk.y + bob + 0.36, pk.z, 0.24, 0.24, 0.10, 8, [0.00, 0.95, 1.00], 1.0);
      addCylinder(dynG, 'solid', pk.x, pk.y + bob - 0.36, pk.z, 0.24, 0.24, 0.10, 8, [0.00, 0.95, 1.00], 1.0);
    }
    else if (pk.kind === 'gpu') addBox(dynG, 'solid', pk.x, pk.y + bob, pk.z, 0.65, 0.12, 0.48, pk.col, { rotY: now * 0.002, emissive: 1.0 });
    else if (pk.kind === 'fiber') addCylinder(dynG, 'solid', pk.x, pk.y + bob, pk.z, 0.22, 0.22, 0.55, 6, pk.col, 1.0);
    else if (pk.kind === 'cargo') {
      addBox(dynG, 'solid', pk.x, pk.y + bob, pk.z, 0.78, 0.42, 0.52, pk.col, { rotY: now * 0.0014, emissive: 0.95 });
      addBox(dynG, 'solid', pk.x, pk.y + bob + 0.24, pk.z, 0.52, 0.08, 0.24, [0.00, 0.95, 1.00], { rotY: now * 0.0014, emissive: 1.0 });
    }
    else if (pk.kind === 'hw_ram') {
      // Twin floating tall ECC DDR5 DIMM sticks with glowing electric-cyan heatspreaders!
      const ry = now * 0.0022;
      addBox(dynG, 'solid', pk.x, pk.y + bob, pk.z, 0.14, 0.44, 0.62, [0.09, 0.12, 0.17], { rotY: ry });
      addBox(dynG, 'solid', pk.x, pk.y + bob + 0.23, pk.z, 0.16, 0.07, 0.60, pk.col, { rotY: ry, emissive: 1.0 });
      addBox(dynG, 'solid', pk.x, pk.y + bob - 0.22, pk.z, 0.08, 0.05, 0.54, [0.95, 0.78, 0.20], { rotY: ry, emissive: 0.85 });
    }
    else if (pk.kind === 'hw_nvme') {
      // Copper-finned Enterprise Gen5 M.2 NVMe SSD blade with pulsing green PLP activity LED!
      const ry = now * 0.0024;
      addBox(dynG, 'solid', pk.x, pk.y + bob, pk.z, 0.68, 0.14, 0.24, pk.col, { rotY: ry, emissive: 0.85 });
      addBox(dynG, 'solid', pk.x, pk.y + bob + 0.09, pk.z, 0.18, 0.06, 0.18, [0.00, 0.96, 0.52], { rotY: ry, emissive: 1.0 });
    }
    else if (pk.kind === 'hw_240v') {
      // Industrial 240V / 3-Phase Electrical Sub-Panel Breaker Box with high-voltage amber beacon!
      const ry = now * 0.0016;
      addBox(dynG, 'solid', pk.x, pk.y + bob, pk.z, 0.48, 0.62, 0.28, [0.22, 0.26, 0.30], { rotY: ry });
      addBox(dynG, 'solid', pk.x, pk.y + bob + 0.12, pk.z, 0.34, 0.20, 0.32, pk.col, { rotY: ry, emissive: 1.0 });
    }
    else addBox(dynG, 'solid', pk.x, pk.y + bob, pk.z, 0.55, 0.08, 0.36, pk.col, { rotY: now * 0.0016, emissive: 0.95 });
  }

  // Animated 3-Car Sculpted R142 NYC MTA Subway Train (4/5 Express on B1 Wall St Track!)
  // Features round bogie wheels, accordion gangways, physically sliding doors & live track signals!
  {
    const cyc = timeSec % 20.0;
    let trainX = -2.0;
    let atPlatform = false;
    let doorOpen = 0.0;
    if (cyc < 6.0) {
      const u = cyc / 6.0;
      const ease = 1.0 - Math.pow(1.0 - u, 2.5);
      trainX = 62.0 + (-2.0 - 62.0) * ease;
    } else if (cyc < 10.5) {
      trainX = -2.0;
      atPlatform = true;
      // Smoothly slide passenger doors open after stopping & close right before departure!
      const stopT = cyc - 6.0;
      doorOpen = stopT < 0.7 ? (stopT / 0.7) : (stopT > 3.8 ? Math.max(0, (4.5 - stopT) / 0.7) : 1.0);
    } else if (cyc < 16.5) {
      const u = (cyc - 10.5) / 6.0;
      trainX = -2.0 + (-68.0 - (-2.0)) * Math.pow(u, 2.2);
    } else {
      trainX = 95.0; // Hidden out in tunnel before next arrival
    }
    if (atPlatform && !lastSubwayStop && camMode === 'fps' && player.footY < -2.5) SoundFX.subwayChime();
    lastSubwayStop = atPlatform;
    window.subwayTrainState = { x: trainX, atPlatform };

    // Step 104: Skip rebuilding underground B1 subway train (~25k dynV!) unless in B1/street FPS OR orbiting near the B1 station!
    const drawSubwayNow = (camMode === 'fps')
      ? (player.footY < 1.5 && player.footY > -7.2)
      : (orbit.targetY < 2.0 && Math.hypot(camX + 2.0, camZ - 10.0) < 92);
    if (drawSubwayNow) {
    // Live 3-Aspect Track Signal Bulbs at West & East Tunnel Mouths (Green=Clear, Yellow=Approaching/Boarding, Red=Departing!)
    const sigCol = (cyc >= 10.5 && cyc < 16.5) ? [1.0, 0.16, 0.12] : (cyc < 10.5 ? [1.0, 0.80, 0.14] : [0.14, 0.98, 0.45]);
    const sigY   = (cyc >= 10.5 && cyc < 16.5) ? -2.85 : (cyc < 10.5 ? -3.20 : -3.55);
    addEllipsoid(dynG, 'solid', -27.18, sigY, 6.3, 0.14, 0.14, 0.14, 0, sigCol, 1.0, 6, 4);
    addEllipsoid(dynG, 'solid',  23.18, sigY, 6.3, 0.14, 0.14, 0.14, 0, sigCol, 1.0, 6, 4);

    if (trainX > -62 && trainX < 58) {
      const steelCar  = [0.73, 0.77, 0.81];
      const steelRib  = [0.58, 0.62, 0.67];
      const steelDoor = [0.66, 0.70, 0.75];
      const mtaBlue   = [0.04, 0.32, 0.72];
      const rubberBlk = [0.08, 0.09, 0.11];
      const underDark = [0.14, 0.16, 0.19];
      for (let car = -1; car <= 1; car++) {
        const cx = trainX + car * 13.8;
        if (cx < -54 || cx > 50) continue;
        // 1. Brushed Stainless-Steel R142A Car Shell, Arched 3-Step Roof, Rooftop HVAC Pods & Under-Car Traction Equipment!
        addBox(dynG, 'solid', cx, -4.92, 10.1, 13.2, 2.95, 3.00, steelCar); // Main stainless hull
        // Sculpted 3-step arched stainless/charcoal roof + twin louvered HVAC AC shrouds
        addBox(dynG, 'solid', cx, -3.38, 10.1, 13.1, 0.18, 2.74, [0.44, 0.48, 0.52]);
        addBox(dynG, 'solid', cx, -3.24, 10.1, 12.8, 0.16, 2.28, [0.34, 0.37, 0.41]);
        for (const hz of [-3.5, 3.5]) {
          addBox(dynG, 'solid', cx + hz, -3.08, 10.1, 2.55, 0.22, 1.68, [0.48, 0.52, 0.56]);
          addBox(dynG, 'solid', cx + hz, -3.08, 9.24, 2.15, 0.12, 0.04, [0.18, 0.20, 0.24]); // HVAC intake grille
        }
        // Horizontal brushed-stainless side corrugation fluting ribs + authentic MTA Blue lower beltline stripe!
        addBox(dynG, 'solid', cx, -3.60, 8.58, 13.22, 0.07, 0.06, [0.84, 0.88, 0.92]); // Upper rain gutter molding
        for (const ry of [-5.28, -5.42, -5.56]) {
          addBox(dynG, 'solid', cx, ry, 8.58, 13.22, 0.055, 0.05, steelRib); // Iconic stainless side fluting!
        }
        addBox(dynG, 'solid', cx, -5.84, 8.56, 13.24, 0.26, 0.07, mtaBlue); // MTA Royal Blue lower beltline stripe
        addBox(dynG, 'solid', cx, -6.02, 8.57, 13.22, 0.06, 0.06, [0.86, 0.90, 0.94]); // Lower chrome threshold trim
        // Recessed Under-Car Traction Boxes, Bogie Side-Frames & Round Cylindrical Steel Wheelsets!
        addBox(dynG, 'solid', cx, -6.34, 10.1, 5.2, 0.46, 2.25, underDark); // Center traction inverter & battery bay
        for (const bogX of [-3.9, 3.9]) {
          addBox(dynG, 'solid', cx + bogX, -6.38, 8.76, 2.35, 0.34, 0.18, [0.18, 0.20, 0.23]); // Bogie truck side-frame
        }
        for (const wx of [-4.6, -3.2, 3.2, 4.6]) {
          addLimbSegment(dynG, 'solid', [cx + wx, -6.58, 8.75], [cx + wx, -6.58, 11.45], 0.36, 0.36, 8, [0.22, 0.24, 0.28]);
        }

        // 2. Pleated Flexible Rubber Accordion Gangway Connector & Safety Chains between Cars
        if (car < 1) {
          for (const gx of [6.65, 6.90, 7.15]) {
            addBox(dynG, 'solid', cx + gx, -4.92, 10.1, 0.16, 2.62, 2.18, [0.13, 0.14, 0.16]);
          }
          addBox(dynG, 'solid', cx + 6.90, -4.92, 10.1, 0.72, 2.52, 2.02, [0.18, 0.19, 0.21]);
          addBox(dynG, 'solid', cx + 6.90, -6.22, 10.1, 0.78, 0.24, 0.42, [0.24, 0.26, 0.30]); // Coupler drawbar
        }

        // 3. Recessed Rubber-Gasketed Passenger Windows WITH VISIBLE LIT SUBWAY INTERIOR (Blue Seats, Grab Poles & Warm Cabin Ceiling!)
        for (const wi of [-5.0, 0.0, 5.0]) {
          // Matte-black rounded-profile rubber window gasket bezel
          addBox(dynG, 'solid', cx + wi, -4.48, 8.57, 2.14, 1.08, 0.08, rubberBlk);
          // Deep shaded cabin interior backing (subtle dark-blue tinted glazing over warm interior!)
          addBox(dynG, 'solid', cx + wi, -4.48, 8.59, 1.94, 0.90, 0.05, [0.20, 0.27, 0.34], { emissive: atPlatform ? 0.42 : 0.30 });
          // Warm interior fluorescent ceiling light strip visible inside top of window
          addBox(dynG, 'solid', cx + wi, -4.11, 8.575, 1.88, 0.14, 0.03, [1.0, 0.95, 0.80], { emissive: atPlatform ? 0.92 : 0.75 });
          // Classic MTA Bright-Blue molded bench seat back visible along lower interior of window!
          addBox(dynG, 'solid', cx + wi, -4.82, 8.575, 1.76, 0.20, 0.03, [0.14, 0.48, 0.82], { emissive: 0.22 });
          // Vertical interior brushed-stainless passenger grab poles visible through glass!
          for (const gp of [-0.48, 0.48]) {
            addBox(dynG, 'solid', cx + wi + gp, -4.48, 8.568, 0.035, 0.86, 0.025, [0.78, 0.82, 0.86], { emissive: 0.18 });
          }
          // Subtle diagonal glass specular reflection streak
          addBox(dynG, 'solid', cx + wi - 0.55, -4.34, 8.564, 0.10, 0.54, 0.015, [0.72, 0.86, 0.96], { emissive: 0.25 });
        }

        // 4. Physically Sliding R142A Double Stainless Pocket Doors + Rubber Astragals + Door Vision Windows + Amber Open Lamps!
        for (const dx of [-2.5, 2.5]) {
          // Outer matte-black rubber door portal frame
          addBox(dynG, 'solid', cx + dx, -4.92, 8.58, 1.72, 2.28, 0.06, rubberBlk);
          // Warm illuminated cabin vestibule interior revealed as doors slide open!
          addBox(dynG, 'solid', cx + dx, -4.92, 8.60, 1.54, 2.14, 0.04, [0.88, 0.82, 0.66], { emissive: 0.68 });
          if (doorOpen > 0.12) {
            // Center vertical stainless stanchion pole inside doorway!
            addCylinder(dynG, 'solid', cx + dx, -4.92, 8.68, 0.028, 0.028, 2.10, 6, [0.82, 0.86, 0.90]);
          }
          const slide = doorOpen * 0.66;
          for (const ds of [-1, 1]) {
            const leafX = cx + dx + ds * (0.39 + slide);
            // Brushed stainless sliding door leaf + black center rubber bumper edge
            addBox(dynG, 'solid', leafX, -4.92, 8.53, 0.74, 2.16, 0.07, steelDoor);
            addBox(dynG, 'solid', leafX - ds * 0.36, -4.92, 8.51, 0.045, 2.16, 0.08, rubberBlk);
            // Recessed rubber-gasketed door vision-lite window showing warm interior glow
            addBox(dynG, 'solid', leafX, -4.44, 8.50, 0.48, 0.94, 0.04, rubberBlk);
            addBox(dynG, 'solid', leafX, -4.44, 8.49, 0.38, 0.82, 0.03, [0.22, 0.30, 0.38], { emissive: 0.38 });
            addBox(dynG, 'solid', leafX, -4.08, 8.485, 0.34, 0.10, 0.02, [1.0, 0.94, 0.78], { emissive: 0.85 });
          }
          // Authentic NYC MTA Exterior Amber Door-Open Indicator Lamp mounted directly above each doorway!
          addBox(dynG, 'solid', cx + dx, -3.72, 8.55, 0.18, 0.09, 0.06, doorOpen > 0.05 ? [1.0, 0.62, 0.10] : [0.22, 0.14, 0.08], { emissive: doorOpen > 0.05 ? 0.98 : 0.05 });
        }

        // 5. Authentic R142A Side Electronic Route & Destination LCD Sign (Circular Emerald (4) Bullet + Amber LED Matrix!)
        addBox(dynG, 'solid', cx, -3.72, 8.56, 1.82, 0.30, 0.07, rubberBlk);
        addEllipsoid(dynG, 'solid', cx - 0.64, -3.72, 8.52, 0.11, 0.11, 0.03, 0, [0.02, 0.68, 0.28], 0.96, 8, 5); // Crisp round (4) bullet!
        addBox(dynG, 'solid', cx + 0.16, -3.72, 8.52, 1.18, 0.12, 0.03, [1.0, 0.76, 0.14], { emissive: 0.94 }); // Amber LED "WALL ST EXP" bar
      }

      // 6. Sculpted Lead & Rear R142A Cab Fronts (Black Fiberglass Mask, Split Windshields, Emerald (4) Bullet, Headlights, Anti-Climber & Coupler!)
      for (const endDir of [-1, 1]) {
        const ex = trainX + endDir * 20.42;
        const isFront = endDir < 0;
        addBox(dynG, 'solid', ex, -4.78, 10.1, 0.16, 2.72, 2.94, [0.10, 0.12, 0.15]); // Black fiberglass R142 front cab mask
        // Split operator windshields + center cab end-door window
        addBox(dynG, 'solid', ex + endDir * 0.06, -4.34, 9.25,  0.06, 0.96, 0.88, [0.14, 0.22, 0.30], { emissive: 0.26 });
        addBox(dynG, 'solid', ex + endDir * 0.06, -4.34, 10.95, 0.06, 0.96, 0.88, [0.14, 0.22, 0.30], { emissive: 0.26 });
        addBox(dynG, 'solid', ex + endDir * 0.06, -4.40, 10.10, 0.06, 0.86, 0.56, [0.14, 0.22, 0.30], { emissive: 0.26 });
        // Circular Emerald (4) Route Bullet + Amber Headsign Marquee above windshield
        addEllipsoid(dynG, 'solid', ex + endDir * 0.09, -3.66, 9.42, 0.05, 0.20, 0.20, 0, [0.02, 0.78, 0.34], 1.0, 8, 5);
        addBox(dynG, 'solid', ex + endDir * 0.09, -3.66, 10.35, 0.05, 0.22, 1.25, [1.0, 0.76, 0.14], { emissive: 0.94 });
        // Twin Round LED Headlights (Front) or Crimson Marker Tail-Lights (Rear) + Ribbed Steel Anti-Climber Bumper!
        const lCol = isFront ? [1.0, 0.98, 0.86] : [1.0, 0.16, 0.12];
        addEllipsoid(dynG, 'solid', ex + endDir * 0.10, -5.24, 9.24,  0.08, 0.17, 0.17, 0, lCol, 1.0, 7, 4);
        addEllipsoid(dynG, 'solid', ex + endDir * 0.10, -5.24, 10.96, 0.08, 0.17, 0.17, 0, lCol, 1.0, 7, 4);
        addBox(dynG, 'solid', ex + endDir * 0.12, -5.88, 10.1, 0.26, 0.26, 2.86, [0.34, 0.37, 0.41]); // Ribbed anti-climber bumper
        addBox(dynG, 'solid', ex + endDir * 0.34, -6.18, 10.1, 0.42, 0.24, 0.48, [0.20, 0.22, 0.26]); // Automatic Scharfenberg coupler
      }
    }
    }
  }

  // Live Changing NYC Traffic Signals (Step 98: Frustum Culled + Lean Lenses — cuts ~14k dynV!)
  if (!bgSub && !bgSewer && !inSealedVault) {
    const phase = timeSec % 12.0;
    const ewState = phase < 5.0 ? 'G' : phase < 6.0 ? 'Y' : 'R';
    const nsState = phase < 6.0 ? 'R' : phase < 11.0 ? 'G' : 'Y';
    for (const s of TRAFFIC_SIGNALS) {
      const dSig = Math.hypot(s.x - camX, s.z - camZ);
      if (dSig > 195 || !inHorizView(s.x, s.z, 18)) continue;
      const st = s.axis === 'ew' ? ewState : nsState;
      const isEW = s.axis === 'ew';
      const tx = s.x + s.armDx, tz = s.z + s.armDz;
      const litY = st === 'R' ? 5.79 : (st === 'Y' ? 5.45 : 5.11);
      const litC = st === 'R' ? [1.00, 0.14, 0.10] : (st === 'Y' ? [1.00, 0.78, 0.08] : [0.08, 0.98, 0.52]);
      for (const faceDir of [-1, 1]) {
        const lx = isEW ? tx + faceDir * 0.185 : tx;
        const lz = isEW ? tz : tz + faceDir * 0.185;
        if (dSig < 78) {
          // Close signals: smooth circular lit lens + crisp dark unlit discs
          for (const [ly, lit, offCol] of [[5.79, st === 'R', [0.16,0.04,0.04]], [5.45, st === 'Y', [0.16,0.12,0.03]], [5.11, st === 'G', [0.03,0.14,0.08]]]) {
            if (lit) addEllipsoid(dynG, 'solid', lx, ly, lz, isEW ? 0.025 : 0.112, 0.112, isEW ? 0.112 : 0.025, 0, litC, 1.0, 6, 3);
            else addBox(dynG, 'solid', lx, ly, lz, isEW ? 0.03 : 0.18, 0.18, isEW ? 0.18 : 0.03, offCol, { emissive: 0.05 });
          }
        } else {
          // Mid/far signals: bright emissive lit lens box (saves ~96% verts at distance!)
          addBox(dynG, 'solid', lx, litY, lz, isEW ? 0.04 : 0.22, 0.22, isEW ? 0.22 : 0.04, litC, { emissive: 1.0 });
        }
      }
      if (dSig < 110) {
        const pxOff = isEW ? 0 : (s.armDx >= 0 ? 0.28 : -0.28);
        const pzOff = isEW ? (s.armDz >= 0 ? 0.28 : -0.28) : 0;
        const walkCol = st === 'G' ? [0.92, 0.98, 1.0] : [1.0, 0.32, 0.10];
        const pedX = s.x + pxOff, pedZ = s.z + pzOff;
        addBox(dynG, 'solid', pedX + (isEW ? 0.175 : 0), 2.78, pedZ + (isEW ? 0 : 0.175), isEW ? 0.02 : 0.22, 0.24, isEW ? 0.22 : 0.02, walkCol, { emissive: 0.95 });
        addBox(dynG, 'solid', pedX - (isEW ? 0.175 : 0), 2.78, pedZ - (isEW ? 0 : 0.175), isEW ? 0.02 : 0.22, 0.24, isEW ? 0.22 : 0.02, walkCol, { emissive: 0.95 });
      }
    }
  }

  // Ambient Realistic NYC Traffic Stream (Step 98: Static GPU Cached via uModelPosYaw -> 0 dynV!)
  let _usedModelYaw = false;
  if (!bgSub && !bgSewer && !inSealedVault) {
    for (const tr of TRAFFIC_LANES) {
      const dx = tr.x2 - tr.x1, dz = tr.z2 - tr.z1, len = Math.hypot(dx, dz) || 1;
      const t = ((timeSec * tr.spd) / len + tr.phase) % 1.0;
      const vx = tr.x1 + dx * t, vz = tr.z1 + dz * t;
      const dCar = Math.hypot(vx - camX, vz - camZ);
      if (dCar > 195 || !inHorizView(vx, vz, 14)) continue;
      const rotY = Math.atan2(dx, dz);
      const cDraws = typeof getCachedVehicleDraws === 'function' ? getCachedVehicleDraws(tr.type, null, false) : null;
      if (cDraws && loc.uModelPosYaw) {
        gl.uniform4f(loc.uModelPosYaw, vx, tr.y, vz, rotY);
        for (const d of cDraws) bindDraw(d.buf, d.tex, d.count, 1.0);
        _usedModelYaw = true;
      } else if (dCar > 92) {
        drawVehicleLOD(dynG, vx, tr.y, vz, rotY, tr.type);
      } else {
        drawVehicle(dynG, vx, tr.y, vz, rotY, tr.type);
      }
    }
  }

  // Live Drivable NYC Land, Water & Air Vehicles (Step 98: Parked vehicles Static GPU Cached via uModelPosYaw -> 0 dynV!)
  if (typeof DRIVABLE_CARS !== 'undefined' && !bgSub && !bgSewer && !inSealedVault) {
    const activeCar = (typeof DriveSystem !== 'undefined') ? DriveSystem.activeCar : null;
    for (const car of DRIVABLE_CARS) {
      const isCockpit = (car === activeCar && camMode === 'fps' && !player.thirdPerson);
      if (isCockpit && car.type !== 'rowboat') continue;
      const dCar = Math.hypot(car.x - camX, car.z - camZ);
      if (car !== activeCar && car.category !== 'air' && (dCar > 195 || !inHorizView(car.x, car.z, 16))) continue;
      if (car !== activeCar && car.category === 'air' && dCar > 260) continue;
      const isIdleParked = (car !== activeCar) && Math.abs(car.speed || 0) < 0.04 && (!car.rotorSpd || car.rotorSpd < 0.5);
      if (isIdleParked && typeof getCachedVehicleDraws === 'function' && loc.uModelPosYaw) {
        const cDraws = getCachedVehicleDraws(car.type, car.bodyCol || null, true);
        if (cDraws) {
          gl.uniform4f(loc.uModelPosYaw, car.x, car.y, car.z, car.yaw);
          for (const d of cDraws) bindDraw(d.buf, d.tex, d.count, 1.0);
          _usedModelYaw = true;
          continue;
        }
      }
      if (car.type === 'rowboat') {
        const gPilot = (typeof SurvivalSystem !== 'undefined' && SurvivalSystem.getGear) ? SurvivalSystem.getGear() : null;
        drawSculptedRowboat(dynG, car.x, car.y, car.z, car.yaw, {
          speed: car.speed, pitchTilt: car.pitchTilt, rollTilt: car.rollTilt, timeSec,
          occupied: car === activeCar && !isCockpit,
          pilotJacket: gPilot ? gPilot.jacketCol : undefined
        });
      } else if (car.type === 'rhib') {
        const gPilot = (typeof SurvivalSystem !== 'undefined' && SurvivalSystem.getGear) ? SurvivalSystem.getGear() : null;
        drawSculptedRHIB(dynG, car.x, car.y, car.z, car.yaw, {
          speed: car.speed, pitchTilt: car.pitchTilt, rollTilt: car.rollTilt, timeSec,
          occupied: car === activeCar,
          pilotJacket: gPilot ? gPilot.jacketCol : undefined
        });
      } else if (car.type === 'minicopter') {
        drawSculptedMinicopter(dynG, car.x, car.y, car.z, car.yaw, {
          rotorAngle: car.rotorAngle, spinning: car === activeCar || car.rotorSpd > 1.5,
          pitchTilt: car.pitchTilt, rollTilt: car.rollTilt
        });
        // Step 111: Render player's live equipped 3D pilot body seated in the Minicopter rear pilot bucket seat in 3RD CHASE!
        if (car === activeCar && !isCockpit) {
          const caM = Math.cos(car.yaw), saM = Math.sin(car.yaw);
          const pilotZ = -0.30;
          const pilotY = car.y + 0.52 + pilotZ * Math.sin(car.pitchTilt || 0);
          const pilotX = car.x + pilotZ * saM;
          const pilotZW = car.z + pilotZ * caM;
          const gPilot = (typeof SurvivalSystem !== 'undefined' && SurvivalSystem.getGear) ? SurvivalSystem.getGear() : null;
          drawRustHumanoid(dynG, pilotX, pilotY, pilotZW, car.yaw, {
            seated: true,
            headYaw: (typeof DriveSystem !== 'undefined' ? -(DriveSystem.lookYaw || 0) * 0.45 : 0),
            headPitch: (car.pitchTilt || 0) * 0.6,
            isAndroid: gPilot ? !!gPilot.isAndroid : false,
            isHazmat: gPilot ? gPilot.isHazmat : false,
            isMobster: gPilot ? gPilot.isMobster : false,
            jacketCol: gPilot ? gPilot.jacketCol : undefined,
            vestCol: gPilot ? gPilot.vestCol : undefined,
            pantCol: gPilot ? gPilot.pantCol : undefined,
            tieCol: gPilot ? gPilot.tieCol : undefined,
            fedoraCol: gPilot ? gPilot.fedoraCol : undefined,
            accentCol: gPilot ? gPilot.accentCol : [0.00, 0.95, 0.76],
            accentGlow: 0.85
          });
        }
      } else {
        drawSculptedVehicle(dynG, car.x, car.y, car.z, car.yaw, car.type, {
          bodyCol: car.bodyCol,
          parked: car !== activeCar,
          steer: car === activeCar ? car.steer : 0,
          pitchTilt: car === activeCar ? car.pitchTilt : 0,
          rollTilt: car === activeCar ? car.rollTilt : 0,
          braking: car === activeCar && car.braking,
          timeSec
        });
      }
    }
    if (_usedModelYaw && loc.uModelPosYaw) gl.uniform4f(loc.uModelPosYaw, 0, 0, 0, 0);
    // Step 103 (Nano Banana 5 Harbor): 7 Animated Circling Harbor Seagulls over Battery Park Pier & Staten Island Ferry (distance-culled!)
    if (camZ > 110) {
      const gWhite = [0.95, 0.96, 0.98], gWing = [0.74, 0.78, 0.84];
      for (let gi = 0; gi < 7; gi++) {
        const ang = timeSec * (0.24 + (gi % 3) * 0.06) + gi * 0.92;
        const rad = 18.0 + (gi % 4) * 9.5;
        const cx = -22.0 + Math.cos(ang) * rad;
        const cz = 335.0 + Math.sin(ang) * (rad * 0.78);
        if (!inHorizView(cx, cz, 8)) continue;
        const cy = 12.2 + (gi % 3) * 3.8 + Math.sin(timeSec * 1.4 + gi * 1.7) * 0.85;
        const yaw = Math.atan2(-Math.sin(ang), Math.cos(ang));
        const ca = Math.cos(yaw), sa = Math.sin(yaw);
        const flap = Math.sin(timeSec * 5.6 + gi * 1.45) * 0.46;
        // Lean gull body + flapping swept left & right wings (ultra-lightweight 3 primitives/bird!)
        addEllipsoid(dynG, 'solid', cx, cy, cz, 0.14, 0.11, 0.44, yaw, gWhite, 0.06, 6, 4);
        for (const sgn of [-1, 1]) {
          const mx = cx + ca * (sgn * 0.56), mz = cz - sa * (sgn * 0.56);
          const tx = cx + ca * (sgn * 1.18) - sa * 0.18, tz = cz - sa * (sgn * 1.18) - ca * 0.18;
          addLimbSegment(dynG, 'solid', [cx, cy + 0.03, cz], [mx, cy + 0.18 + flap * 0.55, mz], 0.065, 0.048, 4, gWhite);
          addLimbSegment(dynG, 'solid', [mx, cy + 0.18 + flap * 0.55, mz], [tx, cy + 0.04 + flap * 1.05, tz], 0.046, 0.018, 4, gWing);
        }
      }
    }
    // Step 95: Central Park Interactive Life — Animated Horse-Drawn Carriage, Friendly Joggers & Bethesda Fountain Wishing-Coin Splash!
    if (camZ < -260 && typeof drawCentralParkCarriage === 'function') {
      // Iconic Central Park Victoria Horse-Drawn Carriage gliding smoothly along Central Park South (Z = -355)
      const cLoop = ((timeSec * 3.8) % 440);
      const goEast = cLoop < 220;
      const carX = goEast ? (-145 + cLoop) : (75 - (cLoop - 220));
      const carZ = goEast ? -352.5 : -357.5;
      const carYaw = goEast ? Math.PI * 0.5 : -Math.PI * 0.5;
      if (Math.hypot(carX - camX, carZ - camZ) < 160 && inHorizView(carX, carZ, 18)) {
        drawCentralParkCarriage(dynG, carX, 0.24, carZ, carYaw, timeSec);
      }
      // 3 Friendly Central Park Joggers / Strollers (The Mall, Gapstow Bridge & Bethesda Plaza — frustum culled!)
      const joggers = [
        // 1. Mall Jogger running North-South beneath the American Elms
        (() => {
          const p = (timeSec * 3.4) % 210, north = p < 105;
          return { x: north ? -32.2 : -39.8, y: 0.26, z: north ? (-382 - p) : (-487 + (p - 105)), yaw: north ? Math.PI : 0, spd: 8.5, jacket: [0.16, 0.44, 0.72], pant: [0.12, 0.14, 0.18] };
        })(),
        // 2. Gapstow Bridge Stroller walking smoothly over the stone arch
        (() => {
          const p = (timeSec * 1.9) % 72, north = p < 36;
          const gz = north ? (-400 - p) : (-436 + (p - 36));
          const f = Math.max(0, Math.min(1, (gz + 436) / 36));
          return { x: 36 + (north ? 1.1 : -1.1), y: 0.24 + Math.sin(f * Math.PI) * 2.25, z: gz, yaw: north ? Math.PI : 0, spd: 4.8, jacket: [0.58, 0.20, 0.24], pant: [0.18, 0.20, 0.24] };
        })(),
        // 3. Bethesda Fountain Stroller circling the Angel of the Waters basin
        (() => {
          const a = timeSec * 0.28;
          return { x: -36 + Math.cos(a) * 10.6, y: 0.42, z: -526 + Math.sin(a) * 10.6, yaw: -a, spd: 4.2, jacket: [0.20, 0.36, 0.26], pant: [0.16, 0.16, 0.18] };
        })()
      ];
      for (const jg of joggers) {
        if (Math.hypot(jg.x - camX, jg.z - camZ) > 95 || !inHorizView(jg.x, jg.z, 10)) continue;
        drawRustHumanoid(dynG, jg.x, jg.y, jg.z, jg.yaw, {
          stride: Math.sin(timeSec * jg.spd + jg.x) * 0.72,
          headYaw: Math.sin(timeSec * 0.9 + jg.z) * 0.18,
          jacketCol: jg.jacket, vestCol: jg.jacket, pantCol: jg.pant,
          bootCol: [0.84, 0.86, 0.88], gloveCol: [0.78, 0.62, 0.50]
        });
      }
      // Animated Bethesda Fountain Wishing-Coin Arc & Expanding Golden Water Splash Ring!
      if (ms.fountainWishTimer > 0 && Math.hypot(-36 - camX, -526 - camZ) < 65) {
        const el = 3.2 - ms.fountainWishTimer;
        if (el < 0.75) {
          const u = el / 0.75;
          const coinY = 1.45 + Math.sin(u * Math.PI) * 2.15;
          const coinZ = -518.5 - u * 5.2;
          addEllipsoid(dynG, 'solid', -36, coinY, coinZ, 0.11, 0.11, 0.03, timeSec * 14, [1.0, 0.86, 0.28], 1.0, 7, 4);
        } else {
          const u = Math.min(1, (el - 0.75) / 2.45);
          const r = 0.6 + u * 5.8;
          const fade = 1.0 - u;
          for (let i = 0; i < 16; i++) {
            const a0 = (i / 16) * Math.PI * 2, a1 = ((i + 1) / 16) * Math.PI * 2;
            addLimbSegment(dynG, 'solid', [-36 + Math.cos(a0) * r, 1.06, -526 + Math.sin(a0) * r],
              [-36 + Math.cos(a1) * r, 1.06, -526 + Math.sin(a1) * r], 0.04 * fade, 0.04 * fade, 4, [0.82, 0.96, 1.0], 0.98);
          }
        }
      }
    }
  }

  // 3D Sculpted Rust Dynamic World Events (C-130 Plane, Parachuting Airdrops, Cargo Ship, Patrol Heli, Satellite Wreck — culled underground!)
  if (typeof WorldEventSystem !== 'undefined' && !bgSub && !bgSewer) {
    // 1. C-130 Cargo Planes flying overhead across Lower Manhattan!
    for (const pl of WorldEventSystem.planes) {
      addBox(dynG, 'solid', pl.x, pl.y, pl.z, 22.0, 3.2, 3.6, [0.46, 0.50, 0.48]);
      addBox(dynG, 'solid', pl.x - 1.5, pl.y + 1.1, pl.z, 4.8, 0.45, 28.0, [0.40, 0.44, 0.42]); // High wings
      addBox(dynG, 'solid', pl.x - 10.2, pl.y + 3.2, pl.z, 3.8, 5.2, 0.5, [0.38, 0.42, 0.40]); // Tail fin
      addBox(dynG, 'solid', pl.x - 10.2, pl.y + 1.4, pl.z, 2.8, 0.4, 9.6, [0.40, 0.44, 0.42]); // Stabilizer
      for (const ez of [-9.0, -4.5, 4.5, 9.0]) {
        addCylinder(dynG, 'solid', pl.x + 1.2, pl.y + 0.4, pl.z + ez, 0.55, 0.55, 2.2, 6, [0.22, 0.24, 0.26]);
      }
      addBox(dynG, 'solid', pl.x - 1.5, pl.y + 1.1, pl.z - 14.1, 0.6, 0.6, 0.6, [1.0, 0.16, 0.14], { emissive: 1.0 });
      addBox(dynG, 'solid', pl.x - 1.5, pl.y + 1.1, pl.z + 14.1, 0.6, 0.6, 0.6, [0.16, 1.0, 0.36], { emissive: 1.0 });
    }
    // 2. Parachuting & Landed Airdrop Supply Crates
    for (const ad of WorldEventSystem.airdrops) {
      if (ad.looted) continue;
      const sway = ad.landed ? 0 : Math.sin(timeSec * 2.4 + ad.x) * 0.14;
      drawTacticalCrate(ad.x, ad.y, ad.z, 1.82, 1.38, 1.52, [0.22, 0.32, 0.20], [0.82, 0.38, 1.00], sway, true);
      if (!ad.landed) {
        addEllipsoid(dynG, 'solid', ad.x, ad.y + 7.2, ad.z, 4.4, 2.1, 4.4, sway, [0.92, 0.90, 0.96], 0.25, 10, 5);
        addEllipsoid(dynG, 'solid', ad.x, ad.y + 7.6, ad.z, 2.2, 1.4, 2.2, sway, [0.72, 0.32, 0.96], 0.45, 8, 4);
        for (const [ox, oz] of [[-0.8,-0.6],[0.8,-0.6],[-0.8,0.6],[0.8,0.6]]) {
          addLimbSegment(dynG, 'solid', [ad.x + ox, ad.y + 1.44, ad.z + oz], [ad.x + ox * 4.0, ad.y + 6.4, ad.z + oz * 4.0], 0.03, 0.03, 4, [0.82, 0.82, 0.86]);
        }
      }
    }
    // 3. Purple Smoke Supply Signal Canisters
    for (const fl of WorldEventSystem.flares) {
      addCylinder(dynG, 'solid', fl.x, fl.y + 0.16, fl.z, 0.10, 0.12, 0.32, 8, [0.76, 0.30, 0.98], 1.0);
    }
    // 4. Harbor Cargo Ship (52m Container Ship + Stacked Containers + Bridge + Onboard Crates + Gangplank!)
    const cg = WorldEventSystem.cargo;
    if (cg.active) {
      const ca = Math.cos(cg.yaw), sa = Math.sin(cg.yaw);
      const wp = (lx, lz) => [cg.x + lx * ca + lz * sa, cg.z - lx * sa + lz * ca];
      addBox(dynG, 'solid', cg.x, -0.4, cg.z, 13.6, 2.8, 46.0, [0.56, 0.16, 0.14], { rotY: cg.yaw }); // Rust-red lower hull
      addBox(dynG, 'solid', cg.x, 1.5, cg.z, 14.0, 1.8, 48.0, [0.12, 0.18, 0.28], { rotY: cg.yaw });  // Navy steel freeboard
      addBox(dynG, 'solid', cg.x, 2.38, cg.z, 13.4, 0.18, 46.8, [0.34, 0.38, 0.42], { rotY: cg.yaw }); // Walkable main deck!
      const [bx, bz] = wp(0, -25.0);
      addEllipsoid(dynG, 'solid', bx, 0.8, bz, 6.8, 1.8, 5.2, cg.yaw, [0.12, 0.18, 0.28], 0, 10, 5); // Pointed ship bow
      // Towering Aft Bridge Superstructure (Z+17)
      const [sx, sz] = wp(0, 17.5);
      addBox(dynG, 'solid', sx, 5.8, sz, 11.4, 6.8, 9.2, [0.92, 0.94, 0.96], { rotY: cg.yaw });
      addBox(dynG, 'solid', sx, 8.2, sz, 11.7, 1.4, 9.5, [0.00, 0.88, 1.00], { rotY: cg.yaw, emissive: 0.72 }); // Lit bridge glass
      addCylinder(dynG, 'solid', sx, 11.5, sz, 0.22, 0.30, 4.6, 6, [0.85, 0.88, 0.90]); // Radar mast
      addBox(dynG, 'solid', sx, 13.6, sz, 4.4, 0.25, 0.35, [0.95, 0.80, 0.22], { rotY: timeSec * 2.4, emissive: 0.85 }); // Spinning radar bar
      // Stacked Cargo Shipping Containers on Mid-Deck
      for (const [clx, cly, clz, col] of [
        [-4.2, 3.8, 3.0, [0.68,0.18,0.16]], [4.2, 3.8, 3.0, [0.14,0.36,0.58]],
        [-4.2, 6.6, 3.0, [0.12,0.48,0.42]], [4.2, 3.8, -11.5, [0.76,0.54,0.14]]
      ]) {
        const [kx, kz] = wp(clx, clz);
        addBox(dynG, 'solid', kx, cly, kz, 3.2, 2.7, 8.2, col, { rotY: cg.yaw });
      }
      // Onboard Round-Refresh Military Crates & Foredeck Hackable Locked Crate
      for (const cr of cg.crates) {
        if (cr.looted) continue;
        const [cx, cz] = wp(cr.lx, cr.lz);
        drawTacticalCrate(cx, 2.46, cz, 1.46, 1.04, 1.02, [0.22, 0.36, 0.20], [0.00, 0.96, 0.62], cg.yaw, false);
      }
      if (cg.locked && cg.locked.state !== 'looted') {
        const [lx, lz] = wp(cg.locked.lx, cg.locked.lz);
        const lCol = cg.locked.state === 'ready' ? [0.18,0.98,0.42] : (cg.locked.state === 'hacking' ? (blink ? [1.0,0.78,0.16] : [0.35,0.22,0.05]) : [0.98,0.22,0.18]);
        drawTacticalCrate(lx, 2.46, lz, 2.34, 1.40, 1.64, [0.18, 0.24, 0.20], lCol, cg.yaw, true);
      }
      // Walkable Wooden Boarding Gangplank connecting Battery Park Pier to Docked Cargo Ship!
      if (cg.state === 'docked') {
        addLimbSegment(dynG, 'solid', [-45.4, 1.25, 296.0], [-48.6, 2.42, 296.0], 1.6, 1.6, 4, [0.58, 0.42, 0.24]);
        addLimbSegment(dynG, 'solid', [-45.4, 2.15, 294.4], [-48.6, 3.30, 294.4], 0.06, 0.06, 4, [0.00, 0.95, 1.00], 0.95);
        addLimbSegment(dynG, 'solid', [-45.4, 2.15, 297.6], [-48.6, 3.30, 297.6], 0.06, 0.06, 4, [0.00, 0.95, 1.00], 0.95);
      }
    }
    // 5. Patrol Helicopter (Spinning Rotors + Cockpit + Navigation Lights!)
    const hl = WorldEventSystem.heli;
    if (hl.active) {
      const ca = Math.cos(hl.yaw), sa = Math.sin(hl.yaw);
      const wp = (lx, lz) => [hl.x + lx * ca + lz * sa, hl.z - lx * sa + lz * ca];
      addBox(dynG, 'solid', hl.x, hl.y, hl.z, 3.2, 2.4, 9.2, [0.18, 0.22, 0.18], { rotY: hl.yaw });
      const [gx, gz] = wp(0, 3.6);
      addBox(dynG, 'solid', gx, hl.y + 0.1, gz, 2.6, 1.5, 2.6, [0.10, 0.26, 0.36], { rotY: hl.yaw, emissive: 0.45 });
      const [tx, tz] = wp(0, -7.8);
      addBox(dynG, 'solid', tx, hl.y + 0.4, tz, 0.8, 0.9, 7.6, [0.16, 0.20, 0.16], { rotY: hl.yaw });
      addBox(dynG, 'solid', hl.x, hl.y + 1.85, hl.z, 15.5, 0.12, 0.48, [0.10, 0.12, 0.14], { rotY: timeSec * 18.0 });
      addBox(dynG, 'solid', hl.x, hl.y + 1.85, hl.z, 0.48, 0.12, 15.5, [0.10, 0.12, 0.14], { rotY: timeSec * 18.0 });
      addBox(dynG, 'solid', hl.x, hl.y - 1.25, hl.z, 0.65, 0.45, 0.65, hl.lockedOnPlayer ? [1.0, 0.12, 0.14] : [1.0, 0.78, 0.24], { emissive: 1.0 });
    }
    // 6. Orbital Quant Satellite Crash Wreckage (Golden Foil Bus + Solar Wings + Amber Distress Beacon!)
    const sat = WorldEventSystem.satellite;
    if (sat.active && !sat.looted) {
      if (sat.falling) {
        addEllipsoid(dynG, 'solid', sat.x, sat.y, sat.z, 2.2, 2.2, 2.2, 0, [1.0, 0.68, 0.16], 1.0, 8, 5);
        addLimbSegment(dynG, 'solid', [sat.x, sat.y, sat.z], [sat.x - 16, sat.y + 22, sat.z - 10], 1.4, 0.2, 6, [1.0, 0.42, 0.10], 1.0);
      } else {
        addCylinder(dynG, 'solid', sat.x, sat.y + 0.95, sat.z, 1.25, 1.35, 1.7, 8, [0.92, 0.74, 0.22], 0.35);
        addBox(dynG, 'solid', sat.x - 2.9, sat.y + 1.05, sat.z + 0.2, 3.4, 0.12, 1.5, [0.10, 0.34, 0.78], { rotY: 0.25, emissive: 0.35 });
        addBox(dynG, 'solid', sat.x + 2.8, sat.y + 0.85, sat.z - 0.3, 3.2, 0.12, 1.5, [0.10, 0.34, 0.78], { rotY: -0.32, emissive: 0.35 });
        addEllipsoid(dynG, 'solid', sat.x, sat.y + 2.05, sat.z, 0.28, 0.28, 0.28, 0, [1.0, 0.72, 0.14], 1.0, 7, 4);
      }
    }
  }

  // Step 62 + 98: Static GPU Cached Rust Cargo Crates (rebuilt ONLY when a crate is looted -> 0 dynV/frame!)
  _dynCargo.length = 0;
  const cargoBodyVerts = _dynCargo;
  if (showRustProps) {
    let crateMask = '';
    for (let i = 0; i < lootCrates.length; i++) crateMask += lootCrates[i].looted ? '0' : '1';
    if (window._staticCrateKey !== crateMask) {
      if (window._staticCrateDraws && typeof freeDraws === 'function') freeDraws(window._staticCrateDraws);
      const cg = { cargoCrate: [], solid: [] };
      for (const c of lootCrates) {
        if (c.looted) continue;
        const rot = (c.x + c.z) * 0.2;
        const isBin = c.crateKind === 'bin';
        const latchCol = c.tier === 3 ? [0.18, 0.96, 0.52] : (isBin ? [0.00, 0.92, 1.00] : [0.98, 0.64, 0.16]);
        addBox(cg, 'cargoCrate', c.x, c.y + 0.56, c.z, 1.48, 1.10, 1.12, c.col, { rotY: rot, uvStretch: true });
        addBox(cg, 'solid', c.x, c.y + 1.14, c.z, 1.54, 0.08, 1.18, [0.22, 0.16, 0.12], { rotY: rot });
        addBox(cg, 'solid', c.x, c.y + 1.20, c.z, 0.56, 0.06, 0.24, latchCol, { rotY: rot, emissive: 0.96 });
      }
      window._staticCrateDraws = uploadGroup(cg, false);
      window._staticCrateKey = crateMask;
    }
    if (window._staticCrateDraws) {
      for (const d of window._staticCrateDraws) bindDraw(d.buf, d.tex, d.count, 1.0);
    }
    // Dropped Hazmat Scientist Loot Bags (36.3% Green Keycard glow!)
    if (typeof SurvivalSystem !== 'undefined') {
      for (const bag of SurvivalSystem.sciLootBags) {
        if (bag.looted) continue;
        addBox(dynG, 'solid', bag.x, bag.y + 0.26, bag.z, 0.78, 0.42, 0.56, [0.22, 0.30, 0.24], { rotY: 0.4 });
        addBox(dynG, 'solid', bag.x, bag.y + 0.50, bag.z, 0.46, 0.10, 0.28, bag.hasGreenCard ? [0.16, 0.98, 0.42] : [0.22, 0.78, 1.0], { rotY: 0.4, emissive: 1.0 });
      }
    }
  }

  // Step 38 + 86: Live 3D Rust Electricity (Distance & Floor Culled for 60 FPS!)
  if (typeof PowerGridSystem !== 'undefined') {
    const pg = PowerGridSystem;
    const hqTier = typeof QuantHQSystem !== 'undefined' ? QuantHQSystem.getTier() : 1;
    const roofY = hqTier === 1 ? 20.0 : (hqTier === 2 ? 33.15 : (hqTier === 3 ? 67.1 : 93.2));
    // 1 & 2. Rooftop Large Solar Panels (20 rW) & Spinning Wind Turbines (150 rW)
    if (!bgSub && !bgSewer && Math.hypot(camX - 40.0, camZ - 55.0) < 340) {
      for (let i = 0; i < pg.solar; i++) {
        const sx = 32.5 + i * 5.0, sz = 49.0;
        addCylinder(dynG, 'solid', sx, roofY + 0.65, sz, 0.14, 0.18, 1.3, 6, [0.32, 0.36, 0.40]);
        addBox(dynG, 'solid', sx, roofY + 1.45, sz, 3.8, 0.12, 2.2, [0.06, 0.22, 0.54], { emissive: activePreset === 'night' ? 0.08 : 0.42 });
      }
      for (let i = 0; i < pg.wind; i++) {
        const wx = i === 0 ? 33.0 : 47.0, wz = 60.0;
        addCylinder(dynG, 'solid', wx, roofY + 6.5, wz, 0.32, 0.58, 13.0, 8, [0.84, 0.88, 0.92]);
        addBox(dynG, 'solid', wx, roofY + 13.2, wz, 1.2, 1.1, 2.4, [0.90, 0.92, 0.95]);
        const hubY = roofY + 13.2, hubZ = wz - 1.35;
        for (let b = 0; b < 3; b++) {
          const ang = timeSec * 2.8 + i * 1.1 + (b * Math.PI * 2 / 3);
          addLimbSegment(dynG, 'solid', [wx, hubY, hubZ], [wx + Math.cos(ang) * 6.4, hubY + Math.sin(ang) * 6.4, hubZ], 0.24, 0.08, 5, [0.94, 0.96, 0.98], 0.2);
        }
        addEllipsoid(dynG, 'solid', wx, hubY, hubZ, 0.36, 0.36, 0.36, 0, [0.00, 0.95, 1.00], 0.95, 7, 4);
      }
    }
    // 3. Inside QuantInvests HQ 1F: Static GPU Cached Rechargeable Battery Bank & LGF Backup Generator (Step 98 -> only 6 tiny LEDs dynamic!)
    if (!bgSub && !bgSewer && Math.hypot(camX - 34.0, camZ - 55.0) < 62 && (camMode !== 'fps' || player.footY < 9.0)) {
      const bx = 28.9, bz = 56.0, by = 0.50;
      const batSpec = (typeof BATTERY_SPECS !== 'undefined' && BATTERY_SPECS[pg.batteryTier]) || { cap: 400, maxOut: 10 };
      const batPct = Math.max(0, Math.min(1, (pg.batteryCharge || 0) / Math.max(1, batSpec.cap)));
      const modCount = pg.batteryTier === 'large' ? 3 : (pg.batteryTier === 'medium' ? 2 : 1);
      const modH = 0.30;
      const batH = 0.24 + modCount * modH;
      const topY = by + 0.10 + batH;
      const pgKey = `${pg.batteryTier}|${pg.generatorBuilt ? 1 : 0}`;
      if (window._pgStaticKey !== pgKey) {
        if (window._pgStaticDraws && typeof freeDraws === 'function') freeDraws(window._pgStaticDraws);
        const pgG = { solid: [] };
        const shellCol = [0.13, 0.16, 0.20];
        const tierTrim = pg.batteryTier === 'large' ? [0.10, 0.78, 0.46] : (pg.batteryTier === 'medium' ? [0.14, 0.60, 0.92] : [0.88, 0.68, 0.16]);
        addBox(pgG, 'solid', bx + 0.04, by + 0.010, bz, 1.32, 0.016, 1.68, [0.04, 0.05, 0.07]);
        addBox(pgG, 'solid', bx, by + 0.055, bz, 1.16, 0.09, 1.52, [0.16, 0.19, 0.24]);
        for (const cz of [-0.72, 0.72]) addBox(pgG, 'solid', bx + 0.56, by + 0.065, bz + cz, 0.08, 0.09, 0.12, [0.92, 0.72, 0.12]);
        addBox(pgG, 'solid', bx, by + 0.10 + batH * 0.5, bz, 1.06, batH, 1.42, shellCol);
        for (let m = 0; m < modCount; m++) {
          const my = by + 0.25 + m * modH;
          addBox(pgG, 'solid', bx + 0.535, my, bz, 0.02, 0.22, 1.28, [0.08, 0.10, 0.14]);
          addBox(pgG, 'solid', bx + 0.545, my + 0.135, bz, 0.03, 0.024, 1.32, [0.46, 0.50, 0.56]);
          addBox(pgG, 'solid', bx + 0.545, my, bz - 0.55, 0.03, 0.18, 0.06, tierTrim, { emissive: 0.45 });
          for (const sz of [-0.715, 0.715]) {
            addBox(pgG, 'solid', bx, my, bz + sz, 0.78, 0.18, 0.02, [0.06, 0.08, 0.10]);
            for (const ly of [-0.055, 0.0, 0.055]) {
              addBox(pgG, 'solid', bx, my + ly, bz + sz + (sz > 0 ? 0.012 : -0.012), 0.74, 0.018, 0.02, [0.34, 0.38, 0.44]);
            }
          }
        }
        addBox(pgG, 'solid', bx, topY + 0.025, bz, 1.10, 0.05, 1.46, [0.18, 0.22, 0.27]);
        for (const hz of [-0.62, 0.62]) addBox(pgG, 'solid', bx + 0.34, topY + 0.06, bz + hz, 0.18, 0.025, 0.035, [0.42, 0.46, 0.52]);
        addCylinder(pgG, 'solid', bx + 0.10, topY + 0.09, bz - 0.38, 0.10, 0.12, 0.09, 10, [0.78, 0.14, 0.14]);
        addCylinder(pgG, 'solid', bx + 0.10, topY + 0.175, bz - 0.38, 0.055, 0.055, 0.11, 8, [0.86, 0.56, 0.24]);
        addBox(pgG, 'solid', bx + 0.35, topY + 0.055, bz - 0.38, 0.16, 0.016, 0.04, [0.95, 0.18, 0.16], { emissive: 0.48 });
        addBox(pgG, 'solid', bx + 0.35, topY + 0.055, bz - 0.38, 0.04, 0.016, 0.16, [0.95, 0.18, 0.16], { emissive: 0.48 });
        addCylinder(pgG, 'solid', bx + 0.10, topY + 0.09, bz + 0.38, 0.10, 0.12, 0.09, 10, [0.12, 0.34, 0.72]);
        addCylinder(pgG, 'solid', bx + 0.10, topY + 0.175, bz + 0.38, 0.055, 0.055, 0.11, 8, [0.70, 0.74, 0.80]);
        addBox(pgG, 'solid', bx + 0.35, topY + 0.055, bz + 0.38, 0.04, 0.016, 0.16, [0.22, 0.64, 0.98], { emissive: 0.48 });
        const jBoxY = 0.88;
        addLimbSegment(pgG, 'solid', [bx + 0.10, topY + 0.19, bz - 0.38], [28.26, topY + 0.14, bz - 0.32], 0.030, 0.030, 6, [0.78, 0.16, 0.14]);
        addLimbSegment(pgG, 'solid', [28.26, topY + 0.14, bz - 0.32], [28.04, jBoxY + 0.08, bz - 0.24], 0.030, 0.030, 6, [0.78, 0.16, 0.14]);
        addLimbSegment(pgG, 'solid', [bx + 0.10, topY + 0.19, bz + 0.38], [28.26, topY + 0.14, bz + 0.32], 0.030, 0.030, 6, [0.14, 0.18, 0.24]);
        addLimbSegment(pgG, 'solid', [28.26, topY + 0.14, bz + 0.32], [28.04, jBoxY + 0.08, bz + 0.24], 0.030, 0.030, 6, [0.14, 0.18, 0.24]);
        addBox(pgG, 'solid', 27.94, jBoxY, bz, 0.22, 0.42, 0.84, [0.18, 0.21, 0.26]);
        addBox(pgG, 'solid', 28.06, jBoxY + 0.12, bz, 0.02, 0.04, 0.64, [0.92, 0.72, 0.14]);
        addLimbSegment(pgG, 'solid', [27.96, 0.64, bz - 0.42], [27.96, 0.64, 49.4], 0.038, 0.038, 6, [0.28, 0.32, 0.38]);
        const metY = topY - 0.18;
        addBox(pgG, 'solid', bx + 0.545, metY, bz + 0.04, 0.04, 0.22, 0.84, [0.06, 0.08, 0.11]);
        addBox(pgG, 'solid', bx + 0.552, metY, bz + 0.55, 0.03, 0.13, 0.13, [0.92, 0.74, 0.14]);
        addBox(pgG, 'solid', bx + 0.575, metY, bz + 0.55, 0.035, 0.030, 0.085, [0.84, 0.14, 0.14]);
        if (pg.generatorBuilt) {
          const gx = 28.9, gz = 53.8, gy = 0.50;
          const cageR = [0.76, 0.16, 0.14], engCol = [0.22, 0.25, 0.30];
          addBox(pgG, 'solid', gx + 0.02, gy + 0.010, gz, 1.12, 0.016, 1.32, [0.04, 0.05, 0.07]);
          addBox(pgG, 'solid', gx, gy + 0.05, gz, 0.94, 0.08, 1.14, [0.14, 0.16, 0.20]);
          for (const cx of [-0.44, 0.44]) for (const cz of [-0.54, 0.54]) {
            addCylinder(pgG, 'solid', gx + cx, gy + 0.46, gz + cz, 0.026, 0.026, 0.80, 6, cageR);
          }
          addLimbSegment(pgG, 'solid', [gx - 0.44, gy + 0.86, gz - 0.54], [gx + 0.44, gy + 0.86, gz - 0.54], 0.026, 0.026, 6, cageR);
          addLimbSegment(pgG, 'solid', [gx - 0.44, gy + 0.86, gz + 0.54], [gx + 0.44, gy + 0.86, gz + 0.54], 0.026, 0.026, 6, cageR);
          addLimbSegment(pgG, 'solid', [gx - 0.44, gy + 0.86, gz - 0.54], [gx - 0.44, gy + 0.86, gz + 0.54], 0.026, 0.026, 6, cageR);
          addLimbSegment(pgG, 'solid', [gx + 0.44, gy + 0.86, gz - 0.54], [gx + 0.44, gy + 0.86, gz + 0.54], 0.026, 0.026, 6, cageR);
          addBox(pgG, 'solid', gx - 0.04, gy + 0.34, gz - 0.14, 0.56, 0.44, 0.48, engCol);
          addLimbSegment(pgG, 'solid', [gx - 0.04, gy + 0.34, gz + 0.10], [gx - 0.04, gy + 0.34, gz + 0.44], 0.19, 0.19, 10, [0.58, 0.62, 0.68]);
          addLimbSegment(pgG, 'solid', [gx, gy + 0.72, gz - 0.40], [gx, gy + 0.72, gz + 0.40], 0.16, 0.16, 10, [0.82, 0.18, 0.16]);
          addCylinder(pgG, 'solid', gx, gy + 0.90, gz - 0.18, 0.05, 0.05, 0.05, 8, [0.76, 0.80, 0.84]);
          addCylinder(pgG, 'solid', gx - 0.34, gy + 0.68, gz - 0.38, 0.04, 0.04, 0.58, 8, [0.16, 0.18, 0.22]);
          addBox(pgG, 'solid', gx + 0.44, gy + 0.44, gz, 0.06, 0.34, 0.58, [0.10, 0.12, 0.16]);
          addLimbSegment(pgG, 'solid', [gx + 0.22, gy + 0.32, gz + 0.54], [28.9, gy + 0.44, 55.28], 0.028, 0.028, 6, [0.16, 0.18, 0.22]);
        }
        window._pgStaticDraws = uploadGroup(pgG, false);
        window._pgStaticKey = pgKey;
      }
      if (window._pgStaticDraws) {
        for (const d of window._pgStaticDraws) bindDraw(d.buf, d.tex, d.count, 1.0);
      }
      // Only the 5 tiny SoC LEDs & 1 Generator status LED stay dynamic!
      const metY = topY - 0.18;
      const litBars = Math.max(pg.gridPowered ? 1 : 0, Math.round(batPct * 5));
      const barCol = !pg.gridPowered ? [0.96, 0.22, 0.16] : (batPct > 0.45 ? [0.04, 0.94, 0.52] : [0.98, 0.72, 0.14]);
      for (let bi = 0; bi < 5; bi++) {
        const isLit = bi < litBars;
        addBox(dynG, 'solid', bx + 0.568, metY, bz - 0.24 + bi * 0.135, 0.015, 0.13, 0.095, isLit ? barCol : [0.14, 0.17, 0.21], { emissive: isLit ? 0.95 : 0 });
      }
      if (pg.generatorBuilt) {
        addBox(dynG, 'solid', 28.9 + 0.48, 0.50 + 0.50, 53.8 - 0.10, 0.02, 0.08, 0.22, pg.generatorOn ? [1.0, 0.76, 0.14] : [0.22, 0.24, 0.28], { emissive: pg.generatorOn ? 0.95 : 0 });
      }
    }
    // 4. HQ Entrance Dual-Barrel Auto-Turret (10 rW at X=34.0, Z=41.4) & HBHF Ultrasonic Motion Sensor (1 rW above HQ door X=40.0, Z=42.6, Y=3.9)
    if (!bgSub && !bgSewer && Math.hypot(camX - 37.0, camZ - 42.0) < 145) {
      if (pg.turretBuilt) {
        const tYaw = pg.turretPowered ? Math.sin(timeSec * 1.4) * 1.15 : 0;
        drawAutoTurret(34.0, 0.24, 41.4, tYaw, pg.turretPowered ? [0.00, 0.96, 0.52] : [0.98, 0.38, 0.14], [0.16, 0.22, 0.26], true);
      }
      if (pg.hbhfBuilt) {
        // Sculpted Wall-Mounted Ultrasonic HBHF Motion Sensor w/ Bracket, Twin Emitter Lenses & Status Micro-LED!
        addBox(dynG, 'solid', 40.0, 3.92, 42.64, 0.56, 0.18, 0.10, [0.24, 0.28, 0.34]); // Mounting bracket
        addEllipsoid(dynG, 'solid', 40.0, 3.92, 42.54, 0.28, 0.16, 0.14, 0, [0.14, 0.17, 0.22], 0, 8, 5); // Curved sensor dome
        addCylinder(dynG, 'solid', 39.88, 3.92, 42.44, 0.048, 0.048, 0.04, 8, [0.05, 0.07, 0.09]); // Left ultrasonic emitter
        addCylinder(dynG, 'solid', 40.12, 3.92, 42.44, 0.048, 0.048, 0.04, 8, [0.05, 0.07, 0.09]); // Right ultrasonic receiver
        addEllipsoid(dynG, 'solid', 40.0, 3.98, 42.42, 0.045, 0.045, 0.045, 0, pg.hbhfDetected ? [0.00, 0.98, 0.50] : (pg.hbhfPowered ? [0.00, 0.85, 1.0] : [0.95, 0.22, 0.16]), 1.0, 6, 4);
      }
    }
    // 5. 2026 Island Powergrid Heavy-Fuse Switchgear Consoles (ConEd Substation & B2 Sewer) + Sliding Force-Field Vault Doors + Sculpted Elite Crates!
    const pgOn = pg.isIslandOnline();
    const pgLed = pgOn ? [0.00, 0.96, 0.55] : (pg.getTotalFuses() === 1 ? [1.0, 0.78, 0.14] : [1.0, 0.22, 0.16]);
    if (!bgSub && !bgSewer && Math.hypot(camX - 78.0, camZ - 8.0) < 170) {
      drawHeavyFuseConsole(73.5, 0.24, 14.5, pgLed, pg.conedFused || pgOn);
      if (pg.doorSlide < 0.98) {
        addBox(dynG, 'solid', 79.5, 1.95 + pg.doorSlide * 3.1, 2.0, 0.24, 3.4, 2.55, [0.00, 0.88, 1.00], { emissive: pgOn ? 0.95 : 0.55 });
      }
      if (!pg.lootedConed) {
        drawTacticalCrate(83.8, 0.24, 2.0, 1.90, 1.28, 1.32, [0.14, 0.24, 0.34], pgOn ? [0.00, 0.98, 0.60] : [1.0, 0.24, 0.18], 0, true);
      }
    }
    if (bgSewer && Math.hypot(camX - 40.0, camZ - 31.0) < 95) {
      drawHeavyFuseConsole(40.0, -10.0, 31.0, pg.sewerFused || pgOn ? [0.00, 0.96, 0.55] : [1.0, 0.72, 0.14], pg.sewerFused || pgOn);
    }
    // Fulton Oculus North Powergrid Vault Elite Crate (X=-20.0, Z=-188.0, Y=0.22)
    if (!pg.lootedFulton && !bgSub && !bgSewer && Math.hypot(camX + 20.0, camZ + 188.0) < 155) {
      drawTacticalCrate(-20.0, 0.22, -188.0, 1.90, 1.28, 1.32, [0.16, 0.22, 0.36], pgOn ? [0.00, 0.98, 0.60] : [1.0, 0.24, 0.18], 0, true);
    }
  }
  // Step 39: 3D Handmade Fishing Rod, Taut Fishing Line & Bobbing Float in NY Harbor!
  if (typeof FishingSystem !== 'undefined' && FishingSystem.open) {
    const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
    const rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
    const handP = [player.x + rx * 0.35 + fx * 0.45, player.footY + 1.25, player.z + rz * 0.35 + fz * 0.45];
    const bend = FishingSystem.state === 'reeling' ? (FishingSystem.tension * 0.006) : 0;
    const tipP  = [player.x + rx * 0.25 + fx * 3.1,  player.footY + 2.35 - bend, player.z + rz * 0.25 + fz * 3.1];
    addLimbSegment(dynG, 'solid', handP, tipP, 0.028, 0.014, 6, [0.56, 0.38, 0.20]);
    if (FishingSystem.bobber) {
      const b = FishingSystem.bobber;
      const dip = FishingSystem.state === 'reeling' ? Math.sin(timeSec * 16) * 0.24 : Math.sin(timeSec * 3.2) * 0.06;
      const bp = [b.x + (FishingSystem.state === 'reeling' ? FishingSystem.fishDir * 0.45 : 0), b.y + dip, b.z];
      addLimbSegment(dynG, 'solid', tipP, bp, 0.008, 0.008, 4, [0.85, 0.94, 1.0], 0.4);
      addEllipsoid(dynG, 'solid', bp[0], bp[1] + 0.08, bp[2], 0.12, 0.14, 0.12, 0, [1.0, 0.18, 0.14], 0.85, 7, 4);
      addEllipsoid(dynG, 'solid', bp[0], bp[1] - 0.04, bp[2], 0.11, 0.10, 0.11, 0, [0.96, 0.98, 1.0], 0.55, 7, 4);
    }
  }
  // Step 40: Sculpted Quilted 3D Deployed Rust Field Sleeping Bag (distance culled!)
  if (typeof SafehouseSystem !== 'undefined' && SafehouseSystem.customBag && Math.hypot(SafehouseSystem.customBag.x - camX, SafehouseSystem.customBag.z - camZ) < 140) {
    const sb = SafehouseSystem.customBag, ry = sb.yaw || 0;
    const ca = Math.cos(ry), sa = Math.sin(ry);
    const sp = (lx, ly, lz) => [sb.x + lx * ca + lz * sa, sb.y + ly, sb.z - lx * sa + lz * ca];
    addBox(dynG, 'solid', sb.x, sb.y + 0.012, sb.z, 1.04, 0.016, 2.08, [0.04, 0.05, 0.07], { rotY: ry });
    addBox(dynG, 'solid', sb.x, sb.y + 0.08, sb.z, 0.92, 0.12, 1.92, [0.14, 0.34, 0.24], { rotY: ry }); // Ground pad
    addBox(dynG, 'solid', ...sp(0, 0.15, 0.18), 0.86, 0.11, 1.44, [0.20, 0.48, 0.34], { rotY: ry });   // Quilted top blanket
    addBox(dynG, 'solid', ...sp(0, 0.18, -0.54), 0.84, 0.09, 0.12, [0.76, 0.72, 0.64], { rotY: ry });  // Folded blanket cuff
    addEllipsoid(dynG, 'solid', ...sp(0, 0.18, -0.74), 0.34, 0.10, 0.22, ry, [0.84, 0.86, 0.82], 0, 8, 5); // Contoured pillow
    addLimbSegment(dynG, 'solid', sp(-0.42, 0.13, 0.92), sp(0.42, 0.13, 0.92), 0.11, 0.11, 8, [0.14, 0.34, 0.24]); // Foot bolster roll
  }

  if (dyn.length) drawDynamic(dynBuf, dyn, TEX.solid, 1.0);
  if (cargoBodyVerts.length && TEX.cargoCrate) drawDynamic(dynBuf, cargoBodyVerts, TEX.cargoCrate, 1.0);

  // Animated Live Scrolling LED Stock Ticker Marquees (NYSE Exterior Portico, NYSE 2F Balcony & QuantInvests HQ — distance & underground culled!)
  if (!bgSub && !bgSewer && Math.hypot(camX - 10.0, camZ - 20.0) < 220) {
    _dynTicker.length = 0;
    const tv = _dynTicker;
    const reg = MarketEventSystem.getActive();
    const u0 = (timeSec * (reg.scrollSpd || 0.085)) % 1.0;
    const uSpan = 1.65;
    const pushTicker = (x0, x1, y0, y1, z, nz) => {
      const p0 = nz > 0 ? [x0, y0, z] : [x1, y0, z];
      const p1 = nz > 0 ? [x1, y0, z] : [x0, y0, z];
      const p2 = nz > 0 ? [x1, y1, z] : [x0, y1, z];
      const p3 = nz > 0 ? [x0, y1, z] : [x1, y1, z];
      pushQ(tv, p0, p1, p2, p3, [0, 0, nz], [u0, 0], [u0 + uSpan, 0], [u0 + uSpan, 1], [u0, 1], [1, 1, 1], 0.92);
    };
    // 1. NYSE Exterior Portico Entablature (visible in Exterior & FPS modes)
    if (camMode !== 'cutaway') pushTicker(-22.8, -0.2, 21.82, 23.08, 17.92, 1);
    // 2. NYSE 2F Mezzanine Balcony Ribbon facing the Main Trading Floor (flush below Y=7.20 floor & stops at East balustrade!)
    pushTicker(-25.8, -1.65, 6.44, 7.16, -14.18, 1);
    // 3. QuantInvests.com HQ North Street Marquee facing Wall St & NYSE
    pushTicker(31.0, 49.0, 5.15, 6.05, 42.75, -1);

    if (tv.length) drawDynamic(dynBuf, tv, TEX.ticker, 1.0);
  }

  // Waypoint Light Beam + Pulsing 3D Destination Target Ring + Soft Translucent ConEd Street & B2 Sewer Steam
  if (camMode !== 'cutaway' && !(camMode === 'fps' && player.footY < -2.0 && player.footY >= -6.8)) {
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    const inSewerNow = camMode === 'fps' && player.footY < -6.8;
    if (activeWaypoint) {
      const wpDist = Math.hypot(player.x - activeWaypoint.x, player.z - activeWaypoint.z);
      if (wpDist > 10.0) {
        _dynBeacon.length = 0;
        const bv = _dynBeacon, hex = (activeWaypoint.color || '#00f2fe').replace('#','');
        const bc = [parseInt(hex.slice(0,2),16)/255, parseInt(hex.slice(2,4),16)/255, parseInt(hex.slice(4,6),16)/255];
        const wy = Number.isFinite(activeWaypoint.y) ? activeWaypoint.y : 0.2;
        if (!inSewerNow && wpDist > 26.0) {
          addCylinder(_dynBeaconG, 'solid', activeWaypoint.x, wy + 120, activeWaypoint.z, 0.85, 0.85, 240, 8, bc, 0.95);
        }
        // Pulsing 3D glowing chevron/ring right at the exact destination height (fades cleanly before spearing statues/monuments!)
        const pulseR = 1.05 + Math.sin(timeSec * 4.5) * 0.22;
        addCylinder(_dynBeaconG, 'solid', activeWaypoint.x, wy + 0.18, activeWaypoint.z, pulseR, pulseR, 0.14, 14, bc, 1.0);
        if (wpDist > 18.0) {
          addBox(_dynBeaconG, 'solid', activeWaypoint.x, wy + 2.0 + Math.sin(timeSec * 3.8) * 0.24, activeWaypoint.z, 0.45, 0.45, 0.45, bc, { rotY: timeSec * 2.2, emissive: 1.0 });
        }
        drawDynamic(dynBuf, bv, TEX.solid, 0.28);
      }
    }
    // Camera-aligned Soft Volumetric Billboard Puff Helper (zero blocky cubes for ConEd/Sewer steam & smoke plumes!)
    const fwdX = camTgt[0] - camPos[0], fwdY = camTgt[1] - camPos[1], fwdZ = camTgt[2] - camPos[2];
    const fLen = Math.hypot(fwdX, fwdY, fwdZ) || 1;
    const fN = [fwdX / fLen, fwdY / fLen, fwdZ / fLen];
    let rX = -fN[2], rZ = fN[0];
    let rLen = Math.hypot(rX, rZ);
    if (rLen < 1e-4) { rX = 1; rZ = 0; rLen = 1; }
    const cR = [rX / rLen, 0, rZ / rLen];
    const cU = [
      cR[1] * fN[2] - cR[2] * fN[1],
      cR[2] * fN[0] - cR[0] * fN[2],
      cR[0] * fN[1] - cR[1] * fN[0]
    ];
    const pushCloudPuff = (arr, px, py, pz, rad, spin, col, em) => {
      const cs = Math.cos(spin) * rad, sn = Math.sin(spin) * rad;
      const ux = cR[0] * cs + cU[0] * sn, uy = cR[1] * cs + cU[1] * sn, uz = cR[2] * cs + cU[2] * sn;
      const vx = -cR[0] * sn + cU[0] * cs, vy = -cR[1] * sn + cU[1] * cs, vz = -cR[2] * sn + cU[2] * cs;
      const p0 = [px - ux - vx, py - uy - vy, pz - uz - vz];
      const p1 = [px + ux - vx, py + uy - vy, pz + uz - vz];
      const p2 = [px + ux + vx, py + uy + vy, pz + uz + vz];
      const p3 = [px - ux + vx, py - uy + vy, pz - uz + vz];
      pushQ(arr, p0, p1, p2, p3, [-fN[0], -fN[1], -fN[2]], [0, 0], [1, 0], [1, 1], [0, 1], col, em);
    };
    _dynSteam.length = 0;
    const sv = _dynSteam;
    const steamVents = inSewerNow
      ? [[-8.0, 31.0, 0.3], [-8.0, 56.0, 1.7], [-39.0, 56.0, 2.8], [-8.0, -14.0, 3.6], [40.0, 31.0, 4.9], [94.0, -118.0, 5.4], [-35.0, 252.0, 6.2]]
      : [[-14.5, 34.5, 0.0], [18.5, 26.5, 2.1], [-58.0, 31.0, 4.2]];
    for (const [sx, sz, seed] of steamVents) {
      if (Math.hypot(camX - sx, camZ - sz) > (inSewerNow ? 55 : 135)) continue;
      for (let wi = 0; wi < 7; wi++) {
        const age = ((timeSec * 0.34 + seed + wi / 7) % 1.0);
        const env = Math.sin(age * Math.PI); // Smooth rise-and-fade envelope (0 at grate & top!)
        const wy = (inSewerNow ? -9.82 : 0.38) + age * (inSewerNow ? 2.45 : 4.8);
        const curl = age * (inSewerNow ? 0.42 : 0.85);
        const driftX = Math.sin(timeSec * 0.72 + wi * 1.4 + seed) * curl;
        const driftZ = Math.cos(timeSec * 0.61 + wi * 1.9 + seed) * curl;
        const rad = ((inSewerNow ? 0.32 : 0.42) + age * (inSewerNow ? 0.78 : 1.35)) * (0.45 + 0.55 * env);
        const sCol = inSewerNow ? [0.76, 0.86, 0.80] : [0.92, 0.95, 0.98];
        const spin = (wi % 2 === 0 ? 1 : -1) * (timeSec * 0.28 + seed + wi);
        pushCloudPuff(sv, sx + driftX, wy, sz + driftZ, rad, spin, sCol, 0.30);
      }
    }
    if (sv.length) drawDynamic(dynBuf, sv, TEX.steamPuff || TEX.solid, inSewerNow ? 0.46 : 0.52);
    // Step 95: Soft Sparkling Aqua-White Fountain Mist rising from Central Park Bethesda Fountain!
    if (!inSewerNow && Math.hypot(-36 - camX, -526 - camZ) < 95) {
      sv.length = 0;
      for (let wi = 0; wi < 6; wi++) {
        const age = ((timeSec * 0.44 + wi / 6) % 1.0);
        const ang = wi * 1.05 + timeSec * 0.22;
        const rad = (0.45 + age * 1.15) * Math.sin(age * Math.PI);
        pushCloudPuff(sv, -36 + Math.cos(ang) * (1.8 + age * 1.4), 1.15 + age * 2.4, -526 + Math.sin(ang) * (1.8 + age * 1.4), rad, timeSec * 0.25 + wi, [0.76, 0.95, 1.0], 0.72);
      }
      if (sv.length) drawDynamic(dynBuf, sv, TEX.steamPuff || TEX.solid, 0.42);
    }
    // Translucent World Event Smoke Plumes (Soft Volumetric Purple Supply Signals / Airdrops, Satellite Smoke & Patrol Heli Spotlight!)
    if (!inSewerNow && typeof WorldEventSystem !== 'undefined') {
      _dynEvSmoke.length = 0; _dynEvBeam.length = 0;
      const evSmokeV = _dynEvSmoke, evBeamV = _dynEvBeam, evBeamG = _dynEvBeamG;
      for (const fl of WorldEventSystem.flares) {
        for (let wi = 0; wi < 8; wi++) {
          const age = ((timeSec * 0.46 + wi / 8) % 1.0);
          const env = Math.sin(age * Math.PI);
          const rad = (0.55 + age * 1.95) * (0.45 + 0.55 * env);
          pushCloudPuff(evSmokeV, fl.x + Math.sin(timeSec + wi * 1.3) * age * 1.35, fl.y + 0.45 + age * 14.0, fl.z + Math.cos(timeSec + wi * 1.7) * age * 1.35, rad, timeSec * 0.35 + wi, [0.78, 0.34, 1.00], 0.85);
        }
      }
      for (const ad of WorldEventSystem.airdrops) {
        if (ad.looted || !ad.landed) continue;
        for (let wi = 0; wi < 7; wi++) {
          const age = ((timeSec * 0.42 + wi / 7) % 1.0);
          const env = Math.sin(age * Math.PI);
          const rad = (0.48 + age * 1.55) * (0.45 + 0.55 * env);
          pushCloudPuff(evSmokeV, ad.x + Math.sin(timeSec + wi * 1.4) * age * 1.1, ad.y + 1.65 + age * 10.0, ad.z + Math.cos(timeSec + wi * 1.6) * age * 1.1, rad, -timeSec * 0.32 + wi, [0.80, 0.40, 1.00], 0.80);
        }
      }
      if (WorldEventSystem.satellite.active && !WorldEventSystem.satellite.falling && !WorldEventSystem.satellite.looted) {
        const sat = WorldEventSystem.satellite;
        for (let wi = 0; wi < 7; wi++) {
          const age = ((timeSec * 0.40 + wi / 7) % 1.0);
          const env = Math.sin(age * Math.PI);
          const rad = (0.62 + age * 2.1) * (0.45 + 0.55 * env);
          pushCloudPuff(evSmokeV, sat.x + Math.sin(timeSec + wi * 1.5) * age * 1.5, sat.y + 1.8 + age * 11.0, sat.z + Math.cos(timeSec + wi * 1.3) * age * 1.5, rad, timeSec * 0.30 + wi, [0.95, 0.56, 0.16], 0.68);
        }
      }
      if (WorldEventSystem.heli.active && !WorldEventSystem.heli.jammed) {
        const hl = WorldEventSystem.heli;
        const beamCol = hl.lockedOnPlayer ? [1.0, 0.14, 0.16] : [1.0, 0.74, 0.22];
        addLimbSegment(evBeamG, 'solid', [hl.x, hl.y - 1.2, hl.z], [hl.spotX, 0.2, hl.spotZ], 0.6, 12.0, 10, beamCol, 1.0);
        addCylinder(evBeamG, 'solid', hl.spotX, 0.28, hl.spotZ, 12.0, 12.0, 0.12, 14, beamCol, 1.0);
      }
      if (evSmokeV.length) drawDynamic(dynBuf, evSmokeV, TEX.steamPuff || TEX.solid, 0.62);
      if (evBeamV.length) drawDynamic(dynBuf, evBeamV, TEX.solid, 0.24);
    }
    gl.depthMask(true); gl.disable(gl.BLEND);
  }

  // Interactive 3D Crosshair Personal AI Hardware Inspector Raycast & Translucent Highlight Box (inside HQ!)
  if (typeof QuantHQSystem !== 'undefined' && QuantHQSystem.raycastHardware) {
    const ldx = camTgt[0] - camPos[0], ldy = camTgt[1] - camPos[1], ldz = camTgt[2] - camPos[2];
    const lLen = Math.hypot(ldx, ldy, ldz) || 1;
    const hit = QuantHQSystem.raycastHardware(camPos, [ldx / lLen, ldy / lLen, ldz / lLen]);
    if (hit && hit.box) {
      const b = hit.box;
      const pulse = 0.20 + 0.10 * Math.sin(timeSec * 6.5);
      const hv = [];
      addBox({ solid: hv }, 'solid', b.cx, b.cy, b.cz, b.rx * 2 + 0.04, b.ry * 2 + 0.04, b.rz * 2 + 0.04, hit.empty ? [0.98, 0.80, 0.24] : [0.00, 0.96, 1.00], { emissive: 1.0 });
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      drawDynamic(dynBuf, hv, TEX.solid, pulse);
      gl.depthMask(true); gl.disable(gl.BLEND);
    }
  }

  // 1st-Person Vehicle Interior Cockpit OR Rust-Style Gloved Arms & AI iPad Viewmodel!
  if (camMode === 'fps' && !player.thirdPerson) {
    if (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar) {
      if (DriveSystem.activeCar.type !== 'rowboat') drawVehicleInterior(DriveSystem.activeCar, timeSec);
    } else {
      drawFPSViewmodel(camPos, activeYaw, viewPitch, timeSec, ms);
    }
  }

  // Tick QuantInvests HQ Passive Yield, Autonomous AI Engine, Market Catalysts, Rust World Events, Story Missions, AI Companion iPad & Auto-Save
  MarketEventSystem.tick(dt);
  if (typeof WorldEventSystem !== 'undefined') WorldEventSystem.tick(dt, timeSec);
  QuantHQSystem.tick(dt);
  if (typeof QIIQSystem !== 'undefined') QIIQSystem.tick(dt);
  if (typeof MissionSystem !== 'undefined') MissionSystem.tick();
  if (typeof CompanionSystem !== 'undefined') CompanionSystem.tick(dt, timeSec);
  SaveSystem.tick(dt);

  // Zone / Room Detection HUD
  const rx = camMode === 'fps' ? player.x : orbit.targetX;
  const rz = camMode === 'fps' ? player.z : orbit.targetZ;
  let roomName = null;
  if (camMode === 'fps') {
    if (rx > 4.8 && rx < 23.2 && rz > 75.8 && rz < 96.2 && player.footY >= 12.0 && player.footY < 19.5) {
      roomName = '40 BROAD ST — MY APARTMENT (LOFT 4B) • OVERLOOKING HQ & FED RESERVE';
    }
    else if (rx > 27 && rx < 53 && rz > 43 && rz < 67 && player.footY >= 0 && player.footY < 19.8) {
      roomName = player.footY >= 12.8
        ? 'QUANTINVESTS.COM HQ — 4F QIIQ COMPUTE MINING & FORGE FLOOR'
        : (player.footY >= 8.2
          ? 'QUANTINVESTS.COM HQ — 3F LINUX & SYSTEMS ENGINEERING FLOOR'
          : (player.footY >= 3.5
            ? 'QUANTINVESTS.COM HQ — 2F GLASS CATWALK & TRADING GALLERY'
            : `QUANTINVESTS.COM HQ — ${QuantHQSystem.built.aiCore ? 'AI AUTONOMOUS CORE ONLINE' : '1F EXECUTIVE TRADING FLOOR'}`));
      if (typeof MissionSystem !== 'undefined') MissionSystem.markFlag('visitedHQ');
    }
    else if (rx > -44.5 && rx < -23.5 && rz > 45.5 && rz < 66.5 && player.footY >= 0 && player.footY < 6) {
      roomName = rx < -35.0 ? 'CAFÉ BELLINI — BACK-ROOM SYNDICATE LOUNGE' : 'CAFÉ BELLINI — BROAD ST ESPRESSO BAR';
    }
    else if (rx > 72.5 && rx < 115.5 && rz > -135.0 && rz < -105.0 && player.footY >= 0 && player.footY < 14) {
      roomName = `FEDERAL RESERVE BANK — ${ms.fedCracked ? 'BULLION VAULT (LASERS DISARMED)' : 'ARMORED DEPOSITORY (BIOMETRIC LOCK)'}`;
    }
    else if (rx > -32.8 && rx < -7.2 && rz > -194.0 && rz < -170.0 && player.footY >= 0 && player.footY < 14) {
      roomName = player.footY > 3.0 ? 'FULTON OCULUS — UPPER VIEWING MEZZANINE' : 'FULTON TRANSIT HUB — OCULUS CONCOURSE (2·3 4·5 A·C J·Z)';
    }
    else if (rx > 475.0 && rx < 509.0 && rz > -217.0 && rz < -173.0) {
      roomName = player.footY >= 20.5
        ? 'BROOKLYN DUMBO — EMPIRE STORES ROOFTOP HELIPAD (MINICOPTER)'
        : (player.footY >= 4.5
          ? 'BROOKLYN DUMBO — EMPIRE STORES 2F GALLERY MEZZANINE'
          : 'BROOKLYN DUMBO — EMPIRE STORES LOFT & WATERFRONT CAFÉ (SAFE)');
    }
    else if (rz < -364 && rx > -196 && rx < 124 && player.footY >= 0 && player.footY < 16) {
      if (rz < -548) roomName = rx < -68 ? 'CENTRAL PARK — BOW BRIDGE & THE LAKE (SAFE)' : 'CENTRAL PARK — THE LAKE & LOEB BOATHOUSE (SAFE)';
      else if (rz < -508 && rx > -64 && rx < -8) roomName = 'CENTRAL PARK — BETHESDA TERRACE & ANGEL FOUNTAIN (SAFE)';
      else if (rx > 4 && rz > -454 && rz < -386) roomName = 'CENTRAL PARK — GAPSTOW STONE BRIDGE & THE POND (SAFE)';
      else if (rx < -74 && rz > -525 && rz < -410) roomName = 'CENTRAL PARK — SHEEP MEADOW LAWN (SAFE)';
      else roomName = 'CENTRAL PARK — THE MALL & LITERARY WALK (SAFE)';
    }
    else if (player.footY > 55.0) roomName = '16F 11 WALL ROOF TERRACE (CHINOOK CRATE)';
    else if (player.footY < -7.2) {
      if (rz > 244) roomName = rx < -24 ? 'B2 SEWER — BATTERY PARK HARBOR OUTFALL CULVERT' : 'B2 SEWER — HARBOR OUTFALL SPUR';
      else if (rx < -24 && rz > 48 && rz < 64) roomName = 'B2 SEWER — CAFÉ BELLINI BOOTLEGGER CELLAR';
      else if (rx > 32 && rx < 48 && rz > 46) roomName = 'B2 SEWER — QUANTINVESTS HQ BASEMENT FIBER VAULT';
      else if (rx > 86 && rz < -105) roomName = 'B2 SEWER — FEDERAL RESERVE DRAINAGE CULVERT';
      else if (rx > 86) roomName = 'B2 SEWER — LIBERTY DRAINAGE CULVERT → FED VAULT';
      else if (rx > 6 && rz < -6) roomName = 'B2 SEWER — NYSE 11 WALL VAULT SUB-CELLAR';
      else if (rz < -6) roomName = 'B2 SEWER — B1 SUBWAY MAINTENANCE BYPASS HUB';
      else if (rx > 2) roomName = 'B2 SEWER — WALL ST CROSS-TRUNK';
      else if (Math.hypot(rx - (-8), rz - 31) < 9) roomName = 'B2 SEWER — BROAD & WALL CENTRAL CISTERN ROTUNDA';
      else roomName = 'B2 SEWER — BROAD ST BRICK-ARCHED MAIN TRUNK';
    }
    else if (player.footY < -2.5) {
      if (rx < -29) { roomName = 'B1 WEST SUBWAY TUNNEL → TRINITY'; RoadmapSystem.markEvent('walkedTunnel'); }
      else if (rz < -19) { roomName = 'B1 NORTH SUBWAY TUNNEL → FULTON'; RoadmapSystem.markEvent('walkedTunnel'); }
      else roomName = 'B1 WALL ST SUBWAY & BREAKER ROOM';
    }
    else if (rx > -28 && rx < 4 && rz > -24 && rz < 11.5) roomName = player.footY > 5.0 ? (rx < -18 ? '2F GREEN CARD SECURITY OFFICE' : '2F OPENING BELL MEZZANINE') : '1F NYSE MAIN TRADING FLOOR';
    else if (rx >= 4 && rx < 24 && rz > -24 && rz <= -11) roomName = '1F NYSE GOLD VAULT (BLUE CARD)';
    else if (rx >= 4 && rx < 24 && rz > -11 && rz < 14) roomName = '1F 11 WALL SECURITY LOBBY';
  }
  const isIndoorsNow = !!(roomName && player.footY >= -1.0 && player.footY < 50.0 && !roomName.includes('ROOF') && !roomName.includes('HELIPAD'));
  if (typeof SoundFX !== 'undefined' && SoundFX.updateAmbient) {
    SoundFX.updateAmbient(dt, rx, camMode === 'fps' ? player.footY : orbit.targetY, rz, isIndoorsNow, activeWeather);
  }
  if (typeof WeatherFX !== 'undefined') {
    WeatherFX.render(dt, activeWeather, isIndoorsNow, bgSub || bgSewer, timeSec);
  }

  let activeMon = null;
  for (const m of MONUMENTS) if (Math.hypot(rx - m.x, rz - m.z) <= m.radius) { activeMon = m; break; }
  if (camMode === 'fps' && activeMon) {
    if (activeMon.id === 'bull') RoadmapSystem.markEvent('visitedBull');
    if (activeMon.id === 'battery') RoadmapSystem.markEvent('visitedHarbor');
    if (activeMon.id === 'cafe') RoadmapSystem.markEvent('visitedCafe');
    if (activeMon.id === 'qihq') {
      RoadmapSystem.markEvent('visitedHQ');
      if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('visit_hq');
    }
  }
  const nextGrid = `${getGridCoord(rx, rz)} • ${activeMon ? activeMon.short : 'WALL ST'}`;
  const nextZone = roomName || (activeMon ? `${activeMon.name} • ${activeMon.tier}` : 'Financial District • Lower Manhattan');
  if (nextGrid !== hudDom.lastGrid) { hudDom.lastGrid = nextGrid; if (hudDom.gridReadout) hudDom.gridReadout.textContent = nextGrid; }
  if (nextZone !== hudDom.lastZone) { hudDom.lastZone = nextZone; if (hudDom.zoneReadout) hudDom.zoneReadout.textContent = nextZone; }

  const modalPaused = isModalOpen();
  if (typeof SurvivalSystem !== 'undefined') SurvivalSystem.tick(dt, activeMon);
  const healMult = typeof MarketEventSystem.getHealMult === 'function' ? MarketEventSystem.getHealMult() : (MarketEventSystem.getActive().healMult || 1.0);
  if (camMode === 'fps' && activeMon && activeMon.safe) {
    zoneAlert.className = 'safe'; zoneAlert.textContent = healMult > 1.05 ? `SAFE ZONE • ${healMult.toFixed(1)}X HEAL` : 'SAFE ZONE • HEALING';
    if (!modalPaused) player.hp = Math.min(100, player.hp + 8 * healMult * dt);
  } else if (camMode === 'fps' && activeMon && activeMon.rad > 0 && showRustProps && player.footY >= -2.5) {
    const radProt = typeof SurvivalSystem !== 'undefined' ? Math.round(SurvivalSystem.getGear().rad * 100) : 0;
    zoneAlert.className = radProt >= 100 ? 'safe' : 'rad';
    zoneAlert.textContent = modalPaused ? 'RADIATION • PAUSED (MODAL)' : (radProt >= 100 ? 'HAZMAT SEALED • 100% RAD IMMUNE' : `RADIATION • ${activeMon.rad * 12} RAD/S (${radProt}% PROT)`);
  } else { zoneAlert.className = ''; }

  const inter = getInteractable();
  const nextInteract = inter ? `PRESS [E] — ${inter.label}` : '';
  if (nextInteract !== hudDom.lastInteract) {
    hudDom.lastInteract = nextInteract;
    interactEl.style.display = inter ? 'block' : 'none';
    if (inter) setHotkeyText(interactEl, nextInteract);
  }

  const rHp = Math.round(player.hp), rStam = Math.round(player.stamina), rScrap = player.scrap;
  if (rHp !== hudDom.lastHp) { hudDom.lastHp = rHp; if (hudDom.barHp) hudDom.barHp.style.width = `${player.hp}%`; if (hudDom.valHp) hudDom.valHp.textContent = rHp; }
  if (rStam !== hudDom.lastStam) { hudDom.lastStam = rStam; if (hudDom.barStam) hudDom.barStam.style.width = `${player.stamina}%`; if (hudDom.valStam) hudDom.valStam.textContent = rStam; }
  if (rScrap !== hudDom.lastScrap) { hudDom.lastScrap = rScrap; if (hudDom.barScrap) hudDom.barScrap.style.width = `${Math.min(100, player.scrap/5)}%`; if (hudDom.valScrap) hudDom.valScrap.textContent = rScrap; }

  // Compass (quantized to 0.5° so static views skip DOM rebuilds!)
  const heading = Math.round((((-activeYaw * 180 / Math.PI) % 360 + 360) % 360) * 2) / 2;
  const cw = compassStrip.clientWidth || 440, mid = cw/2, pxDeg = 3.0;
  const cards = { 0:'N',45:'NE',90:'E',135:'SE',180:'S',225:'SW',270:'W',315:'NW' };
  let html = '';
  for (let d=0;d<360;d+=15) {
    const diff = ((d - heading + 540) % 360) - 180;
    if (Math.abs(diff) > 65) continue;
    html += `<div class="c-tick ${cards[d]?'card':''}" style="left:${(mid + diff*pxDeg).toFixed(1)}px">${cards[d]||d}</div>`;
  }
  if (activeWaypoint) {
    const dx = activeWaypoint.x - camPos[0], dz = activeWaypoint.z - camPos[2];
    const distM = Math.round(Math.hypot(dx, dz));
    const wpY = Number.isFinite(activeWaypoint.y) ? activeWaypoint.y : 0.4;
    const dyWp = wpY - player.footY;
    const floorHint = wpY < -7.5 ? 'B2 SEWER' : wpY < -2.5 ? 'B1 SUBWAY' : wpY > 55 ? '16F ROOF' : wpY > 11 ? 'APT 4B' : wpY > 4.2 ? '2F' : 'STREET';
    const vertTag = dyWp <= -2.5 ? ` • ↓ ${Math.round(-dyWp)}m BELOW (${floorHint})` : (dyWp >= 2.5 ? ` • ↑ ${Math.round(dyWp)}m ABOVE (${floorHint})` : '');
    const distLabel = `${distM}m${vertTag}`;
    const diff = (((Math.atan2(dx,-dz)*180/Math.PI + 360) % 360) - heading + 540) % 360 - 180;
    if (Math.abs(diff) <= 65) html += `<div class="c-mark" style="left:${(mid + diff*pxDeg).toFixed(1)}px; background:${activeWaypoint.color}">◆ ${activeWaypoint.name} ${distLabel}</div>`;

    // Rotate Top-Center Mission Directional Arrow (➤ points right by default, so -90° = straight ahead!)
    if (hudDom.missionArrow) hudDom.missionArrow.style.transform = `rotate(${(diff - 90).toFixed(1)}deg)`;
    if (hudDom.mhDist) hudDom.mhDist.textContent = dyWp <= -2.5 ? `${distM}m ↓${floorHint}` : (dyWp >= 2.5 ? `${distM}m ↑${floorHint}` : `${distM}m`);

    // Project 3D Destination Marker onto Screen (or clamp cleanly to viewport edge with directional arrow!)
    const dm = hudDom.destMarker;
    if (dm) {
      if (isModalOpen()) {
        dm.style.display = 'none';
      } else {
        const wy = wpY + 2.0;
        const wx = activeWaypoint.x, wz = activeWaypoint.z;
        const cx = vp[0]*wx + vp[4]*wy + vp[8]*wz + vp[12];
        const cy = vp[1]*wx + vp[5]*wy + vp[9]*wz + vp[13];
        const cw = vp[3]*wx + vp[7]*wy + vp[11]*wz + vp[15];
        const W = window.innerWidth, H = window.innerHeight;
        let sx, sy, offScreen = false;
        if (cw > 0.1) {
          sx = (cx / cw * 0.5 + 0.5) * W;
          sy = (-cy / cw * 0.5 + 0.5) * H;
          offScreen = sx < 76 || sx > W - 76 || sy < 120 || sy > H - 90;
        } else {
          // Behind camera: push cleanly to left/right screen edge based on bearing diff
          offScreen = true;
          sx = diff < 0 ? 64 : W - 64;
          sy = H * 0.55;
        }
        let clX = Math.max(76, Math.min(W - 76, sx));
        let clY = Math.max(122, Math.min(H - 96, sy));
        if (clX < 305 && clY < 415) clX = 305;
        else if (clX > W - 295 && clY < 450) clX = W - 295;
        dm.style.display = 'flex';
        dm.style.left = `${clX.toFixed(0)}px`;
        dm.style.top = `${clY.toFixed(0)}px`;
        dm.style.borderColor = activeWaypoint.color || '#00f2fe';
        dm.classList.toggle('edge', offScreen);
        if (hudDom.destDir) {
          hudDom.destDir.style.color = activeWaypoint.color || '#00f2fe';
          hudDom.destDir.textContent = dyWp <= -2.5 ? '▼' : (dyWp >= 2.5 ? '▲' : (!offScreen ? '◆' : (diff < -25 ? '◀' : diff > 25 ? '▶' : (sy < 122 ? '▲' : '▼'))));
        }
        if (hudDom.destLabel) hudDom.destLabel.textContent = activeWaypoint.name || 'DESTINATION';
        if (hudDom.destDist) hudDom.destDist.textContent = distLabel;
      }
    }
  }
  // 3D-Projected Floating "PRESS [E]" Badges Directly Over Nearby Item Boxes (hides items behind locked vault walls!)
  const itemELayer = hudDom.itemELayer;
  if (itemELayer) {
    if (isModalOpen() || camMode === 'orbit') {
      if (hudDom.lastItemEHTML !== '') { hudDom.lastItemEHTML = ''; itemELayer.innerHTML = ''; }
    } else {
      const W = window.innerWidth, H = window.innerHeight;
      const tags = [];
      const projTag = (wx, wy, wz, dist, isPickup, inRange, text, verb = 'TO PICK UP') => {
        const cx = vp[0]*wx + vp[4]*wy + vp[8]*wz + vp[12];
        const cy = vp[1]*wx + vp[5]*wy + vp[9]*wz + vp[13];
        const cw = vp[3]*wx + vp[7]*wy + vp[11]*wz + vp[15];
        if (cw <= 0.15) return;
        const sx = (cx / cw * 0.5 + 0.5) * W;
        const sy = (-cy / cw * 0.5 + 0.5) * H;
        if (sx < 40 || sx > W - 40 || sy < 72 || sy > H - 48) return;
        tags.push({ sx: Math.round(sx * 0.5) * 2, sy: Math.round(sy * 0.5) * 2, dist, isPickup, inRange, text, verb });
      };
      if (showRustProps) {
        for (const c of lootCrates) {
          if (c.looted) continue;
          if (typeof isInsideLockedVault === 'function' && isInsideLockedVault(c.x, c.y, c.z)) continue;
          if (Math.abs(c.y - player.footY) > 3.8) continue;
          const d = Math.hypot(c.x - player.x, c.z - player.z);
          if (d > 18) continue;
          const inRange = d < 3.8 && Math.abs(player.footY - c.y) < 2.2;
          projTag(c.x, c.y + 1.42, c.z, d, false, inRange, inRange ? `${c.label}` : `${c.label} • ${Math.round(d)}m`);
        }
      }
      for (const pk of pickups) {
        if (pk.taken) continue;
        if (typeof isInsideLockedVault === 'function' && isInsideLockedVault(pk.x, pk.y, pk.z)) continue;
        if (Math.abs((pk.y - 0.85) - player.footY) > 3.8) continue;
        const d = Math.hypot(pk.x - player.x, pk.z - player.z);
        if (d > 16) continue;
        const inRange = d < 3.0 && Math.abs(player.footY - (pk.y - 1.0)) < 2.2;
        projTag(pk.x, pk.y + 0.62, pk.z, d, true, inRange, inRange ? `${pk.label}` : `${pk.label} • ${Math.round(d)}m`);
      }
      // Step 76: Clear 3D World-Space Signifier Badges for Interactive B2 Sewer Trapdoors & Hatches!
      if (typeof SEWER_ACCESS !== 'undefined') {
        for (const acc of SEWER_ACCESS) {
          const isBelow = player.footY < -7.2;
          const pt = isBelow ? acc.below : acc.above;
          if (!pt || Math.abs(pt.y - player.footY) > 3.2) continue;
          const d = Math.hypot(pt.x - player.x, pt.z - player.z);
          if (d > 11.5) continue;
          const inR = d < 3.4;
          const lbl = isBelow ? `🪜 B2 LADDER → ${acc.short}` : `🕳️ ${acc.name.toUpperCase()}`;
          projTag(pt.x, pt.y + (isBelow ? 1.55 : 0.72), pt.z, d, true, inR, inR ? lbl : `${lbl} • ${Math.round(d)}m`, isBelow ? 'TO CLIMB' : 'TO ENTER B2');
        }
      }
      // Step 77: 3D Floating Entrance Badge for 40 Broad St Residential Lobby Door & Upstairs Apt 4B Elevator
      if (Math.abs(player.footY - 0.24) < 2.2) {
        const dApt = Math.hypot(4.5 - player.x, 86.0 - player.z);
        if (dApt <= 12.0) {
          projTag(4.55, 2.25, 86.0, dApt, true, dApt < 4.4, dApt < 4.4 ? '🏢 40 BROAD ST LOBBY → APT 4B' : `🏢 40 BROAD ST LOBBY • ${Math.round(dApt)}m`, 'TO ENTER');
        }
      } else if (player.footY > 11.5 && player.footY < 17.0 && player.x > 4.5 && player.x < 23.5 && player.z > 75.5 && player.z < 96.5) {
        const dEl = Math.hypot(7.8 - player.x, 94.8 - player.z);
        if (dEl <= 10.0) {
          projTag(7.8, 15.85, 95.0, dEl, true, dEl < 3.6, '🏢 APT 4B ELEVATOR → BROAD ST', 'TO RIDE DOWN');
        }
      }
      if (!ms.fedCracked) {
        const df = Math.hypot(94.0 - player.x, -104.0 - player.z);
        if (df < 26 && Math.abs(player.footY) < 3.5) {
          const inR = df < 5.0;
          const lbl = ms.inv.red
            ? `FED VAULT ENTRANCE — SWIPE RED KEYCARD • ${Math.round(df)}m`
            : `FED VAULT ENTRANCE (SEALED) — NEEDS RED KEYCARD (NYSE 1F VAULT) OR B2 SEWER • ${Math.round(df)}m`;
          projTag(94.0, 3.85, -104.4, df, !!ms.inv.red, inR, lbl, ms.inv.red ? 'TO SWIPE' : 'LOCKED');
        }
      }
      if (typeof WorldEventSystem !== 'undefined') {
        for (const ad of WorldEventSystem.airdrops) {
          if (ad.looted || !ad.landed) continue;
          const d = Math.hypot(ad.x - player.x, ad.z - player.z);
          if (d > 28) continue;
          const inRange = d < 4.0 && Math.abs(player.footY - ad.groundY) < 2.5;
          projTag(ad.x, ad.y + 1.85, ad.z, d, true, inRange, inRange ? ad.label : `${ad.label} • ${Math.round(d)}m`);
        }
        const sat = WorldEventSystem.satellite;
        if (sat.active && !sat.falling && !sat.looted) {
          const d = Math.hypot(sat.x - player.x, sat.z - player.z);
          if (d <= 28) {
            const inRange = d < 4.5 && Math.abs(player.footY - sat.targetY) < 2.6;
            projTag(sat.x, sat.y + 2.4, sat.z, d, false, inRange, inRange ? 'ORBITAL SATELLITE SALVAGE' : `SATELLITE WRECK • ${Math.round(d)}m`);
          }
        }
        const cg = WorldEventSystem.cargo;
        if (cg.active && cg.state === 'docked') {
          for (const cr of cg.crates) {
            if (cr.looted) continue;
            const wx = cg.x + cr.lx, wz = cg.z + cr.lz, d = Math.hypot(wx - player.x, wz - player.z);
            if (d <= 24) projTag(wx, 3.8, wz, d, false, d < 3.8 && Math.abs(player.footY - 2.4) < 2.4, d < 3.8 ? cr.label : `${cr.label} • ${Math.round(d)}m`);
          }
          if (cg.locked && cg.locked.state !== 'looted') {
            const wx = cg.x + cg.locked.lx, wz = cg.z + cg.locked.lz, d = Math.hypot(wx - player.x, wz - player.z);
            if (d <= 26) {
              const lbl = cg.locked.state === 'ready' ? 'CARGO LOCKED CRATE' : (cg.locked.state === 'hacking' ? `HACKING (${Math.ceil(cg.locked.timer)}s)` : 'LOCKED CRATE (12s HACK)');
              projTag(wx, 4.3, wz, d, true, d < 4.0 && Math.abs(player.footY - 2.4) < 2.4, d < 4.0 ? lbl : `${lbl} • ${Math.round(d)}m`);
            }
          }
        }
      }
      if (Math.abs(player.footY - 0.5) < 2.2) {
        const dockDist = Math.hypot(32.32 - player.x, 64.05 - player.z);
        if (dockDist <= 12) {
          projTag(32.32, 2.08, 64.05, dockDist, true, dockDist < 3.6, dockDist < 3.6 ? 'AI COMPANION iPAD DOCK' : `AI iPAD DESK DOCK • ${Math.round(dockDist)}m`, 'TO OPEN');
        }
        const elDist = Math.hypot(33.8 - player.x, 45.6 - player.z);
        if (elDist <= 12) {
          projTag(33.8, 2.0, 45.6, elDist, true, elDist < 3.0, '3F LINUX / 4F QIIQ ELEVATOR', 'TO RIDE UP');
        }
        if (typeof PowerGridSystem !== 'undefined') {
          const pg = PowerGridSystem;
          const bDist = Math.hypot(28.9 - player.x, 56.0 - player.z);
          if (bDist <= 11) {
            const bSpec = (typeof BATTERY_SPECS !== 'undefined' && BATTERY_SPECS[pg.batteryTier]) || { name: 'Battery Bank', cap: 400 };
            const pct = Math.round(((pg.batteryCharge || 0) / Math.max(1, bSpec.cap)) * 100);
            const lbl = `🔋 ${bSpec.name.toUpperCase()} • ${pct}% • ${pg.gridPowered ? 'ONLINE ⚡' : 'DRAINED'}`;
            projTag(29.1, 2.15, 56.0, bDist, pg.gridPowered, bDist < 3.8, bDist < 3.8 ? lbl : `${lbl} • ${Math.round(bDist)}m`, 'TO MANAGE GRID');
          }
        }
      }
      if (player.footY >= 8.0 && player.footY < 14.0 && player.x > 26 && player.x < 54 && player.z > 42 && player.z < 68) {
        const done3F = typeof EngFloorSystem !== 'undefined' ? EngFloorSystem.getCompletedCount() : 0;
        const total3F = typeof ENG_TASKS !== 'undefined' ? ENG_TASKS.length : 12;
        const engPoints = [
          [40.0, 11.2, 52.0, `LINUX KERNEL HUB (${done3F}/${total3F} TASKS)`, 'TO OPEN TERMINAL', 3.8],
          [40.0, 11.0, 61.8, 'ROOT (/) FILE SYSTEM TREE', 'TO EXPLORE', 3.8],
          [33.4, 10.6, 55.5, 'BASH COMMAND-LINE DEV POD', 'TO RUN BASH', 3.8],
          [45.3, 10.9, 56.5, 'LINUX OPS & 20-COMMAND GUIDE', 'TO INSPECT', 3.8],
          [33.8, 10.5, 45.6, 'EXPRESS ELEVATOR → 1F HQ', 'TO RIDE DOWN', 3.0]
        ];
        for (const [ex, ey, ez, lbl, verb, rng] of engPoints) {
          const d = Math.hypot(ex - player.x, ez - player.z);
          if (d <= 16) projTag(ex, ey, ez, d, true, d < rng, d < rng ? lbl : `${lbl} • ${Math.round(d)}m`, verb);
        }
      }
      // Step 80: 4F QIIQ Datacenter & Server Construction Workbench Floating 3D Badges
      if (player.footY >= 12.6 && player.footY < 19.5 && player.x > 26.8 && player.x < 53.2 && player.z > 42.8 && player.z < 67.2) {
        const dWb = Math.hypot(40.0 - player.x, 61.4 - player.z);
        if (dWb <= 14) projTag(40.0, 15.65, 61.4, dWb, true, dWb < 4.2, dWb < 4.2 ? '🛠️ ESD SERVER CONSTRUCTION WORKBENCH & FORGE' : `🛠️ SERVER WORKBENCH • ${Math.round(dWb)}m`, 'TO FORGE');
        const dNoc = Math.hypot(40.0 - player.x, 49.8 - player.z);
        if (dNoc <= 14) projTag(40.0, 15.95, 49.8, dNoc, true, dNoc < 3.6, dNoc < 3.6 ? '◈ 4F QIIQ NOC & RACK TERMINAL' : `◈ QIIQ TERMINAL • ${Math.round(dNoc)}m`, 'TO OPEN');
      }
      // Live Floating 3D AI Agent Cubicle Nameplates & Status Badges inside QuantInvests HQ (1F & 3F!)
      if (typeof NPCSystem !== 'undefined' && NPCSystem.hqTraders && player.x > 27 && player.x < 53 && player.z > 43 && player.z < 67) {
        for (const q of NPCSystem.hqTraders) {
          if (!q.desk) continue;
          if (Math.abs(q.y - player.footY) > 2.6) continue;
          const d = Math.hypot(q.x - player.x, q.z - player.z);
          if (d > 14) continue;
          const st = q.status || 'CODING';
          projTag(q.x, q.y + 1.82, q.z, d, st.includes('OVERCLOCK') || st === 'SHIPPING', d < 3.1, `${q.name} • ${q.desk} • ● ${st}`, 'TO REVIEW');
        }
      }
      if (typeof SurvivalSystem !== 'undefined') {
        for (const bag of SurvivalSystem.sciLootBags) {
          if (bag.looted) continue;
          if (Math.abs(bag.y - player.footY) > 3.8) continue;
          const d = Math.hypot(bag.x - player.x, bag.z - player.z);
          if (d > 18) continue;
          projTag(bag.x, bag.y + 0.85, bag.z, d, true, d < 3.6 && Math.abs(player.footY - bag.y) < 2.2, d < 3.6 ? bag.label : `${bag.label} • ${Math.round(d)}m`);
        }
      }
      if (player.footY > 5.0 && player.footY < 10.5 && player.x > -28 && player.x < 4 && player.z > -24 && player.z < -6) {
        const dBell = Math.hypot(-11.5 - player.x, -15.4 - player.z);
        if (dBell < 16) {
          projTag(-11.5, 9.95, -15.4, dBell, ms.bellAnimTimer > 0, dBell < 3.6, ms.bellAnimTimer > 0 ? `🔔 OPENING BELL LIVE ON-AIR! (x${ms.bellCount})` : `🔔 NYSE OPENING BELL (x${ms.bellCount})`, 'TO RING');
        }
        if (!ms.greenOpen) {
          const dGr = Math.hypot(-17.3 - player.x, -16.4 - player.z);
          if (dGr < 16) {
            projTag(-17.35, 9.55, -16.30, dGr, ms.powerTimer > 0 && ms.inv.green, dGr < 3.2,
              ms.powerTimer <= 0 ? '🟩 2F EXECUTIVE DOOR (NEEDS B1 FUSE)' : (ms.inv.green ? '🟩 2F EXECUTIVE GREEN READER' : '🟩 2F EXECUTIVE DOOR (NEED GREEN CARD)'),
              ms.powerTimer > 0 && ms.inv.green ? 'TO UNLOCK' : 'TO CHECK');
          }
        }
      }
      if (player.footY < -3.0 && player.footY > -7.5) {
        const dBrk = Math.hypot(-3.6 - player.x, -16.6 - player.z);
        if (dBrk < 24) {
          projTag(-3.6, -4.1, -17.3, dBrk, true, dBrk < 3.2, ms.powerTimer > 0 ? `⚡ NYSE POWER ONLINE (${Math.ceil(ms.powerTimer)}s)` : '⚡ B1 NYSE FUSE BREAKER BOX', ms.powerTimer > 0 ? 'TO EXTEND' : 'TO INSERT FUSE');
        }
      }
      if (typeof PowerGridSystem !== 'undefined') {
        const pg = PowerGridSystem;
        const dCon = Math.hypot(73.5 - player.x, 14.5 - player.z);
        if (dCon < 22 && Math.abs(player.footY - 0.24) < 3.5) {
          projTag(73.5, 2.55, 14.5, dCon, true, dCon < 3.6, `⚡ CONED POWERGRID (${pg.getTotalFuses()}/2)`, pg.isIslandOnline() ? 'ONLINE ✓' : 'TO INSERT FUSE');
        }
        const dSew = Math.hypot(40.0 - player.x, 31.0 - player.z);
        if (dSew < 20 && player.footY < -7.0) {
          projTag(40.0, -7.6, 31.0, dSew, true, dSew < 3.6, `⚡ B2 SEWER POWERGRID (${pg.getTotalFuses()}/2)`, pg.sewerFused ? 'ONLINE ✓' : 'TO INSERT FUSE');
        }
        if (pg.isIslandOnline() && !pg.lootedConed) {
          const dc = Math.hypot(83.8 - player.x, 2.0 - player.z);
          if (dc < 24 && Math.abs(player.footY - 0.24) < 3.5) projTag(83.8, 2.15, 2.0, dc, false, dc < 3.8, '⚡ CONED POWERGRID ELITE CRATE');
        }
        if (pg.isIslandOnline() && !pg.lootedFulton) {
          const df = Math.hypot(-20.0 - player.x, -188.0 - player.z);
          if (df < 24 && Math.abs(player.footY - 0.22) < 3.5) projTag(-20.0, 2.15, -188.0, df, false, df < 3.8, '⚡ FULTON POWERGRID VAULT CRATE');
        }
      }
      if (player.z < -480 && player.x > -72 && player.x < 4 && player.footY >= 0 && player.footY < 4) {
        const dFnt = Math.hypot(-36.0 - player.x, -526.0 - player.z);
        if (dFnt < 26) {
          projTag(-36.0, 5.45, -526.0, dFnt, true, dFnt < 10.8, dFnt < 10.8 ? '⛲ BETHESDA FOUNTAIN (SERENITY WISH)' : `⛲ BETHESDA FOUNTAIN • ${Math.round(dFnt)}m`, 'TO WISH');
        }
      }
      // Step 97: Floating 3D [E] Badges over Wall Street Safes (Apt 4B, Café Bellini, NYPD, NYSE Sub-Cellar)
      if (typeof WALLST_SAFES !== 'undefined' && typeof SafeLockSystem !== 'undefined') {
        for (const sf of WALLST_SAFES) {
          if (Math.abs(sf.y - player.footY) > 2.8) continue;
          const d = Math.hypot(sf.x - player.x, sf.z - player.z);
          if (d > 16) continue;
          const cd = Math.ceil(SafeLockSystem.cooldowns[sf.id] || 0);
          const jam = Math.ceil(SafeLockSystem.jamTimers[sf.id] || 0);
          const inR = d < sf.range;
          const cashVal = (SafeLockSystem.cracked[sf.id] > 0) ? sf.repeatCash : sf.firstCash;
          const lbl = jam > 0
            ? `🔐 ${sf.short} (JAMMED ${jam}s)`
            : (cd > 0
              ? `🔐 ${sf.short} (REFILLS ${SafeLockSystem.fmtTime(cd)})`
              : `🔐 ${sf.short} (+$${(cashVal / 1000).toFixed(cashVal % 1000 ? 1 : 0)}K)`);
          projTag(sf.x, sf.tagY, sf.z, d, cd <= 0 && jam <= 0, inR, inR ? lbl : `${lbl} • ${Math.round(d)}m`, cd > 0 || jam > 0 ? 'LOCKED' : 'TO CRACK');
        }
      }
      if (typeof DRIVABLE_CARS !== 'undefined' && !(typeof DriveSystem !== 'undefined' && DriveSystem.activeCar)) {
        for (const v of DRIVABLE_CARS) {
          if (v.category !== 'water' && v.category !== 'air') continue;
          if (Math.abs(v.y - player.footY) > 6.0) continue;
          const d = Math.hypot(v.x - player.x, v.z - player.z);
          if (d > 28) continue;
          const inRange = d < 6.8 && Math.abs(player.footY - v.y) < 3.8;
          const icon = v.type === 'rowboat' ? '🚣' : (v.category === 'water' ? '🚤' : '🚁');
          const verb = v.type === 'rowboat' ? 'TO ROW' : (v.category === 'water' ? 'TO BOARD' : 'TO FLY');
          projTag(v.x, v.y + (v.type === 'rowboat' ? 1.45 : (v.category === 'air' ? 2.8 : 2.5)), v.z, d, true, inRange, inRange ? `${icon} ${v.name.toUpperCase()}` : `${icon} ${v.name.toUpperCase()} • ${Math.round(d)}m`, verb);
        }
      }
      tags.sort((a, b) => a.dist - b.dist);
      const shown = tags.slice(0, 6);
      const nextItemHTML = shown.map(t =>
        `<div class="item-e-tag ${t.isPickup ? 'pickup' : ''} ${t.inRange ? 'in-range' : ''}" style="left:${t.sx}px;top:${t.sy}px;"><span class="ekey">${formatHotkeys(t.inRange ? `PRESS [E] ${t.verb}` : `[E] ${t.verb}`)}</span><span>${formatHotkeys(t.text)}</span></div>`
      ).join('');
      if (nextItemHTML !== hudDom.lastItemEHTML) {
        hudDom.lastItemEHTML = nextItemHTML;
        itemELayer.innerHTML = nextItemHTML;
      }
    }
  }

  if (html !== hudDom.lastCompassHTML) {
    hudDom.lastCompassHTML = html;
    compassStrip.innerHTML = html;
  }
  if (mapOpen) drawRustMap();
  if (typeof PERF_STATS !== 'undefined') {
    const msNow = performance.now() - frameStartMs;
    PERF_STATS.frameMs = PERF_STATS.frameMs ? (PERF_STATS.frameMs * 0.88 + msNow * 0.12) : msNow;
  }
}

// Style all static HUD buttons, hotbar slots & hints with bold high-contrast [KEY] badges on boot!
function upgradeStaticHotkeys() {
  document.querySelectorAll('#hud-left .btn, #hud-right .btn, #mission-hud .btn, #inv-strip .inv-slot, #interior-jumps .jump-tag, #fishing-hud .btn, #briefcase-card .btn, #human-mini-hud .btn, #human-sim-card .btn').forEach(el => {
    if (el.querySelector('.hk')) return;
    if (HOTKEY_RE.test(el.textContent)) {
      HOTKEY_RE.lastIndex = 0;
      el.innerHTML = formatHotkeys(el.textContent);
    }
  });
}

const plBtn = document.getElementById('btn-pipeline');
if (plBtn) plBtn.onclick = () => togglePipelineModal(true);
const qiiqBtn = document.getElementById('btn-qiiq');
if (qiiqBtn) qiiqBtn.onclick = () => toggleQIIQModal(true);

// Step 108: Rust-Style 6-Slot Quick-Equip Tactical Belt Controller ([1]-[6]!)
const EQUIP_BELT_NAMES = {
  1: '📱 AI Companion iPad ([C] to open)',
  2: '🍌⚡ Nano-Banana EMP Pulse Rifle (Left-Click or [F] to fire within 18m of Scientist!)',
  3: '💉 Medical Syringe (Left-Click or [H] to heal +40 HP)',
  4: '💧 Tactical Water Canteen (Left-Click or [U] to drink)',
  5: '🟣 Supply Signal Flare (Left-Click or [X] to call C-130 Airdrop)',
  6: '🎣 Waterfront Fishing Rod (Left-Click or [Y] at harbor to fish)'
};
function equipBeltSlot(slot, silent = false) {
  const n = Math.max(1, Math.min(6, slot | 0));
  player.equippedSlot = n;
  document.querySelectorAll('#equip-belt .eq-slot').forEach(el => {
    el.classList.toggle('active', parseInt(el.dataset.eq, 10) === n);
  });
  if (!silent) {
    if (typeof SoundFX !== 'undefined' && SoundFX.uiClick) SoundFX.uiClick();
    showToast(`EQUIPPED [${n}]: ${EQUIP_BELT_NAMES[n] || ''}`);
  }
}
function useEquippedBeltItem() {
  const n = player.equippedSlot || 1;
  if (n === 1) { if (typeof CompanionSystem !== 'undefined') CompanionSystem.toggle(); return; }
  if (n === 2) { player.actionKick = 1.0; NPCSystem.fireEMP(); return; }
  if (n === 3) { player.actionKick = 0.85; NPCSystem.useMedkit(); return; }
  if (n === 4) { player.actionKick = 0.70; if (typeof SurvivalSystem !== 'undefined') SurvivalSystem.drinkWater(); return; }
  if (n === 5) { player.actionKick = 0.90; if (typeof WorldEventSystem !== 'undefined') WorldEventSystem.throwSupplySignal(); return; }
  if (n === 6) { if (typeof FishingSystem !== 'undefined') FishingSystem.toggle(true); return; }
}
document.querySelectorAll('#equip-belt .eq-slot').forEach(btn => {
  btn.onclick = () => {
    const slot = parseInt(btn.dataset.eq, 10);
    if ((player.equippedSlot || 1) === slot) useEquippedBeltItem();
    else equipBeltSlot(slot, false);
  };
});
equipBeltSlot(1, true);
const restoredSave = SaveSystem.load();
setMode(camMode);
MonumentSystem.syncUI();
RoadmapSystem.syncUI();
upgradeStaticHotkeys();
if (typeof MissionSystem !== 'undefined') MissionSystem.pinActiveMission(true);
if (typeof CompanionSystem !== 'undefined') CompanionSystem.init();
document.getElementById('perf-badge').textContent = `LOD: ${(totalTris/1000).toFixed(1)}k tris • 60 FPS`;
if (restoredSave) showToast('💾 Restored saved Wall Street session');
requestAnimationFrame(frame);
