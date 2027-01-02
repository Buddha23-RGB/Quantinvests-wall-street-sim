// ============================================================================
// RUST-STYLE MOVEMENT, CAMERA, MULTI-LEVEL STAIRS & 3D COLLISION (js/movement.js)
// - 3 Camera Modes: Exterior Orbit (3/4 hero), Interior Cutaway, Walk [FPS] (1ST / 3RD)
// - Move mouse over 3D screen to turn freely (no button needed!) • Click/[L] for 360° Pointer Lock • [ESC] frees cursor
// - Hold [Alt] for Rust Free-Look (turn head ±115° while running straight!)
// - Hold [Ctrl] for Rust Crouch (lowers eye height & 3D character crouch stance)
// - WASD directional movement with realistic acceleration, ground friction, air-control,
//   landing knee-dip & natural body/hip pivot follow (plus ←/→ arrow turning!)
// ============================================================================

let activePreset = 'overcast', activeWeather = 'clear', showRustProps = true, camMode = 'fps';
const orbit = { targetX: 14, targetY: 16, targetZ: 86, yaw: 0.72, pitch: 0.28, dist: 56 };

// Rust-Style Movement & Turning Feel (edit freely to tune!)
const RUST_MOVE = {
  walkSpeed: 11.8,        // Brisk default walking pace (matches previous Shift sprint speed, m/s)
  sprintSpeed: 18.5,      // Fast Shift sprint speed (forward & diagonal only, m/s)
  crouchSpeed: 5.5,       // Stealth crouch speed (Ctrl)
  groundAccel: 15.0,      // Responsive acceleration with physical weight
  groundFriction: 11.5,   // Crisp stop without slippery ice feel
  airAccel: 3.8,          // Authentic Rust jump momentum & light mid-air steering
  jumpVel: 8.4,           // Vertical jump impulse
  gravity: 23.0,          // Grounded gravity
  turnKeySpeed: 2.25,     // Smooth ←/→ arrow key body rotation speed (rad/s)
  mouseSensLock: 0.0020,  // Crisp 1:1 Pointer Lock sensitivity (only when pressing [L])
  mouseSensFree: 0.0032,  // Optional free-turn sensitivity (disabled by default!)
  mouseSensDrag: 0.0034,  // Smooth, controlled click-and-drag turning sensitivity
  freeMouseTurn: false,   // Keep cursor 100% free & steady to click HUD tabs without spinning view!
  edgeTurnMargin: 42,     // Viewport left/right edge zone (px)
  edgeTurnSpeed: 0.0,     // Disabled — moving mouse to left/right HUD never spins camera!
  freeLookMax: 2.0,       // ±115° Rust Alt Free-Look head turn range
  bodyTurnLimit: 0.62,    // ~35° head turns before standing feet/hips pivot to follow
  bodyFollowSpeed: 10.0,  // Smooth hip/torso follow speed
  clickToLock: false      // Never hijack cursor on click — press [L] or click Look [L] for optional 360° Lock
};

// Subtle passive hover glance when cursor is unlocked (disabled by default for rock-steady tab clicking!)
const HEAD_GLANCE = {
  enabled: false,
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
  x: 14.2, footY: 14.0, smoothFootY: 14.0, z: 84.5, vx: 0, vy: 0, vz: 0,
  yaw: -0.34, pitch: -0.04, bodyYaw: -0.34,
  freeLookYaw: 0, freeLookPitch: 0,
  onGround: true, coyoteTimer: 0.12, jumpBufTimer: 0, crouchAmt: 0, landDip: 0, leanAmt: 0,
  hp: 100, stamina: 100, scrap: 0,
  bobPhase: 0, bobAmt: 0, stepSign: 1, thirdPerson: false, smoothCamDist: 3.75,
  strideAmt: 0, strideDir: 1, actionKick: 0,
  glanceYaw: 0, glancePitch: 0, targetGlanceYaw: 0, targetGlancePitch: 0,
  turnLeadYaw: 0, glanceVelX: 0, glanceVelY: 0
};
let activeWaypoint = { x: 7.8, y: 14.0, z: 95.0, name: 'APT 4B ELEVATOR', color: '#00f2fe' };
let selectedMonument = MONUMENTS[0], mapOpen = false;
const keys = {};
let dragging = false, dragBtn = 0, lastMX = 0, lastMY = 0, dragMoved = 0;
let hoverLookActive = false, hoverLastMX = 0, hoverLastMY = 0, lastHoverMoveMs = 0;

// =========================================================================
// LIVE DRIVABLE NYC VEHICLES & ARCADE-SIM DRIVING ENGINE (DriveSystem)
// Walk up to any curbside Wall St / Broad St car and press [E] to drive!
// =========================================================================
const DRIVABLE_CAR_SPAWNS = [
  { id: 'car_hq_sedan',     name: 'Black Wall St Town Car',     category: 'land',  type: 'sedan',      bodyCol: [0.10, 0.12, 0.16], x: -1.4,  y: 0.16,  z: 58.0,  yaw: 0.0,        maxSpd: 32, accel: 16.5, seatH: 1.18, fuelBurn: 0.40 },
  { id: 'car_apt_cab',      name: 'NYC Yellow Medallion Cab',   category: 'land',  type: 'cab',        bodyCol: [0.78, 0.56, 0.10], x: -1.4,  y: 0.16,  z: 79.0,  yaw: 0.0,        maxSpd: 29, accel: 15.0, seatH: 1.18, fuelBurn: 0.40 },
  { id: 'car_apt_sport',    name: 'Silver Executive Sport',     category: 'land',  type: 'sedan',      bodyCol: [0.34, 0.38, 0.44], x: -1.4,  y: 0.16,  z: 89.0,  yaw: 0.0,        maxSpd: 36, accel: 19.0, seatH: 1.16, fuelBurn: 0.45 },
  { id: 'car_cafe_suv',     name: 'Black Executive SUV',        category: 'land',  type: 'suv',        bodyCol: [0.11, 0.13, 0.17], x: -14.9, y: 0.16,  z: 60.0,  yaw: Math.PI,    maxSpd: 28, accel: 14.5, seatH: 1.38, fuelBurn: 0.45 },
  { id: 'car_noir_bellini', name: '1940s Wall St Noir Sedan',   category: 'land',  type: 'noir',       bodyCol: [0.06, 0.07, 0.09], x: -14.9, y: 0.16,  z: 50.5,  yaw: Math.PI,    maxSpd: 31, accel: 15.8, seatH: 1.24, fuelBurn: 0.42 },
  { id: 'car_wall_navy',    name: 'Navy Wall St Sedan',         category: 'land',  type: 'sedan',      bodyCol: [0.12, 0.15, 0.22], x:  74.0, y: 0.16,  z: 23.4,  yaw: Math.PI/2,  maxSpd: 32, accel: 16.5, seatH: 1.18, fuelBurn: 0.40 },
  { id: 'car_wall_cab',     name: 'East Wall St Yellow Cab',    category: 'land',  type: 'cab',        bodyCol: [0.78, 0.56, 0.10], x:  86.0, y: 0.16,  z: 23.4,  yaw: Math.PI/2,  maxSpd: 29, accel: 15.0, seatH: 1.18, fuelBurn: 0.40 },
  { id: 'car_nypd_cruiser', name: 'NYPD 1st Precinct Cruiser',  category: 'land',  type: 'police',     bodyCol: [0.86, 0.88, 0.90], x: -14.9, y: 0.16,  z: 88.0,  yaw: Math.PI,    maxSpd: 38, accel: 21.0, seatH: 1.20, fuelBurn: 0.45 },
  { id: 'car_fdny_truck',   name: 'FDNY Ladder 10 Fire Truck',  category: 'land',  type: 'fire',       bodyCol: [0.72, 0.11, 0.12], x:  71.0, y: 0.16,  z: 37.2,  yaw: -Math.PI/2, maxSpd: 26, accel: 13.5, seatH: 1.88, fuelBurn: 0.55 },
  // Step 37 — Authentic Rust Water & Air Vehicles (Low-Grade Fuel!)
  { id: 'boat_harbor_rhib', name: 'Rust Harbor RHIB Speedboat', category: 'water', type: 'rhib',       bodyCol: [0.22, 0.24, 0.26], x: -35.0, y: -0.34, z: 334.2, yaw: 0.0,        maxSpd: 26, accel: 15.0, seatH: 1.92, fuelBurn: 1.05 },
  { id: 'boat_cp_rowboat',  name: 'Central Park Wooden Rowboat',category: 'water', type: 'rowboat',    bodyCol: [0.11, 0.30, 0.19], x:  64.0, y:  0.26, z: -561.5,yaw: Math.PI,    maxSpd: 9.5,accel: 6.8,  seatH: 0.94, fuelBurn: 0.00 },
  { id: 'heli_harbor_mini', name: 'Waterfront Rust Minicopter', category: 'air',   type: 'minicopter', bodyCol: [0.42, 0.32, 0.24], x: -10.0, y: 0.36,  z: 258.0, yaw: Math.PI,    maxSpd: 34, accel: 18.0, seatH: 1.52, fuelBurn: 1.30 },
  { id: 'heli_16f_mini',    name: '16F Rooftop Rust Minicopter',category: 'air',   type: 'minicopter', bodyCol: [0.42, 0.32, 0.24], x:  19.2, y: 62.62, z: 5.2,   yaw: 0.0,        maxSpd: 34, accel: 18.0, seatH: 1.52, fuelBurn: 1.30 },
  { id: 'heli_dumbo_mini',  name: 'DUMBO Roof Rust Minicopter', category: 'air',   type: 'minicopter', bodyCol: [0.42, 0.32, 0.24], x: 491.0, y: 22.48, z: -193.0,yaw: -Math.PI/2, maxSpd: 34, accel: 18.0, seatH: 1.52, fuelBurn: 1.30 }
];
const DRIVABLE_CARS = DRIVABLE_CAR_SPAWNS.map(c => ({
  ...c, speed: 0, steer: 0, braking: false, boost: false,
  fuel: 100, maxFuel: 100, vy: 0, pitchTilt: 0, rollTilt: 0, rotorAngle: 0, rotorSpd: 0
}));

const DriveSystem = {
  activeCar: null,
  lookYaw: 0,
  lookPitch: -0.05,
  chaseYaw: 0,
  smoothCamDist: 6.6,
  smoothCamY: 0,
  hornCooldown: 0,
  fuelWarnCd: 0,

  resetCars() {
    if (this.activeCar) this.exit(true);
    DRIVABLE_CAR_SPAWNS.forEach((sp, i) => {
      Object.assign(DRIVABLE_CARS[i], {
        ...sp, speed: 0, steer: 0, braking: false, boost: false,
        fuel: 100, maxFuel: 100, vy: 0, pitchTilt: 0, rollTilt: 0, rotorAngle: 0, rotorSpd: 0
      });
    });
  },
  enter(car) {
    if (!car) return;
    if (camMode !== 'fps') setMode('fps');
    this.activeCar = car;
    this.lookYaw = 0;
    this.lookPitch = car.category === 'air' ? -0.10 : -0.05;
    this.chaseYaw = car.yaw;
    this.smoothCamDist = (car.category === 'water' || car.category === 'air') ? 9.4 : 6.6;
    this.smoothCamY = car.y;
    player.vx = 0; player.vy = 0; player.vz = 0;
    player.x = car.x; player.z = car.z; player.footY = car.y; player.smoothFootY = car.y;
    player.yaw = wrapAngle(car.yaw + Math.PI);
    player.bodyYaw = player.yaw;
    resetHeadGlance(true);
    if (car.category === 'air') {
      if (typeof SoundFX !== 'undefined' && SoundFX.rotorStart) SoundFX.rotorStart();
    } else if (typeof SoundFX !== 'undefined' && SoundFX.engineStart) {
      SoundFX.engineStart();
    }
    const hud = document.getElementById('drive-hud');
    if (hud) hud.classList.add('active');
    document.body.classList.add('driving');
    const nm = document.getElementById('dh-car-name');
    if (nm) nm.textContent = car.name.toUpperCase();
    const unitEl = document.getElementById('dh-unit');
    if (unitEl) unitEl.textContent = car.category === 'land' ? 'MPH' : 'KTS';
    const rpmLbl = document.getElementById('dh-rpm-title');
    if (rpmLbl) rpmLbl.textContent = car.category === 'air' ? 'ROTOR' : (car.category === 'water' ? 'OUTBOARD' : 'RPM');
    const hintEl = document.getElementById('dh-hint');
    if (hintEl) {
      hintEl.textContent = car.category === 'air'
        ? 'Space Climb • Ctrl/Q Descend • W/S Fly • A/D Yaw • Shift Surge • R Refuel (LGF) • V View • E Land & Exit'
        : car.category === 'water'
        ? 'W/S Throttle • A/D Rudder • Shift Boost • H Foghorn • R Refuel (LGF) • V Helm/Chase • E Disembark Pier/Ship'
        : 'W/S Gas/Brake • A/D Steer • Space Drift • Shift Boost • H Horn • R Refuel (LGF) • V Cockpit/Chase • E Exit';
    }
    this.syncViewTag();
    this.syncFuelHUD(car);
    if (car.category === 'air') {
      showToast(`🚁 PILOTING ${car.name.toUpperCase()} — Space Climb • Ctrl/Q Descend • W/S Fly • A/D Turn • R Refuel • V Chase • E Land & Exit`);
    } else if (car.category === 'water') {
      showToast(`🚤 BOARDED ${car.name.toUpperCase()} — Sail Hudson & East River, all 15 Piers & Cargo Ship! R Refuel • H Horn • E Disembark`);
    } else {
      showToast(`🚗 ENTERED ${car.name.toUpperCase()} — W/S Gas/Brake • A/D Steer • Space Drift • R Refuel • H Horn • V Cockpit/Chase • E Exit`);
    }
  },
  refuel() {
    const car = this.activeCar;
    if (!car) {
      showToast('⛽ Enter a Car, RHIB Speedboat, or Minicopter first, then press [R] to pour Low-Grade Fuel!');
      return;
    }
    if (car.fuel >= 99.5) {
      showToast(`⛽ ${car.name.toUpperCase()} tank is already full (100% LGF)!`);
      return;
    }
    const need = Math.ceil(car.maxFuel - car.fuel);
    const inv = (typeof MonumentSystem !== 'undefined' && MonumentSystem.inv) ? MonumentSystem.inv : null;
    let avail = inv && Number.isFinite(inv.lgf) ? inv.lgf : 0;
    if (avail <= 0) {
      if (player.scrap >= 15) {
        player.scrap -= 15;
        avail = 50;
        if (inv) inv.lgf = 50;
        showToast('🛢️ Refined +50 Low-Grade Fuel from 15 Scrap!');
      } else {
        showToast('⛽ Out of Low-Grade Fuel (LGF) — loot crates/airdrops or carry 15 Scrap for emergency fuel!');
        return;
      }
    }
    const pour = Math.min(avail, Math.min(50, need));
    car.fuel = Math.min(car.maxFuel, car.fuel + pour);
    if (inv) { inv.lgf = Math.max(0, (inv.lgf || 0) - pour); MonumentSystem.syncUI(); }
    if (typeof SoundFX !== 'undefined' && SoundFX.refuel) SoundFX.refuel();
    this.syncFuelHUD(car);
    showToast(`⛽ REFUELED +${pour} LGF → ${Math.round(car.fuel)}% Tank (${inv ? inv.lgf : 0} LGF remaining)`);
  },
  syncFuelHUD(car) {
    const fBar = document.getElementById('dh-fuel-bar');
    const fVal = document.getElementById('dh-fuel-val');
    const pct = Math.max(0, Math.min(100, Math.round((car.fuel / (car.maxFuel || 100)) * 100)));
    if (fBar) {
      fBar.style.width = `${pct}%`;
      fBar.style.background = pct < 20 ? '#ff4d5a' : (pct < 45 ? '#f5c841' : '#fb923c');
    }
    if (fVal) setHotkeyText(fVal, `${pct}% LGF [R]`);
  },
  getGroundBelowAir(x, z, y) {
    let gy = Math.max(-0.2, getFloorHeight(x, z, y + 0.5));
    // Check Docked Cargo Ship walkable deck (Y = 2.48)
    if (typeof WorldEventSystem !== 'undefined' && WorldEventSystem.cargo && WorldEventSystem.cargo.active && WorldEventSystem.cargo.state === 'docked') {
      const cg = WorldEventSystem.cargo;
      if (Math.abs(x - cg.x) < 6.8 && Math.abs(z - cg.z) < 23.0) gy = Math.max(gy, 2.48);
    }
    // Check Battery Park Pier deck (Y = 1.2)
    if (x > -46.2 && x < -23.8 && z > 265 && z < 327) gy = Math.max(gy, 1.22);
    // Check roof tops of procedural & landmark buildings so Minicopter can land on skyscrapers!
    if (typeof buildingFootprints !== 'undefined') {
      for (const b of buildingFootprints) {
        if (Math.abs(x - b.x) <= b.w * 0.5 && Math.abs(z - b.z) <= b.d * 0.5 && y >= b.h - 2.5) {
          gy = Math.max(gy, b.h + 0.05);
        }
      }
    }
    return gy;
  },
  exit(silent = false) {
    const car = this.activeCar;
    if (!car) return;
    if (!silent && car.category === 'air') {
      const gy = this.getGroundBelowAir(car.x, car.z, car.y);
      const agl = car.y - gy;
      if (agl > 3.2) {
        showToast(`🚁 TOO HIGH TO EXIT (${Math.round(agl)}m AGL) — Hold [Ctrl] or [Q] to land on a roof, street, or pier first!`);
        return;
      }
      car.y = gy + 0.06;
      car.vy = 0; car.speed = 0; car.pitchTilt = 0; car.rollTilt = 0;
    }
    car.speed *= 0.22;
    car.braking = false;
    car.boost = false;
    const ca = Math.cos(car.yaw), sa = Math.sin(car.yaw);
    let ex = car.x, ez = car.z, ey = car.y;

    if (car.category === 'water') {
      if (car.type === 'rowboat') {
        // Step 95: Disembark Central Park Rowboat cleanly onto Loeb Boathouse Dock or Bethesda Lakeside Plaza!
        if (car.x > -62 && car.x < -10 && car.z > -568) {
          ex = -36.0; ez = -541.0; ey = 0.42;
        } else {
          ex = 64.0; ez = -555.5; ey = 0.58;
          if (Math.hypot(car.x - 64.0, car.z + 561.5) > 22) {
            car.x = 64.0; car.z = -561.5; car.yaw = Math.PI; car.speed = 0;
          }
        }
      } else {
      // Check if adjacent to Battery Park Pier, Docked Cargo Ship, or any of the 15 Waterfront Finger Piers!
      let docked = false;
      if (typeof WorldEventSystem !== 'undefined' && WorldEventSystem.cargo && WorldEventSystem.cargo.active && WorldEventSystem.cargo.state === 'docked') {
        const cg = WorldEventSystem.cargo;
        if (Math.hypot(car.x - cg.x, car.z - cg.z) < 28) {
          ex = cg.x; ez = cg.z - 5.0; ey = 2.48; docked = true;
        }
      }
      if (!docked && car.x > -56 && car.x < -14 && car.z > 260 && car.z < 346) {
        ex = -35.0; ez = 326.5; ey = 1.22; docked = true;
      }
      if (!docked && typeof WATERFRONT_PIERS !== 'undefined') {
        for (const p of WATERFRONT_PIERS) {
          if (Math.hypot(car.x - p.x, car.z - p.z) < Math.max(p.w, p.d) * 0.68 + 10) {
            ex = p.x; ez = p.z; ey = 1.35; docked = true; break;
          }
        }
      }
      if (!docked) {
        if (!silent) {
          // Gently return to Battery Park Pier if disembarking in open water
          ex = -35.0; ez = 326.5; ey = 1.22;
          car.x = -35.0; car.z = 334.2; car.yaw = 0.0; car.speed = 0;
          showToast('🚤 RHIB auto-moored back at Battery Park Pier — stepped ashore safely!');
        } else {
          ex = -35.0; ez = 326.5; ey = 1.22;
        }
      }
      }
    } else {
      // Try driver-side (left = +2.25 local X), passenger-side (-2.25), rear (-3.2), front (+3.2), then wider offsets
      const candidates = [
        [car.x + 2.25 * ca, car.z - 2.25 * sa],
        [car.x - 2.25 * ca, car.z + 2.25 * sa],
        [car.x - 3.3 * sa,  car.z - 3.3 * ca],
        [car.x + 3.3 * sa,  car.z + 3.3 * ca],
        [car.x + 3.1 * ca,  car.z - 3.1 * sa],
        [car.x - 3.1 * ca,  car.z + 3.1 * sa]
      ];
      for (const [tx, tz] of candidates) {
        if (!collidesAt(tx, tz, car.y)) { ex = tx; ez = tz; break; }
      }
      ey = car.category === 'air' ? Math.max(0, this.getGroundBelowAir(ex, ez, car.y)) : getFloorHeight(ex, ez, car.y);
    }

    this.activeCar = null;
    player.x = ex; player.z = ez;
    player.footY = ey; player.smoothFootY = ey;
    snapPlayerHeading(wrapAngle(car.yaw + Math.PI), -0.02);
    const hud = document.getElementById('drive-hud');
    if (hud) hud.classList.remove('active');
    document.body.classList.remove('driving');
    if (!silent && car.category !== 'water') {
      showToast(`🚶 EXITED ${car.name.toUpperCase()} — Parked safely at ${getGridCoord(car.x, car.z)}`);
    } else if (!silent && car.category === 'water' && car.z !== 334.2) {
      showToast(`⚓ MOORED ${car.name.toUpperCase()} & STEPPED ASHORE at ${getGridCoord(ex, ez)}!`);
    }
  },
  syncViewTag() {
    const vt = document.getElementById('dh-view-tag');
    if (vt) setHotkeyText(vt, player.thirdPerson ? '3RD CHASE [V]' : '1ST COCKPIT [V]');
  },
  honk() {
    if (!this.activeCar || this.hornCooldown > 0) return;
    this.hornCooldown = 0.42;
    if (this.activeCar.type === 'rowboat') {
      if (typeof SoundFX !== 'undefined') SoundFX.tone(988, 988, 0.24, 'sine', 0.06);
      showToast('🔔 DING! — Central Park Rowboat Brass Bell');
    } else if (this.activeCar.category === 'water') {
      if (typeof SoundFX !== 'undefined' && SoundFX.boatHorn) SoundFX.boatHorn();
      showToast('🚢 MARINE AIR HORN! — NY Harbor RHIB');
    } else if (this.activeCar.category === 'air') {
      if (typeof SoundFX !== 'undefined' && SoundFX.heliWarning) SoundFX.heliWarning();
      showToast('🚁 MINICOPTER AIRSPACE BEACON PING!');
    } else if (this.activeCar.type === 'police') {
      if (typeof SoundFX !== 'undefined' && SoundFX.sirenPolice) SoundFX.sirenPolice();
      showToast('🚨 NYPD SIREN YELP! — 1st Precinct Patrol');
    } else if (this.activeCar.type === 'fire') {
      if (typeof SoundFX !== 'undefined' && SoundFX.sirenFire) SoundFX.sirenFire();
      showToast('🚒 FDNY AIR HORN! — Engine 10 / Ladder 10');
    } else {
      if (typeof SoundFX !== 'undefined' && SoundFX.carHorn) SoundFX.carHorn();
      showToast('📯 BEEP BEEP! — Wall Street Horn');
    }
  },
  isNavigableWater(nx, nz, car) {
    // Step 95: Central Park Lake navigation bounds for Loeb Boathouse Wooden Rowboat (can row right UNDER Bow Bridge!)
    if (car && car.type === 'rowboat') {
      if (nx < -154 || nx > 82 || nz < -608 || nz > -560) return false;
      // Stay clear of Bow Bridge's north & south stone shore abutments while leaving the center arch wide open!
      if (Math.abs(nx + 102) < 3.6 && (nz > -566 || nz < -602)) return false;
      return true;
    }
    if (nx < -374 || nx > 374 || nz < -334 || nz > 415) return false;
    if (typeof pointInPoly === 'function') {
      if (pointInPoly(nx, nz, MANHATTAN_POLY)) return false;
      if (pointInPoly(nx, nz, BROOKLYN_POLY)) return false;
      if (pointInPoly(nx, nz, JERSEY_POLY)) return false;
    }
    // Keep clear of solid Battery Park Pier pilings & Moored NY Ferry
    if (nx > -47.5 && nx < -22.5 && nz > 263 && nz < 330.5) return false;
    if (nx > -20.5 && nx < -10.5 && nz > 280 && nz < 312) return false;
    return true;
  },
  carCollides(nx, nz, ny, yaw) {
    const ca = Math.cos(yaw), sa = Math.sin(yaw);
    const checks = [
      [nx, nz],
      [nx + 1.85 * sa + 0.72 * ca, nz + 1.85 * ca - 0.72 * sa],
      [nx + 1.85 * sa - 0.72 * ca, nz + 1.85 * ca + 0.72 * sa],
      [nx - 1.85 * sa + 0.72 * ca, nz - 1.85 * ca - 0.72 * sa],
      [nx - 1.85 * sa - 0.72 * ca, nz - 1.85 * ca + 0.72 * sa]
    ];
    for (const [cx, cz] of checks) {
      if (collidesAt(cx, cz, ny + 0.25)) return true;
    }
    return false;
  },
  update(dt) {
    if (this.hornCooldown > 0) this.hornCooldown = Math.max(0, this.hornCooldown - dt);
    if (this.fuelWarnCd > 0) this.fuelWarnCd = Math.max(0, this.fuelWarnCd - dt);
    const nowSec = performance.now() * 0.001;

    // Animate idle wave heave on RHIB & rotor spool-down on parked Minicopters
    for (const v of DRIVABLE_CARS) {
      if (v === this.activeCar) continue;
      if (v.category === 'water') {
        const wH = (typeof getOceanWaveHeight === 'function') ? getOceanWaveHeight(v.x, v.z, nowSec) : Math.sin(nowSec * 1.8 + v.x * 0.07) * 0.11;
        v.y = -0.34 + wH * 0.72;
        v.pitchTilt *= Math.max(0, 1 - dt * 3);
        v.rollTilt *= Math.max(0, 1 - dt * 3);
      } else if (v.category === 'air' && v.rotorSpd > 0.05) {
        v.rotorSpd = Math.max(0, v.rotorSpd - 6.5 * dt);
        v.rotorAngle += v.rotorSpd * dt;
      }
    }

    const car = this.activeCar;
    if (!car) return;
    if (camMode !== 'fps' || isModalOpen()) return;

    const gas   = (keys['KeyW'] || keys['ArrowUp']) ? 1 : 0;
    const rev   = (keys['KeyS'] || keys['ArrowDown']) ? 1 : 0;
    const left  = (keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0;
    const right = (keys['KeyD'] || keys['ArrowRight']) ? 1 : 0;
    const boost = !!(keys['ShiftLeft'] || keys['ShiftRight']) && gas > 0;
    const hasFuel = car.fuel > 0.05;

    // -----------------------------------------------------------------
    // A. WATER VEHICLE PHYSICS (Rust Harbor RHIB Speedboat & Central Park Wooden Rowboat!)
    // -----------------------------------------------------------------
    if (car.category === 'water') {
      const isRow = car.type === 'rowboat';
      const waterFuelOk = isRow || hasFuel;
      car.boost = boost && waterFuelOk;
      const targetSteer = left - right;
      car.steer += (targetSteer - car.steer) * Math.min(1, dt * 5.0);
      const topSpd = car.maxSpd * (car.boost ? 1.30 : 1.0);
      if (gas > 0 && waterFuelOk) {
        car.speed = Math.min(topSpd, car.speed + car.accel * (car.boost ? 1.45 : 1.0) * dt);
        if (!isRow) car.fuel = Math.max(0, car.fuel - (car.fuelBurn || 1.05) * (car.boost ? 1.4 : 1.0) * dt);
      } else if (rev > 0 && waterFuelOk) {
        car.speed = Math.max(isRow ? -4.5 : -9.0, car.speed - (isRow ? 8.0 : 14.0) * dt);
        if (!isRow) car.fuel = Math.max(0, car.fuel - (car.fuelBurn || 1.05) * 0.55 * dt);
      } else {
        car.speed -= Math.sign(car.speed) * Math.min(Math.abs(car.speed), (isRow ? 3.4 : 6.2) * dt);
        if ((gas > 0 || rev > 0) && !waterFuelOk && this.fuelWarnCd <= 0) {
          this.fuelWarnCd = 3.5;
          showToast('⛽ OUT OF LOW-GRADE FUEL — Press [R] to pour LGF into the RHIB!');
        }
      }
      const turnAuthority = 0.65 + Math.min(1.0, Math.abs(car.speed) / 6.0) * 1.15;
      const dirSign = car.speed >= -0.2 ? 1 : -1;
      car.yaw = wrapAngle(car.yaw + car.steer * turnAuthority * dirSign * dt);

      const fx = Math.sin(car.yaw), fz = Math.cos(car.yaw);
      const stepX = fx * car.speed * dt, stepZ = fz * car.speed * dt;
      if (this.isNavigableWater(car.x + stepX, car.z, car)) car.x += stepX; else car.speed *= 0.25;
      if (this.isNavigableWater(car.x, car.z + stepZ, car)) car.z += stepZ; else car.speed *= 0.25;

      if (isRow) {
        const ripple = Math.sin(nowSec * 2.2 + car.x * 0.15 + car.z * 0.15) * 0.03;
        car.y = 0.26 + ripple;
        car.pitchTilt += ((Math.min(0.06, Math.max(-0.04, car.speed * 0.005))) - car.pitchTilt) * Math.min(1, dt * 6.0);
        car.rollTilt  += ((-car.steer * Math.min(0.10, Math.abs(car.speed) * 0.01)) - car.rollTilt) * Math.min(1, dt * 6.0);
      } else {
        const wave = (typeof getOceanWaveHeight === 'function') ? getOceanWaveHeight(car.x, car.z, nowSec) * 0.85 : Math.sin(nowSec * 2.3 + car.x * 0.08 + car.z * 0.05) * 0.14;
        const waveFwd = (typeof getOceanWaveHeight === 'function') ? getOceanWaveHeight(car.x + fx * 2.6, car.z + fz * 2.6, nowSec) * 0.85 : wave;
        const waveSide = (typeof getOceanWaveHeight === 'function') ? getOceanWaveHeight(car.x + fz * 1.6, car.z - fx * 1.6, nowSec) * 0.85 : wave;
        car.y = -0.32 + wave + Math.min(0.24, Math.max(0, car.speed) * 0.01);
        car.pitchTilt += ((Math.min(0.18, Math.max(-0.08, car.speed * 0.006)) + (waveFwd - wave) * 0.24) - car.pitchTilt) * Math.min(1, dt * 6.5);
        car.rollTilt += ((-car.steer * Math.min(0.24, Math.abs(car.speed) * 0.011) + (waveSide - wave) * 0.22) - car.rollTilt) * Math.min(1, dt * 6.5);
      }

      player.x = car.x; player.z = car.z; player.footY = car.y + (isRow ? 0.35 : 0.8);
      player.yaw = wrapAngle(car.yaw + Math.PI); player.bodyYaw = player.yaw;
      const dChase = wrapAngle(car.yaw - this.chaseYaw);
      this.chaseYaw = wrapAngle(this.chaseYaw + dChase * Math.min(1, dt * 5.2));

      const kts = Math.round(Math.abs(car.speed) * 1.944);
      const mphEl = document.getElementById('dh-mph');
      const gearEl = document.getElementById('dh-gear');
      const rpmBar = document.getElementById('dh-rpm-bar');
      const boostEl = document.getElementById('dh-boost-lbl');
      if (mphEl) mphEl.textContent = String(kts);
      if (gearEl) {
        gearEl.textContent = car.speed < -0.5 ? 'R' : (car.boost ? '⚡' : (Math.abs(car.speed) > 1 ? 'F' : 'N'));
        gearEl.style.background = isRow ? '#4ade80' : (car.boost ? '#00f2fe' : '#38bdf8');
      }
      if (rpmBar) rpmBar.style.width = `${Math.min(100, Math.round(12 + (Math.abs(car.speed) / (car.maxSpd * 1.3)) * 88))}%`;
      if (boostEl) {
        boostEl.textContent = isRow ? (car.boost ? 'POWER STROKE!' : (Math.abs(car.speed) > 1 ? 'ROWING LAKE' : 'CENTRAL PARK LAKE')) : (!hasFuel ? 'NO FUEL [R]' : (car.boost ? 'TWIN OUTBOARD MAX!' : (Math.abs(car.speed) > 12 ? 'PLANING' : 'WATER CRUISE')));
        boostEl.style.color = isRow ? '#86efac' : (!hasFuel ? '#ff4d5a' : (car.boost ? '#00f2fe' : '#7dd3fc'));
      }
      this.syncFuelHUD(car);
      return;
    }

    // -----------------------------------------------------------------
    // B. AIR VEHICLE PHYSICS (Authentic Rust Minicopter!)
    // -----------------------------------------------------------------
    if (car.category === 'air') {
      const climb = !!keys['Space'];
      const desc  = !!(keys['ControlLeft'] || keys['ControlRight'] || keys['KeyQ']);
      car.boost = boost && hasFuel;
      const groundY = this.getGroundBelowAir(car.x, car.z, car.y);
      const agl = Math.max(0, car.y - groundY);
      const airborne = agl > 0.25 || (climb && hasFuel);

      // Spool rotor speed cleanly
      const targetRotor = hasFuel ? (airborne ? (car.boost ? 28.0 : 22.0) : 11.0) : (airborne ? 12.0 : 0.0);
      car.rotorSpd += (targetRotor - car.rotorSpd) * Math.min(1, dt * 3.8);
      car.rotorAngle += car.rotorSpd * dt;

      // Smooth Yaw & Visual Roll Banking
      const targetSteer = left - right;
      car.steer += (targetSteer - car.steer) * Math.min(1, dt * 6.0);
      car.yaw = wrapAngle(car.yaw + car.steer * (airborne ? 1.85 : 0.75) * dt);

      // Vertical Collective (Space = Climb, Ctrl/Q = Descend, Auto-Hover when airborne w/ fuel, Autorotate when empty!)
      if (hasFuel) {
        let tgtVy = 0;
        if (climb) tgtVy = car.boost ? 16.5 : 13.0;
        else if (desc) tgtVy = -11.5;
        car.vy += (tgtVy - car.vy) * Math.min(1, dt * 5.0);
        const fuelMult = (climb || gas || car.boost) ? (car.boost ? 1.45 : 1.0) : (airborne ? 0.42 : 0.08);
        car.fuel = Math.max(0, car.fuel - (car.fuelBurn || 1.30) * fuelMult * dt);
      } else {
        // Authentic Rust Autorotation: safe controlled glide down!
        car.vy += ((-3.8) - car.vy) * Math.min(1, dt * 3.0);
        if (airborne && this.fuelWarnCd <= 0) {
          this.fuelWarnCd = 3.2;
          showToast('⛽ OUT OF LOW-GRADE FUEL — AUTOROTATING! Press [R] to refuel mid-flight!');
        }
      }

      // Forward/Back Airspeed & Nose Pitch Tilt
      const topAir = car.maxSpd * (car.boost ? 1.32 : 1.0);
      if (airborne && gas > 0 && hasFuel) {
        car.speed = Math.min(topAir, car.speed + car.accel * (car.boost ? 1.45 : 1.0) * dt);
      } else if (airborne && rev > 0 && hasFuel) {
        car.speed = Math.max(-14.0, car.speed - 20.0 * dt);
      } else {
        car.speed -= Math.sign(car.speed) * Math.min(Math.abs(car.speed), (airborne ? 8.5 : 18.0) * dt);
      }

      car.y = Math.min(152.0, car.y + car.vy * dt);
      if (car.y <= groundY + 0.05) {
        car.y = groundY + 0.05;
        if (car.vy < 0) car.vy = 0;
        car.speed *= Math.max(0, 1 - dt * 8.0);
      }

      const fx = Math.sin(car.yaw), fz = Math.cos(car.yaw);
      const stepX = fx * car.speed * dt, stepZ = fz * car.speed * dt;
      const inAirBounds = (nx, nz) => nx > -385 && nx < 385 && nz > -355 && nz < 410;
      const lowWallHit = (nx, nz) => car.y < 14 && collidesAt(nx, nz, car.y + 0.8);
      if (inAirBounds(car.x + stepX, car.z) && !lowWallHit(car.x + stepX, car.z)) car.x += stepX; else car.speed *= 0.35;
      if (inAirBounds(car.x, car.z + stepZ) && !lowWallHit(car.x, car.z + stepZ)) car.z += stepZ; else car.speed *= 0.35;

      const tgtPitch = airborne ? (-Math.max(-0.24, Math.min(0.28, car.speed * 0.008))) : 0;
      const tgtRoll  = airborne ? (-car.steer * 0.28) : 0;
      car.pitchTilt += (tgtPitch - car.pitchTilt) * Math.min(1, dt * 6.5);
      car.rollTilt  += (tgtRoll - car.rollTilt) * Math.min(1, dt * 6.5);

      player.x = car.x; player.z = car.z; player.footY = car.y;
      player.yaw = wrapAngle(car.yaw + Math.PI); player.bodyYaw = player.yaw;
      const dChase = wrapAngle(car.yaw - this.chaseYaw);
      this.chaseYaw = wrapAngle(this.chaseYaw + dChase * Math.min(1, dt * 5.8));

      const kts = Math.round(Math.abs(car.speed) * 1.944);
      const mphEl = document.getElementById('dh-mph');
      const gearEl = document.getElementById('dh-gear');
      const rpmBar = document.getElementById('dh-rpm-bar');
      const boostEl = document.getElementById('dh-boost-lbl');
      if (mphEl) mphEl.textContent = String(kts);
      if (gearEl) {
        gearEl.textContent = `${Math.round(car.y)}m`;
        gearEl.style.background = !hasFuel ? '#ff4d5a' : (airborne ? '#facc15' : '#00e676');
      }
      if (rpmBar) rpmBar.style.width = `${Math.min(100, Math.round((car.rotorSpd / 28.0) * 100))}%`;
      if (boostEl) {
        boostEl.textContent = !hasFuel ? 'AUTOROTATING [R]' : (climb ? 'CLIMBING' : (desc ? 'DESCENDING' : (airborne ? `ALT ${Math.round(agl)}m AGL` : 'LANDED • [E] EXIT')));
        boostEl.style.color = !hasFuel ? '#ff4d5a' : (airborne ? '#facc15' : '#00e676');
      }
      this.syncFuelHUD(car);
      return;
    }

    // -----------------------------------------------------------------
    // C. LAND VEHICLE PHYSICS (NYC Cabs, SUVs, Sedans, NYPD & FDNY!)
    // -----------------------------------------------------------------
    const drift = !!keys['Space'];
    car.boost = boost && hasFuel;
    car.braking = (rev > 0 && car.speed > 0.8) || drift;

    // Smooth steering input (-1 right .. +1 left)
    const targetSteer = left - right;
    const steerRate = targetSteer !== 0 ? 5.6 : 7.2;
    car.steer += (targetSteer - car.steer) * Math.min(1, dt * steerRate);

    // Realistic Acceleration, Braking, Reverse & Rolling Drag (runs on Low-Grade Fuel!)
    const topSpd = car.maxSpd * (car.boost ? 1.28 : 1.0);
    const revMax = -10.5;
    if (gas > 0 && hasFuel) {
      const torque = car.accel * (car.boost ? 1.45 : 1.0) * (1.0 - Math.max(0, car.speed / (topSpd * 1.25)) * 0.55);
      car.speed = Math.min(topSpd, car.speed + torque * dt);
      car.fuel = Math.max(0, car.fuel - (car.fuelBurn || 0.40) * (car.boost ? 1.4 : 1.0) * dt);
    } else if (rev > 0 && (hasFuel || car.speed > 0.6)) {
      if (car.speed > 0.6) car.speed = Math.max(0, car.speed - 28.0 * dt); // Strong disc brakes
      else if (hasFuel) {
        car.speed = Math.max(revMax, car.speed - 11.0 * dt);
        car.fuel = Math.max(0, car.fuel - (car.fuelBurn || 0.40) * 0.5 * dt);
      }
    } else {
      const drag = Math.sign(car.speed) * Math.min(Math.abs(car.speed), 5.8 * dt);
      car.speed -= drag;
      if (gas > 0 && !hasFuel && this.fuelWarnCd <= 0) {
        this.fuelWarnCd = 3.5;
        showToast('⛽ OUT OF LOW-GRADE FUEL — Press [R] to refuel!');
      }
    }
    if (drift) {
      const hdrag = Math.sign(car.speed) * Math.min(Math.abs(car.speed), 14.5 * dt);
      car.speed -= hdrag;
    }

    // Speed-sensitive steering yaw (never spins in place like a tank!)
    const absSpd = Math.abs(car.speed);
    if (absSpd > 0.25 && Math.abs(car.steer) > 0.01) {
      const spdFactor = Math.min(1.0, absSpd / 5.5) * (1.0 / (1.0 + absSpd * 0.022));
      const driftBoost = drift ? 1.48 : 1.0;
      const dirSign = car.speed >= 0 ? 1 : -1;
      car.yaw = wrapAngle(car.yaw + car.steer * 2.15 * spdFactor * driftBoost * dirSign * dt);
    }

    // Integrate vehicle world position with substepped collision sliding + gentle glancing scrapes + Brooklyn Bridge ramp!
    const prevSpeed = car.speed;
    const fx = Math.sin(car.yaw), fz = Math.cos(car.yaw);
    const stepX = fx * car.speed * dt, stepZ = fz * car.speed * dt;
    const onBrooklynBridge = (car.x > 142 && car.x < 452 && car.z > -156 && car.z < -136);
    const onManhattanBridge = (car.x > 142 && car.x < 452 && car.z > -255 && car.z < -235);
    const onBridge = onBrooklynBridge || onManhattanBridge;
    const inBounds = (nx, nz) =>
      (nx > -255 && nx < 255 && nz > -650 && nz < 290) ||
      (nx > 142 && nx < 452 && nz > -152.5 && nz < -139.5) ||
      (nx > 142 && nx < 452 && nz > -251.5 && nz < -238.5) ||
      (nx > 446 && nx < 470 && nz > -278 && nz < -112);
    const carStuck = this.carCollides(car.x, car.z, car.y, car.yaw);
    const sub = Math.max(1, Math.ceil(Math.max(Math.abs(stepX), Math.abs(stepZ)) / 0.45));
    const sx = stepX / sub, sz = stepZ / sub;
    let hitX = false, hitZ = false;
    for (let i = 0; i < sub; i++) {
      if (Math.abs(sx) > 1e-5) {
        if (inBounds(car.x + sx, car.z) && (carStuck || !this.carCollides(car.x + sx, car.z, car.y, car.yaw))) car.x += sx;
        else { hitX = true; break; }
      }
    }
    for (let i = 0; i < sub; i++) {
      if (Math.abs(sz) > 1e-5) {
        if (inBounds(car.x, car.z + sz) && (carStuck || !this.carCollides(car.x, car.z + sz, car.y, car.yaw))) car.z += sz;
        else { hitZ = true; break; }
      }
    }
    if (hitX && hitZ) car.speed *= 0.35;
    else if (hitX || hitZ) car.speed *= 0.78; // Smooth oblique curb/wall scrape instead of harsh dead-stop!

    // Dynamic chassis suspension pitch (accel squat / brake nose-dive) & body roll in turns!
    const accelEst = dt > 0.0005 ? (car.speed - prevSpeed) / dt : 0;
    const tgtPitch = Math.max(-0.048, Math.min(0.042, (car.braking ? -0.040 : accelEst * 0.0022)));
    const tgtRoll  = Math.max(-0.058, Math.min(0.058, car.steer * Math.min(1.0, absSpd / 16.0) * (drift ? 0.058 : 0.042)));
    car.pitchTilt += (tgtPitch - car.pitchTilt) * Math.min(1, dt * 8.5);
    car.rollTilt  += (tgtRoll  - car.rollTilt)  * Math.min(1, dt * 7.5);

    const targetY = Math.max(0.0, getFloorHeight(car.x, car.z, car.y + 0.5)) + (onBridge ? 0.02 : 0.14);
    car.y += (targetY - car.y) * Math.min(1, dt * 14.0);
    this.smoothCamY += (car.y - this.smoothCamY) * Math.min(1, dt * 9.5);

    // Keep player synced to car so zone alerts, compass, missions & radiation track smoothly!
    player.x = car.x;
    player.z = car.z;
    player.footY = car.y;
    player.smoothFootY = car.y;
    player.yaw = wrapAngle(car.yaw + Math.PI);
    player.bodyYaw = player.yaw;

    // Gentle camera auto-center while driving forward unless holding Alt or actively looking with mouse
    const freeLookHeld = !!(keys['AltLeft'] || keys['AltRight']);
    const recentHoverLook = (performance.now() - lastHoverMoveMs) < 700;
    if (!freeLookHeld && absSpd > 2.0 && !dragging && !recentHoverLook) {
      this.lookYaw += (0 - this.lookYaw) * Math.min(1, dt * 3.2);
      this.lookPitch += (-0.05 - this.lookPitch) * Math.min(1, dt * 2.5);
    }
    const dChase = wrapAngle(car.yaw - this.chaseYaw);
    this.chaseYaw = wrapAngle(this.chaseYaw + dChase * Math.min(1, dt * 6.5));

    // Update live Digital Speedometer, Gear & Low-Grade Fuel HUD (#drive-hud)
    const mph = Math.round(absSpd * 2.237);
    const mphEl = document.getElementById('dh-mph');
    const gearEl = document.getElementById('dh-gear');
    const rpmBar = document.getElementById('dh-rpm-bar');
    const boostEl = document.getElementById('dh-boost-lbl');
    let gear = 'P', rpmPct = 10;
    if (car.speed < -0.4) { gear = 'R'; rpmPct = Math.min(95, 22 + (absSpd / 10.5) * 70); }
    else if (absSpd < 0.4) { gear = gas ? '1' : 'P'; rpmPct = 12; }
    else if (mph < 16) { gear = '1'; rpmPct = 25 + (mph / 16) * 70; }
    else if (mph < 32) { gear = '2'; rpmPct = 30 + ((mph - 16) / 16) * 65; }
    else if (mph < 48) { gear = '3'; rpmPct = 34 + ((mph - 32) / 16) * 62; }
    else if (mph < 64) { gear = '4'; rpmPct = 38 + ((mph - 48) / 16) * 58; }
    else { gear = '5'; rpmPct = Math.min(100, 46 + ((mph - 64) / 28) * 54); }
    if (mphEl) mphEl.textContent = String(mph);
    if (gearEl) {
      gearEl.textContent = gear;
      gearEl.style.background = gear === 'R' ? '#ff4d5a' : (car.boost ? '#00f2fe' : '#00e676');
    }
    if (rpmBar) rpmBar.style.width = `${Math.round(rpmPct)}%`;
    if (boostEl) {
      boostEl.textContent = !hasFuel ? 'NO FUEL [R]' : (drift ? 'DRIFTING' : (car.boost ? 'TURBO BOOST!' : (car.braking ? 'BRAKING' : 'DRIVE')));
      boostEl.style.color = !hasFuel ? '#ff4d5a' : (car.boost ? '#00f2fe' : (drift ? '#f5c841' : '#94a3b8'));
    }
    this.syncFuelHUD(car);
  }
};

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
  player.smoothFootY = player.footY;
  player.freeLookYaw = 0; player.freeLookPitch = 0;
  resetHeadGlance(true);
}

function setMode(mode) {
  camMode = mode;
  hoverLookActive = false;
  resetHeadGlance(false);
  if (mode !== 'fps' && document.pointerLockElement) { try { document.exitPointerLock(); } catch (_) {} }
  document.getElementById('btn-orbit').classList.toggle('active', mode === 'orbit');
  document.getElementById('btn-cutaway').classList.toggle('active', mode === 'cutaway');
  document.getElementById('btn-fps').classList.toggle('active', mode === 'fps');
  document.getElementById('mode-pill').textContent = mode === 'orbit' ? 'EXTERIOR' : mode === 'cutaway' ? 'CUTAWAY' : (player.thirdPerson ? '3RD RUST' : 'FPS WALK');
  document.getElementById('crosshair').style.display = mode === 'fps' ? 'block' : 'none';
  if (mode === 'cutaway') {
    const px = player.x, pz = player.z, py = player.footY;
    if (px >= 24 && px <= 56 && pz >= 40 && pz <= 69) {
      orbit.targetX = 40; orbit.targetY = 4.2; orbit.targetZ = 54.5; orbit.yaw = 0.54; orbit.pitch = 0.68; orbit.dist = 42;
      showToast('INTERIOR CUTAWAY: QuantInvests.com HQ 1F Trading Floor & 2F Glass Catwalk');
    } else if (px >= -46 && px <= -18 && pz >= 44 && pz <= 68) {
      orbit.targetX = -33; orbit.targetY = 3.0; orbit.targetZ = 56; orbit.yaw = 0.72; orbit.pitch = 0.68; orbit.dist = 36;
      showToast('INTERIOR CUTAWAY: Café Bellini Espresso Lounge & Back-Room Poker Parlor');
    } else if (py > 11 && px > -4 && px < 22 && pz > 80 && pz < 104) {
      orbit.targetX = 9; orbit.targetY = 15.0; orbit.targetZ = 92; orbit.yaw = 0.62; orbit.pitch = 0.68; orbit.dist = 30;
      showToast('INTERIOR CUTAWAY: 40 Broad St Apartment 4B Loft');
    } else if (px >= 74 && px <= 118 && pz >= -136 && pz <= -92) {
      orbit.targetX = 94; orbit.targetY = 4.5; orbit.targetZ = -114; orbit.yaw = -0.30; orbit.pitch = 0.68; orbit.dist = 42;
      showToast('INTERIOR CUTAWAY: Federal Reserve Bullion Vault & Fortress Compound');
    } else if (px >= -46 && px <= -18 && pz >= 76 && pz <= 102) {
      orbit.targetX = -33; orbit.targetY = 3.0; orbit.targetZ = 88; orbit.yaw = 0.72; orbit.pitch = 0.68; orbit.dist = 36;
      showToast('INTERIOR CUTAWAY: NYPD 1st Precinct Dispatch Lobby');
    } else if (px >= 58 && px <= 84 && pz >= 36 && pz <= 66) {
      orbit.targetX = 71; orbit.targetY = 3.5; orbit.targetZ = 52; orbit.yaw = 0.52; orbit.pitch = 0.68; orbit.dist = 38;
      showToast('INTERIOR CUTAWAY: FDNY Engine 10 / Ladder 10 Firehouse Bays');
    } else {
      orbit.targetX = -2; orbit.targetY = 4; orbit.targetZ = -6; orbit.yaw = 0.52; orbit.pitch = 0.68; orbit.dist = 64;
      showToast('INTERIOR CUTAWAY: Inspect NYSE 1F Floor, 2F Green Office, 1F Blue Vault & B1 Subway');
    }
  }
}

function toggleBodyView() {
  if (camMode !== 'fps') setMode('fps');
  player.thirdPerson = !player.thirdPerson;
  const btn = document.getElementById('btn-body-view');
  if (btn) {
    btn.classList.toggle('active', player.thirdPerson);
    setHotkeyText(btn, player.thirdPerson ? '3RD [V]' : '1ST [V]');
  }
  if (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar) {
    DriveSystem.syncViewTag();
    document.getElementById('mode-pill').textContent = player.thirdPerson ? '3RD CHASE' : '1ST COCKPIT';
    showToast(player.thirdPerson ? '🚗 3RD-PERSON CHASE CAMERA — Cruise Lower Manhattan & Brooklyn Bridge!' : '🚗 1ST-PERSON INTERIOR COCKPIT — Look around the cabin & watch the steering wheel turn!');
    return;
  }
  document.getElementById('mode-pill').textContent = player.thirdPerson ? '3RD RUST' : 'FPS WALK';
  showToast(player.thirdPerson ? 'RUST 3RD-PERSON BODY — Hold Left/Right-Drag (or ←/→) to turn • Cursor stays free to click any HUD tab!' : '1ST-PERSON RUST FPS — Hold Left/Right-Drag (or ←/→) to turn • Cursor stays free to click any HUD tab!');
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
    try { const p = glCanvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (_) {}
  }
}
document.addEventListener('pointerlockchange', () => {
  hoverLookActive = false;
  const locked = document.pointerLockElement === glCanvas;
  const btn = document.getElementById('btn-lock');
  if (btn) {
    btn.classList.toggle('active', locked);
    setHotkeyText(btn, locked ? 'Locked [ESC]' : 'Look [L]');
  }
  if (locked) showToast('RUST 360° MOUSE LOOK ACTIVE — Move mouse to turn, hold [Alt] Free-Look, [ESC] for cursor');
});
document.getElementById('btn-lock').onclick = () => togglePointerLock();
document.getElementById('btn-sfx').onclick = () => {
  SoundFX.enabled = !SoundFX.enabled;
  const btn = document.getElementById('btn-sfx');
  btn.textContent = SoundFX.enabled ? 'SFX: ON' : 'SFX: OFF';
  btn.classList.toggle('active', SoundFX.enabled);
  if (!SoundFX.enabled && SoundFX.ambientEnabled) SoundFX.setAmbient(false);
  if (SoundFX.enabled) SoundFX.pickup();
};
const ambBtn = document.getElementById('btn-ambient');
if (ambBtn) {
  ambBtn.onclick = () => {
    SoundFX.setAmbient(!SoundFX.ambientEnabled);
    if (typeof SaveSystem !== 'undefined') SaveSystem.save();
    showToast(SoundFX.ambientEnabled
      ? '🎧 AMBIENT CITY SOUNDSCAPE ON — Wall St traffic hum, harbor surf, B1 subway rumble & B2 sewer drips!'
      : '🔇 Ambient City Soundscape muted.');
  };
}

document.getElementById('btn-orbit').onclick = () => setMode('orbit');
document.getElementById('btn-cutaway').onclick = () => setMode('cutaway');
document.getElementById('btn-fps').onclick = () => { setMode('fps'); showToast('WALK MODE: Cursor stays steady to click any tab! Hold Left/Right-Drag (or ←/→) to turn, WASD move, Shift sprint, [L] optional 360° Lock'); };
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
function setWeatherMode(mode, silent = false) {
  activeWeather = (mode === 'rain' || mode === 'snow') ? mode : 'clear';
  const wb = document.getElementById('btn-weather');
  if (wb) {
    wb.textContent = activeWeather === 'rain' ? '🌧️ Rain' : activeWeather === 'snow' ? '❄️ Snow' : '⛅ Clear';
    wb.classList.toggle('active', activeWeather !== 'clear');
  }
  try { localStorage.setItem('wallst3d_weather_v1', activeWeather); } catch (_) {}
  if (!silent) {
    showToast(activeWeather === 'rain'
      ? '🌧️ MANHATTAN RAINSTORM: Wet-asphalt reflections boosted & cold chill active!'
      : activeWeather === 'snow'
        ? '❄️ WINTER SNOWFALL: Street/roof snow cover & freezing chill active!'
        : '⛅ CLEAR SKIES: Precipitation cleared across Lower Manhattan & Brooklyn DUMBO.');
  }
}
const weatherBtn = document.getElementById('btn-weather');
if (weatherBtn) {
  try { const savedW = localStorage.getItem('wallst3d_weather_v1'); if (savedW) setWeatherMode(savedW, true); } catch (_) {}
  weatherBtn.onclick = () => {
    const order = ['clear', 'rain', 'snow'];
    setWeatherMode(order[(order.indexOf(activeWeather) + 1) % order.length], false);
  };
}
document.getElementById('toggle-rust').onchange = e => { showRustProps = e.target.checked; };

document.querySelectorAll('.jump-btn').forEach(btn => {
  btn.onclick = () => {
    const s = SPOTS[btn.dataset.spot]; if (!s) return;
    player.x = s.x; player.footY = s.y; player.z = s.z;
    snapPlayerHeading(s.yaw, s.pitch);
    [orbit.targetX, orbit.targetY, orbit.targetZ, orbit.yaw, orbit.pitch, orbit.dist] = s.orbit;
    if (s.preset && typeof PRESETS !== 'undefined' && PRESETS[s.preset]) {
      activePreset = s.preset;
      document.querySelectorAll('[data-preset]').forEach(pBtn => pBtn.classList.toggle('active', pBtn.dataset.preset === s.preset));
    }
    if (s.weather && typeof setWeatherMode === 'function') setWeatherMode(s.weather, true);
    setMode(s.mode);
    showToast(`JUMPED TO: ${s.label.toUpperCase()}`);
  };
});


function getFloorHeight(x, z, footY) {
  let inSubwayHole = false;
  if (typeof SUBWAY_STAIR_HOLES !== 'undefined') {
    for (let h = 0; h < SUBWAY_STAIR_HOLES.length; h++) {
      const sh = SUBWAY_STAIR_HOLES[h];
      if (x >= sh.x0 && x <= sh.x1 && z >= sh.z0 && z <= sh.z1) { inSubwayHole = true; break; }
    }
  }
  let best = -999;
  for (let i=0;i<floorZones.length;i++) {
    const f = floorZones[i];
    if (f.isGround && inSubwayHole) continue; // Keep all 4 subway stairwells 100% open down to B1!
    if (x < f.minX || x > f.maxX || z < f.minZ || z > f.maxZ) continue;
    let fy = f.y0;
    if (f.axis === 'z') fy = f.y0 + ((z - f.minZ) / Math.max(0.01, f.maxZ - f.minZ)) * (f.y1 - f.y0);
    else if (f.axis === 'x') fy = f.y0 + ((x - f.minX) / Math.max(0.01, f.maxX - f.minX)) * (f.y1 - f.y0);
    if (fy <= footY + 1.35 && fy >= footY - 4.2 && fy > best) best = fy;
  }
  // Walkable Battery Park Harbor Pier & Docked Cargo Ship Deck + Gangplank!
  if (x >= -46.2 && x <= -23.8 && z >= 265 && z <= 327 && footY >= -0.2 && footY <= 3.5) {
    best = Math.max(best, 1.2);
  }
  if (typeof WorldEventSystem !== 'undefined' && WorldEventSystem.cargo && WorldEventSystem.cargo.state === 'docked') {
    // Boarding gangplank connecting Pier West Edge (X=-45.6, Y=1.2) -> Cargo Ship Main Deck (X=-48.8, Y=2.4)
    if (x >= -49.2 && x <= -45.2 && z >= 292.0 && z <= 300.0 && footY >= 0.2 && footY <= 4.0) {
      const t = Math.max(0, Math.min(1, (-45.2 - x) / 3.6));
      best = Math.max(best, 1.2 + t * 1.2);
    }
    if (x >= -61.5 && x <= -47.5 && z >= 272.0 && z <= 320.0 && footY >= 1.0 && footY <= 5.0) {
      best = Math.max(best, 2.4);
    }
  }
  return best > -900 ? best : 0.0;
}

function collidesAt(nx, nz, footY) {
  const r = 0.42, headY = footY + (1.75 - player.crouchAmt * 0.52);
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
    const onPier = Math.abs(nx + 35) < 11.5 && nz > 250 && nz < 330;
    const onCargoShip = typeof WorldEventSystem !== 'undefined' && WorldEventSystem.cargo && WorldEventSystem.cargo.state === 'docked'
      && nx >= -61.5 && nx <= -45.0 && nz >= 272.0 && nz <= 320.0;
    const onBridgeRamp =
      (nx >= 143 && nx <= 452 && nz >= -155 && nz <= -137) ||
      (nx >= 143 && nx <= 452 && nz >= -254 && nz <= -236);
    const onBrooklyn = pointInPoly(nx, nz, BROOKLYN_POLY);
    if (!onPier && !onCargoShip && !onBridgeRamp && !onBrooklyn && !pointInPoly(nx, nz, MANHATTAN_POLY)) return true;
  }
  return false;
}


function unstuckPlayer() {
  if (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar) DriveSystem.exit(true);
  // 1. Inside QuantInvests.com HQ: snap cleanly to the open center runway of the current floor
  if (player.x >= 26.5 && player.x <= 53.5 && player.z >= 42.5 && player.z <= 67.5 && player.footY >= -0.5) {
    let tx = 40.0, tz = 55.0, ty = 0.5, lbl = 'HQ 1F Center Runway';
    if (player.footY >= 12.0) { tx = 40.0; tz = 51.5; ty = 14.0; lbl = 'HQ 4F QIIQ Runway'; }
    else if (player.footY >= 7.5) { tx = 40.0; tz = 56.0; ty = 9.0; lbl = 'HQ 3F Linux Runway'; }
    else if (player.footY >= 3.2) { tx = 40.0; tz = 45.0; ty = 4.65; lbl = 'HQ 2F Glass Catwalk'; }
    player.x = tx; player.z = tz; player.footY = ty; player.smoothFootY = ty;
    player.vx = 0; player.vz = 0; player.vy = 0; player.onGround = true;
    showToast(`🧭 UNSTUCK — Moved cleanly to ${lbl} (press [Backspace] anytime if wedged)`);
    return;
  }
  // 2. Anywhere else in Manhattan: spiral search for the nearest clear walkable spot
  for (let rad = 0.8; rad <= 6.4; rad += 0.8) {
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const nx = player.x + Math.cos(a) * rad;
      const nz = player.z + Math.sin(a) * rad;
      const ny = getFloorHeight(nx, nz, player.footY);
      if (Math.abs(ny - player.footY) <= 1.5 && !collidesAt(nx, nz, ny)) {
        player.x = nx; player.z = nz; player.footY = ny; player.smoothFootY = ny;
        player.vx = 0; player.vz = 0; player.vy = 0; player.onGround = true;
        showToast('🧭 UNSTUCK — Nudged to nearest open walkway!');
        return;
      }
    }
  }
  // 3. Fallback: Broad & Wall St Plaza
  player.x = 0; player.z = 29; player.footY = 0.24; player.smoothFootY = 0.24;
  player.vx = 0; player.vz = 0; player.vy = 0; player.onGround = true;
  showToast('🧭 UNSTUCK — Returned safely to Broad & Wall St Plaza!');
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

function useSewerAccess(acc, goingDown) {
  if (!acc) return;
  if (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar) DriveSystem.exit(true);
  if (typeof SoundFX !== 'undefined' && SoundFX.sewerHatch) SoundFX.sewerHatch();
  const dst = goingDown ? acc.below : (acc.aboveSpawn || acc.above);
  const fade = document.getElementById('travel-fade');
  document.getElementById('travel-title').textContent = goingDown
    ? 'B2 LOWER MANHATTAN SEWER SYSTEM'
    : `SURFACING • ${acc.short}`;
  document.getElementById('travel-sub').textContent = goingDown
    ? `DESCENDING VIA ${acc.name.toUpperCase()} (Y = -10.0M)`
    : `EMERGING AT ${acc.name.toUpperCase()}`;
  fade.classList.add('show');
  setTimeout(() => {
    player.x = dst.x; player.footY = dst.y; player.z = dst.z;
    player.vy = 0;
    snapPlayerHeading(dst.yaw || 0, goingDown ? -0.04 : 0.04);
    setMode('fps');
  }, 210);
  setTimeout(() => fade.classList.remove('show'), 520);
}

// Helper to apply mouse look delta cleanly (supports both normal 360° turn & Rust Alt Free-Look!)
function applyFPSLookDelta(dx, dy, sens) {
  if (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar) {
    const maxY = player.thirdPerson ? Math.PI : 1.58;
    DriveSystem.lookYaw = Math.max(-maxY, Math.min(maxY, DriveSystem.lookYaw - dx * sens));
    DriveSystem.lookPitch = Math.max(-0.52, Math.min(0.48, DriveSystem.lookPitch - dy * sens));
    return;
  }
  const freeLook = !!(keys['AltLeft'] || keys['AltRight']);
  if (freeLook) {
    player.freeLookYaw = Math.max(-RUST_MOVE.freeLookMax, Math.min(RUST_MOVE.freeLookMax, player.freeLookYaw - dx * sens));
    player.freeLookPitch = Math.max(-0.85, Math.min(0.85, player.freeLookPitch - dy * sens));
    return;
  }
  player.yaw = wrapAngle(player.yaw - dx * sens);
  player.pitch = Math.max(-1.22, Math.min(1.15, player.pitch - dy * sens));
  player.turnLeadYaw = Math.max(-HEAD_GLANCE.turnLeadMax, Math.min(HEAD_GLANCE.turnLeadMax, player.turnLeadYaw - dx * sens * 0.45));
}

function applyFPSYawRate(dyaw) {
  if (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar) {
    const maxY = player.thirdPerson ? Math.PI : 1.58;
    DriveSystem.lookYaw = Math.max(-maxY, Math.min(maxY, DriveSystem.lookYaw + dyaw));
    return;
  }
  const freeLook = !!(keys['AltLeft'] || keys['AltRight']);
  if (freeLook) {
    player.freeLookYaw = Math.max(-RUST_MOVE.freeLookMax, Math.min(RUST_MOVE.freeLookMax, player.freeLookYaw + dyaw));
    return;
  }
  player.yaw = wrapAngle(player.yaw + dyaw);
}

glCanvas.addEventListener('contextmenu', e => e.preventDefault());
glCanvas.addEventListener('mousedown', e => {
  if (isModalOpen()) return;
  if (document.activeElement && document.activeElement !== document.body && document.activeElement.blur) {
    try { document.activeElement.blur(); } catch (_) {}
  }
  try { window.focus(); } catch (_) {}
  dragging = true; dragBtn = e.button; lastMX = e.clientX; lastMY = e.clientY; dragMoved = 0;
  hoverLookActive = false; hoverLastMX = e.clientX; hoverLastMY = e.clientY;
  if (camMode === 'fps' && document.pointerLockElement !== glCanvas) {
    // Seamlessly absorb any subtle unlocked glance into yaw so dragging NEVER rubber-bands!
    player.yaw = wrapAngle(player.yaw + player.glanceYaw);
    player.pitch = Math.max(-1.42, Math.min(1.32, player.pitch + player.glancePitch));
    resetHeadGlance(true);
  }
});
window.addEventListener('mouseup', () => {
  // Click directly on a hovered 3D Personal AI Hardware part inside HQ to open its Tier Lab!
  if (dragging && dragMoved < 6 && camMode === 'fps' && !isModalOpen() && typeof QuantHQSystem !== 'undefined' && QuantHQSystem.inspectedPart) {
    if ((dragBtn === 0 && document.pointerLockElement === glCanvas) || dragBtn === 2) {
      if (QuantHQSystem.inspectedPart.facility) {
        if (typeof doInteract === 'function') doInteract();
      } else {
        QuantHQSystem.tab = 'hw';
        if (QuantHQSystem.inspectedPart.part) QuantHQSystem.hwTierFilter = QuantHQSystem.inspectedPart.part.tier;
        if (typeof toggleHQModal === 'function') toggleHQModal(true);
      }
      dragging = false;
      return;
    }
  }
  // Step 108: Left-click while pointer-locked in Walk [FPS] fires / uses your equipped Tactical Belt item ([2] EMP, [3] Medkit, [4] Water, [5] Signal, [6] Rod)!
  if (dragging && dragBtn === 0 && dragMoved < 6 && camMode === 'fps' && !isModalOpen() && document.pointerLockElement === glCanvas && (player.equippedSlot || 1) !== 1 && typeof useEquippedBeltItem === 'function') {
    useEquippedBeltItem();
    dragging = false;
    return;
  }
  // Quick left-click on the 3D viewport in Walk [FPS] automatically engages Rust 360° Mouse Look!
  if (dragging && dragBtn === 0 && dragMoved < 6 && camMode === 'fps' && RUST_MOVE.clickToLock && !isModalOpen() && document.pointerLockElement !== glCanvas && glCanvas.requestPointerLock) {
    try { const p = glCanvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (_) {}
  }
  dragging = false;
});
glCanvas.addEventListener('mouseleave', () => { hoverLookActive = false; resetHeadGlance(false); });
document.addEventListener('mouseleave', () => { dragging = false; hoverLookActive = false; resetHeadGlance(false); });
window.addEventListener('blur', () => { dragging = false; hoverLookActive = false; resetHeadGlance(false); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { dragging = false; hoverLookActive = false; } });
window.addEventListener('mousemove', e => {
  if (isModalOpen()) { dragging = false; hoverLookActive = false; resetHeadGlance(false); return; }
  if (camMode === 'fps' && document.pointerLockElement === glCanvas) {
    hoverLookActive = false;
    const dx = Math.max(-120, Math.min(120, e.movementX || 0));
    const dy = Math.max(-120, Math.min(120, e.movementY || 0));
    resetHeadGlance(true);
    applyFPSLookDelta(dx, dy, RUST_MOVE.mouseSensLock);
    return;
  }
  if (dragging && e.buttons === 0) { dragging = false; return; }
  if (!dragging) {
    if (camMode === 'fps' && RUST_MOVE.freeMouseTurn) {
      // Turn freely by moving the mouse over the 3D canvas (no button press needed!).
      // Stops automatically when moving onto HUD panels or dragging a floating UI element.
      if (e.target === glCanvas && e.buttons === 0) {
        if (!hoverLookActive) {
          hoverLookActive = true;
          hoverLastMX = e.clientX;
          hoverLastMY = e.clientY;
          return;
        }
        const dx = Math.max(-120, Math.min(120, e.clientX - hoverLastMX));
        const dy = Math.max(-120, Math.min(120, e.clientY - hoverLastMY));
        hoverLastMX = e.clientX;
        hoverLastMY = e.clientY;
        lastHoverMoveMs = performance.now();
        resetHeadGlance(true);
        applyFPSLookDelta(dx, dy, RUST_MOVE.mouseSensFree);
      } else {
        hoverLookActive = false;
      }
      return;
    }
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
  hoverLastMX = e.clientX; hoverLastMY = e.clientY;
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
  if (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar) DriveSystem.exit(true);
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
  const glanceActive = (camMode === 'fps' && !isModalOpen() && HEAD_GLANCE.enabled && !RUST_MOVE.freeMouseTurn && !locked && !dragging);
  const tgtGY = glanceActive ? player.targetGlanceYaw : 0;
  const tgtGP = glanceActive ? player.targetGlancePitch : 0;
  const gk = Math.min(1, dt * HEAD_GLANCE.smooth);
  const prevGY = player.glanceYaw, prevGP = player.glancePitch;
  player.glanceYaw += (tgtGY - player.glanceYaw) * gk;
  player.glancePitch += (tgtGP - player.glancePitch) * gk;
  player.turnLeadYaw *= Math.max(0, 1 - dt * HEAD_GLANCE.turnLeadDecay);

  // Smooth continuous edge-turn when hovering near the viewport's left/right edges without Pointer Lock
  if (hoverLookActive && !locked && !dragging && camMode === 'fps' && !isModalOpen() && RUST_MOVE.freeMouseTurn && RUST_MOVE.edgeTurnSpeed > 0) {
    const margin = RUST_MOVE.edgeTurnMargin || 42;
    const vw = window.innerWidth || 1;
    if (hoverLastMX <= margin) {
      const strength = Math.min(1, (margin - hoverLastMX) / margin);
      applyFPSYawRate(strength * RUST_MOVE.edgeTurnSpeed * dt);
      lastHoverMoveMs = performance.now();
    } else if (hoverLastMX >= vw - margin) {
      const strength = Math.min(1, (hoverLastMX - (vw - margin)) / margin);
      applyFPSYawRate(-strength * RUST_MOVE.edgeTurnSpeed * dt);
      lastHoverMoveMs = performance.now();
    }
  }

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

  // If currently driving a NYC vehicle, run arcade-sim driving physics instead of on-foot movement!
  if (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar) {
    DriveSystem.update(dt);
    return;
  }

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
  const currentlyStuck = collidesAt(player.x, player.z, player.footY);
  const sub = Math.max(1, Math.ceil(Math.max(Math.abs(stepX), Math.abs(stepZ)) / 0.32));
  const sx = stepX / sub, sz = stepZ / sub;
  for (let i = 0; i < sub; i++) {
    if (Math.abs(sx) > 1e-5) {
      if (currentlyStuck || !collidesAt(player.x + sx, player.z, player.footY)) {
        player.x += sx;
      } else {
        // Gentle doorway corner-slide nudge so shoulders glide smoothly past doorframes!
        let nudged = false;
        for (const nzOff of [0.22, -0.22]) {
          if (!collidesAt(player.x + sx, player.z + nzOff, player.footY)) {
            player.x += sx * 0.65;
            player.z += Math.sign(nzOff) * Math.min(Math.abs(nzOff), Math.abs(sx) * 0.75);
            nudged = true;
            break;
          }
        }
        if (!nudged) { player.vx = 0; break; }
      }
    }
  }
  for (let i = 0; i < sub; i++) {
    if (Math.abs(sz) > 1e-5) {
      if (currentlyStuck || !collidesAt(player.x, player.z + sz, player.footY)) {
        player.z += sz;
      } else {
        let nudged = false;
        for (const nxOff of [0.22, -0.22]) {
          if (!collidesAt(player.x + nxOff, player.z + sz, player.footY)) {
            player.z += sz * 0.65;
            player.x += Math.sign(nxOff) * Math.min(Math.abs(nxOff), Math.abs(sz) * 0.75);
            nudged = true;
            break;
          }
        }
        if (!nudged) { player.vz = 0; break; }
      }
    }
  }

  // 5. Gravity, Crisp Coyote-Time + Buffered Jump & Silky Stair/Curb Vertical Smoothing
  const groundY = getFloorHeight(player.x, player.z, player.footY);
  const wasAir = !player.onGround;
  if (player.onGround) player.coyoteTimer = 0.12;
  else player.coyoteTimer = Math.max(0, (player.coyoteTimer || 0) - dt);

  if (keys['Space']) player.jumpBufTimer = 0.12;
  else player.jumpBufTimer = Math.max(0, (player.jumpBufTimer || 0) - dt);

  if (player.jumpBufTimer > 0 && player.coyoteTimer > 0) {
    player.vy = RUST_MOVE.jumpVel * (player.crouchAmt > 0.5 ? 0.84 : 1.0);
    player.onGround = false;
    player.coyoteTimer = 0;
    player.jumpBufTimer = 0;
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
  } else if (player.onGround && player.footY - groundY > 0.48) {
    // Stepped off a high ledge — enter freefall cleanly (coyoteTimer still gives 120ms grace jump!)
    player.onGround = false;
  }
  player.landDip *= Math.max(0, 1 - dt * 10.5);

  // Smooth visual foot height on stairs & 0.24m sidewalk curbs (instant tracking in mid-air or big teleports!)
  if (!Number.isFinite(player.smoothFootY) || Math.abs(player.footY - player.smoothFootY) > 2.2 || !player.onGround) {
    player.smoothFootY = player.footY;
  } else {
    player.smoothFootY += (player.footY - player.smoothFootY) * Math.min(1, dt * 16.5);
  }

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
      if (player.crouchAmt < 0.65) {
        if (player.footY < -10.12 && SoundFX.sewerSplash) SoundFX.sewerSplash();
        else SoundFX.step(player.footY < -2.5 && player.footY >= -7.2, player.footY < -7.2);
      }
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

  if (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar) {
    const car = DriveSystem.activeCar;
    const ca = Math.cos(car.yaw), sa = Math.sin(car.yaw);
    const isBoatOrAir = (car.category === 'water' || car.category === 'air');
    if (player.thirdPerson) {
      // Smooth spring-damped 3rd-Person Chase Camera trailing behind vehicle / boat / helicopter
      const chaseViewYaw = wrapAngle(DriveSystem.chaseYaw + Math.PI + DriveSystem.lookYaw);
      const chasePitch = Math.max(-0.58, Math.min(0.45, (car.category === 'air' ? -0.22 : -0.18) + DriveSystem.lookPitch));
      const cp = Math.cos(chasePitch), sp = Math.sin(chasePitch);
      const fx = -Math.sin(chaseViewYaw) * cp, fy = sp, fz = -Math.cos(chaseViewYaw) * cp;
      let targetDist = isBoatOrAir ? 9.4 : 6.6;
      if (car.category === 'land') {
        for (let st = 1.2; st <= targetDist; st += 0.45) {
          if (collidesAt(car.x - fx * st, car.z - fz * st, car.y + 1.4)) { targetDist = Math.max(2.2, st - 0.5); break; }
        }
      }
      if (!Number.isFinite(DriveSystem.smoothCamDist)) DriveSystem.smoothCamDist = targetDist;
      const dRate = targetDist < DriveSystem.smoothCamDist ? 0.36 : 0.12;
      DriveSystem.smoothCamDist += (targetDist - DriveSystem.smoothCamDist) * dRate;
      const camDist = DriveSystem.smoothCamDist;
      const baseY = car.category === 'land' && Number.isFinite(DriveSystem.smoothCamY) ? DriveSystem.smoothCamY : car.y;
      const elev = car.category === 'air' ? 3.1 : (car.category === 'water' ? 2.9 : 2.45);
      const camPos = [car.x - fx * camDist, Math.max(baseY + 1.2, baseY + elev - fy * camDist * 0.55), car.z - fz * camDist];
      const camTgt = [car.x + fx * 10.0, baseY + (isBoatOrAir ? 1.55 : 1.25) + fy * 4.0, car.z + fz * 10.0];
      return { camPos, camTgt, activeYaw: chaseViewYaw, viewPitch: chasePitch };
    }
    // 1st-Person Cockpit Camera (centered helm/pilot seat for RHIB & Minicopter; US left seat for NYC cars!)
    const lxSeat = isBoatOrAir ? 0.0 : 0.42;
    const lzSeat = car.category === 'water' ? -0.55 : (car.category === 'air' ? -0.28 : -0.16);
    const seatX = car.x + lxSeat * ca + lzSeat * sa;
    const seatZ = car.z - lxSeat * sa + lzSeat * ca;
    const seatBaseY = car.category === 'land' && Number.isFinite(DriveSystem.smoothCamY) ? DriveSystem.smoothCamY : car.y;
    const seatY = seatBaseY + (car.seatH || 1.18) + Math.sin(performance.now() * 0.018) * Math.min(0.010, Math.abs(car.speed) * 0.0005);
    const cockYaw = wrapAngle(car.yaw + Math.PI + DriveSystem.lookYaw + player.glanceYaw * 0.5);
    const cockPitch = Math.max(-0.55, Math.min(0.50, DriveSystem.lookPitch + player.glancePitch * 0.5));
    const cp = Math.cos(cockPitch), sp = Math.sin(cockPitch);
    const fx = -Math.sin(cockYaw) * cp, fy = sp, fz = -Math.cos(cockYaw) * cp;
    return { camPos: [seatX, seatY, seatZ], camTgt: [seatX + fx * 10, seatY + fy * 10, seatZ + fz * 10], activeYaw: cockYaw, viewPitch: cockPitch };
  }

  const baseEyeH = 1.82 - player.crouchAmt * 0.62 - player.landDip;
  const visualFootY = Number.isFinite(player.smoothFootY) ? player.smoothFootY : player.footY;
  const eyeY = visualFootY + baseEyeH + Math.sin(player.bobPhase) * player.bobAmt;
  const viewYaw = wrapAngle(player.yaw + player.freeLookYaw + player.glanceYaw);
  const viewPitch = Math.max(-1.42, Math.min(1.32, player.pitch + player.freeLookPitch + player.glancePitch));
  const vcp = Math.cos(viewPitch), vsp = Math.sin(viewPitch);
  const vFwdX = -Math.sin(viewYaw) * vcp, vFwdY = vsp, vFwdZ = -Math.cos(viewYaw) * vcp;

  if (player.thirdPerson) {
    // Authentic Rust Over-the-Shoulder 3rd-Person Camera with spring-damped collision arm!
    const rgtX = Math.cos(viewYaw), rgtZ = -Math.sin(viewYaw);
    let targetDist = 3.75;
    for (let step = 0.55; step <= 3.75; step += 0.30) {
      const tx = player.x - vFwdX * step + rgtX * 0.52;
      const tz = player.z - vFwdZ * step + rgtZ * 0.52;
      if (collidesAt(tx, tz, visualFootY + 0.6)) { targetDist = Math.max(0.85, step - 0.42); break; }
    }
    if (!Number.isFinite(player.smoothCamDist)) player.smoothCamDist = targetDist;
    player.smoothCamDist += (targetDist - player.smoothCamDist) * (targetDist < player.smoothCamDist ? 0.38 : 0.14);
    const camDist = player.smoothCamDist;
    const camPos = [
      player.x - vFwdX * camDist + rgtX * 0.52,
      Math.max(visualFootY + 0.55, eyeY + 0.36 - vFwdY * camDist * 0.72),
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
