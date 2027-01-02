// ============================================================================
// STORY, PROGRESSION, MONUMENT PUZZLES & QUANTINVESTS HQ ENDGAME (js/story.js)
// - MonumentSystem: Fuse Breaker (120s), Green -> Blue -> Red Keycards,
//   16F Timed Chinook Hack Crate (15s), Fed Vault & Recyclers
// - RoadmapSystem: 6 Evolution Ranks (Street Intern -> Quant Partner) +
//   10 Lesson-Linked Finance Tasks & Interactive License Checks
// - QuantHQSystem: Brick-and-Mortar QuantInvests.com HQ -> 6 Interior Builds
//   (Offices, PCs, Fiber, Servers, GPU Cluster, AI Core) + 4 M&A Deals
//   evolving HQ Tiers 1->4 + Autonomous AI Investing Engine
// - NPCSystem: Patrolling Hazmat Scientists, Safe-Zone Turret, EMP [F], Heal [H]
// ============================================================================

// =========================================================================
// 7. MONUMENT SYSTEM STATE MACHINE (FUSE, KEYCARDS, DOORS, ELEVATOR, HACK CRATE)
// =========================================================================
const MonumentSystem = {
  powerTimer: 0,       // > 0 means NYSE Fuse Power Grid is active (120s max)
  greenOpen: false,    // 2F Mezzanine Security Office
  greenSlide: 0,
  blueOpen: false,     // 1F Gold Vault
  blueSlide: 0,
  fedCracked: false,   // Federal Reserve Red Vault
  fedSlide: 0,
  hackState: 'locked', // 'locked' | 'hacking' | 'ready' | 'looted'
  hackTimer: 15.0,
  bellCount: 0,
  bellAnimTimer: 0,
  bellRewardCooldown: 0,
  fountainWishTimer: 0,
  fountainWishCooldown: 0,

  inv: { fuses: 0, heavyFuses: 1, green: false, blue: false, red: false, tech: 0, gpu: 0, fiber: 0, cargo: 0, signals: 1, lgf: 150 },

  reset() {
    this.powerTimer = 0;
    this.greenOpen = false; this.greenSlide = 0;
    this.blueOpen = false;  this.blueSlide = 0;
    this.fedCracked = false; this.fedSlide = 0;
    this.hackState = 'locked'; this.hackTimer = 15.0;
    this.bellAnimTimer = 0; this.bellRewardCooldown = 0;
    this.fountainWishTimer = 0; this.fountainWishCooldown = 0;
    this.inv = { fuses: 0, heavyFuses: 1, green: false, blue: false, red: false, tech: 0, gpu: 0, fiber: 0, cargo: 0, signals: 1, lgf: 150 };
    pickups.forEach(p => p.taken = false);
    lootCrates.forEach(c => c.looted = false);
    if (typeof NPCSystem !== 'undefined') NPCSystem.reset();
    this.syncUI();
    if (typeof RoadmapSystem !== 'undefined') RoadmapSystem.syncUI();
    if (typeof SaveSystem !== 'undefined') SaveSystem.save();
    showToast('MONUMENT SYSTEM RESET — All puzzles, keycards, fuses, crates & Scientists respawned!');
  },

  syncUI() {
    const setSlot = (id, text, cls) => {
      const el = document.getElementById(id);
      el.textContent = text;
      el.className = 'inv-slot' + (cls ? ' ' + cls : '');
    };
    setSlot('slot-fuse',  `Fuse: ${this.inv.fuses}`, this.inv.fuses > 0 ? 'fuse' : '');
    setSlot('slot-green', this.inv.green ? 'Green: Held' : 'Green Card', this.inv.green ? 'green' : '');
    setSlot('slot-blue',  this.inv.blue  ? 'Blue: Held'  : 'Blue Card',  this.inv.blue  ? 'blue'  : '');
    setSlot('slot-red',   this.inv.red   ? 'Red: Held'   : 'Red Card',   this.inv.red   ? 'red'   : '');
    setSlot('slot-comp',  `Tech: ${this.inv.tech}`, this.inv.tech > 0 ? 'comp' : '');
    setSlot('slot-gpu',   `GPU: ${this.inv.gpu}`, this.inv.gpu > 0 ? 'gpu' : '');
    setSlot('slot-fiber', `Fiber: ${this.inv.fiber}`, this.inv.fiber > 0 ? 'fiber' : '');
    const sigCnt = Number.isFinite(this.inv.signals) ? this.inv.signals : 0;
    const sigSlot = document.getElementById('slot-signal');
    if (sigSlot) { sigSlot.textContent = `Signal: ${sigCnt}`; sigSlot.className = 'inv-slot' + (sigCnt > 0 ? ' signal' : ''); }
    const lgfCnt = Number.isFinite(this.inv.lgf) ? this.inv.lgf : 0;
    const lgfSlot = document.getElementById('slot-lgf');
    if (lgfSlot) { lgfSlot.textContent = `LGF: ${lgfCnt}`; lgfSlot.className = 'inv-slot' + (lgfCnt > 0 ? ' lgf' : ''); }
    const flareBtn = document.getElementById('btn-we-flare');
    if (flareBtn) setHotkeyText(flareBtn, `🟣 Signal (${sigCnt}) [X]`);

    const s1 = this.powerTimer > 0 || this.greenOpen || this.blueOpen;
    const s2 = this.greenOpen;
    const s3 = this.blueOpen;
    const s4 = this.hackState === 'looted';
    const s5 = this.fedCracked;
    document.getElementById('st-fuse').classList.toggle('done', s1);
    document.getElementById('st-green').classList.toggle('done', s2);
    document.getElementById('st-blue').classList.toggle('done', s3);
    document.getElementById('st-roof').classList.toggle('done', s4);
    document.getElementById('st-fed').classList.toggle('done', s5);
    const doneCount = [s1,s2,s3,s4,s5].filter(Boolean).length;
    document.getElementById('prog-pct').textContent = `${doneCount}/5`;
  }
};


// Shared guard so items sealed inside locked vaults never trigger [E] or bleed badges through walls!
function isInsideLockedVault(x, y, z) {
  const ms = MonumentSystem;
  if (!ms.blueOpen && x >= 4.2 && x <= 24.0 && z >= -24.0 && z <= -11.1 && y >= -0.5 && y <= 5.5) return true;
  if (!ms.greenOpen && x >= -28.0 && x <= -18.1 && z >= -24.0 && z <= -14.0 && y >= 5.5 && y <= 11.5) return true;
  if (!ms.fedCracked && x >= 72.0 && x <= 116.0 && z >= -136.0 && z <= -105.7 && y >= -0.5 && y <= 12.0) return true;
  return false;
}

// =========================================================================
// 9. UNIFIED CROSSHAIR-AWARE MONUMENT INTERACTION RESOLVER ([E] KEY)
// Collects all valid same-floor in-range targets and picks the best match
// by distance + crosshair facing direction (never hijacked behind your back!)
// =========================================================================
function getInteractable() {
  if (camMode !== 'fps' || mapOpen) return null;
  if (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar) {
    return { type: 'exit-car', label: `EXIT ${DriveSystem.activeCar.name.toUpperCase()}` };
  }
  const px = player.x, py = player.footY, pz = player.z;
  const lookX = -Math.sin(player.yaw), lookZ = -Math.cos(player.yaw);
  const ms = MonumentSystem;

  // Immediate direct crosshair raycast on HQ Personal AI Hardware always wins
  const inspHit = (typeof QuantHQSystem !== 'undefined') ? QuantHQSystem.inspectedPart : null;
  if (inspHit && inspHit.part) {
    return { type: 'hw-lab-tier', tier: inspHit.part.tier, part: inspHit.part, label: `INSPECT / UPGRADE ${inspHit.part.name.toUpperCase()} (TIER ${inspHit.part.tier} LAB)` };
  }

  let best = null, bestScore = Infinity;
  const consider = (tx, tz, prio, obj) => {
    const dx = tx - px, dz = tz - pz;
    const dist = Math.hypot(dx, dz);
    const dot = dist > 0.08 ? ((dx * lookX + dz * lookZ) / dist) : 1.0;
    const score = dist - dot * 1.45 - prio;
    if (score < bestScore) { bestScore = score; best = obj; }
  };

  // 0. Drivable NYC Land, Water & Air Vehicles (Cars, Harbor RHIB Speedboat & Rooftop/Harbor Minicopters!)
  if (typeof DRIVABLE_CARS !== 'undefined') {
    for (const car of DRIVABLE_CARS) {
      const isSpecial = (car.category === 'water' || car.category === 'air');
      const rDist = isSpecial ? 6.2 : 3.8;
      const yDist = isSpecial ? 3.8 : 2.2;
      if (Math.hypot(px - car.x, pz - car.z) < rDist && Math.abs(py - car.y) < yDist) {
        const verb = car.category === 'water' ? 'BOARD' : (car.category === 'air' ? 'FLY' : 'DRIVE');
        const tag = car.category === 'water' ? 'HUDSON & EAST RIVER' : (car.category === 'air' ? 'SPACE CLIMB • CTRL LAND' : 'COCKPIT & CHASE VIEW');
        consider(car.x, car.z, isSpecial ? 0.25 : -0.15, { type: 'enter-car', car, label: `${verb} ${car.name.toUpperCase()} (${tag})` });
      }
    }
  }

  // 1. Collectible Pickups (Fuses & Keycards — never reachable through closed vault walls!)
  for (const pk of pickups) {
    if (pk.taken) continue;
    if (isInsideLockedVault(pk.x, pk.y, pk.z)) continue;
    if (Math.hypot(px - pk.x, pz - pk.z) < 3.0 && Math.abs(py - (pk.y - 1.0)) < 2.2) {
      consider(pk.x, pk.z, 0.75, { type: 'pickup', pk, label: `PICK UP ${pk.label}` });
    }
  }

  // 2. B1 Subway Electric Fuse Breaker Box (X=-3.6, Z=-17.3, Y=-5.8 ONLY — never triggers from B2 Sewer!)
  if (Math.hypot(px - (-3.6), pz - (-16.6)) < 3.2 && py < -3.0 && py > -7.5) {
    consider(-3.6, -17.3, 0.65, {
      type: 'breaker',
      label: ms.powerTimer > 0
        ? `EXTEND NYSE POWER (${Math.ceil(ms.powerTimer)}s LEFT)`
        : (ms.inv.fuses > 0 ? 'INSERT FUSE → POWER NYSE GRID (300s)' : 'BREAKER BOX (NEED ELECTRIC FUSE FROM BENCH/BULL)')
    });
  }

  // 3. 2F Mezzanine Green Keycard Reader (X=-17.4, Z=-16.4, Y=7.2)
  if (!ms.greenOpen && Math.hypot(px - (-17.2), pz - (-16.8)) < 3.2 && Math.abs(py - 7.2) < 1.8) {
    consider(-17.4, -16.4, 0.65, {
      type: 'green-door',
      label: ms.powerTimer <= 0 ? 'GREEN READER UNPOWERED (INSERT FUSE IN B1 SUBWAY)' : (ms.inv.green ? 'SWIPE GREEN KEYCARD → UNLOCK 2F OFFICE' : 'NEED GREEN KEYCARD (11 WALL LOBBY DESK)')
    });
  }

  // 4. 1F Gold Vault Blue Keycard Reader (X=10.6, Z=-10.3, Y=1.2)
  if (!ms.blueOpen && Math.hypot(px - 11.2, pz - (-9.8)) < 3.2 && Math.abs(py - 1.2) < 1.8) {
    consider(10.6, -10.3, 0.65, {
      type: 'blue-door',
      label: ms.powerTimer <= 0 ? 'BLUE READER UNPOWERED (INSERT FUSE IN B1 SUBWAY)' : (ms.inv.blue ? 'SWIPE BLUE KEYCARD → UNLOCK GOLD VAULT' : 'NEED BLUE KEYCARD (INSIDE 2F GREEN OFFICE)')
    });
  }

  // 5. 11 Wall St Service Elevator (1F Lobby <-> 16F Roof Terrace!)
  if (Math.hypot(px - 6.2, pz - 9.8) < 3.2 && Math.abs(py - 1.2) < 1.8) {
    consider(6.2, 9.8, 0.45, { type: 'elev-up', label: ms.powerTimer > 0 ? 'RIDE ELEVATOR UP → 16F ROOF TERRACE' : 'ELEVATOR UNPOWERED (INSERT FUSE IN B1 SUBWAY)' });
  }
  if (Math.hypot(px - 7.5, pz - 6.8) < 3.2 && py > 58.0) {
    consider(7.5, 6.8, 0.45, { type: 'elev-down', label: 'RIDE ELEVATOR DOWN → 1F 11 WALL LOBBY' });
  }

  // 6. 16F Roof Timed Hackable Locked Crate (Chinook Crate!)
  if (ms.hackState !== 'looted' && Math.hypot(px - 14.0, pz - 8.5) < 3.5 && py > 58.0) {
    const lbl = ms.hackState === 'locked'
      ? (ms.inv.red ? 'SWIPE RED CARD → START 15s CRATE HACK' : 'LOCKED CHINOOK CRATE (NEED RED KEYCARD FROM VAULT)')
      : (ms.hackState === 'hacking' ? `HACKING IN PROGRESS... (${Math.ceil(ms.hackTimer)}s)` : 'CLAIM HACKED CHINOOK CRATE (+250 SCRAP + 4 TECH)');
    consider(14.0, 8.5, 0.70, { type: 'hack-crate', label: lbl });
  }

  // 7. Federal Reserve Red Keycard Vault Hatch (X=94, Z=-104, Y=0)
  if (!ms.fedCracked && Math.hypot(px - 94.0, pz - (-104.0)) < 4.5 && Math.abs(py) < 2.0) {
    consider(94.0, -104.0, 0.65, { type: 'fed-vault', label: ms.inv.red ? 'SWIPE RED KEYCARD → CRACK FED GOLD RESERVE (+300 SCRAP)' : 'FED RESERVE VAULT (NEED RED KEYCARD FROM NYSE)' });
  }

  // 8. Recyclers (B1 Subway X=-23.5, Z=-13.5 OR Trinity Safe Zone X=-96, Z=24)
  if (Math.hypot(px - (-23.5), pz - (-13.5)) < 3.4 && py < -3.0 && py > -7.5) {
    consider(-23.5, -13.5, 0.40, { type: 'recycler', label: ms.inv.tech > 0 ? `RECYCLE ${ms.inv.tech} TECH TRASH → +${ms.inv.tech * 40} SCRAP` : 'RECYCLER (LOOT CRATES FOR TECH TRASH FIRST)' });
  }
  if (Math.hypot(px - (-96.0), pz - 24.0) < 3.8 && Math.abs(py) < 2.0) {
    consider(-96.0, 24.0, 0.40, { type: 'recycler', label: ms.inv.tech > 0 ? `RECYCLE ${ms.inv.tech} TECH TRASH → +${ms.inv.tech * 40} SCRAP` : 'RECYCLER (LOOT CRATES FOR TECH TRASH FIRST)' });
  }

  // 9. Opening Bell (2F)
  if (Math.hypot(px - (-11.5), pz - (-15.4)) < 3.6 && Math.abs(py - 7.2) < 1.8) {
    consider(-11.5, -15.4, 0.55, { type: 'bell', label: ms.bellAnimTimer > 0.4 ? 'RING THE NYSE OPENING BELL AGAIN!' : 'RING THE NYSE OPENING BELL' });
  }

  // 9B. Step 95: Central Park Bethesda Fountain Wishing-Coin Toss (X=-36, Z=-526, Y=0.42)
  if (Math.hypot(px - (-36.0), pz - (-526.0)) < 10.8 && py >= -0.2 && py < 3.0) {
    consider(-36.0, -526.0, 0.55, { type: 'bethesda-fountain', label: 'TOSS LUCKY COIN INTO BETHESDA FOUNTAIN (SERENITY HEAL)' });
  }

  // 10. QuantInvests.com HQ Architect, Hardware Workbench & Pipeline Wall
  if (Math.hypot(px - 40.0, pz - 48.5) < 3.6 && Math.abs(py - 0.5) < 2.0) {
    consider(40.0, 48.5, 0.45, { type: 'qi-hq', label: 'OPEN QUANTINVESTS.COM HQ BUILDER & M&A TERMINAL [B]' });
  }
  if (Math.hypot(px - 46.2, pz - 47.0) < 3.4 && Math.abs(py - 0.5) < 2.0) {
    const hs = typeof QuantHQSystem !== 'undefined' ? QuantHQSystem.getHardwareStats() : { installedCount: 0, totalCount: 18 };
    consider(46.2, 47.0, 0.50, { type: 'hw-lab', label: `OPEN PERSONAL AI HARDWARE WORKBENCH (${hs.installedCount}/${hs.totalCount} PARTS)` });
  }
  if (Math.hypot(px - 50.2, pz - 63.6) < 3.6 && Math.abs(py - 0.5) < 2.0 && typeof QuantHQSystem !== 'undefined' && Object.keys(QuantHQSystem.hw || {}).some(k => QuantHQSystem.hw[k])) {
    const hs = QuantHQSystem.getHardwareStats();
    consider(50.2, 63.6, 0.45, { type: 'hw-lab-tier', tier: 3, label: `OPEN 42U RACK & DATACENTER HARDWARE LAB (${hs.installedCount}/${hs.totalCount} PARTS)` });
  }
  if (Math.hypot(px - 32.15, pz - 63.4) < 3.6 && Math.abs(py - 0.5) < 2.0) {
    consider(32.32, 64.05, 0.58, { type: 'companion-dock', label: 'OPEN AI COMPANION iPAD DESK DOCK (FOUNDER\'S DESK)' });
  }
  if (Math.hypot(px - 40.0, pz - 61.4) < 5.2 && Math.abs(py - 0.5) < 2.2) {
    consider(40.0, 61.4, 0.35, { type: 'pipeline-wall', label: 'ENTER QUANTINVESTS 2D / 3D PIPELINE MAP SCREEN [P]' });
  }

  // 10B-2. QuantInvests HQ 1F <-> 3F <-> 4F Express Glass Elevator, 3F Linux Floor & 4F QIIQ Mining Floor!
  if (Math.hypot(px - 33.8, pz - 45.6) < 3.0 && Math.abs(py - 0.5) < 2.0) {
    consider(33.8, 45.6, 0.45, { type: 'hq-elev-up', label: 'RIDE EXPRESS ELEVATOR UP → 3F LINUX ENGINEERING FLOOR' });
  }
  if (Math.hypot(px - 33.8, pz - 45.6) < 3.0 && Math.abs(py - 9.0) < 2.2) {
    consider(33.8, 45.6, 0.45, { type: 'hq-elev-4f', label: 'RIDE EXPRESS ELEVATOR UP → 4F QIIQ MINING FLOOR' });
  }
  if (Math.hypot(px - 33.8, pz - 45.6) < 3.0 && Math.abs(py - 14.0) < 2.2) {
    consider(33.8, 45.6, 0.45, { type: 'hq-elev-down', label: 'RIDE EXPRESS ELEVATOR DOWN → 1F HQ TRADING FLOOR' });
  }
  if (py >= 7.8 && py < 12.6) {
    if (Math.hypot(px - 40.0, pz - 52.0) < 3.8) {
      consider(40.0, 52.0, 0.65, { type: 'eng-hub', label: 'OPEN 3F LINUX ENGINEERING TERMINAL & TASKS' });
    }
    if (Math.hypot(px - 40.0, pz - 61.8) < 3.8) {
      consider(40.0, 61.8, 0.65, { type: 'eng-fs', label: 'EXPLORE LINUX ROOT (/) FILE SYSTEM ARCHITECTURE' });
    }
    if (Math.hypot(px - 33.4, pz - 55.5) < 3.8) {
      consider(33.4, 55.5, 0.60, { type: 'eng-bash', label: 'LAUNCH 3F BASH COMMAND-LINE WORKBENCH' });
    }
    if (Math.hypot(px - 45.3, pz - 56.5) < 3.8) {
      consider(45.3, 56.5, 0.60, { type: 'eng-ops', label: 'OPEN 3F LINUX PRODUCTION OPS & 20-COMMAND GUIDE' });
    }
  }
  // 10B-3. 4F QIIQ (QuantInvests IQ) Mining Floor Consoles & Hero 3D Sculpture (Y = 14.0m)
  if (py >= 12.6 && py < 19.5 && px > 26.8 && px < 53.2 && pz > 42.8 && pz < 67.2) {
    if (Math.hypot(px - 40.0, pz - 49.8) < 3.6) {
      consider(40.0, 49.8, 0.72, { type: 'qiiq-hub', label: 'OPEN QIIQ MINING & POWER ALLOCATION TERMINAL' });
    }
    if (Math.hypot(px - 40.0, pz - 61.4) < 4.2) {
      consider(40.0, 61.4, 0.78, { type: 'qiiq-forge', label: 'OPEN 4F ESD SERVER CONSTRUCTION WORKBENCH & RIG FORGE' });
    }
    if (Math.hypot(px - 40.0, pz - 54.2) < 3.8) {
      consider(40.0, 54.2, 0.60, { type: 'qiiq-statue', label: 'PULSE 3D QIIQ SCULPTURE (+CALIBRATION HASH BURST)' });
    }
  }

  // 10C. Café Bellini — Mobster Espresso Counter, Don Sal Back-Room Boss & Vinny Sidewalk Lookout
  if (Math.hypot(px - (-29.0), pz - 53.0) < 3.6 && Math.abs(py - 0.4) < 1.8) {
    consider(-29.0, 53.0, 0.55, { type: 'cafe-barista', label: 'TALK TO MARCO — ORDER DOUBLE ESPRESSO & RUMORS' });
  }
  if (Math.hypot(px - (-40.6), pz - 56.0) < 4.2 && Math.abs(py - 0.4) < 1.8) {
    consider(-40.6, 56.0, 0.55, { type: 'cafe-don', label: 'SPEAK WITH DON SALVATORE BELLINI (BACK-ROOM STORY)' });
  }
  if (typeof NPCSystem !== 'undefined' && NPCSystem.mobsters) {
    const vinny = NPCSystem.mobsters.find(m => m.id === 'mob_vinny');
    if (vinny && Math.hypot(px - vinny.x, pz - vinny.z) < 3.6 && Math.abs(py - vinny.y) < 1.8) {
      consider(vinny.x, vinny.z, 0.55, { type: 'cafe-vinny', label: 'TALK TO VINNY "TWO-TICKS" MORETTI (STREET INTEL)' });
    }
  }

  // 10D. 40 Broad St Spawn Apartment 4B Elevator (Loft Y=14.0m <-> Broad St Lobby Y=0.24m)
  if (Math.hypot(px - 7.8, pz - 94.4) < 3.6 && py > 11.5 && py < 17.0) {
    consider(7.8, 94.4, 0.75, { type: 'apt-down', label: 'TAKE APARTMENT ELEVATOR DOWN → 40 BROAD ST LOBBY' });
  }
  if (Math.hypot(px - 4.3, pz - 86.0) < 4.4 && Math.abs(py - 0.24) < 2.0) {
    consider(4.5, 86.0, 0.90, { type: 'apt-up', label: 'ENTER 40 BROAD ST LOBBY → RIDE ELEVATOR UP TO APT 4B' });
  }

  // 10D-2. Brooklyn DUMBO Empire Stores Loft Espresso Bar & Express Roof Elevator (Y=0.24 <-> Roof Helipad Y=22.4)
  if (Math.hypot(px - 490.5, pz - (-182.6)) < 3.8 && Math.abs(py - 0.24) < 2.2) {
    consider(490.5, -182.6, 0.55, { type: 'dumbo-cafe', label: 'DUMBO ROASTERS — DRINK ARTISAN ESPRESSO (+20 HP, WARMTH, CAL/H2O)' });
  }
  if (Math.hypot(px - 502.5, pz - (-177.5)) < 3.6 && Math.abs(py - 0.24) < 2.2) {
    consider(502.5, -177.5, 0.55, { type: 'dumbo-elev-up', label: 'RIDE EXPRESS ELEVATOR UP → DUMBO ROOF HELIPAD (MINICOPTER)' });
  }
  if (Math.hypot(px - 502.5, pz - (-177.5)) < 3.6 && py > 20.0 && py < 25.0) {
    consider(502.5, -177.5, 0.55, { type: 'dumbo-elev-down', label: 'RIDE EXPRESS ELEVATOR DOWN → DUMBO EMPIRE STORES LOFT' });
  }

  // 10E. Lower Manhattan B2 Sewer Network — 9 Cross-District Manholes, Cellar Hatch, Subway Bypass & Sub-Basements!
  if (typeof SEWER_ACCESS !== 'undefined') {
    for (const acc of SEWER_ACCESS) {
      const aboveRange = acc.id === 'outfall_harbor' ? 3.4 : 2.8;
      if (Math.hypot(px - acc.above.x, pz - acc.above.z) < aboveRange && Math.abs(py - acc.above.y) < 1.9) {
        consider(acc.above.x, acc.above.z, 0.30, { type: 'sewer-down', acc, label: acc.downLabel });
      }
      if (py < -7.2 && Math.hypot(px - acc.below.x, pz - acc.below.z) < 3.2) {
        consider(acc.below.x, acc.below.z, 0.35, { type: 'sewer-up', acc, label: acc.upLabel });
      }
    }
  }

  // 10F. Café Bellini B2 Bootlegger Cellar Contraband Smuggling Drop Table
  if (py < -7.2 && Math.hypot(px - (-37.2), pz - 53.6) < 3.4) {
    const done = typeof MissionSystem !== 'undefined' && MissionSystem.flags.smuggleDone;
    if (ms.inv.cargo > 0) {
      consider(-37.2, 53.6, 0.80, { type: 'sewer-drop', label: 'DELIVER SMUGGLED HARBOR GPU CARGO → DON SAL & QUANTINVESTS HQ (+150 SCRAP, +2 GPU, +2 FIBER)' });
    } else if (!done) {
      consider(-37.2, 53.6, 0.40, { type: 'sewer-drop', label: 'BELLINI SMUGGLER DROP (RETRIEVE CARGO FROM B2 BATTERY PARK HARBOR OUTFALL FIRST)' });
    }
  }

  // 11. Loot Crates (never reachable through locked vault walls!)
  for (const c of lootCrates) {
    if (c.looted) continue;
    if (isInsideLockedVault(c.x, c.y, c.z)) continue;
    if (Math.hypot(px - c.x, pz - c.z) < 3.8 && Math.abs(py - c.y) < 2.2) {
      consider(c.x, c.z, 0.65, { type: 'crate', crate: c, label: `PICK UP ${c.label}` });
    }
  }

  // 11B. Subway Fast-Travel Kiosk & MTA Station Agent Token Booth (B1 ONLY: Y = -5.8!)
  if (py < -3.0 && py > -7.5) {
    if (Math.hypot(px - 6.0, pz - (-11.0)) < 3.4) consider(6.0, -11.0, 0.15, { type: 'subway', label: 'OPEN MTA 4/5 EXPRESS DESTINATION PICKER' });
    if (Math.hypot(px - 11.2, pz - (-13.2)) < 3.4) consider(11.2, -13.2, 0.15, { type: 'subway', label: 'OPEN MTA 4/5 EXPRESS DESTINATION PICKER' });
  }

  // 11C. Interactive B1 4/5 Express Subway Train Boarding along Platform Edge (B1 ONLY: Y = -5.8!)
  if (py < -3.5 && py > -7.5 && pz >= 1.5 && pz <= 5.8 && px >= -24 && px <= 22) {
    const tr = window.subwayTrainState || { atPlatform: false };
    consider(px, 8.5, 0.12, tr.atPlatform
      ? { type: 'board-train', label: 'BOARD 4/5 EXPRESS DOORS OPEN — CHOOSE DESTINATION' }
      : { type: 'board-train-wait', label: '4/5 EXPRESS APPROACHING — CHOOSE DESTINATION' });
  }

  // 12. Dynamic Rust World Event Crates
  if (typeof WorldEventSystem !== 'undefined') {
    const evHit = WorldEventSystem.getInteractable(px, py, pz);
    if (evHit) consider(px + lookX * 1.5, pz + lookZ * 1.5, 0.70, evHit);
  }

  // 13. Dropped Hazmat Scientist Loot Bags (36.3% authentic Rust Green Keycard drop!)
  if (typeof SurvivalSystem !== 'undefined') {
    for (const bag of SurvivalSystem.sciLootBags) {
      if (bag.looted) continue;
      if (Math.hypot(px - bag.x, pz - bag.z) < 3.6 && Math.abs(py - bag.y) < 2.2) {
        consider(bag.x, bag.z, 0.72, { type: 'sci-bag', bag, label: `PICK UP ${bag.label}` });
      }
    }
  }

  // 14. 2026 Rust Island Powergrid Heavy-Fuse Boxes & Unlocked Powergrid Loot Rooms!
  if (typeof PowerGridSystem !== 'undefined') {
    const pgHit = PowerGridSystem.getInteractable(px, py, pz);
    if (pgHit) consider(px + lookX * 1.5, pz + lookZ * 1.5, 0.68, pgHit);
  }

  // 15. Interactive AI Agent Cubicle Walkthrough & Manager Desk Reviews inside QuantInvests HQ!
  if (typeof NPCSystem !== 'undefined' && NPCSystem.hqTraders && px > 27 && px < 53 && pz > 43 && pz < 67) {
    for (const q of NPCSystem.hqTraders) {
      if (!q.desk) continue;
      if (Math.abs(py - q.y) > 2.4) continue;
      if (Math.hypot(px - q.x, pz - q.z) < 3.1) {
        consider(q.x, q.z, 0.38, { type: 'inspect-agent', agent: q, label: `INSPECT ${q.name.toUpperCase()} (${q.desk.toUpperCase()})` });
      }
    }
  }

  // 16. Step 97: Interactive Wall Street Safes (Lock-Picking Starter Seed Capital Heist!)
  if (typeof WALLST_SAFES !== 'undefined' && typeof SafeLockSystem !== 'undefined') {
    for (const sf of WALLST_SAFES) {
      if (Math.abs(py - sf.y) > 2.4) continue;
      if (Math.hypot(px - sf.x, pz - sf.z) < sf.range) {
        const cd = Math.ceil(SafeLockSystem.cooldowns[sf.id] || 0);
        const jam = Math.ceil(SafeLockSystem.jamTimers[sf.id] || 0);
        const crackedOnce = !!SafeLockSystem.cracked[sf.id];
        const cashVal = crackedOnce ? sf.repeatCash : sf.firstCash;
        const lbl = jam > 0
          ? `${sf.short} JAMMED (${jam}s LOCKOUT)`
          : (cd > 0
            ? `${sf.short} REFILLING (${SafeLockSystem.fmtTime(cd)})`
            : `CRACK ${sf.short} (+$${cashVal.toLocaleString()} SEED CAPITAL)`);
        consider(sf.x, sf.z, 0.68, { type: 'wallst-safe', safeId: sf.id, label: lbl });
      }
    }
  }

  // 17. Step 106: Interactive 42U Rack & ConEd Facility Electrical Chain Telemetry Inspector (26-Item Blueprint!)
  if (inspHit && inspHit.facility) {
    const f = inspHit.facility;
    consider(f.box.cx, f.box.cz, 0.16, { type: 'facility-chain-inspect', facility: f, label: `INSPECT ${f.short.toUpperCase()} (${f.blueprintRef})` });
  }

  return best;
}

function doInteract() {
  const t = getInteractable(); if (!t) return;
  const ms = MonumentSystem;

  if (t.type === 'enter-car') {
    if (typeof DriveSystem !== 'undefined') DriveSystem.enter(t.car);
    return;
  } else if (t.type === 'exit-car') {
    if (typeof DriveSystem !== 'undefined') DriveSystem.exit(false);
    return;
  }

  if (t.type === 'pickup') {
    t.pk.taken = true;
    if (t.pk.kind === 'fuse') ms.inv.fuses++;
    else if (t.pk.kind === 'hfuse') ms.inv.heavyFuses = (ms.inv.heavyFuses || 0) + 1;
    else if (t.pk.kind === 'gpu') ms.inv.gpu++;
    else if (t.pk.kind === 'fiber') ms.inv.fiber++;
    else if (t.pk.kind === 'cargo') {
      ms.inv.cargo = (ms.inv.cargo || 0) + 1;
      if (typeof MissionSystem !== 'undefined') {
        MissionSystem.markFlag('pickedHarborCargo');
        MissionSystem.setCustomDestination(-37.2, -10.0, 53.6, 'BELLINI B2 CELLAR DROP', '#f59e0b');
      }
      if (typeof CompanionSystem !== 'undefined') {
        CompanionSystem.announce('STORY', 'Harbor Smuggling Cargo secured in B2 Outfall! Move North through the Broad St Brick Sewer Trunk to Don Sal\'s Café Bellini Cellar Drop.', 'gold');
      }
    }
    else if (t.pk.kind === 'hw_ram' || t.pk.kind === 'hw_nvme' || t.pk.kind === 'hw_240v') {
      const partMap = { hw_ram: 'ram', hw_nvme: 'nvme', hw_240v: 'subpanel240v' };
      const pid = partMap[t.pk.kind];
      const partObj = AI_HW_PARTS.find(x => x.id === pid);
      if (QuantHQSystem.hw[pid]) {
        player.scrap += 120; ms.inv.tech += 1; RoadmapSystem.netWorth += 15000;
        RoadmapSystem.syncUI();
        showToast(`🎁 DUPLICATE SALVAGE (${partObj ? partObj.name : pid}): +120 SCRAP, +1 TECH & +$15,000 AUM!`);
      } else {
        QuantHQSystem.salvaged[pid] = true;
        QuantHQSystem.save();
        showToast(`🎁 SALVAGED ${partObj ? partObj.name.toUpperCase() : pid} — MOUNT IT FOR FREE AT YOUR HQ WORKBENCH [B]!`);
        if (typeof CompanionSystem !== 'undefined') {
          CompanionSystem.announce('HQ', `Field Hardware Salvage Secured: ${partObj ? partObj.name : pid}! Return to QuantInvests HQ Workbench [E]/[B] to mount it in 3D for 0 Scrap!`, 'emerald');
        }
      }
    }
    else ms.inv[t.pk.kind] = true;
    ms.syncUI();
    SoundFX.pickup();
    showToast(`COLLECTED ${t.pk.label}`);
    if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('pickup_item');
  } else if (t.type === 'breaker') {
    if (ms.inv.fuses <= 0) { showToast('NEED AN ELECTRIC FUSE — Grab the glowing fuse on the B1 workbench or Charging Bull Plaza!'); return; }
    ms.inv.fuses--;
    ms.powerTimer = Math.min(480, ms.powerTimer + 300);
    ms.syncUI();
    SoundFX.power();
    showToast('⚡ NYSE GRID POWER RESTORED (300s / 5 MIN) — Card Readers & 11 Wall Elevator ONLINE! (Pauses in Menus)');
  } else if (t.type === 'green-door') {
    if (ms.powerTimer <= 0) { showToast('NO POWER: Insert a Fuse in the B1 Subway Breaker first!'); return; }
    if (!ms.inv.green) { showToast('ACCESS DENIED: Grab the Green Keycard on the 11 Wall Lobby Desk!'); return; }
    ms.greenOpen = true; ms.syncUI(); SoundFX.card();
    showToast('GREEN CARD ACCEPTED — 2F Security Office Unlocked! Grab the BLUE KEYCARD inside.');
  } else if (t.type === 'blue-door') {
    if (ms.powerTimer <= 0) { showToast('NO POWER: Insert a Fuse in the B1 Subway Breaker first!'); return; }
    if (!ms.inv.blue) { showToast('ACCESS DENIED: Unlock the 2F Mezzanine Green Office to get the Blue Keycard!'); return; }
    ms.blueOpen = true; ms.syncUI(); SoundFX.card();
    showToast('BLUE CARD ACCEPTED — 1F GOLD VAULT OPEN! Grab the RED KEYCARD & Elite Loot!');
  } else if (t.type === 'elev-up') {
    if (ms.powerTimer <= 0) { showToast('ELEVATOR OFFLINE: Insert an Electric Fuse in the B1 Subway Breaker!'); return; }
    rideElevator(10.0, 62.5, 8.0, -1.1, '16F 11 WALL ROOF TERRACE');
  } else if (t.type === 'elev-down') {
    rideElevator(9.5, 1.2, 8.8, -0.3, '1F 11 WALL LOBBY');
  } else if (t.type === 'hack-crate') {
    if (ms.hackState === 'locked') {
      if (!ms.inv.red) { showToast('LOCKED: Swipe the RED KEYCARD from the 1F Gold Vault!'); return; }
      ms.hackState = 'hacking'; ms.hackTimer = 15.0;
      showToast('🔓 HACKING CHINOOK CRATE (15s) — Hold the 16F Roof Terrace!');
    } else if (ms.hackState === 'ready') {
      ms.hackState = 'looted';
      player.scrap += 250; ms.inv.tech += 4; ms.inv.gpu += 2; ms.inv.fiber += 2; ms.syncUI();
      showToast('🏆 CLAIMED CHINOOK CRATE: +250 SCRAP, +4 TECH, +2 GPU & +2 FIBER!');
    }
  } else if (t.type === 'fed-vault') {
    if (!ms.inv.red) { showToast('LOCKED: Bring the RED KEYCARD from the NYSE Gold Vault!'); return; }
    ms.fedCracked = true; SoundFX.card();
    player.scrap += 300; ms.inv.tech += 5; ms.inv.gpu += 3; ms.inv.fiber += 2; ms.syncUI();
    showToast('🏛️ FEDERAL RESERVE VAULT CRACKED: +300 SCRAP, +5 TECH, +3 GPU & +2 FIBER!');
    if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('fed_vault');
  } else if (t.type === 'recycler') {
    if (ms.inv.tech <= 0) { showToast('No Tech Trash to recycle — loot Military/Elite Crates first.'); return; }
    const gain = ms.inv.tech * 40;
    const count = ms.inv.tech;
    ms.inv.tech = 0; player.scrap += gain; ms.syncUI(); SoundFX.pickup();
    RoadmapSystem.markEvent('recycled');
    showToast(`♻️ RECYCLED ${count} TECH TRASH → +${gain} SCRAP!`);
    if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('recycle');
  } else if (t.type === 'bell') {
    ms.bellCount++;
    ms.bellAnimTimer = 3.6;
    RoadmapSystem.markEvent('bell');
    if (typeof SoundFX !== 'undefined' && SoundFX.openingBell) SoundFX.openingBell();
    else if (typeof SoundFX !== 'undefined') SoundFX.tone(1046, 880, 0.45, 'sine', 0.09);
    const reg = typeof MarketEventSystem !== 'undefined' ? MarketEventSystem.getActive() : null;
    if (reg && reg.id === 'SHORT_SQUEEZE' && MarketEventSystem.bellCooldown <= 0) {
      MarketEventSystem.bellCooldown = 15;
      const bellCash = Math.round(25000 * (typeof MarketEventSystem !== 'undefined' ? MarketEventSystem.getCashMult() : 1));
      const cashBefore = Math.round(RoadmapSystem.netWorth || 0);
      const scrapBefore = Math.round(player.scrap || 0);
      RoadmapSystem.netWorth += bellCash;
      player.scrap += 25;
      if (typeof PortfolioLedger !== 'undefined') {
        PortfolioLedger.record({ cat: 'AUM', asset: 'USD', delta: bellCash, balBefore: cashBefore, balAfter: Math.round(RoadmapSystem.netWorth), note: `NYSE Opening Bell Squeeze Bonus (x${ms.bellCount})` });
        PortfolioLedger.record({ cat: 'SCRAP', asset: 'SCRAP', delta: 25, balBefore: scrapBefore, balAfter: Math.round(player.scrap), note: `NYSE Opening Bell Squeeze Bonus (x${ms.bellCount})` });
      }
      RoadmapSystem.syncUI();
      showToast(`🔔 SQUEEZE OPENING BELL BONUS! +$${bellCash.toLocaleString()} AUM & +25 SCRAP (x${ms.bellCount})`);
      if (typeof CompanionSystem !== 'undefined' && CompanionSystem.announce) {
        CompanionSystem.announce(`NYSE Opening Bell rung during Short Squeeze! +$${bellCash.toLocaleString()} AUM & +25 Scrap credited.`, 'high', 'NYSE FLOOR');
      }
    } else if ((ms.bellRewardCooldown || 0) <= 0) {
      ms.bellRewardCooldown = 60;
      const honorarium = Math.round(5000 * (typeof MarketEventSystem !== 'undefined' ? MarketEventSystem.getCashMult() : 1));
      const cashBefore = Math.round(RoadmapSystem.netWorth || 0);
      const scrapBefore = Math.round(player.scrap || 0);
      RoadmapSystem.netWorth += honorarium;
      player.scrap += 10;
      if (typeof PortfolioLedger !== 'undefined') {
        PortfolioLedger.record({ cat: 'AUM', asset: 'USD', delta: honorarium, balBefore: cashBefore, balAfter: Math.round(RoadmapSystem.netWorth), note: `NYSE Opening Bell Ceremonial Honorarium (x${ms.bellCount})` });
        PortfolioLedger.record({ cat: 'SCRAP', asset: 'SCRAP', delta: 10, balBefore: scrapBefore, balAfter: Math.round(player.scrap), note: `NYSE Opening Bell Ceremonial Honorarium (x${ms.bellCount})` });
      }
      RoadmapSystem.syncUI();
      showToast(`🔔 DING! NYSE OPENING BELL RUNG (x${ms.bellCount}) — +$${honorarium.toLocaleString()} AUM & +10 SCRAP!`);
      if (typeof CompanionSystem !== 'undefined' && CompanionSystem.announce) {
        CompanionSystem.announce(`NYSE Opening Bell rung from 2F Balcony (x${ms.bellCount})! Trading floor live — +$${honorarium.toLocaleString()} ceremonial honorarium.`, 'medium', 'NYSE FLOOR');
      }
    } else {
      showToast(`🔔 DING! NYSE OPENING BELL RUNG (x${ms.bellCount}) • Floor Cameras ON-AIR!`);
    }
    if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('ring_bell');
  } else if (t.type === 'bethesda-fountain') {
    ms.fountainWishTimer = 3.2;
    if (typeof SoundFX !== 'undefined' && SoundFX.fountainWish) SoundFX.fountainWish();
    else if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    player.hp = Math.min(100, (player.hp || 100) + 40);
    player.rad = Math.max(0, (player.rad || 0) - 20);
    if (typeof SurvivalSystem !== 'undefined') {
      SurvivalSystem.hydration = Math.min(250, (SurvivalSystem.hydration || 200) + 40);
      SurvivalSystem.comfort = Math.min(100, (SurvivalSystem.comfort || 50) + 35);
      if (SurvivalSystem.syncHUD) SurvivalSystem.syncHUD();
    }
    if ((ms.fountainWishCooldown || 0) <= 0) {
      ms.fountainWishCooldown = 90;
      const luckyAum = 2500;
      const cashBefore = Math.round(RoadmapSystem.netWorth || 0);
      RoadmapSystem.netWorth += luckyAum;
      if (typeof PortfolioLedger !== 'undefined') {
        PortfolioLedger.record({ cat: 'AUM', asset: 'USD', delta: luckyAum, balBefore: cashBefore, balAfter: Math.round(RoadmapSystem.netWorth), note: 'Bethesda Fountain Central Park Serenity Wish' });
      }
      RoadmapSystem.syncUI();
      showToast('⛲ BETHESDA FOUNTAIN WISH! +40 HP • +40 H2O • +35% Comfort • -20 Rad • +$2,500 Lucky Alpha!');
      if (typeof CompanionSystem !== 'undefined' && CompanionSystem.announce) {
        CompanionSystem.announce('Bethesda Fountain Serenity activated in Central Park (+40 HP, +40 H2O, -20 Rad, +$2,500 lucky alpha).', 'low', 'CENTRAL PARK');
      }
    } else {
      showToast('⛲ BETHESDA FOUNTAIN WISH! +40 HP • +40 H2O • +35% Comfort • -20 Rad');
    }
  } else if (t.type === 'wallst-safe') {
    if (typeof SafeLockSystem !== 'undefined') SafeLockSystem.openSafe(t.safeId);
  } else if (t.type === 'qi-hq') {
    if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('visit_hq');
    toggleHQModal(true);
  } else if (t.type === 'hw-lab' || t.type === 'hw-lab-tier') {
    if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('visit_hq');
    QuantHQSystem.tab = 'hw';
    if (t.tier) QuantHQSystem.hwTierFilter = t.tier;
    toggleHQModal(true);
  } else if (t.type === 'facility-chain-inspect' && t.facility) {
    const f = t.facility;
    // Step 123: Flip EPO / ATS Reset directly in 3D during an active 4F PDU / Breaker Load Surge!
    if (typeof QIIQSystem !== 'undefined' && QIIQSystem.stressActive && (f.id === 'coned_ats_ups' || f.id === 'pdu_ab_west' || f.id === 'pdu_ab_east')) {
      QIIQSystem.resetEpoAndBalance(f.id === 'coned_ats_ups' ? 'coned-epo' : '4f-pdu');
      return;
    }
    const live = typeof f.getTelemetry === 'function' ? f.getTelemetry() : { status: '● ONLINE', metrics: f.spec };
    if (typeof SoundFX !== 'undefined' && SoundFX.uiClick) SoundFX.uiClick();
    showToast(`⚡ ${f.name} (${f.blueprintRef}) — ${live.metrics}`);
    if (typeof CompanionSystem !== 'undefined' && CompanionSystem.announce) {
      CompanionSystem.announce('GRID', `Facility Telemetry [${f.blueprintRef}]: ${f.name} • ${live.status} • ${live.metrics} — ${f.why}`, 'cyan');
    }
    if (typeof CurriculumRegistry !== 'undefined' && CurriculumRegistry.setActive) {
      CurriculumRegistry.setActive('personal_ai_hardware_26');
    }
    if (typeof toggleRoadmap === 'function') toggleRoadmap(true);
  } else if (t.type === 'companion-dock') {
    if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    if (typeof CompanionSystem !== 'undefined') {
      CompanionSystem.setMode('ipad');
      showToast('📱 AI COMPANION iPAD DOCKED ON FOUNDER\'S DESK — Live OS Engaged!');
    }
  } else if (t.type === 'pipeline-wall') {
    if (typeof togglePipelineModal === 'function') togglePipelineModal(true);
  } else if (t.type === 'hq-elev-up') {
    rideElevator(35.8, 9.0, 46.8, Math.PI, 'QUANTINVESTS HQ — 3F LINUX ENGINEERING FLOOR');
  } else if (t.type === 'hq-elev-4f') {
    rideElevator(35.8, 14.0, 46.8, Math.PI, 'QUANTINVESTS HQ — 4F QIIQ MINING FLOOR');
  } else if (t.type === 'hq-elev-down') {
    rideElevator(36.0, 0.5, 46.5, Math.PI, 'QUANTINVESTS HQ — 1F TRADING FLOOR');
  } else if (t.type === 'qiiq-hub') {
    if (typeof QIIQSystem !== 'undefined') QIIQSystem.toggle(true, 'mining');
  } else if (t.type === 'qiiq-forge') {
    if (typeof QIIQSystem !== 'undefined') QIIQSystem.toggle(true, 'forge');
  } else if (t.type === 'qiiq-statue') {
    if (typeof QIIQSystem !== 'undefined') QIIQSystem.triggerCalibrationBurst();
  } else if (t.type === 'eng-hub' || t.type === 'eng-bash') {
    if (typeof EngFloorSystem !== 'undefined') EngFloorSystem.open('term');
  } else if (t.type === 'eng-fs') {
    if (typeof EngFloorSystem !== 'undefined') EngFloorSystem.open('fs');
  } else if (t.type === 'eng-ops') {
    if (typeof EngFloorSystem !== 'undefined') EngFloorSystem.open('cmds');
  } else if (t.type === 'cafe-barista') {
    if (typeof StoryDialogue !== 'undefined') StoryDialogue.openSpeaker('marco');
  } else if (t.type === 'cafe-don') {
    if (typeof StoryDialogue !== 'undefined') StoryDialogue.openSpeaker('don');
  } else if (t.type === 'cafe-vinny') {
    if (typeof MissionSystem !== 'undefined') MissionSystem.markFlag('talkedVinny');
    if (typeof StoryDialogue !== 'undefined') StoryDialogue.openSpeaker('vinny');
  } else if (t.type === 'apt-down') {
    if (typeof MissionSystem !== 'undefined') MissionSystem.markFlag('leftApt');
    rideElevator(3.2, 0.24, 86.0, 0.35, '40 BROAD ST — GROUND FLOOR LOBBY');
  } else if (t.type === 'apt-up') {
    rideElevator(11.5, 14.0, 91.0, -0.34, '40 BROAD ST — APARTMENT 4B LOFT');
  } else if (t.type === 'dumbo-elev-up') {
    rideElevator(499.2, 22.4, -178.5, -1.2, 'BROOKLYN DUMBO — EMPIRE STORES ROOF HELIPAD');
  } else if (t.type === 'dumbo-elev-down') {
    rideElevator(499.2, 0.24, -178.5, -1.57, 'BROOKLYN DUMBO — EMPIRE STORES LOFT & CAFÉ');
  } else if (t.type === 'dumbo-cafe') {
    player.hp = Math.min(100, player.hp + 20);
    player.stamina = 100;
    if (typeof SurvivalSystem !== 'undefined') {
      SurvivalSystem.calories = Math.min(500, SurvivalSystem.calories + 85);
      SurvivalSystem.hydration = Math.min(250, SurvivalSystem.hydration + 65);
      SurvivalSystem.comfort = 100;
      if (Number.isFinite(SurvivalSystem.bodyTemp)) SurvivalSystem.bodyTemp = Math.max(SurvivalSystem.bodyTemp, 24.0);
      SurvivalSystem.syncHUD();
    }
    if (typeof SoundFX !== 'undefined' && SoundFX.drink) SoundFX.drink();
    showToast('☕ DUMBO ROASTERS WATERFRONT ESPRESSO: +20 HP, +85 CAL, +65 H2O, 100% COMFORT & WARMTH!');
  } else if (t.type === 'sewer-down' || t.type === 'sewer-up') {
    const goingDown = t.type === 'sewer-down';
    if (typeof useSewerAccess === 'function') useSewerAccess(t.acc, goingDown);
    if (typeof MissionSystem !== 'undefined') {
      if (t.acc.id === 'bypass_subway') {
        MissionSystem.markFlag('usedSubwayBypass');
        showToast('🕳️ B1 SUBWAY MAINTENANCE BYPASS ENGAGED — Slip unseen to any ConEd Manhole or HQ Fiber Hatch!');
      } else if (!goingDown && (t.acc.cat === 'manhole' || t.acc.id === 'sub_qihq') && MissionSystem.flags.usedSubwayBypass && !MissionSystem.flags.subwayBypassDone) {
        MissionSystem.markFlag('subwayBypassDone');
        player.scrap += 90; RoadmapSystem.netWorth += 18000; RoadmapSystem.syncUI();
        showToast('✅ SUBWAY-TO-STREET STEALTH BYPASS COMPLETE! (+90 SCRAP, +$18,000 AUM)');
      } else if (!goingDown && t.acc.id === 'sub_fed') {
        if (!MissionSystem.flags.vaultDrainDone) {
          MissionSystem.markFlag('vaultDrainDone');
          player.scrap += 150; RoadmapSystem.netWorth += 35000; RoadmapSystem.syncUI();
          showToast('🏛️ STEALTH DRAINAGE INFILTRATION — Breached Federal Reserve Gold Vault from B2! (+150 SCRAP, +$35,000 AUM)');
          if (typeof CompanionSystem !== 'undefined') {
            CompanionSystem.announce('STORY', 'Vault Drainage Infiltration Complete! You emerged inside the Federal Reserve Sovereign Gold Vault from the B2 Liberty Culvert!', 'emerald');
          }
        } else {
          showToast('🏛️ EMERGED INSIDE FEDERAL RESERVE GOLD VAULT VIA B2 DRAINAGE GRATE!');
        }
      }
    }
  } else if (t.type === 'sewer-drop') {
    if ((ms.inv.cargo || 0) <= 0) {
      showToast('📦 NEED HARBOR CARGO — Descend into the Battery Park Harbor Outfall (South B2 Sewer) to grab the smuggled Tensor GPU shipment!');
      if (typeof MissionSystem !== 'undefined') MissionSystem.setCustomDestination(-35.0, -10.0, 253.2, 'HARBOR OUTFALL CARGO (B2)', '#4ade80');
      return;
    }
    ms.inv.cargo--;
    player.scrap += 150; ms.inv.gpu += 2; ms.inv.fiber += 2;
    RoadmapSystem.netWorth += 40000;
    ms.syncUI(); RoadmapSystem.syncUI(); SoundFX.card();
    if (typeof MissionSystem !== 'undefined') MissionSystem.markFlag('smuggleDone');
    showToast('📦 HARBOR-TO-BELLINI SMUGGLING RUN COMPLETE! +150 SCRAP, +2 GPU, +2 FIBER & +$40,000 AUM!');
    if (typeof CompanionSystem !== 'undefined') {
      CompanionSystem.announce('STORY', 'Harbor-to-Bellini Smuggling Run delivered! Don Sal\'s runners routed +2 Tensor GPUs & +2 Co-Lo Fiber straight up into QuantInvests HQ!', 'gold');
    }
    if (typeof VoiceActors !== 'undefined') {
      VoiceActors.speak('don', 'Clean run through the brick tunnels, kid. Those Tensor GPUs are already wired straight up into your HQ.');
    }
  } else if (t.type === 'subway' || t.type === 'board-train' || t.type === 'board-train-wait') {
    if (typeof SubwayPicker !== 'undefined') SubwayPicker.open(t.type === 'board-train');
    else toggleMap(true);
  } else if (t.type === 'crate') {
    t.crate.looted = true;
    const reg = typeof MarketEventSystem !== 'undefined' ? MarketEventSystem.getActive() : null;
    const scrapMult = typeof MarketEventSystem !== 'undefined' ? MarketEventSystem.getScrapMult() : (reg ? reg.scrapMult : 1.0);
    const scrapGain = Math.round(t.crate.scrap * scrapMult);
    player.scrap += scrapGain;
    ms.inv.tech += t.crate.tech;
    ms.inv.gpu += t.crate.gpu || 0;
    ms.inv.fiber += t.crate.fiber || 0;
    ms.inv.lgf = (ms.inv.lgf || 0) + 35;
    ms.syncUI(); SoundFX.pickup();
    if (Math.hypot(t.crate.x - (-46), t.crate.z - 138) < 25) RoadmapSystem.markEvent('bullLoot');
    if (Math.hypot(t.crate.x - (-35), t.crate.z - 272) < 40) RoadmapSystem.markEvent('harborLoot');
    const extras = [t.crate.tech?`+${t.crate.tech} Tech`:'', t.crate.gpu?`+${t.crate.gpu} GPU`:'', t.crate.fiber?`+${t.crate.fiber} Fiber`:'', '+35 LGF'].filter(Boolean).join(', ');
    const bonusTag = scrapMult > 1.01 ? ` [${Math.round((scrapMult - 1) * 100)}% BONUS]` : '';
    const crTag = t.crate.crateName ? `📦 CARGO ${(t.crate.crateKind || 'lib').toUpperCase()} CRATE: ${t.crate.crateName} = "${t.crate.crateVer}" (${t.crate.entryFile})` : `LOOTED ${t.crate.label}`;
    showToast(`${crTag} • +${scrapGain} SCRAP${bonusTag}${extras ? ` (${extras})` : ''} — Added to Cargo.toml!`);
    if (typeof QIIQSystem !== 'undefined') QIIQSystem.grantActionReward('CARGO CRATE', 0, 15, 250);
    if (typeof CompanionSystem !== 'undefined' && t.crate.crateName) {
      CompanionSystem.announce('CARGO', `Added ${t.crate.crateName} v${t.crate.crateVer} (${t.crate.entryFile}) to Workspace Cargo.toml! Inspect or publish to crates.io via Briefcase [Tab].`, 'amber', false, 'low');
    }
    if (typeof SurvivalSystem !== 'undefined') { SurvivalSystem.water += 1; SurvivalSystem.syncHUD(); }
    if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('loot_crate');
  } else if (t.type === 'we-airdrop' || t.type === 'we-sat' || t.type === 'we-cargo-crate' || t.type === 'we-cargo-locked') {
    if (typeof WorldEventSystem !== 'undefined') WorldEventSystem.interact(t);
  } else if (t.type === 'pg-coned-box' || t.type === 'pg-sewer-box' || t.type === 'pg-coned-crate' || t.type === 'pg-fulton-crate' || t.type === 'pg-hq-battery') {
    if (typeof PowerGridSystem !== 'undefined') PowerGridSystem.interact(t);
  } else if (t.type === 'inspect-agent' && t.agent) {
    const ag = t.agent;
    const nowS = performance.now() * 0.001;
    const onCd = ag.lastReview && (nowS - ag.lastReview < 25);
    if (!onCd) {
      ag.lastReview = nowS;
      ag.status = 'OVERCLOCKED ⚡';
      player.scrap += 15;
      if (typeof RoadmapSystem !== 'undefined') { RoadmapSystem.netWorth += 1500; RoadmapSystem.syncUI(); }
      if (typeof QIIQSystem !== 'undefined') QIIQSystem.grantActionReward(`REVIEW: ${ag.name}`, 1.2, 20, 400);
      if (typeof SoundFX !== 'undefined') SoundFX.pickup();
      const note = ag.task || 'shipping WebGL & Quant Alpha builds';
      showToast(`🖥️ DESK REVIEW: ${ag.name} [${ag.desk}] → OVERCLOCKED! (${note}) • +15 SCRAP, +$1,500 AUM & +20 QST`);
      if (typeof CompanionSystem !== 'undefined') {
        CompanionSystem.announce('HQ', `Manager Review: ${ag.name} (${ag.desk}) boosted to 148 tok/s — "${note}".`, 'cyan', false, 'low');
      }
    } else {
      const rem = Math.ceil(25 - (nowS - ag.lastReview));
      showToast(`🖥️ ${ag.name} [${ag.desk}] — Status: ${ag.status || 'CODING'} (${ag.task || 'Active'}) • Next review in ${rem}s`);
    }
  } else if (t.type === 'sci-bag' && t.bag && !t.bag.looted) {
    t.bag.looted = true;
    player.scrap += 25; ms.inv.tech += 1; ms.inv.lgf = (ms.inv.lgf || 0) + 25;
    if (t.bag.hasGreenCard) ms.inv.green = true;
    if (typeof SurvivalSystem !== 'undefined') {
      SurvivalSystem.water += 1; SurvivalSystem.medkits += 1; SurvivalSystem.syncHUD();
    }
    ms.syncUI(); SoundFX.pickup();
    showToast(t.bag.hasGreenCard
      ? '🟢 SCIENTIST LOOT BAG (36.3% DROP!): +1 GREEN KEYCARD, +25 SCRAP, +1 TECH, +1 WATER & +1 MEDKIT!'
      : '🎒 SCIENTIST LOOT BAG: +25 SCRAP, +1 TECH, +1 WATER & +1 MEDKIT!');
  }
  RoadmapSystem.evaluateWorldProgress();
  if (typeof SaveSystem !== 'undefined') SaveSystem.save();
}

// =========================================================================
// 9B. PLUG-AND-PLAY CURRICULUM ROADMAP SYSTEM (Driven by js/curriculum.js!)
// - Supports unlimited built-in & user-created subjects (Finance, Coding/AI,
//   History, Real Estate, Languages, Science — anything you want to learn!)
// - Tracks independent progress per subject in localStorage
// =========================================================================
const RoadmapSystem = {
  events: { visitedBull: false, bullLoot: false, visitedHarbor: false, harborLoot: false, visitedCafe: false, visitedHQ: false, recycled: false, walkedTunnel: false, bell: false },
  progressBySubject: {}, // { [subjectId]: { quizPassed: {}, claimed: {}, currentRankId: 1 } }
  openQuizId: null,
  creatorOpen: false,
  draftLessons: [],
  netWorth: 10000,

  getActiveSubject() {
    return CurriculumRegistry.getActive();
  },
  getSubProg(subId) {
    const id = subId || this.getActiveSubject().id;
    if (!this.progressBySubject[id]) {
      this.progressBySubject[id] = { quizPassed: {}, claimed: {}, currentRankId: 1 };
    }
    return this.progressBySubject[id];
  },

  load() {
    try {
      const raw = localStorage.getItem('nyse_rust_roadmap_v1');
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.events) Object.assign(this.events, d.events);
      if (d.progressBySubject && typeof d.progressBySubject === 'object') {
        this.progressBySubject = d.progressBySubject;
      } else {
        // Seamless migration for existing Finance saves
        this.progressBySubject.wall_street_finance = {
          quizPassed: d.quizPassed || {},
          claimed: d.claimed || {},
          currentRankId: 1
        };
      }
      if (typeof d.netWorth === 'number') this.netWorth = d.netWorth;
    } catch (_) {}
  },
  save() {
    try {
      const fin = this.getSubProg('wall_street_finance');
      localStorage.setItem('nyse_rust_roadmap_v1', JSON.stringify({
        events: this.events,
        progressBySubject: this.progressBySubject,
        quizPassed: fin.quizPassed,
        claimed: fin.claimed,
        netWorth: this.netWorth
      }));
    } catch (_) {}
  },
  resetAll() {
    const sub = this.getActiveSubject();
    this.progressBySubject[sub.id] = { quizPassed: {}, claimed: {}, currentRankId: 1 };
    if (sub.id === 'wall_street_finance') {
      this.events = { visitedBull:false, bullLoot:false, visitedHarbor:false, harborLoot:false, visitedCafe:false, visitedHQ:false, recycled:false, walkedTunnel:false, bell:false };
      this.netWorth = 10000;
    }
    this.openQuizId = null;
    this.save(); this.syncUI(); this.renderModal();
    showToast(`RESET PROGRESS FOR SUBJECT: ${sub.name.toUpperCase()}`);
  },
  switchSubject(id) {
    const sub = CurriculumRegistry.setActive(id);
    if (!sub) return;
    this.openQuizId = null;
    this.evaluateWorldProgress();
    this.syncUI();
    this.renderModal();
    showToast(`${sub.icon} ACTIVE CURRICULUM: ${sub.name.toUpperCase()} (${sub.tasks.length} Lessons)`);
    if (typeof CompanionSystem !== 'undefined') {
      CompanionSystem.announce('CURRICULUM', `Switched learning track to "${sub.name}" (${sub.tasks.length} interactive lessons). Press [T] to explore!`, 'cyan', false, 'low');
    }
  },
  markEvent(key) {
    if (!this.events[key]) { this.events[key] = true; this.evaluateWorldProgress(); }
  },
  evaluateWorldProgress() {
    const sub = this.getActiveSubject();
    const prog = this.getSubProg(sub.id);
    let changed = false;
    for (const task of sub.tasks) {
      const wDone = CurriculumRegistry.checkTaskWorld(task, this.events, MonumentSystem);
      if (wDone && prog.quizPassed[task.id] && !prog.claimed[task.id]) {
        this.completeTask(task, sub, prog);
        changed = true;
      }
    }
    if (changed) this.save();
    this.syncUI();
    if (roadmapModal.classList.contains('open')) this.renderModal();
  },
  completeTask(task, sub, prog) {
    const activeSub = sub || this.getActiveSubject();
    const p = prog || this.getSubProg(activeSub.id);
    p.claimed[task.id] = true;
    const cashBefore = Math.round(this.netWorth || 0);
    const scrapBefore = Math.round(player.scrap || 0);
    player.scrap += task.rewardScrap;
    this.netWorth += task.rewardCash;
    if (typeof PortfolioLedger !== 'undefined') {
      if (task.rewardCash > 0) PortfolioLedger.record({ cat: 'AUM', asset: 'USD', delta: task.rewardCash, balBefore: cashBefore, balAfter: this.netWorth, fee: 0, note: `Lesson Claimed: ${task.lesson}` });
      if (task.rewardScrap > 0) PortfolioLedger.record({ cat: 'SCRAP', asset: 'SCRAP', delta: task.rewardScrap, balBefore: scrapBefore, balAfter: player.scrap, fee: 0, note: `Lesson Scrap: ${task.badge}` });
    }
    const doneCount = Object.keys(p.claimed).length;
    let newRank = activeSub.ranks[0];
    for (const r of activeSub.ranks) if (doneCount >= r.minDone) newRank = r;
    if (newRank.id > p.currentRankId) {
      p.currentRankId = newRank.id;
      showToast(`🎖️ PROMOTED TO ${newRank.title.toUpperCase()}! (+$${task.rewardCash.toLocaleString()} & +${task.rewardScrap} SCRAP)`);
    } else {
      showToast(`✅ STAGE ${task.stage} COMPLETE [${task.badge}]: +$${task.rewardCash.toLocaleString()} & +${task.rewardScrap} SCRAP`);
    }
    this.save();
    if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('lesson_claim');
  },
  getRank() {
    const sub = this.getActiveSubject();
    const p = this.getSubProg(sub.id);
    const doneCount = Object.keys(p.claimed).length;
    let r = sub.ranks[0];
    for (const rk of sub.ranks) if (doneCount >= rk.minDone) r = rk;
    p.currentRankId = r.id;
    return r;
  },
  syncUI() {
    const sub = this.getActiveSubject();
    const p = this.getSubProg(sub.id);
    const rk = this.getRank();
    const rShort = String(rk.short || rk.title || 'RANK').toUpperCase();
    const rEra = String(rk.era || sub.name || 'TRACK').toUpperCase();
    const nlv = (typeof PortfolioLedger !== 'undefined' && PortfolioLedger.getNetLiqValue)
      ? PortfolioLedger.getNetLiqValue()
      : Math.round(this.netWorth || 0);
    document.getElementById('hud-rank-title').textContent = `${sub.icon} ${rShort} • ${rEra}`;
    document.getElementById('hud-networth').textContent = `$${nlv.toLocaleString()}`;
    const next = sub.tasks.find(t => !p.claimed[t.id]);
    document.getElementById('hud-next-task').textContent = next
      ? `${sub.icon} Stage ${next.stage}/${sub.tasks.length}: ${next.lesson.split(':')[0]} @ ${next.monument.split('(')[0].trim()} [T]`
      : `${sub.icon} ALL ${sub.tasks.length} LESSONS MASTERED — ${sub.name.toUpperCase()}!`;
  },
  renderModal() {
    const sub = this.getActiveSubject();
    const p = this.getSubProg(sub.id);
    const rk = this.getRank();
    const doneCount = Object.keys(p.claimed).length;

    const hdrTitle = document.getElementById('rm-header-title');
    if (hdrTitle) hdrTitle.textContent = `${sub.icon} ${sub.name}`;
    const subEl = document.getElementById('rm-subtitle');
    if (subEl) subEl.textContent = `${sub.tagline} • By ${sub.author}`;

    const sel = document.getElementById('rm-subject-select');
    if (sel) {
      sel.innerHTML = CurriculumRegistry.subjects.map(s =>
        `<option value="${s.id}" ${s.id === sub.id ? 'selected' : ''}>${s.icon} ${s.name} (${s.tasks.length} lessons)${s.isCustom ? ' [Custom]' : ''}</option>`
      ).join('');
    }
    const delBtn = document.getElementById('rm-del-subject-btn');
    if (delBtn) delBtn.style.display = sub.isCustom ? 'inline-block' : 'none';

    const nlvRm = (typeof PortfolioLedger !== 'undefined' && PortfolioLedger.getNetLiqValue)
      ? PortfolioLedger.getNetLiqValue()
      : Math.round(this.netWorth || 0);
    document.getElementById('rm-rank-name').textContent = `${rk.title} (${rk.era})`;
    document.getElementById('rm-networth').textContent = `$${nlvRm.toLocaleString()}`;
    document.getElementById('rm-done').textContent = `${doneCount} / ${sub.tasks.length}`;

    const trackEl = document.getElementById('rm-rank-track');
    trackEl.innerHTML = sub.ranks.map(r => {
      const cls = r.id === rk.id ? 'rank-node current' : (r.id < rk.id ? 'rank-node reached' : 'rank-node');
      return `<div class="${cls}"><div>${r.short}</div><div style="font-size:8.5px;opacity:0.8;margin-top:2px;">${r.minDone} Tasks</div></div>`;
    }).join('');

    const listEl = document.getElementById('rm-task-list');
    listEl.innerHTML = '';
    const firstPending = sub.tasks.find(t => !p.claimed[t.id]);

    sub.tasks.forEach(task => {
      const wDone = CurriculumRegistry.checkTaskWorld(task, this.events, MonumentSystem);
      const qDone = !!p.quizPassed[task.id];
      const allDone = !!p.claimed[task.id];
      const card = document.createElement('div');
      card.className = 'task-card' + (allDone ? ' complete' : (firstPending && firstPending.id === task.id ? ' active-stage' : ''));

      const quizHtml = this.openQuizId === task.id && !qDone ? `
        <div class="quiz-box">
          <div style="font-size:11.5px; font-weight:800; color:#fff5d6;">${task.lesson} — Knowledge Check:</div>
          <div style="font-size:11.5px; color:#e4dfd6;">${task.quiz.q}</div>
          ${task.quiz.opts.map((opt, idx) => `<button class="quiz-opt" data-q="${task.id}" data-idx="${idx}">${String.fromCharCode(65+idx)}. ${opt}</button>`).join('')}
        </div>
      ` : '';

      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <div>
            <span style="font-size:11px; font-weight:800; color:#ffd875;">STAGE ${task.stage}</span>
            <span style="font-size:12.5px; font-weight:800; color:#fff; margin-left:6px;">${task.lesson}</span>
            <span style="font-size:10.5px; color:#9bdfff; margin-left:6px;">@ ${task.monument}</span>
          </div>
          <div style="display:flex; gap:5px; align-items:center;">
            <span class="pill ${wDone ? 'pill-done' : 'pill-todo'}">${wDone ? '✓ 3D Task' : '○ 3D Task'}</span>
            <span class="pill ${qDone ? 'pill-done' : 'pill-todo'}">${qDone ? '✓ Lesson Quiz' : '○ Lesson Quiz'}</span>
            <span class="pill" style="background:rgba(255,200,61,0.16); color:#ffd875;">+${task.rewardScrap} SCRAP / +$${task.rewardCash.toLocaleString()}</span>
          </div>
        </div>
        <div style="font-size:11px; color:#c4beb4;">3D Objective: ${task.worldGoal} &nbsp;•&nbsp; Unlock: <b style="color:#80eb99;">${task.badge}</b></div>
        <div style="display:flex; gap:6px; margin-top:2px;">
          <button class="btn btn-sm rm-jump" data-spot="${task.spot}" data-mon="${task.monument}">Jump to Zone</button>
          ${!qDone ? `<button class="btn btn-sm rm-quiz" data-tid="${task.id}" style="background:#7a5514; border-color:#ffc83d;">${this.openQuizId === task.id ? 'Hide Quiz' : 'Take Lesson Check'}</button>` : ''}
          ${allDone ? `<span style="font-size:11px; font-weight:800; color:#6ce88b; align-self:center; margin-left:4px;">✓ COMPLETED &amp; CLAIMED</span>` : ''}
        </div>
        ${quizHtml}
      `;
      listEl.appendChild(card);
    });

    listEl.querySelectorAll('.rm-jump').forEach(b => {
      b.onclick = () => {
        const s = SPOTS[b.dataset.spot];
        if (s) {
          player.x = s.x; player.footY = s.y; player.z = s.z;
          if (typeof snapPlayerHeading === 'function') snapPlayerHeading(s.yaw, s.pitch);
          setMode('fps');
        } else {
          const mon = MONUMENTS.find(m => m.id === b.dataset.spot);
          if (mon) travelToMonument(mon);
          setMode('fps');
        }
        roadmapModal.classList.remove('open');
        showToast(`OBJECTIVE ZONE: ${b.dataset.mon}`);
      };
    });
    listEl.querySelectorAll('.rm-quiz').forEach(b => {
      b.onclick = () => {
        this.openQuizId = this.openQuizId === b.dataset.tid ? null : b.dataset.tid;
        this.renderModal();
      };
    });
    listEl.querySelectorAll('.quiz-opt').forEach(b => {
      b.onclick = () => {
        const task = sub.tasks.find(t => t.id === b.dataset.q);
        const idx = parseInt(b.dataset.idx, 10);
        if (idx === task.quiz.ans) {
          p.quizPassed[task.id] = true;
          this.openQuizId = null;
          this.save();
          showToast(`✓ CORRECT! ${task.quiz.why}`);
          this.evaluateWorldProgress();
        } else {
          showToast(`✗ Try again — Hint: ${task.quiz.why}`);
        }
      };
    });
  },

  wireCreatorUI() {
    const sel = document.getElementById('rm-subject-select');
    if (sel) sel.onchange = () => this.switchSubject(sel.value);

    const panel = document.getElementById('rm-creator-panel');
    const togglePanel = open => {
      this.creatorOpen = typeof open === 'boolean' ? open : !this.creatorOpen;
      if (panel) panel.classList.toggle('open', this.creatorOpen);
    };
    const addBtn = document.getElementById('rm-add-subject-btn');
    if (addBtn) addBtn.onclick = () => togglePanel();
    const closeC = document.getElementById('rmc-close');
    if (closeC) closeC.onclick = () => togglePanel(false);

    const tabF = document.getElementById('rmc-tab-form'), tabJ = document.getElementById('rmc-tab-json');
    const paneF = document.getElementById('rmc-pane-form'), paneJ = document.getElementById('rmc-pane-json');
    if (tabF && tabJ) {
      tabF.onclick = () => { tabF.classList.add('active'); tabJ.classList.remove('active'); paneF.style.display = 'flex'; paneJ.style.display = 'none'; };
      tabJ.onclick = () => { tabJ.classList.add('active'); tabF.classList.remove('active'); paneJ.style.display = 'flex'; paneF.style.display = 'none'; };
    }

    const renderDrafts = () => {
      const el = document.getElementById('rmc-draft-list');
      if (!el) return;
      el.textContent = this.draftLessons.length
        ? `Draft lessons queued (${this.draftLessons.length}): ` + this.draftLessons.map((l, i) => `${i+1}. ${l.lesson}`).join(' • ')
        : 'Draft lessons queued: 0 (tip: fill out a lesson below and click "+ Add Lesson" or click "Save & Play Subject")';
    };

    const collectCurrentLesson = () => {
      const lesson = (document.getElementById('rmc-lesson').value || '').trim();
      const q = (document.getElementById('rmc-q').value || '').trim();
      const opts = [0,1,2].map(i => (document.getElementById('rmc-opt' + i).value || '').trim()).filter(Boolean);
      if (!lesson || !q || opts.length < 2) return null;
      const spotEl = document.getElementById('rmc-spot');
      const spot = spotEl.value;
      const monLabel = spotEl.options[spotEl.selectedIndex].text.replace('Landmark: ', '');
      const trig = document.getElementById('rmc-trigger').value;
      return {
        lesson, spot, monument: monLabel,
        worldGoal: trig === 'always_ready' ? `Explore ${monLabel} or take the Lesson Check anytime` : `Complete 3D objective (${trig.replace('_', ' ')}) at ${monLabel}`,
        worldTrigger: trig,
        rewardScrap: 75, rewardCash: 3000, badge: `${lesson.slice(0, 22)} Badge`,
        quiz: {
          q, opts,
          ans: Math.min(opts.length - 1, parseInt(document.getElementById('rmc-ans').value, 10) || 0),
          why: (document.getElementById('rmc-why').value || '').trim() || 'Well done!'
        }
      };
    };

    const clearLessonFields = () => {
      ['rmc-lesson','rmc-q','rmc-opt0','rmc-opt1','rmc-opt2','rmc-why'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    };

    const addLBtn = document.getElementById('rmc-add-lesson');
    if (addLBtn) addLBtn.onclick = () => {
      const l = collectCurrentLesson();
      if (!l) { showToast('Enter a Lesson Title, Quiz Question, and at least 2 answer options!'); return; }
      this.draftLessons.push(l);
      clearLessonFields();
      renderDrafts();
      showToast(`+ Added "${l.lesson}" to draft (${this.draftLessons.length} total)`);
    };

    const saveFBtn = document.getElementById('rmc-save-form');
    if (saveFBtn) saveFBtn.onclick = () => {
      const name = (document.getElementById('rmc-name').value || '').trim();
      if (!name) { showToast('Enter a Subject Name first (e.g. "Python 101" or "US History")!'); return; }
      const pending = collectCurrentLesson();
      if (pending) { this.draftLessons.push(pending); clearLessonFields(); }
      if (!this.draftLessons.length) { showToast('Add at least 1 lesson & quiz question first!'); return; }
      try {
        const sub = CurriculumRegistry.saveCustomSubject({
          id: name.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '_' + Date.now().toString(36).slice(-3),
          name,
          icon: (document.getElementById('rmc-icon').value || '📚').trim() || '📚',
          tagline: (document.getElementById('rmc-tagline').value || '').trim() || `Custom community curriculum for ${name}`,
          author: 'You (Custom Subject)',
          tasks: this.draftLessons
        });
        this.draftLessons = [];
        document.getElementById('rmc-name').value = '';
        document.getElementById('rmc-tagline').value = '';
        renderDrafts();
        togglePanel(false);
        this.switchSubject(sub.id);
      } catch (err) {
        showToast('Could not save subject: ' + err.message);
      }
    };

    const tplBtn = document.getElementById('rmc-load-tpl');
    if (tplBtn) tplBtn.onclick = () => {
      document.getElementById('rmc-json-area').value = CurriculumRegistry.getStarterTemplateJSON();
      showToast('Loaded starter Curriculum JSON template — edit freely & click Import!');
    };

    const impBtn = document.getElementById('rmc-import-json');
    if (impBtn) impBtn.onclick = () => {
      try {
        const parsed = JSON.parse(document.getElementById('rmc-json-area').value);
        const sub = CurriculumRegistry.saveCustomSubject(parsed);
        togglePanel(false);
        this.switchSubject(sub.id);
      } catch (err) {
        showToast('Invalid JSON Curriculum Pack: ' + err.message);
      }
    };

    const expBtn = document.getElementById('rm-export-subject-btn');
    if (expBtn) expBtn.onclick = () => {
      const json = JSON.stringify(CurriculumRegistry.toSerializable(this.getActiveSubject()), null, 2);
      if (navigator.clipboard) navigator.clipboard.writeText(json).catch(() => {});
      document.getElementById('rmc-json-area').value = json;
      togglePanel(true);
      if (tabJ) tabJ.click();
      showToast('📋 Copied Subject JSON to clipboard & loaded in box — ready to share or open a GitHub PR!');
    };

    const delBtn = document.getElementById('rm-del-subject-btn');
    if (delBtn) delBtn.onclick = () => {
      const cur = this.getActiveSubject();
      if (!cur.isCustom) return;
      CurriculumRegistry.deleteCustomSubject(cur.id);
      this.syncUI();
      this.renderModal();
      showToast(`Deleted custom subject "${cur.name}"`);
    };
  }
};

const roadmapModal = document.getElementById('roadmap-modal');
function toggleRoadmap(force) {
  const open = typeof force === 'boolean' ? force : !roadmapModal.classList.contains('open');
  if (open) { closeAllModals('roadmap'); clearHeldKeys(); }
  roadmapModal.classList.toggle('open', open);
  if (open) RoadmapSystem.renderModal();
}
document.getElementById('btn-roadmap').onclick = () => toggleRoadmap(true);
document.getElementById('rank-strip').onclick = () => toggleRoadmap(true);
document.getElementById('roadmap-close').onclick = () => toggleRoadmap(false);
document.getElementById('rm-reset-btn').onclick = () => RoadmapSystem.resetAll();
RoadmapSystem.wireCreatorUI();
RoadmapSystem.load();

// =========================================================================
// 9C. QUANTINVESTS.COM HQ BUILDER, M&A SYNDICATE & AUTONOMOUS AI INVESTING ENGINE
// =========================================================================
const HQ_BUILDS = [
  {
    id: 'offices', name: 'Executive Glass Offices & Branded Lobby',
    desc: 'Construct glass-walled executive suites, slate floors, and the illuminated "QuantInvests.com — Where The Quant Invests For You" feature wall inside HQ.',
    cost: { scrap: 80, tech: 1, gpu: 0, fiber: 0, fuse: 0 },
    perk: '+15% AI Readiness • Branded HQ Interior'
  },
  {
    id: 'workstations', name: 'Quant Trading Workstations (6-Monitor PCs)',
    desc: 'Build 4 multi-monitor quant desks displaying live Candlestick, CI ±20 & Multiplier screens inside your HQ.',
    cost: { scrap: 120, tech: 2, gpu: 1, fiber: 0, fuse: 0 },
    perk: '+$350/sec Manual Quant Desk Alpha • +15% AI Compute'
  },
  {
    id: 'fiber', name: 'Co-Lo Optical Fiber Switch & NYSE Feed',
    desc: 'Install a glowing cyan fiber-optic rack linking QuantInvests HQ directly across Wall St to the NYSE matching engine.',
    cost: { scrap: 160, tech: 1, gpu: 0, fiber: 2, fuse: 1 },
    perk: '1.5x Desk Yield • Sub-ms Co-Lo Feed • +15% AI Compute'
  },
  {
    id: 'servers', name: 'Liquid-Cooled Server Rack Cluster (4x Blades)',
    desc: 'Assemble 4 obsidian-and-teal server blades with real-time telemetry LEDs along the east wall of your HQ.',
    cost: { scrap: 240, tech: 3, gpu: 2, fiber: 1, fuse: 0 },
    perk: '+25% AI Compute Power • Live Backtest Engine'
  },
  {
    id: 'gpuCluster', name: 'Tensor GPU Quant Supercluster',
    desc: 'Build twin neon-teal GPU compute monoliths in the rear server bay to train your autonomous investment model.',
    cost: { scrap: 360, tech: 4, gpu: 3, fiber: 2, fuse: 0 },
    perk: '+30% AI Compute Power • Unlocks Autonomous AI Core'
  },
  {
    id: 'aiCore', name: 'Autonomous QuantInvests AI Model Core',
    desc: 'Construct the floating holographic QuantInvests Neural Core in HQ center. Activates AUTONOMOUS AI INVESTING ("Where The Quant Invests For You")!',
    cost: { scrap: 450, tech: 4, gpu: 3, fiber: 2, fuse: 1 },
    reqBuilds: ['offices','workstations','fiber','servers','gpuCluster'],
    reqMnaCount: 2,
    perk: 'AUTONOMOUS AI INVESTS FOR YOU • Live Auto-Trading Feed & AUM Compounding!'
  }
];

const MNA_DEALS = [
  {
    id: 'mna_broker', name: 'Acquire: Bowling Green Retail Brokerage',
    monument: 'bull', targetPos: [-46, 138],
    cash: 15000, scrap: 100,
    grant: { gpu: 2, fiber: 1, tech: 2 }, yieldPerSec: 450,
    desc: 'Absorb retail order flow at Bowling Green. Upgrades QuantInvests HQ to Tier 2 (6-story glass fund tower) + supplies 2 GPUs.'
  },
  {
    id: 'mna_clearing', name: 'Acquire: Fulton Clearing & Fiber Exchange',
    monument: 'fulton', targetPos: [-20, -182],
    cash: 40000, scrap: 200,
    grant: { gpu: 1, fiber: 3, tech: 2 }, yieldPerSec: 1200,
    desc: 'Acquire underground fiber clearing infrastructure at Fulton Hub. Upgrades HQ to Tier 3 (14-story obsidian Quant Tower) + 3 Fiber Relays.'
  },
  {
    id: 'mna_prop', name: 'Acquire: Wall Street Prop Market Maker',
    monument: 'wtc', targetPos: [-172, -140],
    cash: 85000, scrap: 300,
    grant: { gpu: 4, fiber: 2, tech: 4 }, yieldPerSec: 2800,
    desc: 'Merge with a high-frequency market-making desk. Supplies 4 Tensor GPUs & satisfies the 2-deal M&A requirement for the AI Core!'
  },
  {
    id: 'mna_bank', name: 'Mega-Merger: Lower Manhattan Institutional Bank',
    monument: 'fed', targetPos: [94, -120],
    cash: 175000, scrap: 450, reqAI: true,
    grant: { gpu: 4, fiber: 4, tech: 6 }, yieldPerSec: 9500,
    desc: 'Consolidate Wall Street into the futuristic Tier 4 QUANTINVESTS.COM SPIRE ("Where The Quant Invests For You" sky-billboard) + 5x AI AUM compounding!'
  }
];

const AI_TICKERS = ['NVDA','AAPL','SPY','MSFT','AMD','LLY','JPM','META','QQQ','GS','XLE','TLT'];

// 18 Real-World Personal AI Hardware Components (4 Tiers: Motherboard -> AI Node -> 4U Server -> Private Datacenter)
// Full educational guide: docs/PERSONAL_AI_HARDWARE_BLUEPRINT.md
const AI_HW_PARTS = [
  // TIER 1: THE MOTHERBOARD & BARE-METAL CORE (6 Parts — builds physically on the HQ ESD Workbench!)
  {
    id: 'pcb', tier: 1, tierName: '1. Motherboard', name: 'E-ATX 12-Layer Server Motherboard PCB',
    spec: 'SSI-EEB • PCIe Gen5 Bifurcation (x16/x16/x16/x16)',
    why: 'The copper-trace nervous system linking CPU, RAM, NVMe drives, and GPUs with clean high-speed signal routing.',
    cost: { scrap: 25, tech: 0, gpu: 0, fiber: 0, fuse: 0 }, req: [],
    vramGB: 0, tokPerSec: 0, yieldPerSec: 35
  },
  {
    id: 'vrm', tier: 1, tierName: '1. Motherboard', name: '24+2 Phase 110A VRM Power Stage & Heatsinks',
    spec: 'DrMOS MOSFETs • Alloy Chokes • Solid Capacitors',
    why: 'Steps 12V PSU power down into ultra-clean ~1.1V at hundreds of amps so your AI CPU never crashes under sustained load.',
    cost: { scrap: 35, tech: 0, gpu: 0, fiber: 0, fuse: 0 }, req: ['pcb'],
    vramGB: 0, tokPerSec: 4, yieldPerSec: 45
  },
  {
    id: 'cpu', tier: 1, tierName: '1. Motherboard', name: 'Server Host CPU (128 PCIe Lanes) + PTM7950 Pad',
    spec: '96-Core Server CPU • 128 PCIe Gen5 Lanes',
    why: 'High PCIe lane count prevents bottlenecking multiple GPUs, NVMe SSDs, and 100GbE NICs while running OS & agent tools.',
    cost: { scrap: 55, tech: 1, gpu: 0, fiber: 0, fuse: 0 }, req: ['vrm'],
    vramGB: 0, tokPerSec: 12, yieldPerSec: 85
  },
  {
    id: 'ram', tier: 1, tierName: '1. Motherboard', name: '256GB ECC DDR5 8-Channel System RAM',
    spec: '8×32GB DDR5-5600 ECC Registered',
    why: 'Error-Correcting Code (ECC) catches single-bit flips during 24/7 AI runs and holds large RAG indexes & context overflow.',
    cost: { scrap: 60, tech: 1, gpu: 0, fiber: 0, fuse: 0 }, req: ['cpu'],
    vramGB: 16, tokPerSec: 10, yieldPerSec: 95
  },
  {
    id: 'nvme', tier: 1, tierName: '1. Motherboard', name: 'Twin Enterprise NVMe Gen5 SSDs (Power-Loss Safe)',
    spec: '2×8TB Gen5 • 14,000 MB/s Read • Hardware PLP',
    why: 'Loads massive 70B–405B parameter model checkpoints into VRAM in seconds and protects vector DB writes on sudden power loss.',
    cost: { scrap: 65, tech: 1, gpu: 0, fiber: 0, fuse: 0 }, req: ['pcb'],
    vramGB: 0, tokPerSec: 8, yieldPerSec: 90
  },
  {
    id: 'bmc', tier: 1, tierName: '1. Motherboard', name: 'BIOS/UEFI Flash + Out-of-Band BMC/IPMI Controller',
    spec: 'Redfish / IPMI • Above 4G Decoding • Resizable BAR',
    why: 'An independent tiny computer on the motherboard letting you reboot, view BIOS & monitor temps remotely without a monitor.',
    cost: { scrap: 45, tech: 0, gpu: 0, fiber: 0, fuse: 0 }, req: ['pcb'],
    vramGB: 0, tokPerSec: 5, yieldPerSec: 70
  },

  // TIER 2: MULTI-GPU PERSONAL AI COMPUTE NODE (4 Parts — towers right onto the ESD Workbench!)
  {
    id: 'gpuRig', tier: 2, tierName: '2. AI Node', name: 'Dual High-VRAM Tensor GPUs + Gen5 Risers',
    spec: '2×48GB = 96GB VRAM • 2.4 TB/s Bandwidth',
    why: 'The #1 AI engine: VRAM capacity decides how smart/large a model fits; memory bandwidth directly drives tokens/sec!',
    cost: { scrap: 110, tech: 1, gpu: 1, fiber: 0, fuse: 0 }, req: ['cpu', 'ram'],
    vramGB: 96, tokPerSec: 85, yieldPerSec: 260
  },
  {
    id: 'nvlink', tier: 2, tierName: '2. AI Node', name: 'NVLink / PCIe P2P Inter-GPU Fabric Bridge',
    spec: '900 GB/s Bi-Directional Tensor Parallel Link',
    why: 'Pools memory across multiple GPUs so massive models split seamlessly across cards with near-zero communication lag.',
    cost: { scrap: 95, tech: 1, gpu: 0, fiber: 1, fuse: 0 }, req: ['gpuRig'],
    vramGB: 32, tokPerSec: 55, yieldPerSec: 210
  },
  {
    id: 'psu', tier: 2, tierName: '2. AI Node', name: '2400W 80+ Titanium PSU & 12V-2x6 Harnesses',
    spec: '96% Efficiency • Dedicated Non-Daisy-Chained Rails',
    why: 'Converts wall AC into rock-solid DC power and handles transient millisecond GPU power spikes cleanly without tripping.',
    cost: { scrap: 85, tech: 1, gpu: 0, fiber: 0, fuse: 1 }, req: ['vrm'],
    vramGB: 0, tokPerSec: 18, yieldPerSec: 165
  },
  {
    id: 'cooling', tier: 2, tierName: '2. AI Node', name: 'Open-Loop Liquid Cooling (Copper Blocks & Radiator)',
    spec: '480mm Radiator • D5 Pump • QDC Fittings • 1.8kW Thermal',
    why: 'Every watt of GPU power becomes heat (~3.41 BTU/hr per watt); liquid loops keep silicon cool at full boost 24/7.',
    cost: { scrap: 100, tech: 2, gpu: 0, fiber: 0, fuse: 0 }, req: ['gpuRig', 'psu'],
    vramGB: 0, tokPerSec: 42, yieldPerSec: 220
  },

  // TIER 3: 4U RACKMOUNT AI SERVER & OPTICAL CLUSTER (4 Parts — builds the 42U Rack in HQ SE Corner!)
  {
    id: 'chassis4u', tier: 3, tierName: '3. 4U Server', name: '4U Rackmount Multi-GPU Chassis + 42U Cabinet',
    spec: '19" Standard • Sliding Rails • Hot-Swap N+1 CRPS PSUs',
    why: 'Standardized datacenter rack enclosure with front-to-back high-pressure airflow and redundant hot-swap power modules.',
    cost: { scrap: 150, tech: 2, gpu: 1, fiber: 0, fuse: 0 }, req: ['cooling'],
    vramGB: 96, tokPerSec: 75, yieldPerSec: 420
  },
  {
    id: 'nic100g', tier: 3, tierName: '3. 4U Server', name: '100GbE / InfiniBand SmartNIC + QSFP28 Optics',
    spec: 'RDMA RoCEv2 • OS2/OM4 Glass Optical Transceivers',
    why: 'Replaces 1GbE copper bottlenecks with laser-speed optical RDMA so multiple AI servers act as one unified cluster.',
    cost: { scrap: 140, tech: 1, gpu: 0, fiber: 2, fuse: 0 }, req: ['chassis4u'],
    vramGB: 64, tokPerSec: 65, yieldPerSec: 390
  },
  {
    id: 'torSwitch', tier: 3, tierName: '3. 4U Server', name: 'Top-of-Rack (ToR) 400GbE Managed Switch & Patch',
    spec: 'Cut-Through L2/L3 • VLAN Isolated (Mgmt / Compute / WAN)',
    why: 'Non-blocking optical switching fabric linking compute nodes, storage arrays, and out-of-band BMC management cleanly.',
    cost: { scrap: 160, tech: 2, gpu: 0, fiber: 2, fuse: 0 }, req: ['nic100g'],
    vramGB: 0, tokPerSec: 55, yieldPerSec: 440
  },
  {
    id: 'zfsNas', tier: 3, tierName: '3. 4U Server', name: '24-Bay Shared NVMe ZFS Storage & Vector DB Array',
    spec: 'RAID-Z2 • Immutable Snapshots • 100GbE NFS Mount',
    why: 'Centralizes terabytes of RAG embeddings, training datasets, and model weights with automatic bit-rot scrubbing.',
    cost: { scrap: 180, tech: 2, gpu: 1, fiber: 1, fuse: 0 }, req: ['nvme', 'chassis4u'],
    vramGB: 64, tokPerSec: 48, yieldPerSec: 510
  },

  // TIER 4: PRIVATE PERSONAL AI DATACENTER (4 Parts — complete 24/7 Sovereign AI Operations!)
  {
    id: 'subpanel240v', tier: 4, tierName: '4. Datacenter', name: 'Dedicated 240V / 3-Phase Sub-Panel & Metered PDUs',
    spec: 'A+B Dual Power Feeds • 80% Continuous Load Spec',
    why: '240V/3-phase circuits cut amperage in half vs 120V wall outlets, letting full multi-GPU racks run safely and efficiently.',
    cost: { scrap: 190, tech: 2, gpu: 0, fiber: 0, fuse: 2 }, req: ['chassis4u'],
    vramGB: 0, tokPerSec: 30, yieldPerSec: 600
  },
  {
    id: 'upsBattery', tier: 4, tierName: '4. Datacenter', name: 'Online Double-Conversion UPS & Automatic Transfer',
    spec: 'Zero-ms Battery Failover • Pure Sine Wave • +25% Crash Shield',
    why: 'Guarantees zero-millisecond power failover during Manhattan grid blackouts so AI runs & databases never corrupt!',
    cost: { scrap: 220, tech: 2, gpu: 0, fiber: 1, fuse: 2 }, req: ['subpanel240v'],
    vramGB: 0, tokPerSec: 25, yieldPerSec: 750
  },
  {
    id: 'cduChiller', tier: 4, tierName: '4. Datacenter', name: 'Hot/Cold-Aisle Liquid Chiller Manifold (CDU)',
    spec: 'Direct-to-Chip Cooling • PUE 1.12 • Leak & Humidity Sensors',
    why: 'Rejects tens of thousands of BTU/hr outside your datacenter so dense Tensor racks run silently at peak clocks 24/7.',
    cost: { scrap: 260, tech: 3, gpu: 1, fiber: 1, fuse: 0 }, req: ['cooling', 'torSwitch'],
    vramGB: 128, tokPerSec: 95, yieldPerSec: 950
  },
  {
    id: 'localStack', tier: 4, tierName: '4. Datacenter', name: 'Sovereign Local AI Stack (vLLM / llama.cpp / Agents)',
    spec: 'FP8/INT4 Quantization • Private Vector RAG • Zero-Trust VPN',
    why: 'Brings the entire datacenter to life with 100% private local LLM inference, autonomous agents, and zero cloud API lock-in!',
    cost: { scrap: 320, tech: 3, gpu: 2, fiber: 2, fuse: 1 }, req: ['zfsNas', 'upsBattery', 'cduChiller'],
    vramGB: 256, tokPerSec: 180, yieldPerSec: 2400
  }
];

const DESIGN_THEMES = {
  cyber:    { id: 'cyber',    name: 'Cyberpunk Quant',      floor: 'slate',   accent: 'cyan',    light: 'tactical', hex: '#00f2fe' },
  mahogany: { id: 'mahogany', name: 'Wall St Mahogany',     floor: 'walnut',  accent: 'gold',    light: 'warm',     hex: '#f5c841' },
  cleanlab: { id: 'cleanlab', name: 'Clean-Room AI Lab',    floor: 'raised',  accent: 'arctic',  light: 'studio',   hex: '#38bdf8' },
  crimson:  { id: 'crimson',  name: 'Noir Crimson Lounge',  floor: 'marble',  accent: 'crimson', light: 'moody',    hex: '#ff4d5a' }
};
const DESIGN_FLOORS = {
  slate:  { name: 'Obsidian Slate',        mat: 'floorTile', col: [0.22, 0.27, 0.34], tile: 5 },
  marble: { name: 'Italian Marble',        mat: 'marble',    col: [0.84, 0.82, 0.78], tile: 5 },
  walnut: { name: 'Warm Walnut Hardwood',  mat: 'woodPanel', col: [0.86, 0.74, 0.60], tile: 6 },
  raised: { name: 'Datacenter Perf-Tile',  mat: 'grate',     col: [0.58, 0.68, 0.76], tile: 9 }
};
const DESIGN_ACCENTS = {
  cyan:    { name: 'Electric Cyan', hex: '#00f2fe', rgb: [0.00, 0.95, 1.00] },
  emerald: { name: 'Emerald Alpha', hex: '#00e676', rgb: [0.00, 0.92, 0.48] },
  gold:    { name: 'Bullion Gold',  hex: '#f5c841', rgb: [0.96, 0.78, 0.25] },
  violet:  { name: 'Hyper Violet',  hex: '#a855f7', rgb: [0.66, 0.33, 0.97] },
  crimson: { name: 'Noir Crimson',  hex: '#ff4d5a', rgb: [1.00, 0.30, 0.35] },
  arctic:  { name: 'Arctic White',  hex: '#e2f4ff', rgb: [0.86, 0.95, 1.00] }
};
const DESIGN_LIGHTS = {
  studio:   { name: 'Bright Studio',   col: [0.96, 0.98, 1.00], em: 1.00 },
  tactical: { name: 'Tactical Cyan',   col: [0.76, 0.96, 1.00], em: 0.92 },
  warm:     { name: 'Warm Executive',  col: [1.00, 0.88, 0.66], em: 0.90 },
  moody:    { name: 'Moody Cold-Aisle',col: [0.42, 0.74, 1.00], em: 0.82 }
};
const DESIGN_CATALOG = [
  // OFFICE INTERIOR PIECES (7)
  { id: 'partners_desk', cat: 'office', icon: '🏛️', short: 'PARTNER', name: 'Wall St Double-Pedestal Partner\'s Desk', cost: 35, yieldPerSec: 75, desc: 'Blueprint mahogany partner\'s desk w/ 3-panel leather inlay, fluted pilasters, brass bail pulls & banker\'s lamp.' },
  { id: 'exec_desk',  cat: 'office', icon: '🖥️', short: 'DESK',   name: 'Executive Glass Desk & Dual Monitors', cost: 25, yieldPerSec: 45,  desc: 'Walnut/steel executive workstation with glowing twin live screens & leather chair.' },
  { id: 'lounge',     cat: 'office', icon: '🛋️', short: 'SOFA',   name: 'Wall St Leather Lounge & Table',       cost: 20, yieldPerSec: 30,  desc: 'Client lounge sofa, accent rug & glass coffee table for investor meetings.' },
  { id: 'planter',    cat: 'office', icon: '🌿', short: 'TREE',   name: 'Illuminated Indoor Ficus Planter',     cost: 15, yieldPerSec: 20,  desc: 'Architectural stone planter with organic multi-cluster foliage & LED collar.' },
  { id: 'espresso',   cat: 'office', icon: '☕', short: 'CAFE',   name: 'Espresso & Cold-Brew Break Bar',       cost: 30, yieldPerSec: 50,  desc: 'Marble counter, brushed-steel espresso machine & mugs for late-night quant sprints.' },
  { id: 'glass_wall', cat: 'office', icon: '🪟', short: 'GLASS',  name: 'Frosted Glass Office Divider Wall',    cost: 15, yieldPerSec: 15,  desc: 'Build custom glass conference rooms, private partner offices & hallways!' },
  { id: 'trophy',     cat: 'office', icon: '🏆', short: 'GOLD',   name: 'Gold Bullion & Holo Pedestal',         cost: 35, yieldPerSec: 60,  desc: 'Museum-lit obsidian display pedestal showcasing a 999.9 AU ingot & holo beacon.' },
  // DATACENTER INTERIOR PIECES (6)
  { id: 'gpu_rack',   cat: 'dc',     icon: '🗄️', short: 'RACK',   name: '42U Liquid-Cooled GPU Server Rack',    cost: 45, yieldPerSec: 110, desc: 'Full-height obsidian 42U rack populated with glowing Tensor GPU blades & exhaust.' },
  { id: 'cold_aisle', cat: 'dc',     icon: '❄️', short: 'AISLE',  name: 'Cold-Aisle Glass Containment Pod',     cost: 25, yieldPerSec: 55,  desc: 'Clean-room containment barrier with arctic-blue airflow LED header strip.' },
  { id: 'fiber_tray', cat: 'dc',     icon: '🔌', short: 'FIBER',  name: 'Overhead Optical Fiber Cable Tray',    cost: 20, yieldPerSec: 40,  desc: 'Overhead yellow/cyan optical fiber ladder gantry spanning above your racks.' },
  { id: 'crac_unit',  cat: 'dc',     icon: '🌬️', short: 'CRAC',   name: 'Datacenter CRAC Thermal Chiller',      cost: 40, yieldPerSec: 95,  desc: 'High-capacity air/liquid cooling handler with chilled intake louvers & status panel.' },
  { id: 'ups_bank',   cat: 'dc',     icon: '🔋', short: 'UPS',    name: 'Online UPS Battery Bank Cabinet',      cost: 35, yieldPerSec: 80,  desc: 'Armored lithium-ion battery backup cabinet with glowing emerald 100% status bar.' },
  { id: 'noc_kiosk',  cat: 'dc',     icon: '📡', short: 'NOC',    name: 'NOC 3-Screen Telemetry Pillar',        cost: 40, yieldPerSec: 90,  desc: 'Freestanding Network Operations Center monitoring kiosk with live screens.' }
];
const HQ_GRID_RESERVED = {
  '3,0': '🚪 DOOR', '4,0': '🚪 DOOR',
  '3,1': '🖥️ DESK', '4,1': '🖥️ DESK',
  '5,0': '🔧 LAB',  '6,0': '🔧 LAB',
  '3,6': '📺 WALL', '4,6': '📺 WALL',
  '7,6': '🗄️ 42U',  '0,6': '💼 SEED'
};

// Exact 3D Raycast Hitboxes for all 18 Mounted Personal AI Hardware Parts (ESD Workbench + SE 42U Rack)
const HW_3D_HITBOXES = {
  pcb:          { cx: 46.42, cy: 1.535, cz: 47.00, rx: 0.72, ry: 0.04, rz: 0.50, prio: 1 },
  vrm:          { cx: 45.98, cy: 1.615, cz: 46.78, rx: 0.28, ry: 0.12, rz: 0.34, prio: 3 },
  cpu:          { cx: 46.18, cy: 1.595, cz: 46.98, rx: 0.16, ry: 0.08, rz: 0.18, prio: 5 },
  ram:          { cx: 46.18, cy: 1.665, cz: 46.98, rx: 0.36, ry: 0.10, rz: 0.20, prio: 3 },
  nvme:         { cx: 46.68, cy: 1.585, cz: 47.00, rx: 0.20, ry: 0.07, rz: 0.24, prio: 4 },
  bmc:          { cx: 45.92, cy: 1.585, cz: 47.32, rx: 0.12, ry: 0.08, rz: 0.12, prio: 5 },
  gpuRig:       { cx: 46.66, cy: 1.760, cz: 46.92, rx: 0.42, ry: 0.22, rz: 0.26, prio: 3 },
  nvlink:       { cx: 46.78, cy: 1.960, cz: 46.92, rx: 0.14, ry: 0.07, rz: 0.24, prio: 5 },
  psu:          { cx: 45.02, cy: 1.660, cz: 47.22, rx: 0.28, ry: 0.18, rz: 0.26, prio: 4 },
  cooling:      { cx: 46.60, cy: 1.860, cz: 46.44, rx: 0.62, ry: 0.35, rz: 0.12, prio: 3 },
  chassis4u:    { cx: 51.05, cy: 1.450, cz: 63.55, rx: 0.82, ry: 0.55, rz: 0.94, prio: 1 },
  nic100g:      { cx: 50.28, cy: 2.550, cz: 64.15, rx: 0.24, ry: 1.15, rz: 0.25, prio: 4 },
  torSwitch:    { cx: 50.30, cy: 3.680, cz: 63.55, rx: 0.28, ry: 0.26, rz: 0.82, prio: 4 },
  zfsNas:       { cx: 50.30, cy: 2.550, cz: 63.55, rx: 0.26, ry: 0.48, rz: 0.82, prio: 3 },
  subpanel240v: { cx: 52.12, cy: 2.250, cz: 63.55, rx: 0.28, ry: 0.90, rz: 0.62, prio: 3 },
  upsBattery:   { cx: 51.10, cy: 1.450, cz: 61.85, rx: 0.72, ry: 1.00, rz: 0.58, prio: 3 },
  cduChiller:   { cx: 51.10, cy: 1.550, cz: 65.25, rx: 0.72, ry: 1.10, rz: 0.58, prio: 3 },
  localStack:   { cx: 51.00, cy: 4.600, cz: 63.55, rx: 0.65, ry: 0.60, rz: 0.90, prio: 4 }
};

// Step 87: 4F ESD Server Construction Workbench Open 4U Chassis Component Hitboxes (wbX=40.0, wbZ=61.4, mineY=14.0)
// Aiming at any physical component on the open 4U chassis highlights it & opens its matching Tier 1–4 Hardware Lab on [E]!
const HW_4F_BENCH_HITBOXES = {
  chassis4u:  { cx: 39.88, cy: 15.085, cz: 61.36, rx: 0.64, ry: 0.13, rz: 0.43, prio: 1 },
  pcb:        { cx: 39.80, cy: 15.025, cz: 61.40, rx: 0.42, ry: 0.04, rz: 0.32, prio: 2 },
  cpu:        { cx: 39.76, cy: 15.115, cz: 61.48, rx: 0.25, ry: 0.10, rz: 0.12, prio: 5 },
  ram:        { cx: 39.76, cy: 15.090, cz: 61.36, rx: 0.26, ry: 0.08, rz: 0.10, prio: 4 },
  nvme:       { cx: 39.88, cy: 15.085, cz: 60.96, rx: 0.62, ry: 0.10, rz: 0.05, prio: 4 },
  gpuRig:     { cx: 40.26, cy: 15.150, cz: 61.42, rx: 0.22, ry: 0.14, rz: 0.24, prio: 5 },
  psu:        { cx: 39.39, cy: 15.090, cz: 61.52, rx: 0.10, ry: 0.10, rz: 0.20, prio: 5 },
  cooling:    { cx: 39.88, cy: 15.100, cz: 61.12, rx: 0.50, ry: 0.10, rz: 0.06, prio: 4 },
  nic100g:    { cx: 40.35, cy: 14.360, cz: 61.45, rx: 0.30, ry: 0.12, rz: 0.30, prio: 3 },
  localStack: { cx: 41.48, cy: 15.360, cz: 61.56, rx: 0.56, ry: 0.33, rz: 0.12, prio: 4 }
};

// Step 106: Interactive 4F QIIQ & ConEd Substation 26-Item Facility Electrical Chain Telemetry Nodes!
const FACILITY_CHAIN_NODES = [
  {
    id: 'pdu_ab_west', zone: '4f', blueprintRef: 'BLUEPRINT #18, #22–23', tierLabel: 'TIER 5 • 42U RACK PDU & GROUNDING',
    short: 'West 42U Dual 0U A/B PDUs', name: '42U Cabinet • Dual 0U Switched PDUs (Feed A/B) & Copper Busbar',
    spec: '208V/415V 3-Phase • IEC C19/C21 • Vertical Tin-Plated Copper Ground',
    why: 'Balances L1/L2/L3 across redundant A/B feeds with per-outlet kWh metering and low-impedance ESD bonding.',
    box: { cx: 32.4, cy: 15.35, cz: 56.0, rx: 0.95, ry: 1.25, rz: 5.8, prio: 2 },
    getTelemetry() {
      const q = typeof QIIQSystem !== 'undefined' ? QIIQSystem : null;
      const lb = q && q.getLoadBalanceStats ? q.getLoadBalanceStats() : null;
      const rigs = q ? q.rigs.filter(r => r.rack >= 0 && r.rack < 4).length : 0;
      const kw = lb ? lb.westKw.toFixed(1) : (6.4 + rigs * 2.8).toFixed(1);
      const pct = lb ? lb.westPct : Math.min(98, Math.round((parseFloat(kw) / 48.0) * 100));
      const surging = q && q.stressActive && q.stressSide === 'west';
      const online = typeof PowerGridSystem === 'undefined' || PowerGridSystem.gridPowered;
      return {
        status: surging ? `⚠ BREAKER SURGE (${pct}% > 80%!) — [E] EPO RESET` : (online ? `● FEED A/B BALANCED (${pct}% LOAD)` : '⚠ BATTERY RIDE-THROUGH'),
        metrics: `${kw} kW Draw • 80% Breaker Margin: ${Math.max(0, 80 - pct)}% • PF 0.99 • <0.1Ω Ground`
      };
    }
  },
  {
    id: 'pdu_ab_east', zone: '4f', blueprintRef: 'BLUEPRINT #18, #22–23', tierLabel: 'TIER 5 • 42U RACK PDU & GROUNDING',
    short: 'East 42U Dual 0U A/B PDUs', name: '42U Cabinet • Dual 0U Switched PDUs (Feed A/B) & Copper Busbar',
    spec: '208V/415V 3-Phase • IEC C19/C21 • Vertical Tin-Plated Copper Ground',
    why: 'Dual independent A-Feed (Red) & B-Feed (Blue) vertical PDUs keep every GPU node alive if either utility feed trips.',
    box: { cx: 47.6, cy: 15.35, cz: 56.0, rx: 0.95, ry: 1.25, rz: 5.8, prio: 2 },
    getTelemetry() {
      const q = typeof QIIQSystem !== 'undefined' ? QIIQSystem : null;
      const lb = q && q.getLoadBalanceStats ? q.getLoadBalanceStats() : null;
      const rigs = q ? q.rigs.filter(r => r.rack >= 4 && r.rack < 8).length : 0;
      const kw = lb ? lb.eastKw.toFixed(1) : (6.4 + rigs * 2.8).toFixed(1);
      const pct = lb ? lb.eastPct : Math.min(98, Math.round((parseFloat(kw) / 48.0) * 100));
      const surging = q && q.stressActive && q.stressSide === 'east';
      const online = typeof PowerGridSystem === 'undefined' || PowerGridSystem.gridPowered;
      return {
        status: surging ? `⚠ BREAKER SURGE (${pct}% > 80%!) — [E] EPO RESET` : (online ? `● FEED A/B BALANCED (${pct}% LOAD)` : '⚠ BATTERY RIDE-THROUGH'),
        metrics: `${kw} kW Draw • 80% Breaker Margin: ${Math.max(0, 80 - pct)}% • PF 0.99 • <0.1Ω Ground`
      };
    }
  },
  {
    id: 'fiber_tray_400g', zone: '4f', blueprintRef: 'BLUEPRINT #20–21', tierLabel: 'TIER 4 • 400G OPTICAL FABRIC',
    short: 'Overhead Yellow 400G OS2 Fiber Tray', name: 'Overhead Yellow OS2 Fiber Raceway & ToR 400GbE Leaf Fabric',
    spec: '400G OSFP / QSFP112 RoCEv2 & InfiniBand NDR • LC/MPO Trunks',
    why: 'Separates high-radix 400G optical patch trunks cleanly above cold-aisle skylights for 1:1 GPU-to-NIC rail sync.',
    box: { cx: 40.0, cy: 17.05, cz: 56.0, rx: 8.8, ry: 0.45, rz: 6.2, prio: 1 },
    getTelemetry() {
      const q = typeof QIIQSystem !== 'undefined' ? QIIQSystem : null;
      const links = 8 + (q ? q.rigs.length * 2 : 0);
      return {
        status: '● 400G FABRIC LOCKED',
        metrics: `${links} Active OS2 Links • ${(links * 0.4).toFixed(1)} Tbps Bisection • 1.8 µs Latency`
      };
    }
  },
  {
    id: 'cold_aisle_crac', zone: '4f', blueprintRef: 'BLUEPRINT #13–17', tierLabel: 'TIER 3 • THERMAL & COLD-AISLE LOOP',
    short: 'CRAC Chiller & Cold-Aisle Containment', name: 'Perimeter CRAC Air-Handling Chiller & Glass Cold-Aisle Loop',
    spec: 'Raised Perforated Grates • Nickel Cold Plates • Dripless QDCs • Dual D5',
    why: 'Isolates 21°C cold-aisle supply air under glass skylight canopies while chilled water manifolds reject 130+ kW.',
    box: { cx: 28.4, cy: 15.55, cz: 56.0, rx: 1.5, ry: 1.65, rz: 6.6, prio: 3 },
    getTelemetry() {
      const q = typeof QIIQSystem !== 'undefined' ? QIIQSystem : null;
      const cryo = q ? Math.round(q.cryo) : 100;
      const supplyC = (20.4 + (100 - cryo) * 0.14).toFixed(1);
      return {
        status: cryo > 25 ? `● COLD AISLE OPTIMAL (${cryo}% CRYO)` : '⚠ LOW CRYO COOLANT',
        metrics: `Supply ${supplyC}°C • ΔT 11.8°C • PUE 1.12 • Leak Rope: DRY ✓`
      };
    }
  },
  {
    id: 'busway_480v', zone: '4f', blueprintRef: 'BLUEPRINT #25', tierLabel: 'TIER 5 • 480V 3-PHASE BUSWAY',
    short: 'Cobalt-Blue 480V Overhead Busway', name: 'Cobalt-Blue 480Y/277V 3-Phase Overhead Power Busway & RPP',
    spec: '480V 3-Phase Copper Busway • Overhead Tap-Off Boxes → 208V/415V PDUs',
    why: 'Feeds every 42U rack row from overhead tap-off breakers sized at 80% continuous AI training load.',
    box: { cx: 40.0, cy: 17.10, cz: 45.2, rx: 11.5, ry: 0.55, rz: 1.4, prio: 2 },
    getTelemetry() {
      const q = typeof QIIQSystem !== 'undefined' ? QIIQSystem : null;
      const totalKw = (14.2 + (q ? q.rigs.length * 2.8 : 0)).toFixed(1);
      return {
        status: '● 480Y/277V BUS ENERGIZED',
        metrics: `4F Facility Load: ${totalKw} kW • 3-Phase Balanced • TVSS Armed ✓`
      };
    }
  },
  {
    id: 'coned_xfmr', zone: 'coned', blueprintRef: 'BLUEPRINT #25', tierLabel: 'TIER 5 • UTILITY SUBSTATION',
    short: 'ConEd 13.8kV Step-Down Transformer', name: 'ConEd 13.8 kV → 480Y/277V 3-Phase Step-Down Transformer',
    spec: 'Medium-Voltage Switchgear • Oil-Cooled Radiators • 80% Continuous Rated',
    why: 'Steps Lower Manhattan utility grid medium voltage down to 480V 3-phase for QuantHQ & Financial District feeds.',
    box: { cx: 78.0, cy: 2.35, cz: 2.5, rx: 6.2, ry: 2.15, rz: 5.2, prio: 2 },
    getTelemetry() {
      const pg = typeof PowerGridSystem !== 'undefined' ? PowerGridSystem : null;
      const fuses = pg ? pg.getTotalFuses() : 0;
      return {
        status: (pg && pg.isIslandOnline()) ? '● 13.8 kV → 480V ONLINE ⚡' : `⏳ STANDBY (${fuses}/2 HEAVY FUSES)`,
        metrics: `Grid Input: 13.8 kV • Output: 480Y/277V • Heavy Fuses: ${fuses}/2 • Harmonic Filter ON`
      };
    }
  },
  {
    id: 'coned_ats_ups', zone: 'coned', blueprintRef: 'BLUEPRINT #24 & #26', tierLabel: 'TIER 5 • 2N ATS, LiFePO₄ UPS & EPO',
    short: '2N ATS, Online LiFePO₄ UPS & EPO', name: '2N Automatic Transfer Switch (ATS), Online LiFePO₄ UPS & EPO',
    spec: 'Double-Conversion LiFePO₄ Bank • 2N Generator Transfer • Shunt-Trip EPO',
    why: 'Bridges utility brownouts with 15-min zero-transfer LiFePO₄ ride-through until backup generators synchronize.',
    box: { cx: 78.0, cy: 2.10, cz: 11.8, rx: 5.6, ry: 1.95, rz: 3.6, prio: 1 },
    getTelemetry() {
      const pg = typeof PowerGridSystem !== 'undefined' ? PowerGridSystem : null;
      const q = typeof QIIQSystem !== 'undefined' ? QIIQSystem : null;
      const pct = pg ? Math.round(((pg.batteryCharge || 0) / Math.max(1, (typeof BATTERY_SPECS !== 'undefined' && BATTERY_SPECS[pg.batteryTier] ? BATTERY_SPECS[pg.batteryTier].cap : 400))) * 100) : 100;
      const surging = q && q.stressActive;
      return {
        status: surging ? '🔴 EPO / ATS RESET REQUIRED — PRESS [E]!' : ((pg && pg.isIslandOnline()) ? '● 2N A/B REDUNDANT ARMED' : '● UPS RIDE-THROUGH READY'),
        metrics: `HQ Battery Reserve: ${pct}% • Ride-Through: 15 min • ${surging ? `SURGE: ${q.stressSide.toUpperCase()} PDU (${Math.ceil(q.stressTimer)}s)` : 'VESDA / EPO: ARMED ✓'}`
      };
    }
  }
];

const QuantHQSystem = {
  built: {},
  acquired: {},
  hw: {},
  salvaged: {},
  inspectedPart: null,
  design: { floor: 'slate', accent: 'cyan', light: 'tactical', items: [] }, // items: [{ c, r, id, rot }]
  selectedCatalogId: 'exec_desk',
  placeRot: 0,
  designCatFilter: 'all',
  hwTierFilter: 'all',
  tab: 'build',
  drawsInt: [],
  drawsTop: [],
  aiTickTimer: 0,
  passiveTimer: 0,
  recentTrades: [],

  load() {
    try {
      const raw = localStorage.getItem('nyse_rust_qihq_v1');
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.built) this.built = d.built;
      if (d.acquired) this.acquired = d.acquired;
      if (d.hw) this.hw = d.hw;
      if (d.salvaged) this.salvaged = d.salvaged;
      if (d.design) {
        this.design = {
          floor: DESIGN_FLOORS[d.design.floor] ? d.design.floor : 'slate',
          accent: DESIGN_ACCENTS[d.design.accent] ? d.design.accent : 'cyan',
          light: DESIGN_LIGHTS[d.design.light] ? d.design.light : 'tactical',
          items: Array.isArray(d.design.items) ? d.design.items : []
        };
      }
      if (d.inv) Object.assign(MonumentSystem.inv, d.inv);
      if (typeof d.scrap === 'number') player.scrap = Math.max(player.scrap, d.scrap);
    } catch (_) {}
  },
  save() {
    try {
      localStorage.setItem('nyse_rust_qihq_v1', JSON.stringify({
        built: this.built, acquired: this.acquired, hw: this.hw, salvaged: this.salvaged, design: this.design,
        inv: MonumentSystem.inv, scrap: player.scrap
      }));
    } catch (_) {}
  },
  getDesignYield() {
    let y = 0;
    for (const it of (this.design.items || [])) {
      const cat = DESIGN_CATALOG.find(x => x.id === it.id);
      if (cat) y += cat.yieldPerSec;
    }
    return y;
  },
  applyDesignTheme(themeId) {
    const th = DESIGN_THEMES[themeId];
    if (!th) return;
    this.design.floor = th.floor;
    this.design.accent = th.accent;
    this.design.light = th.light;
    this.rebuild3D();
    this.save();
    this.renderModal();
    if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    showToast(`🎨 HQ INTERIOR THEME APPLIED: ${th.name.toUpperCase()}!`);
  },
  setDesignStyle(key, val) {
    this.design[key] = val;
    this.rebuild3D();
    this.save();
    this.renderModal();
  },
  clickDesignCell(c, r) {
    const key = `${c},${r}`;
    if (HQ_GRID_RESERVED[key]) { showToast('Reserved architectural doorway / workbench zone!'); return; }
    const idx = this.design.items.findIndex(x => x.c === c && x.r === r);
    if (idx >= 0) {
      const removed = this.design.items.splice(idx, 1)[0];
      const cat = DESIGN_CATALOG.find(x => x.id === removed.id);
      if (cat) player.scrap += cat.cost; // 100% Scrap refund when redesigning!
      this.rebuild3D();
      this.save();
      this.renderModal();
      showToast(`♻️ REMOVED ${cat ? cat.name.toUpperCase() : 'ITEM'} (+${cat ? cat.cost : 0} SCRAP REFUNDED)`);
      return;
    }
    const cat = DESIGN_CATALOG.find(x => x.id === this.selectedCatalogId);
    if (!cat) return;
    if (player.scrap < cat.cost) { showToast(`Need ${cat.cost} SCRAP to place ${cat.name} (loot crates or recycle Tech Trash!).`); return; }
    player.scrap -= cat.cost;
    this.design.items.push({ c, r, id: cat.id, rot: this.placeRot });
    this.rebuild3D();
    this.save();
    this.renderModal();
    if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('hq_action');
    showToast(`🎨 PLACED ${cat.name.toUpperCase()} IN HQ (+$${cat.yieldPerSec}/s)`);
  },
  applyLayoutTemplate(kind) {
    // Refund existing custom items first so swapping templates is always fair & zero-loss!
    for (const it of this.design.items) {
      const cat = DESIGN_CATALOG.find(x => x.id === it.id);
      if (cat) player.scrap += cat.cost;
    }
    this.design.items = [];
    if (kind === 'clear') {
      this.rebuild3D(); this.save(); this.renderModal();
      showToast('🧹 CLEARED ALL CUSTOM HQ PIECES (100% SCRAP REFUNDED)');
      return;
    }
    const tpl = kind === 'office'
      ? {
          theme: 'mahogany',
          list: [
            { c: 1, r: 2, id: 'exec_desk', rot: 0 }, { c: 1, r: 4, id: 'exec_desk', rot: 0 },
            { c: 2, r: 3, id: 'glass_wall', rot: 1 }, { c: 5, r: 2, id: 'lounge', rot: 3 },
            { c: 6, r: 4, id: 'espresso', rot: 3 }, { c: 0, r: 1, id: 'planter', rot: 0 },
            { c: 7, r: 1, id: 'planter', rot: 0 }, { c: 5, r: 5, id: 'trophy', rot: 0 }
          ]
        }
      : {
          theme: 'cleanlab',
          list: [
            { c: 0, r: 2, id: 'gpu_rack', rot: 1 }, { c: 0, r: 3, id: 'gpu_rack', rot: 1 }, { c: 0, r: 4, id: 'gpu_rack', rot: 1 },
            { c: 2, r: 1, id: 'noc_kiosk', rot: 0 }, { c: 3, r: 1, id: 'fiber_tray', rot: 0 },
            { c: 4, r: 1, id: 'fiber_tray', rot: 0 }, { c: 5, r: 1, id: 'noc_kiosk', rot: 0 },
            { c: 0, r: 5, id: 'crac_unit', rot: 1 }, { c: 1, r: 1, id: 'ups_bank', rot: 0 }
          ]
        };
    this.applyDesignTheme(tpl.theme);
    let placed = 0;
    for (const p of tpl.list) {
      const cat = DESIGN_CATALOG.find(x => x.id === p.id);
      if (cat && player.scrap >= cat.cost) {
        player.scrap -= cat.cost;
        this.design.items.push({ ...p });
        placed++;
      }
    }
    this.rebuild3D(); this.save(); this.renderModal();
    showToast(placed
      ? `✨ APPLIED ${kind === 'office' ? 'BOUTIQUE QUANT OFFICE' : 'HYPERSCALE AI DATACENTER'} TEMPLATE (${placed}/${tpl.list.length} PIECES PLACED)!`
      : `🎨 Applied theme! Gather Scrap to place template pieces (or click tiles to design piece-by-piece).`);
  },
  getHardwareStats() {
    let installedCount = 0, vramGB = 0, tokPerSec = 0, hwYield = 0;
    for (const p of AI_HW_PARTS) {
      if (this.hw[p.id]) {
        installedCount++;
        vramGB += p.vramGB;
        tokPerSec += p.tokPerSec;
        hwYield += p.yieldPerSec;
      }
    }
    return {
      installedCount, totalCount: AI_HW_PARTS.length,
      vramGB, tokPerSec, hwYield,
      hasUPS: !!this.hw.upsBattery,
      hasLocalAI: !!this.hw.localStack
    };
  },
  canAffordHw(part) {
    if (this.hw[part.id]) return false;
    if (this.salvaged && this.salvaged[part.id]) return true; // Field-salvaged specialty drop installs FREE!
    if (part.req && part.req.some(r => !this.hw[r])) return false;
    const c = part.cost, inv = MonumentSystem.inv;
    return player.scrap >= c.scrap && inv.tech >= c.tech && inv.gpu >= c.gpu && inv.fiber >= c.fiber && inv.fuses >= c.fuse;
  },
  getMissingHw(part) {
    const miss = [];
    if (this.hw[part.id]) return miss;
    if (this.salvaged && this.salvaged[part.id]) return miss;
    if (part.req) {
      part.req.forEach(r => {
        if (!this.hw[r]) {
          const rp = AI_HW_PARTS.find(x => x.id === r);
          miss.push(`Install "${rp ? rp.name.split('(')[0].trim() : r}" first`);
        }
      });
    }
    const c = part.cost, inv = MonumentSystem.inv;
    if (player.scrap < c.scrap) miss.push(`${c.scrap - player.scrap} more Scrap`);
    if (inv.tech < c.tech)      miss.push(`${c.tech - inv.tech} Tech Trash`);
    if (inv.gpu < c.gpu)        miss.push(`${c.gpu - inv.gpu} GPU`);
    if (inv.fiber < c.fiber)    miss.push(`${c.fiber - inv.fiber} Fiber`);
    if (inv.fuses < c.fuse)     miss.push(`${c.fuse - inv.fuses} Electric Fuse`);
    return miss;
  },
  setFeedback(kind, html) {
    this._feedback = { kind, html };
    const el = document.getElementById('hq-feedback');
    if (!el) return;
    if (!html) { el.className = ''; el.innerHTML = ''; return; }
    el.className = `show ${kind}`;
    el.innerHTML = html;
    el.querySelectorAll('[data-hq-go]').forEach(b => {
      b.onclick = () => {
        const dst = b.dataset.hqGo;
        if (dst === 'briefcase') { toggleBriefcaseModal(true, b.dataset.item || null); return; }
        if (dst === 'close-inspect') {
          toggleHQModal(false);
          if (SPOTS && SPOTS.hwLab) {
            const s = SPOTS.hwLab;
            player.x = s.x; player.footY = s.y; player.smoothFootY = s.y; player.z = s.z;
            if (typeof snapPlayerHeading === 'function') snapPlayerHeading(s.yaw, s.pitch);
            setMode('fps');
          }
          return;
        }
        this.tab = dst;
        if (b.dataset.tier) this.hwTierFilter = parseInt(b.dataset.tier, 10) || 'all';
        this.renderModal();
      };
    });
  },
  buyHardware(id) {
    const part = AI_HW_PARTS.find(p => p.id === id);
    if (!part || this.hw[id]) return;
    if (!this.canAffordHw(part)) {
      const miss = this.getMissingHw(part);
      const msg = `Cannot install ${part.name} yet — Missing: ${miss.join(', ')}.`;
      this.setFeedback('warn', `<span>⚠️ <b>Missing Parts for ${part.name}:</b> ${miss.join(' • ')}</span><span style="display:flex;gap:5px;"><button class="btn btn-sm" data-hq-go="parts" style="border-color:#f5c841;color:#fef3c7;">Buy in 5. Parts Supply →</button><button class="btn btn-sm" data-hq-go="briefcase">💼 Briefcase [Tab]</button></span>`);
      showToast(`⚠️ ${msg}`);
      return;
    }
    const isFreeSalvage = !!(this.salvaged && this.salvaged[id]);
    if (isFreeSalvage) {
      delete this.salvaged[id];
    } else {
      const c = part.cost, inv = MonumentSystem.inv;
      player.scrap -= c.scrap; inv.tech -= c.tech; inv.gpu -= c.gpu; inv.fiber -= c.fiber; inv.fuses -= c.fuse;
    }
    this.hw[id] = true;
    this.rebuild3D();
    MonumentSystem.syncUI();
    this.save();
    this.renderModal();
    if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    const st = this.getHardwareStats();
    const loc = part.tier <= 2 ? 'your HQ ESD Workbench' : 'your 42U Server Rack (SE corner of HQ)';
    this.setFeedback('ok', `<span>✅ <b>${isFreeSalvage ? 'SALVAGE MOUNTED FREE' : 'MOUNTED IN 3D'}:</b> ${part.name} physically installed on <b>${loc}</b>! (${st.installedCount}/${st.totalCount} • ${st.vramGB}GB VRAM • ${st.tokPerSec} tok/s)</span><button class="btn btn-sm" data-hq-go="close-inspect" style="border-color:#00e676;color:#d1fae5;">👁️ View on 3D Workbench</button>`);
    showToast(`${isFreeSalvage ? '🎁 SALVAGE MOUNTED FREE' : '🖥️ MOUNTED IN 3D'} [${st.installedCount}/${st.totalCount}]: ${part.name.toUpperCase()} (${st.vramGB}GB VRAM • ${st.tokPerSec} tok/s)`);
    if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('hq_action');
    if (typeof CompanionSystem !== 'undefined') {
      CompanionSystem.announce('HQ', `Hardware Lab [${st.installedCount}/${st.totalCount}]: ${isFreeSalvage ? 'Free Salvage Mounted' : 'Installed'} ${part.name} (${part.spec}). Personal AI Rig now at ${st.vramGB}GB VRAM & ${st.tokPerSec} tok/s!`, 'emerald');
    }
  },
  raycastHardware(camPos, lookDir) {
    const panel = document.getElementById('hw-inspector');
    const inFootprint = camMode === 'fps' && !isModalOpen() && player.x > 27 && player.x < 53 && player.z > 43 && player.z < 67;
    const inHQ1F = inFootprint && player.footY >= 0 && player.footY < 8;
    const inHQ4F = inFootprint && player.footY >= 12.6 && player.footY < 19.5;
    const inConEd = camMode === 'fps' && !isModalOpen() && player.x > 64 && player.x < 92 && player.z > -11 && player.z < 22 && player.footY >= -0.5 && player.footY < 7.5;
    if (!inHQ1F && !inHQ4F && !inConEd) {
      this.inspectedPart = null;
      if (panel) panel.classList.remove('show');
      return null;
    }
    const rayAABB = (ox, oy, oz, dx, dy, dz, b, maxDist = 8.5) => {
      let tmin = -1e9, tmax = 1e9;
      const axes = [[ox, dx, b.cx - b.rx, b.cx + b.rx], [oy, dy, b.cy - b.ry, b.cy + b.ry], [oz, dz, b.cz - b.rz, b.cz + b.rz]];
      for (const [o, d, mn, mx] of axes) {
        if (Math.abs(d) < 1e-6) { if (o < mn || o > mx) return -1; continue; }
        let t1 = (mn - o) / d, t2 = (mx - o) / d;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        if (t1 > tmin) tmin = t1;
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return -1;
      }
      if (tmax < 0.1 || tmin > maxDist) return -1;
      return tmin > 0 ? tmin : tmax;
    };
    const [ox, oy, oz] = camPos, [dx, dy, dz] = lookDir;
    let best = null;
    if (inHQ4F) {
      // Step 87: 4F ESD Server Construction Workbench — inspect open 4U chassis components directly & jump to matching Tier 1–4 Lab!
      for (const part of AI_HW_PARTS) {
        const box = HW_4F_BENCH_HITBOXES[part.id];
        if (!box) continue;
        const t = rayAABB(ox, oy, oz, dx, dy, dz, box, 6.5);
        if (t > 0 && t < 6.5) {
          const score = t - box.prio * 0.22;
          if (!best || score < best.score) best = { part, box, t, score, empty: false, on4F: true, mounted: !!this.hw[part.id] };
        }
      }
      // Step 106: If not aiming at the ESD bench, inspect live 4F Tier-4 42U PDUs, Yellow 400G Fiber Trays, CRAC Chillers & 480V Busways!
      if (!best && typeof FACILITY_CHAIN_NODES !== 'undefined') {
        for (const f of FACILITY_CHAIN_NODES) {
          if (f.zone !== '4f') continue;
          const t = rayAABB(ox, oy, oz, dx, dy, dz, f.box, 12.0);
          if (t > 0 && t < 12.0) {
            const score = t - (f.box.prio || 1) * 0.25;
            if (!best || score < best.score) best = { part: null, facility: f, box: f.box, t, score, empty: false, on4F: true };
          }
        }
      }
    } else if (inConEd) {
      // Step 106: ConEd Manhattan Powergrid Substation — inspect 13.8kV Transformer & 2N ATS / Online LiFePO4 UPS Chain!
      if (typeof FACILITY_CHAIN_NODES !== 'undefined') {
        for (const f of FACILITY_CHAIN_NODES) {
          if (f.zone !== 'coned') continue;
          const t = rayAABB(ox, oy, oz, dx, dy, dz, f.box, 16.0);
          if (t > 0 && t < 16.0) {
            const score = t - (f.box.prio || 1) * 0.25;
            if (!best || score < best.score) best = { part: null, facility: f, box: f.box, t, score, empty: false, on4F: false };
          }
        }
      }
    } else {
      for (const part of AI_HW_PARTS) {
        if (!this.hw[part.id]) continue;
        const box = HW_3D_HITBOXES[part.id];
        if (!box) continue;
        const t = rayAABB(ox, oy, oz, dx, dy, dz, box);
        if (t > 0) {
          const score = t - box.prio * 0.22;
          if (!best || score < best.score) best = { part, box, t, score, empty: false, on4F: false, mounted: true };
        }
      }
      // If no installed component hit yet and player looks right at the empty ESD Workbench mat, show starter tooltip!
      if (!best) {
        const matBox = { cx: 46.55, cy: 1.54, cz: 47.00, rx: 1.08, ry: 0.14, rz: 0.60 };
        const tm = rayAABB(ox, oy, oz, dx, dy, dz, matBox);
        if (tm > 0 && tm < 5.5) {
          best = { part: null, box: matBox, t: tm, empty: true };
        }
      }
    }
    this.inspectedPart = best;
    if (panel) {
      if (!best) {
        panel.classList.remove('show');
      } else if (best.facility) {
        const f = best.facility;
        const live = typeof f.getTelemetry === 'function' ? f.getTelemetry() : { status: '● ONLINE', metrics: f.spec };
        panel.classList.add('show');
        panel.classList.remove('empty');
        document.getElementById('hwi-tier').textContent = `${f.tierLabel} • ${f.blueprintRef}`;
        document.getElementById('hwi-status').textContent = live.status;
        document.getElementById('hwi-name').textContent = f.name;
        document.getElementById('hwi-spec').textContent = f.spec;
        document.getElementById('hwi-why').textContent = f.why;
        document.getElementById('hwi-metrics').textContent = live.metrics;
        document.getElementById('hwi-foot').textContent = 'Live 26-Item Electrical Chain Telemetry • Press [E] to study in Roadmap [T]';
      } else if (best.empty) {
        const salvCount = Object.keys(this.salvaged || {}).filter(k => this.salvaged[k] && !this.hw[k]).length;
        panel.classList.add('show', 'empty');
        document.getElementById('hwi-tier').textContent = 'HQ ESD HARDWARE WORKBENCH';
        document.getElementById('hwi-status').textContent = salvCount ? `🎁 ${salvCount} FREE SALVAGE READY` : '● READY TO BUILD';
        document.getElementById('hwi-name').textContent = 'Anti-Static Personal AI Assembly Mat';
        document.getElementById('hwi-spec').textContent = 'Tiers 1–4 • 18 Live 3D Components';
        document.getElementById('hwi-why').textContent = salvCount
          ? 'You have salvaged specialty hardware from Port / B2 Sewers ready to mount for 0 Scrap!'
          : 'Mount your E-ATX Motherboard, CPU, ECC RAM, NVMe Gen5 & GPUs here — or scavenge free drops in Battery Park Harbor & B2 Sewers!';
        document.getElementById('hwi-metrics').textContent = 'Aim at any mounted chip or rack blade to inspect live specs';
        document.getElementById('hwi-foot').textContent = 'Press [E] to open Personal AI Hardware Lab';
      } else {
        const p = best.part;
        panel.classList.add('show');
        panel.classList.remove('empty');
        document.getElementById('hwi-tier').textContent = `${best.on4F ? '4F ESD BENCH • ' : ''}TIER ${p.tier} • ${p.tierName.replace(/^\d+\.\s*/, '').toUpperCase()}`;
        document.getElementById('hwi-status').textContent = best.mounted ? '● MOUNTED IN LAB' : '🛠️ READY TO UPGRADE';
        document.getElementById('hwi-name').textContent = p.name;
        document.getElementById('hwi-spec').textContent = p.spec;
        document.getElementById('hwi-why').textContent = p.why;
        const mParts = [p.vramGB ? `+${p.vramGB}GB VRAM` : '', p.tokPerSec ? `+${p.tokPerSec} tok/s` : '', `+$${p.yieldPerSec}/s Compute`].filter(Boolean);
        document.getElementById('hwi-metrics').textContent = mParts.join(' • ');
        document.getElementById('hwi-foot').textContent = `${best.on4F ? '4F Open 4U Server Sync' : '3D Crosshair Inspector'} • Press [E] to open Tier ${p.tier} Lab`;
      }
    }
    return best;
  },
  getMnaCount() { return Object.keys(this.acquired).length; },
  getTier() {
    if (this.acquired.mna_bank && this.built.aiCore) return 4;
    if (this.getMnaCount() >= 2) return 3;
    if (this.getMnaCount() >= 1) return 2;
    return 1;
  },
  getTierTitle() {
    const t = this.getTier();
    if (t === 4) return 'Tier 4 — FUTURISTIC QUANTINVESTS SPIRE (24F • AI AUTONOMOUS)';
    if (t === 3) return 'Tier 3 — Institutional Quant Tower (14F)';
    if (t === 2) return 'Tier 2 — Boutique Wall St Quant Fund (6F)';
    return 'Tier 1 — Brick & Mortar Seed Loft (2F)';
  },
  getAIComputePct() {
    let p = 0;
    if (this.built.offices) p += 15;
    if (this.built.workstations) p += 15;
    if (this.built.fiber) p += 15;
    if (this.built.servers) p += 25;
    if (this.built.gpuCluster) p += 30;
    return p;
  },
  getPassivePerSec() {
    let rate = 0;
    if (this.built.workstations) rate += 350;
    if (this.built.fiber) rate *= 1.5;
    MNA_DEALS.forEach(d => { if (this.acquired[d.id]) rate += d.yieldPerSec; });
    const hs = this.getHardwareStats();
    rate += hs.hwYield + this.getDesignYield();
    if (this.built.aiCore) rate += this.acquired.mna_bank ? 28000 : 6500;
    // Online UPS Bonus: +25% extra HQ yield stability during a VIX 44 Liquidity Flash Crash!
    const reg = typeof MarketEventSystem !== 'undefined' ? MarketEventSystem.getActive() : null;
    if (hs.hasUPS && reg && reg.id === 'FLASH_CRASH') rate *= 1.25;
    return Math.round(rate);
  },

  rebuild3D() {
    this.drawsInt.forEach(d => gl.deleteBuffer(d.buf));
    this.drawsTop.forEach(d => gl.deleteBuffer(d.buf));
    const gInt = mkGroup(), gTop = mkGroup();
    const tier = this.getTier();
    const accObj = DESIGN_ACCENTS[(this.design && this.design.accent) || 'cyan'] || DESIGN_ACCENTS.cyan;
    const flObj  = DESIGN_FLOORS[(this.design && this.design.floor) || 'slate'] || DESIGN_FLOORS.slate;
    const ltObj  = DESIGN_LIGHTS[(this.design && this.design.light) || 'tactical'] || DESIGN_LIGHTS.tactical;
    const teal = accObj.rgb, dark = [0.06, 0.08, 0.13], slate = [0.16, 0.20, 0.27];

    // Custom Interior Designer Floor Finish Overlay + Themed Wall Accent Strips + Mood Ceiling Light Bars!
    addBox(gInt, flObj.mat, 40.0, 0.506, 55.0, 24.4, 0.014, 22.4, flObj.col, { uvTile: flObj.tile });
    // Glowing perimeter baseboard LED accent trim along all 4 interior walls
    addBox(gInt, 'solid', 27.78, 0.62, 55.0, 0.08, 0.10, 22.4, teal, { emissive: 0.92 });
    addBox(gInt, 'solid', 52.22, 0.62, 55.0, 0.08, 0.10, 22.4, teal, { emissive: 0.92 });
    addBox(gInt, 'solid', 40.0,  0.62, 66.22, 24.4, 0.10, 0.08, teal, { emissive: 0.92 });
    // Overhead architectural lighting bars reflecting the chosen Interior Lighting Mood
    for (const lx of [31.5, 40.0, 48.5]) {
      addBox(gInt, 'solid', lx, 7.42, 55.0, 0.22, 0.09, 17.8, ltObj.col, { emissive: ltObj.em, bottomFace: true });
    }

    // Custom Placed 3D Office & Datacenter Furniture from the Interior Designer 8×7 Floorplan Grid!
    for (const it of ((this.design && this.design.items) || [])) {
      const px = 29.5 + it.c * 3.0, pz = 45.5 + it.r * 3.0, py = 0.52;
      const rotY = ((it.rot || 0) % 4) * (Math.PI * 0.5);
      const ca = Math.cos(rotY), sa = Math.sin(rotY);
      const wp = (lx, lz) => [px + lx * ca + lz * sa, pz - lx * sa + lz * ca];
      if (it.id === 'partners_desk') {
        if (typeof addExecutivePartnersDesk === 'function') {
          addExecutivePartnersDesk(gInt, px, py, pz, {
            w: 2.56, d: 1.24, h: 0.84, rotY, collide: false,
            woodCol: [0.46, 0.26, 0.15], darkCol: [0.22, 0.12, 0.07], trimCol: [0.34, 0.19, 0.11],
            panelCol: [0.64, 0.42, 0.26], leather: [0.09, 0.14, 0.13], brass: [0.86, 0.70, 0.30]
          });
        }
        // Classic brass banker's lamp & leather swivel chair paired with the Partner's Desk!
        const [lx, lz] = wp(-0.82, -0.26);
        addCylinder(gInt, 'solid', lx, py + 0.87, lz, 0.08, 0.11, 0.05, 8, [0.86, 0.70, 0.30]);
        addCylinder(gInt, 'solid', lx, py + 1.03, lz, 0.02, 0.025, 0.28, 6, [0.86, 0.70, 0.30]);
        addEllipsoid(gInt, 'solid', lx, py + 1.20, lz, 0.18, 0.08, 0.11, rotY, [0.12, 0.76, 0.38], 0.84, 8, 5);
        const [cx, cz] = wp(0, 0.86), [bx, bz] = wp(0, 1.12);
        addBox(gInt, 'solid', cx, py + 0.44, cz, 0.68, 0.12, 0.68, [0.26, 0.13, 0.10], { rotY });
        addBox(gInt, 'solid', bx, py + 0.92, bz, 0.66, 0.90, 0.12, [0.28, 0.14, 0.10], { rotY });
      } else if (it.id === 'exec_desk') {
        addBox(gInt, 'woodPanel', px, py + 0.72, pz, 2.25, 0.10, 1.15, [0.88, 0.78, 0.66], { rotY });
        for (const sx of [-1.0, 1.0]) {
          const [lx, lz] = wp(sx, 0);
          addBox(gInt, 'solid', lx, py + 0.36, lz, 0.12, 0.72, 1.02, dark, { rotY });
        }
        for (const mx of [-0.46, 0.46]) {
          const [mxW, mzW] = wp(mx, -0.20);
          addBox(gInt, 'qiScreen', mxW, py + 1.12, mzW, 0.80, 0.48, 0.06, [1,1,1], { rotY, uvStretch: true, emissive: 0.86 });
        }
        const [cx, cz] = wp(0, 0.82), [bx, bz] = wp(0, 1.08);
        addBox(gInt, 'solid', cx, py + 0.44, cz, 0.66, 0.12, 0.66, [0.16, 0.18, 0.22], { rotY });
        addBox(gInt, 'solid', bx, py + 0.90, bz, 0.64, 0.86, 0.12, [0.18, 0.20, 0.25], { rotY });
      } else if (it.id === 'lounge') {
        addBox(gInt, 'solid', px, py + 0.02, pz, 2.55, 0.03, 2.55, [0.18, 0.22, 0.28], { rotY });
        const [sbx, sbz] = wp(0, -0.78), [scx, scz] = wp(0, -0.45), [tx, tz] = wp(0, 0.58);
        addBox(gInt, 'solid', sbx, py + 0.46, sbz, 2.25, 0.82, 0.42, [0.22, 0.16, 0.14], { rotY });
        addBox(gInt, 'solid', scx, py + 0.26, scz, 2.20, 0.42, 0.88, [0.28, 0.21, 0.18], { rotY });
        addBox(gInt, 'woodPanel', tx, py + 0.28, tz, 1.35, 0.36, 0.78, [0.88, 0.80, 0.72], { rotY });
        addBox(gInt, 'solid', tx, py + 0.48, tz, 1.24, 0.04, 0.68, teal, { rotY, emissive: 0.45 });
      } else if (it.id === 'planter') {
        if (typeof addPottedPlant === 'function') {
          addPottedPlant(gInt, px, py, pz, { scale: 1.28, pot: 'designer', style: 'fiddle', accentCol: teal, rotY, seed: px * 5 + pz });
        } else {
          addBox(gInt, 'marble', px, py + 0.42, pz, 1.05, 0.84, 1.05, [0.76, 0.76, 0.74], { rotY });
          addBox(gInt, 'solid',  px, py + 0.85, pz, 1.08, 0.06, 1.08, teal, { rotY, emissive: 0.75 });
        }
      } else if (it.id === 'espresso') {
        addBox(gInt, 'woodPanel', px, py + 0.48, pz, 2.25, 0.96, 0.95, [0.68, 0.46, 0.30], { rotY });
        addBox(gInt, 'marble',    px, py + 0.98, pz, 2.35, 0.09, 1.04, [0.92, 0.91, 0.88], { rotY });
        const [ex, ez] = wp(-0.42, -0.10), [mx, mz] = wp(0.55, 0.05);
        addBox(gInt, 'solid', ex, py + 1.28, ez, 0.76, 0.52, 0.48, [0.76, 0.80, 0.84], { rotY });
        addBox(gInt, 'solid', ex, py + 1.34, ez, 0.62, 0.10, 0.50, [0.98, 0.72, 0.16], { rotY, emissive: 0.85 });
        addCylinder(gInt, 'solid', mx, py + 1.12, mz, 0.08, 0.07, 0.18, 6, [0.95, 0.94, 0.90]);
      } else if (it.id === 'glass_wall') {
        addBox(gInt, 'porticoGlass', px, py + 1.75, pz, 2.88, 3.40, 0.14, [0.76, 0.94, 0.98], { rotY });
        addBox(gInt, 'solid', px, py + 0.12, pz, 2.92, 0.24, 0.22, dark, { rotY });
        addBox(gInt, 'solid', px, py + 3.48, pz, 2.92, 0.12, 0.22, teal, { rotY, emissive: 0.95 });
      } else if (it.id === 'trophy') {
        addBox(gInt, 'solid', px, py + 0.56, pz, 0.92, 1.12, 0.92, dark, { rotY });
        addBox(gInt, 'solid', px, py + 1.14, pz, 0.96, 0.06, 0.96, teal, { rotY, emissive: 0.92 });
        addBox(gInt, 'fedGold', px, py + 1.34, pz, 0.46, 0.24, 0.26, [1, 0.92, 0.62], { rotY: rotY + 0.4, uvStretch: true, emissive: 0.55 });
        addBox(gInt, 'porticoGlass', px, py + 1.56, pz, 0.74, 0.78, 0.74, [0.80, 0.96, 1.0], { rotY });
      } else if (it.id === 'gpu_rack') {
        addBox(gInt, 'solid', px, py + 1.78, pz, 1.25, 3.55, 1.55, [0.08, 0.10, 0.14], { rotY });
        const [fx, fz] = wp(0, 0.785);
        for (let su = 0; su < 6; su++) {
          addBox(gInt, 'serverFront', fx, py + 0.56 + su * 0.49, fz, 1.08, 0.40, 0.04, [0.92, 0.95, 0.98], { rotY, uvStretch: true });
        }
        addBox(gInt, 'solid', px, py + 3.58, pz, 1.16, 0.08, 1.44, [0.18, 0.22, 0.28], { rotY });
        addBox(gInt, 'solid', fx, py + 3.44, fz, 0.96, 0.03, 0.05, teal, { rotY, emissive: 0.78 });
      } else if (it.id === 'cold_aisle') {
        addBox(gInt, 'porticoGlass', px, py + 1.80, pz, 2.85, 3.50, 0.14, [0.64, 0.88, 1.00], { rotY });
        addBox(gInt, 'solid', px, py + 3.60, pz, 2.90, 0.16, 0.26, [0.18, 0.76, 1.00], { rotY, emissive: 1.0 });
        addBox(gInt, 'solid', px, py + 0.10, pz, 2.90, 0.18, 0.24, [0.14, 0.18, 0.24], { rotY });
      } else if (it.id === 'fiber_tray') {
        for (const sx of [-1.25, 1.25]) {
          const [lx, lz] = wp(sx, 0);
          addCylinder(gInt, 'solid', lx, py + 1.95, lz, 0.06, 0.07, 3.9, 6, [0.24, 0.28, 0.34]);
        }
        addBox(gInt, 'solid', px, py + 3.88, pz, 2.75, 0.14, 0.62, [0.95, 0.76, 0.14], { rotY, emissive: 0.65 });
        addBox(gInt, 'solid', px, py + 4.00, pz, 2.72, 0.08, 0.28, teal, { rotY, emissive: 0.96 });
      } else if (it.id === 'crac_unit') {
        addBox(gInt, 'solid', px, py + 1.65, pz, 1.65, 3.30, 1.25, [0.80, 0.84, 0.88], { rotY });
        const [fx, fz] = wp(0, 0.65);
        addBox(gInt, 'solid', fx, py + 2.55, fz, 1.32, 0.92, 0.06, [0.16, 0.22, 0.30], { rotY });
        addBox(gInt, 'solid', fx, py + 1.55, fz, 1.18, 0.24, 0.06, [0.18, 0.84, 1.00], { rotY, emissive: 0.95 });
        addBox(gInt, 'solid', fx, py + 0.78, fz, 1.32, 0.86, 0.06, [0.14, 0.18, 0.24], { rotY });
      } else if (it.id === 'ups_bank') {
        addBox(gInt, 'solid', px, py + 1.25, pz, 1.35, 2.50, 1.15, [0.10, 0.12, 0.16], { rotY });
        const [fx, fz] = wp(0, 0.60);
        addBox(gInt, 'solid', fx, py + 1.98, fz, 0.82, 0.36, 0.06, [0.00, 0.94, 0.48], { rotY, emissive: 1.0 });
        addBox(gInt, 'solid', fx, py + 0.95, fz, 1.02, 1.22, 0.05, [0.18, 0.21, 0.26], { rotY });
      } else if (it.id === 'noc_kiosk') {
        addCylinder(gInt, 'solid', px, py + 1.15, pz, 0.22, 0.32, 2.30, 8, dark);
        for (const [ox, angOff] of [[0, 0], [-0.72, 0.32], [0.72, -0.32]]) {
          const [sx, sz] = wp(ox, 0.25);
          addBox(gInt, 'qiScreen', sx, py + 1.88, sz, 0.74, 0.56, 0.06, [1,1,1], { rotY: rotY + angOff, uvStretch: true, emissive: 0.92 });
        }
        addEllipsoid(gInt, 'solid', px, py + 2.42, pz, 0.16, 0.16, 0.16, 0, teal, 1.0, 7, 4);
      }
    }

    if (this.built.offices) {
      // Flanking Brushed-Steel Cinema Columns + Glowing Cyan Atrium Accent Pillars + South-West Executive Glass Suite
      addBox(gInt, 'solid', 31.5, 4.2, 65.85, 0.48, 6.8, 0.48, dark);
      addBox(gInt, 'solid', 48.5, 4.2, 65.85, 0.48, 6.8, 0.48, dark);
      addBox(gInt, 'solid', 31.5, 4.2, 65.58, 0.12, 6.4, 0.06, teal, { emissive: 0.95 });
      addBox(gInt, 'solid', 48.5, 4.2, 65.58, 0.12, 6.4, 0.06, teal, { emissive: 0.95 });
      // Glass-enclosed Founder's Executive Office Partition (South-West corner X=34.4, Z: 61.5..66.2 — clears West Trading Bench!)
      addBox(gInt, 'porticoGlass', 34.4, 2.35, 63.8, 0.14, 3.6, 4.6, [0.70, 0.98, 0.92]);
      addBox(gInt, 'solid', 34.4, 4.20, 63.8, 0.22, 0.12, 4.8, teal, { emissive: 0.95 });
      addBox(gInt, 'solid', 34.4, 0.62, 63.8, 0.22, 0.20, 4.8, dark);
      addBox(gInt, 'qiHoloChart', 27.95, 2.55, 63.8, 0.08, 1.9, 3.6, [1,1,1], { uvStretch: true, emissive: 0.92 });
    }

    if (this.built.workstations) {
      // Upgrades ALL 8 1F AI Agent Cubicles with an Upper 3rd Ultrawide Telemetry Monitor + Under-Desk Cyan Ambient LEDs!
      for (const [deskX, inSign] of [[33.92, 1], [46.08, -1]]) {
        for (const tz of [52.85, 54.70, 56.55, 58.40]) {
          addBox(gInt, 'qiHoloChart', deskX - inSign * 0.22, 2.08, tz, 0.05, 0.38, 0.96, [1,1,1], { uvStretch: true, emissive: 0.96 });
          addBox(gInt, 'solid', deskX + inSign * 0.38, 1.18, tz, 0.04, 0.04, 1.54, teal, { emissive: 0.92 });
        }
      }
      // Bonus 2F Catwalk Bridge Oversight Terminal (North Balcony Y=4.65m)
      addBox(gInt, 'solid', 40.0, 5.25, 44.3, 3.2, 0.10, 0.85, slate);
      for (const ox of [-0.95, 0, 0.95]) {
        addBox(gInt, 'qiScreen', 40.0 + ox, 5.66, 44.2, 0.82, 0.52, 0.06, [1,1,1], { uvStretch: true, emissive: 0.92 });
      }
    }

    if (this.built.fiber) {
      // Sculpted 42U Co-Lo Optical Fiber Switch & Patch Cabinet flush-aligned along East Wall (X=50.85, Z=47.0)
      addBox(gInt, 'solid', 50.85, 2.30, 47.0, 1.56, 3.60, 1.52, [0.08, 0.10, 0.14]);
      addBox(gInt, 'grate', 50.85, 2.30, 47.78, 1.38, 3.42, 0.04, [0.30, 0.34, 0.40], { uvTile: 2.0 });
      for (const ux of [50.14, 51.56]) addBox(gInt, 'solid', ux, 2.30, 46.24, 0.06, 3.48, 0.06, [0.38, 0.42, 0.48]);
      for (let fu = 0; fu < 5; fu++) {
        addBox(gInt, 'serverFront', 50.85, 0.92 + fu * 0.56, 46.22, 1.24, 0.44, 0.04, [0.90, 0.95, 0.98], { uvStretch: true });
      }
      addLimbSegment(gInt, 'solid', [51.40, 0.75, 46.18], [51.40, 4.78, 46.18], 0.024, 0.024, 6, teal, 0.72);
      addLimbSegment(gInt, 'solid', [51.30, 0.75, 46.18], [51.30, 4.78, 46.18], 0.020, 0.020, 6, [0.92, 0.74, 0.18], 0.65);
      // Overhead Steel Fiber Raceway Ladder Conduits
      addBox(gInt, 'solid', 50.85, 4.80, 45.2, 0.24, 0.10, 4.8, [0.20, 0.24, 0.30]);
      addBox(gInt, 'solid', 50.85, 4.80, 53.6, 0.22, 0.10, 12.8, [0.20, 0.24, 0.30]);
      addBox(gInt, 'solid', 50.85, 4.86, 53.6, 0.08, 0.04, 12.8, teal, { emissive: 0.78 });
      addBox(gInt, 'solid', 45.4, 4.80, 55.5, 10.8, 0.10, 0.22, [0.20, 0.24, 0.30]);
      addBox(gInt, 'solid', 45.4, 4.86, 55.5, 10.8, 0.04, 0.08, [0.18, 0.88, 1.0], { emissive: 0.78 });
    }

    if (this.built.servers) {
      // Step 114: 4 Tier-4 42U Liquid-Cooled Server Racks flush-aligned along East Wall (X=50.95, Z=50.4..58.2)
      // Leaves a massive 3.49m-wide East Cold Aisle (X: 46.71..50.20) & a 2.0m Cross-Corridor to the SE 42U Lab!
      addBox(gInt, 'grate', 49.45, 0.514, 54.3, 0.96, 0.02, 10.2, [0.64, 0.70, 0.78], { uvTile: 2.2 }); // Cold-aisle floor grate
      addBox(gInt, 'solid', 50.95, 4.32, 54.3, 1.04, 0.08, 10.6, [0.20, 0.24, 0.30]); // Overhead ladder tray
      addLimbSegment(gInt, 'solid', [51.34, 4.42, 49.0], [51.34, 4.42, 59.6], 0.045, 0.045, 7, [0.10, 0.52, 0.82]); // Cold CDU supply
      addLimbSegment(gInt, 'solid', [51.14, 4.42, 49.0], [51.14, 4.42, 59.6], 0.045, 0.045, 7, [0.78, 0.30, 0.20]); // Warm CDU return
      for (const sz of [50.4, 53.0, 55.6, 58.2]) {
        addBox(gInt, 'solid', 50.95, 0.58, sz, 1.50, 0.14, 2.06, [0.11, 0.14, 0.18]);               // Leveling plinth
        addBox(gInt, 'solid', 50.95, 4.14, sz, 1.52, 0.12, 2.08, [0.11, 0.14, 0.18]);               // Top fan roof
        addBox(gInt, 'solid', 50.95, 2.36, sz - 1.00, 1.46, 3.44, 0.06, [0.08, 0.10, 0.14]);        // Acoustic side panels
        addBox(gInt, 'solid', 50.95, 2.36, sz + 1.00, 1.46, 3.44, 0.06, [0.08, 0.10, 0.14]);
        addBox(gInt, 'grate', 51.70, 2.36, sz, 0.05, 3.38, 1.94, [0.32, 0.36, 0.42], { uvTile: 2.0 }); // Perforated rear exhaust
        for (const uz of [-0.94, 0.94]) addBox(gInt, 'solid', 50.22, 2.36, sz + uz, 0.06, 3.44, 0.06, [0.38, 0.42, 0.48]); // 19" U-rails
        // Permanent 2U ToR InfiniBand Leaf Switch + 6× 4U Enterprise Server Blades (`TEX.serverFront`) w/ Chrome Pull-Handles & Micro LEDs!
        addBox(gInt, 'solid', 50.92, 3.92, sz, 1.38, 0.22, 1.82, [0.14, 0.18, 0.24]);
        addBox(gInt, 'solid', 50.20, 3.92, sz, 0.03, 0.035, 1.62, teal, { emissive: 0.80 });
        for (let su = 0; su < 6; su++) {
          const sy = 0.94 + su * 0.48;
          addBox(gInt, 'solid',       50.92, sy, sz, 1.36, 0.40, 1.80, [0.10, 0.13, 0.18]);
          addBox(gInt, 'serverFront', 50.23, sy, sz, 0.04, 0.37, 1.76, [0.92, 0.95, 0.98], { uvStretch: true });
          for (const hz of [-0.84, 0.84]) addBox(gInt, 'solid', 50.19, sy, sz + hz, 0.04, 0.24, 0.028, [0.68, 0.72, 0.78]);
          addBox(gInt, 'solid', 50.20, sy + 0.09, sz + 0.66, 0.02, 0.028, 0.036, su % 2 === 0 ? [0.00, 0.92, 0.50] : [0.22, 0.78, 1.00], { emissive: 0.92 });
        }
      }
      addBox(gInt, 'solid', 49.95, 0.52, 54.3, 0.08, 0.03, 10.6, teal, { emissive: 0.55 });
    }

    if (this.built.gpuCluster) {
      // Step 114: Twin Sleek Low-Profile DGX SuperPOD Immersion Pods flanking Pipeline Pedestal (X=36.3 & X=43.7, Z=61.6)
      // 100% clear of Founder's Desk/iPad Dock (SW), Offices Glass Wall, Giant Pipeline Wall Screen, & SE 42U Lab Promenade!
      for (const gx of [36.3, 43.7]) {
        addBox(gInt, 'solid', gx, 0.514, 61.6, 2.08, 0.02, 1.48, [0.04, 0.06, 0.09]); // Grounded shadow pad
        addBox(gInt, 'solid', gx, 1.24, 61.6, 1.88, 1.44, 1.28, [0.08, 0.10, 0.14]);  // Immersion chassis
        for (const sx of [-0.90, 0.90]) addBox(gInt, 'solid', gx + sx, 1.24, 60.94, 0.07, 1.40, 0.07, [0.36, 0.40, 0.46]);
        // Twin 4U DGX Server Blades + Recessed Live Telemetry Monitor (below eye-level so Cinema Screen stays 100% open!)
        addBox(gInt, 'serverFront', gx, 0.80, 60.94, 1.66, 0.34, 0.05, [0.92, 0.96, 0.98], { uvStretch: true });
        addBox(gInt, 'solid',    gx, 1.44, 60.95, 1.56, 0.72, 0.06, [0.12, 0.15, 0.20]);
        addBox(gInt, 'qiScreen', gx, 1.44, 60.91, 1.44, 0.62, 0.03, [1,1,1], { uvStretch: true, emissive: 0.88 });
        // Chilled-water immersion manifold cap & cyan status ring
        addCylinder(gInt, 'solid', gx, 2.08, 61.6, 0.42, 0.54, 0.24, 12, [0.18, 0.22, 0.28]);
        addCylinder(gInt, 'solid', gx, 2.22, 61.6, 0.34, 0.36, 0.05, 12, [0.16, 0.82, 0.96], 0.72);
      }
      addBox(gInt, 'solid', 40.0, 0.54, 59.6, 0.24, 0.05, 3.6, teal, { emissive: 0.65 });
    }

    if (this.built.aiCore) {
      // Autonomous AI Model Core Obsidian Energy Pylons surrounding the Floating Neural Core!
      for (const [px, pz] of [[37.6, 53.1], [42.4, 53.1], [37.6, 57.9], [42.4, 57.9]]) {
        addBox(gInt, 'solid', px, 2.4, pz, 0.38, 3.8, 0.38, dark);
        addBox(gInt, 'solid', px, 2.4, pz, 0.44, 0.24, 0.44, teal, { emissive: 1.0 });
        addBox(gInt, 'solid', px, 4.2, pz, 0.46, 0.28, 0.46, teal, { emissive: 1.0 });
      }
    }

    // --- PHYSICAL 3D PERSONAL AI HARDWARE ASSEMBLY ON HQ ESD WORKBENCH (X=46.2, Z=47.0, Y=1.50m) & 42U RACK (X=50.6, Z=63.6) ---
    {
      const bx = 46.46, bz = 47.0, by = 1.505;
      const hw = this.hw || {};
      const copper = [0.78, 0.48, 0.22], silver = [0.72, 0.76, 0.82], pcbCol = [0.05, 0.19, 0.12], gunmetal = [0.16, 0.19, 0.24];
      // Helper for naturally draped multi-segment cables/tubes hugging the ESD bench cleanly (zero rigid broomsticks!)
      const addCablePath = (pts, r, col, em = 0) => {
        for (let i = 0; i < pts.length - 1; i++) {
          addLimbSegment(gInt, 'solid', pts[i], pts[i + 1], r, r, 7, col, em);
        }
      };

      // TIER 1: Realistic 12-Layer Bare-Metal AI Server Motherboard on Brass Standoffs!
      if (hw.pcb) {
        // 4 Machined brass motherboard standoffs lifting PCB cleanly off the teal ESD mat
        for (const [sx, sz] of [[-0.64, -0.42], [0.64, -0.42], [-0.64, 0.42], [0.64, 0.42]]) {
          addCylinder(gInt, 'solid', bx + sx, by + 0.012, bz + sz, 0.014, 0.014, 0.022, 6, copper);
        }
        addBox(gInt, 'solid', bx, by + 0.032, bz, 1.38, 0.024, 0.94, pcbCol); // 12-layer matte server PCB
        // Brushed stainless rear I/O shield + 24-pin ATX header + CMOS coin cell + 4 steel-armored PCIe Gen5 x16 slots
        addBox(gInt, 'solid', bx - 0.67, by + 0.095, bz - 0.12, 0.04, 0.11, 0.46, [0.46, 0.50, 0.56]);
        addBox(gInt, 'solid', bx - 0.56, by + 0.062, bz + 0.22, 0.06, 0.04, 0.20, [0.11, 0.13, 0.16]); // 24-pin ATX socket
        addCylinder(gInt, 'solid', bx - 0.30, by + 0.050, bz + 0.36, 0.038, 0.038, 0.012, 10, silver); // CR2032 CMOS battery
        addBox(gInt, 'solid', bx + 0.05, by + 0.046, bz + 0.40, 1.12, 0.005, 0.018, copper); // Copper bus traces
        for (const pz of [-0.26, -0.09, 0.08, 0.25]) {
          addBox(gInt, 'solid', bx + 0.22, by + 0.058, bz + pz, 0.54, 0.028, 0.036, [0.12, 0.14, 0.17]);
          addBox(gInt, 'solid', bx + 0.22, by + 0.060, bz + pz, 0.55, 0.022, 0.040, silver); // Steel PCIe armor
        }
      }
      if (hw.vrm) {
        // Multi-fin extruded gunmetal VRM heatsinks + linking copper heatpipe + solid chokes & capacitors!
        for (let f = 0; f < 6; f++) {
          addBox(gInt, 'solid', bx - 0.56 + f * 0.024, by + 0.095, bz - 0.12, 0.010, 0.105, 0.56, [0.36, 0.40, 0.46]);
        }
        for (let f = 0; f < 5; f++) {
          addBox(gInt, 'solid', bx - 0.24, by + 0.095, bz - 0.40 + f * 0.024, 0.46, 0.105, 0.010, [0.36, 0.40, 0.46]);
        }
        addLimbSegment(gInt, 'solid', [bx - 0.49, by + 0.12, bz - 0.36], [bx - 0.24, by + 0.12, bz - 0.36], 0.014, 0.014, 6, copper);
        addLimbSegment(gInt, 'solid', [bx - 0.49, by + 0.12, bz - 0.36], [bx - 0.49, by + 0.12, bz + 0.08], 0.014, 0.014, 6, copper);
        for (let ci = 0; ci < 6; ci++) {
          addBox(gInt, 'solid', bx - 0.42, by + 0.068, bz - 0.28 + ci * 0.095, 0.036, 0.036, 0.036, gunmetal); // Power chokes
          addCylinder(gInt, 'solid', bx - 0.38, by + 0.072, bz - 0.28 + ci * 0.095, 0.016, 0.016, 0.048, 8, silver); // Solid caps
        }
      }
      if (hw.cpu) {
        // Server SP5/sTR5 CPU Socket Retention Frame + Machined Nickel IHS!
        addBox(gInt, 'solid', bx - 0.24, by + 0.058, bz - 0.02, 0.30, 0.028, 0.34, [0.14, 0.16, 0.20]);
        addBox(gInt, 'solid', bx - 0.24, by + 0.078, bz - 0.02, 0.23, 0.020, 0.27, [0.78, 0.82, 0.86]);
        for (const [tx, tz] of [[-0.13,-0.15],[0.13,-0.15],[-0.13,0.15],[0.13,0.15]]) {
          addCylinder(gInt, 'solid', bx - 0.24 + tx, by + 0.078, bz - 0.02 + tz, 0.012, 0.012, 0.022, 6, [0.56, 0.60, 0.66]);
        }
      }
      if (hw.ram) {
        // 8 Brushed-Obsidian ECC DDR5 RDIMMs w/ Subtle Hairline Diffuser Strips
        for (const side of [-1, 1]) {
          for (let ri = 0; ri < 4; ri++) {
            const rx = bx - 0.24 + side * (0.21 + ri * 0.032);
            addBox(gInt, 'solid', rx, by + 0.115, bz - 0.02, 0.012, 0.135, 0.34, [0.12, 0.14, 0.18]);
            addBox(gInt, 'solid', rx, by + 0.185, bz - 0.02, 0.010, 0.008, 0.31, teal, { emissive: 0.62 });
          }
        }
      }
      if (hw.nvme) {
        // Twin Finned Copper Gen5 M.2 NVMe SSD Blades + Micro Activity LEDs
        for (const nz of [-0.175, 0.165]) {
          addBox(gInt, 'solid', bx + 0.26, by + 0.056, bz + nz, 0.32, 0.028, 0.072, copper);
          addBox(gInt, 'solid', bx + 0.40, by + 0.072, bz + nz, 0.018, 0.010, 0.018, [0.00, 0.92, 0.52], { emissive: 0.85 });
        }
      }
      if (hw.bmc) {
        // Out-of-Band BMC/IPMI Management IC + Micro Amber Heartbeat LED
        addBox(gInt, 'solid', bx - 0.50, by + 0.054, bz + 0.34, 0.12, 0.024, 0.12, [0.12, 0.14, 0.18]);
        addBox(gInt, 'solid', bx - 0.46, by + 0.068, bz + 0.34, 0.018, 0.012, 0.018, [0.98, 0.72, 0.14], { emissive: 0.90 });
      }

      // TIER 2: Sculpted Dual 3-Slot Tensor GPUs, NVLink Bridge, Modular Titanium Server PSU & 480mm Finned Radiator!
      if (hw.gpuRig) {
        for (const gz of [-0.24, 0.09]) {
          // Machined matte-gunmetal 3-slot shroud + brushed silver backplate + rear PCIe I/O bracket + copper heatpipe rail
          addBox(gInt, 'solid', bx + 0.24, by + 0.22, bz + gz, 0.78, 0.30, 0.115, [0.13, 0.15, 0.19]);
          addBox(gInt, 'solid', bx + 0.24, by + 0.22, bz + gz - 0.062, 0.77, 0.29, 0.010, [0.34, 0.38, 0.44]); // Brushed backplate
          addBox(gInt, 'solid', bx - 0.16, by + 0.21, bz + gz, 0.016, 0.32, 0.12, silver); // Rear PCIe mounting bracket
          addBox(gInt, 'solid', bx + 0.24, by + 0.372, bz + gz, 0.76, 0.016, 0.10, [0.22, 0.25, 0.30]); // Top fin edge
          addBox(gInt, 'solid', bx + 0.24, by + 0.382, bz + gz, 0.24, 0.012, 0.022, [0.06, 0.92, 0.62], { emissive: 0.78 }); // Subtle side logo
          // 3 Crisp Circular Recessed Axial Cooling Fans facing +Z (oriented along Z via addLimbSegment — zero octagons!)
          for (const fxOff of [0.00, 0.24, 0.48]) {
            addLimbSegment(gInt, 'solid', [bx + fxOff, by + 0.22, bz + gz + 0.056], [bx + fxOff, by + 0.22, bz + gz + 0.064], 0.102, 0.102, 14, [0.07, 0.09, 0.12]);
            addLimbSegment(gInt, 'solid', [bx + fxOff, by + 0.22, bz + gz + 0.062], [bx + fxOff, by + 0.22, bz + gz + 0.068], 0.034, 0.034, 10, [0.36, 0.40, 0.46]);
          }
        }
      }
      if (hw.nvlink) {
        // Chamfered Titanium High-Speed NVLink Bridge spanning both Tensor GPUs
        addBox(gInt, 'solid', bx + 0.36, by + 0.40, bz - 0.075, 0.18, 0.044, 0.42, [0.62, 0.66, 0.72]);
        addBox(gInt, 'solid', bx + 0.36, by + 0.424, bz - 0.075, 0.04, 0.010, 0.34, teal, { emissive: 0.78 });
      }
      if (hw.psu) {
        // Realistic 2400W 80+ Titanium Modular Server PSU (Perforated Exhaust Grille + Draped Braided Cables Hugging the Mat!)
        const psx = 45.06, psz = bz + 0.24;
        addBox(gInt, 'solid', psx, by + 0.12, psz, 0.44, 0.24, 0.38, [0.11, 0.13, 0.16]);             // Matte steel PSU shell
        addBox(gInt, 'grate', psx, by + 0.12, psz + 0.194, 0.36, 0.18, 0.012, [0.32, 0.36, 0.42], { uvTile: 0.4 }); // Honeycomb front intake grille (NO yellow slab!)
        addBox(gInt, 'solid', psx, by + 0.244, psz, 0.34, 0.008, 0.24, [0.18, 0.21, 0.26]);           // Top 80+ Titanium label plate
        addBox(gInt, 'solid', psx + 0.10, by + 0.248, psz, 0.07, 0.006, 0.18, [0.76, 0.78, 0.82]);    // Silver Titanium badge stripe
        addBox(gInt, 'solid', psx - 0.224, by + 0.11, psz + 0.06, 0.012, 0.08, 0.09, [0.06, 0.07, 0.09]); // IEC C19 AC inlet
        addBox(gInt, 'solid', psx - 0.224, by + 0.12, psz - 0.08, 0.014, 0.045, 0.032, [0.82, 0.18, 0.16]); // Red AC power rocker switch
        addBox(gInt, 'solid', psx + 0.224, by + 0.12, psz, 0.014, 0.16, 0.28, [0.07, 0.09, 0.12]);    // Modular output socket panel
        // Naturally Draped Braided 24-Pin ATX Harness & Sleeved 12V-2x6 GPU Power Leads hugging the ESD mat!
        addCablePath([[psx + 0.22, by + 0.09, psz - 0.04], [45.54, by + 0.03, bz + 0.20], [bx - 0.56, by + 0.06, bz + 0.22]], 0.014, [0.13, 0.14, 0.17]);
        addCablePath([[psx + 0.22, by + 0.13, psz + 0.06], [45.58, by + 0.03, bz + 0.44], [bx + 0.16, by + 0.04, bz + 0.44], [bx + 0.24, by + 0.26, bz + 0.18], [bx + 0.24, by + 0.36, bz + 0.11]], 0.011, [0.18, 0.20, 0.24]);
        addBox(gInt, 'solid', bx + 0.24, by + 0.365, bz + 0.12, 0.045, 0.025, 0.03, [0.86, 0.66, 0.18]); // Yellow-tipped 12V-2x6 safety connector plug
      }
      if (hw.cooling) {
        // Real 480mm Finned Black Aluminum Radiator + 4x 120mm Fans + Cylindrical Reservoir & Smooth Arched Coolant Tubes!
        const radZ = bz - 0.56;
        // Twin angled steel bench mounting brackets holding the radiator upright
        for (const rbx of [bx - 0.34, bx + 0.64]) {
          addBox(gInt, 'solid', rbx, by + 0.03, radZ + 0.12, 0.06, 0.02, 0.26, gunmetal);
          addBox(gInt, 'solid', rbx, by + 0.24, radZ + 0.02, 0.06, 0.44, 0.03, gunmetal);
        }
        addBox(gInt, 'solid', bx + 0.15, by + 0.30, radZ, 1.16, 0.52, 0.11, [0.10, 0.12, 0.16]); // 480mm radiator frame
        addBox(gInt, 'grate', bx + 0.15, by + 0.30, radZ + 0.058, 1.06, 0.44, 0.014, [0.22, 0.26, 0.32], { uvTile: 0.5 }); // Dark fin array (NO giant cyan TV!)
        // 4 Circular 120mm Static-Pressure Fans mounted across the radiator face
        for (let fi = 0; fi < 4; fi++) {
          const fx = bx - 0.24 + fi * 0.26;
          addLimbSegment(gInt, 'solid', [fx, by + 0.30, radZ + 0.064], [fx, by + 0.30, radZ + 0.080], 0.112, 0.112, 14, [0.09, 0.11, 0.14]);
          addLimbSegment(gInt, 'solid', [fx, by + 0.30, radZ + 0.078], [fx, by + 0.30, radZ + 0.084], 0.036, 0.036, 10, [0.34, 0.38, 0.44]);
          addLimbSegment(gInt, 'solid', [fx, by + 0.30, radZ + 0.081], [fx, by + 0.30, radZ + 0.083], 0.020, 0.020, 8, [0.06, 0.78, 0.88], 0.65);
        }
        // Cylindrical Acrylic Coolant Reservoir + D5 Pump mounted on left end of radiator
        addCylinder(gInt, 'solid', bx - 0.50, by + 0.09, radZ + 0.06, 0.072, 0.075, 0.14, 12, [0.12, 0.14, 0.18]); // D5 Pump base
        addCylinder(gInt, 'solid', bx - 0.50, by + 0.32, radZ + 0.06, 0.062, 0.062, 0.34, 12, [0.18, 0.68, 0.80], 0.36); // Frosted coolant column
        addCylinder(gInt, 'solid', bx - 0.50, by + 0.50, radZ + 0.06, 0.068, 0.068, 0.03, 12, [0.14, 0.17, 0.22]); // Delrin top cap
        // Machined Copper/Nickel CPU Waterblock + Smoothly Arched Soft Coolant Tubes (Zero Straight White Poles!)
        addBox(gInt, 'solid', bx - 0.24, by + 0.11, bz - 0.02, 0.18, 0.048, 0.18, [0.16, 0.19, 0.24]);
        addBox(gInt, 'solid', bx - 0.24, by + 0.138, bz - 0.02, 0.10, 0.008, 0.10, [0.12, 0.78, 0.88], { emissive: 0.65 });
        addCablePath([[bx - 0.28, by + 0.14, bz - 0.04], [bx - 0.36, by + 0.26, bz - 0.22], [bx - 0.44, by + 0.24, radZ + 0.08]], 0.014, [0.22, 0.72, 0.84], 0.32);
        addCablePath([[bx - 0.20, by + 0.14, bz - 0.04], [bx - 0.16, by + 0.34, bz - 0.28], [bx - 0.10, by + 0.38, radZ + 0.06]], 0.014, [0.22, 0.72, 0.84], 0.32);
        addCablePath([[bx + 0.26, by + 0.36, bz - 0.24], [bx + 0.34, by + 0.44, bz - 0.38], [bx + 0.42, by + 0.38, radZ + 0.06]], 0.014, [0.22, 0.72, 0.84], 0.32);
      }

      // TIERS 3 & 4: 42U Personal AI Datacenter Rack flush-aligned against HQ SE East Wall (X=51.05, Z=63.55)!
      // Zero narrow gap behind rack + wide 5.1m unobstructed viewing promenade in front (X: 45.2..50.3)!
      const rx = 51.05, rz = 63.55;
      if (hw.chassis4u) {
        addBox(gInt, 'solid', rx, 2.35, rz, 1.48, 3.7, 1.80, [0.08, 0.10, 0.14]);
        addBox(gInt, 'grate', rx + 0.75, 2.35, rz, 0.04, 3.5, 1.64, [0.30, 0.34, 0.40], { uvTile: 2.0 });
        for (const uy of [1.25, 1.72]) {
          addBox(gInt, 'serverFront', rx - 0.75, uy, rz, 0.06, 0.40, 1.52, [0.92, 0.95, 0.98], { uvStretch: true });
        }
      }
      if (hw.nic100g) {
        addLimbSegment(gInt, 'solid', [rx - 0.76, 1.45, rz + 0.66], [rx - 0.76, 3.65, rz + 0.66], 0.022, 0.022, 6, teal, 0.78);
        addLimbSegment(gInt, 'solid', [rx - 0.76, 1.45, rz + 0.56], [rx - 0.76, 3.65, rz + 0.56], 0.018, 0.018, 6, [0.92, 0.74, 0.18], 0.72);
      }
      if (hw.torSwitch) {
        addBox(gInt, 'solid', rx - 0.75, 3.68, rz, 0.10, 0.24, 1.50, [0.14, 0.18, 0.24]);
        addBox(gInt, 'solid', rx - 0.80, 3.68, rz, 0.03, 0.04, 1.32, [0.00, 0.90, 0.96], { emissive: 0.85 });
      }
      if (hw.zfsNas) {
        addBox(gInt, 'serverFront', rx - 0.75, 2.55, rz, 0.08, 0.76, 1.52, [0.88, 0.94, 0.96], { uvStretch: true });
        addBox(gInt, 'solid', rx - 0.80, 2.86, rz + 0.60, 0.03, 0.04, 0.06, [0.00, 0.92, 0.50], { emissive: 0.90 });
      }
      if (hw.subpanel240v) {
        // Wall-Mounted 240V / 3-Phase Electrical Sub-Panel on East HQ Wall
        addBox(gInt, 'solid', 52.14, 2.25, 63.55, 0.22, 1.65, 1.05, [0.24, 0.27, 0.30]);
        addBox(gInt, 'solid', 52.00, 2.65, 63.55, 0.06, 0.24, 0.65, [0.98, 0.76, 0.14], { emissive: 0.95 });
      }
      if (hw.upsBattery) {
        // Online Double-Conversion UPS Battery Tower (glowing green 100% READY LCD!)
        addBox(gInt, 'solid', rx + 0.05, 1.45, 61.85, 1.30, 1.90, 1.10, [0.09, 0.11, 0.15]);
        addBox(gInt, 'solid', rx - 0.61, 2.02, 61.85, 0.06, 0.32, 0.66, [0.00, 0.94, 0.48], { emissive: 1.0 });
      }
      if (hw.cduChiller) {
        // Liquid Cooling Chiller Manifold (CDU) + Copper & Cyan Coolant Supply Pipes
        addBox(gInt, 'solid', rx + 0.05, 1.55, 65.25, 1.30, 2.10, 1.10, [0.12, 0.18, 0.24]);
        addLimbSegment(gInt, 'solid', [rx - 0.60, 2.45, 64.9], [rx - 0.60, 2.45, 63.7], 0.05, 0.05, 6, copper);
        addLimbSegment(gInt, 'solid', [rx - 0.60, 2.15, 64.9], [rx - 0.60, 2.15, 63.7], 0.05, 0.05, 6, teal, 0.95);
      }
      if (hw.localStack) {
        // Sovereign Local AI Online Holographic Beacon & Live Telemetry Crown above 42U Rack!
        addBox(gInt, 'qiScreen', rx - 0.70, 4.55, rz, 0.10, 0.95, 1.60, [1,1,1], { uvStretch: true, emissive: 0.98 });
        addEllipsoid(gInt, 'solid', rx, 4.65, rz, 0.42, 0.42, 0.42, 0, [0.00, 0.96, 0.72], 1.0, 10, 6);
      }
    }

    if (tier === 1) {
      addBox(gTop, 'marble', 40.0, 19.55, 55.0, 26.8, 0.85, 24.8, [0.12, 0.17, 0.26], { bottomFace: true });
    } else if (tier === 2) {
      addBox(gTop, 'qiGlass', 40.0, 25.8, 55.0, 25.0, 13.0, 23.0, [0.95, 1.0, 1.0], { uvTile: 12 });
      addBox(gTop, 'solid', 40.0, 32.7, 55.0, 25.8, 0.8, 23.8, teal, { emissive: 0.85 });
      addBox(gTop, 'qiBrand', 40.0, 27.8, 43.3, 18.0, 5.5, 0.3, [1,1,1], { uvStretch: true, emissive: 0.75 });
    } else if (tier === 3) {
      addBox(gTop, 'qiGlass', 40.0, 36.2, 55.0, 25.0, 34.0, 23.0, [1,1,1], { uvTile: 14 });
      addBox(gTop, 'qiGlass', 40.0, 59.2, 55.0, 19.5, 14.0, 18.0, [1,1,1], { uvTile: 12 });
      for (const fx of [27.3, 52.7]) {
        addBox(gTop, 'solid', fx, 36.2, 43.3, 0.65, 34.0, 0.65, teal, { emissive: 0.95 });
        addBox(gTop, 'solid', fx, 36.2, 66.7, 0.65, 34.0, 0.65, teal, { emissive: 0.95 });
      }
      addBox(gTop, 'solid', 40.0, 66.6, 55.0, 20.4, 0.9, 18.8, teal, { emissive: 0.95 });
      addBox(gTop, 'qiBrand', 40.0, 49.2, 43.2, 22.0, 7.5, 0.4, [1,1,1], { uvStretch: true, emissive: 0.85 });
    } else if (tier === 4) {
      addBox(gTop, 'qiGlass', 40.0, 40.2, 55.0, 25.4, 42.0, 23.4, [1,1,1], { uvTile: 14 });
      addBox(gTop, 'solid', 40.0, 61.7, 55.0, 28.4, 1.2, 26.4, teal, { emissive: 0.95 });
      addBox(gTop, 'qiGlass', 40.0, 77.2, 55.0, 19.6, 30.0, 18.4, [1,1,1], { uvTile: 12 });
      addBox(gTop, 'solid', 40.0, 92.6, 55.0, 21.0, 1.0, 19.6, teal, { emissive: 1.0 });
      addHippedRoof(gTop, 'qiGlass', 40.0, 93.2, 55.0, 18.0, 16.5, 7.0, 6.5, 9.0, [0.8, 1.0, 0.96]);
      addCylinder(gTop, 'solid', 40.0, 113.2, 55.0, 0.4, 1.6, 24.0, 8, teal, 1.0);
      for (const fx of [27.2, 52.8]) for (const fz of [43.2, 66.8]) {
        addBox(gTop, 'solid', fx, 40.2, fz, 0.85, 42.0, 0.85, teal, { emissive: 1.0 });
      }
      addBox(gTop, 'qiBrand', 40.0, 73.2, 45.5, 22.0, 9.5, 0.5, [1,1,1], { uvStretch: true, emissive: 0.95 });
      addBox(gTop, 'qiBrand', 29.8, 73.2, 55.0, 20.0, 9.5, 0.5, [1,1,1], { rotY: Math.PI/2, uvStretch: true, emissive: 0.95 });
    }

    MNA_DEALS.forEach(d => {
      if (!this.acquired[d.id]) return;
      const [rx, rz] = d.targetPos;
      const topY = d.id === 'mna_prop' ? 198 : (d.id === 'mna_bank' ? 40 : (d.id === 'mna_clearing' ? 24 : 11));
      addBox(gTop, 'qiBrand', rx, topY, rz, 14.0, 4.5, 0.5, [1,1,1], { uvStretch: true, emissive: 0.95 });
    });

    this.drawsInt = uploadGroup(gInt, false);
    this.drawsTop = uploadGroup(gTop, false);
  },

  canAffordBuild(item) {
    const c = item.cost, inv = MonumentSystem.inv;
    if (this.built[item.id]) return false;
    if (item.reqBuilds && item.reqBuilds.some(k => !this.built[k])) return false;
    if (item.reqMnaCount && this.getMnaCount() < item.reqMnaCount) return false;
    return player.scrap >= c.scrap && inv.tech >= c.tech && inv.gpu >= c.gpu && inv.fiber >= c.fiber && inv.fuses >= c.fuse;
  },

  buyBuild(id) {
    const item = HQ_BUILDS.find(b => b.id === id);
    if (!item || this.built[id]) return;
    if (!this.canAffordBuild(item)) {
      const c = item.cost, inv = MonumentSystem.inv, miss = [];
      if (item.reqBuilds && item.reqBuilds.some(k => !this.built[k])) miss.push('Earlier HQ builds');
      if (item.reqMnaCount && this.getMnaCount() < item.reqMnaCount) miss.push(`${item.reqMnaCount - this.getMnaCount()} M&A Deal(s)`);
      if (player.scrap < c.scrap) miss.push(`${c.scrap - player.scrap} more Scrap`);
      if (inv.tech < c.tech) miss.push(`${c.tech - inv.tech} Tech Trash`);
      if (inv.gpu < c.gpu) miss.push(`${c.gpu - inv.gpu} GPU`);
      if (inv.fiber < c.fiber) miss.push(`${c.fiber - inv.fiber} Fiber`);
      if (inv.fuses < c.fuse) miss.push(`${c.fuse - inv.fuses} Electric Fuse`);
      this.setFeedback('warn', `<span>⚠️ <b>Cannot build ${item.name} yet:</b> Missing ${miss.join(' • ')}</span><button class="btn btn-sm" data-hq-go="parts" style="border-color:#f5c841;color:#fef3c7;">Buy Parts in Tab 5 →</button>`);
      showToast(`⚠️ Missing for ${item.name}: ${miss.join(', ')}`);
      return;
    }
    const c = item.cost, inv = MonumentSystem.inv;
    player.scrap -= c.scrap; inv.tech -= c.tech; inv.gpu -= c.gpu; inv.fiber -= c.fiber; inv.fuses -= c.fuse;
    this.built[id] = true;
    this.rebuild3D();
    MonumentSystem.syncUI();
    this.save();
    this.renderModal();
    if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    this.setFeedback('ok', `<span>✅ <b>BUILT IN 3D INSIDE QUANTINVESTS HQ:</b> ${item.name}! Close modal [ESC] to walk through your upgraded floor.</span>`);
    if (id === 'aiCore') {
      document.getElementById('ai-live-panel').classList.add('active');
      showToast('🤖 AUTONOMOUS QUANTINVESTS AI CORE ONLINE — "WHERE THE QUANT INVESTS FOR YOU"!');
    } else {
      showToast(`🏗️ BUILT IN QUANTINVESTS HQ: ${item.name.toUpperCase()}!`);
    }
    if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('hq_action');
  },

  buyMna(id) {
    const deal = MNA_DEALS.find(d => d.id === id);
    if (!deal || this.acquired[id]) return;
    if (deal.reqAI && !this.built.aiCore) { showToast('Build the Autonomous AI Core inside HQ before executing the Mega-Merger!'); return; }
    if (RoadmapSystem.netWorth < deal.cash || player.scrap < deal.scrap) {
      showToast(`Need $${deal.cash.toLocaleString()} Fund Capital & ${deal.scrap} SCRAP!`);
      return;
    }
    const cashBefore = Math.round(RoadmapSystem.netWorth || 0);
    const scrapBefore = Math.round(player.scrap || 0);
    RoadmapSystem.netWorth = Math.max(0, Math.round(RoadmapSystem.netWorth - deal.cash));
    player.scrap = Math.max(0, player.scrap - deal.scrap);
    if (typeof PortfolioLedger !== 'undefined') {
      PortfolioLedger.record({ cat: 'MNA', asset: 'USD', delta: -deal.cash, balBefore: cashBefore, balAfter: RoadmapSystem.netWorth, fee: 0, note: `M&A Closed: ${deal.name}` });
      PortfolioLedger.record({ cat: 'SCRAP', asset: 'SCRAP', delta: -deal.scrap, balBefore: scrapBefore, balAfter: player.scrap, fee: 0, note: `M&A Scrap Fee: ${deal.name}` });
    }
    this.acquired[id] = true;
    MonumentSystem.inv.gpu += deal.grant.gpu;
    MonumentSystem.inv.fiber += deal.grant.fiber;
    MonumentSystem.inv.tech += deal.grant.tech;
    this.rebuild3D();
    MonumentSystem.syncUI();
    RoadmapSystem.syncUI();
    this.save();
    this.renderModal();
    showToast(`🤝 M&A CLOSED: ${deal.name.toUpperCase()} → HQ EVOLVED TO ${this.getTierTitle()}!`);
    if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('hq_action');
  },

  buyElectronic(kind, scrapCost) {
    if (player.scrap < scrapCost) {
      this.setFeedback('warn', `<span>⚠️ <b>Need ${scrapCost} Scrap</b> (you have ${player.scrap} Scrap) — loot crates or recycle Tech Trash!</span>`);
      showToast(`Need ${scrapCost} SCRAP (or scavenge free across Lower Manhattan monuments!)`);
      return;
    }
    const scrapBefore = Math.round(player.scrap || 0);
    player.scrap = Math.max(0, player.scrap - scrapCost);
    if (typeof PortfolioLedger !== 'undefined') {
      PortfolioLedger.record({ cat: 'SCRAP', asset: 'SCRAP', delta: -scrapCost, balBefore: scrapBefore, balAfter: player.scrap, fee: 0, note: `Parts Supply: +1 ${kind}` });
    }
    if (kind === 'fuse') MonumentSystem.inv.fuses++;
    else if (kind === 'heavyFuses') MonumentSystem.inv.heavyFuses = (MonumentSystem.inv.heavyFuses || 0) + 1;
    else MonumentSystem.inv[kind] = (MonumentSystem.inv[kind] || 0) + 1;
    MonumentSystem.syncUI();
    this.save();
    if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    const inv = MonumentSystem.inv;
    const meta = {
      tech:       { name: 'Tech Trash',           qty: inv.tech,       item: 'tech',       where: 'Use in Tab 2 (AI Hardware Lab) or Tab 1 (HQ Builds)', goTab: 'hw',    tier: 2 },
      gpu:        { name: 'Tensor GPU Chip',      qty: inv.gpu,        item: 'gpu',        where: 'Mount in Tab 2 (AI Hardware Lab → Tier 2 Multi-GPU) or Tab 1 (HQ GPU Cluster)', goTab: 'hw', tier: 2 },
      fiber:      { name: 'Optical Fiber Relay',  qty: inv.fiber,      item: 'fiber',      where: 'Mount in Tab 2 (NVLink / 100GbE) or Tab 1 (Co-Lo Fiber)', goTab: 'hw', tier: 2 },
      fuse:       { name: 'Electric Fuse',        qty: inv.fuses,      item: 'fuse',       where: 'Insert in B1 Subway Breaker Box [E] or Tab 2 (2400W PSU)', goTab: 'hw', tier: 2 },
      signals:    { name: 'Supply Signal Flare',  qty: inv.signals,    item: 'signals',    where: 'Press [X] outdoors to summon a C-130 Airdrop Crate!', goTab: null },
      heavyFuses: { name: 'Heavy Fuse (Powergrid)',qty: inv.heavyFuses,item: 'heavyFuses', where: 'Slot 2/2 at ConEd Substation & B2 Sewer to unlock Powergrid Loot Rooms!', goTab: 'power' }
    }[kind] || { name: kind.toUpperCase(), qty: 1, item: kind, where: 'Stored in your Wall Street Briefcase [Tab]', goTab: null };
    this.renderModal();
    const mountBtn = meta.goTab ? `<button class="btn btn-sm" data-hq-go="${meta.goTab}" ${meta.tier ? `data-tier="${meta.tier}"` : ''} style="border-color:#00e676;color:#d1fae5;">🔧 Use / Mount →</button>` : '';
    this.setFeedback('ok', `<span>✅ <b>STORED IN BRIEFCASE:</b> +1 ${meta.name} (Now: <b>${meta.qty}</b>) — ${meta.where}</span><span style="display:flex;gap:5px;">${mountBtn}<button class="btn btn-sm" data-hq-go="briefcase" data-item="${meta.item}" style="border-color:#f5c841;color:#fef3c7;">💼 Inspect Briefcase [Tab]</button></span>`);
    showToast(`✅ STORED IN BRIEFCASE: +1 ${meta.name.toUpperCase()} (Now: ${meta.qty}) — Press [Tab] to inspect or mount in AI Lab!`);
    if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('hq_action');
  },

  tick(dt) {
    const reg = typeof MarketEventSystem !== 'undefined' ? MarketEventSystem.getActive() : { aiMult: 1, passiveMult: 1, longBias: 0.65, short: 'STEADY' };
    const suitBonus = (typeof SurvivalSystem !== 'undefined' && SurvivalSystem.gearId === 'suit') ? 1.15 : 1.0;
    const powerBonus = (typeof PowerGridSystem !== 'undefined' && PowerGridSystem.getYieldMultiplier) ? PowerGridSystem.getYieldMultiplier() : 1.0;
    const allyBonus = (typeof SafehouseSystem !== 'undefined' && SafehouseSystem.allies[0] && SafehouseSystem.allies[0].auth) ? 1.10 : 1.0;
    const engBonus = (typeof EngFloorSystem !== 'undefined' && EngFloorSystem.getYieldMultiplier) ? EngFloorSystem.getYieldMultiplier() : 1.0;
    const passiveMult = (typeof MarketEventSystem !== 'undefined' ? MarketEventSystem.getPassiveMult() : (reg.passiveMult || 1)) * suitBonus * powerBonus * allyBonus * engBonus;
    const pps = Math.round(this.getPassivePerSec() * passiveMult);
    if (pps > 0) {
      this.passiveTimer += dt;
      if (this.passiveTimer >= 1.0) {
        RoadmapSystem.netWorth += pps;
        this.passiveTimer -= 1.0;
        RoadmapSystem.syncUI();
      }
    }
    if (typeof TradeDeskSystem !== 'undefined') TradeDeskSystem.tick(dt);
    if (typeof PortfolioLedger !== 'undefined') PortfolioLedger.tick(dt);
    const panel = document.getElementById('ai-live-panel');
    if (this.built.aiCore) {
      panel.classList.add('active');
      this.aiTickTimer += dt;
      const aiMult = typeof MarketEventSystem !== 'undefined' ? MarketEventSystem.getAiMult() : (reg.aiMult || 1.0);
      const ocMult = (typeof CompanionSystem !== 'undefined' && CompanionSystem.getOverclockMult) ? CompanionSystem.getOverclockMult() : 1.0;
      const mult = (this.acquired.mna_bank ? 5.0 : 1.0) * aiMult * ocMult;
      if (this.aiTickTimer >= 2.4) {
        this.aiTickTimer = 0;
        const sym = AI_TICKERS[Math.floor(Math.random() * AI_TICKERS.length)];
        const bullish = Math.random() < (reg.longBias ?? 0.65);
        const ci = bullish ? (22 + Math.floor(Math.random() * 45)) : -(22 + Math.floor(Math.random() * 40));
        const sigM = bullish ? (3 + Math.floor(Math.random() * 5)) : -(3 + Math.floor(Math.random() * 5));
        const pnl = Math.round((2800 + Math.random() * 5400) * mult);
        RoadmapSystem.netWorth += pnl;
        const side = bullish ? 'LONG ' : 'SHORT';
        const tag = reg.id && reg.id !== 'NORMAL' ? ` [${reg.short}]` : '';
        this.recentTrades.unshift(`${side} ${sym} +$${pnl.toLocaleString()} | CI ${ci>0?'+':''}${ci}${tag}`);
        if (this.recentTrades.length > 3) this.recentTrades.pop();
        document.getElementById('ai-trade-log').innerHTML = this.recentTrades.join('<br/>');
        const aum = RoadmapSystem.netWorth;
        document.getElementById('ai-aum-pill').textContent = aum >= 1e9 ? `$${(aum/1e9).toFixed(2)}B AUM` : (aum >= 1e6 ? `$${(aum/1e6).toFixed(2)}M AUM` : `$${Math.round(aum/1000)}K AUM`);
        SoundFX.trade();
        RoadmapSystem.syncUI();
      }
    } else {
      panel.classList.remove('active');
    }
  },

  renderModal() {
    const inv = MonumentSystem.inv;
    document.getElementById('hq-tier-lbl').textContent = this.getTierTitle();
    const nlvHq = (typeof PortfolioLedger !== 'undefined' && PortfolioLedger.getNetLiqValue)
      ? PortfolioLedger.getNetLiqValue()
      : Math.round(RoadmapSystem.netWorth || 0);
    document.getElementById('hq-cash-lbl').textContent = `$${nlvHq.toLocaleString()}`;
    document.getElementById('hq-scrap-lbl').textContent = player.scrap;
    document.getElementById('hq-elec-lbl').textContent = `${inv.tech} Tech • ${inv.gpu} GPU • ${inv.fiber} Fiber • ${inv.fuses} Fuse`;
    document.getElementById('hq-ai-lbl').textContent = this.built.aiCore
      ? `100% AUTONOMOUS (+$${this.getPassivePerSec().toLocaleString()}/s)`
      : `${this.getAIComputePct()}% (${this.getMnaCount()}/2 M&A)`;

    const hs = this.getHardwareStats();
    const hwTabBtn = document.getElementById('hq-tab-hw');
    if (hwTabBtn) hwTabBtn.textContent = `2. AI Hardware Lab (${hs.installedCount}/${hs.totalCount})`;

    const tradeTabBtn = document.getElementById('hq-tab-trade');
    if (tradeTabBtn && typeof TradeDeskSystem !== 'undefined') {
      const nOpen = TradeDeskSystem.positions.length;
      tradeTabBtn.textContent = nOpen > 0 ? `8. Live Trade Desk (${nOpen} OPEN) 📈` : '8. Live Trade Desk 📈';
    }

    ['build','hw','design','mna','parts','power','team','trade','ledger'].forEach(t => {
      const el = document.getElementById('hq-tab-' + t);
      if (el) el.classList.toggle('active', this.tab === t);
    });
    const body = document.getElementById('hq-tab-content');

    if (this.tab === 'ledger' && typeof PortfolioLedger !== 'undefined') {
      PortfolioLedger.renderTab(body);
      return;
    }
    if (this.tab === 'trade' && typeof TradeDeskSystem !== 'undefined') {
      TradeDeskSystem.renderTab(body);
      return;
    }

    if (this.tab === 'power' && typeof PowerGridSystem !== 'undefined') {
      PowerGridSystem.renderTab(body);
      return;
    }
    if (this.tab === 'team' && typeof SafehouseSystem !== 'undefined') {
      SafehouseSystem.renderTab(body);
      return;
    }

    if (this.tab === 'design') {
      const d = this.design;
      const placedCount = (d.items || []).length;
      const dYield = this.getDesignYield();
      const rotLabels = ['0° N', '90° E', '180° S', '270° W'];
      const catList = this.designCatFilter === 'all' ? DESIGN_CATALOG : DESIGN_CATALOG.filter(x => x.cat === this.designCatFilter);
      const cellMap = {};
      (d.items || []).forEach(it => { cellMap[`${it.c},${it.r}`] = it; });

      let gridHtml = '';
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 8; c++) {
          const key = `${c},${r}`;
          const res = HQ_GRID_RESERVED[key];
          if (res) {
            gridHtml += `<div class="dsg-cell locked" title="Fixed HQ Landmark">${res}</div>`;
          } else if (cellMap[key]) {
            const it = cellMap[key];
            const cat = DESIGN_CATALOG.find(x => x.id === it.id);
            gridHtml += `<button class="dsg-cell ${cat ? cat.cat : ''}" data-c="${c}" data-r="${r}" title="Click to Remove (${cat ? cat.cost : 0} Scrap refund)">
              <span>${cat ? cat.icon : '■'}</span><span>${cat ? cat.short : ''} ${['↑','→','↓','←'][it.rot % 4]}</span>
            </button>`;
          } else {
            gridHtml += `<button class="dsg-cell" data-c="${c}" data-r="${r}" title="Click to place selected Office/Datacenter item here">+</button>`;
          }
        }
      }

      body.innerHTML = `
        <div class="dsg-top">
          <div class="dsg-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="dsg-lbl">1. 1-CLICK OFFICE &amp; DATACENTER THEMES</span>
              <span style="font-family:monospace;font-size:10px;color:#00e676;font-weight:800;">${placedCount} PIECES • +$${dYield.toLocaleString()}/s</span>
            </div>
            <div class="dsg-swatches">
              ${Object.values(DESIGN_THEMES).map(th => `<button class="dsg-chip dsg-theme-btn" data-th="${th.id}"><span class="dsg-dot" style="background:${th.hex};"></span>${th.name}</button>`).join('')}
            </div>
            <div class="dsg-lbl" style="margin-top:2px;">FLOOR FINISH</div>
            <div class="dsg-swatches">
              ${Object.entries(DESIGN_FLOORS).map(([k, f]) => `<button class="dsg-chip dsg-style-btn ${d.floor===k?'active':''}" data-k="floor" data-v="${k}">${f.name}</button>`).join('')}
            </div>
            <div class="dsg-lbl" style="margin-top:2px;">LED ACCENT &amp; CEILING MOOD</div>
            <div class="dsg-swatches">
              ${Object.entries(DESIGN_ACCENTS).map(([k, a]) => `<button class="dsg-chip dsg-style-btn ${d.accent===k?'active':''}" data-k="accent" data-v="${k}"><span class="dsg-dot" style="background:${a.hex};"></span>${a.name}</button>`).join('')}
            </div>
            <div class="dsg-swatches">
              ${Object.entries(DESIGN_LIGHTS).map(([k, l]) => `<button class="dsg-chip dsg-style-btn ${d.light===k?'active':''}" data-k="light" data-v="${k}">💡 ${l.name}</button>`).join('')}
            </div>
            <div class="dsg-lbl" style="margin-top:4px;">2. INTERACTIVE HQ FLOORPLAN (CLICK TILE TO PLACE / REMOVE)</div>
            <div class="dsg-grid">${gridHtml}</div>
            <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:2px;">
              <button class="btn btn-sm dsg-tpl-btn" data-tpl="office" style="border-color:#f5c841;color:#fef3c7;">✨ Boutique Quant Office</button>
              <button class="btn btn-sm dsg-tpl-btn" data-tpl="datacenter" style="border-color:#00f2fe;color:#cffafe;">❄️ Hyperscale AI Datacenter</button>
              <button class="btn btn-sm dsg-tpl-btn" data-tpl="clear" style="margin-left:auto;">Clear (Refund)</button>
            </div>
          </div>

          <div class="dsg-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="dsg-lbl">3. OFFICE &amp; DATACENTER CATALOG (12)</span>
              <button id="dsg-rot-btn" class="btn btn-sm" style="border-color:#00f2fe;">↻ Facing: ${rotLabels[this.placeRot % 4]}</button>
            </div>
            <div class="dsg-swatches">
              <button class="dsg-chip dsg-cat-btn ${this.designCatFilter==='all'?'active':''}" data-cat="all">All (12)</button>
              <button class="dsg-chip dsg-cat-btn ${this.designCatFilter==='office'?'active':''}" data-cat="office">🏢 Offices (6)</button>
              <button class="dsg-chip dsg-cat-btn ${this.designCatFilter==='dc'?'active':''}" data-cat="dc">❄️ Datacenter (6)</button>
            </div>
            <div class="dsg-catalog">
              ${catList.map(item => `
                <button class="dsg-item ${this.selectedCatalogId===item.id?'selected':''}" data-cid="${item.id}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                    <span style="font-size:11px;font-weight:800;color:#fff;">${item.icon} ${item.name}</span>
                  </div>
                  <div style="font-size:9.5px;color:#94a3b8;line-height:1.3;">${item.desc}</div>
                  <div style="display:flex;justify-content:space-between;margin-top:2px;font-family:monospace;font-size:9.5px;">
                    <span style="color:#f5c841;">${item.cost} Scrap</span>
                    <span style="color:#00e676;">+$${item.yieldPerSec}/s</span>
                  </div>
                </button>
              `).join('')}
            </div>
            <div style="font-size:10px;color:#94a3b8;line-height:1.35;">
              Tip: Select any Office Desk, Glass Divider, 42U GPU Rack, Cold-Aisle Pod, or CRAC Chiller above, pick rotation, and click any <b>+</b> floor tile to build live in 3D. Clicking a placed tile refunds <b>100% Scrap</b>!
            </div>
          </div>
        </div>
      `;
      body.querySelectorAll('.dsg-theme-btn').forEach(b => b.onclick = () => this.applyDesignTheme(b.dataset.th));
      body.querySelectorAll('.dsg-style-btn').forEach(b => b.onclick = () => this.setDesignStyle(b.dataset.k, b.dataset.v));
      body.querySelectorAll('.dsg-cat-btn').forEach(b => b.onclick = () => { this.designCatFilter = b.dataset.cat; this.renderModal(); });
      body.querySelectorAll('.dsg-item').forEach(b => b.onclick = () => { this.selectedCatalogId = b.dataset.cid; this.renderModal(); });
      body.querySelectorAll('.dsg-cell:not(.locked)').forEach(b => b.onclick = () => this.clickDesignCell(parseInt(b.dataset.c, 10), parseInt(b.dataset.r, 10)));
      body.querySelectorAll('.dsg-tpl-btn').forEach(b => b.onclick = () => this.applyLayoutTemplate(b.dataset.tpl));
      const rotBtn = document.getElementById('dsg-rot-btn');
      if (rotBtn) rotBtn.onclick = () => { this.placeRot = (this.placeRot + 1) % 4; this.renderModal(); };
    } else if (this.tab === 'hw') {
      const tiers = [
        { t: 1, name: '1. Motherboard', max: 6 },
        { t: 2, name: '2. AI Node', max: 4 },
        { t: 3, name: '3. 4U Server', max: 4 },
        { t: 4, name: '4. Datacenter', max: 4 }
      ];
      const filtered = this.hwTierFilter === 'all' ? AI_HW_PARTS : AI_HW_PARTS.filter(p => p.tier === this.hwTierFilter);
      body.innerHTML = `
        <div class="hw-telem-bar">
          <div class="hw-kpi"><div class="hw-kpi-lbl">RIG ASSEMBLY</div><div class="hw-kpi-val" style="color:#00e676;">${hs.installedCount} / ${hs.totalCount} PARTS</div></div>
          <div class="hw-kpi"><div class="hw-kpi-lbl">TOTAL AI VRAM</div><div class="hw-kpi-val">${hs.vramGB} GB</div></div>
          <div class="hw-kpi"><div class="hw-kpi-lbl">LOCAL SPEED</div><div class="hw-kpi-val" style="color:#a855f7;">${hs.tokPerSec} tok/s</div></div>
          <div class="hw-kpi"><div class="hw-kpi-lbl">HARDWARE YIELD</div><div class="hw-kpi-val" style="color:#f5c841;">+$${hs.hwYield.toLocaleString()}/s${hs.hasUPS ? ' • UPS' : ''}</div></div>
        </div>
        <div class="hw-blueprint">
          ${tiers.map(tr => {
            const doneC = AI_HW_PARTS.filter(p => p.tier === tr.t && this.hw[p.id]).length;
            const pct = Math.round((doneC / tr.max) * 100);
            return `<div class="hw-stage-box ${doneC === tr.max ? 'complete' : ''}">
              <div style="display:flex;justify-content:space-between;font-weight:800;color:${doneC===tr.max?'#00e676':'#e2e8f0'};"><span>${tr.name}</span><span>${doneC}/${tr.max}</span></div>
              <div class="hw-stage-bar"><div class="hw-stage-fill" style="width:${pct}%;"></div></div>
            </div>`;
          }).join('')}
        </div>
        <div class="hw-tier-bar">
          <button class="hw-tier-btn ${this.hwTierFilter==='all'?'active':''}" data-tier="all">All 18 Parts</button>
          <button class="hw-tier-btn ${this.hwTierFilter===1?'active':''}" data-tier="1">1. Motherboard (6)</button>
          <button class="hw-tier-btn ${this.hwTierFilter===2?'active':''}" data-tier="2">2. Multi-GPU Node (4)</button>
          <button class="hw-tier-btn ${this.hwTierFilter===3?'active':''}" data-tier="3">3. 4U Rack Server (4)</button>
          <button class="hw-tier-btn ${this.hwTierFilter===4?'active':''}" data-tier="4">4. Private Datacenter (4)</button>
          <span style="margin-left:auto;font-size:10px;color:#94a3b8;">Every installed part physically builds in 3D on your HQ ESD Workbench &amp; 42U Rack!</span>
        </div>
        <div class="qi-grid">${filtered.map(part => {
          const done = !!this.hw[part.id];
          const isSalvaged = !!(this.salvaged && this.salvaged[part.id] && !done);
          const ok = this.canAffordHw(part);
          const miss = (!done && !ok) ? this.getMissingHw(part) : [];
          const c = part.cost;
          const costStr = isSalvaged
            ? '🎁 FIELD SALVAGE — FREE (0 SCRAP!)'
            : [
                c.scrap ? `${c.scrap} Scrap` : '', c.tech ? `${c.tech} Tech` : '',
                c.gpu ? `${c.gpu} GPU` : '', c.fiber ? `${c.fiber} Fiber` : '', c.fuse ? `${c.fuse} Fuse` : ''
              ].filter(Boolean).join(' • ');
          const missingReq = isSalvaged ? [] : (part.req || []).filter(r => !this.hw[r]).map(r => {
            const rp = AI_HW_PARTS.find(x => x.id === r);
            return rp ? rp.name.split('(')[0].trim() : r;
          });
          const missingRes = miss.filter(m => !m.startsWith('Install "'));
          const perkStr = [
            part.vramGB ? `+${part.vramGB}GB VRAM` : '',
            part.tokPerSec ? `+${part.tokPerSec} tok/s` : '',
            `+$${part.yieldPerSec}/s Compute`
          ].filter(Boolean).join(' • ');
          return `
            <div class="qi-item ${done ? 'built' : ''}" ${isSalvaged ? 'style="border-color:#00e676; background:rgba(0,230,118,0.10);"' : ''}>
              <div>
                <div style="display:flex;justify-content:space-between;gap:6px;align-items:center;">
                  <span style="font-size:12px;font-weight:800;color:${done ? '#00e676' : (isSalvaged ? '#a7f3d0' : '#fff')};">${done ? '✓ ' : (isSalvaged ? '🎁 ' : '')}${part.name}</span>
                  <span style="font-family:monospace;font-size:9px;color:#94a3b8;white-space:nowrap;">${part.tierName}</span>
                </div>
                <div class="hw-spec-pill">${part.spec}</div>
                <div style="font-size:10.5px;color:#b8c7d6;margin-top:5px;line-height:1.4;"><b style="color:#7dd3fc;">Why AI needs it:</b> ${part.why}</div>
                <div style="font-size:10px;color:#6ce88b;margin-top:5px;font-weight:700;">${perkStr}</div>
                ${missingReq.length && !done ? `<div style="font-size:9.5px;color:#f5c841;margin-top:3px;">Requires first: ${missingReq.join(', ')}</div>` : ''}
                ${!missingReq.length && missingRes.length && !done ? `<div class="hq-miss-tag">Missing: ${missingRes.join(' • ')}</div>` : ''}
              </div>
              <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <span style="font-size:10px;color:${isSalvaged ? '#00e676' : '#ffd875'};font-family:monospace;font-weight:${isSalvaged ? '900' : '400'};">${costStr}</span>
                ${done ? '<span style="font-size:10px;font-weight:900;color:#00e676;">MOUNTED IN 3D</span>' : `<button class="qi-btn hq-do-hw ${ok ? '' : 'needs-parts'}" data-id="${part.id}">${isSalvaged ? 'Mount Free' : (ok ? 'Install in 3D' : 'Need Parts')}</button>`}
              </div>
            </div>
          `;
        }).join('')}</div>
      `;
      body.querySelectorAll('.hw-tier-btn').forEach(b => b.onclick = () => {
        this.hwTierFilter = b.dataset.tier === 'all' ? 'all' : parseInt(b.dataset.tier, 10);
        this.renderModal();
      });
      body.querySelectorAll('.hq-do-hw').forEach(b => b.onclick = () => this.buyHardware(b.dataset.id));
    } else if (this.tab === 'build') {
      body.innerHTML = `<div class="qi-grid">${HQ_BUILDS.map(item => {
        const done = !!this.built[item.id];
        const ok = this.canAffordBuild(item);
        const c = item.cost;
        const costStr = [
          c.scrap ? `${c.scrap} Scrap` : '', c.tech ? `${c.tech} Tech` : '',
          c.gpu ? `${c.gpu} GPU` : '', c.fiber ? `${c.fiber} Fiber` : '', c.fuse ? `${c.fuse} Fuse` : ''
        ].filter(Boolean).join(' • ');
        const reqStr = item.reqMnaCount ? `<div style="font-size:10px;color:#ffd875;">Requires all 5 builds + ${item.reqMnaCount} M&amp;A Deals (${this.getMnaCount()}/${item.reqMnaCount})</div>` : '';
        return `
          <div class="qi-item ${done ? 'built' : ''}">
            <div>
              <div style="font-size:12.5px;font-weight:800;color:${done ? '#00f2c3' : '#fff'};">${done ? '✓ ' : ''}${item.name}</div>
              <div style="font-size:10.5px;color:#9eb0c2;margin-top:4px;line-height:1.4;">${item.desc}</div>
              <div style="font-size:10px;color:#6ce88b;margin-top:5px;font-weight:700;">${item.perk}</div>
              ${reqStr}
            </div>
            <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <span style="font-size:10px;color:#ffd875;font-family:monospace;">${costStr}</span>
              ${done ? '<span style="font-size:10px;font-weight:800;color:#00f2c3;">INSTALLED</span>' : `<button class="qi-btn hq-do-build ${ok ? '' : 'needs-parts'}" data-id="${item.id}">${ok ? 'Build' : 'Need Parts'}</button>`}
            </div>
          </div>
        `;
      }).join('')}</div>`;
      body.querySelectorAll('.hq-do-build').forEach(b => b.onclick = () => this.buyBuild(b.dataset.id));
    } else if (this.tab === 'mna') {
      body.innerHTML = `<div class="qi-grid">${MNA_DEALS.map(d => {
        const done = !!this.acquired[d.id];
        const ok = !done && RoadmapSystem.netWorth >= d.cash && player.scrap >= d.scrap && (!d.reqAI || this.built.aiCore);
        return `
          <div class="qi-item ${done ? 'built' : ''}">
            <div>
              <div style="font-size:12.5px;font-weight:800;color:${done ? '#00f2c3' : '#fff'};">${done ? '✓ ' : ''}${d.name}</div>
              <div style="font-size:10.5px;color:#9eb0c2;margin-top:4px;line-height:1.4;">${d.desc}</div>
              <div style="font-size:10px;color:#6ce88b;margin-top:5px;font-weight:700;">Grants: +${d.grant.gpu} GPU, +${d.grant.fiber} Fiber, +${d.grant.tech} Tech • +$${d.yieldPerSec.toLocaleString()}/s</div>
              ${d.reqAI ? '<div style="font-size:10px;color:#00f2c3;">Requires Autonomous AI Core Online</div>' : ''}
            </div>
            <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <span style="font-size:10px;color:#ffd875;font-family:monospace;">$${d.cash.toLocaleString()} + ${d.scrap} Scrap</span>
              ${done ? '<span style="font-size:10px;font-weight:800;color:#00f2c3;">ACQUIRED</span>' : `<button class="qi-btn hq-do-mna" data-id="${d.id}" ${ok ? '' : 'disabled'}>Acquire</button>`}
            </div>
          </div>
        `;
      }).join('')}</div>`;
      body.querySelectorAll('.hq-do-mna').forEach(b => b.onclick = () => this.buyMna(b.dataset.id));
    } else {
      body.innerHTML = `
        <div style="font-size:11.5px;color:#b8c7d6;line-height:1.5;margin-bottom:8px;">
          Scavenge <b>Tensor GPU Chips</b>, <b>Optical Fiber Relays</b>, <b>Tech Trash</b>, and <b>Electric Fuses</b> across NYSE (1F/2F/Vault/16F), B1 Subway Tunnels, Fulton Hub, Fed Reserve &amp; Charging Bull — or procure extra electronics below with SCRAP:
        </div>
        <div class="qi-grid">
          <div class="qi-item"><div><b>+1 Tech Trash</b><div style="font-size:10.5px;color:#9eb0c2;">Used for glass offices, trading PCs &amp; server racks.</div></div><button class="qi-btn hq-buy-part" data-k="tech" data-c="45">Buy (45 Scrap)</button></div>
          <div class="qi-item"><div><b class="qi-teal">+1 Tensor GPU Chip</b><div style="font-size:10.5px;color:#9eb0c2;">Powers quant workstations, GPU supercluster &amp; AI Core.</div></div><button class="qi-btn hq-buy-part" data-k="gpu" data-c="90">Buy (90 Scrap)</button></div>
          <div class="qi-item"><div><b style="color:#38d9ff;">+1 Optical Fiber Relay</b><div style="font-size:10.5px;color:#9eb0c2;">Links QuantInvests HQ directly to NYSE matching engine.</div></div><button class="qi-btn hq-buy-part" data-k="fiber" data-c="75">Buy (75 Scrap)</button></div>
          <div class="qi-item"><div><b style="color:#ffd875;">+1 Electric Fuse</b><div style="font-size:10.5px;color:#9eb0c2;">Powers NYSE B1 Breaker Box &amp; HQ Co-Lo Switch.</div></div><button class="qi-btn hq-buy-part" data-k="fuse" data-c="40">Buy (40 Scrap)</button></div>
          <div class="qi-item" style="border-color:rgba(192,132,252,0.5);"><div><b style="color:#e9d5ff;">🟣 +1 Supply Signal Flare [X]</b><div style="font-size:10.5px;color:#9eb0c2;">Throw purple smoke anywhere outdoors to summon a C-130 Airdrop Supply Crate!</div></div><button class="qi-btn hq-buy-part" data-k="signals" data-c="120">Buy (120 Scrap)</button></div>
          <div class="qi-item" style="border-color:rgba(250,204,21,0.55);"><div><b style="color:#fde047;">⚡ +1 Heavy Fuse (Powergrid)</b><div style="font-size:10.5px;color:#9eb0c2;">Slot 2 Heavy Fuses into ConEd Substation &amp; B2 Sewer to unlock 2026 Powergrid Loot Rooms!</div></div><button class="qi-btn hq-buy-part" data-k="heavyFuses" data-c="65">Buy (65 Scrap)</button></div>
        </div>
      `;
      body.querySelectorAll('.hq-buy-part').forEach(b => b.onclick = () => this.buyElectronic(b.dataset.k, parseInt(b.dataset.c, 10)));
    }
  }
};

const hqModal = document.getElementById('hq-modal');
function toggleHQModal(force) {
  const open = typeof force === 'boolean' ? force : !hqModal.classList.contains('open');
  if (open) { closeAllModals('hq'); clearHeldKeys(); QuantHQSystem.setFeedback('', ''); }
  hqModal.classList.toggle('open', open);
  if (open) QuantHQSystem.renderModal();
}
document.getElementById('btn-hq').onclick = () => toggleHQModal(true);
document.getElementById('hq-close').onclick = () => toggleHQModal(false);
['build','hw','design','mna','parts','power','team','trade','ledger'].forEach(t => {
  const el = document.getElementById('hq-tab-' + t);
  if (el) el.onclick = () => { QuantHQSystem.tab = t; QuantHQSystem.renderModal(); };
});
QuantHQSystem.load();
QuantHQSystem.rebuild3D();

// =========================================================================
// 9C-2. RUST-STYLE WALL STREET EXECUTIVE BRIEFCASE INVENTORY ([Tab] / [I])
// Centralizes ALL player items in a 24-slot Titanium Briefcase grid +
// Equipped Attire panel + Item Inspector with 1-click Use / Mount / Pin!
// =========================================================================
const briefcaseModal = document.getElementById('briefcase-modal');

const BriefcaseSystem = {
  selectedId: null,

  getItems() {
    const inv = MonumentSystem.inv;
    const surv = (typeof SurvivalSystem !== 'undefined') ? SurvivalSystem : null;
    const fish = (typeof FishingSystem !== 'undefined') ? FishingSystem : null;
    const sh = (typeof SafehouseSystem !== 'undefined') ? SafehouseSystem : null;
    const items = [];
    const push = (it) => items.push(it);

    if (player.scrap > 0) push({
      id: 'scrap', name: 'Wall St Scrap', short: 'Scrap', icon: '⚙️', qty: player.scrap,
      cat: 'Currency / Crafting', color: '#f5c841',
      desc: 'Universal Rust salvage currency earned from crates, recycling Tech Trash, fishing, and missions. Spend Scrap in QuantInvests HQ to buy electronics, mount 3D AI hardware, build HQ upgrades, or install rooftop power.',
      where: 'Stored in Briefcase • Spend in QI HQ [B] → Tabs 1, 2, 3, 5, 6, 7',
      actions: [
        { lbl: '🛒 Buy Electronics (Parts Supply)', style: 'border-color:#f5c841;color:#fef3c7;', fn: () => { toggleBriefcaseModal(false); QuantHQSystem.tab = 'parts'; toggleHQModal(true); } },
        { lbl: '🔧 Open AI Hardware Lab [B]', style: 'border-color:#00e676;color:#d1fae5;', fn: () => { toggleBriefcaseModal(false); QuantHQSystem.tab = 'hw'; toggleHQModal(true); } }
      ]
    });

    if (inv.gpu > 0) {
      const nextGpuPart = AI_HW_PARTS.find(p => !QuantHQSystem.hw[p.id] && p.cost.gpu > 0);
      const missStr = nextGpuPart ? QuantHQSystem.getMissingHw(nextGpuPart).join(', ') : '';
      push({
        id: 'gpu', name: 'Tensor GPU Chip', short: 'Tensor GPU', icon: '🧠', qty: inv.gpu,
        cat: 'AI Compute Hardware', color: '#00f2fe',
        desc: `High-VRAM Tensor compute accelerator used to physically mount Multi-GPU nodes on your 3D HQ ESD Workbench and build the HQ GPU Supercluster & Autonomous AI Core.${nextGpuPart ? ` Next GPU build: "${nextGpuPart.name}" (${missStr ? `Needs: ${missStr}` : 'READY TO MOUNT NOW!'})` : ' All GPU rig tiers mounted!'}`,
        where: 'Stored in Briefcase • Mount physically in 3D via QI HQ [B] → Tab 2 (AI Hardware Lab) or Tab 1 (HQ Tiers)',
        actions: [
          { lbl: '🖥️ Mount in AI Hardware Lab (Tab 2)', style: 'background:#0a3b2c;border-color:#00e676;color:#d1fae5;', fn: () => { toggleBriefcaseModal(false); QuantHQSystem.tab = 'hw'; QuantHQSystem.hwTierFilter = 2; toggleHQModal(true); } },
          { lbl: '🏢 Install in HQ Tiers & Core (Tab 1)', style: 'border-color:#00f2fe;color:#cffafe;', fn: () => { toggleBriefcaseModal(false); QuantHQSystem.tab = 'build'; toggleHQModal(true); } },
          { lbl: '📍 Pin 3D HQ Workbench', fn: () => { activeWaypoint = { x: 46.2, y: 0.5, z: 47.0, name: 'HQ AI WORKBENCH', color: '#00e676' }; toggleBriefcaseModal(false); showToast('📍 Pinned QuantInvests HQ ESD Workbench!'); } }
        ]
      });
    }

    if (inv.tech > 0) push({
      id: 'tech', name: 'Tech Trash', short: 'Tech Trash', icon: '🔌', qty: inv.tech,
      cat: 'Electronics Component', color: '#fb923c',
      desc: 'Precision server circuit boards required for nearly every 3D AI Hardware Lab part (including Dual Tensor GPUs!), HQ trading desks, Wind Turbines, and Auto-Turrets — or recycle for +40 Scrap each!',
      where: 'Stored in Briefcase • Use in QI HQ [B] or Recycle at B1 Subway / Trinity Safe Zone',
      actions: [
        { lbl: '🔧 Use in AI Hardware Lab (Tab 2)', style: 'border-color:#00e676;color:#d1fae5;', fn: () => { toggleBriefcaseModal(false); QuantHQSystem.tab = 'hw'; toggleHQModal(true); } },
        { lbl: '♻️ Pin Trinity Recycler (+40 Scrap ea)', fn: () => { activeWaypoint = { x: -96.0, y: 0.24, z: 24.0, name: 'TRINITY RECYCLER', color: '#fb923c' }; toggleBriefcaseModal(false); showToast('📍 Pinned Trinity Safe Zone Recycler!'); } }
      ]
    });

    if (inv.fiber > 0) push({
      id: 'fiber', name: 'Optical Fiber Relay', short: 'Fiber', icon: '📡', qty: inv.fiber,
      cat: 'Low-Latency Networking', color: '#38bdf8',
      desc: 'Ultra-low-latency fiber optics used for NVLink/100GbE networking in the AI Hardware Lab and linking QuantInvests HQ directly to the NYSE matching engine.',
      where: 'Stored in Briefcase • Mount in QI HQ [B] → Tab 2 (AI Lab) or Tab 1 (HQ Core)',
      actions: [
        { lbl: '🔧 Mount in AI Hardware Lab', style: 'border-color:#38bdf8;color:#e0f2fe;', fn: () => { toggleBriefcaseModal(false); QuantHQSystem.tab = 'hw'; QuantHQSystem.hwTierFilter = 2; toggleHQModal(true); } },
        { lbl: '🏢 Build in HQ Tiers (Tab 1)', fn: () => { toggleBriefcaseModal(false); QuantHQSystem.tab = 'build'; toggleHQModal(true); } }
      ]
    });

    if (inv.fuses > 0) push({
      id: 'fuse', name: 'Electric Fuse', short: 'Fuse', icon: '⚡', qty: inv.fuses,
      cat: 'Monument Puzzle Power', color: '#ffc83d',
      desc: 'Standard Rust Electric Fuse. Insert it into the B1 Wall St Subway Breaker Box [E] to energize NYSE Card Readers and the 11 Wall St Service Elevator for 120 seconds, or craft your 2400W PSU in HQ.',
      where: 'Stored in Briefcase • Insert at B1 Wall St Subway Breaker Box (Y = -5.8m)',
      actions: [
        { lbl: '📍 Pin B1 NYSE Fuse Breaker', style: 'border-color:#ffc83d;color:#fef3c7;', fn: () => { activeWaypoint = { x: -3.6, y: -5.8, z: -17.3, name: 'B1 FUSE BREAKER', color: '#ffc83d' }; toggleBriefcaseModal(false); showToast('📍 Pinned B1 Wall St Subway Fuse Breaker (1 floor underground)!'); } },
        { lbl: '🚇 Jump to B1 Subway Breaker', fn: () => { toggleBriefcaseModal(false); const s = SPOTS.subway; if (s) { player.x = s.x; player.footY = s.y; player.smoothFootY = s.y; player.z = s.z; snapPlayerHeading(s.yaw, s.pitch); setMode('fps'); showToast('🚇 Arrived at B1 Wall St Subway — face Breaker Box & press [E]!'); } } }
      ]
    });

    if ((inv.heavyFuses || 0) > 0) push({
      id: 'heavyFuses', name: 'Heavy Fuse (Powergrid)', short: 'Heavy Fuse', icon: '🔋', qty: inv.heavyFuses,
      cat: '2026 Island Powergrid', color: '#fde047',
      desc: 'High-voltage 2026 Heavy Fuse! Slot 2/2 Heavy Fuses into the ConEd Manhattan Substation Console & B2 Wall St Sewer Powergrid Box to unlock both High-Voltage Powergrid Elite Loot Rooms.',
      where: 'Stored in Briefcase • Insert at ConEd Substation (Wall St East) or B2 Wall St Sewer',
      actions: [
        { lbl: '📍 Pin ConEd Substation Console', style: 'border-color:#00f2fe;color:#cffafe;', fn: () => { activeWaypoint = { x: 73.5, y: 0.24, z: 14.5, name: 'CONED POWERGRID', color: '#00f2fe' }; toggleBriefcaseModal(false); showToast('📍 Pinned ConEd Powergrid Substation!'); } },
        { lbl: '⚡ Open HQ Electricity Tab', fn: () => { toggleBriefcaseModal(false); QuantHQSystem.tab = 'power'; toggleHQModal(true); } }
      ]
    });

    if (inv.green) push({
      id: 'green', name: 'Green Security Keycard', short: 'Green Card', icon: '🟩', qty: 'HELD',
      cat: 'NYSE Tier-1 Keycard', color: '#4cd964',
      desc: 'Unlocks the 2F NYSE Mezzanine Security Office (West end of Opening Bell balcony) once B1 Subway Power is ON. Contains the Blue Keycard inside!',
      where: 'Stored in Briefcase • Swipe at NYSE 2F Green Reader (Y = 7.2m)',
      actions: [
        { lbl: '📍 Pin 2F Green Card Reader', style: 'border-color:#4cd964;color:#dcfce7;', fn: () => { activeWaypoint = { x: -17.2, y: 7.2, z: -16.8, name: '2F GREEN READER', color: '#4cd964' }; toggleBriefcaseModal(false); showToast('📍 Pinned NYSE 2F Green Keycard Reader!'); } }
      ]
    });

    if (inv.blue) push({
      id: 'blue', name: 'Blue Vault Keycard', short: 'Blue Card', icon: '🟦', qty: 'HELD',
      cat: 'NYSE Tier-2 Keycard', color: '#4aa8ff',
      desc: 'Unlocks the armored 1F NYSE Gold Vault in the 11 Wall Security Lobby once B1 Subway Power is ON. Contains the Red Keycard, Tensor GPU & Elite Crate!',
      where: 'Stored in Briefcase • Swipe at NYSE 1F Blue Reader (Y = 1.2m)',
      actions: [
        { lbl: '📍 Pin 1F Gold Vault Reader', style: 'border-color:#4aa8ff;color:#dbeafe;', fn: () => { activeWaypoint = { x: 11.2, y: 1.2, z: -9.8, name: '1F GOLD VAULT', color: '#4aa8ff' }; toggleBriefcaseModal(false); showToast('📍 Pinned NYSE 1F Gold Vault Blue Reader!'); } }
      ]
    });

    if (inv.red) push({
      id: 'red', name: 'Red Reserve Keycard', short: 'Red Card', icon: '🟥', qty: 'HELD',
      cat: 'Tier-3 Master Keycard', color: '#ff5442',
      desc: 'Top-tier security card. Starts the 15s Chinook Crate Hack on the 16F 11 Wall Roof Terrace AND cracks the armored Federal Reserve Bullion Vault (33 Liberty St)!',
      where: 'Stored in Briefcase • Swipe at 16F Roof Crate OR Fed Reserve Vault',
      actions: [
        { lbl: '📍 Pin 16F Roof Chinook Crate', style: 'border-color:#ff5442;color:#fee2e2;', fn: () => { activeWaypoint = { x: 14.0, y: 62.5, z: 8.5, name: '16F CHINOOK CRATE', color: '#ff5442' }; toggleBriefcaseModal(false); showToast('📍 Pinned 16F Roof Chinook Crate!'); } },
        { lbl: '📍 Pin Fed Reserve Red Vault', fn: () => { activeWaypoint = { x: 94.0, y: 0.2, z: -104.0, name: 'FED RESERVE VAULT', color: '#ff5442' }; toggleBriefcaseModal(false); showToast('📍 Pinned Federal Reserve Bullion Vault!'); } }
      ]
    });

    if ((inv.lgf || 0) > 0) push({
      id: 'lgf', name: 'Low-Grade Fuel (LGF)', short: 'Fuel (LGF)', icon: '⛽', qty: inv.lgf,
      cat: 'Vehicle & Generator Fuel', color: '#fb923c',
      desc: 'Powers all 8 NYC land vehicles, the Harbor RHIB Speedboat, both Rust Minicopters, and your HQ Small LGF Backup Generator (40 rW). Press [R] inside any vehicle to refuel.',
      where: 'Stored in Briefcase • Press [R] inside any Car, RHIB Boat, or Minicopter',
      actions: [
        { lbl: '⛽ Refuel Active Vehicle [R]', style: 'border-color:#fb923c;color:#ffedd5;', fn: () => { if (typeof DriveSystem !== 'undefined') DriveSystem.refuel(); this.render(); } },
        { lbl: '⚡ HQ Electricity / Generator', fn: () => { toggleBriefcaseModal(false); QuantHQSystem.tab = 'power'; toggleHQModal(true); } }
      ]
    });

    if ((inv.signals || 0) > 0) push({
      id: 'signals', name: 'Supply Signal Flare', short: 'Signal', icon: '🟣', qty: inv.signals,
      cat: 'Airdrop Smoke Canister', color: '#c084fc',
      desc: 'Throw outdoors to pop purple smoke and summon a C-130 Cargo Plane that parachutes a high-tier Airdrop Supply Crate right to your position!',
      where: 'Stored in Briefcase • Press [X] outdoors to deploy',
      actions: [
        { lbl: '🟣 Throw Supply Signal Here [X]', style: 'background:#3b1254;border-color:#c084fc;color:#f3e8ff;', fn: () => { toggleBriefcaseModal(false); if (typeof WorldEventSystem !== 'undefined') WorldEventSystem.throwSupplySignal(); } }
      ]
    });

    if (surv && surv.medkits > 0) push({
      id: 'medkit', name: 'Large Medkit', short: 'Medkit', icon: '💉', qty: surv.medkits,
      cat: 'Medical / Self-Revive', color: '#4ade80',
      desc: 'Restores +45 HP instantly, clears all Bleeding, and automatically revives you if knocked into the Wounded state!',
      where: 'Stored in Briefcase & Belt Slot 3 • Press [H] anytime',
      actions: [
        { lbl: '💉 Apply Medkit Now (+45 HP)', style: 'background:#1b4332;border-color:#4ade80;color:#dcfce7;', fn: () => { surv.useMedkit(); this.render(); } }
      ]
    });

    if (surv && surv.water > 0) push({
      id: 'water', name: 'Pure Water Bottle', short: 'Water H2O', icon: '💧', qty: surv.water,
      cat: 'Hydration & Anti-Rad', color: '#38bdf8',
      desc: 'Restores +30 Hydration, flushes -5 Radiation, and heals +5 HP on the move.',
      where: 'Stored in Briefcase & Belt Slot 4 • Press [U] anytime',
      actions: [
        { lbl: '💧 Drink Water Now (+30 H2O)', style: 'background:#0c4a6e;border-color:#38bdf8;color:#e0f2fe;', fn: () => { surv.drinkWater(); this.render(); } }
      ]
    });

    if ((inv.cargo || 0) > 0) push({
      id: 'cargo', name: 'Smuggled Harbor GPU Cargo', short: 'GPU Cargo', icon: '📦', qty: inv.cargo,
      cat: 'Act V Contraband', color: '#f59e0b',
      desc: 'High-value smuggled Tensor crate retrieved from the B2 Battery Park Harbor Outfall. Deliver to Don Sal\'s Café Bellini B2 Bootlegger Cellar Drop for +150 Scrap, +2 GPU & +2 Fiber!',
      where: 'Stored in Briefcase • Deliver at Café Bellini B2 Cellar (X=-37.2, Y=-10.0, Z=53.6)',
      actions: [
        { lbl: '📍 Pin Bellini B2 Cellar Drop', style: 'border-color:#f59e0b;color:#fef3c7;', fn: () => { activeWaypoint = { x: -37.2, y: -10.0, z: 53.6, name: 'BELLINI B2 DROP', color: '#f59e0b' }; toggleBriefcaseModal(false); showToast('📍 Pinned Café Bellini B2 Cellar Drop!'); } }
      ]
    });

    if (fish && fish.bait > 0) push({
      id: 'bait', name: 'Fishing Bait Worms', short: 'Bait Worms', icon: '🪱', qty: fish.bait,
      cat: 'Harbor Fishing Tackle', color: '#a3e635',
      desc: 'Live bait for your Handmade Fishing Rod [Y] along Battery Park Pier, any of the 15 Hudson/East River finger piers, or aboard the RHIB Speedboat.',
      where: 'Stored in Briefcase • Press [Y] near water to fish',
      actions: [
        { lbl: '🎣 Equip Fishing Rod [Y]', style: 'border-color:#38bdf8;color:#e0f2fe;', fn: () => { toggleBriefcaseModal(false); fish.toggle(true); } }
      ]
    });

    if (fish && fish.bag.length > 0) {
      const latest = fish.bag[fish.bag.length - 1];
      const totalVal = fish.bag.reduce((s, f) => s + f.scrap, 0);
      push({
        id: 'fish_bag', name: `Caught Harbor Fish (${latest.name})`, short: 'Fish Cooler', icon: '🐟', qty: fish.bag.length,
        cat: 'Fresh Catch / Gut Loot', color: '#38bdf8',
        desc: `Fresh catch cooler (${fish.bag.map(f => f.name).slice(-4).join(', ')}). Eat for Calories/H2O/HP, Gut stomach for LGF/Tech/GPU/Heavy Fuses, or Sell all for +${totalVal} Scrap!`,
        where: 'Stored in Briefcase Cooler • Eat, Gut, or Sell right here!',
        actions: [
          { lbl: `🍽️ Eat ${latest.name} (+${latest.cal} CAL)`, style: 'border-color:#4ade80;color:#dcfce7;', fn: () => { fish.eatCatch(); this.render(); } },
          { lbl: `🔪 Gut ${latest.name} (+Stomach Loot)`, style: 'border-color:#c084fc;color:#f3e8ff;', fn: () => { fish.gutCatch(); this.render(); } },
          { lbl: `💰 Sell All ${fish.bag.length} Fish (+${totalVal} Scrap)`, style: 'border-color:#facc15;color:#fef9c3;', fn: () => { fish.sellAll(); this.render(); } }
        ]
      });
    }

    // Field-Salvaged 3D Hardware Parts (FREE 0-Scrap 3D mounting!)
    Object.keys(QuantHQSystem.salvaged || {}).forEach(pid => {
      if (!QuantHQSystem.salvaged[pid] || QuantHQSystem.hw[pid]) return;
      const part = AI_HW_PARTS.find(x => x.id === pid);
      if (!part) return;
      push({
        id: 'salv_' + pid, name: `Salvage: ${part.name}`, short: part.name.split(' ')[0], icon: '🎁', qty: 'FREE',
        cat: 'Field Hardware Salvage', color: '#00e676',
        desc: `Recovered field hardware salvage (${part.spec}). Mounts directly onto your 3D HQ Workbench / 42U Rack for 0 Scrap!`,
        where: 'Stored in Briefcase • Click below to mount FREE in 3D!',
        actions: [
          { lbl: '🔧 Mount FREE in 3D Now (0 Scrap!)', style: 'background:#0a3b2c;border-color:#00e676;color:#d1fae5;', fn: () => { QuantHQSystem.buyHardware(pid); this.render(); } }
        ]
      });
    });

    if (typeof CargoCrateSystem !== 'undefined') {
      const st = CargoCrateSystem.getStats();
      push({
        id: 'cargo_ws', name: 'Rust Cargo Workspace (Cargo.toml)', short: 'Cargo.toml', icon: '📦',
        qty: `${st.collected}/${st.total}`, cat: 'Rust Crates & crates.io', color: '#fb923c',
        desc: `Collected ${st.collected} of ${st.total} Rust Cargo Crates (${st.libs} Library src/lib.rs • ${st.bins} Binary src/main.rs • ${st.published} published to crates.io). Inspect Cargo.toml [dependencies], view Rust code, or run cargo build / cargo publish!`,
        where: 'Live Workspace Manifest • Open below or run `cargo` in 3F Terminal',
        actions: [
          { lbl: '📦 Open Cargo Crates & crates.io', style: 'background:#7c2d12;border-color:#fb923c;color:#ffedd5;', fn: () => { toggleBriefcaseModal(false); toggleCargoModal(true, 'crates'); } },
          { lbl: '📄 Inspect Live Cargo.toml', style: 'border-color:#38bdf8;color:#e0f2fe;', fn: () => { toggleBriefcaseModal(false); toggleCargoModal(true, 'toml'); } },
          { lbl: '🔨 Run cargo build in 3F Bash', style: 'border-color:#00e676;color:#d1fae5;', fn: () => { toggleBriefcaseModal(false); if (typeof EngFloorSystem !== 'undefined') { EngFloorSystem.open('term'); EngFloorSystem.runCommand('cargo build'); } } }
        ]
      });
    }

    if (sh) push({
      id: 'sleep_bag', name: 'Field Sleeping Bag Kit', short: 'Sleep Bag', icon: '🏕️', qty: sh.customBag ? 'PLACED' : '1',
      cat: 'Safe-House Respawn', color: '#4ade80',
      desc: sh.customBag ? `Currently deployed in 3D at ${sh.customBag.name}. You can relocate it to your current spot or manage all Safe-House Respawn Bags & Code Lock PIN in Tab 7.` : 'Deploy a 3D Field Sleeping Bag anywhere in Lower Manhattan (25 Scrap) to unlock an extra Rust respawn point!',
      where: sh.customBag ? `Deployed at ${sh.customBag.name}` : 'Ready in Briefcase • Deploy anywhere on foot',
      actions: [
        { lbl: sh.customBag ? '🏕️ Relocate Bag Here' : '🏕️ Deploy Bag Here (25 Scrap)', style: 'border-color:#4ade80;color:#dcfce7;', fn: () => { sh.placeCustomBag(); this.render(); } },
        { lbl: '🛏️ Open Team & Bags Tab', fn: () => { toggleBriefcaseModal(false); QuantHQSystem.tab = 'team'; toggleHQModal(true); } }
      ]
    });

    return items;
  },

  render() {
    if (!briefcaseModal || !briefcaseModal.classList.contains('open')) return;
    const items = this.getItems();
    const totalSlots = 24;
    if (!this.selectedId || !items.some(i => i.id === this.selectedId)) {
      this.selectedId = items.length ? items[0].id : null;
    }

    const sub = document.getElementById('bc-sub');
    if (sub) sub.textContent = `TITANIUM CARRY CASE • ${items.length} / ${totalSlots} SLOTS USED • FUND AUM: $${RoadmapSystem.netWorth.toLocaleString()} • CLICK ANY ITEM TO USE, MOUNT, OR PIN`;
    const cnt = document.getElementById('bc-slot-cnt');
    if (cnt) cnt.textContent = `${items.length} / ${totalSlots} SLOTS`;

    // 1. Left Column: Equipped Attire & Vitals
    const surv = typeof SurvivalSystem !== 'undefined' ? SurvivalSystem : null;
    const g = surv ? surv.getGear() : GEAR_PRESETS[0];
    const protLbl = document.getElementById('bc-prot-lbl');
    if (protLbl) protLbl.textContent = `${Math.round(g.rad * 100)}% RAD • ${Math.round(g.proj * 100)}% PROJ`;
    const gearList = document.getElementById('bc-gear-list');
    if (gearList && surv) {
      gearList.innerHTML = GEAR_PRESETS.map(p => `
        <button class="bc-gear-btn ${surv.gearId === p.id ? 'active' : ''}" data-gid="${p.id}">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span>${p.name}</span>
            ${surv.gearId === p.id ? '<span style="font-size:9px;color:#00e676;font-family:monospace;">EQUIPPED</span>' : ''}
          </div>
          <span style="font-size:9px;font-family:monospace;color:#94a3b8;">${p.short}</span>
        </button>
      `).join('');
      gearList.querySelectorAll('.bc-gear-btn').forEach(b => {
        b.onclick = () => {
          surv.gearId = b.dataset.gid; surv.save(); surv.syncHUD();
          if (typeof SoundFX !== 'undefined') SoundFX.pickup();
          this.render();
          showToast(`🦺 EQUIPPED: ${surv.getGear().name.toUpperCase()}`);
        };
      });
    }
    const vitals = document.getElementById('bc-vitals');
    if (vitals && surv) {
      vitals.innerHTML = `
        <div>❤️ Health: <b style="color:#4ade80;">${Math.round(player.hp)}/100</b> &nbsp;•&nbsp; ⚡ Stam: <b style="color:#38bdf8;">${Math.round(player.stamina)}</b></div>
        <div>🍗 Calories: <b style="color:#fbbf24;">${Math.round(surv.calories)}/500</b> &nbsp;•&nbsp; 💧 H2O: <b style="color:#38bdf8;">${Math.round(surv.hydration)}/250</b></div>
        <div>☢️ Radiation: <b style="color:${surv.radiation > 5 ? '#ff4d5a' : '#4ade80'};">${Math.round(surv.radiation)}</b> &nbsp;•&nbsp; 🔥 Comfort: <b style="color:#f5c841;">${Math.round(surv.comfort)}%</b></div>
        <button class="btn btn-sm" id="bc-open-hsim" style="margin-top:4px;width:100%;background:#0c3834;border-color:#00f2c3;color:#ccfbf1;">🧬 Open 3D Human Anatomy &amp; Behavior [O]</button>
      `;
      const hBtn = document.getElementById('bc-open-hsim');
      if (hBtn) hBtn.onclick = () => { toggleBriefcaseModal(false); if (typeof toggleHumanSimModal === 'function') toggleHumanSimModal(true); };
    }

    // 2. Center Column: 24-Slot Rust Briefcase Grid + Mounted 3D Rig Strip
    const grid = document.getElementById('bc-grid');
    if (grid) {
      let html = '';
      for (let i = 0; i < totalSlots; i++) {
        const it = items[i];
        if (it) {
          html += `
            <button class="bc-slot ${this.selectedId === it.id ? 'selected' : ''}" data-id="${it.id}" style="border-top:2px solid ${it.color};" title="${it.name} (${it.qty})">
              <span class="bc-slot-tag" style="background:${it.color};"></span>
              <span class="bc-slot-qty">${typeof it.qty === 'number' ? 'x' + it.qty : it.qty}</span>
              <span class="bc-slot-ico">${it.icon}</span>
              <span class="bc-slot-name">${it.short}</span>
            </button>
          `;
        } else {
          html += `<div class="bc-slot empty" aria-hidden="true"></div>`;
        }
      }
      grid.innerHTML = html;
      grid.querySelectorAll('.bc-slot[data-id]').forEach(b => {
        b.onclick = () => { this.selectedId = b.dataset.id; this.render(); };
      });
    }

    const rigStrip = document.getElementById('bc-rig-strip');
    if (rigStrip) {
      const hs = QuantHQSystem.getHardwareStats();
      rigStrip.innerHTML = `
        <span>🖥️ <b>Mounted in 3D at QuantInvests HQ:</b> <b style="color:#00e676;">${hs.installedCount}/${hs.totalCount} AI Parts</b> • ${hs.vramGB}GB VRAM • ${hs.tokPerSec} tok/s • +$${hs.hwYield.toLocaleString()}/s</span>
        <button id="bc-rig-go" class="btn btn-sm" style="border-color:#00e676;color:#d1fae5;">Open AI Lab →</button>
      `;
      const rg = document.getElementById('bc-rig-go');
      if (rg) rg.onclick = () => { toggleBriefcaseModal(false); QuantHQSystem.tab = 'hw'; toggleHQModal(true); };
    }

    // 3. Right Column: Selected Item Inspector & Quick Actions
    const insp = document.getElementById('bc-inspector');
    if (insp) {
      const sel = items.find(i => i.id === this.selectedId);
      if (!sel) {
        insp.innerHTML = `<div class="bc-sec-lbl"><span>Item Inspector</span></div><div style="font-size:11px;color:#94a3b8;">Your Wall Street Briefcase is empty — loot crates across Lower Manhattan!</div>`;
      } else {
        const slotIdx = items.indexOf(sel) + 1;
        insp.innerHTML = `
          <div class="bc-sec-lbl"><span>Item Inspector</span><span style="color:${sel.color};">SLOT #${slotIdx}</span></div>
          <div style="display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.08);">
            <span class="bc-insp-ico">${sel.icon}</span>
            <div>
              <div style="font-size:13px;font-weight:900;color:#fff;">${sel.name}</div>
              <div style="font-family:monospace;font-size:10px;color:${sel.color};">${sel.cat} • QTY: ${sel.qty}</div>
            </div>
          </div>
          <div style="font-size:11px;line-height:1.45;color:#cbd5e1;">${sel.desc}</div>
          <div style="font-family:monospace;font-size:9.5px;color:#93c5fd;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.25);padding:6px 8px;border-radius:4px;line-height:1.35;">
            <b>STORAGE &amp; PLACEMENT:</b><br/>${sel.where}
          </div>
          <div class="bc-insp-actions">
            ${(sel.actions || []).map((a, idx) => `<button class="btn bc-act-btn" data-idx="${idx}" ${a.style ? `style="${a.style}"` : ''}>${a.lbl}</button>`).join('')}
          </div>
        `;
        insp.querySelectorAll('.bc-act-btn').forEach(b => {
          const act = sel.actions[parseInt(b.dataset.idx, 10)];
          if (act) b.onclick = () => act.fn();
        });
      }
    }

    // 4. Bottom 6-Slot Rust Tactical Action Belt
    const belt = document.getElementById('bc-belt');
    if (belt) {
      const beltItems = [
        { k: 'C', ico: '📱', lbl: 'AI iPad', fn: () => { toggleBriefcaseModal(false); if (typeof CompanionSystem !== 'undefined') CompanionSystem.toggle(); } },
        { k: 'F', ico: '⚡', lbl: 'EMP Pulse', fn: () => { toggleBriefcaseModal(false); NPCSystem.fireEMP(); } },
        { k: 'H', ico: '💉', lbl: `Medkit (${surv ? surv.medkits : 0})`, fn: () => { if (surv) surv.useMedkit(); this.render(); } },
        { k: 'U', ico: '💧', lbl: `Water (${surv ? surv.water : 0})`, fn: () => { if (surv) surv.drinkWater(); this.render(); } },
        { k: 'X', ico: '🟣', lbl: `Signal (${MonumentSystem.inv.signals || 0})`, fn: () => { toggleBriefcaseModal(false); if (typeof WorldEventSystem !== 'undefined') WorldEventSystem.throwSupplySignal(); } },
        { k: 'Y', ico: '🎣', lbl: 'Fishing Rod', fn: () => { toggleBriefcaseModal(false); if (typeof FishingSystem !== 'undefined') FishingSystem.toggle(true); } }
      ];
      belt.innerHTML = beltItems.map((b, i) => `
        <button class="bc-belt-slot" data-bidx="${i}">
          <span style="font-size:16px;">${b.ico}</span>
          <div style="display:flex;flex-direction:column;gap:1px;">
            <span>${b.lbl}</span>
            <span class="bc-belt-key">[${b.k}]</span>
          </div>
        </button>
      `).join('');
      belt.querySelectorAll('.bc-belt-slot').forEach(b => {
        const it = beltItems[parseInt(b.dataset.bidx, 10)];
        if (it) b.onclick = () => it.fn();
      });
    }
  }
};

function toggleBriefcaseModal(force, focusItemId) {
  if (!briefcaseModal) return;
  const open = typeof force === 'boolean' ? force : !briefcaseModal.classList.contains('open');
  if (open) {
    closeAllModals('briefcase');
    clearHeldKeys();
    if (focusItemId) BriefcaseSystem.selectedId = focusItemId;
  }
  briefcaseModal.classList.toggle('open', open);
  if (open) BriefcaseSystem.render();
}
const bcBtn = document.getElementById('btn-briefcase');
if (bcBtn) bcBtn.onclick = () => toggleBriefcaseModal();
const bcClose = document.getElementById('bc-close');
if (bcClose) bcClose.onclick = () => toggleBriefcaseModal(false);
const bcOpenHq = document.getElementById('bc-open-hq');
if (bcOpenHq) bcOpenHq.onclick = () => { toggleBriefcaseModal(false); QuantHQSystem.tab = 'hw'; toggleHQModal(true); };
const slotBc = document.getElementById('slot-briefcase');
if (slotBc) slotBc.onclick = () => toggleBriefcaseModal();
document.querySelectorAll('#inv-strip .inv-slot[data-item]').forEach(slot => {
  slot.onclick = () => toggleBriefcaseModal(true, slot.dataset.item);
});

// =========================================================================
// 9D. PATROLLING HAZMAT SCIENTISTS, SAFE-ZONE TURRET, EMP [F] & MEDKIT [H]
// =========================================================================
const NPCSystem = {
  empFlash: 0,
  scientists: [
    { id: 'sci_nyse', name: 'NYSE Hazmat Scientist', x: -12, y: 1.2,  z: -1.5,   ax: -14, az: -7.5, bx: -10, bz: 4.5,  t: 0, dir: 1, spd: 0.16, alive: true },
    { id: 'sci_roof', name: '16F Roof Scientist',    x: 15,  y: 62.5, z: 7.5,    ax: 8,   az: 7.5,  bx: 21,  bz: 8.5,  t: 0, dir: 1, spd: 0.22, alive: true },
    { id: 'sci_fed',  name: 'Fed Reserve Guard',     x: 94,  y: 0.0,  z: -101.0, ax: 82,  az: -101, bx: 106, bz: -101, t: 0, dir: 1, spd: 0.18, alive: true }
  ],
  mobsters: [
    { id: 'mob_don',   name: 'Don Salvatore Bellini', role: 'Syndicate Boss',   x: -41.5, y: 0.40, z: 56.0, rotY:  Math.PI / 2, patrol: false, suit: [0.11, 0.12, 0.15], tie: [0.78, 0.12, 0.16], fedora: [0.14, 0.13, 0.14] },
    { id: 'mob_marco', name: 'Marco Conti',           role: 'Espresso Enforcer',x: -32.1, y: 0.40, z: 53.0, rotY:  Math.PI / 2, patrol: false, suit: [0.16, 0.15, 0.15], tie: [0.85, 0.68, 0.22], fedora: [0.18, 0.15, 0.13] },
    { id: 'mob_vinny', name: 'Vinny "Two-Ticks"',     role: 'Sidewalk Lookout', x: -20.6, y: 0.24, z: 51.0, ax: -20.6, az: 48.0, bx: -20.6, bz: 63.5, t: 0.2, dir: 1, spd: 0.09, patrol: true, suit: [0.14, 0.15, 0.19], tie: [0.74, 0.14, 0.18], fedora: [0.12, 0.12, 0.14] }
  ],
  // Live 3D QuantInvests.com Trading Floor Analysts (1F, 2F Catwalk & 3F Linux Systems Engineering Floor!)
  hqTraders: [
    // 1F West AI Agent Cubicle Row (4 Seated Workers facing their Dual Code Monitors!)
    { id: 'qt_1f_w1', name: 'Agent-01 "Vista"',      desk: 'UI & Maps',      status: 'CODING',   task: 'Shipping NYC Blueprint & HUD layout',       x: 34.68, y: 0.50, z: 52.85, rotY: -Math.PI / 2, seated: true, isAndroid: true,  patrol: false, suit: [0.10, 0.14, 0.22], accent: [0.00, 0.92, 0.50] },
    { id: 'qt_1f_w',  name: 'Elena Vance (PM)',      desk: 'Alpha Quant',    status: 'SHIPPING', task: 'Tuning multi-factor NVDA alpha weights',    x: 34.68, y: 0.50, z: 54.70, rotY: -Math.PI / 2, seated: true, isAndroid: false, patrol: false, suit: [0.10, 0.14, 0.22], accent: [0.00, 0.95, 1.00] },
    { id: 'qt_1f_w3', name: 'Agent-03 "Solaris"',    desk: 'Lighting/GFX',   status: 'BUILDING', task: 'Compiling WebGL1 wet-asphalt & sky shader', x: 34.68, y: 0.50, z: 56.55, rotY: -Math.PI / 2, seated: true, isAndroid: true,  patrol: false, suit: [0.12, 0.13, 0.20], accent: [0.66, 0.38, 0.98] },
    { id: 'qt_1f_w4', name: 'Agent-04 "Storm"',      desk: 'Weather/Ocean',  status: 'TESTING',  task: 'Stress-testing 4-wave Gerstner harbor',     x: 34.68, y: 0.50, z: 58.40, rotY: -Math.PI / 2, seated: true, isAndroid: true,  patrol: false, suit: [0.10, 0.15, 0.24], accent: [0.22, 0.78, 1.00] },
    // 1F East AI Agent Cubicle Row (4 Seated Workers facing their Dual Code Monitors!)
    { id: 'qt_1f_e1', name: 'Agent-05 "Volt"',       desk: 'Vehicles/Phys',  status: 'CODING',   task: 'Balancing RHIB planing & Minicopter lift',  x: 45.32, y: 0.50, z: 52.85, rotY:  Math.PI / 2, seated: true, isAndroid: true,  patrol: false, suit: [0.11, 0.14, 0.20], accent: [0.00, 0.95, 1.00] },
    { id: 'qt_1f_e',  name: 'Marcus Chen (Exec)',    desk: 'HFT Execution',  status: 'SHIPPING', task: 'Routing 0.4ms dark-pool orders',            x: 45.32, y: 0.50, z: 54.70, rotY:  Math.PI / 2, seated: true, isAndroid: false, patrol: false, suit: [0.12, 0.13, 0.18], accent: [0.00, 0.92, 0.50] },
    { id: 'qt_1f_e3', name: 'Agent-07 "Nexus"',      desk: 'Sewerage/Map',   status: 'BUILDING', task: 'Mapping 622m B2 sewer culvert collision',   x: 45.32, y: 0.50, z: 56.55, rotY:  Math.PI / 2, seated: true, isAndroid: true,  patrol: false, suit: [0.12, 0.14, 0.18], accent: [0.96, 0.74, 0.18] },
    { id: 'qt_1f_e4', name: 'Agent-08 "Sentinel"',   desk: 'Risk/Review',    status: 'NEEDS PIP',task: 'Caught idling — press [E] to overclock!',   x: 45.32, y: 0.50, z: 58.40, rotY:  Math.PI / 2, seated: true, isAndroid: true,  patrol: false, suit: [0.14, 0.12, 0.18], accent: [1.00, 0.36, 0.28] },
    // 2F Patrolling Risk & AI Ops Leads
    { id: 'qt_2f_n', name: 'Aria Patel (2F Risk Lead)',x: 38.0, y: 4.65, z: 45.0, ax: 33.0, az: 45.0, bx: 47.0, bz: 45.0, t: 0.3, dir: 1, spd: 0.11, patrol: true, suit: [0.09, 0.15, 0.24], accent: [0.00, 0.96, 0.62] },
    { id: 'qt_2f_e', name: 'Devon Park (2F AI Ops)',   x: 49.6, y: 4.65, z: 56.5, ax: 49.6, az: 53.2, bx: 49.6, bz: 61.2, t: 0.5, dir: 1, spd: 0.10, patrol: true, suit: [0.13, 0.12, 0.20], accent: [0.66, 0.38, 0.98] },
    // 3F Engineering Cubicle Studio (Seated AI Coding Agents + Patrolling SRE)
    { id: 'qt_3f_w1', name: 'Agent-09 "Cargo"',      desk: 'Rust Crates',    status: 'BUILDING', task: 'Publishing quant_alpha v2.1 to crates.io',  x: 33.22, y: 9.00, z: 52.85, rotY: -Math.PI / 2, seated: true, isAndroid: true,  patrol: false, suit: [0.08, 0.15, 0.14], accent: [0.00, 0.90, 0.46] },
    { id: 'qt_3f_w',  name: 'Linus Reyes (3F Kernel)',desk: 'Linux Kernel',  status: 'CODING',   task: 'Tuning eBPF low-latency network stack',     x: 33.22, y: 9.00, z: 54.70, rotY: -Math.PI / 2, seated: true, isAndroid: false, patrol: false, suit: [0.08, 0.15, 0.14], accent: [0.00, 0.95, 1.00] },
    { id: 'qt_3f_w3', name: 'Agent-10 "Docker"',     desk: 'DevOps/K8s',     status: 'SHIPPING', task: 'Rolling out zero-downtime GPU pods',        x: 33.22, y: 9.00, z: 56.55, rotY: -Math.PI / 2, seated: true, isAndroid: true,  patrol: false, suit: [0.08, 0.14, 0.18], accent: [0.00, 0.90, 0.46] },
    { id: 'qt_3f_w4', name: 'Agent-11 "Compiler"',   desk: 'LLVM / Wasm',    status: 'TESTING',  task: 'Benchmarking 60 FPS WebGL1 draw batches',   x: 33.22, y: 9.00, z: 58.40, rotY: -Math.PI / 2, seated: true, isAndroid: true,  patrol: false, suit: [0.09, 0.14, 0.20], accent: [0.00, 0.95, 1.00] },
    { id: 'qt_3f_e',  name: 'Priya Nair (3F Linux SRE)',x: 44.0, y: 9.00, z: 56.0, ax: 44.0, az: 52.4, bx: 44.0, bz: 60.6, t: 0.4, dir: 1, spd: 0.09, patrol: true, suit: [0.09, 0.14, 0.20], accent: [0.00, 0.95, 1.00] }
  ],
  reset() {
    this.scientists.forEach(s => { s.alive = true; s.t = 0; });
    this.syncHUD();
  },
  syncHUD() {
    const alive = this.scientists.filter(s => s.alive).length;
    const el = document.getElementById('sci-count');
    if (el) el.textContent = `SCIENTISTS: ${alive}/3`;
  },
  fireEMP() {
    this.empFlash = 0.45;
    SoundFX.emp();
    const reg = typeof MarketEventSystem !== 'undefined' ? MarketEventSystem.getActive() : null;
    const crashBonus = reg && reg.id === 'FLASH_CRASH';
    let hits = 0;
    for (const s of this.scientists) {
      if (!s.alive) continue;
      const d = Math.hypot(s.x - player.x, s.z - player.z);
      if (d < 18.0 && Math.abs(s.y - player.footY) < 4.5) {
        s.alive = false;
        player.scrap += crashBonus ? 60 : 40;
        MonumentSystem.inv.tech += 1;
        MonumentSystem.inv.gpu += crashBonus ? 2 : 1;
        // Authentic Rust 36.3% Scientist Green Keycard Loot Bag drop!
        if (typeof SurvivalSystem !== 'undefined') {
          const rolledGreen = Math.random() < 0.363;
          SurvivalSystem.sciLootBags.push({
            id: 'bag-' + s.id + '-' + Date.now(),
            x: s.x, y: s.y, z: s.z, looted: false,
            hasGreenCard: rolledGreen,
            label: rolledGreen ? 'SCIENTIST LOOT BAG (GREEN KEYCARD!)' : 'SCIENTIST LOOT BAG (MEDKIT + WATER)'
          });
        }
        hits++;
      }
    }
    if (typeof WorldEventSystem !== 'undefined' && WorldEventSystem.tryEmpJamHeli && WorldEventSystem.tryEmpJamHeli()) {
      return;
    }
    if (hits > 0) {
      MonumentSystem.syncUI();
      this.syncHUD();
      showToast(`⚡ EMP DISRUPTED ${hits} SCIENTIST${hits>1?'S':''}! (+${hits*(crashBonus?60:40)} SCRAP, +${hits} TECH, +${hits*(crashBonus?2:1)} GPU${crashBonus?' [CRASH BONUS]':''})`);
      if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('emp_hit');
    } else {
      showToast('⚡ EMP PULSE FIRED — Get within 18m of a patrolling Hazmat Scientist!');
    }
  },
  useMedkit() {
    if (typeof SurvivalSystem !== 'undefined') { SurvivalSystem.useMedkit(); return; }
    if (player.hp >= 99) { showToast('Health already full (100 HP).'); return; }
    if (player.scrap < 15) { showToast('Need 15 SCRAP to craft a Medkit Syringe (or heal free in Safe Zones).'); return; }
    player.scrap -= 15;
    player.hp = Math.min(100, player.hp + 40);
    SoundFX.heal();
    showToast('💉 MEDKIT APPLIED: +40 HP (-15 SCRAP)');
  },
  tick(dt) {
    if (this.empFlash > 0) this.empFlash = Math.max(0, this.empFlash - dt);
    if (!showRustProps) return;
    const reg = typeof MarketEventSystem !== 'undefined' ? MarketEventSystem.getActive() : null;
    const spdMult = (reg && reg.id === 'FLASH_CRASH') ? 1.35 : 1.0;
    for (const s of this.scientists) {
      if (!s.alive) continue;
      s.t += s.dir * s.spd * spdMult * dt;
      if (s.t >= 1) { s.t = 1; s.dir = -1; }
      if (s.t <= 0) { s.t = 0; s.dir = 1; }
      s.x = s.ax + (s.bx - s.ax) * s.t;
      s.z = s.az + (s.bz - s.az) * s.t;
      if (camMode === 'fps' && !isModalOpen()) {
        const d = Math.hypot(s.x - player.x, s.z - player.z);
        const detectR = (player.crouchAmt > 0.5) ? 7.5 : 12.0; // Rust stealth crouch shrinks Hazmat detection!
        if (d < detectR && Math.abs(s.y - player.footY) < 3.0) {
          if (typeof SurvivalSystem !== 'undefined') SurvivalSystem.applyCombatDamage(6.5 * dt, 'proj', 6.0 * dt);
          else player.hp = Math.max(10, player.hp - 5.5 * dt);
        }
      }
    }
    for (const m of this.mobsters) {
      if (!m.patrol) continue;
      m.t += m.dir * m.spd * dt;
      if (m.t >= 1) { m.t = 1; m.dir = -1; }
      if (m.t <= 0) { m.t = 0; m.dir = 1; }
      m.x = m.ax + (m.bx - m.ax) * m.t;
      m.z = m.az + (m.bz - m.az) * m.t;
    }
    if (this.hqTraders) {
      for (const q of this.hqTraders) {
        if (!q.patrol) continue;
        q.t += q.dir * q.spd * dt;
        if (q.t >= 1) { q.t = 1; q.dir = -1; }
        if (q.t <= 0) { q.t = 0; q.dir = 1; }
        q.x = q.ax + (q.bx - q.ax) * q.t;
        q.z = q.az + (q.bz - q.az) * q.t;
      }
    }
  }
};
document.getElementById('btn-emp').onclick = () => NPCSystem.fireEMP();
document.getElementById('btn-heal').onclick = () => NPCSystem.useMedkit();
NPCSystem.syncHUD();

// =========================================================================
// 9E. DYNAMIC WALL STREET LIQUIDITY EVENTS, ACTION PLAYBOOKS & PERPETUAL BUFFS
// - Realistic multi-minute windows (4:00 per catalyst, 1:30 steady breather)
// - Clear step-by-step instructions ("WHAT TO DO NEXT") + 1-click Pin Goal
// - Perpetual Empire Buffs: complete any event objective to stack permanent
//   AI Alpha, HQ Yield, Crate Salvage & AUM Dividend buffs KEPT IN PERPETUITY!
// - Optional Hold Timer toggle (⏸ Hold / ∞ HELD) to lock a window while acting
// =========================================================================
const MARKET_REGIMES = {
  NORMAL: {
    id: 'NORMAL', name: 'Steady Wall St Session', short: 'STEADY',
    color: '#00f2c3', duration: 90, aiMult: 1.0, passiveMult: 1.0,
    scrapMult: 1.0, healMult: 1.0, longBias: 0.65, scrollSpd: 0.085,
    effect: '1.0× AI Core P&L • Balanced VIX 14.8',
    playbook: {
      nextStep: 'Prep window (1:30): gather Fuses/GPUs, talk at Café Bellini [E], or press [N] to launch the next Liquidity Event now.',
      goalLabel: 'Perpetual Cycle Standby — Press [N] anytime',
      actions: [],
      dest: { x: 40.0, y: 0.5, z: 48.5, name: 'QUANTINVESTS HQ CONSOLE', color: '#00f2c3' }
    },
    ticker: [
      ['NYSE LIVE', '#f5c841'], ['•', '#475569'],
      ['NVDA +4.3%', '#46d278'], ['AAPL +1.9%', '#46d278'],
      ['TSLA -1.1%', '#ff5a4f'], ['MSFT +2.6%', '#46d278'],
      ['QUANTINVESTS AI +18.4%', '#00f2c3'], ['JPM +1.8%', '#46d278'], ['SPY +1.4%', '#46d278']
    ]
  },
  BULL_RALLY: {
    id: 'BULL_RALLY', name: 'AI Tech Earnings Breakout', short: 'EARNINGS',
    color: '#46d278', duration: 240, aiMult: 2.2, passiveMult: 1.5,
    scrapMult: 1.35, healMult: 1.0, longBias: 0.88, scrollSpd: 0.125,
    effect: '2.2× AI LONG P&L • +35% Crate Scrap',
    playbook: {
      nextStep: '1) Scavenge ANY Loot Crate or Pickup [E] (+35% Scrap!) — OR 2) Craft any QuantInvests HQ upgrade [B] within 4:00 to lock a permanent buff!',
      goalLabel: 'Loot 1 Crate/Pickup [E] OR Upgrade HQ [B]',
      actions: ['loot_crate', 'pickup_item', 'hq_action'],
      dest: { x: -46.0, y: 0.3, z: 138.0, name: 'EARNINGS LOOT • BULL PLAZA', color: '#46d278' },
      rewardScrap: 60, rewardCash: 12000,
      permKey: 'scrapPct', permStep: 10, permLabel: '+10% Salvage Scrap (Perpetual)'
    },
    ticker: [
      ['▲ EARNINGS BREAKOUT', '#46d278'], ['•', '#475569'],
      ['NVDA +9.4%', '#46d278'], ['MSFT +6.1%', '#46d278'],
      ['QQQ +4.2%', '#46d278'], ['QUANTINVESTS AI +31.8%', '#00f2c3'],
      ['AAPL +3.8%', '#46d278'], ['SMH +7.2%', '#46d278']
    ]
  },
  FED_RATE_CUT: {
    id: 'FED_RATE_CUT', name: 'FOMC 25bps Liquidity Wave', short: 'FOMC CUT',
    color: '#f5c841', duration: 240, aiMult: 1.8, passiveMult: 2.0,
    scrapMult: 1.15, healMult: 2.0, longBias: 0.80, scrollSpd: 0.11,
    effect: '1.8× AI P&L • 2× HQ Yield & Safe Heal',
    playbook: {
      nextStep: '1) Enter QuantInvests HQ [B] to deploy liquidity (buy any build/part/M&A), OR 2) Claim any Roadmap Lesson [T], OR 3) Crack Fed Vault [E]!',
      goalLabel: 'Visit/Upgrade HQ [B], Claim Lesson [T], or Fed Vault',
      actions: ['hq_action', 'visit_hq', 'lesson_claim', 'fed_vault'],
      dest: { x: 40.0, y: 0.5, z: 48.5, name: 'FOMC DEPLOY • QUANTINVESTS HQ', color: '#f5c841' },
      rewardScrap: 75, rewardCash: 18000,
      permKey: 'yieldPct', permStep: 12, permLabel: '+12% HQ Yield & Heal (Perpetual)'
    },
    ticker: [
      ['★ FOMC RATE CUT -25BPS', '#f5c841'], ['•', '#475569'],
      ['FED LIQUIDITY WAVE', '#ffe082'], ['JPM +5.2%', '#46d278'],
      ['GS +4.9%', '#46d278'], ['QUANTINVESTS HQ 2X YIELD', '#00f2c3'],
      ['SPY +3.1%', '#46d278'], ['TLT +2.8%', '#46d278']
    ]
  },
  FLASH_CRASH: {
    id: 'FLASH_CRASH', name: 'VIX 44 Liquidity Flash Crash', short: 'FLASH CRASH',
    color: '#ff5240', duration: 240, aiMult: 2.6, passiveMult: 1.0,
    scrapMult: 1.0, healMult: 1.0, longBias: 0.15, scrollSpd: 0.165,
    effect: '2.6× AI SHORT Alpha • EMP +1 Bonus GPU',
    playbook: {
      nextStep: '1) Stun any Hazmat Scientist with EMP [F] (+2 GPU!) — OR 2) Open 2D/3D Pipeline [P] to hedge volatility — OR 3) Drink Double Espresso at Café Bellini [E]!',
      goalLabel: 'EMP Hazmat [F], Hedge Pipeline [P], or Espresso [E]',
      actions: ['emp_hit', 'pipeline_hedge', 'cafe_espresso'],
      dest: { x: -30.0, y: 0.3, z: 55.0, name: 'LIQUIDITY HEDGE • CAFÉ BELLINI', color: '#ff5240' },
      rewardScrap: 90, rewardCash: 25000,
      permKey: 'aiPct', permStep: 15, permLabel: '+15% AI Core Alpha (Perpetual)'
    },
    ticker: [
      ['⚠ FLASH CRASH VIX 44.2', '#ff5240'], ['•', '#475569'],
      ['SPY -4.8%', '#ff5240'], ['QQQ -6.1%', '#ff5240'],
      ['QUANTINVESTS AI SHORT +26.4%', '#00f2c3'],
      ['TSLA -8.3%', '#ff5240'], ['VIX +62.0%', '#f5c841']
    ]
  },
  SHORT_SQUEEZE: {
    id: 'SHORT_SQUEEZE', name: 'Wall St Gamma Squeeze', short: 'SQUEEZE',
    color: '#38d9ff', duration: 240, aiMult: 2.5, passiveMult: 1.6,
    scrapMult: 1.2, healMult: 1.25, longBias: 0.90, scrollSpd: 0.15,
    effect: '2.5× AI P&L • 2F Bell Pays +$25K & +25 Scrap',
    playbook: {
      nextStep: '1) Climb to NYSE 2F Mezzanine & ring the Opening Bell [E] (+$25K!) — OR 2) Recycle Tech Trash [E] — OR 3) Open Pipeline [P] to lock squeeze alpha!',
      goalLabel: 'Ring NYSE 2F Bell [E], Recycle [E], or Pipeline [P]',
      actions: ['ring_bell', 'recycle', 'pipeline_hedge'],
      dest: { x: -2.0, y: 7.2, z: -18.0, name: 'SQUEEZE GOAL • NYSE 2F BELL', color: '#38d9ff' },
      rewardScrap: 80, rewardCash: 22000,
      permKey: 'cashPct', permStep: 12, permLabel: '+12% AUM Dividend (Perpetual)'
    },
    ticker: [
      ['⚡ WALL ST GAMMA SQUEEZE', '#38d9ff'], ['•', '#475569'],
      ['NVDA +11.2%', '#46d278'], ['META +7.8%', '#46d278'],
      ['QUANTINVESTS AI +42.0%', '#00f2c3'], ['RING 2F BELL +$25K', '#f5c841'],
      ['QQQ +5.4%', '#46d278']
    ]
  }
};
const EVENT_ORDER = ['BULL_RALLY', 'FED_RATE_CUT', 'FLASH_CRASH', 'SHORT_SQUEEZE'];

const MarketEventSystem = {
  activeId: 'NORMAL',
  timer: 90,
  cycleIdx: 0,
  bellCooldown: 0,
  held: false,
  completedThisEvent: false,
  completedTotal: 0,
  perpetual: { aiPct: 0, yieldPct: 0, scrapPct: 0, cashPct: 0 },

  getActive() { return MARKET_REGIMES[this.activeId] || MARKET_REGIMES.NORMAL; },
  getAiMult() {
    const reg = this.getActive();
    return (reg.aiMult || 1.0) * (1 + (this.perpetual.aiPct || 0) / 100);
  },
  getPassiveMult() {
    const reg = this.getActive();
    return (reg.passiveMult || 1.0) * (1 + (this.perpetual.yieldPct || 0) / 100);
  },
  getHealMult() {
    const reg = this.getActive();
    return (reg.healMult || 1.0) * (1 + (this.perpetual.yieldPct || 0) / 100);
  },
  getScrapMult() {
    const reg = this.getActive();
    return (reg.scrapMult || 1.0) * (1 + (this.perpetual.scrapPct || 0) / 100);
  },
  getCashMult() {
    return 1 + (this.perpetual.cashPct || 0) / 100;
  },
  formatMMSS(sec) {
    if (this.held) return '∞ HELD';
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r < 10 ? '0' : ''}${r}`;
  },
  getPerpetualSummary() {
    const p = this.perpetual;
    const parts = [];
    if (p.aiPct > 0) parts.push(`+${p.aiPct}% AI`);
    if (p.yieldPct > 0) parts.push(`+${p.yieldPct}% Yield`);
    if (p.scrapPct > 0) parts.push(`+${p.scrapPct}% Scrap`);
    if (p.cashPct > 0) parts.push(`+${p.cashPct}% AUM`);
    return parts.length
      ? `∞ KEPT IN PERPETUITY (${this.completedTotal}): ${parts.join(' • ')}`
      : '∞ PERPETUAL VAULT: Complete any Liquidity Event to lock permanent buffs forever!';
  },
  setRegime(id, silent = false) {
    const reg = MARKET_REGIMES[id] || MARKET_REGIMES.NORMAL;
    this.activeId = reg.id;
    this.timer = reg.duration;
    this.completedThisEvent = false;
    updateTickerTexture(reg.color, reg.ticker);
    this.syncHUD();
    if (!silent) {
      if (reg.id === 'FLASH_CRASH') SoundFX.marketCrash();
      else if (reg.id !== 'NORMAL') SoundFX.marketBull();
      const pb = reg.playbook;
      showToast(`📈 ${reg.name.toUpperCase()} (${this.formatMMSS(reg.duration)}) — ${pb ? pb.nextStep : reg.effect}`);
      if (typeof CompanionSystem !== 'undefined' && reg.id !== 'NORMAL') {
        const regImp = reg.id === 'FLASH_CRASH' ? 'critical' : (reg.id === 'SHORT_SQUEEZE' ? 'high' : 'medium');
        CompanionSystem.announce(
          'CATALYST',
          `${reg.name} (${this.formatMMSS(reg.duration)} window): ${pb.nextStep} Reward kept in perpetuity: ${pb.permLabel}.`,
          reg.id === 'FLASH_CRASH' ? 'rose' : 'emerald',
          false,
          regImp
        );
      }
      if (typeof NewsBroadcastSystem !== 'undefined' && reg.id !== 'NORMAL') {
        const newsId = reg.id === 'FLASH_CRASH' ? 'vix_crash' : 'fomc_wave';
        NewsBroadcastSystem.triggerAlert(newsId, { autoOpen: true });
      }
    }
  },
  triggerNext() {
    const nextId = EVENT_ORDER[this.cycleIdx % EVENT_ORDER.length];
    this.cycleIdx++;
    this.setRegime(nextId, false);
  },
  toggleHold() {
    this.held = !this.held;
    this.syncHUD();
    if (typeof SaveSystem !== 'undefined') SaveSystem.save();
    showToast(this.held
      ? `⏸ LIQUIDITY WINDOW HELD (∞) — Take all the time you need to complete ${this.getActive().name}!`
      : `▶ LIQUIDITY CLOCK RESUMED (${this.formatMMSS(this.timer)} left)`);
  },
  pinGoal() {
    const reg = this.getActive();
    const d = reg.playbook && reg.playbook.dest;
    if (!d) return;
    if (typeof MissionSystem !== 'undefined') {
      MissionSystem.setCustomDestination(d.x, d.y, d.z, d.name, d.color || reg.color);
    } else {
      activeWaypoint = { ...d };
      showToast(`📍 EVENT GOAL PINNED: ${d.name}`);
    }
  },
  recordAction(actionType) {
    const reg = this.getActive();
    const pb = reg.playbook;
    if (!pb || !pb.actions || !pb.actions.length || this.completedThisEvent) return;
    if (!pb.actions.includes(actionType)) return;

    this.completedThisEvent = true;
    this.completedTotal++;
    if (pb.permKey && pb.permStep) {
      this.perpetual[pb.permKey] = (this.perpetual[pb.permKey] || 0) + pb.permStep;
    }
    const bonusScrap = Math.round((pb.rewardScrap || 50) * this.getScrapMult());
    const bonusCash = Math.round((pb.rewardCash || 10000) * this.getCashMult());
    player.scrap += bonusScrap;
    RoadmapSystem.netWorth += bonusCash;
    RoadmapSystem.syncUI();
    if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    this.syncHUD();
    if (typeof SaveSystem !== 'undefined') SaveSystem.save();
    showToast(`🏆 ${reg.name.toUpperCase()} COMPLETED! +${bonusScrap} SCRAP & +$${bonusCash.toLocaleString()} • KEPT IN PERPETUITY: ${pb.permLabel}`);
    if (typeof CompanionSystem !== 'undefined') {
      CompanionSystem.announce(
        'CATALYST',
        `Liquidity Event Mastered (${reg.name})! Locked permanently in perpetuity: ${pb.permLabel}. ${this.getPerpetualSummary()}`,
        'emerald',
        false,
        'high'
      );
    }
  },
  tick(dt) {
    if (this.bellCooldown > 0) this.bellCooldown = Math.max(0, this.bellCooldown - dt);
    if (isModalOpen()) return;
    if (!this.held) {
      this.timer -= dt;
      if (this.timer <= 0) {
        if (this.activeId === 'NORMAL') this.triggerNext();
        else this.setRegime('NORMAL', true);
      }
    }
    const bar = document.getElementById('mkt-bar');
    const tEl = document.getElementById('mkt-timer');
    const reg = this.getActive();
    if (bar) bar.style.width = this.held ? '100%' : `${Math.max(0, Math.min(100, (this.timer / reg.duration) * 100))}%`;
    if (tEl) tEl.textContent = this.formatMMSS(this.timer);
  },
  syncHUD() {
    const reg = this.getActive();
    const pb = reg.playbook || {};
    const card = document.getElementById('market-tape');
    if (!card) return;
    const isCat = reg.id !== 'NORMAL';
    card.style.borderLeftColor = this.completedThisEvent ? '#00e676' : reg.color;
    const title = document.getElementById('mkt-title');
    const eff = document.getElementById('mkt-effect');
    const bar = document.getElementById('mkt-bar');
    const tEl = document.getElementById('mkt-timer');
    const stEl = document.getElementById('mkt-status');
    const stepEl = document.getElementById('mkt-next-step');
    const permEl = document.getElementById('mkt-perpetual');
    const holdBtn = document.getElementById('btn-mkt-hold');
    const pinBtn = document.getElementById('btn-mkt-pin');

    if (title) { title.textContent = reg.name.toUpperCase(); title.style.color = this.completedThisEvent ? '#00e676' : reg.color; }
    if (eff) eff.textContent = reg.effect;
    if (bar) { bar.style.background = this.completedThisEvent ? '#00e676' : reg.color; bar.style.width = this.held ? '100%' : `${Math.max(0, Math.min(100, (this.timer / reg.duration) * 100))}%`; }
    if (tEl) tEl.textContent = this.formatMMSS(this.timer);
    if (stEl) {
      if (this.completedThisEvent) {
        stEl.textContent = '✓ KEPT IN PERPETUITY';
        stEl.className = 'mkt-pill done';
      } else if (isCat) {
        stEl.textContent = this.held ? '∞ WINDOW HELD' : 'ACTION PLAYBOOK';
        stEl.className = 'mkt-pill active';
      } else {
        stEl.textContent = 'PERPETUAL CYCLE';
        stEl.className = 'mkt-pill';
      }
    }
    if (stepEl) {
      stepEl.innerHTML = this.completedThisEvent
        ? `<b style="color:#00e676;">✓ COMPLETED!</b> Locked forever: <b>${pb.permLabel}</b>. Bonus window stays active until timer ends or press <b>[N]</b> for next catalyst!`
        : `<b style="color:${reg.color};">WHAT TO DO NEXT:</b> ${pb.nextStep || reg.effect}` + (pb.permLabel ? `<div style="margin-top:2px; color:#9be8ff;">Reward Kept Forever: <b>${pb.permLabel}</b></div>` : '');
    }
    if (permEl) permEl.textContent = this.getPerpetualSummary();
    if (holdBtn) {
      holdBtn.textContent = this.held ? '▶ Live' : '⏸ Hold';
      holdBtn.classList.toggle('active', this.held);
    }
    if (pinBtn) pinBtn.style.display = pb.dest ? 'inline-block' : 'none';
  }
};
const mktNextBtn = document.getElementById('btn-mkt-next');
if (mktNextBtn) mktNextBtn.onclick = () => MarketEventSystem.triggerNext();
const mktHoldBtn = document.getElementById('btn-mkt-hold');
if (mktHoldBtn) mktHoldBtn.onclick = () => MarketEventSystem.toggleHold();
const mktPinBtn = document.getElementById('btn-mkt-pin');
if (mktPinBtn) mktPinBtn.onclick = () => MarketEventSystem.pinGoal();
MarketEventSystem.setRegime('NORMAL', true);

// =========================================================================
// 9F. FULL LOCALSTORAGE SAVE / LOAD PERSISTENCE (SaveSystem)
// =========================================================================
const SAVE_KEY = 'quantinvests_wallst_save_v1';
const SaveSystem = {
  timer: 0,
  save() {
    try {
      const payload = {
        v: 1,
        player: {
          x: player.x, footY: player.footY, z: player.z,
          yaw: player.yaw, pitch: player.pitch,
          hp: player.hp, stamina: player.stamina, scrap: player.scrap
        },
        view: { camMode, activePreset, sfx: SoundFX.enabled, ambient: !!SoundFX.ambientEnabled },
        monument: {
          powerTimer: MonumentSystem.powerTimer,
          greenOpen: MonumentSystem.greenOpen,
          blueOpen: MonumentSystem.blueOpen,
          fedCracked: MonumentSystem.fedCracked,
          hackState: MonumentSystem.hackState,
          hackTimer: MonumentSystem.hackTimer,
          bellCount: MonumentSystem.bellCount,
          inv: { ...MonumentSystem.inv }
        },
        takenPickups: pickups.map((p, i) => p.taken ? i : -1).filter(i => i >= 0),
        lootedCrates: lootCrates.map((c, i) => c.looted ? i : -1).filter(i => i >= 0),
        deadScientists: NPCSystem.scientists.filter(s => !s.alive).map(s => s.id),
        market: {
          activeId: MarketEventSystem.activeId,
          timer: MarketEventSystem.timer,
          cycleIdx: MarketEventSystem.cycleIdx,
          held: MarketEventSystem.held,
          completedThisEvent: MarketEventSystem.completedThisEvent,
          completedTotal: MarketEventSystem.completedTotal,
          perpetual: { ...MarketEventSystem.perpetual }
        },
        safes: (typeof SafeLockSystem !== 'undefined' && SafeLockSystem.exportSave) ? SafeLockSystem.exportSave() : null
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    } catch (_) {}
  },
  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const d = JSON.parse(raw);
      if (!d || d.v !== 1) return false;
      if (d.player) {
        if (Number.isFinite(d.player.x)) player.x = d.player.x;
        if (Number.isFinite(d.player.footY)) player.footY = d.player.footY;
        if (Number.isFinite(d.player.z)) player.z = d.player.z;
        if (Number.isFinite(d.player.yaw)) { player.yaw = d.player.yaw; player.bodyYaw = d.player.yaw; }
        if (Number.isFinite(d.player.pitch)) player.pitch = d.player.pitch;
        if (Number.isFinite(d.player.hp)) player.hp = Math.max(10, Math.min(100, d.player.hp));
        if (Number.isFinite(d.player.stamina)) player.stamina = Math.max(0, Math.min(100, d.player.stamina));
        if (Number.isFinite(d.player.scrap)) player.scrap = Math.max(0, d.player.scrap);
      }
      if (d.view) {
        if (d.view.activePreset && PRESETS[d.view.activePreset]) {
          activePreset = d.view.activePreset;
          ['overcast','sunset','night'].forEach(x => {
            const el = document.getElementById('tod-' + x);
            if (el) el.classList.toggle('active', x === activePreset);
          });
        }
        if (typeof d.view.sfx === 'boolean') {
          SoundFX.enabled = d.view.sfx;
          const sBtn = document.getElementById('btn-sfx');
          if (sBtn) { sBtn.textContent = SoundFX.enabled ? 'SFX: ON' : 'SFX: OFF'; sBtn.classList.toggle('active', SoundFX.enabled); }
        }
        if (d.view.camMode && ['orbit','cutaway','fps'].includes(d.view.camMode)) {
          setMode(d.view.camMode);
        }
      }
      if (d.monument) {
        const m = d.monument;
        MonumentSystem.powerTimer = Number.isFinite(m.powerTimer) ? m.powerTimer : 0;
        MonumentSystem.greenOpen = !!m.greenOpen;
        MonumentSystem.greenSlide = MonumentSystem.greenOpen ? 3.6 : 0;
        MonumentSystem.blueOpen = !!m.blueOpen;
        MonumentSystem.blueSlide = MonumentSystem.blueOpen ? 3.9 : 0;
        MonumentSystem.fedCracked = !!m.fedCracked;
        MonumentSystem.fedSlide = MonumentSystem.fedCracked ? 8.2 : 0;
        MonumentSystem.hackState = m.hackState || 'locked';
        MonumentSystem.hackTimer = Number.isFinite(m.hackTimer) ? m.hackTimer : 15.0;
        MonumentSystem.bellCount = Number.isFinite(m.bellCount) ? m.bellCount : 0;
        if (m.inv) MonumentSystem.inv = { ...MonumentSystem.inv, ...m.inv };
      }
      if (Array.isArray(d.takenPickups)) {
        d.takenPickups.forEach(i => { if (pickups[i]) pickups[i].taken = true; });
      }
      if (Array.isArray(d.lootedCrates)) {
        d.lootedCrates.forEach(i => { if (lootCrates[i]) lootCrates[i].looted = true; });
      }
      if (Array.isArray(d.deadScientists)) {
        const dead = new Set(d.deadScientists);
        NPCSystem.scientists.forEach(s => { s.alive = !dead.has(s.id); });
      }
      if (d.market && d.market.activeId && MARKET_REGIMES[d.market.activeId]) {
        MarketEventSystem.cycleIdx = Number.isFinite(d.market.cycleIdx) ? d.market.cycleIdx : 0;
        MarketEventSystem.held = !!d.market.held;
        MarketEventSystem.completedTotal = Number.isFinite(d.market.completedTotal) ? d.market.completedTotal : 0;
        if (d.market.perpetual) MarketEventSystem.perpetual = { aiPct: 0, yieldPct: 0, scrapPct: 0, cashPct: 0, ...d.market.perpetual };
        MarketEventSystem.setRegime(d.market.activeId, true);
        MarketEventSystem.completedThisEvent = !!d.market.completedThisEvent;
        if (Number.isFinite(d.market.timer) && d.market.timer > 1) MarketEventSystem.timer = d.market.timer;
        MarketEventSystem.syncHUD();
      }
      if (d.safes && typeof SafeLockSystem !== 'undefined' && SafeLockSystem.importSave) {
        SafeLockSystem.importSave(d.safes);
      }
      MonumentSystem.syncUI();
      NPCSystem.syncHUD();
      RoadmapSystem.syncUI();
      return true;
    } catch (_) { return false; }
  },
  clearAndReset() {
    try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
    if (typeof SafeLockSystem !== 'undefined' && SafeLockSystem.reset) SafeLockSystem.reset();
    if (typeof CryptogramSystem !== 'undefined' && CryptogramSystem.reset) CryptogramSystem.reset();
    if (typeof RivalFundsSystem !== 'undefined' && RivalFundsSystem.reset) RivalFundsSystem.reset();
    player.x = 14.2; player.footY = 14.0; player.z = 84.5;
    if (typeof snapPlayerHeading === 'function') snapPlayerHeading(-0.34, -0.04);
    else { player.vy = 0; player.yaw = -0.34; player.pitch = -0.04; }
    setMode('fps');
    player.hp = 100; player.stamina = 100; player.scrap = 0;
    if (typeof MissionSystem !== 'undefined') MissionSystem.reset();
    MarketEventSystem.cycleIdx = 0;
    MarketEventSystem.held = false;
    MarketEventSystem.completedThisEvent = false;
    MarketEventSystem.completedTotal = 0;
    MarketEventSystem.perpetual = { aiPct: 0, yieldPct: 0, scrapPct: 0, cashPct: 0 };
    MarketEventSystem.setRegime('NORMAL', true);
    QuantHQSystem.hw = {};
    QuantHQSystem.salvaged = {};
    QuantHQSystem.built = {};
    QuantHQSystem.acquired = {};
    QuantHQSystem.design = { floor: 'slate', accent: 'cyan', light: 'tactical', items: [] };
    QuantHQSystem.save();
    QuantHQSystem.rebuild3D();
    if (typeof DriveSystem !== 'undefined') DriveSystem.resetCars();
    if (typeof SurvivalSystem !== 'undefined') SurvivalSystem.reset();
    if (typeof PowerGridSystem !== 'undefined') PowerGridSystem.reset();
    if (typeof FishingSystem !== 'undefined') FishingSystem.reset();
    if (typeof SafehouseSystem !== 'undefined') SafehouseSystem.reset();
    if (typeof TradeDeskSystem !== 'undefined') TradeDeskSystem.reset();
    if (typeof PortfolioLedger !== 'undefined') PortfolioLedger.reset();
    if (typeof EngFloorSystem !== 'undefined') EngFloorSystem.reset();
    MonumentSystem.reset();
    showToast('🔄 RUN RESET — Back in 40 Broad St Apartment 4B, puzzles & missions restored!');
  },
  tick(dt) {
    this.timer += dt;
    if (this.timer >= 4.0) { this.timer = 0; this.save(); }
  }
};
window.addEventListener('beforeunload', () => SaveSystem.save());

// =========================================================================
// 9G. WALL STREET NOIR STORYTELLING ENGINE, VOICE ACTORS & NPC DIALOGUE [J]
// - Zero-dependency character voice acting via browser Web Speech API
// - Interactive Café Bellini Mobster Conversations (Don Sal, Marco, Vinny)
// - 4-Act Wall Street Chronicle with optional noir narration
// =========================================================================
const VOICE_CAST = {
  don:      { pitch: 0.72, rate: 0.88, prefer: ['David', 'George', 'Daniel', 'Mark', 'Guy', 'Male'] },
  marco:    { pitch: 1.04, rate: 1.05, prefer: ['Andrew', 'Christopher', 'Alex', 'Google US English', 'Male'] },
  vinny:    { pitch: 0.92, rate: 1.16, prefer: ['Mark', 'Brian', 'Eric', 'David', 'Male'] },
  narrator: { pitch: 0.85, rate: 0.95, prefer: ['Daniel', 'George', 'David', 'Guy', 'Google UK English Male'] }
};

const VoiceActors = {
  enabled: true,
  speaking: false,
  _curUtterance: null,
  _queue: [],
  _timer: null,
  _watchdog: null,
  _warnedNoTTS: false,
  pickVoice(preferList) {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    // Respect explicit user voice pick from AI Companion Voice HUD if available
    if (typeof CompanionSystem !== 'undefined' && CompanionSystem.voiceName) {
      const picked = voices.find(v => v.name === CompanionSystem.voiceName);
      if (picked) return picked;
    }
    // Prefer LOCAL offline OS voices first (Microsoft David/Mark/Zira, macOS Daniel/Alex) — remote cloud voices often fail silently!
    const enLocal = voices.filter(v => v.localService && /^en/i.test(v.lang));
    const enAny   = voices.filter(v => /^en/i.test(v.lang));
    const pools   = [enLocal, enAny, voices.filter(v => v.localService), voices];
    for (const pool of pools) {
      if (!pool.length) continue;
      for (const hint of (preferList || [])) {
        const hit = pool.find(v => v.name.toLowerCase().includes(hint.toLowerCase()));
        if (hit) return hit;
      }
      return pool[0];
    }
    return null;
  },
  _activeActIdx: -1,
  stop() {
    clearTimeout(this._timer);
    clearTimeout(this._watchdog);
    this._queue = [];
    this._curUtterance = null;
    this._activeActIdx = -1;
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    this.speaking = false;
    this.syncBadge();
  },
  _playNext(castId, retryDefault = false) {
    if (!this._queue.length) { this.speaking = false; this._curUtterance = null; this._activeActIdx = -1; this.syncBadge(); return; }
    const ss = window.speechSynthesis;
    const chunk = this._queue[0];
    const profile = VOICE_CAST[castId] || VOICE_CAST.narrator;
    const u = new SpeechSynthesisUtterance(chunk);
    u.lang = 'en-US';
    if (!retryDefault) {
      const chosen = this.pickVoice(profile.prefer);
      if (chosen) u.voice = chosen;
    }
    u.pitch = profile.pitch;
    u.rate = profile.rate;
    u.volume = 1.0;
    this._curUtterance = u; // Keep strong reference so Chromium GC never kills narration!
    let started = false;
    clearTimeout(this._watchdog);
    u.onstart = () => { started = true; clearTimeout(this._watchdog); this.speaking = true; this.syncBadge(); };
    u.onend = () => {
      clearTimeout(this._watchdog);
      if (this._curUtterance !== u) return;
      this._queue.shift();
      this._playNext(castId, false);
    };
    u.onerror = () => {
      clearTimeout(this._watchdog);
      if (this._curUtterance !== u) return;
      if (!retryDefault) { this._playNext(castId, true); return; }
      this._queue = []; this.speaking = false; this._curUtterance = null; this._activeActIdx = -1; this.syncBadge();
      this._fallbackAudio(profile.pitch);
    };
    try { if (ss.paused) ss.resume(); } catch (_) {}
    try { ss.speak(u); } catch (_) { this._fallbackAudio(profile.pitch); return; }
    this.speaking = true;
    this.syncBadge();
    // Fast 650ms watchdog: if embedded IDE WebView lacks OS SpeechSynthesis voices, trigger audible fallback + clear notice immediately!
    this._watchdog = setTimeout(() => {
      if (started || this._curUtterance !== u) return;
      if (!retryDefault) {
        try { ss.cancel(); } catch (_) {}
        this._playNext(castId, true);
      } else {
        this._queue = []; this.speaking = false; this._curUtterance = null; this._activeActIdx = -1; this.syncBadge();
        this._fallbackAudio(profile.pitch);
      }
    }, 650);
  },
  _fallbackAudio(pitch = 1.0) {
    if (typeof SoundFX !== 'undefined' && SoundFX.voiceCadence) SoundFX.voiceCadence(pitch);
    const hasVoices = ('speechSynthesis' in window) && ((window.speechSynthesis.getVoices() || []).length > 0);
    showToast(hasVoices
      ? '🔇 Browser blocked Web Speech TTS — click again or check system volume / Chrome tab audio!'
      : '🔇 Embedded IDE browser has 0 OS speech voices — open http://127.0.0.1:8123/ in Chrome or Edge for full spoken narration!');
  },
  speak(castId, rawText, force = false) {
    if (!force && (!this.enabled || (typeof SoundFX !== 'undefined' && !SoundFX.enabled))) return;
    if (force && typeof SoundFX !== 'undefined' && SoundFX.init) {
      const ctx = SoundFX.init();
      if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (_) {} }
    }
    const clean = String(rawText || '').replace(/["""`]/g, '').replace(/\[E\]/g, 'E').replace(/\[B\]/g, 'B').replace(/\[P\]/g, 'P').replace(/\[C\]/g, 'C').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    if (!('speechSynthesis' in window)) { this._fallbackAudio(); return; }
    try {
      const ss = window.speechSynthesis;
      clearTimeout(this._timer);
      clearTimeout(this._watchdog);
      if (ss.speaking || ss.pending) ss.cancel();
      // Split long chronicles into <=180-char sentence chunks so Chromium's 15s cutoff never drops audio!
      const sentences = clean.match(/[^.!?]+[.!?]*/g) || [clean];
      this._queue = [];
      let cur = '';
      for (const s of sentences) {
        if ((cur + ' ' + s).trim().length > 180 && cur) { this._queue.push(cur.trim()); cur = s; }
        else cur = (cur + ' ' + s).trim();
      }
      if (cur) this._queue.push(cur);
      // Invoke synchronously inside user click gesture so Chrome/Edge autoplay policy NEVER blocks narration!
      this._playNext(castId, false);
    } catch (_) { this._fallbackAudio(); }
  },
  syncBadge() {
    const b = document.getElementById('st-speaking-badge');
    if (b) b.style.display = this.speaking ? 'inline-flex' : 'none';
    const rep = document.getElementById('st-replay-voice');
    if (rep) rep.textContent = this.speaking ? '■ Stop Voice' : '🔊 Replay Line';
    const vb = document.getElementById('st-voice-btn');
    if (vb) {
      vb.classList.toggle('active', this.enabled);
      vb.textContent = this.enabled ? '🔊 Voice: ON' : '🔇 Voice: OFF';
    }
    document.querySelectorAll('.st-narrate-btn').forEach(btn => {
      const isThis = this.speaking && Number(btn.dataset.act) === this._activeActIdx;
      btn.classList.toggle('active', isThis);
      btn.textContent = isThis ? '■ Stop' : '🔊 Narrate';
    });
  }
};
if ('speechSynthesis' in window) {
  try { window.speechSynthesis.getVoices(); } catch (_) {}
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = () => { try { window.speechSynthesis.getVoices(); } catch (_) {} };
  }
}

// =========================================================================
// STEP 122: DAILY BROADSHEET MARKET CRYPTOGRAM, $100K APPRENTICE PROVING
// GROUND & $100M INSTITUTIONAL RIVAL FUND LEADERBOARD (100% OFFLINE)
// =========================================================================
const BROADSHEET_PUZZLES = [
  {
    id: 'rumor_news',
    headline: 'BROAD STREET GAZETTE • EDITION I',
    clue: 'Classic Wall Street timing maxim heard at the Café Bellini espresso counter.',
    plain: 'BUY THE RUMOR, SELL THE NEWS',
    shift: 5,
    rewardCash: 7500,
    rewardScrap: 50,
    note: 'Crowded narratives often peak right as headlines hit the tape.'
  },
  {
    id: 'vol_alpha',
    headline: 'FINANCIAL CHRONICLE • EDITION II',
    clue: 'Quant risk desk motto taped above the 4F QIIQ server corridor.',
    plain: 'VOLATILITY IS THE PRICE OF ALPHA',
    shift: 7,
    rewardCash: 10000,
    rewardScrap: 65,
    note: 'Discipline and position sizing turn volatility spikes into edge.'
  },
  {
    id: 'smart_money',
    headline: 'LOWER MANHATTAN DISPATCH • EDITION III',
    clue: 'Whispered tip scribbled on Don Sal\'s syndicate napkin.',
    plain: 'FOLLOW SMART MONEY DOWN BROAD STREET',
    shift: 11,
    rewardCash: 12500,
    rewardScrap: 75,
    note: 'Orderflow, liquidity regimes, and institutional positioning leave tracks.'
  }
];

const CryptogramSystem = {
  idx: 0,
  solved: {},
  revealed: {}, // puzzleId -> array of revealed plain uppercase letters
  lastGuess: '',

  load() {
    try {
      const raw = localStorage.getItem('wallst3d_cryptogram_v1');
      if (!raw) return;
      const d = JSON.parse(raw);
      if (Number.isFinite(d.idx)) this.idx = d.idx % BROADSHEET_PUZZLES.length;
      if (d.solved) this.solved = { ...d.solved };
      if (d.revealed) this.revealed = { ...d.revealed };
    } catch (_) {}
  },
  save() {
    try {
      localStorage.setItem('wallst3d_cryptogram_v1', JSON.stringify({
        idx: this.idx, solved: this.solved, revealed: this.revealed
      }));
    } catch (_) {}
  },
  reset() {
    this.idx = 0; this.solved = {}; this.revealed = {}; this.lastGuess = '';
    try { localStorage.removeItem('wallst3d_cryptogram_v1'); } catch (_) {}
  },
  encode(text, shift) {
    return String(text || '').toUpperCase().split('').map(ch => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(((code - 65 + shift) % 26) + 65);
      return ch;
    }).join('');
  },
  getCurrent() {
    return BROADSHEET_PUZZLES[this.idx % BROADSHEET_PUZZLES.length];
  },
  getSolvedCount() {
    return BROADSHEET_PUZZLES.filter(p => !!this.solved[p.id]).length;
  },
  revealHint() {
    const p = this.getCurrent();
    if (this.solved[p.id]) return;
    const rev = this.revealed[p.id] ? [...this.revealed[p.id]] : [];
    const uniq = Array.from(new Set(p.plain.replace(/[^A-Z]/g, '').split('')));
    const remaining = uniq.filter(l => !rev.includes(l));
    if (!remaining.length) { showToast('💡 All letters already revealed!'); return; }
    // First hint is free; subsequent hints cost 10 Scrap
    if (rev.length > 0) {
      if ((player.scrap || 0) < 10) {
        showToast('💡 Need 10 Scrap for an extra hint letter!');
        return;
      }
      player.scrap -= 10;
      if (typeof MonumentSystem !== 'undefined') MonumentSystem.syncUI();
    }
    const pick = remaining[0];
    rev.push(pick);
    this.revealed[p.id] = rev;
    this.save();
    showToast(`💡 HINT: Cipher '${this.encode(pick, p.shift)}' = '${pick}'${rev.length > 1 ? ' (-10 Scrap)' : ' (Free First Hint)'}`);
    if (typeof StoryDialogue !== 'undefined' && StoryDialogue.open) StoryDialogue.render(false);
  },
  submitGuess(raw) {
    const p = this.getCurrent();
    this.lastGuess = String(raw || '').toUpperCase().trim();
    if (this.solved[p.id]) return true;
    const norm = s => s.toUpperCase().replace(/[^A-Z]/g, '');
    if (norm(this.lastGuess) === norm(p.plain)) {
      this.solved[p.id] = true;
      this.save();
      const cashBefore = Math.round(RoadmapSystem.netWorth || 0);
      const scrapBefore = Math.round(player.scrap || 0);
      RoadmapSystem.netWorth = (RoadmapSystem.netWorth || 0) + p.rewardCash;
      player.scrap = (player.scrap || 0) + p.rewardScrap;
      if (typeof PortfolioLedger !== 'undefined' && PortfolioLedger.record) {
        PortfolioLedger.record({ cat: 'AUM', asset: 'USD', delta: p.rewardCash, balBefore: cashBefore, balAfter: Math.round(RoadmapSystem.netWorth), note: `Broadsheet Cryptogram Solved (${p.id})` });
        PortfolioLedger.record({ cat: 'SCRAP', asset: 'SCRAP', delta: p.rewardScrap, balBefore: scrapBefore, balAfter: Math.round(player.scrap), note: `Broadsheet Cryptogram Scrap Bonus (${p.id})` });
      }
      if (typeof RoadmapSystem !== 'undefined') RoadmapSystem.syncUI();
      if (typeof MonumentSystem !== 'undefined') MonumentSystem.syncUI();
      if (typeof SoundFX !== 'undefined' && SoundFX.card) SoundFX.card();
      showToast(`📰 CRYPTOGRAM CRACKED! +$${p.rewardCash.toLocaleString()} AUM & +${p.rewardScrap} Scrap!`);
      if (typeof CompanionSystem !== 'undefined') {
        CompanionSystem.announce('PUZZLE', `Daily Broadsheet solved ("${p.plain}")! +$${p.rewardCash.toLocaleString()} AUM & +${p.rewardScrap} Scrap.`, 'gold', false, 'high');
      }
      if (typeof StoryDialogue !== 'undefined' && StoryDialogue.open) StoryDialogue.render(false);
      return true;
    }
    showToast('❌ Not quite — check your Caesar shift or tap Reveal Hint Letter!');
    return false;
  },
  renderInto(body) {
    const p = this.getCurrent();
    const cipher = this.encode(p.plain, p.shift);
    const isSolved = !!this.solved[p.id];
    const rev = this.revealed[p.id] || [];
    const masked = p.plain.split('').map(ch => {
      if (!/[A-Z]/.test(ch)) return ch;
      if (isSolved || rev.includes(ch)) return ch;
      return '_';
    }).join(' ');
    const solvedCnt = this.getSolvedCount();

    body.innerHTML = `
      <div class="st-banner" style="border-color:rgba(245,200,65,0.48);">
        <div>
          <div style="font-size:10px; font-family:monospace; color:#f5c841; letter-spacing:1px;">DAILY BROADSHEET MARKET CRYPTOGRAM • ${solvedCnt}/${BROADSHEET_PUZZLES.length} CRACKED</div>
          <div style="font-size:14px; font-weight:900; color:#fff5e6; margin-top:2px;">Café Bellini &amp; Apt 4B Morning Edition Cipher Desk</div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          ${BROADSHEET_PUZZLES.map((pz, i) => `
            <button class="btn btn-sm bg-pick-btn ${i === this.idx ? 'active' : ''}" data-idx="${i}" style="${this.solved[pz.id] ? 'border-color:#22c55e;color:#86efac;' : ''}">
              Ed. ${i + 1} ${this.solved[pz.id] ? '✓' : ''}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="bg-paper">
        <div class="bg-masthead">
          <b style="font-family:Georgia, serif; font-size:16px; color:#fef08a; letter-spacing:1.2px;">${p.headline}</b>
          <span style="font-family:monospace; font-size:10px; color:#d6c7a1;">CAESAR SHIFT +${p.shift} • BOUNTY: +$${p.rewardCash.toLocaleString()} &amp; +${p.rewardScrap} SCRAP</span>
        </div>
        <div style="font-size:11.5px; color:#e7e5e4; margin-bottom:10px;">
          <b>Clue:</b> ${p.clue}
        </div>
        <div class="bg-cipher-box">${cipher}</div>
        <div class="bg-decode-preview">${masked}</div>
        <div class="bg-hint-chips">
          ${rev.length ? rev.map(l => `<span class="bg-hint-chip">${this.encode(l, p.shift)} → ${l}</span>`).join('') : '<span style="font-family:monospace;font-size:10px;color:#a8a29e;">No hints revealed yet — first letter hint is free!</span>'}
        </div>
        ${isSolved ? `
          <div style="padding:10px 12px; border-radius:6px; background:rgba(20,83,45,0.45); border:1px solid #22c55e; color:#dcfce7; font-size:12px;">
            <b>✓ EDITION CRACKED:</b> "${p.plain}"<br/>
            <span style="font-size:11px; color:#bbf7d0;">Desk Takeaway: ${p.note}</span>
          </div>
        ` : `
          <div class="bg-input-row">
            <input id="bg-guess-input" class="bg-input" type="text" placeholder="Type decoded phrase here..." value="${this.lastGuess.replace(/"/g, '&quot;')}" />
            <button id="bg-submit-btn" class="btn btn-sm" style="background:#14532d;border-color:#22c55e;color:#dcfce7;">Decode &amp; Claim</button>
            <button id="bg-hint-btn" class="btn btn-sm" style="border-color:#f5c841;color:#fef08a;">💡 Reveal Hint ${rev.length ? '(-10 Scrap)' : '(Free)'}</button>
          </div>
        `}
      </div>
    `;
    body.querySelectorAll('.bg-pick-btn').forEach(b => {
      b.onclick = () => { this.idx = Number(b.dataset.idx); this.lastGuess = ''; this.save(); StoryDialogue.render(false); };
    });
    const sub = document.getElementById('bg-submit-btn');
    const inp = document.getElementById('bg-guess-input');
    if (sub && inp) {
      sub.onclick = () => this.submitGuess(inp.value);
      inp.onkeydown = (e) => { if (e.key === 'Enter') this.submitGuess(inp.value); };
    }
    const hb = document.getElementById('bg-hint-btn');
    if (hb) hb.onclick = () => this.revealHint();
  }
};
CryptogramSystem.load();

const RIVAL_FUNDS_DEF = [
  { id: 'apex',      name: 'Apex Citadel Quantitative', style: 'Low-Vol Stat Arb',      baseAum: 100000000, color: '#a855f7', beta: 0.35, alphaDrift: 0.00055, vol: 0.0018 },
  { id: 'meridian',  name: 'Meridian Macro Partners',   style: 'Catalyst Momentum',     baseAum: 100000000, color: '#f59e0b', beta: 0.85, alphaDrift: 0.00035, vol: 0.0034 },
  { id: 'vanguard',  name: 'Vanguardia Index Trust',    style: 'SPY/QQQ Beta Benchmark',baseAum: 100000000, color: '#94a3b8', beta: 1.00, alphaDrift: 0.00018, vol: 0.0024 },
  { id: 'bellini',   name: 'Bellini Street Capital',    style: 'Noir Event Syndicate',  baseAum: 100000000, color: '#ef4444', beta: 1.15, alphaDrift: 0.00042, vol: 0.0042 }
];

const RivalFundsSystem = {
  basePlayerNlv: 100000,
  funds: {},
  playerSeries: [0],
  tickAccum: 0,
  maxPoints: 24,

  init() {
    for (const f of RIVAL_FUNDS_DEF) {
      if (!this.funds[f.id]) this.funds[f.id] = { retPct: 0, series: [0] };
    }
  },
  load() {
    this.init();
    try {
      const raw = localStorage.getItem('wallst3d_rivals_v1');
      if (!raw) return;
      const d = JSON.parse(raw);
      if (Number.isFinite(d.basePlayerNlv) && d.basePlayerNlv > 0) this.basePlayerNlv = d.basePlayerNlv;
      if (Array.isArray(d.playerSeries) && d.playerSeries.length) this.playerSeries = d.playerSeries.slice(-this.maxPoints);
      if (d.funds) {
        for (const f of RIVAL_FUNDS_DEF) {
          if (d.funds[f.id] && Array.isArray(d.funds[f.id].series)) {
            this.funds[f.id] = {
              retPct: Number(d.funds[f.id].retPct) || 0,
              series: d.funds[f.id].series.slice(-this.maxPoints)
            };
          }
        }
      }
    } catch (_) {}
  },
  save() {
    try {
      localStorage.setItem('wallst3d_rivals_v1', JSON.stringify({
        basePlayerNlv: this.basePlayerNlv,
        playerSeries: this.playerSeries.slice(-this.maxPoints),
        funds: this.funds
      }));
    } catch (_) {}
  },
  reset() {
    this.funds = {};
    this.playerSeries = [0];
    this.basePlayerNlv = 100000;
    this.init();
    try { localStorage.removeItem('wallst3d_rivals_v1'); } catch (_) {}
  },
  getPlayerNLV() {
    if (typeof PortfolioLedger !== 'undefined' && PortfolioLedger.getNetLiqValue) return Math.max(0, PortfolioLedger.getNetLiqValue());
    return Math.max(0, Number(RoadmapSystem.netWorth) || 0);
  },
  getPlayerReturnPct() {
    const nlv = this.getPlayerNLV();
    const base = Math.max(10000, this.basePlayerNlv);
    return Number((((nlv - base) / base) * 100).toFixed(2));
  },
  getProvingGroundInfo() {
    const nlv = this.getPlayerNLV();
    const phase = nlv >= 500000 ? 3 : (nlv >= 150000 ? 2 : 1);
    const label = phase === 3
      ? 'Phase III — Institutional Syndicate Desk'
      : phase === 2
      ? 'Phase II — Catalyst Alpha Scaling'
      : 'Phase I — Survival & Capital Preservation';
    const nextGoal = phase === 1 ? 150000 : (phase === 2 ? 500000 : 1000000);
    const pct = Math.max(0, Math.min(100, Math.round((nlv / nextGoal) * 100)));
    return { nlv, phase, label, nextGoal, pct };
  },
  tick(dt) {
    this.tickAccum += dt;
    if (this.tickAccum < 3.5) return;
    this.tickAccum = 0;
    this.init();
    const reg = (typeof MarketEventSystem !== 'undefined' && MarketEventSystem.getActive) ? MarketEventSystem.getActive() : { id: 'NORMAL' };
    const mktDrift = reg.id === 'BULL_RALLY' ? 0.0022 : reg.id === 'FED_RATE_CUT' ? 0.0018 : reg.id === 'SHORT_SQUEEZE' ? 0.0028 : reg.id === 'FLASH_CRASH' ? -0.0032 : 0.0004;
    for (const f of RIVAL_FUNDS_DEF) {
      const st = this.funds[f.id];
      const shock = (Math.random() - 0.5) * 2 * f.vol;
      const step = f.alphaDrift + mktDrift * f.beta + shock;
      st.retPct = Number((st.retPct + step * 100).toFixed(2));
      st.series.push(st.retPct);
      if (st.series.length > this.maxPoints) st.series.shift();
    }
    const pRet = this.getPlayerReturnPct();
    this.playerSeries.push(pRet);
    if (this.playerSeries.length > this.maxPoints) this.playerSeries.shift();
    this.save();
  },
  getLeaderboard() {
    this.init();
    const pRet = this.getPlayerReturnPct();
    const bench = this.funds.vanguard ? this.funds.vanguard.retPct : 0;
    const rows = RIVAL_FUNDS_DEF.map(f => {
      const st = this.funds[f.id];
      return {
        id: f.id, name: f.name, style: f.style, color: f.color, isPlayer: false,
        aum: f.baseAum * (1 + st.retPct / 100),
        retPct: st.retPct,
        alphaPct: Number((st.retPct - bench).toFixed(2)),
        series: st.series
      };
    });
    rows.push({
      id: 'player', name: 'QuantInvests.com (YOU)', style: '$100K Apprentice Desk', color: '#00f2fe', isPlayer: true,
      aum: this.getPlayerNLV(),
      retPct: pRet,
      alphaPct: Number((pRet - bench).toFixed(2)),
      series: this.playerSeries
    });
    rows.sort((a, b) => b.retPct - a.retPct);
    return rows;
  },
  buildMultiCurveSvg() {
    const rows = this.getLeaderboard();
    const allPts = [];
    rows.forEach(r => r.series.forEach(v => allPts.push(v)));
    if (!allPts.length) allPts.push(0, 1);
    let minV = Math.min(0, ...allPts);
    let maxV = Math.max(0.5, ...allPts);
    const span = Math.max(1.0, maxV - minV);
    minV -= span * 0.1; maxV += span * 0.1;
    const W = 560, H = 148, padL = 42, padR = 10, padT = 10, padB = 18;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const yOf = v => padT + plotH - ((v - minV) / (maxV - minV)) * plotH;
    const zeroY = yOf(0);
    const lines = rows.map(r => {
      const s = r.series.length > 1 ? r.series : [0, r.retPct];
      const pts = s.map((v, i) => {
        const x = padL + (i / Math.max(1, s.length - 1)) * plotW;
        return `${x.toFixed(1)},${yOf(v).toFixed(1)}`;
      }).join(' ');
      return `<polyline points="${pts}" fill="none" stroke="${r.color}" stroke-width="${r.isPlayer ? '2.8' : '1.7'}" stroke-dasharray="${r.id === 'vanguard' ? '4 3' : 'none'}" stroke-linejoin="round"><title>${r.name}: ${r.retPct >= 0 ? '+' : ''}${r.retPct}%</title></polyline>`;
    }).join('');
    return `
      <svg class="rv-chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
        <rect x="0" y="0" width="${W}" height="${H}" fill="rgba(4,8,16,0.65)" rx="5" />
        <line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${W - padR}" y2="${zeroY.toFixed(1)}" stroke="rgba(148,163,184,0.35)" stroke-dasharray="3 3" />
        <text x="4" y="${(padT + 9)}" fill="#94a3b8" font-size="9" font-family="monospace">${maxV >= 0 ? '+' : ''}${maxV.toFixed(1)}%</text>
        <text x="4" y="${Math.min(H - 6, Math.max(padT + 20, zeroY + 3))}" fill="#cbd5e1" font-size="9" font-family="monospace">0.0%</text>
        <text x="4" y="${H - 4}" fill="#94a3b8" font-size="9" font-family="monospace">${minV >= 0 ? '+' : ''}${minV.toFixed(1)}%</text>
        ${lines}
      </svg>
    `;
  },
  renderProvingGroundStrip() {
    const pg = this.getProvingGroundInfo();
    return `
      <div class="pg-strip">
        <div style="flex:1; min-width:220px;">
          <div style="font-family:monospace; font-size:9.5px; color:#00f2fe; font-weight:900; letter-spacing:0.8px;">$100K APPRENTICE PROVING GROUND • ${pg.label.toUpperCase()}</div>
          <div style="font-size:10.5px; color:#cbd5e1; margin-top:2px;">
            Live NLV: <b style="color:#46d278;">$${Math.floor(pg.nlv).toLocaleString()}</b> • Next Milestone: <b>$${pg.nextGoal.toLocaleString()}</b> (${pg.pct}%)
          </div>
        </div>
        <div class="pg-phases">
          <span class="pg-phase-pill ${pg.phase > 1 ? 'done' : 'active'}">I: Preserve</span>
          <span class="pg-phase-pill ${pg.phase > 2 ? 'done' : (pg.phase === 2 ? 'active' : '')}">II: Scale</span>
          <span class="pg-phase-pill ${pg.phase === 3 ? 'active' : ''}">III: Syndicate</span>
        </div>
      </div>
    `;
  },
  renderPanelHtml() {
    const rows = this.getLeaderboard();
    const fmtAum = v => v >= 1e6 ? `$${(v / 1e6).toFixed(2)}M` : `$${Math.round(v).toLocaleString()}`;
    return `
      <div class="rv-panel">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <div style="font-family:monospace; font-size:10.5px; font-weight:900; color:#4ade80; letter-spacing:0.8px;">🏆 $100M INSTITUTIONAL RIVAL FUND LEADERBOARD (NORMALIZED % RETURN)</div>
          <span style="font-family:monospace; font-size:9.5px; color:#94a3b8;">Fair-Scale % Alpha vs $100M Desks</span>
        </div>
        ${this.buildMultiCurveSvg()}
        <div class="rv-legend">
          ${rows.map(r => `<span class="rv-legend-item"><span class="rv-dot" style="background:${r.color};"></span>${r.isPlayer ? '<b>YOU</b>' : r.name.split(' ')[0]} <span style="color:${r.retPct >= 0 ? '#4ade80' : '#f87171'};">${r.retPct >= 0 ? '+' : ''}${r.retPct.toFixed(2)}%</span></span>`).join('')}
        </div>
        <table class="rv-table">
          <thead><tr><th>#</th><th>FUND</th><th>STYLE</th><th>LIVE AUM</th><th>% RETURN</th><th>ALPHA VS IDX</th></tr></thead>
          <tbody>
            ${rows.map((r, i) => `
              <tr class="${r.isPlayer ? 'rv-player' : ''}">
                <td>${i + 1}</td>
                <td style="color:${r.color};">${r.name}</td>
                <td style="color:#94a3b8;">${r.style}</td>
                <td>${fmtAum(r.aum)}</td>
                <td style="color:${r.retPct >= 0 ? '#4ade80' : '#f87171'};">${r.retPct >= 0 ? '+' : ''}${r.retPct.toFixed(2)}%</td>
                <td style="color:${r.alphaPct >= 0 ? '#00f2fe' : '#f87171'};">${r.alphaPct >= 0 ? '+' : ''}${r.alphaPct.toFixed(2)}%</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }
};
RivalFundsSystem.load();

const StoryDialogue = {
  open: false,
  mode: 'journal', // 'journal' | 'npc'
  speaker: 'don',
  donDealDone: false,
  espressosDrunk: 0,
  lastSpokenQuote: '',

  toggleJournal(force) {
    const next = typeof force === 'boolean' ? force : !(this.open && this.mode === 'journal');
    if (!next) { this.close(); return; }
    this.mode = 'journal';
    this.showModal();
  },

  openSpeaker(id) {
    this.speaker = id || 'don';
    this.mode = 'npc';
    this.showModal();
  },

  showModal() {
    if (typeof closeAllModals === 'function') closeAllModals('story');
    if (typeof clearHeldKeys === 'function') clearHeldKeys();
    this.open = true;
    const modal = document.getElementById('story-modal');
    if (modal) modal.classList.add('open');
    this.render(true);
  },

  close() {
    this.open = false;
    VoiceActors.stop();
    const modal = document.getElementById('story-modal');
    if (modal) modal.classList.remove('open');
  },

  getActs() {
    const ms = MonumentSystem, hq = QuantHQSystem;
    return [
      {
        num: 'ACT I', title: 'Broad Street Hustle', loc: 'Charging Bull & Broad St',
        done: ms.inv.fuses > 0 || ms.inv.green || this.espressosDrunk > 0 || ms.powerTimer > 0,
        story: 'You arrived on Lower Manhattan with $10,000, a rusted EMP scanner, and an AI iPad wired to a scavenged NVDA Tensor GPU. Across from the Exchange, the neon sign of Café Bellini flickers in the steam — the last place on Wall Street where old-school street runners still trade secrets over double espresso.'
      },
      {
        num: 'ACT II', title: 'Espresso & The Syndicate', loc: 'Café Bellini (SW Broad & Wall)',
        done: this.donDealDone,
        story: 'Behind the crimson velvet curtain of Café Bellini sits Don Salvatore Bellini. Since 1929 his family watched ticker-tape barons rise and fall. Earn his respect in the back-room poker lounge and he hands over Syndicate Co-Lo Fiber intel and the B1 Substation Fuse secret.'
      },
      {
        num: 'ACT III', title: 'The NYSE & Fed Vault Heist', loc: '18 Broad St → 33 Liberty St',
        done: ms.blueOpen || ms.fedCracked,
        story: 'With B1 subway power surging back online, the 2F Opening Bell Mezzanine, 1F Gold Vault, 16F Chinook Roof Crate, and Federal Reserve Bullion Vault unlock one by one — while Hazmat Scientists patrol the marbled floors.'
      },
      {
        num: 'ACT IV', title: 'Sovereign Quant Empire', loc: 'QuantInvests.com HQ (Wall & Broad)',
        done: !!hq.built.aiCore,
        story: 'Old Wall Street ran on back-room whispers; the new Wall Street runs on transparent telemetry. Build your 6-monitor desks, optical fiber relays, liquid-cooled servers, Tensor GPU supercluster, and Autonomous AI Core inside HQ to scale from seed loft to $1B AUM.'
      },
      {
        num: 'ACT V', title: 'Lower Manhattan Underground', loc: 'B2 Brick Sewers (Port → Bellini → Fed)',
        done: typeof MissionSystem !== 'undefined' && !!(MissionSystem.flags.smuggleDone && MissionSystem.flags.vaultDrainDone),
        story: 'Beneath the subway tracks lies Lower Manhattan\'s 19th-century brick-arched B2 sewer network. Run smuggled Tensor GPUs up from the Battery Park Harbor Outfall to Don Sal\'s cellar, bypass Hazmat street lockdowns via B1 Subway maintenance hatches, and infiltrate the Federal Reserve Bullion Vault from below.'
      }
    ];
  },

  render(autoSpeak = false) {
    const modal = document.getElementById('story-modal');
    if (!modal) return;
    const reg = MarketEventSystem.getActive();
    const aliveSci = NPCSystem.scientists.filter(s => s.alive).length;

    const tabNpc = document.getElementById('st-tab-npc');
    const tabJrn = document.getElementById('st-tab-journal');
    const tabBp  = document.getElementById('st-tab-blueprint');
    const tabBg  = document.getElementById('st-tab-broadsheet');
    const tabRv  = document.getElementById('st-tab-rivals');
    if (tabNpc) tabNpc.classList.toggle('active', this.mode === 'npc');
    if (tabJrn) tabJrn.classList.toggle('active', this.mode === 'journal');
    if (tabBp)  tabBp.classList.toggle('active', this.mode === 'blueprint');
    if (tabBg)  tabBg.classList.toggle('active', this.mode === 'broadsheet');
    if (tabRv)  tabRv.classList.toggle('active', this.mode === 'rivals');
    VoiceActors.syncBadge();

    const body = document.getElementById('story-body');
    if (!body) return;

    if (this.mode === 'broadsheet') {
      VoiceActors.stop();
      CryptogramSystem.renderInto(body);
      return;
    }

    if (this.mode === 'rivals') {
      VoiceActors.stop();
      body.innerHTML = RivalFundsSystem.renderProvingGroundStrip() + RivalFundsSystem.renderPanelHtml();
      return;
    }

    if (this.mode === 'blueprint') {
      VoiceActors.stop();
      const doneCnt = STORY_MISSIONS.filter(m => !!MissionSystem.completed[m.id]).length;
      const pct = Math.round((doneCnt / STORY_MISSIONS.length) * 100);
      const curM = MissionSystem.getCurrent();
      const phases = [];
      for (const m of STORY_MISSIONS) {
        let ph = phases.find(p => p.phase === m.phase);
        if (!ph) { ph = { phase: m.phase, name: m.phaseName || m.act, steps: [] }; phases.push(ph); }
        ph.steps.push(m);
      }
      body.innerHTML = `
        <div class="st-banner" style="border-color:rgba(0,242,254,0.45);">
          <div style="flex:1;">
            <div style="font-size:10px; font-family:monospace; color:#00f2fe; letter-spacing:1px;">SEQUENTIAL 8-PHASE EVOLUTION BLUEPRINT • ${doneCnt}/${STORY_MISSIONS.length} ACHIEVEMENTS (${pct}%)</div>
            <div style="font-size:14px; font-weight:900; color:#f8fafc; margin-top:2px;">Step-by-Step Walkthrough: Apt 4B Intern → Sovereign Quant Spire</div>
            <div style="height:6px;background:rgba(255,255,255,0.08);border-radius:99px;overflow:hidden;margin-top:6px;">
              <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#00f2fe,#00e676);"></div>
            </div>
          </div>
          ${curM ? `<button id="bp-pin-cur" class="btn btn-sm" style="background:#083344;border-color:#00f2fe;color:#cffafe;">📍 Pin Active Step #${curM.step}</button>` : '<span style="color:#00e676;font-family:monospace;font-weight:900;">👑 100% COMPLETE</span>'}
        </div>
        <div>
          ${phases.map(ph => {
            const phDone = ph.steps.filter(s => !!MissionSystem.completed[s.id]).length;
            const allDone = phDone === ph.steps.length;
            const hasActive = curM && ph.steps.some(s => s.id === curM.id);
            return `<div class="bp-phase-card ${allDone ? 'done' : (hasActive ? 'active' : '')}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <b style="font-family:monospace;font-size:11.5px;color:${allDone ? '#00e676' : (hasActive ? '#00f2fe' : '#f5c841')};">${ph.name}</b>
                <span style="font-family:monospace;font-size:10px;color:${allDone ? '#00e676' : '#94a3b8'};">${phDone}/${ph.steps.length} DONE</span>
              </div>
              ${ph.steps.map(m => {
                const isDone = !!MissionSystem.completed[m.id];
                const isCur = curM && curM.id === m.id;
                return `<div class="bp-step-row ${isDone ? 'done' : (isCur ? 'active' : '')}">
                  <div style="flex:1;min-width:210px;">
                    <div style="font-weight:800;color:${isDone ? '#86efac' : (isCur ? '#cffafe' : '#e2e8f0')};">
                      ${isDone ? '✓' : (isCur ? '▶' : '○')} Step ${m.step}: ${m.title}
                    </div>
                    <div style="font-size:10.5px;color:#94a3b8;margin-top:2px;">${m.instruction}</div>
                    <div style="font-family:monospace;font-size:9.5px;color:#fbbf24;margin-top:3px;">🏆 ${m.achievement || m.act} • +${m.rewardScrap} Scrap • +$${m.rewardCash.toLocaleString()}</div>
                  </div>
                  <div style="display:flex;gap:5px;align-items:center;">
                    ${!isDone ? `<button class="btn btn-sm bp-pin-step" data-mid="${m.id}" style="padding:2px 7px;font-size:9.5px;border-color:#00f2fe;color:#cffafe;">📍 Pin</button>` : ''}
                    ${m.spot ? `<button class="btn btn-sm bp-jump-step" data-spot="${m.spot}" style="padding:2px 7px;font-size:9.5px;">Jump →</button>` : ''}
                  </div>
                </div>`;
              }).join('')}
            </div>`;
          }).join('')}
        </div>`;
      const pinCur = document.getElementById('bp-pin-cur');
      if (pinCur) pinCur.onclick = () => { MissionSystem.pinActiveMission(false); this.close(); };
      body.querySelectorAll('.bp-pin-step').forEach(btn => {
        btn.onclick = () => {
          const m = STORY_MISSIONS.find(x => x.id === btn.dataset.mid);
          if (m && m.dest) {
            MissionSystem.customPinned = true;
            activeWaypoint = { x: m.dest.x, y: m.dest.y, z: m.dest.z, name: m.dest.name, color: m.dest.color || '#00f2fe' };
            showToast(`📍 PINNED STEP ${m.step}: ${m.dest.name}`);
            this.close();
          }
        };
      });
      body.querySelectorAll('.bp-jump-step').forEach(btn => {
        btn.onclick = () => {
          const sp = btn.dataset.spot;
          this.close();
          if (typeof jumpTo === 'function' && sp) jumpTo(sp);
        };
      });
      return;
    }

    if (this.mode === 'journal') {
      VoiceActors.stop();
      const acts = this.getActs();
      const doneCnt = acts.filter(a => a.done).length;
      body.innerHTML = `
        <div class="st-banner">
          <div>
            <div style="font-size:10px; font-family:monospace; color:#f5c841; letter-spacing:1.1px;">WALL STREET NOIR CHRONICLE • ${doneCnt}/${acts.length} ACTS COMPLETE</div>
            <div style="font-size:14px; font-weight:900; color:#fff5e6; margin-top:2px;">From Café Bellini Back Rooms to a $1B Autonomous Quant Empire</div>
          </div>
          <button id="st-jump-cafe" class="btn btn-sm" style="background:#7a1822; border-color:#ff4d5a; color:#ffe6e8;">Visit Café Bellini</button>
        </div>
        <div class="st-acts">
          ${acts.map((a, i) => `
            <div class="st-act-card ${a.done ? 'done' : ''}">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <span style="font-family:monospace; font-size:10px; font-weight:900; color:${a.done ? '#00e676' : '#f5c841'};">${a.num} • ${a.loc}</span>
                <div style="display:flex; align-items:center; gap:5px;">
                  <button class="btn btn-sm st-narrate-btn" data-act="${i}" style="padding:2px 6px; font-size:9.5px;">🔊 Narrate</button>
                  <span style="font-family:monospace; font-size:10px; color:${a.done ? '#00e676' : '#94a3b8'};">${a.done ? '✓ UNLOCKED' : 'IN PROGRESS'}</span>
                </div>
              </div>
              <div style="font-size:13px; font-weight:800; color:#f8fafc; margin:4px 0;">${a.title}</div>
              <div style="font-size:11.5px; line-height:1.5; color:#cbd5e1;">${a.story}</div>
            </div>
          `).join('')}
        </div>
      `;
      body.querySelectorAll('.st-narrate-btn').forEach(nb => {
        nb.onclick = () => {
          const idx = Number(nb.dataset.act);
          if (VoiceActors.speaking && VoiceActors._activeActIdx === idx) {
            VoiceActors.stop();
            return;
          }
          const act = acts[idx];
          if (act) {
            VoiceActors._activeActIdx = idx;
            showToast(`🎙️ Narrating ${act.num}: ${act.title}...`);
            VoiceActors.speak('narrator', `${act.num}, ${act.title}. ${act.story}`, true);
          }
        };
      });
      const jb = document.getElementById('st-jump-cafe');
      if (jb) jb.onclick = () => {
        this.close();
        const s = SPOTS.cafe;
        player.x = s.x; player.footY = s.y; player.z = s.z;
        if (typeof snapPlayerHeading === 'function') snapPlayerHeading(s.yaw, s.pitch);
        setMode('fps');
        showToast('☕ ARRIVED AT CAFÉ BELLINI — Walk inside to meet Marco & Don Sal!');
      };
      return;
    }

    // Interactive NPC Dialogue Mode
    let portrait = '🎩', accent = '#ff4d5a', name = 'Don Salvatore "Sal" Bellini', role = 'BACK-ROOM SYNDICATE BOSS • CAFÉ BELLINI';
    let quote = '';
    let choices = [];

    if (this.speaker === 'marco') {
      portrait = '☕'; accent = '#f5c841'; name = 'Marco "Double-Shot" Conti'; role = 'ESPRESSO BAR ENFORCER • CAFÉ BELLINI';
      quote = `"Welcome to Café Bellini, kid. Same marble counter since '58, strongest espresso south of Canal Street. Across Broad St you got the marble Exchange; next door you got that glowing QuantInvests glass shop. You look like you've been dodging Hazmats in the subway — want a fresh double shot or the scoop on Don Sal in the back?"`;
      choices = [
        { lbl: '☕ Order Wall Street Double Espresso (+35 HP, 100% Stamina)', col: '#00e676', fn: () => {
          this.espressosDrunk++;
          player.hp = Math.min(100, player.hp + 35);
          player.stamina = 100;
          if (typeof SurvivalSystem !== 'undefined') {
            SurvivalSystem.calories = Math.min(500, SurvivalSystem.calories + 120);
            SurvivalSystem.hydration = Math.min(250, SurvivalSystem.hydration + 40);
            SurvivalSystem.bleeding = Math.max(0, SurvivalSystem.bleeding - 50);
            SurvivalSystem.water += 1;
            SurvivalSystem.syncHUD();
          }
          SoundFX.heal();
          showToast('☕ DOUBLE ESPRESSO & CANNOLI: +35 HP, +120 CAL, +40 H2O, +1 WATER & 100% STAMINA!');
          if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('cafe_espresso');
          if (typeof CompanionSystem !== 'undefined') CompanionSystem.announce('STORY', 'Marco poured a Double Espresso at Café Bellini (+35 HP & full stamina). Don Sal awaits in the back room.', 'emerald', false, 'low');
          this.close();
          VoiceActors.speak('marco', 'Double espresso, hot off the brass machine. Stay sharp on Broad Street, kid.');
        }},
        { lbl: '🕵️ Ask About Don Sal in the Back Room', col: '#f5c841', fn: () => {
          showToast('💬 MARCO: "Step right past the red velvet curtain. Don Sal respects sharp traders."');
          this.speaker = 'don'; this.render(true);
        }},
        { lbl: '📰 Crack Daily Broadsheet Market Cryptogram', col: '#f5c841', fn: () => { this.mode = 'broadsheet'; this.render(false); } },
        { lbl: '📖 Open 4-Act Story Chronicle', col: '#00f2fe', fn: () => { this.mode = 'journal'; this.render(); } }
      ];
    } else if (this.speaker === 'vinny') {
      portrait = '🕶️'; accent = '#38bdf8'; name = 'Vinny "Two-Ticks" Moretti'; role = 'BROAD ST SIDEWALK LOOKOUT • CAFÉ BELLINI';
      quote = `"Keep your voice low, pal. Right now the Wall St tape is running '${reg.name}' (${reg.aiMult.toFixed(1)}× AI multiplier), and I count ${aliveSci} Hazmat Scientists still patrolling NYSE and the Fed. If you're smart, grab the Syndicate Optical Fiber inside Don Sal's back room before you hit the Exchange."`;
      choices = [
        { lbl: '📍 Pin Waypoint: B1 Subway Fuse Breaker', col: '#f5c841', fn: () => {
          activeWaypoint = { x: -3.6, y: -5.8, z: -17.3, name: 'B1 FUSE BREAKER', color: '#f5c841' };
          showToast('📍 VINNY PINNED: B1 SUBWAY FUSE BREAKER (1 Floor Underground — Jump "B1 Subway" or take MTA Stairs!)');
          this.close();
        }},
        { lbl: '📍 Pin Waypoint: QuantInvests.com HQ', col: '#00f2fe', fn: () => {
          activeWaypoint = { x: 40, z: 55, name: 'QUANTINVESTS HQ', color: '#00f2fe' };
          showToast('📍 VINNY PINNED: QUANTINVESTS.COM HQ');
          this.close();
        }},
        { lbl: '☕ Step Inside Café Bellini', col: '#ff4d5a', fn: () => { this.speaker = 'marco'; this.render(true); } }
      ];
    } else {
      // Don Salvatore Bellini
      quote = this.donDealDone
        ? `"Good to see you back at the green felt, partner. My guys keep an eye on Broad Street while your AI iPad watches the tape. Build out that Autonomous AI Core across the street and show the old-timers what modern Wall Street looks like."`
        : `"Sit down. Pour yourself an espresso. Every decade some hotshot walks onto Broad Street thinking they can beat the Exchange. In 1929 it was tape runners. Today it's kids like you with glowing AI iPads and NVDA Tensor GPUs. Tell me straight — why should the Bellini Syndicate cut you in on the B1 Substation secret?"`;
      choices = this.donDealDone
        ? [
            { lbl: '🕳️ Ask About Secret B2 Sewer Trapdoor & Harbor Smuggling Run', col: '#f59e0b', fn: () => {
              this.close();
              if (typeof MissionSystem !== 'undefined') MissionSystem.setCustomDestination(-35.0, -10.0, 253.2, 'HARBOR OUTFALL CARGO (B2)', '#4ade80');
              showToast('🕳️ DON SAL: "Use the brass cellar trapdoor behind my poker table — grab the Harbor Outfall Tensor Cargo & bring it back down here!"');
              VoiceActors.speak('don', 'Lift the brass cellar trapdoor right behind my poker table. Follow the brick sewer south to the Battery Park Harbor outfall, grab the GPU shipment, and drop it in my cellar.');
            }},
            { lbl: '📡 Sync Syndicate Intel to AI Companion iPad [C]', col: '#00f2fe', fn: () => {
              this.close();
              if (typeof CompanionSystem !== 'undefined') { CompanionSystem.setMode('ipad'); CompanionSystem.askPrompt('market'); }
            }},
            { lbl: '📖 Review 5-Act Story Chronicle', col: '#f5c841', fn: () => { this.mode = 'journal'; this.render(); } },
            { lbl: 'Leave Table', col: '#94a3b8', fn: () => this.close() }
          ]
        : [
            { lbl: '🤝 "Respect the Old Guard — Let\'s Share Broad St Intel" (+75 Scrap, +1 Fuse, +$5K)', col: '#00e676', fn: () => this.completeDonDeal('respect') },
            { lbl: '📱 Show Don Sal Your Live AI Companion iPad Telemetry (+75 Scrap, +1 Fuse, +$5K)', col: '#00f2fe', fn: () => this.completeDonDeal('tech') },
            { lbl: '💰 "Cut a Back-Room Hedge Fund Alliance" (+75 Scrap, +1 Fuse, +$5K)', col: '#f5c841', fn: () => this.completeDonDeal('alliance') }
          ];
    }

    this.lastSpokenQuote = quote;
    body.innerHTML = `
      <div class="st-npc-hdr" style="border-color:${accent}66; justify-content:space-between; flex-wrap:wrap;">
        <div style="display:flex; align-items:center; gap:12px;">
          <div class="st-portrait" style="border-color:${accent};">${portrait}</div>
          <div>
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="font-family:monospace; font-size:9.5px; font-weight:800; color:${accent}; letter-spacing:1px;">${role}</span>
              <span id="st-speaking-badge" style="display:none; align-items:center; gap:4px; font-family:monospace; font-size:9px; font-weight:900; color:#00e676; background:rgba(0,230,118,0.14); border:1px solid #00e676; padding:1px 6px; border-radius:999px;">● SPEAKING</span>
            </div>
            <div style="font-size:16px; font-weight:900; color:#fff5e6; margin-top:2px;">${name}</div>
          </div>
        </div>
        <button id="st-replay-voice" class="btn btn-sm" style="background:#1c2538; border-color:${accent}; color:#f8fafc;">🔊 Replay Line</button>
      </div>
      <div class="st-quote">${quote}</div>
      <div class="st-choices" id="st-choices-wrap"></div>
    `;
    const repBtn = document.getElementById('st-replay-voice');
    if (repBtn) repBtn.onclick = () => {
      if (VoiceActors.speaking) VoiceActors.stop();
      else VoiceActors.speak(this.speaker, this.lastSpokenQuote, true);
    };
    const cw = document.getElementById('st-choices-wrap');
    choices.forEach((ch, idx) => {
      const b = document.createElement('button');
      b.className = 'st-choice-btn';
      b.style.borderColor = ch.col + '88';
      b.style.color = '#f8fafc';
      b.textContent = ch.lbl;
      b.onclick = ch.fn;
      cw.appendChild(b);
    });
    if (autoSpeak) VoiceActors.speak(this.speaker, quote, false);
    else VoiceActors.syncBadge();
  },

  completeDonDeal(style) {
    if (this.donDealDone) return;
    this.donDealDone = true;
    player.scrap += 75;
    MonumentSystem.inv.fuses += 1;
    RoadmapSystem.netWorth += 5000;
    MonumentSystem.syncUI();
    RoadmapSystem.syncUI();
    SoundFX.card();
    const spoken = style === 'tech'
      ? 'Sharp glass, kid. Take this spare B1 Fuse and five thousand seed money. Go crack the Exchange.'
      : style === 'alliance'
      ? 'A Broad Street alliance it is. Take this spare fuse, scrap, and five thousand from the Bellini Syndicate.'
      : 'Good manners still mean something on Wall Street. Take this fuse, scrap, and five thousand to get started.';
    const reply = `🎩 DON SAL: "${spoken}"`;
    showToast(reply);
    if (typeof CompanionSystem !== 'undefined') {
      CompanionSystem.announce('PUZZLE', 'ACT II COMPLETE: Don Salvatore Bellini granted Syndicate Intel (+75 Scrap, +1 B1 Electric Fuse & +$5,000 Net Worth).', 'gold', false, 'high');
    }
    this.render(false);
    VoiceActors.speak('don', spoken, false);
  }
};
const stBtn = document.getElementById('btn-story');
if (stBtn) stBtn.onclick = () => StoryDialogue.toggleJournal(true);
const stClose = document.getElementById('story-close');
if (stClose) stClose.onclick = () => StoryDialogue.close();
const stTabNpc = document.getElementById('st-tab-npc');
if (stTabNpc) stTabNpc.onclick = () => { StoryDialogue.mode = 'npc'; StoryDialogue.render(true); };
const stTabJrn = document.getElementById('st-tab-journal');
if (stTabJrn) stTabJrn.onclick = () => { StoryDialogue.mode = 'journal'; StoryDialogue.render(false); };
const stTabBp = document.getElementById('st-tab-blueprint');
if (stTabBp) stTabBp.onclick = () => { StoryDialogue.mode = 'blueprint'; StoryDialogue.render(false); };
const stTabBg = document.getElementById('st-tab-broadsheet');
if (stTabBg) stTabBg.onclick = () => { StoryDialogue.mode = 'broadsheet'; StoryDialogue.render(false); };
const stTabRv = document.getElementById('st-tab-rivals');
if (stTabRv) stTabRv.onclick = () => { StoryDialogue.mode = 'rivals'; StoryDialogue.render(false); };
const stVoiceBtn = document.getElementById('st-voice-btn');
if (stVoiceBtn) stVoiceBtn.onclick = () => {
  VoiceActors.enabled = !VoiceActors.enabled;
  if (!VoiceActors.enabled) VoiceActors.stop();
  VoiceActors.syncBadge();
  showToast(VoiceActors.enabled ? '🔊 NPC CONVERSATION VOICE ACTING: ON' : '🔇 NPC CONVERSATION VOICE ACTING: OFF');
};

// =========================================================================
// 9H. GUIDED 10-STEP WALL STREET STORY CAMPAIGN & DESTINATION MARKER ENGINE
// Focuses on the 4 Hero Landmarks: Apartment 4B -> Café Bellini Mobster
// Corner -> QuantInvests HQ -> NYSE Complex -> Federal Reserve Bullion Vault
// =========================================================================
// Step 72: Strictly Ordered 20-Step, 8-Phase Sequential Blueprint & Achievements!
// Preserves all original m1..m13 IDs for 100% save compatibility while eliminating endgame jumps!
const STORY_MISSIONS = [
  // PHASE I — ARRIVAL, SURVIVAL BASICS & SYNDICATE SEED
  {
    id: 'm1_apt', step: 1, phase: 1, phaseName: 'PHASE I • ARRIVAL & SYNDICATE SEED', act: 'PHASE I • HOME BASE',
    achievement: 'Broad Street Arrival',
    title: 'Survey Your Empire & Head Down to Broad Street',
    instruction: 'Look out your Apt 4B windows at QuantInvests HQ, Fed Reserve & Café Bellini, then walk to the glowing cyan Apartment Elevator behind you and press [E].',
    dest: { x: 7.8, y: 14.0, z: 94.8, name: 'APT 4B ELEVATOR', color: '#00f2fe' },
    spot: 'apartment', rewardScrap: 30, rewardCash: 1500,
    check: (fl) => fl.leftApt || (typeof player !== 'undefined' && player.footY < 5.0)
  },
  {
    id: 'm2_vinny', step: 2, phase: 1, phaseName: 'PHASE I • ARRIVAL & SYNDICATE SEED', act: 'PHASE I • MOBSTER CORNER',
    achievement: 'Curbside Intel',
    title: 'Meet Vinny "Two-Ticks" at Café Bellini',
    instruction: 'Follow the glowing marker West across Broad Street to the red-and-cream Café Bellini awning and press [E] near Vinny Moretti on the sidewalk.',
    dest: { x: -20.6, y: 0.3, z: 56.0, name: 'VINNY @ CAFÉ BELLINI', color: '#ff4d5a' },
    spot: 'cafe', rewardScrap: 45, rewardCash: 2500,
    check: (fl) => fl.talkedVinny || (typeof StoryDialogue !== 'undefined' && (StoryDialogue.espressosDrunk > 0 || StoryDialogue.donDealDone))
  },
  {
    id: 'm3_don', step: 3, phase: 1, phaseName: 'PHASE I • ARRIVAL & SYNDICATE SEED', act: 'PHASE I • THE SYNDICATE',
    achievement: 'Syndicate Handshake',
    title: 'Order Double Espresso & Cut a Deal With Don Sal Bellini',
    instruction: 'Step inside Café Bellini, grab a Double Espresso from Marco [E], then walk past the crimson velvet curtain to Don Salvatore Bellini [E] for your B1 Electric Fuse & seed cash.',
    dest: { x: -40.8, y: 0.4, z: 56.0, name: 'DON SAL BELLINI (BACK ROOM)', color: '#f5c841' },
    spot: 'cafe', rewardScrap: 60, rewardCash: 4000,
    check: () => typeof StoryDialogue !== 'undefined' && StoryDialogue.donDealDone
  },
  {
    id: 'm4_fiber', step: 4, phase: 1, phaseName: 'PHASE I • ARRIVAL & SYNDICATE SEED', act: 'PHASE I • SYNDICATE HARDWARE',
    achievement: 'First Fiber Link',
    title: 'Collect the Syndicate Co-Lo Optical Fiber',
    instruction: 'Before leaving Don Sal\'s back room, grab the glowing Syndicate Co-Lo Optical Fiber sitting on the south-west wooden credenza [E].',
    dest: { x: -42.0, y: 1.2, z: 62.5, name: 'SYNDICATE CO-LO FIBER', color: '#38bdf8' },
    spot: 'cafe', rewardScrap: 45, rewardCash: 3000,
    check: () => MonumentSystem.inv.fiber > 0 || !!QuantHQSystem.built.fiber
  },
  {
    id: 'm5_hq', step: 5, phase: 1, phaseName: 'PHASE I • ARRIVAL & SYNDICATE SEED', act: 'PHASE I • QUANTINVESTS HQ',
    achievement: 'Founder\'s Desk Online',
    title: 'Inspect QuantInvests.com HQ Across Broad Street',
    instruction: 'Cross Broad St East into your glowing QuantInvests.com HQ, step up to the Reception Console [E] (or press [B]) to inspect upgrades & the Pipeline Wall [P].',
    dest: { x: 40.0, y: 0.5, z: 48.5, name: 'QUANTINVESTS HQ CONSOLE', color: '#00f2fe' },
    spot: 'qiHQ', rewardScrap: 60, rewardCash: 5000,
    check: (fl) => fl.visitedHQ || Object.values(QuantHQSystem.built).some(Boolean)
  },

  // PHASE II — STREET SCOUTING, B1 SUBWAY & B2 SEWERS
  {
    id: 'm6_power', step: 6, phase: 2, phaseName: 'PHASE II • SUBWAY GRID & B2 SEWERS', act: 'PHASE II • NYSE GRID',
    achievement: 'Exchange Grid Energized',
    title: 'Descend Into B1 Subway & Restore NYSE Power',
    instruction: 'Take the green Wall St MTA Subway stairs down to B1 (-5.8m) and insert your Electric Fuse into the B1 Breaker Box [E] to power the Exchange for 300s.',
    dest: { x: -3.6, y: -5.8, z: -16.8, name: 'B1 FUSE BREAKER BOX', color: '#f5c841' },
    spot: 'subway', rewardScrap: 80, rewardCash: 6000,
    check: () => MonumentSystem.powerTimer > 0 || MonumentSystem.greenOpen || MonumentSystem.blueOpen
  },
  {
    id: 'm12_bypass', step: 7, phase: 2, phaseName: 'PHASE II • SUBWAY GRID & B2 SEWERS', act: 'PHASE II • STEALTH BYPASS',
    achievement: 'Subterranean Navigator',
    title: 'Subway-to-Street B2 Stealth Sewer Bypass',
    instruction: 'Slip through the B1 Wall St Subway Maintenance Bypass Hatch (X=-25.5, Z=-3.0) down into the B2 Brick Sewers, then surface cleanly via any Wall/Broad ConEd Manhole or QuantHQ Fiber Hatch [E].',
    dest: { x: -25.5, y: -5.8, z: -3.0, name: 'B1 SUBWAY BYPASS HATCH', color: '#38bdf8' },
    spot: 'subway', rewardScrap: 150, rewardCash: 35000,
    check: (fl) => !!fl.subwayBypassDone
  },
  {
    id: 'm11_smuggle', step: 8, phase: 2, phaseName: 'PHASE II • SUBWAY GRID & B2 SEWERS', act: 'PHASE II • HARBOR SMUGGLING',
    achievement: 'Underground Smuggler',
    title: 'Harbor-to-Bellini B2 Sewer Smuggling Run',
    instruction: 'Enter the B2 Sewer via the Battery Park Harbor Outfall (or Don Sal\'s back-room trapdoor), grab the Smuggled Tensor GPU Cargo in the Harbor Outfall Culvert, and drop it at Café Bellini\'s B2 Cellar [E].',
    dest: { x: -35.0, y: -10.0, z: 253.2, name: 'B2 HARBOR OUTFALL CARGO', color: '#4ade80' },
    spot: 'sewerHarbor', rewardScrap: 200, rewardCash: 50000,
    check: (fl) => !!fl.smuggleDone
  },

  // PHASE III — THE KEYCARD HEIST LADDER (GREEN -> BLUE -> RED -> SOVEREIGN VAULT)
  {
    id: 'm7_green', step: 9, phase: 3, phaseName: 'PHASE III • KEYCARD HEIST LADDER', act: 'PHASE III • NYSE 2F OFFICE',
    achievement: '2F Executive Breach',
    title: 'Grab the Green Keycard & Unlock the 2F Executive Office',
    instruction: 'Equip NS-5 ([K], 100% RAD immune), grab the Green Keycard off the 11 Wall Lobby Desk, climb to NYSE 2F Mezzanine, and swipe the Green Reader [E] for the Blue Keycard.',
    dest: { x: -17.4, y: 7.2, z: -16.4, name: '2F GREEN KEYCARD OFFICE', color: '#00e676' },
    spot: 'mezzanine', rewardScrap: 100, rewardCash: 10000,
    check: () => MonumentSystem.greenOpen
  },
  {
    id: 'm8_blue', step: 10, phase: 3, phaseName: 'PHASE III • KEYCARD HEIST LADDER', act: 'PHASE III • NYSE GOLD VAULT',
    achievement: 'NYSE Vault Cracked',
    title: 'Breach the NYSE 1F Gold Vault for the Red Keycard',
    instruction: 'Take your Blue Keycard down to the NYSE 1F East Gold Vault blast door [E], open the vault, and claim the Red Keycard inside.',
    dest: { x: 11.5, y: 1.2, z: -10.4, name: '1F NYSE GOLD VAULT', color: '#38bdf8' },
    spot: 'vault', rewardScrap: 140, rewardCash: 15000,
    check: () => MonumentSystem.blueOpen
  },
  {
    id: 'm9_fed', step: 11, phase: 3, phaseName: 'PHASE III • KEYCARD HEIST LADDER', act: 'PHASE III • FEDERAL RESERVE',
    achievement: 'Sovereign Vault Master',
    title: 'Disarm the Federal Reserve Biometric Red Laser Grid',
    instruction: 'Head NE to the Federal Reserve Bank (33 Liberty St), swipe your Red Keycard [E] to shut down the Biometric Red Laser Grid, and enter the 6-cage Sovereign Gold Vault!',
    dest: { x: 94.0, y: 0.2, z: -104.0, name: 'FED RESERVE RED VAULT', color: '#ff3b30' },
    spot: 'fedVault', rewardScrap: 250, rewardCash: 35000,
    check: () => MonumentSystem.fedCracked
  },
  {
    id: 'm13_vault_drain', step: 12, phase: 3, phaseName: 'PHASE III • KEYCARD HEIST LADDER', act: 'PHASE III • VAULT DRAINAGE',
    achievement: 'Ghost of Liberty Street',
    title: 'Vault Drainage Infiltration Beneath Fed Reserve',
    instruction: 'Follow the B2 Wall St Cross-Trunk East and turn North up the Liberty Drainage Culvert (X=94) beneath the Federal Reserve, then climb the Drainage Infiltration Grate [E] into the Gold Vault!',
    dest: { x: 94.0, y: -10.0, z: -121.4, name: 'FED VAULT B2 CULVERT GRATE', color: '#f59e0b' },
    spot: 'sewerHub', rewardScrap: 300, rewardCash: 75000,
    check: (fl) => !!fl.vaultDrainDone
  },

  // PHASE IV — HQ INFRASTRUCTURE, PERSONAL AI HARDWARE & 2026 POWERGRID
  {
    id: 'm14_hq_hw', step: 13, phase: 4, phaseName: 'PHASE IV • HQ LAB & 2026 POWERGRID', act: 'PHASE IV • AI HARDWARE LAB',
    achievement: 'Bare-Metal AI Architect',
    title: 'Build HQ Offices & Assemble Tier 1 Motherboard Hardware',
    instruction: 'Open QI HQ [B] → build Executive Offices (Tab 1) and install at least 3 Personal AI Hardware parts on the 1F ESD Workbench (Tab 2)!',
    dest: { x: 35.5, y: 0.5, z: 59.8, name: '1F AI HARDWARE WORKBENCH', color: '#00e676' },
    spot: 'hwLab', rewardScrap: 140, rewardCash: 28000,
    check: () => !!QuantHQSystem.built.offices && QuantHQSystem.getHardwareStats().installedCount >= 3
  },
  {
    id: 'm15_powergrid', step: 14, phase: 4, phaseName: 'PHASE IV • HQ LAB & 2026 POWERGRID', act: 'PHASE IV • ISLAND POWERGRID',
    achievement: '2026 Island Powergrid Online',
    title: 'Energize the ConEd 2/2 Heavy-Fuse Powergrid',
    instruction: 'Slot 2 Heavy Fuses into the ConEd Substation Breaker Console (Wall St East) and/or B2 Wall St Sewer Box to unlock High-Voltage Loot Rooms & cut 4F CRYO drain in half!',
    dest: { x: 73.5, y: 0.4, z: 14.5, name: 'CONED POWERGRID BREAKER', color: '#fde047' },
    spot: 'substation', rewardScrap: 200, rewardCash: 45000,
    check: () => typeof PowerGridSystem !== 'undefined' && PowerGridSystem.isIslandOnline()
  },

  // PHASE V — 3F LINUX SYSTEMS & RUST CARGO ENGINEERING
  {
    id: 'm16_linux3f', step: 15, phase: 5, phaseName: 'PHASE V • 3F LINUX & CARGO OPS', act: 'PHASE V • QUANT DEVOPS',
    achievement: 'Linux & Cargo Engineer',
    title: 'Complete 3F Linux Ops Tasks or Publish a Rust Cargo Crate',
    instruction: 'Ride the HQ Express Elevator to 3F Engineering Floor (Y=9.0m), complete >= 2 Bash/Cargo tasks in #eng-modal [E], or publish a collected crate in Briefcase [Tab] → Cargo.toml!',
    dest: { x: 40.0, y: 9.0, z: 61.8, name: '3F LINUX ENGINEERING FLOOR', color: '#00e676' },
    spot: 'qiHQ3F', rewardScrap: 180, rewardCash: 40000,
    check: () => (typeof EngFloorSystem !== 'undefined' && Object.keys(EngFloorSystem.completed || {}).length >= 2) || (typeof CargoCrateSystem !== 'undefined' && Object.keys(CargoCrateSystem.published || {}).length >= 1)
  },

  // PHASE VI — 4F QIIQ COMPUTE MINING, ARCADE, FORGE & RACKS
  {
    id: 'm17_qiiq4f', step: 16, phase: 6, phaseName: 'PHASE VI • 4F QIIQ COMPUTE FLOOR', act: 'PHASE VI • QIIQ MINING',
    achievement: '4F Compute Architect',
    title: 'Pulse the 4F QIIQ Sculpture & Activate a +10% Rack Set Bonus',
    instruction: 'Visit HQ 4F QIIQ Mining Floor (Y=14.0m), pulse the beveled 3D QIIQ Sculpture [E], and press [Q] to play 4F Arcade, forge a rig, or group 2+ same-family rigs on a rack!',
    dest: { x: 40.0, y: 14.0, z: 54.2, name: '4F 3D QIIQ SCULPTURE', color: '#00f2fe' },
    spot: 'qiHQ4F', rewardScrap: 200, rewardCash: 45000,
    check: () => typeof QIIQSystem !== 'undefined' && (QIIQSystem.rigs.length >= 4 || QIIQSystem.getPowerBreakdown().setBonusCount >= 1) && (QIIQSystem.ledger.length >= 2)
  },

  // PHASE VII — TWO-BRIDGE DUMBO EXPANSION & LIVE TRADE DESK
  {
    id: 'm18_dumbo', step: 17, phase: 7, phaseName: 'PHASE VII • DUMBO & LIVE ALPHA', act: 'PHASE VII • BROOKLYN DUMBO',
    achievement: 'Two-Bridge Aviator',
    title: 'Cross Brooklyn Bridge to DUMBO Empire Stores Loft',
    instruction: 'Drive across the Brooklyn Bridge (or jump to DUMBO Empire Loft & Café) and explore the Brooklyn DUMBO Waterfront Plaza & Roof Helipad!',
    dest: { x: 492.0, y: 0.5, z: -195.0, name: 'DUMBO EMPIRE STORES LOFT', color: '#fb923c' },
    spot: 'dumboLoft', rewardScrap: 180, rewardCash: 40000,
    check: () => typeof player !== 'undefined' && player.x > 410
  },
  {
    id: 'm19_tradedesk', step: 18, phase: 7, phaseName: 'PHASE VII • DUMBO & LIVE ALPHA', act: 'PHASE VII • LIVE TRADE DESK',
    achievement: 'Verified Alpha Trader',
    title: 'Settle a Position on the Live Trade Desk & Audit Your Ledger',
    instruction: 'Open QI HQ [B] → Tab 8 (Live Trade Desk), execute & settle at least 1 LONG or SHORT trade, then audit your Net Liq Value & 4/4 invariants in Tab 9 (Portfolio & Ledger)!',
    dest: { x: 40.0, y: 0.5, z: 48.5, name: 'QI HQ LIVE TRADE DESK', color: '#00f2fe' },
    spot: 'qiHQ', rewardScrap: 160, rewardCash: 35000,
    check: () => typeof TradeDeskSystem !== 'undefined' && (TradeDeskSystem.wins + TradeDeskSystem.losses) >= 1
  },

  // PHASE VIII — SOVEREIGN QUANT EMPIRE FINALE
  {
    id: 'm10_ai', step: 19, phase: 8, phaseName: 'PHASE VIII • SOVEREIGN QUANT EMPIRE', act: 'PHASE VIII • AUTONOMOUS AI',
    achievement: 'Where The Quant Invests For You',
    title: 'Activate the Autonomous QuantInvests AI Core',
    instruction: 'Return to QuantInvests.com HQ [B], build all 6 HQ tiers & 2 M&A deals to activate the floating Autonomous AI Model Core — "Where The Quant Invests For You"!',
    dest: { x: 40.0, y: 0.5, z: 55.5, name: 'QUANTINVESTS AI CORE', color: '#00e676' },
    spot: 'qiHQ', rewardScrap: 500, rewardCash: 100000,
    check: () => !!QuantHQSystem.built.aiCore
  },
  {
    id: 'm20_sovereign', step: 20, phase: 8, phaseName: 'PHASE VIII • SOVEREIGN QUANT EMPIRE', act: 'PHASE VIII • TIER-4 SPIRE',
    achievement: 'Wall Street Sovereign Empire',
    title: 'Close Mega-Merger #4 (Tier-4 Sky-Spire)',
    instruction: 'Execute Mega-Merger #4 (Lower Manhattan Institutional Bank) in QI HQ [B] → Tab 4 to erect the Tier-4 QuantInvests Sky-Spire (5× AI AUM compounding)!',
    dest: { x: 40.0, y: 0.5, z: 55.5, name: 'TIER-4 QUANTINVESTS SPIRE', color: '#fbbf24' },
    spot: 'qiHQ', rewardScrap: 1000, rewardCash: 250000,
    check: () => !!QuantHQSystem.acquired.mna_bank
  }
];

const MissionSystem = {
  flags: { leftApt: false, talkedVinny: false, visitedHQ: false, pickedHarborCargo: false, smuggleDone: false, usedSubwayBypass: false, subwayBypassDone: false, vaultDrainDone: false },
  completed: {},
  customPinned: false,
  lastSyncedMissionId: null,

  load() {
    try {
      const raw = localStorage.getItem('wallst3d_missions_v1');
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.flags) Object.assign(this.flags, d.flags);
      if (d.completed) this.completed = d.completed;
    } catch (_) {}
  },
  save() {
    try { localStorage.setItem('wallst3d_missions_v1', JSON.stringify({ flags: this.flags, completed: this.completed })); } catch (_) {}
  },
  reset() {
    this.flags = { leftApt: false, talkedVinny: false, visitedHQ: false, pickedHarborCargo: false, smuggleDone: false, usedSubwayBypass: false, subwayBypassDone: false, vaultDrainDone: false };
    this.completed = {};
    this.customPinned = false;
    this.lastSyncedMissionId = null;
    this.save();
    this.pinActiveMission(true);
  },
  markFlag(k) {
    if (!this.flags[k]) {
      this.flags[k] = true;
      this.save();
      this.tick();
    }
  },
  getCurrent() {
    return STORY_MISSIONS.find(m => !this.completed[m.id]) || null;
  },
  pinActiveMission(silent = false) {
    const cur = this.getCurrent();
    if (!cur) return;
    this.customPinned = false;
    this.lastSyncedMissionId = cur.id;
    activeWaypoint = { ...cur.dest };
    if (!silent) showToast(`📍 DESTINATION MARKER SET: ${cur.dest.name}`);
    this.syncHUD();
  },
  setCustomDestination(x, y, z, name, color = '#00f2fe') {
    this.customPinned = true;
    activeWaypoint = { x, y: y || 0.2, z, name, color };
    showToast(`📍 CUSTOM DESTINATION MARKER: ${name}`);
    this.syncHUD();
  },
  tick() {
    const cur = this.getCurrent();
    if (!cur) { this.syncHUD(); return; }
    if (cur.check(this.flags)) {
      this.completed[cur.id] = true;
      const cashBefore = Math.round(RoadmapSystem.netWorth || 0);
      const scrapBefore = Math.round(player.scrap || 0);
      player.scrap += cur.rewardScrap;
      RoadmapSystem.netWorth += cur.rewardCash;
      if (typeof PortfolioLedger !== 'undefined') {
        if (cur.rewardCash > 0) PortfolioLedger.record({ cat: 'MISSION', asset: 'USD', delta: cur.rewardCash, balBefore: cashBefore, balAfter: RoadmapSystem.netWorth, fee: 0, note: `Step ${cur.step} (${cur.achievement || cur.act}): ${cur.title}` });
        if (cur.rewardScrap > 0) PortfolioLedger.record({ cat: 'SCRAP', asset: 'SCRAP', delta: cur.rewardScrap, balBefore: scrapBefore, balAfter: player.scrap, fee: 0, note: `Step ${cur.step} Scrap Reward` });
      }
      RoadmapSystem.syncUI();
      this.save();
      if (typeof SoundFX !== 'undefined') SoundFX.pickup();
      const next = this.getCurrent();
      showToast(next
        ? `✅ MISSION ${cur.step} COMPLETE (+${cur.rewardScrap} SCRAP, +$${cur.rewardCash.toLocaleString()}) → NEXT: ${next.title.toUpperCase()}`
        : `🏆 ALL ${STORY_MISSIONS.length} WALL STREET MISSIONS COMPLETE! YOU RULE LOWER MANHATTAN ABOVE & BELOW!`
      );
      if (typeof CompanionSystem !== 'undefined') {
        CompanionSystem.announce('STORY', `Mission ${cur.step} Complete: "${cur.title}"! ${next ? 'Next Objective: ' + next.title : `All ${STORY_MISSIONS.length} Campaign Missions Mastered!`}`, 'emerald', false, 'high');
      }
      this.customPinned = false;
      if (next) this.pinActiveMission(true);
    } else if (!this.customPinned && this.lastSyncedMissionId !== cur.id) {
      this.pinActiveMission(true);
    }
    this.syncHUD();
  },
  syncHUD() {
    const cur = this.getCurrent();
    const stepEl = document.getElementById('mh-step');
    const titleEl = document.getElementById('mh-title');
    const descEl = document.getElementById('mh-desc');
    if (!stepEl || !titleEl || !descEl) return;
    if (!cur) {
      stepEl.textContent = `CAMPAIGN COMPLETE • ${STORY_MISSIONS.length}/${STORY_MISSIONS.length}`;
      titleEl.textContent = 'Wall Street Sovereign Empire Online';
      descEl.textContent = 'Free-roam Lower Manhattan, add custom Curriculum Subjects [T], or right-click the Map [G] to pin any destination.';
      return;
    }
    stepEl.textContent = `MISSION ${cur.step}/${STORY_MISSIONS.length} • ${cur.act}`;
    titleEl.textContent = cur.title;
    descEl.textContent = cur.instruction;
  }
};
MissionSystem.load();
const mhPinBtn = document.getElementById('mh-pin-btn');
if (mhPinBtn) mhPinBtn.onclick = () => MissionSystem.pinActiveMission(false);
const mhStoryBtn = document.getElementById('mh-story-btn');
if (mhStoryBtn) mhStoryBtn.onclick = () => StoryDialogue.toggleJournal(true);

// =========================================================================
// 9I. AUTHENTIC RUST DYNAMIC WORLD EVENTS ENGINE (Step 35!)
// - C-130 Cargo Plane Airdrops & Throwable Purple Smoke Supply Signal ([X])
// - Harbor Cargo Ship Event (Sails into Battery Park, Docks w/ Gangplank & 3 Loot Rounds!)
// - Patrol Helicopter Sweep (Spotlight Lock, Indoor/Sewer Cover & [F] EMP Jam!)
// - 2026 Rust Orbital Quant Satellite Crash Event (Re-Entry Streak + Rare GPU/Fiber Wreck!)
// =========================================================================
const AIRDROP_ZONES = [
  { x: -8.0,  z: 44.0,  name: 'Broad & Wall Plaza' },
  { x: 48.0,  z: 20.0,  name: 'Federal Hall Plaza' },
  { x: -46.0, z: 124.0, name: 'Charging Bull Plaza' },
  { x: -35.0, z: 256.0, name: 'Battery Park Harbor Esplanade' },
  { x: -76.0, z: -94.0, name: 'Liberty & Broadway Crossing' }
];
const SAT_ZONES = [
  { x: -46.0, z: 120.0, name: 'Bowling Green Plaza' },
  { x: -35.0, z: 248.0, name: 'Battery Park Waterfront' },
  { x: 94.0,  z: -94.0, name: 'Liberty St (Fed Reserve)' },
  { x: 102.0, z: 30.0,  name: 'East Wall Street' }
];

const WorldEventSystem = {
  cycleOrder: ['airdrop', 'cargo', 'heli', 'satellite'],
  cycleIdx: 0,
  autoCooldown: 75,
  planes: [],
  flares: [],
  airdrops: [],
  cargo: {
    active: false, state: 'idle',
    x: -175, y: 0, z: 365, yaw: 0.72,
    round: 1, maxRounds: 3, roundTimer: 0, dockTimer: 0,
    crates: [],
    locked: { state: 'locked', timer: 12.0, lx: 0.0, lz: -15.0 }
  },
  heli: {
    active: false, x: -240, y: 46, z: -180, yaw: 0, angle: 0,
    timer: 0, spotX: -8, spotZ: 30, lockedOnPlayer: false, warnCd: 0, jammed: false
  },
  satellite: {
    active: false, falling: false, looted: false,
    x: 0, y: 180, z: 0, targetX: 0, targetY: 0.2, targetZ: 0,
    name: '', ttl: 0
  },

  isPlayerIndoors() {
    if (player.footY < -2.2) return true;
    const x = player.x, z = player.z, y = player.footY;
    if (x > 4.5 && x < 23.5 && z > 75.5 && z < 96.5 && y >= 12.0) return true;
    if (x > 26.8 && x < 53.2 && z > 42.8 && z < 67.2 && y < 10) return true;
    if (x > -44.5 && x < -23.5 && z > 45.5 && z < 66.5 && y < 6) return true;
    if (x > -44.5 && x < -23.5 && z > 77.5 && z < 98.5 && y < 6) return true;
    if (x > 59.5 && x < 82.5 && z > 43.5 && z < 66.5 && y < 6) return true;
    if (x > -28 && x < 24 && z > -24 && z < 15 && y < 24) return true;
    if (x > 72 && x < 116 && z > -135 && z < -105 && y < 14) return true;
    if (x > -33 && x < -7 && z > -194 && z < -170 && y < 14) return true;
    return false;
  },

  throwSupplySignal() {
    const ms = MonumentSystem;
    if ((ms.inv.signals || 0) <= 0) {
      showToast('🟣 NO SUPPLY SIGNALS — Buy one in QI HQ [B] → Electronics (120 Scrap) or loot Airdrops!');
      return;
    }
    if (player.footY < -2.0) {
      showToast('🟣 STEP OUTDOORS TO THROW SUPPLY SIGNAL — C-130 needs open Manhattan sky!');
      return;
    }
    ms.inv.signals--;
    ms.syncUI();
    if (typeof SoundFX !== 'undefined' && SoundFX.airdropFlare) SoundFX.airdropFlare();
    const tx = player.x - Math.sin(player.yaw) * 4.0;
    const tz = player.z - Math.cos(player.yaw) * 4.0;
    const gy = Math.max(0.18, getFloorHeight(tx, tz, player.footY));
    this.flares.push({ x: tx, y: gy, z: tz, ttl: 26 });
    this.launchAirdrop(tx, tz, 'SUPPLY SIGNAL DROP', true);
    showToast('🟣 PURPLE SMOKE SUPPLY SIGNAL THROWN! — C-130 Airdrop inbound to your position!');
    if (typeof CompanionSystem !== 'undefined') {
      CompanionSystem.announce('CATALYST', 'Purple Smoke Supply Signal active! C-130 Cargo Plane inbound with a 14-slot Airdrop Supply Crate.', 'cyan', false, 'medium');
    }
  },

  launchAirdrop(tx, tz, locName, isSignal = false) {
    if (tx === undefined) {
      const z = AIRDROP_ZONES[Math.floor(Math.random() * AIRDROP_ZONES.length)];
      tx = z.x; tz = z.z; locName = z.name;
    }
    this.planes.push({ x: -340, y: 126, z: tz, targetX: tx, targetZ: tz, locName, dropped: false, isSignal });
    if (typeof SoundFX !== 'undefined' && SoundFX.planeRoar) SoundFX.planeRoar();
    if (!isSignal) {
      showToast(`✈️ C-130 AIRDROP INBOUND OVER ${locName.toUpperCase()} — Watch the sky & purple smoke!`);
      if (typeof CompanionSystem !== 'undefined') {
        CompanionSystem.announce('CATALYST', `Rust World Event: C-130 Cargo Plane inbound over ${locName}! Follow the parachute to claim the Supply Crate.`, 'gold', false, 'medium');
      }
    }
    this.syncHUD();
  },

  spawnCargoShip() {
    const cg = this.cargo;
    cg.active = true;
    cg.state = 'approaching';
    cg.x = -175; cg.y = 0; cg.z = 365; cg.yaw = 0.72;
    cg.round = 1; cg.roundTimer = 45; cg.dockTimer = 140;
    this.refreshCargoLoot(1);
    if (typeof NewsBroadcastSystem !== 'undefined') NewsBroadcastSystem.triggerAlert('cargo_ship', { autoOpen: true });
    if (typeof SoundFX !== 'undefined' && SoundFX.shipHorn) SoundFX.shipHorn();
    showToast('🚢 CARGO SHIP ENTERING NY HARBOR — Docking at Battery Park Pier with 3 Loot Rounds & Locked Crate!');
    if (typeof CompanionSystem !== 'undefined') {
      CompanionSystem.announce('CATALYST', 'Harbor Cargo Ship inbound! Head to Battery Park Harbor Pier to board via the gangplank across 3 timed loot rounds.', 'cyan', false, 'medium');
    }
    this.syncHUD();
  },

  refreshCargoLoot(roundNum) {
    const cg = this.cargo;
    cg.round = roundNum;
    cg.crates = [
      { id: `cg-c1-r${roundNum}`, lx: -3.2, lz: 10.5, looted: false, label: `CARGO SHIP MILITARY CRATE (R${roundNum}/3)` },
      { id: `cg-c2-r${roundNum}`, lx:  3.0, lz: -5.5, looted: false, label: `CARGO SHIP ELITE CRATE (R${roundNum}/3)` }
    ];
    if (roundNum === 1 || cg.locked.state === 'looted') {
      cg.locked = { state: 'locked', timer: 12.0, lx: 0.0, lz: -15.0 };
    }
  },

  spawnPatrolHeli() {
    const hl = this.heli;
    hl.active = true; hl.jammed = false; hl.timer = 68;
    hl.angle = 0.4; hl.x = -140; hl.y = 46; hl.z = -120;
    hl.lockedOnPlayer = false; hl.warnCd = 0;
    if (typeof SoundFX !== 'undefined' && SoundFX.heliWarning) SoundFX.heliWarning();
    showToast('🚁 PATROL HELICOPTER SWEEP OVER LOWER MANHATTAN — Duck indoors / B2 Sewers or press [F] EMP to jam!');
    if (typeof NewsBroadcastSystem !== 'undefined') NewsBroadcastSystem.triggerAlert('patrol_heli', { autoOpen: true });
    if (typeof CompanionSystem !== 'undefined') {
      CompanionSystem.announce('CATALYST', 'ALERT: Patrol Helicopter sweeping Wall St! Take cover inside buildings, B1 Subway, or B2 Sewers — or jam it with [F] EMP!', 'rose', false, 'critical');
    }
    this.syncHUD();
  },

  tryEmpJamHeli() {
    const hl = this.heli;
    if (!hl.active || hl.jammed) return false;
    if (Math.hypot(hl.x - player.x, hl.z - player.z) > 85) return false;
    hl.jammed = true;
    hl.timer = Math.min(hl.timer, 5.0);
    hl.lockedOnPlayer = false;
    player.scrap += 120; MonumentSystem.inv.tech += 2; MonumentSystem.inv.gpu += 1;
    RoadmapSystem.netWorth += 30000;
    MonumentSystem.syncUI(); RoadmapSystem.syncUI();
    showToast('⚡ PATROL HELICOPTER EMP-JAMMED! +120 SCRAP, +2 TECH, +1 GPU & +$30,000 AUM!');
    if (typeof CompanionSystem !== 'undefined') {
      CompanionSystem.announce('CATALYST', 'Direct EMP Jam on Patrol Helicopter! Avionics fried — retreating over the East River (+120 Scrap, +1 GPU, +$30K AUM).', 'emerald', false, 'high');
    }
    return true;
  },

  spawnSatelliteCrash() {
    const zone = SAT_ZONES[Math.floor(Math.random() * SAT_ZONES.length)];
    const gy = Math.max(0.18, getFloorHeight(zone.x, zone.z, 0.5));
    this.satellite = {
      active: true, falling: true, looted: false,
      x: zone.x - 140, y: 175, z: zone.z - 90,
      targetX: zone.x, targetY: gy, targetZ: zone.z,
      name: zone.name, ttl: 150
    };
    if (typeof SoundFX !== 'undefined' && SoundFX.satCrash) SoundFX.satCrash();
    showToast(`🛰️ ORBITAL QUANT SATELLITE RE-ENTRY OVER ${zone.name.toUpperCase()} — Race to salvage rare GPU wreckage!`);
    if (typeof CompanionSystem !== 'undefined') {
      CompanionSystem.announce('CATALYST', `2026 Rust Event: Orbital Quant Satellite crashing at ${zone.name}! Salvage the smoking wreckage [E] for rare GPUs & Fiber.`, 'gold', false, 'high');
    }
    this.syncHUD();
  },

  triggerNext() {
    const kind = this.cycleOrder[this.cycleIdx % this.cycleOrder.length];
    this.cycleIdx++;
    this.autoCooldown = 110;
    if (kind === 'airdrop') this.launchAirdrop();
    else if (kind === 'cargo') this.spawnCargoShip();
    else if (kind === 'heli') this.spawnPatrolHeli();
    else this.spawnSatelliteCrash();
  },

  pinActiveEvent() {
    const activeDrop = this.airdrops.find(a => !a.looted);
    if (activeDrop) {
      MissionSystem.setCustomDestination(activeDrop.x, activeDrop.groundY, activeDrop.z, 'AIRDROP SUPPLY CRATE', '#c084fc');
      return;
    }
    if (this.satellite.active && !this.satellite.looted) {
      MissionSystem.setCustomDestination(this.satellite.targetX, this.satellite.targetY, this.satellite.targetZ, 'SATELLITE CRASH WRECK', '#f59e0b');
      return;
    }
    if (this.cargo.active) {
      MissionSystem.setCustomDestination(-46.0, 1.2, 296.0, 'HARBOR CARGO SHIP PIER', '#00f2fe');
      return;
    }
    if (this.heli.active) {
      MissionSystem.setCustomDestination(this.heli.x, 0.5, this.heli.z, 'PATROL HELICOPTER', '#ff4d5a');
      return;
    }
    showToast('🌐 No active World Event — press ⚡ Event or [X] Supply Signal to launch one!');
  },

  getInteractable(px, py, pz) {
    for (const ad of this.airdrops) {
      if (ad.looted || !ad.landed) continue;
      if (Math.hypot(px - ad.x, pz - ad.z) < 4.0 && Math.abs(py - ad.groundY) < 2.5) {
        return { type: 'we-airdrop', ad, label: `PICK UP ${ad.label}` };
      }
    }
    const sat = this.satellite;
    if (sat.active && !sat.falling && !sat.looted) {
      if (Math.hypot(px - sat.x, pz - sat.z) < 4.5 && Math.abs(py - sat.targetY) < 2.6) {
        return { type: 'we-sat', label: 'PICK UP ORBITAL QUANT SATELLITE SALVAGE (+180 SCRAP, +2 GPU, +2 FIBER)' };
      }
    }
    const cg = this.cargo;
    if (cg.active && cg.state === 'docked') {
      for (const cr of cg.crates) {
        if (cr.looted) continue;
        const wx = cg.x + cr.lx, wz = cg.z + cr.lz;
        if (Math.hypot(px - wx, pz - wz) < 3.8 && Math.abs(py - 2.4) < 2.4) {
          return { type: 'we-cargo-crate', cr, label: `PICK UP ${cr.label}` };
        }
      }
      const lk = cg.locked;
      if (lk && lk.state !== 'looted') {
        const wx = cg.x + lk.lx, wz = cg.z + lk.lz;
        if (Math.hypot(px - wx, pz - wz) < 4.0 && Math.abs(py - 2.4) < 2.4) {
          if (lk.state === 'locked') return { type: 'we-cargo-locked', label: 'START 12s HACK — CARGO SHIP LOCKED CRATE' };
          if (lk.state === 'hacking') return { type: 'we-cargo-locked', label: `HACKING CARGO LOCKED CRATE (${Math.ceil(lk.timer)}s)...` };
          if (lk.state === 'ready') return { type: 'we-cargo-locked', label: 'PICK UP HACKED CARGO SHIP LOCKED CRATE (+260 SCRAP, +3 GPU, +2 FIBER)' };
        }
      }
    }
    return null;
  },

  interact(t) {
    const ms = MonumentSystem;
    if (t.type === 'we-airdrop' && t.ad && !t.ad.looted) {
      t.ad.looted = true;
      const bonusSig = Math.random() < 0.45 ? 1 : 0;
      player.scrap += 140; ms.inv.tech += 3; ms.inv.gpu += 2; ms.inv.fiber += 1; ms.inv.fuses += 1;
      if (bonusSig) ms.inv.signals = (ms.inv.signals || 0) + 1;
      RoadmapSystem.netWorth += 35000;
      ms.syncUI(); RoadmapSystem.syncUI(); SoundFX.card();
      showToast(`🪂 CLAIMED AIRDROP SUPPLY CRATE: +140 SCRAP, +3 TECH, +2 GPU, +1 FIBER, +1 FUSE, +$35K${bonusSig ? ' +1 SUPPLY SIGNAL!' : '!'}`);
      if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('loot_crate');
    } else if (t.type === 'we-sat' && !this.satellite.looted) {
      this.satellite.looted = true;
      const bonusSig = Math.random() < 0.50 ? 1 : 0;
      player.scrap += 180; ms.inv.tech += 2; ms.inv.gpu += 2; ms.inv.fiber += 2;
      if (bonusSig) ms.inv.signals = (ms.inv.signals || 0) + 1;
      RoadmapSystem.netWorth += 45000;
      ms.syncUI(); RoadmapSystem.syncUI(); SoundFX.card();
      showToast(`🛰️ SALVAGED ORBITAL QUANT SATELLITE: +180 SCRAP, +2 GPU, +2 FIBER, +2 TECH & +$45K${bonusSig ? ' +1 SIGNAL!' : '!'}`);
    } else if (t.type === 'we-cargo-crate' && t.cr && !t.cr.looted) {
      t.cr.looted = true;
      player.scrap += 85; ms.inv.tech += 2; ms.inv.gpu += 1; ms.inv.fiber += 1;
      RoadmapSystem.netWorth += 20000;
      ms.syncUI(); RoadmapSystem.syncUI(); SoundFX.pickup();
      showToast(`🚢 PICKED UP ${t.cr.label}: +85 SCRAP, +2 TECH, +1 GPU, +1 FIBER & +$20K!`);
    } else if (t.type === 'we-cargo-locked') {
      const lk = this.cargo.locked;
      if (lk.state === 'locked') {
        lk.state = 'hacking'; lk.timer = 12.0; SoundFX.card();
        showToast('🔓 HACKING CARGO SHIP LOCKED CRATE (12s) — Hold the foredeck!');
      } else if (lk.state === 'ready') {
        lk.state = 'looted';
        player.scrap += 260; ms.inv.tech += 4; ms.inv.gpu += 3; ms.inv.fiber += 2;
        ms.inv.signals = (ms.inv.signals || 0) + 1;
        RoadmapSystem.netWorth += 65000;
        ms.syncUI(); RoadmapSystem.syncUI(); SoundFX.card();
        showToast('🏆 CLAIMED CARGO SHIP LOCKED CRATE: +260 SCRAP, +3 GPU, +2 FIBER, +1 SUPPLY SIGNAL & +$65K!');
      }
    }
    this.syncHUD();
  },

  tick(dt, timeSec) {
    const anyActive = this.planes.length > 0 || this.airdrops.some(a => !a.looted) || this.cargo.active || this.heli.active || (this.satellite.active && !this.satellite.looted);
    if (!anyActive && !isModalOpen()) {
      this.autoCooldown -= dt;
      if (this.autoCooldown <= 0) this.triggerNext();
    }

    for (let i = this.flares.length - 1; i >= 0; i--) {
      this.flares[i].ttl -= dt;
      if (this.flares[i].ttl <= 0) this.flares.splice(i, 1);
    }

    for (let i = this.planes.length - 1; i >= 0; i--) {
      const pl = this.planes[i];
      pl.x += 58 * dt;
      if (!pl.dropped && pl.x >= pl.targetX) {
        pl.dropped = true;
        const gy = Math.max(0.18, getFloorHeight(pl.targetX, pl.targetZ, 0.5));
        this.airdrops.push({
          id: 'ad-' + Date.now() + '-' + i,
          x: pl.targetX, y: pl.y - 4, z: pl.targetZ, groundY: gy,
          landed: false, looted: false, ttl: 240,
          label: pl.isSignal ? 'SUPPLY SIGNAL AIRDROP CRATE' : `AIRDROP CRATE (${pl.locName.toUpperCase()})`
        });
        showToast(`🪂 AIRDROP CRATE RELEASED OVER ${pl.locName.toUpperCase()} — Watch the parachute!`);
      }
      if (pl.x > 360) this.planes.splice(i, 1);
    }

    for (let i = this.airdrops.length - 1; i >= 0; i--) {
      const ad = this.airdrops[i];
      if (!ad.landed) {
        ad.y -= 9.5 * dt;
        if (ad.y <= ad.groundY) {
          ad.y = ad.groundY; ad.landed = true;
          if (typeof SoundFX !== 'undefined') SoundFX.land();
          showToast(`📦 ${ad.label} LANDED! Press [E] to pick up 14-slot Rust loot!`);
        }
      } else {
        ad.ttl -= dt;
        if (ad.ttl <= 0 || ad.looted) this.airdrops.splice(i, 1);
      }
    }

    const cg = this.cargo;
    if (cg.active) {
      if (cg.state === 'approaching') {
        const dx = -54.5 - cg.x, dz = 296.0 - cg.z, d = Math.hypot(dx, dz);
        if (d < 1.2) {
          cg.x = -54.5; cg.z = 296.0; cg.yaw = 0.0;
          cg.state = 'docked'; cg.round = 1; cg.roundTimer = 45;
          if (typeof SoundFX !== 'undefined' && SoundFX.shipHorn) SoundFX.shipHorn();
          showToast('🚢 CARGO SHIP DOCKED AT BATTERY PARK PIER! Board via gangplank — Round 1/3 crates live!');
        } else {
          const spd = Math.min(18, d * 0.65 + 6);
          cg.x += (dx / d) * spd * dt;
          cg.z += (dz / d) * spd * dt;
          cg.yaw = Math.atan2(dx, dz) * Math.min(1, d / 35);
        }
      } else if (cg.state === 'docked') {
        if (cg.locked && cg.locked.state === 'hacking') {
          cg.locked.timer -= dt;
          if (cg.locked.timer <= 0) {
            cg.locked.state = 'ready';
            if (typeof SoundFX !== 'undefined') SoundFX.pickup();
            showToast('🟢 CARGO SHIP LOCKED CRATE UNLOCKED — Press [E] on the foredeck to claim!');
          }
        }
        cg.roundTimer -= dt;
        if (cg.roundTimer <= 0) {
          if (cg.round < cg.maxRounds) {
            this.refreshCargoLoot(cg.round + 1);
            cg.roundTimer = 45;
            if (typeof SoundFX !== 'undefined' && SoundFX.shipHorn) SoundFX.shipHorn();
            showToast(`🚢 CARGO SHIP LOOT REFRESH — ROUND ${cg.round}/${cg.maxRounds} CRATES RESPAWNED ON DECK!`);
          } else {
            cg.state = 'departing';
            if (typeof SoundFX !== 'undefined' && SoundFX.shipHorn) SoundFX.shipHorn();
            showToast('🚢 CARGO SHIP SOUNDING HORN & DEPARTING BATTERY PARK HARBOR!');
          }
        }
      } else if (cg.state === 'departing') {
        cg.z += 15 * dt; cg.x += 6 * dt; cg.yaw = 0.38;
        if (cg.z > 440) { cg.active = false; cg.state = 'idle'; }
      }
    }

    const hl = this.heli;
    if (hl.active) {
      hl.timer -= dt;
      if (hl.jammed) {
        hl.x += 48 * dt; hl.y += 6 * dt; hl.yaw = Math.PI * 0.5;
      } else {
        hl.angle += dt * 0.24;
        const nx = Math.cos(hl.angle) * 120 + 10;
        const nz = Math.sin(hl.angle * 1.3) * 115 - 10;
        hl.yaw = Math.atan2(nx - hl.x, nz - hl.z);
        hl.x = nx; hl.z = nz;
        hl.spotX = hl.x + Math.sin(hl.yaw) * 18;
        hl.spotZ = hl.z + Math.cos(hl.yaw) * 18;
        const inCover = this.isPlayerIndoors() || isModalOpen() || camMode !== 'fps';
        const spotDist = Math.hypot(player.x - hl.spotX, player.z - hl.spotZ);
        hl.lockedOnPlayer = !inCover && spotDist < 28;
        if (hl.lockedOnPlayer) {
          if (typeof SurvivalSystem !== 'undefined') SurvivalSystem.applyCombatDamage(5.5 * dt, 'proj', 4.0 * dt);
          else player.hp = Math.max(15, player.hp - 5.0 * dt);
          hl.warnCd -= dt;
          if (hl.warnCd <= 0) {
            hl.warnCd = 2.6;
            if (typeof SoundFX !== 'undefined' && SoundFX.heliWarning) SoundFX.heliWarning();
            showToast('🚁 PATROL HELI LOCK! Duck indoors / B2 Sewers or press [F] EMP to jam!');
          }
        }
      }
      if (hl.timer <= 0) { hl.active = false; hl.lockedOnPlayer = false; }
    }

    const sat = this.satellite;
    if (sat.active) {
      if (sat.falling) {
        const dx = sat.targetX - sat.x, dy = sat.targetY - sat.y, dz = sat.targetZ - sat.z;
        const d = Math.hypot(dx, dy, dz);
        const step = 115 * dt;
        if (d <= step + 0.5) {
          sat.x = sat.targetX; sat.y = sat.targetY; sat.z = sat.targetZ; sat.falling = false;
          if (typeof SoundFX !== 'undefined' && SoundFX.satCrash) SoundFX.satCrash();
          showToast(`💥 SATELLITE IMPACT AT ${sat.name.toUpperCase()} — Press [E] on the smoking wreckage to salvage!`);
        } else {
          sat.x += (dx / d) * step; sat.y += (dy / d) * step; sat.z += (dz / d) * step;
        }
      } else {
        sat.ttl -= dt;
        if (sat.ttl <= 0 || sat.looted) sat.active = false;
      }
    }

    this.syncHUD();
  },

  syncHUD() {
    const panel = document.getElementById('world-event-panel');
    const titleEl = document.getElementById('we-title');
    const timerEl = document.getElementById('we-timer');
    const subEl = document.getElementById('we-sub');
    if (!panel || !titleEl || !timerEl || !subEl) return;
    panel.className = 'panel';
    const activeDrop = this.airdrops.find(a => !a.looted);
    if (this.heli.active) {
      panel.classList.add('ev-heli');
      titleEl.textContent = this.heli.jammed ? '⚡ PATROL HELI JAMMED' : '🚁 PATROL HELI SWEEP';
      timerEl.textContent = `${Math.ceil(this.heli.timer)}s`;
      subEl.textContent = this.heli.lockedOnPlayer
        ? '⚠️ SPOTLIGHT LOCK! Duck indoors/B2 Sewers or press [F] EMP!'
        : (this.isPlayerIndoors() ? '✓ COVERED INDOORS • Safe from Heli spotlight (or [F] EMP)' : 'Scanning Lower Manhattan — take cover indoors or jam w/ [F] EMP!');
    } else if (activeDrop) {
      panel.classList.add('ev-airdrop');
      titleEl.textContent = activeDrop.landed ? '🪂 AIRDROP CRATE LANDED' : '✈️ C-130 AIRDROP DROPPING';
      timerEl.textContent = activeDrop.landed ? `${Math.ceil(activeDrop.ttl)}s` : `${Math.round(activeDrop.y)}m ALT`;
      subEl.textContent = activeDrop.landed
        ? `${activeDrop.label} — Follow purple smoke & press [E] to pick up!`
        : `Descending toward ${activeDrop.label} — Press 📍 Pin to track!`;
    } else if (this.planes.length > 0) {
      panel.classList.add('ev-airdrop');
      titleEl.textContent = '✈️ C-130 CARGO PLANE';
      timerEl.textContent = 'INBOUND';
      subEl.textContent = `Flying over ${this.planes[0].locName} — Parachute release imminent!`;
    } else if (this.cargo.active) {
      panel.classList.add('ev-cargo');
      titleEl.textContent = this.cargo.state === 'docked'
        ? `🚢 CARGO SHIP DOCKED (R${this.cargo.round}/3)`
        : (this.cargo.state === 'approaching' ? '🚢 CARGO SHIP APPROACHING' : '🚢 CARGO SHIP DEPARTING');
      timerEl.textContent = this.cargo.state === 'docked' ? `${Math.ceil(this.cargo.roundTimer)}s` : 'HARBOR';
      subEl.textContent = this.cargo.state === 'docked'
        ? 'Board via Battery Park Pier gangplank — 2 Deck Crates + 12s Locked Crate!'
        : 'Sailing into Battery Park Harbor Pier — Jump to PORT to greet it!';
    } else if (this.satellite.active && !this.satellite.looted) {
      panel.classList.add('ev-sat');
      titleEl.textContent = this.satellite.falling ? '☄️ SATELLITE RE-ENTRY' : '🛰️ SATELLITE CRASH WRECK';
      timerEl.textContent = this.satellite.falling ? 'IMPACT!' : `${Math.ceil(this.satellite.ttl)}s`;
      subEl.textContent = `${this.satellite.name} — Salvage golden wreckage [E] for +2 GPU & +2 Fiber!`;
    } else {
      titleEl.textContent = '🌐 RUST WORLD EVENTS';
      timerEl.textContent = `NEXT ${Math.max(0, Math.ceil(this.autoCooldown))}s`;
      subEl.textContent = 'Press ⚡ Event to launch Airdrop / Cargo Ship / Heli / Satellite, or [X] Signal!';
    }
  }
};
const wePinBtn = document.getElementById('btn-we-pin');
if (wePinBtn) wePinBtn.onclick = () => WorldEventSystem.pinActiveEvent();
const weFlareBtn = document.getElementById('btn-we-flare');
if (weFlareBtn) weFlareBtn.onclick = () => WorldEventSystem.throwSupplySignal();
const weNextBtn = document.getElementById('btn-we-next');
if (weNextBtn) weNextBtn.onclick = () => WorldEventSystem.triggerNext();

// =========================================================================
// 9J. RUST SURVIVAL VITALS, BLEEDING / WOUNDED, ARMOR PRESETS & SCIENTIST DROPS (Step 36!)
// Grounded in Facepunch Rust specs (rust-game-mechanics-foundation.md, rust-clothing-armour.md):
// - Calories (0..500), Hydration (0..250, <25 dehydrated), Radiation (0..100), Comfort (0..100%)
// - Nov 2026 Printed & Polished: Sprinting burns +10% extra food & hydration; Heartbeat SFX when Wounded
// - Water: +30 Hydration, -5 Radiation, +5 HP | Large Medkit: -100 Bleeding + Guaranteed Wounded recovery
// - 4 Wearable Rust/Wall-St Gear Presets ([K]) rendered live on your 3D survivor!
// =========================================================================
const GEAR_PRESETS = [
  {
    id: 'ns5', name: 'NS-5 Positronic Android', short: '🤖 NS-5 ANDROID (100% RAD • 45% PROJ)',
    proj: 0.45, rad: 1.00, cold: 0.75,
    isAndroid: true, isHazmat: false, isMobster: false,
    jacketCol: [0.85, 0.91, 0.97], vestCol: [0.16, 0.18, 0.22], pantCol: [0.82, 0.89, 0.95], accentCol: [0.16, 0.82, 1.00]
  },
  {
    id: 'hazmat', name: 'NS-5 Rad-Sealed Android', short: '🤖 NS-5 RAD-SEALED (100% RAD • 35% PROJ)',
    proj: 0.35, rad: 1.00, cold: 0.65,
    isAndroid: true, isHazmat: false, isMobster: false,
    jacketCol: [0.86, 0.92, 0.98], vestCol: [0.15, 0.18, 0.22], pantCol: [0.83, 0.90, 0.96], accentCol: [0.00, 0.95, 1.00]
  },
  {
    id: 'tactical', name: 'Tactical Survivor', short: '🦺 TACTICAL (20% PROJ • 10% RAD)',
    proj: 0.20, rad: 0.10, cold: 0.34,
    isAndroid: false, isHazmat: false, isMobster: false,
    jacketCol: [0.22, 0.26, 0.20], vestCol: [0.16, 0.20, 0.17], pantCol: [0.16, 0.18, 0.21], accentCol: [0.00, 0.95, 0.76]
  },
  {
    id: 'metal', name: 'Metal Facemask & Plate', short: '🛡️ METAL PLATE (55% PROJ • -16% COLD)',
    proj: 0.55, rad: 0.15, cold: -0.16,
    isAndroid: false, isHazmat: false, isMobster: false,
    jacketCol: [0.24, 0.27, 0.32], vestCol: [0.46, 0.50, 0.56], pantCol: [0.20, 0.22, 0.26], accentCol: [0.38, 0.85, 1.00]
  },
  {
    id: 'suit', name: 'Wall St Executive Suit', short: '👔 EXEC SUIT (+15% HQ YIELD • +35% CMFT)',
    proj: 0.10, rad: 0.05, cold: 0.22,
    isAndroid: false, isHazmat: false, isMobster: true,
    jacketCol: [0.09, 0.13, 0.24], vestCol: [0.09, 0.13, 0.24], pantCol: [0.08, 0.11, 0.20],
    tieCol: [0.82, 0.14, 0.18], fedoraCol: [0.10, 0.12, 0.18], accentCol: [0.96, 0.78, 0.22]
  }
];

const SurvivalSystem = {
  calories: 380,
  hydration: 210,
  radiation: 0,
  bleeding: 0,
  comfort: 0,
  bodyTemp: 20.0,
  lastDamageAt: -99,
  tempWarnCd: 0,
  water: 3,
  medkits: 2,
  gearId: 'ns5',
  wounded: false,
  woundedTimer: 0,
  hbTimer: 0,
  sciLootBags: [],

  load() {
    try {
      const raw = localStorage.getItem('wallst3d_vitals_v1');
      if (!raw) return;
      const d = JSON.parse(raw);
      if (Number.isFinite(d.calories)) this.calories = d.calories;
      if (Number.isFinite(d.hydration)) this.hydration = d.hydration;
      if (Number.isFinite(d.water)) this.water = d.water;
      if (Number.isFinite(d.medkits)) this.medkits = d.medkits;
      if (d.gearId && GEAR_PRESETS.some(g => g.id === d.gearId)) this.gearId = d.gearId;
    } catch (_) {}
  },
  save() {
    try {
      localStorage.setItem('wallst3d_vitals_v1', JSON.stringify({
        calories: Math.round(this.calories), hydration: Math.round(this.hydration),
        water: this.water, medkits: this.medkits, gearId: this.gearId
      }));
    } catch (_) {}
  },
  reset() {
    this.calories = 380; this.hydration = 210; this.radiation = 0; this.bleeding = 0;
    this.comfort = 0; this.bodyTemp = 20.0; this.lastDamageAt = -99; this.water = 3; this.medkits = 2; this.wounded = false;
    this.sciLootBags = [];
    this.save(); this.syncHUD();
  },
  getGear() {
    return GEAR_PRESETS.find(g => g.id === this.gearId) || GEAR_PRESETS[0];
  },
  cycleGear() {
    const idx = GEAR_PRESETS.findIndex(g => g.id === this.gearId);
    const next = GEAR_PRESETS[(idx + 1) % GEAR_PRESETS.length];
    this.gearId = next.id;
    this.save(); this.syncHUD();
    if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    showToast(`🦺 EQUIPPED: ${next.name.toUpperCase()} — ${next.short} (Press [V] to inspect 3D outfit!)`);
  },
  drinkWater() {
    if (this.water <= 0) {
      if (player.scrap >= 10) { player.scrap -= 10; this.water++; }
      else { showToast('💧 No Water Bottles left — loot crates, visit Café Bellini, or carry 10 Scrap!'); return; }
    }
    this.water--;
    this.hydration = Math.min(250, this.hydration + 30);
    this.radiation = Math.max(0, this.radiation - 5);
    player.hp = Math.min(100, player.hp + 5);
    if (typeof SoundFX !== 'undefined' && SoundFX.drink) SoundFX.drink();
    this.save(); this.syncHUD();
    showToast(`💧 DRANK PURE WATER: +30 H2O, -5 RAD, +5 HP (${this.water} bottles left)`);
  },
  useMedkit() {
    if (!this.wounded && this.bleeding <= 0 && player.hp >= 99) {
      showToast('Health already full (100 HP) & zero bleeding.');
      return;
    }
    let usedFree = false;
    if (this.medkits > 0) { this.medkits--; usedFree = true; }
    else if (player.scrap >= 15) { player.scrap -= 15; }
    else { showToast('Need a Medkit or 15 SCRAP (or heal free in Safe Zones / Café Bellini!).'); return; }
    this.bleeding = 0;
    if (this.wounded) {
      this.wounded = false;
      player.hp = Math.max(45, player.hp + 40);
      SoundFX.heal();
      showToast(`💉 LARGE MEDKIT SELF-RECOVERY! Bleeding cleared & stabilized at ${Math.round(player.hp)} HP!`);
    } else {
      player.hp = Math.min(100, player.hp + 45);
      SoundFX.heal();
      showToast(`💉 MEDKIT APPLIED: +45 HP & BLEEDING STOPPED (${usedFree ? `${this.medkits} medkits left` : '-15 SCRAP'})`);
    }
    this.save(); this.syncHUD();
  },
  applyCombatDamage(rawAmt, dmgType = 'proj', addBleed = 0) {
    const g = this.getGear();
    const prot = dmgType === 'rad' ? g.rad : g.proj;
    const dmg = rawAmt * (1.0 - prot);
    if (dmg > 0.05) this.lastDamageAt = performance.now() * 0.001;
    player.hp = Math.max(0, player.hp - dmg);
    if (addBleed > 0) this.bleeding = Math.min(100, this.bleeding + addBleed * (1.0 - prot * 0.5));
    if (player.hp <= 10 && !this.wounded) {
      // Authentic Rust Wounded State! If carrying a Large Medkit in toolbar, auto-triggers guaranteed recovery!
      if (this.medkits > 0) {
        this.medkits--;
        this.bleeding = 0;
        player.hp = 45;
        SoundFX.heal();
        showToast('💉 LARGE MEDKIT AUTO-REVIVE! Saved you from Wounded state (-1 Medkit, +45 HP)!');
      } else {
        this.wounded = true;
        this.woundedTimer = 6.0;
        this.hbTimer = 0;
        showToast('💔 WOUNDED! Heartbeat critical — press [H] Medkit or survive 6s recovery roll!');
      }
    }
  },
  tick(dt, activeMon) {
    if (isModalOpen() || camMode !== 'fps') { this.syncHUD(); return; }
    const nowSec = performance.now() * 0.001;
    const g = this.getGear();
    const sprinting = !!(keys['ShiftLeft'] || keys['ShiftRight']) && Math.hypot(player.vx || 0, player.vz || 0) > 7.5;
    const sprintMult = sprinting ? 1.10 : 1.0; // Authentic Rust Nov 2026 Printed & Polished +10% sprint drain!

    // 1. Authentic Rust Calories & Thirst drain (Thirst drops faster than hunger!)
    this.calories = Math.max(0, this.calories - 0.13 * sprintMult * dt);
    this.hydration = Math.max(0, this.hydration - 0.18 * sprintMult * dt);

    // 2. Comfort & Environmental Body Temperature (°C) wired to Weather, Time-of-Day, Shelter & Gear Cold Rating!
    const inSafe = !!(activeMon && activeMon.safe);
    const inApt = player.x > 4.5 && player.x < 23.5 && player.z > 75.5 && player.z < 96.5 && player.footY >= 12.0;
    const inHQ = player.x > 27.0 && player.x < 53.0 && player.z > 43.0 && player.z < 67.0 && player.footY >= 0 && player.footY < 14.2;
    const inDumboLoft = player.x > 475.0 && player.x < 509.0 && player.z > -217.0 && player.z < -173.0 && player.footY >= 0 && player.footY < 20.0;
    const inShelter = inSafe || inApt || inHQ || inDumboLoft;
    const nearFire = Math.hypot(player.x - (-115), player.z - (-72)) < 16;
    const inSewer = player.footY < -7.2;
    const inSubway = !inSewer && player.footY < -2.4;
    const nearWater = !inShelter && !inSewer && !inSubway && (player.z > 235 || (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar && DriveSystem.activeCar.category === 'water'));

    let targetComfort = inShelter ? 100 : (nearFire ? 65 : 0);
    if (g.id === 'suit') targetComfort = Math.min(100, targetComfort + 35);
    this.comfort += (targetComfort - this.comfort) * Math.min(1, dt * 2.5);

    const tod = typeof activePreset !== 'undefined' ? activePreset : 'overcast';
    const wth = typeof activeWeather !== 'undefined' ? activeWeather : 'clear';
    let targetTemp = tod === 'night' ? -3.0 : (tod === 'sunset' ? 17.5 : 14.0);
    if (wth === 'rain') targetTemp -= 7.0;
    else if (wth === 'snow') targetTemp -= 15.0;
    if (nearWater) targetTemp -= 5.0;
    if (inSubway) targetTemp = 12.5;
    if (inSewer) targetTemp = 8.0;
    if (inShelter) targetTemp = Math.max(21.5, targetTemp + 14.0);
    if (nearFire) targetTemp = Math.max(targetTemp + 18.0, 26.0);
    if (!inShelter && targetTemp < 16.0) {
      targetTemp += (g.cold || 0) * 18.0; // Authentic Rust gear cold stat (Metal Plate -16% chills; Hazmat +50% insulates!)
    }
    targetTemp = Math.max(-18.0, Math.min(36.0, targetTemp));
    this.bodyTemp += (targetTemp - this.bodyTemp) * Math.min(1, dt * 0.9);

    // 3. Authentic Rust Healing Rules: Cal > 100, H2O > 40, Rad < 25%, Temp >= 10°C, No Bleed, >= 10s since last combat damage
    const timeSinceDmg = nowSec - this.lastDamageAt;
    if (this.calories > 100 && this.hydration > 40 && this.radiation < 25 && this.bodyTemp >= 10.0 && this.bleeding <= 0 && !this.wounded && timeSinceDmg >= 10.0) {
      const calBonus = 1.0 + 0.5 * Math.min(1, Math.max(0, (this.calories - 100) / 400));
      const comfMult = 1.0 + 6.0 * (this.comfort / 100); // Full comfort heals ~7x faster!
      player.hp = Math.min(100, player.hp + 0.34 * calBonus * comfMult * dt);
    }

    // Starvation (0 Cal), Dehydration (<25 H2O) & Freezing (<0°C) HP drain
    if (!this.wounded) {
      if (this.calories <= 0) player.hp = Math.max(10, player.hp - 0.45 * dt);
      if (this.hydration < 25) player.hp = Math.max(10, player.hp - 0.65 * dt);
      if (this.bodyTemp < 0.0) {
        const coldDmg = Math.min(1.1, 0.35 + Math.abs(this.bodyTemp) * 0.06);
        player.hp = Math.max(10, player.hp - coldDmg * dt);
        this.tempWarnCd -= dt;
        if (this.tempWarnCd <= 0) {
          this.tempWarnCd = 18.0;
          showToast(`🥶 FREEZING (${this.bodyTemp.toFixed(1)}°C)! Step inside HQ/Café/DUMBO Loft, visit a campfire, or swap gear [K]!`);
        }
      }
    }

    // 4. Monument Radiation (Hazmat Suit provides 100% immunity in standard monuments, matching authentic Rust!)
    const inRadZone = !!(activeMon && activeMon.rad > 0 && showRustProps && player.footY >= -2.5);
    if (inRadZone && g.rad < 0.99) {
      const radGain = activeMon.rad * 2.6 * (1.0 - g.rad);
      this.radiation = Math.min(100, this.radiation + radGain * dt);
    } else {
      this.radiation = Math.max(0, this.radiation - (inSafe ? 16.0 : 6.5) * dt);
    }
    if (this.radiation > 25 && !this.wounded && g.rad < 0.99) {
      player.hp = Math.max(15, player.hp - (this.radiation * 0.036) * dt);
    }

    // 4. Bleeding & Wounded Heartbeat Loop
    if (this.bleeding > 0) {
      player.hp = Math.max(8, player.hp - (0.35 + this.bleeding * 0.025) * dt);
      this.bleeding = Math.max(0, this.bleeding - (inSafe ? 12.0 : 1.8) * dt);
    }
    if (this.wounded) {
      this.hbTimer -= dt;
      if (this.hbTimer <= 0) {
        this.hbTimer = 0.85;
        if (typeof SoundFX !== 'undefined' && SoundFX.heartbeat) SoundFX.heartbeat();
      }
      this.woundedTimer -= dt;
      if (this.woundedTimer <= 0) {
        const maxed = this.calories > 300 && this.hydration > 150;
        this.wounded = false;
        this.bleeding = 0;
        player.hp = maxed ? 42 : 28;
        SoundFX.heal();
        showToast(maxed
          ? '💚 WOUNDED RECOVERY SUCCEEDED (45% MAX-VITAL BONUS!) — Back on your feet at 42 HP!'
          : '💚 STABILIZED FROM WOUNDED — Head to a Safe Zone or Café Bellini to heal!');
      }
    }

    this.syncHUD();
  },
  syncHUD() {
    const g = this.getGear();
    const calBar = document.getElementById('bar-cal'), calVal = document.getElementById('val-cal');
    const hydBar = document.getElementById('bar-hyd'), hydVal = document.getElementById('val-hyd');
    if (calBar) calBar.style.width = `${Math.min(100, this.calories / 5)}%`;
    if (calVal) calVal.textContent = Math.round(this.calories);
    if (hydBar) hydBar.style.width = `${Math.min(100, this.hydration / 2.5)}%`;
    if (hydVal) hydVal.textContent = Math.round(this.hydration);

    const vbGear = document.getElementById('vb-gear');
    if (vbGear) vbGear.textContent = g.short;
    const vbTemp = document.getElementById('vb-temp');
    if (vbTemp) {
      const tVal = Math.round(this.bodyTemp);
      vbTemp.className = 'vbadge temp' + (this.bodyTemp < 0 ? ' freezing' : this.bodyTemp < 10 ? ' cold' : this.bodyTemp >= 24 ? ' warm' : '');
      vbTemp.textContent = this.bodyTemp < 0 ? `🥶 ${tVal}°C FREEZING` : this.bodyTemp < 10 ? `❄️ ${tVal}°C COLD` : `🌡️ ${tVal}°C`;
    }
    const vbComf = document.getElementById('vb-comfort');
    if (vbComf) {
      vbComf.style.display = this.comfort >= 35 ? 'inline-block' : 'none';
      vbComf.textContent = `🔥 COMFORT ${Math.round(this.comfort)}%`;
    }
    const vbBleed = document.getElementById('vb-bleed');
    if (vbBleed) {
      vbBleed.style.display = this.bleeding >= 1 ? 'inline-block' : 'none';
      vbBleed.textContent = `🩸 BLEED ${Math.round(this.bleeding)}`;
    }
    const vbRad = document.getElementById('vb-rad');
    if (vbRad) {
      vbRad.style.display = this.radiation >= 2 ? 'inline-block' : 'none';
      vbRad.textContent = `☢️ RAD ${Math.round(this.radiation)}`;
    }
    const wBtn = document.getElementById('btn-water');
    if (wBtn) setHotkeyText(wBtn, `💧 H2O (${this.water}) [U]`);
    const hBtn = document.getElementById('btn-heal');
    if (hBtn) setHotkeyText(hBtn, `Medkit (${this.medkits}) [H]`);
    const wv = document.getElementById('wounded-vignette');
    if (wv) {
      wv.classList.toggle('show', this.wounded);
      const ws = document.getElementById('wounded-sub');
      if (ws && this.wounded) ws.textContent = `Recovering in ${Math.max(1, Math.ceil(this.woundedTimer))}s — Press [H] Medkit to revive immediately!`;
    }
  }
};
SurvivalSystem.load();
SurvivalSystem.syncHUD();
const waterBtn = document.getElementById('btn-water');
if (waterBtn) waterBtn.onclick = () => SurvivalSystem.drinkWater();
const gearBtn = document.getElementById('btn-gear');
if (gearBtn) gearBtn.onclick = () => SurvivalSystem.cycleGear();

// =========================================================================
// 9K. RUST ELECTRICITY, ROOFTOP POWER (SOLAR/WIND/BATTERIES) & 2026 ISLAND POWERGRID
// Grounded in rust-electricity-logic.md & rust-monuments-loot.md:
// - Solar Panel (20 rW), Wind Turbine (150 rW), Small Generator (40 rW LGF)
// - Small (15 rW / 400 rWm), Medium (50 rW / 9000 rWm), Large Battery (100 rW / 24000 rWm)
// - Auto-Turret (10 rW), HBHF Sensor (1 rW), AI Rack Boost (25 rW) + Free 0 rW Logic Gates!
// - Heavy Fuses -> ConEd Substation + B2 Sewer Powergrid -> Unlocks 2 Elite Loot Rooms!
// =========================================================================
const BATTERY_SPECS = {
  small:  { name: 'Small Rechargeable Battery',  maxOut: 15,  cap: 400 },
  medium: { name: 'Medium Rechargeable Battery', maxOut: 50,  cap: 9000 },
  large:  { name: 'Large Rechargeable Battery',  maxOut: 100, cap: 24000 }
};

const PowerGridSystem = {
  solar: 1,              // 0..4 Large Solar Panels (20 rW each)
  wind: 0,               // 0..2 Rooftop Wind Turbines (150 rW each)
  generatorBuilt: false, // Small Generator (40 rW, LGF fueled)
  generatorOn: false,
  batteryTier: 'small',  // 'small' | 'medium' | 'large'
  batteryCharge: 320,    // Current rWm stored
  turretBuilt: false,    // HQ Auto-Turret (10 rW)
  turretOn: true,
  hbhfBuilt: false,      // HQ Door HBHF Sensor (1 rW, 10m human radius)
  hbhfDetected: 0,
  hbhfAlertCd: 0,
  rackBoostOn: true,     // Smart Switch (0 rW logic) -> AI Rack Boost (25 rW -> +30% HQ Yield!)
  nightBlockerOn: true,  // April 2024 Free 0 rW Logic Gate -> Auto-Backup during Blackout!

  // Live computed telemetry (updated every frame)
  genRW: 20,
  loadRW: 0,
  netRW: 20,
  gridPowered: true,
  turretPowered: false,
  hbhfPowered: false,
  rackPowered: false,
  turretCd: 0,

  // 2026 Rust Heavy-Fuse Island Powergrid
  conedFuses: 0,         // 0..2 Heavy Fuses slotted at ConEd Substation
  sewerFused: false,     // Heavy Fuse slotted at B2 Sewer Wall St Box
  lootedConed: false,
  lootedFulton: false,
  doorSlide: 0,

  load() {
    try {
      const raw = localStorage.getItem('wallst3d_powergrid_v1');
      if (!raw) return;
      const d = JSON.parse(raw);
      if (Number.isFinite(d.solar)) this.solar = Math.max(0, Math.min(4, d.solar));
      if (Number.isFinite(d.wind)) this.wind = Math.max(0, Math.min(2, d.wind));
      this.generatorBuilt = !!d.generatorBuilt;
      this.generatorOn = !!d.generatorOn;
      if (d.batteryTier && BATTERY_SPECS[d.batteryTier]) this.batteryTier = d.batteryTier;
      if (Number.isFinite(d.batteryCharge)) this.batteryCharge = Math.max(0, Math.min(BATTERY_SPECS[this.batteryTier].cap, d.batteryCharge));
      this.turretBuilt = !!d.turretBuilt;
      if (typeof d.turretOn === 'boolean') this.turretOn = d.turretOn;
      this.hbhfBuilt = !!d.hbhfBuilt;
      if (typeof d.rackBoostOn === 'boolean') this.rackBoostOn = d.rackBoostOn;
      if (typeof d.nightBlockerOn === 'boolean') this.nightBlockerOn = d.nightBlockerOn;
      if (Number.isFinite(d.conedFuses)) this.conedFuses = Math.max(0, Math.min(2, d.conedFuses));
      this.sewerFused = !!d.sewerFused;
      this.lootedConed = !!d.lootedConed;
      this.lootedFulton = !!d.lootedFulton;
    } catch (_) {}
  },
  save() {
    try {
      localStorage.setItem('wallst3d_powergrid_v1', JSON.stringify({
        solar: this.solar, wind: this.wind, generatorBuilt: this.generatorBuilt, generatorOn: this.generatorOn,
        batteryTier: this.batteryTier, batteryCharge: Math.round(this.batteryCharge),
        turretBuilt: this.turretBuilt, turretOn: this.turretOn, hbhfBuilt: this.hbhfBuilt,
        rackBoostOn: this.rackBoostOn, nightBlockerOn: this.nightBlockerOn,
        conedFuses: this.conedFuses, sewerFused: this.sewerFused,
        lootedConed: this.lootedConed, lootedFulton: this.lootedFulton
      }));
    } catch (_) {}
  },
  reset() {
    this.solar = 1; this.wind = 0; this.generatorBuilt = false; this.generatorOn = false;
    this.batteryTier = 'small'; this.batteryCharge = 320;
    this.turretBuilt = false; this.turretOn = true; this.hbhfBuilt = false;
    this.rackBoostOn = true; this.nightBlockerOn = true;
    this.conedFuses = 0; this.sewerFused = false;
    this.lootedConed = false; this.lootedFulton = false; this.doorSlide = 0;
    this.save();
  },
  getTotalFuses() { return Math.min(2, this.conedFuses + (this.sewerFused ? 1 : 0)); },
  isIslandOnline() { return this.getTotalFuses() >= 2; },
  getYieldMultiplier() {
    let m = 1.0;
    if (this.rackPowered) m += 0.30;
    if (this.turretPowered) m += 0.15;
    if (this.hbhfPowered) m += 0.05;
    return m;
  },
  tick(dt) {
    const tSec = performance.now() * 0.001;
    const isNight = (typeof activePreset !== 'undefined' && activePreset === 'night');
    const sunMult = isNight ? 0.0 : (typeof activePreset !== 'undefined' && activePreset === 'sunset' ? 0.65 : 1.0);
    const solarRW = Math.round(this.solar * 20 * sunMult);
    const windMult = 0.80 + 0.20 * (0.5 + 0.5 * Math.sin(tSec * 0.32));
    const windRW = Math.round(this.wind * 150 * windMult);

    // Zero-Power April 2024 Day/Night Blocker auto-engages LGF Generator during Blackout if built!
    const genWant = this.generatorBuilt && (this.generatorOn || (this.nightBlockerOn && isNight && windRW < 25));
    let genFuelRW = 0;
    if (genWant && MonumentSystem.inv.lgf > 0) {
      genFuelRW = 40;
      if (!isModalOpen()) {
        this._lgfAcc = (this._lgfAcc || 0) + 0.15 * dt;
        if (this._lgfAcc >= 1.0) {
          const burn = Math.floor(this._lgfAcc);
          this._lgfAcc -= burn;
          MonumentSystem.inv.lgf = Math.max(0, (MonumentSystem.inv.lgf || 0) - burn);
          MonumentSystem.syncUI();
        }
      }
    }
    this.genRW = solarRW + windRW + genFuelRW;

    // Active Electrical Loads (April 2024: Logic Gates & Switches = 0 rW!)
    const wantLoad = (this.turretBuilt && this.turretOn ? 10 : 0) + (this.hbhfBuilt ? 1 : 0) + (this.rackBoostOn ? 25 : 0);
    this.loadRW = wantLoad;
    const bat = BATTERY_SPECS[this.batteryTier] || BATTERY_SPECS.small;
    this.netRW = this.genRW - wantLoad;

    // Battery Charge / Discharge in rWm (Rust Watt Minutes, scaled cleanly for real-time play!)
    if (this.netRW >= 0) {
      this.batteryCharge = Math.min(bat.cap, this.batteryCharge + this.netRW * dt * 1.2);
      this.gridPowered = true;
    } else {
      const deficit = -this.netRW;
      if (this.batteryCharge > 2 && deficit <= bat.maxOut) {
        this.batteryCharge = Math.max(0, this.batteryCharge - deficit * dt * 0.6);
        this.gridPowered = true;
      } else {
        this.gridPowered = (this.genRW >= wantLoad);
      }
    }

    this.turretPowered = this.gridPowered && this.turretBuilt && this.turretOn;
    this.hbhfPowered   = this.gridPowered && this.hbhfBuilt;
    this.rackPowered   = this.gridPowered && this.rackBoostOn;

    // Powered HQ Auto-Turret (10 rW) automatically defends QuantInvests HQ against nearby Hazmat Scientists!
    if (this.turretCd > 0) this.turretCd = Math.max(0, this.turretCd - dt);
    if (this.turretPowered && this.turretCd <= 0 && typeof NPCSystem !== 'undefined') {
      for (const s of NPCSystem.scientists) {
        if (!s.alive) continue;
        if (Math.hypot(s.x - 34.0, s.z - 41.4) < 34.0 && Math.abs(s.y - 0.24) < 4.5) {
          s.alive = false;
          this.turretCd = 4.0;
          player.scrap += 35;
          if (typeof SoundFX !== 'undefined') SoundFX.emp();
          NPCSystem.syncHUD();
          showToast(`🔫 HQ AUTO-TURRET (10 rW) NEUTRALIZED ${s.name.toUpperCase()}! (+35 SCRAP)`);
          break;
        }
      }
    }

    // Powered HBHF Sensor (1 rW, 10m radius above HQ entrance X=40, Z=42.6)
    if (this.hbhfAlertCd > 0) this.hbhfAlertCd = Math.max(0, this.hbhfAlertCd - dt);
    if (this.hbhfPowered && camMode === 'fps') {
      const near = Math.hypot(player.x - 40.0, player.z - 42.6) < 10.0 && Math.abs(player.footY - 0.4) < 3.5;
      const prev = this.hbhfDetected;
      this.hbhfDetected = near ? 1 : 0;
      if (near && !prev && this.hbhfAlertCd <= 0) {
        this.hbhfAlertCd = 18.0;
        if (typeof SoundFX !== 'undefined') SoundFX.pickup();
        showToast('📡 HQ HBHF SENSOR (1 rW): Authorized Founder detected (10m radius) — Security Shield Active!');
      }
    } else {
      this.hbhfDetected = 0;
    }

    // Smoothly slide open 2026 Powergrid Loot Room Doors once 2/2 Heavy Fuses are online!
    const targetSlide = this.isIslandOnline() ? 1.0 : 0.0;
    this.doorSlide += (targetSlide - this.doorSlide) * Math.min(1, dt * 3.5);
  },
  getInteractable(px, py, pz) {
    const hf = MonumentSystem.inv.heavyFuses || 0;
    // 0. Inside QuantInvests HQ 1F: Rechargeable Battery Bank & LGF Backup Generator (X=28.9, Z=56.0 / 53.8)
    if (Math.hypot(px - 28.9, pz - 55.6) < 3.8 && Math.abs(py - 0.50) < 2.0) {
      const bat = BATTERY_SPECS[this.batteryTier] || { name: 'Battery Bank', cap: 400 };
      const pct = Math.round(((this.batteryCharge || 0) / Math.max(1, bat.cap)) * 100);
      return { type: 'pg-hq-battery', label: `MANAGE HQ ${bat.name.toUpperCase()} & ELECTRICITY GRID (${pct}% • ${this.genRW} rW)` };
    }
    // 1. ConEd Substation Heavy-Fuse Breaker Console (X=73.5, Z=14.5, Y=0.24)
    if (Math.hypot(px - 73.5, pz - 14.5) < 3.6 && Math.abs(py - 0.24) < 2.2) {
      if (this.isIslandOnline()) return { type: 'pg-coned-box', label: 'CONED POWERGRID ONLINE (2/2 HEAVY FUSES — LOOT ROOMS OPEN!)' };
      return {
        type: 'pg-coned-box',
        label: hf > 0
          ? `INSERT HEAVY FUSE INTO CONED POWERGRID (${this.getTotalFuses()}/2 → UNLOCK LOOT ROOMS)`
          : `CONED POWERGRID (${this.getTotalFuses()}/2) — NEED HEAVY FUSE (YARD / B2 SEWER / HQ [B])`
      };
    }
    // 2. B2 Sewer Wall St Cross-Trunk Powergrid Box (X=40.0, Y=-10.0, Z=31.0)
    if (Math.hypot(px - 40.0, pz - 31.0) < 3.6 && py < -7.0) {
      if (this.sewerFused || this.isIslandOnline()) return { type: 'pg-sewer-box', label: 'B2 SEWER POWERGRID RELAY — ONLINE ✓' };
      return {
        type: 'pg-sewer-box',
        label: hf > 0
          ? `INSERT HEAVY FUSE INTO B2 SEWER POWERGRID (${this.getTotalFuses()}/2)`
          : 'B2 SEWER POWERGRID BOX — NEED HEAVY FUSE (LOOK BESIDE BOX OR BUY IN HQ [B])'
      };
    }
    // 3. ConEd High-Voltage Loot Room Elite Crate (X=83.8, Z=2.0, Y=0.24)
    if (this.isIslandOnline() && !this.lootedConed && Math.hypot(px - 83.8, pz - 2.0) < 3.8 && Math.abs(py - 0.24) < 2.2) {
      return { type: 'pg-coned-crate', label: 'LOOT CONED HIGH-VOLTAGE POWERGRID ELITE CRATE' };
    }
    // 4. Fulton Oculus North Powergrid Vault Crate (X=-20.0, Z=-188.0, Y=0.22)
    if (this.isIslandOnline() && !this.lootedFulton && Math.hypot(px - (-20.0), pz - (-188.0)) < 3.8 && Math.abs(py - 0.22) < 2.4) {
      return { type: 'pg-fulton-crate', label: 'LOOT FULTON OCULUS POWERGRID TELECOM CRATE' };
    }
    return null;
  },
  interact(t) {
    const ms = MonumentSystem;
    if (t.type === 'pg-hq-battery') {
      if (typeof QuantHQSystem !== 'undefined') {
        QuantHQSystem.tab = 'power';
        QuantHQSystem.openModal();
      }
      return;
    }
    if (t.type === 'pg-coned-box') {
      if (this.isIslandOnline()) { showToast('⚡ LOWER MANHATTAN ISLAND POWERGRID ALREADY ONLINE — Loot ConEd & Fulton Powergrid Rooms!'); return; }
      if ((ms.inv.heavyFuses || 0) <= 0) { showToast('Need a HEAVY FUSE! Grab the glowing amber Heavy Fuse right in this yard, B2 Sewer, or QI HQ [B]!'); return; }
      ms.inv.heavyFuses--;
      this.conedFuses = Math.min(2, this.conedFuses + 1);
      ms.syncUI(); this.save();
      if (typeof SoundFX !== 'undefined') SoundFX.power();
      if (this.isIslandOnline()) {
        showToast('⚡ ISLAND POWERGRID 2/2 ONLINE! ConEd Substation & Fulton Oculus Powergrid Loot Rooms UNLOCKED!');
        if (typeof CompanionSystem !== 'undefined') CompanionSystem.announce('PUZZLE', '2026 Manhattan Island Powergrid Energized (2/2 Heavy Fuses)! High-Voltage Loot Rooms unlocked at ConEd Substation & Fulton Oculus!', 'cyan', false, 'high');
      } else {
        showToast('⚡ HEAVY FUSE SLOTTED (1/2) — Insert 1 more Heavy Fuse here or at B2 Wall St Sewer Box to unlock Powergrid Loot Rooms!');
      }
    } else if (t.type === 'pg-sewer-box') {
      if (this.sewerFused || this.isIslandOnline()) { showToast('⚡ B2 Sewer Powergrid Relay already energized!'); return; }
      if ((ms.inv.heavyFuses || 0) <= 0) { showToast('Need a HEAVY FUSE! Pick up the glowing Heavy Fuse right behind you on the B2 Wall St Trunk!'); return; }
      ms.inv.heavyFuses--;
      this.sewerFused = true;
      ms.syncUI(); this.save();
      if (typeof SoundFX !== 'undefined') SoundFX.power();
      if (this.isIslandOnline()) {
        showToast('⚡ ISLAND POWERGRID 2/2 ONLINE! ConEd Substation & Fulton Oculus Powergrid Loot Rooms UNLOCKED!');
      } else {
        showToast('⚡ B2 SEWER POWERGRID FUSED (1/2) — Slot 1 more Heavy Fuse at ConEd Substation (Wall St East)!');
      }
    } else if (t.type === 'pg-coned-crate' && !this.lootedConed) {
      this.lootedConed = true;
      player.scrap += 220; ms.inv.gpu += 2; ms.inv.fiber += 2; ms.inv.lgf = (ms.inv.lgf || 0) + 80; ms.inv.signals = (ms.inv.signals || 0) + 1;
      RoadmapSystem.netWorth += 55000;
      ms.syncUI(); RoadmapSystem.syncUI(); this.save();
      if (typeof SoundFX !== 'undefined') SoundFX.card();
      showToast('⚡ CONED POWERGRID ELITE CRATE: +220 SCRAP, +2 GPU, +2 FIBER, +80 LGF, +1 SIGNAL & +$55K AUM!');
    } else if (t.type === 'pg-fulton-crate' && !this.lootedFulton) {
      this.lootedFulton = true;
      player.scrap += 200; ms.inv.fiber += 3; ms.inv.gpu += 2; ms.inv.heavyFuses = (ms.inv.heavyFuses || 0) + 1;
      RoadmapSystem.netWorth += 50000;
      ms.syncUI(); RoadmapSystem.syncUI(); this.save();
      if (typeof SoundFX !== 'undefined') SoundFX.card();
      showToast('⚡ FULTON POWERGRID VAULT CRATE: +200 SCRAP, +3 FIBER, +2 GPU, +1 HEAVY FUSE & +$50K AUM!');
    }
  },
  buyAction(act) {
    const inv = MonumentSystem.inv;
    const spend = (scrap, tech = 0) => {
      if (player.scrap < scrap || inv.tech < tech) { showToast(`Need ${scrap} Scrap${tech ? ` + ${tech} Tech` : ''}!`); return false; }
      player.scrap -= scrap; inv.tech -= tech; return true;
    };
    if (act === 'solar') {
      if (this.solar >= 4) return;
      if (!spend(35, 0)) return;
      this.solar++; showToast(`☀️ Mounted Large Solar Panel #${this.solar} (+20 rW) on QuantInvests HQ roof!`);
    } else if (act === 'wind') {
      if (this.wind >= 2) return;
      if (!spend(110, 1)) return;
      this.wind++; showToast(`🌬️ Erected Rooftop Wind Turbine #${this.wind} (+150 rW) on QuantInvests HQ!`);
    } else if (act === 'gen') {
      if (this.generatorBuilt) { this.generatorOn = !this.generatorOn; showToast(this.generatorOn ? '⛽ Small LGF Generator (40 rW): ON' : '⛽ Small LGF Generator: STANDBY'); }
      else { if (!spend(60, 0)) return; this.generatorBuilt = true; this.generatorOn = true; showToast('⛽ Installed Small LGF Generator (+40 rW) inside HQ!'); }
    } else if (act === 'bat_med') {
      if (this.batteryTier !== 'small') return;
      if (!spend(55, 1)) return;
      this.batteryTier = 'medium'; this.batteryCharge = 7200; showToast('🔋 Upgraded to Medium Battery (50 rW / 9,000 rWm)!');
    } else if (act === 'bat_large') {
      if (this.batteryTier === 'large') return;
      if (!spend(110, 2)) return;
      this.batteryTier = 'large'; this.batteryCharge = 20000; showToast('🔋 Upgraded to Large Battery (100 rW / 24,000 rWm)!');
    } else if (act === 'turret') {
      if (this.turretBuilt) { this.turretOn = !this.turretOn; showToast(this.turretOn ? '🔫 HQ Auto-Turret (10 rW): ARMED' : '🔫 HQ Auto-Turret: STANDBY'); }
      else { if (!spend(75, 1)) return; this.turretBuilt = true; this.turretOn = true; showToast('🔫 Deployed HQ Auto-Turret (10 rW) outside Wall St entrance!'); }
    } else if (act === 'hbhf') {
      if (this.hbhfBuilt) return;
      if (!spend(30, 0)) return;
      this.hbhfBuilt = true; showToast('📡 Mounted HBHF Sensor (1 rW, 10m radius) above HQ entrance!');
    } else if (act === 'rack_sw') {
      this.rackBoostOn = !this.rackBoostOn;
      showToast(this.rackBoostOn ? '⚡ AI Rack Power Smart-Switch (0 rW logic): ON (+30% HQ Yield)' : '⚡ AI Rack Power Smart-Switch: OFF');
    } else if (act === 'blocker_sw') {
      this.nightBlockerOn = !this.nightBlockerOn;
      showToast(this.nightBlockerOn ? '🌙 Day/Night Blocker Logic Gate (0 rW): AUTO-BACKUP ON' : '🌙 Day/Night Blocker Logic Gate: OFF');
    } else if (act === 'pin_coned') {
      if (typeof MissionSystem !== 'undefined') MissionSystem.setCustomDestination(73.5, 0.24, 14.5, 'CONED POWERGRID SUBSTATION', '#00f2fe');
      toggleHQModal(false); return;
    }
    if (typeof SoundFX !== 'undefined') SoundFX.power();
    MonumentSystem.syncUI(); this.save(); QuantHQSystem.renderModal();
  },
  renderTab(body) {
    const bat = BATTERY_SPECS[this.batteryTier];
    const batPct = Math.round((this.batteryCharge / bat.cap) * 100);
    const yPct = Math.round((this.getYieldMultiplier() - 1) * 100);
    const hf = MonumentSystem.inv.heavyFuses || 0;
    const isOnline = this.isIslandOnline();
    body.innerHTML = `
      <div class="hw-telem-bar">
        <div class="hw-kpi"><div class="hw-kpi-lbl">GENERATION</div><div class="hw-kpi-val" style="color:#00e676;">${this.genRW} rW</div></div>
        <div class="hw-kpi"><div class="hw-kpi-lbl">ACTIVE LOAD</div><div class="hw-kpi-val" style="color:${this.gridPowered?'#00f2fe':'#ff4d5a'};">${this.loadRW} rW (${this.netRW>=0?'+':''}${this.netRW})</div></div>
        <div class="hw-kpi"><div class="hw-kpi-lbl">${bat.name.split(' ')[0].toUpperCase()} BATTERY</div><div class="hw-kpi-val" style="color:#facc15;">${batPct}% • ${Math.round(this.batteryCharge)}/${bat.cap} rWm</div></div>
        <div class="hw-kpi"><div class="hw-kpi-lbl">ISLAND POWERGRID</div><div class="hw-kpi-val" style="color:${isOnline?'#00e676':'#38bdf8'};">${this.getTotalFuses()}/2 HEAVY FUSES</div></div>
      </div>
      <div style="font-size:10.5px; color:#cbd5e1; margin-bottom:9px; padding:7px 9px; background:rgba(0,242,254,0.08); border:1px solid rgba(0,242,254,0.28); border-radius:4px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span>⚡ <b>HQ Clean Power Bonus:</b> <b style="color:#00e676;">+${yPct}% HQ Yield</b> • <b>April 2024 Rust Rule:</b> Logic Gates &amp; Switches consume <b>0 rW</b>! • Heavy Fuses Held: <b style="color:#fde047;">${hf}</b></span>
        <button class="qi-btn pg-act" data-act="pin_coned" style="padding:4px 8px;">📍 Pin ConEd Substation</button>
      </div>
      <div class="qi-grid">
        <div class="qi-item ${this.solar>=4?'built':''}">
          <div><b style="color:#fde047;">☀️ Large Solar Panel (${this.solar}/4)</b>
            <div style="font-size:10.5px;color:#9eb0c2;margin-top:3px;">Produces <b>20 rW</b> each (scales with sun: 100% Overcast, 65% Sunset, 0% Blackout). Physically mounts on HQ roof!</div>
          </div>
          <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:10px;color:#ffd875;font-family:monospace;">35 Scrap</span>
            ${this.solar>=4?'<span style="color:#00e676;font-size:10px;font-weight:900;">MAX (80 rW)</span>':'<button class="qi-btn pg-act" data-act="solar">+ Add Solar</button>'}
          </div>
        </div>
        <div class="qi-item ${this.wind>=2?'built':''}">
          <div><b style="color:#38bdf8;">🌬️ Rooftop Wind Turbine (${this.wind}/2)</b>
            <div style="font-size:10.5px;color:#9eb0c2;margin-top:3px;">Produces up to <b>150 rW</b> day &amp; night from Manhattan high-altitude gusts! Spinning 3-blade turbine on HQ roof.</div>
          </div>
          <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:10px;color:#ffd875;font-family:monospace;">110 Scrap • 1 Tech</span>
            ${this.wind>=2?'<span style="color:#00e676;font-size:10px;font-weight:900;">MAX (300 rW)</span>':'<button class="qi-btn pg-act" data-act="wind">+ Build Turbine</button>'}
          </div>
        </div>
        <div class="qi-item ${this.generatorBuilt?'built':''}">
          <div><b style="color:#fb923c;">⛽ Small LGF Generator (40 rW)</b>
            <div style="font-size:10.5px;color:#9eb0c2;margin-top:3px;">Emergency Low-Grade Fuel generator (<b>40 rW</b>). Auto-starts during Blackout when Day/Night Blocker is ON!</div>
          </div>
          <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:10px;color:#ffd875;font-family:monospace;">${this.generatorBuilt ? (this.generatorOn ? 'RUNNING (40 rW)' : 'STANDBY') : '60 Scrap'}</span>
            <button class="qi-btn pg-act" data-act="gen">${this.generatorBuilt ? (this.generatorOn ? 'Switch OFF' : 'Force Start') : 'Install'}</button>
          </div>
        </div>
        <div class="qi-item ${this.batteryTier==='large'?'built':''}">
          <div><b style="color:#a3e635;">🔋 ${bat.name}</b>
            <div style="font-size:10.5px;color:#9eb0c2;margin-top:3px;">Max Output: <b>${bat.maxOut} rW</b> • Capacity: <b>${bat.cap.toLocaleString()} rWm</b>. Keeps HQ Auto-Turret &amp; AI Racks online across Blackout nights!</div>
          </div>
          <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:5px;">
            <span style="font-size:10px;color:#ffd875;font-family:monospace;">${this.batteryTier==='small'?'55 Scrap + 1 Tech':(this.batteryTier==='medium'?'110 Scrap + 2 Tech':'MAX TIER')}</span>
            ${this.batteryTier==='small'?'<button class="qi-btn pg-act" data-act="bat_med">Upgrade Med (50 rW)</button>':(this.batteryTier==='medium'?'<button class="qi-btn pg-act" data-act="bat_large">Upgrade Large (100 rW)</button>':'<span style="color:#00e676;font-size:10px;font-weight:900;">24,000 rWm</span>')}
          </div>
        </div>
        <div class="qi-item ${this.turretBuilt?'built':''}">
          <div><b style="color:#00e676;">🔫 HQ Auto-Turret (10 rW)</b>
            <div style="font-size:10.5px;color:#9eb0c2;margin-top:3px;">Mounts outside HQ entrance! Auto-neutralizes hostile Hazmat Scientists within 34m &amp; adds <b>+15% HQ Yield</b> when powered.</div>
          </div>
          <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:10px;color:${this.turretPowered?'#00e676':'#ffd875'};font-family:monospace;">${this.turretBuilt?(this.turretPowered?'● ONLINE (10 rW)':'○ UNPOWERED/OFF'):'75 Scrap • 1 Tech'}</span>
            <button class="qi-btn pg-act" data-act="turret">${this.turretBuilt?(this.turretOn?'Turn OFF':'Arm Turret'):'Deploy'}</button>
          </div>
        </div>
        <div class="qi-item ${this.hbhfBuilt?'built':''}">
          <div><b style="color:#c084fc;">📡 HBHF Sensor (1 rW) &amp; 0 rW Logic</b>
            <div style="font-size:10.5px;color:#9eb0c2;margin-top:3px;">10m doorway human detector (<b>+5% Yield</b>) + free <b>0 rW Smart Switches</b> for AI Rack Power (+30% Yield) &amp; Blackout Auto-Backup!</div>
          </div>
          <div style="margin-top:8px;display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end;">
            ${this.hbhfBuilt ? '<span style="color:#00e676;font-size:10px;font-weight:900;margin-right:auto;">HBHF ✓</span>' : '<button class="qi-btn pg-act" data-act="hbhf">Mount HBHF (30s)</button>'}
            <button class="qi-btn pg-act" data-act="rack_sw">AI Racks 25rW: ${this.rackBoostOn?'ON':'OFF'}</button>
            <button class="qi-btn pg-act" data-act="blocker_sw">Night Blocker 0rW: ${this.nightBlockerOn?'ON':'OFF'}</button>
          </div>
        </div>
      </div>
    `;
    body.querySelectorAll('.pg-act').forEach(b => b.onclick = () => this.buyAction(b.dataset.act));
  }
};
PowerGridSystem.load();

// =========================================================================
// 9L. WATERFRONT FISHING MINI-GAME (Step 39 — rust-fishing.md)
// - Handmade Fishing Rod [Y], Bait (Worms/Grubs), Cast -> Bite -> Tension Reel
// - 8 Authentic Rust Fish Species + Gutting Stomach Loot + Eat/Sell at Harbor
// - Spring Clean (April 2026) Overfishing Zone Rule (4 catches -> junk only!)
// =========================================================================
const FISH_SPECIES = [
  { id: 'anchovy',  name: 'Anchovy',       scrap: 15, cal: 55,  hyd: 12, tier: 1, fight: 0.72, gut: { lgf: 10 }, rare: false },
  { id: 'herring',  name: 'Herring',       scrap: 18, cal: 65,  hyd: 15, tier: 1, fight: 0.78, gut: { lgf: 12 }, rare: false },
  { id: 'sardine',  name: 'Sardines',      scrap: 22, cal: 75,  hyd: 15, tier: 1, fight: 0.80, gut: { lgf: 15 }, rare: false },
  { id: 'perch',    name: 'Yellow Perch',  scrap: 30, cal: 95,  hyd: 20, tier: 2, fight: 0.92, gut: { scrap: 20, lgf: 15 }, rare: false },
  { id: 'trout',    name: 'Small Trout',   scrap: 34, cal: 105, hyd: 22, tier: 2, fight: 0.96, gut: { scrap: 25, water: 1 }, rare: false },
  { id: 'catfish',  name: 'Hudson Catfish',scrap: 55, cal: 140, hyd: 25, tier: 3, fight: 1.15, gut: { tech: 1, lgf: 25 }, rare: true },
  { id: 'salmon',   name: 'Atlantic Salmon',scrap:65, cal: 155, hyd: 28, tier: 3, fight: 1.22, gut: { tech: 1, scrap: 35 }, rare: true },
  { id: 'roughy',   name: 'Orange Roughy', scrap: 95, cal: 180, hyd: 30, tier: 4, fight: 1.38, gut: { gpu: 1, lgf: 35 }, rare: true },
  { id: 'shark',    name: 'Small Shark',   scrap: 125,cal: 210, hyd: 32, tier: 4, fight: 1.50, gut: { gpu: 1, hfuse: 1 }, rare: true }
];

const FishingSystem = {
  open: false,
  state: 'idle', // 'idle' | 'waiting' | 'reeling'
  bait: 10,
  bag: [],       // Caught fish array
  waitTimer: 0,
  progress: 0,   // 0..100
  tension: 0,    // 0..100
  fishDir: 1,    // -1 left, +1 right
  dirTimer: 0,
  curFish: null,
  bobber: null,  // { x, y, z }
  reelBtnHeld: false,
  overfish: {},  // zoneKey -> { count, resetAt }

  load() {
    try {
      const raw = localStorage.getItem('wallst3d_fishing_v1');
      if (!raw) return;
      const d = JSON.parse(raw);
      if (Number.isFinite(d.bait)) this.bait = Math.max(0, d.bait);
      if (Array.isArray(d.bag)) this.bag = d.bag.slice(0, 24);
    } catch (_) {}
  },
  save() {
    try { localStorage.setItem('wallst3d_fishing_v1', JSON.stringify({ bait: this.bait, bag: this.bag })); } catch (_) {}
  },
  reset() {
    this.open = false; this.state = 'idle'; this.bait = 10; this.bag = [];
    this.progress = 0; this.tension = 0; this.curFish = null; this.bobber = null; this.overfish = {};
    this.save(); this.syncHUD();
  },
  isNearWater() {
    if (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar && DriveSystem.activeCar.category === 'water') return true;
    if (player.footY < -1.0) return false;
    // Battery Park Pier, Battery Promenade, or any of the 15 Hudson/East River finger piers / seawall!
    if (player.z > 246 || Math.abs(player.x) > 218) return true;
    if (typeof WATERFRONT_PIERS !== 'undefined') {
      for (const p of WATERFRONT_PIERS) {
        if (Math.hypot(player.x - p.x, player.z - p.z) < 42) return true;
      }
    }
    return false;
  },
  getZoneKey() {
    return `${Math.floor(player.x / 60)},${Math.floor(player.z / 60)}`;
  },
  isZoneOverfished() {
    const z = this.overfish[this.getZoneKey()];
    if (!z) return false;
    if (performance.now() > z.resetAt) { delete this.overfish[this.getZoneKey()]; return false; }
    return z.count >= 4;
  },
  toggle(force) {
    const want = typeof force === 'boolean' ? force : !this.open;
    if (want && !this.isNearWater()) {
      showToast('🎣 Walk to Battery Park Pier, any Hudson/East River Finger Pier, or board the RHIB Speedboat to fish! (Tip: Click "Battery Pier, RHIB Boat & Ship")');
      return;
    }
    this.open = want;
    if (!want) { this.state = 'idle'; this.bobber = null; this.curFish = null; this.reelBtnHeld = false; }
    this.syncHUD();
    if (want) showToast('🎣 EQUIPPED HANDMADE FISHING ROD — Click Cast / press [Space] to cast into NY Harbor!');
  },
  cast() {
    if (!this.open) { this.toggle(true); if (!this.open) return; }
    if (this.state === 'reeling') { this.progress = Math.min(100, this.progress + 12); this.tension = Math.min(96, this.tension + 14); return; }
    if (this.state === 'waiting') { showToast('🎣 Line already in water — wait for a bite!'); return; }
    if (this.bait <= 0) {
      if (player.scrap >= 10) { player.scrap -= 10; this.bait += 6; showToast('🪱 Bought +6 Bait Worms for 10 Scrap!'); }
      else { showToast('🪱 Out of Bait Worms! Need 10 Scrap for +6 Worms.'); return; }
    }
    this.bait--;
    this.state = 'waiting';
    this.waitTimer = 1.5 + Math.random() * 1.7;
    this.progress = 0; this.tension = 0;
    const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
    this.bobber = { x: player.x + fx * 9.5, y: -0.25, z: player.z + fz * 9.5 };
    if (typeof SoundFX !== 'undefined' && SoundFX.castSplash) SoundFX.castSplash();
    this.save(); this.syncHUD();
  },
  tick(dt) {
    if (!this.open) return;
    if (!this.isNearWater()) { this.toggle(false); return; }
    if (this.state === 'waiting') {
      this.waitTimer -= dt;
      if (this.waitTimer <= 0) {
        if (this.isZoneOverfished()) {
          // Spring Clean (April 2026) Overfishing Rule: overfished zone returns only junk!
          this.state = 'idle'; this.bobber = null;
          player.scrap += 5;
          if (typeof SoundFX !== 'undefined') SoundFX.land();
          showToast('🥾 OVERFISHED ZONE (April 2026 Rule)! Pulled up a Waterlogged Wall St Boot (+5 Scrap) — rotate to another pier or sail the RHIB!');
          this.syncHUD();
          return;
        }
        const deepWater = (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar && DriveSystem.activeCar.category === 'water') || player.z > 310;
        const pool = deepWater ? FISH_SPECIES.filter(f => f.tier >= 2) : FISH_SPECIES.filter(f => f.tier <= 3);
        this.curFish = pool[Math.floor(Math.random() * pool.length)];
        this.state = 'reeling';
        this.progress = 18; this.tension = 22;
        this.fishDir = Math.random() < 0.5 ? -1 : 1;
        this.dirTimer = 1.4;
        if (typeof SoundFX !== 'undefined' && SoundFX.fishBite) SoundFX.fishBite();
        showToast(`🐟 BITE! ${this.curFish.name.toUpperCase()} ON THE LINE — Hold [Space]/[S] or REEL & tap [A]/[D] to tire it!`);
      }
      this.syncHUD();
    } else if (this.state === 'reeling' && this.curFish) {
      this.dirTimer -= dt;
      if (this.dirTimer <= 0) {
        this.fishDir = -this.fishDir;
        this.dirTimer = 1.1 + Math.random() * 1.1;
      }
      const reeling = this.reelBtnHeld || !!keys['Space'] || !!keys['KeyS'];
      const pullLeft = !!keys['KeyA'] || !!keys['ArrowLeft'];
      const pullRight = !!keys['KeyD'] || !!keys['ArrowRight'];
      const counterPull = (this.fishDir < 0 && pullRight) || (this.fishDir > 0 && pullLeft);
      const fight = this.curFish.fight || 1.0;

      if (reeling) {
        this.progress += (counterPull ? 36 : 24) / fight * dt;
        this.tension += (counterPull ? 16 : 34) * fight * dt;
      } else {
        this.progress = Math.max(0, this.progress - 7 * fight * dt);
        this.tension = Math.max(0, this.tension - (counterPull ? 44 : 32) * dt);
      }

      if (this.tension >= 100) {
        this.state = 'idle'; this.curFish = null; this.bobber = null; this.reelBtnHeld = false;
        if (typeof SoundFX !== 'undefined') SoundFX.marketCrash();
        showToast('💥 LINE SNAPPED! Too much tension — pause reeling when the bar turns red!');
      } else if (this.progress >= 100) {
        const caught = this.curFish;
        this.bag.push({ ...caught });
        const zk = this.getZoneKey();
        if (!this.overfish[zk] || performance.now() > this.overfish[zk].resetAt) {
          this.overfish[zk] = { count: 1, resetAt: performance.now() + 90000 };
        } else {
          this.overfish[zk].count++;
        }
        this.state = 'idle'; this.curFish = null; this.bobber = null; this.reelBtnHeld = false;
        if (typeof SoundFX !== 'undefined') SoundFX.pickup();
        showToast(`🐟 CAUGHT ${caught.name.toUpperCase()}! Eat (+${caught.cal} CAL), Gut (+Loot), or Sell (+${caught.scrap} Scrap)!`);
        this.save();
      }
      this.syncHUD();
    }
  },
  eatCatch() {
    if (!this.bag.length) { showToast('Catch a fish first!'); return; }
    const f = this.bag.pop();
    if (typeof SurvivalSystem !== 'undefined') {
      SurvivalSystem.calories = Math.min(500, SurvivalSystem.calories + f.cal);
      SurvivalSystem.hydration = Math.min(250, SurvivalSystem.hydration + f.hyd);
      player.hp = Math.min(100, player.hp + 15);
      SurvivalSystem.syncHUD();
    }
    if (typeof SoundFX !== 'undefined') SoundFX.heal();
    this.save(); this.syncHUD();
    showToast(`🍽️ ATE FRESH ${f.name.toUpperCase()}: +${f.cal} CAL, +${f.hyd} H2O, +15 HP!`);
  },
  gutCatch() {
    if (!this.bag.length) { showToast('Catch a fish first!'); return; }
    const f = this.bag.pop();
    const g = f.gut || {};
    const parts = [];
    if (g.scrap) { player.scrap += g.scrap; parts.push(`+${g.scrap} Scrap`); }
    if (g.lgf) { MonumentSystem.inv.lgf = (MonumentSystem.inv.lgf || 0) + g.lgf; parts.push(`+${g.lgf} LGF`); }
    if (g.tech) { MonumentSystem.inv.tech += g.tech; parts.push(`+${g.tech} Tech`); }
    if (g.gpu) { MonumentSystem.inv.gpu += g.gpu; parts.push(`+${g.gpu} GPU`); }
    if (g.hfuse) { MonumentSystem.inv.heavyFuses = (MonumentSystem.inv.heavyFuses || 0) + g.hfuse; parts.push(`+${g.hfuse} Heavy Fuse`); }
    if (g.water && typeof SurvivalSystem !== 'undefined') { SurvivalSystem.water += g.water; SurvivalSystem.syncHUD(); parts.push(`+${g.water} Water`); }
    MonumentSystem.syncUI();
    if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    this.save(); this.syncHUD();
    showToast(`🔪 GUTTED ${f.name.toUpperCase()} STOMACH: ${parts.join(', ') || '+10 Scrap'}!`);
  },
  sellAll() {
    if (!this.bag.length) { showToast('No fish in cooler to sell!'); return; }
    let total = 0, cnt = this.bag.length;
    this.bag.forEach(f => total += f.scrap);
    this.bag = [];
    player.scrap += total;
    RoadmapSystem.netWorth += total * 120;
    RoadmapSystem.syncUI();
    if (typeof SoundFX !== 'undefined') SoundFX.card();
    this.save(); this.syncHUD();
    showToast(`💰 SOLD ${cnt} FISH AT BATTERY HARBOR VILLAGE: +${total} SCRAP & +$${(total * 120).toLocaleString()} AUM!`);
  },
  syncHUD() {
    const hud = document.getElementById('fishing-hud');
    if (!hud) return;
    hud.classList.toggle('active', this.open);
    if (!this.open) return;
    const over = this.isZoneOverfished();
    const zp = document.getElementById('fh-zone-pill');
    if (zp) {
      zp.textContent = over ? '⚠️ OVERFISHED (JUNK)' : 'FRESH WATER ✓';
      zp.className = 'fh-pill' + (over ? ' overfished' : '');
    }
    const st = document.getElementById('fh-status');
    if (st) {
      if (this.state === 'waiting') st.textContent = '🌊 Bobber floating in NY Harbor... waiting for a bite!';
      else if (this.state === 'reeling' && this.curFish) {
        const dirTxt = this.fishDir < 0 ? '◀ FISH PULLING LEFT (tap D!)' : '▶ FISH PULLING RIGHT (tap A!)';
        st.textContent = `🐟 ${this.curFish.name.toUpperCase()} HOOKED! ${dirTxt} — Hold [Space] / REEL!`;
      } else {
        st.textContent = over
          ? '⚠️ Zone overfished (April 2026 rule)! Move to another pier or sail RHIB to fresh water!'
          : 'Ready to cast — Click Cast or press [Space] to drop your Handmade Fishing Rod!';
      }
    }
    const pb = document.getElementById('fh-prog-bar'), pv = document.getElementById('fh-prog-val');
    const tb = document.getElementById('fh-tens-bar'), tv = document.getElementById('fh-tens-val');
    if (pb) pb.style.width = `${Math.round(this.progress)}%`;
    if (pv) pv.textContent = `${Math.round(this.progress)}%`;
    if (tb) {
      tb.style.width = `${Math.round(this.tension)}%`;
      tb.style.background = this.tension > 75 ? '#ff4d5a' : (this.tension > 45 ? '#f5c841' : '#38bdf8');
    }
    if (tv) tv.textContent = `${Math.round(this.tension)}%`;
    const meta = document.getElementById('fh-meta');
    if (meta) {
      const top = this.bag.length ? ` (Latest: ${this.bag[this.bag.length - 1].name})` : '';
      meta.textContent = `Bait: ${this.bait} Worms • Catch Cooler: ${this.bag.length} Fish${top} • Rotate piers after 4 catches!`;
    }
    const castBtn = document.getElementById('fh-btn-cast');
    if (castBtn) castBtn.textContent = this.state === 'reeling' ? '🎣 HOLD TO REEL!' : (this.state === 'waiting' ? '⏳ Waiting...' : '🎣 Cast Line [Space]');
  }
};
FishingSystem.load();
const fishBtn = document.getElementById('btn-fish');
if (fishBtn) fishBtn.onclick = () => FishingSystem.toggle();
const fhCast = document.getElementById('fh-btn-cast');
if (fhCast) {
  fhCast.onmousedown = () => { if (FishingSystem.state === 'reeling') FishingSystem.reelBtnHeld = true; else FishingSystem.cast(); };
  fhCast.onmouseup = () => { FishingSystem.reelBtnHeld = false; };
  fhCast.onmouseleave = () => { FishingSystem.reelBtnHeld = false; };
}
const fhEat = document.getElementById('fh-btn-eat'); if (fhEat) fhEat.onclick = () => FishingSystem.eatCatch();
const fhGut = document.getElementById('fh-btn-gut'); if (fhGut) fhGut.onclick = () => FishingSystem.gutCatch();
const fhSell = document.getElementById('fh-btn-sell'); if (fhSell) fhSell.onclick = () => FishingSystem.sellAll();
const fhClose = document.getElementById('fh-btn-close'); if (fhClose) fhClose.onclick = () => FishingSystem.toggle(false);

// =========================================================================
// 9M. SAFE-HOUSE RESPAWN BAGS & SYNDICATE / HQ AUTH (Step 40 — rust-teams-clans.md)
// - 3 Safe-House Sleeping Bags (Apt 4B, Café Bellini, QuantInvests HQ) + Custom Deployed Bag
// - Authentic Rust 45s Sleeping Bag Respawn Cooldowns & Instant Fast-Respawn
// - Softcore 4-Member Team / Tool Cupboard / Auto-Turret Auth + 4-Digit Code Lock PIN!
// =========================================================================
const SafehouseSystem = {
  bags: [
    { id: 'bag_apt4b', name: '40 Broad St Loft (Apt 4B)',   x: 14.2,  y: 14.0, z: 84.5, yaw: -0.34, owned: true,  cost: 0,  cd: 0 },
    { id: 'bag_cafe',  name: 'Café Bellini Back-Room Cot',  x: -38.5, y: 0.40, z: 56.0, yaw: 1.57,  owned: false, cost: 30, cd: 0 },
    { id: 'bag_qihq',  name: 'QuantInvests HQ Server Cot',  x: 40.0,  y: 0.50, z: 48.0, yaw: 3.14,  owned: false, cost: 40, cd: 0 }
  ],
  customBag: null, // { name, x, y, z, yaw, cd }
  codePin: '2026',
  clanMotd: 'QuantInvests × Bellini Syndicate — Lower Manhattan Alpha Desk',
  allies: [
    { id: 'don',   name: 'Don Salvatore Bellini', role: 'Syndicate Godfather', x: -40.8, z: 56.0, auth: false, perk: '+10% HQ Yield & Friendly Turret IFF' },
    { id: 'marco', name: 'Marco Bellini',         role: 'Café Espresso Chief', x: -29.5, z: 56.0, auth: false, perk: '+10% Comfort Regen & Map Beacon' },
    { id: 'vinny', name: 'Vinny "Two-Ticks"',     role: 'Broad St Lookout',    x: -20.6, z: 56.0, auth: false, perk: 'Shared Map Intel & +10% Crate Scrap' }
  ],

  load() {
    try {
      const raw = localStorage.getItem('wallst3d_safehouse_v1');
      if (!raw) return;
      const d = JSON.parse(raw);
      if (Array.isArray(d.ownedBags)) this.bags.forEach(b => { if (d.ownedBags.includes(b.id)) b.owned = true; });
      if (d.customBag && Number.isFinite(d.customBag.x)) this.customBag = { ...d.customBag, cd: 0 };
      if (typeof d.codePin === 'string' && d.codePin.length === 4) this.codePin = d.codePin;
      if (Array.isArray(d.authIds)) this.allies.forEach(a => { a.auth = d.authIds.includes(a.id); });
    } catch (_) {}
  },
  save() {
    try {
      localStorage.setItem('wallst3d_safehouse_v1', JSON.stringify({
        ownedBags: this.bags.filter(b => b.owned).map(b => b.id),
        customBag: this.customBag ? { name: this.customBag.name, x: this.customBag.x, y: this.customBag.y, z: this.customBag.z, yaw: this.customBag.yaw } : null,
        codePin: this.codePin,
        authIds: this.allies.filter(a => a.auth).map(a => a.id)
      }));
    } catch (_) {}
  },
  reset() {
    this.bags.forEach(b => { b.owned = (b.id === 'bag_apt4b'); b.cd = 0; });
    this.customBag = null; this.codePin = '2026';
    this.allies.forEach(a => a.auth = false);
    this.save();
  },
  tick(dt) {
    this.bags.forEach(b => { if (b.cd > 0) b.cd = Math.max(0, b.cd - dt); });
    if (this.customBag && this.customBag.cd > 0) this.customBag.cd = Math.max(0, this.customBag.cd - dt);
  },
  claimBag(id) {
    const b = this.bags.find(x => x.id === id);
    if (!b || b.owned) return;
    if (player.scrap < b.cost) { showToast(`Need ${b.cost} Scrap to claim ${b.name}!`); return; }
    player.scrap -= b.cost; b.owned = true;
    if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    this.save(); QuantHQSystem.renderModal();
    showToast(`🛏️ CLAIMED SAFE-HOUSE BAG: ${b.name.toUpperCase()} — Respawn unlocked!`);
  },
  placeCustomBag() {
    if (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar) { showToast('Exit your vehicle before placing a Sleeping Bag!'); return; }
    if (!this.customBag && player.scrap < 25) { showToast('Need 25 Scrap to craft & place a Field Sleeping Bag!'); return; }
    if (!this.customBag) player.scrap -= 25;
    this.customBag = {
      name: `Field Bag (${getGridCoord(player.x, player.z)})`,
      x: player.x, y: player.footY, z: player.z, yaw: player.yaw, cd: 0
    };
    if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    this.save(); QuantHQSystem.renderModal();
    showToast(`🏕️ DEPLOYED 3D SLEEPING BAG AT ${getGridCoord(player.x, player.z)} — Visible on G-Key Map!`);
  },
  respawnAt(id) {
    const b = id === 'custom' ? this.customBag : this.bags.find(x => x.id === id && x.owned);
    if (!b) return;
    if (b.cd > 0.5) { showToast(`⏱️ Bag on Rust Respawn Cooldown (${Math.ceil(b.cd)}s remaining)!`); return; }
    if (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar) DriveSystem.exit(true);
    b.cd = 45.0; // Authentic Rust Sleeping Bag respawn timer!
    player.x = b.x; player.footY = b.y; player.z = b.z;
    if (typeof snapPlayerHeading === 'function') snapPlayerHeading(b.yaw || 0, -0.02);
    player.hp = Math.max(player.hp, 75);
    if (typeof SurvivalSystem !== 'undefined') { SurvivalSystem.wounded = false; SurvivalSystem.bleeding = 0; SurvivalSystem.syncHUD(); }
    setMode('fps'); toggleHQModal(false);
    if (typeof SoundFX !== 'undefined') SoundFX.heal();
    showToast(`🛏️ RESPAWNED AT ${b.name.toUpperCase()} (45s bag cooldown started)`);
  },
  toggleAuth(allyId) {
    const a = this.allies.find(x => x.id === allyId);
    if (!a) return;
    a.auth = !a.auth;
    if (typeof SoundFX !== 'undefined') SoundFX.card();
    this.save(); QuantHQSystem.renderModal();
    showToast(a.auth
      ? `✅ AUTHORIZED ${a.name.toUpperCase()} ON HQ TOOL CUPBOARD & AUTO-TURRET (${this.getAuthCount()}/4 Team Cap)`
      : `⛔ DEAUTHORIZED ${a.name.toUpperCase()} FROM HQ TOOL CUPBOARD`);
  },
  getAuthCount() { return 1 + this.allies.filter(a => a.auth).length; },
  renderTab(body) {
    const authC = this.getAuthCount();
    body.innerHTML = `
      <div class="hw-telem-bar">
        <div class="hw-kpi"><div class="hw-kpi-lbl">TEAM / TC AUTH</div><div class="hw-kpi-val" style="color:#4ade80;">${authC} / 4 SOFTCORE CAP</div></div>
        <div class="hw-kpi"><div class="hw-kpi-lbl">CODE LOCK PIN</div><div class="hw-kpi-val" style="color:#00f2fe;">#${this.codePin}</div></div>
        <div class="hw-kpi"><div class="hw-kpi-lbl">OWNED BAGS</div><div class="hw-kpi-val" style="color:#facc15;">${this.bags.filter(b=>b.owned).length + (this.customBag?1:0)} / 4</div></div>
        <div class="hw-kpi"><div class="hw-kpi-lbl">CLAN TABLE</div><div class="hw-kpi-val" style="color:#c084fc;">SYNDICATE LINK</div></div>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:9px; padding:7px 9px; background:rgba(74,222,128,0.08); border:1px solid rgba(74,222,128,0.32); border-radius:4px;">
        <span style="font-size:10.5px; color:#dcfce7;">🏕️ <b>Field Sleeping Bag:</b> ${this.customBag ? `Placed at <b>${this.customBag.name}</b>` : 'Not placed yet (25 Scrap)'}</span>
        <div style="display:flex; gap:6px; align-items:center;">
          <input id="sh-pin-inp" type="text" maxlength="4" value="${this.codePin}" style="width:62px; background:#070b14; color:#00f2fe; border:1px solid rgba(0,242,254,0.4); padding:3px 6px; font-family:monospace; font-size:11px; text-align:center;" title="4-Digit Rust Code Lock PIN" />
          <button id="sh-pin-btn" class="qi-btn" style="padding:4px 8px;">Set PIN</button>
          <button id="sh-place-bag" class="qi-btn" style="padding:4px 8px;">${this.customBag ? 'Relocate Bag Here' : 'Deploy Bag Here (25s)'}</button>
        </div>
      </div>
      <div class="qi-grid">
        ${this.bags.map(b => `
          <div class="qi-item ${b.owned ? 'built' : ''}">
            <div><b style="color:${b.owned?'#4ade80':'#fff'};">🛏️ ${b.name}</b>
              <div style="font-size:10.5px;color:#9eb0c2;margin-top:3px;">Safe-House Respawn Bag • ${b.cd > 0.5 ? `Cooldown: ${Math.ceil(b.cd)}s` : 'Ready to Respawn (45s cooldown after use)'}</div>
            </div>
            <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:10px;color:#ffd875;font-family:monospace;">${b.owned ? 'OWNED ✓' : `${b.cost} Scrap`}</span>
              ${b.owned ? `<button class="qi-btn sh-respawn" data-id="${b.id}" ${b.cd>0.5?'disabled':''}>${b.cd>0.5?`${Math.ceil(b.cd)}s`:'Respawn Here'}</button>` : `<button class="qi-btn sh-claim" data-id="${b.id}">Claim Bag</button>`}
            </div>
          </div>
        `).join('')}
        ${this.customBag ? `
          <div class="qi-item built">
            <div><b style="color:#00f2fe;">🏕️ ${this.customBag.name}</b>
              <div style="font-size:10.5px;color:#9eb0c2;margin-top:3px;">Your custom 3D-deployed Sleeping Bag (${Math.round(this.customBag.x)}, ${this.customBag.y.toFixed(1)}, ${Math.round(this.customBag.z)}).</div>
            </div>
            <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:10px;color:#00f2fe;font-family:monospace;">CUSTOM 3D BAG</span>
              <button class="qi-btn sh-respawn" data-id="custom" ${this.customBag.cd>0.5?'disabled':''}>${this.customBag.cd>0.5?`${Math.ceil(this.customBag.cd)}s`:'Respawn Here'}</button>
            </div>
          </div>
        ` : ''}
        ${this.allies.map(a => `
          <div class="qi-item ${a.auth ? 'built' : ''}">
            <div><b style="color:${a.auth?'#4ade80':'#e2e8f0'};">🤝 ${a.name}</b>
              <div style="font-size:10px;color:#38bdf8;font-family:monospace;">${a.role}</div>
              <div style="font-size:10.5px;color:#9eb0c2;margin-top:3px;">${a.perk} • Appears as green Team Member on G-Key Map when authorized!</div>
            </div>
            <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;">
              <span style="font-size:10px;color:${a.auth?'#4ade80':'#94a3b8'};font-family:monospace;">${a.auth ? 'TC & TURRET AUTH ✓' : 'NOT AUTHORIZED'}</span>
              <button class="qi-btn sh-auth" data-id="${a.id}">${a.auth ? 'Deauthorize' : 'Authorize [E]'}</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    body.querySelectorAll('.sh-claim').forEach(b => b.onclick = () => this.claimBag(b.dataset.id));
    body.querySelectorAll('.sh-respawn').forEach(b => b.onclick = () => this.respawnAt(b.dataset.id));
    body.querySelectorAll('.sh-auth').forEach(b => b.onclick = () => this.toggleAuth(b.dataset.id));
    const pb = document.getElementById('sh-place-bag'); if (pb) pb.onclick = () => this.placeCustomBag();
    const pinBtn = document.getElementById('sh-pin-btn');
    if (pinBtn) pinBtn.onclick = () => {
      const val = (document.getElementById('sh-pin-inp')?.value || '').replace(/\D/g, '').slice(0, 4);
      if (val.length !== 4) { showToast('Enter a 4-digit numeric Code Lock PIN (e.g. 2026)!'); return; }
      this.codePin = val; this.save(); QuantHQSystem.renderModal();
      if (typeof SoundFX !== 'undefined') SoundFX.card();
      showToast(`🔐 HQ CODE LOCK PIN UPDATED TO #${val} — Shared with ${this.getAuthCount()} authorized Team members!`);
    };
  }
};
SafehouseSystem.load();

// =========================================================================
// 9I. INTERACTIVE MANUAL TRADING DESK INSIDE QUANTINVESTS HQ (TAB 8)
// Open timed LONG / SHORT positions ($10K, $100K, 25% AUM, 50% AUM) that
// react live to active Market Catalysts with real-time P&L & 1-click Close!
// =========================================================================
const TRADE_DESK_KEY = 'quantinvests_tradedesk_v1';
const TRADE_DESK_ASSETS = [
  {
    sym: 'NVDA', name: 'NVIDIA Tensor AI', base: 142.50, divYield: 0.04,
    regimes: {
      NORMAL:        { drift:  0.0005, vol: 0.0055, bias: 'BALANCED' },
      BULL_RALLY:    { drift:  0.0052, vol: 0.0075, bias: 'STRONG LONG' },
      FED_RATE_CUT:  { drift:  0.0030, vol: 0.0060, bias: 'BULLISH' },
      FLASH_CRASH:   { drift: -0.0058, vol: 0.0095, bias: 'STRONG SHORT' },
      SHORT_SQUEEZE: { drift:  0.0064, vol: 0.0105, bias: 'GAMMA LONG' }
    }
  },
  {
    sym: 'SPY', name: 'S&P 500 Macro ETF', base: 598.20, divYield: 1.35,
    regimes: {
      NORMAL:        { drift:  0.0003, vol: 0.0032, bias: 'STEADY' },
      BULL_RALLY:    { drift:  0.0028, vol: 0.0042, bias: 'BULLISH' },
      FED_RATE_CUT:  { drift:  0.0036, vol: 0.0045, bias: 'STRONG LONG' },
      FLASH_CRASH:   { drift: -0.0044, vol: 0.0072, bias: 'SHORT MACRO' },
      SHORT_SQUEEZE: { drift:  0.0034, vol: 0.0055, bias: 'BULLISH' }
    }
  },
  {
    sym: 'QQQ', name: 'Nasdaq 100 Tech', base: 522.80, divYield: 0.62,
    regimes: {
      NORMAL:        { drift:  0.0004, vol: 0.0044, bias: 'BALANCED' },
      BULL_RALLY:    { drift:  0.0044, vol: 0.0062, bias: 'STRONG LONG' },
      FED_RATE_CUT:  { drift:  0.0034, vol: 0.0054, bias: 'BULLISH' },
      FLASH_CRASH:   { drift: -0.0054, vol: 0.0085, bias: 'STRONG SHORT' },
      SHORT_SQUEEZE: { drift:  0.0048, vol: 0.0075, bias: 'GAMMA LONG' }
    }
  },
  {
    sym: 'JPM', name: 'Wall St Banks', base: 248.40, divYield: 2.45,
    regimes: {
      NORMAL:        { drift:  0.0003, vol: 0.0038, bias: 'STEADY' },
      BULL_RALLY:    { drift:  0.0022, vol: 0.0048, bias: 'BULLISH' },
      FED_RATE_CUT:  { drift:  0.0050, vol: 0.0060, bias: 'FOMC LONG' },
      FLASH_CRASH:   { drift: -0.0042, vol: 0.0076, bias: 'SHORT BANKS' },
      SHORT_SQUEEZE: { drift:  0.0026, vol: 0.0054, bias: 'BULLISH' }
    }
  },
  {
    sym: 'TSLA', name: 'High-Beta Momentum', base: 342.10, divYield: 0.00,
    regimes: {
      NORMAL:        { drift:  0.0002, vol: 0.0072, bias: 'HIGH VOL' },
      BULL_RALLY:    { drift:  0.0040, vol: 0.0095, bias: 'MOMENTUM' },
      FED_RATE_CUT:  { drift:  0.0028, vol: 0.0082, bias: 'BULLISH' },
      FLASH_CRASH:   { drift: -0.0066, vol: 0.0115, bias: 'MAX SHORT' },
      SHORT_SQUEEZE: { drift:  0.0072, vol: 0.0120, bias: 'MAX SQUEEZE' }
    }
  },
  {
    sym: 'TLT', name: '20Y US Treasuries', base: 92.60, divYield: 4.40,
    regimes: {
      NORMAL:        { drift:  0.0001, vol: 0.0028, bias: 'DEFENSIVE' },
      BULL_RALLY:    { drift: -0.0012, vol: 0.0036, bias: 'RISK-ON DIP' },
      FED_RATE_CUT:  { drift:  0.0042, vol: 0.0046, bias: 'RATE CUT LONG' },
      FLASH_CRASH:   { drift:  0.0048, vol: 0.0052, bias: 'SAFE HAVEN' },
      SHORT_SQUEEZE: { drift: -0.0018, vol: 0.0040, bias: 'SHORT BONDS' }
    }
  }
];

// Step 88: Contextual Institutional Finance & Risk Lessons linked to Active Market Catalysts
const CATALYST_EDUCATION = {
  NORMAL: {
    concept: 'Carry & Low-Vol Mean Reversion (VIX ~14.8)',
    why: 'In calm sessions without macro shocks, prices oscillate around fair value. Long TLT (4.40% coupon) and JPM (2.45% div) earn steady passive dividend ticks while you wait for a catalyst.',
    risk: 'Avoid over-sizing in flat tape — small 5 bps execution fees add up if you churn without a directional edge.'
  },
  BULL_RALLY: {
    concept: 'Multiple Expansion & Earnings Momentum',
    why: 'Strong AI/semiconductor earnings lift forward EPS expectations for NVDA & QQQ, while capital rotates OUT of defensive 20Y Treasuries (TLT dips in risk-on rallies).',
    risk: 'Keep exposure under your Risk Cap (40–75%) so a sudden regime flip does not catch 100% of NLV on one side.'
  },
  FED_RATE_CUT: {
    concept: 'Inverse Bond-Yield Duration & Liquidity Wave',
    why: 'Cutting policy rates 25bps lowers discount rates on future cash flows (lifting SPY/JPM) AND pushes 20Y Treasury prices UP because bond prices move inversely to yields — TLT gains both price + 4.40% yield.',
    risk: 'Rate-cut rallies reward longer 60s–120s swing windows and diversified LONGs across equities + TLT.'
  },
  FLASH_CRASH: {
    concept: 'Correlation-1 Selloff & Flight-to-Safety',
    why: 'When VIX spikes to 44, high-beta equities (TSLA, NVDA, QQQ) drop together as funds de-risk, while institutional capital floods into US Treasuries (LONG TLT rises as a safe haven).',
    risk: 'High volatility magnifies drawdowns! Switch to Conservative (40%) Risk Cap or pair equity SHORTs with LONG TLT.'
  },
  SHORT_SQUEEZE: {
    concept: 'Dealer Gamma Hedging & Forced Short Covering',
    why: 'Heavy call-option buying forces market makers to buy underlying shares as price rises, squeezing shorts in high-beta names (TSLA, NVDA) while risk-on flows weigh on TLT.',
    risk: 'Squeezes are violent both ways — use 30s–60s windows and never short into an active gamma squeeze without tight sizing.'
  }
};

const TradeDeskSystem = {
  quotes: {},
  positions: [],
  history: [],
  selectedSym: 'NVDA',
  sizeMode: '25pct',    // '10k' | '100k' | '25pct' | '50pct'
  durationSec: 60,      // 30 | 60 | 120
  riskCapPct: 75,       // Step 88: 40 (Conservative) | 75 (Balanced) | 100 (Full)
  stopLossPct: 15,      // Step 94: 0 (Off) | 15 (-15%) | 25 (-25%)
  takeProfitPct: 25,    // Step 94: 0 (Off) | 25 (+25%) | 50 (+50%)
  totalRealizedPnl: 0,
  totalDividends: 0,
  grossWins: 0,
  grossLosses: 0,
  totalFees: 0,
  wins: 0,
  losses: 0,
  priceTimer: 0,
  divTimer: 0,
  nextId: 1,

  initQuotes() {
    for (const a of TRADE_DESK_ASSETS) {
      if (!this.quotes[a.sym]) {
        const pts = [];
        let p = a.base;
        for (let i = 0; i < 20; i++) {
          p = Math.max(5, p * (1 + (Math.random() - 0.5) * 0.004));
          pts.push(Number(p.toFixed(2)));
        }
        this.quotes[a.sym] = { price: pts[pts.length - 1], open: a.base, series: pts };
      }
    }
  },

  load() {
    this.initQuotes();
    try {
      const raw = localStorage.getItem(TRADE_DESK_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (Array.isArray(d.positions)) this.positions = d.positions.filter(p => p && p.sym && p.size > 0);
      if (Array.isArray(d.history)) this.history = d.history.slice(0, 40);
      if (typeof d.selectedSym === 'string' && this.quotes[d.selectedSym]) this.selectedSym = d.selectedSym;
      if (typeof d.sizeMode === 'string') this.sizeMode = d.sizeMode;
      if (Number.isFinite(d.durationSec)) this.durationSec = d.durationSec;
      if (Number.isFinite(d.riskCapPct) && [40, 75, 100].includes(d.riskCapPct)) this.riskCapPct = d.riskCapPct;
      if (Number.isFinite(d.stopLossPct) && [0, 15, 25].includes(d.stopLossPct)) this.stopLossPct = d.stopLossPct;
      if (Number.isFinite(d.takeProfitPct) && [0, 25, 50].includes(d.takeProfitPct)) this.takeProfitPct = d.takeProfitPct;
      if (Number.isFinite(d.totalRealizedPnl)) this.totalRealizedPnl = d.totalRealizedPnl;
      if (Number.isFinite(d.totalDividends)) this.totalDividends = Math.max(0, d.totalDividends);
      if (Number.isFinite(d.grossWins)) this.grossWins = Math.max(0, d.grossWins);
      if (Number.isFinite(d.grossLosses)) this.grossLosses = Math.max(0, d.grossLosses);
      if (Number.isFinite(d.totalFees)) this.totalFees = Math.max(0, d.totalFees);
      if (Number.isFinite(d.wins)) this.wins = d.wins;
      if (Number.isFinite(d.losses)) this.losses = d.losses;
      if (Number.isFinite(d.nextId)) this.nextId = d.nextId;
      // Backfill grossWins/grossLosses from legacy history if missing
      if (this.grossWins === 0 && this.grossLosses === 0 && this.history.length) {
        for (const h of this.history) {
          const np = Number(h.pnl) || 0;
          if (np >= 0) this.grossWins += np;
          else this.grossLosses += Math.abs(np);
        }
      }
    } catch (_) {}
  },

  save() {
    try {
      localStorage.setItem(TRADE_DESK_KEY, JSON.stringify({
        positions: this.positions,
        history: this.history.slice(0, 40),
        selectedSym: this.selectedSym,
        sizeMode: this.sizeMode,
        durationSec: this.durationSec,
        riskCapPct: this.riskCapPct,
        stopLossPct: this.stopLossPct,
        takeProfitPct: this.takeProfitPct,
        totalRealizedPnl: this.totalRealizedPnl,
        totalDividends: this.totalDividends,
        grossWins: this.grossWins,
        grossLosses: this.grossLosses,
        totalFees: this.totalFees,
        wins: this.wins,
        losses: this.losses,
        nextId: this.nextId
      }));
    } catch (_) {}
  },

  reset() {
    this.positions = [];
    this.history = [];
    this.totalRealizedPnl = 0;
    this.totalDividends = 0;
    this.divTimer = 0;
    this.riskCapPct = 75;
    this.stopLossPct = 15;
    this.takeProfitPct = 25;
    this.grossWins = 0;
    this.grossLosses = 0;
    this.totalFees = 0;
    this.wins = 0;
    this.losses = 0;
    this.quotes = {};
    this.initQuotes();
    try { localStorage.removeItem(TRADE_DESK_KEY); } catch (_) {}
  },

  getDeskEdgeMult() {
    let m = 1.0;
    if (QuantHQSystem.built.workstations) m += 0.25;
    if (QuantHQSystem.built.fiber) m += 0.25;
    if (QuantHQSystem.built.gpuCluster) m += 0.50;
    if (QuantHQSystem.built.aiCore) m += 0.35;
    const oc = (typeof CompanionSystem !== 'undefined' && CompanionSystem.getOverclockMult) ? CompanionSystem.getOverclockMult() : 1.0;
    return Number((m * oc).toFixed(2));
  },

  getOrderSize() {
    const aum = Math.max(0, Math.floor(RoadmapSystem.netWorth || 0));
    if (this.sizeMode === '10k') return 10000;
    if (this.sizeMode === '100k') return 100000;
    if (this.sizeMode === '25pct') return Math.max(1000, Math.floor(aum * 0.25));
    if (this.sizeMode === '50pct') return Math.max(1000, Math.floor(aum * 0.50));
    return 10000;
  },

  getLockedMargin() {
    let sum = 0;
    for (const p of this.positions) sum += Math.max(0, Math.round(p.size || 0));
    return sum;
  },

  // Step 88: Live Exposure & Risk Cap Calculator (prevents accidental NLV over-concentration!)
  getExposureStats(extraSize = 0) {
    const locked = this.getLockedMargin();
    const nlv = typeof PortfolioLedger !== 'undefined'
      ? Math.max(1, PortfolioLedger.getNetLiqValue())
      : Math.max(1, Math.round((RoadmapSystem.netWorth || 0) + locked + this.getTotalUnrealizedPnl()));
    const curPct = Math.min(100, (locked / nlv) * 100);
    const projPct = Math.min(100, ((locked + Math.max(0, extraSize)) / nlv) * 100);
    const cap = Number.isFinite(this.riskCapPct) ? this.riskCapPct : 75;
    const exceedsCap = cap < 100 && projPct > (cap + 0.5);
    return { nlv, locked, curPct, projPct, cap, exceedsCap };
  },

  // Step 71: Exact Fee-Inclusive, Non-Recourse Double-Entry P&L Calculation
  // Guarantees: returned = pos.size + netPnl >= 0 AND returned - pos.size === netPnl to the exact dollar!
  calcPositionPnl(pos) {
    const q = this.quotes[pos.sym];
    const mark = q ? q.price : pos.entry;
    const rawPct = (mark - pos.entry) / Math.max(0.01, pos.entry);
    const dir = pos.side === 'LONG' ? 1 : -1;
    const levPct = Math.max(-0.90, Math.min(4.0, rawPct * dir * 14.0 * (pos.edgeMult || 1.0)));
    const grossPnl = Math.round(pos.size * levPct);
    const fee = Number.isFinite(pos.fee) ? pos.fee : Math.round(pos.size * 0.0005); // 5 bps transparent execution fee
    const pnl = Math.max(-pos.size, grossPnl - fee); // Strict collateral floor: netPnl === returned - pos.size
    const pct = pos.size > 0 ? (pnl / pos.size) * 100 : 0;
    return { mark, grossPnl, fee, pnl, pct };
  },

  getTotalUnrealizedPnl() {
    let sum = 0;
    for (const p of this.positions) sum += this.calcPositionPnl(p).pnl;
    return sum;
  },

  openPosition(side) {
    this.initQuotes();
    if (this.positions.length >= 4) {
      QuantHQSystem.setFeedback('warn', '⚠️ Desk limit reached (4 simultaneous open positions). Close an open position first!');
      showToast('⚠️ Max 4 open positions on the Live Trade Desk!');
      return;
    }
    const size = this.getOrderSize();
    const exp = this.getExposureStats(size);
    if (exp.exceedsCap) {
      const msg = `🛡️ RISK CAP GUARD (${exp.cap}% MAX): Order would raise exposure to ${exp.projPct.toFixed(0)}% of NLV! Pick a smaller SIZE or switch Risk Cap to 75% / 100% intentionally.`;
      QuantHQSystem.setFeedback('warn', msg);
      showToast(`🛡️ Blocked by ${exp.cap}% Risk Cap (projected ${exp.projPct.toFixed(0)}% exposure)`);
      return;
    }
    if (RoadmapSystem.netWorth < size) {
      const hint = RoadmapSystem.netWorth >= 1000 ? 'Select 25% AUM or 50% AUM to trade with your current balance!' : 'Earn more AUM from missions or HQ yield first!';
      QuantHQSystem.setFeedback('warn', `⚠️ Need $${size.toLocaleString()} Free Cash (Have $${Math.floor(RoadmapSystem.netWorth).toLocaleString()}). ${hint}`);
      showToast(`⚠️ Insufficient Free Cash for $${size.toLocaleString()} order!`);
      return;
    }
    const q = this.quotes[this.selectedSym];
    const reg = typeof MarketEventSystem !== 'undefined' ? MarketEventSystem.getActive() : { id: 'NORMAL', short: 'STEADY' };
    const edgeMult = this.getDeskEdgeMult();
    const cashBefore = Math.round(RoadmapSystem.netWorth || 0);
    const shares = Number((size / Math.max(0.01, q.price)).toFixed(4));
    const estFee = Math.round(size * 0.0005);
    RoadmapSystem.netWorth = Math.max(0, cashBefore - size);
    const pos = {
      id: this.nextId++,
      sym: this.selectedSym,
      side,
      size,
      shares,
      fee: estFee,
      entry: q.price,
      timeLeft: this.durationSec,
      duration: this.durationSec,
      edgeMult,
      slPct: this.stopLossPct || 0,
      tpPct: this.takeProfitPct || 0,
      regimeAtOpen: reg.short || 'STEADY'
    };
    this.positions.unshift(pos);
    const brkTxt = (pos.slPct || pos.tpPct) ? ` • ${pos.slPct ? `SL -${pos.slPct}%` : 'SL Off'}/${pos.tpPct ? `TP +${pos.tpPct}%` : 'TP Off'}` : '';
    if (typeof PortfolioLedger !== 'undefined') {
      PortfolioLedger.record({
        cat: 'TRADE', asset: 'USD', delta: -size,
        balBefore: cashBefore, balAfter: RoadmapSystem.netWorth, fee: 0,
        note: `OPEN ${side} ${pos.sym} (${shares} sh @ $${pos.entry.toFixed(2)}${brkTxt} • Collateral Locked)`
      });
    }
    this.save();
    RoadmapSystem.syncUI();
    if (typeof SoundFX !== 'undefined') SoundFX.trade();
    if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.recordAction('hq_action');
    QuantHQSystem.setFeedback('ok', `📈 OPENED ${side} ${pos.sym} (${shares} sh • $${size.toLocaleString()} @ $${pos.entry.toFixed(2)} • ${pos.duration}s${brkTxt} • 5 bps fee $${estFee.toLocaleString()})`);
    showToast(`📈 ${side} ${pos.sym} OPENED — $${size.toLocaleString()} (${pos.duration}s${brkTxt})`);
    QuantHQSystem.renderModal();
  },

  closePosition(id, reason = 'MANUAL') {
    const idx = this.positions.findIndex(p => p.id === id);
    if (idx < 0) return;
    const pos = this.positions.splice(idx, 1)[0];
    const { mark, grossPnl, fee, pnl, pct } = this.calcPositionPnl(pos);
    const returned = pos.size + pnl; // Exact non-recourse identity: returned >= 0 && returned - pos.size === pnl!
    const cashBefore = Math.round(RoadmapSystem.netWorth || 0);
    RoadmapSystem.netWorth = cashBefore + returned;
    this.totalRealizedPnl += pnl;
    this.totalFees += fee;
    if (pnl >= 0) { this.wins++; this.grossWins += pnl; }
    else { this.losses++; this.grossLosses += Math.abs(pnl); }
    const sign = pnl >= 0 ? '+' : '';
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    this.history.unshift({
      time: timeStr, sym: pos.sym, side: pos.side, size: pos.size, shares: pos.shares || Number((pos.size / Math.max(0.01, pos.entry)).toFixed(4)),
      entry: pos.entry, exit: mark, grossPnl, fee, pnl, pct: Number(pct.toFixed(2)), balAfter: RoadmapSystem.netWorth, reason
    });
    if (this.history.length > 40) this.history.pop();
    if (typeof PortfolioLedger !== 'undefined') {
      PortfolioLedger.record({
        cat: 'TRADE', asset: 'USD', delta: returned,
        balBefore: cashBefore, balAfter: RoadmapSystem.netWorth, fee,
        note: `CLOSE ${pos.side} ${pos.sym} $${pos.entry.toFixed(2)}→$${mark.toFixed(2)} [${reason}] Net ${sign}$${pnl.toLocaleString()} (Fee $${fee})`
      });
      PortfolioLedger.sampleEquity(true);
    }
    this.save();
    RoadmapSystem.syncUI();
    if (typeof SaveSystem !== 'undefined') SaveSystem.save();
    if (typeof SoundFX !== 'undefined') {
      if (pnl >= 0) SoundFX.trade();
      else SoundFX.tone(240, 175, 0.22, 'sawtooth', 0.05);
    }
    const tag = reason === 'TAKE_PROFIT' ? '🎯 TAKE-PROFIT HIT'
      : reason === 'STOP_LOSS' ? '🛡️ STOP-LOSS TRIGGERED'
      : reason === 'TIMER' ? '⏱️ AUTO-SETTLED' : '✅ CLOSED';
    const msg = `${tag} ${pos.side} ${pos.sym}: Net ${sign}$${pnl.toLocaleString()} (${sign}${pct.toFixed(2)}%, Fee $${fee}) → Returned $${returned.toLocaleString()}!`;
    QuantHQSystem.setFeedback(pnl >= 0 ? 'ok' : 'warn', msg);
    showToast(msg);
    if ((reason === 'TAKE_PROFIT' || reason === 'STOP_LOSS' || pnl >= 10000) && typeof CompanionSystem !== 'undefined') {
      const col = pnl >= 0 ? 'emerald' : 'amber';
      const sev = (reason === 'TAKE_PROFIT' || pnl >= 100000) ? 'high' : 'medium';
      CompanionSystem.announce('HQ', `${tag}! ${pos.side} ${pos.sym} settled for Net ${sign}$${pnl.toLocaleString()} (${sign}${pct.toFixed(2)}%). NLV: $${PortfolioLedger.getNetLiqValue().toLocaleString()}.`, col, false, sev);
    }
    if (hqModal && hqModal.classList.contains('open')) QuantHQSystem.renderModal();
  },

  closeAllPositions() {
    const ids = this.positions.map(p => p.id);
    for (const id of ids) this.closePosition(id, 'MANUAL');
  },

  tick(dt) {
    this.initQuotes();
    if (typeof RivalFundsSystem !== 'undefined' && RivalFundsSystem.tick) RivalFundsSystem.tick(dt);
    // Tick open position countdowns continuously (even while walking outside HQ!)
    let expiredIds = null;
    for (const p of this.positions) {
      p.timeLeft = Math.max(0, p.timeLeft - dt);
      if (p.timeLeft <= 0) {
        if (!expiredIds) expiredIds = [];
        expiredIds.push(p.id);
      }
    }

    this.priceTimer += dt;
    if (this.priceTimer >= 0.45) {
      this.priceTimer = 0;
      const regId = (typeof MarketEventSystem !== 'undefined' && MarketEventSystem.activeId) ? MarketEventSystem.activeId : 'NORMAL';
      for (const a of TRADE_DESK_ASSETS) {
        const q = this.quotes[a.sym];
        const cfg = a.regimes[regId] || a.regimes.NORMAL;
        const shock = (Math.random() + Math.random() - 1.0) * cfg.vol;
        const nextP = Math.max(8, q.price * (1 + cfg.drift + shock));
        q.price = Number(nextP.toFixed(2));
        q.series.push(q.price);
        if (q.series.length > 22) q.series.shift();
      }
      // Step 94: Automated Stop-Loss & Take-Profit Bracket Triggers!
      const bracketHits = [];
      for (const p of this.positions) {
        if (!(p.slPct > 0) && !(p.tpPct > 0)) continue;
        const { pct } = this.calcPositionPnl(p);
        if (p.slPct > 0 && pct <= -p.slPct) bracketHits.push([p.id, 'STOP_LOSS']);
        else if (p.tpPct > 0 && pct >= p.tpPct) bracketHits.push([p.id, 'TAKE_PROFIT']);
      }
      for (const [bid, breason] of bracketHits) this.closePosition(bid, breason);
      if (hqModal && hqModal.classList.contains('open') && QuantHQSystem.tab === 'trade') {
        this.syncLiveUI();
      }
    }

    if (expiredIds) {
      for (const id of expiredIds) this.closePosition(id, 'TIMER');
    }

    // Step 88: Passive Dividend Yield Ticks every 15s on open LONG positions in dividend-paying assets!
    // Credits Free Cash & logs a signed PortfolioLedger AUM entry (preserves all 4/4 accounting invariants!).
    if (this.positions.length > 0 && !isModalOpen()) {
      this.divTimer += dt;
      if (this.divTimer >= 15.0) {
        this.divTimer = 0;
        let tickDivTotal = 0;
        const paidSyms = [];
        for (const p of this.positions) {
          if (p.side !== 'LONG') continue;
          const a = TRADE_DESK_ASSETS.find(x => x.sym === p.sym);
          if (!a || !(a.divYield > 0)) continue;
          const payout = Math.max(15, Math.round(p.size * (a.divYield / 100) * 0.12));
          tickDivTotal += payout;
          paidSyms.push(`${p.sym} +$${payout.toLocaleString()}`);
        }
        if (tickDivTotal > 0) {
          const cashBefore = Math.round(RoadmapSystem.netWorth || 0);
          RoadmapSystem.netWorth = cashBefore + tickDivTotal;
          this.totalDividends += tickDivTotal;
          if (typeof PortfolioLedger !== 'undefined') {
            PortfolioLedger.record({
              cat: 'AUM', asset: 'USD', delta: tickDivTotal,
              balBefore: cashBefore, balAfter: RoadmapSystem.netWorth, fee: 0,
              note: `DIVIDEND YIELD TICK (${paidSyms.join(', ')})`
            });
          }
          this.save();
          RoadmapSystem.syncUI();
          showToast(`💵 DIVIDEND PAYOUT +$${tickDivTotal.toLocaleString()} (${paidSyms.join(' • ')})`);
        }
      }
    } else if (this.positions.length === 0) {
      this.divTimer = 0;
    }
  },

  buildSparkSvg(series, up) {
    if (!series || series.length < 2) return '';
    const min = Math.min(...series), max = Math.max(...series);
    const span = Math.max(0.01, max - min);
    const pts = series.map((v, i) => {
      const x = (i / (series.length - 1)) * 100;
      const y = 20 - ((v - min) / span) * 18;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    const col = up ? '#00e676' : '#ff5252';
    return `<svg class="td-spark" viewBox="0 0 100 22" preserveAspectRatio="none"><polyline fill="none" stroke="${col}" stroke-width="2" points="${pts}"/></svg>`;
  },

  syncLiveUI() {
    const cashLbl = document.getElementById('hq-cash-lbl');
    if (cashLbl) cashLbl.textContent = `$${Math.floor(RoadmapSystem.netWorth).toLocaleString()}`;
    const reg = typeof MarketEventSystem !== 'undefined' ? MarketEventSystem.getActive() : MARKET_REGIMES.NORMAL;
    const mSys = typeof MarketEventSystem !== 'undefined' ? MarketEventSystem : null;
    const catTimer = document.getElementById('td-cat-timer');
    if (catTimer && mSys) catTimer.textContent = mSys.formatMMSS(mSys.timer);

    for (const a of TRADE_DESK_ASSETS) {
      const q = this.quotes[a.sym];
      const chgPct = ((q.price - q.open) / q.open) * 100;
      const pEl = document.getElementById('td-p-' + a.sym);
      const cEl = document.getElementById('td-c-' + a.sym);
      const sEl = document.getElementById('td-s-' + a.sym);
      if (pEl) pEl.textContent = `$${q.price.toFixed(2)}`;
      if (cEl) {
        cEl.textContent = `${chgPct >= 0 ? '+' : ''}${chgPct.toFixed(2)}%`;
        cEl.style.color = chgPct >= 0 ? '#00e676' : '#ff5252';
      }
      if (sEl) sEl.innerHTML = this.buildSparkSvg(q.series, chgPct >= 0);
    }

    let totalUnr = 0;
    for (const p of this.positions) {
      const { mark, pnl, pct } = this.calcPositionPnl(p);
      totalUnr += pnl;
      const mEl = document.getElementById('td-pm-' + p.id);
      const pnlEl = document.getElementById('td-pp-' + p.id);
      const tEl = document.getElementById('td-pt-' + p.id);
      if (mEl) mEl.textContent = `$${p.entry.toFixed(2)} → $${mark.toFixed(2)}`;
      if (pnlEl) {
        pnlEl.textContent = `${pnl >= 0 ? '+' : ''}$${pnl.toLocaleString()} (${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%)`;
        pnlEl.style.color = pnl >= 0 ? '#00e676' : '#ff5252';
      }
      if (tEl) tEl.textContent = `${Math.ceil(p.timeLeft)}s`;
    }
    const unrEl = document.getElementById('td-kpi-unr');
    if (unrEl) {
      unrEl.textContent = `${totalUnr >= 0 ? '+' : ''}$${totalUnr.toLocaleString()}`;
      unrEl.style.color = totalUnr >= 0 ? '#00e676' : '#ff5252';
    }
    const aumEl = document.getElementById('td-kpi-aum');
    if (aumEl) {
      const nlvNow = typeof PortfolioLedger !== 'undefined' ? PortfolioLedger.getNetLiqValue() : Math.floor(RoadmapSystem.netWorth);
      aumEl.textContent = `$${nlvNow.toLocaleString()}`;
    }
  },

  renderTab(body) {
    this.initQuotes();
    const reg = typeof MarketEventSystem !== 'undefined' ? MarketEventSystem.getActive() : MARKET_REGIMES.NORMAL;
    const mSys = typeof MarketEventSystem !== 'undefined' ? MarketEventSystem : null;
    const edgeMult = this.getDeskEdgeMult();
    const orderSize = this.getOrderSize();
    const totalUnr = this.getTotalUnrealizedPnl();
    const totalTrades = this.wins + this.losses;
    const winPct = totalTrades > 0 ? Math.round((this.wins / totalTrades) * 100) : 0;

    const catalystTip = {
      NORMAL: 'Balanced tape — use 30s scalps or press [N] to trigger a high-volatility Market Catalyst.',
      BULL_RALLY: 'AI TECH EARNINGS BREAKOUT — Strong upside bias on LONG NVDA & QQQ!',
      FED_RATE_CUT: 'FOMC 25bps RATE CUT — Liquidity wave boosting LONG JPM, SPY & TLT!',
      FLASH_CRASH: 'VIX 44 FLASH CRASH — High-alpha SHORT setups on NVDA/QQQ/TSLA or LONG TLT safe haven!',
      SHORT_SQUEEZE: 'WALL ST GAMMA SQUEEZE — Explosive upside momentum on LONG TSLA & NVDA!'
    }[reg.id] || reg.effect;

    const selAsset = TRADE_DESK_ASSETS.find(a => a.sym === this.selectedSym) || TRADE_DESK_ASSETS[0];
    const selQuote = this.quotes[selAsset.sym];
    const selBias = (selAsset.regimes[reg.id] || selAsset.regimes.NORMAL).bias;
    const edu = CATALYST_EDUCATION[reg.id] || CATALYST_EDUCATION.NORMAL;
    const exp = this.getExposureStats(orderSize);
    const expCol = exp.exceedsCap ? '#ff5252' : (exp.projPct > 55 ? '#f5c841' : '#00e676');

    body.innerHTML = `
      <div class="td-banner" style="border-left-color:${reg.color};">
        <div style="flex:1; min-width:220px;">
          <div style="font-family:monospace; font-size:10px; font-weight:900; color:${reg.color}; letter-spacing:0.8px;">
            ACTIVE CATALYST: ${reg.name.toUpperCase()} • <span id="td-cat-timer">${mSys ? mSys.formatMMSS(mSys.timer) : '4:00'}</span>
          </div>
          <div style="font-size:11px; color:#e2e8f0; margin-top:2px;">${catalystTip}</div>
        </div>
        <button id="td-next-cat" class="btn btn-sm" style="border-color:${reg.color}; color:#fff;">⚡ Next Catalyst [N]</button>
      </div>

      <div class="td-edu">
        <div class="td-edu-head">🎓 CATALYST PLAYBOOK • ${edu.concept}</div>
        <div class="td-edu-txt"><b>Why It Moves:</b> ${edu.why}</div>
        <div class="td-edu-txt" style="color:#fde68a;"><b>Risk Discipline:</b> ${edu.risk}</div>
      </div>
      ${typeof RivalFundsSystem !== 'undefined' ? RivalFundsSystem.renderProvingGroundStrip() : ''}

      <div class="td-kpis">
        <div class="td-kpi"><span>NET LIQ VALUE (NLV)</span><b id="td-kpi-aum" style="color:#46d278;">$${(typeof PortfolioLedger !== 'undefined' ? PortfolioLedger.getNetLiqValue() : Math.floor(RoadmapSystem.netWorth)).toLocaleString()}</b></div>
        <div class="td-kpi"><span>FREE CASH / LOCKED</span><b style="color:#e2e8f0;">$${Math.floor(RoadmapSystem.netWorth).toLocaleString()} / $${this.getLockedMargin().toLocaleString()}</b></div>
        <div class="td-kpi"><span>UNREALIZED NET P&amp;L</span><b id="td-kpi-unr" style="color:${totalUnr >= 0 ? '#00e676' : '#ff5252'};">${totalUnr >= 0 ? '+' : ''}$${totalUnr.toLocaleString()}</b></div>
        <div class="td-kpi"><span>REALIZED (${winPct}%W) • DIV</span><b style="color:${this.totalRealizedPnl >= 0 ? '#00f2fe' : '#ff5252'};">${this.totalRealizedPnl >= 0 ? '+' : ''}$${this.totalRealizedPnl.toLocaleString()} <span style="color:#4ade80;font-size:10px;">+$${this.totalDividends.toLocaleString()}</span></b></div>
      </div>

      <div class="td-tickers">
        ${TRADE_DESK_ASSETS.map(a => {
          const q = this.quotes[a.sym];
          const chgPct = ((q.price - q.open) / q.open) * 100;
          const rCfg = a.regimes[reg.id] || a.regimes.NORMAL;
          const bCol = rCfg.drift > 0.002 ? '#00e676' : (rCfg.drift < -0.002 ? '#ff5252' : '#94a3b8');
          const divTag = a.divYield > 0 ? `<span class="td-div-tag">DIV ${a.divYield.toFixed(a.divYield < 0.1 ? 2 : 1)}%</span>` : '<span class="td-div-tag zero">0% DIV</span>';
          return `
            <button class="td-sym-card ${a.sym === this.selectedSym ? 'active' : ''}" data-sym="${a.sym}">
              <div class="td-sym-top">
                <span style="display:flex;align-items:center;gap:5px;"><b style="color:#00f2fe; font-size:12.5px;">${a.sym}</b>${divTag}</span>
                <span id="td-p-${a.sym}" class="td-sym-price">$${q.price.toFixed(2)}</span>
              </div>
              <div class="td-sym-top">
                <span style="font-size:9.5px; color:${bCol}; font-weight:800;">${rCfg.bias}</span>
                <span id="td-c-${a.sym}" class="td-sym-chg" style="color:${chgPct >= 0 ? '#00e676' : '#ff5252'};">${chgPct >= 0 ? '+' : ''}${chgPct.toFixed(2)}%</span>
              </div>
              <div id="td-s-${a.sym}">${this.buildSparkSvg(q.series, chgPct >= 0)}</div>
            </button>
          `;
        }).join('')}
      </div>

      <div class="td-ticket">
        <div class="td-row">
          <div style="font-family:monospace; font-size:11px; font-weight:900; color:#f8fafc;">
            ORDER TICKET: <span style="color:#00f2fe;">${selAsset.sym}</span> (${selAsset.name}) @ $${selQuote.price.toFixed(2)} • <span style="color:#f5c841;">${selBias}</span>${selAsset.divYield > 0 ? ` • <span style="color:#4ade80;">LONG earns ${selAsset.divYield}% div/15s</span>` : ''}
          </div>
          <div style="font-family:monospace; font-size:10.5px; color:#cbd5e1;">
            Order Collateral: <b style="color:#46d278;">$${orderSize.toLocaleString()}</b>
          </div>
        </div>
        <div class="td-risk-bar-wrap">
          <div class="td-row" style="margin-bottom:4px;">
            <span style="font-family:monospace; font-size:9.5px; color:#cbd5e1;">
              🛡️ EXPOSURE GUARD: <b style="color:${expCol};">${exp.curPct.toFixed(0)}% → ${exp.projPct.toFixed(0)}% NLV</b> (Cap ${exp.cap}%)${exp.exceedsCap ? ' — <b style="color:#ff5252;">EXCEEDS CAP!</b>' : ''}
            </span>
            <div class="td-pills">
              ${[[40,'40% Safe'],[75,'75% Bal'],[100,'100% Max']].map(([cap, lbl]) =>
                `<button class="td-pill td-cap ${this.riskCapPct === cap ? 'active' : ''}" data-cap="${cap}">${lbl}</button>`
              ).join('')}
            </div>
          </div>
          <div class="td-risk-track">
            <div class="td-risk-fill" style="width:${Math.min(100, exp.projPct).toFixed(1)}%; background:${expCol};"></div>
            ${exp.cap < 100 ? `<div class="td-risk-cap-line" style="left:${exp.cap}%;"></div>` : ''}
          </div>
        </div>
        <div class="td-row">
          <div class="td-pills">
            <span style="font-family:monospace; font-size:9.5px; color:#94a3b8; align-self:center; margin-right:3px;">SIZE:</span>
            ${[['10k','$10K'],['100k','$100K'],['25pct','25% AUM'],['50pct','50% AUM']].map(([k, lbl]) =>
              `<button class="td-pill td-sz ${this.sizeMode === k ? 'active' : ''}" data-sz="${k}">${lbl}</button>`
            ).join('')}
          </div>
          <div class="td-pills">
            <span style="font-family:monospace; font-size:9.5px; color:#94a3b8; align-self:center; margin-right:3px;">WINDOW:</span>
            ${[[30,'30s Scalp'],[60,'60s Swing'],[120,'120s Catalyst']].map(([sec, lbl]) =>
              `<button class="td-pill td-dur ${this.durationSec === sec ? 'active' : ''}" data-dur="${sec}">${lbl}</button>`
            ).join('')}
          </div>
        </div>
        <div class="td-row">
          <div class="td-pills">
            <span style="font-family:monospace; font-size:9.5px; color:#fca5a5; align-self:center; margin-right:3px;">🛡️ STOP-LOSS:</span>
            ${[[0,'Off'],[15,'-15%'],[25,'-25%']].map(([sl, lbl]) =>
              `<button class="td-pill td-sl ${this.stopLossPct === sl ? 'active' : ''}" data-sl="${sl}">${lbl}</button>`
            ).join('')}
          </div>
          <div class="td-pills">
            <span style="font-family:monospace; font-size:9.5px; color:#86efac; align-self:center; margin-right:3px;">🎯 TAKE-PROFIT:</span>
            ${[[0,'Off'],[25,'+25%'],[50,'+50%']].map(([tp, lbl]) =>
              `<button class="td-pill td-tp ${this.takeProfitPct === tp ? 'active' : ''}" data-tp="${tp}">${lbl}</button>`
            ).join('')}
          </div>
        </div>
        <div class="td-exec-row">
          <button id="td-open-long" class="td-btn-long">▲ OPEN LONG ${selAsset.sym} ($${orderSize.toLocaleString()})</button>
          <button id="td-open-short" class="td-btn-short">▼ OPEN SHORT ${selAsset.sym} ($${orderSize.toLocaleString()})</button>
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <div style="font-family:monospace; font-size:10.5px; font-weight:900; color:#00f2fe; letter-spacing:0.8px;">
          OPEN POSITIONS (${this.positions.length} / 4) — LIVE MARK-TO-MARKET
        </div>
        ${this.positions.length > 1 ? '<button id="td-close-all" class="btn btn-sm" style="border-color:#f5c841; color:#fef08a;">Close All Positions</button>' : ''}
      </div>

      <div class="td-pos-list">
        ${this.positions.length ? this.positions.map(p => {
          const { mark, pnl, pct } = this.calcPositionPnl(p);
          const isL = p.side === 'LONG';
          return `
            <div class="td-pos-card ${isL ? 'long' : 'short'}">
              <span class="td-side-tag ${isL ? 'long' : 'short'}">${p.side} ${p.sym}</span>
              <div style="min-width:0;">
                <div style="font-family:monospace; font-size:11px; font-weight:800; color:#f8fafc;">
                  Size $${p.size.toLocaleString()} • <span id="td-pm-${p.id}">$${p.entry.toFixed(2)} → $${mark.toFixed(2)}</span>
                </div>
                <div style="font-family:monospace; font-size:9.5px; color:#94a3b8;">
                  Regime: ${p.regimeAtOpen} • Edge ${p.edgeMult.toFixed(2)}×${p.slPct ? ` • <span style="color:#fca5a5;">SL -${p.slPct}%</span>` : ''}${p.tpPct ? ` • <span style="color:#86efac;">TP +${p.tpPct}%</span>` : ''} • Auto-settles in <b id="td-pt-${p.id}" style="color:#f5c841;">${Math.ceil(p.timeLeft)}s</b>
                </div>
              </div>
              <div id="td-pp-${p.id}" style="font-family:monospace; font-size:12.5px; font-weight:900; color:${pnl >= 0 ? '#00e676' : '#ff5252'}; text-align:right;">
                ${pnl >= 0 ? '+' : ''}$${pnl.toLocaleString()} (${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%)
              </div>
              <button class="qi-btn td-close-pos" data-id="${p.id}">Close Position</button>
            </div>
          `;
        }).join('') : '<div style="padding:12px; text-align:center; font-family:monospace; font-size:10.5px; color:#64748b; background:rgba(8,12,22,0.65); border:1px dashed rgba(255,255,255,0.12); border-radius:6px;">No open positions — pick a ticker above and open a timed LONG or SHORT aligned with the active Market Catalyst!</div>'}
      </div>

      ${this.history.length ? `
        <div style="font-family:monospace; font-size:10px; font-weight:900; color:#94a3b8; letter-spacing:0.8px; margin-bottom:5px;">RECENT SETTLED TRADES (${this.wins}W / ${this.losses}L)</div>
        <div class="td-hist-list">
          ${this.history.map(h => `
            <div class="td-hist-row">
              <span>${h.time} • <b style="color:${h.side === 'LONG' ? '#6ce88b' : '#fca5a5'};">${h.side} ${h.sym}</b> ($${h.size.toLocaleString()})</span>
              <span>$${h.entry.toFixed(2)} → $${h.exit.toFixed(2)} [${h.reason}]</span>
              <b style="color:${h.pnl >= 0 ? '#00e676' : '#ff5252'};">${h.pnl >= 0 ? '+' : ''}$${h.pnl.toLocaleString()} (${h.pct >= 0 ? '+' : ''}${h.pct}%)</b>
            </div>
          `).join('')}
        </div>
      ` : ''}
      ${typeof RivalFundsSystem !== 'undefined' ? RivalFundsSystem.renderPanelHtml() : ''}
    `;

    const nextCat = document.getElementById('td-next-cat');
    if (nextCat) nextCat.onclick = () => { if (typeof MarketEventSystem !== 'undefined') MarketEventSystem.triggerNext(); QuantHQSystem.renderModal(); };
    body.querySelectorAll('.td-sym-card').forEach(b => b.onclick = () => { this.selectedSym = b.dataset.sym; this.save(); QuantHQSystem.renderModal(); });
    body.querySelectorAll('.td-sz').forEach(b => b.onclick = () => { this.sizeMode = b.dataset.sz; this.save(); QuantHQSystem.renderModal(); });
    body.querySelectorAll('.td-dur').forEach(b => b.onclick = () => { this.durationSec = parseInt(b.dataset.dur, 10); this.save(); QuantHQSystem.renderModal(); });
    body.querySelectorAll('.td-cap').forEach(b => b.onclick = () => { this.riskCapPct = parseInt(b.dataset.cap, 10); this.save(); QuantHQSystem.renderModal(); });
    body.querySelectorAll('.td-sl').forEach(b => b.onclick = () => { this.stopLossPct = parseInt(b.dataset.sl, 10); this.save(); QuantHQSystem.renderModal(); });
    body.querySelectorAll('.td-tp').forEach(b => b.onclick = () => { this.takeProfitPct = parseInt(b.dataset.tp, 10); this.save(); QuantHQSystem.renderModal(); });
    const lBtn = document.getElementById('td-open-long'); if (lBtn) lBtn.onclick = () => this.openPosition('LONG');
    const sBtn = document.getElementById('td-open-short'); if (sBtn) sBtn.onclick = () => this.openPosition('SHORT');
    const caBtn = document.getElementById('td-close-all'); if (caBtn) caBtn.onclick = () => this.closeAllPositions();
    body.querySelectorAll('.td-close-pos').forEach(b => b.onclick = () => this.closePosition(parseInt(b.dataset.id, 10), 'MANUAL'));
  }
};
TradeDeskSystem.load();

// =========================================================================
// STEP 71: UNIFIED PORTFOLIO & WALLET ACCOUNTING ENGINE (PortfolioLedger)
// - Double-entry-consistent USD (Free Cash / Locked Margin / NLV), QIIQ, QST & Scrap ledger
// - Live mathematical reconciliation audit (4/4 invariants verified!)
// - Institutional analytics: Win Rate, Profit Factor, Expectancy, Avg Win/Loss, Max Drawdown & Equity Curve
// - Filterable tabular transaction log + CSV & signed JSON export
// =========================================================================
const PORTFOLIO_LEDGER_KEY = 'wallst3d_portfolio_ledger_v1';
const PortfolioLedger = {
  entries: [],
  equityCurve: [],
  peakNlv: 10000,
  maxDrawdownPct: 0,
  filterCat: 'ALL',
  seq: 1,
  sampleTimer: 0,

  _hash(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h.toString(16).padStart(8, '0').toUpperCase();
  },

  load() {
    try {
      const raw = localStorage.getItem(PORTFOLIO_LEDGER_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (Array.isArray(d.entries)) this.entries = d.entries.slice(0, 120);
      if (Array.isArray(d.equityCurve)) this.equityCurve = d.equityCurve.slice(-40);
      if (Number.isFinite(d.peakNlv)) this.peakNlv = Math.max(1000, d.peakNlv);
      if (Number.isFinite(d.maxDrawdownPct)) this.maxDrawdownPct = Math.max(0, d.maxDrawdownPct);
      if (Number.isFinite(d.seq)) this.seq = Math.max(1, d.seq);
    } catch (_) {}
  },

  save() {
    try {
      localStorage.setItem(PORTFOLIO_LEDGER_KEY, JSON.stringify({
        entries: this.entries.slice(0, 120),
        equityCurve: this.equityCurve.slice(-40),
        peakNlv: Math.round(this.peakNlv),
        maxDrawdownPct: Number(this.maxDrawdownPct.toFixed(2)),
        seq: this.seq
      }));
    } catch (_) {}
  },

  reset() {
    this.entries = [];
    this.equityCurve = [];
    this.peakNlv = 10000;
    this.maxDrawdownPct = 0;
    this.seq = 1;
    try { localStorage.removeItem(PORTFOLIO_LEDGER_KEY); } catch (_) {}
  },

  getFreeCash() {
    return Math.max(0, Math.round((typeof RoadmapSystem !== 'undefined' ? RoadmapSystem.netWorth : 0) || 0));
  },

  getLockedMargin() {
    return (typeof TradeDeskSystem !== 'undefined' && TradeDeskSystem.getLockedMargin) ? TradeDeskSystem.getLockedMargin() : 0;
  },

  getUnrealizedPnl() {
    return (typeof TradeDeskSystem !== 'undefined' && TradeDeskSystem.getTotalUnrealizedPnl) ? TradeDeskSystem.getTotalUnrealizedPnl() : 0;
  },

  getNetLiqValue() {
    return Math.max(0, this.getFreeCash() + this.getLockedMargin() + this.getUnrealizedPnl());
  },

  getSnapshot() {
    const freeCash = this.getFreeCash();
    const lockedMargin = this.getLockedMargin();
    const unrealizedPnl = this.getUnrealizedPnl();
    const netLiqValue = Math.max(0, freeCash + lockedMargin + unrealizedPnl);
    if (netLiqValue > this.peakNlv) this.peakNlv = netLiqValue;
    const curDd = this.peakNlv > 0 ? Math.max(0, ((this.peakNlv - netLiqValue) / this.peakNlv) * 100) : 0;
    if (curDd > this.maxDrawdownPct) this.maxDrawdownPct = curDd;
    const exposurePct = netLiqValue > 0 ? (lockedMargin / netLiqValue) * 100 : 0;
    const qiiqBal = typeof QIIQSystem !== 'undefined' ? Number((QIIQSystem.qiiq || 0).toFixed(4)) : 0;
    const qstBal = typeof QIIQSystem !== 'undefined' ? Math.floor(QIIQSystem.qst || 0) : 0;
    const scrapBal = typeof player !== 'undefined' ? Math.floor(player.scrap || 0) : 0;
    return {
      freeCash, lockedMargin, unrealizedPnl, netLiqValue,
      peakNlv: this.peakNlv, curDdPct: curDd, maxDrawdownPct: this.maxDrawdownPct,
      exposurePct, qiiqBal, qstBal, scrapBal
    };
  },

  getTradeAnalytics() {
    const td = typeof TradeDeskSystem !== 'undefined' ? TradeDeskSystem : null;
    if (!td) return { totalTrades: 0, wins: 0, losses: 0, winRate: 0, grossWins: 0, grossLosses: 0, profitFactor: 0, avgWin: 0, avgLoss: 0, expectancy: 0, totalFees: 0, netRealized: 0 };
    const wins = td.wins || 0, losses = td.losses || 0;
    const totalTrades = wins + losses;
    const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;
    const grossWins = td.grossWins || 0;
    const grossLosses = td.grossLosses || 0;
    const profitFactor = grossLosses > 0 ? (grossWins / grossLosses) : (grossWins > 0 ? 99.9 : 0);
    const avgWin = wins > 0 ? Math.round(grossWins / wins) : 0;
    const avgLoss = losses > 0 ? Math.round(grossLosses / losses) : 0;
    const wProb = totalTrades > 0 ? wins / totalTrades : 0;
    const lProb = totalTrades > 0 ? losses / totalTrades : 0;
    const expectancy = Math.round(wProb * avgWin - lProb * avgLoss);
    return {
      totalTrades, wins, losses, winRate, grossWins, grossLosses,
      profitFactor, avgWin, avgLoss, expectancy,
      totalFees: td.totalFees || 0,
      netRealized: td.totalRealizedPnl || 0
    };
  },

  verifyInvariants() {
    const snap = this.getSnapshot();
    const td = typeof TradeDeskSystem !== 'undefined' ? TradeDeskSystem : null;
    const checks = [];
    // 1. Exact NLV accounting identity
    const nlvExact = snap.netLiqValue === Math.max(0, snap.freeCash + snap.lockedMargin + snap.unrealizedPnl);
    checks.push({ id: 'NLV_IDENTITY', ok: nlvExact, detail: `NLV ($${snap.netLiqValue.toLocaleString()}) = Free ($${snap.freeCash.toLocaleString()}) + Margin ($${snap.lockedMargin.toLocaleString()}) + Unr ($${snap.unrealizedPnl.toLocaleString()})` });
    // 2. Closed trade net P&L identity: grossWins - grossLosses === totalRealizedPnl
    const pnlExact = !td || ((td.grossWins - td.grossLosses) === td.totalRealizedPnl);
    checks.push({ id: 'TRADE_PNL_IDENTITY', ok: pnlExact, detail: td ? `GrossW ($${td.grossWins.toLocaleString()}) - GrossL ($${td.grossLosses.toLocaleString()}) = Net ($${td.totalRealizedPnl.toLocaleString()})` : 'No trades' });
    // 3. Non-negative & finite multi-wallet integrity
    const nonNeg = Number.isFinite(snap.freeCash) && snap.freeCash >= 0 &&
      Number.isFinite(snap.qiiqBal) && snap.qiiqBal >= 0 &&
      Number.isFinite(snap.qstBal) && snap.qstBal >= 0 &&
      Number.isFinite(snap.scrapBal) && snap.scrapBal >= 0;
    checks.push({ id: 'WALLET_BOUNDS', ok: nonNeg, detail: 'Zero NaN / negative balances across USD, QIIQ, QST & Scrap' });
    // 4. Signed receipt integrity
    const receiptsOk = this.entries.every(e => typeof e.receiptId === 'string' && e.receiptId.startsWith('PLG-'));
    checks.push({ id: 'RECEIPT_SIGS', ok: receiptsOk, detail: `${this.entries.length} ledger rows signed w/ FNV-1a receipts` });
    return { passed: checks.filter(c => c.ok).length, total: checks.length, allOk: checks.every(c => c.ok), checks };
  },

  record({ cat = 'AUM', asset = 'USD', delta = 0, balBefore = 0, balAfter = 0, fee = 0, note = '' }) {
    const t = new Date();
    const time = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}:${String(t.getSeconds()).padStart(2, '0')}`;
    const ts = Date.now();
    const id = this.seq++;
    const receiptId = `PLG-${this._hash(`${id}|${ts}|${cat}|${asset}|${delta}|${balAfter}|${note}`)}`;
    this.entries.unshift({
      id, ts, time, cat, asset,
      delta: asset === 'QIIQ' ? Number(Number(delta).toFixed(4)) : Math.round(Number(delta) || 0),
      balBefore: asset === 'QIIQ' ? Number(Number(balBefore).toFixed(4)) : Math.round(Number(balBefore) || 0),
      balAfter: asset === 'QIIQ' ? Number(Number(balAfter).toFixed(4)) : Math.round(Number(balAfter) || 0),
      fee: Number(fee) || 0,
      note: String(note || ''),
      receiptId
    });
    if (this.entries.length > 120) this.entries.pop();
    this.save();
  },

  sampleEquity(force = false) {
    const nlv = this.getNetLiqValue();
    if (nlv > this.peakNlv) this.peakNlv = nlv;
    if (this.peakNlv > 0) {
      const dd = Math.max(0, ((this.peakNlv - nlv) / this.peakNlv) * 100);
      if (dd > this.maxDrawdownPct) this.maxDrawdownPct = dd;
    }
    const last = this.equityCurve[this.equityCurve.length - 1];
    if (force || !last || Math.abs(nlv - last) >= 50 || this.equityCurve.length < 2) {
      this.equityCurve.push(nlv);
      if (this.equityCurve.length > 40) this.equityCurve.shift();
      this.save();
    }
  },

  tick(dt) {
    this.sampleTimer += dt;
    if (this.sampleTimer >= 8.0) {
      this.sampleTimer = 0;
      this.sampleEquity(false);
    }
  },

  buildEquitySvg() {
    const pts = this.equityCurve.length >= 2 ? this.equityCurve : [this.getNetLiqValue(), this.getNetLiqValue()];
    const min = Math.min(...pts), max = Math.max(...pts);
    const span = Math.max(1, max - min);
    const coords = pts.map((v, i) => {
      const x = (i / Math.max(1, pts.length - 1)) * 280;
      const y = 78 - ((v - min) / span) * 68;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    const up = pts[pts.length - 1] >= pts[0];
    const stroke = up ? '#00e676' : '#f87171';
    return `<svg class="pl-curve-svg" viewBox="0 0 280 86" preserveAspectRatio="none">
      <line x1="0" y1="78" x2="280" y2="78" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
      <line x1="0" y1="44" x2="280" y2="44" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3,3" stroke-width="1"/>
      <polyline fill="none" stroke="${stroke}" stroke-width="2.2" points="${coords}"/>
    </svg>`;
  },

  fmtDelta(e) {
    const sign = e.delta >= 0 ? '+' : '';
    if (e.asset === 'USD') return `${sign}$${e.delta.toLocaleString()}`;
    if (e.asset === 'QIIQ') return `${sign}${e.delta.toFixed(3)} QIIQ`;
    return `${sign}${e.delta.toLocaleString()} ${e.asset}`;
  },

  fmtBal(e) {
    if (e.asset === 'USD') return `$${e.balAfter.toLocaleString()}`;
    if (e.asset === 'QIIQ') return `${e.balAfter.toFixed(2)} QIIQ`;
    return `${e.balAfter.toLocaleString()} ${e.asset}`;
  },

  toCSV() {
    const header = 'id,time,category,asset,delta,balBefore,balAfter,fee,receiptId,note';
    const rows = this.entries.map(e => [
      e.id, e.time, e.cat, e.asset, e.delta, e.balBefore, e.balAfter, e.fee, e.receiptId,
      `"${String(e.note || '').replace(/"/g, '""')}"`
    ].join(','));
    return [header, ...rows].join('\n');
  },

  renderTab(body) {
    this.sampleEquity(false);
    const snap = this.getSnapshot();
    const ta = this.getTradeAnalytics();
    const audit = this.verifyInvariants();
    const filtered = this.entries.filter(e => {
      if (this.filterCat === 'ALL') return true;
      if (this.filterCat === 'TRADE') return e.cat === 'TRADE';
      if (this.filterCat === 'USD') return e.asset === 'USD';
      if (this.filterCat === 'QIIQ') return e.asset === 'QIIQ' || e.asset === 'QST';
      if (this.filterCat === 'SCRAP') return e.asset === 'SCRAP';
      return true;
    });

    body.innerHTML = `
      <div class="pl-audit-bar ${audit.allOk ? 'ok' : 'warn'}">
        <span>${audit.allOk ? '✓' : '⚠️'} ACCOUNTING RECONCILIATION: ${audit.passed}/${audit.total} MATHEMATICAL INVARIANTS VERIFIED</span>
        <span style="font-size:9.5px;opacity:0.9;">NLV = Free Cash + Locked Margin + Unrealized Net P&amp;L</span>
      </div>

      <div class="pl-wallet-grid">
        <div class="pl-wcard" style="border-color:rgba(70,210,120,0.45);">
          <span>NET LIQ VALUE (USD)</span>
          <b style="color:#46d278;">$${snap.netLiqValue.toLocaleString()}</b>
          <small>Free $${snap.freeCash.toLocaleString()} • Locked $${snap.lockedMargin.toLocaleString()}</small>
        </div>
        <div class="pl-wcard" style="border-color:rgba(0,242,254,0.42);">
          <span>QIIQ &amp; SEASON WALLET</span>
          <b style="color:#00f2fe;">${snap.qiiqBal.toFixed(2)} QIIQ</b>
          <small>${snap.qstBal.toLocaleString()} QST • 4-dec Fixed Precision</small>
        </div>
        <div class="pl-wcard" style="border-color:rgba(251,191,36,0.40);">
          <span>SCRAP &amp; EXPOSURE</span>
          <b style="color:#fbbf24;">${snap.scrapBal.toLocaleString()} SCRAP</b>
          <small>Gross Exposure: ${snap.exposurePct.toFixed(1)}% of NLV</small>
        </div>
        <div class="pl-wcard" style="border-color:rgba(192,132,252,0.40);">
          <span>PEAK NLV &amp; DRAWDOWN</span>
          <b style="color:#c084fc;">$${snap.peakNlv.toLocaleString()}</b>
          <small>Max Drawdown: ${snap.maxDrawdownPct.toFixed(2)}%</small>
        </div>
      </div>

      <div class="pl-analytics-grid">
        <div class="pl-panel">
          <div style="display:flex;justify-content:space-between;font-family:monospace;font-size:10px;font-weight:900;color:#7dd3fc;">
            <span>LIVE NLV EQUITY CURVE (${this.equityCurve.length} PTS)</span>
            <span style="color:${snap.unrealizedPnl >= 0 ? '#00e676' : '#f87171'};">Unr: ${snap.unrealizedPnl >= 0 ? '+' : ''}$${snap.unrealizedPnl.toLocaleString()}</span>
          </div>
          ${this.buildEquitySvg()}
          <div style="font-family:monospace;font-size:9.5px;color:#94a3b8;margin-top:4px;">
            ${audit.checks.map(c => `<span style="margin-right:8px;color:${c.ok ? '#4ade80' : '#f87171'};">${c.ok ? '✓' : '✗'} ${c.id}</span>`).join('')}
          </div>
        </div>
        <div class="pl-panel">
          <div style="font-family:monospace;font-size:10px;font-weight:900;color:#fbbf24;margin-bottom:4px;">TRADE DESK PERFORMANCE ANALYTICS</div>
          <div class="pl-kv"><span>Closed Trades (W / L)</span><b>${ta.totalTrades} (${ta.wins}W / ${ta.losses}L • ${ta.winRate.toFixed(1)}%)</b></div>
          <div class="pl-kv"><span>Realized Net P&amp;L</span><b style="color:${ta.netRealized >= 0 ? '#00e676' : '#f87171'};">${ta.netRealized >= 0 ? '+' : ''}$${ta.netRealized.toLocaleString()}</b></div>
          <div class="pl-kv"><span>Profit Factor (GrossW / GrossL)</span><b style="color:#00f2fe;">${ta.profitFactor >= 99 ? '∞' : ta.profitFactor.toFixed(2)}×</b></div>
          <div class="pl-kv"><span>Expectancy / Avg Win / Avg Loss</span><b>${ta.expectancy >= 0 ? '+' : ''}$${ta.expectancy.toLocaleString()} ($${ta.avgWin.toLocaleString()} / -$${ta.avgLoss.toLocaleString()})</b></div>
          <div class="pl-kv"><span>Execution Fees Paid (5 bps)</span><b style="color:#fbbf24;">$${ta.totalFees.toLocaleString()}</b></div>
        </div>
      </div>

      <div class="pl-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:7px;">
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            ${[['ALL','ALL'],['TRADE','TRADES'],['USD','USD / AUM'],['QIIQ','QIIQ / QST'],['SCRAP','SCRAP']].map(([k,lbl]) =>
              `<button class="qiiq-cat-btn ${this.filterCat === k ? 'active' : ''}" data-pl-cat="${k}">${lbl}</button>`
            ).join('')}
          </div>
          <div style="display:flex;gap:5px;">
            <button class="qiiq-btn sm primary" id="pl-copy-csv">📄 Copy CSV</button>
            <button class="qiiq-btn sm" id="pl-copy-json">📋 Copy Signed JSON</button>
          </div>
        </div>
        <div class="pl-tx-wrap">
          <table class="pl-tx-table">
            <thead>
              <tr><th>TIME</th><th>TYPE</th><th>DELTA</th><th>BAL AFTER</th><th>FEE</th><th>NOTE</th><th>RECEIPT</th></tr>
            </thead>
            <tbody>
              ${filtered.length ? filtered.slice(0, 45).map(e => `
                <tr>
                  <td style="color:#64748b;">${e.time}</td>
                  <td><span class="qiiq-tx-k">${e.cat}</span></td>
                  <td style="font-weight:900;color:${e.delta >= 0 ? '#4ade80' : '#f87171'};">${this.fmtDelta(e)}</td>
                  <td style="color:#e2e8f0;">${this.fmtBal(e)}</td>
                  <td style="color:#fbbf24;">${e.fee > 0 ? `$${e.fee}` : '—'}</td>
                  <td>${e.note}</td>
                  <td style="color:#38bdf8;font-size:9px;">${e.receiptId}</td>
                </tr>
              `).join('') : '<tr><td colspan="7" style="text-align:center;color:#64748b;padding:12px;">No transactions in this filter yet — execute a trade, claim a mission, or mine a QIIQ block to populate the double-entry ledger!</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>`;

    body.querySelectorAll('[data-pl-cat]').forEach(btn => {
      btn.onclick = () => { this.filterCat = btn.dataset.plCat; this.renderTab(body); };
    });
    const csvBtn = document.getElementById('pl-copy-csv');
    if (csvBtn) csvBtn.onclick = () => {
      const csv = this.toCSV();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(csv).then(() => showToast('📄 Copied Unified Portfolio Ledger CSV!')).catch(() => {});
      }
    };
    const jsonBtn = document.getElementById('pl-copy-json');
    if (jsonBtn) jsonBtn.onclick = () => {
      const payload = JSON.stringify({ snapshot: snap, analytics: ta, audit, entries: this.entries }, null, 2);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(payload).then(() => showToast('📋 Copied Signed Portfolio Analytics JSON!')).catch(() => {});
      }
    };
  }
};
PortfolioLedger.load();

// =========================================================================
// 9J. INTERACTIVE B1 SUBWAY 4/5 EXPRESS DESTINATION PICKER (Step 51!)
// =========================================================================
const subwayModal = document.getElementById('subway-modal');
const SUBWAY_DESTINATIONS = [
  { id: 'trinity', spot: 'tunnelWest', icon: '⛪', name: 'Trinity Church Safe Zone', tag: 'SAFE ZONE • 0 RAD', sub: 'B1 West Tunnel exit, Safe-Zone Recycler & rapid health regen', color: '#4cd964' },
  { id: 'fulton',  spot: 'fultonInt',  icon: '🏛️', name: 'Fulton Center Oculus Hub', tag: 'OCULUS CONCOURSE',  sub: '12-ribbed glass oculus dome, OMNY kiosks & North subway hub', color: '#38bdf8' },
  { id: 'harbor',  spot: 'harbor',     icon: '🚤', name: 'Battery Park Harbor & Pier', tag: 'RHIB • FISHING',  sub: 'Harbor RHIB Speedboat, Waterfront Minicopter & Cargo Ship dock', color: '#00f2fe' },
  { id: 'qihq',    spot: 'qiHQ',       icon: '💻', name: 'QuantInvests.com HQ',       tag: '2F TRADING & LAB',sub: '2-Story HQ Trading Floor, 18-Part AI Hardware Lab & Live Trade Desk', color: '#00e676' },
  { id: 'fed',     spot: 'fedVault',    icon: '🏦', name: 'Federal Reserve Vault',     tag: 'TIER 3 VAULT',    sub: '33 Liberty St Red Keycard Sovereign Gold Vault & Fortress Compound', color: '#f5c841' },
  { id: 'dumbo',   spot: 'dumbo',       icon: '🌉', name: 'Brooklyn DUMBO Plaza',      tag: 'EAST RIVER EXP',  sub: 'Cross East River to Brooklyn Empire Stores, Clocktower & Bonus GPU', color: '#fb923c' },
  { id: 'cpark',   spot: 'centralPark', icon: '🌳', name: 'Central Park (59th St / Mall)', tag: 'SAFE SANCTUARY', sub: 'American Elm Mall, Gapstow Stone Bridge, Bethesda Fountain & Bow Bridge', color: '#4ade80' }
];

const SubwayPicker = {
  open(doorsOpen = true) {
    if (!subwayModal) return;
    closeAllModals('subway');
    clearHeldKeys();
    const sub = document.getElementById('subway-sub-lbl');
    if (sub) {
      sub.textContent = doorsOpen
        ? '4/5 Express Doors Open at Wall St Platform — Choose Your Stop!'
        : 'Wall St Station Dispatch — Choose Your 4/5 Express Destination!';
    }
    const grid = document.getElementById('subway-dest-grid');
    if (grid) {
      grid.innerHTML = SUBWAY_DESTINATIONS.map(d => {
        const sp = typeof SPOTS !== 'undefined' ? SPOTS[d.spot] : null;
        const dist = sp ? `${Math.round(Math.hypot(sp.x - player.x, sp.z - player.z))}m` : '';
        return `
          <button class="mta-stop-btn" data-spot="${d.spot}" data-name="${d.name}">
            <div class="mta-stop-top">
              <span style="font-size:13px; font-weight:900; color:#fff;">${d.icon} ${d.name}</span>
              <span class="mta-stop-tag" style="border-color:${d.color}; color:${d.color};">${d.tag}</span>
            </div>
            <div style="font-size:10.5px; color:#cbd5e1; line-height:1.35;">${d.sub}</div>
            <div style="display:flex; justify-content:space-between; font-family:monospace; font-size:9.5px; color:#94a3b8; margin-top:2px;">
              <span>Distance: ${dist}</span>
              <span style="color:#4ade80; font-weight:800;">BOARD (4)(5) →</span>
            </div>
          </button>
        `;
      }).join('');
      grid.querySelectorAll('.mta-stop-btn').forEach(btn => {
        btn.onclick = () => this.rideTo(btn.dataset.spot, btn.dataset.name);
      });
    }
    subwayModal.classList.add('open');
    if (typeof SoundFX !== 'undefined') SoundFX.subwayChime();
  },
  close() {
    if (subwayModal) subwayModal.classList.remove('open');
  },
  rideTo(spotKey, label) {
    this.close();
    const s = typeof SPOTS !== 'undefined' ? SPOTS[spotKey] : null;
    if (!s) return;
    if (typeof SoundFX !== 'undefined') SoundFX.subwayChime();
    const fade = document.getElementById('travel-fade');
    const title = document.getElementById('travel-title');
    const sub = document.getElementById('travel-sub');
    if (title) title.textContent = 'MTA (4)(5) EXPRESS TRANSIT';
    if (sub) sub.textContent = `ARRIVING AT ${(label || s.label).toUpperCase()}...`;
    if (fade) fade.classList.add('show');
    setTimeout(() => {
      if (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar) DriveSystem.exit(true);
      player.x = s.x; player.footY = s.y; player.smoothFootY = s.y; player.z = s.z;
      if (typeof snapPlayerHeading === 'function') snapPlayerHeading(s.yaw, s.pitch);
      [orbit.targetX, orbit.targetY, orbit.targetZ, orbit.yaw, orbit.pitch, orbit.dist] = s.orbit;
      setMode('fps');
      showToast(`🚇 4/5 EXPRESS ARRIVED: ${(label || s.label).toUpperCase()}!`);
      setTimeout(() => { if (fade) fade.classList.remove('show'); }, 240);
    }, 340);
  }
};
const swClose = document.getElementById('subway-close');
if (swClose) swClose.onclick = () => SubwayPicker.close();
const swMap = document.getElementById('subway-open-map');
if (swMap) swMap.onclick = () => { SubwayPicker.close(); toggleMap(true); };
if (subwayModal) subwayModal.onclick = e => { if (e.target === subwayModal) SubwayPicker.close(); };

// =========================================================================
// 19. QUANTINVESTS HQ — 3F LINUX & SYSTEMS ENGINEERING FLOOR (Step 54!)
// Inspired by Simple Stacks:
//   Video 1 (a7_8o-aswbk): Linux Basics & File System (Kernel, Distros, /, /etc, /var, /home, Paths)
//   Video 2 (ry4wZH3VYV4): 20 Must-Know Linux Commands (pwd, ls, cd, mkdir, touch, cp, mv, rm,
//                          cat, less, tail, grep, pipes |, find, chmod, sudo, apt, ps, kill, df, man)
// =========================================================================
const engModal = document.getElementById('eng-modal');
const ENG_STORAGE_KEY = 'quantinvests_eng3f_v1';

const ENG_FS_DIRS = [
  { path: '/',          role: 'Root Directory',        color: '#00e676', desc: 'The top of the entire inverted Linux file system tree. Every drive, config, log, and user folder branches down from / (no C:\\ drive letters!).', sampleCmd: 'ls /' },
  { path: '/bin',       role: 'Essential Binaries',    color: '#38bdf8', desc: 'Core executable programs available to all users (ls, cp, mv, cat, grep, bash). Runs even in single-user recovery mode.', sampleCmd: 'ls /bin' },
  { path: '/etc',       role: 'System Configurations', color: '#f5c841', desc: 'Plain-text configuration files for the OS and servers (hostname, hosts, quant.conf, nginx, ssh). Think "Editable Text Config".', sampleCmd: 'cat /etc/quant.conf' },
  { path: '/var/log',   role: 'Variable Data & Logs',  color: '#ff6b6b', desc: 'Files that grow continuously while the system runs — application logs, trading feed telemetry, databases, and queues.', sampleCmd: 'tail /var/log/trading.log' },
  { path: '/home/quant',role: 'User Home Workspace',   color: '#4ade80', desc: 'Personal directory (~) for user scripts, repos, and hidden dotfiles (like .bashrc or .alpha_key) revealed via ls -a.', sampleCmd: 'ls -la /home/quant' },
  { path: '/proc',      role: 'Virtual Kernel Info',   color: '#a855f7', desc: 'In-memory virtual files created live by the Linux Kernel exposing CPU cores, RAM, uptime, and running process IDs.', sampleCmd: 'cat /proc/cpuinfo' },
  { path: '/tmp',       role: 'Temporary Scratch',     color: '#94a3b8', desc: 'World-writable scratch directory for ephemeral build artifacts and temporary sockets (cleared on reboot).', sampleCmd: 'ls /tmp' }
];

const ENG_20_COMMANDS = [
  { cat: 'Navigation',  cmd: 'pwd',        syntax: 'pwd',                                   desc: 'Print Working Directory — shows your exact absolute path in the tree.' },
  { cat: 'Navigation',  cmd: 'ls',         syntax: 'ls -la /home/quant',                    desc: 'List directory contents (-l permissions/sizes, -a hidden dotfiles).' },
  { cat: 'Navigation',  cmd: 'cd',         syntax: 'cd /etc  |  cd ..  |  cd ~',            desc: 'Change Directory using absolute (/etc) or relative (..) paths.' },
  { cat: 'Files',       cmd: 'mkdir',      syntax: 'mkdir alpha',                           desc: 'Make a new directory inside your current or target path.' },
  { cat: 'Files',       cmd: 'touch',      syntax: 'touch bot.sh',                          desc: 'Create an empty file (or update an existing file\'s timestamp).' },
  { cat: 'Files',       cmd: 'cp',         syntax: 'cp deploy.sh deploy.bak',               desc: 'Copy a file from source path to destination path.' },
  { cat: 'Files',       cmd: 'mv',         syntax: 'mv bot.sh alpha/bot.sh',                desc: 'Move or rename a file or directory.' },
  { cat: 'Files',       cmd: 'rm',         syntax: 'rm /tmp/session.tmp',                   desc: 'Remove (delete) a file permanently from the filesystem.' },
  { cat: 'Reading',     cmd: 'cat',        syntax: 'cat /etc/quant.conf',                   desc: 'Concatenate & print the full contents of a file to stdout.' },
  { cat: 'Reading',     cmd: 'less',       syntax: 'less /var/log/trading.log',             desc: 'Page through long log files without flooding your terminal.' },
  { cat: 'Reading',     cmd: 'tail',       syntax: 'tail /var/log/trading.log',             desc: 'Inspect the last lines of a file (essential for live server logs!).' },
  { cat: 'Search',      cmd: 'grep',       syntax: 'grep ERROR /var/log/trading.log',       desc: 'Search lines matching a text pattern inside files or piped output.' },
  { cat: 'Search',      cmd: '|',          syntax: 'cat /var/log/trading.log | grep ERROR', desc: 'Pipe operator — sends stdout of one command into stdin of the next.' },
  { cat: 'Search',      cmd: 'find',       syntax: 'find / -name "*.key"',                  desc: 'Recursively search the filesystem tree by filename pattern.' },
  { cat: 'Permissions', cmd: 'chmod',      syntax: 'chmod 600 /home/quant/.alpha_key',      desc: 'Change Mode — octal (r=4,w=2,x=1) or +x permissions on files.' },
  { cat: 'Admin',       cmd: 'sudo',       syntax: 'sudo apt update',                       desc: 'Superuser Do — elevate privileges to execute admin commands as root.' },
  { cat: 'Admin',       cmd: 'apt',        syntax: 'sudo apt update',                       desc: 'Debian/Ubuntu package manager for updating & installing Linux software.' },
  { cat: 'Monitoring',  cmd: 'ps',         syntax: 'ps aux',                                desc: 'Process Status — snapshot all running processes, PIDs & CPU usage.' },
  { cat: 'Monitoring',  cmd: 'kill',       syntax: 'kill 4092',                             desc: 'Send a termination signal to stop a misbehaving process by PID.' },
  { cat: 'Monitoring',  cmd: 'df',         syntax: 'df -h',                                 desc: 'Disk Free — inspect mounted storage capacity in human-readable GB.' },
  { cat: 'Docs',        cmd: 'man',        syntax: 'man grep',                              desc: 'Manual Pages — open built-in Linux documentation for any command.' },
  { cat: 'Pro Ops',     cmd: 'free',       syntax: 'free -h',                               desc: 'Inspect ECC RAM usage, buffers & Linux page cache in human units.' },
  { cat: 'Pro Ops',     cmd: 'ss',         syntax: 'ss -tulnp',                             desc: 'Socket Statistics — audit open TCP/UDP ports & listening daemons.' },
  { cat: 'Pro Ops',     cmd: 'systemctl',  syntax: 'sudo systemctl restart quant-router',   desc: 'Control systemd daemons (status, restart, enable) on Linux servers.' },
  { cat: 'Pro Ops',     cmd: 'curl',       syntax: 'curl http://localhost:8080/health',     desc: 'Probe local/remote HTTP APIs & microservice health endpoints from CLI.' },
  { cat: 'Pro Ops',     cmd: 'wc',         syntax: 'cat /var/log/trading.log | grep ERROR | wc -l', desc: 'Word/Line Count — count matching log entries inside a pipeline.' },
  { cat: 'Pro Ops',     cmd: '>',          syntax: 'grep ERROR /var/log/trading.log > /tmp/errors.txt', desc: 'Redirect stdout into a file (> overwrite, >> append) for forensics.' }
];

const ENG_PRO_OPS_CARDS = [
  {
    title: '🔐 Octal Permissions Decoder (r=4, w=2, x=1)',
    color: '#f5c841',
    body: 'Every Linux file has 3 permission triads: Owner / Group / Others. Add Read (4) + Write (2) + Execute (1) per digit:\n• 600 (-rw-------): Private SSH & trading API keys (owner only!)\n• 644 (-rw-r--r--): Standard config files (/etc/quant.conf)\n• 755 (-rwxr-xr-x): Executable scripts & system binaries (deploy.sh)\n• 700 (-rwx------): Private owner-only scripts & directories',
    cmd: 'chmod 600 /home/quant/.alpha_key && ls -la /home/quant'
  },
  {
    title: '⛓️ Pipes (|), Redirection (>, >>) & Chaining (&&)',
    color: '#00f2fe',
    body: 'The Unix Philosophy chains small single-purpose tools into live data pipelines:\n• cmd1 | cmd2 — streams stdout of cmd1 straight into stdin of cmd2\n• cmd > file — overwrites file with output (great for incident exports)\n• cmd >> file — appends without wiping existing lines\n• cmd1 && cmd2 — runs cmd2 ONLY if cmd1 succeeded (exit 0)',
    cmd: 'cat /var/log/trading.log | grep ERROR > /tmp/errors.txt && cat /tmp/errors.txt'
  },
  {
    title: '⚡ Why Wall Street Runs PREEMPT_RT Linux',
    color: '#00e676',
    body: 'Electronic exchanges (NYSE, Nasdaq, CME) & quant funds run Linux with real-time preemption, CPU core pinning (isolcpus), and 100GbE kernel-bypass NICs to hold tick-to-trade latency under 15 microseconds.\n• /proc/cpuinfo & free -h verify bare-metal CPU/ECC RAM\n• ip a & ping verify 100GbE co-location fiber RTT (11µs)',
    cmd: 'ip a && ping nyse-colo-feed.internal'
  },
  {
    title: '🛡️ systemd, journalctl & Socket Auditing (ss)',
    color: '#a855f7',
    body: 'Modern Linux servers manage background daemons via systemd (PID 1):\n• systemctl status / restart <svc> controls production order routers\n• journalctl -u <svc> inspects structured daemon logs\n• ss -tulnp verifies ONLY authorized ports (22, 443, 8080, 9090) listen\n• curl probes local /health endpoints during incident response',
    cmd: 'ss -tulnp && curl http://localhost:8080/health'
  }
];

const ENG_TASKS = [
  {
    id: 'fs_root', num: 1, video: 'Video 1 • File System',
    title: 'Orient in Linux Root (/)',
    goal: 'Run pwd to confirm your working directory and ls / to inspect the top-level Linux hierarchy.',
    hintCmd: 'ls /', altCmd: 'pwd',
    reward: { scrap: 60, tech: 0, gpu: 0, fiber: 0, cash: 15000 },
    check: st => st.ranPwd && st.ranLsRoot
  },
  {
    id: 'fs_etc', num: 2, video: 'Video 1 • /etc Configs',
    title: 'Audit /etc Quant Engine Config',
    goal: 'Navigate to /etc or read /etc/quant.conf with cat to verify the NYSE low-latency feed config.',
    hintCmd: 'cat /etc/quant.conf', altCmd: 'cd /etc',
    reward: { scrap: 75, tech: 1, gpu: 0, fiber: 0, cash: 20000 },
    check: st => st.readQuantConf
  },
  {
    id: 'cmd_files', num: 3, video: 'Video 2 • mkdir & touch',
    title: 'Scaffold Alpha Pipeline Folder',
    goal: 'Use mkdir (e.g. mkdir alpha) and touch (e.g. touch bot.sh) or cp to stage a new quant deployment.',
    hintCmd: 'mkdir alpha', altCmd: 'touch bot.sh',
    reward: { scrap: 80, tech: 1, gpu: 0, fiber: 0, cash: 25000 },
    check: st => st.ranMkdir && st.ranTouchOrCp
  },
  {
    id: 'cmd_grep', num: 4, video: 'Video 2 • grep & Pipes |',
    title: 'Isolate Trading Log Spike in /var/log',
    goal: 'Filter /var/log/trading.log for ERROR using grep or a pipe (cat /var/log/trading.log | grep ERROR).',
    hintCmd: 'cat /var/log/trading.log | grep ERROR', altCmd: 'tail /var/log/trading.log',
    reward: { scrap: 100, tech: 0, gpu: 0, fiber: 1, cash: 35000 },
    check: st => st.foundLogError
  },
  {
    id: 'cmd_find', num: 5, video: 'Video 2 • find & ls -a',
    title: 'Locate Hidden .alpha_key Credential',
    goal: 'Use find / -name "*.key" or ls -a /home/quant to uncover the hidden dotfile key.',
    hintCmd: 'find / -name "*.key"', altCmd: 'ls -a /home/quant',
    reward: { scrap: 100, tech: 0, gpu: 1, fiber: 0, cash: 40000 },
    check: st => st.foundHiddenKey
  },
  {
    id: 'cmd_chmod', num: 6, video: 'Video 2 • chmod Permissions',
    title: 'Grant Execute Permission on deploy.sh',
    goal: 'Make the quant deploy script executable using chmod +x /home/quant/deploy.sh (or chmod 755 deploy.sh).',
    hintCmd: 'chmod +x /home/quant/deploy.sh', altCmd: 'ls -l /home/quant',
    reward: { scrap: 110, tech: 1, gpu: 0, fiber: 0, cash: 45000 },
    check: st => st.chmodDeploy
  },
  {
    id: 'cmd_kill', num: 7, video: 'Video 2 • ps aux & kill',
    title: 'Terminate Runaway Rogue Bot (PID 4092)',
    goal: 'Run ps aux to spot rogue_arb_bot hogging 98.4% CPU, then stop it with kill 4092!',
    hintCmd: 'ps aux', altCmd: 'kill 4092',
    reward: { scrap: 140, tech: 0, gpu: 1, fiber: 0, cash: 60000 },
    check: st => st.killedRogue
  },
  {
    id: 'cmd_ops', num: 8, video: 'Video 2 • df, sudo apt & man',
    title: 'Disk Audit, Security Patch & Man Docs',
    goal: 'Run df -h (disk audit), sudo apt update (security patches), and man grep (Linux docs)!',
    hintCmd: 'df -h && sudo apt update', altCmd: 'man grep',
    reward: { scrap: 180, tech: 2, gpu: 1, fiber: 1, cash: 100000 },
    check: st => st.ranDf && st.ranApt && st.ranMan
  },
  {
    id: 'pro_key600', num: 9, video: 'Pro Ops • Octal 600',
    title: 'Harden Private Key (chmod 600)',
    goal: 'Lock /home/quant/.alpha_key to owner-only read/write using octal chmod 600 /home/quant/.alpha_key.',
    hintCmd: 'chmod 600 /home/quant/.alpha_key', altCmd: 'ls -la /home/quant',
    reward: { scrap: 120, tech: 1, gpu: 0, fiber: 0, cash: 50000 },
    check: st => st.hardenedKey
  },
  {
    id: 'pro_netram', num: 10, video: 'Pro Ops • free & ss',
    title: 'Audit ECC RAM & Open TCP Sockets',
    goal: 'Check 256GB ECC RAM with free -h and verify listening trading ports with ss -tulnp.',
    hintCmd: 'free -h', altCmd: 'ss -tulnp',
    reward: { scrap: 130, tech: 0, gpu: 0, fiber: 1, cash: 65000 },
    check: st => st.ranFree && st.ranSs
  },
  {
    id: 'pro_svc', num: 11, video: 'Pro Ops • curl & systemd',
    title: 'Health-Check & Restart Order Router',
    goal: 'Probe curl http://localhost:8080/health and restart the daemon via sudo systemctl restart quant-router.',
    hintCmd: 'curl http://localhost:8080/health', altCmd: 'sudo systemctl restart quant-router',
    reward: { scrap: 160, tech: 1, gpu: 1, fiber: 0, cash: 85000 },
    check: st => st.ranCurl && st.restartedRouter
  },
  {
    id: 'pro_pipeout', num: 12, video: 'Pro Ops • Pipe & Redirect',
    title: 'Export Incident Forensics (> or wc -l)',
    goal: 'Pipe errors to count (cat /var/log/trading.log | grep ERROR | wc -l) or redirect to /tmp/errors.txt (>) for +30% permanent HQ Yield!',
    hintCmd: 'cat /var/log/trading.log | grep ERROR > /tmp/errors.txt', altCmd: 'cat /var/log/trading.log | grep ERROR | wc -l',
    reward: { scrap: 280, tech: 2, gpu: 2, fiber: 2, cash: 250000 },
    check: st => st.exportedIncident
  },
  {
    id: 'audit_contract', num: 13, video: 'Syndicate Arc • Contract Audit',
    title: 'Inspect Legacy Token Contract',
    goal: 'Read /etc/legacy_token.contract and grep MIGRATE inside /var/log/token_audit.log to audit the Bellini v1 → v2 token migration.',
    hintCmd: 'cat /etc/legacy_token.contract', altCmd: 'grep MIGRATE /var/log/token_audit.log',
    reward: { scrap: 150, tech: 1, gpu: 0, fiber: 1, cash: 75000 },
    check: st => st.readLegacyContract && st.grepMigrateLog
  },
  {
    id: 'audit_migrate', num: 14, video: 'Syndicate Arc • v2 Migration',
    title: 'Sign v2 Token Migration Proof',
    goal: 'Export migration proof to /tmp/token_v2.sig using redirection (cat /var/log/token_audit.log | grep MIGRATE > /tmp/token_v2.sig).',
    hintCmd: 'cat /var/log/token_audit.log | grep MIGRATE > /tmp/token_v2.sig', altCmd: 'cat /tmp/token_v2.sig',
    reward: { scrap: 200, tech: 1, gpu: 1, fiber: 1, cash: 150000 },
    check: st => st.signedTokenMigration
  }
];

const EngFloorSystem = {
  tab: 'term', // 'term' | 'fs' | 'cmds'
  cwd: '/home/quant',
  done: {},
  flags: {
    ranPwd: false, ranLsRoot: false, readQuantConf: false, ranMkdir: false, ranTouchOrCp: false,
    foundLogError: false, foundHiddenKey: false, chmodDeploy: false, killedRogue: false,
    ranDf: false, ranApt: false, ranMan: false,
    hardenedKey: false, ranFree: false, ranSs: false, ranCurl: false, restartedRouter: false, exportedIncident: false,
    readLegacyContract: false, grepMigrateLog: false, signedTokenMigration: false
  },
  envVars: { USER: 'quant', HOME: '/home/quant', SHELL: '/bin/bash', QUANT_ENV: 'PROD_WALLST_3F', PATH: '/usr/local/bin:/usr/bin:/bin' },
  routerRestarts: 0,
  cmdHistory: [],
  histIdx: -1,
  termLines: [],
  vfs: null,
  procs: [],

  makeFreshVFS() {
    return {
      '/': { type: 'dir', children: ['bin', 'etc', 'var', 'home', 'proc', 'tmp'] },
      '/bin': { type: 'dir', children: ['bash', 'cat', 'cd', 'chmod', 'cp', 'df', 'find', 'grep', 'kill', 'less', 'ls', 'man', 'mkdir', 'mv', 'ps', 'pwd', 'rm', 'sudo', 'tail', 'touch'] },
      '/etc': { type: 'dir', children: ['quant.conf', 'hostname', 'hosts', 'legacy_token.contract'] },
      '/etc/quant.conf': { type: 'file', perm: '-rw-r--r--', size: 312, content: '# QuantInvests.com 3F Linux Trading Engine Config\nCLUSTER_NODE=wallst-hq-3f\nNYSE_FEED=100GbE-MULTICAST\nMAX_LATENCY_US=14\nAI_CORE_GPU=NVDA-TENSOR\nLOG_PATH=/var/log/trading.log' },
      '/etc/legacy_token.contract': { type: 'file', perm: '-rw-r-----', size: 348, content: '# Bellini Syndicate Legacy Token Contract (OFFLINE AUDIT SIM)\nCONTRACT_VER=v1_DEPRECATED\nNONCE_STATUS=REPLAY_EXPOSED\nOWNER=SYNDICATE_BROAD_ST\nTARGET_SPEC=v2_ED25519_MIGRATION\nSIGN_PROOF_PATH=/tmp/token_v2.sig' },
      '/etc/hostname': { type: 'file', perm: '-rw-r--r--', size: 15, content: 'wallst-hq-3f' },
      '/etc/hosts': { type: 'file', perm: '-rw-r--r--', size: 84, content: '127.0.0.1   localhost wallst-hq-3f\n10.40.0.11  nyse-colo-feed.internal' },
      '/var': { type: 'dir', children: ['log'] },
      '/var/log': { type: 'dir', children: ['trading.log', 'syslog', 'token_audit.log'] },
      '/var/log/token_audit.log': {
        type: 'file', perm: '-rw-r-----', size: 420,
        content: [
          '09:40:02 [AUDIT]    Scanning Bellini Syndicate legacy v1 contract...',
          '09:40:05 [CRITICAL] LEGACY_SIG_REPLAY detected on nonce bucket 0x04A',
          '09:40:09 [AUDIT]    MIGRATE_FLAG=READY_V2 -> export proof to /tmp/token_v2.sig',
          '09:40:11 [INFO]     v2 ED25519 migration preserves all verified balances.'
        ].join('\n')
      },
      '/var/log/trading.log': {
        type: 'file', perm: '-rw-r-----', size: 1840,
        content: [
          '09:30:01 [INFO]  NYSE opening bell feed synced (11.2us RTT)',
          '09:31:14 [INFO]  NVDA orderbook imbalance +1.82 sigma -> LONG queued',
          '09:32:08 [WARN]  CPU core 7 utilization elevated on quant-node-03',
          '09:32:44 [ERROR] PID 4092 rogue_arb_bot CPU 98.4% — NYSE feed latency spike 412us!',
          '09:32:51 [INFO]  Risk Sentinel throttled outbound orders until PID 4092 killed',
          '09:33:05 [ERROR] PID 4092 rogue_arb_bot runaway loop detected in /tmp/arb_spin'
        ].join('\n')
      },
      '/var/log/syslog': { type: 'file', perm: '-rw-r-----', size: 640, content: 'systemd[1]: Started QuantInvests 3F Linux Systems Cluster.\nkernel: Linux 6.12.0-quant-rt #1 SMP PREEMPT_RT x86_64' },
      '/home': { type: 'dir', children: ['quant'] },
      '/home/quant': { type: 'dir', children: ['README.txt', 'deploy.sh', '.alpha_key'] },
      '/home/quant/README.txt': { type: 'file', perm: '-rw-r--r--', size: 224, content: 'Welcome to QuantInvests HQ — 3F Linux & Systems Engineering Floor!\nUse the 20 Linux commands (pwd, ls, cd, mkdir, touch, cat, grep, find, chmod, ps, kill, df, sudo apt, man) to complete all 8 engineering tasks.' },
      '/home/quant/deploy.sh': { type: 'file', perm: '-rw-r--r--', size: 148, content: '#!/bin/bash\necho "Deploying QuantInvests 3F Low-Latency Order Router..."\n# Tip: run chmod +x deploy.sh so Linux allows executing this script!' },
      '/home/quant/.alpha_key': { type: 'file', perm: '-rw-------', size: 64, content: 'QI-3F-LINUX-MASTER-TOKEN-8841-OFFLINE-SIM' },
      '/proc': { type: 'dir', children: ['cpuinfo', 'uptime'] },
      '/proc/cpuinfo': { type: 'file', perm: '-r--r--r--', size: 192, content: 'model name : AMD EPYC 9654 96-Core Quant Server CPU\ncpu MHz    : 3700.000\nkernel     : Linux 6.12-quant-rt (Preemptible Real-Time)' },
      '/proc/uptime': { type: 'file', perm: '-r--r--r--', size: 32, content: '482914.52 1920441.18 (up 5 days, 14 hrs)' },
      '/tmp': { type: 'dir', children: ['session.tmp'] },
      '/tmp/session.tmp': { type: 'file', perm: '-rw-r--r--', size: 42, content: 'ephemeral_cache=ok' }
    };
  },

  makeFreshProcs() {
    return [
      { user: 'root',  pid: 1,    cpu: '0.1', mem: '0.4', cmd: '/sbin/init systemd' },
      { user: 'quant', pid: 1042, cpu: '6.2', mem: '14.8', cmd: '/opt/qi/quant_core --nvda-tensor' },
      { user: 'quant', pid: 2180, cpu: '4.5', mem: '5.1', cmd: '/opt/qi/nyse_multicast_feed --100gbe' },
      { user: 'quant', pid: 4092, cpu: '98.4', mem: '22.6', cmd: '/tmp/rogue_arb_bot --unbounded-loop' }
    ];
  },

  init() {
    this.vfs = this.makeFreshVFS();
    this.procs = this.makeFreshProcs();
    this.load();
    if (this.flags.killedRogue) this.procs = this.procs.filter(p => p.pid !== 4092);
    if (this.flags.chmodDeploy && this.vfs['/home/quant/deploy.sh']) this.vfs['/home/quant/deploy.sh'].perm = '-rwxr-xr-x';
    this.termLines = [
      { cls: 'ok',  txt: 'QuantInvests.com HQ — 3F Linux & Systems Engineering Floor (Ubuntu 24.04 LTS • Kernel 6.12-rt)' },
      { cls: 'dim', txt: 'Type real Linux commands below (try: pwd, ls /, cat /etc/quant.conf, ps aux, help) or click any Task Quick-Run chip!' }
    ];
    this.bindUI();
  },

  load() {
    try {
      const raw = localStorage.getItem(ENG_STORAGE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d && d.done) this.done = { ...d.done };
      if (d && d.flags) this.flags = { ...this.flags, ...d.flags };
    } catch (_) {}
  },

  save() {
    try {
      localStorage.setItem(ENG_STORAGE_KEY, JSON.stringify({ done: this.done, flags: this.flags }));
    } catch (_) {}
  },

  reset() {
    this.done = {};
    this.flags = {
      ranPwd: false, ranLsRoot: false, readQuantConf: false, ranMkdir: false, ranTouchOrCp: false,
      foundLogError: false, foundHiddenKey: false, chmodDeploy: false, killedRogue: false,
      ranDf: false, ranApt: false, ranMan: false,
      hardenedKey: false, ranFree: false, ranSs: false, ranCurl: false, restartedRouter: false, exportedIncident: false,
      readLegacyContract: false, grepMigrateLog: false, signedTokenMigration: false
    };
    this.routerRestarts = 0;
    this.cwd = '/home/quant';
    this.vfs = this.makeFreshVFS();
    this.procs = this.makeFreshProcs();
    this.termLines = [
      { cls: 'ok', txt: '3F Linux Engineering Lab reset cleanly. Ready for fresh certification!' }
    ];
    try { localStorage.removeItem(ENG_STORAGE_KEY); } catch (_) {}
  },

  getCompletedCount() {
    return ENG_TASKS.filter(t => !!this.done[t.id]).length;
  },

  getYieldMultiplier() {
    const c = this.getCompletedCount();
    if (c >= ENG_TASKS.length) return 1.30;
    return 1.0 + c * 0.02;
  },

  resolvePath(arg) {
    if (!arg || arg === '~') return '/home/quant';
    let raw = arg.startsWith('~') ? '/home/quant' + arg.slice(1) : (arg.startsWith('/') ? arg : (this.cwd === '/' ? '/' + arg : this.cwd + '/' + arg));
    const parts = raw.split('/').filter(Boolean);
    const out = [];
    for (const p of parts) {
      if (p === '.') continue;
      if (p === '..') out.pop();
      else out.push(p);
    }
    return '/' + out.join('/');
  },

  parentOf(p) {
    if (p === '/') return '/';
    const idx = p.lastIndexOf('/');
    return idx <= 0 ? '/' : p.slice(0, idx);
  },

  baseOf(p) {
    if (p === '/') return '/';
    const idx = p.lastIndexOf('/');
    return p.slice(idx + 1);
  },

  execSingle(rawCmd, stdinText = null) {
    const tokens = rawCmd.trim().match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) || [];
    if (!tokens.length) return { out: '', err: '' };
    const clean = tokens.map(t => t.replace(/^["']|["']$/g, ''));
    let cmd = clean[0];
    let args = clean.slice(1);
    let isSudo = false;
    if (cmd === 'sudo') {
      isSudo = true;
      if (!args.length) return { out: 'usage: sudo <command> (e.g. sudo apt update)', err: '' };
      cmd = args[0];
      args = args.slice(1);
    }

    if (cmd === 'help') {
      return { out: 'Linux & Pro Quant Ops Commands: pwd, ls [-la], cd, mkdir, touch, cp, mv, rm, cat, less, tail, head, grep, | (pipe), > / >> (redirect), find, chmod [600/755/+x], chown, sudo, apt, ps [aux], kill, top, df [-h], du [-sh], free [-h], ip a, ping, ss [-tulnp], curl, ssh, systemctl, journalctl, wc [-l], sort, uniq, echo, env, history, man, tree, uname, whoami, clear' };
    }
    if (cmd === 'echo') return { out: args.join(' ') };
    if (cmd === 'history') return { out: [...this.cmdHistory].reverse().map((c, i) => `${String(i + 1).padStart(3)}  ${c}`).join('\n') || '(empty history)' };
    if (cmd === 'env') return { out: Object.entries(this.envVars).map(([k, v]) => `${k}=${v}`).join('\n') };
    if (cmd === 'export') {
      if (args[0] && args[0].includes('=')) {
        const [k, ...rest] = args[0].split('=');
        this.envVars[k] = rest.join('=');
        return { out: `Exported ${k}=${this.envVars[k]}` };
      }
      return { out: 'usage: export KEY=VALUE' };
    }
    if (cmd === 'wc') {
      const targetArg = args.find(a => !a.startsWith('-'));
      let text = stdinText;
      if (targetArg) {
        const node = this.vfs[this.resolvePath(targetArg)];
        if (!node || node.type !== 'file') return { err: `wc: ${targetArg}: No such file` };
        text = node.content || '';
      }
      if (text == null) return { err: 'wc: provide a file or piped input (e.g. cat /var/log/trading.log | grep ERROR | wc -l)' };
      const lines = text ? text.split('\n').filter(Boolean) : [];
      const words = text.trim() ? text.trim().split(/\s+/).length : 0;
      if (stdinText != null) this.flags.exportedIncident = true;
      if (args.includes('-l')) return { out: `${lines.length}` };
      return { out: `${lines.length} lines  ${words} words  ${text.length} bytes` };
    }
    if (cmd === 'sort' || cmd === 'uniq') {
      const text = stdinText != null ? stdinText : (args[0] && this.vfs[this.resolvePath(args[0])] ? this.vfs[this.resolvePath(args[0])].content : null);
      if (text == null) return { err: `${cmd}: provide a file or piped input` };
      const arr = text.split('\n');
      return { out: (cmd === 'sort' ? [...arr].sort() : arr.filter((v, i) => i === 0 || v !== arr[i - 1])).join('\n') };
    }
    if (cmd === 'free') {
      this.flags.ranFree = true;
      return { out: '               total        used        free      shared  buff/cache   available\nMem:           256Gi        48Gi       164Gi       2.4Gi        44Gi       202Gi\nSwap:           16Gi       0.0Gi        16Gi' };
    }
    if (cmd === 'du') {
      const target = this.resolvePath(args.find(a => !a.startsWith('-')) || this.cwd);
      const sizes = { '/var/log': '2.4G', '/home/quant': '184M', '/etc': '12M', '/tmp': '4.0K', '/': '1.1T' };
      return { out: `${sizes[target] || '64K'}\t${target}` };
    }
    if (cmd === 'top' || cmd === 'htop') {
      const cpuPct = this.flags.killedRogue ? '10.8% us' : '99.2% us  [WARN: PID 4092!]';
      return { out: `top - wallst-hq-3f up 5 days, 14:22 | load avg: ${this.flags.killedRogue ? '0.42, 0.38, 0.35' : '8.94, 6.20, 3.12'}\n%Cpu(s): ${cpuPct} | MiB Mem: 262144 total, 206848 avail\n` + this.procs.map(p => `PID ${String(p.pid).padEnd(5)} ${p.user.padEnd(6)} CPU ${p.cpu.padStart(5)}%  MEM ${p.mem.padStart(4)}%  ${p.cmd}`).join('\n') };
    }
    if (cmd === 'ip' || cmd === 'ifconfig') {
      return { out: '1: lo: <LOOPBACK,UP> inet 127.0.0.1/8\n2: eth0: <BROADCAST,MULTICAST,UP> inet 10.40.0.22/24 (Mgmt 10GbE)\n3: eth1: <BROADCAST,MULTICAST,UP> inet 10.40.11.5/24 (NYSE Co-Lo 100GbE Fiber • Kernel-Bypass RDMA)' };
    }
    if (cmd === 'ping') {
      const host = args.find(a => !a.startsWith('-')) || 'nyse-colo-feed.internal';
      const rtt = host.includes('nyse') ? '0.011' : '0.420';
      return { out: `PING ${host} (10.40.0.11): 56 data bytes\n64 bytes from 10.40.0.11: icmp_seq=1 ttl=64 time=${rtt} ms\n64 bytes from 10.40.0.11: icmp_seq=2 ttl=64 time=${rtt} ms\n--- ${host} ping statistics: 0% packet loss, avg RTT ${rtt} ms ---` };
    }
    if (cmd === 'ss' || cmd === 'netstat') {
      this.flags.ranSs = true;
      return { out: 'Netid  State   Local Address:Port   Process\ntcp    LISTEN  0.0.0.0:22           users:(("sshd",pid=412))\ntcp    LISTEN  127.0.0.1:8080       users:(("quant-router",pid=1042))\ntcp    LISTEN  0.0.0.0:443          users:(("nginx-tls",pid=618))\ntcp    LISTEN  127.0.0.1:9090       users:(("prometheus",pid=814))' };
    }
    if (cmd === 'curl') {
      const url = args.find(a => !a.startsWith('-')) || 'http://localhost:8080/health';
      this.flags.ranCurl = true;
      const healthy = this.flags.killedRogue ? 'OPTIMAL' : 'DEGRADED_LATENCY_PID_4092';
      return { out: `HTTP/1.1 200 OK (${url})\n{"service":"quant-order-router","status":"${healthy}","rtt_us":${this.flags.killedRogue ? 11.2 : 412.6},"restarts":${this.routerRestarts},"gpu_cluster":"ONLINE"}` };
    }
    if (cmd === 'ssh') {
      const dest = args[0] || 'quant@nyse-colo-feed.internal';
      return { out: `SSH Ed25519 handshake verified (${dest}) — Mutual TLS & Zero-Trust bastion tunnel READY.` };
    }
    if (cmd === 'systemctl') {
      const action = (args[0] || 'status').toLowerCase();
      const svc = args[1] || 'quant-router';
      if (action === 'restart' || action === 'reload' || action === 'start') {
        if (!isSudo) return { err: `systemctl: interactive authentication required — run: sudo systemctl ${action} ${svc}` };
        this.routerRestarts++;
        this.flags.restartedRouter = true;
        return { out: `● ${svc}.service restarted cleanly (systemd exit=0, latency 11.2µs, active running).` };
      }
      return { out: `● ${svc}.service - QuantInvests 3F Low-Latency Order Router\n   Active: active (running) since 09:30:00 EST | Main PID: 1042 | Restarts: ${this.routerRestarts}` };
    }
    if (cmd === 'journalctl') {
      return { out: 'Dec 27 09:30:01 wallst-hq-3f quant-router[1042]: Bound 100GbE NIC eth1 (RDMA zero-copy)\nDec 27 09:32:44 wallst-hq-3f quant-router[1042]: WARN CPU contention detected from PID 4092\nDec 27 09:34:10 wallst-hq-3f systemd[1]: quant-router watchdog heartbeat OK' };
    }
    if (cmd === 'chown') {
      if (args.length < 2) return { err: 'chown: usage: chown user:group <file> (e.g. sudo chown quant:quant deploy.sh)' };
      return { out: `Updated ownership on ${this.resolvePath(args[1])} → ${args[0]}` };
    }
    if (cmd === 'clear') { this.termLines = []; return { out: '' }; }
    if (cmd === 'whoami') return { out: isSudo ? 'root' : 'quant' };
    if (cmd === 'uname') return { out: 'Linux wallst-hq-3f 6.12.0-quant-rt #1 SMP PREEMPT_RT x86_64 GNU/Linux' };
    if (cmd === 'pwd') {
      this.flags.ranPwd = true;
      return { out: this.cwd };
    }
    if (cmd === 'ls') {
      const flags = args.filter(a => a.startsWith('-')).join('');
      const targetArg = args.find(a => !a.startsWith('-'));
      const target = targetArg ? this.resolvePath(targetArg) : this.cwd;
      const node = this.vfs[target];
      if (!node) return { err: `ls: cannot access '${targetArg || target}': No such file or directory` };
      if (target === '/') this.flags.ranLsRoot = true;
      if (node.type === 'file') return { out: flags.includes('l') ? `${node.perm} 1 quant quant ${String(node.size).padStart(5)} ${this.baseOf(target)}` : this.baseOf(target) };
      const showAll = flags.includes('a');
      const longFmt = flags.includes('l');
      const kids = node.children.filter(name => showAll || !name.startsWith('.'));
      if (showAll && target === '/home/quant') this.flags.foundHiddenKey = true;
      if (!longFmt) return { out: kids.map(k => { const cp = target === '/' ? '/' + k : target + '/' + k; return (this.vfs[cp] && this.vfs[cp].type === 'dir') ? k + '/' : k; }).join('   ') || '(empty)' };
      const rows = (showAll ? ['.', '..'] : []).concat(kids).map(k => {
        if (k === '.' || k === '..') return `drwxr-xr-x 2 quant quant  4096 ${k}`;
        const cp = target === '/' ? '/' + k : target + '/' + k;
        const cn = this.vfs[cp] || { type: 'file', perm: '-rw-r--r--', size: 64 };
        const perm = cn.type === 'dir' ? 'drwxr-xr-x' : (cn.perm || '-rw-r--r--');
        const sz = cn.type === 'dir' ? 4096 : (cn.size || 64);
        return `${perm} 1 quant quant ${String(sz).padStart(5)} ${k}${cn.type === 'dir' ? '/' : ''}`;
      });
      return { out: rows.join('\n') };
    }
    if (cmd === 'cd') {
      const target = this.resolvePath(args[0] || '~');
      const node = this.vfs[target];
      if (!node) return { err: `cd: ${args[0]}: No such file or directory` };
      if (node.type !== 'dir') return { err: `cd: ${args[0]}: Not a directory` };
      this.cwd = target;
      return { out: `Switched working directory → ${this.cwd}` };
    }
    if (cmd === 'tree') {
      const root = this.resolvePath(args[0] || '/');
      const lines = [root];
      const walk = (p, pref) => {
        const n = this.vfs[p];
        if (!n || n.type !== 'dir') return;
        n.children.forEach((k, i) => {
          const last = i === n.children.length - 1;
          const cp = p === '/' ? '/' + k : p + '/' + k;
          lines.push(`${pref}${last ? '└── ' : '├── '}${k}${this.vfs[cp] && this.vfs[cp].type === 'dir' ? '/' : ''}`);
          if (this.vfs[cp] && this.vfs[cp].type === 'dir' && p.split('/').length < 3) walk(cp, pref + (last ? '    ' : '│   '));
        });
      };
      walk(root, '');
      if (root === '/') this.flags.ranLsRoot = true;
      return { out: lines.join('\n') };
    }
    if (cmd === 'mkdir') {
      if (!args[0]) return { err: 'mkdir: missing directory name (e.g. mkdir alpha)' };
      const target = this.resolvePath(args[0]);
      const par = this.parentOf(target), base = this.baseOf(target);
      if (!this.vfs[par] || this.vfs[par].type !== 'dir') return { err: `mkdir: cannot create '${args[0]}': parent missing` };
      if (!this.vfs[target]) {
        this.vfs[target] = { type: 'dir', children: [] };
        if (!this.vfs[par].children.includes(base)) this.vfs[par].children.push(base);
      }
      this.flags.ranMkdir = true;
      return { out: `Created directory ${target}` };
    }
    if (cmd === 'touch') {
      if (!args[0]) return { err: 'touch: missing file name (e.g. touch bot.sh)' };
      const target = this.resolvePath(args[0]);
      const par = this.parentOf(target), base = this.baseOf(target);
      if (!this.vfs[par] || this.vfs[par].type !== 'dir') return { err: `touch: cannot touch '${args[0]}': No such directory` };
      if (!this.vfs[target]) {
        this.vfs[target] = { type: 'file', perm: '-rw-r--r--', size: 0, content: '# QuantInvests 3F script' };
        if (!this.vfs[par].children.includes(base)) this.vfs[par].children.push(base);
      }
      this.flags.ranTouchOrCp = true;
      return { out: `Created/updated file ${target}` };
    }
    if (cmd === 'cp' || cmd === 'mv') {
      if (args.length < 2) return { err: `${cmd}: usage: ${cmd} <source> <dest>` };
      const src = this.resolvePath(args[0]);
      let dst = this.resolvePath(args[1]);
      if (!this.vfs[src]) return { err: `${cmd}: cannot stat '${args[0]}': No such file` };
      if (this.vfs[dst] && this.vfs[dst].type === 'dir') dst = (dst === '/' ? '' : dst) + '/' + this.baseOf(src);
      const par = this.parentOf(dst), base = this.baseOf(dst);
      if (!this.vfs[par] || this.vfs[par].type !== 'dir') return { err: `${cmd}: destination directory not found` };
      this.vfs[dst] = { ...this.vfs[src] };
      if (!this.vfs[par].children.includes(base)) this.vfs[par].children.push(base);
      if (cmd === 'mv') {
        const sPar = this.parentOf(src), sBase = this.baseOf(src);
        if (this.vfs[sPar]) this.vfs[sPar].children = this.vfs[sPar].children.filter(c => c !== sBase);
        delete this.vfs[src];
      }
      this.flags.ranTouchOrCp = true;
      return { out: `${cmd === 'cp' ? 'Copied' : 'Moved'} ${src} → ${dst}` };
    }
    if (cmd === 'rm') {
      const targetArg = args.find(a => !a.startsWith('-'));
      if (!targetArg) return { err: 'rm: missing file operand' };
      const target = this.resolvePath(targetArg);
      if (target === '/' || target === '/etc' || target === '/var' || target === '/home') return { err: 'rm: safety guard blocked deleting system root directory!' };
      if (!this.vfs[target]) return { err: `rm: cannot remove '${targetArg}': No such file` };
      const par = this.parentOf(target), base = this.baseOf(target);
      if (this.vfs[par]) this.vfs[par].children = this.vfs[par].children.filter(c => c !== base);
      delete this.vfs[target];
      return { out: `Removed ${target}` };
    }
    if (cmd === 'cat' || cmd === 'less' || cmd === 'tail' || cmd === 'head') {
      const targetArg = args.find(a => !a.startsWith('-'));
      let text = stdinText;
      if (targetArg) {
        const target = this.resolvePath(targetArg);
        const node = this.vfs[target];
        if (!node || node.type !== 'file') return { err: `${cmd}: ${targetArg}: No such file` };
        if (target === '/etc/quant.conf') this.flags.readQuantConf = true;
        if (target === '/etc/legacy_token.contract') this.flags.readLegacyContract = true;
        if (target === '/home/quant/.alpha_key') this.flags.foundHiddenKey = true;
        text = node.content || '';
      }
      if (text == null) return { err: `${cmd}: missing file operand` };
      const lines = text.split('\n');
      if (cmd === 'tail') return { out: lines.slice(-4).join('\n') };
      if (cmd === 'head') return { out: lines.slice(0, 4).join('\n') };
      return { out: text };
    }
    if (cmd === 'grep') {
      const nonFlags = args.filter(a => !a.startsWith('-'));
      const pat = nonFlags[0];
      if (!pat) return { err: 'grep: usage: grep <pattern> [file]' };
      let text = stdinText;
      if (nonFlags[1]) {
        const target = this.resolvePath(nonFlags[1]);
        const node = this.vfs[target];
        if (!node || node.type !== 'file') return { err: `grep: ${nonFlags[1]}: No such file` };
        text = node.content || '';
      }
      if (text == null) return { err: 'grep: provide a file or pipe input (e.g. cat /var/log/trading.log | grep ERROR)' };
      const re = new RegExp(pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const hits = text.split('\n').filter(l => re.test(l));
      if (hits.some(l => l.includes('4092') || l.includes('ERROR'))) this.flags.foundLogError = true;
      if (hits.some(l => l.includes('MIGRATE_FLAG=READY_V2'))) this.flags.grepMigrateLog = true;
      return { out: hits.length ? hits.join('\n') : `(no matches for "${pat}")` };
    }
    if (cmd === 'find') {
      const rootArg = args[0] && !args[0].startsWith('-') ? args[0] : '.';
      const root = this.resolvePath(rootArg);
      const nameIdx = args.indexOf('-name');
      const pat = nameIdx >= 0 && args[nameIdx + 1] ? args[nameIdx + 1] : '*';
      const rx = new RegExp('^' + pat.replace(/\./g, '\\.').replace(/\*/g, '.*') + '$', 'i');
      const matches = Object.keys(this.vfs).filter(p => (root === '/' || p === root || p.startsWith(root + '/')) && rx.test(this.baseOf(p)));
      if (matches.some(m => m.includes('.alpha_key'))) this.flags.foundHiddenKey = true;
      return { out: matches.length ? matches.join('\n') : `(no files matching ${pat})` };
    }
    if (cmd === 'chmod') {
      if (args.length < 2) return { err: 'chmod: usage: chmod +x <file> or chmod 600 <file>' };
      const mode = args[0], target = this.resolvePath(args[1]);
      const node = this.vfs[target];
      if (!node) return { err: `chmod: cannot access '${args[1]}': No such file` };
      const octalMap = { '600': '-rw-------', '644': '-rw-r--r--', '700': '-rwx------', '755': '-rwxr-xr-x', '777': '-rwxrwxrwx' };
      if (octalMap[mode]) {
        node.perm = octalMap[mode];
      } else if (mode.includes('+x')) {
        node.perm = '-rwxr-xr-x';
      } else if (mode.includes('-x')) {
        node.perm = '-rw-r--r--';
      }
      if (target === '/home/quant/deploy.sh' && (mode.includes('+x') || mode === '755' || mode === '700' || mode === '777')) this.flags.chmodDeploy = true;
      if (target === '/home/quant/.alpha_key' && (mode === '600' || mode === '400')) this.flags.hardenedKey = true;
      return { out: `Updated permissions on ${target} → ${node.perm}` };
    }
    if (cmd === 'apt' || cmd === 'apt-get') {
      if (!isSudo) return { err: 'E: Could not open lock file — Permission denied. Re-run with: sudo apt update' };
      this.flags.ranApt = true;
      return { out: 'Hit:1 https://quantinvests-mirror.internal/ubuntu noble InRelease\nReading package lists... Done\n3F Linux Cluster security & low-latency kernel packages are UP TO DATE!' };
    }
    if (cmd === 'ps') {
      const hdr = 'USER     PID   %CPU  %MEM  COMMAND';
      const rows = this.procs.map(p => `${p.user.padEnd(8)} ${String(p.pid).padEnd(5)} ${p.cpu.padStart(5)} ${p.mem.padStart(5)}  ${p.cmd}`);
      return { out: [hdr, ...rows].join('\n') };
    }
    if (cmd === 'kill') {
      const pidArg = args.find(a => /^\d+$/.test(a));
      if (!pidArg) return { err: 'kill: usage: kill <PID> (hint: run ps aux to find rogue PID)' };
      const pid = Number(pidArg);
      const found = this.procs.find(p => p.pid === pid);
      if (!found) return { err: `kill: (${pid}) - No such process` };
      if (pid === 1) return { err: 'kill: refusing to terminate PID 1 (systemd)!' };
      this.procs = this.procs.filter(p => p.pid !== pid);
      if (pid === 4092) this.flags.killedRogue = true;
      return { out: `[SIGTERM] Terminated PID ${pid} (${found.cmd}) — CPU load normalized to 10.8%!` };
    }
    if (cmd === 'df') {
      this.flags.ranDf = true;
      return { out: 'Filesystem      Size  Used Avail Use% Mounted on\n/dev/nvme0n1p1  4.0T  1.1T  2.9T  28% /\n/dev/nvme1n1    8.0T  2.4T  5.6T  30% /var/log\ntmpfs           128G  1.2G  127G   1% /tmp' };
    }
    if (cmd === 'cargo') {
      const sub = (args[0] || 'help').toLowerCase();
      if (sub === '--version' || sub === '-v') {
        return { out: 'cargo 1.84.0 (quantinvests-wallst-rt 2026-12-29)' };
      }
      if (sub === 'new') {
        const isLib = args.includes('--lib');
        const pkgName = (args.find(a => a !== 'new' && !a.startsWith('-')) || (isLib ? 'my_library' : 'my_binary')).replace(/[^a-zA-Z0-9_-]/g, '_');
        const dirPath = `/home/quant/${pkgName}`;
        const tomlContent = `[package]\nname = "${pkgName}"\nversion = "0.1.0"\nedition = "2021"\nlicense = "MIT"\n\n[dependencies]\nrand = "0.8.5"\n`;
        const entry = isLib ? 'src/lib.rs' : 'src/main.rs';
        const srcFile = isLib ? 'lib.rs' : 'main.rs';
        const srcContent = isLib
          ? `pub fn greet(name: &str) -> String {\n    format!("Hello, {}!", name)\n}\n`
          : `use rand::Rng;\nfn main() {\n    let n = rand::thread_rng().gen_range(1..=10);\n    println!("{} online • rand = {}", "${pkgName}", n);\n}\n`;
        if (this.vfs && this.vfs['/home/quant']) {
          if (!this.vfs['/home/quant'].children.includes(pkgName)) this.vfs['/home/quant'].children.push(pkgName);
          this.vfs[dirPath] = { type: 'dir', children: ['Cargo.toml', 'src'] };
          this.vfs[`${dirPath}/src`] = { type: 'dir', children: [srcFile] };
          this.vfs[`${dirPath}/Cargo.toml`] = { type: 'file', perm: '-rw-r--r--', size: tomlContent.length, content: tomlContent };
          this.vfs[`${dirPath}/${entry}`] = { type: 'file', perm: '-rw-r--r--', size: srcContent.length, content: srcContent };
        }
        if (typeof CargoCrateSystem !== 'undefined') CargoCrateSystem.recordCreated(pkgName, isLib ? 'lib' : 'bin');
        return { out: `     Created ${isLib ? 'library' : 'binary (application)'} \`${pkgName}\` package\n   -> ${dirPath}/Cargo.toml\n   -> ${dirPath}/${entry}` };
      }
      if (sub === 'build') {
        const collected = (typeof lootCrates !== 'undefined') ? lootCrates.filter(c => c.looted && c.crateName) : [];
        const uniq = [];
        const seen = new Set();
        for (const c of collected) { if (!seen.has(c.crateName)) { seen.add(c.crateName); uniq.push(c); } }
        const lines = uniq.length
          ? uniq.map(c => `   Compiling ${c.crateName} v${c.crateVer} (${c.entryFile})`)
          : ['   Compiling rand v0.8.5 (crates.io)', '   Compiling wallst_workspace v0.1.0 (/home/quant)'];
        lines.push(`    Finished \`dev\` profile [unoptimized + debuginfo] target(s) in 0.42s (${uniq.length} world crates linked)`);
        if (typeof SoundFX !== 'undefined') SoundFX.pickup();
        return { out: lines.join('\n') };
      }
      if (sub === 'run') {
        const roll = Math.floor(Math.random() * 10) + 1;
        return { out: `    Finished \`dev\` profile [unoptimized + debuginfo] target(s) in 0.08s\n     Running \`target/debug/wallst_engine\`\nHello, QuantInvests HQ! Random number: ${roll}` };
      }
      if (sub === 'publish') {
        if (typeof CargoCrateSystem !== 'undefined') {
          const target = args[1] || '';
          const msg = CargoCrateSystem.publishFromCLI(target);
          return { out: msg };
        }
        return { out: '   Uploading crate to https://crates.io — Published!' };
      }
      if (sub === 'list' || sub === 'crates') {
        const st = typeof CargoCrateSystem !== 'undefined' ? CargoCrateSystem.getStats() : { collected: 0, total: 0 };
        return { out: `Workspace Cargo Crates: ${st.collected}/${st.total} collected in 3D Lower Manhattan.\nTip: Open Briefcase [Tab] -> Cargo.toml to inspect/publish or pin uncollected crates!` };
      }
      return { out: 'Rust Cargo CLI:\n  cargo new <name> [--lib]   Create binary (src/main.rs) or library (src/lib.rs) crate\n  cargo build                Compile collected Cargo.toml [dependencies]\n  cargo run                  Execute binary crate src/main.rs\n  cargo publish [crate]      Publish collected crate to crates.io (+15 Scrap, +$2,500 AUM)\n  cargo list                 Show collected 3D Cargo Crates summary' };
    }
    if (cmd === 'man') {
      const topic = (args[0] || 'linux').toLowerCase();
      this.flags.ranMan = true;
      const entry = ENG_20_COMMANDS.find(c => c.cmd === topic);
      return { out: entry
        ? `MAN(1) — ${entry.cmd.toUpperCase()} (${entry.cat})\nSYNOPSIS: ${entry.syntax}\nDESCRIPTION: ${entry.desc}`
        : `MAN(1) — ${topic.toUpperCase()}\nLinux manual page consulted. Try man grep, man chmod, man ps, or man df.` };
    }
    return { err: `bash: ${cmd}: command not found — type "help" or inspect the 20 Commands tab!` };
  },

  runCommand(raw) {
    const line = String(raw || '').trim();
    if (!line) return;
    this.cmdHistory.unshift(line);
    if (this.cmdHistory.length > 30) this.cmdHistory.pop();
    this.histIdx = -1;
    this.termLines.push({ cls: 'cmd', txt: `quant@wallst-hq:${this.cwd === '/home/quant' ? '~' : this.cwd}$ ${line}` });

    // Support Linux pipes (|), stdout redirection (> overwrite, >> append), and && chaining!
    const segments = line.split('&&').map(s => s.trim()).filter(Boolean);
    for (const seg of segments) {
      let cmdPart = seg, redirFile = null, redirAppend = false;
      const redirM = seg.match(/^(.*?)\s*(>>|>)\s*(\S+)\s*$/);
      if (redirM) {
        cmdPart = redirM[1].trim();
        redirAppend = redirM[2] === '>>';
        redirFile = redirM[3].replace(/^["']|["']$/g, '');
      }
      const stages = cmdPart.split('|').map(s => s.trim()).filter(Boolean);
      let pipeData = null, failed = false;
      for (const st of stages) {
        const res = this.execSingle(st, pipeData);
        if (res.err) {
          this.termLines.push({ cls: 'err', txt: res.err });
          failed = true;
          break;
        }
        pipeData = res.out || '';
      }
      if (!failed && redirFile) {
        const dst = this.resolvePath(redirFile);
        const par = this.parentOf(dst), base = this.baseOf(dst);
        if (!this.vfs[par] || this.vfs[par].type !== 'dir') {
          this.termLines.push({ cls: 'err', txt: `bash: ${redirFile}: No such directory` });
        } else {
          const prev = (redirAppend && this.vfs[dst] && this.vfs[dst].content) ? this.vfs[dst].content + '\n' : '';
          const finalText = prev + (pipeData || '');
          this.vfs[dst] = { type: 'file', perm: '-rw-r--r--', size: finalText.length, content: finalText };
          if (!this.vfs[par].children.includes(base)) this.vfs[par].children.push(base);
          this.flags.exportedIncident = true;
          if (dst === '/tmp/token_v2.sig') this.flags.signedTokenMigration = true;
          this.termLines.push({ cls: 'ok', txt: `[REDIRECT] Wrote ${finalText.length} bytes → ${dst}` });
        }
      } else if (!failed && pipeData) {
        this.termLines.push({ cls: 'out', txt: pipeData });
      }
    }
    if (this.termLines.length > 70) this.termLines = this.termLines.slice(-70);
    if (typeof SoundFX !== 'undefined') SoundFX.trade();
    this.evaluateTasks();
    this.render();
  },

  evaluateTasks() {
    let newlyDone = 0;
    for (const t of ENG_TASKS) {
      if (this.done[t.id]) continue;
      if (t.check(this.flags)) {
        this.done[t.id] = true;
        newlyDone++;
        const r = t.reward;
        player.scrap += r.scrap;
        MonumentSystem.inv.tech += r.tech;
        MonumentSystem.inv.gpu += r.gpu;
        MonumentSystem.inv.fiber += r.fiber;
        RoadmapSystem.netWorth += r.cash;
        MonumentSystem.syncUI();
        RoadmapSystem.syncUI();
        const doneCount = this.getCompletedCount();
        const allDone = doneCount >= ENG_TASKS.length;
        const rStr = `+${r.scrap} Scrap${r.tech ? `, +${r.tech} Tech` : ''}${r.gpu ? `, +${r.gpu} GPU` : ''}${r.fiber ? `, +${r.fiber} Fiber` : ''}, +$${r.cash.toLocaleString()}`;
        this.termLines.push({ cls: 'ok', txt: `✅ TASK ${t.num}/${ENG_TASKS.length} COMPLETE: "${t.title}" (${rStr})${allDone ? ' — 🎓 PRINCIPAL QUANT SYSTEMS ARCHITECT CERTIFIED (+30% PERMANENT HQ YIELD)!' : ''}` });
        if (typeof SoundFX !== 'undefined') SoundFX.card();
        showToast(allDone
          ? `🎓 3F ENGINEERING FLOOR MASTERED (${ENG_TASKS.length}/${ENG_TASKS.length})! +30% PERMANENT HQ YIELD + ${rStr}!`
          : `✅ 3F TASK ${t.num}/${ENG_TASKS.length} DONE: ${t.title.toUpperCase()} (${rStr})!`);
        if (typeof CompanionSystem !== 'undefined') {
          CompanionSystem.announce(
            'HQ',
            allDone
              ? `3F Linux & Quant Systems Engineering Floor Mastered (${ENG_TASKS.length}/${ENG_TASKS.length})! Permanent +30% HQ Engineering Yield unlocked!`
              : `3F Engineering Task ${t.num}/${ENG_TASKS.length} Completed: "${t.title}" (${rStr}).`,
            allDone ? 'gold' : 'emerald',
            false,
            allDone ? 'high' : 'medium'
          );
        }
      }
    }
    if (newlyDone > 0) {
      this.save();
      if (typeof SaveSystem !== 'undefined') SaveSystem.save();
    }
  },

  open(tab = 'term') {
    if (!engModal) return;
    closeAllModals('eng');
    clearHeldKeys();
    this.tab = tab || 'term';
    engModal.classList.add('open');
    this.render();
    setTimeout(() => {
      const inp = document.getElementById('eng-term-input');
      if (inp && this.tab === 'term') inp.focus();
    }, 40);
  },

  close() {
    if (engModal) engModal.classList.remove('open');
  },

  render() {
    const doneCount = this.getCompletedCount();
    const badge = document.getElementById('eng-progress-pill');
    if (badge) {
      const bonusPct = Math.round((this.getYieldMultiplier() - 1) * 100);
      badge.textContent = `${doneCount}/${ENG_TASKS.length} TASKS • +${bonusPct}% HQ YIELD`;
    }
    document.querySelectorAll('.eng-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.etab === this.tab));
    document.querySelectorAll('.eng-pane').forEach(p => p.classList.toggle('active', p.id === 'eng-pane-' + this.tab));

    // 1. Live Terminal Output + Prompt + 8 Engineering Tasks Sidebar
    const outEl = document.getElementById('eng-term-out');
    if (outEl) {
      outEl.innerHTML = this.termLines.map(l => {
        const esc = String(l.txt || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        return `<div class="eng-line ${l.cls}">${esc}</div>`;
      }).join('');
      outEl.scrollTop = outEl.scrollHeight;
    }
    const promptEl = document.getElementById('eng-prompt-lbl');
    if (promptEl) promptEl.textContent = `quant@wallst-hq:${this.cwd === '/home/quant' ? '~' : this.cwd}$`;

    const tasksEl = document.getElementById('eng-task-list');
    if (tasksEl) {
      tasksEl.innerHTML = ENG_TASKS.map(t => {
        const isDone = !!this.done[t.id];
        const r = t.reward;
        const rTxt = `+${r.scrap} Scrap${r.gpu ? ` • +${r.gpu} GPU` : ''}${r.fiber ? ` • +${r.fiber} Fiber` : ''}${r.tech ? ` • +${r.tech} Tech` : ''} • +$${Math.round(r.cash/1000)}K`;
        return `
          <div class="eng-task-card ${isDone ? 'done' : ''}">
            <div class="eng-task-top">
              <span>${isDone ? '✅' : '▸'} <b>#${t.num} ${t.title}</b></span>
              <span class="eng-vid-tag">${t.video}</span>
            </div>
            <div class="eng-task-goal">${t.goal}</div>
            <div class="eng-task-foot">
              <span style="color:#f5c841; font-family:monospace; font-size:9px;">${rTxt}</span>
              ${isDone ? '<span style="color:#4ade80;font-weight:900;font-family:monospace;font-size:9.5px;">COMPLETED</span>' : `
                <span style="display:flex; gap:4px; flex-wrap:wrap;">
                  <button class="eng-chip" data-runcmd="${t.hintCmd.replace(/"/g, '&quot;')}">▶ ${t.hintCmd}</button>
                  ${t.altCmd ? `<button class="eng-chip" data-runcmd="${t.altCmd.replace(/"/g, '&quot;')}">▶ ${t.altCmd}</button>` : ''}
                </span>
              `}
            </div>
          </div>
        `;
      }).join('');
      tasksEl.querySelectorAll('[data-runcmd]').forEach(btn => {
        btn.onclick = () => this.runCommand(btn.dataset.runcmd);
      });
    }

    // 2. File System Hierarchy Tab (Video 1: a7_8o-aswbk)
    const fsGrid = document.getElementById('eng-fs-grid');
    if (fsGrid) {
      fsGrid.innerHTML = ENG_FS_DIRS.map(d => `
        <div class="eng-fs-card" style="border-left:3px solid ${d.color};">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
            <b style="font-family:monospace; font-size:14px; color:${d.color};">${d.path}</b>
            <span style="font-family:monospace; font-size:9px; color:#cbd5e1; background:rgba(255,255,255,0.07); padding:2px 6px; border-radius:3px;">${d.role}</span>
          </div>
          <div style="font-size:11px; color:#cbd5e1; line-height:1.4;">${d.desc}</div>
          <button class="eng-chip" data-fsrun="${d.sampleCmd.replace(/"/g, '&quot;')}">▶ Try: ${d.sampleCmd}</button>
        </div>
      `).join('');
      fsGrid.querySelectorAll('[data-fsrun]').forEach(btn => {
        btn.onclick = () => { this.tab = 'term'; this.runCommand(btn.dataset.fsrun); };
      });
    }

    // 3. 20+ Must-Know Commands Guide Tab (Video 2: ry4wZH3VYV4 + Pro Ops)
    const cmdGrid = document.getElementById('eng-cmds-grid');
    if (cmdGrid) {
      cmdGrid.innerHTML = ENG_20_COMMANDS.map(c => `
        <div class="eng-cmd-card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
            <b style="font-family:monospace; font-size:13px; color:#00e676;">${c.cmd}</b>
            <span style="font-family:monospace; font-size:8.5px; color:#7ad0ff; text-transform:uppercase;">${c.cat}</span>
          </div>
          <div style="font-family:monospace; font-size:10px; color:#f5c841; background:rgba(0,0,0,0.45); padding:3px 6px; border-radius:3px;">$ ${c.syntax}</div>
          <div style="font-size:10.5px; color:#cbd5e1; line-height:1.35;">${c.desc}</div>
        </div>
      `).join('');
    }

    // 4. Pro Quant Linux Ops & Cheat Sheet Tab (Octal Permissions, Pipes/Redirects, PREEMPT_RT & systemd)
    const opsGrid = document.getElementById('eng-ops-grid');
    if (opsGrid) {
      opsGrid.innerHTML = ENG_PRO_OPS_CARDS.map(card => `
        <div class="eng-fs-card" style="border-left:3px solid ${card.color};">
          <b style="font-family:monospace; font-size:12.5px; color:${card.color};">${card.title}</b>
          <div style="font-size:11px; color:#cbd5e1; line-height:1.45; white-space:pre-line;">${card.body}</div>
          <button class="eng-chip" data-opsrun="${card.cmd.replace(/"/g, '&quot;')}">▶ Run in Bash: ${card.cmd}</button>
        </div>
      `).join('');
      opsGrid.querySelectorAll('[data-opsrun]').forEach(btn => {
        btn.onclick = () => { this.tab = 'term'; this.runCommand(btn.dataset.opsrun); };
      });
    }
  },

  bindUI() {
    const closeBtn = document.getElementById('eng-close');
    if (closeBtn) closeBtn.onclick = () => this.close();
    if (engModal) engModal.onclick = e => { if (e.target === engModal) this.close(); };
    document.querySelectorAll('.eng-tab-btn').forEach(b => {
      b.onclick = () => { this.tab = b.dataset.etab; this.render(); };
    });
    const inp = document.getElementById('eng-term-input');
    const runBtn = document.getElementById('eng-term-run');
    const submit = () => {
      if (!inp) return;
      const v = inp.value.trim();
      if (!v) return;
      inp.value = '';
      this.runCommand(v);
    };
    if (runBtn) runBtn.onclick = submit;
    if (inp) {
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); submit(); }
        else if (e.key === 'ArrowUp' && this.cmdHistory.length) {
          e.preventDefault();
          this.histIdx = Math.min(this.cmdHistory.length - 1, this.histIdx + 1);
          inp.value = this.cmdHistory[this.histIdx] || '';
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.histIdx = Math.max(-1, this.histIdx - 1);
          inp.value = this.histIdx >= 0 ? this.cmdHistory[this.histIdx] : '';
        }
      });
    }
    const clearBtn = document.getElementById('eng-term-clear');
    if (clearBtn) clearBtn.onclick = () => this.runCommand('clear');
  }
};
EngFloorSystem.init();

// =========================================================================
// 9N. RUST_HUMAN 3D ANATOMY & BEHAVIOR INSPECTOR ([O] + DOCKABLE BIO-HUD)
// Inspired by sisovin/Rust_Human (struct Human, Head/Torso/Hands/Legs,
// trait ShowBodyAssembly, trait HumanBehavior across 6 behavior categories)
// deeply linked to Wall Street 3D's live SurvivalSystem, Gear & 3D NPCs!
// =========================================================================
const humanSimModal = document.getElementById('human-sim-modal');

const HUMAN_ANATOMY_GROUPS = [
  {
    id: 'head', label: 'Head { cranium, eyes, ears, nose, mouth }', rustType: 'Head',
    parts: [
      { id: 'cranium', name: 'Cranium / Brain', rustField: 'head.cranium', desc: 'Prefrontal cortex & sensorimotor hub driving cognition, risk assessment, and autonomic stress regulation.' },
      { id: 'eyes',    name: 'Eyes (×2)',       rustField: 'head.eyes',    desc: 'Binocular vision tracking Wall Street landmarks, synced live to ALT free-look & pupil dilation.' },
      { id: 'ears',    name: 'Ears (×2)',       rustField: 'head.ears',    desc: 'Binaural auditory cortex monitoring Web Audio SFX, footsteps, heartbeat, and market alerts.' },
      { id: 'nose',    name: 'Nose / Airway',   rustField: 'head.nose',    desc: 'Upper respiratory intake regulating airflow (L/min) and scent/hazard detection.' },
      { id: 'mouth',   name: 'Mouth & 32 Teeth',rustField: 'head.mouth',   desc: 'Oral cavity, 32 adult teeth, hydration mucosa, and vocalization / dialogue apparatus.' }
    ]
  },
  {
    id: 'torso', label: 'Torso { heart, lungs, stomach, spine }', rustType: 'Torso',
    parts: [
      { id: 'heart',   name: 'Heart (Cardio)',  rustField: 'torso.heart',   desc: '4-chamber pump; BPM reacts dynamically to sprinting, combat damage, wounded state, and comfort.' },
      { id: 'lungs',   name: 'Lungs (5 Lobes)', rustField: 'torso.lungs',   desc: 'Alveolar O2 exchange; respiratory rate rises under sprint exertion or monument radiation.' },
      { id: 'stomach', name: 'Stomach / Metab', rustField: 'torso.stomach', desc: 'Caloric & hydration reservoir directly linked to SurvivalSystem calories (0–500) and H2O (0–250).' },
      { id: 'spine',   name: 'Spine (33 Vert)', rustField: 'torso.spine',   desc: 'Axial skeleton supporting sprint forward lean, crouch squat compression, and tactical gear load.' }
    ]
  },
  {
    id: 'left_hand', label: 'LeftHand { arm, palm, fingers[5] }', rustType: 'Hand',
    parts: [
      { id: 'l_arm',     name: 'L. Arm & Elbow',    rustField: 'left_hand.arm',     desc: 'Left deltoid, humerus, elbow joint, and forearm counterbalance during stride.' },
      { id: 'l_palm',    name: 'L. Palm & Wrist',   rustField: 'left_hand.palm',    desc: '5 metacarpals & wrist flexor complex for stabilization, triage, and steering.' },
      { id: 'l_fingers', name: 'L. Fingers (5)',    rustField: 'left_hand.fingers', desc: 'Thumb, Index, Middle, Ring, Pinky — fine motor grip & tactile feedback.' }
    ]
  },
  {
    id: 'right_hand', label: 'RightHand { arm, palm, fingers[5] }', rustType: 'Hand',
    parts: [
      { id: 'r_arm',     name: 'R. Arm & Elbow',    rustField: 'right_hand.arm',     desc: 'Dominant upper limb powering tool carry, iPad cradle, fishing cast, and EMP pulse.' },
      { id: 'r_palm',    name: 'R. Palm & Grip',    rustField: 'right_hand.palm',    desc: 'Primary tool interface holding AI Companion iPad, keycards, fishing rod, or steering wheel.' },
      { id: 'r_fingers', name: 'R. Fingers (5)',    rustField: 'right_hand.fingers', desc: 'Articulated 5-digit actuator for keycard swipes, Linux terminal typing, and precision grip.' }
    ]
  },
  {
    id: 'left_leg', label: 'LeftLeg { thigh, knee, shin, foot }', rustType: 'Leg',
    parts: [
      { id: 'l_thigh', name: 'L. Thigh & Knee', rustField: 'left_leg.upper', desc: 'Left hip flexor, femur, quadriceps, and patellar hinge driving ground propulsion.' },
      { id: 'l_foot',  name: 'L. Foot & 5 Toes',rustField: 'left_leg.foot',  desc: 'Tarsal arch, ankle, and 5 toes absorbing landing impulse across Manhattan pavement.' }
    ]
  },
  {
    id: 'right_leg', label: 'RightLeg { thigh, knee, shin, foot }', rustType: 'Leg',
    parts: [
      { id: 'r_thigh', name: 'R. Thigh & Knee', rustField: 'right_leg.upper', desc: 'Right hip, femur, and knee joint coordinating bipedal stride cycle & crouch squat.' },
      { id: 'r_foot',  name: 'R. Foot & 5 Toes',rustField: 'right_leg.foot',  desc: 'Ground contact footplate & 5 toes reporting live stance and jump impulse.' }
    ]
  }
];

const HUMAN_BEHAVIOR_CATS = [
  { id: 'all',         label: 'All (18)',    color: '#e2e8f0' },
  { id: 'Instinctual', label: 'Instinctual', color: '#f97316' },
  { id: 'Emotional',   label: 'Emotional',   color: '#ec4899' },
  { id: 'Social',      label: 'Social',      color: '#38bdf8' },
  { id: 'Cognitive',   label: 'Cognitive',   color: '#a855f7' },
  { id: 'Learned',     label: 'Learned',     color: '#22c55e' },
  { id: 'Cultural',    label: 'Cultural',    color: '#f5c841' }
];

const HUMAN_BEHAVIORS = [
  // 1. Instinctual
  { id: 'flinch_brace',  cat: 'Instinctual', fn: 'flinch_brace()',     name: 'Flinch & Defensive Brace',    anim: 'brace',  part: 'spine',     bpm: +18, cort: +14, desc: 'Rapid sympathetic reflex tightening core & raising forearms against impact.' },
  { id: 'deep_breath',   cat: 'Instinctual', fn: 'autonomic_breath()', name: 'Autonomic Box Breath',        anim: 'breath', part: 'lungs',     bpm: -12, cort: -18, stamina: +12, desc: 'Slow vagal inhalation expanding lungs, lowering heart rate & restoring +12 Stamina.' },
  { id: 'adrenaline',    cat: 'Instinctual', fn: 'adrenaline_surge()', name: 'Fight-or-Flight Adrenaline',  anim: 'sprint', part: 'heart',     bpm: +28, cort: +22, stamina: +20, desc: 'Acute catecholamine spike boosting sprint readiness (+20 Stamina) & heart output.' },
  // 2. Emotional
  { id: 'calm_focus',    cat: 'Emotional',   fn: 'regulate_calm()',    name: 'Regulate Calm Focus',         anim: 'idle',   part: 'cranium',   bpm: -10, cort: -20, desc: 'Down-regulates amygdala stress response for steady decision making under volatility.' },
  { id: 'euphoria',      cat: 'Emotional',   fn: 'market_euphoria()',  name: 'Alpha Bull Euphoria',         anim: 'cheer',  part: 'heart',     bpm: +14, cort: -10, desc: 'Dopaminergic reward surge after a winning quant trade or elite vault crack.' },
  { id: 'threat_alert',  cat: 'Emotional',   fn: 'survival_alert()',   name: 'Hypervigilant Threat Alert',  anim: 'scan',   part: 'eyes',      bpm: +16, cort: +16, desc: 'Heightened vigilance dilating pupils and scanning Lower Manhattan corridors.' },
  // 3. Social
  { id: 'handshake',     cat: 'Social',      fn: 'exec_handshake()',   name: 'Wall St Executive Handshake', anim: 'wave',   part: 'r_palm',    bpm: +3,  cort: -6,  comfort: +6, desc: 'Firm right-hand social greeting building rapport (+6% Comfort).' },
  { id: 'syndicate_nod', cat: 'Social',      fn: 'syndicate_nod()',    name: 'Café Bellini Respect Nod',    anim: 'nod',    part: 'cranium',   bpm: +2,  cort: -4,  desc: 'Subtle chin nod acknowledging Don Sal & Broad Street syndicate lookouts.' },
  { id: 'team_brief',    cat: 'Social',      fn: 'brief_analysts()',   name: 'Quant Desk Verbal Briefing',  anim: 'talk',   part: 'mouth',     bpm: +5,  cort: -5,  desc: 'Vocalizes macro strategy to QuantHQ analysts across 1F, 2F & 3F.' },
  // 4. Cognitive
  { id: 'quant_alpha',   cat: 'Cognitive',   fn: 'synthesize_alpha()', name: 'Multi-Factor Alpha Analysis', anim: 'think',  part: 'cranium',   bpm: +4,  cort: -8,  desc: 'Engages working memory & prefrontal cortex to model factor spreads & regimes.' },
  { id: 'threat_scan',   cat: 'Cognitive',   fn: 'spatial_3d_scan()',  name: '360° 3D Spatial Bio-Scan',    anim: 'scan',   part: 'eyes',      bpm: +8,  cort: +4,  scan3d: true, desc: 'Projects a live 3D holographic bio-scan ring in Lower Manhattan around the subject!' },
  { id: 'risk_audit',    cat: 'Cognitive',   fn: 'audit_risk_state()', name: 'Vitals & Portfolio Audit',    anim: 'tablet', part: 'r_fingers', bpm: +2,  cort: -6,  desc: 'Cross-checks SurvivalSystem HP/Rad/Fuel against active AI Core exposure.' },
  // 5. Learned
  { id: 'field_triage',  cat: 'Learned',     fn: 'field_triage()',     name: 'Field Triage & Seal Check',   anim: 'triage', part: 'l_palm',    bpm: -6,  cort: -12, desc: 'Inspects armor seals, bleeding status, and medkit readiness.' },
  { id: 'stealth_crouch',cat: 'Learned',     fn: 'tactical_crouch()',  name: 'Low-Profile Stealth Stance',  anim: 'crouch', part: 'l_thigh',   bpm: +4,  cort: +2,  desc: 'Lowers center of mass using trained quad & knee stabilization.' },
  { id: 'fine_motor',    cat: 'Learned',     fn: 'precision_grip()',   name: 'Keycard & Terminal Dexterity',anim: 'tablet', part: 'r_fingers', bpm: -2,  cort: -5,  desc: 'Trained 5-finger fine motor coordination for Linux 3F bash & vault readers.' },
  // 6. Cultural
  { id: 'opening_bell',  cat: 'Cultural',    fn: 'opening_bell_salute()', name: 'NYSE Opening Bell Salute', anim: 'cheer',  part: 'r_arm',     bpm: +8,  cort: -8,  desc: 'Traditional 9:30 AM Broad & Wall floor salute celebrating liquidity.' },
  { id: 'espresso_toast',cat: 'Cultural',    fn: 'espresso_toast()',   name: 'Bellini Espresso Toast',      anim: 'toast',  part: 'mouth',     bpm: +6,  cort: -12, calories: +8, desc: 'Classic downtown Italian espresso ritual (+8 Cal, calmer nerves).' },
  { id: 'code_review',   cat: 'Cultural',    fn: 'quant_code_review()',name: '3F Kernel Ops Code Review',   anim: 'tablet', part: 'cranium',   bpm: +2,  cort: -6,  desc: 'Peer-reviews Rust & Linux PREEMPT_RT trading infrastructure conventions.' }
];

const HumanSimSystem = {
  open: false,
  tab: 'anatomy',
  subjectId: 'player',
  selectedPart: 'cranium',
  catFilter: 'all',
  autoSpin: true,
  xray: true,
  showGear: true,
  poseMode: 'live', // 'live' | 'idle' | 'sprint' | 'crouch' | 'action'
  pinHud: false,
  yaw: 0.35,
  pitch: 0.10,
  dragging: false,
  dragX: 0,
  dragY: 0,
  dragMoved: false,
  bpmBias: 0,
  cortBias: 0,
  activeBeh: null,
  activeBehTimer: 0,
  worldScanTimer: 0,
  autoBehLabel: 'Behavior::Instinctual::Homeostasis',
  logs: [],
  _hitPts: [],
  _ecgHistory: [],
  _lastHudSync: 0,

  init() {
    this.load();
    this.bindUI();
    this.pushLog('System', 'HumanSimSystem::new() initialized — struct Human + ShowBodyAssembly + 6 HumanBehavior traits ready.', '#00f2c3');
    this.syncMiniHudVisibility();
  },

  load() {
    try {
      const raw = localStorage.getItem('wallst3d_humansim_v1');
      if (!raw) return;
      const d = JSON.parse(raw);
      if (typeof d.pinHud === 'boolean') this.pinHud = d.pinHud;
      if (typeof d.xray === 'boolean') this.xray = d.xray;
      if (typeof d.showGear === 'boolean') this.showGear = d.showGear;
      if (typeof d.autoSpin === 'boolean') this.autoSpin = d.autoSpin;
      if (d.selectedPart) this.selectedPart = d.selectedPart;
    } catch (_) {}
  },

  save() {
    try {
      localStorage.setItem('wallst3d_humansim_v1', JSON.stringify({
        pinHud: this.pinHud, xray: this.xray, showGear: this.showGear,
        autoSpin: this.autoSpin, selectedPart: this.selectedPart
      }));
    } catch (_) {}
  },

  getSubjects() {
    const list = [
      { id: 'player', label: 'You (Survivor)', role: 'Wall St Quant Survivor', kind: 'player' }
    ];
    const nearest = this.findNearestNPC();
    if (nearest) {
      list.push({ id: 'nearest', label: `Nearest: ${nearest.name.split(' ')[0]}`, role: `${nearest.role} (${Math.round(nearest.dist)}m)`, kind: 'nearest', npc: nearest });
    }
    list.push(
      { id: 'mob_don',  label: 'Don Sal',     role: 'Syndicate Boss • Café Bellini', kind: 'mobster' },
      { id: 'qt_1f_w',  label: 'Elena Vance', role: 'Quant PM • HQ 1F',              kind: 'hq' },
      { id: 'qt_3f_w',  label: 'Linus Reyes', role: 'Kernel Eng • HQ 3F',            kind: 'hq' },
      { id: 'sci_nyse', label: 'Hazmat Sci',  role: 'Patrolling Guard • NYSE',       kind: 'scientist' }
    );
    return list;
  },

  findNearestNPC() {
    if (typeof NPCSystem === 'undefined' || typeof player === 'undefined') return null;
    let best = null, bestD = 1e9;
    const check = (arr, kind, defRole) => {
      if (!arr) return;
      for (const n of arr) {
        if (kind === 'scientist' && !n.alive) continue;
        const d = Math.hypot(n.x - player.x, n.z - player.z) + Math.abs((n.y || 0) - (player.footY || 0)) * 2;
        if (d < bestD) { bestD = d; best = { ...n, kind, role: n.role || defRole, dist: d }; }
      }
    };
    check(NPCSystem.mobsters, 'mobster', 'Café Bellini Mobster');
    check(NPCSystem.hqTraders, 'hq', 'QuantInvests Analyst');
    check(NPCSystem.scientists, 'scientist', 'Hazmat Scientist');
    return best;
  },

  getActiveSubject() {
    const surv = typeof SurvivalSystem !== 'undefined' ? SurvivalSystem : null;
    const gear = surv ? surv.getGear() : { id: 'tactical', name: 'Tactical Survivor', proj: 0.2, rad: 0.1, cold: 0.34, jacketCol: [0.22, 0.26, 0.20], vestCol: [0.16, 0.20, 0.17], pantCol: [0.16, 0.18, 0.21], accentCol: [0.0, 0.95, 0.76] };
    if (this.subjectId === 'player') {
      const rank = (typeof RoadmapSystem !== 'undefined' && RoadmapSystem.getRank) ? RoadmapSystem.getRank() : { title: 'Street Intern' };
      const spd = typeof player !== 'undefined' ? Math.hypot(player.vx || 0, player.vz || 0) : 0;
      const sprinting = spd > 7.2;
      const crouching = typeof player !== 'undefined' && player.crouchAmt > 0.35;
      const wounded = !!(surv && surv.wounded);
      const hp = typeof player !== 'undefined' ? player.hp : 100;
      const stam = typeof player !== 'undefined' ? player.stamina : 100;
      const cal = surv ? surv.calories : 380;
      const hyd = surv ? surv.hydration : 210;
      const rad = surv ? surv.radiation : 0;
      const bleed = surv ? surv.bleeding : 0;
      const comfort = surv ? surv.comfort : 0;
      const baseBpm = 66 + (sprinting ? 44 : spd * 3.2) + (100 - hp) * 0.42 + (wounded ? 32 : 0) + (rad * 0.3) - (comfort * 0.10);
      const bpm = Math.max(48, Math.min(185, Math.round(baseBpm + this.bpmBias)));
      const resp = Math.max(10, Math.min(42, Math.round(12 + (bpm - 60) * 0.22 + (sprinting ? 6 : 0))));
      const cort = Math.max(4, Math.min(99, Math.round(18 + (100 - hp) * 0.5 + rad * 0.6 + bleed * 0.7 - comfort * 0.15 + this.cortBias)));
      const tempC = (surv && Number.isFinite(surv.bodyTemp))
        ? surv.bodyTemp.toFixed(1)
        : (36.8 + (sprinting ? 0.5 : 0) + (rad * 0.015) - (gear.cold < 0 ? 0.4 : 0)).toFixed(1);
      const spo2 = Math.max(84, Math.min(100, Math.round(99 - rad * 0.08 - (wounded ? 6 : 0) - (100 - stam) * 0.04)));
      const held = (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar)
        ? `Steering (${DriveSystem.activeCar.name})`
        : (typeof FishingSystem !== 'undefined' && FishingSystem.open) ? 'Handmade Fishing Rod'
        : (typeof MonumentSystem !== 'undefined' && MonumentSystem.inv.red) ? 'Red Keycard + AI iPad'
        : 'QuantInvests AI iPad';
      return {
        id: 'player', name: 'Wall St Quant Survivor (You)', role: rank.title || 'Quant Survivor',
        age: 29, kind: 'player', x: player.x, y: player.footY, z: player.z,
        hp, stam, cal, hyd, rad, bleed, comfort, wounded, sprinting, crouching,
        bpm, resp, cort, tempC, spo2, gear, held,
        isAndroid: !!gear.isAndroid, isHazmat: !!gear.isHazmat, isMobster: !!gear.isMobster,
        jacketCol: gear.jacketCol, vestCol: gear.vestCol, pantCol: gear.pantCol, accentCol: gear.accentCol,
        tieCol: gear.tieCol, fedoraCol: gear.fedoraCol
      };
    }

    let npc = null, kind = 'hq';
    if (this.subjectId === 'nearest') {
      npc = this.findNearestNPC();
      if (npc) kind = npc.kind;
    } else if (typeof NPCSystem !== 'undefined') {
      npc = (NPCSystem.mobsters || []).find(n => n.id === this.subjectId);
      if (npc) kind = 'mobster';
      if (!npc) { npc = (NPCSystem.hqTraders || []).find(n => n.id === this.subjectId); if (npc) kind = 'hq'; }
      if (!npc) { npc = (NPCSystem.scientists || []).find(n => n.id === this.subjectId); if (npc) kind = 'scientist'; }
    }
    if (!npc) {
      this.subjectId = 'player';
      return this.getActiveSubject();
    }
    const isHaz = kind === 'scientist';
    const isMob = kind === 'mobster';
    const patrol = !!npc.patrol || isHaz;
    const hp = isHaz ? (npc.alive ? 100 : 0) : 100;
    const bpm = Math.max(52, Math.min(165, Math.round((isHaz ? 86 : isMob ? 68 : 74) + (patrol ? 10 : 0) + this.bpmBias)));
    const resp = Math.max(10, Math.min(34, Math.round(13 + (bpm - 62) * 0.18)));
    const cort = Math.max(5, Math.min(95, Math.round((isHaz ? 48 : isMob ? 24 : 30) + this.cortBias)));
    const gearObj = isHaz
      ? { id: 'hazmat', name: 'Blue Hazmat Tactical Suit', proj: 0.30, rad: 1.0, cold: 0.50 }
      : isMob
        ? { id: 'suit', name: 'Tailored Pinstripe Suit & Fedora', proj: 0.12, rad: 0.05, cold: 0.22 }
        : { id: 'quant', name: 'QuantInvests Executive Blazer', proj: 0.15, rad: 0.10, cold: 0.25 };
    return {
      id: npc.id, name: npc.name, role: npc.role || (isHaz ? 'Monument Hazmat Guard' : 'QuantInvests Specialist'),
      age: isMob ? 52 : isHaz ? 34 : 31, kind, x: npc.x, y: npc.y || 0, z: npc.z,
      hp, stam: 92, cal: 420, hyd: 220, rad: isHaz ? 14 : 0, bleed: 0, comfort: isHaz ? 20 : 88,
      wounded: false, sprinting: false, crouching: false,
      bpm, resp, cort, tempC: isHaz ? '37.4' : '36.9', spo2: isHaz ? 98 : 99,
      gear: gearObj, held: isHaz ? 'Hazmat Pulse Carbine' : isMob ? 'Bellini Espresso / Ledger' : 'Quant Telemetry Tablet',
      isHazmat: isHaz, isMobster: isMob,
      jacketCol: npc.suit || (isHaz ? [0.16, 0.44, 0.78] : [0.12, 0.16, 0.24]),
      vestCol: npc.suit || (isHaz ? [0.13, 0.34, 0.62] : [0.10, 0.14, 0.22]),
      pantCol: isHaz ? [0.14, 0.38, 0.68] : [0.09, 0.11, 0.14],
      accentCol: npc.accent || (isHaz ? [0.95, 0.82, 0.16] : [0.00, 0.95, 0.76]),
      tieCol: npc.tie, fedoraCol: npc.fedora
    };
  },

  findPartMeta(partId) {
    for (const g of HUMAN_ANATOMY_GROUPS) {
      const p = g.parts.find(x => x.id === partId);
      if (p) return { group: g, part: p };
    }
    return { group: HUMAN_ANATOMY_GROUPS[0], part: HUMAN_ANATOMY_GROUPS[0].parts[0] };
  },

  getPartIntegrity(partId, s) {
    let pct = Math.round(s.hp);
    if (partId === 'stomach') pct = Math.round(Math.min(100, (s.cal / 500) * 55 + (s.hyd / 250) * 45));
    else if (partId === 'lungs') pct = Math.round(Math.max(40, s.spo2 - s.rad * 0.2));
    else if (partId === 'heart') pct = Math.round(Math.max(30, 100 - Math.max(0, s.bpm - 110) * 0.45 - (s.wounded ? 35 : 0)));
    else if (partId === 'cranium' || partId === 'eyes') pct = Math.round(Math.max(35, 100 - s.cort * 0.35 - s.rad * 0.25));
    else if (partId === 'l_thigh' || partId === 'r_thigh' || partId === 'l_foot' || partId === 'r_foot') pct = Math.round(Math.max(30, s.stam * 0.5 + s.hp * 0.5));
    else if (s.bleed > 0) pct = Math.max(20, Math.round(pct - s.bleed * 0.4));
    return Math.max(0, Math.min(100, pct));
  },

  buildAssemblyReport(s) {
    const g = s.gear;
    const glanceDeg = (typeof HEAD_GLANCE !== 'undefined' && s.id === 'player') ? Math.round((HEAD_GLANCE.yaw || 0) * 57.3) : 0;
    return [
`// trait ShowBodyAssembly — Rust_Human Simulation Dump`,
`Human {`,
`  name: "${s.name}",`,
`  role: "${s.role}", age: ${s.age},`,
`  head: Head {`,
`    cranium: Cranium { stress: ${s.cort}%, focus: "${s.cort < 35 ? 'HIGH' : s.cort < 65 ? 'ELEVATED' : 'STRAINED'}" },`,
`    eyes: Eyes { count: 2, glance_yaw_deg: ${glanceDeg}, pupil_mm: ${(3.0 + s.cort * 0.035).toFixed(1)} },`,
`    ears: Ears { count: 2, spatial_audio: true },`,
`    nose: Nose { airflow_lpm: ${(s.resp * 0.52).toFixed(1)} },`,
`    mouth: Mouth { teeth: 32, hydrated: ${s.hyd > 40} }`,
`  },`,
`  torso: Torso {`,
`    heart: Heart { bpm: ${s.bpm}, wounded: ${s.wounded} },`,
`    lungs: Lungs { lobes: 5, spo2: ${s.spo2}%, resp_rpm: ${s.resp} },`,
`    stomach: Stomach { calories: ${Math.round(s.cal)}/500, hydration: ${Math.round(s.hyd)}/250 },`,
`    spine: Spine { vertebrae: 33, posture: "${s.crouching ? 'CROUCH' : s.sprinting ? 'SPRINT_LEAN' : 'UPRIGHT'}" }`,
`  },`,
`  left_hand:  Hand { arm: "articulated", palm: true, fingers: [Thumb, Index, Middle, Ring, Pinky] },`,
`  right_hand: Hand { arm: "articulated", palm: true, fingers: [Thumb, Index, Middle, Ring, Pinky], held: "${s.held}" },`,
`  left_leg:   Leg  { thigh: true, knee: true, shin: true, foot_toes: 5 },`,
`  right_leg:  Leg  { thigh: true, knee: true, shin: true, foot_toes: 5 },`,
`  attire: Gear { name: "${g.name}", proj_prot: ${Math.round(g.proj * 100)}%, rad_prot: ${Math.round(g.rad * 100)}%, cold: ${Math.round((g.cold || 0) * 100)}% },`,
`  behavior_state: "${this.activeBeh ? `Behavior::${this.activeBeh.cat}::${this.activeBeh.fn}` : this.autoBehLabel}"`,
`}`
    ].join('\n');
  },

  performBehavior(behId) {
    const b = HUMAN_BEHAVIORS.find(x => x.id === behId);
    if (!b) return;
    const s = this.getActiveSubject();
    this.activeBeh = b;
    this.activeBehTimer = 3.4;
    this.selectedPart = b.part;
    this.bpmBias = Math.max(-22, Math.min(45, this.bpmBias + (b.bpm || 0)));
    this.cortBias = Math.max(-35, Math.min(45, this.cortBias + (b.cort || 0)));

    // Apply subtle real in-game feedback when running behaviors on yourself!
    const notes = [];
    if (s.id === 'player') {
      if (b.stamina && typeof player !== 'undefined') {
        player.stamina = Math.min(100, player.stamina + b.stamina);
        notes.push(`+${b.stamina} Stamina`);
      }
      if (b.comfort && typeof SurvivalSystem !== 'undefined') {
        SurvivalSystem.comfort = Math.min(100, SurvivalSystem.comfort + b.comfort);
        notes.push(`+${b.comfort}% Comfort`);
      }
      if (b.calories && typeof SurvivalSystem !== 'undefined') {
        SurvivalSystem.calories = Math.min(500, SurvivalSystem.calories + b.calories);
        notes.push(`+${b.calories} Cal`);
      }
    }
    if (b.scan3d) {
      this.worldScanTimer = 4.5;
      notes.push('3D World Bio-Scan Ring Active!');
    }
    if (typeof SoundFX !== 'undefined' && SoundFX.click) SoundFX.click();

    const catMeta = HUMAN_BEHAVIOR_CATS.find(c => c.id === b.cat) || { color: '#00f2c3' };
    const extra = notes.length ? ` • ${notes.join(', ')}` : '';
    this.pushLog(
      b.cat,
      `<${s.name.split(' ')[0]} as HumanBehavior>::${b.fn} -> HR ${b.bpm >= 0 ? '+' : ''}${b.bpm} bpm, Stress ${b.cort >= 0 ? '+' : ''}${b.cort}%${extra}`,
      catMeta.color
    );
    showToast(`🧬 ${b.cat.toUpperCase()}: ${b.name}${extra}`);
    this.render();
  },

  pushLog(cat, msg, color = '#00f2c3') {
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    this.logs.unshift({ ts, cat, msg, color });
    if (this.logs.length > 24) this.logs.length = 24;
  },

  toggle(force) {
    const next = typeof force === 'boolean' ? force : !this.open;
    if (next) {
      closeAllModals('humansim');
      clearHeldKeys();
    }
    this.open = next;
    if (humanSimModal) humanSimModal.classList.toggle('open', next);
    if (next) this.render();
  },

  syncMiniHudVisibility() {
    const mini = document.getElementById('human-mini-hud');
    if (mini) mini.classList.toggle('open', this.pinHud);
    const pinBtn = document.getElementById('hsim-pin-btn');
    if (pinBtn) {
      pinBtn.textContent = this.pinHud ? '📌 Bio-HUD: PINNED' : '📌 Pin Mini Bio-HUD';
      pinBtn.classList.toggle('active', this.pinHud);
    }
  },

  render() {
    if (!this.open) return;
    const s = this.getActiveSubject();

    // 1. Subject pills
    const pillsEl = document.getElementById('hsim-subject-pills');
    if (pillsEl) {
      const subs = this.getSubjects();
      pillsEl.innerHTML = subs.map(su => `
        <button class="hsim-subj-btn ${this.subjectId === su.id ? 'active' : ''}" data-sid="${su.id}" title="${su.role}">${su.label}</button>
      `).join('');
      pillsEl.querySelectorAll('.hsim-subj-btn').forEach(btn => {
        btn.onclick = () => {
          this.subjectId = btn.dataset.sid;
          this.bpmBias = 0; this.cortBias = 0;
          this.render();
        };
      });
    }

    // 2. Stage control toggles
    const sp = document.getElementById('hsim-toggle-spin');
    if (sp) sp.classList.toggle('active', this.autoSpin);
    const xr = document.getElementById('hsim-toggle-xray');
    if (xr) xr.classList.toggle('active', this.xray);
    const gr = document.getElementById('hsim-toggle-gear');
    if (gr) gr.classList.toggle('active', this.showGear);
    const pb = document.getElementById('hsim-pose-btn');
    if (pb) pb.textContent = `🏃 Pose: ${this.poseMode.toUpperCase()}`;

    // 3. Tabs
    document.querySelectorAll('.hsim-tab').forEach(b => b.classList.toggle('active', b.dataset.htab === this.tab));
    ['anatomy', 'assembly', 'survival'].forEach(k => {
      const p = document.getElementById('hsim-pane-' + k);
      if (p) p.classList.toggle('active', this.tab === k);
    });

    // 4. Anatomy Tree + Selected Part Detail
    const treeEl = document.getElementById('hsim-part-tree');
    if (treeEl) {
      treeEl.innerHTML = HUMAN_ANATOMY_GROUPS.map(g => `
        <div class="hsim-group">
          <div class="hsim-group-hdr">
            <span>struct ${g.rustType}</span>
            <span style="font-size:9px; color:#64748b;">${g.parts.length} parts</span>
          </div>
          <div class="hsim-subparts">
            ${g.parts.map(p => `<button class="hsim-part-btn ${this.selectedPart === p.id ? 'active' : ''}" data-pid="${p.id}">${p.name}</button>`).join('')}
          </div>
        </div>
      `).join('');
      treeEl.querySelectorAll('.hsim-part-btn').forEach(btn => {
        btn.onclick = () => { this.selectedPart = btn.dataset.pid; this.save(); this.render(); };
      });
    }

    const { group, part } = this.findPartMeta(this.selectedPart);
    const integ = this.getPartIntegrity(part.id, s);
    const integCol = integ >= 75 ? '#4ade80' : integ >= 45 ? '#f5c841' : '#ff4d5a';
    const ov = document.getElementById('hsim-part-overlay');
    if (ov) ov.textContent = `${group.rustType.toUpperCase()} :: ${part.name.toUpperCase()} (${integ}%)`;

    const detEl = document.getElementById('hsim-part-detail');
    if (detEl) {
      const protTxt = (part.id === 'cranium' || part.id === 'eyes' || part.id === 'heart' || part.id === 'lungs' || part.id === 'spine')
        ? `${Math.round(s.gear.proj * 100)}% Ballistic • ${Math.round(s.gear.rad * 100)}% Rad`
        : `${Math.round(s.gear.proj * 70)}% Ballistic • ${Math.round(s.gear.rad * 100)}% Rad`;
      detEl.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <b style="color:#f8fafc; font-size:12px;">${part.name}</b>
          <span style="font-family:monospace; font-size:10px; color:${integCol}; font-weight:900;">INTEGRITY ${integ}%</span>
        </div>
        <div style="font-family:monospace; font-size:9.5px; color:#38bdf8;">Human.${part.rustField} &nbsp;•&nbsp; Gear: ${protTxt}</div>
        <div style="font-size:11px; color:#cbd5e1; line-height:1.4;">${part.desc}</div>
        <div style="height:5px; background:rgba(255,255,255,0.08); border-radius:3px; overflow:hidden;">
          <div style="height:100%; width:${integ}%; background:${integCol};"></div>
        </div>
      `;
    }

    // 5. ShowBodyAssembly Code Tab
    const asmEl = document.getElementById('hsim-assembly-out');
    if (asmEl) asmEl.textContent = this.buildAssemblyReport(s);

    // 6. Survival Sync Tab
    const survEl = document.getElementById('hsim-survival-panel');
    if (survEl) {
      const envT = Number(s.tempC);
      const canHeal = s.cal > 100 && s.hyd > 40 && s.rad < 25 && envT >= 10 && s.bleed <= 0 && !s.wounded;
      survEl.innerHTML = `
        <div class="hsim-surv-card" style="border-left:3px solid #00f2c3;">
          <b style="color:#5eead4; font-family:monospace;">LIVE SURVIVAL COUPLING (${s.name})</b>
          <div>❤️ Health: <b style="color:#4ade80;">${Math.round(s.hp)}/100</b> &nbsp;•&nbsp; ⚡ Stamina: <b style="color:#38bdf8;">${Math.round(s.stam)}%</b> &nbsp;•&nbsp; 🌡️ Env Temp: <b style="color:${envT < 0 ? '#ff4d5a' : envT < 10 ? '#60a5fa' : '#4ade80'};">${s.tempC}°C</b></div>
          <div>🍗 Stomach Calories: <b style="color:#fbbf24;">${Math.round(s.cal)}/500</b> &nbsp;•&nbsp; 💧 Hydration: <b style="color:#38bdf8;">${Math.round(s.hyd)}/250</b></div>
          <div>☢️ Radiation: <b style="color:${s.rad > 25 ? '#ff4d5a' : '#4ade80'};">${Math.round(s.rad)}</b> &nbsp;•&nbsp; 🩸 Bleeding: <b style="color:${s.bleed > 0 ? '#ff4d5a' : '#4ade80'};">${Math.round(s.bleed)}</b> &nbsp;•&nbsp; 🔥 Comfort: <b style="color:#f5c841;">${Math.round(s.comfort)}%</b></div>
          <div style="font-family:monospace; font-size:10px; color:${canHeal ? '#4ade80' : '#fca5a5'}; margin-top:2px;">
            Rust Healing Gate: ${canHeal ? '✓ READY (Cal > 100, H2O > 40, Temp ≥ 10°C, Rad < 25, No Bleed)' : '✕ BLOCKED — Restore Calories/H2O, Warm ≥ 10°C, or clear Rad/Bleed'}
          </div>
        </div>
        <div class="hsim-surv-card" style="border-left:3px solid #f5c841;">
          <b style="color:#fde68a; font-family:monospace;">EQUIPPED ATTIRE COVERAGE: ${s.gear.name.toUpperCase()}</b>
          <div>🛡️ Projectile Mitigation: <b>${Math.round(s.gear.proj * 100)}%</b> &nbsp;•&nbsp; ☢️ Radiation Shield: <b>${Math.round(s.gear.rad * 100)}%</b></div>
          <div>❄️ Cold Thermal Rating: <b>${s.gear.cold >= 0 ? '+' : ''}${Math.round((s.gear.cold || 0) * 100)}%</b> &nbsp;•&nbsp; 🖐️ Held Tool: <b>${s.held}</b></div>
          ${s.id === 'player' ? `<div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:4px;">
            <button class="hsim-chip" id="hsim-act-gear">🦺 Cycle Gear [K]</button>
            <button class="hsim-chip" id="hsim-act-water">💧 Drink Water [U]</button>
            <button class="hsim-chip" id="hsim-act-med">💉 Use Medkit [H]</button>
          </div>` : ''}
        </div>
      `;
      const bg = document.getElementById('hsim-act-gear');
      if (bg) bg.onclick = () => { if (typeof SurvivalSystem !== 'undefined') SurvivalSystem.cycleGear(); this.render(); };
      const bw = document.getElementById('hsim-act-water');
      if (bw) bw.onclick = () => { if (typeof SurvivalSystem !== 'undefined') SurvivalSystem.drinkWater(); this.render(); };
      const bm = document.getElementById('hsim-act-med');
      if (bm) bm.onclick = () => { if (typeof SurvivalSystem !== 'undefined') SurvivalSystem.useMedkit(); this.render(); };
    }

    // 7. HumanBehavior Categories & Action List
    const catsEl = document.getElementById('hsim-beh-cats');
    if (catsEl) {
      catsEl.innerHTML = HUMAN_BEHAVIOR_CATS.map(c => `
        <button class="hsim-cat-btn ${this.catFilter === c.id ? 'active' : ''}" data-cat="${c.id}" style="${this.catFilter === c.id ? `border-color:${c.color};color:${c.color};` : ''}">${c.label}</button>
      `).join('');
      catsEl.querySelectorAll('.hsim-cat-btn').forEach(btn => {
        btn.onclick = () => { this.catFilter = btn.dataset.cat; this.render(); };
      });
    }

    const behEl = document.getElementById('hsim-beh-list');
    if (behEl) {
      const items = this.catFilter === 'all' ? HUMAN_BEHAVIORS : HUMAN_BEHAVIORS.filter(b => b.cat === this.catFilter);
      behEl.innerHTML = items.map(b => {
        const cm = HUMAN_BEHAVIOR_CATS.find(c => c.id === b.cat) || { color: '#00f2c3' };
        const running = this.activeBeh && this.activeBeh.id === b.id && this.activeBehTimer > 0;
        return `
          <button class="hsim-beh-card ${running ? 'running' : ''}" data-bid="${b.id}" style="border-left:3px solid ${cm.color};">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:5px; width:100%;">
              <b style="font-size:11px; color:#f8fafc;">${b.name}</b>
              <span style="font-family:monospace; font-size:8.5px; color:${cm.color}; font-weight:900;">${b.cat.toUpperCase()}</span>
            </div>
            <div style="font-family:monospace; font-size:9px; color:#67e8f9;">HumanBehavior::${b.fn}</div>
            <div style="font-size:10px; color:#94a3b8; line-height:1.3;">${b.desc}</div>
          </button>
        `;
      }).join('');
      behEl.querySelectorAll('.hsim-beh-card').forEach(btn => {
        btn.onclick = () => this.performBehavior(btn.dataset.bid);
      });
    }

    const actEl = document.getElementById('hsim-beh-active');
    if (actEl) actEl.textContent = (this.activeBeh && this.activeBehTimer > 0) ? `${this.activeBeh.cat.toUpperCase()} :: ${this.activeBeh.fn}` : 'AUTO-SIM';

    // 8. Telemetry Log
    const logEl = document.getElementById('hsim-beh-log');
    if (logEl) {
      logEl.innerHTML = this.logs.map(l => `
        <div class="hsim-log-line" style="border-left-color:${l.color};"><span style="color:#64748b;">[${l.ts}]</span> ${l.msg}</div>
      `).join('');
    }
    this.syncMiniHudVisibility();
  },

  tick(dt, nowMs) {
    // Decay temporary behavior boosts smoothly back toward homeostasis
    this.bpmBias *= Math.max(0, 1 - dt * 0.14);
    this.cortBias *= Math.max(0, 1 - dt * 0.12);
    if (this.activeBehTimer > 0) {
      this.activeBehTimer = Math.max(0, this.activeBehTimer - dt);
      if (this.activeBehTimer === 0) { this.activeBeh = null; if (this.open) this.render(); }
    }
    if (this.worldScanTimer > 0) this.worldScanTimer = Math.max(0, this.worldScanTimer - dt);

    // Derive live context-aware automatic behavior label from world state
    const s = this.getActiveSubject();
    if (this.activeBeh && this.activeBehTimer > 0) {
      this.autoBehLabel = `Behavior::${this.activeBeh.cat}::${this.activeBeh.fn}`;
    } else if (s.wounded) {
      this.autoBehLabel = 'Behavior::Instinctual::WoundedShock';
    } else if (s.sprinting) {
      this.autoBehLabel = 'Behavior::Instinctual::SprintExertion';
    } else if (s.crouching) {
      this.autoBehLabel = 'Behavior::Learned::StealthCrouch';
    } else if (s.rad > 5) {
      this.autoBehLabel = 'Behavior::Instinctual::RadAvoidance';
    } else if (s.comfort >= 80) {
      this.autoBehLabel = 'Behavior::Emotional::SafeZoneCalm';
    } else if (typeof DriveSystem !== 'undefined' && DriveSystem.activeCar && s.id === 'player') {
      this.autoBehLabel = 'Behavior::Learned::VehicleControl';
    } else {
      this.autoBehLabel = 'Behavior::Cognitive::UrbanPatrol';
    }

    const tSec = (nowMs || performance.now()) * 0.001;
    if (this.open) {
      if (this.autoSpin && !this.dragging) this.yaw += dt * 0.52;
      this.render3DCanvas(tSec, s);
      this.renderECG(tSec, s);
      const kb = document.getElementById('hsim-kpi-bpm'); if (kb) kb.textContent = s.bpm;
      const kr = document.getElementById('hsim-kpi-resp'); if (kr) kr.textContent = s.resp;
      const kt = document.getElementById('hsim-kpi-temp'); if (kt) kt.textContent = s.tempC;
      const kc = document.getElementById('hsim-kpi-cort'); if (kc) kc.textContent = `${s.cort}%`;
    }
    if (this.pinHud && !this.open) {
      this.renderMiniHUD(tSec, s);
    }
  },

  render3DCanvas(t, s) {
    const cv = document.getElementById('hsim-3d-canvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);

    // Determine active animation pose
    let anim = this.poseMode === 'live'
      ? (s.sprinting ? 'sprint' : s.crouching ? 'crouch' : 'idle')
      : this.poseMode;
    if (this.activeBeh && this.activeBehTimer > 0) anim = this.activeBeh.anim;

    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const proj = (x, y, z) => {
      // Center vertical around pelvis/chest (y=0.96)
      const yy = y - 0.96;
      const rx = x * cy + z * sy;
      const rz = -x * sy + z * cy;
      const ry = yy * cp - rz * sp;
      const rz2 = yy * sp + rz * cp + 3.05;
      const f = 315 / Math.max(0.8, rz2);
      return { x: W * 0.5 + rx * f, y: H * 0.51 - ry * f, z: rz2, s: f };
    };

    // 1. Rotating holographic floor ring + radial grid
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 242, 195, 0.18)';
    ctx.lineWidth = 1;
    for (const r of [0.35, 0.65, 0.95]) {
      ctx.beginPath();
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        const p = proj(Math.cos(a) * r, 0.0, Math.sin(a) * r);
        if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 2. Compute articulated 3D joint positions for current pose/behavior
    const stride = anim === 'sprint' ? Math.sin(t * 7.2) * 0.85 : (anim === 'idle' ? Math.sin(t * 1.4) * 0.06 : 0);
    const crouchAmt = (anim === 'crouch' || anim === 'brace') ? 0.24 : 0;
    const breath = Math.sin(t * (anim === 'breath' ? 1.8 : (s.resp / 60) * Math.PI * 2)) * (anim === 'breath' ? 0.036 : 0.012);
    const hipY = 0.92 - crouchAmt + Math.abs(stride) * 0.025;
    const chestY = 1.42 - crouchAmt + breath;
    const headY = 1.72 - crouchAmt + (anim === 'nod' ? Math.sin(t * 7.5) * 0.04 : 0);
    const headTurn = anim === 'scan' ? Math.sin(t * 2.6) * 0.22 : (anim === 'talk' ? Math.sin(t * 5.0) * 0.06 : 0);

    const J = {
      pelvis:   [0, hipY, 0],
      spineMid: [0, (hipY + chestY) * 0.5, anim === 'sprint' ? 0.06 : 0],
      chest:    [0, chestY, anim === 'sprint' ? 0.09 : 0],
      neck:     [0, chestY + 0.14, anim === 'sprint' ? 0.08 : 0],
      head:     [headTurn * 0.12, headY, anim === 'sprint' ? 0.10 : 0],
      lHip:     [-0.14, hipY - 0.02, 0],
      rHip:     [ 0.14, hipY - 0.02, 0],
      lKnee:    [-0.15, 0.50 - crouchAmt * 0.4,  stride * 0.24 + crouchAmt * 0.55],
      rKnee:    [ 0.15, 0.50 - crouchAmt * 0.4, -stride * 0.24 + crouchAmt * 0.55],
      lFoot:    [-0.15, 0.06 + Math.max(0, stride) * 0.11,  stride * 0.32],
      rFoot:    [ 0.15, 0.06 + Math.max(0, -stride) * 0.11, -stride * 0.32],
      lSh:      [-0.25, chestY + 0.05, 0],
      rSh:      [ 0.25, chestY + 0.05, 0],
      lElb:     [-0.31, chestY - 0.22, -stride * 0.18],
      rElb:     [ 0.31, chestY - 0.22,  stride * 0.18],
      lWri:     [-0.30, chestY - 0.46, -stride * 0.26 + 0.06],
      rWri:     [ 0.30, chestY - 0.46,  stride * 0.26 + 0.06]
    };

    // Pose-specific upper limb choreography
    if (anim === 'wave') {
      J.rElb = [0.36, chestY + 0.02, 0.16];
      J.rWri = [0.34 + Math.sin(t * 7.0) * 0.09, chestY + 0.26, 0.28];
    } else if (anim === 'cheer') {
      const p = Math.sin(t * 6.0) * 0.06;
      J.lElb = [-0.36, chestY + 0.12, 0.06]; J.lWri = [-0.40, chestY + 0.38 + p, 0.08];
      J.rElb = [ 0.36, chestY + 0.12, 0.06]; J.rWri = [ 0.40, chestY + 0.38 - p, 0.08];
    } else if (anim === 'brace') {
      J.lElb = [-0.26, chestY - 0.12, 0.24]; J.lWri = [-0.10, chestY + 0.10, 0.30];
      J.rElb = [ 0.26, chestY - 0.12, 0.24]; J.rWri = [ 0.10, chestY + 0.10, 0.30];
    } else if (anim === 'tablet' || anim === 'triage') {
      J.lElb = [-0.26, chestY - 0.20, 0.16]; J.lWri = [-0.10, chestY - 0.16, 0.36];
      J.rElb = [ 0.26, chestY - 0.20, 0.16]; J.rWri = [ 0.10, chestY - 0.16, 0.36];
    } else if (anim === 'think') {
      J.rElb = [0.26, chestY - 0.06, 0.22]; J.rWri = [0.06, headY - 0.11, 0.18];
    } else if (anim === 'toast') {
      J.rElb = [0.30, chestY - 0.08, 0.22]; J.rWri = [0.16, chestY + 0.16 + Math.sin(t * 4) * 0.03, 0.32];
    }

    const rgbCss = (arr, a = 1) => `rgba(${Math.round((arr[0] || 0.2) * 255)},${Math.round((arr[1] || 0.6) * 255)},${Math.round((arr[2] || 0.6) * 255)},${a})`;
    const accCss = rgbCss(s.accentCol || [0, 0.95, 0.76], 0.92);
    const jktCss = rgbCss(s.jacketCol || [0.22, 0.26, 0.20], 0.58);
    const pntCss = rgbCss(s.pantCol || [0.16, 0.18, 0.21], 0.62);

    const drawSeg = (a, b, r, col, partId) => {
      const pa = proj(a[0], a[1], a[2]), pb = proj(b[0], b[1], b[2]);
      const sel = this.selectedPart === partId;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = sel ? '#00f2c3' : col;
      ctx.lineWidth = Math.max(2, r * (pa.s + pb.s) * 0.5);
      if (sel) { ctx.shadowColor = '#00f2c3'; ctx.shadowBlur = 14; }
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
      ctx.restore();
    };

    const drawNode = (pt, r, fill, stroke, partId) => {
      const p = proj(pt[0], pt[1], pt[2]);
      const sel = this.selectedPart === partId;
      const rad = Math.max(2.5, r * p.s);
      ctx.save();
      ctx.fillStyle = fill;
      ctx.strokeStyle = sel ? '#ffffff' : stroke;
      ctx.lineWidth = sel ? 2.2 : 1.1;
      if (sel) { ctx.shadowColor = '#00f2c3'; ctx.shadowBlur = 14; }
      ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      return { x: p.x, y: p.y, r: Math.max(12, rad + 6), z: p.z, partId };
    };

    this._hitPts = [];
    const regHit = (pt, partId, r = 16) => {
      const p = proj(pt[0], pt[1], pt[2]);
      this._hitPts.push({ x: p.x, y: p.y, r, z: p.z, partId });
    };

    // 3. Outer Gear / Muscular Silhouette Capsules
    const shellAlpha = this.xray ? 0.34 : 0.78;
    const limbCol = this.showGear ? jktCss : `rgba(38, 166, 154, ${shellAlpha})`;
    const legCol  = this.showGear ? pntCss : `rgba(38, 166, 154, ${shellAlpha})`;

    drawSeg(J.lHip, J.lKnee, 0.088, legCol, 'l_thigh');
    drawSeg(J.lKnee, J.lFoot, 0.070, legCol, 'l_thigh');
    drawSeg(J.rHip, J.rKnee, 0.088, legCol, 'r_thigh');
    drawSeg(J.rKnee, J.rFoot, 0.070, legCol, 'r_thigh');
    drawSeg(J.pelvis, J.chest, 0.165, limbCol, 'spine');
    drawSeg(J.lSh, J.lElb, 0.064, limbCol, 'l_arm');
    drawSeg(J.lElb, J.lWri, 0.052, limbCol, 'l_arm');
    drawSeg(J.rSh, J.rElb, 0.064, limbCol, 'r_arm');
    drawSeg(J.rElb, J.rWri, 0.052, limbCol, 'r_arm');
    drawSeg(J.chest, J.head, 0.058, `rgba(180, 220, 215, ${shellAlpha})`, 'spine');

    // Articulated 5-Finger Fans on Left & Right Hands + 5-Toe Foot Indicators!
    for (const [wri, elb, side, fPart, pPart] of [
      [J.lWri, J.lElb, -1, 'l_fingers', 'l_palm'],
      [J.rWri, J.rElb,  1, 'r_fingers', 'r_palm']
    ]) {
      const dx = wri[0] - elb[0], dy = wri[1] - elb[1], dz = wri[2] - elb[2];
      const len = Math.hypot(dx, dy, dz) || 1;
      const ux = dx / len, uy = dy / len, uz = dz / len;
      const palm = [wri[0] + ux * 0.055, wri[1] + uy * 0.055, wri[2] + uz * 0.055];
      drawNode(palm, 0.036, 'rgba(0, 242, 195, 0.35)', '#5eead4', pPart);
      regHit(palm, pPart, 14);
      const selF = this.selectedPart === fPart;
      for (let fi = -2; fi <= 2; fi++) {
        const spread = fi * 0.022;
        const flen = fi === -2 * side ? 0.055 : (0.078 - Math.abs(fi) * 0.008);
        const tip = [palm[0] + ux * flen + spread, palm[1] + uy * flen - 0.015, palm[2] + uz * flen + Math.abs(fi) * 0.008];
        drawSeg(palm, tip, 0.011, selF ? '#00f2c3' : 'rgba(94, 234, 212, 0.85)', fPart);
      }
      regHit([palm[0] + ux * 0.07, palm[1] + uy * 0.07, palm[2] + uz * 0.07], fPart, 16);
    }

    // Feet + Toes
    for (const [ft, partId] of [[J.lFoot, 'l_foot'], [J.rFoot, 'r_foot']]) {
      const toe = [ft[0], ft[1] - 0.02, ft[2] + 0.14];
      drawSeg(ft, toe, 0.044, this.selectedPart === partId ? '#00f2c3' : 'rgba(94, 234, 212, 0.55)', partId);
      regHit(toe, partId, 16);
    }

    // 4. X-Ray Internal Skeleton & Animated Organs (Brain, Eyes, Ears, Nose, Mouth, Heart, Lungs, Stomach, Spine)
    if (this.xray) {
      // Spine vertebrae dots
      for (let i = 0; i <= 7; i++) {
        const f = i / 7;
        const vx = J.pelvis[0] + (J.neck[0] - J.pelvis[0]) * f;
        const vy = J.pelvis[1] + (J.neck[1] - J.pelvis[1]) * f;
        const vz = J.pelvis[2] + (J.neck[2] - J.pelvis[2]) * f - 0.03;
        drawNode([vx, vy, vz], 0.016, 'rgba(226, 232, 240, 0.72)', '#94a3b8', 'spine');
      }
      // Expanding Lungs (left & right lobes)
      const lungScale = 1 + breath * 4.5;
      drawNode([-0.085, chestY - 0.03, 0.02], 0.062 * lungScale, 'rgba(56, 189, 248, 0.34)', '#38bdf8', 'lungs');
      drawNode([ 0.085, chestY - 0.03, 0.02], 0.062 * lungScale, 'rgba(56, 189, 248, 0.34)', '#38bdf8', 'lungs');
      regHit([0.085, chestY - 0.03, 0.02], 'lungs', 16);

      // Beating Heart synced to live BPM!
      const beatPhase = (t * (s.bpm / 60)) % 1;
      const beatPulse = beatPhase < 0.18 ? 1 + Math.sin((beatPhase / 0.18) * Math.PI) * 0.28 : 1.0;
      const heartPt = [-0.035, chestY - 0.05, 0.05];
      drawNode(heartPt, 0.046 * beatPulse, 'rgba(244, 63, 94, 0.85)', '#fda4af', 'heart');
      regHit(heartPt, 'heart', 16);

      // Stomach (color-coded to live calories!)
      const stCol = s.cal > 150 ? 'rgba(245, 200, 65, 0.62)' : 'rgba(248, 113, 113, 0.72)';
      const stPt = [0.02, hipY + 0.18, 0.04];
      drawNode(stPt, 0.058, stCol, '#fde68a', 'stomach');
      regHit(stPt, 'stomach', 16);
    }

    // 5. Head Cranium + Facial Anatomy (Eyes, Ears, Nose, Mouth/Teeth) + Gear Helmet/Fedora
    const h = J.head;
    drawNode(h, 0.135, this.showGear && s.isAndroid ? 'rgba(226, 240, 255, 0.42)' : (this.showGear && s.isHazmat ? 'rgba(234, 179, 8, 0.45)' : 'rgba(94, 234, 212, 0.22)'), s.isAndroid ? '#bae6fd' : accCss, 'cranium');
    regHit([h[0], h[1] + 0.07, h[2]], 'cranium', 18);

    // Neural glow inside cranium when thinking/scanning
    if (this.xray) {
      const brainPulse = 0.75 + Math.sin(t * 4.2) * 0.2;
      drawNode([h[0], h[1] + 0.03, h[2]], 0.082, `rgba(168, 85, 247, ${0.42 * brainPulse})`, '#c084fc', 'cranium');
    }
    // Eyes (x2)
    drawNode([h[0] - 0.045, h[1] + 0.02, h[2] + 0.115], 0.018, '#00f2fe', '#ffffff', 'eyes');
    drawNode([h[0] + 0.045, h[1] + 0.02, h[2] + 0.115], 0.018, '#00f2fe', '#ffffff', 'eyes');
    regHit([h[0], h[1] + 0.02, h[2] + 0.12], 'eyes', 14);
    // Ears (x2)
    drawNode([h[0] - 0.135, h[1] + 0.00, h[2]], 0.020, 'rgba(56, 189, 248, 0.5)', '#38bdf8', 'ears');
    drawNode([h[0] + 0.135, h[1] + 0.00, h[2]], 0.020, 'rgba(56, 189, 248, 0.5)', '#38bdf8', 'ears');
    regHit([h[0] + 0.135, h[1], h[2]], 'ears', 12);
    // Nose & Mouth/Teeth
    drawNode([h[0], h[1] - 0.015, h[2] + 0.132], 0.014, '#5eead4', '#ccfbf1', 'nose');
    regHit([h[0], h[1] - 0.015, h[2] + 0.132], 'nose', 10);
    drawNode([h[0], h[1] - 0.055, h[2] + 0.118], 0.022, 'rgba(254, 243, 199, 0.78)', '#fde68a', 'mouth');
    regHit([h[0], h[1] - 0.055, h[2] + 0.118], 'mouth', 12);

    // Optional Fedora brim or Hazmat visor silhouette when Gear shell is enabled
    if (this.showGear && s.isMobster) {
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 200, 65, 0.72)'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        const p = proj(h[0] + Math.cos(a) * 0.22, h[1] + 0.12, h[2] + Math.sin(a) * 0.22);
        if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Register remaining limb hit points
    regHit(J.spineMid, 'spine', 18);
    regHit(J.lElb, 'l_arm', 16);
    regHit(J.rElb, 'r_arm', 16);
    regHit(J.lKnee, 'l_thigh', 18);
    regHit(J.rKnee, 'r_thigh', 18);

    // 6. Selected Part Callout Reticle & Scan Line
    const selHit = this._hitPts.find(hp => hp.partId === this.selectedPart);
    if (selHit) {
      ctx.save();
      const pulse = 1 + Math.sin(t * 6) * 0.16;
      ctx.strokeStyle = '#00f2c3'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(selHit.x, selHit.y, 13 * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(selHit.x + 13 * pulse, selHit.y);
      ctx.lineTo(Math.min(W - 14, selHit.x + 48), Math.max(24, selHit.y - 18));
      ctx.stroke();
      ctx.restore();
    }

    // Subtle horizontal holographic scan beam
    const scanY = ((t * 58) % H);
    const grad = ctx.createLinearGradient(0, scanY - 14, 0, scanY + 14);
    grad.addColorStop(0, 'rgba(0, 242, 195, 0)');
    grad.addColorStop(0.5, 'rgba(0, 242, 195, 0.12)');
    grad.addColorStop(1, 'rgba(0, 242, 195, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, scanY - 14, W, 28);
  },

  renderECG(t, s) {
    const cv = document.getElementById('hsim-ecg-canvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const freq = s.bpm / 60;
    const col = s.wounded ? '#ff4d5a' : s.bpm > 110 ? '#f5c841' : '#00f2c3';
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = 0; x < W; x++) {
      const ph = ((t * freq) - (W - x) * 0.011 * freq) % 1;
      const p = ph < 0 ? ph + 1 : ph;
      let y = 0;
      if (p > 0.10 && p < 0.18) y = -0.18 * Math.sin(((p - 0.10) / 0.08) * Math.PI);
      else if (p >= 0.22 && p < 0.25) y = 0.22;
      else if (p >= 0.25 && p < 0.29) y = -0.95;
      else if (p >= 0.29 && p < 0.33) y = 0.35;
      else if (p >= 0.42 && p < 0.56) y = -0.28 * Math.sin(((p - 0.42) / 0.14) * Math.PI);
      const sy = H * 0.58 + y * (H * 0.42);
      if (x === 0) ctx.moveTo(x, sy); else ctx.lineTo(x, sy);
    }
    ctx.stroke();
  },

  renderMiniHUD(t, s) {
    const now = performance.now();
    if (now - this._lastHudSync > 120) {
      this._lastHudSync = now;
      const sn = document.getElementById('hmh-subj'); if (sn) sn.textContent = s.name.toUpperCase();
      const hb = document.getElementById('hmh-bpm');
      if (hb) {
        hb.textContent = `${s.bpm} BPM`;
        hb.style.color = s.wounded ? '#ff4d5a' : s.bpm > 110 ? '#f5c841' : '#4ade80';
      }
      const ho = document.getElementById('hmh-o2'); if (ho) ho.textContent = `${s.spo2}%`;
      const hf = document.getElementById('hmh-focus');
      if (hf) {
        hf.textContent = s.cort < 30 ? 'CALM' : s.cort < 60 ? 'ALERT' : 'STRESS';
        hf.style.color = s.cort < 30 ? '#4ade80' : s.cort < 60 ? '#f5c841' : '#ff4d5a';
      }
      const hbeh = document.getElementById('hmh-beh'); if (hbeh) hbeh.textContent = this.autoBehLabel;
    }

    const cv = document.getElementById('hmh-canvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const colFor = (pct) => pct >= 75 ? '#00f2c3' : pct >= 45 ? '#f5c841' : '#ff4d5a';
    const seg = (x1, y1, x2, y2, w, col) => {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    };
    const hc = colFor(this.getPartIntegrity('cranium', s));
    const tc = colFor(this.getPartIntegrity('heart', s));
    const lc = colFor(this.getPartIntegrity('l_thigh', s));
    const ac = colFor(this.getPartIntegrity('r_arm', s));
    // Head
    ctx.fillStyle = hc; ctx.beginPath(); ctx.arc(38, 17, 9, 0, Math.PI * 2); ctx.fill();
    // Torso & Spine
    seg(38, 28, 38, 58, 14, tc);
    // Arms
    seg(28, 34, 16, 56, 5, ac); seg(48, 34, 60, 56, 5, ac);
    // Legs
    seg(33, 60, 28, 96, 6, lc); seg(43, 60, 48, 96, 6, lc);
    // Beating heart dot
    const pulse = 2.4 + Math.sin(t * (s.bpm / 60) * Math.PI * 2) * 1.1;
    ctx.fillStyle = '#ff4d5a'; ctx.beginPath(); ctx.arc(35, 38, Math.max(1.5, pulse), 0, Math.PI * 2); ctx.fill();
  },

  bindUI() {
    const closeBtn = document.getElementById('hsim-close');
    if (closeBtn) closeBtn.onclick = () => this.toggle(false);
    if (humanSimModal) humanSimModal.onclick = e => { if (e.target === humanSimModal) this.toggle(false); };

    const hudBtn = document.getElementById('btn-humansim');
    if (hudBtn) hudBtn.onclick = () => this.toggle();

    const pinBtn = document.getElementById('hsim-pin-btn');
    if (pinBtn) pinBtn.onclick = () => {
      this.pinHud = !this.pinHud;
      this.save();
      this.syncMiniHudVisibility();
      showToast(this.pinHud ? '📌 Mini Bio-HUD pinned on screen!' : '📌 Mini Bio-HUD unpinned.');
    };
    const mOpen = document.getElementById('hmh-open-btn');
    if (mOpen) mOpen.onclick = () => this.toggle(true);
    const mClose = document.getElementById('hmh-close-btn');
    if (mClose) mClose.onclick = () => { this.pinHud = false; this.save(); this.syncMiniHudVisibility(); };

    const tpBtn = document.getElementById('hsim-3p-btn');
    if (tpBtn) tpBtn.onclick = () => {
      this.toggle(false);
      if (typeof toggleBodyView === 'function') {
        if (typeof player !== 'undefined' && !player.thirdPerson) toggleBodyView();
        else showToast('👁️ 3rd-Person 3D Body Camera active — press [V] anytime to toggle!');
      }
      this.worldScanTimer = 4.0;
    };

    const spBtn = document.getElementById('hsim-toggle-spin');
    if (spBtn) spBtn.onclick = () => { this.autoSpin = !this.autoSpin; this.save(); this.render(); };
    const xrBtn = document.getElementById('hsim-toggle-xray');
    if (xrBtn) xrBtn.onclick = () => { this.xray = !this.xray; this.save(); this.render(); };
    const grBtn = document.getElementById('hsim-toggle-gear');
    if (grBtn) grBtn.onclick = () => { this.showGear = !this.showGear; this.save(); this.render(); };
    const poseBtn = document.getElementById('hsim-pose-btn');
    if (poseBtn) poseBtn.onclick = () => {
      const modes = ['live', 'idle', 'sprint', 'crouch'];
      this.poseMode = modes[(modes.indexOf(this.poseMode) + 1) % modes.length];
      this.render();
    };

    document.querySelectorAll('.hsim-tab').forEach(b => {
      b.onclick = () => { this.tab = b.dataset.htab; this.render(); };
    });

    const copyBtn = document.getElementById('hsim-copy-assembly');
    if (copyBtn) copyBtn.onclick = () => {
      const txt = this.buildAssemblyReport(this.getActiveSubject());
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => showToast('📋 Copied ShowBodyAssembly Rust struct output!')).catch(() => showToast('📋 Highlight & copy from code box!'));
      } else {
        showToast('📋 Highlight & copy from code box!');
      }
    };

    const clrLog = document.getElementById('hsim-clear-log');
    if (clrLog) clrLog.onclick = () => { this.logs = []; this.render(); };

    // Interactive 3D Orbit Drag & Click-to-Select Body Part on #hsim-3d-canvas
    const cv = document.getElementById('hsim-3d-canvas');
    if (cv) {
      cv.addEventListener('pointerdown', e => {
        this.dragging = true; this.dragMoved = false;
        this.dragX = e.clientX; this.dragY = e.clientY;
        try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      });
      cv.addEventListener('pointermove', e => {
        if (!this.dragging) return;
        const dx = e.clientX - this.dragX, dy = e.clientY - this.dragY;
        if (Math.hypot(dx, dy) > 3) this.dragMoved = true;
        this.yaw += dx * 0.012;
        this.pitch = Math.max(-0.55, Math.min(0.55, this.pitch + dy * 0.009));
        this.dragX = e.clientX; this.dragY = e.clientY;
      });
      const endDrag = e => {
        if (!this.dragging) return;
        this.dragging = false;
        if (!this.dragMoved && this._hitPts.length) {
          const rect = cv.getBoundingClientRect();
          const mx = (e.clientX - rect.left) * (cv.width / Math.max(1, rect.width));
          const my = (e.clientY - rect.top) * (cv.height / Math.max(1, rect.height));
          let best = null, bestD = 32;
          for (const hp of this._hitPts) {
            const d = Math.hypot(mx - hp.x, my - hp.y);
            if (d < Math.max(bestD, hp.r) && (!best || d < bestD)) { best = hp; bestD = d; }
          }
          if (best) {
            this.selectedPart = best.partId;
            this.save();
            if (typeof SoundFX !== 'undefined' && SoundFX.click) SoundFX.click();
            this.render();
          }
        }
      };
      cv.addEventListener('pointerup', endDrag);
      cv.addEventListener('pointercancel', endDrag);
    }
  }
};

function toggleHumanSimModal(force) {
  if (typeof HumanSimSystem !== 'undefined') HumanSimSystem.toggle(force);
}
HumanSimSystem.init();

// =========================================================================
// 9O. RUST CARGO CRATES REGISTRY & WORKSPACE Cargo.toml INSPECTOR (Step 62!)
// =========================================================================
const cargoModal = document.getElementById('cargo-modal');

const CargoCrateSystem = {
  open: false,
  tab: 'crates',
  filter: 'all',
  selectedId: null,
  published: {},
  created: [],

  init() {
    this.load();
    this.bindUI();
  },
  load() {
    try {
      const raw = localStorage.getItem('wallst3d_cargo_v1');
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.published && typeof d.published === 'object') this.published = d.published;
      if (Array.isArray(d.created)) this.created = d.created;
    } catch (_) {}
  },
  save() {
    try { localStorage.setItem('wallst3d_cargo_v1', JSON.stringify({ published: this.published, created: this.created })); } catch (_) {}
  },
  recordCreated(name, kind) {
    if (!this.created.some(x => x.name === name)) {
      this.created.push({ name, kind, ver: '0.1.0', entryFile: kind === 'lib' ? 'src/lib.rs' : 'src/main.rs' });
      this.save();
    }
  },
  getStats() {
    const all = (typeof lootCrates !== 'undefined') ? lootCrates : [];
    const col = all.filter(c => c.looted);
    return {
      total: all.length,
      collected: col.length,
      libs: col.filter(c => c.crateKind === 'lib').length,
      bins: col.filter(c => c.crateKind === 'bin').length,
      published: Object.keys(this.published).filter(k => this.published[k]).length
    };
  },
  buildWorkspaceToml() {
    const collected = (typeof lootCrates !== 'undefined') ? lootCrates.filter(c => c.looted && c.crateName) : [];
    const seen = new Set();
    const depLines = [];
    for (const c of collected) {
      if (seen.has(c.crateName)) continue;
      seen.add(c.crateName);
      if (c.crateName === 'quant_alpha') {
        depLines.push(`quant_alpha = { path = "../quant_alpha" } # Library crate (src/lib.rs)`);
      } else {
        depLines.push(`${c.crateName} = "${c.crateVer}" # ${c.crateKind === 'bin' ? 'Binary (src/main.rs)' : 'Library (src/lib.rs)'}`);
      }
    }
    for (const cr of this.created) {
      if (!seen.has(cr.name)) {
        seen.add(cr.name);
        depLines.push(`${cr.name} = { path = "./${cr.name}" } # Created via cargo new`);
      }
    }
    if (!depLines.length) {
      depLines.push('# Loot any 3D Cargo Crate across Lower Manhattan or DUMBO to populate [dependencies]!');
      depLines.push('rand = "0.8.5"');
    }
    return [
      `[package]`,
      `name = "wall_street_quant_workspace"`,
      `version = "0.1.0"`,
      `edition = "2021"`,
      `authors = ["QuantInvests Wall St Survivor <quant@wallst3d.local>"]`,
      `description = "Lower Manhattan Rust Cargo Workspace compiled from 3D looted crates."`,
      `license = "MIT"`,
      ``,
      `[dependencies]`,
      ...depLines
    ].join('\n');
  },
  publishCrate(crateObj) {
    if (!crateObj || !crateObj.looted) {
      showToast('📦 Collect this 3D Cargo Crate in Lower Manhattan first before publishing to crates.io!');
      return false;
    }
    const key = crateObj.crateName || crateObj.id;
    if (this.published[key]) {
      showToast(`✅ ${key} v${crateObj.crateVer} is already published on crates.io!`);
      return false;
    }
    this.published[key] = true;
    this.save();
    if (typeof player !== 'undefined') player.scrap += 15;
    if (typeof RoadmapSystem !== 'undefined') { RoadmapSystem.netWorth += 2500; RoadmapSystem.syncUI(); }
    if (typeof SoundFX !== 'undefined') SoundFX.card();
    showToast(`🚀 cargo publish: ${key} v${crateObj.crateVer} PUBLISHED TO CRATES.IO! (+15 SCRAP, +$2,500 AUM)`);
    this.render();
    return true;
  },
  publishFromCLI(nameArg) {
    const col = (typeof lootCrates !== 'undefined') ? lootCrates.filter(c => c.looted && c.crateName) : [];
    const pick = nameArg
      ? col.find(c => c.crateName.toLowerCase() === nameArg.toLowerCase())
      : col.find(c => !this.published[c.crateName]);
    if (!pick) {
      return col.length
        ? 'All collected Cargo Crates are already published to crates.io! Loot more 3D Cargo Crates in Manhattan.'
        : 'error: no collected Cargo Crates ready to publish — press [E] on any 3D Cargo Crate in the world first!';
    }
    const ok = this.publishCrate(pick);
    return ok
      ? `    Updating crates.io index\n   Packaging ${pick.crateName} v${pick.crateVer}\n   Uploading ${pick.crateName} v${pick.crateVer} to crates.io\n   Published ${pick.crateName} v${pick.crateVer} (+15 SCRAP, +$2,500 AUM)!`
      : `crate \`${pick.crateName}\` v${pick.crateVer} is already published on crates.io.`;
  },
  toggle(force, tab) {
    const next = typeof force === 'boolean' ? force : !this.open;
    if (tab) this.tab = tab;
    if (next) {
      closeAllModals('cargo');
      clearHeldKeys();
    }
    this.open = next;
    if (cargoModal) cargoModal.classList.toggle('open', next);
    if (next) this.render();
  },
  render() {
    if (!this.open) return;
    const st = this.getStats();
    const sub = document.getElementById('crg-sub');
    if (sub) sub.textContent = `COLLECTED ${st.collected}/${st.total} 3D CARGO CRATES • ${st.libs} LIB (src/lib.rs) • ${st.bins} BIN (src/main.rs) • ${st.published} PUBLISHED TO CRATES.IO`;

    document.querySelectorAll('.crg-tab').forEach(b => b.classList.toggle('active', b.dataset.ctab === this.tab));
    ['crates', 'toml', 'guide'].forEach(k => {
      const p = document.getElementById('crg-pane-' + k);
      if (p) p.classList.toggle('active', this.tab === k);
    });

    const flts = [
      { id: 'all', lbl: `All (${st.total})` },
      { id: 'lib', lbl: 'Library (src/lib.rs)' },
      { id: 'bin', lbl: 'Binary (src/main.rs)' },
      { id: 'collected', lbl: `Collected (${st.collected})` },
      { id: 'uncollected', lbl: `In 3D World (${st.total - st.collected})` }
    ];
    const fltEl = document.getElementById('crg-filters');
    if (fltEl) {
      fltEl.innerHTML = flts.map(f => `<button class="crg-flt ${this.filter === f.id ? 'active' : ''}" data-flt="${f.id}">${f.lbl}</button>`).join('');
      fltEl.querySelectorAll('.crg-flt').forEach(b => { b.onclick = () => { this.filter = b.dataset.flt; this.render(); }; });
    }

    const all = (typeof lootCrates !== 'undefined') ? lootCrates : [];
    const list = all.filter(c => {
      if (this.filter === 'lib') return c.crateKind === 'lib';
      if (this.filter === 'bin') return c.crateKind === 'bin';
      if (this.filter === 'collected') return c.looted;
      if (this.filter === 'uncollected') return !c.looted;
      return true;
    });
    if (!this.selectedId || !list.some(c => c.id === this.selectedId)) {
      this.selectedId = list.length ? list[0].id : null;
    }

    const listEl = document.getElementById('crg-list');
    if (listEl) {
      listEl.innerHTML = list.map(c => {
        const isBin = c.crateKind === 'bin';
        const isPub = !!this.published[c.crateName];
        const tagCol = isBin ? '#38bdf8' : '#fb923c';
        return `
          <button class="crg-row ${this.selectedId === c.id ? 'selected' : ''}" data-cid="${c.id}" style="border-left:3px solid ${tagCol};">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; width:100%;">
              <b style="font-family:monospace; font-size:11.5px; color:#fff7ed;">${c.crateName || c.id} <span style="color:#94a3b8; font-weight:600;">v${c.crateVer || '0.1.0'}</span></b>
              <span style="font-family:monospace; font-size:9px; color:${c.looted ? '#4ade80' : '#f5c841'}; font-weight:900;">${isPub ? '🚀 PUBLISHED' : (c.looted ? '✓ COLLECTED' : '📍 IN 3D')}</span>
            </div>
            <div style="display:flex; justify-content:space-between; font-family:monospace; font-size:9.5px; color:${tagCol};">
              <span>${isBin ? 'BIN • src/main.rs' : 'LIB • src/lib.rs'}</span>
              <span style="color:#94a3b8;">Tier ${c.tier} • +${c.scrap} Scrap</span>
            </div>
          </button>
        `;
      }).join('') || '<div style="font-family:monospace;font-size:11px;color:#94a3b8;padding:10px;">No crates match this filter.</div>';
      listEl.querySelectorAll('.crg-row').forEach(b => { b.onclick = () => { this.selectedId = b.dataset.cid; this.render(); }; });
    }

    const detEl = document.getElementById('crg-detail');
    const sel = list.find(c => c.id === this.selectedId);
    if (detEl && sel) {
      const isBin = sel.crateKind === 'bin';
      const isPub = !!this.published[sel.crateName];
      const depsStr = (sel.deps && sel.deps.length)
        ? sel.deps.map(([k, v]) => `${k} = ${v.startsWith('{') ? v : `"${v}"`}`).join('\n')
        : '# zero external dependencies (std only)';
      const tomlCard = `[package]\nname = "${sel.crateName}"\nversion = "${sel.crateVer}"\nedition = "2021"\nlicense = "MIT"\n\n[dependencies]\n${depsStr}`;
      detEl.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <div>
            <b style="font-size:15px; color:#fff7ed; font-family:monospace;">📦 ${sel.crateName} v${sel.crateVer}</b>
            <div style="font-family:monospace; font-size:10px; color:${isBin ? '#38bdf8' : '#fb923c'};">${isBin ? 'BINARY CRATE (Executable Entry Point: src/main.rs)' : 'LIBRARY CRATE (Reusable Module: src/lib.rs)'}</div>
          </div>
          <span style="font-family:monospace; font-size:10px; padding:3px 7px; border-radius:4px; background:rgba(255,255,255,0.06); color:${sel.looted ? '#4ade80' : '#f5c841'};">${isPub ? '🚀 ON CRATES.IO' : (sel.looted ? '✓ IN CARGO.TOML' : `XYZ (${Math.round(sel.x)}, ${sel.y.toFixed(1)}, ${Math.round(sel.z)})`)}</span>
        </div>
        <div style="font-size:11.5px; color:#cbd5e1; line-height:1.45;">${sel.summary || ''}</div>
        <div style="font-family:monospace; font-size:9.5px; color:#fdba74; font-weight:800;">Cargo.toml</div>
        <pre class="hsim-code-out" style="min-height:92px; max-height:130px; color:#fed7aa;">${tomlCard.replace(/</g, '&lt;')}</pre>
        <div style="font-family:monospace; font-size:9.5px; color:#5eead4; font-weight:800;">${sel.entryFile}</div>
        <pre class="hsim-code-out" style="min-height:80px; max-height:130px; color:#a7f3d0;">${(sel.snippet || '').replace(/</g, '&lt;')}</pre>
        <div style="display:flex; gap:7px; flex-wrap:wrap; margin-top:2px;">
          ${!sel.looted ? `<button class="btn btn-sm" id="crg-pin-btn" style="background:#0b3142;border-color:#00f2fe;color:#cffafe;">📍 Pin Crate in 3D</button>` : ''}
          ${sel.looted && !isPub ? `<button class="btn btn-sm" id="crg-pub-btn" style="background:#7c2d12;border-color:#fb923c;color:#ffedd5;">🚀 cargo publish (+15 Scrap, +$2.5K)</button>` : ''}
          <button class="btn btn-sm" id="crg-cli-btn" style="background:#065f46;border-color:#00e676;color:#ecfdf5;">🔨 cargo build in 3F Bash</button>
        </div>
      `;
      const pinBtn = document.getElementById('crg-pin-btn');
      if (pinBtn) pinBtn.onclick = () => {
        activeWaypoint = { x: sel.x, y: sel.y, z: sel.z, name: `CARGO: ${sel.crateName}`, color: '#fb923c' };
        this.toggle(false);
        showToast(`📍 Pinned 3D Cargo Crate: ${sel.crateName} v${sel.crateVer} (${sel.entryFile})!`);
      };
      const pubBtn = document.getElementById('crg-pub-btn');
      if (pubBtn) pubBtn.onclick = () => this.publishCrate(sel);
      const cliBtn = document.getElementById('crg-cli-btn');
      if (cliBtn) cliBtn.onclick = () => {
        this.toggle(false);
        if (typeof EngFloorSystem !== 'undefined') { EngFloorSystem.open('term'); EngFloorSystem.runCommand('cargo build'); }
      };
    }

    const tomlOut = document.getElementById('crg-toml-out');
    if (tomlOut) tomlOut.textContent = this.buildWorkspaceToml();
  },
  bindUI() {
    const closeBtn = document.getElementById('crg-close');
    if (closeBtn) closeBtn.onclick = () => this.toggle(false);
    if (cargoModal) cargoModal.onclick = e => { if (e.target === cargoModal) this.toggle(false); };
    document.querySelectorAll('.crg-tab').forEach(b => {
      b.onclick = () => { this.tab = b.dataset.ctab; this.render(); };
    });
    const openTerm = document.getElementById('crg-open-term');
    if (openTerm) openTerm.onclick = () => {
      this.toggle(false);
      if (typeof EngFloorSystem !== 'undefined') { EngFloorSystem.open('term'); EngFloorSystem.runCommand('cargo list'); }
    };
    const buildBtn = document.getElementById('crg-build-btn');
    if (buildBtn) buildBtn.onclick = () => {
      this.toggle(false);
      if (typeof EngFloorSystem !== 'undefined') { EngFloorSystem.open('term'); EngFloorSystem.runCommand('cargo build'); }
    };
    const copyBtn = document.getElementById('crg-copy-toml');
    if (copyBtn) copyBtn.onclick = () => {
      const txt = this.buildWorkspaceToml();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => showToast('📋 Copied live Workspace Cargo.toml!')).catch(() => showToast('📋 Select & copy Cargo.toml text!'));
      } else {
        showToast('📋 Select & copy Cargo.toml text!');
      }
    };
  }
};
function toggleCargoModal(force, tab) {
  if (typeof CargoCrateSystem !== 'undefined') CargoCrateSystem.toggle(force, tab);
}
CargoCrateSystem.init();

// =========================================================================
// STEP 67 + 68: QIIQ (QUANTINVESTS IQ) COMPUTE MINING, ROTATING STORE,
// RIG FORGE, DRAG-AND-DROP 4F RACKS, MINI-GAME ARCADE & WALLET ADAPTER
// - 100% offline-simulated closed-loop tokenomics inspired by RollerCoin
// - Isolated QIIQWalletAdapter for future opt-in Stripe/IAP receipt signing
// - Dual tokens: QIIQ (utility token) + QST (free-to-earn season token)
// - Consumable sink: CRYO Liquid-Immersion Coolant (0..100%)
// - Static-cached 3D compute rigs & rack skins on the 8 HQ 4F rack frames
// =========================================================================
const QIIQ_SAVE_KEY = 'quantinvests_qiiq_v1';
const QIIQ_FLASH_CYCLE_MS = 4 * 3600 * 1000;
const QIIQ_RARITIES = [
  { id: 'common',    name: 'Common',    col: '#94a3b8', rgb: [0.55, 0.62, 0.72], mult: 1.0,  bonusAdd: 0.00 },
  { id: 'uncommon',  name: 'Uncommon',  col: '#4ade80', rgb: [0.18, 0.88, 0.45], mult: 2.15, bonusAdd: 0.06 },
  { id: 'rare',      name: 'Rare',      col: '#38bdf8', rgb: [0.00, 0.82, 1.00], mult: 4.4,  bonusAdd: 0.14 },
  { id: 'epic',      name: 'Epic',      col: '#c084fc', rgb: [0.70, 0.36, 0.98], mult: 9.0,  bonusAdd: 0.28 },
  { id: 'mythic',    name: 'Mythic',    col: '#fbbf24', rgb: [1.00, 0.72, 0.14], mult: 19.5, bonusAdd: 0.52 }
];
const QIIQ_RIG_FAMILIES = [
  { id: 'qiiq_nano',   name: 'QIIQ Nano Blade',    icon: '🔹', baseTh: 180,  baseBonus: 0.05, qiiqCost: 12,  qstCost: 60,  tag: 'STARTER' },
  { id: 'signed_seal', name: 'Signed & Sealed IQ', icon: '🔐', baseTh: 620,  baseBonus: 0.12, qiiqCost: 34,  qstCost: 0,   tag: 'CORE' },
  { id: 'chef_blade',  name: 'Alpha Chef Blade',   icon: '⚡', baseTh: 460,  baseBonus: 0.08, qiiqCost: 24,  qstCost: 110, tag: 'SPEED' },
  { id: 'granite_rig', name: 'Granite Grip ASIC',  icon: '🧊', baseTh: 380,  baseBonus: 0.15, qiiqCost: 28,  qstCost: 0,   tag: 'BONUS' },
  { id: 'hashbreaker', name: 'Hashbreaker Thor-V', icon: '🔨', baseTh: 980,  baseBonus: 0.20, qiiqCost: 58,  qstCost: 0,   tag: 'FLAGSHIP' },
  { id: 'cryo_node',   name: 'Cryo Tensor Pod',    icon: '❄️', baseTh: 1450, baseBonus: 0.28, qiiqCost: 85,  qstCost: 0,   tag: 'WHALE' }
];
const QIIQ_RACK_SKINS = [
  { id: 'obsidian', name: 'Obsidian Stealth',  icon: '⬛', qstCost: 0,   qiiqCost: 0,  bonus: 0.00, chassis: [0.11, 0.14, 0.20], face: [0.05, 0.08, 0.13], trim: [0.00, 0.88, 1.00], cssBorder: 'rgba(0,242,254,0.34)',  cssBg: 'rgba(8,14,28,0.94)' },
  { id: 'titanium', name: 'Brushed Titanium',  icon: '🩶', qstCost: 150, qiiqCost: 18, bonus: 0.04, chassis: [0.54, 0.60, 0.68], face: [0.22, 0.26, 0.34], trim: [0.76, 0.94, 1.00], cssBorder: 'rgba(186,230,253,0.62)', cssBg: 'rgba(24,33,48,0.95)' },
  { id: 'gold',     name: 'Gold Bullion',      icon: '🟨', qstCost: 320, qiiqCost: 42, bonus: 0.08, chassis: [0.78, 0.60, 0.18], face: [0.22, 0.16, 0.06], trim: [1.00, 0.86, 0.32], cssBorder: 'rgba(251,191,36,0.72)',  cssBg: 'rgba(42,30,10,0.94)' }
];
const QIIQ_FLASH_WAVES = [
  {
    name: 'WAVE I • APEX VAULT',
    bundles: [
      {
        id: 'w0_apex', title: 'BEST OF THE BEST — QIIQ APEX VAULT', badge: '-70%', accent: 'crimson',
        cap: 2, priceQiiq: 48, priceLabel: '48.00 QIIQ', origLabel: '160.00 QIIQ',
        cryoGain: 100, boostTh: 2500, boostLabel: '2.50 PH/s (7d)',
        items: [{ familyId: 'signed_seal', rarity: 2 }, { familyId: 'chef_blade', rarity: 2 }, { familyId: 'granite_rig', rarity: 2 }]
      },
      {
        id: 'w0_seal', title: 'RARE SIGNED & SEALED', badge: '-50%', accent: 'cyan',
        cap: 4, priceQiiq: 26, priceLabel: '26.00 QIIQ', origLabel: '52.00 QIIQ',
        cryoGain: 45, boostTh: 1000, boostLabel: '1.00 PH/s (7d)',
        items: [{ familyId: 'signed_seal', rarity: 2 }]
      },
      {
        id: 'w0_chef', title: 'RARE ALPHA CHEF', badge: '-50%', accent: 'cyan',
        cap: 4, priceQiiq: 20, priceLabel: '20.00 QIIQ', origLabel: '40.00 QIIQ',
        cryoGain: 35, boostTh: 750, boostLabel: '750 TH/s (7d)',
        items: [{ familyId: 'chef_blade', rarity: 2 }]
      },
      {
        id: 'w0_granite', title: 'RARE GRANITE GRIP', badge: '-50%', accent: 'cyan',
        cap: 4, priceQiiq: 18, priceLabel: '18.00 QIIQ', origLabel: '36.00 QIIQ',
        cryoGain: 30, boostTh: 500, boostLabel: '500 TH/s (7d)',
        items: [{ familyId: 'granite_rig', rarity: 2 }]
      }
    ]
  },
  {
    name: 'WAVE II • QUANTUM SURGE',
    bundles: [
      {
        id: 'w1_surge', title: 'QUANTUM SURGE — THOR & CRYO PACK', badge: '-70%', accent: 'crimson',
        cap: 2, priceQiiq: 64, priceLabel: '64.00 QIIQ', origLabel: '215.00 QIIQ',
        cryoGain: 100, boostTh: 3400, boostLabel: '3.40 PH/s (7d)',
        items: [{ familyId: 'hashbreaker', rarity: 2 }, { familyId: 'cryo_node', rarity: 1 }, { familyId: 'signed_seal', rarity: 2 }]
      },
      {
        id: 'w1_thor', title: 'RARE HASHBREAKER THOR-V', badge: '-50%', accent: 'cyan',
        cap: 3, priceQiiq: 38, priceLabel: '38.00 QIIQ', origLabel: '76.00 QIIQ',
        cryoGain: 60, boostTh: 1400, boostLabel: '1.40 PH/s (7d)',
        items: [{ familyId: 'hashbreaker', rarity: 2 }]
      },
      {
        id: 'w1_cryo', title: 'UNCOMMON CRYO TENSOR POD', badge: '-50%', accent: 'cyan',
        cap: 3, priceQiiq: 44, priceLabel: '44.00 QIIQ', origLabel: '88.00 QIIQ',
        cryoGain: 80, boostTh: 1600, boostLabel: '1.60 PH/s (7d)',
        items: [{ familyId: 'cryo_node', rarity: 1 }]
      },
      {
        id: 'w1_nano2', title: 'FORGE-READY NANO DUO (2×)', badge: '-55%', accent: 'cyan',
        cap: 4, priceQiiq: 11, priceLabel: '11.00 QIIQ', origLabel: '24.00 QIIQ',
        cryoGain: 35, boostTh: 600, boostLabel: '600 TH/s (7d)',
        items: [{ familyId: 'qiiq_nano', rarity: 1 }, { familyId: 'qiiq_nano', rarity: 1 }]
      }
    ]
  },
  {
    name: 'WAVE III • SYNDICATE OVERCLOCK',
    bundles: [
      {
        id: 'w2_syndicate', title: 'WALL ST SYNDICATE — EPIC FORGE KIT', badge: '-72%', accent: 'crimson',
        cap: 2, priceQiiq: 56, priceLabel: '56.00 QIIQ', origLabel: '200.00 QIIQ',
        cryoGain: 100, boostTh: 3000, boostLabel: '3.00 PH/s (7d)',
        items: [{ familyId: 'granite_rig', rarity: 2 }, { familyId: 'granite_rig', rarity: 2 }, { familyId: 'chef_blade', rarity: 2 }]
      },
      {
        id: 'w2_chef2', title: 'FORGE-READY ALPHA CHEF DUO', badge: '-50%', accent: 'cyan',
        cap: 4, priceQiiq: 24, priceLabel: '24.00 QIIQ', origLabel: '48.00 QIIQ',
        cryoGain: 50, boostTh: 950, boostLabel: '950 TH/s (7d)',
        items: [{ familyId: 'chef_blade', rarity: 1 }, { familyId: 'chef_blade', rarity: 1 }]
      },
      {
        id: 'w2_seal', title: 'RARE SIGNED & SEALED DUO', badge: '-50%', accent: 'cyan',
        cap: 3, priceQiiq: 36, priceLabel: '36.00 QIIQ', origLabel: '72.00 QIIQ',
        cryoGain: 55, boostTh: 1200, boostLabel: '1.20 PH/s (7d)',
        items: [{ familyId: 'signed_seal', rarity: 1 }, { familyId: 'signed_seal', rarity: 1 }]
      },
      {
        id: 'w2_cryo', title: 'RARE CRYO TENSOR BLADE', badge: '-45%', accent: 'cyan',
        cap: 2, priceQiiq: 52, priceLabel: '52.00 QIIQ', origLabel: '95.00 QIIQ',
        cryoGain: 100, boostTh: 1800, boostLabel: '1.80 PH/s (7d)',
        items: [{ familyId: 'cryo_node', rarity: 2 }]
      }
    ]
  }
];
const QIIQ_BLOCK_SEC = 60;
const QIIQ_POOL_QIIQ = 4.50;
const QIIQ_NET_BASE_TH = 12000;

// Step 68: Isolated Opt-In Monetization / Wallet Adapter (100% offline mock today; swappable via QIIQSystem.setAdapter())
const QIIQMockLocalAdapter = {
  id: 'mockLocalAdapter',
  mode: 'OFFLINE_SIMULATED',
  label: 'Offline Mock Ledger v1 (Zero Network • Ready for Stripe/IAP Swap)',
  _hash(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h.toString(16).padStart(8, '0').toUpperCase();
  },
  signTx(kind, amount, note, seq) {
    const ts = Date.now();
    const sig = this._hash(`${seq}|${ts}|${kind}|${amount}|${note}`);
    return { receiptId: `QIIQ-${sig}`, adapter: this.id, verified: true, ts };
  },
  verifyReceipt(tx) {
    return !!(tx && typeof tx.receiptId === 'string' && tx.receiptId.startsWith('QIIQ-'));
  },
  getCapabilities() {
    return { offline: true, realMoney: false, receiptSigning: 'local-fnv1a', supportedUpgrades: ['Stripe Packs', 'IAP Bundles', 'Season Pass', 'Rack/NS-5 Skins', 'P2P Marketplace Fee'] };
  }
};

// Step 68: Zero-Dependency 60-FPS Canvas Mini-Game Arcade (Orderbook Flappy + Hash Nonce Catcher!)
const QIIQArcade = {
  game: 'flappy', // 'flappy' | 'catcher'
  running: false,
  rafId: 0,
  lastTs: 0,
  score: 0,
  bestFlappy: 0,
  bestCatcher: 0,
  timeLeft: 0,
  statusText: 'Pick a game & press START to earn 7-day Calibration TH/s + QST!',
  canvas: null,
  ctx: null,
  // Flappy state
  birdY: 110, birdVy: 0, pipes: [], pipeTimer: 0,
  // Catcher state
  paddleX: 240, drops: [], dropTimer: 0, keysHeld: { left: false, right: false },

  stop() {
    this.running = false;
    if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = 0; }
  },
  attach(canvasEl) {
    this.canvas = canvasEl;
    this.ctx = canvasEl ? canvasEl.getContext('2d') : null;
    if (this.canvas) {
      this.canvas.onmousedown = (e) => {
        if (!this.running) { this.start(this.game); return; }
        if (this.game === 'flappy') { this.flap(); }
        else { this._movePaddleFromEvent(e); }
      };
      this.canvas.onmousemove = (e) => {
        if (this.running && this.game === 'catcher') this._movePaddleFromEvent(e);
      };
    }
    this.drawIdle();
  },
  _movePaddleFromEvent(e) {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * this.canvas.width;
    this.paddleX = Math.max(42, Math.min(this.canvas.width - 42, rx));
  },
  flap() {
    if (this.running && this.game === 'flappy') {
      this.birdVy = -245;
      if (typeof SoundFX !== 'undefined') SoundFX.tone(520, 740, 0.06, 'triangle', 0.045);
    }
  },
  start(mode) {
    this.stop();
    this.game = mode || this.game;
    this.running = true;
    this.score = 0;
    this.lastTs = performance.now();
    if (this.game === 'flappy') {
      this.timeLeft = 28.0;
      this.birdY = 110; this.birdVy = -140;
      this.pipes = []; this.pipeTimer = 0.25;
      this.statusText = 'Tap SPACE or CLICK canvas to pilot QIIQ through candlestick gaps!';
    } else {
      this.timeLeft = 25.0;
      this.paddleX = this.canvas ? this.canvas.width * 0.5 : 240;
      this.drops = []; this.dropTimer = 0.1;
      this.statusText = 'Move MOUSE (or A/D) to catch cyan QIIQ (+10) & gold APEX (+25); dodge red MARGIN CALL (-15)!';
    }
    this._syncBanner();
    const loop = (ts) => {
      if (!this.running || !this.canvas || !this.ctx || !QIIQSystem.open || QIIQSystem.tab !== 'arcade') {
        this.stop(); return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      this.update(dt);
      this.render();
      if (this.running) this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  },
  finish(reason) {
    this.stop();
    const sc = Math.max(0, Math.round(this.score));
    if (this.game === 'flappy') this.bestFlappy = Math.max(this.bestFlappy, sc);
    else this.bestCatcher = Math.max(this.bestCatcher, sc);
    const thBonus = Math.min(950, 120 + (this.game === 'flappy' ? sc * 65 : Math.round(sc * 3.8)));
    const qstGain = Math.min(65, 10 + (this.game === 'flappy' ? sc * 4 : Math.round(sc * 0.28)));
    const qiiqGain = Number(Math.min(2.2, 0.25 + (this.game === 'flappy' ? sc * 0.14 : sc * 0.009)).toFixed(2));
    this.statusText = `${reason} • Score: ${sc} → +${thBonus} TH/s (7d) • +${qstGain} QST • +${qiiqGain} QIIQ!`;
    QIIQSystem.grantActionReward(`ARCADE: ${this.game === 'flappy' ? 'Orderbook Flappy' : 'Nonce Catcher'} (${sc})`, qiiqGain, qstGain, thBonus);
    if (typeof SoundFX !== 'undefined') SoundFX.card();
    showToast(`🕹️ ARCADE COMPLETE (${sc} PTS): +${thBonus} TH/s (7d) • +${qstGain} QST • +${qiiqGain} QIIQ!`);
    this._syncBanner();
    this.drawIdle();
  },
  update(dt) {
    const W = this.canvas.width, H = this.canvas.height;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) { this.finish('TIME UP! SESSION COMPLETE'); return; }
    if (this.game === 'flappy') {
      this.birdVy += 640 * dt;
      this.birdY += this.birdVy * dt;
      if (this.birdY < 10) { this.birdY = 10; this.birdVy = 0; }
      if (this.birdY > H - 10) { this.finish('WICK HIT FLOOR'); return; }
      this.pipeTimer -= dt;
      if (this.pipeTimer <= 0) {
        this.pipeTimer = 1.42;
        const gapH = 74;
        const gapY = 38 + Math.random() * (H - gapH - 76);
        this.pipes.push({ x: W + 24, gapY, gapH, bull: Math.random() > 0.42, passed: false });
      }
      const bx = 92;
      for (let i = this.pipes.length - 1; i >= 0; i--) {
        const p = this.pipes[i];
        p.x -= 155 * dt;
        if (!p.passed && p.x + 28 < bx) {
          p.passed = true; this.score += 1;
          if (typeof SoundFX !== 'undefined') SoundFX.tone(820, 1040, 0.06, 'sine', 0.045);
        }
        if (bx + 9 > p.x && bx - 9 < p.x + 28) {
          if (this.birdY - 9 < p.gapY || this.birdY + 9 > p.gapY + p.gapH) {
            this.finish('STOPPED OUT ON CANDLE'); return;
          }
        }
        if (p.x < -40) this.pipes.splice(i, 1);
      }
    } else {
      if (this.keysHeld.left) this.paddleX = Math.max(42, this.paddleX - 360 * dt);
      if (this.keysHeld.right) this.paddleX = Math.min(W - 42, this.paddleX + 360 * dt);
      this.dropTimer -= dt;
      if (this.dropTimer <= 0) {
        this.dropTimer = 0.34;
        const r = Math.random();
        const kind = r < 0.22 ? 'bad' : (r < 0.42 ? 'gold' : 'cyan');
        this.drops.push({ x: 24 + Math.random() * (W - 48), y: -12, vy: 125 + Math.random() * 95, kind });
      }
      const py = H - 24;
      for (let i = this.drops.length - 1; i >= 0; i--) {
        const d = this.drops[i];
        d.y += d.vy * dt;
        if (Math.abs(d.y - py) < 15 && Math.abs(d.x - this.paddleX) < 46) {
          if (d.kind === 'bad') {
            this.score = Math.max(0, this.score - 15);
            if (typeof SoundFX !== 'undefined') SoundFX.tone(190, 110, 0.12, 'sawtooth', 0.05);
          } else {
            this.score += d.kind === 'gold' ? 25 : 10;
            if (typeof SoundFX !== 'undefined') SoundFX.tone(d.kind === 'gold' ? 1046 : 740, 1320, 0.07, 'triangle', 0.045);
          }
          this.drops.splice(i, 1);
          continue;
        }
        if (d.y > H + 16) this.drops.splice(i, 1);
      }
    }
    this._syncBanner();
  },
  render() {
    const ctx = this.ctx, W = this.canvas.width, H = this.canvas.height;
    ctx.fillStyle = '#050a16'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(0,242,254,0.08)'; ctx.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 36) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
    for (let gy = 0; gy < H; gy += 36) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

    if (this.game === 'flappy') {
      for (const p of this.pipes) {
        ctx.fillStyle = p.bull ? '#16a34a' : '#dc2626';
        ctx.fillRect(p.x, 0, 28, p.gapY);
        ctx.fillRect(p.x, p.gapY + p.gapH, 28, H - (p.gapY + p.gapH));
        ctx.fillStyle = p.bull ? '#4ade80' : '#f87171';
        ctx.fillRect(p.x + 12, p.gapY - 8, 4, 8);
        ctx.fillRect(p.x + 12, p.gapY + p.gapH, 4, 8);
      }
      // Glowing cyan QIIQ diamond ship
      const bx = 92, by = this.birdY;
      ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.max(-0.45, Math.min(0.6, this.birdVy * 0.0022)));
      ctx.fillStyle = '#00f2fe';
      ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(0, -9); ctx.lineTo(-10, 0); ctx.lineTo(0, 9); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-2, -3, 5, 6);
      ctx.restore();
    } else {
      for (const d of this.drops) {
        ctx.fillStyle = d.kind === 'bad' ? '#ef4444' : (d.kind === 'gold' ? '#fbbf24' : '#00f2fe');
        ctx.beginPath(); ctx.arc(d.x, d.y, d.kind === 'gold' ? 9 : 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#040914'; ctx.font = '900 10px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(d.kind === 'bad' ? '!' : (d.kind === 'gold' ? '★' : '◈'), d.x, d.y + 0.5);
      }
      // Collector paddle
      ctx.fillStyle = '#00f2fe';
      ctx.fillRect(this.paddleX - 42, H - 28, 84, 10);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(this.paddleX - 18, H - 26, 36, 4);
    }
    ctx.fillStyle = '#e2e8f0'; ctx.font = '900 13px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(`SCORE: ${this.score}`, 10, 8);
    ctx.textAlign = 'right'; ctx.fillStyle = '#00f2fe';
    ctx.fillText(`${Math.max(0, this.timeLeft).toFixed(1)}s`, W - 10, 8);
  },
  drawIdle() {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx, W = this.canvas.width, H = this.canvas.height;
    ctx.fillStyle = '#050a16'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(0,242,254,0.10)'; ctx.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 36) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
    for (let gy = 0; gy < H; gy += 36) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }
    ctx.fillStyle = '#00f2fe'; ctx.font = '900 18px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(this.game === 'flappy' ? '📈 ORDERBOOK FLAPPY' : '◈ HASH NONCE CATCHER', W / 2, H / 2 - 18);
    ctx.fillStyle = '#94a3b8'; ctx.font = '700 11px monospace';
    ctx.fillText('CLICK CANVAS OR PRESS START TO EARN 7-DAY CALIBRATION TH/s + QST', W / 2, H / 2 + 10);
  },
  _syncBanner() {
    const el = document.getElementById('qiiq-arcade-status');
    if (el) el.textContent = this.statusText;
    const bestEl = document.getElementById('qiiq-arcade-best');
    if (bestEl) bestEl.textContent = `Best Flappy: ${this.bestFlappy} • Best Catcher: ${this.bestCatcher}`;
  }
};

let qiiqModal = null;
const QIIQSystem = {
  tab: 'mining',
  storeCat: 'popular',
  open: false,
  qiiq: 32.5,
  qst: 120,
  cryo: 94.0,
  blockTimer: QIIQ_BLOCK_SEC,
  blockHeight: 1024,
  alloc: { qiiq: 70, aum: 20, scrap: 10 },
  tempBoostTh: 420,
  tempBoostSec: 7 * 86400,
  rigs: [],
  purchased: {},
  ledger: [],
  nextUid: 1,
  dailyClaimedAt: 0,
  pulseCooldown: 0,
  statueSpinBoost: 0,
  hudTimer: 0,
  // Step 68 additions:
  storeWaveIdx: 0,
  storeCycleEndsAt: 0,
  rackSkin: 'obsidian',
  unlockedSkins: ['obsidian'],
  selectedRigUid: null,
  adapter: QIIQMockLocalAdapter,
  txSeq: 1,
  rigDraws: [],
  rigsDirty: true,
  // Step 123: Live 4F PDU / Breaker Load Stress Event & Interactive EPO Reset
  stressActive: false,
  stressTimer: 0,
  stressCooldown: 165,
  stressSide: 'west',
  stressEventsCleared: 0,

  init() {
    qiiqModal = document.getElementById('qiiq-modal');
    const loaded = this.load();
    if (!loaded) {
      this.rigs = [
        { uid: this.nextUid++, familyId: 'qiiq_nano', rarity: 0, rack: 0 },
        { uid: this.nextUid++, familyId: 'qiiq_nano', rarity: 0, rack: 0 },
        { uid: this.nextUid++, familyId: 'chef_blade', rarity: 1, rack: 4 }
      ];
      this.storeCycleEndsAt = Date.now() + QIIQ_FLASH_CYCLE_MS;
      this.logTx('GENESIS', '+32.50 QIIQ • +120 QST', 'Starter simulated wallet seeded for 4F Mining Floor');
    }
    if (!this.storeCycleEndsAt || this.storeCycleEndsAt <= Date.now()) {
      this.storeCycleEndsAt = Date.now() + QIIQ_FLASH_CYCLE_MS;
    }
    this.rigsDirty = true;
    this.bindUI();
    this.syncHUD();
  },
  setAdapter(customAdapter) {
    if (customAdapter && typeof customAdapter.signTx === 'function') {
      this.adapter = customAdapter;
      if (this.open) this.render();
    }
  },
  load() {
    try {
      const raw = localStorage.getItem(QIIQ_SAVE_KEY);
      if (!raw) return false;
      const d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return false;
      if (Number.isFinite(d.qiiq)) this.qiiq = Math.max(0, d.qiiq);
      if (Number.isFinite(d.qst)) this.qst = Math.max(0, d.qst);
      if (Number.isFinite(d.cryo)) this.cryo = Math.max(0, Math.min(100, d.cryo));
      if (Number.isFinite(d.blockHeight)) this.blockHeight = d.blockHeight;
      if (Number.isFinite(d.blockTimer)) this.blockTimer = Math.max(1, Math.min(QIIQ_BLOCK_SEC, d.blockTimer));
      if (d.alloc && Number.isFinite(d.alloc.qiiq)) this.alloc = { qiiq: d.alloc.qiiq, aum: d.alloc.aum || 0, scrap: d.alloc.scrap || 0 };
      if (Number.isFinite(d.tempBoostTh)) this.tempBoostTh = Math.max(0, d.tempBoostTh);
      if (Number.isFinite(d.tempBoostSec)) this.tempBoostSec = Math.max(0, d.tempBoostSec);
      if (Array.isArray(d.rigs)) this.rigs = d.rigs.filter(r => r && QIIQ_RIG_FAMILIES.some(f => f.id === r.familyId));
      if (d.purchased && typeof d.purchased === 'object') this.purchased = d.purchased;
      if (Array.isArray(d.ledger)) this.ledger = d.ledger.slice(0, 30);
      if (Number.isFinite(d.nextUid)) this.nextUid = Math.max(1, d.nextUid);
      if (Number.isFinite(d.dailyClaimedAt)) this.dailyClaimedAt = d.dailyClaimedAt;
      if (Number.isFinite(d.storeWaveIdx)) this.storeWaveIdx = ((d.storeWaveIdx % QIIQ_FLASH_WAVES.length) + QIIQ_FLASH_WAVES.length) % QIIQ_FLASH_WAVES.length;
      if (Number.isFinite(d.storeCycleEndsAt)) this.storeCycleEndsAt = d.storeCycleEndsAt;
      if (d.rackSkin && QIIQ_RACK_SKINS.some(s => s.id === d.rackSkin)) this.rackSkin = d.rackSkin;
      if (Array.isArray(d.unlockedSkins)) {
        this.unlockedSkins = Array.from(new Set(['obsidian', ...d.unlockedSkins.filter(id => QIIQ_RACK_SKINS.some(s => s.id === id))]));
      }
      if (Number.isFinite(d.txSeq)) this.txSeq = Math.max(1, d.txSeq);
      if (Number.isFinite(d.bestFlappy)) QIIQArcade.bestFlappy = d.bestFlappy;
      if (Number.isFinite(d.bestCatcher)) QIIQArcade.bestCatcher = d.bestCatcher;
      return true;
    } catch (_) { return false; }
  },
  save() {
    try {
      localStorage.setItem(QIIQ_SAVE_KEY, JSON.stringify({
        qiiq: Number(this.qiiq.toFixed(4)),
        qst: Math.floor(this.qst),
        cryo: Number(this.cryo.toFixed(2)),
        blockHeight: this.blockHeight,
        blockTimer: Number(this.blockTimer.toFixed(1)),
        alloc: this.alloc,
        tempBoostTh: this.tempBoostTh,
        tempBoostSec: this.tempBoostSec,
        rigs: this.rigs,
        purchased: this.purchased,
        ledger: this.ledger.slice(0, 30),
        nextUid: this.nextUid,
        dailyClaimedAt: this.dailyClaimedAt,
        storeWaveIdx: this.storeWaveIdx,
        storeCycleEndsAt: this.storeCycleEndsAt,
        rackSkin: this.rackSkin,
        unlockedSkins: this.unlockedSkins,
        txSeq: this.txSeq,
        bestFlappy: QIIQArcade.bestFlappy,
        bestCatcher: QIIQArcade.bestCatcher
      }));
    } catch (_) {}
  },
  markRigsDirty() { this.rigsDirty = true; },
  getRackSkin() {
    return QIIQ_RACK_SKINS.find(s => s.id === this.rackSkin) || QIIQ_RACK_SKINS[0];
  },
  // Step 68 + 80: Static GPU Buffer Cache for Sculpted 4U Enterprise Datacenter Blades & Rack Skin Trim!
  rebuildRigDraws() {
    if (typeof freeDraws === 'function') freeDraws(this.rigDraws);
    this.rigDraws = [];
    this.rigsDirty = false;
    if (typeof uploadGroup !== 'function' || typeof TEX === 'undefined' || !TEX || !TEX.solid) return;
    const g = { solid: [], serverFront: [] };
    const skin = this.getRackSkin();
    const mineY = 14.0;
    // Rack skin anodized front-post trim overlays on all 8 42U rack cabinets
    if (skin.id !== 'obsidian') {
      for (const isWest of [true, false]) {
        const rx = isWest ? 32.4 : 47.6;
        const inSign = isWest ? 1 : -1;
        for (let bi = 0; bi < 4; bi++) {
          const bz = 51.5 + bi * 3.0;
          addBox(g, 'solid', rx + inSign * 0.76, mineY + 2.76, bz, 0.06, 0.06, 2.20, skin.trim, { emissive: 0.30 });
          for (const pz of [-1.05, 1.05]) {
            addBox(g, 'solid', rx + inSign * 0.72, mineY + 1.41, bz + pz, 0.12, 2.54, 0.12, skin.chassis);
          }
        }
      }
    }
    const slotIdx = new Array(8).fill(0);
    for (const r of this.rigs) {
      if (r.rack < 0 || r.rack >= 8) continue;
      const bay = slotIdx[r.rack]++;
      if (bay >= 4) continue;
      const isWest = r.rack < 4;
      const bi = isWest ? r.rack : (r.rack - 4);
      const rx = isWest ? 32.4 : 47.6;
      const inSign = isWest ? 1 : -1;
      const bz = 51.5 + bi * 3.0;
      const by = mineY + 0.65 + bay * 0.54;
      // Sculpted 4U Enterprise AI Datacenter Server Blade Chassis resting cleanly on 19" slide rails!
      addBox(g, 'solid', rx, by, bz, 1.24, 0.40, 1.82, skin.chassis); // Matte-steel 4U enclosure
      addBox(g, 'solid', rx, by + 0.205, bz, 1.20, 0.018, 1.76, [0.16, 0.20, 0.26]); // Ribbed steel top lid (no neon slab!)
      // Perforated NVMe & GPU Intake Server Front Bezel (TEX.serverFront) + Twin Chrome Rack Pull-Handles!
      addBox(g, 'serverFront', rx + inSign * 0.625, by, bz, 0.03, 0.38, 1.80, [0.96, 0.98, 1.0], { uvStretch: true });
      for (const hz of [-0.84, 0.84]) {
        addBox(g, 'solid', rx + inSign * 0.68, by + 0.11, bz + hz, 0.10, 0.025, 0.028, [0.68, 0.73, 0.79]);
        addBox(g, 'solid', rx + inSign * 0.68, by - 0.11, bz + hz, 0.10, 0.025, 0.028, [0.68, 0.73, 0.79]);
        addCylinder(g, 'solid', rx + inSign * 0.725, by, bz + hz, 0.016, 0.016, 0.25, 6, [0.76, 0.80, 0.86]);
      }
      // Liquid-cooling quick-disconnect (QD) cold/warm hoses to rear rack manifold on Tier 2+ rigs!
      if ((r.rarity || 0) >= 1) {
        addLimbSegment(g, 'solid', [rx - inSign * 0.54, by + 0.08, bz - 0.38], [rx - inSign * 0.62, by + 0.08, bz - 0.52], 0.022, 0.022, 6, [0.10, 0.56, 0.88]);
        addLimbSegment(g, 'solid', [rx - inSign * 0.54, by - 0.08, bz + 0.38], [rx - inSign * 0.62, by - 0.08, bz + 0.52], 0.022, 0.022, 6, [0.80, 0.30, 0.20]);
      }
    }
    if (g.solid.length || g.serverFront.length) this.rigDraws = uploadGroup(g, false);
  },
  getRigDraws() {
    if (this.rigsDirty) this.rebuildRigDraws();
    return this.rigDraws;
  },
  round4(v) { return Math.round((Number(v) || 0) * 10000) / 10000; },
  logTx(kind, amount, note) {
    const t = new Date();
    const hh = String(t.getHours()).padStart(2, '0');
    const mm = String(t.getMinutes()).padStart(2, '0');
    const ss = String(t.getSeconds()).padStart(2, '0');
    this.qiiq = Math.max(0, this.round4(this.qiiq));
    this.qst = Math.max(0, Math.floor(this.qst));
    const signed = this.adapter && this.adapter.signTx ? this.adapter.signTx(kind, amount, note, this.txSeq++) : { receiptId: `QIIQ-${this.txSeq++}` };
    this.ledger.unshift({ time: `${hh}:${mm}:${ss}`, kind, amount, note, balAfter: `${this.qiiq.toFixed(2)} QIIQ`, receiptId: signed.receiptId });
    if (this.ledger.length > 30) this.ledger.pop();
    if (typeof PortfolioLedger !== 'undefined' && kind !== 'GENESIS') {
      const mQ = String(amount || '').match(/([+-]?\d+(?:\.\d+)?)\s*QIIQ/);
      const mS = String(amount || '').match(/([+-]?\d+)\s*QST/);
      if (mQ) {
        const dq = this.round4(parseFloat(mQ[1]));
        PortfolioLedger.record({ cat: 'QIIQ', asset: 'QIIQ', delta: dq, balBefore: this.round4(this.qiiq - dq), balAfter: this.qiiq, fee: 0, note: `${kind}: ${note}` });
      } else if (mS) {
        const ds = parseInt(mS[1], 10);
        PortfolioLedger.record({ cat: 'QST', asset: 'QST', delta: ds, balBefore: Math.max(0, this.qst - ds), balAfter: this.qst, fee: 0, note: `${kind}: ${note}` });
      }
    }
  },
  getActiveWave() {
    return QIIQ_FLASH_WAVES[this.storeWaveIdx % QIIQ_FLASH_WAVES.length];
  },
  formatHMS(ms) {
    const tot = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(tot / 3600);
    const m = Math.floor((tot % 3600) / 60);
    const s = tot % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  },
  rotateFlashStore(manual = false) {
    this.storeWaveIdx = (this.storeWaveIdx + 1) % QIIQ_FLASH_WAVES.length;
    this.storeCycleEndsAt = Date.now() + QIIQ_FLASH_CYCLE_MS;
    const wave = this.getActiveWave();
    wave.bundles.forEach(b => { delete this.purchased[b.id]; });
    this.logTx('STORE', wave.name, manual ? 'Manual flash wave preview rotation' : '4-hour scheduled flash rotation');
    this.save();
    if (manual) showToast(`🔄 Flash Store rotated → ${wave.name}!`);
    if (this.open && this.tab === 'store') this.render();
  },
  getRackFamilyBonusInfo(rackIdx) {
    const inRack = this.rigs.filter(r => r.rack === rackIdx);
    const counts = {};
    let bestFam = null, bestCnt = 0;
    for (const r of inRack) {
      counts[r.familyId] = (counts[r.familyId] || 0) + 1;
      if (counts[r.familyId] > bestCnt) { bestCnt = counts[r.familyId]; bestFam = r.familyId; }
    }
    const active = bestCnt >= 2;
    const famObj = active ? QIIQ_RIG_FAMILIES.find(f => f.id === bestFam) : null;
    return { active, count: bestCnt, family: famObj, bonus: active ? 0.10 : 0 };
  },
  moveRigToRack(uid, targetRack) {
    const rig = this.rigs.find(r => r.uid === uid);
    if (!rig) return;
    if (targetRack === rig.rack) { this.selectedRigUid = null; if (this.open) this.render(); return; }
    if (targetRack >= 0 && targetRack < 8) {
      const destCount = this.rigs.filter(r => r.rack === targetRack).length;
      if (destCount >= 4) { showToast(`Rack #${targetRack + 1} is full (4/4 bays)!`); return; }
    }
    rig.rack = targetRack;
    this.selectedRigUid = null;
    this.markRigsDirty();
    this.save();
    if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    const info = targetRack >= 0 ? this.getRackFamilyBonusInfo(targetRack) : null;
    showToast(info && info.active
      ? `🔥 Mounted on Rack #${targetRack + 1} — +10% ${info.family.name} SET BONUS ACTIVE!`
      : `🏗️ Moved rig to ${targetRack >= 0 ? `4F Rack #${targetRack + 1}` : 'Shelf Reserve'}!`);
    if (this.open) this.render();
  },
  autoOptimizeRacks() {
    // Group identical rig families onto shared racks to maximize +10% Matching-Family Set Bonuses!
    const byFam = {};
    this.rigs.forEach(r => { (byFam[r.familyId] = byFam[r.familyId] || []).push(r); });
    const groups = Object.values(byFam).sort((a, b) => b.length - a.length);
    let rackIdx = 0, usedInRack = 0;
    for (const grp of groups) {
      if (usedInRack > 0 && grp.length >= 2 && rackIdx < 7) { rackIdx++; usedInRack = 0; }
      for (const r of grp) {
        if (usedInRack >= 4) { rackIdx++; usedInRack = 0; }
        r.rack = rackIdx < 8 ? rackIdx : -1;
        if (r.rack >= 0) usedInRack++;
      }
    }
    this.selectedRigUid = null;
    this.markRigsDirty();
    this.save();
    if (typeof SoundFX !== 'undefined') SoundFX.power();
    showToast('✨ Auto-grouped matching rig families across 4F racks for maximum +10% Set Bonuses!');
    if (this.open) this.render();
  },
  selectRackSkin(skinId, useQst = true) {
    const sk = QIIQ_RACK_SKINS.find(s => s.id === skinId);
    if (!sk) return;
    if (!this.unlockedSkins.includes(sk.id)) {
      if (useQst) {
        if (this.qst < sk.qstCost) { showToast(`Need ${sk.qstCost} QST to unlock ${sk.name}!`); return; }
        this.qst -= sk.qstCost;
        this.logTx('SKIN', `-${sk.qstCost} QST`, `Unlocked 4F Rack Finish: ${sk.name}`);
      } else {
        if (this.qiiq < sk.qiiqCost) { showToast(`Need ${sk.qiiqCost} QIIQ to unlock ${sk.name}!`); return; }
        this.qiiq -= sk.qiiqCost;
        this.logTx('SKIN', `-${sk.qiiqCost} QIIQ`, `Unlocked 4F Rack Finish: ${sk.name}`);
      }
      this.unlockedSkins.push(sk.id);
      if (typeof SoundFX !== 'undefined') SoundFX.card();
    } else {
      if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    }
    this.rackSkin = sk.id;
    this.markRigsDirty();
    this.save();
    this.syncHUD();
    showToast(`${sk.icon} 4F Rack Finish applied: ${sk.name}${sk.bonus > 0 ? ` (+${Math.round(sk.bonus * 100)}% Global Compute!)` : ''}`);
    if (this.open) this.render();
  },
  getRigStats(rig) {
    const fam = QIIQ_RIG_FAMILIES.find(f => f.id === rig.familyId) || QIIQ_RIG_FAMILIES[0];
    const rar = QIIQ_RARITIES[Math.max(0, Math.min(QIIQ_RARITIES.length - 1, rig.rarity || 0))];
    return {
      fam, rar,
      th: Math.round(fam.baseTh * rar.mult),
      bonus: fam.baseBonus + rar.bonusAdd,
      title: `${rar.name} ${fam.name}`
    };
  },
  getPowerBreakdown() {
    let rigTh = 0, collBonus = 0;
    const seenFamilies = new Set();
    const occupiedRacks = new Set();
    for (const r of this.rigs) {
      const st = this.getRigStats(r);
      rigTh += st.th;
      if (!seenFamilies.has(r.familyId)) {
        seenFamilies.add(r.familyId);
        collBonus += st.bonus;
      }
      if (r.rack >= 0 && r.rack < 8) occupiedRacks.add(r.rack);
    }
    let setBonusCount = 0;
    for (let i = 0; i < 8; i++) {
      if (this.getRackFamilyBonusInfo(i).active) setBonusCount++;
    }
    const rackSetBonus = setBonusCount * 0.10;
    const skinBonus = this.getRackSkin().bonus || 0;
    const rackBonus = occupiedRacks.size * 0.04;
    const hwBonus = (typeof QuantHQSystem !== 'undefined' && QuantHQSystem.getHardwareStats)
      ? Math.min(0.45, QuantHQSystem.getHardwareStats().installedCount * 0.025)
      : 0;
    const boostTh = this.tempBoostSec > 0 ? this.tempBoostTh : 0;
    const baseTh = rigTh + boostTh;
    const mult = 1 + collBonus + rackBonus + rackSetBonus + skinBonus + hwBonus;
    const cryoEff = this.cryo > 25 ? 1.0 : (this.cryo > 0 ? 0.45 : 0.15);
    const totalTh = Math.round(baseTh * mult * cryoEff);
    const share = totalTh / (QIIQ_NET_BASE_TH + totalTh);
    const estQiiqBlock = QIIQ_POOL_QIIQ * share * (this.alloc.qiiq / 100);
    return {
      rigTh, boostTh, collBonus, rackBonus, rackSetBonus, setBonusCount, skinBonus, hwBonus, mult, cryoEff, totalTh,
      share, estQiiqBlock, occupiedRacks: occupiedRacks.size, uniqueFamilies: seenFamilies.size
    };
  },
  fmtPower(th) {
    if (th >= 1000) return `${(th / 1000).toFixed(2)} PH/s`;
    return `${Math.round(th)} TH/s`;
  },
  formatTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  },
  setAllocation(qPct, aPct, sPct) {
    const q = Math.max(0, Math.min(100, Math.round(qPct)));
    const a = Math.max(0, Math.min(100 - q, Math.round(aPct)));
    const s = Math.max(0, 100 - q - a);
    this.alloc = { qiiq: q, aum: a, scrap: s };
    this.save();
    if (this.open) this.render();
  },
  grantActionReward(source, qiiqAmt, qstAmt, boostThAdd = 0) {
    if (qiiqAmt > 0) this.qiiq += qiiqAmt;
    if (qstAmt > 0) this.qst += qstAmt;
    if (boostThAdd > 0) {
      this.tempBoostTh = Math.min(18000, this.tempBoostTh + boostThAdd);
      this.tempBoostSec = Math.max(this.tempBoostSec, 7 * 86400);
    }
    this.logTx('REWARD', `${qiiqAmt ? `+${qiiqAmt.toFixed(2)} QIIQ ` : ''}+${qstAmt} QST`, source);
    this.save();
    this.syncHUD();
  },
  triggerCalibrationBurst() {
    if (this.pulseCooldown > 0) {
      showToast(`⚡ QIIQ Sculpture charging — ready in ${Math.ceil(this.pulseCooldown)}s!`);
      return;
    }
    this.pulseCooldown = 14;
    this.statueSpinBoost = 3.5;
    this.tempBoostTh = Math.min(18000, this.tempBoostTh + 350);
    this.tempBoostSec = Math.max(this.tempBoostSec, 7 * 86400);
    this.qst += 12;
    this.qiiq += 0.45;
    this.logTx('BURST', '+0.45 QIIQ • +12 QST • +350 TH/s', 'QIIQ Core Calibration Burst');
    if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    showToast('◈ QIIQ CALIBRATION BURST! +350 TH/s (7d) • +0.45 QIIQ • +12 QST!');
    this.save();
    this.syncHUD();
    if (this.open) this.render();
  },
  refillCryo(mode) {
    if (this.cryo >= 99.5) { showToast('❄️ CRYO Immersion Tanks are already at 100%!'); return; }
    if (mode === 'qst') {
      if (this.qst < 25) { showToast('Need 25 QST to flush CRYO Coolant!'); return; }
      this.qst -= 25;
      this.cryo = Math.min(100, this.cryo + 50);
      this.logTx('CRYO', '-25 QST → +50% CRYO', 'Immersion coolant top-off');
    } else if (mode === 'scrap') {
      if (player.scrap < 40) { showToast('Need 40 Scrap to synthesize CRYO Coolant!'); return; }
      player.scrap -= 40;
      this.cryo = 100;
      this.logTx('CRYO', '-40 Scrap → 100% CRYO', 'ConEd chiller coolant flush');
    } else {
      if (this.qiiq < 2.0) { showToast('Need 2.00 QIIQ to flush CRYO Coolant!'); return; }
      this.qiiq -= 2.0;
      this.cryo = 100;
      this.logTx('CRYO', '-2.00 QIIQ → 100% CRYO', 'Cryogenic coolant pack');
    }
    if (typeof SoundFX !== 'undefined') SoundFX.power();
    showToast(`❄️ CRYO Coolant Refilled → ${Math.round(this.cryo)}%! Rigs at 100% efficiency.`);
    this.save();
    this.syncHUD();
    if (this.open) this.render();
  },
  buyBundle(bundleId) {
    const wave = this.getActiveWave();
    const b = wave.bundles.find(x => x.id === bundleId);
    if (!b) return;
    const bought = this.purchased[b.id] || 0;
    if (bought >= b.cap) { showToast(`Sold out (${bought}/${b.cap} claimed for this cycle).`); return; }
    if (this.qiiq < b.priceQiiq) { showToast(`Need ${b.priceQiiq.toFixed(2)} QIIQ (have ${this.qiiq.toFixed(2)}). Mine blocks or play Arcade!`); return; }
    this.qiiq -= b.priceQiiq;
    this.purchased[b.id] = bought + 1;
    b.items.forEach(it => {
      this.rigs.push({ uid: this.nextUid++, familyId: it.familyId, rarity: it.rarity, rack: this.findOpenRack(it.familyId) });
    });
    this.cryo = Math.min(100, this.cryo + b.cryoGain);
    this.tempBoostTh = Math.min(18000, this.tempBoostTh + b.boostTh);
    this.tempBoostSec = Math.max(this.tempBoostSec, 7 * 86400);
    this.markRigsDirty();
    this.logTx('BUNDLE', `-${b.priceQiiq.toFixed(2)} QIIQ`, `${b.title} (${b.items.length} rig(s), +${b.boostLabel})`);
    if (typeof SoundFX !== 'undefined') SoundFX.card();
    showToast(`🛒 UNLOCKED ${b.title}! Mounted onto 4F QIIQ Mining Racks!`);
    this.save();
    this.syncHUD();
    if (this.open) this.render();
  },
  buyRig(familyId, useQst = false) {
    const fam = QIIQ_RIG_FAMILIES.find(f => f.id === familyId);
    if (!fam) return;
    if (useQst) {
      if (!fam.qstCost || this.qst < fam.qstCost) { showToast(`Need ${fam.qstCost} QST!`); return; }
      this.qst -= fam.qstCost;
    } else {
      if (this.qiiq < fam.qiiqCost) { showToast(`Need ${fam.qiiqCost.toFixed(2)} QIIQ!`); return; }
      this.qiiq -= fam.qiiqCost;
    }
    const rack = this.findOpenRack(fam.id);
    this.rigs.push({ uid: this.nextUid++, familyId: fam.id, rarity: 0, rack });
    this.markRigsDirty();
    this.logTx('BUY RIG', useQst ? `-${fam.qstCost} QST` : `-${fam.qiiqCost.toFixed(2)} QIIQ`, `Added ${fam.name} → Rack ${rack >= 0 ? rack + 1 : 'Shelf'}`);
    if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    showToast(`⛏️ INSTALLED ${fam.name.toUpperCase()} ON 4F RACK #${rack >= 0 ? rack + 1 : 'INV'}!`);
    this.save();
    this.syncHUD();
    if (this.open) this.render();
  },
  findOpenRack(preferFamilyId = null) {
    const counts = new Array(8).fill(0);
    this.rigs.forEach(r => { if (r.rack >= 0 && r.rack < 8) counts[r.rack]++; });
    if (preferFamilyId) {
      for (let i = 0; i < 8; i++) {
        if (counts[i] < 4 && this.rigs.some(r => r.rack === i && r.familyId === preferFamilyId)) return i;
      }
    }
    let best = 0;
    for (let i = 1; i < 8; i++) if (counts[i] < counts[best]) best = i;
    return counts[best] < 4 ? best : -1;
  },
  getForgeRecipes() {
    const map = {};
    this.rigs.forEach(r => {
      if ((r.rarity || 0) >= 4) return;
      const key = `${r.familyId}:${r.rarity || 0}`;
      if (!map[key]) map[key] = [];
      map[key].push(r);
    });
    return Object.entries(map)
      .filter(([, arr]) => arr.length >= 2)
      .map(([key, arr]) => {
        const [familyId, rarStr] = key.split(':');
        const rarIdx = parseInt(rarStr, 10);
        const fam = QIIQ_RIG_FAMILIES.find(f => f.id === familyId);
        const curRar = QIIQ_RARITIES[rarIdx];
        const nextRar = QIIQ_RARITIES[rarIdx + 1];
        return { key, familyId, fam, rarIdx, curRar, nextRar, count: arr.length, feeQiiq: 4 + rarIdx * 8, feeQst: 20 + rarIdx * 25 };
      });
  },
  forgePair(familyId, rarIdx) {
    const pair = this.rigs.filter(r => r.familyId === familyId && (r.rarity || 0) === rarIdx);
    if (pair.length < 2 || rarIdx >= 4) return;
    const feeQiiq = 4 + rarIdx * 8, feeQst = 20 + rarIdx * 25;
    if (this.qiiq < feeQiiq || this.qst < feeQst) {
      showToast(`Forge fee: ${feeQiiq} QIIQ + ${feeQst} QST!`);
      return;
    }
    this.qiiq -= feeQiiq; this.qst -= feeQst;
    const keepRack = pair[0].rack;
    const rmIds = new Set([pair[0].uid, pair[1].uid]);
    this.rigs = this.rigs.filter(r => !rmIds.has(r.uid));
    this.rigs.push({ uid: this.nextUid++, familyId, rarity: rarIdx + 1, rack: keepRack });
    this.markRigsDirty();
    const fam = QIIQ_RIG_FAMILIES.find(f => f.id === familyId);
    const nextRar = QIIQ_RARITIES[rarIdx + 1];
    this.logTx('FORGE', `-${feeQiiq} QIIQ • -${feeQst} QST`, `Merged 2x ${fam.name} → ${nextRar.name}!`);
    if (typeof SoundFX !== 'undefined') SoundFX.power();
    showToast(`🔥 FORGED ${nextRar.name.toUpperCase()} ${fam.name.toUpperCase()}!`);
    this.save();
    this.syncHUD();
    if (this.open) this.render();
  },
  claimDailyQst() {
    const now = Date.now();
    if (now - this.dailyClaimedAt < 120000) {
      const rem = Math.ceil((120000 - (now - this.dailyClaimedAt)) / 1000);
      showToast(`Sprint bonus refreshes in ${rem}s!`);
      return;
    }
    this.dailyClaimedAt = now;
    this.qst += 45;
    this.qiiq += 2.5;
    this.logTx('SPRINT', '+2.50 QIIQ • +45 QST', 'QIIQ Session Login & Retention Reward');
    if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    showToast('🎁 CLAIMED QIIQ SPRINT BONUS: +2.50 QIIQ & +45 QST!');
    this.save();
    this.syncHUD();
    if (this.open) this.render();
  },
  getLoadBalanceStats() {
    const westRigs = this.rigs.filter(r => r.rack >= 0 && r.rack < 4).length;
    const eastRigs = this.rigs.filter(r => r.rack >= 4 && r.rack < 8).length;
    const surgeW = (this.stressActive && this.stressSide === 'west') ? 22.5 : 0;
    const surgeE = (this.stressActive && this.stressSide === 'east') ? 22.5 : 0;
    const westKw = Number((6.4 + westRigs * 2.8 + surgeW).toFixed(1));
    const eastKw = Number((6.4 + eastRigs * 2.8 + surgeE).toFixed(1));
    const westPct = Math.min(99, Math.round((westKw / 48.0) * 100));
    const eastPct = Math.min(99, Math.round((eastKw / 48.0) * 100));
    return { westRigs, eastRigs, westKw, eastKw, westPct, eastPct, maxPct: Math.max(westPct, eastPct) };
  },
  triggerStressEvent(manual = false) {
    if (this.stressActive) return;
    const lb = this.getLoadBalanceStats();
    this.stressSide = lb.westRigs >= lb.eastRigs ? 'west' : 'east';
    this.stressActive = true;
    this.stressTimer = 75;
    this.stressCooldown = 210;
    if (typeof SoundFX !== 'undefined' && SoundFX.heliWarning) SoundFX.heliWarning();
    showToast(`⚡ 4F ${this.stressSide.toUpperCase()} PDU SURGE (>80% BREAKER)! Flip EPO / ATS Reset in [Q] or at ConEd [E]!`);
    if (typeof CompanionSystem !== 'undefined') {
      CompanionSystem.announce('GRID', `CRITICAL: 4F QIIQ ${this.stressSide.toUpperCase()} 42U PDU breached 80% continuous breaker margin! Flip the red EPO / ATS Reset in [Q] or at ConEd Substation.`, 'rose', false, 'critical');
    }
    if (typeof NewsBroadcastSystem !== 'undefined' && NewsBroadcastSystem.triggerAlert) {
      NewsBroadcastSystem.triggerAlert('coned_overload', { autoOpen: !!manual });
    }
    if (this.open) this.render();
  },
  resetEpoAndBalance(source = 'epo') {
    if (!this.stressActive) {
      showToast('● 4F A/B PDUs balanced (<80% margin) — EPO / ATS armed & ready.');
      return;
    }
    this.stressActive = false;
    this.stressTimer = 0;
    this.stressEventsCleared++;
    this.cryo = Math.min(100, this.cryo + 10);
    const qstBefore = Math.floor(this.qst);
    const scrapBefore = (typeof player !== 'undefined') ? Math.round(player.scrap || 0) : 0;
    this.qiiq += 12.0;
    this.qst += 35;
    if (typeof player !== 'undefined') player.scrap = (player.scrap || 0) + 40;
    if (typeof MonumentSystem !== 'undefined') MonumentSystem.syncUI();
    this.logTx('EPO-RESET', '+12.00 QIIQ • +35 QST', `Cleared ${this.stressSide.toUpperCase()} 4F PDU surge (${source})`);
    if (typeof PortfolioLedger !== 'undefined' && PortfolioLedger.record) {
      PortfolioLedger.record({ cat: 'QST', asset: 'QST', delta: 35, balBefore: qstBefore, balAfter: Math.floor(this.qst), note: `EPO/ATS Reset Bonus (${source})` });
      if (typeof player !== 'undefined') PortfolioLedger.record({ cat: 'SCRAP', asset: 'SCRAP', delta: 40, balBefore: scrapBefore, balAfter: Math.round(player.scrap), note: `EPO/ATS Reset Scrap (${source})` });
    }
    if (typeof SoundFX !== 'undefined' && SoundFX.card) SoundFX.card();
    showToast(`🔴 EPO / ATS RESET COMPLETE! +12.00 QIIQ, +35 QST, +40 Scrap & +10% CRYO!`);
    if (typeof CompanionSystem !== 'undefined') {
      CompanionSystem.announce('GRID', `4F ${this.stressSide.toUpperCase()} PDU surge cleared via EPO/ATS reset! +12.00 QIIQ, +35 QST, +40 Scrap & +10% CRYO burst.`, 'emerald', false, 'high');
    }
    this.save();
    this.syncHUD();
    if (this.open) this.render();
  },
  mineBlock() {
    const pb = this.getPowerBreakdown();
    const poolQiiq = QIIQ_POOL_QIIQ * pb.share;
    const qiiqGain = poolQiiq * (this.alloc.qiiq / 100);
    const aumGain = Math.round(poolQiiq * 1850 * (this.alloc.aum / 100));
    const scrapGain = Math.round(poolQiiq * 16 * (this.alloc.scrap / 100));
    this.blockHeight++;
    this.qiiq += qiiqGain;
    this.qst += 4;
    if (aumGain > 0 && typeof RoadmapSystem !== 'undefined') { RoadmapSystem.netWorth += aumGain; RoadmapSystem.syncUI(); }
    if (scrapGain > 0) player.scrap += scrapGain;
    const parts = [`+${qiiqGain.toFixed(3)} QIIQ`];
    if (aumGain > 0) parts.push(`+$${aumGain.toLocaleString()}`);
    if (scrapGain > 0) parts.push(`+${scrapGain} Scrap`);
    this.logTx(`BLK #${this.blockHeight}`, parts.join(' • '), `${this.fmtPower(pb.totalTh)} (${Math.round(pb.cryoEff * 100)}% CRYO)`);
    this.save();
    this.syncHUD();
    if (this.open && this.tab !== 'arcade') this.render();
  },
  tick(dt) {
    if (this.pulseCooldown > 0) this.pulseCooldown = Math.max(0, this.pulseCooldown - dt);
    if (this.statueSpinBoost > 0) this.statueSpinBoost = Math.max(0, this.statueSpinBoost - dt * 1.4);
    if (this.tempBoostSec > 0) this.tempBoostSec = Math.max(0, this.tempBoostSec - dt);
    const pgSave = (typeof PowerGridSystem !== 'undefined' && PowerGridSystem.isIslandOnline && PowerGridSystem.isIslandOnline()) ? 0.5 : 1.0;
    if (this.rigs.length > 0 && this.cryo > 0) {
      this.cryo = Math.max(0, this.cryo - dt * 0.08 * pgSave);
    }
    this.blockTimer -= dt;
    if (this.blockTimer <= 0) {
      this.blockTimer = QIIQ_BLOCK_SEC;
      this.mineBlock();
    }
    if (this.storeCycleEndsAt > 0 && Date.now() >= this.storeCycleEndsAt) {
      this.rotateFlashStore(false);
    }
    // Step 123: Optional 4F PDU / Breaker Load Stress countdown
    if (this.stressActive) {
      this.stressTimer -= dt;
      if (this.stressTimer <= 0) {
        this.stressActive = false;
        this.stressTimer = 0;
        this.cryo = Math.max(0, this.cryo - 8);
        showToast('⚠ 4F BREAKER THERMAL TRIP — Auto-reset complete (-8% CRYO).');
        if (this.open) this.render();
      }
    } else if (this.stressCooldown > 0) {
      this.stressCooldown = Math.max(0, this.stressCooldown - dt);
    }
    this.hudTimer += dt;
    if (this.hudTimer >= 0.5) {
      this.hudTimer = 0;
      this.syncHUD();
      if (this.open && this.tab === 'mining') {
        const tm = document.getElementById('qiiq-blk-timer');
        if (tm) tm.textContent = this.formatTime(this.blockTimer);
        const st = document.getElementById('qiiq-stress-timer');
        if (st && this.stressActive) st.textContent = `${Math.ceil(this.stressTimer)}s`;
      }
      if (this.open && this.tab === 'store') {
        const remStr = this.formatHMS(this.storeCycleEndsAt - Date.now());
        document.querySelectorAll('.qiiq-flash-cd').forEach(el => { el.textContent = remStr; });
      }
    }
  },
  syncHUD() {
    const slot = document.getElementById('slot-qiiq');
    if (slot) slot.textContent = `◈ ${this.qiiq.toFixed(1)} QIIQ`;
    const btn = document.getElementById('btn-qiiq');
    if (btn) setHotkeyText(btn, `◈ QIIQ [Q]`);
  },
  toggle(force, tab) {
    if (!qiiqModal) return;
    const next = typeof force === 'boolean' ? force : !this.open;
    if (tab) this.tab = tab;
    if (!next) QIIQArcade.stop();
    if (next) { closeAllModals('qiiq'); clearHeldKeys(); }
    this.open = next;
    qiiqModal.classList.toggle('open', next);
    if (next) this.render();
  },
  render() {
    if (!qiiqModal) return;
    if (this.tab !== 'arcade') QIIQArcade.stop();
    const pb = this.getPowerBreakdown();
    const balEl = document.getElementById('qiiq-bal-lbl');
    if (balEl) balEl.textContent = `${this.qiiq.toFixed(2)} QIIQ`;
    const qstEl = document.getElementById('qiiq-qst-lbl');
    if (qstEl) qstEl.textContent = `${Math.floor(this.qst)} QST`;
    const pwrEl = document.getElementById('qiiq-pwr-lbl');
    if (pwrEl) pwrEl.textContent = this.fmtPower(pb.totalTh);
    const cryoEl = document.getElementById('qiiq-cryo-lbl');
    if (cryoEl) {
      cryoEl.textContent = `${Math.round(this.cryo)}% CRYO`;
      cryoEl.style.color = this.cryo > 25 ? '#4ade80' : '#f87171';
    }
    document.querySelectorAll('.qiiq-nav-btn').forEach(b => b.classList.toggle('active', b.dataset.qtab === this.tab));
    const body = document.getElementById('qiiq-body');
    if (!body) return;

    if (this.tab === 'mining') {
      const lb = this.getLoadBalanceStats();
      const stressBar = this.stressActive
        ? `<div class="qiiq-card" style="margin-bottom:10px;border-color:#ef4444;background:rgba(69,10,10,0.68);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <div style="font-family:monospace;font-size:11px;font-weight:900;color:#fca5a5;">🔴 ACTIVE 4F ${this.stressSide.toUpperCase()} PDU BREAKER SURGE • <span id="qiiq-stress-timer">${Math.ceil(this.stressTimer)}s</span></div>
              <div style="font-size:11px;color:#fecaca;margin-top:2px;">West PDU: <b>${lb.westKw} kW (${lb.westPct}%)</b> • East PDU: <b>${lb.eastKw} kW (${lb.eastPct}%)</b> — Exceeds 80% continuous breaker margin!</div>
            </div>
            <button class="qiiq-btn" id="qiiq-epo-reset-btn" style="background:#991b1b;border-color:#f87171;color:#fff;font-weight:900;">🔴 FLIP EPO / ATS RESET (+12 QIIQ)</button>
          </div>`
        : `<div class="qiiq-card" style="margin-bottom:10px;border-color:rgba(0,242,254,0.28);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div style="font-family:monospace;font-size:10.5px;color:#cbd5e1;">
              ⚡ <b>4F A/B PDU LOAD:</b> West <b style="color:#4ade80;">${lb.westKw} kW (${lb.westPct}%)</b> • East <b style="color:#4ade80;">${lb.eastKw} kW (${lb.eastPct}%)</b> • Cleared: ${this.stressEventsCleared}
            </div>
            <button class="qiiq-btn sm" id="qiiq-stress-test-btn" style="border-color:#f59e0b;color:#fde68a;">⚡ Trigger Load Surge Test</button>
          </div>`;
      body.innerHTML = `${stressBar}
        <div class="qiiq-hero-grid">
          <div class="qiiq-card glow-cyan">
            <div class="qiiq-card-lbl">NEXT SIMULATED COMPUTE BLOCK #${this.blockHeight + 1}</div>
            <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-top:4px;">
              <span id="qiiq-blk-timer" style="font-family:monospace;font-size:28px;font-weight:900;color:#00f2fe;">${this.formatTime(this.blockTimer)}</span>
              <span style="font-family:monospace;font-size:12px;color:#4ade80;font-weight:800;">≈ +${pb.estQiiqBlock.toFixed(3)} QIIQ</span>
            </div>
            <div style="font-size:10.5px;color:#94a3b8;margin-top:6px;">Network Share: <b style="color:#e2e8f0;">${(pb.share * 100).toFixed(2)}%</b> of ${QIIQ_POOL_QIIQ.toFixed(2)} QIIQ Pool • 100% Offline Mock</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:9px;">
              <button class="qiiq-btn primary" id="qiiq-burst-btn">◈ Calibration Burst (+350 TH/s)</button>
              <button class="qiiq-btn" id="qiiq-go-arcade" style="border-color:#c084fc;color:#e9d5ff;">🕹️ Play 4F Arcade</button>
              <button class="qiiq-btn gold" id="qiiq-daily-btn">🎁 Daily Sprint (+45 QST)</button>
            </div>
          </div>
          <div class="qiiq-card">
            <div class="qiiq-card-lbl">POWER MULTIPLIERS &amp; CRYO COOLANT</div>
            <div class="qiiq-stat-line"><span>Permanent Rigs (${this.rigs.length})</span><b>${this.fmtPower(pb.rigTh)}</b></div>
            <div class="qiiq-stat-line"><span>7-Day Calibration / Arcade Boost</span><b style="color:#38bdf8;">${this.fmtPower(pb.boostTh)}</b></div>
            <div class="qiiq-stat-line"><span>Collection (${pb.uniqueFamilies} types)</span><b style="color:#4ade80;">+${Math.round(pb.collBonus * 100)}%</b></div>
            <div class="qiiq-stat-line"><span>Rack Sets (${pb.setBonusCount}×10%) + Finish</span><b style="color:#fbbf24;">+${Math.round((pb.rackSetBonus + pb.skinBonus) * 100)}%</b></div>
            <div class="qiiq-stat-line"><span>Racks (${pb.occupiedRacks}/8) + AI HW</span><b style="color:#c084fc;">+${Math.round((pb.rackBonus + pb.hwBonus) * 100)}%</b></div>
            <div class="qiiq-cryo-bar"><div style="width:${this.cryo}%;background:${this.cryo > 25 ? 'linear-gradient(90deg,#00f2fe,#4ade80)' : '#ef4444'};"></div></div>
            <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;">
              <button class="qiiq-btn sm" id="qiiq-cryo-qst">❄️ +50% (25 QST)</button>
              <button class="qiiq-btn sm" id="qiiq-cryo-scrap">❄️ 100% (40 Scrap)</button>
              <button class="qiiq-btn sm" id="qiiq-cryo-tok">❄️ 100% (2 QIIQ)</button>
            </div>
          </div>
        </div>
        <div class="qiiq-card" style="margin-top:10px;">
          <div class="qiiq-card-lbl">COMPUTE POWER ALLOCATION (SPLIT EVERY 60s BLOCK)</div>
          <div class="qiiq-alloc-row">
            <label>◈ QIIQ Token: <b style="color:#00f2fe;">${this.alloc.qiiq}%</b><input id="qiiq-al-q" type="range" min="0" max="100" value="${this.alloc.qiiq}" /></label>
            <label>💵 Fund AUM: <b style="color:#4ade80;">${this.alloc.aum}%</b><input id="qiiq-al-a" type="range" min="0" max="100" value="${this.alloc.aum}" /></label>
            <label>🔩 Scrap: <b style="color:#fbbf24;">${this.alloc.scrap}%</b></label>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
            <button class="qiiq-btn sm qiiq-pre" data-q="100" data-a="0">100% QIIQ</button>
            <button class="qiiq-btn sm qiiq-pre" data-q="70" data-a="20">70/20/10 Balanced</button>
            <button class="qiiq-btn sm qiiq-pre" data-q="20" data-a="70">70% AUM Cash</button>
            <button class="qiiq-btn sm qiiq-pre" data-q="20" data-a="20">60% Scrap</button>
          </div>
        </div>
        <div class="qiiq-card" style="margin-top:10px;">
          <div class="qiiq-card-lbl">RECENT BLOCK PAYOUTS &amp; ACTIVITY</div>
          <div class="qiiq-tx-list">${this.ledger.slice(0, 6).map(tx => `<div class="qiiq-tx-row"><span class="qiiq-tx-k">${tx.kind}</span><b>${tx.amount}</b><span style="color:#94a3b8;">${tx.note}</span><span style="color:#64748b;margin-left:auto;">${tx.time}</span></div>`).join('')}</div>
        </div>`;
      const bBtn = document.getElementById('qiiq-burst-btn'); if (bBtn) bBtn.onclick = () => this.triggerCalibrationBurst();
      const epoBtn = document.getElementById('qiiq-epo-reset-btn'); if (epoBtn) epoBtn.onclick = () => this.resetEpoAndBalance('4f-modal');
      const tstBtn = document.getElementById('qiiq-stress-test-btn'); if (tstBtn) tstBtn.onclick = () => this.triggerStressEvent(true);
      const gArc = document.getElementById('qiiq-go-arcade'); if (gArc) gArc.onclick = () => { this.tab = 'arcade'; this.render(); };
      const dBtn = document.getElementById('qiiq-daily-btn'); if (dBtn) dBtn.onclick = () => this.claimDailyQst();
      const c1 = document.getElementById('qiiq-cryo-qst'); if (c1) c1.onclick = () => this.refillCryo('qst');
      const c2 = document.getElementById('qiiq-cryo-scrap'); if (c2) c2.onclick = () => this.refillCryo('scrap');
      const c3 = document.getElementById('qiiq-cryo-tok'); if (c3) c3.onclick = () => this.refillCryo('qiiq');
      const aq = document.getElementById('qiiq-al-q'), aa = document.getElementById('qiiq-al-a');
      if (aq) aq.oninput = () => this.setAllocation(Number(aq.value), this.alloc.aum, 0);
      if (aa) aa.oninput = () => this.setAllocation(this.alloc.qiiq, Number(aa.value), 0);
      body.querySelectorAll('.qiiq-pre').forEach(btn => { btn.onclick = () => this.setAllocation(Number(btn.dataset.q), Number(btn.dataset.a), 0); });
      return;
    }

    if (this.tab === 'arcade') {
      body.innerHTML = `
        <div class="qiiq-card glow-purple">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div>
              <div class="qiiq-card-lbl">4F COMPUTE CALIBRATION ARCADE — PLAY TO EARN 7-DAY TH/s + QST + QIIQ</div>
              <div id="qiiq-arcade-best" style="font-family:monospace;font-size:10px;color:#cbd5e1;margin-top:2px;">Best Flappy: ${QIIQArcade.bestFlappy} • Best Catcher: ${QIIQArcade.bestCatcher}</div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="qiiq-btn sm ${QIIQArcade.game==='flappy'?'primary':''}" id="qiiq-arc-flappy">📈 Orderbook Flappy</button>
              <button class="qiiq-btn sm ${QIIQArcade.game==='catcher'?'primary':''}" id="qiiq-arc-catcher">◈ Nonce Catcher</button>
              <button class="qiiq-btn gold sm" id="qiiq-arc-start">▶ START GAME</button>
            </div>
          </div>
        </div>
        <div class="qiiq-arcade-wrap">
          <canvas id="qiiq-arcade-canvas" width="520" height="230"></canvas>
          <div id="qiiq-arcade-status" style="font-family:monospace;font-size:11px;color:#7dd3fc;margin-top:7px;">${QIIQArcade.statusText}</div>
        </div>`;
      const cvs = document.getElementById('qiiq-arcade-canvas');
      QIIQArcade.attach(cvs);
      const bF = document.getElementById('qiiq-arc-flappy');
      if (bF) bF.onclick = () => { QIIQArcade.stop(); QIIQArcade.game = 'flappy'; this.render(); };
      const bC = document.getElementById('qiiq-arc-catcher');
      if (bC) bC.onclick = () => { QIIQArcade.stop(); QIIQArcade.game = 'catcher'; this.render(); };
      const bS = document.getElementById('qiiq-arc-start');
      if (bS) bS.onclick = () => QIIQArcade.start(QIIQArcade.game);
      return;
    }

    if (this.tab === 'store') {
      const wave = this.getActiveWave();
      const remStr = this.formatHMS(this.storeCycleEndsAt - Date.now());
      const hero = wave.bundles[0];
      const rareBundles = wave.bundles.slice(1);
      const heroBought = this.purchased[hero.id] || 0;
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div class="qiiq-cat-bar">
            ${[['popular','POPULAR FLASH'],['miners','MINERS'],['season','SEASON (QST)']].map(([id,lbl]) => `<button class="qiiq-cat-btn ${this.storeCat===id?'active':''}" data-cat="${id}">${lbl}</button>`).join('')}
          </div>
          <div style="display:flex;align-items:center;gap:6px;font-family:monospace;font-size:10px;color:#7dd3fc;">
            <span>${wave.name} • ⏳ <b class="qiiq-flash-cd">${remStr}</b></span>
            <button class="qiiq-btn sm" id="qiiq-rot-wave" title="Preview next 4-hour rotating flash store wave">🔄 Next Wave</button>
          </div>
        </div>
        ${this.storeCat === 'popular' ? `
          <div class="qiiq-bundle-hero">
            <span class="qiiq-disc-badge">${hero.badge}</span>
            <div style="font-size:16px;font-weight:900;color:#fff;letter-spacing:0.6px;">${hero.title}</div>
            <div style="font-family:monospace;font-size:10px;color:#fca5a5;">⏳ <span class="qiiq-flash-cd">${remStr}</span> • Available: ${hero.cap - heroBought}/${hero.cap}</div>
            <div class="qiiq-bundle-items">
              ${hero.items.map(it => {
                const st = this.getRigStats(it);
                return `<div class="qiiq-bitem"><span style="font-size:20px;">${st.fam.icon}</span><b>${st.title}</b><span style="color:#00f2fe;">${this.fmtPower(st.th)} | +${Math.round(st.bonus*100)}%</span></div>`;
              }).join('')}
              <div class="qiiq-bitem"><span style="font-size:20px;">❄️</span><b>CRYO Pack</b><span style="color:#4ade80;">+${hero.cryoGain}% Coolant</span></div>
              <div class="qiiq-bitem"><span style="font-size:20px;">⚡</span><b>Bonus Power</b><span style="color:#fbbf24;">${hero.boostLabel}</span></div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px;">
              <div><s style="color:#94a3b8;font-size:11px;">${hero.origLabel}</s> <b style="color:#fbbf24;font-size:16px;margin-left:6px;">${hero.priceLabel}</b></div>
              <button class="qiiq-btn gold" data-buy-bundle="${hero.id}" ${heroBought>=hero.cap?'disabled':''}>${heroBought>=hero.cap?`CLAIMED (${hero.cap}/${hero.cap})`:'BUY BUNDLE (SIMULATED)'}</button>
            </div>
          </div>
          <div class="qiiq-rare-grid">
            ${rareBundles.map(b => {
              const st = this.getRigStats(b.items[0]);
              const used = this.purchased[b.id] || 0;
              return `<div class="qiiq-bundle-rare">
                <span class="qiiq-disc-badge">${b.badge}</span>
                <div style="font-size:12px;font-weight:900;color:#e0f2fe;">${b.title}</div>
                <div style="font-family:monospace;font-size:9.5px;color:#7dd3fc;">⏳ <span class="qiiq-flash-cd">${remStr}</span> • Avail: ${b.cap - used}/${b.cap}</div>
                <div style="font-size:26px;text-align:center;margin:6px 0;">${st.fam.icon}${b.items.length > 1 ? ` ×${b.items.length}` : ''}</div>
                <div style="text-align:center;font-family:monospace;font-size:11px;color:#00f2fe;font-weight:800;">${this.fmtPower(st.th * b.items.length)} | +${Math.round(st.bonus*100)}%</div>
                <div style="text-align:center;font-size:10px;color:#94a3b8;">+${b.cryoGain}% CRYO • ${b.boostLabel}</div>
                <div style="text-align:center;margin:6px 0;"><s style="color:#64748b;font-size:10px;">${b.origLabel}</s> <b style="color:#fbbf24;font-size:13px;">${b.priceLabel}</b></div>
                <button class="qiiq-btn primary sm" style="width:100%;" data-buy-bundle="${b.id}" ${used>=b.cap?'disabled':''}>${used>=b.cap?'CLAIMED':'BUY (SIMULATED)'}</button>
              </div>`;
            }).join('')}
          </div>
        ` : ''}
        ${this.storeCat === 'miners' ? `
          <div class="qiiq-rare-grid">
            ${QIIQ_RIG_FAMILIES.map(f => `
              <div class="qiiq-bundle-rare">
                <div style="display:flex;justify-content:space-between;font-family:monospace;font-size:9.5px;color:#7dd3fc;"><span>${f.tag}</span><span>+${Math.round(f.baseBonus*100)}% COLL</span></div>
                <div style="font-size:26px;text-align:center;margin:6px 0;">${f.icon}</div>
                <div style="text-align:center;font-weight:900;color:#fff;font-size:12.5px;">${f.name}</div>
                <div style="text-align:center;font-family:monospace;color:#00f2fe;font-size:11px;margin:4px 0;">${this.fmtPower(f.baseTh)} (Common)</div>
                <button class="qiiq-btn primary sm" style="width:100%;" data-buy-rig="${f.id}">BUY ${f.qiiqCost}.00 QIIQ</button>
              </div>
            `).join('')}
          </div>
        ` : ''}
        ${this.storeCat === 'season' ? `
          <div class="qiiq-rare-grid">
            ${QIIQ_RIG_FAMILIES.filter(f => f.qstCost > 0).map(f => `
              <div class="qiiq-bundle-rare" style="border-color:rgba(74,222,128,0.55);">
                <div style="font-family:monospace;font-size:9.5px;color:#4ade80;">FREE-TO-EARN SEASON STORE</div>
                <div style="font-size:26px;text-align:center;margin:6px 0;">${f.icon}</div>
                <div style="text-align:center;font-weight:900;color:#fff;font-size:12.5px;">${f.name}</div>
                <div style="text-align:center;font-family:monospace;color:#4ade80;font-size:11px;margin:4px 0;">${this.fmtPower(f.baseTh)} • +${Math.round(f.baseBonus*100)}%</div>
                <button class="qiiq-btn sm" style="width:100%;border-color:#4ade80;color:#bbf7d0;" data-buy-qst="${f.id}">REDEEM ${f.qstCost} QST</button>
              </div>
            `).join('')}
            <div class="qiiq-bundle-rare" style="border-color:rgba(56,189,248,0.55);">
              <div style="font-family:monospace;font-size:9.5px;color:#38bdf8;">MAINTENANCE PACK</div>
              <div style="font-size:26px;text-align:center;margin:6px 0;">❄️</div>
              <div style="text-align:center;font-weight:900;color:#fff;font-size:12.5px;">CRYO Coolant Drum</div>
              <div style="text-align:center;font-family:monospace;color:#38bdf8;font-size:11px;margin:4px 0;">+50% Immersion Tank</div>
              <button class="qiiq-btn sm" style="width:100%;border-color:#38bdf8;color:#e0f2fe;" id="qiiq-season-cryo">REDEEM 25 QST</button>
            </div>
          </div>
        ` : ''}`;
      body.querySelectorAll('.qiiq-cat-btn').forEach(b => { b.onclick = () => { this.storeCat = b.dataset.cat; this.render(); }; });
      const rotBtn = document.getElementById('qiiq-rot-wave'); if (rotBtn) rotBtn.onclick = () => this.rotateFlashStore(true);
      body.querySelectorAll('[data-buy-bundle]').forEach(b => { b.onclick = () => this.buyBundle(b.dataset.buyBundle); });
      body.querySelectorAll('[data-buy-rig]').forEach(b => { b.onclick = () => this.buyRig(b.dataset.buyRig, false); });
      body.querySelectorAll('[data-buy-qst]').forEach(b => { b.onclick = () => this.buyRig(b.dataset.buyQst, true); });
      const sc = document.getElementById('qiiq-season-cryo'); if (sc) sc.onclick = () => this.refillCryo('qst');
      return;
    }

    if (this.tab === 'forge') {
      const recipes = this.getForgeRecipes();
      body.innerHTML = `
        <div class="qiiq-card glow-purple">
          <div class="qiiq-card-lbl">RIG FORGE — MERGE 2 IDENTICAL RIGS → NEXT RARITY TIER</div>
          <div style="font-size:11.5px;color:#cbd5e1;margin-top:4px;">Combine duplicate compute rigs on 4F to multiply permanent hashrate &amp; Collection Bonus (<b>Common → Uncommon → Rare → Epic → Mythic</b>).</div>
        </div>
        <div class="qiiq-forge-list">
          ${recipes.length ? recipes.map(rc => `
            <div class="qiiq-forge-row">
              <div style="font-size:24px;">${rc.fam.icon}</div>
              <div style="flex:1;">
                <b style="color:${rc.curRar.col};">2× ${rc.curRar.name} ${rc.fam.name}</b> <span style="color:#94a3b8;">(Have ${rc.count})</span>
                <div style="font-family:monospace;font-size:10.5px;color:#cbd5e1;">→ 1× <b style="color:${rc.nextRar.col};">${rc.nextRar.name} ${rc.fam.name}</b> (${this.fmtPower(rc.fam.baseTh * rc.nextRar.mult)} • +${Math.round((rc.fam.baseBonus + rc.nextRar.bonusAdd)*100)}%)</div>
              </div>
              <button class="qiiq-btn gold sm" data-forge="${rc.familyId}" data-rar="${rc.rarIdx}">🔥 FORGE (${rc.feeQiiq} QIIQ + ${rc.feeQst} QST)</button>
            </div>
          `).join('') : '<div class="qiiq-card" style="color:#94a3b8;font-size:11.5px;">No duplicate pairs ready yet! Buy two matching rigs in <b>Flash Store</b> (or redeem two Nano Blades in Season Store) to forge an upgrade!</div>'}
        </div>`;
      body.querySelectorAll('[data-forge]').forEach(b => { b.onclick = () => this.forgePair(b.dataset.forge, parseInt(b.dataset.rar, 10)); });
      return;
    }

    if (this.tab === 'racks') {
      const curSkin = this.getRackSkin();
      const shelfRigs = this.rigs.filter(r => r.rack < 0 || r.rack >= 8);
      const racksHtml = Array.from({ length: 8 }, (_, idx) => {
        const mounted = this.rigs.filter(r => r.rack === idx);
        const setInfo = this.getRackFamilyBonusInfo(idx);
        return `<div class="qiiq-rack-box ${this.selectedRigUid !== null && mounted.length < 4 ? 'drop-ready' : ''}" data-drop-rack="${idx}" style="border-color:${setInfo.active ? '#fbbf24' : curSkin.cssBorder};background:${curSkin.cssBg};">
          <div style="display:flex;justify-content:space-between;align-items:center;font-family:monospace;font-size:9.5px;color:#7dd3fc;">
            <span>${idx < 4 ? `WEST #${idx+1}` : `EAST #${idx+1}`}</span>
            <span>${setInfo.active ? '<b style="color:#fbbf24;">🔥+10%</b> ' : ''}${mounted.length}/4</span>
          </div>
          <div class="qiiq-rack-slots">
            ${[0,1,2,3].map(s => {
              const r = mounted[s];
              if (!r) return `<div class="qiiq-rack-slot empty" data-drop-rack="${idx}">${this.selectedRigUid !== null ? '+ DROP HERE' : 'EMPTY BAY'}</div>`;
              const st = this.getRigStats(r);
              const isSel = this.selectedRigUid === r.uid;
              return `<div class="qiiq-rack-slot ${isSel ? 'selected' : ''}" draggable="true" data-drag-uid="${r.uid}" title="Drag onto another rack (or click to select, then click destination rack)" style="border-color:${isSel ? '#fff' : st.rar.col};color:${st.rar.col};cursor:grab;">${st.fam.icon} ${st.rar.name.slice(0,3).toUpperCase()} • ${this.fmtPower(st.th)}</div>`;
            }).join('')}
          </div>
        </div>`;
      }).join('');
      const skinsHtml = QIIQ_RACK_SKINS.map(sk => {
        const owned = this.unlockedSkins.includes(sk.id);
        const active = this.rackSkin === sk.id;
        return `<div class="qiiq-skin-pill ${active ? 'active' : ''}">
          <span>${sk.icon} <b>${sk.name}</b> ${sk.bonus > 0 ? `<span style="color:#fbbf24;">+${Math.round(sk.bonus*100)}%</span>` : ''}</span>
          ${active ? '<span style="color:#4ade80;font-weight:900;">ACTIVE</span>' : (owned
            ? `<button class="qiiq-btn sm primary" data-skin-use="${sk.id}">EQUIP</button>`
            : `<span style="display:flex;gap:4px;"><button class="qiiq-btn sm" data-skin-qst="${sk.id}">${sk.qstCost} QST</button><button class="qiiq-btn sm gold" data-skin-qiiq="${sk.id}">${sk.qiiqCost} QIIQ</button></span>`)}
        </div>`;
      }).join('');
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div class="qiiq-card-lbl">DRAG &amp; DROP (OR CLICK) RIGS • 2+ SAME FAMILY ON A RACK = <b style="color:#fbbf24;">+10% SET BONUS</b></div>
          <button class="qiiq-btn primary sm" id="qiiq-auto-racks">✨ Auto-Group Sets</button>
        </div>
        <div class="qiiq-skin-bar">${skinsHtml}</div>
        <div class="qiiq-rack-grid">${racksHtml}</div>
        ${shelfRigs.length ? `<div class="qiiq-card" style="margin-top:4px;"><div class="qiiq-card-lbl">RESERVE SHELF (${shelfRigs.length} UNMOUNTED — CLICK TO PLACE ON RACK)</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:5px;">${shelfRigs.map(r => { const st = this.getRigStats(r); return `<div class="qiiq-rack-slot ${this.selectedRigUid===r.uid?'selected':''}" draggable="true" data-drag-uid="${r.uid}" style="border-color:${st.rar.col};color:${st.rar.col};cursor:grab;">${st.fam.icon} ${st.title}</div>`; }).join('')}</div></div>` : ''}`;
      const autoBtn = document.getElementById('qiiq-auto-racks');
      if (autoBtn) autoBtn.onclick = () => this.autoOptimizeRacks();
      body.querySelectorAll('[data-skin-use]').forEach(b => { b.onclick = () => this.selectRackSkin(b.dataset.skinUse, true); });
      body.querySelectorAll('[data-skin-qst]').forEach(b => { b.onclick = () => this.selectRackSkin(b.dataset.skinQst, true); });
      body.querySelectorAll('[data-skin-qiiq]').forEach(b => { b.onclick = () => this.selectRackSkin(b.dataset.skinQiiq, false); });
      body.querySelectorAll('[data-drag-uid]').forEach(el => {
        const uid = parseInt(el.dataset.dragUid, 10);
        el.ondragstart = (ev) => { ev.dataTransfer.setData('text/plain', String(uid)); this.selectedRigUid = uid; };
        el.onclick = (ev) => {
          ev.stopPropagation();
          this.selectedRigUid = this.selectedRigUid === uid ? null : uid;
          this.render();
        };
      });
      body.querySelectorAll('[data-drop-rack]').forEach(box => {
        const rackIdx = parseInt(box.dataset.dropRack, 10);
        box.ondragover = (ev) => { ev.preventDefault(); box.classList.add('drag-over'); };
        box.ondragleave = () => { box.classList.remove('drag-over'); };
        box.ondrop = (ev) => {
          ev.preventDefault(); box.classList.remove('drag-over');
          const uid = parseInt(ev.dataTransfer.getData('text/plain'), 10);
          if (Number.isFinite(uid)) this.moveRigToRack(uid, rackIdx);
        };
        box.onclick = () => {
          if (this.selectedRigUid !== null) this.moveRigToRack(this.selectedRigUid, rackIdx);
        };
      });
      return;
    }

    // Ledger & Isolated Monetization Adapter Architecture
    const caps = this.adapter && this.adapter.getCapabilities ? this.adapter.getCapabilities() : { offline: true };
    body.innerHTML = `
      <div class="qiiq-card" style="margin-bottom:8px;border-color:rgba(251,191,36,0.45);">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="qiiq-card-lbl" style="color:#fbbf24;">WALLET ADAPTER: ${this.adapter ? this.adapter.id : 'mockLocalAdapter'} (${caps.offline ? 'OFFLINE SIMULATED' : 'LIVE'})</span>
          <span style="font-family:monospace;font-size:9.5px;color:#4ade80;">✓ RECEIPT SIGNING ACTIVE</span>
        </div>
        <div style="font-size:11px;color:#cbd5e1;line-height:1.45;margin-top:4px;">
          Every purchase, block payout, arcade boost, and forge flows through <code>QIIQSystem.adapter</code> (<code>QIIQSystem.setAdapter(custom)</code>). Today it runs 100% offline with local FNV-1a receipt signing. Later, swap in a server-verified Stripe/IAP adapter for <b>QIIQ Packs</b>, <b>Season Pass</b>, <b>Rack/NS-5 Skins</b>, and <b>P2P Marketplace Fees</b> without touching gameplay or WebGL.
        </div>
      </div>
      <div class="qiiq-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span class="qiiq-card-lbl">SIGNED TRANSACTION LEDGER (${this.ledger.length}/30)</span>
          <button class="qiiq-btn sm" id="qiiq-export-ledger">📋 Copy Signed JSON Ledger</button>
        </div>
        <div class="qiiq-tx-list">${this.ledger.map(tx => `<div class="qiiq-tx-row"><span class="qiiq-tx-k">${tx.kind}</span><b>${tx.amount}</b><span style="color:#94a3b8;">${tx.note}</span><span style="color:#38bdf8;font-size:9px;">${tx.receiptId || ''}</span><span style="color:#64748b;margin-left:auto;">${tx.time}</span></div>`).join('')}</div>
      </div>`;
    const ex = document.getElementById('qiiq-export-ledger');
    if (ex) ex.onclick = () => {
      const txt = JSON.stringify({
        token: 'QIIQ', adapter: this.adapter ? this.adapter.id : 'mockLocalAdapter',
        qiiq: this.qiiq, qst: this.qst, blockHeight: this.blockHeight, rackSkin: this.rackSkin,
        rigs: this.rigs, ledger: this.ledger
      }, null, 2);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => showToast('📋 Copied Signed QIIQ Ledger JSON!')).catch(() => {});
      }
    };
  },
  bindUI() {
    const closeBtn = document.getElementById('qiiq-close');
    if (closeBtn) closeBtn.onclick = () => this.toggle(false);
    if (qiiqModal) qiiqModal.onclick = e => { if (e.target === qiiqModal) this.toggle(false); };
    document.querySelectorAll('.qiiq-nav-btn').forEach(b => {
      b.onclick = () => { this.tab = b.dataset.qtab; this.render(); };
    });
    const jump4f = document.getElementById('qiiq-jump-4f');
    if (jump4f) jump4f.onclick = () => { this.toggle(false); if (typeof jumpTo === 'function') jumpTo('qiHQ4F'); };
  }
};
function toggleQIIQModal(force, tab) {
  if (typeof QIIQSystem !== 'undefined') QIIQSystem.toggle(force, tab);
}
QIIQSystem.init();

// =========================================================================
// STEP 97: WALL STREET SAFE LOCK-PICKING MINI-GAME (STARTER SEED CAPITAL HEIST)
// Interactive 3-tumbler brass combination dial across 4 Wall Street safes:
//   1. 40 Broad St Apt 4B Hidden Wall Safe    (Tier 1 • +$5K AUM, +45 Scrap, +1 Fuse)
//   2. Café Bellini Syndicate Armored Safe    (Tier 2 • +$12.5K AUM, +90 Scrap, Green Card / Tech)
//   3. NYPD 1st Precinct Evidence Safe        (Tier 3 • +$18K AUM, +130 Scrap, Blue Card / Heavy Fuse)
//   4. NYSE 11 Wall Sub-Cellar Master Safe    (Tier 4 • +$25K AUM, +200 Scrap, Red Card / GPU+Tech)
// Every payout is recorded directly into PortfolioLedger preserving 4/4 invariants!
// =========================================================================
const WALLST_SAFES = [
  {
    id: 'apt4b_wall', tier: 1, name: '40 Broad St Apt 4B Hidden Wall Safe', short: '40 BROAD WALL SAFE',
    loc: '40 Broad St • Apt 4B South Wall', x: 10.55, y: 14.0, z: 95.44, tagY: 16.22, range: 3.6,
    tolerance: 5.0, firstCash: 5000, repeatCash: 2000, firstScrap: 45, repeatScrap: 20,
    bonusKind: 'fuse', bonusLabel: '+1 Electric Fuse', cooldownSec: 180
  },
  {
    id: 'bellini_syndicate', tier: 2, name: 'Café Bellini Syndicate Armored Safe', short: 'SYNDICATE ARMORED SAFE',
    loc: 'Café Bellini • Back-Room Lounge', x: -42.6, y: 0.40, z: 48.2, tagY: 2.55, range: 3.8,
    tolerance: 4.0, firstCash: 12500, repeatCash: 4500, firstScrap: 90, repeatScrap: 35,
    bonusKind: 'green', bonusLabel: 'Green Keycard (or +1 Tech)', cooldownSec: 240
  },
  {
    id: 'nypd_evidence', tier: 3, name: 'NYPD 1st Precinct Evidence Safe', short: 'NYPD EVIDENCE SAFE',
    loc: 'NYPD 1st Precinct • NW Lobby', x: -41.4, y: 0.50, z: 79.5, tagY: 2.52, range: 3.8,
    tolerance: 3.2, firstCash: 18000, repeatCash: 6500, firstScrap: 130, repeatScrap: 45,
    bonusKind: 'blue', bonusLabel: 'Blue Keycard (or +1 Heavy Fuse)', cooldownSec: 300
  },
  {
    id: 'nyse_subcellar', tier: 4, name: 'NYSE 11 Wall Sub-Cellar Master Safe', short: 'NYSE SUB-CELLAR SAFE',
    loc: 'B2 Sewer • NYSE 11 Wall Sub-Cellar', x: 15.8, y: -10.0, z: -10.1, tagY: -7.85, range: 3.8,
    tolerance: 2.6, firstCash: 25000, repeatCash: 9000, firstScrap: 200, repeatScrap: 65,
    bonusKind: 'red', bonusLabel: 'Red Keycard (or +1 GPU & +1 Tech)', cooldownSec: 360
  }
];

const safeModal = document.getElementById('safe-modal');
const SafeLockSystem = {
  open: false,
  activeSafe: null,
  dial: 0,           // 0..99.99 continuous
  lastTickInt: 0,
  tumblers: [24, 67, 13],
  tumblerDirs: ['CW', 'CCW', 'CW'],
  stage: 0,          // 0, 1, 2 (3 = unlocked!)
  pins: 3,
  maxPins: 3,
  tension: 0,        // 0..100
  cracked: {},       // { safeId: count }
  cooldowns: {},     // { safeId: remainingSec }
  jamTimers: {},     // { safeId: remainingSec }
  totalCashStolen: 0,
  unlockFlash: 0,
  keysHeld: { left: false, right: false, shift: false },
  dragging: false,
  dragLastAngle: 0,
  _bound: false,

  fmtTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60), r = s % 60;
    return `${m}:${r < 10 ? '0' : ''}${r}`;
  },
  wrapDist(a, b) {
    const d = Math.abs(((a - b) % 100 + 100) % 100);
    return Math.min(d, 100 - d);
  },
  getWarmth() {
    if (!this.activeSafe || this.stage >= 3) return 1.0;
    const tgt = this.tumblers[this.stage];
    const tol = this.activeSafe.tolerance;
    const d = this.wrapDist(this.dial, tgt);
    if (d <= tol) return 1.0;
    if (d <= tol * 2.6) return 0.55 + 0.42 * (1 - (d - tol) / Math.max(0.1, tol * 1.6));
    if (d <= 20) return 0.14 + 0.40 * (1 - (d - tol * 2.6) / Math.max(1, 20 - tol * 2.6));
    return 0.06;
  },
  getUniqueCrackedCount() {
    return WALLST_SAFES.filter(s => (this.cracked[s.id] || 0) > 0).length;
  },
  exportSave() {
    return {
      cracked: { ...this.cracked },
      cooldowns: { ...this.cooldowns },
      jamTimers: { ...this.jamTimers },
      totalCashStolen: Math.round(this.totalCashStolen || 0)
    };
  },
  importSave(d) {
    if (!d || typeof d !== 'object') return;
    this.cracked = d.cracked && typeof d.cracked === 'object' ? { ...d.cracked } : {};
    this.cooldowns = d.cooldowns && typeof d.cooldowns === 'object' ? { ...d.cooldowns } : {};
    this.jamTimers = d.jamTimers && typeof d.jamTimers === 'object' ? { ...d.jamTimers } : {};
    this.totalCashStolen = Number.isFinite(d.totalCashStolen) ? Math.max(0, d.totalCashStolen) : 0;
  },
  reset() {
    this.cracked = {};
    this.cooldowns = {};
    this.jamTimers = {};
    this.totalCashStolen = 0;
    this.close();
  },
  generateCombo() {
    const pick = () => Math.floor(Math.random() * 92) + 4;
    const a = pick();
    let b = pick();
    while (this.wrapDist(a, b) < 18) b = pick();
    let c = pick();
    while (this.wrapDist(b, c) < 18) c = pick();
    return [a, b, c];
  },
  openSafe(safeId) {
    const sf = WALLST_SAFES.find(s => s.id === safeId);
    if (!sf) return;
    const jam = Math.ceil(this.jamTimers[sf.id] || 0);
    if (jam > 0) {
      if (typeof SoundFX !== 'undefined' && SoundFX.lockScrape) SoundFX.lockScrape();
      showToast(`🔐 ${sf.short} TAMPER LOCKED — Wait ${jam}s before re-picking!`);
      return;
    }
    const cd = Math.ceil(this.cooldowns[sf.id] || 0);
    if (cd > 0) {
      showToast(`🔐 ${sf.short} ALREADY CRACKED — Cash stash refills in ${this.fmtTime(cd)}!`);
      return;
    }
    this.activeSafe = sf;
    this.dial = Math.floor(Math.random() * 100);
    this.lastTickInt = Math.floor(this.dial);
    this.tumblers = this.generateCombo();
    this.stage = 0;
    this.pins = this.maxPins;
    this.tension = 0;
    this.unlockFlash = 0;
    this.keysHeld = { left: false, right: false, shift: false };
    this.open = true;
    closeAllModals('safe');
    clearHeldKeys();
    if (safeModal) safeModal.classList.add('open');
    this.bindUI();
    this.setStatus(`Tumbler 1 (CW ↻): Sweep the brass dial slowly, watch the Acoustic Stethoscope peak, then press [SPACE]!`);
    this.renderUI();
    this.drawDial();
  },
  close() {
    this.open = false;
    this.keysHeld = { left: false, right: false, shift: false };
    this.dragging = false;
    if (safeModal) safeModal.classList.remove('open');
  },
  setStatus(msg, color = '#fde68a') {
    const el = document.getElementById('safe-status-bar');
    if (el) { el.textContent = msg; el.style.color = color; }
  },
  rotateDial(delta) {
    if (!this.open || !this.activeSafe || this.stage >= 3) return;
    this.dial = ((this.dial + delta) % 100 + 100) % 100;
    const curInt = Math.floor(this.dial);
    if (curInt !== this.lastTickInt) {
      this.lastTickInt = curInt;
      const w = this.getWarmth();
      if (typeof SoundFX !== 'undefined' && SoundFX.lockTick) SoundFX.lockTick(w);
    }
    this.renderMeters();
    this.drawDial();
  },
  buyEmergencyPin() {
    if (!this.open || !this.activeSafe || this.stage >= 3) return;
    if (this.pins >= this.maxPins) {
      this.setStatus('You already have a full set of 3 Bobby Pins!', '#7dd3fc');
      return;
    }
    if ((player.scrap || 0) < 15) {
      this.setStatus('Need 15 Scrap to craft an emergency spare Bobby Pin.', '#fca5a5');
      return;
    }
    const scrapBefore = Math.round(player.scrap || 0);
    player.scrap -= 15;
    if (typeof PortfolioLedger !== 'undefined') {
      PortfolioLedger.record({ cat: 'SCRAP', asset: 'SCRAP', delta: -15, balBefore: scrapBefore, balAfter: Math.round(player.scrap), note: 'Crafted Emergency Lock-Pick Bobby Pin' });
    }
    this.pins = Math.min(this.maxPins, this.pins + 1);
    this.tension = Math.max(0, this.tension - 20);
    if (typeof MonumentSystem !== 'undefined') MonumentSystem.syncUI();
    if (typeof SoundFX !== 'undefined') SoundFX.pickup();
    this.setStatus(`🧷 Crafted spare Bobby Pin (-15 Scrap) — ${this.pins}/${this.maxPins} Pins ready!`, '#86efac');
    this.renderUI();
  },
  testTumbler() {
    if (!this.open || !this.activeSafe || this.stage >= 3) return;
    const sf = this.activeSafe;
    const tgt = this.tumblers[this.stage];
    const d = this.wrapDist(this.dial, tgt);
    if (d <= sf.tolerance) {
      // SUCCESS! Tumbler engages!
      this.stage++;
      this.tension = Math.max(0, this.tension - 26);
      if (this.stage >= 3) {
        this.completeHeist();
      } else {
        if (typeof SoundFX !== 'undefined' && SoundFX.lockClick) SoundFX.lockClick();
        const dir = this.tumblerDirs[this.stage];
        this.setStatus(`✓ TUMBLER ${this.stage} ENGAGED! Now rotate ${dir === 'CCW' ? 'CCW ↺' : 'CW ↻'} to locate Tumbler ${this.stage + 1}...`, '#86efac');
        this.renderUI();
        this.drawDial();
      }
      return;
    }
    // MISS! Tension spikes based on distance
    const penalty = d <= sf.tolerance * 2.5 ? 26 : 38;
    this.tension = Math.min(100, this.tension + penalty);
    if (this.tension >= 100) {
      this.pins--;
      this.tension = 0;
      if (typeof SoundFX !== 'undefined' && SoundFX.lockBreak) SoundFX.lockBreak();
      if (this.pins <= 0) {
        this.jamTimers[sf.id] = 25;
        this.setStatus(`💥 ALL BOBBY PINS SNAPPED! ${sf.short} tamper-locked for 25s.`, '#fca5a5');
        showToast(`💥 Lock-pick snapped! ${sf.short} tamper-locked for 25s.`);
        this.renderUI();
        setTimeout(() => { if (this.open && this.activeSafe && this.activeSafe.id === sf.id && this.pins <= 0) this.close(); }, 1100);
        return;
      }
      this.setStatus(`💥 BOBBY PIN SNAPPED! (${this.pins}/${this.maxPins} Pins left) — Tension reset. Listen closer to the stethoscope!`, '#fca5a5');
      this.renderUI();
      this.drawDial();
      return;
    }
    if (typeof SoundFX !== 'undefined' && SoundFX.lockScrape) SoundFX.lockScrape();
    const diffSigned = ((tgt - this.dial + 150) % 100) - 50;
    const hint = d <= 14
      ? (diffSigned > 0 ? 'Almost there — nudge slightly CW ↻!' : 'Almost there — nudge slightly CCW ↺!')
      : 'Cold metal bind — sweep further around the dial!';
    this.setStatus(`⚠ Pin slipped (+${penalty}% tension) — ${hint}`, '#fdba74');
    this.renderUI();
    this.drawDial();
  },
  completeHeist() {
    const sf = this.activeSafe;
    if (!sf) return;
    const firstTime = !(this.cracked[sf.id] > 0);
    this.cracked[sf.id] = (this.cracked[sf.id] || 0) + 1;
    this.cooldowns[sf.id] = sf.cooldownSec;
    this.unlockFlash = 1.6;
    if (typeof SoundFX !== 'undefined' && SoundFX.safeUnlock) SoundFX.safeUnlock();

    const mult = (typeof MarketEventSystem !== 'undefined' && MarketEventSystem.getCashMult) ? MarketEventSystem.getCashMult() : 1;
    const cashGain = Math.round((firstTime ? sf.firstCash : sf.repeatCash) * mult);
    const scrapGain = firstTime ? sf.firstScrap : sf.repeatScrap;
    this.totalCashStolen += cashGain;

    // Credit AUM & Scrap with exact PortfolioLedger double-entry logging (4/4 invariants!)
    const cashBefore = Math.round((typeof RoadmapSystem !== 'undefined' ? RoadmapSystem.netWorth : 0) || 0);
    const scrapBefore = Math.round((typeof player !== 'undefined' ? player.scrap : 0) || 0);
    if (typeof RoadmapSystem !== 'undefined') RoadmapSystem.netWorth += cashGain;
    if (typeof player !== 'undefined') player.scrap += scrapGain;
    if (typeof PortfolioLedger !== 'undefined') {
      PortfolioLedger.record({
        cat: 'AUM', asset: 'USD', delta: cashGain,
        balBefore: cashBefore, balAfter: Math.round(RoadmapSystem.netWorth),
        note: `Safe Cracked: ${sf.short} (${firstTime ? 'Seed Heist' : 'Refill Stash'})`
      });
      PortfolioLedger.record({
        cat: 'SCRAP', asset: 'SCRAP', delta: scrapGain,
        balBefore: scrapBefore, balAfter: Math.round(player.scrap),
        note: `Safe Salvage: ${sf.short}`
      });
    }

    // Bonus Keycard / Supply Drop on first crack!
    let bonusTxt = '';
    const ms = typeof MonumentSystem !== 'undefined' ? MonumentSystem : null;
    if (firstTime && ms) {
      if (sf.bonusKind === 'fuse') {
        ms.inv.fuses = (ms.inv.fuses || 0) + 1;
        bonusTxt = ' + 1 Electric Fuse';
      } else if (sf.bonusKind === 'green') {
        if (!ms.inv.green) { ms.inv.green = true; bonusTxt = ' + GREEN KEYCARD'; }
        else { ms.inv.tech = (ms.inv.tech || 0) + 1; bonusTxt = ' + 1 Tech Trash'; }
      } else if (sf.bonusKind === 'blue') {
        if (!ms.inv.blue) { ms.inv.blue = true; bonusTxt = ' + BLUE KEYCARD'; }
        else { ms.inv.heavyFuses = (ms.inv.heavyFuses || 0) + 1; bonusTxt = ' + 1 Heavy Fuse'; }
      } else if (sf.bonusKind === 'red') {
        if (!ms.inv.red) { ms.inv.red = true; bonusTxt = ' + RED KEYCARD'; }
        else { ms.inv.gpu = (ms.inv.gpu || 0) + 1; ms.inv.tech = (ms.inv.tech || 0) + 1; bonusTxt = ' + 1 GPU & +1 Tech'; }
      }
      ms.syncUI();
    }
    if (typeof RoadmapSystem !== 'undefined') RoadmapSystem.syncUI();
    if (typeof SaveSystem !== 'undefined') SaveSystem.save();

    const msg = `🔓 CRACKED ${sf.short}! +$${cashGain.toLocaleString()} AUM • +${scrapGain} Scrap${bonusTxt}`;
    this.setStatus(msg + ' — Ledger verified (4/4 invariants)!', '#4ade80');
    showToast(msg);
    if (typeof CompanionSystem !== 'undefined' && CompanionSystem.announce) {
      CompanionSystem.announce(`Wall Street Safe Cracked: ${sf.name}! Credited +$${cashGain.toLocaleString()} starter seed AUM & +${scrapGain} Scrap${bonusTxt} to PortfolioLedger.`, 'high', 'SAFE HEIST');
    }
    this.renderUI();
    this.drawDial();
  },
  tick(dt) {
    // Tick down safe cooldowns & tamper lockouts in real time
    for (const sf of WALLST_SAFES) {
      if ((this.cooldowns[sf.id] || 0) > 0) this.cooldowns[sf.id] = Math.max(0, this.cooldowns[sf.id] - dt);
      if ((this.jamTimers[sf.id] || 0) > 0) this.jamTimers[sf.id] = Math.max(0, this.jamTimers[sf.id] - dt);
    }
    if (!this.open || !this.activeSafe) return;
    if (this.unlockFlash > 0) {
      this.unlockFlash = Math.max(0, this.unlockFlash - dt);
      this.drawDial();
    }
    // Smooth held-key dial rotation (Shift = fine-tune 9/sec, normal = 26/sec)
    const dir = (this.keysHeld.right ? 1 : 0) - (this.keysHeld.left ? 1 : 0);
    if (dir !== 0 && this.stage < 3) {
      const spd = this.keysHeld.shift ? 9.0 : 26.0;
      this.rotateDial(dir * spd * dt);
    }
  },
  renderMeters() {
    const w = this.getWarmth();
    const sigFill = document.getElementById('safe-signal-fill');
    const sigTxt = document.getElementById('safe-signal-txt');
    const readout = document.getElementById('safe-dial-readout');
    if (readout) readout.textContent = String(Math.floor(this.dial)).padStart(2, '0');
    if (sigFill) {
      const pct = Math.round(w * 100);
      sigFill.style.width = `${pct}%`;
      sigFill.style.background = w >= 0.99
        ? 'linear-gradient(90deg, #22c55e, #facc15)'
        : (w >= 0.55 ? 'linear-gradient(90deg, #f59e0b, #fbbf24)' : 'linear-gradient(90deg, #334155, #38bdf8)');
    }
    if (sigTxt) {
      if (this.stage >= 3) sigTxt.textContent = '🔓 VAULT BOLTS RETRACTED — SEED CAPITAL SECURED!';
      else if (w >= 0.99) sigTxt.textContent = '🎯 SWEET SPOT CLICK! Press [SPACE] NOW to engage tumbler!';
      else if (w >= 0.55) sigTxt.textContent = '🔥 HOT — Deep brass resonance! Hold [Shift] to fine-tune...';
      else if (w >= 0.20) sigTxt.textContent = '🌡️ WARMER — Acoustic tick shifting closer to notch...';
      else sigTxt.textContent = '🎧 Listening... sweep the dial to locate the tumbler notch.';
    }
    const tenFill = document.getElementById('safe-tension-fill');
    const tenTxt = document.getElementById('safe-tension-txt');
    const pinsLbl = document.getElementById('safe-pins-lbl');
    if (tenFill) tenFill.style.width = `${Math.round(this.tension)}%`;
    if (tenTxt) tenTxt.textContent = `Tension: ${Math.round(this.tension)}% (${this.tension >= 70 ? 'CRITICAL!' : this.tension >= 40 ? 'Tight' : 'Safe'})`;
    if (pinsLbl) pinsLbl.textContent = `${this.pins} / ${this.maxPins} PINS`;
  },
  renderUI() {
    const sf = this.activeSafe;
    if (!sf) return;
    const titleEl = document.getElementById('safe-title');
    const subEl = document.getElementById('safe-sub');
    const progEl = document.getElementById('safe-progress-pill');
    if (titleEl) titleEl.textContent = sf.name.toUpperCase();
    if (subEl) subEl.textContent = `Tier ${sf.tier} Safe • ${sf.loc} • Tolerance ±${sf.tolerance} • 3 Tumblers`;
    if (progEl) progEl.textContent = `SAFES CRACKED: ${this.getUniqueCrackedCount()}/${WALLST_SAFES.length} • $${Math.round(this.totalCashStolen).toLocaleString()} HEISTED`;

    const tumbEl = document.getElementById('safe-tumblers');
    if (tumbEl) {
      tumbEl.innerHTML = [0, 1, 2].map(i => {
        const isSet = i < this.stage;
        const isAct = i === this.stage && this.stage < 3;
        const dir = this.tumblerDirs[i] === 'CCW' ? 'CCW ↺' : 'CW ↻';
        return `<div class="safe-tumb ${isSet ? 'set' : ''} ${isAct ? 'active' : ''}">
          <div class="safe-tumb-lbl">TUMBLER ${i + 1} (${dir})</div>
          <div class="safe-tumb-val">${isSet ? `✓ ${String(this.tumblers[i]).padStart(2, '0')}` : (isAct ? 'PICKING...' : 'LOCKED')}</div>
        </div>`;
      }).join('');
    }

    const firstTime = !(this.cracked[sf.id] > 0);
    const cashVal = firstTime ? sf.firstCash : sf.repeatCash;
    const scrapVal = firstTime ? sf.firstScrap : sf.repeatScrap;
    const lootEl = document.getElementById('safe-loot-preview');
    if (lootEl) {
      lootEl.innerHTML = `
        <span class="safe-loot-chip">+$${cashVal.toLocaleString()} SEED AUM</span>
        <span class="safe-loot-chip gold">+${scrapVal} SCRAP</span>
        ${firstTime ? `<span class="safe-loot-chip cyan">🎁 ${sf.bonusLabel}</span>` : `<span class="safe-loot-chip cyan">♻️ Refill Stash</span>`}
      `;
    }

    const listEl = document.getElementById('safe-targets-list');
    if (listEl) {
      listEl.innerHTML = WALLST_SAFES.map(item => {
        const cnt = this.cracked[item.id] || 0;
        const cd = Math.ceil(this.cooldowns[item.id] || 0);
        const cur = item.id === sf.id;
        const badge = cd > 0 ? `<span style="color:#94a3b8;">⏳ ${this.fmtTime(cd)}</span>` : (cnt > 0 ? `<span style="color:#4ade80;">✓ CRACKED (x${cnt})</span>` : `<span style="color:#fde68a;">+$${(item.firstCash / 1000).toFixed(item.firstCash % 1000 ? 1 : 0)}K</span>`);
        return `<div class="safe-target-row ${cur ? 'current' : ''} ${cnt > 0 ? 'cracked' : ''}">
          <span><b>T${item.tier}</b> ${item.short}</span>
          ${badge}
        </div>`;
      }).join('');
    }

    const testBtn = document.getElementById('safe-test-btn');
    if (testBtn) {
      testBtn.disabled = this.stage >= 3 || this.pins <= 0;
      testBtn.textContent = this.stage >= 3 ? '🔓 VAULT OPEN!' : '🔧 ENGAGE PIN [SPACE]';
    }
    this.renderMeters();
  },
  drawDial() {
    const cv = document.getElementById('safe-dial-canvas');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height, cx = W * 0.5, cy = H * 0.5;
    ctx.clearRect(0, 0, W, H);

    // Outer cast-steel bevel bezel
    const bezelG = ctx.createRadialGradient(cx - 24, cy - 28, 30, cx, cy, 142);
    bezelG.addColorStop(0, '#334155');
    bezelG.addColorStop(0.75, '#111827');
    bezelG.addColorStop(1, '#030712');
    ctx.beginPath(); ctx.arc(cx, cy, 142, 0, Math.PI * 2); ctx.fillStyle = bezelG; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = this.stage >= 3 ? '#22c55e' : '#b45309'; ctx.stroke();

    // Acoustic stethoscope glow ring reacting to proximity warmth!
    const warmth = this.getWarmth();
    ctx.beginPath(); ctx.arc(cx, cy, 130, 0, Math.PI * 2);
    ctx.lineWidth = 5;
    ctx.strokeStyle = this.stage >= 3
      ? 'rgba(34, 197, 94, 0.92)'
      : (warmth >= 0.99 ? 'rgba(74, 222, 128, 0.95)' : `rgba(234, 179, 8, ${(0.14 + warmth * 0.72).toFixed(2)})`);
    ctx.stroke();

    // Rotating brushed-brass combination dial face
    const rotRad = -(this.dial / 100) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotRad);

    const dialG = ctx.createRadialGradient(-18, -22, 12, 0, 0, 120);
    dialG.addColorStop(0, '#5a4522');
    dialG.addColorStop(0.45, '#2b2416');
    dialG.addColorStop(0.85, '#17130c');
    dialG.addColorStop(1, '#0c0a07');
    ctx.beginPath(); ctx.arc(0, 0, 120, 0, Math.PI * 2); ctx.fillStyle = dialG; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#d4af37'; ctx.stroke();

    // 100 etched graduation ticks & 0..90 numbers
    for (let i = 0; i < 100; i++) {
      const a = (i / 100) * Math.PI * 2 - Math.PI * 0.5;
      const major = i % 10 === 0, med = i % 5 === 0;
      const r0 = major ? 96 : (med ? 103 : 109), r1 = 117;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineWidth = major ? 2.4 : (med ? 1.5 : 0.9);
      ctx.strokeStyle = major ? '#fef08a' : (med ? '#d4af37' : 'rgba(212,175,55,0.45)');
      ctx.stroke();
      if (major) {
        ctx.save();
        ctx.rotate(a + Math.PI * 0.5);
        ctx.fillStyle = '#fef3c7';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(i), 0, -82);
        ctx.restore();
      }
    }

    // Inner brass 4-spoke grip hub
    for (let s = 0; s < 4; s++) {
      const a = (s / 4) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 34, Math.sin(a) * 34);
      ctx.lineTo(Math.cos(a) * 64, Math.sin(a) * 64);
      ctx.lineWidth = 6; ctx.strokeStyle = '#b48a2c'; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(234, 179, 8, 0.55)'; ctx.stroke();
    ctx.restore();

    // Fixed crimson-gold top index marker needle at 12 o'clock
    ctx.beginPath();
    ctx.moveTo(cx, 6); ctx.lineTo(cx - 8, 24); ctx.lineTo(cx + 8, 24); ctx.closePath();
    ctx.fillStyle = warmth >= 0.99 || this.stage >= 3 ? '#4ade80' : '#ef4444';
    ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#fef08a'; ctx.stroke();
  },
  bindUI() {
    if (this._bound) return;
    this._bound = true;
    const closeBtn = document.getElementById('safe-close');
    if (closeBtn) closeBtn.onclick = () => this.close();
    if (safeModal) safeModal.onclick = e => { if (e.target === safeModal) this.close(); };
    const ccwBtn = document.getElementById('safe-ccw-btn');
    const cwBtn = document.getElementById('safe-cw-btn');
    const testBtn = document.getElementById('safe-test-btn');
    const pinBtn = document.getElementById('safe-buy-pin');
    if (ccwBtn) ccwBtn.onclick = () => this.rotateDial(-1);
    if (cwBtn) cwBtn.onclick = () => this.rotateDial(1);
    if (testBtn) testBtn.onclick = () => this.testTumbler();
    if (pinBtn) pinBtn.onclick = () => this.buyEmergencyPin();

    const cv = document.getElementById('safe-dial-canvas');
    if (cv) {
      const getAng = ev => {
        const r = cv.getBoundingClientRect();
        return Math.atan2(ev.clientY - (r.top + r.height * 0.5), ev.clientX - (r.left + r.width * 0.5));
      };
      cv.addEventListener('pointerdown', ev => {
        if (!this.open || this.stage >= 3) return;
        this.dragging = true;
        this.dragLastAngle = getAng(ev);
        try { cv.setPointerCapture(ev.pointerId); } catch (_) {}
      });
      cv.addEventListener('pointermove', ev => {
        if (!this.dragging || !this.open) return;
        const a = getAng(ev);
        let da = a - this.dragLastAngle;
        if (da > Math.PI) da -= Math.PI * 2;
        if (da < -Math.PI) da += Math.PI * 2;
        this.dragLastAngle = a;
        this.rotateDial((-da / (Math.PI * 2)) * 100);
      });
      const stopDrag = () => { this.dragging = false; };
      cv.addEventListener('pointerup', stopDrag);
      cv.addEventListener('pointercancel', stopDrag);
      cv.addEventListener('wheel', ev => {
        if (!this.open || this.stage >= 3) return;
        ev.preventDefault();
        this.rotateDial(ev.deltaY > 0 ? 1 : -1);
      }, { passive: false });
    }
  }
};
function toggleSafeModal(force) {
  if (typeof SafeLockSystem === 'undefined') return;
  if (force === false || (force === undefined && SafeLockSystem.open)) SafeLockSystem.close();
}



