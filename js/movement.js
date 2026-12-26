// ============================================================================
// RUST-STYLE MOVEMENT, CAMERA, MULTI-LEVEL STAIRS & 3D COLLISION (js/movement.js)
// - 3 Camera Modes: Exterior Orbit (3/4 hero), Interior Cutaway, Walk [FPS] (1ST / 3RD)
// - Click 3D screen (or [L]) for 1:1 360° Rust Mouse Look • [ESC] frees cursor
// - Hold [Alt] for Rust Free-Look (turn head ±115° while running straight!)
// - Hold [Ctrl] for Rust Crouch (lowers eye height & 3D character crouch stance)
// - WASD directional movement with realistic acceleration, ground friction, air-control,
//   landing knee-dip & natural body/hip pivot follow (plus ←/→ arrow turning!)
// ============================================================================

let activePreset = 'overcast', showRustProps = true, camMode = 'fps';
const orbit = { targetX: 14, targetY: 16, targetZ: 86, yaw: 0.72, pitch: 0.28, dist: 56 };

// Rust-Style Movement & Turning Feel (edit freely to tune!)
const RUST_MOVE = {
  walkSpeed: 6.8,         // Grounded realistic walking pace (m/s)
  sprintSpeed: 11.8,      // Rust sprint speed (forward & diagonal only)
  crouchSpeed: 3.4,       // Stealth crouch speed (Ctrl)
  groundAccel: 15.0,      // Responsive acceleration with physical weight
  groundFriction: 11.5,   // Crisp stop without slippery ice feel
  airAccel: 3.8,          // Authentic Rust jump momentum & light mid-air steering
  jumpVel: 8.4,           // Vertical jump impulse
  gravity: 23.0,          // Grounded gravity
  turnKeySpeed: 2.25,     // Smooth ←/→ arrow key body rotation speed (rad/s)
  mouseSensLock: 0.0022,  // Crisp 1:1 Pointer Lock sensitivity
  mouseSensDrag: 0.0046,  // Smooth click-drag sensitivity when cursor is unlocked
  freeLookMax: 2.0,       // ±115° Rust Alt Free-Look head turn range
  bodyTurnLimit: 0.62,    // ~35° head turns before standing feet/hips pivot to follow
  bodyFollowSpeed: 10.0,  // Smooth hip/torso follow speed
  clickToLock: true       // Clicking 3D viewport in Walk [FPS] auto-engages 360° mouse look
};

// Subtle passive hover glance when cursor is unlocked (never fights dragging or Pointer Lock!)
const HEAD_GLANCE = {
  enabled: true,
  maxYaw: 0.16,             // Subtle ~9° unlocked cursor glance
  maxPitch: 0.09,           // Subtle ~5° vertical glance
  deadzone: 0.12,
  curve: 1.3,
  smooth: 6.0,
  turnLeadMax: 0.10,
  turnLeadDecay: 7.0,
  thirdPersonCamShare: 0.35
};

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

const player = {
  x: 14.2, footY: 14.0, z: 84.5, vx: 0, vy: 0, vz: 0,
  yaw: -0.34, pitch: -0.04, bodyYaw: -0.34,
  freeLookYaw: 0, freeLookPitch: 0,
  onGround: true, crouchAmt: 0, landDip: 0, leanAmt: 0,
  hp: 100, stamina: 100, scrap: 0,
  bobPhase: 0, bobAmt: 0, stepSign: 1, thirdPerson: false,
  strideAmt: 0, strideDir: 1, actionKick: 0,
  glanceYaw: 0, glancePitch: 0, targetGlanceYaw: 0, targetGlancePitch: 0,
  turnLeadYaw: 0, glanceVelX: 0, glanceVelY: 0
};
let activeWaypoint = { x: 7.8, y: 14.0, z: 95.0, name: 'APT 4B ELEVATOR', color: '#00f2fe' };
let selectedMonument = MONUMENTS[0], mapOpen = false;
const keys = {};
let dragging = false, dragBtn = 0, lastMX = 0, lastMY = 0, dragMoved = 0;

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

function snapPlayerHeading(newYaw, newPitch) {
  player.yaw = newYaw;
  player.bodyYaw = newYaw;
  if (typeof newPitch === 'number') player.pitch = newPitch;
  player.vx = 0; player.vy = 0; player.vz = 0;
  player.freeLookYaw = 0; player.freeLookPitch = 0;
  resetHeadGlance(true);
}

function setMode(mode) {
  camMode = mode;
  resetHeadGlance(false);
  if (mode !== 'fps' && document.pointerLockElement) { try { document.exitPointerLock(); } catch (_) {} }
  document.getElementById('btn-orbit').classList.toggle('active', mode === 'orbit');
  document.getElementById('btn-cutaway').classList.toggle('active', mode === 'cutaway');
  document.getElementById('btn-fps').classList.toggle('active', mode === 'fps');
  document.getElementById('mode-pill').textContent = mode === 'orbit' ? 'EXTERIOR' : mode === 'cutaway' ? 'CUTAWAY' : (player.thirdPerson ? '3RD RUST' : 'FPS WALK');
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
  document.getElementById('mode-pill').textContent = player.thirdPerson ? '3RD RUST' : 'FPS WALK';
  showToast(player.thirdPerson ? 'RUST 3RD-PERSON BODY — Click screen to turn 360°, hold [Alt] to Free-Look, [Ctrl] to Crouch' : '1ST-PERSON RUST FPS — Click screen for 360° look, [Alt] Free-Look, [Ctrl] Crouch');
}
const bodyViewBtn = document.getElementById('btn-body-view');
if (bodyViewBtn) bodyViewBtn.onclick = () => toggleBodyView();

function togglePointerLock() {
  if (isModalOpen()) return;
  if (camMode !== 'fps') setMode('fps');
  if (document.pointerLockElement === glCanvas) {
    document.exitPointerLock();
  } else if (glCanvas.requestPointerLock) {
    // Fold any unlocked hover glance into yaw before locking so there is ZERO jump!
    player.yaw = wrapAngle(player.yaw + player.glanceYaw);
    player.pitch = Math.max(-1.42, Math.min(1.32, player.pitch + player.glancePitch));
    resetHeadGlance(true);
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
  if (locked) showToast('RUST 360° MOUSE LOOK ACTIVE — Move mouse to turn, hold [Alt] Free-Look, [ESC] for cursor');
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
document.getElementById('btn-fps').onclick = () => { setMode('fps'); showToast('RUST WALK MODE: Click screen for 360° look (or drag / ←→ arrows), WASD move, Shift sprint, Ctrl crouch, Alt free-look'); };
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
      resetMonBtn.textContent = 'Reset';
      resetMonBtn.classList.remove('active');
    }, 4000);
    showToast('Click "Confirm Reset?" again within 4s to clear your saved run.');
    return;
  }
  clearTimeout(resetConfirmTimer);
  delete resetMonBtn.dataset.armed;
  resetMonBtn.textContent = 'Reset';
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
    player.x = s.x; player.footY = s.y; player.z = s.z;
    snapPlayerHeading(s.yaw, s.pitch);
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
  const r = 0.58, headY = footY + (1.75 - player.crouchAmt * 0.52);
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
    player.x = nx; player.footY = ny; player.z = nz;
    snapPlayerHeading(nyaw, -0.05);
    setMode('fps');
  }, 240);
  setTimeout(() => fade.classList.remove('show'), 560);
}

// Helper to apply mouse look delta cleanly (supports both normal 360° turn & Rust Alt Free-Look!)
function applyFPSLookDelta(dx, dy, sens) {
  const freeLook = !!(keys['AltLeft'] || keys['AltRight']);
  if (freeLook) {
    player.freeLookYaw = Math.max(-RUST_MOVE.freeLookMax, Math.min(RUST_MOVE.freeLookMax, player.freeLookYaw - dx * sens));
    player.freeLookPitch = Math.max(-0.85, Math.min(0.85, player.freeLookPitch - dy * sens));
    return;
  }
  player.yaw = wrapAngle(player.yaw - dx * sens);
  player.pitch = Math.max(-1.42, Math.min(1.32, player.pitch - dy * sens));
  player.turnLeadYaw = Math.max(-HEAD_GLANCE.turnLeadMax, Math.min(HEAD_GLANCE.turnLeadMax, player.turnLeadYaw - dx * sens * 0.45));
}

glCanvas.addEventListener('contextmenu', e => e.preventDefault());
glCanvas.addEventListener('mousedown', e => {
  if (isModalOpen()) return;
  dragging = true; dragBtn = e.button; lastMX = e.clientX; lastMY = e.clientY; dragMoved = 0;
  if (camMode === 'fps' && document.pointerLockElement !== glCanvas) {
    // Seamlessly absorb any subtle unlocked glance into yaw so dragging NEVER rubber-bands!
    player.yaw = wrapAngle(player.yaw + player.glanceYaw);
    player.pitch = Math.max(-1.42, Math.min(1.32, player.pitch + player.glancePitch));
    resetHeadGlance(true);
  }
});
window.addEventListener('mouseup', () => {
  // Quick left-click on the 3D viewport in Walk [FPS] automatically engages Rust 360° Mouse Look!
  if (dragging && dragBtn === 0 && dragMoved < 6 && camMode === 'fps' && RUST_MOVE.clickToLock && !isModalOpen() && document.pointerLockElement !== glCanvas && glCanvas.requestPointerLock) {
    try { glCanvas.requestPointerLock(); } catch (_) {}
  }
  dragging = false;
});
document.addEventListener('mouseleave', () => resetHeadGlance(false));
window.addEventListener('blur', () => resetHeadGlance(false));
window.addEventListener('mousemove', e => {
  if (isModalOpen()) { resetHeadGlance(false); return; }
  if (camMode === 'fps' && document.pointerLockElement === glCanvas) {
    const dx = Math.max(-120, Math.min(120, e.movementX || 0));
    const dy = Math.max(-120, Math.min(120, e.movementY || 0));
    resetHeadGlance(true);
    applyFPSLookDelta(dx, dy, RUST_MOVE.mouseSensLock);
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
  const dx = e.clientX - lastMX, dy = e.clientY - lastMY;
  lastMX = e.clientX; lastMY = e.clientY;
  dragMoved += Math.abs(dx) + Math.abs(dy);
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
    applyFPSLookDelta(dx, dy, RUST_MOVE.mouseSensDrag);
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
    player.x = mon.x + mon.spawnOffset[0]; player.z = mon.z + mon.spawnOffset[1]; player.footY = 0.0;
    const nyaw = Math.atan2(-(mon.x - player.x), -(mon.z - player.z));
    snapPlayerHeading(nyaw, 0.10);
    orbit.targetX = mon.x; orbit.targetY = mon.orbitY; orbit.targetZ = mon.z; orbit.dist = mon.orbitDist;
    activeWaypoint = { x: mon.x, z: mon.z, name: mon.short, color: mon.tierColor };
  }, 260);
  setTimeout(() => fade.classList.remove('show'), 640);
}


function updatePlayerMovement(dt) {
  // 1. Smooth spring-damped glance, inertial turn-lead & Alt Free-Look spring-back
  const locked = (document.pointerLockElement === glCanvas);
  const glanceActive = (camMode === 'fps' && !isModalOpen() && HEAD_GLANCE.enabled && !locked && !dragging);
  const tgtGY = glanceActive ? player.targetGlanceYaw : 0;
  const tgtGP = glanceActive ? player.targetGlancePitch : 0;
  const gk = Math.min(1, dt * HEAD_GLANCE.smooth);
  const prevGY = player.glanceYaw, prevGP = player.glancePitch;
  player.glanceYaw += (tgtGY - player.glanceYaw) * gk;
  player.glancePitch += (tgtGP - player.glancePitch) * gk;
  player.turnLeadYaw *= Math.max(0, 1 - dt * HEAD_GLANCE.turnLeadDecay);

  const freeLookHeld = !!(keys['AltLeft'] || keys['AltRight']) && camMode === 'fps' && !isModalOpen();
  if (!freeLookHeld) {
    const flBack = Math.min(1, dt * 11.0);
    player.freeLookYaw += (0 - player.freeLookYaw) * flBack;
    player.freeLookPitch += (0 - player.freeLookPitch) * flBack;
  }

  if (dt > 0.0001) {
    const invDt = 1 / dt;
    player.glanceVelX += (((player.glanceYaw - prevGY) * invDt) - player.glanceVelX) * Math.min(1, dt * 10);
    player.glanceVelY += (((player.glancePitch - prevGP) * invDt) - player.glanceVelY) * Math.min(1, dt * 10);
  }
  if (camMode !== 'fps' || isModalOpen()) return;

  // 2. Smooth Keyboard Body Turning (← / → arrows rotate body while A/D strafe!)
  if (keys['ArrowLeft'])  player.yaw = wrapAngle(player.yaw + RUST_MOVE.turnKeySpeed * dt);
  if (keys['ArrowRight']) player.yaw = wrapAngle(player.yaw - RUST_MOVE.turnKeySpeed * dt);

  // 3. Rust Crouch (Ctrl) + Forward-Only Sprint (Shift) + Directional Wish Vector
  const wantCrouch = !!(keys['ControlLeft'] || keys['ControlRight']);
  player.crouchAmt += ((wantCrouch ? 1 : 0) - player.crouchAmt) * Math.min(1, dt * 11.0);

  const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
  const rx =  Math.cos(player.yaw), rz = -Math.sin(player.yaw);
  let fwdInput = 0, strInput = 0;
  if (keys['KeyW'] || keys['ArrowUp'])   fwdInput += 1;
  if (keys['KeyS'] || keys['ArrowDown']) fwdInput -= 1;
  if (keys['KeyD'])                      strInput += 1;
  if (keys['KeyA'])                      strInput -= 1;

  let wishX = fx * fwdInput + rx * strInput;
  let wishZ = fz * fwdInput + rz * strInput;
  const wishLen = Math.hypot(wishX, wishZ);
  const hasInput = wishLen > 0.01;
  if (hasInput) { wishX /= wishLen; wishZ /= wishLen; }

  // Authentic Rust rule: can only sprint moving forward/diagonal while uncrouched
  const canSprint = hasInput && fwdInput > 0 && player.crouchAmt < 0.25 && player.stamina > 2;
  const sprint = canSprint && !!(keys['ShiftLeft'] || keys['ShiftRight']);
  const maxSpd = player.crouchAmt > 0.5 ? RUST_MOVE.crouchSpeed : (sprint ? RUST_MOVE.sprintSpeed : RUST_MOVE.walkSpeed);
  if (sprint) player.stamina = Math.max(0, player.stamina - 20 * dt);
  else player.stamina = Math.min(100, player.stamina + 18 * dt);

  // 4. Ground Acceleration, Crisp Friction & Realistic Mid-Air Momentum
  const targetVx = hasInput ? wishX * maxSpd : 0;
  const targetVz = hasInput ? wishZ * maxSpd : 0;
  const rate = player.onGround ? (hasInput ? RUST_MOVE.groundAccel : RUST_MOVE.groundFriction) : (hasInput ? RUST_MOVE.airAccel : 0.6);
  const blend = Math.min(1, dt * rate);
  player.vx += (targetVx - player.vx) * blend;
  player.vz += (targetVz - player.vz) * blend;

  const stepX = player.vx * dt, stepZ = player.vz * dt;
  if (Math.abs(stepX) > 1e-5) {
    if (!collidesAt(player.x + stepX, player.z, player.footY)) player.x += stepX;
    else player.vx = 0;
  }
  if (Math.abs(stepZ) > 1e-5) {
    if (!collidesAt(player.x, player.z + stepZ, player.footY)) player.z += stepZ;
    else player.vz = 0;
  }

  // 5. Gravity, Jump & Tactile Landing Knee-Dip
  const groundY = getFloorHeight(player.x, player.z, player.footY);
  const wasAir = !player.onGround;
  if (keys['Space'] && player.onGround) {
    player.vy = RUST_MOVE.jumpVel * (player.crouchAmt > 0.5 ? 0.84 : 1.0);
    player.onGround = false;
    SoundFX.jump();
  }
  player.vy -= RUST_MOVE.gravity * dt;
  player.footY += player.vy * dt;
  if (player.footY <= groundY) {
    if (wasAir && player.vy < -4.0) {
      SoundFX.land();
      player.landDip = Math.min(0.22, Math.abs(player.vy) * 0.014);
    }
    player.footY = groundY;
    player.vy = 0;
    player.onGround = true;
  }
  player.landDip *= Math.max(0, 1 - dt * 10.5);

  // 6. Realistic Rust Lower-Body & Hip Orientation (player.bodyYaw)
  // - Moving forward/diagonal: hips naturally turn toward actual movement vector!
  // - Standing still: head turns freely up to ±35°, then feet/torso pivot smoothly to catch up!
  const horizSpd = Math.hypot(player.vx, player.vz);
  if (horizSpd > 0.45) {
    if (fwdInput < 0 && strInput === 0) {
      // Backpedaling: torso faces look direction while legs reverse-stride
      player.strideDir = -1;
      const diffB = wrapAngle(player.yaw - player.bodyYaw);
      player.bodyYaw = wrapAngle(player.bodyYaw + diffB * Math.min(1, dt * RUST_MOVE.bodyFollowSpeed));
    } else {
      player.strideDir = 1;
      const moveYaw = Math.atan2(-player.vx, -player.vz);
      const diffM = wrapAngle(moveYaw - player.bodyYaw);
      player.bodyYaw = wrapAngle(player.bodyYaw + diffM * Math.min(1, dt * RUST_MOVE.bodyFollowSpeed));
    }
  } else {
    const viewDelta = wrapAngle(player.yaw - player.bodyYaw);
    if (Math.abs(viewDelta) > RUST_MOVE.bodyTurnLimit) {
      const excess = viewDelta - Math.sign(viewDelta) * RUST_MOVE.bodyTurnLimit;
      player.bodyYaw = wrapAngle(player.bodyYaw + excess * Math.min(1, dt * 8.5));
    }
  }

  // 7. Smooth Stride Cycle, Sprint Forward Lean, Head-Bob & Realistic Footstep Cadence
  if (player.actionKick > 0) player.actionKick = Math.max(0, player.actionKick - dt * 3.8);
  const targetLean = sprint ? 1.0 : (horizSpd > 1.0 ? 0.35 : 0.0);
  player.leanAmt += (targetLean - player.leanAmt) * Math.min(1, dt * 8.0);

  if (horizSpd > 0.45 && player.onGround) {
    const spdNorm = Math.min(1.2, horizSpd / RUST_MOVE.walkSpeed);
    const bobFreq = 7.4 + spdNorm * 4.4;
    player.bobPhase += dt * bobFreq * player.strideDir;
    const targetBob = (sprint ? 0.075 : (player.crouchAmt > 0.5 ? 0.028 : 0.048)) * Math.min(1, spdNorm);
    player.bobAmt += (targetBob - player.bobAmt) * Math.min(1, dt * 10);
    player.strideAmt += (Math.min(1.0, horizSpd / RUST_MOVE.sprintSpeed * 1.12) - player.strideAmt) * Math.min(1, dt * 11);
    const s = Math.sin(player.bobPhase);
    if (s < -0.82 && player.stepSign > 0) {
      player.stepSign = -1;
      if (player.crouchAmt < 0.65) SoundFX.step(player.footY < -2.5);
    } else if (s > 0.2) {
      player.stepSign = 1;
    }
  } else {
    player.bobAmt *= Math.max(0, 1 - dt * 10);
    player.strideAmt *= Math.max(0, 1 - dt * 9);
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

  const baseEyeH = 1.82 - player.crouchAmt * 0.62 - player.landDip;
  const eyeY = player.footY + baseEyeH + Math.sin(player.bobPhase) * player.bobAmt;
  const viewYaw = wrapAngle(player.yaw + player.freeLookYaw + player.glanceYaw);
  const viewPitch = Math.max(-1.42, Math.min(1.32, player.pitch + player.freeLookPitch + player.glancePitch));
  const vcp = Math.cos(viewPitch), vsp = Math.sin(viewPitch);
  const vFwdX = -Math.sin(viewYaw) * vcp, vFwdY = vsp, vFwdZ = -Math.cos(viewYaw) * vcp;

  if (player.thirdPerson) {
    // Authentic Rust Over-the-Shoulder 3rd-Person Camera aligned cleanly to viewYaw/viewPitch
    const rgtX = Math.cos(viewYaw), rgtZ = -Math.sin(viewYaw);
    let camDist = 3.75;
    for (let step = 0.55; step <= 3.75; step += 0.32) {
      const tx = player.x - vFwdX * step + rgtX * 0.52;
      const tz = player.z - vFwdZ * step + rgtZ * 0.52;
      if (collidesAt(tx, tz, player.footY + 0.6)) { camDist = Math.max(0.85, step - 0.42); break; }
    }
    const camPos = [
      player.x - vFwdX * camDist + rgtX * 0.52,
      Math.max(player.footY + 0.55, eyeY + 0.36 - vFwdY * camDist * 0.72),
      player.z - vFwdZ * camDist + rgtZ * 0.52
    ];
    const camTgt = [
      player.x + vFwdX * 10.0 + rgtX * 0.30,
      eyeY + vFwdY * 7.5 - 0.08,
      player.z + vFwdZ * 10.0 + rgtZ * 0.30
    ];
    return { camPos, camTgt, activeYaw: viewYaw, viewPitch };
  }

  const camPos = [player.x, eyeY, player.z];
  const camTgt = [player.x + vFwdX, eyeY + vFwdY, player.z + vFwdZ];
  return { camPos, camTgt, activeYaw: viewYaw, viewPitch };
}
