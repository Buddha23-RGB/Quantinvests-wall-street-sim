// ============================================================================
// MOVEMENT, CAMERA, MULTI-LEVEL STAIRS & 3D COLLISION ENGINE (js/movement.js)
// - 3 Camera Modes: Exterior Orbit (3/4 hero), Interior Cutaway, First-Person Walk
// - WASD directional strafing, Shift sprint + stamina regen, Space jump + gravity
// - Multi-level floor/stair ramp solver (B1 Subway -5.8m, Street 0m, 1F 1.2m,
//   2F Mezzanine 7.2m, Brooklyn Bridge 16m, 16F Roof Terrace 62.5m)
// - Height-aware 3D AABB wall & dynamic door collision
// - Elevator & Subway Fast-Travel transitions
// ============================================================================

let activePreset = 'overcast', showRustProps = true, camMode = 'orbit';
const orbit = { targetX: -2, targetY: 30, targetZ: -6, yaw: 0.68, pitch: 0.30, dist: 102 };
// Subtle realistic mouse-driven head & view glance (edit freely to tune feel!)
const HEAD_GLANCE = {
  enabled: true,            // Set false to disable passive hover glance
  maxYaw: 0.24,             // ~13.8 deg max horizontal glance toward viewport edges
  maxPitch: 0.13,           // ~7.4 deg max vertical glance up/down
  deadzone: 0.08,           // Calm center deadzone (8% of half-screen) so resting cursor stays steady
  curve: 1.25,              // Gentle ease-in exponent so center is rock-steady & edges taper softly
  smooth: 5.5,              // Spring damping speed (lower = heavier head, higher = snappier)
  turnLeadMax: 0.10,        // ~5.7 deg inertial head-lead while dragging or Pointer-Lock turning
  turnLeadDecay: 6.5,       // How quickly head-lead relaxes back to shoulders
  thirdPersonCamShare: 0.42 // Portion of glance applied to 3rd-person look target (gentle peek)
};
const player = {
  x: -11, footY: 0.0, z: 46, vy: 0, yaw: 0.05, pitch: 0.14,
  onGround: true, hp: 100, stamina: 100, scrap: 0,
  bobPhase: 0, bobAmt: 0, stepSign: 1, thirdPerson: false, strideAmt: 0, actionKick: 0,
  glanceYaw: 0, glancePitch: 0, targetGlanceYaw: 0, targetGlancePitch: 0,
  turnLeadYaw: 0, glanceVelX: 0, glanceVelY: 0
};
let activeWaypoint = { x: -2, z: -6, name: 'NYSE', color: '#ff5240' };
let selectedMonument = MONUMENTS[0], mapOpen = false;
const keys = {};
let dragging = false, dragBtn = 0, lastMX = 0, lastMY = 0;

function resetHeadGlance(snap = false) {
  player.targetGlanceYaw = 0;
  player.targetGlancePitch = 0;
  if (snap) {
    player.glanceYaw = 0;
    player.glancePitch = 0;
    player.turnLeadYaw = 0;
    player.glanceVelX = 0;
    player.glanceVelY = 0;
  }
}

function setMode(mode) {
  camMode = mode;
  resetHeadGlance(false);
  if (mode !== 'fps' && document.pointerLockElement) { try { document.exitPointerLock(); } catch (_) {} }
  document.getElementById('btn-orbit').classList.toggle('active', mode === 'orbit');
  document.getElementById('btn-cutaway').classList.toggle('active', mode === 'cutaway');
  document.getElementById('btn-fps').classList.toggle('active', mode === 'fps');
  document.getElementById('mode-pill').textContent = mode === 'orbit' ? 'EXTERIOR' : mode === 'cutaway' ? 'CUTAWAY' : (player.thirdPerson ? '3RD BODY' : 'FPS WALK');
  document.getElementById('crosshair').style.display = mode === 'fps' ? 'block' : 'none';
  if (mode === 'cutaway') {
    orbit.targetX = -2; orbit.targetY = 4; orbit.targetZ = -6; orbit.yaw = 0.52; orbit.pitch = 0.68; orbit.dist = 64;
    showToast('INTERIOR CUTAWAY: Inspect 1F Floor, 2F Green Office, 1F Blue Vault & B1 Subway');
  }
}

function toggleBodyView() {
  if (camMode !== 'fps') setMode('fps');
  player.thirdPerson = !player.thirdPerson;
  const btn = document.getElementById('btn-body-view');
  if (btn) {
    btn.classList.toggle('active', player.thirdPerson);
    btn.textContent = player.thirdPerson ? '3RD [V]' : '1ST [V]';
  }
  document.getElementById('mode-pill').textContent = player.thirdPerson ? '3RD BODY' : 'FPS WALK';
  showToast(player.thirdPerson ? 'RUST 3RD-PERSON BODY VIEW — Press [V] to return to 1st-Person FPS' : '1ST-PERSON FPS VIEW — Look down to see your body, press [V] for 3rd-Person');
}
const bodyViewBtn = document.getElementById('btn-body-view');
if (bodyViewBtn) bodyViewBtn.onclick = () => toggleBodyView();

function togglePointerLock() {
  if (isModalOpen()) return;
  if (camMode !== 'fps') setMode('fps');
  if (document.pointerLockElement === glCanvas) {
    document.exitPointerLock();
  } else if (glCanvas.requestPointerLock) {
    try { glCanvas.requestPointerLock(); } catch (_) {}
  }
}
document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === glCanvas;
  const btn = document.getElementById('btn-lock');
  if (btn) {
    btn.classList.toggle('active', locked);
    btn.textContent = locked ? 'Locked [ESC]' : 'Look [L]';
  }
  if (locked) showToast('FPS MOUSE LOCKED — Move mouse to look, press [ESC] to release');
});
document.getElementById('btn-lock').onclick = () => togglePointerLock();
document.getElementById('btn-sfx').onclick = () => {
  SoundFX.enabled = !SoundFX.enabled;
  const btn = document.getElementById('btn-sfx');
  btn.textContent = SoundFX.enabled ? 'SFX: ON' : 'SFX: OFF';
  btn.classList.toggle('active', SoundFX.enabled);
  if (SoundFX.enabled) SoundFX.pickup();
};

document.getElementById('btn-orbit').onclick = () => setMode('orbit');
document.getElementById('btn-cutaway').onclick = () => setMode('cutaway');
document.getElementById('btn-fps').onclick = () => { setMode('fps'); showToast('WALK MODE: WASD to move, drag mouse to look, E to interact'); };
document.getElementById('btn-map').onclick = () => toggleMap(true);
let resetConfirmTimer = null;
const resetMonBtn = document.getElementById('btn-reset-mon');
resetMonBtn.onclick = () => {
  if (!resetMonBtn.dataset.armed) {
    resetMonBtn.dataset.armed = '1';
    resetMonBtn.textContent = 'Confirm Reset?';
    resetMonBtn.classList.add('active');
    clearTimeout(resetConfirmTimer);
    resetConfirmTimer = setTimeout(() => {
      delete resetMonBtn.dataset.armed;
      resetMonBtn.textContent = 'Reset Run';
      resetMonBtn.classList.remove('active');
    }, 4000);
    showToast('Click "Confirm Reset?" again within 4s to clear your saved run.');
    return;
  }
  clearTimeout(resetConfirmTimer);
  delete resetMonBtn.dataset.armed;
  resetMonBtn.textContent = 'Reset Run';
  resetMonBtn.classList.remove('active');
  if (typeof SaveSystem !== 'undefined') SaveSystem.clearAndReset();
  else MonumentSystem.reset();
};
document.getElementById('btn-reset-hero').onclick = () => {
  setMode('orbit'); orbit.targetX=-2; orbit.targetY=30; orbit.targetZ=-6; orbit.yaw=0.68; orbit.pitch=0.30; orbit.dist=102;
};
['overcast','sunset','night'].forEach(k => {
  document.getElementById('tod-'+k).onclick = () => {
    activePreset = k;
    ['overcast','sunset','night'].forEach(x => document.getElementById('tod-'+x).classList.toggle('active', x===k));
    if (typeof SaveSystem !== 'undefined') SaveSystem.save();
  };
});
document.getElementById('toggle-rust').onchange = e => { showRustProps = e.target.checked; };

document.querySelectorAll('.jump-btn').forEach(btn => {
  btn.onclick = () => {
    const s = SPOTS[btn.dataset.spot]; if (!s) return;
    player.x = s.x; player.footY = s.y; player.z = s.z; player.vy = 0; player.yaw = s.yaw; player.pitch = s.pitch;
    resetHeadGlance(true);
    [orbit.targetX, orbit.targetY, orbit.targetZ, orbit.yaw, orbit.pitch, orbit.dist] = s.orbit;
    setMode(s.mode);
    showToast(`JUMPED TO: ${s.label.toUpperCase()}`);
  };
});


function getFloorHeight(x, z, footY) {
  let best = -999;
  for (let i=0;i<floorZones.length;i++) {
    const f = floorZones[i];
    if (x < f.minX || x > f.maxX || z < f.minZ || z > f.maxZ) continue;
    let fy = f.y0;
    if (f.axis === 'z') fy = f.y0 + ((z - f.minZ) / Math.max(0.01, f.maxZ - f.minZ)) * (f.y1 - f.y0);
    else if (f.axis === 'x') fy = f.y0 + ((x - f.minX) / Math.max(0.01, f.maxX - f.minX)) * (f.y1 - f.y0);
    if (fy <= footY + 1.35 && fy >= footY - 4.2 && fy > best) best = fy;
  }
  return best > -900 ? best : 0.0;
}

function collidesAt(nx, nz, footY) {
  const r = 0.65, headY = footY + 1.75;
  const hideProc = geoState.loaded && geoState.replaceProc;
  for (let i=0;i<colliders.length;i++) {
    const c = colliders[i];
    if (hideProc && c.isProc) continue;
    if (c.doorId === 'green-office' && MonumentSystem.greenOpen) continue;
    if (c.doorId === 'blue-vault'   && MonumentSystem.blueOpen)  continue;
    if (c.doorId === 'fed-vault-door' && MonumentSystem.fedCracked) continue;
    if (headY <= c.minY + 0.15 || footY >= c.maxY - 0.15) continue;
    if (nx + r > c.minX && nx - r < c.maxX && nz + r > c.minZ && nz - r < c.maxZ) return true;
  }
  if (geoState.loaded) {
    for (let i=0;i<geoState.colliders.length;i++) {
      const c = geoState.colliders[i];
      if (headY <= c.minY + 0.15 || footY >= c.maxY - 0.15) continue;
      if (nx + r > c.minX && nx - r < c.maxX && nz + r > c.minZ && nz - r < c.maxZ) return true;
    }
  }
  if (footY > -1.0 && footY < 12.0) {
    const onPier = Math.abs(nx + 35) < 11 && nz > 250 && nz < 330;
    const onBridgeRamp = nx >= 116 && nx <= 170 && nz >= -155 && nz <= -137;
    if (!onPier && !onBridgeRamp && !pointInPoly(nx, nz, MANHATTAN_POLY)) return true;
  }
  return false;
}


function rideElevator(nx, ny, nz, nyaw, title) {
  const fade = document.getElementById('travel-fade');
  document.getElementById('travel-title').textContent = '11 WALL SERVICE ELEVATOR';
  document.getElementById('travel-sub').textContent = `ARRIVING AT ${title}`;
  fade.classList.add('show');
  setTimeout(() => {
    player.x = nx; player.footY = ny; player.z = nz; player.vy = 0; player.yaw = nyaw; player.pitch = -0.05;
    resetHeadGlance(true);
    setMode('fps');
  }, 240);
  setTimeout(() => fade.classList.remove('show'), 560);
}


glCanvas.addEventListener('contextmenu', e => e.preventDefault());
glCanvas.addEventListener('mousedown', e => { if (!isModalOpen()) { dragging = true; dragBtn = e.button; lastMX = e.clientX; lastMY = e.clientY; } });
window.addEventListener('mouseup', () => { dragging = false; });
document.addEventListener('mouseleave', () => resetHeadGlance(false));
window.addEventListener('blur', () => resetHeadGlance(false));
window.addEventListener('mousemove', e => {
  if (isModalOpen()) { resetHeadGlance(false); return; }
  if (camMode === 'fps' && document.pointerLockElement === glCanvas) {
    const dx = e.movementX || 0, dy = e.movementY || 0;
    player.yaw -= dx * 0.0024;
    player.pitch = Math.max(-1.48, Math.min(1.35, player.pitch - dy * 0.0024));
    resetHeadGlance(false);
    player.turnLeadYaw = Math.max(-HEAD_GLANCE.turnLeadMax, Math.min(HEAD_GLANCE.turnLeadMax, player.turnLeadYaw - dx * 0.0012));
    return;
  }
  if (!dragging) {
    if (camMode === 'fps' && HEAD_GLANCE.enabled) {
      const nx = Math.max(-1, Math.min(1, (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1));
      const dz = HEAD_GLANCE.deadzone;
      const shape = v => {
        const a = Math.abs(v);
        if (a <= dz) return 0;
        const n = (a - dz) / (1 - dz);
        return Math.sign(v) * Math.pow(n, HEAD_GLANCE.curve);
      };
      player.targetGlanceYaw = -shape(nx) * HEAD_GLANCE.maxYaw;
      player.targetGlancePitch = -shape(ny) * HEAD_GLANCE.maxPitch;
    }
    return;
  }
  const dx = e.clientX - lastMX, dy = e.clientY - lastMY; lastMX = e.clientX; lastMY = e.clientY;
  if (camMode !== 'fps') {
    if (dragBtn === 2 || e.shiftKey) {
      const sp = orbit.dist * 0.0018;
      orbit.targetX -= (Math.cos(orbit.yaw)*dx + Math.sin(orbit.yaw)*dy) * sp;
      orbit.targetZ -= (-Math.sin(orbit.yaw)*dx + Math.cos(orbit.yaw)*dy) * sp;
    } else {
      orbit.yaw -= dx * 0.0065;
      orbit.pitch = Math.max(0.05, Math.min(1.42, orbit.pitch + dy * 0.0055));
    }
  } else {
    player.yaw -= dx * 0.0045;
    player.pitch = Math.max(-1.48, Math.min(1.35, player.pitch - dy * 0.0045));
    resetHeadGlance(false);
    player.turnLeadYaw = Math.max(-HEAD_GLANCE.turnLeadMax, Math.min(HEAD_GLANCE.turnLeadMax, player.turnLeadYaw - dx * 0.0014));
  }
});
glCanvas.addEventListener('wheel', e => {
  if (isModalOpen() || camMode === 'fps') return;
  e.preventDefault();
  orbit.dist = Math.max(18, Math.min(340, orbit.dist * (e.deltaY > 0 ? 1.1 : 0.91)));
}, { passive: false });

function travelToMonument(mon) {
  const fade = document.getElementById('travel-fade');
  document.getElementById('travel-title').textContent = `SUBWAY TRANSIT → ${mon.short}`;
  document.getElementById('travel-sub').textContent = `${mon.name} (${getGridCoord(mon.x, mon.z)})`;
  toggleMap(false); fade.classList.add('show');
  setTimeout(() => {
    player.x = mon.x + mon.spawnOffset[0]; player.z = mon.z + mon.spawnOffset[1]; player.footY = 0.0; player.vy = 0;
    player.yaw = Math.atan2(-(mon.x - player.x), -(mon.z - player.z)); player.pitch = 0.14;
    resetHeadGlance(true);
    orbit.targetX = mon.x; orbit.targetY = mon.orbitY; orbit.targetZ = mon.z; orbit.dist = mon.orbitDist;
    activeWaypoint = { x: mon.x, z: mon.z, name: mon.short, color: mon.tierColor };
  }, 260);
  setTimeout(() => fade.classList.remove('show'), 640);
}


function updatePlayerMovement(dt) {
  // Smooth spring-damped head & eye glance (always relaxes gently to neutral in modals/orbit)
  const glanceActive = (camMode === 'fps' && !isModalOpen() && HEAD_GLANCE.enabled);
  const tgtGY = glanceActive ? player.targetGlanceYaw : 0;
  const tgtGP = glanceActive ? player.targetGlancePitch : 0;
  const gk = Math.min(1, dt * HEAD_GLANCE.smooth);
  const prevGY = player.glanceYaw, prevGP = player.glancePitch;
  player.glanceYaw += (tgtGY - player.glanceYaw) * gk;
  player.glancePitch += (tgtGP - player.glancePitch) * gk;
  player.turnLeadYaw *= Math.max(0, 1 - dt * HEAD_GLANCE.turnLeadDecay);
  if (dt > 0.0001) {
    const invDt = 1 / dt;
    player.glanceVelX += (((player.glanceYaw - prevGY) * invDt) - player.glanceVelX) * Math.min(1, dt * 10);
    player.glanceVelY += (((player.glancePitch - prevGP) * invDt) - player.glanceVelY) * Math.min(1, dt * 10);
  }
  if (camMode !== 'fps' || isModalOpen()) return;

  const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
  const rx =  Math.cos(player.yaw), rz = -Math.sin(player.yaw);
  let mx = 0, mz = 0;
  if (keys['KeyW'] || keys['ArrowUp'])    { mx += fx; mz += fz; }
  if (keys['KeyS'] || keys['ArrowDown'])  { mx -= fx; mz -= fz; }
  if (keys['KeyD'] || keys['ArrowRight']) { mx += rx; mz += rz; }
  if (keys['KeyA'] || keys['ArrowLeft'])  { mx -= rx; mz -= rz; }

  const moving = mx !== 0 || mz !== 0;
  const sprint = moving && (keys['ShiftLeft'] || keys['ShiftRight']) && player.stamina > 2;
  const spd = sprint ? 16.5 : 10.0;
  if (sprint) player.stamina = Math.max(0, player.stamina - 22 * dt);
  else player.stamina = Math.min(100, player.stamina + 18 * dt);

  if (moving) {
    const l = Math.hypot(mx, mz);
    const sx = (mx / l) * spd * dt;
    const sz = (mz / l) * spd * dt;
    if (!collidesAt(player.x + sx, player.z, player.footY)) player.x += sx;
    if (!collidesAt(player.x, player.z + sz, player.footY)) player.z += sz;
  }

  const groundY = getFloorHeight(player.x, player.z, player.footY);
  const wasAir = !player.onGround;
  if (keys['Space'] && player.onGround) { player.vy = 8.6; player.onGround = false; SoundFX.jump(); }
  player.vy -= 24 * dt;
  player.footY += player.vy * dt;
  if (player.footY <= groundY) {
    if (wasAir && player.vy < -4.5) SoundFX.land();
    player.footY = groundY;
    player.vy = 0;
    player.onGround = true;
  }

  // Smooth FPS walking head-bob, limb stride animation & rhythmic footsteps
  if (player.actionKick > 0) player.actionKick = Math.max(0, player.actionKick - dt * 3.8);
  if (moving && player.onGround) {
    const bobFreq = sprint ? 12.5 : 8.5;
    player.bobPhase += dt * bobFreq;
    player.bobAmt += ((sprint ? 0.085 : 0.055) - player.bobAmt) * Math.min(1, dt * 10);
    player.strideAmt += ((sprint ? 1.0 : 0.68) - player.strideAmt) * Math.min(1, dt * 10);
    const s = Math.sin(player.bobPhase);
    if (s < -0.82 && player.stepSign > 0) {
      player.stepSign = -1;
      SoundFX.step(player.footY < -2.5);
    } else if (s > 0.2) {
      player.stepSign = 1;
    }
  } else {
    player.bobAmt *= Math.max(0, 1 - dt * 10);
    player.strideAmt *= Math.max(0, 1 - dt * 8);
  }
}

function computeCamera() {
  if (camMode !== 'fps') {
    const cp = Math.cos(orbit.pitch), sp = Math.sin(orbit.pitch);
    const camPos = [
      orbit.targetX + Math.sin(orbit.yaw) * cp * orbit.dist,
      orbit.targetY + sp * orbit.dist,
      orbit.targetZ + Math.cos(orbit.yaw) * cp * orbit.dist
    ];
    const camTgt = [orbit.targetX, orbit.targetY, orbit.targetZ];
    const activeYaw = Math.atan2(-(camTgt[0] - camPos[0]), -(camTgt[2] - camPos[2]));
    return { camPos, camTgt, activeYaw, viewPitch: orbit.pitch };
  }
  const eyeY = player.footY + 1.85 + Math.sin(player.bobPhase) * player.bobAmt;
  const cp = Math.cos(player.pitch), sp = Math.sin(player.pitch);
  const fwdX = -Math.sin(player.yaw) * cp, fwdY = sp, fwdZ = -Math.cos(player.yaw) * cp;
  if (player.thirdPerson) {
    // Rust-style over-the-shoulder 3rd-person camera (with wall pullback safety & gentle glance peek)
    const rgtX = Math.cos(player.yaw), rgtZ = -Math.sin(player.yaw);
    let camDist = 3.85;
    for (let step = 0.6; step <= 3.85; step += 0.35) {
      const tx = player.x - fwdX * step + rgtX * 0.55;
      const tz = player.z - fwdZ * step + rgtZ * 0.55;
      if (collidesAt(tx, tz, player.footY + 0.6)) { camDist = Math.max(0.85, step - 0.45); break; }
    }
    const camPos = [
      player.x - fwdX * camDist + rgtX * 0.55,
      Math.max(player.footY + 0.65, eyeY + 0.45 - fwdY * camDist * 0.75),
      player.z - fwdZ * camDist + rgtZ * 0.55
    ];
    const peekYaw = player.yaw + player.glanceYaw * HEAD_GLANCE.thirdPersonCamShare;
    const peekPitch = Math.max(-1.35, Math.min(1.25, player.pitch + player.glancePitch * 0.55));
    const pcp = Math.cos(peekPitch), psp = Math.sin(peekPitch);
    const pFwdX = -Math.sin(peekYaw) * pcp, pFwdY = psp, pFwdZ = -Math.cos(peekYaw) * pcp;
    const camTgt = [player.x + pFwdX * 8.0 + rgtX * 0.35, eyeY + pFwdY * 6.0 - 0.15, player.z + pFwdZ * 8.0 + rgtZ * 0.35];
    return { camPos, camTgt, activeYaw: peekYaw, viewPitch: peekPitch };
  }
  const viewYaw = player.yaw + player.glanceYaw + player.turnLeadYaw * 0.25;
  const viewPitch = Math.max(-1.48, Math.min(1.35, player.pitch + player.glancePitch));
  const vcp = Math.cos(viewPitch), vsp = Math.sin(viewPitch);
  const vFwdX = -Math.sin(viewYaw) * vcp, vFwdY = vsp, vFwdZ = -Math.cos(viewYaw) * vcp;
  const camPos = [player.x, eyeY, player.z];
  const camTgt = [player.x + vFwdX, eyeY + vFwdY, player.z + vFwdZ];
  return { camPos, camTgt, activeYaw: viewYaw, viewPitch };
}
