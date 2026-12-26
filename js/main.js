// ============================================================================
// MAIN GAME LOOP & BOOTSTRAP (js/main.js)
// - Connects Graphics, World, Movement, and Story modules
// - Binds keyboard shortcuts (G/M Map, T Roadmap, B HQ, E Interact, F EMP, H Heal)
// - Drives requestAnimationFrame render, dynamic 3D entities, HUD & Compass
// ============================================================================

document.addEventListener('keydown', e => {
  const tag = e.target && e.target.tagName;
  const inTextField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  if (e.code === 'Escape') {
    if (isModalOpen()) { e.preventDefault(); closeAllModals(null); return; }
    if (typeof CompanionSystem !== 'undefined' && CompanionSystem.mode === 'floating') { e.preventDefault(); CompanionSystem.setMode('minimized'); return; }
    return;
  }
  if (inTextField) return;
  if (e.code === 'KeyC' && (e.altKey || !isModalOpen() || (typeof CompanionSystem !== 'undefined' && CompanionSystem.mode === 'ipad'))) {
    e.preventDefault();
    if (typeof CompanionSystem !== 'undefined') CompanionSystem.toggle();
    return;
  }
  if (e.code === 'KeyG' || e.code === 'KeyM') { e.preventDefault(); toggleMap(); return; }
  if (e.code === 'KeyT') { e.preventDefault(); toggleRoadmap(); return; }
  if (e.code === 'KeyB') { e.preventDefault(); toggleHQModal(); return; }
  if (e.code === 'KeyP') { e.preventDefault(); togglePipelineModal(); return; }
  if (e.code === 'KeyJ') { e.preventDefault(); if (typeof StoryDialogue !== 'undefined') StoryDialogue.toggleJournal(); return; }
  if (isModalOpen()) return;
  if (e.code === 'KeyF') { player.actionKick = 1.0; NPCSystem.fireEMP(); return; }
  if (e.code === 'KeyH') { player.actionKick = 0.85; NPCSystem.useMedkit(); return; }
  if (e.code === 'KeyL') { e.preventDefault(); togglePointerLock(); return; }
  if (e.code === 'KeyV') { e.preventDefault(); toggleBodyView(); return; }
  if (e.code === 'KeyN') { e.preventDefault(); MarketEventSystem.triggerNext(); return; }
  if (e.code === 'KeyE') { player.actionKick = 0.65; doInteract(); return; }
  if (camMode === 'fps' && (e.code === 'AltLeft' || e.code === 'AltRight' || e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'Space')) {
    e.preventDefault();
  }
  keys[e.code] = true;
});
document.addEventListener('keyup', e => { keys[e.code] = false; });
window.addEventListener('blur', () => clearHeldKeys());


function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  glCanvas.width = Math.floor(window.innerWidth * dpr);
  glCanvas.height = Math.floor(window.innerHeight * dpr);
  gl.viewport(0, 0, glCanvas.width, glCanvas.height);
  if (mapOpen) { resizeMap(); drawRustMap(); }
}
window.addEventListener('resize', resize); resize();

let lastT = performance.now(), fpsF = 0, fpsT = 0, lastSubwayStop = false;

// Realistic NYC Traffic Lanes (Edit speed, phase, or type: 'cab' | 'suv' | 'bus' | 'truck')
const TRAFFIC_LANES = [
  // Wall Street Eastbound & Westbound
  { x1: -115, z1: 32.8, x2: 195,  z2: 36.6, y: 0.20, spd: 13.5, phase: 0.06, type: 'cab' },
  { x1: -115, z1: 32.8, x2: 195,  z2: 36.6, y: 0.20, spd: 13.5, phase: 0.56, type: 'suv' },
  { x1: 195,  z1: 27.2, x2: -115, z2: 24.4, y: 0.20, spd: 12.0, phase: 0.28, type: 'cab' },
  { x1: 195,  z1: 27.2, x2: -115, z2: 24.4, y: 0.20, spd: 12.0, phase: 0.78, type: 'truck' },
  // Broad Street Southbound & Northbound
  { x1: -11.5, z1: 48,  x2: -2.0, z2: 225,  y: 0.20, spd: 12.5, phase: 0.14, type: 'cab' },
  { x1: -11.5, z1: 48,  x2: -2.0, z2: 225,  y: 0.20, spd: 12.5, phase: 0.64, type: 'suv' },
  { x1:  2.2,  z1: 225, x2: -6.2, z2: 48,   y: 0.20, spd: 11.5, phase: 0.38, type: 'cab' },
  // Broadway (MTA City Bus + Yellow Cabs + Black SUVs)
  { x1: -88,  z1: -260, x2: -52,  z2: 215,  y: 0.20, spd: 15.0, phase: 0.12, type: 'bus' },
  { x1: -88,  z1: -260, x2: -52,  z2: 215,  y: 0.20, spd: 15.0, phase: 0.62, type: 'cab' },
  { x1: -44,  z1: 215,  x2: -80,  z2: -260, y: 0.20, spd: 14.5, phase: 0.34, type: 'suv' },
  { x1: -44,  z1: 215,  x2: -80,  z2: -260, y: 0.20, spd: 14.5, phase: 0.84, type: 'cab' },
  // Water Street
  { x1: 158,  z1: -240, x2: 125,  z2: 190,  y: 0.20, spd: 16.0, phase: 0.35, type: 'truck' },
  // Brooklyn Bridge Elevated Deck
  { x1: 172,  z1: -149, x2: 312,  z2: -149, y: 16.05, spd: 17.5, phase: 0.10, type: 'cab' },
  { x1: 312,  z1: -143, x2: 172,  z2: -143, y: 16.05, spd: 15.5, phase: 0.58, type: 'bus' }
];

function drawVehicle(dynG, vx, vy, vz, rotY, type) {
  const ca = Math.cos(rotY), sa = Math.sin(rotY);
  const wp = (lx, lz) => [vx + lx * ca + lz * sa, vz - lx * sa + lz * ca];
  const darkGlass = [0.10, 0.14, 0.19], tireCol = [0.08, 0.09, 0.10], rimCol = [0.72, 0.76, 0.80];

  if (type === 'bus') {
    // Authentic White & MTA-Blue NYC City Bus (9.6m long!)
    addBox(dynG, 'solid', vx, vy + 1.55, vz, 2.45, 2.35, 9.6, [0.92, 0.94, 0.96], { rotY });
    addBox(dynG, 'solid', vx, vy + 0.72, vz, 2.48, 0.52, 9.62, [0.07, 0.34, 0.70], { rotY }); // MTA blue lower stripe
    addBox(dynG, 'solid', vx, vy + 1.88, vz, 2.50, 0.96, 8.2, darkGlass, { rotY }); // Panoramic windows
    const [fx, fz] = wp(0, 4.82), [bx, bz] = wp(0, -4.82);
    addBox(dynG, 'solid', fx, vy + 2.48, fz, 1.85, 0.30, 0.08, [1.0, 0.74, 0.18], { rotY, emissive: 0.95 }); // Amber M15 LED destination
    for (const side of [-0.88, 0.88]) {
      const [hx, hz] = wp(side, 4.83), [tx, tz] = wp(side, -4.83);
      addBox(dynG, 'solid', hx, vy + 0.75, hz, 0.38, 0.24, 0.08, [1.0, 0.97, 0.85], { rotY, emissive: 1.0 });
      addBox(dynG, 'solid', tx, vy + 0.82, tz, 0.42, 0.24, 0.08, [1.0, 0.16, 0.12], { rotY, emissive: 1.0 });
    }
    for (const wx of [-1.22, 1.22]) for (const wz of [-3.1, 3.0]) {
      const [px, pz] = wp(wx, wz);
      addBox(dynG, 'solid', px, vy + 0.46, pz, 0.28, 0.88, 0.88, tireCol, { rotY });
      addBox(dynG, 'solid', px, vy + 0.46, pz, 0.30, 0.42, 0.42, rimCol, { rotY });
    }
    return;
  }

  if (type === 'truck') {
    // NYC White Box Delivery Truck
    const [cx, cz] = wp(0, 2.05), [bx, bz] = wp(0, -0.95);
    addBox(dynG, 'solid', cx, vy + 1.25, cz, 2.05, 1.65, 1.85, [0.76, 0.79, 0.82], { rotY });
    addBox(dynG, 'solid', cx, vy + 1.52, cz, 2.08, 0.68, 1.55, darkGlass, { rotY });
    addBox(dynG, 'solid', bx, vy + 1.75, bz, 2.26, 2.45, 4.45, [0.91, 0.91, 0.89], { rotY });
    const [fx, fz] = wp(0, 3.00), [rx, rz] = wp(0, -3.20);
    addBox(dynG, 'solid', fx, vy + 0.72, fz, 1.72, 0.24, 0.10, [1.0, 0.96, 0.82], { rotY, emissive: 1.0 });
    addBox(dynG, 'solid', rx, vy + 0.76, rz, 1.85, 0.22, 0.10, [1.0, 0.18, 0.14], { rotY, emissive: 1.0 });
    for (const wx of [-1.05, 1.05]) for (const wz of [-2.05, 2.05]) {
      const [px, pz] = wp(wx, wz);
      addBox(dynG, 'solid', px, vy + 0.42, pz, 0.26, 0.78, 0.78, tireCol, { rotY });
      addBox(dynG, 'solid', px, vy + 0.42, pz, 0.28, 0.36, 0.36, rimCol, { rotY });
    }
    return;
  }

  // Multi-Part NYC Yellow Medallion Cab ('cab') or Wall Street Black Executive SUV ('suv')
  const isCab = type === 'cab';
  const bodyCol = isCab ? [0.96, 0.75, 0.11] : [0.11, 0.13, 0.17];
  const len = isCab ? 4.45 : 4.95, cabLen = isCab ? 2.15 : 2.95, cabH = isCab ? 0.54 : 0.68, cabZ = isCab ? -0.25 : -0.35;
  addBox(dynG, 'solid', vx, vy + 0.66, vz, 1.90, 0.62, len, bodyCol, { rotY });
  const [gx, gz] = wp(0, cabZ);
  addBox(dynG, 'solid', gx, vy + 0.96 + cabH * 0.5, gz, 1.62, cabH, cabLen, darkGlass, { rotY });
  addBox(dynG, 'solid', gx, vy + 0.96 + cabH + 0.04, gz, 1.54, 0.09, cabLen - 0.16, bodyCol, { rotY });
  if (isCab) {
    // Glowing Rooftop NYC TAXI Medallion Sign!
    addBox(dynG, 'solid', gx, vy + 1.68, gz, 0.62, 0.22, 0.26, [1.0, 0.92, 0.45], { rotY, emissive: 0.95 });
  }
  // Chrome front grille + Dual Headlights + Dual Red Taillights
  const [grx, grz] = wp(0, len / 2 + 0.02);
  addBox(dynG, 'solid', grx, vy + 0.62, grz, 0.82, 0.28, 0.08, [0.58, 0.62, 0.66], { rotY });
  for (const side of [-0.66, 0.66]) {
    const [hx, hz] = wp(side, len / 2 + 0.03), [tx, tz] = wp(side, -len / 2 - 0.03);
    addBox(dynG, 'solid', hx, vy + 0.68, hz, 0.36, 0.20, 0.08, [1.0, 0.97, 0.84], { rotY, emissive: 1.0 });
    addBox(dynG, 'solid', tx, vy + 0.72, tz, 0.40, 0.20, 0.08, [1.0, 0.16, 0.12], { rotY, emissive: 1.0 });
  }
  // 4 Rubber Tires + Silver Alloy Rims
  for (const wx of [-0.92, 0.92]) for (const wz of [-len * 0.31, len * 0.31]) {
    const [px, pz] = wp(wx, wz);
    addBox(dynG, 'solid', px, vy + 0.36, pz, 0.24, 0.62, 0.62, tireCol, { rotY });
    addBox(dynG, 'solid', px, vy + 0.36, pz, 0.26, 0.32, 0.32, rimCol, { rotY });
  }
}
const compassStrip = document.getElementById('compass-strip');
const zoneAlert = document.getElementById('zone-alert');
const interactEl = document.getElementById('interact-prompt');
const pwrBar = document.getElementById('pwr-indicator');
const pwrTimerEl = document.getElementById('pwr-timer');
const hackBanner = document.getElementById('hack-banner');

// Multi-Jointed Articulated Rust-Style Humanoid Renderer (User Survivor, Hazmat Scientists & Mobsters!)
function drawRustHumanoid(dynG, x, y, z, rotY, cfg) {
  const ca = Math.cos(rotY), sa = Math.sin(rotY);
  const wp = (lx, lz) => [x + lx * ca + lz * sa, z - lx * sa + lz * ca];
  const stride = cfg.stride || 0; // -1..+1 walking/sprinting cycle
  const crouch = cfg.crouch || 0; // 0..1 crouch squat blend
  const lean = cfg.lean || 0;     // 0..1 forward sprint lean
  const landDip = cfg.landDip || 0;
  const inAir = !!cfg.inAir;
  const hipDrop = crouch * 0.36 + landDip * 0.55;
  const leanZ = lean * 0.12 + crouch * 0.12;
  const legSwing = stride;
  const armSwing = -stride;
  const hideHead = !!cfg.hideHead;
  const hideArms = !!cfg.hideArms;
  const bootCol = cfg.bootCol || [0.14, 0.12, 0.10];
  const pantCol = cfg.pantCol || [0.22, 0.24, 0.22];
  const kneeCol = cfg.kneeCol || [0.16, 0.17, 0.16];
  const jacketCol = cfg.jacketCol || [0.26, 0.30, 0.24];
  const vestCol = cfg.vestCol || [0.17, 0.19, 0.21];
  const skinCol = cfg.skinCol || [0.76, 0.60, 0.48];
  const gloveCol = cfg.gloveCol || [0.15, 0.15, 0.16];
  const accentCol = cfg.accentCol || [0.00, 0.95, 0.76];

  // 1. Two-Segment Articulated Legs (Hip -> Thigh -> Bent Knee Pad -> Shin -> Lifting Combat Boot!)
  const hipY = 0.84 - hipDrop;
  for (const [side, sw] of [[-0.17, legSwing], [0.17, -legSwing]]) {
    const kneeZ = sw * 0.23 + crouch * 0.22 + (inAir ? 0.14 : 0);
    const kneeY = 0.48 - hipDrop * 0.48 + Math.max(0, sw) * 0.08 + (inAir ? 0.10 : 0);
    const footZ = sw * 0.32 + (inAir ? -0.06 : 0);
    const footLift = Math.max(0, sw) * 0.13 + (inAir ? 0.16 : 0);

    // Upper Thigh (hip -> knee)
    const [tx, tz] = wp(side, kneeZ * 0.52);
    addBox(dynG, 'solid', tx, y + (hipY + kneeY) * 0.5, tz, 0.21, Math.max(0.24, hipY - kneeY + 0.08), 0.22 + Math.abs(kneeZ) * 0.22, pantCol, { rotY });
    // Armored Knee Pad riding directly on the knee joint
    const [kx, kz] = wp(side, kneeZ + 0.10);
    addBox(dynG, 'solid', kx, y + kneeY, kz, 0.17, 0.16, 0.07, kneeCol, { rotY });
    // Lower Shin (knee -> ankle)
    const ankleY = 0.16 + footLift;
    const [shx, shz] = wp(side, (kneeZ + footZ) * 0.5);
    addBox(dynG, 'solid', shx, y + (kneeY + ankleY) * 0.5, shz, 0.18, Math.max(0.20, kneeY - ankleY + 0.06), 0.19, pantCol, { rotY });
    // Lifting Combat Boot with sole & toe cap
    const [bx, bz] = wp(side, footZ + 0.05);
    addBox(dynG, 'solid', bx, y + 0.10 + footLift, bz, 0.19, 0.20, 0.34, bootCol, { rotY });
  }

  // 2. Pelvis, Utility Belt & Forward-Leaning Rust Kevlar / Mobster Suit Torso
  const torsoY = 1.22 - hipDrop;
  const [plx, plz] = wp(0, leanZ * 0.25);
  addBox(dynG, 'solid', plx, y + 0.85 - hipDrop, plz, 0.50, 0.18, 0.28, [0.14, 0.12, 0.11], { rotY });
  const [trx, trz] = wp(0, leanZ * 0.65);
  addBox(dynG, 'solid', trx, y + torsoY, trz, 0.54, 0.62, 0.30, jacketCol, { rotY });
  if (cfg.isMobster) {
    // Crisp White Dress Shirt V, Silk Necktie & Gold Lapel Pin
    const [sx, sz] = wp(0, leanZ * 0.65 + 0.155);
    addBox(dynG, 'solid', sx, y + torsoY + 0.14, sz, 0.18, 0.32, 0.04, [0.95, 0.94, 0.90], { rotY });
    const [tix, tiz] = wp(0, leanZ * 0.65 + 0.175);
    addBox(dynG, 'solid', tix, y + torsoY + 0.04, tiz, 0.065, 0.38, 0.03, cfg.tieCol || [0.78, 0.12, 0.16], { rotY });
    const [px, pz] = wp(0.16, leanZ * 0.65 + 0.165);
    addBox(dynG, 'solid', px, y + torsoY + 0.16, pz, 0.05, 0.04, 0.03, [0.92, 0.76, 0.28], { rotY, emissive: 0.4 });
  } else {
    addBox(dynG, 'solid', trx, y + torsoY + 0.02, trz, 0.56, 0.46, 0.34, vestCol, { rotY });
    const [cx, cz] = wp(0, leanZ * 0.65 + 0.185);
    addBox(dynG, 'solid', cx, y + torsoY - 0.12, cz, 0.42, 0.16, 0.07, [0.24, 0.22, 0.19], { rotY });
    const [ax, az] = wp(0.14, leanZ * 0.65 + 0.185);
    addBox(dynG, 'solid', ax, y + torsoY + 0.14, az, 0.14, 0.08, 0.04, accentCol, { rotY, emissive: cfg.accentGlow || 0.7 });
  }

  // 3. Survival Backpack (User) OR Twin Oxygen Tanks (Hazmat Scientist) — Mobsters wear clean tailored backs
  const [pkx, pkz] = wp(0, leanZ * 0.55 - 0.25);
  if (cfg.isHazmat) {
    for (const oside of [-0.12, 0.12]) {
      const [ox, oz] = wp(oside, leanZ * 0.55 - 0.24);
      addCylinder(dynG, 'solid', ox, y + torsoY + 0.02, oz, 0.09, 0.09, 0.54, 6, [0.88, 0.74, 0.16]);
      addBox(dynG, 'solid', ox, y + torsoY + 0.32, oz, 0.08, 0.08, 0.08, [0.35, 0.38, 0.42], { rotY });
    }
  } else if (!cfg.isMobster) {
    addBox(dynG, 'solid', pkx, y + torsoY + 0.01, pkz, 0.40, 0.50, 0.22, [0.28, 0.25, 0.20], { rotY });
    addBox(dynG, 'solid', pkx, y + torsoY + 0.30, pkz, 0.42, 0.13, 0.15, [0.38, 0.34, 0.26], { rotY });
  }

  // 4. Two-Segment Articulated Arms (Shoulder -> Upper Arm -> Bent Elbow -> Forearm -> Glove!)
  if (!hideArms) {
    const shY = torsoY + 0.22;
    for (const [side, sw] of [[-0.36, armSwing], [0.36, cfg.isHazmat ? 0.55 : -armSwing]]) {
      const elZ = sw * 0.16 - 0.04 + leanZ * 0.65 + (cfg.isHazmat ? 0.14 : 0);
      const elY = shY - 0.25 + Math.max(0, sw) * 0.04;
      const haZ = sw * 0.28 + 0.12 + leanZ * 0.8 + (cfg.isHazmat ? 0.22 : 0);
      const haY = elY - 0.24 + Math.max(0, sw) * 0.10 + (cfg.isHazmat ? 0.14 : 0);

      const [shx, shz] = wp(side, leanZ * 0.7);
      addBox(dynG, 'solid', shx, y + shY, shz, 0.20, 0.20, 0.22, vestCol, { rotY });
      const [uax, uaz] = wp(side, (leanZ * 0.7 + elZ) * 0.5);
      addBox(dynG, 'solid', uax, y + (shY + elY) * 0.5, uaz, 0.16, 0.28, 0.17, jacketCol, { rotY });
      const [fax, faz] = wp(side, (elZ + haZ) * 0.5);
      addBox(dynG, 'solid', fax, y + (elY + haY) * 0.5, faz, 0.14, 0.26, 0.16, jacketCol, { rotY });
      const [hx, hz] = wp(side, haZ);
      addBox(dynG, 'solid', hx, y + haY, hz, 0.14, 0.14, 0.15, gloveCol, { rotY });
    }
    if (cfg.isHazmat) {
      const [gx, gz] = wp(0.22, 0.46 + leanZ * 0.7);
      addBox(dynG, 'solid', gx, y + torsoY - 0.10, gz, 0.10, 0.16, 0.82, [0.16, 0.18, 0.20], { rotY });
      const [mx, mz] = wp(0.22, 0.54 + leanZ * 0.7);
      addBox(dynG, 'solid', mx, y + torsoY - 0.26, mz, 0.07, 0.22, 0.12, [0.12, 0.13, 0.15], { rotY });
      const [sx, sz] = wp(0.22, 0.88 + leanZ * 0.7);
      addBox(dynG, 'solid', sx, y + torsoY - 0.07, sz, 0.05, 0.05, 0.08, [1.0, 0.22, 0.18], { rotY, emissive: 1.0 });
    } else if (cfg.heldColor) {
      const [tx, tz] = wp(0.37, -armSwing * 0.28 + 0.22 + leanZ * 0.8);
      addBox(dynG, 'solid', tx, y + torsoY - 0.22, tz, 0.20, 0.26, 0.05, [0.10, 0.13, 0.18], { rotY });
      addBox(dynG, 'solid', tx, y + torsoY - 0.21, tz, 0.16, 0.21, 0.06, cfg.heldColor, { rotY, emissive: 0.92 });
    }
  }

  // 5. Independently Articulated Head, Helmet / Fedora & Visor (Supports Rust ±68° Alt Free-Look!)
  if (!hideHead) {
    const headYaw = Math.max(-1.18, Math.min(1.18, cfg.headYaw || 0));
    const headPitch = Math.max(-0.42, Math.min(0.42, cfg.headPitch || 0));
    const headRotY = rotY + headYaw;
    const hca = Math.cos(headRotY), hsa = Math.sin(headRotY);
    const [hBaseX, hBaseZ] = wp(0, leanZ * 0.85);
    const hwp = (lx, lz) => [hBaseX + lx * hca + lz * hsa, hBaseZ - lx * hsa + lz * hca];
    const nodY = headPitch * 0.06;
    const neckY = torsoY + 0.36;
    addCylinder(dynG, 'solid', hBaseX, y + neckY, hBaseZ, 0.09, 0.10, 0.12, 6, cfg.isHazmat ? [0.14, 0.16, 0.18] : skinCol);
    if (cfg.isHazmat) {
      addBox(dynG, 'solid', hBaseX, y + neckY + 0.20, hBaseZ, 0.36, 0.38, 0.36, [0.92, 0.78, 0.18], { rotY: headRotY });
      const [vx, vz] = hwp(0, 0.18);
      addBox(dynG, 'solid', vx, y + neckY + 0.23 + nodY, vz, 0.28, 0.14, 0.08, [0.18, 0.98, 1.0], { rotY: headRotY, emissive: 0.95 });
      for (const fx of [-0.14, 0.14]) {
        const [rx, rz] = hwp(fx, 0.17);
        addCylinder(dynG, 'solid', rx, y + neckY + 0.09 + nodY * 0.6, rz, 0.07, 0.07, 0.10, 6, [0.16, 0.18, 0.20]);
      }
    } else if (cfg.isMobster) {
      addBox(dynG, 'solid', hBaseX, y + neckY + 0.17, hBaseZ, 0.29, 0.31, 0.29, skinCol, { rotY: headRotY });
      const [gx, gz] = hwp(0, 0.15);
      addBox(dynG, 'solid', gx, y + neckY + 0.20 + nodY, gz, 0.25, 0.075, 0.05, [0.06, 0.07, 0.09], { rotY: headRotY });
      const fedCol = cfg.fedoraCol || [0.13, 0.12, 0.14];
      addBox(dynG, 'solid', hBaseX, y + neckY + 0.34 + nodY * 0.3, hBaseZ, 0.48, 0.045, 0.48, fedCol, { rotY: headRotY });
      addBox(dynG, 'solid', hBaseX, y + neckY + 0.42 + nodY * 0.3, hBaseZ, 0.31, 0.15, 0.33, fedCol, { rotY: headRotY });
      addBox(dynG, 'solid', hBaseX, y + neckY + 0.37 + nodY * 0.3, hBaseZ, 0.32, 0.04, 0.34, cfg.tieCol || [0.78, 0.12, 0.16], { rotY: headRotY });
    } else {
      addBox(dynG, 'solid', hBaseX, y + neckY + 0.17, hBaseZ, 0.30, 0.32, 0.30, skinCol, { rotY: headRotY });
      const [hmx, hmz] = hwp(0, -headPitch * 0.035);
      addBox(dynG, 'solid', hmx, y + neckY + 0.28 + nodY * 0.45, hmz, 0.34, 0.20, 0.34, [0.22, 0.25, 0.22], { rotY: headRotY });
      const [gx, gz] = hwp(0, 0.155);
      addBox(dynG, 'solid', gx, y + neckY + 0.21 + nodY, gz, 0.28, 0.09, 0.06, [0.12, 0.15, 0.18], { rotY: headRotY });
      addBox(dynG, 'solid', gx, y + neckY + 0.21 + nodY, gz, 0.22, 0.05, 0.07, accentCol, { rotY: headRotY, emissive: 0.85 });
    }
  }
}

// Rust-Style First-Person Arms, Gloved Hands & Active Held Tool Viewmodel (Depth-cleared so hands never clip into walls!)
function drawFPSViewmodel(camPos, activeYaw, pitch, timeSec, ms) {
  const vm = [], vmG = { solid: vm };
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const fx = -Math.sin(activeYaw) * cp, fy = sp, fz = -Math.cos(activeYaw) * cp;
  const rx =  Math.cos(activeYaw),       ry = 0,  rz = -Math.sin(activeYaw);
  const ux =  ry * fz - rz * fy,         uy = rz * fx - rx * fz, uz = rx * fy - ry * fx;

  const lagX = Math.max(-0.022, Math.min(0.022, (player.glanceVelX || 0) * 0.028));
  const lagY = Math.max(-0.015, Math.min(0.015, -(player.glanceVelY || 0) * 0.022));
  const swayX = Math.cos(player.bobPhase * 0.5) * player.bobAmt * 0.45 + lagX;
  const swayY = Math.abs(Math.sin(player.bobPhase * 0.5)) * player.bobAmt * 0.55 + lagY;
  const idleY = Math.sin(timeSec * 2.2) * 0.006;
  const kick = player.actionKick * 0.12;

  // Helper to place a camera-aligned box in viewmodel space (right=lx, up=ly, forward=lz)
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

  const sleeve = [0.24, 0.28, 0.23], cuff = [0.16, 0.17, 0.18], glove = [0.15, 0.14, 0.13], skin = [0.76, 0.60, 0.48];
  // Left Rust Forearm & Gloved Hand (lower-left steadying stance)
  addCamBox(-0.42 + swayX * 0.7, -0.38 - swayY + idleY, 0.42, 0.13, 0.13, 0.42, sleeve);
  addCamBox(-0.36 + swayX * 0.7, -0.34 - swayY + idleY, 0.60, 0.14, 0.14, 0.08, cuff);
  addCamBox(-0.33 + swayX * 0.7, -0.32 - swayY + idleY, 0.68, 0.11, 0.11, 0.12, glove);

  // Right Rust Forearm, Wrist Tactical Watch & Gloved Hand holding QuantInvests EMP PDA / Active Keycard!
  const rxOff = 0.36 + swayX, ryOff = -0.33 - swayY + idleY + kick * 0.25, rzOff = 0.46 + kick;
  addCamBox(rxOff + 0.08, ryOff - 0.06, rzOff - 0.12, 0.13, 0.13, 0.42, sleeve);
  addCamBox(rxOff + 0.03, ryOff - 0.02, rzOff + 0.08, 0.14, 0.14, 0.08, cuff);
  addCamBox(rxOff + 0.01, ryOff + 0.00, rzOff + 0.13, 0.12, 0.05, 0.06, [0.00, 0.95, 0.76], 0.9); // Teal tactical watch strip
  addCamBox(rxOff - 0.01, ryOff + 0.01, rzOff + 0.19, 0.12, 0.11, 0.13, glove);
  addCamBox(rxOff - 0.04, ryOff + 0.04, rzOff + 0.24, 0.04, 0.05, 0.06, skin); // Fingerless Rust glove thumb tip

  // Held Item: Enlarged QuantInvests AI Companion iPad (live holographic AgentFace glass screen!) + Active Keycard Clip!
  const cardCol = ms.inv.red ? [1.0, 0.24, 0.18] : ms.inv.blue ? [0.22, 0.66, 1.0] : ms.inv.green ? [0.22, 0.95, 0.42] : null;
  const padX = rxOff - 0.04, padY = ryOff + 0.15, padZ = rzOff + 0.24;
  // Sleek anodized obsidian iPad aluminum chassis + glowing Electric Cyan perimeter trim
  addCamBox(padX, padY, padZ, 0.29, 0.34, 0.022, [0.10, 0.13, 0.18]);
  addCamBox(padX, padY, padZ - 0.008, 0.30, 0.35, 0.008, [0.00, 0.95, 1.00], 0.55);
  // Top-right NVDA GPU Link status LED on iPad bezel
  addCamBox(padX + 0.105, padY + 0.155, padZ - 0.0155, 0.038, 0.012, 0.006, ms.inv.gpu > 0 ? [0.00, 0.90, 0.46] : [0.66, 0.33, 0.97], 0.95);
  // If holding a Security Keycard, clip it visibly on the upper-left corner of the iPad!
  if (cardCol) {
    addCamBox(padX - 0.11, padY + 0.175, padZ + 0.006, 0.11, 0.072, 0.014, [0.08, 0.10, 0.14]);
    addCamBox(padX - 0.11, padY + 0.175, padZ - 0.002, 0.092, 0.052, 0.008, cardCol, 0.95);
  }

  // Live Textured iPad Glass Display Quad facing the player (TEX.ipadScreen: AgentFace + Waveform + Hint!)
  const scr = [];
  {
    const sw = 0.255 * 0.5, sh = 0.305 * 0.5, sz = padZ - 0.015;
    const ptS = (lx, ly) => [
      camPos[0] + rx * (padX + lx) + ux * (padY + ly) + fx * sz,
      camPos[1] + ry * (padX + lx) + uy * (padY + ly) + fy * sz,
      camPos[2] + rz * (padX + lx) + uz * (padY + ly) + fz * sz
    ];
    pushQ(scr, ptS(-sw, -sh), ptS(sw, -sh), ptS(sw, sh), ptS(-sw, sh), [-fx, -fy, -fz], [0, 0], [1, 0], [1, 1], [0, 1], [1, 1, 1], 0.92);
  }

  if (vm.length) {
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vm), gl.DYNAMIC_DRAW);
    bindDraw(dynBuf, TEX.solid, vm.length / 12, 1.0);
    if (scr.length && TEX.ipadScreen) {
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(scr), gl.DYNAMIC_DRAW);
      bindDraw(dynBuf, TEX.ipadScreen, scr.length / 12, 1.0);
    }
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  const ms = MonumentSystem;

  fpsF++; fpsT += dt;
  if (fpsT >= 0.35) {
    const px = camMode === 'fps' ? player.x : orbit.targetX;
    const py = camMode === 'fps' ? player.footY : orbit.targetY;
    const pz = camMode === 'fps' ? player.z : orbit.targetZ;
    const flr = camMode !== 'fps' ? camMode.toUpperCase() : (py < -2.5 ? 'B1 SUBWAY' : py > 55 ? '16F ROOF' : py > 12 ? 'BRIDGE' : py > 5 ? '2F' : py > 0.8 ? '1F' : 'STREET');
    document.getElementById('perf-badge').textContent = `XYZ (${Math.round(px)}, ${py.toFixed(1)}, ${Math.round(pz)}) ${flr} • LOD: ${(totalTris/1000).toFixed(1)}k tris • ${Math.round(fpsF/fpsT)} FPS`;
    fpsF = 0; fpsT = 0;
  }

  // Tick Fuse Power Timer & Hackable Crate Countdown
  if (ms.powerTimer > 0) {
    ms.powerTimer = Math.max(0, ms.powerTimer - dt);
    pwrBar.classList.add('on');
    pwrTimerEl.textContent = `ONLINE (${Math.ceil(ms.powerTimer)}s)`;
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

  // Animate Sliding Puzzle Doors
  if (ms.greenOpen && ms.greenSlide < 3.6) ms.greenSlide = Math.min(3.6, ms.greenSlide + 3.4 * dt);
  if (ms.blueOpen  && ms.blueSlide  < 3.9) ms.blueSlide  = Math.min(3.9, ms.blueSlide  + 3.2 * dt);
  if (ms.fedCracked && ms.fedSlide  < 8.2) ms.fedSlide   = Math.min(8.2, ms.fedSlide   + 3.8 * dt);
  NPCSystem.tick(dt);

  // 1. Update Movement & Camera (js/movement.js)
  updatePlayerMovement(dt);
  const { camPos, camTgt, activeYaw, viewPitch } = computeCamera();

  // Render WebGL
  const p = PRESETS[activePreset];
  const timeSec = now * 0.001;
  const bgSub = camMode === 'fps' && player.footY < -2.5;
  gl.clearColor(bgSub ? 0.05 : p.fogCol[0], bgSub ? 0.07 : p.fogCol[1], bgSub ? 0.09 : p.fogCol[2], 1.0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  if (!bgSub) drawSkyDome(camPos, camTgt, p, timeSec);
  gl.useProgram(prog);
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);

  const proj = mat4Perspective(62 * Math.PI/180, glCanvas.width/glCanvas.height, 0.25, 1400);
  const vp = mat4Mul(proj, mat4LookAt(camPos, camTgt, [0,1,0]));
  gl.uniformMatrix4fv(loc.uVP, false, vp);
  gl.uniform3fv(loc.uCamPos, camPos);
  const sl = Math.hypot(...p.sunDir);
  gl.uniform3f(loc.uSunDir, p.sunDir[0]/sl, p.sunDir[1]/sl, p.sunDir[2]/sl);
  gl.uniform3fv(loc.uSunCol, p.sunCol); gl.uniform3fv(loc.uSkyCol, p.skyCol);
  gl.uniform3fv(loc.uGroundCol, p.groundCol); gl.uniform3fv(loc.uFogCol, p.fogCol);
  gl.uniform3fv(loc.uWaterCol, p.waterCol);
  gl.uniform1f(loc.uFogDensity, p.fogDensity); gl.uniform1f(loc.uNightFactor, p.night);
  gl.uniform1f(loc.uTime, timeSec);
  gl.uniform1i(loc.uTex, 0);

  for (const d of baseDraws) bindDraw(d.buf, d.tex, d.count, 1.0);
  if (!geoState.loaded || !geoState.replaceProc) for (const d of procDraws) bindDraw(d.buf, d.tex, d.count, 1.0);
  if (geoState.loaded) for (const d of geoState.draws) bindDraw(d.buf, d.tex, d.count, 1.0);
  for (const d of QuantHQSystem.drawsInt) bindDraw(d.buf, d.tex, d.count, 1.0);
  if (camMode !== 'cutaway') {
    for (const d of shellDraws) bindDraw(d.buf, d.tex, d.count, 1.0);
    for (const d of QuantHQSystem.drawsTop) bindDraw(d.buf, d.tex, d.count, 1.0);
  }
  if (showRustProps) for (const d of rustDraws) bindDraw(d.buf, d.tex, d.count, 1.0);

  // Dynamic Monument Entities (Doors, LEDs, Pickups, Chinook Crate, Loot Crates)
  const dyn = [], dynG = { solid: dyn };
  const powered = ms.powerTimer > 0;
  const blink = Math.sin(now * 0.01) > 0;

  // B1 Breaker LED (red off -> pulsing cyan/green on)
  addBox(dynG, 'solid', -6.0, -3.5, -17.0, 0.35, 0.35, 0.12, powered ? [0.18, 0.98, 0.55] : [0.98, 0.22, 0.18], { emissive: 1.0 });
  // 1F Elevator LED
  addBox(dynG, 'solid', 4.85, 3.0, 10.45, 0.22, 0.32, 0.12, powered ? [0.18, 0.98, 0.55] : [0.98, 0.22, 0.18], { emissive: 1.0 });

  // 2F Green Keycard Security Door + Reader LED
  addBox(dynG, 'solid', -18.0, 9.2, -18.6 - ms.greenSlide, 0.4, 4.0, 3.6, [0.22, 0.38, 0.26]);
  const gLed = ms.greenOpen ? [0.18,0.98,0.42] : (powered ? [0.98,0.75,0.18] : [0.95,0.20,0.18]);
  addBox(dynG, 'solid', -17.28, 9.0, -16.4, 0.1, 0.22, 0.22, gLed, { emissive: 1.0 });

  // 1F Blue Keycard Gold Vault Door + Reader LED
  addBox(dynG, 'solid', 13.5 + ms.blueSlide, 3.6, -11.0, 4.0, 4.8, 0.45, [0.24, 0.32, 0.42]);
  const bLed = ms.blueOpen ? [0.18,0.98,0.42] : (powered ? [0.24,0.72,1.0] : [0.95,0.20,0.18]);
  addBox(dynG, 'solid', 10.6, 3.15, -10.25, 0.22, 0.22, 0.1, bLed, { emissive: 1.0 });

  // Fed Reserve Sliding Armored Vault Door + Red Reader LED + Live Biometric Red Laser Grid!
  addBox(dynG, 'solid', 94.0 + ms.fedSlide, 3.5, -105.5, 8.2, 7.0, 0.75, [0.28, 0.24, 0.22]);
  addBox(dynG, 'solid', 88.8, 1.9, -104.2, 0.25, 0.25, 0.12, ms.fedCracked ? [0.18,0.98,0.42] : [1.0,0.22,0.18], { emissive: 1.0 });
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

  // Trinity Church Safe-Zone Rotating Auto-Turret Head (Friendly Green Scanner!)
  addBox(dynG, 'solid', -99.0, 2.75, 19.0, 1.1, 0.7, 1.5, [0.22, 0.34, 0.28], { rotY: Math.sin(now * 0.0014) * 1.1 });
  addBox(dynG, 'solid', -99.0, 3.15, 19.0, 0.28, 0.22, 0.28, [0.20, 1.0, 0.45], { emissive: 1.0 });

  // User's Articulated Rust-Style Survivor Body (Independent bodyYaw hip-follow + Alt Free-Look head + Crouch + Sprint Lean!)
  {
    const userRotY = player.bodyYaw + Math.PI;
    const userStride = Math.sin(player.bobPhase) * player.strideAmt;
    const heldCol = ms.inv.red ? [1.0, 0.24, 0.18] : ms.inv.blue ? [0.22, 0.66, 1.0] : ms.inv.green ? [0.22, 0.95, 0.42] : [0.00, 0.95, 0.76];
    const isFirstPerson = (camMode === 'fps' && !player.thirdPerson);
    const backOff = isFirstPerson ? 0.24 : 0.0;
    const bx = player.x + Math.sin(player.bodyYaw) * backOff;
    const bz = player.z + Math.cos(player.bodyYaw) * backOff;
    const userHeadYaw = camMode === 'fps' ? wrapAngle(activeYaw - player.bodyYaw + player.turnLeadYaw) : 0;
    const userHeadPitch = camMode === 'fps' ? (viewPitch * 0.45) : 0;
    drawRustHumanoid(dynG, bx, player.footY, bz, userRotY, {
      stride: userStride,
      crouch: player.crouchAmt,
      lean: player.leanAmt,
      landDip: player.landDip,
      inAir: !player.onGround,
      headYaw: userHeadYaw,
      headPitch: userHeadPitch,
      hideHead: isFirstPerson,
      hideArms: isFirstPerson,
      heldColor: heldCol,
      accentCol: [0.00, 0.95, 0.76],
      accentGlow: 0.85
    });
  }

  // Patrolling Hostile Hazmat Scientists (Full Articulated Rust Hazmat Suit + Oxygen Tanks + Rifle!)
  if (showRustProps) {
    for (const s of NPCSystem.scientists) {
      if (!s.alive) continue;
      const yawS = Math.atan2(s.bx - s.ax, s.bz - s.az) + (s.dir < 0 ? Math.PI : 0);
      drawRustHumanoid(dynG, s.x, s.y, s.z, yawS, {
        isHazmat: true,
        stride: Math.sin(timeSec * 6.5 + s.ax) * 0.75,
        headYaw: Math.sin(timeSec * 0.9 + s.ax) * 0.24,
        jacketCol: [0.16, 0.44, 0.78],
        vestCol: [0.13, 0.34, 0.62],
        pantCol: [0.14, 0.38, 0.68],
        accentCol: [0.95, 0.82, 0.16],
        accentGlow: 0.55
      });
    }
    if (NPCSystem.empFlash > 0) {
      const rad = (0.45 - NPCSystem.empFlash) * 34 + 1.5;
      addCylinder(dynG, 'solid', player.x, player.footY + 0.8, player.z, rad, rad, 0.22, 16, [0.00, 0.95, 1.00], 1.0);
    }
  }

  // Café Bellini Wall Street Mobsters (Don Sal, Marco & Vinny — Pinstripe Suits, Crimson Ties & Fedoras!)
  if (NPCSystem.mobsters) {
    for (const m of NPCSystem.mobsters) {
      const rotM = m.patrol ? (Math.atan2(m.bx - m.ax, m.bz - m.az) + (m.dir < 0 ? Math.PI : 0)) : m.rotY;
      drawRustHumanoid(dynG, m.x, m.y, m.z, rotM, {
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
      });
    }
  }

  // 16F Roof Timed Hackable Chinook Crate (Visible when not in cutaway)
  if (camMode !== 'cutaway' && ms.hackState !== 'looted') {
    addBox(dynG, 'solid', 14.0, 63.3, 8.5, 2.6, 1.5, 1.8, [0.28, 0.34, 0.22]);
    const cCol = ms.hackState === 'ready' ? [0.18,0.98,0.42] : (ms.hackState === 'hacking' ? (blink ? [1.0,0.76,0.16] : [0.4,0.28,0.05]) : [0.98,0.22,0.18]);
    addBox(dynG, 'solid', 14.0, 64.2, 8.5, 0.5, 0.35, 0.5, cCol, { emissive: 1.0 });
  }

  // Floating Rotating QuantInvests Autonomous AI Neural Core (inside HQ center once built!)
  if (QuantHQSystem.built.aiCore) {
    const hover = Math.sin(now * 0.003) * 0.35;
    addBox(dynG, 'solid', 40.0, 3.2 + hover, 55.5, 1.7, 1.7, 1.7, [0.00, 0.95, 1.00], { rotY: now * 0.0018, emissive: 1.0 });
    addCylinder(dynG, 'solid', 40.0, 1.0, 55.5, 1.4, 1.8, 1.0, 10, [0.06, 0.09, 0.15]);
  }

  // Floating Glowing Pickups (Fuses, Keycards, Tensor GPUs & Fiber Relays)
  for (const pk of pickups) {
    if (pk.taken) continue;
    const bob = Math.sin(now * 0.004 + pk.x) * 0.08;
    if (pk.kind === 'fuse') addCylinder(dynG, 'solid', pk.x, pk.y + bob, pk.z, 0.14, 0.14, 0.48, 8, pk.col, 0.9);
    else if (pk.kind === 'gpu') addBox(dynG, 'solid', pk.x, pk.y + bob, pk.z, 0.65, 0.12, 0.48, pk.col, { rotY: now * 0.002, emissive: 1.0 });
    else if (pk.kind === 'fiber') addCylinder(dynG, 'solid', pk.x, pk.y + bob, pk.z, 0.22, 0.22, 0.55, 6, pk.col, 1.0);
    else addBox(dynG, 'solid', pk.x, pk.y + bob, pk.z, 0.55, 0.08, 0.36, pk.col, { rotY: now * 0.0016, emissive: 0.95 });
  }

  // Animated 3-Car NYC MTA Subway Train (4/5 Express on B1 Wall St Track!)
  {
    const cyc = timeSec % 20.0;
    let trainX = -2.0;
    let atPlatform = false;
    if (cyc < 6.0) {
      // Decelerating smoothly from East tunnel (X=+62) to platform center (X=-2)
      const u = cyc / 6.0;
      const ease = 1.0 - Math.pow(1.0 - u, 2.5);
      trainX = 62.0 + (-2.0 - 62.0) * ease;
    } else if (cyc < 10.5) {
      // Boarding stop at Wall St B1 Platform!
      trainX = -2.0;
      atPlatform = true;
    } else if (cyc < 16.5) {
      // Accelerating smoothly west into tunnel (X=-2 -> X=-68)
      const u = (cyc - 10.5) / 6.0;
      trainX = -2.0 + (-68.0 - (-2.0)) * Math.pow(u, 2.2);
    } else {
      trainX = 95.0; // Hidden out in tunnel before next arrival
    }
    if (atPlatform && !lastSubwayStop && camMode === 'fps' && player.footY < -2.5) SoundFX.subwayChime();
    lastSubwayStop = atPlatform;
    window.subwayTrainState = { x: trainX, atPlatform };

    if (trainX > -62 && trainX < 58) {
      for (let car = -1; car <= 1; car++) {
        const cx = trainX + car * 13.8;
        if (cx < -54 || cx > 50) continue;
        // Brushed stainless-steel R142 car body + MTA blue stripe + dark roof
        addBox(dynG, 'solid', cx, -4.95, 10.1, 13.2, 3.25, 3.05, [0.68, 0.72, 0.76]);
        addBox(dynG, 'solid', cx, -5.85, 8.54, 13.2, 0.32, 0.08, [0.06, 0.36, 0.72]);
        addBox(dynG, 'solid', cx, -3.28, 10.1, 13.0, 0.24, 2.85, [0.34, 0.37, 0.40]);
        // Warm illuminated passenger windows facing platform
        for (let wi = -2; wi <= 2; wi++) {
          addBox(dynG, 'solid', cx + wi * 2.35, -4.55, 8.54, 1.55, 0.95, 0.08, [1.0, 0.93, 0.72], { emissive: atPlatform ? 0.95 : 0.72 });
        }
        // Green MTA 4/5 route LED indicator + doors
        addBox(dynG, 'solid', cx, -3.72, 8.53, 0.95, 0.28, 0.08, [0.05, 0.85, 0.38], { emissive: 0.95 });
      }
      // Lead car white headlights (West-facing front) & rear red tail lights (East end)
      addBox(dynG, 'solid', trainX - 20.45, -5.1, 9.35, 0.14, 0.36, 0.42, [1.0, 0.98, 0.86], { emissive: 1.0 });
      addBox(dynG, 'solid', trainX - 20.45, -5.1, 10.85, 0.14, 0.36, 0.42, [1.0, 0.98, 0.86], { emissive: 1.0 });
      addBox(dynG, 'solid', trainX + 20.45, -5.1, 9.35, 0.14, 0.34, 0.40, [1.0, 0.18, 0.14], { emissive: 1.0 });
      addBox(dynG, 'solid', trainX + 20.45, -5.1, 10.85, 0.14, 0.34, 0.40, [1.0, 0.18, 0.14], { emissive: 1.0 });
    }
  }

  // Live Changing NYC Traffic Signals (12s Wall St E-W vs Broad St N-S cycle!)
  {
    const phase = timeSec % 12.0;
    const ewState = phase < 5.0 ? 'G' : phase < 6.0 ? 'Y' : 'R';
    const nsState = phase < 6.0 ? 'R' : phase < 11.0 ? 'G' : 'Y';
    for (const s of TRAFFIC_SIGNALS) {
      const st = s.axis === 'ew' ? ewState : nsState;
      const tx = s.x + s.armDx, tz = s.z + s.armDz;
      const bulbY = st === 'R' ? 5.82 : st === 'Y' ? 5.45 : 5.08;
      const bulbCol = st === 'R' ? [1.0, 0.16, 0.12] : st === 'Y' ? [1.0, 0.82, 0.14] : [0.14, 0.98, 0.44];
      addBox(dynG, 'solid', tx, bulbY, tz, 0.48, 0.24, 0.48, bulbCol, { emissive: 1.0 });
      // Eye-level Pedestrian WALK (white/cyan) vs DON'T WALK (amber/red) indicator on pole
      const walkCol = st === 'G' ? [0.92, 0.98, 1.0] : [1.0, 0.38, 0.14];
      addBox(dynG, 'solid', s.x, 2.75, s.z, 0.40, 0.24, 0.40, walkCol, { emissive: 0.95 });
    }
  }

  // Ambient Realistic NYC Traffic Stream (Yellow Cabs, Black SUVs, MTA Buses & Box Trucks)
  for (const tr of TRAFFIC_LANES) {
    const dx = tr.x2 - tr.x1, dz = tr.z2 - tr.z1, len = Math.hypot(dx, dz) || 1;
    const t = ((timeSec * tr.spd) / len + tr.phase) % 1.0;
    const vx = tr.x1 + dx * t, vz = tr.z1 + dz * t;
    const rotY = Math.atan2(dx, dz);
    drawVehicle(dynG, vx, tr.y, vz, rotY, tr.type);
  }

  // Loot Crates
  if (showRustProps) {
    for (const c of lootCrates) {
      if (c.looted) continue;
      addBox(dynG, 'solid', c.x, c.y + 0.55, c.z, 1.5, 1.1, 1.05, c.col, { rotY: (c.x + c.z) * 0.2 });
    }
  }

  if (dyn.length) {
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dyn), gl.DYNAMIC_DRAW);
    bindDraw(dynBuf, TEX.solid, dyn.length / 12, 1.0);
  }

  // Animated Live Scrolling LED Stock Ticker Marquees (NYSE Exterior Portico, NYSE 2F Balcony & QuantInvests HQ)
  {
    const tv = [];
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
    // 2. NYSE 2F Mezzanine Balcony Ribbon facing the Main Trading Floor (visible in Cutaway & FPS)
    pushTicker(-23.5, 0.5, 6.45, 7.35, -14.18, 1);
    // 3. QuantInvests.com HQ North Street Marquee facing Wall St & NYSE
    pushTicker(31.0, 49.0, 5.15, 6.05, 42.75, -1);

    if (tv.length) {
      gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tv), gl.DYNAMIC_DRAW);
      bindDraw(dynBuf, TEX.ticker, tv.length / 12, 1.0);
    }
  }

  // Waypoint Light Beam + Pulsing 3D Destination Target Ring + Soft Translucent ConEd Street Steam
  if (camMode !== 'cutaway' && !(camMode === 'fps' && player.footY < -2.0)) {
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    if (activeWaypoint) {
      const bv = [], hex = (activeWaypoint.color || '#00f2fe').replace('#','');
      const bc = [parseInt(hex.slice(0,2),16)/255, parseInt(hex.slice(2,4),16)/255, parseInt(hex.slice(4,6),16)/255];
      const wy = Number.isFinite(activeWaypoint.y) ? activeWaypoint.y : 0.2;
      addCylinder({ solid: bv }, 'solid', activeWaypoint.x, wy + 120, activeWaypoint.z, 0.85, 0.85, 240, 8, bc, 0.95);
      // Pulsing 3D glowing chevron/ring right at the exact destination height (works indoors too!)
      const pulseR = 1.05 + Math.sin(timeSec * 4.5) * 0.22;
      addCylinder({ solid: bv }, 'solid', activeWaypoint.x, wy + 0.18, activeWaypoint.z, pulseR, pulseR, 0.14, 14, bc, 1.0);
      addBox({ solid: bv }, 'solid', activeWaypoint.x, wy + 2.2 + Math.sin(timeSec * 3.8) * 0.28, activeWaypoint.z, 0.45, 0.45, 0.45, bc, { rotY: timeSec * 2.2, emissive: 1.0 });
      gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(bv), gl.DYNAMIC_DRAW);
      bindDraw(dynBuf, TEX.solid, bv.length / 12, 0.28);
    }
    const sv = [], svG = { solid: sv };
    for (const [sx, sz, seed] of [[-14.5, 34.5, 0.0], [18.5, 26.5, 2.1], [-58.0, 31.0, 4.2]]) {
      for (let wi = 0; wi < 4; wi++) {
        const age = ((timeSec * 0.42 + seed + wi * 0.25) % 1.0);
        const wy = 0.35 + age * 4.4;
        const driftX = Math.sin(timeSec * 0.75 + wi + seed) * age * 0.95;
        const driftZ = Math.cos(timeSec * 0.65 + wi + seed) * age * 0.65;
        const szW = 0.34 + age * 1.05;
        addBox(svG, 'solid', sx + driftX, wy, sz + driftZ, szW, szW * 0.72, szW, [0.90, 0.94, 0.98], { rotY: timeSec * 0.35 + wi, emissive: 0.22 });
      }
    }
    if (sv.length) {
      gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(sv), gl.DYNAMIC_DRAW);
      bindDraw(dynBuf, TEX.solid, sv.length / 12, 0.22);
    }
    gl.depthMask(true); gl.disable(gl.BLEND);
  }

  // Rust-Style 1st-Person Gloved Arms & Held Tool Viewmodel (rendered last with fresh depth buffer!)
  if (camMode === 'fps' && !player.thirdPerson) {
    drawFPSViewmodel(camPos, activeYaw, viewPitch, timeSec, ms);
  }

  // Tick QuantInvests HQ Passive Yield, Autonomous AI Engine, Market Catalysts, Story Missions, AI Companion iPad & Auto-Save
  MarketEventSystem.tick(dt);
  QuantHQSystem.tick(dt);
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
    else if (rx > 27 && rx < 53 && rz > 43 && rz < 67 && player.footY >= 0 && player.footY < 10) {
      roomName = `QUANTINVESTS.COM HQ — ${QuantHQSystem.built.aiCore ? 'AI AUTONOMOUS CORE ONLINE' : 'INTERIOR OFFICE FLOOR'}`;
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
    else if (player.footY > 55.0) roomName = '16F 11 WALL ROOF TERRACE (CHINOOK CRATE)';
    else if (player.footY < -2.5) {
      if (rx < -29) { roomName = 'B1 WEST SUBWAY TUNNEL → TRINITY'; RoadmapSystem.markEvent('walkedTunnel'); }
      else if (rz < -19) { roomName = 'B1 NORTH SUBWAY TUNNEL → FULTON'; RoadmapSystem.markEvent('walkedTunnel'); }
      else roomName = 'B1 WALL ST SUBWAY & BREAKER ROOM';
    }
    else if (rx > -28 && rx < 4 && rz > -24 && rz < 11.5) roomName = player.footY > 5.0 ? (rx < -18 ? '2F GREEN CARD SECURITY OFFICE' : '2F OPENING BELL MEZZANINE') : '1F NYSE MAIN TRADING FLOOR';
    else if (rx >= 4 && rx < 24 && rz > -24 && rz <= -11) roomName = '1F NYSE GOLD VAULT (BLUE CARD)';
    else if (rx >= 4 && rx < 24 && rz > -11 && rz < 14) roomName = '1F 11 WALL SECURITY LOBBY';
  }

  let activeMon = null;
  for (const m of MONUMENTS) if (Math.hypot(rx - m.x, rz - m.z) <= m.radius) { activeMon = m; break; }
  if (camMode === 'fps' && activeMon) {
    if (activeMon.id === 'bull') RoadmapSystem.markEvent('visitedBull');
    if (activeMon.id === 'battery') RoadmapSystem.markEvent('visitedHarbor');
    if (activeMon.id === 'cafe') RoadmapSystem.markEvent('visitedCafe');
    if (activeMon.id === 'qihq') RoadmapSystem.markEvent('visitedHQ');
  }
  document.getElementById('grid-readout').textContent = `${getGridCoord(rx, rz)} • ${activeMon ? activeMon.short : 'WALL ST'}`;
  document.getElementById('zone-readout').textContent = roomName || (activeMon ? `${activeMon.name} • ${activeMon.tier}` : 'Financial District • Lower Manhattan');

  const modalPaused = isModalOpen();
  const healMult = MarketEventSystem.getActive().healMult || 1.0;
  if (camMode === 'fps' && activeMon && activeMon.safe) {
    zoneAlert.className = 'safe'; zoneAlert.textContent = healMult > 1 ? 'SAFE ZONE • 2X FOMC HEAL' : 'SAFE ZONE • HEALING';
    if (!modalPaused) player.hp = Math.min(100, player.hp + 8 * healMult * dt);
  } else if (camMode === 'fps' && activeMon && activeMon.rad > 0 && showRustProps && player.footY >= -2.5) {
    zoneAlert.className = 'rad';
    zoneAlert.textContent = modalPaused ? 'RADIATION • PAUSED (MODAL)' : `RADIATION • ${activeMon.rad * 12} RAD/S`;
    if (!modalPaused) player.hp = Math.max(15, player.hp - activeMon.rad * 1.1 * dt);
  } else { zoneAlert.className = ''; }

  const inter = getInteractable();
  interactEl.style.display = inter ? 'block' : 'none';
  if (inter) interactEl.textContent = `PRESS [E] — ${inter.label}`;

  document.getElementById('bar-hp').style.width = `${player.hp}%`; document.getElementById('val-hp').textContent = Math.round(player.hp);
  document.getElementById('bar-stam').style.width = `${player.stamina}%`; document.getElementById('val-stam').textContent = Math.round(player.stamina);
  document.getElementById('bar-scrap').style.width = `${Math.min(100, player.scrap/5)}%`; document.getElementById('val-scrap').textContent = player.scrap;

  // Compass
  const heading = ((-activeYaw * 180 / Math.PI) % 360 + 360) % 360;
  const cw = compassStrip.clientWidth || 440, mid = cw/2, pxDeg = 3.0;
  const cards = { 0:'N',45:'NE',90:'E',135:'SE',180:'S',225:'SW',270:'W',315:'NW' };
  let html = '';
  for (let d=0;d<360;d+=15) {
    const diff = ((d - heading + 540) % 360) - 180;
    if (Math.abs(diff) > 65) continue;
    html += `<div class="c-tick ${cards[d]?'card':''}" style="left:${mid + diff*pxDeg}px">${cards[d]||d}</div>`;
  }
  if (activeWaypoint) {
    const dx = activeWaypoint.x - camPos[0], dz = activeWaypoint.z - camPos[2];
    const distM = Math.round(Math.hypot(dx, dz));
    const diff = (((Math.atan2(dx,-dz)*180/Math.PI + 360) % 360) - heading + 540) % 360 - 180;
    if (Math.abs(diff) <= 65) html += `<div class="c-mark" style="left:${mid + diff*pxDeg}px; background:${activeWaypoint.color}">◆ ${activeWaypoint.name} ${distM}m</div>`;

    // Rotate Top-Center Mission Directional Arrow (➤ points right by default, so -90° = straight ahead!)
    const arrowEl = document.getElementById('mission-arrow');
    const distEl = document.getElementById('mh-dist');
    if (arrowEl) arrowEl.style.transform = `rotate(${(diff - 90).toFixed(1)}deg)`;
    if (distEl) distEl.textContent = `${distM}m`;

    // Project 3D Destination Marker onto Screen (or clamp cleanly to viewport edge with directional arrow!)
    const dm = document.getElementById('dest-marker');
    if (dm) {
      if (isModalOpen()) {
        dm.style.display = 'none';
      } else {
        const wy = (Number.isFinite(activeWaypoint.y) ? activeWaypoint.y : 0.4) + 2.0;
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
        const clX = Math.max(76, Math.min(W - 76, sx));
        const clY = Math.max(122, Math.min(H - 96, sy));
        dm.style.display = 'flex';
        dm.style.left = `${clX.toFixed(0)}px`;
        dm.style.top = `${clY.toFixed(0)}px`;
        dm.style.borderColor = activeWaypoint.color || '#00f2fe';
        dm.classList.toggle('edge', offScreen);
        const dirEl = document.getElementById('dest-dir');
        if (dirEl) {
          dirEl.style.color = activeWaypoint.color || '#00f2fe';
          dirEl.textContent = !offScreen ? '◆' : (diff < -25 ? '◀' : diff > 25 ? '▶' : (sy < 122 ? '▲' : '▼'));
        }
        document.getElementById('dest-label').textContent = activeWaypoint.name || 'DESTINATION';
        document.getElementById('dest-dist').textContent = `${distM}m`;
      }
    }
  }
  compassStrip.innerHTML = html;
  if (mapOpen) drawRustMap();
}

const plBtn = document.getElementById('btn-pipeline');
if (plBtn) plBtn.onclick = () => togglePipelineModal(true);
const restoredSave = SaveSystem.load();
setMode(camMode);
MonumentSystem.syncUI();
RoadmapSystem.syncUI();
if (typeof MissionSystem !== 'undefined') MissionSystem.pinActiveMission(true);
if (typeof CompanionSystem !== 'undefined') CompanionSystem.init();
document.getElementById('perf-badge').textContent = `LOD: ${(totalTris/1000).toFixed(1)}k tris • 60 FPS`;
if (restoredSave) showToast('💾 Restored saved Wall Street session');
requestAnimationFrame(frame);
