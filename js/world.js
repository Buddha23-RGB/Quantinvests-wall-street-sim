// ============================================================================
// WORLD ARCHITECTURE, GEOJSON IMPORTER & 2D BLUEPRINT MAP (js/world.js)
// - Lower Manhattan peninsula, Brooklyn & Jersey shores, waterfront finger piers
// - Walkable Brooklyn Bridge + Manhattan Bridge, roads & B1 subway tunnel links
// - Hero NYSE Complex (18 Broad St + 11 Wall St exterior & enterable interior)
// - Federal Hall, enterable Federal Reserve Bullion Vault & Fulton Oculus
// - QuantInvests.com HQ base shell + collectible GPU & Fiber electronic spawns
// - Drag-and-drop NYC Open Data / OSM GeoJSON 3D Importer
// - 3-mode G-Key Tactical Map (NYC Cyanotype Blueprint, Rust Map, NYSE Plan)
// ============================================================================

// =========================================================================
// 1. DATA-DRIVEN MONUMENT SYSTEM CONFIGURATION
// =========================================================================
const WORLD_HALF = 400;
const GRID_SIZE = 100;

const MANHATTAN_POLY = [
  [-260, -660], [220, -660], [240, -340], [270, -140], [240, 80],
  [140, 240], [10, 325], [-125, 290], [-235, 145], [-265, -80]
];

// Neighboring Borough Shorelines (matching uploaded Lower Manhattan Cyanotype Blueprint + Central Park North banks!)
const BROOKLYN_POLY = [
  [390, -660], [520, -660], [520, 360], [295, 360], [285, 230], [340, 120], [385, -40], [365, -210]
];
const JERSEY_POLY = [
  [-520, -660], [-390, -660], [-380, -120], [-365, 140], [-345, 360], [-520, 360]
];

// Hudson River (West) & East River (East) Finger Piers — mathematically anchored flush & perpendicular to MANHATTAN_POLY seawall edges!
const WATERFRONT_PIERS = (() => {
  const specs = [
    // West Side Hudson River seawall edges (matching clockwise MANHATTAN_POLY winding so normal points West into Hudson!)
    { a: [-265, -80],  b: [-260, -340], ts: [0.18, 0.38, 0.58, 0.78], w: 56, d: 13 },
    { a: [-235, 145],  b: [-265, -80],  ts: [0.16, 0.38, 0.60, 0.82], w: 52, d: 13 },
    // East River South St Seaport seawall edges
    { a: [270, -140],  b: [240, 80],   ts: [0.18, 0.40, 0.62, 0.84], w: 48, d: 12 },
    { a: [240, 80],    b: [140, 240],  ts: [0.24, 0.56],             w: 44, d: 12 }
  ];
  const out = [];
  for (const s of specs) {
    const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], segLen = Math.hypot(dx, dz) || 1;
    // Outward normal pointing strictly into the river (clockwise MANHATTAN_POLY => out = (dz, -dx) / len)
    const outX = dz / segLen, outZ = -dx / segLen;
    // With wp(lx,lz) = [x + lx*cos(rotY) + lz*sin(rotY), z - lx*sin(rotY) + lz*cos(rotY)],
    // +lx aligns along (outX, outZ) when rotY = -atan2(outZ, outX)!
    const rotY = -Math.atan2(outZ, outX);
    for (const t of s.ts) {
      const rx = s.a[0] + dx * t, rz = s.a[1] + dz * t;
      // Anchor pier root 2.0m inside seawall bulkhead so zero gap ever opens between land & pier!
      const distOut = s.w * 0.5 - 2.0;
      out.push({ x: rx + outX * distOut, z: rz + outZ * distOut, w: s.w, d: s.d, rotY, outX, outZ });
    }
  }
  return out;
})();

// East River Bridges (Both Brooklyn & Manhattan Bridges connect Manhattan Water St -> East River -> Brooklyn DUMBO Blvd!)
const BRIDGES = [
  { name: 'BROOKLYN BRIDGE',  x1: 186, z1: -146, x2: 392, z2: -146, w: 16, deckY: 16 },
  { name: 'MANHATTAN BRIDGE', x1: 195, z1: -245, x2: 392, z2: -245, w: 16, deckY: 16 }
];

const ROADS = [
  // East–West Streets (100% continuous orthogonal Manhattan grid + Central Park South & North!)
  { name: 'Central Park North',    x1: -206, z1: -635,  x2: 134,  z2: -635,  width: 16 },
  { name: 'Central Park South',    x1: -206, z1: -355,  x2: 194,  z2: -355,  width: 18 },
  { name: 'Chambers Street',       x1: -206, z1: -305,  x2: 194,  z2: -305,  width: 16 },
  { name: 'Beekman Street',        x1: -206, z1: -255,  x2: 194,  z2: -255,  width: 15 },
  { name: 'Fulton Street',         x1: -206, z1: -205,  x2: 194,  z2: -205,  width: 16 },
  { name: 'Liberty Street',        x1: -206, z1: -94,   x2: 194,  z2: -94,   width: 16 },
  { name: 'Pine Street',           x1: -206, z1: -34,   x2: 194,  z2: -34,   width: 14 },
  { name: 'Wall Street',           x1: -76,  z1: 30,    x2: 194,  z2: 30,    width: 18 },
  { name: 'Exchange Place',        x1: -206, z1: 71.5,  x2: 194,  z2: 71.5,  width: 7.5 },
  { name: 'Beaver Street',         x1: -206, z1: 112,   x2: 194,  z2: 112,   width: 15 },
  { name: 'Stone Street',          x1: -142, z1: 172,   x2: 134,  z2: 172,   width: 15 },
  { name: 'Battery Loop',          x1: -142, z1: 228,   x2: 134,  z2: 228,   width: 18 },
  // North–South Avenues (every avenue connects cleanly into Central Park South & North!)
  { name: 'Central Park West',     x1: -206, z1: -635,  x2: -206, z2: 112,   width: 16 },
  { name: 'Church Street',         x1: -142, z1: -355,  x2: -142, z2: 228,   width: 15 },
  { name: 'Broadway',              x1: -76,  z1: -355,  x2: -76,  z2: 228,   width: 20 },
  { name: 'Broad Street',          x1: -8,   z1: 30,    x2: -8,   z2: 228,   width: 18 },
  { name: 'William Street',        x1: 56,   z1: -355,  x2: 56,   z2: -34,   width: 14 },
  { name: 'Fifth Ave / Water St',  x1: 134,  z1: -635,  x2: 134,  z2: 228,   width: 18 },
  { name: 'South Street',          x1: 194,  z1: -355,  x2: 194,  z2: 112,   width: 16 },
  // Brooklyn DUMBO Waterfront Destination Boulevard (connects BOTH Brooklyn & Manhattan Bridge East Ramps!)
  { name: 'DUMBO Waterfront Blvd', x1: 458, z1: -275, x2: 458, z2: -115, width: 18 }
];

// Walkable Underground Subway Tunnel Network (drawn on G-Map AND built in 3D!)
const SUBWAY_LINKS = [
  { from: [-28, 0],  to: [-89, 0],    label: 'WEST LINE → TRINITY' },
  { from: [-10, -18],to: [-10, -154], label: 'NORTH LINE → FULTON' }
];

// Walkable B2 Brick-Arched Lower Manhattan Sewer Network (Y = -10.0m, drawn in amber on G-Map AND built in 3D!)
const SEWER_LINKS = [
  { from: [-8, -14],  to: [-8, 31],   label: 'BROAD ST NORTH TRUNK (NYSE / B1)' },
  { from: [-8, 31],   to: [-8, 56],   label: 'BROAD ST MID TRUNK' },
  { from: [-8, 56],   to: [-8, 252],  label: 'BROAD ST SOUTH TRUNK → HARBOR' },
  { from: [-8, 56],   to: [-39, 56],  label: 'CAFÉ BELLINI CELLAR SPUR' },
  { from: [-8, -14],  to: [14, -14],  label: 'NYSE 11 WALL SUB-CELLAR SPUR' },
  { from: [-8, 31],   to: [40, 31],   label: 'WALL ST WEST CROSS-TRUNK' },
  { from: [40, 31],   to: [40, 56],   label: 'QUANTINVESTS HQ FIBER SPUR' },
  { from: [40, 31],   to: [94, 31],   label: 'WALL ST EAST CROSS-TRUNK' },
  { from: [94, 31],   to: [94, -118], label: 'LIBERTY / FED RESERVE CULVERT' },
  { from: [-8, 252],  to: [-35, 252], label: 'BATTERY PARK HARBOR OUTFALL SPUR' }
];

// 9 Cross-District B2 Sewer Access Points ([E] Manholes, Grates, Cellar Trapdoor & Sub-Basements!)
const SEWER_ACCESS = [
  {
    id: 'manhole_broad_wall', cat: 'manhole', short: 'BROAD & WALL',
    name: 'Broad & Wall ConEd Manhole',
    above: { x: -12.0, y: 0.20, z: 28.0, yaw: 0.0 },
    below: { x: -11.2, y: -10.0, z: 31.0, yaw: -Math.PI / 2 },
    downLabel: 'PRY OPEN CONED MANHOLE → DESCEND TO B2 SEWER ROTUNDA',
    upLabel: 'CLIMB IRON LADDER → SURFACE AT BROAD & WALL ST'
  },
  {
    id: 'manhole_roadwork', cat: 'manhole', short: 'CONED WORK',
    name: 'Broad St ConEd Roadwork Manhole',
    above: { x: -14.8, y: 0.20, z: 65.5, yaw: 0.0 },
    below: { x: -10.0, y: -10.0, z: 65.5, yaw: -Math.PI / 2 },
    downLabel: 'DROP INTO CONED ROADWORK MANHOLE → B2 BROAD ST SEWER',
    upLabel: 'CLIMB IRON LADDER → SURFACE AT BROAD ST ROADWORK ZONE'
  },
  {
    id: 'manhole_wall_hq', cat: 'manhole', short: 'WALL ST MH',
    name: 'Wall St East ConEd Manhole',
    above: { x: 28.0, y: 0.20, z: 30.0, yaw: Math.PI },
    below: { x: 28.0, y: -10.0, z: 28.8, yaw: Math.PI },
    downLabel: 'DROP INTO WALL ST CONED MANHOLE → B2 WALL ST CROSS-TRUNK',
    upLabel: 'CLIMB IRON LADDER → SURFACE ON WALL ST (QUANTINVESTS HQ)'
  },
  {
    id: 'cellar_bellini', cat: 'cellar', short: 'BELLINI CELLAR',
    name: 'Café Bellini Mobster Cellar Hatch',
    above: { x: -41.4, y: 0.40, z: 52.2, yaw: -Math.PI / 2 },
    below: { x: -41.8, y: -10.0, z: 56.0, yaw: -Math.PI / 2 },
    downLabel: 'OPEN DON SAL\'S SECRET CELLAR TRAPDOOR → B2 BELLINI SEWER',
    upLabel: 'CLIMB CELLAR LADDER → CAFÉ BELLINI BACK-ROOM POKER LOUNGE'
  },
  {
    id: 'bypass_subway', cat: 'subway', short: 'B1 BYPASS',
    name: 'B1 Subway Maintenance Bypass Hatch',
    above: { x: -25.5, y: -5.80, z: -3.0, yaw: -Math.PI / 2 },
    below: { x: -8.0, y: -10.0, z: -17.4, yaw: Math.PI },
    downLabel: 'OPEN B1 SUBWAY MAINTENANCE HATCH → B2 STEALTH SEWER BYPASS',
    upLabel: 'CLIMB MAINTENANCE SHAFT → B1 WALL ST SUBWAY STATION'
  },
  {
    id: 'outfall_harbor', cat: 'port', short: 'HARBOR OUTFALL',
    name: 'Battery Park Harbor Outfall Culvert',
    above: { x: -35.0, y: 0.24, z: 263.0, yaw: Math.PI },
    aboveSpawn: { x: -35.0, y: 0.24, z: 260.6, yaw: Math.PI },
    below: { x: -35.0, y: -10.0, z: 255.2, yaw: 0.0 },
    downLabel: 'SLIP THROUGH HARBOR OUTFALL GRATE → B2 SMUGGLER CULVERT',
    upLabel: 'CLIMB OUTFALL GRATE → BATTERY PARK HARBOR & NY FERRY PIER'
  },
  {
    id: 'sub_qihq', cat: 'basement', short: 'HQ FIBER VAULT',
    name: 'QuantInvests HQ Basement Fiber Vault',
    above: { x: 34.2, y: 0.50, z: 51.5, yaw: 0.0 },
    below: { x: 40.0, y: -10.0, z: 59.2, yaw: 0.0 },
    downLabel: 'OPEN HQ FLOOR FIBER HATCH → B2 QUANTINVESTS FIBER VAULT',
    upLabel: 'CLIMB FIBER SHAFT → QUANTINVESTS.COM HQ MAIN FLOOR'
  },
  {
    id: 'sub_nyse', cat: 'basement', short: 'NYSE SUB-CELLAR',
    name: 'NYSE / 11 Wall Vault Sub-Cellar',
    above: { x: 18.6, y: 1.20, z: 10.6, yaw: 0.0 },
    below: { x: 17.4, y: -10.0, z: -14.0, yaw: Math.PI / 2 },
    downLabel: 'OPEN 11 WALL UTILITY GRATE → B2 NYSE VAULT SUB-CELLAR',
    upLabel: 'CLIMB UTILITY SHAFT → 11 WALL ST LOBBY ALCOVE'
  },
  {
    id: 'sub_fed', cat: 'basement', short: 'FED CULVERT',
    name: 'Federal Reserve Bullion Vault Drainage Culvert',
    above: { x: 94.0, y: 0.22, z: -119.5, yaw: Math.PI },
    below: { x: 94.0, y: -10.0, z: -121.4, yaw: Math.PI },
    downLabel: 'OPEN VAULT FLOOR DRAINAGE GRATE → B2 FED RESERVE CULVERT',
    upLabel: 'INFILTRATE DRAINAGE GRATE → FEDERAL RESERVE SOVEREIGN GOLD VAULT'
  }
];

const MONUMENTS = [
  {
    id: 'nyse', name: 'NYSE (18 Broad & 11 Wall)', short: 'NYSE',
    tier: 'TIER 3', tierColor: '#ff5240', x: -2, z: -6,
    spawnOffset: [-9, 52], orbitDist: 102, orbitY: 30,
    radius: 46, rad: 2, safe: false,
    puzzleSummary: 'Fuse (B1) → Green Office (2F) → Blue Vault (1F) → Red Roof Hack (16F)',
    desc: 'Flagship multi-level monument with B1 Subway Breaker + Recycler, 2F Green Card Office, 1F Blue Card Gold Vault, Powered Elevator, and 16F Roof Hackable Crate.'
  },
  {
    id: 'fed', name: 'Federal Reserve Vault', short: 'FED VAULT',
    tier: 'TIER 3', tierColor: '#ff3b30', x: 94, z: -120,
    spawnOffset: [0, 34], orbitDist: 75, orbitY: 20,
    radius: 40, rad: 3, safe: false,
    puzzleSummary: 'Requires RED KEYCARD from NYSE Vault',
    desc: 'Heavily irradiated bullion fortress. Swipe your Red Keycard at the south vault hatch for elite scrap & tech trash.'
  },
  {
    id: 'wtc', name: 'One WTC Spire', short: 'WTC SPIRE',
    tier: 'TIER 3', tierColor: '#ff3b30', x: -172, z: -140,
    spawnOffset: [42, 30], orbitDist: 145, orbitY: 75,
    radius: 46, rad: 3, safe: false,
    puzzleSummary: 'Requires RED KEYCARD for Plaza Bunker Crate',
    desc: 'Chamfered monolith dominating the northwest skyline. High radiation zone with a Red-card plaza cache.'
  },
  {
    id: 'fulton', name: 'Fulton Transit Hub', short: 'FULTON HUB',
    tier: 'TIER 2', tierColor: '#f0ad4e', x: -20, z: -182,
    spawnOffset: [10, 26], orbitDist: 62, orbitY: 14,
    radius: 32, rad: 1, safe: false,
    puzzleSummary: 'Linked to NYSE via B1 North Subway Tunnel • Spare Fuse & Blue Card',
    desc: 'Glass oculus transit hub physically connected to NYSE underground. Holds a spare Fuse and Blue Keycard crate.'
  },
  {
    id: 'trinity', name: 'Trinity Church Outpost', short: 'TRINITY',
    tier: 'SAFE ZONE', tierColor: '#4cd964', x: -116, z: 26,
    spawnOffset: [26, -2], orbitDist: 68, orbitY: 20,
    radius: 38, rad: 0, safe: true,
    puzzleSummary: 'Safe Zone Recycler + Heal Station + West Subway Exit',
    desc: 'Protected Gothic church outpost west down Wall St. Recycle Tech Trash into Scrap safely and heal radiation.'
  },
  {
    id: 'zuccotti', name: 'Zuccotti Bandit Camp', short: 'ZUCCOTTI',
    tier: 'SAFE ZONE', tierColor: '#4cd964', x: -115, z: -72,
    spawnOffset: [32, 4], orbitDist: 55, orbitY: 12,
    radius: 30, rad: 0, safe: true,
    puzzleSummary: 'Safe Zone Campfire + Starter Supply Cache',
    desc: 'Improvised trader camp off Broadway. Safe refuge with warm campfire healing.'
  },
  {
    id: 'bull', name: 'Charging Bull Plaza', short: 'BULL PLAZA',
    tier: 'TIER 1', tierColor: '#5bc0de', x: -46, z: 138,
    spawnOffset: [20, 4], orbitDist: 44, orbitY: 8,
    radius: 26, rad: 0, safe: false,
    puzzleSummary: 'Starter Fuse + Green Keycard Spawn (No Rad)',
    desc: 'Bowling Green junction where beginners grab an Electric Fuse and Green Keycard before raiding Wall Street.'
  },
  {
    id: 'battery', name: 'Battery Park Harbor', short: 'HARBOR',
    tier: 'TIER 1', tierColor: '#5bc0de', x: -35, z: 272,
    spawnOffset: [0, -30], orbitDist: 75, orbitY: 14,
    radius: 40, rad: 0, safe: false,
    puzzleSummary: 'Starter Fuse + Shipping Container Crates',
    desc: 'Southern waterfront pier overlooking NY Harbor. Safe starter loot & spare fuse spawn.'
  },
  {
    id: 'bridge', name: 'Brooklyn Bridge Crossing', short: 'BK BRIDGE',
    tier: 'TIER 2', tierColor: '#f0ad4e', x: 265, z: -142,
    spawnOffset: [-32, -14], orbitDist: 115, orbitY: 28,
    radius: 38, rad: 1, safe: false,
    puzzleSummary: 'East River Suspension Span • Barricaded Choke Point & Military Crates',
    desc: 'Iconic Gothic twin-tower suspension bridge connecting Lower Manhattan to Brooklyn across the East River.'
  },
  {
    id: 'qihq', name: 'QuantInvests.com HQ (Wall & Broad)', short: 'QUANTINVESTS',
    tier: 'SAFE ZONE', tierColor: '#00f2fe', x: 40, z: 55,
    spawnOffset: [0, -18], orbitDist: 78, orbitY: 22,
    radius: 24, rad: 0, safe: true,
    puzzleSummary: 'Build Offices, Workstations, Servers & AI Core + Execute M&A [B]',
    desc: 'Your brick-and-mortar QuantInvests.com Hedge Fund HQ across from NYSE. Evolve from a 2-story seed loft into a futuristic autonomous AI Spire: "Where The Quant Invests For You".'
  },
  {
    id: 'cafe', name: 'Café Bellini (Mobster Espresso Lounge)', short: 'CAFÉ BELLINI',
    tier: 'SYNDICATE', tierColor: '#e63946', x: -34, z: 56,
    spawnOffset: [16, 0], orbitDist: 54, orbitY: 10,
    radius: 22, rad: 0, safe: true,
    puzzleSummary: 'Double Espresso Buff + Don Sal Bellini Story Quest & Back-Room Intel [E]',
    desc: 'Old-school red-brick Wall Street mobster café on the SW corner of Broad & Wall. Sip espresso for HP/stamina, talk to Vinny on the curb, and meet Don Sal Bellini in the back-room poker lounge.'
  },
  {
    id: 'apartment', name: '40 Broad St — Trader\'s Loft (Apt 4B)', short: 'APT 4B LOFT',
    tier: 'HOME BASE', tierColor: '#f5c841', x: 14, z: 86,
    spawnOffset: [-12, 0], orbitDist: 54, orbitY: 16,
    radius: 16, rad: 0, safe: true,
    puzzleSummary: 'Panoramic Loft Overlooking QuantInvests HQ, Fed Reserve, NYSE & Café Bellini',
    desc: 'Your 4th-floor Wall Street starter loft (40 Broad St, Apt 4B). Survey your future empire out the panoramic corner windows, then ride the elevator down to Broad Street.'
  },
  {
    id: 'nypd', name: 'NYPD 1st Precinct Station House', short: 'NYPD 1ST',
    tier: 'SAFE ZONE', tierColor: '#38bdf8', x: -34, z: 88,
    spawnOffset: [16, 0], orbitDist: 56, orbitY: 12,
    radius: 22, rad: 0, safe: true,
    puzzleSummary: 'Safe Zone Precinct Lobby + Drivable NYPD Interceptor Cruiser Out Front [E]',
    desc: 'Historic Beaux-Arts NYPD 1st Precinct on Broad Street directly across from Apt 4B & south of Café Bellini. Enter the precinct lobby or hop into the drivable NYPD Cruiser out front!'
  },
  {
    id: 'fdny', name: 'FDNY Engine 10 / Ladder 10 Firehouse', short: 'FDNY TEN',
    tier: 'SAFE ZONE', tierColor: '#ff4d5a', x: 71, z: 55,
    spawnOffset: [0, -18], orbitDist: 58, orbitY: 12,
    radius: 22, rad: 0, safe: true,
    puzzleSummary: 'Open Apparatus Bay, Brass Fire Pole + Drivable FDNY Ladder Truck Out Front [E]',
    desc: 'Iconic red-brick Wall Street firehouse directly East of QuantInvests.com HQ. Walk into the twin open apparatus bays, inspect the brass fire pole, or drive the FDNY Ladder Truck!'
  },
  {
    id: 'coned', name: 'ConEd Manhattan Powergrid Substation', short: 'CONED GRID',
    tier: 'POWERGRID', tierColor: '#00f2fe', x: 78, z: 4,
    spawnOffset: [-4, 15], orbitDist: 56, orbitY: 12,
    radius: 20, rad: 0, safe: false,
    puzzleSummary: 'Slot 2 Heavy Fuses (ConEd + B2 Sewer) → Unlock High-Voltage Powergrid Loot Rooms!',
    desc: '2026 Rust Island Powergrid Substation across Wall Street from QuantInvests HQ. Insert Heavy Fuses into the High-Voltage Breaker Console to unlock Elite Powergrid Loot Rooms here & at Fulton Oculus!'
  },
  {
    id: 'centralpark', name: 'Central Park (The Mall & Bethesda)', short: 'CENTRAL PARK',
    tier: 'SAFE ZONE', tierColor: '#4ade80', x: -36, z: -495,
    spawnOffset: [0, 32], orbitDist: 130, orbitY: 36,
    radius: 145, rad: 0, safe: true,
    puzzleSummary: 'Safe-Zone Sanctuary • Gapstow Bridge, Elm Mall, Bethesda Fountain, Bow Bridge & Bonus GPU!',
    desc: 'Manhattan\'s iconic green sanctuary just north of 59th St (Central Park South). Stroll beneath towering American Elms along The Mall, cross stone-arched Gapstow Bridge & white cast-iron Bow Bridge, and visit Bethesda Fountain.'
  }
];

// Live NYC Traffic Signal Definitions (aligned cleanly to exact curb corners, rendered in js/main.js!)
const TRAFFIC_SIGNALS = [
  // Broad & Wall St 4-way hero intersection (curbs: X=-17/+1, Z=21/39)
  { x: -18.2, z: 20.2, armDx:  4.6, armDz:  0.0, axis: 'ns' },
  { x:   2.2, z: 20.2, armDx:  0.0, armDz:  4.4, axis: 'ew' },
  { x: -18.2, z: 40.2, armDx:  0.0, armDz: -4.4, axis: 'ew' },
  { x:   2.2, z: 40.2, armDx: -4.6, armDz:  0.0, axis: 'ns' },
  // Wall St & Broadway (Trinity T-junction curbs: X=-66, Z=21/39)
  { x: -64.8, z: 20.2, armDx:  0.0, armDz:  4.4, axis: 'ew' },
  { x: -64.8, z: 40.2, armDx: -4.6, armDz:  0.0, axis: 'ns' },
  // Wall St & QuantInvests HQ Crossing
  { x:  33.0, z: 40.2, armDx:  0.0, armDz: -4.2, axis: 'ew' },
  { x:  49.0, z: 20.2, armDx:  0.0, armDz:  4.2, axis: 'ew' }
];

const SPOTS = {
  apartment:   { x: 14.2, y: 14.0, z: 84.5, yaw: -0.34,   pitch: -0.04, orbit: [14, 16, 86, 0.72, 0.28, 48],  label: 'My Apartment (40 Broad 4B)', mode: 'fps' },
  qiHQ:        { x: 40,   y: 0.5,  z: 46,   yaw: Math.PI, pitch: 0.02, orbit: [40, 22, 55, 0.72, 0.30, 82],  label: 'QuantInvests.com HQ Interior', mode: 'fps' },
  qiHQ2F:      { x: 40,   y: 4.65, z: 45.1, yaw: Math.PI, pitch: -0.22,orbit: [40, 12, 55, 0.52, 0.42, 34],  label: 'QuantInvests HQ — 2F Glass Catwalk', mode: 'fps' },
  qiHQ3F:      { x: 37.6, y: 9.0,  z: 46.2, yaw: Math.PI - 0.14, pitch: -0.04, orbit: [40, 14, 55, 0.55, 0.42, 30],  label: 'QuantInvests HQ — 3F Engineering Floor', mode: 'fps' },
  qiHQ4F:      { x: 37.8, y: 14.0, z: 46.2, yaw: Math.PI - 0.10, pitch: -0.03, orbit: [40, 19, 55, 0.55, 0.42, 32],  label: 'QuantInvests HQ — 4F QIIQ Mining Floor', mode: 'fps' },
  hwLab:       { x: 46.2, y: 0.5,  z: 49.6, yaw: 0.0,     pitch: -0.22,orbit: [46.2, 2.2, 47.0, 0.5, 0.48, 8], label: 'HQ Personal AI Hardware Workbench', mode: 'fps' },
  pipelineWall:{ x: 40,   y: 0.5,  z: 57.8, yaw: Math.PI, pitch: 0.04, orbit: [40, 6, 62, 0.25, 0.22, 24],   label: 'QuantInvests Pipeline Wall Screen', mode: 'fps' },
  cafe:        { x: -19.2,y: 0.24, z: 56.0, yaw: Math.PI/2,pitch: 0.04, orbit: [-34, 9, 56, 1.15, 0.32, 46],  label: 'Café Bellini (Mobster Lounge)', mode: 'fps' },
  police:      { x: -19.0,y: 0.24, z: 88.0, yaw: Math.PI/2,pitch: 0.04, orbit: [-34, 10, 88, 1.12, 0.32, 48], label: 'NYPD 1st Precinct (Broad St)', mode: 'fps' },
  firehouse:   { x: 71.0, y: 0.24, z: 36.5, yaw: Math.PI,  pitch: 0.05, orbit: [71, 10, 55, 0.45, 0.32, 52],  label: 'FDNY Engine 10 / Ladder 10 (Wall St)', mode: 'fps' },
  street:      { x: -11,  y: 0.0,  z: 46,   yaw: 0.05,    pitch: 0.18, orbit: [-2, 30, -6, 0.68, 0.30, 102], label: 'Broad & Wall Exterior', mode: 'orbit' },
  trading:     { x: -11,  y: 1.2,  z: 8.5,  yaw: 0.0,     pitch: 0.06, orbit: [-11, 6, -6, 0.45, 0.52, 48],  label: 'NYSE Trading Floor (1F)', mode: 'fps' },
  lobby:       { x: 10.5, y: 1.2,  z: 9.2,  yaw: -0.35,   pitch: 0.02, orbit: [13, 5, 0, 0.6, 0.55, 36],     label: '11 Wall Lobby & Elevator', mode: 'fps' },
  mezzanine:   { x: -11.5,y: 7.2,  z: -18.5,yaw: Math.PI, pitch: -0.06,orbit: [-14, 10, -18, 0.8, 0.45, 32], label: '2F Bell & Green Card Office', mode: 'fps' },
  vault:       { x: 13.5, y: 1.2,  z: -5.5, yaw: 0.0,     pitch: 0.02, orbit: [13, 5, -14, 0.5, 0.55, 32],   label: '1F Gold Vault Door (Blue Card)', mode: 'fps' },
  roof:        { x: 10.0, y: 62.5, z: 8.0,  yaw: -1.1,    pitch: -0.08, orbit: [14, 65, 6, 0.6, 0.35, 38],    label: '16F Roof Hack Crate & Minicopter', mode: 'fps' },
  subwayStreet:{ x: 29.5, y: 0.24, z: 22.8, yaw: 0.0,     pitch: -0.08, orbit: [29.5, 5, 14, 0.45, 0.38, 34], label: 'Wall St MTA Subway Entrance', mode: 'fps' },
  subway:      { x: -8.0, y: -5.8, z: -9.5, yaw: 2.85,    pitch: -0.02, orbit: [-4, -3, -6, 0.7, 0.42, 48],   label: 'B1 Subway & Fuse Breaker', mode: 'fps' },
  tunnelWest:  { x: -34,  y: -5.8, z: 0.0,  yaw: Math.PI/2, pitch: 0.0,orbit: [-55, -2, 0, 0.4, 0.5, 50],    label: 'B1 West Subway Tunnel → Trinity', mode: 'fps' },
  tunnelNorth: { x: -10,  y: -5.8, z: -26,  yaw: 0.0,     pitch: 0.0,  orbit: [-10, -2, -55, 0.6, 0.5, 55],  label: 'B1 North Subway Tunnel → Fulton', mode: 'fps' },
  sewerHub:    { x: -8.0, y: -10.0,z: 31.0, yaw: Math.PI, pitch: -0.02,orbit: [-8, -8, 31, 0.65, 0.42, 42],   label: 'B2 Sewer Central Junction (Broad & Wall)', mode: 'fps' },
  sewerHarbor: { x: -35.0,y: -10.0,z: 252.0,yaw: 0.0,     pitch: -0.02,orbit: [-35, -8, 252, 0.65, 0.42, 42], label: 'B2 Harbor Outfall Smuggler Culvert', mode: 'fps' },
  harbor:      { x: -35.0,y: 1.2,  z: 318.0,yaw: Math.PI, pitch: -0.06, orbit: [-42, 14, 305, 0.88, 0.34, 86], label: 'Battery Park Pier, RHIB Boat & Cargo Ship', mode: 'fps' },
  heliport:    { x: -16.5,y: 0.28, z: 258.0,yaw: -Math.PI/2,pitch: 0.02,orbit: [-10, 12, 260, 0.65, 0.34, 46], label: 'Battery Park Helipad & Minicopter', mode: 'fps' },
  fedVault:    { x: 94,   y: 0.0,  z: -97,  yaw: 0.0,     pitch: 0.06, orbit: [94, 10, -118, -0.32, 0.44, 34], label: 'Federal Reserve Bullion Vault', mode: 'fps' },
  fultonInt:   { x: -20,  y: 0.2,  z: -172.5,yaw: 0.0,    pitch: 0.14, orbit: [-20, 12, -182, 0.5, 0.36, 48], label: 'Fulton Transit Oculus Concourse', mode: 'fps' },
  fedHall:     { x: 48,   y: 0.0,  z: 24,   yaw: 0.0,     pitch: 0.14, orbit: [48, 14, 2, 0.5, 0.3, 56],     label: 'Federal Hall National Memorial', mode: 'fps' },
  substation:  { x: 78.0, y: 0.24, z: 18.2, yaw: 0.0,     pitch: 0.04, orbit: [78, 12, 4, 0.55, 0.34, 52],   label: 'ConEd Powergrid Substation (Heavy Fuses)', mode: 'fps' },
  bridge:      { x: 202,  y: 16.02,z: -143, yaw: -1.57,   pitch: 0.04, orbit: [240, 32, -146, 0.7, 0.35, 130],label: 'Brooklyn Bridge Deck', mode: 'fps' },
  dumbo:       { x: 458,  y: 0.16, z: -165, yaw: 1.57,    pitch: 0.06, orbit: [432, 26, -185, -0.85, 0.36, 98],label: 'Brooklyn DUMBO Waterfront Plaza', mode: 'fps' },
  dumboLoft:     { x: 480.5,y: 0.24, z: -195, yaw: -1.57,   pitch: 0.02, orbit: [492, 10, -195, -0.80, 0.42, 46],label: 'DUMBO Empire Stores Loft & Café', mode: 'fps' },
  dumboHeli:     { x: 483.5,y: 22.4, z: -193, yaw: -1.57,   pitch: -0.04,orbit: [492, 28, -195, -0.78, 0.36, 44],label: 'DUMBO Empire Roof Helipad (Mini)', mode: 'fps' },
  centralPark:   { x: -36.0,y: 0.28, z: -468, yaw: 0.0,     pitch: 0.03, orbit: [-36, 36, -505, 0.52, 0.32, 118],label: 'Central Park — The Mall & Bethesda', mode: 'fps' },
  bethesda:      { x: -44.0,y: 0.42, z: -539.5,yaw: -2.62,  pitch: 0.05, orbit: [-36, 4.2, -520, -0.58, 0.24, 34],label: 'Bethesda Terrace, 5-Bay Arcade & Bronze Angel', mode: 'fps', preset: 'sunset', weather: 'clear' },
  gapstowBridge: { x:  36.0,y: 0.28, z: -446, yaw: Math.PI, pitch: 0.06, orbit: [36, 22, -418, -0.58, 0.32, 68], label: 'Central Park — Gapstow Bridge & Pond', mode: 'fps' },
  belvedere:     { x: -134.0,y: 0.28,z: -402, yaw: 1.57,    pitch: 0.14, orbit: [-154, 14, -402, 0.65, 0.34, 48], label: 'Central Park — Belvedere Castle (Vista Rock)', mode: 'fps', preset: 'sunset', weather: 'clear' },
  boathouse:     { x:  64.0,y: 0.58, z: -555, yaw: 0.0,     pitch: -0.05,orbit: [64, 14, -562, 0.55, 0.36, 48], label: 'Central Park — Loeb Boathouse & Rowboat', mode: 'fps' },
  bullNoir:      { x: -46.8,y: 0.24, z: 130.6,yaw: Math.PI, pitch: -0.02,orbit: [-46, 2.2, 138, 0.52, 0.22, 14], label: 'Charging Bull Plaza (Rainy Wall St Noir)', mode: 'fps', preset: 'night', weather: 'rain' }
};

const getGridCoord = (x, z) => {
  const col = Math.max(0, Math.min(7, Math.floor((x + WORLD_HALF) / GRID_SIZE)));
  const row = Math.max(0, Math.min(7, Math.floor((z + WORLD_HALF) / GRID_SIZE)));
  return String.fromCharCode(65 + col) + (row + 1);
};
function pointInPoly(x, z, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
    if (((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / (zj - zi + 1e-9) + xi)) inside = !inside;
  }
  return inside;
}
function distPointToSeg(px, pz, x1, z1, x2, z2) {
  const dx = x2 - x1, dz = z2 - z1, lenSq = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / lenSq));
  return Math.hypot(px - (x1 + t * dx), pz - (z1 + t * dz));
}

// =========================================================================
// 5. BUILD NYSE COMPLEX + FULL MONUMENT PUZZLE + SUBWAY TUNNELS
// =========================================================================
function buildNYSEComplex() {
  const marble = [1.0, 0.99, 0.96], warmStone = [0.90, 0.86, 0.79], darkMarble = [0.76, 0.72, 0.66];

  // --- A. PORTICO, TRADING FLOOR & 11 WALL LOBBY SLABS ---
  addBox(baseWorld, 'marble', -11.5, 0.6, 14.3, 31, 1.2, 6.6, warmStone, { uvTile: 8 });
  floorZones.push({ minX: -27, maxX: 4, minZ: 10.5, maxZ: 17.6, y0: 1.2, y1: 1.2, axis: null });
  addStairs(baseWorld, 'marble', -22, 0, 21.5, 17.5, 0.0, 1.2, 6, [0.89, 0.87, 0.81]);

  addBox(baseWorld, 'floorTile', -12, 0.6, -6.4, 32, 1.2, 35.2, [1,1,1], { uvTile: 6, bottomFace: true });
  floorZones.push({ minX: -27.5, maxX: 4.5, minZ: -23.5, maxZ: 11.2, y0: 1.2, y1: 1.2, axis: null });

  // 11 Wall Lobby + Vault Floor (with stairwell cutout on east X: 17.5..22.2, Z: -8.5..6.0)
  addBox(baseWorld, 'floorTile', 10.8, 0.6, -5.0, 13.6, 1.2, 38.0, [0.95,0.94,0.90], { uvTile: 5, bottomFace: true });
  addBox(baseWorld, 'floorTile', 20.8, 0.6, 10.0, 6.4, 1.2, 8.0, [0.95,0.94,0.90], { uvTile: 5, bottomFace: true });
  addBox(baseWorld, 'floorTile', 20.8, 0.6, -16.2, 6.4, 1.2, 15.6, [0.95,0.94,0.90], { uvTile: 5, bottomFace: true });
  floorZones.push({ minX: 4, maxX: 17.5, minZ: -23.5, maxZ: 14.0, y0: 1.2, y1: 1.2, axis: null });
  floorZones.push({ minX: 17.5, maxX: 23.5, minZ: 6.0, maxZ: 14.0, y0: 1.2, y1: 1.2, axis: null });
  floorZones.push({ minX: 17.5, maxX: 23.5, minZ: -23.5, maxZ: -8.5, y0: 1.2, y1: 1.2, axis: null });
  addStairs(baseWorld, 'marble', 10.5, 17.0, 17.6, 13.8, 0.0, 1.2, 5, warmStone);

  // --- B. LOWER WALLS (Y = 0..13m) & 6 CORINTHIAN COLUMNS ---
  addBox(baseWorld, 'marble', -27.5, 6.8, -6.4, 1.4, 12.6, 35.4, marble, { collide: true, uvTile: 10 });
  addBox(baseWorld, 'marble', -12.0, 6.8, -23.5, 32.0, 12.6, 1.4, marble, { collide: true, uvTile: 10 });
  addBox(baseWorld, 'marble', -22.2, 6.8, 11.2, 11.4, 12.6, 1.4, marble, { collide: true, uvTile: 10 });
  addBox(baseWorld, 'marble', -0.7,  6.8, 11.2, 9.6,  12.6, 1.4, marble, { collide: true, uvTile: 10 });
  addBox(exteriorShell, 'porticoGlass', -11.0, 13.5, 11.2, 11.2, 15.0, 0.8, [1,1,1], { uvStretch: true });
  addBox(baseWorld, 'marble', -11.0, 6.4, 11.2, 11.4, 0.9, 1.8, warmStone);
  addBox(baseWorld, 'towerWin', -25.4, 6.8, 14.5, 4.6, 12.6, 5.2, marble, { collide: true, uvTile: 10 });
  addBox(baseWorld, 'towerWin',  2.0,  6.8, 14.5, 4.2, 12.6, 5.2, marble, { collide: true, uvTile: 10 });

  for (let i=0;i<6;i++) {
    const colX = -20.5 + i * 3.8, colZ = 15.6;
    addBox(baseWorld, 'marble', colX, 3.0, colZ, 1.6, 3.6, 1.6, darkMarble, { collide: true });
    addCylinder(baseWorld, 'marble', colX, 9.0, colZ, 0.68, 0.76, 8.4, 12, marble);
    addCylinder(exteriorShell, 'marble', colX, 16.6, colZ, 0.64, 0.68, 7.2, 12, marble);
    addBox(exteriorShell, 'marble', colX, 20.6, colZ, 1.9, 0.9, 1.9, [0.86,0.79,0.67]);
    addBox(exteriorShell, 'marble', colX, 21.3, colZ, 2.2, 0.5, 2.2, [0.92,0.86,0.75]);
  }

  // Dividing wall Trading Floor <-> 11 Wall Lobby (Open Archway Z: -4..+6)
  addBox(baseWorld, 'marble', 4.0, 6.8, -14.0, 1.2, 12.6, 20.0, warmStone, { collide: true, uvTile: 8 });
  addBox(baseWorld, 'marble', 4.0, 6.8, 10.0,  1.2, 12.6, 8.0,  warmStone, { collide: true, uvTile: 8 });
  addBox(baseWorld, 'marble', 4.0, 10.6, 1.0,  1.2, 5.0,  10.2, warmStone);

  // 11 Wall St Lobby Exterior Walls
  addBox(baseWorld, 'towerWin', 23.5, 6.8, -5.0, 1.4, 12.6, 38.0, marble, { collide: true, uvTile: 12 });
  addBox(baseWorld, 'marble',   13.8, 6.8, -23.5, 20.0, 12.6, 1.4, marble, { collide: true, uvTile: 10 });
  addBox(baseWorld, 'towerWin', 7.2,  6.8, 13.6, 6.6, 12.6, 1.4, marble, { collide: true, uvTile: 10 });
  addBox(baseWorld, 'towerWin', 20.2, 6.8, 13.6, 6.8, 12.6, 1.4, marble, { collide: true, uvTile: 10 });
  addBox(baseWorld, 'marble',   13.8, 9.8, 13.6, 6.8, 6.6,  1.4, marble);

  // Powered 11 Wall St Art-Deco Brass Service Elevator Portal (Lobby X=6.2, Z=10.8 -> 16F Roof Terrace Y=62.5!)
  {
    const decoBrass = [0.84, 0.68, 0.28], decoObs = [0.12, 0.14, 0.17];
    addBox(baseWorld, 'solid', 6.2, 3.8, 11.4, 3.6, 5.2, 1.8, decoObs, { collide: true });
    addBox(baseWorld, 'solid', 5.15, 3.2, 10.45, 0.96, 3.8, 0.14, [0.54, 0.44, 0.22]); // Left bronze elevator door
    addBox(baseWorld, 'solid', 7.25, 3.2, 10.45, 0.96, 3.8, 0.14, [0.54, 0.44, 0.22]); // Right bronze elevator door
    addBox(baseWorld, 'solid', 6.2,  5.35, 10.42, 2.7, 0.42, 0.22, decoBrass);          // Art-Deco brass lintel
    addBox(baseWorld, 'solid', 4.65, 3.4,  10.42, 0.36, 4.3, 0.22, decoBrass);          // Left brass pilaster
    addBox(baseWorld, 'solid', 7.75, 3.4,  10.42, 0.36, 4.3, 0.22, decoBrass);          // Right brass pilaster
    addBox(baseWorld, 'solid', 6.2,  5.72, 10.40, 1.15, 0.28, 0.10, [1.0, 0.82, 0.32], { emissive: 0.92 }); // Floor dial arc
  }

  // --- C. BLUE KEYCARD GOLD VAULT PARTITION (1F, Z = -11.0) ---
  addBox(baseWorld, 'marble', 7.8,  4.8, -11.0, 7.6, 7.2, 1.0, [0.40, 0.43, 0.46], { collide: true });
  addBox(baseWorld, 'marble', 19.5, 4.8, -11.0, 8.0, 7.2, 1.0, [0.40, 0.43, 0.46], { collide: true });
  addBox(baseWorld, 'solid',  13.5, 7.0, -11.0, 4.2, 2.8, 1.1, [0.28, 0.30, 0.33]);
  // Sculpted Brushed-Steel Blue Keycard Swipe Terminal (1F Vault — aligned w/ main.js LED at 10.6, 3.15, -10.25)
  {
    const rx = 10.6, ry = 3.0, rz = -10.42;
    addBox(baseWorld, 'solid', rx, ry, rz, 0.56, 0.86, 0.14, [0.16, 0.20, 0.26]); // Steel wall backplate
    addBox(baseWorld, 'solid', rx, ry, rz + 0.08, 0.48, 0.78, 0.08, [0.22, 0.28, 0.36]); // Main housing
    addBox(baseWorld, 'solid', rx, ry + 0.34, rz + 0.125, 0.48, 0.07, 0.04, [0.16, 0.58, 0.96], { emissive: 0.72 }); // Blue security header
    addBox(baseWorld, 'solid', rx + 0.14, ry - 0.04, rz + 0.13, 0.06, 0.38, 0.05, [0.05, 0.07, 0.10]); // Magnetic card swipe channel
    addBox(baseWorld, 'solid', rx - 0.07, ry - 0.12, rz + 0.125, 0.22, 0.26, 0.03, [0.09, 0.12, 0.16]); // Keypad pad
    addCylinder(baseWorld, 'solid', rx, ry + 1.15, rz + 0.02, 0.035, 0.035, 1.5, 6, [0.36, 0.40, 0.46]); // Armored conduit riser
  }
  colliders.push({ minX: 11.4, maxX: 15.6, minZ: -11.6, maxZ: -10.4, minY: 1.0, maxY: 6.2, doorId: 'blue-vault' });

  // --- D. TRADING FLOOR, MEZZANINE & 2F GREEN KEYCARD OFFICE (DETAILED ARCHITECTURAL INTERIORS) ---
  const brass = [0.82, 0.66, 0.28], darkSteel = [0.16, 0.19, 0.23], navy = [0.09, 0.16, 0.28];

  // Ceremonial Navy & Brass Center Floor Medallion (1F Main Trading Floor)
  addBox(baseWorld, 'solid', -12.0, 1.21, 0.25, 7.4, 0.03, 14.0, navy);
  addBox(baseWorld, 'solid', -12.0, 1.22, 0.25, 6.8, 0.03, 13.4, [0.84, 0.80, 0.72]);
  addBox(baseWorld, 'solid', -12.0, 1.23, 0.25, 6.4, 0.03, 13.0, [0.11, 0.20, 0.34]);
  addCylinder(baseWorld, 'solid', -12.0, 1.24, 0.25, 2.2, 2.2, 0.03, 16, brass);
  addCylinder(baseWorld, 'solid', -12.0, 1.25, 0.25, 1.85, 1.85, 0.03, 16, navy);

  // 4 Multi-Screen NYSE Specialist Trading Pods (Mahogany Counters, Brass Footrails, Desk Monitors, Overhead Displays & Trader Stools)
  [[-19,-4],[-5,-4],[-19,4.5],[-5,4.5]].forEach(([px,pz]) => {
    // Rich mahogany octagonal pod counter + floor contact shadow + marble desktop + brass footrail
    addCylinder(baseWorld, 'solid',     px, 1.214, pz, 3.22, 3.22, 0.02, 10, [0.06, 0.07, 0.09]); // Grounded contact shadow
    addCylinder(baseWorld, 'woodPanel', px, 1.95, pz, 2.75, 2.85, 1.45, 8, [0.95, 0.90, 0.85]);
    addCylinder(baseWorld, 'marble',    px, 2.72, pz, 2.95, 2.90, 0.14, 8, [0.92, 0.89, 0.82]);
    addCylinder(baseWorld, 'solid',     px, 1.38, pz, 3.05, 3.05, 0.08, 8, brass);
    colliders.push({ minX: px-2.8, maxX: px+2.8, minZ: pz-2.8, maxZ: pz+2.8, minY: 1.2, maxY: 4.0 });

    // Central dark-steel tech column + brass collars
    addCylinder(baseWorld, 'solid', px, 4.1, pz, 0.72, 0.84, 4.4, 8, darkSteel);
    addCylinder(baseWorld, 'solid', px, 2.95, pz, 0.92, 0.92, 0.18, 8, brass);
    addCylinder(baseWorld, 'solid', px, 5.25, pz, 0.86, 0.86, 0.18, 8, brass);

    // 4 Multi-Monitor Specialist Desk Workstations (on Chrome Arms w/ Keyboards) + Sculpted 5-Spoke Trader Stools!
    for (let mi = 0; mi < 4; mi++) {
      const a = (mi * Math.PI) / 2;
      const sinA = Math.sin(a), cosA = Math.cos(a);
      const mx = px + sinA * 2.05, mz = pz + cosA * 2.05;
      addCylinder(baseWorld, 'solid', mx - sinA * 0.08, 2.96, mz - cosA * 0.08, 0.035, 0.045, 0.36, 6, darkSteel); // Monitor arm
      addBox(baseWorld, 'solid',    mx, 3.22, mz, 1.55, 0.82, 0.08, [0.10, 0.12, 0.15], { rotY: a });
      addBox(baseWorld, 'qiScreen', mx + sinA * 0.05, 3.22, mz + cosA * 0.05, 1.42, 0.68, 0.03, [1,1,1], { rotY: a, uvStretch: true, emissive: 0.76 });
      // Tactile specialist keyboard pad on counter ledge
      addBox(baseWorld, 'solid', px + sinA * 2.52, 2.81, pz + cosA * 2.52, 0.56, 0.028, 0.22, [0.12, 0.14, 0.18], { rotY: a });
      // Sculpted 5-spoke ergonomic trader swivel stool w/ brass footrest ring & curved lumbar backrest
      const sa = a + Math.PI / 4;
      const sx = px + Math.sin(sa) * 3.28, sz = pz + Math.cos(sa) * 3.28;
      addCylinder(baseWorld, 'solid', sx, 1.214, sz, 0.38, 0.38, 0.02, 8, [0.06, 0.07, 0.09]);
      addCylinder(baseWorld, 'solid', sx, 1.26,  sz, 0.28, 0.32, 0.05, 6, [0.22, 0.24, 0.26]); // 5-spoke base
      addCylinder(baseWorld, 'solid', sx, 1.58,  sz, 0.04, 0.04, 0.62, 6, [0.56, 0.60, 0.66]); // Chrome hydraulic piston
      addCylinder(baseWorld, 'solid', sx, 1.48,  sz, 0.24, 0.24, 0.03, 10, brass);             // Brass footrest ring
      addCylinder(baseWorld, 'solid', sx, 1.94,  sz, 0.28, 0.27, 0.10, 10, [0.14, 0.16, 0.20]);// Cushioned seat
      addBox(baseWorld, 'solid', sx + Math.sin(sa) * 0.24, 2.26, sz + Math.cos(sa) * 0.24, 0.42, 0.46, 0.08, [0.16, 0.18, 0.22], { rotY: sa }); // Backrest
    }

    // Elevated Illuminated Specialist Canopy with Brushed Brass Trim & 4 Overhead Market Boards
    addCylinder(baseWorld, 'solid', px, 5.95, pz, 2.65, 2.55, 0.92, 10, navy);
    addCylinder(baseWorld, 'solid', px, 6.44, pz, 2.72, 2.72, 0.10, 10, brass);
    addCylinder(baseWorld, 'solid', px, 5.48, pz, 2.62, 2.62, 0.10, 10, [0.00, 0.92, 0.76], 0.95);
    addBox(baseWorld, 'nyseBoard', px, 5.95, pz + 2.60, 2.6, 0.78, 0.10, [1,1,1], { uvStretch: true, emissive: 0.85 });
    addBox(baseWorld, 'nyseBoard', px, 5.95, pz - 2.60, 2.6, 0.78, 0.10, [1,1,1], { uvStretch: true, emissive: 0.85 });
    addBox(baseWorld, 'nyseBoard', px + 2.60, 5.95, pz, 0.10, 0.78, 2.6, [1,1,1], { uvStretch: true, emissive: 0.85 });
    addBox(baseWorld, 'nyseBoard', px - 2.60, 5.95, pz, 0.10, 0.78, 2.6, [1,1,1], { uvStretch: true, emissive: 0.85 });
  });

  // Monumental Glowing Institutional Wall Market Boards (West & East Trading Floor Walls!)
  for (const bz of [-5.2, 4.2]) {
    addBox(baseWorld, 'solid',     -26.68, 7.0, bz, 0.26, 4.4, 8.2, darkSteel);
    addBox(baseWorld, 'solid',     -26.62, 9.25, bz, 0.32, 0.16, 8.35, brass);
    addBox(baseWorld, 'nyseBoard', -26.52, 7.0, bz, 0.08, 3.9, 7.7, [1,1,1], { uvStretch: true, emissive: 0.80 });
  }
  // East Wall 2F Mezzanine Market Board (mounted cleanly above 2F floor Y = 7.20m — zero floor clipping!)
  addBox(baseWorld, 'solid',     3.26, 9.55, -11.5, 0.24, 3.70, 7.8, darkSteel);
  addBox(baseWorld, 'solid',     3.18, 11.46, -11.5, 0.30, 0.14, 7.95, brass);
  addBox(baseWorld, 'solid',     3.18, 7.64,  -11.5, 0.30, 0.14, 7.95, brass);
  addBox(baseWorld, 'nyseBoard', 3.12, 9.55, -11.5, 0.08, 3.25, 7.3, [1,1,1], { uvStretch: true, emissive: 0.80 });

  // Perimeter Floor-Broker Telephone Booths, Mahogany Baseboards & Classical Wall Pilasters (West Wall X = -25.6)
  addBox(baseWorld, 'solid', -26.42, 1.32, -4.5, 0.14, 0.24, 34.0, [0.24, 0.15, 0.10]); // West mahogany baseboard
  for (const bz of [-11.5, -5.5, 0.5, 6.5]) {
    addBox(baseWorld, 'solid',     -25.8, 1.214, bz, 1.78, 0.02, 3.62, [0.06, 0.07, 0.09]); // Contact shadow
    addBox(baseWorld, 'woodPanel', -25.8, 1.95,  bz, 1.55, 1.45, 3.4, [0.95, 0.90, 0.86], { collide: true });
    addBox(baseWorld, 'marble',    -25.8, 2.70,  bz, 1.65, 0.10, 3.5, [0.92, 0.89, 0.84]);
    addCylinder(baseWorld, 'solid', -26.14, 2.90, bz - 0.5, 0.03, 0.04, 0.34, 6, darkSteel); // Monitor stand
    addBox(baseWorld, 'solid',     -26.12, 3.16, bz - 0.5, 0.06, 0.66, 1.12, [0.10, 0.12, 0.15]);
    addBox(baseWorld, 'qiScreen',  -26.07, 3.16, bz - 0.5, 0.03, 0.58, 1.02, [1,1,1], { uvStretch: true, emissive: 0.74 });
    // Sculpted Wall St Art-Deco Emerald Banker's Lamp (stepped brass base + turned stem + rounded emerald shade)
    addCylinder(baseWorld, 'solid', -25.9, 2.78, bz + 0.95, 0.09, 0.13, 0.06, 8, brass);
    addCylinder(baseWorld, 'solid', -25.9, 2.98, bz + 0.95, 0.022, 0.028, 0.36, 6, brass);
    addEllipsoid(baseWorld, 'solid', -25.9, 3.19, bz + 0.95, 0.13, 0.09, 0.21, 0, [0.12, 0.74, 0.38], 0.82, 8, 5);
  }
  for (const pz of [-18, -9, 0, 8.5]) {
    addBox(baseWorld, 'marble', -26.65, 6.8, pz, 0.55, 11.4, 1.15, warmStone);
    addBox(baseWorld, 'solid',  -26.55, 12.2, pz, 0.72, 0.42, 1.35, brass);
  }

  // Grand Marble Staircase up to 2F Mezzanine (true sloped brushed-brass handrails & newel posts!)
  addStairs(baseWorld, 'marble', -1.2, 3.2, 5.5, -6.5, 1.2, 7.2, 16, warmStone);
  for (const hx of [-1.32, 3.22]) {
    addLimbSegment(baseWorld, 'solid', [hx, 2.22, 5.5], [hx, 8.28, -6.5], 0.055, 0.055, 8, brass); // Sloped handrail
    addLimbSegment(baseWorld, 'solid', [hx, 1.72, 5.5], [hx, 7.78, -6.5], 0.025, 0.025, 6, [0.46, 0.38, 0.26]); // Mid knee-rail
    for (let si = 0; si <= 6; si++) {
      const f = si / 6;
      const sz = 5.5 - f * 12.0, sy = 1.2 + f * 6.0;
      addCylinder(baseWorld, 'solid', hx, sy + 0.52, sz, 0.036, 0.042, 1.04, 6, brass);
    }
  }

  // 2F Mezzanine Floor, Ornate Brass Balustrade & Marble Support Columns
  addBox(baseWorld, 'floorTile', -11.8, 6.8, -18.7, 30.6, 0.8, 8.6, [0.95,0.92,0.86], { uvTile: 5, bottomFace: true });
  floorZones.push({ minX: -27, maxX: 3.5, minZ: -23, maxZ: -14.2, y0: 7.2, y1: 7.2, axis: null });
  addBox(baseWorld, 'floorTile', 1.0, 6.8, -10.3, 5.0, 0.8, 8.4, [0.95,0.92,0.86], { uvTile: 5, bottomFace: true });
  floorZones.push({ minX: -1.5, maxX: 3.5, minZ: -14.5, maxZ: -6.0, y0: 7.2, y1: 7.2, axis: null });
  for (const bx of [-22,-14,-6,0]) {
    addCylinder(baseWorld, 'marble', bx, 4.0, -14.8, 0.52, 0.58, 5.6, 10, warmStone);
    addBox(baseWorld, 'solid', bx, 6.55, -14.8, 1.35, 0.35, 1.35, brass);
  }
  // Ornate brass mezzanine railing with spaced balusters (South edge + East stairwell return!)
  addBox(baseWorld, 'solid', -14.2, 8.28, -14.4, 25.4, 0.12, 0.18, brass, { collide: true });
  addBox(baseWorld, 'solid', -14.2, 7.34, -14.4, 25.4, 0.14, 0.22, [0.36, 0.24, 0.16]);
  for (let rx = -26.2; rx <= -1.6; rx += 1.45) {
    addCylinder(baseWorld, 'solid', rx, 7.82, -14.4, 0.042, 0.042, 0.94, 6, brass);
  }
  // East stairwell return balustrade (X = -1.42, Z = -14.4 .. -6.5) enclosing landing cleanly
  addBox(baseWorld, 'solid', -1.42, 8.28, -10.45, 0.16, 0.12, 7.9, brass, { collide: true });
  addBox(baseWorld, 'solid', -1.42, 7.34, -10.45, 0.20, 0.14, 7.9, [0.36, 0.24, 0.16]);
  for (let rz = -13.2; rz <= -6.8; rz += 1.35) {
    addCylinder(baseWorld, 'solid', -1.42, 7.82, rz, 0.042, 0.042, 0.94, 6, brass);
  }

  // Step 89: Iconic Ceremonial NYSE Opening Bell Balcony Podium, Ornate Brass Arch Yoke, Gooseneck Mics & Broadcast ENG Camera!
  {
    const mahogany = [0.34, 0.19, 0.11], darkWalnut = [0.22, 0.12, 0.07], baizeDeck = [0.09, 0.14, 0.20];
    // Grounded shadow pad + recessed dark-walnut kickplate + rich paneled mahogany podium body
    addBox(baseWorld, 'solid',     -11.5, 7.212, -15.4, 4.10, 0.02, 1.88, [0.05, 0.06, 0.08]);
    addBox(baseWorld, 'solid',     -11.5, 7.29,  -15.4, 3.62, 0.16, 1.40, darkWalnut);
    addBox(baseWorld, 'woodPanel', -11.5, 7.92,  -15.4, 3.78, 1.14, 1.52, [0.76, 0.56, 0.42], { collide: true });
    // Recessed heritage navy panels & fluted brushed-brass pilasters on both North & South podium faces
    for (const faceZ of [-14.63, -16.17]) {
      addBox(baseWorld, 'solid', -11.5, 7.92, faceZ, 3.36, 0.88, 0.03, navy);
      for (const px of [-13.28, -12.35, -10.65, -9.72]) {
        addBox(baseWorld, 'solid', px, 7.92, faceZ + (faceZ > -15.4 ? 0.02 : -0.02), 0.07, 1.06, 0.04, brass);
      }
      // Ceremonial "NEW YORK STOCK EXCHANGE • THE OPENING BELL BALCONY" brass-framed plaque
      addBox(baseWorld, 'nyseBellPlaque', -11.5, 7.94, faceZ + (faceZ > -15.4 ? 0.028 : -0.028), 1.58, 0.44, 0.02, [1,1,1], { uvStretch: true, emissive: 0.18 });
    }
    // Beveled dark-granite / navy baize podium desktop with slim brushed-brass outer molding rail
    addBox(baseWorld, 'solid', -11.5, 8.53, -15.4, 3.92, 0.08, 1.66, brass);
    addBox(baseWorld, 'solid', -11.5, 8.58, -15.4, 3.74, 0.045, 1.48, baizeDeck);

    // Ornate Turned-Brass Bell Arch Yoke (live lofted cast-bronze Opening Bell swings inside via main.js!)
    for (const yx of [-12.06, -10.94]) {
      addBox(baseWorld, 'solid',      yx, 8.63, -15.4, 0.24, 0.07, 0.24, darkWalnut); // Stepped walnut plinth
      addCylinder(baseWorld, 'solid', yx, 8.69, -15.4, 0.095, 0.11, 0.06, 10, brass); // Lower turned collar
      addCylinder(baseWorld, 'solid', yx, 9.13, -15.4, 0.042, 0.052, 0.84, 10, brass); // Fluted brass upright
      addCylinder(baseWorld, 'solid', yx, 9.54, -15.4, 0.072, 0.062, 0.08, 10, brass); // Upper capital collar
    }
    // Sculpted arched brass bridge header + decorative crest finial above pivot axle (Y = 9.52)
    addBox(baseWorld, 'solid',      -11.50, 9.60, -15.4, 1.28, 0.075, 0.12, brass);
    addBox(baseWorld, 'solid',      -11.50, 9.67, -15.4, 0.84, 0.06,  0.10, [0.92, 0.76, 0.30]);
    addEllipsoid(baseWorld, 'solid', -11.50, 9.76, -15.4, 0.065, 0.085, 0.065, 0, [0.96, 0.80, 0.32], 0.15, 8, 6);

    // Iconic NYSE Ceremonial Electronic Ring Button Pedestal (Left of Bell: X=-12.38, Z=-15.22; glowing red cap in main.js)
    addBox(baseWorld, 'solid',      -12.38, 8.63, -15.22, 0.26, 0.07, 0.26, darkWalnut);
    addCylinder(baseWorld, 'solid', -12.38, 8.675, -15.22, 0.075, 0.088, 0.035, 10, brass);

    // Chamfered Rosewood Gavel Sounding Block (Right of Bell: X=-10.45, Z=-15.20; animated rosewood gavel in main.js)
    addCylinder(baseWorld, 'solid', -10.45, 8.635, -15.20, 0.145, 0.165, 0.065, 12, mahogany);
    addCylinder(baseWorld, 'solid', -10.45, 8.670, -15.20, 0.132, 0.132, 0.012, 12, brass);

    // Realistic Twin Broadcast Gooseneck Podium Microphones (weighted base + 3-segment curved gooseneck + windscreen)
    for (const [mx, lean] of [[-12.82, 0.14], [-10.08, -0.14]]) {
      addCylinder(baseWorld, 'solid', mx, 8.62, -15.16, 0.075, 0.088, 0.035, 10, [0.10, 0.12, 0.15]); // Weighted base
      addLimbSegment(baseWorld, 'solid', [mx, 8.64, -15.16], [mx + lean * 0.25, 8.84, -15.18], 0.011, 0.010, 6, [0.22, 0.24, 0.28]);
      addLimbSegment(baseWorld, 'solid', [mx + lean * 0.25, 8.84, -15.18], [mx + lean * 0.72, 9.01, -15.28], 0.009, 0.008, 6, [0.28, 0.30, 0.34]);
      addLimbSegment(baseWorld, 'solid', [mx + lean * 0.72, 9.01, -15.28], [mx + lean * 0.96, 9.04, -15.38], 0.012, 0.014, 6, brass); // Capsule collar
      addEllipsoid(baseWorld, 'solid', mx + lean * 1.04, 9.045, -15.42, 0.024, 0.024, 0.038, 0, [0.09, 0.10, 0.12], 0, 8, 5); // Foam windscreen
    }

    // Ceremonial NYSE Wall Backdrop, Wainscoting & Pleated Flag Drapery behind the Opening Bell (North Wall Z = -22.65)
    addBox(baseWorld, 'solid',     -11.5, 7.36, -22.58, 12.6, 0.32, 0.24, darkWalnut); // Baseboard
    addBox(baseWorld, 'woodPanel', -11.5, 10.0, -22.68, 12.6, 5.4, 0.26, [0.78, 0.62, 0.48]);
    addBox(baseWorld, 'solid',     -11.5, 12.74, -22.56, 12.8, 0.18, 0.30, brass); // Brass cornice
    addBox(baseWorld, 'solid',     -11.5, 10.30, -22.54, 8.05, 3.82, 0.12, darkSteel);
    addBox(baseWorld, 'solid',     -11.5, 12.24, -22.50, 8.15, 0.10, 0.16, brass);
    addBox(baseWorld, 'nyseBoard', -11.5, 10.30, -22.46, 7.6, 3.4, 0.06, [1,1,1], { uvStretch: true, emissive: 0.78 });
    // Pleated ceremonial crimson & heritage-navy velvet drapes w/ brass valance rods & gold fringe
    for (const [dx, dcol] of [[-16.45, [0.64, 0.12, 0.14]], [-6.55, [0.10, 0.20, 0.44]]]) {
      addCylinder(baseWorld, 'solid', dx, 12.32, -22.44, 0.035, 0.035, 1.85, 8, brass);
      for (let pf = -2; pf <= 2; pf++) {
        addBox(baseWorld, 'solid', dx + pf * 0.30, 10.15, -22.46 + (pf % 2 === 0 ? 0.04 : 0.0), 0.26, 4.25, 0.10, dcol);
      }
      addBox(baseWorld, 'solid', dx, 8.00, -22.43, 1.56, 0.10, 0.12, brass); // Gold drape fringe
    }
  }

  // Step 89: Sculpted Studio Broadcast ENG TV Camera on Twin-Tube 3-Leg Tripod (aimed directly at Opening Bell Podium!)
  {
    const cx = -5.4, cz = -16.8;
    // Exact horizontal unit vector pointing from camera (-5.4, -16.8) toward Opening Bell (-11.5, -15.4)
    const dx = -11.5 - cx, dz = -15.4 - cz, dLen = Math.hypot(dx, dz) || 1;
    const fx = dx / dLen, fz = dz / dLen; // Forward axis toward bell
    const rx = -fz, rz = fx;              // Right lateral axis
    const camYaw = Math.atan2(fx, fz);
    const camPt = (fOff, yOff, rOff) => [cx + fx * fOff + rx * rOff, 8.86 + yOff, cz + fz * fOff + rz * rOff];

    // 3-Leg Twin-Tube Carbon Studio Tripod w/ Rubber Feet & Mid-Level Spreader Spider
    addCylinder(baseWorld, 'solid', cx, 7.212, cz, 0.64, 0.64, 0.02, 10, [0.05, 0.06, 0.08]); // Shadow pad
    for (let tl = 0; tl < 3; tl++) {
      const ta = (tl / 3) * Math.PI * 2 + 0.4;
      const lx = Math.cos(ta) * 0.56, lz = Math.sin(ta) * 0.56;
      const tx = -Math.sin(ta) * 0.026, tz = Math.cos(ta) * 0.026;
      // Twin upper tripod struts converging cleanly into lower foot spike
      addLimbSegment(baseWorld, 'solid', [cx + lx, 7.23, cz + lz], [cx + lx * 0.18 + tx, 8.58, cz + lz * 0.18 + tz], 0.014, 0.016, 6, [0.18, 0.20, 0.24]);
      addLimbSegment(baseWorld, 'solid', [cx + lx, 7.23, cz + lz], [cx + lx * 0.18 - tx, 8.58, cz + lz * 0.18 - tz], 0.014, 0.016, 6, [0.18, 0.20, 0.24]);
      addCylinder(baseWorld, 'solid', cx + lx, 7.24, cz + lz, 0.035, 0.042, 0.04, 8, [0.08, 0.09, 0.11]); // Rubber foot
      addLimbSegment(baseWorld, 'solid', [cx, 7.72, cz], [cx + lx * 0.62, 7.72, cz + lz * 0.62], 0.012, 0.012, 5, [0.24, 0.26, 0.30]); // Spreader arm
    }
    addCylinder(baseWorld, 'solid', cx, 7.72, cz, 0.065, 0.065, 0.07, 8, [0.16, 0.18, 0.22]); // Center spreader hub
    addCylinder(baseWorld, 'solid', cx, 8.63, cz, 0.11, 0.125, 0.12, 10, [0.20, 0.22, 0.26]); // Machined fluid pan-tilt head
    addBox(baseWorld, 'solid', cx, 8.71, cz, 0.16, 0.04, 0.24, [0.30, 0.33, 0.38], { rotY: camYaw }); // Quick-release dovetail plate
    // Angled Operator Fluid-Head Pan Handle + Textured Rubber Grip
    addLimbSegment(baseWorld, 'solid', camPt(-0.08, -0.18, 0.08), camPt(-0.46, -0.29, 0.18), 0.011, 0.011, 6, [0.56, 0.60, 0.66]);
    addLimbSegment(baseWorld, 'solid', camPt(-0.34, -0.26, 0.15), camPt(-0.48, -0.30, 0.19), 0.018, 0.018, 6, [0.08, 0.09, 0.11]);

    // Sleek Matte-Black Broadcast ENG Camera Chassis (aligned toward bell along camYaw)
    addBox(baseWorld, 'solid', cx, 8.87, cz, 0.20, 0.22, 0.40, [0.11, 0.13, 0.16], { rotY: camYaw }); // Main magnesium body
    // Side recessed audio/SDI control plate
    const sp = camPt(-0.02, 0.0, 0.105);
    addBox(baseWorld, 'solid', sp[0], sp[1], sp[2], 0.02, 0.14, 0.24, [0.18, 0.20, 0.24], { rotY: camYaw });
    // Rear V-Mount Li-Ion Battery Pack
    const bp = camPt(-0.24, 0.0, 0.0);
    addBox(baseWorld, 'solid', bp[0], bp[1], bp[2], 0.15, 0.18, 0.08, [0.15, 0.17, 0.20], { rotY: camYaw });
    // Top U-Shaped Carry Handle
    addLimbSegment(baseWorld, 'solid', camPt(0.11, 0.11, 0), camPt(0.11, 0.20, 0), 0.014, 0.014, 6, [0.14, 0.16, 0.20]);
    addLimbSegment(baseWorld, 'solid', camPt(-0.12, 0.11, 0), camPt(-0.12, 0.20, 0), 0.014, 0.014, 6, [0.14, 0.16, 0.20]);
    addLimbSegment(baseWorld, 'solid', camPt(-0.13, 0.20, 0), camPt(0.13, 0.20, 0), 0.016, 0.016, 6, [0.10, 0.12, 0.15]);
    // Rear Optical Eyepiece Viewfinder + Fold-Out Side LCD Preview Monitor (live qiScreen!)
    addLimbSegment(baseWorld, 'solid', camPt(-0.18, 0.12, -0.06), camPt(-0.34, 0.14, -0.08), 0.022, 0.032, 8, [0.09, 0.10, 0.13]);
    const mp = camPt(-0.04, 0.04, -0.19);
    addLimbSegment(baseWorld, 'solid', camPt(0.0, 0.04, -0.10), mp, 0.010, 0.010, 5, [0.45, 0.48, 0.54]);
    addBox(baseWorld, 'solid',    mp[0], mp[1], mp[2], 0.16, 0.11, 0.025, [0.10, 0.12, 0.15], { rotY: camYaw + 0.35 });
    addBox(baseWorld, 'qiScreen', mp[0] - fx * 0.015, mp[1], mp[2] - fz * 0.015, 0.14, 0.09, 0.01, [1,1,1], { rotY: camYaw + 0.35, uvStretch: true, emissive: 0.72 });

    // Stepped Broadcast Zoom Lens Barrel w/ Chrome Bayonet, Red Cine Index Ring, Matte-Box Hood & Sapphire Front Optic
    addLimbSegment(baseWorld, 'solid', camPt(0.19, 0.0, 0), camPt(0.24, 0.0, 0), 0.064, 0.064, 12, [0.64, 0.68, 0.74]); // Silver bayonet collar
    addLimbSegment(baseWorld, 'solid', camPt(0.24, 0.0, 0), camPt(0.42, 0.0, 0), 0.056, 0.064, 12, [0.10, 0.11, 0.14]); // Zoom barrel
    addLimbSegment(baseWorld, 'solid', camPt(0.35, 0.0, 0), camPt(0.37, 0.0, 0), 0.064, 0.064, 12, [0.82, 0.16, 0.14]); // Thin red cine index ring
    const hp = camPt(0.47, 0.0, 0);
    addBox(baseWorld, 'solid', hp[0], hp[1], hp[2], 0.18, 0.14, 0.10, [0.09, 0.10, 0.13], { rotY: camYaw }); // Rectangular matte-box sun hood
    const gp = camPt(0.495, 0.0, 0);
    addEllipsoid(baseWorld, 'solid', gp[0], gp[1], gp[2], 0.052, 0.052, 0.022, camYaw, [0.12, 0.34, 0.62], 0.25, 10, 6); // Multi-coated glass lens
  }

  // Step 89: 2F GREEN KEYCARD EXECUTIVE OFFICE (Warm Classical Marble Partition Wall, Steel/Brass Portal & Sculpted Card Reader!)
  // Flanking partition walls styled in NYSE warm limestone + mahogany wainscoting & brass chair rail (no flat green wall!)
  for (const [wz, wd] of [[-15.55, 2.30], [-21.75, 2.50]]) {
    addBox(baseWorld, 'marble',    -18.0, 10.2, wz, 0.80, 6.0, wd, warmStone, { collide: true });
    addBox(baseWorld, 'solid',     -17.57, 7.35, wz, 0.08, 0.30, wd, [0.22, 0.12, 0.07]); // Mahogany baseboard
    addBox(baseWorld, 'woodPanel', -17.58, 7.92, wz, 0.06, 0.88, wd, [0.76, 0.56, 0.42]); // Wainscot panel
    addBox(baseWorld, 'solid',     -17.56, 8.39, wz, 0.09, 0.07, wd, brass);              // Brass chair rail
  }
  // Heavy Brushed-Gunmetal & Brass Security Door Portal Frame (Jambs, Lintel, Threshold & Emerald Security Header)
  addBox(baseWorld, 'marble', -18.0, 12.2, -18.6, 0.86, 2.0, 3.8, warmStone); // Upper marble lintel wall
  addBox(baseWorld, 'solid',  -18.0, 9.25, -16.72, 0.92, 4.10, 0.16, darkSteel); // South steel door jamb
  addBox(baseWorld, 'solid',  -18.0, 9.25, -20.48, 0.92, 4.10, 0.16, darkSteel); // North steel door jamb
  addBox(baseWorld, 'solid',  -18.0, 11.28, -18.6, 0.94, 0.18, 3.92, darkSteel); // Steel door head transom
  addBox(baseWorld, 'solid',  -17.52, 11.38, -18.6, 0.08, 0.07, 3.92, brass);    // Brass portal cornice
  addBox(baseWorld, 'solid',  -17.52, 11.66, -18.6, 0.10, 0.34, 2.80, [0.09, 0.14, 0.12]); // Security header box
  addBox(baseWorld, 'solid',  -17.46, 11.66, -18.6, 0.04, 0.10, 2.48, [0.16, 0.88, 0.44], { emissive: 0.72 }); // Emerald access header strip
  addBox(baseWorld, 'solid',  -18.0, 7.215, -18.6, 0.96, 0.04, 3.80, [0.34, 0.38, 0.42]); // Beveled steel floor threshold
  // Sculpted Brushed-Steel Green Keycard Swipe Terminal (2F Mezzanine — aligned w/ main.js LED at -17.34, 9.06, -16.37)
  {
    const rx = -17.48, ry = 8.9, rz = -16.30;
    addBox(baseWorld, 'solid', rx, ry, rz, 0.14, 0.84, 0.54, [0.14, 0.20, 0.17]); // Steel wall backplate
    addBox(baseWorld, 'solid', rx + 0.08, ry, rz, 0.08, 0.74, 0.46, [0.18, 0.28, 0.22]); // Main housing
    addBox(baseWorld, 'solid', rx + 0.125, ry + 0.33, rz, 0.04, 0.07, 0.46, [0.14, 0.86, 0.42], { emissive: 0.72 }); // Green security header
    addBox(baseWorld, 'solid', rx + 0.13, ry - 0.04, rz + 0.13, 0.05, 0.36, 0.06, [0.05, 0.07, 0.08]); // Magnetic card swipe channel
    addBox(baseWorld, 'solid', rx + 0.125, ry - 0.12, rz - 0.07, 0.03, 0.24, 0.20, [0.08, 0.11, 0.12]); // Keypad pad
    addCylinder(baseWorld, 'solid', rx + 0.02, ry + 1.10, rz, 0.035, 0.035, 1.4, 6, [0.36, 0.40, 0.44]); // Armored conduit riser
  }
  colliders.push({ minX: -18.5, maxX: -17.5, minZ: -20.5, maxZ: -16.8, minY: 7.2, maxY: 11.2, doorId: 'green-office' });
  // Executive Navy Rug, Step 100 Blueprint Double-Pedestal Mahogany Partner's Desk, 5-Spoke Tufted Leather Chair, Dual Monitors, Banker Lamp & Bookshelf!
  addBox(baseWorld, 'solid', -22.5, 7.21, -18.6, 7.4, 0.03, 6.4, navy);
  addBox(baseWorld, 'solid', -22.5, 7.225, -18.6, 6.9, 0.03, 5.9, [0.14, 0.22, 0.34]);
  addExecutivePartnersDesk(baseWorld, -23.5, 7.20, -18.5, {
    w: 3.92, d: 2.28, h: 1.29, rotY: -Math.PI * 0.5,
    woodCol: [0.46, 0.24, 0.14], darkCol: [0.22, 0.11, 0.06], trimCol: [0.34, 0.17, 0.10],
    panelCol: [0.68, 0.44, 0.28], leather: [0.09, 0.14, 0.12], brass
  });
  addBox(baseWorld, 'solid',     -24.0, 8.515, -18.5, 0.24, 0.025, 0.56, [0.14, 0.16, 0.20]); // Keyboard
  // Sculpted 5-Spoke High-Back Tufted Leather Executive Swivel Chair w/ Armrests
  {
    const cx = -25.4, cz = -18.5;
    addCylinder(baseWorld, 'solid', cx, 7.235, cz, 0.48, 0.48, 0.02, 8, [0.05, 0.06, 0.09]);
    for (let sp = 0; sp < 5; sp++) {
      const a = (sp / 5) * Math.PI * 2;
      addLimbSegment(baseWorld, 'solid', [cx, 7.30, cz], [cx + Math.cos(a) * 0.42, 7.27, cz + Math.sin(a) * 0.42], 0.032, 0.024, 5, darkSteel);
    }
    addCylinder(baseWorld, 'solid', cx, 7.50, cz, 0.048, 0.048, 0.42, 6, [0.56, 0.60, 0.66]);
    addBox(baseWorld, 'solid', cx, 7.76, cz, 0.78, 0.12, 0.80, [0.28, 0.14, 0.10]); // Seat cushion
    addBox(baseWorld, 'solid', cx - 0.36, 8.34, cz, 0.14, 1.08, 0.76, [0.30, 0.15, 0.11]); // High back
    addBox(baseWorld, 'solid', cx - 0.33, 8.94, cz, 0.12, 0.20, 0.46, [0.26, 0.12, 0.09]); // Headrest
    for (const sz of [-0.42, 0.42]) {
      addBox(baseWorld, 'solid', cx - 0.04, 7.98, cz + sz, 0.08, 0.36, 0.06, darkSteel);
      addBox(baseWorld, 'solid', cx - 0.02, 8.16, cz + sz, 0.56, 0.06, 0.09, [0.26, 0.13, 0.09]); // Leather armrests
    }
  }
  // Dual Monitors on Chrome Arms + Sculpted Art-Deco Emerald Banker's Lamp
  for (const [mz, mrot] of [[-19.55, 0.16], [-17.55, -0.16]]) {
    addCylinder(baseWorld, 'solid', -23.35, 8.68, mz, 0.03, 0.04, 0.34, 6, darkSteel);
    addBox(baseWorld, 'solid',     -23.42, 8.92, mz, 0.06, 0.60, 0.96, [0.09, 0.11, 0.15], { rotY: mrot });
    addBox(baseWorld, 'qiScreen',  -23.46, 8.92, mz, 0.03, 0.53, 0.88, [1,1,1], { rotY: mrot, uvStretch: true, emissive: 0.76 });
  }
  addCylinder(baseWorld, 'solid', -23.6, 8.53, -16.95, 0.09, 0.13, 0.06, 8, brass);
  addCylinder(baseWorld, 'solid', -23.6, 8.72, -16.95, 0.022, 0.028, 0.34, 6, brass);
  addEllipsoid(baseWorld, 'solid', -23.6, 8.92, -16.95, 0.13, 0.09, 0.21, 0, [0.12, 0.74, 0.38], 0.84, 8, 5);
  // Mahogany Library Bookshelf against North Office Wall (Z = -22.5) w/ Crown Molding & Varied Spines
  addBox(baseWorld, 'woodPanel', -22.5, 9.1, -22.55, 6.2, 3.8, 0.65, [0.92, 0.88, 0.84], { collide: true });
  addBox(baseWorld, 'solid',     -22.5, 11.06, -22.50, 6.42, 0.14, 0.76, [0.30, 0.18, 0.11]); // Crown molding
  for (let sy = 7.9; sy <= 10.1; sy += 0.72) {
    addBox(baseWorld, 'solid', -22.5, sy - 0.26, -22.40, 5.9, 0.05, 0.52, [0.36, 0.22, 0.13]); // Shelf ledge
    addBox(baseWorld, 'solid', -24.1, sy, -22.35, 1.8, 0.44, 0.38, [0.52, 0.16, 0.15]);
    addBox(baseWorld, 'solid', -22.0, sy, -22.35, 1.9, 0.44, 0.38, [0.16, 0.28, 0.46]);
    addBox(baseWorld, 'solid', -20.2, sy, -22.35, 1.2, 0.44, 0.38, [0.18, 0.38, 0.24]);
  }
  addPickup('blue', -23.3, 8.62, -18.5, 'BLUE KEYCARD (UNLOCKS 1F GOLD VAULT)');
  addCrate(-24.8, 7.2, -21.2, 2);
  addCrate(-24.8, 7.2, -15.8, 2);

  // 11 Wall Art-Deco Security Reception Desk (holding GREEN KEYCARD!), Speed-Gate Turnstiles & Sculpted Lobby Furnishings
  addBox(baseWorld, 'solid',     13.2, 1.214, 4.5, 4.95, 0.02, 1.76, [0.06, 0.07, 0.09]); // Contact shadow
  addBox(baseWorld, 'solid',     13.2, 1.29,  4.5, 4.44, 0.16, 1.32, [0.20, 0.14, 0.09]); // Recessed kickplate
  addBox(baseWorld, 'woodPanel', 13.2, 1.92,  4.5, 4.60, 1.18, 1.45, [0.95, 0.90, 0.85], { collide: true });
  for (let px = 11.2; px <= 15.2; px += 0.8) {
    addBox(baseWorld, 'solid',   px,   1.92,  5.24, 0.06, 1.10, 0.04, brass); // Art-Deco fluted brass bars
  }
  addBox(baseWorld, 'marble',    13.2, 2.54,  4.5, 4.76, 0.10, 1.56, [0.92, 0.89, 0.83]);
  addBox(baseWorld, 'solid',     13.2, 1.36,  5.24, 4.5, 0.08, 0.05, brass);
  for (const [mx, mw, mh, mrot] of [[12.1, 1.05, 0.62, 0], [14.7, 0.95, 0.58, -0.22]]) {
    addCylinder(baseWorld, 'solid', mx, 2.72, 4.48, 0.03, 0.04, 0.28, 6, darkSteel);
    addBox(baseWorld, 'solid',    mx, 2.94, 4.46, mw + 0.08, mh + 0.08, 0.06, [0.09, 0.11, 0.15], { rotY: mrot });
    addBox(baseWorld, 'qiScreen', mx, 2.94, 4.42, mw, mh, 0.03, [1,1,1], { rotY: mrot, uvStretch: true, emissive: 0.78 });
  }
  addPickup('green', 13.6, 2.70, 4.5, 'GREEN KEYCARD (UNLOCKS 2F OFFICE)');
  // Art-Deco Optical Security Speed-Gate Turnstiles (open walkable aisle at X: 8.2..10.2)
  for (const gx of [5.4, 7.6, 10.6, 12.8]) {
    addBox(baseWorld, 'solid', gx, 1.72, -2.2, 0.34, 1.04, 1.65, [0.22, 0.25, 0.30], { collide: true });
    addBox(baseWorld, 'solid', gx, 2.26, -2.2, 0.38, 0.06, 1.68, brass);
    addBox(baseWorld, 'solid', gx, 2.15, -1.36, 0.22, 0.16, 0.05, [0.00, 0.90, 0.46], { emissive: 0.85 });
  }
  // Illuminated East-Wall Lobby Directory, Sculpted Beaux-Arts Waiting Bench, Brass Sconces & Sculpted Urn Palms!
  addBox(baseWorld, 'solid',     22.70, 3.6, 1.2, 0.16, 2.8, 4.6, darkSteel);
  addBox(baseWorld, 'nyseBoard', 22.60, 3.6, 1.2, 0.08, 2.4, 4.2, [1,1,1], { uvStretch: true, emissive: 0.76 });
  // Sculpted Marble & Tufted Leather Lobby Waiting Bench (on 3 carved legs w/ shadow pad!)
  addBox(baseWorld, 'solid',  21.8, 1.214, 8.8, 1.38, 0.02, 3.85, [0.06, 0.07, 0.09]);
  for (const bz of [7.35, 8.80, 10.25]) {
    addBox(baseWorld, 'marble', 21.8, 1.50, bz, 0.92, 0.54, 0.22, [0.86, 0.83, 0.77], { collide: true });
  }
  addBox(baseWorld, 'marble', 21.8, 1.80, 8.8, 1.12, 0.10, 3.60, [0.90, 0.87, 0.82], { collide: true });
  addBox(baseWorld, 'solid',  21.8, 1.91, 8.8, 0.98, 0.14, 3.42, [0.24, 0.14, 0.10]); // Tufted leather cushion
  for (const sz of [-5.5, 4.5, 10.0]) {
    addBox(baseWorld, 'solid', 22.72, 4.4, sz, 0.18, 0.85, 0.32, brass);
    addBox(baseWorld, 'solid', 22.60, 4.4, sz, 0.12, 0.62, 0.22, [1.0, 0.92, 0.68], { emissive: 0.88 });
  }
  // Step 107: Universal Default Sculpted Limestone Urn Palm Planters (Alpha-Cutout Botanical Fronds!)
  for (const px of [10.4, 17.2]) {
    addPottedPlant(baseWorld, px, 1.20, 12.3, { scale: 1.24, pot: 'limestone', style: 'palm', seed: px * 3 });
  }

  // 1F Gold Vault Interior (Armored Hazard Stripes, Multi-Tier Bullion Pallets, Security Bars & Tier-4 HFT Vault Server Racks!)
  addBox(baseWorld, 'solid', 13.5, 1.22, -12.1, 4.4, 0.04, 0.7, [0.92, 0.74, 0.14]); // Entry caution bar
  for (let gx = 6.5; gx <= 10.5; gx += 2.0) {
    // Slatted steel forklift pallet skid + 2-tier stacked gleaming gold bullion bars!
    addBox(baseWorld, 'solid', gx, 1.214, -18.5, 1.82, 0.02, 2.72, [0.05, 0.06, 0.08]);
    for (const skx of [-0.66, 0, 0.66]) addBox(baseWorld, 'solid', gx + skx, 1.28, -18.5, 0.16, 0.14, 2.52, [0.20, 0.22, 0.26]);
    addBox(baseWorld, 'solid', gx, 1.38, -18.5, 1.68, 0.06, 2.56, [0.26, 0.28, 0.32]);
    addBox(baseWorld, 'solid', gx, 1.68, -18.5, 1.42, 0.48, 2.28, [0.96, 0.78, 0.20], { emissive: 0.22 });
    addBox(baseWorld, 'solid', gx, 2.12, -18.5, 1.12, 0.40, 1.92, [1.00, 0.84, 0.26], { emissive: 0.28 });
  }
  // Security Vault Steel Cage Posts flanking the bullion bay
  for (const cx of [5.4, 11.7]) {
    for (let cz = -21.2; cz <= -15.8; cz += 1.35) {
      addCylinder(baseWorld, 'solid', cx, 3.6, cz, 0.06, 0.06, 4.8, 6, [0.32, 0.36, 0.40]);
    }
    addBox(baseWorld, 'solid', cx, 5.95, -18.5, 0.16, 0.18, 5.8, [0.32, 0.36, 0.40]);
  }
  // Armored 42U HFT Vault Server Racks (TEX.serverFront, 19" U-Rails, Perforated Rear, Overhead Cable Ladder & Micro LEDs!)
  addBox(baseWorld, 'solid', 19.0, 4.92, -19.5, 6.2, 0.08, 0.88, [0.20, 0.24, 0.29]); // Overhead cable ladder tray
  for (let sx = 17.0; sx <= 21.0; sx += 2.0) {
    addBox(baseWorld, 'solid', sx, 1.214, -19.5, 1.42, 0.02, 1.42, [0.05, 0.06, 0.08]); // Contact shadow
    addBox(baseWorld, 'solid', sx, 1.28,  -19.5, 1.28, 0.14, 1.28, [0.11, 0.14, 0.18], { collide: true });
    addBox(baseWorld, 'solid', sx, 4.32,  -19.5, 1.30, 0.12, 1.30, [0.11, 0.14, 0.18]);
    addBox(baseWorld, 'solid', sx - 0.61, 2.80, -19.5, 0.06, 2.94, 1.24, [0.09, 0.11, 0.15]);
    addBox(baseWorld, 'solid', sx + 0.61, 2.80, -19.5, 0.06, 2.94, 1.24, [0.09, 0.11, 0.15]);
    addBox(baseWorld, 'grate', sx, 2.80, -20.10, 1.20, 2.86, 0.05, [0.34, 0.38, 0.44], { uvTile: 2.0 });
    for (const ux of [-0.56, 0.56]) for (const uz of [-0.56, 0.56]) {
      addBox(baseWorld, 'solid', sx + ux, 2.80, -19.5 + uz, 0.05, 2.94, 0.05, [0.38, 0.42, 0.48]);
    }
    for (let vu = 0; vu < 6; vu++) {
      const vy = 1.62 + vu * 0.44;
      addBox(baseWorld, 'solid',       sx, vy, -19.48, 1.10, 0.36, 1.08, [0.11, 0.14, 0.19]);
      addBox(baseWorld, 'serverFront', sx, vy, -18.92, 1.06, 0.32, 0.03, [0.92, 0.95, 0.98], { uvStretch: true });
      addBox(baseWorld, 'solid',       sx + 0.42, vy + 0.08, -18.89, 0.03, 0.025, 0.02, vu % 2 === 0 ? [0.00, 0.92, 0.72] : [0.24, 0.76, 1.00], { emissive: 0.92 });
    }
    addLimbSegment(baseWorld, 'solid', [sx, 4.90, -19.5], [sx, 4.38, -19.5], 0.03, 0.03, 5, [0.06, 0.76, 0.86]);
  }
  // Overhead Vault Recessed Industrial Spotlight Strip
  addBox(baseWorld, 'solid', 13.5, 6.84, -17.5, 12.2, 0.12, 0.52, [0.14, 0.17, 0.22]);
  addBox(baseWorld, 'solid', 13.5, 6.76, -17.5, 11.8, 0.05, 0.28, [0.90, 0.96, 1.0], { emissive: 0.88 });
  addPickup('red', 8.5, 2.55, -18.5, 'RED KEYCARD (16F ROOF HACK & FED RESERVE)');
  addCrate(8.5,  1.2, -14.5, 3);
  addCrate(14.5, 1.2, -19.5, 3);
  addCrate(19.0, 1.2, -14.5, 3);

  // --- E. B1 SUBWAY STATION, BREAKER BOX, RECYCLER & PHYSICAL TUNNELS ---
  addStairs(baseWorld, 'marble', 17.6, 22.0, 6.0, -8.0, 1.2, -5.8, 18, [0.58,0.59,0.56]);
  addBox(baseWorld, 'solid', 17.4, 2.1, -1.0, 0.18, 1.6, 14.0, [0.85,0.64,0.18], { collide: true });

  // Platform + Signature NYC Yellow Tactile Safety Edge & Stand-Back Line
  addBox(baseWorld, 'floorTile', -2.0, -6.2, -6.0, 52, 0.8, 24, [0.55,0.56,0.54], { uvTile: 5 });
  floorZones.push({ minX: -27.5, maxX: 23.5, minZ: -17.5, maxZ: 5.5, y0: -5.8, y1: -5.8, axis: null });
  addBox(baseWorld, 'solid', -2.0, -5.76, 5.18, 52, 0.06, 0.72, [0.95,0.78,0.12]); // Yellow tactile warning strip
  addBox(baseWorld, 'solid', -2.0, -5.77, 4.62, 52, 0.04, 0.14, [0.90,0.90,0.88]); // Crisp white stand-back line
  // Trackbed Gravel Ballast, Twin Steel Running Rails, Electrified Third Rail + Timber Protection Board & Crossties!
  addBox(baseWorld, 'solid', -2.0, -7.2, 10.5, 118, 0.4, 9.5, [0.13,0.14,0.15]);
  addBox(baseWorld, 'solid', -2.0, -6.92, 8.85, 118, 0.14, 0.16, [0.72,0.76,0.80]);  // North steel rail
  addBox(baseWorld, 'solid', -2.0, -6.92, 11.35, 118, 0.14, 0.16, [0.72,0.76,0.80]); // South steel rail
  addBox(baseWorld, 'solid', -2.0, -6.86, 12.18, 118, 0.14, 0.12, [0.82,0.62,0.22]); // 600V Third Rail
  addBox(baseWorld, 'solid', -2.0, -6.66, 12.22, 118, 0.07, 0.28, [0.42,0.30,0.18]); // Wooden third-rail safety board
  for (let rx = -56; rx <= 54; rx += 2.2) {
    addBox(baseWorld, 'solid', rx, -6.98, 10.1, 0.36, 0.10, 3.3, [0.24,0.19,0.15]);  // Timber crosstie
    if (Math.abs(rx) % 6 < 2.2) addBox(baseWorld, 'solid', rx, -6.82, 12.22, 0.12, 0.34, 0.12, [0.22,0.24,0.26]); // Third-rail bracket
  }
  // Far Track Wall Backlit Subway Ad Lightboxes & Tile Alcoves (South Wall Z = 14.7)
  for (const ax of [-18.0, -2.0, 14.0]) {
    addBox(baseWorld, 'solid', ax, -3.5, 14.72, 4.4, 2.2, 0.14, [0.10, 0.12, 0.15]);
    addBox(baseWorld, ax === -2.0 ? 'qiBrand' : 'cafeSign', ax, -3.5, 14.62, 4.1, 1.95, 0.06, [1,1,1], { uvStretch: true, emissive: 0.72 });
  }
  // Deep Concrete Track Tunnel Portals with Steel Arch Ribbing extending West & East of the Platform!
  addBox(baseWorld, 'solid', -44.0, -3.6, 10.5, 32, 6.2, 9.6, [0.05,0.06,0.07], { bottomFace: true });
  addBox(baseWorld, 'solid',  41.0, -3.6, 10.5, 34, 6.2, 9.6, [0.05,0.06,0.07], { bottomFace: true });
  // Track Mouth 3-Aspect Signal Housings (Live Red/Yellow/Green bulbs drawn dynamically in js/main.js!)
  for (const sx of [-27.4, 23.4]) {
    addCylinder(baseWorld, 'solid', sx, -4.9, 6.3, 0.08, 0.10, 3.8, 6, [0.20,0.22,0.25]);
    addBox(baseWorld, 'solid', sx, -3.2, 6.3, 0.40, 1.18, 0.38, [0.12,0.14,0.16]);
  }

  // Subway Walls WITH OPENINGS for West Tunnel (X=-28, Z:-4..+4), North Tunnel (Z=-18, X:-14..-6) & East Wall St Street Stairs (X=24, Z:-1.6..+3.6)
  addBox(baseWorld, 'subwayTile', -21.0, -3.2, -18.0, 14, 5.4, 0.8, [1,1,1], { collide: true, uvTile: 6 }); // North-West wall
  addBox(baseWorld, 'subwayTile',   9.0, -3.2, -18.0, 30, 5.4, 0.8, [1,1,1], { collide: true, uvTile: 6 }); // North-East wall
  addBox(baseWorld, 'subwayTile', -10.0, -1.1, -18.0, 8.2, 1.2, 0.9, [0.25,0.45,0.32]); // North tunnel portal header
  addBox(baseWorld, 'subwayTile',  -2.0, -3.2,  15.2, 60, 5.4, 0.8, [1,1,1], { collide: true, uvTile: 6 });
  addBox(baseWorld, 'subwayTile',  24.0, -3.2, -10.05, 0.8, 5.4, 16.9, [1,1,1], { collide: true, uvTile: 6 }); // East-North wall
  addBox(baseWorld, 'subwayTile',  24.0, -3.2,   9.55, 0.8, 5.4, 11.9, [1,1,1], { collide: true, uvTile: 6 }); // East-South wall
  addBox(baseWorld, 'subwayTile',  24.0, -1.1,   1.0,  0.9, 1.2,  5.4, [0.25,0.45,0.32]); // East street-stair portal header
  addBox(baseWorld, 'subwayTile', -28.0, -3.2, -11.0, 0.8, 5.4, 14, [1,1,1], { collide: true, uvTile: 6 }); // West-North wall
  addBox(baseWorld, 'subwayTile', -28.0, -3.2,  10.0, 0.8, 5.4, 12, [1,1,1], { collide: true, uvTile: 6 }); // West-South wall
  addBox(baseWorld, 'subwayTile', -28.0, -1.1,   0.0, 0.9, 1.2, 8.2, [0.25,0.45,0.32]); // West tunnel portal header

  // Walkable Street-Level Subway Stairwell (Wall St & Broad St Sidewalk -> B1 Platform) + Brushed-Steel Handrails!
  addBox(baseWorld, 'floorTile', 28.0, -6.2, 1.0, 9.0, 0.8, 5.4, [0.52,0.54,0.52], { uvTile: 4 });
  floorZones.push({ minX: 23.2, maxX: 32.2, minZ: -1.6, maxZ: 3.8, y0: -5.8, y1: -5.8, axis: null });
  addBox(baseWorld, 'subwayTile', 28.2, -3.2, -1.8, 8.6, 5.4, 0.6, [0.92,0.94,0.92], { collide: true, uvTile: 6 });
  addBox(baseWorld, 'subwayTile', 32.3, -3.2,  8.2, 0.6, 5.4, 20.6, [0.92,0.94,0.92], { collide: true, uvTile: 6 });
  addBox(baseWorld, 'subwayTile', 26.7, -3.2, 11.0, 0.6, 5.4, 15.0, [0.92,0.94,0.92], { collide: true, uvTile: 6 });
  addStairs(baseWorld, 'marble', 27.0, 32.0, 18.2, 3.6, 0.24, -5.8, 18, [0.60,0.61,0.58]);
  // Continuous brushed-steel tubular stair handrails along both walls + center divider rail!
  for (const hx of [27.25, 29.50, 31.75]) {
    addLimbSegment(baseWorld, 'solid', [hx, 1.18, 17.8], [hx, -4.85, 3.8], 0.045, 0.045, 6, [0.76,0.80,0.84]);
  }
  addBox(baseWorld, 'solid', 29.5, -1.4, 9.5, 2.2, 0.16, 0.4, [0.85,0.96,1.0], { emissive: 0.95 });
  addBox(baseWorld, 'solid', 29.5, -2.6, 3.5, 2.2, 0.16, 0.4, [0.85,0.96,1.0], { emissive: 0.95 });

  // Riveted Cast-Iron Station I-Beam Columns (Granite Plinths, Flared Capitals, WALL ST Plaques & Overhead Conduits!)
  for (let bx = -22; bx <= 14; bx += 9) {
    addBox(baseWorld, 'solid', bx, -5.55, 1.5, 0.82, 0.48, 0.82, [0.46,0.48,0.46]); // Granite plinth base
    addBox(baseWorld, 'solid', bx, -3.2,  1.5, 0.50, 5.2,  0.50, [0.12,0.28,0.19], { collide: true });
    addBox(baseWorld, 'solid', bx, -0.78, 1.5, 0.86, 0.34, 0.86, [0.15,0.32,0.22]); // Riveted capital
    // Classic NYC MTA Green Enameled "WALL ST" Column Plaques (both sides!)
    addBox(baseWorld, 'solid', bx, -2.5, 1.79, 0.56, 0.44, 0.06, [0.00, 0.58, 0.24], { emissive: 0.38 });
    addBox(baseWorld, 'solid', bx, -2.5, 1.21, 0.56, 0.44, 0.06, [0.00, 0.58, 0.24], { emissive: 0.38 });
    // Riveted dark-steel subway ceiling cross-beam + caged twin fluorescent light hood
    addBox(baseWorld, 'solid', bx, -0.58, -6.0, 0.48, 0.38, 24.0, [0.16, 0.19, 0.22], { bottomFace: true });
    addBox(baseWorld, 'solid', bx, -0.76, -5.0, 3.8, 0.12, 0.55, [0.22,0.25,0.28]);
    addBox(baseWorld, 'solid', bx, -0.84, -5.0, 3.5, 0.12, 0.34, [0.85,0.96,1.0], { emissive: 0.95 });
  }
  // Overhead Station Utility Pipes & Glowing Cyan P2P Quant Fiber Conduit running E-W under ceiling beams!
  addLimbSegment(baseWorld, 'solid', [-27.5, -0.92, -15.8], [23.5, -0.92, -15.8], 0.12, 0.12, 6, [0.28,0.31,0.34]);
  addLimbSegment(baseWorld, 'solid', [-27.5, -0.92, -15.3], [23.5, -0.92, -15.3], 0.09, 0.09, 6, [0.92,0.72,0.16]);
  addLimbSegment(baseWorld, 'solid', [-27.5, -0.92, -14.9], [23.5, -0.92, -14.9], 0.06, 0.06, 6, [0.00,0.94,0.98], 0.92);

  // Classic NYC MTA Station Agent / Token Booth (Armored Glass Kiosk with Green Steel Base & Glowing Header!)
  {
    const tx = 11.2, tz = -15.2;
    addBox(baseWorld, 'solid', tx, -5.08, tz, 4.2, 1.44, 2.5, [0.12, 0.30, 0.20], { collide: true });
    addBox(baseWorld, 'porticoGlass', tx, -3.55, tz, 4.0, 1.65, 2.3, [0.76, 0.88, 0.94], { uvStretch: true });
    addBox(baseWorld, 'solid', tx, -2.56, tz, 4.35, 0.36, 2.65, [0.10, 0.24, 0.17]);
    addBox(baseWorld, 'solid', tx, -4.34, tz + 1.28, 1.4, 0.08, 0.34, [0.78, 0.82, 0.86]); // Stainless deal tray
    addBox(baseWorld, 'solid', tx, -2.56, tz + 1.35, 2.6, 0.24, 0.06, [0.00, 0.95, 1.00], { emissive: 0.92 }); // MTA INFO / OMNY sign
    addBox(baseWorld, 'solid', tx, -3.95, tz, 1.4, 0.16, 0.85, [0.42, 0.30, 0.20]);        // Interior clerk desk
    addBox(baseWorld, 'solid', tx + 0.5, -3.72, tz, 0.34, 0.26, 0.24, [1.0, 0.92, 0.62], { emissive: 0.92 }); // Warm desk lamp
  }
  // MetroCard & OMNY Touch-Screen Vending Machines flush along East Tiled Wall (X = 23.2)
  for (const vz of [-6.8, -4.4]) {
    addBox(baseWorld, 'solid', 23.25, -4.62, vz, 0.65, 2.32, 1.42, [0.10, 0.22, 0.40], { collide: true }); // MTA navy chassis
    addBox(baseWorld, 'solid', 23.25, -5.72, vz, 0.70, 0.14, 1.48, [0.16, 0.19, 0.24]); // Stainless floor plinth
    addBox(baseWorld, 'solid', 22.90, -3.62, vz, 0.08, 0.24, 1.32, [0.95, 0.78, 0.16], { emissive: 0.55 }); // Yellow MTA header
    addBox(baseWorld, 'solid', 22.91, -4.35, vz - 0.14, 0.04, 0.76, 0.78, [0.07, 0.09, 0.13]); // Recessed screen bezel
    addBox(baseWorld, 'mtaMap', 22.885, -4.35, vz - 0.14, 0.02, 0.66, 0.68, [1, 1, 1], { uvStretch: true, emissive: 0.78 }); // Touch map display
    addBox(baseWorld, 'solid', 22.90, -4.22, vz + 0.44, 0.06, 0.22, 0.22, [0.00, 0.88, 0.96], { emissive: 0.82 }); // OMNY tap pad
    addBox(baseWorld, 'solid', 22.90, -4.54, vz + 0.44, 0.05, 0.22, 0.24, [0.58, 0.62, 0.68]); // Stainless PIN pad + card slot
    addBox(baseWorld, 'solid', 22.91, -5.06, vz, 0.08, 0.22, 0.92, [0.06, 0.08, 0.10]); // Recessed card/receipt dispenser pocket
    addBox(baseWorld, 'solid', 22.87, -5.18, vz, 0.14, 0.04, 0.96, [0.64, 0.68, 0.74]); // Stainless dispenser lip
  }

  // Classic NYC Wooden & Cast-Iron Subway Platform Benches + Stainless-Steel Platform Trash Bins
  for (const px of [-16.5, -2.5, 11.5]) {
    addBox(baseWorld, 'woodPanel', px, -5.26, -1.4, 3.4, 0.14, 0.82, [0.92, 0.86, 0.76], { collide: true });
    addBox(baseWorld, 'woodPanel', px, -4.82, -1.78, 3.4, 0.78, 0.12, [0.88, 0.82, 0.72]);
    for (const lx of [-1.45, 0, 1.45]) {
      addBox(baseWorld, 'solid', px + lx, -5.54, -1.4, 0.14, 0.50, 0.74, [0.12, 0.24, 0.18]);
    }
  }
  for (const tx of [-19.5, 1.5, 15.0]) {
    addCylinder(baseWorld, 'solid', tx, -5.32, 0.6, 0.28, 0.26, 0.96, 8, [0.58, 0.62, 0.66]);
  }

  // Hanging Illuminated MTA Train Arrival Countdown Clocks (centered cleanly in mid-bays between X=-22,-13,-4,5,14 columns!)
  for (const cx of [-8.5, 9.5]) {
    addCylinder(baseWorld, 'solid', cx - 1.5, -1.0, 3.2, 0.04, 0.04, 1.2, 6, [0.24, 0.27, 0.30]);
    addCylinder(baseWorld, 'solid', cx + 1.5, -1.0, 3.2, 0.04, 0.04, 1.2, 6, [0.24, 0.27, 0.30]);
    addBox(baseWorld, 'solid',    cx, -1.85, 3.2, 4.1, 1.15, 0.28, [0.10, 0.12, 0.15]);
    addBox(baseWorld, 'mtaClock', cx, -1.85, 3.04, 3.9, 0.96, 0.06, [1,1,1], { uvStretch: true, emissive: 0.92 });
    addBox(baseWorld, 'mtaClock', cx, -1.85, 3.36, 3.9, 0.96, 0.06, [1,1,1], { uvStretch: true, emissive: 0.92 });
  }

  // Illuminated Lower Manhattan MTA Subway Route Map Lightboxes (North Tiled Wall Z = -17.5)
  for (const mx of [-20.5, 1.5, 16.5]) {
    addBox(baseWorld, 'solid',  mx, -3.5, -17.56, 2.35, 2.35, 0.14, [0.14, 0.17, 0.22]);
    addBox(baseWorld, 'mtaMap', mx, -3.5, -17.46, 2.15, 2.15, 0.06, [1,1,1], { uvStretch: true, emissive: 0.85 });
  }

  // Brushed-Steel MTA Turnstile Bank & Glowing #00F2FE OMNY Tap Scanners (East Mezzanine Approach)
  for (const tx of [14.2, 16.0, 17.8, 19.6]) {
    addBox(baseWorld, 'solid', tx, -5.28, -13.2, 0.36, 1.04, 1.45, [0.64, 0.68, 0.72], { collide: true });
    addBox(baseWorld, 'solid', tx, -4.74, -12.6, 0.24, 0.14, 0.28, [0.00, 0.95, 1.00], { emissive: 0.95 }); // OMNY tap screen
    addBox(baseWorld, 'solid', tx + 0.45, -5.18, -13.2, 0.68, 0.08, 0.08, [0.76, 0.80, 0.84]);            // Chrome turnstile bar
  }

  // B1 INDUSTRIAL ELECTRIC FUSE BREAKER CABINET (X=-3.6, Z=-17.35 — clear of North Fulton tunnel pilaster & aligned w/ main.js live LED!)
  {
    const bx = -3.6, bz = -17.35;
    addBox(baseWorld, 'solid', bx, -4.02, bz, 1.48, 2.10, 0.48, [0.20, 0.24, 0.28], { collide: true }); // NEMA steel cabinet
    addBox(baseWorld, 'solid', bx, -5.42, bz, 1.22, 0.74, 0.34, [0.14, 0.17, 0.20]); // Lower cable pedestal
    addBox(baseWorld, 'solid', bx, -3.05, bz + 0.25, 1.42, 0.18, 0.04, [0.92, 0.72, 0.12]); // High-voltage yellow header
    addBox(baseWorld, 'solid', bx, -4.18, bz + 0.23, 1.14, 1.18, 0.06, [0.11, 0.13, 0.16]); // Recessed fuse switch bay
    // Copper fuse socket clips inside bay + circuit breaker toggle banks
    addBox(baseWorld, 'solid', bx - 0.24, -4.02, bz + 0.27, 0.14, 0.06, 0.08, [0.84, 0.56, 0.22]); // Top fuse clip
    addBox(baseWorld, 'solid', bx - 0.24, -4.52, bz + 0.27, 0.14, 0.06, 0.08, [0.84, 0.56, 0.22]); // Bottom fuse clip
    for (let bi = 0; bi < 4; bi++) {
      addBox(baseWorld, 'solid', bx + 0.22, -3.90 - bi * 0.18, bz + 0.27, 0.34, 0.10, 0.05, [0.26, 0.30, 0.36]);
    }
    // Heavy industrial red side throw-lever handle + twin galvanized steel conduit pipes up to subway ceiling!
    addBox(baseWorld, 'solid', bx + 0.78, -4.05, bz + 0.06, 0.10, 0.42, 0.12, [0.34, 0.38, 0.44]);
    addCylinder(baseWorld, 'solid', bx + 0.85, -3.86, bz + 0.10, 0.04, 0.04, 0.36, 8, [0.86, 0.16, 0.14]);
    for (const cx of [-0.42, 0.42]) {
      addCylinder(baseWorld, 'solid', bx + cx, -1.92, bz - 0.04, 0.055, 0.055, 2.24, 8, [0.38, 0.42, 0.46]);
    }
  }
  // B1 SUBWAY MAINTENANCE WORKBENCH WITH SPARE ELECTRIC FUSE (X=-16, Z=-14.5)
  {
    const wx = -16.0, wz = -14.5, wy = -5.8;
    addBox(baseWorld, 'solid', wx, wy + 0.015, wz, 2.55, 0.02, 1.32, [0.05, 0.06, 0.08]); // Contact shadow
    for (const lx of [-1.08, 1.08]) for (const lz of [-0.48, 0.48]) {
      addBox(baseWorld, 'solid', wx + lx, wy + 0.50, wz + lz, 0.09, 1.00, 0.09, [0.20, 0.23, 0.27]); // Steel legs
    }
    addBox(baseWorld, 'solid', wx, wy + 0.26, wz, 2.18, 0.05, 0.96, [0.16, 0.19, 0.23]); // Lower tool shelf
    addBox(baseWorld, 'woodPanel', wx, wy + 1.04, wz, 2.42, 0.10, 1.22, [0.64, 0.46, 0.28], { collide: true }); // Timber top
    addBox(baseWorld, 'solid', wx - 0.78, wy + 1.22, wz - 0.22, 0.58, 0.26, 0.30, [0.76, 0.16, 0.14]); // Red steel toolbox
    addBox(baseWorld, 'solid', wx - 0.78, wy + 1.37, wz - 0.22, 0.22, 0.04, 0.05, [0.70, 0.74, 0.78]); // Toolbox handle
    addBox(baseWorld, 'solid', wx + 0.88, wy + 1.16, wz + 0.34, 0.24, 0.16, 0.28, [0.24, 0.34, 0.48]); // Cast-iron bench vise
  }
  addPickup('fuse', -16.0, -4.45, -14.5, 'ELECTRIC FUSE (INSERT IN B1 BREAKER)');

  // B1 SUBWAY RECYCLER (X=-23.5, Z=-13.5) & MTA DIGITAL TRANSIT FAST-TRAVEL KIOSK (X=6, Z=-12)
  addRecyclerModel(-23.5, -5.8, -13.5);
  {
    const kx = 6.0, kz = -12.0, ky = -5.8;
    addBox(baseWorld, 'solid', kx, ky + 0.02, kz, 1.92, 0.04, 1.24, [0.06, 0.08, 0.10]); // Grounded shadow pad
    addBox(baseWorld, 'solid', kx, ky + 0.12, kz, 1.72, 0.20, 1.02, [0.16, 0.19, 0.24]); // Stainless floor base
    addBox(baseWorld, 'solid', kx, ky + 1.36, kz, 1.56, 2.34, 0.74, [0.22, 0.26, 0.31], { collide: true }); // Brushed stainless monolith
    for (const sx of [-0.80, 0.80]) addBox(baseWorld, 'solid', kx + sx, ky + 1.36, kz, 0.07, 2.40, 0.80, [0.58, 0.62, 0.68]); // Side steel rails
    addBox(baseWorld, 'solid', kx, ky + 2.58, kz + 0.06, 1.72, 0.22, 0.88, [0.10, 0.22, 0.38]); // MTA navy header hood
    addBox(baseWorld, 'solid', kx, ky + 2.58, kz + 0.51, 1.54, 0.12, 0.04, [0.96, 0.78, 0.14], { emissive: 0.72 }); // Express transit bar
    addBox(baseWorld, 'solid', kx, ky + 1.72, kz + 0.38, 1.26, 1.12, 0.06, [0.07, 0.09, 0.13]); // Recessed screen bezel
    addBox(baseWorld, 'mtaMap', kx, ky + 1.72, kz + 0.42, 1.14, 1.00, 0.03, [1, 1, 1], { uvStretch: true, emissive: 0.86 }); // Interactive NYC subway map
    addBox(baseWorld, 'solid', kx, ky + 0.96, kz + 0.44, 1.22, 0.10, 0.26, [0.14, 0.17, 0.22]); // Sloped input console shelf
    addBox(baseWorld, 'solid', kx - 0.32, ky + 1.02, kz + 0.46, 0.28, 0.03, 0.18, [0.00, 0.90, 0.98], { emissive: 0.82 }); // OMNY tap pad
    addBox(baseWorld, 'solid', kx + 0.26, ky + 1.02, kz + 0.46, 0.38, 0.03, 0.16, [0.56, 0.60, 0.66]); // Tactile keypad
  }

  // --- PHYSICAL WALKABLE UNDERGROUND TUNNEL 1: WEST → TRINITY CHURCH (Structural Steel Ribs, Conduits & Blue Emergency Phones!) ---
  addBox(baseWorld, 'floorTile', -60.0, -6.2, 0.0, 66, 0.8, 8.6, [0.48,0.50,0.48], { uvTile: 5 });
  floorZones.push({ minX: -93, maxX: -27.5, minZ: -4.1, maxZ: 4.1, y0: -5.8, y1: -5.8, axis: null });
  addBox(baseWorld, 'subwayTile', -60.0, -3.2, -4.5, 66, 5.4, 0.6, [0.9,0.92,0.9], { collide: true, uvTile: 6 });
  addBox(baseWorld, 'subwayTile', -57.0, -3.2,  4.5, 59, 5.4, 0.6, [0.9,0.92,0.9], { collide: true, uvTile: 6 });
  addBox(baseWorld, 'subwayTile', -93.0, -3.2,  0.0, 0.6, 5.4, 9.2, [0.9,0.92,0.9], { collide: true, uvTile: 6 });
  addBox(baseWorld, 'solid',      -60.0, -0.6,  0.0, 66, 0.5, 9.2, [0.20,0.22,0.24], { bottomFace: true });
  // Concrete side curbs + flush center drainage grate trench along West Tunnel floor
  addBox(baseWorld, 'solid', -60.0, -5.72, -3.95, 64, 0.16, 0.55, [0.40,0.42,0.41]);
  addBox(baseWorld, 'solid', -57.0, -5.72,  3.95, 58, 0.16, 0.55, [0.40,0.42,0.41]);
  addBox(baseWorld, 'grate', -60.0, -5.79,  0.0,  62, 0.02, 0.90, [0.68,0.72,0.74], { uvTile: 16 });
  // Continuous wall-mounted industrial pipes, yellow HV power line & glowing cyan P2P fiber relay along North wall
  addLimbSegment(baseWorld, 'solid', [-28.5, -2.05, -4.08], [-91.5, -2.05, -4.08], 0.12, 0.12, 6, [0.26,0.29,0.32]);
  addLimbSegment(baseWorld, 'solid', [-28.5, -2.42, -4.08], [-91.5, -2.42, -4.08], 0.08, 0.08, 6, [0.92,0.72,0.16]);
  addLimbSegment(baseWorld, 'solid', [-28.5, -2.72, -4.08], [-91.5, -2.72, -4.08], 0.055, 0.055, 6, [0.00,0.94,0.98], 0.92);
  // Structural Steel Tunnel Arch Ribs every 8m + Caged Fluorescent Lights + NYC Blue-Light Emergency Call Boxes!
  for (let tx = -32; tx >= -88; tx -= 8) {
    addBox(baseWorld, 'solid', tx, -3.3, -4.06, 0.34, 5.0, 0.34, [0.18,0.21,0.24]); // North upright I-beam
    if (tx >= -84) addBox(baseWorld, 'solid', tx, -3.3,  4.06, 0.34, 5.0, 0.34, [0.18,0.21,0.24]); // South upright I-beam
    addBox(baseWorld, 'solid', tx, -0.96, 0.0,  0.34, 0.32, 8.4, [0.18,0.21,0.24]); // Overhead ceiling girder
    // Angled steel arch haunch struts in upper tunnel corners!
    addLimbSegment(baseWorld, 'solid', [tx, -2.0, -4.02], [tx, -1.0, -2.6], 0.11, 0.11, 5, [0.22,0.25,0.28]);
    addLimbSegment(baseWorld, 'solid', [tx, -2.0,  4.02], [tx, -1.0,  2.6], 0.11, 0.11, 5, [0.22,0.25,0.28]);
    if (Math.abs(tx) % 16 === 0) {
      addBox(baseWorld, 'solid', tx, -1.16, 0.0, 2.2, 0.12, 0.44, [0.22,0.24,0.26]);
      addBox(baseWorld, 'solid', tx, -1.24, 0.0, 2.0, 0.12, 0.28, [0.82,0.96,1.0], { emissive: 0.92 });
    }
    if (tx === -48 || tx === -72) {
      // Iconic NYC Subway Blue-Light Emergency Phone & Red Fire-Alarm Station!
      addBox(baseWorld, 'solid', tx + 2.2, -4.1, -4.08, 0.56, 0.92, 0.28, [0.78,0.14,0.12]);
      addEllipsoid(baseWorld, 'solid', tx + 2.2, -3.25, -4.02, 0.18, 0.24, 0.18, 0, [0.12,0.58,1.0], 1.0, 7, 4); // Glowing NYC emergency blue light
      // Overhead glowing green EXIT -> TRINITY wayfinding plaque
      addBox(baseWorld, 'solid', tx + 2.2, -1.45, 0.0, 0.14, 0.44, 2.4, [0.06,0.58,0.28], { emissive: 0.85 });
    }
  }
  addCrate(-56, -5.8, -2.8, 1);
  // Exit stairs rising onto Trinity Outpost Courtyard (X: -92..-86, Z: 4 -> 18, Y: -5.8 -> 0) + Brushed-Steel Handrails
  addStairs(baseWorld, 'marble', -92.0, -86.0, 4.0, 18.0, -5.8, 0.0, 16, [0.58,0.58,0.55]);
  for (const hx of [-91.6, -86.4]) addLimbSegment(baseWorld, 'solid', [hx, -4.85, 4.2], [hx, 0.95, 17.8], 0.045, 0.045, 6, [0.76,0.80,0.84]);

  // --- PHYSICAL WALKABLE UNDERGROUND TUNNEL 2: NORTH → FULTON TRANSIT HUB (Steel Arch Ribs, Amber Industrial Lamps & Fiber Relays!) ---
  addBox(baseWorld, 'floorTile', -10.0, -6.2, -85.0, 8.6, 0.8, 136, [0.48,0.50,0.48], { uvTile: 5 });
  floorZones.push({ minX: -14.1, maxX: -5.9, minZ: -153, maxZ: -17.5, y0: -5.8, y1: -5.8, axis: null });
  addBox(baseWorld, 'subwayTile', -14.5, -3.2, -85.0, 0.6, 5.4, 136, [0.9,0.92,0.9], { collide: true, uvTile: 6 });
  addBox(baseWorld, 'subwayTile',  -5.5, -3.2, -85.0, 0.6, 5.4, 136, [0.9,0.92,0.9], { collide: true, uvTile: 6 });
  addBox(baseWorld, 'solid',      -10.0, -0.6, -85.0, 9.2, 0.5, 136, [0.20,0.22,0.24], { bottomFace: true });
  // Concrete side curbs + flush center drainage trench grates along North Tunnel
  addBox(baseWorld, 'solid', -13.95, -5.72, -85.0, 0.55, 0.16, 134, [0.40,0.42,0.41]);
  addBox(baseWorld, 'solid',  -6.05, -5.72, -85.0, 0.55, 0.16, 134, [0.40,0.42,0.41]);
  addBox(baseWorld, 'grate', -10.0,  -5.79, -85.0, 0.90, 0.02, 132, [0.68,0.72,0.74], { uvTile: 28 });
  // Continuous industrial conduits + glowing cyan P2P fiber link along West Tunnel Wall
  addLimbSegment(baseWorld, 'solid', [-14.08, -2.05, -18.5], [-14.08, -2.05, -151.5], 0.12, 0.12, 6, [0.26,0.29,0.32]);
  addLimbSegment(baseWorld, 'solid', [-14.08, -2.42, -18.5], [-14.08, -2.42, -151.5], 0.08, 0.08, 6, [0.92,0.72,0.16]);
  addLimbSegment(baseWorld, 'solid', [-14.08, -2.72, -18.5], [-14.08, -2.72, -151.5], 0.055, 0.055, 6, [0.00,0.94,0.98], 0.92);
  // Structural Steel Arch Ribs every 10m + Warm Amber Industrial Cage Lights + Blue Emergency Call Stations!
  for (let tz = -24; tz >= -146; tz -= 10) {
    addBox(baseWorld, 'solid', -14.06, -3.3, tz, 0.34, 5.0, 0.34, [0.18,0.21,0.24]);
    addBox(baseWorld, 'solid',  -5.94, -3.3, tz, 0.34, 5.0, 0.34, [0.18,0.21,0.24]);
    addBox(baseWorld, 'solid', -10.0,  -0.96, tz, 8.4, 0.32, 0.34, [0.18,0.21,0.24]);
    addLimbSegment(baseWorld, 'solid', [-14.02, -2.0, tz], [-12.6, -1.0, tz], 0.11, 0.11, 5, [0.22,0.25,0.28]);
    addLimbSegment(baseWorld, 'solid', [ -5.98, -2.0, tz], [ -7.4, -1.0, tz], 0.11, 0.11, 5, [0.22,0.25,0.28]);
    if (Math.abs(tz) % 20 === 4) {
      addBox(baseWorld, 'solid', -10.0, -1.16, tz, 0.44, 0.12, 2.4, [0.22,0.24,0.26]);
      addBox(baseWorld, 'solid', -10.0, -1.24, tz, 0.28, 0.12, 2.2, [1.0,0.72,0.34], { emissive: 0.92 });
    }
    if (tz === -44 || tz === -84 || tz === -124) {
      addBox(baseWorld, 'solid', -6.06, -4.1, tz - 3.0, 0.28, 0.92, 0.56, [0.78,0.14,0.12]);
      addEllipsoid(baseWorld, 'solid', -6.12, -3.25, tz - 3.0, 0.18, 0.24, 0.18, 0, [0.12,0.58,1.0], 1.0, 7, 4);
      addBox(baseWorld, 'solid', -10.0, -1.45, tz - 3.0, 2.4, 0.44, 0.14, [0.06,0.58,0.28], { emissive: 0.85 });
    }
  }
  addCrate(-12.5, -5.8, -82.0, 2);
  // Exit stairs rising straight into Fulton Transit Hub Plaza (Z: -152 -> -166, Y: -5.8 -> 0) + Handrails
  addStairs(baseWorld, 'marble', -13.6, -6.4, -152.0, -166.0, -5.8, 0.0, 16, [0.58,0.58,0.55]);
  for (const hx of [-13.3, -6.7]) addLimbSegment(baseWorld, 'solid', [hx, -4.85, -152.2], [hx, 0.95, -165.8], 0.045, 0.045, 6, [0.76,0.80,0.84]);

  // --- F. UPPER EXTERIOR SHELL + WALKABLE 16F ROOF SETBACK TERRACE ---
  addBox(exteriorShell, 'marble', -27.5, 19.0, -6.4, 1.4, 12.0, 35.4, marble, { uvTile: 10 });
  addBox(exteriorShell, 'marble', -12.0, 19.0, -23.5, 32.0, 12.0, 1.4, marble, { uvTile: 10 });
  addBox(exteriorShell, 'marble', -22.2, 19.0, 11.2, 11.4, 12.0, 1.4, marble, { uvTile: 10 });
  addBox(exteriorShell, 'marble', -0.7,  19.0, 11.2, 9.6,  12.0, 1.4, marble, { uvTile: 10 });
  addBox(exteriorShell, 'towerWin', -25.4, 19.0, 14.5, 4.6, 12.0, 5.2, marble, { uvTile: 10 });
  addBox(exteriorShell, 'towerWin',  2.0,  19.0, 14.5, 4.2, 12.0, 5.2, marble, { uvTile: 10 });

  addBox(exteriorShell, 'marble', -11.5, 22.6, 15.0, 31.8, 2.1, 5.4, [0.92,0.87,0.78]);
  addBox(exteriorShell, 'marble', -11.5, 24.0, 15.4, 32.8, 0.8, 6.0, [0.96,0.92,0.84]);
  addGablePrism(exteriorShell, 'pediment', 'marble', -11.5, 24.4, 15.6, 28.0, 6.8, 4.2, [1,1,1], [0.84,0.79,0.69]);
  // Classical Coffered Ceiling Beams & Skylight Glow Strips inside NYSE Main Trading Floor
  for (const bz of [-16, -8, 0, 6]) {
    addBox(exteriorShell, 'marble', -12.0, 23.6, bz, 30.0, 1.1, 1.2, [0.88, 0.84, 0.76], { bottomFace: true });
  }
  for (const bx of [-20, -12, -4]) {
    addBox(exteriorShell, 'marble', bx, 23.6, -6.0, 1.1, 1.1, 32.0, [0.88, 0.84, 0.76], { bottomFace: true });
  }
  addBox(exteriorShell, 'solid', -12.0, 24.1, -4.0, 14.0, 0.16, 18.0, [1.0, 0.96, 0.86], { emissive: 0.38, bottomFace: true });
  // Ornate Suspended Brass & Warm-Glow Chandeliers hanging in the Grand NYSE Trading Hall (hidden cleanly in Int Cutaway!)
  for (const cz of [-4.2, 4.2]) {
    addCylinder(exteriorShell, 'solid', -12.0, 20.6, cz, 0.08, 0.08, 6.2, 6, [0.78, 0.62, 0.26]);
    addCylinder(exteriorShell, 'solid', -12.0, 17.4, cz, 2.6, 2.6, 0.24, 12, [0.84, 0.68, 0.30]);
    for (let li = 0; li < 6; li++) {
      const la = (li / 6) * Math.PI * 2;
      addBox(exteriorShell, 'solid', -12.0 + Math.cos(la)*2.35, 17.75, cz + Math.sin(la)*2.35, 0.36, 0.48, 0.36, [1.0, 0.93, 0.72], { emissive: 0.95 });
    }
  }

  addBox(exteriorShell, 'marble', -12.0, 24.8, -6.4, 32.0, 0.8, 35.4, warmStone, { bottomFace: true });
  addBox(exteriorShell, 'marble', -11.5, 26.2, 11.6, 31.0, 2.4, 2.0, marble);
  addGablePrism(exteriorShell, 'copper', 'copper', -11.5, 25.2, -3.5, 25.0, 5.2, 23.0, [0.95,1,0.96], [1,1,1]);
  addBox(exteriorShell, 'porticoGlass', -11.5, 30.6, -3.5, 4.4, 1.0, 19.0, [0.85,0.95,1.0]);
  addBox(exteriorShell, 'towerWin', -17.5, 30.2, -16.5, 14.5, 10.2, 11.5, [0.94,0.95,0.97], { uvTile: 9 });

  // 11 Wall Street 20-Story Stepped Tower WITH WALKABLE 16F ROOF TERRACE (Y = 62.5!)
  const twX = 14.0, twZ = -5.0;
  addBox(exteriorShell, 'towerWin', twX, 19.0, twZ, 20.0, 12.0, 38.0, marble, { uvTile: 13 });
  addBox(exteriorShell, 'marble',   twX, 25.4, twZ, 21.4, 1.2,  39.4, [0.95,0.92,0.86]);
  addBox(exteriorShell, 'towerWin', twX, 43.5, twZ - 1.5, 19.6, 35.0, 33.0, marble, { uvTile: 14 });
  addBox(exteriorShell, 'marble',   twX, 54.5, twZ - 1.5, 20.4, 0.9,  33.8, [0.94,0.90,0.83]);
  // 16F Setback Roof Terrace Deck (Y = 62.5m)
  addBox(exteriorShell, 'marble',   twX, 61.8, twZ - 1.5, 21.2, 1.4,  34.6, [0.96,0.93,0.86]);
  addBox(exteriorShell, 'solid',    twX, 62.52, twZ - 1.5, 19.6, 0.16, 33.0, [0.64,0.42,0.31]);
  floorZones.push({ minX: 4.5, maxX: 23.5, minZ: -22.5, maxZ: 10.5, y0: 62.5, y1: 62.5, axis: null });
  // Stone Parapet Railings around 16F Roof Terrace so player can safely walk around it!
  addBox(exteriorShell, 'marble', twX,  63.2,  10.3, 19.8, 1.4, 0.7, warmStone, { collide: true });
  addBox(exteriorShell, 'marble', twX,  63.2, -22.5, 19.8, 1.4, 0.7, warmStone, { collide: true });
  addBox(exteriorShell, 'marble', 4.5,  63.2,  -6.0, 0.7,  1.4, 33.4, warmStone, { collide: true });
  addBox(exteriorShell, 'marble', 23.5, 63.2,  -6.0, 0.7,  1.4, 33.4, warmStone, { collide: true });
  // Rooftop Elevator Penthouse Door (X=7.5, Z=5.8, Y=62.5)
  addBox(exteriorShell, 'solid', 7.5, 64.5, 5.4, 3.0, 4.0, 1.2, [0.22, 0.25, 0.28], { collide: true });
  // Painted 16F Rooftop Minicopter Helipad ("H") on East South Terrace (X=19.2, Z=5.2, Y=62.60)
  {
    const hx = 19.2, hz = 5.2, hy = 62.61;
    addCylinder(exteriorShell, 'solid', hx, hy, hz, 3.3, 3.3, 0.04, 16, [0.16, 0.18, 0.22]);
    addBox(exteriorShell, 'solid', hx - 0.95, hy + 0.03, hz, 0.32, 0.03, 2.3, [0.98, 0.80, 0.14], { emissive: 0.75 });
    addBox(exteriorShell, 'solid', hx + 0.95, hy + 0.03, hz, 0.32, 0.03, 2.3, [0.98, 0.80, 0.14], { emissive: 0.75 });
    addBox(exteriorShell, 'solid', hx,        hy + 0.03, hz, 1.9,  0.03, 0.32,[0.98, 0.80, 0.14], { emissive: 0.75 });
    for (const [bx, bz] of [[-2.6,-2.6],[2.6,-2.6],[-2.6,2.6],[2.6,2.6]]) {
      addEllipsoid(exteriorShell, 'solid', hx + bx, hy + 0.16, hz + bz, 0.14, 0.14, 0.14, 0, [1.0, 0.76, 0.14], 1.0, 6, 4);
    }
  }

  // Upper Setbacks above Terrace (shifted slightly north so South Roof Deck Z: 5.5..10.2 is wide open!)
  addBox(exteriorShell, 'towerWin', twX, 68.0, twZ - 5.5, 15.6, 11.0, 20.5, marble, { collide: true, uvTile: 12 });
  addBox(exteriorShell, 'marble',   twX, 73.8, twZ - 5.5, 16.6, 1.1,  21.5, [0.95,0.92,0.85]);
  addBox(exteriorShell, 'towerWin', twX, 78.2, twZ - 5.5, 12.0, 8.0,  16.0, marble, { uvTile: 10 });
  addBox(exteriorShell, 'marble',   twX, 82.4, twZ - 5.5, 12.8, 0.9,  17.0, [0.95,0.92,0.85]);
  addHippedRoof(exteriorShell, 'copper', twX, 82.9, twZ - 5.5, 11.8, 15.8, 6.8, 10.6, 3.8, [1,1,1]);
  // Rooftop HVAC & Mechanical Cooling Units on 11 Wall Setback Terraces
  addBox(exteriorShell, 'solid', 19.5, 63.6, -17.5, 3.2, 2.0, 4.2, [0.58, 0.61, 0.64]);
  addCylinder(exteriorShell, 'solid', 19.5, 64.9, -17.5, 1.1, 1.1, 0.6, 8, [0.22, 0.25, 0.28]);
  addBox(exteriorShell, 'solid', 8.5, 63.5, -18.0, 2.8, 1.8, 3.2, [0.55, 0.58, 0.61]);

  // --- G. NYSE EXTERIOR LED TICKER HOUSING & PLAZA CRATES ---
  // Sleek dark LED ticker backing housing on NYSE entablature (animated ticker marquee drawn in main.js)
  addBox(exteriorShell, 'solid', -11.5, 22.45, 17.75, 23.2, 1.55, 0.25, [0.08,0.10,0.13]);
  addCrate(-21.5, 1.2, 13.5, 2);
  addCrate(-1.5,  1.2, 13.5, 2);
}

// =========================================================================
// 6. LOWER MANHATTAN MONUMENTS (FED RESERVE, WTC, FULTON, TRINITY, BULL, HARBOR)
// =========================================================================
// Exact 4 Open Subway Stairwell Cutouts punched cleanly through BOTH the Y=0.0 Manhattan Ground Slab & Y=0.24 Sidewalks!
const SUBWAY_STAIR_HOLES = [
  { x0: 26.8,  x1: 32.2,  z0: 3.4,    z1: 18.4   }, // Wall St & Broad St MTA Street Subway Stairwell
  { x0: -92.2, x1: -85.8, z0: 3.8,    z1: 18.2   }, // Trinity Church B1 West Subway Stairwell
  { x0: -13.8, x1: -6.2,  z0: -166.2, z1: -151.8 }, // Fulton Transit Hub B1 North Subway Stairwell
  { x0: 17.5,  x1: 22.1,  z0: -8.2,   z1: 6.2    }  // 11 Wall St Internal Lobby-to-B1 Stairwell
];

function buildManhattanWorld() {
  if (typeof initRustOceanMesh === 'function') {
    initRustOceanMesh([MANHATTAN_POLY, BROOKLYN_POLY, JERSEY_POLY], WATERFRONT_PIERS, pointInPoly, distPointToSeg);
  }
  addPolyIsland(baseWorld, MANHATTAN_POLY, 0.0, 3.2, [0.35,0.35,0.33], [0.25,0.24,0.22], SUBWAY_STAIR_HOLES);
  addPolyIsland(baseWorld, BROOKLYN_POLY,  0.0, 3.2, [0.31,0.31,0.29], [0.22,0.22,0.20]);
  addPolyIsland(baseWorld, JERSEY_POLY,    0.0, 3.2, [0.31,0.31,0.29], [0.22,0.22,0.20]);
  floorZones.push({ minX: -400, maxX: 525, minZ: -400, maxZ: 400, y0: 0.0, y1: 0.0, axis: null, isGround: true });
  // Tiled concrete retaining side walls lining all 3 sunken MTA street subway stairwells down to B1 (Y=-5.8m)!
  for (const h of SUBWAY_STAIR_HOLES.slice(0, 3)) {
    const cx = (h.x0 + h.x1) * 0.5, cz = (h.z0 + h.z1) * 0.5, d = h.z1 - h.z0, w = h.x1 - h.x0;
    addBox(baseWorld, 'subwayTile', h.x0 - 0.18, -2.9, cz, 0.36, 6.2, d + 0.4, [0.82, 0.85, 0.83], { uvTile: 4 });
    addBox(baseWorld, 'subwayTile', h.x1 + 0.18, -2.9, cz, 0.36, 6.2, d + 0.4, [0.82, 0.85, 0.83], { uvTile: 4 });
    // Warm overhead stairwell fluorescent strip lighting the descent into B1 Subway!
    addBox(baseWorld, 'solid', cx, -0.35, cz, w - 1.2, 0.08, 0.28, [1.0, 0.94, 0.78], { emissive: 0.95 });
  }
  addCylinder(baseWorld, 'solid', -40, 0.06, 246, 68, 72, 0.14, 18, [0.29,0.37,0.24]);

  // Detailed Lower Manhattan Coastline, Granite Seawall Promenade, Railings, Rip-Rap & Finger Piers!
  buildCoastlineDetails();

  // Step 63: Architectural Brooklyn Bridge (Pointed Gothic Twin-Arch Towers, Open Steel X-Braced Side Trusses, 4 Catenary Cables & Diagonal Fan-Stay Web) + Manhattan Bridge!
  BRIDGES.forEach((b, idx) => {
    const len = b.x2 - b.x1, mx = (b.x1 + b.x2) / 2, mz = b.z1, deckY = b.deckY;
    const isBK = (idx === 0);
    const towerCol  = isBK ? [0.68, 0.63, 0.56] : [0.34, 0.48, 0.58];
    const trimCol   = isBK ? [0.78, 0.74, 0.67] : [0.44, 0.58, 0.68];
    const capCol    = isBK ? [0.46, 0.43, 0.39] : [0.24, 0.36, 0.46];
    const steelCol  = isBK ? [0.36, 0.38, 0.40] : [0.28, 0.42, 0.52];
    const cableCol  = isBK ? [0.64, 0.66, 0.68] : [0.46, 0.56, 0.64];

    // Single clean elevated asphalt roadway deck rotated 90° so double-yellow & dashed white lanes run LENGTHWISE
    addBox(baseWorld, 'asphalt', mx, deckY - 0.6, mz, b.w, 1.2, len, [0.88, 0.88, 0.88], { rotY: Math.PI / 2, uvTile: b.w });
    // Underside steel box-girder deck apron
    addBox(baseWorld, 'solid', mx, deckY - 1.45, mz, len, 0.65, b.w - 0.4, steelCol);

    // Open Architectural Steel X-Braced Side Trusses (replaces opaque solid wall so East River & skyline shine through!)
    for (const sgn of [-1, 1]) {
      const rz = mz + sgn * (b.w / 2 - 0.22);
      // Low granite/steel curb + bottom & top steel truss chords
      addBox(baseWorld, 'marble', mx, deckY + 0.22, rz, len, 0.44, 0.44, trimCol, { uvTile: 10 });
      addBox(baseWorld, 'solid',  mx, deckY + 2.02, rz, len, 0.16, 0.24, steelCol);
      addBox(baseWorld, 'solid',  mx, deckY + 1.18, rz, len, 0.08, 0.14, steelCol);
      // Invisible safety guardrail collider along full span so cars/players never fall off
      colliders.push({ minX: b.x1, maxX: b.x2, minZ: rz - 0.28, maxZ: rz + 0.28, minY: deckY, maxY: deckY + 2.2 });
      const bays = isBK ? 30 : 26;
      const bayW = len / bays;
      for (let bi = 0; bi <= bays; bi++) {
        const px = b.x1 + bi * bayW;
        addBox(baseWorld, 'solid', px, deckY + 1.22, rz, 0.16, 1.65, 0.20, steelCol);
        if (bi < bays) {
          const xNext = px + bayW;
          addLimbSegment(baseWorld, 'solid', [px, deckY + 0.44, rz], [xNext, deckY + 1.98, rz], 0.055, 0.055, 4, steelCol);
          addLimbSegment(baseWorld, 'solid', [px, deckY + 1.98, rz], [xNext, deckY + 0.44, rz], 0.055, 0.055, 4, steelCol);
        }
      }
    }

    // Twin Neo-Gothic Pointed-Arch Suspension Towers at 28% & 72% span (drive & walk THROUGH the twin pointed arches!)
    const t1X = b.x1 + len * 0.28, t2X = b.x1 + len * 0.72, topY = isBK ? 56.5 : 54.0;
    for (const tx of [t1X, t2X]) {
      // 3 Vertical Granite/Steel Piers (North outer, Center median spine, South outer) from East River water to topY
      addBox(baseWorld, 'marble', tx, topY * 0.5 - 1.0, mz - b.w / 2 - 1.8, 6.6, topY + 2.0, 3.6, towerCol, { collide: true, uvTile: 10 });
      addBox(baseWorld, 'marble', tx, topY * 0.5 - 1.0, mz,                 6.2, topY + 2.0, 1.3, towerCol, { collide: true, uvTile: 10 });
      addBox(baseWorld, 'marble', tx, topY * 0.5 - 1.0, mz + b.w / 2 + 1.8, 6.6, topY + 2.0, 3.6, towerCol, { collide: true, uvTile: 10 });
      // Stepped Neo-Gothic buttress pilasters on outer & center piers (adds architectural shadow depth!)
      if (isBK) {
        for (const pz of [mz - b.w / 2 - 1.8, mz, mz + b.w / 2 + 1.8]) {
          addBox(baseWorld, 'marble', tx, topY * 0.48, pz, 7.35, topY * 0.94, 1.15, trimCol, { uvTile: 10 });
        }
      }
      // Solid lower underwater caisson plinth below deckY - 1.2 + stepped granite collar
      addBox(baseWorld, 'marble', tx, (deckY - 1.2) * 0.5 - 1.0, mz, 8.2, deckY + 0.8, b.w + 8.4, towerCol, { uvTile: 10 });
      addBox(baseWorld, 'marble', tx, deckY - 1.0, mz, 8.8, 1.4, b.w + 9.2, trimCol, { uvTile: 10 });

      if (isBK) {
        // Sculpted Pointed Gothic Lancet Arches over BOTH carriageways (Y = 30.0m -> Pointed Apex Y = 44.8m!)
        const archBaseY = 30.0, archApexY = 44.8, archSteps = 7;
        for (const aCenter of [mz - 4.25, mz + 4.25]) {
          const halfSpan = 3.55;
          for (let ai = 0; ai < archSteps; ai++) {
            const u0 = ai / archSteps, u1 = (ai + 1) / archSteps;
            const yBand = archBaseY + (u0 + u1) * 0.5 * (archApexY - archBaseY);
            const hBand = (archApexY - archBaseY) / archSteps + 0.16;
            // Pointed Gothic curve: opening narrows gracefully to a sharp lancet apex
            const openHalf = halfSpan * Math.pow(1.0 - u0 * 0.92, 0.72);
            const spandrelW = Math.max(0.25, halfSpan - openHalf);
            if (spandrelW > 0.26) {
              addBox(baseWorld, 'marble', tx, yBand, aCenter - halfSpan + spandrelW * 0.5, 6.2, hBand, spandrelW, towerCol, { uvTile: 8 });
              addBox(baseWorld, 'marble', tx, yBand, aCenter + halfSpan - spandrelW * 0.5, 6.2, hBand, spandrelW, towerCol, { uvTile: 8 });
            }
          }
          // Limestone Gothic keystone & recessed arch hood trim
          addBox(baseWorld, 'marble', tx, archApexY + 0.7, aCenter, 6.7, 1.3, 1.4, trimCol, { uvTile: 6 });
        }
        // Upper Spandrel Attics & Tiered Neo-Gothic Cornice Crown (Y = 44.8m .. 58.2m)
        addBox(baseWorld, 'marble', tx, 50.6, mz, 6.4, 11.8, b.w + 7.2, towerCol, { uvTile: 10 });
        addBox(baseWorld, 'marble', tx, 54.4, mz, 7.1, 1.1,  b.w + 8.0, trimCol,  { uvTile: 8 });
        addBox(baseWorld, 'solid',  tx, topY + 0.8, mz, 7.6, 1.8, b.w + 8.6, capCol);
        addBox(baseWorld, 'marble', tx, topY + 2.0, mz, 6.8, 0.8, b.w + 7.6, trimCol);
      } else {
        // Step 119 (Nano Banana): Authentic Powder-Blue Beaux-Arts Open Steel X-Braced Manhattan Bridge Towers!
        const blueSteel = [0.28, 0.45, 0.56], blueHi = [0.42, 0.60, 0.72], blueDark = [0.18, 0.30, 0.40];
        // Open arched portal beams spanning BOTH carriageways (Y = 32..36 & 46..51) + X-bracing diagonals!
        addBox(baseWorld, 'solid', tx, 34.5, mz, 4.8, 3.2, b.w + 6.4, blueSteel);
        addBox(baseWorld, 'solid', tx, 49.0, mz, 5.2, 4.2, b.w + 6.8, blueSteel);
        addBox(baseWorld, 'solid', tx, 51.6, mz, 6.2, 1.1, b.w + 8.0, blueHi); // Beaux-Arts cornice crown
        for (const pz of [mz - b.w / 2 - 1.8, mz, mz + b.w / 2 + 1.8]) {
          // Decorative Beaux-Arts corner turret pinnacles crowning each steel tower pier!
          addBox(baseWorld, 'solid', tx, 54.4, pz, 3.8, 4.2, 2.8, blueSteel);
          addCylinder(baseWorld, 'solid', tx, 57.6, pz, 0.35, 1.85, 2.4, 8, blueDark);
        }
        // Horizontal X-braced steel lattice web inside upper portal bays
        for (const aCenter of [mz - 4.25, mz + 4.25]) {
          addLimbSegment(baseWorld, 'solid', [tx, 36.2, aCenter - 3.0], [tx, 47.0, aCenter + 3.0], 0.24, 0.24, 5, blueHi);
          addLimbSegment(baseWorld, 'solid', [tx, 47.0, aCenter - 3.0], [tx, 36.2, aCenter + 3.0], 0.24, 0.24, 5, blueHi);
        }
      }
      // Aviation warning red beacon lights atop each bridge tower
      addEllipsoid(baseWorld, 'solid', tx, topY + 3.0, mz, 0.55, 0.55, 0.55, 0, [1.0, 0.16, 0.12], 1.0, 6, 4);
    }

    // Authentic Parabolic Catenary Suspension Cables (4 cables on Brooklyn Bridge!), Vertical Suspenders & Iconic Diagonal Fan-Stay Web!
    const cableYAt = (x) => {
      if (x <= t1X) {
        const u = Math.max(0, (x - b.x1) / (t1X - b.x1));
        return deckY + 2.4 + (topY - deckY - 2.4) * (u * u * 0.65 + u * 0.35);
      } else if (x <= t2X) {
        const u = ((x - t1X) / (t2X - t1X)) * 2.0 - 1.0;
        return (deckY + 5.6) + (topY - (deckY + 5.6)) * (u * u);
      } else {
        const u = Math.max(0, (b.x2 - x) / (b.x2 - t2X));
        return deckY + 2.4 + (topY - deckY - 2.4) * (u * u * 0.65 + u * 0.35);
      }
    };
    const steps = isBK ? 28 : 24;
    const cableSides = [-b.w / 2 + 0.35, -1.15, 1.15, b.w / 2 - 0.35];
    for (const side of cableSides) {
      const cz = mz + side;
      const isOuter = Math.abs(side) > 4.0;
      for (let i = 0; i < steps; i++) {
        const xa = b.x1 + (len * i) / steps;
        const xb = b.x1 + (len * (i + 1)) / steps;
        const ya = cableYAt(xa), yb = cableYAt(xb);
        addLimbSegment(baseWorld, 'solid', [xa, ya, cz], [xb, yb, cz], isOuter ? 0.30 : 0.22, isOuter ? 0.30 : 0.22, 5, cableCol);
        // Vertical suspender ropes from main cables down to the side trusses
        if (isOuter && i > 0 && i < steps && Math.abs(xa - t1X) > 4.2 && Math.abs(xa - t2X) > 4.2) {
          addLimbSegment(baseWorld, 'solid', [xa, ya, cz], [xa, deckY + 2.0, cz], 0.065, 0.065, 4, cableCol);
        }
      }
      // Signature Brooklyn Bridge Diagonal Fan-Stay Cable Web radiating from BOTH Gothic Tower Crowns!
      if (isBK && isOuter) {
        for (const tx of [t1X, t2X]) {
          for (const dOff of [-52, -40, -28, -18, 18, 28, 40, 52]) {
            const dxTarget = tx + dOff;
            if (dxTarget <= b.x1 + 3 || dxTarget >= b.x2 - 3) continue;
            addLimbSegment(baseWorld, 'solid', [tx, topY - 1.5, cz], [dxTarget, deckY + 2.0, cz], 0.045, 0.045, 4, cableCol);
          }
        }
      }
    }
  });

  // Reusable Drivable & Walkable Bridge Approach Viaduct Builder (Smooth asphalt slope, Romanesque granite arches, solid parapets & zero bumper snag!)
  const addBridgeViaductRamp = (x0, x1, y0, y1, zCenter, halfW, stone, rail) => {
    const zN = zCenter - halfW, zS = zCenter + halfW;
    const dx = x1 - x0, dy = y1 - y0, slopeLen = Math.hypot(dx, dy) || 1;
    const nx = -dy / slopeLen, ny = dx / slopeLen;
    const tileV = Math.max(2.0, Math.abs(dx) / 14.0);
    // Smooth sloped asphalt roadway surface (double-yellow & dashed white lanes run straight up/down ramp!)
    pushQ(baseWorld.asphalt, [x0, y0, zS], [x1, y1, zS], [x1, y1, zN], [x0, y0, zN], [nx, ny, 0], [0,0],[0,tileV],[1,tileV],[1,0], [0.88,0.88,0.88]);
    // Outer granite masonry walls grounded cleanly to Y=0
    pushQ(baseWorld.marble, [x0, 0, zN], [x1, 0, zN], [x1, y1 + 1.0, zN], [x0, y0 + 1.0, zN], [0, 0, -1], [0,0],[5,0],[5,1.6],[0,0.1], stone);
    pushQ(baseWorld.marble, [x1, 0, zS], [x0, 0, zS], [x0, y0 + 1.0, zS], [x1, y1 + 1.0, zS], [0, 0,  1], [0,0],[5,0],[5,0.1],[0,1.6], stone);
    // Inner parapet walls & sloped granite copings
    pushQ(baseWorld.marble, [x1, y1, zN + 0.55], [x0, y0, zN + 0.55], [x0, y0 + 1.0, zN + 0.55], [x1, y1 + 1.0, zN + 0.55], [0, 0,  1], [0,0],[5,0],[5,0.2],[0,0.2], rail);
    pushQ(baseWorld.marble, [x0, y0, zS - 0.55], [x1, y1, zS - 0.55], [x1, y1 + 1.0, zS - 0.55], [x0, y0 + 1.0, zS - 0.55], [0, 0, -1], [0,0],[5,0],[5,0.2],[0,0.2], rail);
    pushQ(baseWorld.marble, [x0, y0 + 1.0, zN + 0.55], [x1, y1 + 1.0, zN + 0.55], [x1, y1 + 1.0, zN], [x0, y0 + 1.0, zN], [nx, ny, 0], [0,0],[5,0],[5,0.1],[0,0.1], rail);
    pushQ(baseWorld.marble, [x0, y0 + 1.0, zS], [x1, y1 + 1.0, zS], [x1, y1 + 1.0, zS - 0.55], [x0, y0 + 1.0, zS - 0.55], [nx, ny, 0], [0,0],[5,0],[5,0.1],[0,0.1], rail);
    // 10-stepped solid parapet & under-ramp masonry colliders (blocks side clipping while clearing a car's 1.85m front bumper!)
    for (let si = 0; si < 10; si++) {
      const sx0 = x0 + dx * (si / 10), sx1 = x0 + dx * ((si + 1) / 10);
      const yA = y0 + dy * (si / 10), yB = y0 + dy * ((si + 1) / 10);
      const yMin = Math.min(yA, yB), yMax = Math.max(yA, yB);
      colliders.push({ minX: sx0, maxX: sx1, minZ: zN - 0.2, maxZ: zN + 0.65, minY: 0, maxY: yMax + 1.4 });
      colliders.push({ minX: sx0, maxX: sx1, minZ: zS - 0.65, maxZ: zS + 0.2, minY: 0, maxY: yMax + 1.4 });
      if (yMin > 2.2) colliders.push({ minX: sx0, maxX: sx1, minZ: zN + 0.6, maxZ: zS - 0.6, minY: 0, maxY: yMin - 1.25 });
    }
    // Romanesque buttress piers & recessed masonry arches along both flanks
    const pierSteps = Math.max(3, Math.floor(Math.abs(dx) / 9.5));
    for (let pi = 1; pi < pierSteps; pi++) {
      const u = pi / pierSteps;
      const px = x0 + dx * u, pierH = Math.max(2.0, y0 + dy * u);
      for (const pz of [zN - 0.2, zS + 0.2]) {
        addBox(baseWorld, 'marble', px, pierH * 0.5, pz, 2.2, pierH, 1.3, [stone[0] * 0.88, stone[1] * 0.87, stone[2] * 0.86], { uvTile: 8 });
      }
      if (pierH > 4.2) {
        const ax = px + (dx / pierSteps) * 0.5;
        const archH = Math.max(1.8, Math.min(pierH, y0 + dy * ((pi + 1) / pierSteps)) - 2.2);
        for (const pz of [zN - 0.05, zS + 0.05]) {
          addBox(baseWorld, 'solid', ax, archH * 0.5, pz, Math.abs(dx / pierSteps) * 0.58, archH, 0.3, [0.16, 0.16, 0.18]);
        }
      }
    }
    floorZones.push({ minX: x0, maxX: x1, minZ: zN - 0.2, maxZ: zS + 0.2, y0, y1, axis: 'x' });
  };

  // 1. BROOKLYN BRIDGE (Z=-146): West Ramp (Water St -> Span) + Span + East Ramp (Span -> Brooklyn DUMBO Blvd!)
  addBridgeViaductRamp(143.5, 186.0, 0.16, 16.02, -146.0, 7.8, [0.66, 0.62, 0.56], [0.74, 0.70, 0.63]);
  addBridgeViaductRamp(392.0, 449.0, 16.02, 0.16, -146.0, 7.8, [0.66, 0.62, 0.56], [0.74, 0.70, 0.63]);
  addBox(baseWorld, 'marble', 206.0, 7.6, -146.0, 7.5, 15.2, 18.2, [0.64, 0.60, 0.54], { collide: true, uvTile: 10 }); // Manhattan Anchorage Pier (East of South St!)
  addBox(baseWorld, 'marble', 389.0, 7.6, -146.0, 7.5, 15.2, 18.2, [0.64, 0.60, 0.54], { collide: true, uvTile: 10 }); // Brooklyn DUMBO Anchorage Pier!
  floorZones.push({ minX: 186.0, maxX: 392.0, minZ: -154.0, maxZ: -138.0, y0: 16.0, y1: 16.0, axis: null });

  // 2. MANHATTAN BRIDGE (Z=-245): Smooth 57m East Viaduct Ramp matching Brooklyn Bridge (zero ski-jump drop!)
  addBridgeViaductRamp(143.5, 195.0, 0.16, 16.02, -245.0, 7.8, [0.46, 0.54, 0.60], [0.56, 0.64, 0.70]);
  addBridgeViaductRamp(392.0, 449.0, 16.02, 0.16, -245.0, 7.8, [0.46, 0.54, 0.60], [0.56, 0.64, 0.70]);
  addBox(baseWorld, 'marble', 206.0, 7.6, -245.0, 7.5, 15.2, 18.2, [0.44, 0.52, 0.58], { collide: true, uvTile: 10 }); // Manhattan North Anchorage Pier
  addBox(baseWorld, 'marble', 389.0, 7.6, -245.0, 7.5, 15.2, 18.2, [0.44, 0.52, 0.58], { collide: true, uvTile: 10 }); // Brooklyn North Anchorage Pier
  floorZones.push({ minX: 195.0, maxX: 392.0, minZ: -253.0, maxZ: -237.0, y0: 16.0, y1: 16.0, axis: null });

  // 2B. Step 119 (Nano Banana Bridges): Overhead Galvanized Steel Highway Sign Gantries spanning BOTH Bridge Connectors (DUMBO & Manhattan)!
  const addBridgeGantry = (gx, gz, texKey, faceEast) => {
    const galv = [0.54, 0.58, 0.62], galvDark = [0.34, 0.38, 0.42];
    for (const sgn of [-1, 1]) {
      addCylinder(baseWorld, 'solid', gx, 4.4, gz + sgn * 8.6, 0.24, 0.30, 8.8, 8, galv);
      addBox(baseWorld, 'solid', gx, 0.55, gz + sgn * 8.6, 0.85, 1.1, 0.85, [0.64, 0.63, 0.60]); // Concrete plinth
    }
    // Overhead open truss cross-beam
    addBox(baseWorld, 'solid', gx, 7.9, gz, 0.36, 0.22, 17.6, galv);
    addBox(baseWorld, 'solid', gx, 8.8, gz, 0.36, 0.22, 17.6, galv);
    for (let tz = -7.8; tz <= 7.8; tz += 2.6) {
      addBox(baseWorld, 'solid', gx, 8.35, gz + tz, 0.24, 0.90, 0.14, galvDark);
    }
    // Double-sided reflective NYC DOT Interstate-Green Bridge Signboard
    addBox(baseWorld, 'solid', gx, 7.95, gz, 0.18, 2.35, 9.8, galvDark);
    addBox(baseWorld, texKey, gx + (faceEast ? 0.12 : -0.12), 7.95, gz, 0.06, 2.22, 9.5, [1, 1, 1], { uvStretch: true, emissive: 0.32 });
    addBox(baseWorld, texKey, gx + (faceEast ? -0.12 : 0.12), 7.95, gz, 0.06, 2.22, 9.5, [1, 1, 1], { uvStretch: true, emissive: 0.32 });
  };
  addBridgeGantry(446.2, -146.0, 'bridgeGantryBK', true);  // DUMBO -> Brooklyn Bridge entry gantry
  addBridgeGantry(446.2, -245.0, 'bridgeGantryMH', true);  // DUMBO -> Manhattan Bridge entry gantry
  addBridgeGantry(146.2, -146.0, 'bridgeGantryBK', false); // Manhattan -> Brooklyn Bridge entry gantry
  addBridgeGantry(146.2, -245.0, 'bridgeGantryMH', false); // Manhattan -> Manhattan Bridge entry gantry

  // 3. BROOKLYN DUMBO WATERFRONT DESTINATION PLAZA, BROOKLYN BRIDGE PARK & BRICK WAREHOUSE DISTRICT (X: 372..516, Z: -275..-115)
  // Gives BOTH bridges a real, lush, drivable Brooklyn waterfront destination & seamless two-bridge NYC connectors!
  {
    const brickD = [0.64, 0.34, 0.26], brickW = [0.56, 0.30, 0.24], stoneD = [0.74, 0.72, 0.68];
    // Raised DUMBO Waterfront Granite Sidewalk Promenade flanking DUMBO Waterfront Blvd (East side X: 467..514)
    addBox(baseWorld, 'sidewalk', 490.5, 0.12, -195.0, 47.0, 0.24, 156.0, [0.90, 0.89, 0.86], { uvTile: 6 });
    addBox(baseWorld, 'solid',    467.2, 0.14, -195.0, 0.4,  0.28, 156.0, [0.72, 0.71, 0.68]);
    floorZones.push({ minX: 467.0, maxX: 514.0, minZ: -273.0, maxZ: -117.0, y0: 0.24, y1: 0.24, axis: null });

    // Step 119 (Nano Banana): Seamless Flush Bridge-to-DUMBO Junction Boxes + Crisp NYC Zebra Crosswalks + Live Traffic Signals!
    for (const bz of [-146.0, -245.0]) {
      // Flush matte dark-asphalt landing junction pad (top = 0.172m, barely +1.6cm above Blvd — zero floating step!)
      addBox(baseWorld, 'solid', 458.0, 0.160, bz, 18.2, 0.024, 16.4, [0.18, 0.19, 0.21]);
      // Crisp white NYC Zebra Crosswalks + White Stop Bars on North, South & West Bridge-Entry legs!
      for (const zOff of [-10.2, 10.2]) {
        for (let si = -3; si <= 3; si++) {
          addBox(baseWorld, 'solid', 458.0 + si * 2.15, 0.178, bz + zOff, 0.95, 0.018, 2.8, [0.93, 0.92, 0.88]);
        }
        addBox(baseWorld, 'solid', 458.0, 0.179, bz + zOff + Math.sign(zOff) * 2.2, 15.8, 0.018, 0.48, [0.95, 0.94, 0.90]);
      }
      for (let si = -3; si <= 3; si++) {
        addBox(baseWorld, 'solid', 447.8, 0.178, bz + si * 2.1, 2.6, 0.018, 0.95, [0.93, 0.92, 0.88]);
      }
      // Curb-aligned Live NYC DOT Cantilevered Traffic Signals at SE & NE corners of BOTH DUMBO bridge connectors!
      TRAFFIC_SIGNALS.push({ x: 468.2, z: bz + 9.4, armDx: -5.2, armDz: 0.0, axis: 'ns' });
      TRAFFIC_SIGNALS.push({ x: 468.2, z: bz - 9.4, armDx:  0.0, armDz: 4.8, axis: 'ew' });
    }

    // Step 119 (Nano Banana): BROOKLYN BRIDGE PARK & EMPIRE FULTON FERRY WATERFRONT (X: 374..449, Z: -268..-122)
    // Replaces bare beige concrete slab with lush emerald waterfront park lawns, granite seawall, iron railings, mature trees & 2 scenic piers!
    {
      // Main emerald waterfront lawn between Brooklyn Bridge (-146) and Manhattan Bridge (-245)
      addBox(baseWorld, 'parkGrass', 413.0, 0.13, -195.5, 68.0, 0.24, 82.0, [1.04, 1.12, 0.94], { uvTile: 12 });
      // Crisp granite West curb sidewalk along DUMBO Blvd between both bridge ramps (X: 445.5..449.0, Z: -236..-155)
      addBox(baseWorld, 'sidewalk', 447.2, 0.13, -195.5, 3.6, 0.26, 80.5, [0.88, 0.87, 0.84], { uvTile: 4 });
      addBox(baseWorld, 'solid',    448.9, 0.145, -195.5, 0.32, 0.29, 80.5, [0.72, 0.71, 0.68]);
      // Granite East River Seawall Promenade Walk (X: 375..384, Z: -262..-128) + low stone wall & wrought-iron railing!
      addBox(baseWorld, 'sidewalk', 379.5, 0.16, -195.0, 9.2, 0.32, 134.0, [0.82, 0.81, 0.78], { uvTile: 6 });
      addBox(baseWorld, 'marble',   374.6, 0.36, -195.0, 1.2, 0.72, 134.0, [0.64, 0.63, 0.60], { collide: true, uvTile: 8 }); // Seawall coping
      addBox(baseWorld, 'solid',    374.6, 1.14, -195.0, 0.10, 0.08, 134.0, [0.14, 0.16, 0.18]); // Iron top rail
      for (let rz = -258; rz <= -132; rz += 9.0) {
        addCylinder(baseWorld, 'solid', 374.6, 0.88, rz, 0.05, 0.06, 0.60, 6, [0.14, 0.16, 0.18]);
        if (Math.abs(rz + 195) % 18 < 2.0) {
          // Warm Victorian Harbor Globe Lamp along Brooklyn Bridge Park seawall!
          addCylinder(baseWorld, 'solid', 376.4, 2.0, rz, 0.07, 0.11, 3.6, 6, [0.12, 0.15, 0.16]);
          addEllipsoid(baseWorld, 'solid', 376.4, 4.02, rz, 0.22, 0.26, 0.22, 0, [1.0, 0.88, 0.56], 0.96, 8, 5);
        }
      }
      // Curved-feel park promenade walkway linking Empire Stores crossing (-195) straight to the East River seawall
      addBox(baseWorld, 'dirtTrail', 414.5, 0.258, -195.5, 62.0, 0.04, 6.2, [0.92, 0.90, 0.86], { uvTile: 8 });
      // Low carved sandstone park entry piers & benches framing the lawn
      for (const pz of [-201.5, -189.5]) {
        addBox(baseWorld, 'marble', 445.0, 0.82, pz, 1.15, 1.24, 1.15, stoneD, { collide: true });
        addBox(baseWorld, 'solid',  445.0, 1.50, pz, 1.28, 0.14, 1.28, [0.64, 0.62, 0.58]);
      }
      for (const [bx, bz] of [[422, -191.5], [404, -191.5], [422, -199.5], [404, -199.5], [381.8, -176], [381.8, -214]]) {
        addBox(baseWorld, 'solid', bx, 0.60, bz, 2.1, 0.10, 0.54, [0.46, 0.30, 0.18]);
        addBox(baseWorld, 'solid', bx, 0.92, bz + 0.22, 2.1, 0.42, 0.08, [0.46, 0.30, 0.18]);
      }
      // 2 Scenic Timber-and-Granite Brooklyn Bridge Park Waterfront Piers jutting into the East River!
      for (const pz of [-172.0, -218.0]) {
        addBox(baseWorld, 'pierDeck', 358.0, 0.52, pz, 34.0, 0.46, 8.6, [0.84, 0.78, 0.68], { uvTile: 4 });
        addBox(baseWorld, 'solid',    358.0, 0.98, pz - 4.2, 34.0, 0.08, 0.10, [0.16, 0.18, 0.20]);
        addBox(baseWorld, 'solid',    358.0, 0.98, pz + 4.2, 34.0, 0.08, 0.10, [0.16, 0.18, 0.20]);
        floorZones.push({ minX: 341.0, maxX: 375.5, minZ: pz - 4.2, maxZ: pz + 4.2, y0: 0.75, y1: 0.75, axis: null });
        for (const lx of [345.0, 358.0, 370.0]) {
          addCylinder(baseWorld, 'solid', lx, 2.15, pz - 3.9, 0.06, 0.09, 2.9, 6, [0.14, 0.16, 0.18]);
          addEllipsoid(baseWorld, 'solid', lx, 3.72, pz - 3.9, 0.18, 0.22, 0.18, 0, [1.0, 0.88, 0.56], 0.96, 7, 4);
        }
      }
      // Mature Multi-Tone Golden-Hour Emerald & Autumn-Gold Trees framing Brooklyn Bridge Park & both bridge anchorages!
      const dumboTrees = [
        [434, -162, 1.85, [0.92, 1.12, 0.78]], [414, -160, 1.95, [1.34, 0.92, 0.38]], [394, -164, 1.82, [1.04, 1.16, 0.74]],
        [436, -182, 1.72, [0.86, 1.08, 0.76]], [400, -182, 1.80, [0.94, 1.12, 0.78]],
        [434, -228, 1.88, [1.28, 0.74, 0.36]], [414, -230, 1.92, [0.92, 1.12, 0.78]], [392, -226, 1.84, [1.06, 1.18, 0.72]],
        [436, -210, 1.76, [0.90, 1.10, 0.76]], [400, -210, 1.82, [1.36, 0.94, 0.38]],
        [432, -130, 1.78, [0.94, 1.12, 0.78]], [408, -130, 1.84, [1.30, 0.88, 0.40]], [432, -260, 1.80, [0.92, 1.10, 0.76]]
      ];
      dumboTrees.forEach(([tx, tz, sc, tint], idx) => {
        addLeafyTree(baseWorld, tx, 0.24, tz, sc, 7200 + idx, false, tint);
      });
      floorZones.push({ minX: 374.0, maxX: 449.5, minZ: -268.0, maxZ: -122.0, y0: 0.25, y1: 0.25, axis: null });
    }
    // Architectural Mullioned Loft Window Helper (replaces flat yellow stripes with real Brooklyn red-brick warehouse window bays!)
    const addDumboLoftWindows = (group, faceX, zCenter, spanD, yStart, yEnd, seed = 0) => {
      const bayCount = Math.max(4, Math.floor((spanD - 4.0) / 4.8));
      const stepZ = (spanD - 5.2) / bayCount;
      const z0 = zCenter - (spanD - 5.2) * 0.5 + stepZ * 0.5;
      for (let wy = yStart; wy < yEnd; wy += 4.3) {
        // Continuous subtle limestone belt-course sill across each floor
        addBox(group, 'marble', faceX - 0.08, wy - 1.22, zCenter, 0.24, 0.22, spanD - 1.8, stoneD, { uvTile: 8 });
        for (let bi = 0; bi < bayCount; bi++) {
          const wz = z0 + bi * stepZ;
          const hsh = Math.abs(Math.sin((bi + 1) * 12.9898 + wy * 78.233 + seed * 43.17) * 43758.5453) % 1;
          const lit = hsh > 0.38;
          const paneCol = lit ? (hsh > 0.78 ? [0.96, 0.80, 0.52] : [0.74, 0.62, 0.44]) : [0.16, 0.20, 0.26];
          // Recessed dark cast-iron frame + individual loft window glass + crisp mullions
          addBox(group, 'solid', faceX - 0.04, wy, wz, 0.14, 2.24, 2.56, [0.14, 0.15, 0.17]);
          addBox(group, 'solid', faceX - 0.09, wy, wz, 0.08, 1.98, 2.28, paneCol, { emissive: lit ? (hsh > 0.78 ? 0.34 : 0.16) : 0.0 });
          addBox(group, 'solid', faceX - 0.12, wy, wz, 0.06, 2.02, 0.10, [0.14, 0.15, 0.17]); // Center vertical mullion
          addBox(group, 'solid', faceX - 0.12, wy + 0.15, wz, 0.06, 0.10, 2.30, [0.14, 0.15, 0.17]); // Transom bar
          addBox(group, 'marble', faceX - 0.09, wy + 1.24, wz, 0.24, 0.26, 2.74, stoneD); // Limestone lintel header
        }
      }
    };

    // 3 Grounded Classic Red-Brick DUMBO Warehouses: North & South solid + Centerpiece ENTERABLE Empire Stores Loft, Café & Roof Helipad!
    const dumboSolid = [
      { x: 492, z: -245, w: 32, d: 34, h: 25, col: brickD, seed: 1 },
      { x: 492, z: -144, w: 32, d: 36, h: 23, col: brickD, seed: 2 }
    ];
    for (const db of dumboSolid) {
      addBox(baseWorld, 'marble',    db.x, 2.0, db.z, db.w + 0.6, 4.0, db.d + 0.6, [0.36, 0.34, 0.32], { uvTile: 8 });
      addBox(baseWorld, 'cafeBrick', db.x, db.h * 0.5 + 0.24, db.z, db.w, db.h, db.d, db.col, { collide: true, uvTile: 8 });
      addBox(baseWorld, 'marble',    db.x, db.h + 0.64, db.z, db.w + 1.0, 0.92, db.d + 1.0, stoneD);
      addDumboLoftWindows(baseWorld, db.x - db.w * 0.5, db.z, db.d, 6.8, db.h - 1.8, db.seed);
      // Rooftop stair bulkhead & classic NYC cedar water tower so the waterfront roofline feels authentic!
      addBox(baseWorld, 'cafeBrick', db.x + 3, db.h + 2.6, db.z - 4, 8.5, 4.0, 8.5, brickW, { uvTile: 6 });
      addCylinder(baseWorld, 'woodPanel', db.x - 5, db.h + 4.4, db.z + 6, 1.9, 2.0, 3.6, 10, [0.52, 0.38, 0.25]);
      addCylinder(baseWorld, 'solid', db.x - 5, db.h + 6.9, db.z + 6, 0.15, 2.2, 1.5, 10, [0.24, 0.26, 0.28]);
    }

    // Step 59: Enterable Brooklyn DUMBO Empire Stores Loft, Waterfront Espresso Café, 2F Gallery & Roof Helipad (X: 475..509, Z: -217..-173)
    {
      const lx = 492, lz = -195, roofY = 22.4;
      // 1F Warm Timber Loft Floor & Open Arched West Facade w/ Two Panoramic Riverfront Window Bays (Nano Banana Look-Dev!)
      addBox(baseWorld, 'woodPanel', lx, 0.26, lz, 33.4, 0.08, 43.4, [0.54, 0.38, 0.24], { uvTile: 4 });
      floorZones.push({ minX: 475.5, maxX: 508.5, minZ: -216.5, maxZ: -173.5, y0: 0.24, y1: 0.24, axis: null });
      // West Brick Piers framing the 5.6m center entrance + North (-211..-201) & South (-189..-179) panoramic windows!
      addBox(baseWorld, 'cafeBrick', 475.4, 2.94, -214.0, 0.8, 5.4, 6.0, brickW, { collide: true, uvTile: 4 });
      addBox(baseWorld, 'cafeBrick', 475.4, 2.94, -199.4, 0.8, 5.4, 3.2, brickW, { collide: true, uvTile: 4 });
      addBox(baseWorld, 'cafeBrick', 475.4, 2.94, -190.6, 0.8, 5.4, 3.2, brickW, { collide: true, uvTile: 4 });
      addBox(baseWorld, 'cafeBrick', 475.4, 2.94, -176.0, 0.8, 5.4, 6.0, brickW, { collide: true, uvTile: 4 });
      // Panoramic Window Sills, Headers & Crisp Dark-Iron Mullions overlooking Manhattan across the East River!
      for (const wz of [-206.0, -184.0]) {
        addBox(baseWorld, 'cafeBrick', 475.4, 0.72, wz, 0.8, 0.96, 10.0, brickW, { collide: true, uvTile: 4 });
        addBox(baseWorld, 'cafeBrick', 475.4, 5.14, wz, 0.8, 1.00, 10.0, brickW, { uvTile: 4 });
        addBox(baseWorld, 'solid',     475.4, 2.92, wz, 0.14, 0.10, 10.0, [0.12, 0.15, 0.18]);
        for (const mz of [-3.3, 0.0, 3.3]) {
          addBox(baseWorld, 'solid',   475.4, 2.92, wz + mz, 0.14, 3.45, 0.10, [0.12, 0.15, 0.18]);
        }
      }
      addBox(baseWorld, 'marble',    475.4, 5.10, -195.0, 1.0, 1.1, 6.2,  stoneD); // Entrance arch lintel
      addBox(baseWorld, 'solid',     474.9, 5.15, -195.0, 0.14, 0.72, 5.4, [0.98, 0.78, 0.26], { emissive: 0.92 }); // Illuminated "EMPIRE STORES LOFT" marquee
      // Exposed Warm Timber Ceiling Rafters across 1F Waterfront Café (visible from inside, pops off cleanly in Cutaway!)
      for (let rz = -212.0; rz <= -178.0; rz += 5.5) {
        addBox(exteriorShell, 'woodPanel', 484.5, 5.36, rz, 17.5, 0.26, 0.34, [0.34, 0.22, 0.13]);
      }
      // Perimeter 1F Solid Brick Walls (North, South, East)
      addBox(baseWorld, 'cafeBrick', lx, 2.94, -216.6, 34.0, 5.4, 0.8, brickW, { collide: true, uvTile: 6 });
      addBox(baseWorld, 'cafeBrick', lx, 2.94, -173.4, 34.0, 5.4, 0.8, brickW, { collide: true, uvTile: 6 });
      addBox(baseWorld, 'cafeBrick', 508.6, 2.94, lz, 0.8, 5.4, 44.0, brickW, { collide: true, uvTile: 6 });

      // Interior Warm Walnut Baseboards along DUMBO Loft 1F Perimeter Brick Walls
      addBox(baseWorld, 'solid', lx, 0.36, -216.14, 32.8, 0.20, 0.12, [0.22, 0.14, 0.09]);
      addBox(baseWorld, 'solid', lx, 0.36, -173.86, 32.8, 0.20, 0.12, [0.22, 0.14, 0.09]);
      addBox(baseWorld, 'solid', 508.14, 0.36, lz, 0.12, 0.20, 42.4, [0.22, 0.14, 0.09]);

      // Sculpted DUMBO Roasters Waterfront Espresso Bar (Fluted Walnut, Brass Footrail, 4 Barstools, Dual-Group Espresso Machine & Pastry Case!)
      {
        const bx = 490.5, bz = -181.8, brassD = [0.84, 0.68, 0.30], ironD = [0.14, 0.16, 0.20];
        addBox(baseWorld, 'solid',     bx, 0.254, bz, 8.15, 0.02, 1.95, [0.05, 0.06, 0.08]); // Contact shadow
        addBox(baseWorld, 'solid',     bx, 0.32,  bz, 7.42, 0.14, 1.24, ironD);              // Recessed kickplate
        addBox(baseWorld, 'marble',    bx, 0.84,  bz, 7.60, 0.94, 1.40, [0.22, 0.18, 0.16], { collide: true });
        for (let px = bx - 3.4; px <= bx + 3.4; px += 0.85) {
          addBox(baseWorld, 'solid',   px, 0.84,  bz - 0.72, 0.08, 0.90, 0.04, [0.44, 0.28, 0.16]); // Fluted pilasters
        }
        addBox(baseWorld, 'woodPanel', bx, 1.36,  bz, 7.90, 0.12, 1.60, [0.68, 0.46, 0.26]); // Walnut bar slab
        // Horizontal Brushed-Brass Bar Footrail + 4 Velvet & Brass Counter Barstools!
        addLimbSegment(baseWorld, 'solid', [bx - 3.65, 0.42, bz - 0.94], [bx + 3.65, 0.42, bz - 0.94], 0.028, 0.028, 8, brassD);
        for (const fx of [bx - 3.2, bx - 1.1, bx + 1.1, bx + 3.2]) {
          addBox(baseWorld, 'solid', fx, 0.42, bz - 0.82, 0.04, 0.04, 0.24, brassD);
          addCylinder(baseWorld, 'solid', fx, 0.254, bz - 1.26, 0.24, 0.24, 0.02, 8, [0.05, 0.06, 0.08]);
          addCylinder(baseWorld, 'solid', fx, 0.28,  bz - 1.26, 0.20, 0.22, 0.04, 8, ironD);
          addCylinder(baseWorld, 'solid', fx, 0.62,  bz - 1.26, 0.032, 0.032, 0.66, 6, brassD);
          addCylinder(baseWorld, 'solid', fx, 0.96,  bz - 1.26, 0.22, 0.21, 0.10, 10, [0.48, 0.20, 0.14]);
        }
        // Sculpted Dual-Group Italian Brass & Chrome Espresso Machine + Glass Pastry Case + Brass POS!
        addBox(baseWorld, 'solid', bx - 1.35, 1.64, bz, 1.24, 0.42, 0.66, [0.78, 0.82, 0.86]); // Stainless chassis
        addCylinder(baseWorld, 'solid', bx - 1.35, 1.94, bz, 0.24, 0.28, 0.22, 10, brassD, 0.20); // Domed brass boiler
        for (const px of [-1.62, -1.08]) {
          addCylinder(baseWorld, 'solid', bx + px, 1.62, bz - 0.36, 0.06, 0.05, 0.14, 6, brassD); // Group heads
          addLimbSegment(baseWorld, 'solid', [bx + px, 1.56, bz - 0.36], [bx + px, 1.54, bz - 0.54], 0.018, 0.022, 5, ironD); // Portafilter handle
        }
        addBox(baseWorld, 'porticoGlass', bx + 0.65, 1.68, bz - 0.08, 1.48, 0.48, 0.64, [0.76, 0.92, 0.96]); // Pastry showcase
        for (const px of [0.22, 0.65, 1.08]) addEllipsoid(baseWorld, 'solid', bx + px, 1.56, bz - 0.08, 0.14, 0.08, 0.12, 0, [0.78, 0.52, 0.24], 0, 6, 4);
        addBox(baseWorld, 'solid', bx + 2.45, 1.62, bz, 0.58, 0.38, 0.46, brassD); // Vintage brass POS register
        // Framed Roasters Chalkboard Menu suspended from timber rafters + warm brass picture rail
        addBox(baseWorld, 'solid', bx, 3.15, -179.4, 5.56, 1.28, 0.12, [0.34, 0.22, 0.13]);
        addBox(baseWorld, 'solid', bx, 3.15, -179.48, 5.26, 1.04, 0.04, [0.10, 0.13, 0.16]);
        addBox(baseWorld, 'solid', bx, 3.84, -179.48, 4.80, 0.09, 0.12, [0.98, 0.78, 0.24], { emissive: 0.85 });
      }
      // Sculpted Waterfront Lounge Mid-Century Tufted Leather Sofas, Cast-Iron Trestle Coffee Tables & Suspended Dome Pendants!
      for (const tz of [-206.0, -198.0, -188.0]) {
        const tx = 482.5, brassD = [0.84, 0.68, 0.30], ironD = [0.14, 0.16, 0.20];
        // Cast-iron trestle walnut coffee table (4 legs + stretcher + cups + art book)
        addBox(baseWorld, 'solid',     tx, 0.254, tz, 2.55, 0.02, 1.75, [0.05, 0.06, 0.08]);
        for (const lx of [-0.92, 0.92]) for (const lz of [-0.58, 0.58]) {
          addBox(baseWorld, 'solid', tx + lx, 0.46, tz + lz, 0.07, 0.42, 0.07, ironD);
        }
        addBox(baseWorld, 'solid',     tx, 0.36, tz, 1.88, 0.05, 0.07, ironD); // Iron stretcher bar
        addBox(baseWorld, 'woodPanel', tx, 0.69, tz, 2.36, 0.09, 1.54, [0.58, 0.38, 0.22]);
        addCylinder(baseWorld, 'solid', tx - 0.45, 0.78, tz + 0.18, 0.065, 0.055, 0.09, 7, [0.94, 0.93, 0.90]); // Porcelain mug
        addBox(baseWorld, 'solid',     tx + 0.38, 0.76, tz - 0.12, 0.42, 0.04, 0.30, [0.18, 0.34, 0.52]); // Coffee-table art book
        // Sculpted 3-Seat Mid-Century Cognac Leather Sofa (walnut plinth, 4 legs, 3 cushions, armrests & accent pillow!)
        const sz = tz - 1.52;
        addBox(baseWorld, 'solid', tx, 0.254, sz, 2.55, 0.02, 1.06, [0.05, 0.06, 0.08]);
        for (const lx of [-1.04, 1.04]) for (const lz of [-0.34, 0.34]) {
          addCylinder(baseWorld, 'solid', tx + lx, 0.34, sz + lz, 0.035, 0.024, 0.18, 6, [0.30, 0.19, 0.12]);
        }
        addBox(baseWorld, 'woodPanel', tx, 0.45, sz, 2.36, 0.08, 0.88, [0.38, 0.24, 0.14]); // Walnut plinth
        for (const cx of [-0.72, 0.0, 0.72]) {
          addBox(baseWorld, 'solid', tx + cx, 0.56, sz + 0.06, 0.68, 0.14, 0.68, [0.50, 0.26, 0.16]); // 3 seat cushions
          addBox(baseWorld, 'solid', tx + cx, 0.84, sz - 0.32, 0.68, 0.44, 0.16, [0.46, 0.23, 0.14]); // 3 back cushions
        }
        for (const ax of [-1.12, 1.12]) {
          addBox(baseWorld, 'solid', tx + ax, 0.68, sz, 0.14, 0.38, 0.86, [0.44, 0.22, 0.13]); // Rolled armrests
        }
        addEllipsoid(baseWorld, 'solid', tx - 0.82, 0.72, sz - 0.12, 0.16, 0.16, 0.08, 0.3, [0.82, 0.68, 0.36], 0, 7, 4); // Accent pillow
        // Suspended Dark-Bronze Industrial Dome Pendant Lamp anchored by steel downrod from timber rafters!
        addCylinder(exteriorShell, 'solid', tx, 5.04, tz, 0.022, 0.022, 0.68, 6, ironD);
        addCylinder(exteriorShell, 'solid', tx, 4.66, tz, 0.12, 0.34, 0.22, 10, [0.18, 0.16, 0.15]);
        addEllipsoid(exteriorShell, 'solid', tx, 4.54, tz, 0.11, 0.13, 0.11, 0, [1.0, 0.88, 0.56], 0.94, 8, 5);
      }

      // 2F Timber Loft Gallery Mezzanine (East Wing Y = 5.6m) + Industrial Steel Staircase w/ Stringers & Handrails + Gallery Art!
      addBox(baseWorld, 'woodPanel', 501.0, 5.52, -195.0, 14.8, 0.24, 42.2, [0.48, 0.34, 0.22], { uvTile: 4 });
      addBox(baseWorld, 'porticoGlass', 493.7, 6.20, -195.0, 0.08, 1.06, 41.6, [0.58, 0.88, 0.96]); // Glass balustrade
      addBox(baseWorld, 'solid', 493.7, 6.76, -195.0, 0.12, 0.07, 41.8, [0.16, 0.19, 0.24]); // Steel top rail
      floorZones.push({ minX: 493.6, maxX: 508.2, minZ: -216.2, maxZ: -173.8, y0: 5.64, y1: 5.64, axis: null });
      // Walkable 1F -> 2F Staircase w/ Diagonal Steel Stringers & Handrails (X = 497..501, Z = -211..-199)
      for (let st = 0; st < 12; st++) {
        const sy = 0.24 + (st + 0.5) * (5.40 / 12);
        const sz = -199.0 - st * 1.0;
        addBox(baseWorld, 'solid', 499.0, sy, sz, 3.6, 0.14, 0.92, [0.24, 0.27, 0.32]);
      }
      for (const sx of [497.18, 500.82]) {
        addLimbSegment(baseWorld, 'solid', [sx, 0.34, -198.6], [sx, 5.64, -210.6], 0.08, 0.08, 6, [0.16, 0.19, 0.24]); // Steel stringer
        addLimbSegment(baseWorld, 'solid', [sx, 1.24, -198.6], [sx, 6.54, -210.6], 0.04, 0.04, 6, [0.84, 0.68, 0.30]); // Brass handrail
        // Grounded bottom, mid & top steel newel/baluster posts anchoring handrail to stringer & floor!
        for (const [pz, pyBot] of [[-198.6, 0.24], [-202.6, 2.04], [-206.6, 3.84], [-210.6, 5.54]]) {
          addCylinder(baseWorld, 'solid', sx, pyBot + 0.50, pz, 0.032, 0.036, 1.00, 6, [0.16, 0.19, 0.24]);
          addEllipsoid(baseWorld, 'solid', sx, pyBot + 1.02, pz, 0.055, 0.055, 0.055, 0, [0.84, 0.68, 0.30], 0, 6, 4);
        }
      }
      // 2F Gallery Art Pedestals & Framed Modern Canvases along East Wall
      for (const [gz, col] of [[-194.0, [0.76, 0.24, 0.18]], [-186.0, [0.14, 0.44, 0.66]]]) {
        addBox(baseWorld, 'solid', 508.05, 7.65, gz, 0.10, 2.2, 3.4, [0.22, 0.16, 0.12]);
        addBox(baseWorld, 'solid', 507.98, 7.65, gz, 0.04, 1.9, 3.1, col);
        addBox(baseWorld, 'marble', 503.6, 6.24, gz, 0.72, 1.20, 0.72, [0.86, 0.84, 0.80]);
        addEllipsoid(baseWorld, 'solid', 503.6, 7.06, gz, 0.22, 0.26, 0.22, 0.4, [0.84, 0.68, 0.30], 0.22, 8, 5);
      }
      floorZones.push({ minX: 497.0, maxX: 501.2, minZ: -211.0, maxZ: -198.5, y0: 5.64, y1: 0.24, axis: 'z' });
      addCrate(504.5, 5.64, -206.0, 3);
      addPickup('fiber', 504.5, 6.50, -200.0, 'DUMBO LOFT FIBER RELAY');

      // Industrial Cast-Iron & Brushed-Bronze Express Roof Elevator Portal (1F Y=0.24 <-> Roof Helipad Y=22.4 at SE Corner X=504.5, Z=-177.5)
      {
        const ex = 504.5, ez = -177.5, fy = 0.24;
        addBox(baseWorld, 'solid', ex, fy + 2.70, ez, 3.2, 5.4, 3.2, [0.13, 0.16, 0.21], { collide: true }); // Cast-iron shaft enclosure
        addBox(baseWorld, 'solid', ex - 1.62, fy + 1.56, ez, 0.16, 3.04, 2.38, [0.22, 0.25, 0.30]); // Heavy steel door surround
        addBox(baseWorld, 'solid', ex - 1.66, fy + 1.46, ez - 0.50, 0.10, 2.72, 0.94, [0.56, 0.45, 0.24]); // North bronze sliding door
        addBox(baseWorld, 'solid', ex - 1.66, fy + 1.46, ez + 0.50, 0.10, 2.72, 0.94, [0.56, 0.45, 0.24]); // South bronze sliding door
        addBox(baseWorld, 'solid', ex - 1.69, fy + 1.46, ez, 0.06, 2.72, 0.04, [0.08, 0.09, 0.12]);        // Center door seam
        addBox(baseWorld, 'solid', ex - 1.66, fy + 0.04, ez, 0.22, 0.06, 2.28, [0.54, 0.58, 0.64]);        // Steel threshold sill
        addBox(baseWorld, 'solid', ex - 1.66, fy + 3.12, ez, 0.14, 0.34, 1.32, [0.10, 0.12, 0.16]);        // Floor indicator header box
        addBox(baseWorld, 'solid', ex - 1.74, fy + 3.12, ez, 0.03, 0.14, 0.88, [0.04, 0.90, 0.96], { emissive: 0.88 }); // Illuminated "ROOF HELIPAD" readout
        // Wall-mounted brushed-brass call button faceplate w/ glowing ▲ UP button (North jamb)
        addBox(baseWorld, 'solid', ex - 1.64, fy + 1.28, ez - 1.36, 0.08, 0.36, 0.18, [0.76, 0.62, 0.28]);
        addBox(baseWorld, 'solid', ex - 1.69, fy + 1.34, ez - 1.36, 0.03, 0.07, 0.07, [0.04, 0.94, 0.98], { emissive: 0.95 });
        addBox(baseWorld, 'solid', ex - 1.69, fy + 1.21, ez - 1.36, 0.03, 0.07, 0.07, [0.22, 0.28, 0.34]);
      }

      // Upper Facade Shell & Roof Deck (in exteriorShell so Int Cutaway reveals 1F & 2F Loft!)
      addBox(exteriorShell, 'cafeBrick', 475.4, 14.0, lz, 0.8, 16.8, 44.0, brickW, { uvTile: 8 });
      addBox(exteriorShell, 'cafeBrick', 508.6, 14.0, lz, 0.8, 16.8, 44.0, brickW, { uvTile: 8 });
      addBox(exteriorShell, 'cafeBrick', lx, 14.0, -216.6, 34.0, 16.8, 0.8, brickW, { uvTile: 8 });
      addBox(exteriorShell, 'cafeBrick', lx, 14.0, -173.4, 34.0, 16.8, 0.8, brickW, { uvTile: 8 });
      addDumboLoftWindows(exteriorShell, 475.0, lz, 43.0, 8.6, roofY - 1.8, 7);
      // Walkable Roof Deck Slab & Safety Parapets (Y = 22.4m)
      addBox(exteriorShell, 'marble', lx, roofY - 0.30, lz, 34.8, 0.60, 44.8, stoneD, { uvTile: 8 });
      addBox(exteriorShell, 'cafeBrick', 475.4, roofY + 0.55, lz, 0.7, 1.1, 44.0, brickD, { collide: true });
      addBox(exteriorShell, 'cafeBrick', 508.6, roofY + 0.55, lz, 0.7, 1.1, 44.0, brickD, { collide: true });
      addBox(exteriorShell, 'cafeBrick', lx, roofY + 0.55, -216.6, 34.0, 1.1, 0.7, brickD, { collide: true });
      addBox(exteriorShell, 'cafeBrick', lx, roofY + 0.55, -173.4, 34.0, 1.1, 0.7, brickD, { collide: true });
      floorZones.push({ minX: 475.8, maxX: 508.2, minZ: -216.2, maxZ: -173.8, y0: roofY, y1: roofY, axis: null });

      // Roof Elevator Penthouse Bulkhead w/ Brushed-Bronze Split Doors & Call Panel (SE Corner X=504.5, Z=-177.5, Y=22.4)
      {
        const ex = 504.5, ez = -177.5;
        addBox(exteriorShell, 'solid', ex, roofY + 1.65, ez, 3.2, 3.3, 3.2, [0.15, 0.18, 0.23], { collide: true });
        addBox(exteriorShell, 'solid', ex, roofY + 3.38, ez, 3.45, 0.18, 3.45, [0.24, 0.27, 0.32]); // Overhanging rain cornice
        addBox(exteriorShell, 'solid', ex - 1.62, roofY + 1.38, ez, 0.14, 2.66, 2.18, [0.22, 0.25, 0.30]); // Door frame
        addBox(exteriorShell, 'solid', ex - 1.66, roofY + 1.30, ez - 0.44, 0.10, 2.40, 0.84, [0.56, 0.45, 0.24]); // North door
        addBox(exteriorShell, 'solid', ex - 1.66, roofY + 1.30, ez + 0.44, 0.10, 2.40, 0.84, [0.56, 0.45, 0.24]); // South door
        addBox(exteriorShell, 'solid', ex - 1.69, roofY + 1.30, ez, 0.06, 2.40, 0.04, [0.08, 0.09, 0.12]);        // Center seam
        addBox(exteriorShell, 'solid', ex - 1.66, roofY + 2.86, ez, 0.14, 0.28, 1.18, [0.10, 0.12, 0.16]);        // Indicator box
        addBox(exteriorShell, 'solid', ex - 1.74, roofY + 2.86, ez, 0.03, 0.12, 0.78, [0.04, 0.90, 0.96], { emissive: 0.88 });
        addBox(exteriorShell, 'solid', ex - 1.64, roofY + 1.22, ez - 1.26, 0.08, 0.34, 0.18, [0.76, 0.62, 0.28]); // Brass call panel
        addBox(exteriorShell, 'solid', ex - 1.69, roofY + 1.16, ez - 1.26, 0.03, 0.07, 0.07, [0.04, 0.94, 0.98], { emissive: 0.95 }); // ▼ DOWN button
      }

      // Iconic Illuminated DUMBO Clocktower Crown positioned on North Roof Terrace (Z = -211) leaving Helipad 100% clear!
      addBox(exteriorShell, 'cafeBrick', 491.0, roofY + 5.6, -211.0, 10.4, 11.2, 9.6, brickD, { collide: true, uvTile: 6 });
      addBox(exteriorShell, 'solid',     485.72, roofY + 6.0, -211.0, 0.16, 4.0, 4.0, [1.0, 0.94, 0.78], { emissive: 0.95 });
      addBox(exteriorShell, 'solid',     491.0, roofY + 11.8, -211.0, 11.0, 1.1, 10.2, [0.22, 0.26, 0.30]);
      addCylinder(exteriorShell, 'solid', 491.0, roofY + 15.6, -211.0, 0.12, 0.42, 6.8, 6, [0.70, 0.74, 0.78]);
      addEllipsoid(exteriorShell, 'solid', 491.0, roofY + 19.2, -211.0, 0.46, 0.46, 0.46, 0, [0.00, 0.94, 1.00], 1.0, 6, 4);

      // Illuminated Brooklyn DUMBO Roof Helipad ("H") at (491.0, 22.44, -193.0) for the 3rd Rust Minicopter!
      const hx = 491.0, hz = -193.0, hy = roofY + 0.04;
      addCylinder(exteriorShell, 'solid', hx, hy, hz, 6.2, 6.4, 0.08, 18, [0.15, 0.18, 0.22]);
      addCylinder(exteriorShell, 'solid', hx, hy + 0.05, hz, 5.5, 5.5, 0.03, 18, [0.96, 0.76, 0.16], 0.55);
      addCylinder(exteriorShell, 'solid', hx, hy + 0.06, hz, 4.9, 4.9, 0.03, 18, [0.15, 0.18, 0.22]);
      addBox(exteriorShell, 'solid', hx - 1.5, hy + 0.07, hz, 0.55, 0.04, 4.2, [0.98, 0.84, 0.22], { emissive: 0.85 });
      addBox(exteriorShell, 'solid', hx + 1.5, hy + 0.07, hz, 0.55, 0.04, 4.2, [0.98, 0.84, 0.22], { emissive: 0.85 });
      addBox(exteriorShell, 'solid', hx,       hy + 0.07, hz, 3.0,  0.04, 0.55,[0.98, 0.84, 0.22], { emissive: 0.85 });
      for (const [bx, bz] of [[-5.6, -5.6], [5.6, -5.6], [-5.6, 5.6], [5.6, 5.6]]) {
        addEllipsoid(exteriorShell, 'solid', hx + bx, hy + 0.24, hz + bz, 0.26, 0.22, 0.26, 0, [0.00, 0.95, 1.00], 1.0, 6, 4);
      }
      // Warm Amber Inner Touchdown Lights framing the "H" pad (Nano Banana Dusk Helipad Look-Dev!)
      for (const [ax, az] of [[0, -5.8], [0, 5.8], [-5.8, 0], [5.8, 0]]) {
        addEllipsoid(exteriorShell, 'solid', hx + ax, hy + 0.20, hz + az, 0.22, 0.18, 0.22, 0, [1.00, 0.76, 0.20], 1.0, 6, 4);
      }
    }
    // Step 63: Cohesive Brooklyn DUMBO, Brooklyn Heights & Downtown Brooklyn Skyline Backdrop (fixes empty backsight horizon!)
    const bkSkyline = [
      // Waterfront brick loft annexes North & South of DUMBO Plaza
      { x: 492, z: -292, w: 30, d: 34, h: 28, mat: 'towerWin',   col: [0.66, 0.48, 0.40], setback: false },
      { x: 492, z: -96,  w: 30, d: 36, h: 26, mat: 'towerWin',   col: [0.62, 0.46, 0.38], setback: false },
      // Mid-rise Brooklyn Heights & DUMBO Panorama / Watchtower lofts (2nd tier East of waterfront)
      { x: 540, z: -268, w: 30, d: 34, h: 46, mat: 'towerWin',   col: [0.76, 0.72, 0.66], setback: true  },
      { x: 542, z: -222, w: 32, d: 36, h: 58, mat: 'skyscraper', col: [0.62, 0.72, 0.80], setback: true  },
      { x: 540, z: -172, w: 30, d: 36, h: 52, mat: 'towerWin',   col: [0.74, 0.66, 0.58], setback: true  },
      { x: 542, z: -120, w: 32, d: 38, h: 64, mat: 'skyscraper', col: [0.58, 0.68, 0.78], setback: true  },
      { x: 540, z: -72,  w: 30, d: 34, h: 42, mat: 'towerWin',   col: [0.70, 0.58, 0.50], setback: false },
      // Downtown Brooklyn High-Rise Skyline + Slender Neo-Gothic Brooklyn Tower Spire (3rd tier backdrop)
      { x: 592, z: -285, w: 34, d: 34, h: 74, mat: 'skyscraper', col: [0.54, 0.66, 0.78], setback: true  },
      { x: 596, z: -236, w: 34, d: 36, h: 92, mat: 'skyscraper', col: [0.64, 0.74, 0.82], setback: true  },
      { x: 594, z: -186, w: 30, d: 30, h: 126,mat: 'towerWin',   col: [0.34, 0.32, 0.34], setback: true, spire: true }, // Iconic dark-bronze Brooklyn Tower!
      { x: 596, z: -136, w: 36, d: 36, h: 86, mat: 'skyscraper', col: [0.58, 0.70, 0.80], setback: true  },
      { x: 592, z: -86,  w: 34, d: 34, h: 70, mat: 'towerWin',   col: [0.72, 0.68, 0.62], setback: true  }
    ];
    for (const bk of bkSkyline) {
      // Grounded stone plinth + main shaft
      addBox(baseWorld, 'marble', bk.x, 2.2, bk.z, bk.w + 0.8, 4.4, bk.d + 0.8, [0.34, 0.33, 0.31], { uvTile: 8 });
      const shaftH = bk.setback ? bk.h * 0.72 : bk.h;
      addBox(baseWorld, bk.mat, bk.x, shaftH * 0.5 + 0.24, bk.z, bk.w, shaftH, bk.d, bk.col, { uvTile: 14 });
      addBox(baseWorld, 'marble', bk.x, shaftH + 0.45, bk.z, bk.w + 0.7, 0.7, bk.d + 0.7, stoneD);
      if (bk.setback) {
        const upH = bk.h - shaftH;
        const uw = bk.w * 0.72, ud = bk.d * 0.72;
        addBox(baseWorld, bk.mat, bk.x, shaftH + upH * 0.5, bk.z, uw, upH, ud, bk.col, { uvTile: 12 });
        addBox(baseWorld, 'marble', bk.x, bk.h + 0.45, bk.z, uw + 0.6, 0.75, ud + 0.6, [0.52, 0.54, 0.58]);
      }
      if (bk.spire) {
        addBox(baseWorld, 'solid', bk.x, bk.h + 5.5, bk.z, 11.0, 10.0, 11.0, [0.24, 0.22, 0.24]);
        addBox(baseWorld, 'solid', bk.x, bk.h + 8.5, bk.z, 11.4, 1.4, 11.4, [0.98, 0.82, 0.46], { emissive: 0.78 }); // Warm Art-Deco crown glow
        addCylinder(baseWorld, 'solid', bk.x, bk.h + 18.0, bk.z, 0.16, 0.65, 16.0, 6, [0.68, 0.72, 0.76]);
      }
    }

    // DUMBO Streetlamps along Waterfront Blvd + Destination Reward Loot Crate & Bonus Tensor GPU!
    for (let lz = -265; lz <= -125; lz += 28) {
      addCylinder(baseWorld, 'solid', 468.2, 3.4, lz, 0.11, 0.18, 6.4, 6, [0.14, 0.17, 0.18]);
      addBox(baseWorld, 'solid', 468.2, 6.85, lz, 0.56, 0.66, 0.56, [1.0, 0.86, 0.50], { emissive: 0.95 });
    }
    addCrate(471.0, 0.24, -195.0, 3);
    addPickup('gpu', 471.0, 1.05, -189.0, 'DUMBO BROOKLYN TENSOR GPU');
  }

  // Tier 2 Brooklyn Bridge Loot tucked neatly along the North pedestrian railing (keeping both driving lanes 100% clear!)
  addCrate(256.0, 16.0, -152.6, 2);
  addPickup('fiber', 260.0, 16.85, -152.6, 'BRIDGE OPTICAL FIBER RELAY');
  addPickup('gpu',   264.0, 16.85, -152.6, 'BRIDGE TENSOR GPU CHIP');

  // Clean Staggered Orthogonal Asphalt Roadways (Step 117: tight 0.0008m stagger keeps ALL roads below 0.156m so intersection boxes & crosswalks NEVER Z-fight!)
  ROADS.forEach((r, idx) => {
    const dx = r.x2 - r.x1, dz = r.z2 - r.z1, len = Math.hypot(dx, dz), angle = Math.atan2(dx, dz);
    addBox(baseWorld, 'asphalt', (r.x1 + r.x2) / 2, 0.07 + idx * 0.0008, (r.z1 + r.z2) / 2, r.width, 0.14, len, [1, 1, 1], { rotY: angle, uvTile: r.width });
  });

  // Automatic Intersection Junction Pads, White Stop Bars, Crisp White NYC Zebra Crosswalks & Citywide Live Traffic Signals!
  const addCrosswalk = (cx, cz, horizontal, width, stopSide = 0) => {
    const count = Math.max(4, Math.floor(width / 2.2));
    for (let i = 0; i < count; i++) {
      const off = (i - (count - 1) / 2) * 2.1;
      const sx = horizontal ? cx + off : cx, sz = horizontal ? cz : cz + off;
      addBox(baseWorld, 'solid', sx, 0.198, sz, horizontal ? 0.95 : 2.9, 0.022, horizontal ? 2.9 : 0.95, [0.92, 0.91, 0.87]);
    }
    if (stopSide !== 0) {
      const bx = horizontal ? cx : cx + stopSide * 2.35;
      const bz = horizontal ? cz + stopSide * 2.35 : cz;
      addBox(baseWorld, 'solid', bx, 0.199, bz, horizontal ? width * 0.88 : 0.50, 0.022, horizontal ? 0.50 : width * 0.88, [0.94, 0.93, 0.90]);
    }
  };
  const ewRoads = ROADS.filter(r => Math.abs(r.z1 - r.z2) < 0.1);
  const nsRoads = ROADS.filter(r => Math.abs(r.x1 - r.x2) < 0.1);
  const intersectionBoxes = [];
  for (const ew of ewRoads) {
    for (const ns of nsRoads) {
      const ix = ns.x1, iz = ew.z1;
      const eMinX = Math.min(ew.x1, ew.x2) - 0.5, eMaxX = Math.max(ew.x1, ew.x2) + 0.5;
      const nMinZ = Math.min(ns.z1, ns.z2) - 0.5, nMaxZ = Math.max(ns.z1, ns.z2) + 0.5;
      if (ix < eMinX || ix > eMaxX || iz < nMinZ || iz > nMaxZ) continue;
      if (!pointInPoly(ix, iz, MANHATTAN_POLY)) continue;
      const hwX = ns.width * 0.5, hwZ = ew.width * 0.5;
      intersectionBoxes.push({ x0: ix - hwX - 3.6, x1: ix + hwX + 3.6, z0: iz - hwZ - 3.6, z1: iz + hwZ + 3.6 });
      // Flush matte dark-asphalt intersection box (top = 0.186m — cleanly +3cm ABOVE all E-W & N-S road stripes, zero overlap!)
      addBox(baseWorld, 'solid', ix, 0.168, iz, ns.width + 0.6, 0.036, ew.width + 0.6, [0.18, 0.19, 0.21]);
      // Crisp NYC Zebra Crosswalks ONLY on genuine outgoing road legs (never across dead-end park walls or T-caps!)
      if (ew.width >= 14) {
        if (iz - hwZ > nMinZ + 4) addCrosswalk(ix, iz - hwZ - 1.8, true,  ns.width - 2.2, -1);
        if (iz + hwZ < nMaxZ - 4) addCrosswalk(ix, iz + hwZ + 1.8, true,  ns.width - 2.2,  1);
        if (ix - hwX > eMinX + 4) addCrosswalk(ix - hwX - 1.8, iz, false, ew.width - 2.2, -1);
        if (ix + hwX < eMaxX - 4) addCrosswalk(ix + hwX + 1.8, iz, false, ew.width - 2.2,  1);

        // Step 117: Auto-place curb-aligned NYC DOT Cantilevered Traffic Signals at major Manhattan intersections!
        const majorEW = (iz === -355 || iz === -305 || iz === -205 || iz === -94 || iz === -34 || iz === 112 || iz === 228);
        const majorNS = (ix === -142 || ix === -76 || ix === 56 || ix === 134);
        if (majorEW && majorNS) {
          const tryAddSig = (sx, sz, armDx, armDz, axis) => {
            if (!pointInPoly(sx, sz, MANHATTAN_POLY)) return;
            if (Math.hypot(sx + 40, sz - 246) < 62) return;
            if (TRAFFIC_SIGNALS.some(t => Math.hypot(t.x - sx, t.z - sz) < 7.0)) return;
            TRAFFIC_SIGNALS.push({ x: sx, z: sz, armDx, armDz, axis });
          };
          // SE sidewalk corner controlling N-S avenue traffic + SW sidewalk corner controlling E-W crosstown traffic
          const hasSouthLeg = (iz + hwZ < nMaxZ - 4);
          const hasWestLeg  = (ix - hwX > eMinX + 4);
          const hasEastLeg  = (ix + hwX < eMaxX - 4);
          if (hasSouthLeg || iz > -350) {
            tryAddSig(ix + hwX + 1.15, iz + hwZ + 1.15, -Math.min(5.2, hwX * 0.56), 0, 'ns');
          }
          if (hasWestLeg || hasEastLeg) {
            tryAddSig(ix - hwX - 1.15, iz + hwZ + 1.15, 0, -Math.min(4.8, hwZ * 0.56), 'ew');
          }
        }
      }
    }
  }
  // Dedicated Mid-Block Pedestrian Crosswalk fronting QuantInvests.com HQ & Federal Hall on Wall St
  addCrosswalk(40.0, 30.0, false, 15.0, 0);

  // Raised Manhattan Granite Sidewalks & Crisp Granite Curb Edges for EVERY City Block (Zero Road Crossing!)
  // Helper: lays a walkable Y=0.24m granite sidewalk slab with curbstones only on road-facing edges,
  // automatically splitting cleanly around sunken subway stairs or lower-floor monument interiors!
  const addSidewalkRect = (x0, x1, z0, z1, curbs = '') => {
    const w = x1 - x0, d = z1 - z0;
    if (w < 1.0 || d < 1.0) return;
    const cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5;
    addBox(baseWorld, 'sidewalk', cx, 0.12, cz, w, 0.24, d, [0.94, 0.93, 0.90], { uvTile: 6 });
    if (curbs.includes('s')) addBox(baseWorld, 'solid', cx, 0.135, z1 - 0.15, w, 0.27, 0.30, [0.74, 0.73, 0.70]);
    if (curbs.includes('n')) addBox(baseWorld, 'solid', cx, 0.135, z0 + 0.15, w, 0.27, 0.30, [0.74, 0.73, 0.70]);
    if (curbs.includes('e')) addBox(baseWorld, 'solid', x1 - 0.15, 0.135, cz, 0.30, 0.27, d, [0.74, 0.73, 0.70]);
    if (curbs.includes('w')) addBox(baseWorld, 'solid', x0 + 0.15, 0.135, cz, 0.30, 0.27, d, [0.74, 0.73, 0.70]);
    floorZones.push({ minX: x0, maxX: x1, minZ: z0, maxZ: z1, y0: 0.24, y1: 0.24, axis: null });
  };

  // Cutout zones where a Y=0.24m sidewalk slab must stay clear (sunken B1 subway stairwells & Y=0.22m Fed/Fulton floors)
  const SIDEWALK_CUTOUTS = [
    { x0: 26.2, x1: 32.8, z0: 3.0,    z1: 19.2 },   // Wall St MTA Subway Stairwell
    { x0: -93.0,x1: -85.2,z0: 3.2,    z1: 19.2 },   // Trinity Church B1 West Subway Exit Stairs
    { x0: -14.4,x1: -5.6, z0: -167.0, z1: -151.0 }, // Fulton B1 North Subway Exit Stairs
    { x0: -33.6,x1: -6.4, z0: -194.6, z1: -169.4 }, // Fulton Transit Hub Oculus Concourse Floor (Y=0.22m)
    { x0: 71.5, x1: 116.5,z0: -135.5, z1: -104.5 }, // Federal Reserve Bullion Vault Floor (Y=0.22m)
    { x0: -28.0,x1: 24.5, z0: -24.0,  z1: 18.0 },   // NYSE & 11 Wall Raised 1F Floor (Y=1.2m)
    { x0: 34.5, x1: 61.5, z0: -13.0,  z1: 17.5 },   // Federal Hall Marble Plinth (Y=1.2m)
    { x0: 142.8,x1: 186.5,z0: -154.4, z1: -137.6 }, // Brooklyn Bridge Approach Viaduct Curb Cut & Ramp Footprint (zero curb z-fighting!)
    { x0: 142.8,x1: 195.5,z0: -253.8, z1: -236.2 }  // Manhattan Bridge Approach Viaduct Curb Cut & Ramp Footprint!
  ];
  // Subtract cutouts cleanly from any block rectangle and emit exact sidewalk sub-rectangles
  const addBlockSidewalk = (bx0, bx1, bz0, bz1) => {
    let rects = [{ x0: bx0, x1: bx1, z0: bz0, z1: bz1 }];
    for (const c of SIDEWALK_CUTOUTS) {
      const next = [];
      for (const r of rects) {
        if (c.x1 <= r.x0 + 0.1 || c.x0 >= r.x1 - 0.1 || c.z1 <= r.z0 + 0.1 || c.z0 >= r.z1 - 0.1) {
          next.push(r); continue;
        }
        const cx0 = Math.max(r.x0, c.x0), cx1 = Math.min(r.x1, c.x1);
        const cz0 = Math.max(r.z0, c.z0), cz1 = Math.min(r.z1, c.z1);
        if (cz0 > r.z0 + 0.5) next.push({ x0: r.x0, x1: r.x1, z0: r.z0, z1: cz0 });
        if (r.z1 > cz1 + 0.5) next.push({ x0: r.x0, x1: r.x1, z0: cz1, z1: r.z1 });
        if (cx0 > r.x0 + 0.5) next.push({ x0: r.x0, x1: cx0, z0: cz0, z1: cz1 });
        if (r.x1 > cx1 + 0.5) next.push({ x0: cx1, x1: r.x1, z0: cz0, z1: cz1 });
      }
      rects = next;
    }
    for (const r of rects) {
      let curbs = '';
      if (Math.abs(r.z0 - bz0) < 0.25) curbs += 'n';
      if (Math.abs(r.z1 - bz1) < 0.25) curbs += 's';
      if (Math.abs(r.x0 - bx0) < 0.25) curbs += 'w';
      if (Math.abs(r.x1 - bx1) < 0.25) curbs += 'e';
      addSidewalkRect(r.x0, r.x1, r.z0, r.z1, curbs);
    }
  };

  // Compute Structured Manhattan City Blocks directly from the straight N–S / E–W Street Grid!
  const STRUCTURED_BLOCKS = [];
  // Step 117: Billionaires' Row granite sidewalks & curbs (Z = -346..-313) without procedural skyscraper overlap with cpTowers!
  for (const [bx0, bx1] of [[-198,-149.5],[-134.5,-86],[-66,49],[63,125],[143,186]]) {
    if (pointInPoly((bx0 + bx1) * 0.5, -329.5, MANHATTAN_POLY)) addBlockSidewalk(bx0, bx1, -346.0, -313.0);
  }
  const zBands = [
    { z0: -296.5, z1: -262.5, xs: [[-198,-149.5],[-134.5,-86],[-66,49],[63,125],[143,186]] },
    { z0: -247.5, z1: -213.0, xs: [[-198,-149.5],[-134.5,-86],[-66,49],[63,125],[143,186]] },
    { z0: -197.0, z1: -102.0, xs: [[-198,-149.5],[-134.5,-86],[-66,49],[63,125],[143,186]] },
    { z0: -86.0,  z1: -41.0,  xs: [[-198,-149.5],[-134.5,-86],[-66,49],[63,125],[143,186]] },
    { z0: -27.0,  z1: 21.0,   xs: [[-198,-149.5],[-134.5,-86],[-66,125],[143,186]] },
    { z0: 39.0,   z1: 67.75,  xs: [[-198,-149.5],[-134.5,-86],[-66,-17],[1,125],[143,186]] },
    { z0: 75.25,  z1: 104.5,  xs: [[-198,-149.5],[-134.5,-86],[-66,-17],[1,125],[143,186]] },
    { z0: 119.5,  z1: 164.5,  xs: [[-134.5,-86],[-66,-17],[1,125],[143,182]] },
    { z0: 179.5,  z1: 219.0,  xs: [[-134.5,-86],[-66,-17],[1,125]] }
  ];
  for (const band of zBands) {
    for (const [bx0, bx1] of band.xs) {
      const mcx = (bx0 + bx1) * 0.5, mcz = (band.z0 + band.z1) * 0.5;
      // Keep blocks inside Lower Manhattan shoreline & clear of Battery Park circular green
      if (!pointInPoly(mcx, mcz, MANHATTAN_POLY)) continue;
      if (Math.hypot(mcx + 40, mcz - 246) < 62) continue;
      STRUCTURED_BLOCKS.push({ x0: bx0, x1: bx1, z0: band.z0, z1: band.z1 });
      addBlockSidewalk(bx0, bx1, band.z0, band.z1);
    }
  }

  // --- REALISTIC NYC STREET DETAILS (Traffic Poles, Bollards, Hydrants, Trees, Bus Shelters & Parked Cars) ---
  buildStreetDetails();
  buildMobsterCafe();
  buildPlayerApartment();
  buildEmergencyStations();
  buildRustHeroCompounds();
  buildCentralPark();
  buildSewerSystem();

  // Iconic NYC MTA Green Wrought-Iron Subway Street Entrances (Granite Curb, Open Balustrade, Spherical Green Globes & Canopy!)
  const addSubwayKiosk = (cx, cz, width, depth, rotY = 0) => {
    const mtaGreen = [0.08, 0.28, 0.18], mtaTrim = [0.15, 0.36, 0.24], granite = [0.74, 0.73, 0.69];
    const ca = Math.cos(rotY), sa = Math.sin(rotY);
    const wp = (lx, lz) => [cx + lx * ca + lz * sa, cz - lx * sa + lz * ca];
    const hw = width / 2, hd = depth / 2;

    // 1. Raised Manhattan Granite Foundation Curb + Classic Open Cast-Iron Balustrade Railings (Left, Right & Rear)
    for (const side of [-hw, hw]) {
      const [rx, rz] = wp(side, 0);
      addBox(baseWorld, 'solid', rx, 0.34, rz, 0.36, 0.38, depth + 0.2, granite, { rotY, collide: true });
      addBox(baseWorld, 'solid', rx, 1.38, rz, 0.26, 0.12, depth + 0.15, mtaTrim, { rotY });
      addBox(baseWorld, 'solid', rx, 0.62, rz, 0.18, 0.08, depth, mtaGreen, { rotY });
      // Vertical wrought-iron balusters every 0.95m (authentic open NYC subway fence!)
      const bCount = Math.max(4, Math.floor(depth / 0.95));
      for (let i = 0; i <= bCount; i++) {
        const lz = -hd + (i / bCount) * depth;
        const [bx, bz] = wp(side, lz);
        const isPost = (i === 0 || i === bCount || i === Math.floor(bCount / 2));
        addCylinder(baseWorld, 'solid', bx, 0.98, bz, isPost ? 0.075 : 0.032, isPost ? 0.085 : 0.032, 0.84, 6, mtaGreen);
      }
    }
    const [bx, bz] = wp(0, -hd);
    addBox(baseWorld, 'solid', bx, 0.34, bz, width + 0.36, 0.38, 0.36, granite, { rotY, collide: true });
    addBox(baseWorld, 'solid', bx, 1.38, bz, width + 0.26, 0.12, 0.26, mtaTrim, { rotY });
    addBox(baseWorld, 'solid', bx, 0.62, bz, width, 0.08, 0.18, mtaGreen, { rotY });
    for (let lx = -hw + 0.8; lx < hw - 0.5; lx += 0.9) {
      const [px, pz] = wp(lx, -hd);
      addCylinder(baseWorld, 'solid', px, 0.98, pz, 0.032, 0.032, 0.84, 6, mtaGreen);
    }

    // 2. Fluted Cast-Iron Entry Lamp Posts + Iconic Spherical Glowing Emerald-Green MTA Globes (with white lower collar!)
    for (const side of [-hw, hw]) {
      const [px, pz] = wp(side, hd);
      addCylinder(baseWorld, 'solid', px, 0.45, pz, 0.20, 0.24, 0.65, 8, mtaGreen);
      addCylinder(baseWorld, 'solid', px, 2.05, pz, 0.11, 0.15, 2.85, 8, mtaGreen);
      addCylinder(baseWorld, 'solid', px, 3.55, pz, 0.22, 0.14, 0.18, 8, mtaTrim);
      addEllipsoid(baseWorld, 'solid', px, 3.74, pz, 0.22, 0.11, 0.22, 0, [0.95, 0.97, 0.95], 0.85, 8, 4); // White glass lower ring
      addEllipsoid(baseWorld, 'solid', px, 3.96, pz, 0.30, 0.28, 0.30, 0, [0.10, 0.96, 0.44], 1.0, 10, 6); // Iconic Green MTA Globe!
    }

    // 3. Overhead Cast-Iron Archway Frame, Sheltering Weather Canopy & Double-Sided Illuminated MTA Signboard!
    const [ax, az] = wp(0, hd);
    addBox(baseWorld, 'solid', ax, 3.56, az, width + 0.55, 0.20, 0.42, mtaGreen, { rotY });
    addBox(baseWorld, 'solid', ax, 2.52, az, width + 0.30, 0.12, 0.28, mtaTrim, { rotY });
    addBox(baseWorld, 'mtaSign', ax, 3.04, az, width - 0.10, 0.94, 0.24, [1,1,1], { rotY, uvStretch: true, emissive: 0.58 });
    // Sheltering dark-green weather canopy hood extending back over top steps + bright warm under-canopy entry strip
    const [cxC, czC] = wp(0, hd - 2.2);
    addBox(baseWorld, 'solid', cxC, 3.66, czC, width + 0.45, 0.16, 4.6, [0.10, 0.24, 0.17], { rotY, bottomFace: true });
    addBox(baseWorld, 'solid', cxC, 3.54, czC, width - 1.2, 0.08, 0.38, [1.0, 0.95, 0.80], { rotY, emissive: 0.92 });
    // Yellow ADA tactile entry warning pad right on sidewalk threshold in front of stairs
    const [tx, tz] = wp(0, hd + 0.65);
    addBox(baseWorld, 'solid', tx, 0.252, tz, width - 0.6, 0.025, 0.72, [0.95, 0.78, 0.12], { rotY });
  };
  // 1. Wall St & Broad St Hero Street Entrance (walkable straight down to B1 Wall St Station!)
  addSubwayKiosk(29.5, 11.2, 5.4, 14.2, 0);
  // 2. Trinity Church / Wall & Broadway Entrance (West Tunnel Exit)
  addSubwayKiosk(-89.0, 11.5, 6.2, 13.8, 0);
  // 3. Fulton Transit Hub Entrance (North Tunnel Exit)
  addSubwayKiosk(-10.0, -159.2, 7.2, 13.6, Math.PI);

  // Historic Wall St, Broad St, Broadway, Liberty St, Central Park South & Fifth Ave Cast-Iron Streetlamps (strictly on curb edges!)
  const STREETLAMPS = [
    [-26, 20.4], [-48, 20.4], [14, 20.4], [35, 20.4], [64, 20.4], [95, 20.4], [122, 20.4],
    [-26, 39.8], [-48, 39.8], [24, 39.8], [56, 39.8], [88, 39.8], [120, 39.8],
    [-18.0, 52], [-18.0, 64], [-18.0, 82], [-18.0, 98], [-18.0, 128], [-18.0, 154],
    [  2.0, 52], [  2.0, 64], [  2.0, 82], [  2.0, 98], [  2.0, 128], [  2.0, 154],
    [-65.2, 16], [-65.2, -16], [-65.2, -55], [-65.2, -120], [-65.2, -175],
    [-86.8, -55], [-86.8, -120], [124.2, -55], [124.2, 55], [124.2, 135],
    [82, -103], [106, -103], [24, -103], [-24, -103]
  ];
  // Step 117: Auto-populate NYC curbside streetlamps along Central Park South, Chambers, Fulton, Broadway, Church, Fifth Ave & CPW!
  const addAutoLamp = (lx, lz) => {
    if (!pointInPoly(lx, lz, MANHATTAN_POLY)) return;
    if (intersectionBoxes.some(b => lx >= b.x0 && lx <= b.x1 && lz >= b.z0 && lz <= b.z1)) return;
    if (TRAFFIC_SIGNALS.some(t => Math.hypot(t.x - lx, t.z - lz) < 5.0)) return;
    if (STREETLAMPS.some(([ex, ez]) => Math.hypot(ex - lx, ez - lz) < 14.0)) return;
    STREETLAMPS.push([lx, lz]);
  };
  for (let lx = -184; lx <= 176; lx += 30) {
    addAutoLamp(lx, -345.2); // Central Park South (South Curb)
    addAutoLamp(lx, -364.8); // Central Park South (Park Wall Curb)
    addAutoLamp(lx, -296.2); // Chambers St
    addAutoLamp(lx, -196.2); // Fulton St
  }
  for (let lz = -336; lz <= -180; lz += 34) {
    addAutoLamp(-65.2, lz);  // Broadway East Curb
    addAutoLamp(-133.8, lz); // Church St East Curb
    addAutoLamp(124.2, lz);  // Fifth Ave / Water St West Curb
  }
  for (let lz = -608; lz <= -382; lz += 38) {
    addAutoLamp(-197.2, lz); // Central Park West Curb
    addAutoLamp(124.2, lz);  // Fifth Ave Museum Mile Curb
  }
  for (const [lx, lz] of STREETLAMPS) {
    addCylinder(baseWorld, 'solid', lx, 0.45, lz, 0.26, 0.34, 0.9, 6, [0.13, 0.16, 0.16]);
    addCylinder(baseWorld, 'solid', lx, 3.6,  lz, 0.11, 0.19, 6.2, 6, [0.16, 0.20, 0.19]);
    addCylinder(baseWorld, 'solid', lx, 6.75, lz, 0.32, 0.16, 0.24, 6, [0.12, 0.15, 0.15]);
    addBox(baseWorld, 'solid', lx, 7.15, lz, 0.56, 0.68, 0.56, [1.0, 0.85, 0.48], { emissive: 0.95 });
    addCylinder(baseWorld, 'solid', lx, 7.62, lz, 0.05, 0.34, 0.28, 6, [0.14, 0.17, 0.16]);
  }
  // QuantInvests.com HQ Front Plaza Electric Cyan Accent Bollards (#00F2FE)
  for (const qx of [30.5, 36.2, 43.8, 49.5]) {
    addCylinder(baseWorld, 'solid', qx, 0.65, 42.1, 0.18, 0.22, 1.3, 6, [0.06, 0.09, 0.15]);
    addCylinder(baseWorld, 'solid', qx, 1.36, 42.1, 0.17, 0.17, 0.22, 6, [0.00, 0.95, 1.00], 1.0);
  }

  buildNYSEComplex();

  // --- FEDERAL HALL NATIONAL MEMORIAL (26 WALL ST — Greek Revival Landmark east of NYSE!) ---
  const fhX = 48, fhZ = 2;
  addBox(baseWorld, 'marble', fhX, 7.5, fhZ - 1.5, 24, 15, 20, [0.92, 0.90, 0.85], { collide: true, uvTile: 10 });
  addBox(baseWorld, 'marble', fhX, 0.6, fhZ + 10.5, 24, 1.2, 6.5, [0.88, 0.86, 0.80]);
  addStairs(baseWorld, 'marble', fhX - 10, fhX + 10, fhZ + 16.5, fhZ + 13.0, 0.0, 1.2, 5, [0.86, 0.84, 0.78]);
  // 8 Doric Portico Columns facing Wall Street
  for (let i = 0; i < 8; i++) {
    addCylinder(baseWorld, 'marble', fhX - 10.5 + i * 3.0, 7.2, fhZ + 11.2, 0.55, 0.62, 11.8, 10, [0.94, 0.92, 0.87]);
  }
  addGablePrism(baseWorld, 'marble', 'marble', fhX, 14.5, fhZ + 11.2, 24.5, 4.6, 3.2, [0.90,0.87,0.80], [0.82,0.80,0.75]);
  // Sculpted Neoclassical Verdigris-Bronze George Washington Statue on the Federal Hall Steps!
  {
    const wx = fhX, wz = fhZ + 14.2, bronzeV = [0.24, 0.38, 0.32], bronzeHi = [0.31, 0.46, 0.39], bronzeDark = [0.18, 0.29, 0.25];
    addBox(baseWorld, 'marble', wx, 1.48, wz, 2.55, 0.56, 2.55, [0.76, 0.74, 0.70]); // Lower stepped plinth
    addBox(baseWorld, 'marble', wx, 2.42, wz, 1.92, 1.38, 1.92, [0.84, 0.82, 0.77], { collide: true }); // Inscribed pedestal
    addBox(baseWorld, 'marble', wx, 3.16, wz, 2.12, 0.16, 2.12, [0.88, 0.86, 0.80]); // Pedestal cornice
    addBox(baseWorld, 'solid',  wx, 2.45, wz + 0.98, 1.24, 0.72, 0.05, [0.46, 0.36, 0.20]); // Bronze inscription tablet
    // Sculpted Bronze Base & Anatomical Stance (Staggered Colonial Boots, Breeches, Tailored Coat, Draped Sash & Oath Gesture!)
    addCylinder(baseWorld, 'solid', wx, 3.30, wz, 0.60, 0.66, 0.14, 12, bronzeDark);
    // Left planted leg + right forward-stepped leg w/ sculpted boots
    addLimbSegment(baseWorld, 'solid', [wx - 0.18, 3.36, wz + 0.10], [wx - 0.17, 4.28, wz + 0.04], 0.11, 0.14, 8, bronzeV);
    addLimbSegment(baseWorld, 'solid', [wx + 0.19, 3.36, wz - 0.06], [wx + 0.17, 4.28, wz - 0.02], 0.11, 0.14, 8, bronzeV);
    // Sculpted Waistcoat Torso + Flared Colonial Frock Coat + Diagonal Draped Cloak Fold!
    addEllipsoid(baseWorld, 'solid', wx, 4.46, wz - 0.04, 0.36, 0.34, 0.28, 0, bronzeV, 0, 10, 6);    // Flared coat tails
    addEllipsoid(baseWorld, 'solid', wx, 4.92, wz,        0.34, 0.44, 0.25, 0, bronzeHi, 0, 10, 6);   // Tailored waistcoat chest
    addLimbSegment(baseWorld, 'solid', [wx + 0.34, 5.20, wz - 0.04], [wx - 0.26, 4.22, wz - 0.18], 0.14, 0.22, 8, bronzeDark); // Sweeping back cloak drape
    addEllipsoid(baseWorld, 'solid', wx, 5.24, wz,        0.42, 0.16, 0.24, 0, bronzeHi, 0, 10, 6);   // Sculpted shoulders
    addCylinder(baseWorld, 'solid',  wx, 5.42, wz + 0.01, 0.10, 0.12, 0.18, 8, bronzeV);              // Neck & cravat collar
    addEllipsoid(baseWorld, 'solid', wx, 5.66, wz + 0.02, 0.18, 0.22, 0.20, 0, bronzeHi, 0, 10, 6);   // Head
    addEllipsoid(baseWorld, 'solid', wx, 5.72, wz - 0.05, 0.19, 0.16, 0.18, 0, bronzeDark, 0, 8, 5);  // Sculpted colonial hair & queue
    // Two-Segment Articulated Right Arm (Extended in Presidential Oath) + Left Arm Resting on Oath Pedestal/Fasces!
    addLimbSegment(baseWorld, 'solid', [wx - 0.36, 5.18, wz], [wx - 0.46, 4.82, wz + 0.22], 0.10, 0.085, 7, bronzeHi);
    addLimbSegment(baseWorld, 'solid', [wx - 0.46, 4.82, wz + 0.22], [wx - 0.38, 4.88, wz + 0.62], 0.08, 0.06, 7, bronzeHi);
    addEllipsoid(baseWorld, 'solid', wx - 0.37, 4.89, wz + 0.66, 0.065, 0.045, 0.09, 0, bronzeHi, 0, 6, 4); // Open oath hand
    addLimbSegment(baseWorld, 'solid', [wx + 0.36, 5.18, wz], [wx + 0.42, 4.74, wz + 0.06], 0.10, 0.085, 7, bronzeV);
    addLimbSegment(baseWorld, 'solid', [wx + 0.42, 4.74, wz + 0.06], [wx + 0.38, 4.38, wz + 0.22], 0.08, 0.065, 7, bronzeV);
    addCylinder(baseWorld, 'solid', wx + 0.46, 3.84, wz + 0.18, 0.13, 0.15, 1.04, 8, bronzeDark); // Classical fasces pillar beside left hand
  }
  addCrate(fhX + 12, 0, fhZ + 14, 2);

  // --- QUANTINVESTS.COM EXECUTIVE TRADING FLOOR & 2F GLASS CATWALK ATRIUM (X: 27..53, Z: 43..67, Y=0.5m & 2F Y=4.65m) ---
  {
    const qiTeal = [0.00, 0.95, 1.00], qiAmber = [1.00, 0.72, 0.20], qiViolet = [0.66, 0.36, 0.98];
    const qiObs = [0.05, 0.07, 0.12], qiSteel = [0.16, 0.20, 0.28], brick = [0.64, 0.38, 0.30];
    const leather = [0.11, 0.12, 0.14], woodBaffle = [0.58, 0.36, 0.18];

    // 1F Dark Polished Slate Floor Slab + Walkable Floor Zone + Broad Entry Steps
    addBox(baseWorld, 'floorTile', 40, 0.25, 55, 26, 0.5, 24, [0.18, 0.22, 0.28], { uvTile: 5 });
    floorZones.push({ minX: 27.2, maxX: 52.8, minZ: 43.2, maxZ: 66.8, y0: 0.5, y1: 0.5, axis: null });
    addStairs(baseWorld, 'marble', 35.5, 44.5, 40.0, 43.2, 0.0, 0.5, 3, [0.76, 0.78, 0.80]);

    // Outer Architectural Brick + Panoramic Upper Skyline Glass Curtain Wall & Exposed Steel Atrium Columns
    addBox(baseWorld, 'marble', 31.2, 2.7, 43.2, 8.8,  4.8, 1.0, brick, { collide: true, uvTile: 8 });
    addBox(baseWorld, 'marble', 48.8, 2.7, 43.2, 8.8,  4.8, 1.0, brick, { collide: true, uvTile: 8 });
    // Panoramic dark-tinted upper glass windows overlooking Wall St & NYSE (Ref #1 skyline window wall!)
    addBox(baseWorld, 'porticoGlass', 31.2, 6.6, 43.2, 8.6, 3.0, 0.45, [0.58, 0.84, 0.96], { uvTile: 6 });
    addBox(baseWorld, 'porticoGlass', 48.8, 6.6, 43.2, 8.6, 3.0, 0.45, [0.58, 0.84, 0.96], { uvTile: 6 });
    addBox(baseWorld, 'solid',  40.0, 6.9, 43.2, 9.2,  2.8, 1.1, [0.07, 0.10, 0.16]);
    addBox(baseWorld, 'solid',  35.6, 3.0, 43.2, 0.28, 5.0, 1.15, qiSteel);
    addBox(baseWorld, 'solid',  44.4, 3.0, 43.2, 0.28, 5.0, 1.15, qiSteel);
    addBox(baseWorld, 'solid',  40.0, 5.45, 43.2, 9.0, 0.16, 1.18, qiTeal, { emissive: 0.95 });
    addBox(baseWorld, 'marble', 27.2, 4.4, 55.0, 1.0,  8.2, 24.4, brick, { collide: true, uvTile: 8 });
    addBox(baseWorld, 'marble', 52.8, 4.4, 55.0, 1.0,  8.2, 24.4, brick, { collide: true, uvTile: 8 });
    addBox(baseWorld, 'marble', 40.0, 4.4, 66.8, 26.4, 8.2, 1.0, brick, { collide: true, uvTile: 8 });
    addBox(baseWorld, 'qiBrand', 40.0, 6.9, 42.5, 14.5, 2.4, 0.2, [1,1,1], { uvStretch: true, emissive: 0.72 });

    // Exposed Dark-Steel Structural Atrium Columns & Subtle Cyan Edge Strips (Ref #2 Cyber-Wall Street frame!)
    for (const [cx, cz] of [[32.0, 46.2],[48.0, 46.2],[32.0, 55.5],[48.0, 55.5],[32.0, 62.6],[48.0, 62.6]]) {
      addBox(baseWorld, 'solid', cx, 4.35, cz, 0.34, 7.8, 0.34, [0.09, 0.12, 0.18]);
      addBox(baseWorld, 'solid', cx, 4.35, cz + (cz < 55 ? 0.18 : -0.18), 0.08, 7.6, 0.04, qiTeal, { emissive: 0.55 });
    }

    // GIANT INTERACTIVE PIPELINE MAP CINEMA WALL SCREEN (South Hero Wall X=40, Z=65.85 — Walk up & Press [E] or [P]!)
    addBox(baseWorld, 'solid',        40.0, 4.25, 66.05, 16.4, 5.8, 0.36, qiObs);
    addBox(baseWorld, 'solid',        40.0, 7.20, 65.98, 16.5, 0.14, 0.42, qiTeal, { emissive: 1.0 });
    addBox(baseWorld, 'solid',        40.0, 1.25, 65.98, 16.5, 0.14, 0.42, qiViolet, { emissive: 0.95 });
    addBox(baseWorld, 'pipelineWall', 40.0, 4.25, 65.82, 15.6, 5.3, 0.08, [1,1,1], { uvStretch: true, emissive: 0.92 });
    // Glowing Interactive Entry Pedestal right in front of the Giant Pipeline Wall Screen (X=40, Z=61.4)
    addBox(baseWorld, 'solid',    40.0, 0.514, 61.55, 3.9, 0.02, 1.85, [0.05, 0.07, 0.10]); // Contact shadow pad
    addBox(baseWorld, 'solid',    40.0, 0.55,  61.4,  3.7, 0.08, 1.55, qiObs);
    addBox(baseWorld, 'solid',    40.0, 0.60,  61.4,  3.5, 0.025, 1.38, [0.08, 0.58, 0.68], { emissive: 0.45 });
    addBox(baseWorld, 'solid',    39.32, 1.04, 61.8,  0.14, 0.92, 0.52, qiSteel); // Left lectern leg
    addBox(baseWorld, 'solid',    40.68, 1.04, 61.8,  0.14, 0.92, 0.52, qiSteel); // Right lectern leg
    addBox(baseWorld, 'solid',    40.0,  1.04, 61.8,  1.22, 0.86, 0.38, qiObs, { collide: true }); // Core pedestal
    addBox(baseWorld, 'solid',    40.0,  1.52, 61.8,  1.72, 0.07, 0.66, [0.16, 0.20, 0.26]); // Beveled console deck
    addBox(baseWorld, 'solid',    40.0,  1.57, 61.62, 0.56, 0.024, 0.20, [0.11, 0.14, 0.18]); // Keyboard
    addBox(baseWorld, 'solid',    40.0,  1.68, 61.90, 0.12, 0.28, 0.07, qiSteel); // Monitor neck
    addBox(baseWorld, 'solid',    40.0,  1.92, 61.88, 1.44, 0.72, 0.06, [0.08, 0.10, 0.14]); // Slim monitor bezel
    addBox(baseWorld, 'qiScreen', 40.0,  1.92, 61.84, 1.32, 0.62, 0.03, [1,1,1], { uvStretch: true, emissive: 0.90 });

    // Glowing #00F2FE Recessed Floor Runway LED Channels (Entrance -> Reception -> AI Core Hub -> Pipeline Screen)
    addBox(baseWorld, 'solid', 37.8, 0.51, 52.8, 0.14, 0.03, 17.8, qiTeal, { emissive: 0.95 });
    addBox(baseWorld, 'solid', 42.2, 0.51, 52.8, 0.14, 0.03, 17.8, qiTeal, { emissive: 0.95 });
    addCylinder(baseWorld, 'solid', 40.0, 0.52, 55.5, 2.65, 2.65, 0.03, 12, qiObs);
    addCylinder(baseWorld, 'solid', 40.0, 0.53, 55.5, 2.45, 2.45, 0.03, 12, qiTeal, 0.90);
    addCylinder(baseWorld, 'solid', 40.0, 0.54, 55.5, 2.25, 2.25, 0.03, 12, [0.09, 0.13, 0.20]);

    // Brushed-Steel & Obsidian Reception / Architect M&A Control Console (X=40, Z=48.5 — Interactive [E]!)
    addBox(baseWorld, 'solid',    40.0, 0.514, 48.5, 4.95, 0.02, 1.56, [0.04, 0.06, 0.09]); // Contact shadow pad
    addBox(baseWorld, 'solid',    40.0, 0.58,  48.5, 4.42, 0.16, 1.12, [0.14, 0.18, 0.23]); // Recessed steel toe-kick
    addBox(baseWorld, 'solid',    40.0, 1.22,  48.5, 4.60, 1.14, 1.24, qiObs, { collide: true });
    for (let px = 38.0; px <= 42.0; px += 0.8) {
      addBox(baseWorld, 'solid',  px,   1.22,  47.87, 0.08, 1.06, 0.04, [0.18, 0.22, 0.28]); // Vertical fluted mullions
    }
    addBox(baseWorld, 'marble',   40.0, 1.84,  48.5, 4.78, 0.10, 1.38, [0.88, 0.90, 0.92]);
    addBox(baseWorld, 'solid',    40.0, 0.67,  47.86, 4.5, 0.05, 0.04, qiTeal, { emissive: 0.85 });
    addBox(baseWorld, 'solid',    40.0, 1.74,  47.86, 4.5, 0.04, 0.04, qiTeal, { emissive: 0.78 });
    // Center + Flanking Wing Monitors on Brushed-Steel Arms w/ Slim Bezels & Desk Keyboard
    for (const [mx, mz, mw, mh, mrot] of [[40.0, 48.50, 1.82, 0.98, 0], [38.35, 48.66, 1.26, 0.84, 0.26], [41.65, 48.66, 1.26, 0.84, -0.26]]) {
      addCylinder(baseWorld, 'solid', mx, 2.04, mz + 0.06, 0.04, 0.055, 0.36, 6, qiSteel);
      addBox(baseWorld, 'solid',    mx, 2.38, mz, mw, mh, 0.07, [0.08, 0.10, 0.14], { rotY: mrot });
      addBox(baseWorld, 'qiScreen', mx + Math.sin(mrot) * 0.04, 2.38, mz - Math.cos(mrot) * 0.04, mw - 0.10, mh - 0.10, 0.03, [1,1,1], { rotY: mrot, uvStretch: true, emissive: 0.86 });
    }
    addBox(baseWorld, 'solid',    40.0, 1.91,  48.88, 0.62, 0.025, 0.22, [0.12, 0.15, 0.19]); // Reception keyboard

    // Helper for Realistic Liquid-Cooled Quant Workstation Mid-Tower PCs across ALL 12 AI Agent Cubicles (1F & 3F!)
    const addCubiclePCTower = (pcX, dY, pcZ, inSign, stCol) => {
      // 4 machined aluminum case feet lifting tower cleanly off oak desk
      for (const fx of [-0.18, 0.18]) for (const fz of [-0.08, 0.08]) {
        addCylinder(baseWorld, 'solid', pcX + fx, dY + 0.012, pcZ + fz, 0.016, 0.018, 0.020, 6, [0.56, 0.60, 0.66]);
      }
      // Chassis frame (bottom, top w/ dust mesh, rear, outer -Z side) leaving +Z tempered-glass showcase bay open!
      addBox(baseWorld, 'solid', pcX, dY + 0.032, pcZ, 0.46, 0.020, 0.22, [0.10, 0.12, 0.16]);
      addBox(baseWorld, 'solid', pcX, dY + 0.468, pcZ, 0.46, 0.020, 0.22, [0.10, 0.12, 0.16]);
      addBox(baseWorld, 'grate', pcX, dY + 0.480, pcZ, 0.34, 0.008, 0.16, [0.22, 0.25, 0.30], { uvTile: 0.5 });
      addBox(baseWorld, 'solid', pcX - inSign * 0.22, dY + 0.25, pcZ, 0.020, 0.42, 0.22, [0.10, 0.12, 0.15]); // Rear I/O panel
      addBox(baseWorld, 'solid', pcX, dY + 0.25, pcZ - 0.10, 0.46, 0.42, 0.020, [0.09, 0.11, 0.15]);          // Back steel wall
      // Front Triple-120mm Curved-Blade Mesh Intake Panel (`TEX.pcFront`) facing the cubicle aisle (`inSign`)!
      addBox(baseWorld, 'pcFront', pcX + inSign * 0.226, dY + 0.25, pcZ, 0.016, 0.422, 0.208, [1, 1, 1], { uvStretch: true, emissive: 0.18 });
      // Recessed Internal PC Components visible through the +Z tempered-glass window!
      addBox(baseWorld, 'solid', pcX, dY + 0.088, pcZ, 0.41, 0.092, 0.19, [0.07, 0.09, 0.12]);               // Lower PSU shroud
      addBox(baseWorld, 'solid', pcX - inSign * 0.03, dY + 0.29, pcZ - 0.072, 0.25, 0.28, 0.014, [0.06, 0.08, 0.11]); // ATX Motherboard
      // 3 Vertical DDR5 RAM sticks w/ subtle accent lightbar
      for (let r = 0; r < 3; r++) {
        addBox(baseWorld, 'solid', pcX + inSign * (0.03 + r * 0.022), dY + 0.34, pcZ - 0.048, 0.010, 0.095, 0.032, [0.16, 0.18, 0.22]);
        addBox(baseWorld, 'solid', pcX + inSign * (0.03 + r * 0.022), dY + 0.34, pcZ - 0.030, 0.006, 0.088, 0.004, stCol, { emissive: 0.65 });
      }
      // Circular AIO CPU Liquid Cooler Block + Curved Tubes -> Top Radiator
      addLimbSegment(baseWorld, 'solid', [pcX - inSign * 0.05, dY + 0.33, pcZ - 0.068], [pcX - inSign * 0.05, dY + 0.33, pcZ - 0.018], 0.038, 0.036, 10, [0.12, 0.14, 0.18]);
      addLimbSegment(baseWorld, 'solid', [pcX - inSign * 0.05, dY + 0.33, pcZ - 0.017], [pcX - inSign * 0.05, dY + 0.33, pcZ - 0.013], 0.024, 0.024, 10, stCol, 0.85);
      addLimbSegment(baseWorld, 'solid', [pcX - inSign * 0.01, dY + 0.34, pcZ - 0.020], [pcX + inSign * 0.08, dY + 0.43, pcZ + 0.015], 0.010, 0.010, 5, [0.14, 0.15, 0.18]);
      // Horizontal 3-Slot GPU Card w/ Brushed Backplate & Subtle Edge Lightbar
      addBox(baseWorld, 'solid', pcX - inSign * 0.02, dY + 0.215, pcZ - 0.008, 0.29, 0.052, 0.12, [0.17, 0.20, 0.25]);
      addBox(baseWorld, 'solid', pcX - inSign * 0.02, dY + 0.244, pcZ - 0.008, 0.29, 0.008, 0.12, [0.34, 0.38, 0.44]);
      addBox(baseWorld, 'solid', pcX - inSign * 0.01, dY + 0.218, pcZ + 0.054, 0.10, 0.010, 0.005, stCol, { emissive: 0.78 });
      // Slim Dark-Steel Perimeter Frame around +Z Glass Window
      addBox(baseWorld, 'solid', pcX, dY + 0.452, pcZ + 0.104, 0.44, 0.022, 0.014, [0.12, 0.14, 0.18]);
      addBox(baseWorld, 'solid', pcX, dY + 0.048, pcZ + 0.104, 0.44, 0.022, 0.014, [0.12, 0.14, 0.18]);
      addBox(baseWorld, 'solid', pcX - 0.214, dY + 0.25, pcZ + 0.104, 0.022, 0.40, 0.014, [0.12, 0.14, 0.18]);
      addBox(baseWorld, 'solid', pcX + 0.214, dY + 0.25, pcZ + 0.104, 0.022, 0.40, 0.014, [0.12, 0.14, 0.18]);
    };

    // STEP 66 — TWIN ROWS OF INDUSTRIAL GREY AI AGENT CUBICLES (8 Labeled Workstations w/ Dual Code Screens, Liquid-Cooled PCs, Mechanical Keyboards & Swivel Chairs!)
    const cubAlum = [0.64, 0.68, 0.74], deskOak = [0.76, 0.70, 0.62], deskLeg = [0.18, 0.21, 0.26];
    const cubZList = [52.85, 54.70, 56.55, 58.40];
    const cubStatusCols = [
      [[0.00, 0.92, 0.50], [0.00, 0.95, 1.00], [0.66, 0.38, 0.98], [0.22, 0.78, 1.00]],
      [[0.00, 0.95, 1.00], [0.00, 0.92, 0.50], [0.96, 0.74, 0.18], [1.00, 0.36, 0.28]]
    ];
    for (let rowIdx = 0; rowIdx < 2; rowIdx++) {
      const isWest = rowIdx === 0;
      const wallX = isWest ? 33.36 : 46.64;  // Outer cubicle spine wall (away from central runway)
      const inSign = isWest ? 1 : -1;        // +1 points inward toward X=40 runway
      const deskX = wallX + inSign * 0.56;   // Desk worktop X (33.92 West / 46.08 East)
      const chairX = wallX + inSign * 1.44;  // Swivel chair X (34.80 West / 45.20 East)

      // Continuous industrial grey acoustic back spine wall + brushed aluminum top cap rail (7.6m long!)
      addBox(baseWorld, 'cubicleFabric', wallX, 1.24, 55.62, 0.14, 1.48, 7.62, [1, 1, 1], { collide: true, uvTile: 3 });
      addBox(baseWorld, 'solid', wallX, 2.00, 55.62, 0.17, 0.06, 7.66, cubAlum);

      // 5 Side Cubicle Partition Dividers forming 4 distinct enclosed bays opening onto the central boss walkway!
      for (let d = 0; d < 5; d++) {
        const dz = 51.92 + d * 1.85;
        const divX = wallX + inSign * 0.96;
        addBox(baseWorld, 'cubicleFabric', divX, 1.24, dz, 1.92, 1.46, 0.12, [1, 1, 1], { uvTile: 2 });
        addBox(baseWorld, 'solid', divX, 1.99, dz, 1.96, 0.06, 0.15, cubAlum);
        // Brushed aluminum corner end-post facing the central runway + glowing status beacon cap!
        const postX = wallX + inSign * 1.92;
        addBox(baseWorld, 'solid', postX, 1.26, dz, 0.10, 1.52, 0.14, cubAlum);
        const capCol = cubStatusCols[rowIdx][Math.min(3, d)];
        addBox(baseWorld, 'solid', postX, 2.05, dz, 0.11, 0.07, 0.15, capCol, { emissive: 0.95 });
      }

      // 4 Fully Equipped AI Agent Desks inside each Cubicle Bay!
      for (let ci = 0; ci < 4; ci++) {
        const tz = cubZList[ci];
        const stCol = cubStatusCols[rowIdx][ci];
        // Glowing status LED strip along the back top rail of this cubicle + aisle nameplate sign
        addBox(baseWorld, 'solid', wallX + inSign * 0.08, 1.94, tz, 0.04, 0.05, 1.58, stCol, { emissive: 0.95 });
        addBox(baseWorld, 'solid', wallX + inSign * 1.88, 1.72, tz - 0.84, 0.08, 0.22, 0.14, qiObs);
        addBox(baseWorld, 'solid', wallX + inSign * 1.93, 1.72, tz - 0.84, 0.02, 0.14, 0.10, stCol, { emissive: 0.92 });

        // Warm matte-oak L-Desk worktop + steel frame legs + under-desk rolling file pedestal!
        addBox(baseWorld, 'solid', deskX, 1.24, tz, 0.92, 0.07, 1.68, deskOak, { collide: true });
        addBox(baseWorld, 'solid', deskX + inSign * 0.42, 0.86, tz - 0.72, 0.06, 0.72, 0.06, deskLeg);
        addBox(baseWorld, 'solid', deskX + inSign * 0.42, 0.86, tz + 0.72, 0.06, 0.72, 0.06, deskLeg);
        addBox(baseWorld, 'solid', deskX - inSign * 0.10, 0.84, tz + 0.56, 0.48, 0.68, 0.44, [0.24, 0.27, 0.32]); // Drawer unit
        addBox(baseWorld, 'solid', deskX + inSign * 0.15, 1.02, tz + 0.56, 0.03, 0.03, 0.22, cubAlum);
        addBox(baseWorld, 'solid', deskX + inSign * 0.15, 0.82, tz + 0.56, 0.03, 0.03, 0.22, cubAlum);

        // Dual Widescreen Monitors (Live AI Code IDE + Quant Terminal) on chrome stands!
        const monX = deskX - inSign * 0.20;
        for (const [mOff, mTex, mRot] of [[-0.36, 'agentDeskCode', inSign * 0.18], [0.30, isWest ? 'qiScreen' : 'qiHoloChart', -inSign * 0.18]]) {
          addBox(baseWorld, 'solid', monX - inSign * 0.05, 1.44, tz + mOff, 0.05, 0.34, 0.05, deskLeg);
          addBox(baseWorld, 'solid', monX, 1.62, tz + mOff, 0.05, 0.44, 0.64, [0.08, 0.10, 0.14], { rotY: mRot });
          addBox(baseWorld, mTex, monX + inSign * 0.03, 1.62, tz + mOff, 0.02, 0.39, 0.58, [1, 1, 1], { rotY: mRot, uvStretch: true, emissive: 0.96 });
        }

        // Sculpted Liquid-Cooled Quant Mid-Tower PC right on the desk corner (TEX.pcFront mesh + visible internal GPU/RAM/AIO!)
        addCubiclePCTower(deskX - inSign * 0.14, 1.275, tz - 0.68, inSign, stCol);

        // Dark Desk Mat, Custom 75% Mechanical Keyboard (TEX.keyboard), Ergonomic Mouse, Coffee Mug & Mini Desk Plant!
        addBox(baseWorld, 'solid',    deskX + inSign * 0.18, 1.28, tz - 0.02, 0.36, 0.014, 0.86, [0.10, 0.12, 0.16]);
        addBox(baseWorld, 'solid',    deskX + inSign * 0.18, 1.298, tz - 0.08, 0.165, 0.024, 0.44, [0.15, 0.17, 0.21]);
        addBox(baseWorld, 'keyboard', deskX + inSign * 0.18, 1.311, tz - 0.08, 0.42, 0.008, 0.15, [1, 1, 1], { rotY: inSign * Math.PI * 0.5, uvStretch: true, emissive: 0.18 });
        addEllipsoid(baseWorld, 'solid', deskX + inSign * 0.20, 1.30, tz + 0.26, 0.055, 0.024, 0.036, 0, [0.18, 0.20, 0.24], 0, 8, 5);
        // Step 107: Universal Default Mini Desk Succulent Rosette + warm ceramic mug
        const plX = deskX - inSign * 0.16, plZ = tz + 0.66;
        addPottedPlant(baseWorld, plX, 1.28, plZ, { scale: 0.22, pot: 'ceramic', style: 'succulent', seed: tz * 13 + plX });
        addCylinder(baseWorld, 'solid', deskX + inSign * 0.22, 1.33, tz + 0.54, 0.042, 0.038, 0.10, 6, qiAmber, 0.25);

        // Sculpted Ergonomic Office Swivel Chair positioned cleanly for the seated typing AI agent!
        addCylinder(baseWorld, 'solid', chairX, 0.56, tz, 0.32, 0.36, 0.06, 6, qiSteel);
        addCylinder(baseWorld, 'solid', chairX, 0.76, tz, 0.042, 0.042, 0.34, 6, cubAlum);
        addBox(baseWorld, 'solid', chairX, 0.94, tz, 0.56, 0.10, 0.56, leather);
        addBox(baseWorld, 'solid', chairX + inSign * 0.26, 1.38, tz, 0.10, 0.82, 0.52, [0.16, 0.18, 0.22]);
        addBox(baseWorld, 'solid', chairX + inSign * 0.24, 1.84, tz, 0.09, 0.16, 0.34, leather);
      }
    }

    // Playful Wall St "Performance Review Armory" Glass Display Case (North-West Wall X=28.05, Z=49.6 — nods to viral AI Agent Studio!)
    {
      const ax = 28.05, az = 49.6;
      addBox(baseWorld, 'solid', ax, 2.05, az, 0.36, 1.85, 2.10, qiObs);
      addBox(baseWorld, 'solid', ax + 0.16, 2.05, az, 0.04, 1.68, 1.92, [0.12, 0.15, 0.20]);
      addBox(baseWorld, 'solid', ax + 0.18, 2.94, az, 0.08, 0.14, 1.98, [0.96, 0.26, 0.22], { emissive: 0.92 }); // Red "AGENT REVIEW ARMORY" top LED bar
      // Stylized Chrome/Wood "Motivation Bat" mounted horizontally + Neon EMP Wand + Gold Whistle!
      addLimbSegment(baseWorld, 'solid', [ax + 0.22, 2.42, az - 0.68], [ax + 0.22, 2.42, az + 0.62], 0.028, 0.054, 7, [0.76, 0.58, 0.34]);
      addLimbSegment(baseWorld, 'solid', [ax + 0.22, 1.98, az - 0.42], [ax + 0.22, 1.98, az + 0.42], 0.032, 0.032, 6, [0.00, 0.95, 1.00], 0.85);
      addBox(baseWorld, 'solid', ax + 0.22, 1.56, az, 0.06, 0.28, 0.44, [0.96, 0.78, 0.20], { emissive: 0.35 }); // "PIP / Review Clipboard"
      addBox(baseWorld, 'porticoGlass', ax + 0.28, 2.05, az, 0.04, 1.72, 1.96, [0.72, 0.92, 1.00]);
    }

    // REF #1 — LEFT (WEST) WALL: 2-STORY SPLIT HOLOGRAPHIC CYAN TELEMETRY WALLS (ZERO CLIPPING WITH 2F CATWALK!)
    // 1F Ground-Floor Wall Screens (Y: 1.32..4.18 — cleanly below the Y=4.51m underside of the 2F Catwalk!)
    addBox(baseWorld, 'solid', 27.80, 2.75, 56.2, 0.14, 3.00, 12.6, qiObs);
    for (const pz of [52.2, 56.2, 60.2]) {
      addBox(baseWorld, 'qiHoloChart', 27.90, 2.75, pz, 0.06, 2.72, 3.72, [1,1,1], { uvStretch: true, emissive: 0.96 });
    }
    addBox(baseWorld, 'solid', 27.92, 4.22, 56.2, 0.08, 0.08, 12.6, qiTeal, { emissive: 1.0 });
    addBox(baseWorld, 'solid', 27.92, 1.28, 56.2, 0.08, 0.08, 12.6, qiTeal, { emissive: 0.90 });
    // 2F Upper-Gallery Wall Screens (Y: 5.95..7.48 — cleanly above the 2F Catwalk floor & analyst desk monitors!)
    addBox(baseWorld, 'solid', 27.80, 6.72, 56.2, 0.14, 1.66, 12.6, qiObs);
    for (const pz of [52.2, 56.2, 60.2]) {
      addBox(baseWorld, 'qiHoloChart', 27.90, 6.72, pz, 0.06, 1.48, 3.72, [1,1,1], { uvStretch: true, emissive: 0.96 });
    }
    addBox(baseWorld, 'solid', 27.92, 7.52, 56.2, 0.08, 0.08, 12.6, qiTeal, { emissive: 1.0 });
    addBox(baseWorld, 'solid', 27.92, 5.92, 56.2, 0.08, 0.06, 12.6, qiTeal, { emissive: 0.85 });

    // REF #1 — RIGHT (EAST) WALL: 2-STORY SPLIT AMBER LED QUOTE MATRIX + CYAN ORDER-BOOK WALLS (ZERO CLIPPING!)
    // 1F Ground-Floor Amber & Cyan Quote Boards (Y: 1.32..4.18)
    addBox(baseWorld, 'solid', 52.20, 2.75, 55.6, 0.14, 3.00, 12.2, qiObs);
    for (const pz of [51.8, 55.6, 59.4]) {
      addBox(baseWorld, 'qiAmberBoard', 52.10, 2.75, pz, 0.06, 2.72, 3.60, [1,1,1], { uvStretch: true, emissive: 0.96 });
    }
    addBox(baseWorld, 'solid', 52.08, 4.22, 55.6, 0.08, 0.08, 12.2, qiAmber, { emissive: 1.0 });
    addBox(baseWorld, 'solid', 52.08, 1.28, 55.6, 0.08, 0.08, 12.2, qiTeal, { emissive: 0.90 });
    // 2F Upper-Gallery Amber Quote Ribbon Boards (Y: 5.95..7.48)
    addBox(baseWorld, 'solid', 52.20, 6.72, 55.6, 0.14, 1.66, 12.2, qiObs);
    for (const pz of [51.8, 55.6, 59.4]) {
      addBox(baseWorld, 'qiAmberBoard', 52.10, 6.72, pz, 0.06, 1.48, 3.60, [1,1,1], { uvStretch: true, emissive: 0.96 });
    }
    addBox(baseWorld, 'solid', 52.08, 7.52, 55.6, 0.08, 0.08, 12.2, qiAmber, { emissive: 1.0 });
    addBox(baseWorld, 'solid', 52.08, 5.92, 55.6, 0.08, 0.06, 12.2, qiTeal, { emissive: 0.85 });

    // Step 107: Universal Default Potted Executive Fiddle-Leaf Ficus Trees framing North windows!
    for (const [tx, tz] of [[33.4, 44.6], [45.0, 44.6]]) {
      addPottedPlant(baseWorld, tx, 0.50, tz, { scale: 1.22, pot: 'obsidian', style: 'fiddle', seed: tx + tz });
    }

    // Wall-Mounted North-Bay Brand Sign + Step 100 Blueprint Double-Pedestal Founder's Partner's Desk & Swivel Chair + 3D AI Companion iPad Dock ([E]!)
    addBox(baseWorld, 'qiBrand',   27.85, 3.2, 46.6, 0.14, 2.2, 4.4, [1,1,1], { uvStretch: true, emissive: 0.78 });
    {
      const fx = 31.2, fz = 64.2;
      addExecutivePartnersDesk(baseWorld, fx, 0.50, fz, {
        w: 3.12, d: 1.44, h: 0.94, rotY: Math.PI,
        woodCol: [0.44, 0.28, 0.17], darkCol: [0.22, 0.13, 0.08], trimCol: [0.32, 0.20, 0.12],
        panelCol: [0.62, 0.42, 0.26], leather: [0.08, 0.12, 0.16], brass: [0.84, 0.68, 0.30]
      });
      addBox(baseWorld, 'solid',     fx - 0.18, 1.462, fz - 0.18, 0.52, 0.024, 0.18, [0.16, 0.18, 0.22]); // Mechanical keyboard
      addEllipsoid(baseWorld, 'solid', fx + 0.22, 1.46, fz - 0.18, 0.05, 0.022, 0.038, 0, [0.18, 0.20, 0.24], 0, 6, 4); // Wireless mouse
      // Ultrawide Curved Monitor on Brushed-Aluminum Arm
      addCylinder(baseWorld, 'solid', fx - 0.22, 1.58, fz + 0.36, 0.04, 0.055, 0.30, 6, qiSteel);
      addBox(baseWorld, 'solid',     fx - 0.22, 1.84, fz + 0.32, 1.54, 0.74, 0.06, [0.08, 0.10, 0.14]);
      addBox(baseWorld, 'qiScreen',  fx - 0.22, 1.84, fz + 0.28, 1.44, 0.65, 0.03, [1,1,1], { uvStretch: true, emissive: 0.84 });
      // Sculpted 5-Spoke High-Back Executive Swivel Chair tucked in front of Founder's Desk
      const chZ = 62.95;
      addCylinder(baseWorld, 'solid', fx, 0.514, chZ, 0.44, 0.44, 0.02, 8, [0.04, 0.05, 0.08]);
      for (let sp = 0; sp < 5; sp++) {
        const a = (sp / 5) * Math.PI * 2;
        addLimbSegment(baseWorld, 'solid', [fx, 0.58, chZ], [fx + Math.sin(a) * 0.38, 0.55, chZ + Math.cos(a) * 0.38], 0.03, 0.022, 5, qiSteel);
      }
      addCylinder(baseWorld, 'solid', fx, 0.74, chZ, 0.042, 0.042, 0.34, 6, [0.54, 0.58, 0.64]);
      addBox(baseWorld, 'solid',     fx, 0.94, chZ, 0.64, 0.10, 0.62, leather);
      addBox(baseWorld, 'solid',     fx, 1.40, chZ - 0.28, 0.60, 0.88, 0.11, [0.14, 0.16, 0.20]);
      addBox(baseWorld, 'solid',     fx, 1.90, chZ - 0.26, 0.38, 0.18, 0.10, leather); // Headrest
      for (const side of [-0.33, 0.33]) {
        addBox(baseWorld, 'solid', fx + side, 1.12, chZ - 0.02, 0.06, 0.34, 0.08, qiSteel);
        addBox(baseWorld, 'solid', fx + side, 1.28, chZ + 0.02, 0.08, 0.05, 0.44, leather); // Armrest
      }
    }
    // Glowing Angled 3D AI Companion iPad Pedestal Dock on the Founder's Desk (X=32.32, Z=64.05 — [E] opens iPad OS!)
    {
      const dx = 32.32, dz = 64.05, rot = -0.32;
      addBox(baseWorld, 'solid',      dx, 1.435, dz, 0.46, 0.05, 0.36, qiObs, { rotY: rot });
      addBox(baseWorld, 'solid',      dx, 1.425, dz, 0.50, 0.025, 0.40, qiTeal, { rotY: rot, emissive: 1.0 });
      addBox(baseWorld, 'solid',      dx + 0.03, 1.56, dz + 0.10, 0.18, 0.24, 0.08, qiSteel, { rotY: rot });
      addBox(baseWorld, 'solid',      dx, 1.70, dz, 0.54, 0.40, 0.05, qiObs, { rotY: rot });
      addBox(baseWorld, 'solid',      dx, 1.70, dz, 0.56, 0.42, 0.03, qiTeal, { rotY: rot, emissive: 0.85 });
      addBox(baseWorld, 'ipadScreen', dx - Math.sin(rot) * 0.032, 1.70, dz - Math.cos(rot) * 0.032, 0.48, 0.34, 0.014, [1,1,1], { rotY: rot, uvStretch: true, emissive: 1.0 });
    }

    // North-East PERSONAL AI HARDWARE ASSEMBLY WORKBENCH (X=46.2, Z=47.0 — Interactive [E]!)
    {
      const bx = 46.2, bz = 47.0;
      addBox(baseWorld, 'solid', bx, 0.52, bz, 3.8, 0.04, 2.4, [0.08, 0.14, 0.20]);
      addBox(baseWorld, 'solid', bx, 0.53, bz + 1.15, 3.6, 0.04, 0.08, qiTeal, { emissive: 0.95 });
      addBox(baseWorld, 'solid', bx, 1.42, bz, 3.35, 0.12, 1.55, [0.16, 0.19, 0.24], { collide: true });
      for (const lx of [-1.52, 1.52]) for (const lz of [-0.66, 0.66]) {
        addBox(baseWorld, 'solid', bx + lx, 0.94, bz + lz, 0.12, 0.88, 0.12, qiSteel);
      }
      addBox(baseWorld, 'solid', bx, 0.82, bz, 3.1, 0.08, 1.25, qiObs);
      addBox(baseWorld, 'solid', bx + 0.18, 1.49, bz, 2.15, 0.03, 1.18, [0.06, 0.22, 0.30]);
      addBox(baseWorld, 'solid', bx, 1.38, bz + 0.78, 3.25, 0.07, 0.04, qiTeal, { emissive: 0.95 });
      for (const lx of [-1.52, 1.52]) addBox(baseWorld, 'solid', bx + lx, 2.12, bz - 0.68, 0.10, 1.42, 0.10, qiSteel);
      addBox(baseWorld, 'solid', bx, 2.82, bz - 0.36, 3.20, 0.10, 0.72, qiObs);
      addBox(baseWorld, 'solid', bx, 2.75, bz - 0.18, 2.95, 0.06, 0.18, [0.92, 0.99, 1.0], { emissive: 1.0 });
      // Elevated Diagnostic Telemetry Display on Brushed Aluminum Stand (clear above PSU!) + Tool Tray
      addCylinder(baseWorld, 'solid', bx - 1.18, 1.66, bz - 0.46, 0.03, 0.04, 0.36, 6, qiSteel);
      addBox(baseWorld, 'solid',    bx - 1.18, 2.02, bz - 0.44, 0.78, 0.50, 0.06, qiObs);
      addBox(baseWorld, 'qiScreen', bx - 1.18, 2.02, bz - 0.40, 0.70, 0.42, 0.02, [1,1,1], { uvStretch: true, emissive: 0.86 });
      addBox(baseWorld, 'solid',    bx + 1.38, 1.51, bz + 0.35, 0.38, 0.05, 0.28, [0.76, 0.80, 0.84]);
    }

    // =========================================================================
    // REF #2 — WALKABLE 2F GLASS-RAILED QUANT CATWALK MEZZANINE (Y = 4.65m)
    // Steel-and-Glass Staircase + U-Shaped Glass Balcony + Floating Holo Charts!
    // =========================================================================
    const mezY = 4.65;
    // 1. Walkable Steel-and-Glass Staircase ascending North along West Wall (X: 28.0..30.2, Z: 51.6 -> 45.4)
    addStairs(baseWorld, 'solid', 28.0, 30.2, 51.6, 45.4, 0.50, mezY, 14, [0.16, 0.20, 0.26]);
    // Cyan glowing stair nosing light bar + sleek steel stringer & glass handrail
    addLimbSegment(baseWorld, 'solid', [30.25, 0.55, 51.6], [30.25, mezY + 0.05, 45.4], 0.07, 0.07, 6, qiSteel);
    addLimbSegment(baseWorld, 'solid', [30.25, 1.48, 51.6], [30.25, mezY + 0.98, 45.4], 0.05, 0.05, 6, qiTeal, 0.92);
    // 2. North 2F Glass Catwalk Bridge spanning directly above main entrance (X: 27.8..52.2, Z: 43.8..46.2)
    addBox(baseWorld, 'solid', 40.0, mezY - 0.14, 45.0, 24.4, 0.28, 2.4, [0.10, 0.14, 0.20], { bottomFace: true });
    addBox(baseWorld, 'solid', 40.0, mezY - 0.01, 46.16, 24.4, 0.06, 0.08, qiTeal, { emissive: 0.95 });
    addBox(baseWorld, 'porticoGlass', 40.0, mezY + 0.55, 46.18, 16.4, 1.05, 0.08, [0.64, 0.90, 1.00]);
    addBox(baseWorld, 'solid', 40.0, mezY + 1.08, 46.18, 16.6, 0.07, 0.10, qiTeal, { emissive: 0.95 });
    floorZones.push({ minX: 27.8, maxX: 52.2, minZ: 43.8, maxZ: 46.2, y0: mezY, y1: mezY, axis: null });

    // 3. West & East 2F Overlook Catwalk Galleries (with translucent glass balustrades & stair-opening guard rail!)
    addBox(baseWorld, 'solid', 31.0, mezY - 0.14, 48.9, 1.6, 0.28, 5.8, [0.10, 0.14, 0.20], { bottomFace: true });
    addBox(baseWorld, 'solid', 29.8, mezY - 0.14, 57.1, 4.0, 0.28, 11.0, [0.10, 0.14, 0.20], { bottomFace: true });
    // Sleek glass guard rail along the NW stairwell opening so there's zero awkward bare edge!
    addBox(baseWorld, 'porticoGlass', 30.22, mezY + 0.55, 48.9, 0.06, 1.05, 5.4, [0.64, 0.90, 1.00]);
    addBox(baseWorld, 'solid', 30.22, mezY + 1.08, 48.9, 0.08, 0.06, 5.4, qiTeal, { emissive: 0.90 });
    addBox(baseWorld, 'porticoGlass', 31.78, mezY + 0.55, 54.4, 0.08, 1.05, 16.4, [0.64, 0.90, 1.00]);
    addBox(baseWorld, 'solid', 31.78, mezY + 1.08, 54.4, 0.10, 0.07, 16.4, qiTeal, { emissive: 0.95 });
    floorZones.push({ minX: 30.2, maxX: 31.8, minZ: 46.0, maxZ: 51.8, y0: mezY, y1: mezY, axis: null });
    floorZones.push({ minX: 27.8, maxX: 31.8, minZ: 51.6, maxZ: 62.6, y0: mezY, y1: mezY, axis: null });
    // East Gallery balcony (X: 48.2..52.2, Z: 46.0..62.6) + Grounded 2F Analyst Terminal Desks!
    addBox(baseWorld, 'solid', 50.2, mezY - 0.14, 54.3, 4.0, 0.28, 16.6, [0.10, 0.14, 0.20], { bottomFace: true });
    addBox(baseWorld, 'porticoGlass', 48.22, mezY + 0.55, 54.4, 0.08, 1.05, 16.4, [0.64, 0.90, 1.00]);
    addBox(baseWorld, 'solid', 48.22, mezY + 1.08, 54.4, 0.10, 0.07, 16.4, qiTeal, { emissive: 0.95 });
    floorZones.push({ minX: 48.2, maxX: 52.2, minZ: 46.0, maxZ: 62.6, y0: mezY, y1: mezY, axis: null });
    // Grounded 2F Quant Analyst Workstations (solid dark-steel legs on Y=4.65m deck, tucked cleanly below 2F wall screens!)
    for (const [dx, facing] of [[51.1, -1], [28.9, 1]]) {
      for (const dz of [53.6, 58.6]) {
        addBox(baseWorld, 'solid', dx, mezY + 0.72, dz, 0.95, 0.08, 2.2, [0.08, 0.10, 0.14]);
        addBox(baseWorld, 'solid', dx, mezY + 0.36, dz - 0.96, 0.85, 0.68, 0.10, [0.12, 0.15, 0.20]);
        addBox(baseWorld, 'solid', dx, mezY + 0.36, dz + 0.96, 0.85, 0.68, 0.10, [0.12, 0.15, 0.20]);
        addBox(baseWorld, 'solid', dx + facing * 0.46, mezY + 0.66, dz, 0.04, 0.04, 2.1, qiTeal, { emissive: 0.85 });
        addBox(baseWorld, 'qiScreen', dx - facing * 0.20, mezY + 1.02, dz - 0.50, 0.06, 0.42, 0.72, [1,1,1], { uvStretch: true, emissive: 0.92 });
        addBox(baseWorld, 'qiScreen', dx - facing * 0.20, mezY + 1.02, dz + 0.50, 0.06, 0.42, 0.72, [1,1,1], { uvStretch: true, emissive: 0.92 });
      }
    }

    // 4. REF #3 — TWIN SUSPENDED 360° OCTAGONAL OVERHEAD TICKER RING HALOS OVER THE TRADING PODS (Y = 3.55m)!
    for (const podX of [34.4, 45.6]) {
      const podZ = 55.6, ringY = 3.55, rad = 2.05;
      // Twin slender steel suspension rods up to the atrium roof beams
      addCylinder(exteriorShell, 'solid', podX - 0.9, 5.75, podZ, 0.04, 0.04, 4.0, 5, qiSteel);
      addCylinder(exteriorShell, 'solid', podX + 0.9, 5.75, podZ, 0.04, 0.04, 4.0, 5, qiSteel);
      // 8 angled octagonal display fascia panels + glowing electric-cyan top/bottom halo rings!
      for (let s = 0; s < 8; s++) {
        const ang = (s / 8) * Math.PI * 2;
        const fx = podX + Math.sin(ang) * rad, fz = podZ + Math.cos(ang) * rad;
        const tex = (s % 2 === 0) ? 'qiAmberBoard' : 'qiScreen';
        addBox(baseWorld, 'solid', fx, ringY, fz, 1.56, 0.74, 0.12, qiObs, { rotY: ang });
        addBox(baseWorld, tex, fx + Math.sin(ang) * 0.07, ringY, fz + Math.cos(ang) * 0.07, 1.44, 0.58, 0.04, [1,1,1], { rotY: ang, uvStretch: true, emissive: 0.95 });
        addBox(baseWorld, 'solid', fx + Math.sin(ang) * 0.06, ringY + 0.39, fz + Math.cos(ang) * 0.06, 1.62, 0.06, 0.08, qiTeal, { rotY: ang, emissive: 1.0 });
        addBox(baseWorld, 'solid', fx + Math.sin(ang) * 0.06, ringY - 0.39, fz + Math.cos(ang) * 0.06, 1.62, 0.06, 0.08, s % 2 === 0 ? qiAmber : qiTeal, { rotY: ang, emissive: 0.95 });
      }
      // Subtle glowing capital-reserve gold coin stacks flanking the center of each trading bench (Ref #2!)
      for (const [cx, cz, ch] of [[podX - 0.65, 51.85, 0.24], [podX + 0.65, 51.85, 0.34]]) {
        addCylinder(baseWorld, 'solid', cx, 1.27 + ch * 0.5, cz, 0.11, 0.11, ch, 8, [0.98, 0.78, 0.16], 0.55);
      }
    }

    // 5. REF #2 & #3 — GIANT SUSPENDED CENTRAL MULTI-TIER CURVED MARKET JUMBOTRON (Y = 5.55..7.25m, unobstructed 1F sightline!)
    {
      const jx = 40.0, jz = 55.2;
      addCylinder(exteriorShell, 'solid', jx - 2.6, 7.45, jz, 0.07, 0.07, 1.2, 6, qiSteel);
      addCylinder(exteriorShell, 'solid', jx + 2.6, 7.45, jz, 0.07, 0.07, 1.2, 6, qiSteel);
      addBox(exteriorShell, 'solid',       jx, 6.42, jz, 4.4, 1.65, 0.28, qiObs);
      addBox(exteriorShell, 'qiHoloChart', jx, 6.42, jz - 0.16, 4.18, 1.48, 0.04, [1,1,1], { uvStretch: true, emissive: 0.98 });
      addBox(exteriorShell, 'qiAmberBoard',jx, 6.42, jz + 0.16, 4.18, 1.48, 0.04, [1,1,1], { uvStretch: true, emissive: 0.95 });
      addBox(exteriorShell, 'solid',       jx, 7.28, jz, 4.5, 0.08, 0.34, qiTeal, { emissive: 1.0 });
      addBox(exteriorShell, 'solid',       jx, 5.56, jz, 4.5, 0.08, 0.34, qiAmber, { emissive: 1.0 });
      for (const sgn of [-1, 1]) {
        const wx = jx + sgn * 3.55, wz = jz - 0.55, wyaw = sgn * -0.30;
        addBox(exteriorShell, 'solid',        wx, 6.42, wz, 2.95, 1.58, 0.24, qiObs, { rotY: wyaw });
        addBox(exteriorShell, 'qiAmberBoard', wx, 6.42, wz - 0.13, 2.76, 1.42, 0.04, [1,1,1], { rotY: wyaw, uvStretch: true, emissive: 0.96 });
        addBox(exteriorShell, 'qiHoloChart',  wx, 6.42, wz + 0.13, 2.76, 1.42, 0.04, [1,1,1], { rotY: wyaw, uvStretch: true, emissive: 0.92 });
        addBox(exteriorShell, 'solid',        wx, 7.24, wz, 3.05, 0.07, 0.28, qiViolet, { rotY: wyaw, emissive: 0.95 });
      }
    }

    // REF #1 — ARCHITECTURAL WARM TIMBER-SLAT CEILING LOUVERS + GOLDEN LINEAR LED CHANNELS (clipped clear of NE 2F->3F stairwell!)
    for (let cx = 28.8; cx <= 48.4; cx += 1.6) {
      addBox(exteriorShell, 'woodPanel', cx, 8.02, 55.0, 0.34, 0.46, 22.4, woodBaffle, { bottomFace: true });
    }
    for (let cx = 29.6; cx <= 48.2; cx += 3.2) {
      addBox(exteriorShell, 'solid', cx, 7.82, 55.0, 0.12, 0.08, 21.6, qiAmber, { emissive: 1.0, bottomFace: true });
    }
    // Exposed Dark-Steel Structural Ceiling Cross-Beams
    for (const bz of [53.2, 62.6]) {
      addBox(exteriorShell, 'solid', 40.0, 7.62, bz, 24.4, 0.24, 0.32, [0.08, 0.10, 0.14], { bottomFace: true });
    }

    // =========================================================================
    // STEP 54 — DEDICATED 3F LINUX & SYSTEMS ENGINEERING FLOOR (Y = 9.0m..13.8m)
    // Walkable 2F->3F Staircase (NE) + 1F<->3F Glass Express Elevator (NW) +
    // 4 Interactive Engineering Bays (Linux File System Tree, Bash Pod, Ops Rack & Kernel Hub!)
    // =========================================================================
    const engY = 9.0;
    const engGreen = [0.00, 0.90, 0.46];

    // A. Walkable 2F -> 3F Steel & Emerald-LED Staircase along East Wall (X: 49.6..52.0, Z: 52.2 -> 46.0)
    addStairs(baseWorld, 'solid', 49.6, 52.0, 52.2, 46.0, mezY, engY, 14, [0.14, 0.19, 0.25]);
    addLimbSegment(baseWorld, 'solid', [49.55, mezY + 0.05, 52.2], [49.55, engY + 0.05, 46.0], 0.07, 0.07, 6, qiSteel);
    addLimbSegment(baseWorld, 'solid', [49.55, mezY + 0.98, 52.2], [49.55, engY + 0.98, 46.0], 0.05, 0.05, 6, engGreen, 0.95);

    // B. Helper: Architectural Brushed-Steel & Obsidian Express Elevator Call Station + Framed Glass Lift Doors (1F, 3F & 4F!)
    const addHQElevatorStation = (ey, accentCol, activeFloorIdx) => {
      const kx = 33.8, kz = 45.6;
      // 1. Grounded contact shadow & slim tapered architectural plinth (replaces loud glowing cyan floor pad!)
      addBox(baseWorld, 'solid', kx, ey + 0.012, kz, 0.96, 0.018, 0.76, [0.04, 0.05, 0.07]);
      addBox(baseWorld, 'solid', kx, ey + 0.055, kz, 0.74, 0.08, 0.56, [0.16, 0.19, 0.24]);
      addBox(baseWorld, 'solid', kx, ey + 0.095, kz, 0.76, 0.018, 0.58, accentCol, { emissive: 0.52 }); // Subtle perimeter hairline
      // 2. Slim brushed-steel stanchion tower w/ chamfered vertical aluminum side rails & top cap
      addBox(baseWorld, 'solid', kx, ey + 0.68, kz, 0.48, 1.18, 0.30, [0.10, 0.13, 0.18], { collide: true });
      for (const sx of [-0.25, 0.25]) addBox(baseWorld, 'solid', kx + sx, ey + 0.68, kz, 0.045, 1.22, 0.34, [0.54, 0.58, 0.64]);
      addBox(baseWorld, 'solid', kx, ey + 1.29, kz, 0.56, 0.045, 0.36, [0.22, 0.26, 0.32]);
      // 3. Recessed upper glass directory display (`TEX.qiScreen`) + 3-floor indicator bars (1F / 3F / 4F)
      addBox(baseWorld, 'solid', kx, ey + 1.00, kz + 0.155, 0.40, 0.38, 0.025, [0.06, 0.08, 0.11]);
      addBox(baseWorld, 'qiScreen', kx, ey + 1.02, kz + 0.172, 0.34, 0.26, 0.014, [1, 1, 1], { uvStretch: true, emissive: 0.82 });
      for (let fi = 0; fi < 3; fi++) {
        const isHere = fi === activeFloorIdx;
        addBox(baseWorld, 'solid', kx - 0.11 + fi * 0.11, ey + 0.85, kz + 0.174, 0.08, 0.032, 0.014, isHere ? accentCol : [0.20, 0.24, 0.30], { emissive: isHere ? 0.95 : 0 });
      }
      // 4. Brushed-chrome Elevator Call Faceplate w/ Illuminated ▲ UP & ▼ DOWN Directional Buttons + RFID Badge Reader!
      addBox(baseWorld, 'solid', kx, ey + 0.60, kz + 0.158, 0.26, 0.32, 0.022, [0.64, 0.68, 0.74]);
      const upLit = activeFloorIdx < 2, dnLit = activeFloorIdx > 0;
      addBox(baseWorld, 'solid', kx, ey + 0.68, kz + 0.174, 0.085, 0.065, 0.018, upLit ? accentCol : [0.22, 0.26, 0.32], { emissive: upLit ? 0.95 : 0 }); // ▲ UP button
      addBox(baseWorld, 'solid', kx, ey + 0.56, kz + 0.174, 0.085, 0.065, 0.018, dnLit ? accentCol : [0.22, 0.26, 0.32], { emissive: dnLit ? 0.95 : 0 }); // ▼ DOWN button
      addBox(baseWorld, 'solid', kx, ey + 0.36, kz + 0.158, 0.18, 0.10, 0.022, [0.08, 0.10, 0.14]); // RFID access pad
      // 5. Framed Sliding Glass Lift Portal & Overhead Floor Indicator Header on the Glass Shaft Behind (Z=44.3)
      addBox(baseWorld, 'solid', kx, ey + 2.52, 44.36, 2.02, 0.24, 0.32, [0.14, 0.18, 0.24]); // Overhead transom header
      addBox(baseWorld, 'solid', kx, ey + 2.52, 44.53, 0.88, 0.08, 0.03, accentCol, { emissive: 0.90 }); // Digital floor indicator bar
      addBox(baseWorld, 'solid', kx, ey + 1.24, 44.42, 0.04, 2.38, 0.06, [0.34, 0.38, 0.44]); // Center split-door vertical mullion
      addBox(baseWorld, 'solid', kx, ey + 0.03, 44.42, 1.92, 0.05, 0.28, [0.46, 0.50, 0.56]); // Brushed threshold track
    };
    addHQElevatorStation(0.5, engGreen, 0);
    addHQElevatorStation(engY, engGreen, 1);
    // Glass Express Elevator Column framing NW corner from 1F to 3F
    addBox(baseWorld, 'porticoGlass', 33.8, 6.8, 44.3, 1.85, 12.6, 0.22, [0.58, 0.96, 0.84]);
    addBox(baseWorld, 'solid', 32.85, 6.8, 44.3, 0.12, 12.6, 0.28, qiSteel);
    addBox(baseWorld, 'solid', 34.75, 6.8, 44.3, 0.12, 12.6, 0.28, qiSteel);

    // C. 3F Raised Dark-Slate Engineering Floor Slabs (exact stairwell cutout at X: 49.5..52.4, Z: 46.0..52.4!)
    addBox(baseWorld, 'floorTile', 38.55, engY - 0.18, 55.0, 21.9, 0.36, 22.8, [0.13, 0.18, 0.24], { uvTile: 4, bottomFace: true });
    addBox(baseWorld, 'floorTile', 50.95, engY - 0.18, 44.8,  2.9, 0.36,  2.4, [0.13, 0.18, 0.24], { uvTile: 4, bottomFace: true });
    addBox(baseWorld, 'floorTile', 50.95, engY - 0.18, 59.4,  2.9, 0.36, 14.0, [0.13, 0.18, 0.24], { uvTile: 4, bottomFace: true });
    floorZones.push({ minX: 27.6, maxX: 49.5, minZ: 43.6, maxZ: 66.4, y0: engY, y1: engY, axis: null });
    floorZones.push({ minX: 49.5, maxX: 52.4, minZ: 43.6, maxZ: 46.1, y0: engY, y1: engY, axis: null });
    floorZones.push({ minX: 49.5, maxX: 52.4, minZ: 52.3, maxZ: 66.4, y0: engY, y1: engY, axis: null });
    // Sleek Emerald Glass Stairwell Guardrails around 3F NE opening
    addBox(baseWorld, 'porticoGlass', 49.52, engY + 0.55, 49.2, 0.08, 1.05, 6.4, [0.56, 0.98, 0.80]);
    addBox(baseWorld, 'solid',        49.52, engY + 1.08, 49.2, 0.10, 0.07, 6.4, engGreen, { emissive: 0.95 });
    addBox(baseWorld, 'porticoGlass', 50.90, engY + 0.55, 52.38, 2.8, 1.05, 0.08, [0.56, 0.98, 0.80]);
    addBox(baseWorld, 'solid',        50.90, engY + 1.08, 52.38, 2.8, 0.07, 0.10, engGreen, { emissive: 0.95 });

    // D. 3F Panoramic Glass Curtain-Wall Exterior Envelope (Y = 9.0..13.8m) + Neon Exterior Floor Trim
    addBox(baseWorld, 'solid',        40.0, engY + 0.45, 43.2, 26.4, 0.90, 0.90, [0.10, 0.14, 0.20], { collide: true });
    addBox(baseWorld, 'porticoGlass', 40.0, engY + 2.65, 43.2, 25.2, 3.50, 0.45, [0.56, 0.88, 0.98], { collide: true, uvTile: 6 });
    addBox(baseWorld, 'solid',        40.0, engY + 4.55, 43.2, 26.4, 0.45, 0.95, [0.08, 0.11, 0.17]);
    addBox(baseWorld, 'solid',        40.0, engY + 0.02, 42.65, 26.6, 0.14, 0.12, engGreen, { emissive: 0.98 });
    addBox(baseWorld, 'solid',        40.0, engY + 4.72, 42.65, 26.6, 0.12, 0.12, qiTeal, { emissive: 0.95 });
    // West & East 3F Curtain Walls + Solid South Hero Wall
    addBox(baseWorld, 'solid',        27.2, engY + 0.45, 55.0, 0.90, 0.90, 24.4, [0.10, 0.14, 0.20], { collide: true });
    addBox(baseWorld, 'porticoGlass', 27.2, engY + 2.65, 55.0, 0.45, 3.50, 23.2, [0.56, 0.88, 0.98], { collide: true, uvTile: 6 });
    addBox(baseWorld, 'solid',        52.8, engY + 0.45, 55.0, 0.90, 0.90, 24.4, [0.10, 0.14, 0.20], { collide: true });
    addBox(baseWorld, 'porticoGlass', 52.8, engY + 2.65, 55.0, 0.45, 3.50, 23.2, [0.56, 0.88, 0.98], { collide: true, uvTile: 6 });
    addBox(baseWorld, 'marble',       40.0, engY + 2.40, 66.8, 26.4, 4.80, 1.00, [0.12, 0.16, 0.22], { collide: true, uvTile: 8 });
    // Corner Brushed-Steel Structural Columns on 3F
    for (const [cx, cz] of [[27.4, 43.4],[52.6, 43.4],[27.4, 66.6],[52.6, 66.6],[32.0, 55.0],[48.0, 55.0]]) {
      addBox(baseWorld, 'solid', cx, engY + 2.4, cz, 0.42, 4.8, 0.42, qiSteel);
    }

    // Glowing Emerald Floor Runway Strips guiding you across the 4 Engineering Bays
    addBox(baseWorld, 'solid', 38.2, engY + 0.02, 55.0, 0.12, 0.03, 18.0, engGreen, { emissive: 0.92 });
    addBox(baseWorld, 'solid', 41.8, engY + 0.02, 55.0, 0.12, 0.03, 18.0, qiTeal, { emissive: 0.92 });

    // BAY 1 (South Hero Wall X=40, Z=65.8): Giant Linux File System Hierarchy Wallboard + 4 Sculpted Directory Telemetry Monoliths + Root NOC Lectern!
    addBox(baseWorld, 'solid', 40.0, engY + 0.09, 66.22, 25.0, 0.18, 0.14, [0.10, 0.13, 0.18]); // South wall baseboard
    addBox(baseWorld, 'solid',       40.0, engY + 2.35, 66.05, 15.6, 4.05, 0.30, qiObs);
    addBox(baseWorld, 'linuxFsWall', 40.0, engY + 2.35, 65.86, 14.8, 3.70, 0.06, [1,1,1], { uvStretch: true, emissive: 0.92 });
    addBox(baseWorld, 'solid',       40.0, engY + 4.38, 65.96, 15.8, 0.08, 0.36, engGreen, { emissive: 0.82 });
    addBox(baseWorld, 'solid',       40.0, engY + 0.32, 65.96, 15.8, 0.08, 0.36, qiTeal, { emissive: 0.72 });
    // 4 Sculpted Directory Micro-Rack Telemetry Monoliths (/etc, /var, /home, /proc) w/ Grounded Plinths & Server Bezels
    for (const [px, col] of [[31.8, qiAmber], [34.2, [0.96, 0.34, 0.32]], [45.8, engGreen], [48.2, qiViolet]]) {
      addBox(baseWorld, 'solid', px, engY + 0.014, 63.8, 0.98, 0.02, 0.98, [0.05, 0.07, 0.10]); // Contact shadow
      addBox(baseWorld, 'solid', px, engY + 0.09,  63.8, 0.86, 0.16, 0.86, [0.14, 0.18, 0.24]); // Steel leveling plinth
      addBox(baseWorld, 'solid', px, engY + 1.24,  63.8, 0.74, 2.14, 0.74, [0.08, 0.11, 0.16], { collide: true }); // Rack cabinet
      // 4 Brushed 19" corner U-rails + stacked 4U server front panels + top ventilation hood
      for (const sx of [-0.36, 0.36]) for (const sz of [-0.36, 0.36]) {
        addBox(baseWorld, 'solid', px + sx, engY + 1.24, 63.8 + sz, 0.05, 2.16, 0.05, [0.34, 0.39, 0.46]);
      }
      for (let su = 0; su < 3; su++) {
        addBox(baseWorld, 'serverFront', px, engY + 0.56 + su * 0.62, 63.42, 0.62, 0.44, 0.03, [0.90, 0.94, 0.98], { uvStretch: true });
      }
      addBox(baseWorld, 'solid', px, engY + 2.34, 63.8, 0.80, 0.08, 0.80, [0.16, 0.20, 0.26]); // Steel crown cap
      addBox(baseWorld, 'solid', px, engY + 2.39, 63.42, 0.62, 0.04, 0.04, col, { emissive: 0.92 }); // Crisp directory badge LED
    }
    // Root (/) File System Interactive NOC Console Lectern (X=40.0, Z=61.8 — Press [E]!)
    addBox(baseWorld, 'solid',           40.0, engY + 0.014, 61.8, 2.75, 0.02, 1.15, [0.05, 0.07, 0.10]); // Shadow pad
    addBox(baseWorld, 'solid',           39.05, engY + 0.50, 61.8, 0.16, 0.96, 0.64, qiSteel); // Left steel leg
    addBox(baseWorld, 'solid',           40.95, engY + 0.50, 61.8, 0.16, 0.96, 0.64, qiSteel); // Right steel leg
    addBox(baseWorld, 'solid',           40.0, engY + 0.52,  61.8, 1.76, 0.86, 0.46, qiObs, { collide: true }); // Central rack box
    addBox(baseWorld, 'solid',           40.0, engY + 1.00,  61.8, 2.42, 0.08, 0.82, [0.16, 0.20, 0.26]); // Beveled deck
    addBox(baseWorld, 'solid',           40.0, engY + 1.05,  61.56, 0.66, 0.025, 0.22, [0.11, 0.14, 0.18]); // Mechanical keyboard
    addBox(baseWorld, 'solid',           40.0, engY + 1.24,  61.92, 0.14, 0.42, 0.08, qiSteel); // Monitor column
    addBox(baseWorld, 'solid',           40.0, engY + 1.56,  61.88, 1.98, 0.96, 0.07, [0.08, 0.10, 0.14]); // Slim monitor bezel
    addBox(baseWorld, 'linuxTermScreen', 40.0, engY + 1.56,  61.84, 1.86, 0.86, 0.03, [1,1,1], { uvStretch: true, emissive: 0.92 });
    addBox(baseWorld, 'solid',           40.0, engY + 0.04,  61.8, 2.52, 0.03, 0.92, [0.06, 0.62, 0.36], { emissive: 0.45 });

    // BAY 2 (West Wing X=31.6..35.0, Z=51.8..59.4): 4 Industrial Grey AI Coding Agent Cubicles (Dual Code/Linux Screens on Arms, RGB PCs & Swivel Chairs!)
    {
      const cAlum = [0.64, 0.68, 0.74], cOak = [0.74, 0.68, 0.60];
      const wX3 = 31.85, dX3 = 32.42, chX3 = 33.32;
      addBox(baseWorld, 'solid', wX3 + 0.95, engY + 0.014, 55.62, 2.15, 0.02, 7.80, [0.06, 0.08, 0.11]); // Under-cubicle shadow strip
      addBox(baseWorld, 'cubicleFabric', wX3, engY + 0.74, 55.62, 0.14, 1.48, 7.62, [1, 1, 1], { collide: true, uvTile: 3 });
      addBox(baseWorld, 'solid', wX3, engY + 1.50, 55.62, 0.17, 0.06, 7.66, cAlum);
      for (let d = 0; d < 5; d++) {
        const dz = 51.92 + d * 1.85;
        addBox(baseWorld, 'cubicleFabric', wX3 + 0.96, engY + 0.74, dz, 1.92, 1.46, 0.12, [1, 1, 1], { uvTile: 2 });
        addBox(baseWorld, 'solid', wX3 + 0.96, engY + 1.49, dz, 1.96, 0.06, 0.15, cAlum);
        addBox(baseWorld, 'solid', wX3 + 1.92, engY + 0.76, dz, 0.10, 1.52, 0.14, cAlum);
        addBox(baseWorld, 'solid', wX3 + 1.92, engY + 1.55, dz, 0.11, 0.07, 0.15, d % 2 === 0 ? engGreen : qiTeal, { emissive: 0.75 });
      }
      for (const [ci, tz] of [[0, 52.85], [1, 54.70], [2, 56.55], [3, 58.40]]) {
        const stCol = ci % 2 === 0 ? engGreen : qiTeal;
        addBox(baseWorld, 'solid', wX3 + 0.08, engY + 1.44, tz, 0.04, 0.04, 1.58, stCol, { emissive: 0.72 });
        addBox(baseWorld, 'solid', dX3, engY + 0.74, tz, 0.92, 0.07, 1.68, cOak, { collide: true });
        addBox(baseWorld, 'solid', dX3 + 0.42, engY + 0.36, tz - 0.72, 0.06, 0.72, 0.06, qiSteel);
        addBox(baseWorld, 'solid', dX3 + 0.42, engY + 0.36, tz + 0.72, 0.06, 0.72, 0.06, qiSteel);
        // Dual Monitors w/ Chrome Stands + Slim Bezels + RGB PC Tower + Mechanical Keyboard + Mini Succulent
        for (const [mOff, mTex, mRot] of [[-0.36, 'agentDeskCode', 0.16], [0.30, 'linuxTermScreen', -0.16]]) {
          addBox(baseWorld, 'solid', dX3 - 0.23, engY + 0.92, tz + mOff, 0.05, 0.34, 0.05, qiSteel);
          addBox(baseWorld, 'solid', dX3 - 0.18, engY + 1.12, tz + mOff, 0.05, 0.44, 0.66, [0.08, 0.10, 0.14], { rotY: mRot });
          addBox(baseWorld, mTex,    dX3 - 0.15, engY + 1.12, tz + mOff, 0.02, 0.40, 0.60, [1,1,1], { rotY: mRot, uvStretch: true, emissive: 0.92 });
        }
        addCubiclePCTower(dX3 - 0.14, engY + 0.775, tz - 0.68, 1, stCol);
        addBox(baseWorld, 'solid',    dX3 + 0.18, engY + 0.79, tz - 0.06, 0.165, 0.024, 0.44, [0.15, 0.17, 0.21]);
        addBox(baseWorld, 'keyboard', dX3 + 0.18, engY + 0.803, tz - 0.06, 0.42, 0.008, 0.15, [1, 1, 1], { rotY: Math.PI * 0.5, uvStretch: true, emissive: 0.18 });
        addEllipsoid(baseWorld, 'solid', dX3 + 0.20, engY + 0.792, tz + 0.26, 0.055, 0.024, 0.036, 0, [0.18, 0.20, 0.24], 0, 8, 5);
        addPottedPlant(baseWorld, dX3 - 0.14, engY + 0.78, tz + 0.66, { scale: 0.21, pot: 'ceramic', style: 'succulent', seed: tz * 19 });
        // Sculpted 5-Spoke Ergonomic Swivel Chair
        addCylinder(baseWorld, 'solid', chX3, engY + 0.05, tz, 0.30, 0.34, 0.05, 6, qiSteel);
        addCylinder(baseWorld, 'solid', chX3, engY + 0.24, tz, 0.04, 0.04, 0.34, 6, cAlum);
        addBox(baseWorld, 'solid', chX3, engY + 0.44, tz, 0.54, 0.10, 0.54, leather);
        addBox(baseWorld, 'solid', chX3 + 0.25, engY + 0.86, tz, 0.10, 0.78, 0.48, [0.16, 0.18, 0.22]);
      }
    }

    // BAY 3 (East Wing X=47.4, Z=54.2..60.05): Tier-4 42U Linux Production Server Cluster (Matching 4F Datacenter Craftsmanship!)
    {
      const rFrame = [0.10, 0.13, 0.18], rSteel = [0.36, 0.41, 0.48];
      // Cold-aisle perforated floor vent strip & overhead steel cable ladder tray + fiber trunks
      addBox(baseWorld, 'grate', 46.25, engY + 0.014, 57.12, 0.98, 0.02, 7.6, [0.68, 0.74, 0.82], { uvTile: 2.2 });
      addBox(baseWorld, 'solid', 47.00, engY + 3.04, 57.12, 0.06, 0.09, 7.8, [0.22, 0.26, 0.32]);
      addBox(baseWorld, 'solid', 47.82, engY + 3.04, 57.12, 0.06, 0.09, 7.8, [0.22, 0.26, 0.32]);
      for (let lz = 53.5; lz <= 60.8; lz += 0.72) {
        addBox(baseWorld, 'solid', 47.41, engY + 3.01, lz, 0.80, 0.04, 0.05, [0.26, 0.30, 0.36]);
      }
      addBox(baseWorld, 'solid', 47.55, engY + 3.14, 57.12, 0.18, 0.12, 7.8, [0.18, 0.20, 0.24]); // 480V busway
      addBox(baseWorld, 'solid', 47.20, engY + 3.12, 57.12, 0.07, 0.06, 7.8, engGreen); // Emerald fiber trunk
      addBox(baseWorld, 'solid', 47.32, engY + 3.12, 57.12, 0.06, 0.05, 7.8, [0.06, 0.74, 0.84]); // OM4 aqua fiber

      for (let bi = 0; bi < 4; bi++) {
        const bz = 54.2 + bi * 1.95;
        // Grounded shadow pad + leveling plinth + matte cabinet sides + perforated rear exhaust door
        addBox(baseWorld, 'solid', 47.4, engY + 0.014, bz, 1.48, 0.02, 1.62, [0.05, 0.07, 0.10]);
        addBox(baseWorld, 'solid', 47.4, engY + 0.08,  bz, 1.32, 0.14, 1.46, rFrame, { collide: true });
        addBox(baseWorld, 'solid', 47.4, engY + 2.54,  bz, 1.34, 0.12, 1.48, rFrame); // Top fan roof
        addBox(baseWorld, 'solid', 47.4, engY + 1.31,  bz - 0.71, 1.28, 2.34, 0.06, [0.08, 0.10, 0.14]); // North acoustic side
        addBox(baseWorld, 'solid', 47.4, engY + 1.31,  bz + 0.71, 1.28, 2.34, 0.06, [0.08, 0.10, 0.14]); // South acoustic side
        addBox(baseWorld, 'grate', 48.03, engY + 1.31, bz, 0.05, 2.28, 1.36, [0.34, 0.38, 0.44], { uvTile: 2.0 }); // Rear perforated door
        // 4 Brushed 19" vertical U-rails + rear vertical PDU strip
        for (const sx of [-0.58, 0.58]) for (const sz of [-0.64, 0.64]) {
          addBox(baseWorld, 'solid', 47.4 + sx, engY + 1.31, bz + sz, 0.05, 2.34, 0.05, rSteel);
        }
        addBox(baseWorld, 'solid', 47.92, engY + 1.31, bz + 0.52, 0.08, 2.12, 0.09, [0.16, 0.19, 0.24]); // Rear PDU
        // Permanent 2U 400GbE Top-of-Rack Leaf Switch + 5× 4U Linux Production Blades (`TEX.serverFront`)
        addBox(baseWorld, 'solid', 47.34, engY + 2.36, bz, 1.12, 0.16, 1.24, [0.14, 0.18, 0.24]);
        addBox(baseWorld, 'solid', 46.77, engY + 2.36, bz, 0.03, 0.10, 1.16, [0.08, 0.10, 0.13]);
        addBox(baseWorld, 'solid', 46.75, engY + 2.38, bz - 0.44, 0.025, 0.03, 0.04, bi === 2 ? [1.0, 0.32, 0.26] : engGreen, { emissive: 0.95 });
        for (let lu = 0; lu < 5; lu++) {
          const ly = engY + 0.34 + lu * 0.41;
          addBox(baseWorld, 'solid',       47.36, ly, bz, 1.10, 0.34, 1.22, [0.11, 0.14, 0.19]);
          addBox(baseWorld, 'serverFront', 46.80, ly, bz, 0.03, 0.31, 1.16, [0.92, 0.95, 0.98], { uvStretch: true });
          // Chrome rack pull-handles + micro activity LEDs
          for (const hz of [-0.54, 0.54]) addBox(baseWorld, 'solid', 46.76, ly, bz + hz, 0.04, 0.22, 0.025, [0.68, 0.72, 0.78]);
          addBox(baseWorld, 'solid', 46.77, ly + 0.08, bz + 0.42, 0.02, 0.025, 0.03, (bi === 2 && lu === 3) ? qiAmber : engGreen, { emissive: 0.95 });
        }
        // Overhead fiber drop from ladder tray into ToR switch
        addLimbSegment(baseWorld, 'solid', [47.20, engY + 3.08, bz], [47.02, engY + 2.52, bz], 0.025, 0.025, 5, engGreen);
        addLimbSegment(baseWorld, 'solid', [47.32, engY + 3.08, bz + 0.12], [47.12, engY + 2.52, bz + 0.12], 0.022, 0.022, 5, [0.06, 0.74, 0.84]);
      }
    }
    // East Ops Grounded Welded-Steel SysAdmin ESD Workstation & Stool (X=45.0, Z=56.5 — Press [E]!)
    {
      const ox = 45.0, oz = 56.5;
      addBox(baseWorld, 'solid', ox, engY + 0.014, oz, 1.25, 0.02, 2.05, [0.05, 0.07, 0.10]); // Contact shadow
      for (const lx of [-0.42, 0.42]) for (const lz of [-0.82, 0.82]) {
        addBox(baseWorld, 'solid', ox + lx, engY + 0.46, oz + lz, 0.07, 0.90, 0.07, qiSteel); // 4 steel bench legs
      }
      addBox(baseWorld, 'solid', ox, engY + 0.24, oz, 0.78, 0.05, 1.62, [0.10, 0.13, 0.18]); // Lower shelf
      addBox(baseWorld, 'serverFront', ox - 0.16, engY + 0.36, oz + 0.32, 0.46, 0.16, 0.54, [0.90, 0.94, 0.98], { uvStretch: true }); // Spare 1U switch
      addBox(baseWorld, 'solid', ox, engY + 0.94, oz, 1.02, 0.08, 1.84, [0.18, 0.22, 0.28], { collide: true }); // Steel worktop
      addBox(baseWorld, 'solid', ox, engY + 0.99, oz, 0.86, 0.02, 1.56, [0.06, 0.24, 0.28]); // Teal ESD mat
      addBox(baseWorld, 'solid', ox - 0.18, engY + 1.02, oz - 0.04, 0.18, 0.024, 0.48, [0.12, 0.15, 0.19]); // Mechanical keyboard
      addEllipsoid(baseWorld, 'solid', ox - 0.18, engY + 1.02, oz + 0.34, 0.05, 0.022, 0.036, 0, [0.18, 0.20, 0.24], 0, 6, 4);
      // Dual Angled SysAdmin Monitors on Chrome Stand Arms
      for (const [mOff, mRot, mTex] of [[-0.38, -0.14, 'linuxTermScreen'], [0.38, 0.14, 'agentDeskCode']]) {
        addCylinder(baseWorld, 'solid', ox + 0.26, engY + 1.16, oz + mOff, 0.03, 0.04, 0.36, 6, qiSteel);
        addBox(baseWorld, 'solid', ox + 0.22, engY + 1.40, oz + mOff, 0.06, 0.54, 0.76, [0.08, 0.10, 0.14], { rotY: mRot });
        addBox(baseWorld, mTex,    ox + 0.18, engY + 1.40, oz + mOff, 0.02, 0.48, 0.70, [1,1,1], { rotY: mRot, uvStretch: true, emissive: 0.92 });
      }
      // 5-Spoke ESD Swivel Stool tucked beside the Ops Bench
      const stX = 43.92, stZ = 56.5;
      addCylinder(baseWorld, 'solid', stX, engY + 0.05, stZ, 0.26, 0.28, 0.04, 6, qiSteel);
      addCylinder(baseWorld, 'solid', stX, engY + 0.32, stZ, 0.035, 0.035, 0.52, 6, [0.54, 0.58, 0.64]);
      addCylinder(baseWorld, 'solid', stX, engY + 0.22, stZ, 0.22, 0.22, 0.025, 10, [0.54, 0.58, 0.64]); // Chrome footring
      addCylinder(baseWorld, 'solid', stX, engY + 0.60, stZ, 0.22, 0.21, 0.09, 10, leather);
    }

    // BAY 4 (Center Hub X=40.0, Z=52.0): Sculpted Radial Linux Kernel Holo-Table & Telemetry Console!
    {
      const kx = 40.0, kz = 52.0;
      addCylinder(baseWorld, 'solid', kx, engY + 0.014, kz, 2.25, 2.25, 0.02, 16, [0.05, 0.07, 0.10]); // Contact shadow
      addCylinder(baseWorld, 'solid', kx, engY + 0.04,  kz, 2.02, 2.08, 0.06, 16, [0.10, 0.13, 0.18]); // Machined base ring
      addCylinder(baseWorld, 'solid', kx, engY + 0.075, kz, 1.88, 1.88, 0.02, 16, [0.06, 0.62, 0.36], 0.55); // Subtle emitter ring
      // Central tapered core column + 4 diagonal structural steel support struts + 4 angled touch consoles
      addCylinder(baseWorld, 'solid', kx, engY + 0.50,  kz, 0.56, 0.72, 0.88, 12, qiObs);
      for (let s = 0; s < 4; s++) {
        const a = (s * Math.PI) / 2 + Math.PI / 4;
        const ca = Math.cos(a), sa = Math.sin(a);
        addLimbSegment(baseWorld, 'solid', [kx + ca * 1.48, engY + 0.08, kz + sa * 1.48], [kx + ca * 0.96, engY + 0.94, kz + sa * 0.96], 0.065, 0.055, 6, qiSteel);
        // Angled perimeter telemetry touchpad
        const tx = kx + Math.cos(s * Math.PI / 2) * 1.24, tz = kz + Math.sin(s * Math.PI / 2) * 1.24;
        addBox(baseWorld, 'solid', tx, engY + 1.00, tz, 0.44, 0.06, 0.28, [0.14, 0.18, 0.24], { rotY: -(s * Math.PI / 2) + Math.PI / 2 });
        addBox(baseWorld, 'linuxTermScreen', tx, engY + 1.035, tz, 0.36, 0.02, 0.22, [1,1,1], { rotY: -(s * Math.PI / 2) + Math.PI / 2, uvStretch: true, emissive: 0.78 });
      }
      // Octagonal beveled glass & steel table rim + recessed dark optical projector lens + multi-ring kernel core
      addCylinder(baseWorld, 'solid', kx, engY + 0.96,  kz, 1.46, 1.38, 0.12, 16, [0.16, 0.20, 0.26]);
      addCylinder(baseWorld, 'solid', kx, engY + 1.03,  kz, 1.28, 1.28, 0.03, 16, [0.04, 0.08, 0.10]);
      addCylinder(baseWorld, 'solid', kx, engY + 1.045, kz, 0.92, 0.92, 0.02, 16, engGreen, 0.72);
      addCylinder(baseWorld, 'solid', kx, engY + 1.055, kz, 0.76, 0.76, 0.02, 16, [0.06, 0.12, 0.14]);
      // Sculpted Kernel Core + 3 orbital brass/emerald rings
      addEllipsoid(baseWorld, 'solid', kx, engY + 1.46, kz, 0.22, 0.22, 0.22, 0, [0.12, 0.94, 0.56], 0.95, 10, 6);
      for (let oi = 0; oi < 8; oi++) {
        const oa = (oi / 8) * Math.PI * 2;
        addBox(baseWorld, 'solid', kx + Math.cos(oa) * 0.48, engY + 1.46, kz + Math.sin(oa) * 0.48, 0.06, 0.04, 0.32, qiTeal, { rotY: -oa, emissive: 0.85 });
      }
      addBox(baseWorld, 'solid', kx, engY + 0.48, kz, 1.45, 0.88, 1.45, qiObs, { collide: true }); // Tucked inside pedestal
    }

    // E. 3F Exposed Dark-Steel Structural Ceiling Cross-Trusses & Cool-White Industrial Linear Fixtures (Matching 4F!)
    for (const tz of [46.5, 52.0, 57.5, 63.0]) {
      addBox(baseWorld, 'solid', 40.0, engY + 4.72, tz, 24.4, 0.16, 0.22, [0.09, 0.12, 0.16], { bottomFace: true });
    }
    for (const lx of [32.8, 40.0, 47.2]) {
      addBox(baseWorld, 'solid', lx, engY + 4.66, 55.0, 0.24, 0.08, 20.0, [0.14, 0.17, 0.22], { bottomFace: true }); // Fixture housing
      addBox(baseWorld, 'solid', lx, engY + 4.60, 55.0, 0.11, 0.04, 19.4, lx === 40.0 ? [0.76, 0.98, 0.88] : [0.84, 0.94, 0.98], { emissive: 0.88, bottomFace: true });
    }

    const mineY = 14.0;
    const qiiqCyan = [0.00, 0.95, 1.00], qiiqIce = [0.36, 0.96, 1.00], qiiqPurple = [0.68, 0.34, 0.98];

    // 1. Walkable 3F -> 4F Steel & Cyan-LED Staircase along West North-Mid Wall (X: 28.0..30.2, Z: 51.0 -> 45.2 — 100% clear of 3F cubicles!)
    addStairs(baseWorld, 'solid', 28.0, 30.2, 51.0, 45.2, engY, mineY, 15, [0.13, 0.17, 0.24]);
    addLimbSegment(baseWorld, 'solid', [30.25, engY + 0.05, 51.0], [30.25, mineY + 0.05, 45.2], 0.07, 0.07, 6, qiSteel);
    addLimbSegment(baseWorld, 'solid', [30.25, engY + 0.98, 51.0], [30.25, mineY + 0.98, 45.2], 0.05, 0.05, 6, qiiqCyan, 0.96);

    // 2. Extend NW Express Glass Elevator Shaft & Call Station cleanly up to 4F (X=33.8, Z=45.6, Y=14.0m)!
    addHQElevatorStation(mineY, qiiqCyan, 2);
    addBox(baseWorld, 'porticoGlass', 33.8, 16.4, 44.3, 1.85, 5.2, 0.22, [0.54, 0.92, 1.00]);
    addBox(baseWorld, 'solid', 32.85, 16.4, 44.3, 0.12, 5.2, 0.28, qiSteel);
    addBox(baseWorld, 'solid', 34.75, 16.4, 44.3, 0.12, 5.2, 0.28, qiSteel);

    // 3. 4F Raised Dark-Navy Datacenter Floor Slabs (exact stairwell cutout at X: 27.6..30.3, Z: 45.0..51.2!)
    addBox(baseWorld, 'floorTile', 41.35, mineY - 0.18, 55.0, 22.1, 0.36, 22.8, [0.10, 0.14, 0.22], { uvTile: 4, bottomFace: true });
    addBox(baseWorld, 'floorTile', 28.95, mineY - 0.18, 44.3,  2.7, 0.36,  1.4, [0.10, 0.14, 0.22], { uvTile: 4, bottomFace: true });
    addBox(baseWorld, 'floorTile', 28.95, mineY - 0.18, 58.8,  2.7, 0.36, 15.2, [0.10, 0.14, 0.22], { uvTile: 4, bottomFace: true });
    floorZones.push({ minX: 30.3, maxX: 52.4, minZ: 43.6, maxZ: 66.4, y0: mineY, y1: mineY, axis: null });
    floorZones.push({ minX: 27.6, maxX: 30.3, minZ: 43.6, maxZ: 45.2, y0: mineY, y1: mineY, axis: null });
    floorZones.push({ minX: 27.6, maxX: 30.3, minZ: 51.0, maxZ: 66.4, y0: mineY, y1: mineY, axis: null });
    // Sleek Electric-Cyan Glass Stairwell Guardrails around 4F NW stairwell opening
    addBox(baseWorld, 'porticoGlass', 30.28, mineY + 0.55, 48.1, 0.08, 1.05, 6.0, [0.56, 0.94, 1.00]);
    addBox(baseWorld, 'solid',        30.28, mineY + 1.08, 48.1, 0.10, 0.07, 6.0, qiiqCyan, { emissive: 0.95 });
    addBox(baseWorld, 'porticoGlass', 28.95, mineY + 0.55, 51.12, 2.7, 1.05, 0.08, [0.56, 0.94, 1.00]);
    addBox(baseWorld, 'solid',        28.95, mineY + 1.08, 51.12, 2.7, 0.07, 0.10, qiiqCyan, { emissive: 0.95 });

    // 4. 4F Panoramic Glass Curtain-Wall Exterior Envelope (Y = 14.0..19.0m) + Cyan/Violet Exterior Neon Band
    addBox(baseWorld, 'solid',        40.0, mineY + 0.45, 43.2, 26.4, 0.90, 0.90, [0.08, 0.12, 0.19], { collide: true });
    addBox(baseWorld, 'porticoGlass', 40.0, mineY + 2.70, 43.2, 25.2, 3.60, 0.45, [0.52, 0.86, 1.00], { collide: true, uvTile: 6 });
    addBox(baseWorld, 'solid',        40.0, mineY + 4.70, 43.2, 26.4, 0.48, 0.95, [0.07, 0.10, 0.16]);
    addBox(baseWorld, 'solid',        40.0, mineY + 0.02, 42.65, 26.6, 0.14, 0.12, qiiqCyan, { emissive: 1.0 });
    addBox(baseWorld, 'solid',        40.0, mineY + 4.92, 42.65, 26.6, 0.14, 0.12, qiiqPurple, { emissive: 0.98 });
    addBox(baseWorld, 'solid',        27.2, mineY + 0.45, 55.0, 0.90, 0.90, 24.4, [0.08, 0.12, 0.19], { collide: true });
    addBox(baseWorld, 'porticoGlass', 27.2, mineY + 2.70, 55.0, 0.45, 3.60, 23.2, [0.52, 0.86, 1.00], { collide: true, uvTile: 6 });
    addBox(baseWorld, 'solid',        52.8, mineY + 0.45, 55.0, 0.90, 0.90, 24.4, [0.08, 0.12, 0.19], { collide: true });
    addBox(baseWorld, 'porticoGlass', 52.8, mineY + 2.70, 55.0, 0.45, 3.60, 23.2, [0.52, 0.86, 1.00], { collide: true, uvTile: 6 });
    addBox(baseWorld, 'marble',       40.0, mineY + 2.50, 66.8, 26.4, 5.00, 1.00, [0.09, 0.12, 0.20], { collide: true, uvTile: 8 });
    for (const [cx, cz] of [[27.4, 43.4],[52.6, 43.4],[27.4, 66.6],[52.6, 66.6],[32.0, 55.0],[48.0, 55.0]]) {
      addBox(baseWorld, 'solid', cx, mineY + 2.5, cz, 0.42, 5.0, 0.42, qiSteel);
    }

    // 5. Recessed Electric-Cyan & Violet Fiber-Optic Floor Trenches + Center QIIQ Sculpture Pedestal (X=40.0, Z=54.2)!
    addBox(baseWorld, 'solid', 37.6, mineY + 0.02, 55.0, 0.12, 0.03, 18.6, qiiqCyan, { emissive: 0.96 });
    addBox(baseWorld, 'solid', 42.4, mineY + 0.02, 55.0, 0.12, 0.03, 18.6, qiiqPurple, { emissive: 0.96 });
    // Multi-tier octagonal obsidian plinth for the monumental rotating 3D QIIQ Sculpture (rendered dynamically in main.js!)
    addCylinder(baseWorld, 'solid', 40.0, mineY + 0.06, 54.2, 2.35, 2.55, 0.12, 16, qiObs);
    addCylinder(baseWorld, 'solid', 40.0, mineY + 0.14, 54.2, 2.15, 2.22, 0.05, 16, qiiqCyan, 1.0);
    addCylinder(baseWorld, 'solid', 40.0, mineY + 0.30, 54.2, 1.72, 1.92, 0.32, 16, [0.08, 0.12, 0.20]);
    addCylinder(baseWorld, 'solid', 40.0, mineY + 0.47, 54.2, 1.62, 1.66, 0.04, 16, qiiqIce, 1.0);
    addBox(baseWorld, 'solid', 40.0, mineY + 0.26, 54.2, 2.4, 0.52, 2.4, qiObs, { collide: true }); // Low pedestal collider

    // Interactive QIIQ Mining NOC Control Lectern (X=40.0, Z=49.8 — Press [E] or [Q]!)
    addBox(baseWorld, 'solid',    40.0, mineY + 0.02, 49.8, 2.7, 0.03, 1.05, [0.06, 0.08, 0.11]); // Floor contact pad
    addBox(baseWorld, 'solid',    39.1, mineY + 0.50, 49.8, 0.16, 0.96, 0.62, [0.16, 0.20, 0.26]); // Left brushed pillar
    addBox(baseWorld, 'solid',    40.9, mineY + 0.50, 49.8, 0.16, 0.96, 0.62, [0.16, 0.20, 0.26]); // Right brushed pillar
    addBox(baseWorld, 'solid',    40.0, mineY + 0.52, 49.8, 1.80, 0.88, 0.44, qiObs, { collide: true }); // Central server pedestal
    addBox(baseWorld, 'solid',    40.0, mineY + 1.00, 49.8, 2.48, 0.08, 0.78, [0.18, 0.22, 0.28]); // Beveled console deck
    addBox(baseWorld, 'solid',    40.0, mineY + 1.05, 49.62, 0.78, 0.025, 0.24, [0.10, 0.13, 0.17]); // Operator keyboard
    addBox(baseWorld, 'solid',    40.0, mineY + 1.50, 49.96, 2.24, 0.98, 0.06, [0.10, 0.13, 0.18]); // Slim monitor bezel
    addBox(baseWorld, 'qiiqWall', 40.0, mineY + 1.50, 49.92, 2.12, 0.88, 0.03, [1,1,1], { uvStretch: true, emissive: 0.84 });
    addBox(baseWorld, 'solid',    40.0, mineY + 0.05, 49.8, 2.54, 0.03, 0.84, [0.10, 0.66, 0.78], { emissive: 0.45 });

    // 6. Step 80 + 101: 8 Tier-4 Enterprise 42U Datacenter Server Racks (4 West X=32.4, 4 East X=47.6)
    // Upgraded w/ Isometric Tier-4 Glass Cold-Aisle Containment Skylights, Bright-Yellow Overhead OS2 Fiber Raceways,
    // Cobalt-Blue Perimeter 480V Power Busways, Dual A/B 0U PDUs, Copper Grounding Busbars & Perimeter CRAC Chillers!
    const rackFrameCol = [0.11, 0.14, 0.19], railSteel = [0.36, 0.41, 0.48], pduCol = [0.16, 0.18, 0.22];
    const coldPipe = [0.10, 0.52, 0.82], warmPipe = [0.78, 0.30, 0.20], fiberAqua = [0.06, 0.78, 0.86], fiberYel = [0.95, 0.78, 0.14];
    const powerBlue = [0.14, 0.48, 0.88], aluTrim = [0.72, 0.76, 0.82], copperGnd = [0.84, 0.50, 0.24];

    // Step 101: Overhead Cross-Aisle Yellow OS2 Single-Mode Fiber Bridge & Perimeter Cobalt-Blue 480V Power Busway Trays!
    for (const czBridge of [50.2, 62.0]) {
      // Bright-yellow slotted OS2 fiber trough spanning West -> Center -> East rack rows!
      addBox(baseWorld, 'solid', 40.0, mineY + 3.24, czBridge, 15.6, 0.10, 0.34, fiberYel);
      addBox(baseWorld, 'solid', 40.0, mineY + 3.30, czBridge - 0.16, 15.6, 0.08, 0.04, [0.82, 0.64, 0.10]);
      addBox(baseWorld, 'solid', 40.0, mineY + 3.30, czBridge + 0.16, 15.6, 0.08, 0.04, [0.82, 0.64, 0.10]);
    }
    // Perimeter Cobalt-Blue 480V 3-Phase Overhead Power Busway running cleanly along West, East & South walls!
    addBox(baseWorld, 'solid', 28.4, mineY + 3.55, 56.0, 0.24, 0.16, 16.4, powerBlue);
    addBox(baseWorld, 'solid', 51.6, mineY + 3.55, 56.0, 0.24, 0.16, 16.4, powerBlue);
    addBox(baseWorld, 'solid', 40.0, mineY + 3.55, 64.2, 23.4, 0.16, 0.24, powerBlue);

    // Step 101: 4 Perimeter CRAC / CRAH Air-Handling Chillers w/ Galvanized Supply Ducts & Chilled Headers (West X=28.5 & East X=51.5!)
    for (const [crX, faceSign] of [[28.5, 1], [51.5, -1]]) {
      for (const crZ of [53.2, 59.6]) {
        // Grounded white/slate industrial CRAC cabinet tucked cleanly behind hot-aisle racks
        addBox(baseWorld, 'solid', crX, mineY + 0.014, crZ, 1.38, 0.02, 2.24, [0.04, 0.05, 0.07]);
        addBox(baseWorld, 'solid', crX, mineY + 1.18,  crZ, 1.24, 2.34, 2.08, [0.80, 0.84, 0.88], { collide: true });
        addBox(baseWorld, 'solid', crX, mineY + 0.12,  crZ, 1.28, 0.22, 2.12, [0.16, 0.20, 0.26]); // Heavy plinth
        // Top galvanized steel return-air plenum hood curving smoothly into ceiling!
        addBox(baseWorld, 'solid', crX, mineY + 2.66,  crZ, 1.12, 0.62, 1.84, [0.58, 0.64, 0.70]);
        addBox(baseWorld, 'solid', crX, mineY + 3.12,  crZ, 0.86, 0.34, 1.56, [0.46, 0.52, 0.58]);
        // Recessed dark intake louver grille + cyan/blue chilled-water status panel on inner face
        addBox(baseWorld, 'grate', crX + faceSign * 0.63, mineY + 1.58, crZ, 0.04, 0.96, 1.72, [0.22, 0.26, 0.32], { uvTile: 2.0 });
        addBox(baseWorld, 'solid', crX + faceSign * 0.63, mineY + 0.72, crZ - 0.52, 0.04, 0.38, 0.54, [0.10, 0.14, 0.20]);
        addBox(baseWorld, 'solid', crX + faceSign * 0.65, mineY + 0.78, crZ - 0.52, 0.02, 0.14, 0.38, [0.12, 0.78, 0.96], { emissive: 0.82 });
        // Blue chilled-water feed line rising from CRAC unit up to overhead CDU manifold!
        addLimbSegment(baseWorld, 'solid', [crX + faceSign * 0.45, mineY + 2.35, crZ + 0.72], [crX + faceSign * 2.85, mineY + 3.04, crZ + 0.72], 0.055, 0.055, 8, coldPipe);
      }
    }

    for (const [rx, inSign] of [[32.4, 1], [47.6, -1]]) {
      // Step 101: Raised Perforated Brushed-Aluminum Cold-Aisle Airflow Tiles directly in front of each rack row!
      addBox(baseWorld, 'solid', rx + inSign * 1.48, mineY + 0.008, 56.0, 1.44, 0.014, 12.2, [0.44, 0.48, 0.54]); // Raised tile trim frame
      addBox(baseWorld, 'grate', rx + inSign * 1.48, mineY + 0.018, 56.0, 1.24, 0.016, 11.8, [0.76, 0.82, 0.88], { uvTile: 2.6 });

      // Step 101: Glass Cold-Aisle Containment Canopy Skylights & Brushed-Aluminum Sliding Door Portals (clear overhead Y=mineY+2.88m!)
      const capX = rx + inSign * 1.48;
      // Overhead skylight containment frame + translucent cyan-tinted containment glass panels!
      addBox(baseWorld, 'solid',        capX, mineY + 2.86, 56.0, 1.62, 0.08, 12.1, aluTrim);
      addBox(baseWorld, 'porticoGlass', capX, mineY + 2.87, 56.0, 1.42, 0.04, 11.8, [0.68, 0.92, 1.00], { uvTile: 4, emissive: 0.24 });
      for (let gz = 50.2; gz <= 62.0; gz += 2.95) {
        addBox(baseWorld, 'solid', capX, mineY + 2.88, gz, 1.64, 0.10, 0.09, aluTrim); // Transverse skylight mullions
      }
      // North (Z=50.0) & South (Z=62.0) Cold-Aisle Containment Glass Door Headers & Slim Outer Frame Jambs (100% open walkable!)
      for (const ez of [50.0, 62.0]) {
        addBox(baseWorld, 'solid', capX, mineY + 2.66, ez, 1.68, 0.26, 0.12, aluTrim); // Sliding door header track
        addBox(baseWorld, 'solid', capX, mineY + 2.58, ez, 1.56, 0.04, 0.14, qiiqCyan, { emissive: 0.65 }); // Cold-aisle status bar
        addBox(baseWorld, 'solid', capX + inSign * 0.78, mineY + 1.44, ez, 0.08, 2.88, 0.10, aluTrim); // Outer slim portal stanchion
      }

      // Step 101: Bright-Yellow Overhead OS2 Single-Mode Fiber Cable Raceway + Cobalt-Blue 480V Power Busway!
      addBox(baseWorld, 'solid', rx, mineY + 3.24, 56.0, 0.96, 0.08, 12.2, fiberYel); // High-vis yellow fiber trough floor
      addBox(baseWorld, 'solid', rx - 0.46, mineY + 3.30, 56.0, 0.06, 0.12, 12.2, [0.84, 0.66, 0.10]); // West yellow side rail
      addBox(baseWorld, 'solid', rx + 0.46, mineY + 3.30, 56.0, 0.06, 0.12, 12.2, [0.84, 0.66, 0.10]); // East yellow side rail
      for (let lz = 50.2; lz <= 61.8; lz += 0.75) {
        addBox(baseWorld, 'solid', rx, mineY + 3.20, lz, 0.90, 0.04, 0.05, [0.34, 0.38, 0.44]); // Steel hanger cross-rung
      }
      // Cobalt-blue 480V overhead busway duct + copper busbar stripe + aqua OM4 & yellow OS2 fiber trunks
      addBox(baseWorld, 'solid', rx - inSign * 0.24, mineY + 3.40, 56.0, 0.22, 0.14, 12.2, powerBlue);
      addBox(baseWorld, 'solid', rx - inSign * 0.24, mineY + 3.40, 56.0, 0.24, 0.04, 12.2, copperGnd); // Copper busbar stripe
      addLimbSegment(baseWorld, 'solid', [rx + inSign * 0.16, mineY + 3.30, 50.0], [rx + inSign * 0.16, mineY + 3.30, 62.2], 0.042, 0.042, 8, fiberAqua);
      addLimbSegment(baseWorld, 'solid', [rx + inSign * 0.30, mineY + 3.30, 50.0], [rx + inSign * 0.30, mineY + 3.30, 62.2], 0.040, 0.040, 8, fiberYel);
      // Overhead chilled-water supply (blue) & warm-return (coral) CDU liquid cooling headers along rack row
      addLimbSegment(baseWorld, 'solid', [rx - inSign * 0.56, mineY + 3.04, 51.0], [rx - inSign * 0.56, mineY + 3.04, 63.4], 0.055, 0.055, 10, coldPipe);
      addLimbSegment(baseWorld, 'solid', [rx - inSign * 0.72, mineY + 3.04, 51.0], [rx - inSign * 0.72, mineY + 3.04, 63.4], 0.055, 0.055, 10, warmPipe);

      for (let bi = 0; bi < 4; bi++) {
        const bz = 51.5 + bi * 3.0;
        // Grounded contact shadow & heavy 42U leveling plinth base
        addBox(baseWorld, 'solid', rx, mineY + 0.01, bz, 1.66, 0.016, 2.34, [0.05, 0.06, 0.08]);
        addBox(baseWorld, 'solid', rx, mineY + 0.08, bz, 1.54, 0.16, 2.22, [0.08, 0.10, 0.14], { collide: true });
        // Solid cabinet roof cap w/ dual cable-entry chimneys + top header trim
        addBox(baseWorld, 'solid', rx, mineY + 2.74, bz, 1.56, 0.14, 2.24, rackFrameCol);
        addBox(baseWorld, 'solid', rx + inSign * 0.78, mineY + 2.74, bz, 0.03, 0.045, 2.08, bi % 2 === 0 ? [0.06, 0.78, 0.90] : [0.56, 0.36, 0.86], { emissive: 0.65 });
        // Heavy corner vertical cabinet columns + recessed brushed-steel 19" U-mounting rails
        for (const px of [-0.71, 0.71]) for (const pz of [-1.05, 1.05]) {
          addBox(baseWorld, 'solid', rx + px, mineY + 1.41, bz + pz, 0.10, 2.54, 0.10, rackFrameCol);
        }
        for (const pz of [-0.94, 0.94]) {
          addBox(baseWorld, 'solid', rx + inSign * 0.64, mineY + 1.41, bz + pz, 0.04, 2.48, 0.05, railSteel); // Front 19" U-rail
          addBox(baseWorld, 'solid', rx - inSign * 0.62, mineY + 1.41, bz + pz, 0.04, 2.48, 0.05, [0.24, 0.28, 0.34]); // Rear U-rail
        }
        // Solid matte acoustic side panels (North & South flanks) + perforated rear exhaust door!
        addBox(baseWorld, 'solid', rx, mineY + 1.41, bz - 1.08, 1.40, 2.48, 0.04, [0.10, 0.13, 0.18]);
        addBox(baseWorld, 'solid', rx, mineY + 1.41, bz + 1.08, 1.40, 2.48, 0.04, [0.10, 0.13, 0.18]);
        addBox(baseWorld, 'grate', rx - inSign * 0.75, mineY + 1.41, bz, 0.04, 2.48, 2.04, [0.32, 0.36, 0.42], { uvTile: 2.0 });
        // Step 101: Dual Rear 0U Switched/Metered PDUs (Feed A Red & Feed B Blue) + Vertical Copper Grounding Busbar!
        addBox(baseWorld, 'solid', rx - inSign * 0.56, mineY + 1.41, bz + 0.84, 0.09, 2.36, 0.10, pduCol); // Feed A 0U PDU
        addBox(baseWorld, 'solid', rx - inSign * 0.56, mineY + 1.41, bz + 0.895, 0.03, 2.28, 0.02, [0.84, 0.16, 0.14]); // Red A-Feed stripe
        addBox(baseWorld, 'solid', rx - inSign * 0.56, mineY + 2.38, bz + 0.84, 0.10, 0.06, 0.06, [0.16, 0.92, 0.46], { emissive: 0.75 });
        addBox(baseWorld, 'solid', rx - inSign * 0.56, mineY + 1.41, bz - 0.84, 0.09, 2.36, 0.10, pduCol); // Feed B 0U PDU
        addBox(baseWorld, 'solid', rx - inSign * 0.56, mineY + 1.41, bz - 0.895, 0.03, 2.28, 0.02, powerBlue); // Blue B-Feed stripe
        addBox(baseWorld, 'solid', rx - inSign * 0.56, mineY + 2.38, bz - 0.84, 0.10, 0.06, 0.06, [0.14, 0.74, 1.00], { emissive: 0.75 });
        // Vertical Tin-Plated Copper Grounding Busbar bonded cleanly along rear rack rail (Item #23!)
        addBox(baseWorld, 'solid', rx - inSign * 0.65, mineY + 1.41, bz + 0.68, 0.025, 2.32, 0.045, copperGnd);
        // 4 Brushed-Steel Heavy Telescoping Server Slide Rails (2 side L-brackets per bay, open clean airflow!)
        for (let sh = 0; sh < 4; sh++) {
          const sy = mineY + 0.42 + sh * 0.54;
          addBox(baseWorld, 'solid', rx, sy, bz - 0.92, 1.30, 0.045, 0.08, [0.22, 0.26, 0.32]);
          addBox(baseWorld, 'solid', rx, sy, bz + 0.92, 1.30, 0.045, 0.08, [0.22, 0.26, 0.32]);
          addBox(baseWorld, 'solid', rx - inSign * 0.46, sy, bz, 0.36, 0.03, 1.84, [0.13, 0.16, 0.21]); // Rear cable-management tray
        }
        // Permanently Installed 2U Top-of-Rack (ToR) 400GbE InfiniBand Leaf Switch at top of every 42U rack!
        const torY = mineY + 2.55;
        addBox(baseWorld, 'solid', rx, torY, bz, 1.34, 0.20, 1.94, [0.15, 0.19, 0.25]);
        addBox(baseWorld, 'solid', rx + inSign * 0.67, torY, bz, 0.04, 0.17, 1.88, [0.26, 0.31, 0.38]); // Brushed switch faceplate
        for (let pi = 0; pi < 8; pi++) {
          const portZ = bz - 0.70 + pi * 0.20;
          addBox(baseWorld, 'solid', rx + inSign * 0.695, torY, portZ, 0.02, 0.08, 0.11, [0.06, 0.08, 0.11]); // QSFP-DD port
          addBox(baseWorld, 'solid', rx + inSign * 0.70, torY + 0.055, portZ, 0.02, 0.025, 0.05, pi % 3 === 0 ? [0.96, 0.68, 0.14] : [0.14, 0.92, 0.56], { emissive: 0.78 });
        }
        // Vertical armored power & fiber patch drops from overhead ladder into each rack chimney + CDU manifold drops!
        addLimbSegment(baseWorld, 'solid', [rx - inSign * 0.24, mineY + 3.30, bz], [rx - inSign * 0.24, mineY + 2.80, bz], 0.045, 0.045, 8, [0.18, 0.20, 0.24]);
        addLimbSegment(baseWorld, 'solid', [rx + inSign * 0.22, mineY + 3.26, bz - 0.18], [rx + inSign * 0.22, mineY + 2.80, bz - 0.18], 0.036, 0.036, 8, fiberAqua);
        addLimbSegment(baseWorld, 'solid', [rx + inSign * 0.32, mineY + 3.26, bz + 0.18], [rx + inSign * 0.32, mineY + 2.80, bz + 0.18], 0.032, 0.032, 8, fiberYel);
        // Chilled-water supply/return vertical drop pipes into rear rack manifold w/ brass shutoff valve collars
        addLimbSegment(baseWorld, 'solid', [rx - inSign * 0.56, mineY + 3.04, bz - 0.35], [rx - inSign * 0.56, mineY + 2.74, bz - 0.35], 0.036, 0.036, 8, coldPipe);
        addLimbSegment(baseWorld, 'solid', [rx - inSign * 0.72, mineY + 3.04, bz + 0.35], [rx - inSign * 0.72, mineY + 2.74, bz + 0.35], 0.036, 0.036, 8, warmPipe);
        addCylinder(baseWorld, 'solid', rx - inSign * 0.56, mineY + 2.90, bz - 0.35, 0.065, 0.065, 0.05, 8, [0.84, 0.68, 0.28]); // Brass shutoff valve
      }
    }

    // 7. South Hero Wall (X=40, Z=65.85): Giant QIIQ Mining Wallboard + Twin CRYO Tanks w/ CDU Headers + ESD Server Construction Workbench!
    addBox(baseWorld, 'solid',    40.0, mineY + 2.45, 66.05, 15.8, 4.15, 0.30, qiObs);
    addBox(baseWorld, 'qiiqWall', 40.0, mineY + 2.45, 65.86, 15.0, 3.80, 0.06, [0.92,0.95,0.98], { uvStretch: true, emissive: 0.72 });
    addBox(baseWorld, 'solid',    40.0, mineY + 4.54, 65.96, 16.0, 0.08, 0.36, [0.52, 0.88, 0.96], { emissive: 0.72 });
    addBox(baseWorld, 'solid',    40.0, mineY + 0.36, 65.96, 16.0, 0.08, 0.36, [0.68, 0.52, 0.82], { emissive: 0.62 });
    // Twin Industrial Frosted-Cyan Liquid-Immersion CRYO Coolant Cylinders + Overhead CDU Bridge Pipes to Both Rack Aisles!
    for (const [tx, sideX] of [[35.4, 31.84], [44.6, 48.16]]) {
      addCylinder(baseWorld, 'solid', tx, mineY + 0.22, 63.4, 0.86, 0.94, 0.44, 14, qiObs);
      addCylinder(baseWorld, 'solid', tx, mineY + 1.55, 63.4, 0.56, 0.56, 2.25, 14, [0.34, 0.76, 0.88], 0.64);
      addCylinder(baseWorld, 'solid', tx, mineY + 0.62, 63.4, 0.58, 0.58, 0.26, 14, [0.62, 0.90, 0.98], 0.88);
      addCylinder(baseWorld, 'solid', tx, mineY + 0.94, 63.4, 0.71, 0.71, 0.12, 14, [0.22, 0.26, 0.31]);
      addCylinder(baseWorld, 'solid', tx, mineY + 2.16, 63.4, 0.71, 0.71, 0.12, 14, [0.22, 0.26, 0.31]);
      for (const a of [0.78, 2.35, 3.92, 5.49]) {
        addCylinder(baseWorld, 'solid', tx + Math.cos(a) * 0.68, mineY + 1.55, 63.4 + Math.sin(a) * 0.68, 0.048, 0.048, 2.38, 6, [0.26, 0.30, 0.36]);
      }
      addCylinder(baseWorld, 'solid', tx, mineY + 2.84, 63.4, 0.86, 0.86, 0.28, 14, [0.20, 0.24, 0.29]);
      addCylinder(baseWorld, 'solid', tx, mineY + 3.00, 63.4, 0.48, 0.48, 0.05, 12, [0.68, 0.92, 0.98], 0.72);
      // CDU Overhead Chilled-Water Supply & Return Bridge Pipes linking CRYO tank directly to West/East rack cooling manifolds!
      addLimbSegment(baseWorld, 'solid', [tx, mineY + 2.96, 63.4], [sideX, mineY + 3.04, 63.4], 0.058, 0.055, 10, coldPipe);
      addLimbSegment(baseWorld, 'solid', [tx, mineY + 2.82, 63.1], [sideX, mineY + 3.04, 63.1], 0.050, 0.050, 10, warmPipe);
      colliders.push({ minX: tx - 0.82, maxX: tx + 0.82, minY: mineY, maxY: mineY + 3.0, minZ: 62.58, maxZ: 64.22 });
    }

    // 7B. PRECISION DATACENTER SERVER CONSTRUCTION & ESD RIG FORGE WORKBENCH (X=40.0, Z=61.4 — Press [E]!)
    {
      const wbX = 40.0, wbZ = 61.4;
      const frameSt = [0.15, 0.18, 0.23], benchTop = [0.22, 0.25, 0.30], esdMat = [0.09, 0.34, 0.40];
      const pcbGreen = [0.08, 0.28, 0.18], copperCol = [0.80, 0.48, 0.24], aluCol = [0.70, 0.75, 0.80], brassCol = [0.86, 0.70, 0.30];
      // 1. Grounded contact shadow, heavy welded steel workbench legs, rubber feet & lower utility shelf
      addBox(baseWorld, 'solid', wbX, mineY + 0.01, wbZ, 4.56, 0.016, 1.48, [0.04, 0.05, 0.07]);
      for (const lx of [-2.08, 2.08]) for (const lz of [-0.56, 0.56]) {
        addBox(baseWorld, 'solid', wbX + lx, mineY + 0.44, wbZ + lz, 0.09, 0.88, 0.09, frameSt);
        addCylinder(baseWorld, 'solid', wbX + lx, mineY + 0.025, wbZ + lz, 0.065, 0.07, 0.05, 8, [0.08, 0.09, 0.11]);
      }
      addBox(baseWorld, 'solid', wbX, mineY + 0.24, wbZ, 4.18, 0.05, 1.08, [0.12, 0.15, 0.20]); // Lower heavy storage shelf
      // Under-bench datacenter inventory: 2 spare 2U server chassis boxes, spare 3000W PSU & aqua fiber spool
      addBox(baseWorld, 'serverFront', wbX - 1.25, mineY + 0.38, wbZ, 1.05, 0.22, 0.78, [0.92, 0.95, 0.98], { uvStretch: true });
      addBox(baseWorld, 'solid', wbX - 1.25, mineY + 0.58, wbZ + 0.02, 0.96, 0.16, 0.72, [0.16, 0.20, 0.26]); // Stacked spare chassis
      addBox(baseWorld, 'solid', wbX + 1.28, mineY + 0.38, wbZ + 0.05, 0.54, 0.22, 0.42, [0.18, 0.21, 0.26]); // Spare 3000W PSU brick
      addBox(baseWorld, 'solid', wbX + 1.28, mineY + 0.38, wbZ - 0.17, 0.42, 0.14, 0.02, [0.86, 0.70, 0.24]); // PSU spec label
      addCylinder(baseWorld, 'solid', wbX + 0.35, mineY + 0.36, wbZ + 0.05, 0.28, 0.28, 0.16, 12, [0.22, 0.25, 0.30]); // Fiber spool flange
      addCylinder(baseWorld, 'solid', wbX + 0.35, mineY + 0.36, wbZ + 0.05, 0.24, 0.24, 0.12, 12, fiberAqua); // Wound OM4 fiber coil

      // 2. Heavy ESD Tabletop, Anti-Static Dissipative Work Mat & Brass Ground Lug
      addBox(baseWorld, 'solid', wbX, mineY + 0.91, wbZ, 4.44, 0.08, 1.34, benchTop, { collide: true });
      addBox(baseWorld, 'solid', wbX, mineY + 0.87, wbZ - 0.67, 4.44, 0.04, 0.03, [0.10, 0.72, 0.84], { emissive: 0.42 }); // Subtle edge strip
      addBox(baseWorld, 'solid', wbX - 0.12, mineY + 0.958, wbZ - 0.04, 2.52, 0.014, 0.98, esdMat); // Anti-static ESD work mat
      addCylinder(baseWorld, 'solid', wbX - 1.28, mineY + 0.97, wbZ - 0.44, 0.035, 0.035, 0.02, 8, brassCol); // ESD wrist-strap ground stud

      // 3. OPEN 4U AI SERVER CHASSIS UNDER ACTIVE CONSTRUCTION right on the ESD Mat (wbX - 0.12, wbZ - 0.04)!
      const sx = wbX - 0.12, sz = wbZ - 0.04, sy = mineY + 0.965;
      addBox(baseWorld, 'solid', sx, sy + 0.02, sz, 1.24, 0.04, 0.82, [0.20, 0.24, 0.29]); // 4U aluminum floor pan
      addBox(baseWorld, 'solid', sx - 0.60, sy + 0.12, sz, 0.04, 0.20, 0.82, aluCol); // Left chassis wall
      addBox(baseWorld, 'solid', sx + 0.60, sy + 0.12, sz, 0.04, 0.20, 0.82, aluCol); // Right chassis wall
      addBox(baseWorld, 'solid', sx, sy + 0.12, sz + 0.40, 1.24, 0.20, 0.04, [0.16, 0.19, 0.24]); // Rear I/O bulkhead
      addBox(baseWorld, 'serverFront', sx, sy + 0.12, sz - 0.40, 1.24, 0.20, 0.04, [0.95, 0.98, 1.0], { uvStretch: true }); // Front NVMe bay wall
      // Exposed Dual-Socket Server Motherboard PCB + Dual Copper Fin-Stack CPU Heatsinks + 8x DDR5 ECC RDIMMs!
      addBox(baseWorld, 'solid', sx - 0.08, sy + 0.055, sz + 0.04, 0.82, 0.025, 0.62, pcbGreen);
      for (const cxOff of [-0.26, 0.02]) {
        addBox(baseWorld, 'solid', sx + cxOff, sy + 0.08, sz + 0.12, 0.18, 0.03, 0.18, brassCol); // LGA CPU socket frame
        addBox(baseWorld, 'solid', sx + cxOff, sy + 0.11, sz + 0.12, 0.15, 0.03, 0.15, copperCol); // Copper coldplate
        for (let fi = -2; fi <= 2; fi++) {
          addBox(baseWorld, 'solid', sx + cxOff + fi * 0.03, sy + 0.165, sz + 0.12, 0.012, 0.08, 0.15, aluCol); // Fin stack
        }
        // 4 vertical DDR5 ECC RDIMM sticks flanking each CPU socket
        for (let di = 0; di < 4; di++) {
          const dzOff = sz - 0.05 + di * 0.042;
          addBox(baseWorld, 'solid', sx + cxOff, sy + 0.115, dzOff, 0.18, 0.09, 0.014, [0.12, 0.14, 0.18]);
          addBox(baseWorld, 'solid', sx + cxOff, sy + 0.162, dzOff, 0.17, 0.012, 0.016, [0.76, 0.82, 0.88]);
        }
      }
      // 4x Sculpted Enterprise AI GPU Accelerator Cards (3 seated + 1 tilted mid-install!)
      for (let gi = 0; gi < 4; gi++) {
        const gx = sx + 0.24 + gi * 0.095;
        const tilted = gi === 3;
        addBox(baseWorld, 'solid', gx, sy + (tilted ? 0.19 : 0.145), sz + 0.06, 0.055, 0.15, 0.42, [0.13, 0.16, 0.21], { rotY: tilted ? 0.14 : 0 });
        addBox(baseWorld, 'solid', gx, sy + (tilted ? 0.268 : 0.222), sz + 0.06, 0.058, 0.016, 0.40, aluCol, { rotY: tilted ? 0.14 : 0 }); // Brushed backplate
        addBox(baseWorld, 'solid', gx, sy + (tilted ? 0.268 : 0.222), sz - 0.08, 0.060, 0.018, 0.08, [0.06, 0.88, 0.96], { emissive: 0.72, rotY: tilted ? 0.14 : 0 }); // Status LED
      }
      // 4x Mid-Chassis High-Static-Pressure Hot-Swap Cooling Fan Row + Dual Redundant Titanium PSUs
      for (let fni = 0; fni < 4; fni++) {
        addBox(baseWorld, 'solid', sx - 0.38 + fni * 0.25, sy + 0.13, sz - 0.24, 0.20, 0.16, 0.06, [0.18, 0.21, 0.26]);
        addCylinder(baseWorld, 'solid', sx - 0.38 + fni * 0.25, sy + 0.13, sz - 0.24, 0.06, 0.06, 0.07, 8, [0.30, 0.35, 0.42]);
      }
      addBox(baseWorld, 'solid', sx - 0.49, sy + 0.12, sz + 0.16, 0.15, 0.15, 0.36, [0.24, 0.28, 0.34]); // Dual Titanium PSU bay
      addLimbSegment(baseWorld, 'solid', [sx - 0.44, sy + 0.14, sz + 0.02], [sx - 0.26, sy + 0.10, sz + 0.02], 0.018, 0.018, 6, [0.88, 0.72, 0.16]); // Braided EPS lead

      // 4. Left Side of Bench: Multi-Drawer ESD Parts Organizer, Digital Multimeter, Torque Driver & Thermal Paste
      addBox(baseWorld, 'solid', wbX - 1.72, mineY + 1.15, wbZ + 0.18, 0.56, 0.40, 0.34, [0.14, 0.17, 0.22]); // Parts bin cabinet
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        addBox(baseWorld, 'solid', wbX - 1.88 + c * 0.16, mineY + 1.03 + r * 0.11, wbZ + 0.005, 0.13, 0.085, 0.03, [0.42, 0.52, 0.60]);
      }
      addBox(baseWorld, 'solid', wbX - 1.66, mineY + 0.985, wbZ - 0.26, 0.16, 0.05, 0.26, [0.88, 0.68, 0.14], { rotY: 0.22 }); // Yellow Fluke multimeter
      addBox(baseWorld, 'solid', wbX - 1.66, mineY + 1.012, wbZ - 0.29, 0.11, 0.015, 0.10, [0.44, 0.58, 0.48], { rotY: 0.22 }); // LCD readout
      addCylinder(baseWorld, 'solid', wbX - 1.38, mineY + 0.975, wbZ - 0.22, 0.02, 0.02, 0.28, 6, [0.78, 0.22, 0.20]); // Precision driver

      // 5. Right Side of Bench: Rig Forge Diagnostic Monitor, Digital Oscilloscope & Soldering Rework Station
      addBox(baseWorld, 'solid', wbX + 1.48, mineY + 1.36, wbZ + 0.16, 1.08, 0.62, 0.05, [0.10, 0.13, 0.18], { rotY: -0.22 }); // Forge monitor bezel
      addBox(baseWorld, 'qiScreen', wbX + 1.46, mineY + 1.36, wbZ + 0.13, 1.00, 0.54, 0.03, [0.96, 0.98, 1.0], { uvStretch: true, emissive: 0.84, rotY: -0.22 });
      addCylinder(baseWorld, 'solid', wbX + 1.50, mineY + 1.06, wbZ + 0.20, 0.038, 0.045, 0.24, 8, [0.34, 0.38, 0.44]); // Monitor stand
      addBox(baseWorld, 'solid', wbX + 1.56, mineY + 1.06, wbZ - 0.30, 0.44, 0.22, 0.26, [0.18, 0.21, 0.26], { rotY: -0.18 }); // Digital oscilloscope
      addBox(baseWorld, 'solid', wbX + 1.54, mineY + 1.08, wbZ - 0.43, 0.24, 0.14, 0.02, [0.06, 0.78, 0.52], { emissive: 0.76, rotY: -0.18 }); // Scope trace screen
      addBox(baseWorld, 'solid', wbX + 1.02, mineY + 1.02, wbZ - 0.34, 0.22, 0.14, 0.20, [0.14, 0.28, 0.44]); // Hakko-style soldering station
      addBox(baseWorld, 'solid', wbX + 1.02, mineY + 1.04, wbZ - 0.445, 0.10, 0.045, 0.02, [0.96, 0.32, 0.18], { emissive: 0.85 }); // 380°C temp LED

      // 6. Overhead Steel ESD Bench Gantry, Perforated Tool Pegboard, Upper Shelf & 5000K Precision Task Light Bar!
      for (const gx of [-2.06, 2.06]) {
        addBox(baseWorld, 'solid', wbX + gx, mineY + 1.72, wbZ + 0.56, 0.08, 1.56, 0.08, frameSt);
        addLimbSegment(baseWorld, 'solid', [wbX + gx, mineY + 2.46, wbZ + 0.56], [wbX + gx, mineY + 2.46, wbZ - 0.24], 0.036, 0.036, 8, frameSt);
      }
      addBox(baseWorld, 'grate', wbX, mineY + 1.48, wbZ + 0.54, 4.04, 0.84, 0.03, [0.34, 0.38, 0.44], { uvTile: 1.5 }); // Steel tool pegboard
      addBox(baseWorld, 'solid', wbX, mineY + 1.98, wbZ + 0.42, 4.12, 0.06, 0.38, [0.16, 0.20, 0.26]); // Upper gantry storage shelf
      // Cantilevered 5000K cool-white LED precision workbench light bar shining directly onto the open 4U server!
      addBox(baseWorld, 'solid', wbX, mineY + 2.46, wbZ - 0.18, 4.16, 0.07, 0.18, frameSt);
      addBox(baseWorld, 'solid', wbX, mineY + 2.42, wbZ - 0.18, 3.92, 0.03, 0.11, [0.92, 0.97, 1.00], { emissive: 0.96 });
      // Sculpted ESD Engineering Swivel Stool tucked on the working North side (non-colliding!)
      addCylinder(baseWorld, 'solid', wbX - 0.12, mineY + 0.04, wbZ - 1.08, 0.24, 0.26, 0.04, 10, frameSt);
      addCylinder(baseWorld, 'solid', wbX - 0.12, mineY + 0.32, wbZ - 1.08, 0.032, 0.04, 0.54, 8, aluCol);
      addCylinder(baseWorld, 'solid', wbX - 0.12, mineY + 0.22, wbZ - 1.08, 0.17, 0.17, 0.025, 10, aluCol); // Chrome footring
      addCylinder(baseWorld, 'solid', wbX - 0.12, mineY + 0.62, wbZ - 1.08, 0.22, 0.21, 0.09, 12, [0.16, 0.19, 0.24]);
    }

    // 8. 4F QIIQ Mining Floor Industrial Ceiling Slab, Dark Steel Cross-Trusses & Cool-White Linear LED Fixtures!
    addBox(exteriorShell, 'solid', 40.0, mineY + 5.04, 55.0, 26.6, 0.36, 24.6, [0.07, 0.09, 0.13], { bottomFace: true });
    for (let tz = 45.5; tz <= 64.5; tz += 4.75) {
      addBox(exteriorShell, 'solid', 40.0, mineY + 4.74, tz, 25.4, 0.24, 0.22, [0.13, 0.16, 0.20], { bottomFace: true });
    }
    for (const lx of [32.4, 40.0, 47.6]) {
      addBox(exteriorShell, 'solid', lx, mineY + 4.82, 55.0, 0.28, 0.08, 20.8, [0.16, 0.19, 0.24], { bottomFace: true });
      addBox(exteriorShell, 'solid', lx, mineY + 4.77, 55.0, 0.14, 0.04, 20.2, [0.86, 0.94, 0.98], { emissive: 0.92, bottomFace: true });
    }
  }

  // Scatter Collectible Electronic Components (GPU Chips & Fiber Relays) across Monuments!
  addPickup('gpu',   -12.0, 2.15,  0.5,  'TENSOR GPU CHIP (NYSE TRADING FLOOR)');
  addPickup('gpu',   -21.5, 8.15, -18.5, 'TENSOR GPU CHIP (NYSE 2F GREEN OFFICE)');
  addPickup('gpu',    12.5, 2.15, -16.5, 'TENSOR GPU CHIP (NYSE 1F GOLD VAULT)');
  addPickup('fiber', -45.0, -4.9,  0.0,  'OPTICAL FIBER RELAY (B1 WEST TUNNEL)');
  addPickup('fiber', -10.0, -4.9, -62.0, 'OPTICAL FIBER RELAY (B1 NORTH TUNNEL)');
  addPickup('fiber',  90.0, 0.85, -96.0, 'OPTICAL FIBER RELAY (FED RESERVE PLAZA)');
  addPickup('gpu',   -20.0, 0.85, -162,  'TENSOR GPU CHIP (FULTON HUB)');
  addPickup('fiber', -38.0, 0.85,  140,  'OPTICAL FIBER RELAY (CHARGING BULL)');

  // --- ENTERABLE FEDERAL RESERVE SUBTERRANEAN BULLION VAULT (Interior Design Part 4!) ---
  const fed = MONUMENTS.find(m => m.id === 'fed');
  {
    const fx = fed.x, fz = fed.z;
    const vaultSteel = [0.20, 0.23, 0.27], darkIron = [0.11, 0.13, 0.16], goldTrim = [0.88, 0.72, 0.26];

    // Armored dark-slate vault floor + glowing gold central runway aisle
    addBox(baseWorld, 'floorTile', fx, 0.1, fz, 42, 0.25, 28, [0.42, 0.44, 0.48], { uvTile: 6 });
    addBox(baseWorld, 'solid', fx, 0.24, fz + 1.0, 5.2, 0.04, 24.5, [0.16, 0.18, 0.22]);
    addBox(baseWorld, 'solid', fx - 2.65, 0.25, fz + 1.0, 0.12, 0.05, 24.5, goldTrim, { emissive: 0.75 });
    addBox(baseWorld, 'solid', fx + 2.65, 0.25, fz + 1.0, 0.12, 0.05, 24.5, goldTrim, { emissive: 0.75 });
    floorZones.push({ minX: fx - 21, maxX: fx + 21, minZ: fz - 14, maxZ: fz + 15, y0: 0.22, y1: 0.22, axis: null });

    // Hollowed Fortress Limestone Walls (South Entrance Open at X: 90..98, Z = fz + 14.5)
    addBox(baseWorld, 'towerWin', fx - 21.5, 18, fz, 1.6, 36, 30, [0.82,0.78,0.71], { collide: true, uvTile: 14 });
    addBox(baseWorld, 'towerWin', fx + 21.5, 18, fz, 1.6, 36, 30, [0.82,0.78,0.71], { collide: true, uvTile: 14 });
    addBox(baseWorld, 'towerWin', fx, 18, fz - 14.5, 44, 36, 1.6, [0.82,0.78,0.71], { collide: true, uvTile: 14 });
    addBox(baseWorld, 'towerWin', fx - 13.0, 18, fz + 14.5, 18, 36, 1.6, [0.82,0.78,0.71], { collide: true, uvTile: 14 });
    addBox(baseWorld, 'towerWin', fx + 13.0, 18, fz + 14.5, 18, 36, 1.6, [0.82,0.78,0.71], { collide: true, uvTile: 14 });
    addBox(baseWorld, 'towerWin', fx, 21.5, fz + 14.5, 9.0, 29, 1.6, [0.82,0.78,0.71], { uvTile: 12 });
    addBox(exteriorShell, 'marble', fx, 36.6, fz, 46, 1.4, 32, [0.76,0.72,0.65], { bottomFace: true });

    // Armored Steel Interior Vault Lining (ALL 4 Walls + Reinforced Vault Ceiling in exteriorShell so ZERO exterior windows show inside!)
    addBox(baseWorld, 'solid', fx - 20.4, 4.35, fz,        0.55, 8.5, 27.6, vaultSteel); // West armored steel wall
    addBox(baseWorld, 'solid', fx + 20.4, 4.35, fz,        0.55, 8.5, 27.6, vaultSteel); // East armored steel wall
    addBox(baseWorld, 'solid', fx,        4.35, fz - 13.4, 41.0, 8.5, 0.55, vaultSteel); // North armored steel wall
    // Missing South interior armored steel walls flanking blast door + armored lintel header (hides exterior towerWin completely!)
    addBox(baseWorld, 'solid', fx - 12.6, 4.35, fz + 13.55, 16.0, 8.5, 0.55, vaultSteel);
    addBox(baseWorld, 'solid', fx + 12.6, 4.35, fz + 13.55, 16.0, 8.5, 0.55, vaultSteel);
    addBox(baseWorld, 'solid', fx,        7.80, fz + 13.55, 10.0, 1.6, 0.65, darkIron);
    // Reinforced Subterranean Coffered Armored Vault Ceiling (in exteriorShell so Int Cutaway still reveals gold cages from above!)
    addBox(exteriorShell, 'solid', fx, 8.65, fz, 41.6, 0.65, 27.8, [0.14, 0.16, 0.20], { bottomFace: true });
    for (let bz = fz - 10; bz <= fz + 10; bz += 5.0) {
      addBox(exteriorShell, 'solid', fx, 8.20, bz, 40.6, 0.36, 0.44, darkIron); // Heavy ceiling I-beam girders
    }
    // Interior Granite Base Plinths, Vertical Brushed-Steel Pilasters & Gold Security Trim Bands on all 4 Vault Walls
    addBox(baseWorld, 'solid', fx - 20.08, 0.68, fz, 0.14, 0.92, 27.2, darkIron);
    addBox(baseWorld, 'solid', fx + 20.08, 0.68, fz, 0.14, 0.92, 27.2, darkIron);
    addBox(baseWorld, 'solid', fx, 0.68, fz - 13.08, 40.4, 0.92, 0.14, darkIron);
    addBox(baseWorld, 'solid', fx - 12.6, 0.68, fz + 13.22, 15.6, 0.92, 0.14, darkIron);
    addBox(baseWorld, 'solid', fx + 12.6, 0.68, fz + 13.22, 15.6, 0.92, 0.14, darkIron);
    addBox(baseWorld, 'solid', fx - 20.06, 4.45, fz, 0.08, 0.12, 27.2, goldTrim);
    addBox(baseWorld, 'solid', fx + 20.06, 4.45, fz, 0.08, 0.12, 27.2, goldTrim);
    addBox(baseWorld, 'solid', fx, 4.45, fz - 13.06, 40.4, 0.12, 0.08, goldTrim);
    addBox(baseWorld, 'solid', fx - 12.6, 4.45, fz + 13.20, 15.6, 0.12, 0.08, goldTrim);
    addBox(baseWorld, 'solid', fx + 12.6, 4.45, fz + 13.20, 15.6, 0.12, 0.08, goldTrim);
    for (let pz = fz - 10; pz <= fz + 10; pz += 5.0) {
      addBox(baseWorld, 'solid', fx - 20.02, 4.35, pz, 0.28, 8.2, 0.52, darkIron);
      addBox(baseWorld, 'solid', fx + 20.02, 4.35, pz, 0.28, 8.2, 0.52, darkIron);
    }
    for (const px of [fx - 15, fx - 9, fx + 9, fx + 15]) {
      addBox(baseWorld, 'solid', px, 4.35, fz - 13.02, 0.52, 8.2, 0.28, darkIron);
      addBox(baseWorld, 'solid', px, 4.35, fz + 13.18, 0.52, 8.2, 0.28, darkIron);
    }
    for (const px of [fx - 4.5, fx + 4.5]) {
      addBox(baseWorld, 'solid', px, 3.8, fz + 14.5, 1.15, 7.6, 2.2, darkIron);
      addCylinder(baseWorld, 'solid', px, 3.4, fz + 13.0, 0.24, 0.24, 6.2, 8, [0.28, 0.30, 0.34]); // Biometric laser emitter tower!
    }
    // Monumental Federal Reserve Depository Plaques (Raised cleanly above the Blast-Portico canopy so Liberty St view is 100% unobstructed!)
    addBox(baseWorld, 'fedSign', fx, 9.75, fz + 15.42, 11.4, 2.5, 0.18, [1, 1, 1], { uvStretch: true, emissive: 0.90 });
    addBox(baseWorld, 'fedSign', fx, 6.0,  fz - 13.02, 12.0, 2.8, 0.18, [1, 1, 1], { uvStretch: true, emissive: 0.75 });
    // Sculpted Architectural Bronze-Framed Entrance Archway & Illuminated Red Keycard Security Pedestal (X=88.8, Z=-104.2)
    addBox(baseWorld, 'marble', fx - 4.75, 3.8, fz + 15.35, 1.4, 7.6, 1.2, [0.74, 0.70, 0.62], { uvTile: 6 });
    addBox(baseWorld, 'marble', fx + 4.75, 3.8, fz + 15.35, 1.4, 7.6, 1.2, [0.74, 0.70, 0.62], { uvTile: 6 });
    addBox(baseWorld, 'solid',  fx,        7.25, fz + 15.45, 9.6, 0.45, 0.9, [0.68, 0.54, 0.24]); // Bronze vault arch lintel
    // Sculpted Armored Bronze & Steel Red Keycard Biometric Security Stanchion (aligned w/ main.js LED at 88.8, 1.9, -104.1)
    {
      const rx = fx - 5.2, rz = fz + 15.65;
      addBox(baseWorld, 'marble', rx, 0.42, rz, 0.82, 0.84, 0.56, [0.68, 0.64, 0.56], { collide: true }); // Granite plinth
      addBox(baseWorld, 'solid', rx, 1.54, rz, 0.64, 1.44, 0.36, [0.16, 0.14, 0.16]); // Armored obsidian stanchion
      for (const sx of [-0.33, 0.33]) addBox(baseWorld, 'solid', rx + sx, 1.54, rz, 0.06, 1.48, 0.40, [0.68, 0.54, 0.24]); // Bronze rails
      addBox(baseWorld, 'solid', rx, 2.30, rz + 0.04, 0.72, 0.10, 0.46, [0.22, 0.24, 0.28]); // Weather hood
      addBox(baseWorld, 'solid', rx, 2.22, rz + 0.20, 0.58, 0.08, 0.04, [1.0, 0.20, 0.18], { emissive: 0.92 }); // Red security bar
      addBox(baseWorld, 'solid', rx + 0.18, 1.42, rz + 0.19, 0.07, 0.42, 0.06, [0.05, 0.06, 0.08]); // Card swipe channel
      addBox(baseWorld, 'solid', rx - 0.08, 1.38, rz + 0.19, 0.28, 0.34, 0.04, [0.09, 0.10, 0.13]); // Biometric keypad
    }
    colliders.push({ minX: fx - 4.4, maxX: fx + 4.4, minZ: fz + 13.8, maxZ: fz + 15.4, minY: 0, maxY: 7.0, doorId: 'fed-vault-door' });

    // Sculpted Armored Security Control Booth (SW Interior Corner X=80.2, Z=-109.2)
    {
      const bx = fx - 13.8, bz = fz + 10.6;
      addBox(baseWorld, 'solid', bx, 0.234, bz, 7.65, 0.02, 5.25, [0.05, 0.06, 0.08]); // Contact shadow
      addBox(baseWorld, 'solid', bx, 0.85, bz, 7.2, 1.3, 4.8, darkIron, { collide: true });
      addBox(baseWorld, 'solid', bx, 1.52, bz, 7.36, 0.08, 4.96, vaultSteel); // Armored sill ledge
      addBox(baseWorld, 'porticoGlass', bx, 2.42, bz - 2.3, 6.8, 1.76, 0.12, [0.65, 0.84, 0.92], { uvStretch: true });
      addBox(baseWorld, 'porticoGlass', bx + 3.5, 2.42, bz, 0.12, 1.76, 4.4, [0.65, 0.84, 0.92], { uvStretch: true });
      // Armored steel corner & window mullions framing the bulletproof glazing
      for (const [mx, mz] of [[-3.52,-2.32],[0,-2.32],[3.52,-2.32],[3.52,0],[3.52,2.32],[-3.52,2.32]]) {
        addBox(baseWorld, 'solid', bx + mx, 2.42, bz + mz, 0.18, 1.84, 0.18, vaultSteel);
      }
      addBox(baseWorld, 'solid', bx, 3.45, bz, 7.6, 0.32, 5.2, vaultSteel);
      addBox(baseWorld, 'solid', bx, 3.64, bz, 7.72, 0.06, 5.32, goldTrim); // Subtle brass cornice rim
      // Internal Curved 3-Monitor Security Console Desk, Keyboards & Swivel Chair
      addBox(baseWorld, 'solid', bx, 1.60, bz - 1.35, 5.8, 0.08, 0.95, [0.16, 0.19, 0.24]);
      for (const [mx, mrot] of [[-1.65, 0.22], [0.0, 0], [1.65, -0.22]]) {
        addCylinder(baseWorld, 'solid', bx + mx, 1.76, bz - 1.48, 0.03, 0.04, 0.24, 6, vaultSteel);
        addBox(baseWorld, 'solid', bx + mx, 2.04, bz - 1.50, 1.46, 0.78, 0.07, [0.08, 0.10, 0.14], { rotY: mrot });
        addBox(baseWorld, 'qiScreen', bx + mx, 2.04, bz - 1.45, 1.36, 0.68, 0.03, [1, 1, 1], { rotY: mrot, uvStretch: true, emissive: 0.86 });
      }
      addBox(baseWorld, 'solid', bx, 1.66, bz - 1.10, 0.68, 0.025, 0.24, [0.10, 0.12, 0.16]); // Security console keypad
      // Caged Rotating Red Security Dome Beacon on Roof Corner
      addCylinder(baseWorld, 'solid', bx + 3.4, 3.72, bz - 2.2, 0.18, 0.22, 0.10, 8, darkIron);
      addEllipsoid(baseWorld, 'solid', bx + 3.4, 3.92, bz - 2.2, 0.16, 0.20, 0.16, 0, [1.0, 0.18, 0.16], 0.96, 8, 5);
    }

    // Multi-Row Sovereign Gold Bullion Depository Cages (6 Compartmentalized Cages!)
    const addGoldCage = (cx, cz, faceSign) => {
      // Heavy steel base plinth + top cage cornice
      addBox(baseWorld, 'solid', cx, 0.42, cz, 5.4, 0.44, 5.4, darkIron, { collide: true });
      addBox(baseWorld, 'solid', cx, 4.65, cz, 5.6, 0.36, 5.6, vaultSteel);
      addBox(baseWorld, 'solid', cx, 4.65, cz + faceSign * 2.86, 1.4, 0.24, 0.08, goldTrim, { emissive: 0.75 }); // Compartment tag
      // Vertical armored iron cage bars around all 4 sides
      for (let bi = -2; bi <= 2; bi++) {
        addCylinder(baseWorld, 'solid', cx + bi * 1.18, 2.55, cz + 2.6, 0.06, 0.06, 4.1, 6, darkIron);
        addCylinder(baseWorld, 'solid', cx + bi * 1.18, 2.55, cz - 2.6, 0.06, 0.06, 4.1, 6, darkIron);
        addCylinder(baseWorld, 'solid', cx + 2.6, 2.55, cz + bi * 1.18, 0.06, 0.06, 4.1, 6, darkIron);
        addCylinder(baseWorld, 'solid', cx - 2.6, 2.55, cz + bi * 1.18, 0.06, 0.06, 4.1, 6, darkIron);
      }
      // Tiered Gleaming 999.9 Sovereign Gold Bullion Pallet Stacks inside the cage!
      addBox(baseWorld, 'fedGold', cx, 1.45, cz, 3.8, 1.75, 3.8, [1, 1, 1], { uvTile: 2.2, emissive: 0.22 });
      addBox(baseWorld, 'fedGold', cx, 2.85, cz, 2.8, 1.10, 2.8, [1, 1, 1], { uvTile: 1.6, emissive: 0.26 });
      addBox(baseWorld, 'fedGold', cx, 3.70, cz, 1.7, 0.65, 1.7, [1, 1, 1], { uvTile: 1.1, emissive: 0.30 });
    };
    // West Bullion Wing (3 cages) + East Bullion Wing (3 cages)
    for (const [cx, cz, fs] of [
      [fx - 13.5, fz - 7.5,  1], [fx - 6.8, fz - 7.5,  1], [fx - 13.5, fz + 0.5,  1],
      [fx + 13.5, fz - 7.5,  1], [fx + 6.8, fz - 7.5,  1], [fx + 13.5, fz + 0.5,  1]
    ]) {
      addGoldCage(cx, cz, fs);
    }

    // Sculpted Central Sovereign Bullion Weighing Scale & Assay Inspection Table (X=94, Z=-128.5)
    {
      const px = fx, pz = fz - 8.5;
      addBox(baseWorld, 'solid', px, 0.234, pz, 4.55, 0.02, 2.95, [0.05, 0.06, 0.08]); // Contact shadow
      for (const lx of [-1.92, 1.92]) for (const lz of [-1.12, 1.12]) {
        addBox(baseWorld, 'solid', px + lx, 0.66, pz + lz, 0.18, 0.88, 0.18, darkIron); // Heavy bolted steel legs
      }
      addBox(baseWorld, 'solid', px, 0.42, pz, 3.92, 0.08, 2.32, [0.15, 0.18, 0.22]); // Lower bracing shelf
      addBox(baseWorld, 'solid', px, 1.14, pz, 4.26, 0.14, 2.66, vaultSteel, { collide: true }); // Machined inspection table top
      addBox(baseWorld, 'solid', px, 1.22, pz, 4.30, 0.04, 2.70, goldTrim); // Brass edge banding
      // Stacked 999.9 Good-Delivery Gold Bars under inspection (Left)
      addBox(baseWorld, 'fedGold', px - 1.12, 1.50, pz, 1.42, 0.54, 1.50, [1, 1, 1], { uvTile: 1.0, emissive: 0.28 });
      // Precision Digital & Brass Assay Bullion Scale (Right)
      addBox(baseWorld, 'solid', px + 1.05, 1.32, pz + 0.08, 1.12, 0.16, 1.08, [0.22, 0.25, 0.30]); // Scale base
      addBox(baseWorld, 'solid', px + 1.05, 1.43, pz + 0.08, 0.96, 0.06, 0.92, [0.76, 0.80, 0.85]); // Stainless weighing platter
      addCylinder(baseWorld, 'solid', px + 1.05, 1.72, pz - 0.36, 0.04, 0.05, 0.72, 6, [0.68, 0.72, 0.78]); // Scale upright mast
      addBox(baseWorld, 'solid', px + 1.05, 2.12, pz - 0.32, 0.62, 0.26, 0.10, darkIron); // Digital weight head
      addBox(baseWorld, 'solid', px + 1.05, 2.12, pz - 0.26, 0.52, 0.16, 0.02, [0.06, 0.92, 0.54], { emissive: 0.88 }); // Green weight readout
      // 3 Stepped Solid-Brass Assay Calibration Weights + Ledger Clipboard
      for (const [wx, r, h] of [[-0.08, 0.09, 0.18], [0.12, 0.07, 0.14], [0.28, 0.05, 0.10]]) {
        addCylinder(baseWorld, 'solid', px + wx, 1.24 + h * 0.5, pz + 0.72, r * 0.85, r, h, 8, goldTrim, 0.25);
      }
      addBox(baseWorld, 'solid', px - 0.18, 1.25, pz - 0.68, 0.44, 0.03, 0.56, [0.28, 0.18, 0.12]); // Assay ledger
    }

    // Overhead Armored Vault Steel Gantry Trusses & Suspended High-Bay Gantry Lights (Cutaway-friendly!)
    for (const gz of [fz - 9.0, fz - 2.5, fz + 4.0, fz + 10.2]) {
      addBox(exteriorShell, 'solid', fx, 10.4, gz, 40.2, 0.55, 0.55, darkIron);
      for (const lx of [fx - 12.0, fx, fx + 12.0]) {
        addCylinder(exteriorShell, 'solid', lx, 9.85, gz, 0.05, 0.05, 0.8, 6, vaultSteel);
        addBox(exteriorShell, 'solid', lx, 9.35, gz, 3.2, 0.24, 0.72, darkIron);
        addBox(exteriorShell, 'solid', lx, 9.20, gz, 2.8, 0.12, 0.52, [1.0, 0.90, 0.62], { emissive: 1.0 });
      }
    }

    addCrate(fx - 10, 0.2, fz + 20, 3);
    addCrate(fx - 7.0, 0.22, fz + 1.5, 3);
    addCrate(fx + 7.0, 0.22, fz + 1.5, 3);
    addPickup('gpu', fx, 1.45, fz - 4.0, 'FED RESERVE TENSOR GPU');
  }

  // One WTC Spire
  const wtc = MONUMENTS.find(m => m.id === 'wtc');
  addBox(baseWorld, 'marble', wtc.x, 13, wtc.z, 34, 26, 34, [0.46,0.49,0.52], { collide: true, uvTile: 12 });
  addCylinder(baseWorld, 'porticoGlass', wtc.x, 110, wtc.z, 13, 18, 170, 8, [0.68,0.82,0.92]);
  addCylinder(baseWorld, 'solid', wtc.x, 222, wtc.z, 0.4, 2.0, 56, 8, [0.84,0.87,0.90]);
  addEllipsoid(baseWorld, 'solid', wtc.x, 250.6, wtc.z, 1.35, 1.35, 1.35, 0, [1.0,0.18,0.14], 1.0, 8, 5);
  addCrate(wtc.x + 22, 0, wtc.z + 18, 3);

  // --- ENTERABLE FULTON TRANSIT HUB OCULUS CONCOURSE (Interior Design Part 4!) ---
  const ful = MONUMENTS.find(m => m.id === 'fulton');
  {
    const ux = ful.x, uz = ful.z;
    const alu = [0.82, 0.86, 0.90], darkSteel = [0.16, 0.20, 0.25], cyanLed = [0.00, 0.95, 1.00], oak = [0.64, 0.46, 0.28];

    // Bright Terrazzo Concourse Floor + Concentric Oculus Compass Medallion + B1 Tunnel Wayfinding Strip
    addBox(baseWorld, 'floorTile', ux, 0.1, uz, 26, 0.25, 24, [0.86, 0.89, 0.92], { uvTile: 5 });
    addCylinder(baseWorld, 'solid', ux, 0.24, uz, 4.8, 4.8, 0.04, 20, [0.22, 0.26, 0.32]);
    addCylinder(baseWorld, 'solid', ux, 0.25, uz, 4.2, 4.2, 0.04, 20, [0.88, 0.90, 0.93]);
    addCylinder(baseWorld, 'solid', ux, 0.26, uz, 1.6, 1.6, 0.04, 16, cyanLed, 0.65);
    // Illuminated cyan floor wayfinding guide linking Oculus Center -> South Portal -> B1 North Subway Stairs!
    addBox(baseWorld, 'solid', ux, 0.25, uz + 7.2, 0.32, 0.04, 10.5, cyanLed, { emissive: 0.85 });
    addBox(baseWorld, 'solid', ux + 5.0, 0.25, uz + 13.8, 10.5, 0.04, 0.32, cyanLed, { emissive: 0.85 });
    floorZones.push({ minX: ux - 13.0, maxX: ux + 13.0, minZ: uz - 12.0, maxZ: uz + 12.5, y0: 0.22, y1: 0.22, axis: null });

    // Sunlit Perimeter Glass Curtain Walls + Brushed Aluminum Structural Columns
    addBox(baseWorld, 'porticoGlass', ux - 12.6, 7, uz, 0.8, 14, 24, [0.80, 0.90, 0.96], { collide: true, uvTile: 10 });
    addBox(baseWorld, 'porticoGlass', ux + 12.6, 7, uz, 0.8, 14, 24, [0.80, 0.90, 0.96], { collide: true, uvTile: 10 });
    addBox(baseWorld, 'porticoGlass', ux, 7, uz - 11.6, 26, 14, 0.8, [0.80, 0.90, 0.96], { collide: true, uvTile: 10 });
    // Wide Open South Concourse Portal facing B1 North Subway Exit Stairs (X: -25..-15)
    addBox(baseWorld, 'porticoGlass', ux - 9.0, 7, uz + 11.6, 8.0, 14, 0.8, [0.80, 0.90, 0.96], { collide: true, uvTile: 10 });
    addBox(baseWorld, 'porticoGlass', ux + 9.0, 7, uz + 11.6, 8.0, 14, 0.8, [0.80, 0.90, 0.96], { collide: true, uvTile: 10 });
    addBox(baseWorld, 'porticoGlass', ux, 10.5, uz + 11.6, 10.5, 7, 0.8, [0.80, 0.90, 0.96]);
    for (const [cx, cz] of [[-12.2,-11.2],[12.2,-11.2],[-12.2,11.2],[12.2,11.2],[-12.2,0],[12.2,0],[-5.0,11.2],[5.0,11.2]]) {
      addCylinder(baseWorld, 'solid', ux + cx, 7.0, uz + cz, 0.34, 0.34, 14.0, 8, alu);
    }

    // Ribbed Sunlit Glass-and-Steel Oculus Skylight Dome (12 Radial Architectural Ribs + Glowing Sky Reflector-Net Ring!)
    addHippedRoof(exteriorShell, 'porticoGlass', ux, 14.0, uz, 26, 24, 7.5, 8.5, 8.5, [0.86, 0.96, 1.0]);
    for (let ri = 0; ri < 12; ri++) {
      const ang = (ri / 12) * Math.PI * 2;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let seg = 0; seg < 4; seg++) {
        const u0 = seg / 4, u1 = (seg + 1) / 4;
        const r0 = 12.0 - u0 * 7.4, y0 = 14.0 + u0 * 6.8;
        const r1 = 12.0 - u1 * 7.4, y1 = 14.0 + u1 * 6.8;
        const mx = ux + ca * ((r0 + r1) * 0.5), my = (y0 + y1) * 0.5, mz = uz + sa * ((r0 + r1) * 0.5);
        addBox(exteriorShell, 'solid', mx, my, mz, 0.34, 0.42, 2.35, alu, { rotY: -ang + Math.PI / 2 });
      }
    }
    // Concentric Oculus Tension Rings & Glowing Sunlit Sky Reflector-Net Aperture
    for (let ri = 0; ri < 16; ri++) {
      const ang = (ri / 16) * Math.PI * 2;
      addBox(exteriorShell, 'solid', ux + Math.cos(ang) * 4.5, 20.6, uz + Math.sin(ang) * 4.5, 0.35, 0.45, 1.95, [0.95, 0.99, 1.0], { rotY: -ang, emissive: 0.95 });
      addBox(exteriorShell, 'solid', ux + Math.cos(ang) * 8.4, 17.2, uz + Math.sin(ang) * 8.4, 0.24, 0.26, 3.45, alu, { rotY: -ang });
    }
    addCylinder(exteriorShell, 'solid', ux, 20.8, uz, 4.3, 4.3, 0.14, 16, [0.92, 0.98, 1.0], 0.95); // Sunlit oculus sky aperture

    // Hanging Illuminated MTA Departure Boards (Double-sided concourse boards + B1 Tunnel Directional Sign!)
    for (const bz of [uz + 5.6, uz - 5.4]) {
      addCylinder(exteriorShell, 'solid', ux - 4.4, 9.8, bz, 0.06, 0.06, 8.4, 6, alu);
      addCylinder(exteriorShell, 'solid', ux + 4.4, 9.8, bz, 0.06, 0.06, 8.4, 6, alu);
      addBox(baseWorld, 'solid', ux, 5.45, bz, 10.6, 2.45, 0.32, darkSteel);
      addBox(baseWorld, 'fultonBoard', ux, 5.45, bz + 0.19, 10.2, 2.20, 0.06, [1, 1, 1], { uvStretch: true, emissive: 0.95 });
      addBox(baseWorld, 'fultonBoard', ux, 5.45, bz - 0.19, 10.2, 2.20, 0.06, [1, 1, 1], { uvStretch: true, emissive: 0.95 });
    }
    // Direct B1 North Subway Tunnel Signage over South Exit Portal
    addBox(baseWorld, 'mtaClock', ux + 7.2, 4.2, uz + 11.0, 5.4, 1.25, 0.18, [1, 1, 1], { uvStretch: true, emissive: 0.95 });

    // Walkable North Viewing Mezzanine Balcony + Twin Glass-Balustrade Escalators!
    addBox(baseWorld, 'floorTile', ux, 3.85, uz - 9.4, 24.4, 0.35, 3.8, [0.84, 0.88, 0.92], { uvTile: 4, bottomFace: true });
    floorZones.push({ minX: ux - 12.2, maxX: ux + 12.2, minZ: uz - 11.3, maxZ: uz - 7.4, y0: 4.02, y1: 4.02, axis: null });
    // Glass Mezzanine Railings overlooking Oculus floor
    addBox(baseWorld, 'porticoGlass', ux, 4.65, uz - 7.55, 11.2, 1.15, 0.10, [0.75, 0.90, 0.98], { uvStretch: true });
    addBox(baseWorld, 'solid', ux, 5.25, uz - 7.55, 11.4, 0.10, 0.14, alu);
    // West & East Escalator Banks ascending from Concourse (Z=uz-1.8) -> Mezzanine (Z=uz-7.5)
    for (const ex of [ux - 7.4, ux + 7.4]) {
      addStairs(baseWorld, 'solid', ex - 1.35, ex + 1.35, uz - 1.8, uz - 7.5, 0.22, 4.02, 14, [0.46, 0.50, 0.55]);
      // Sleek Escalator Glass & Black-Rubber Handrail Balustrades
      for (const side of [-1.45, 1.45]) {
        for (let s = 0; s < 6; s++) {
          const t0 = s / 6, sz = (uz - 2.2) - t0 * 5.0, sy = 1.05 + t0 * 3.6;
          addBox(baseWorld, 'solid', ex + side, sy, sz, 0.14, 0.85, 0.95, darkSteel);
          addBox(baseWorld, 'solid', ex + side, sy + 0.46, sz, 0.16, 0.10, 0.98, [0.08, 0.09, 0.10]); // Rubber handrail
        }
        addBox(baseWorld, 'solid', ex + side, 0.42, uz - 1.8, 0.18, 0.35, 0.35, cyanLed, { emissive: 0.9 });
      }
    }

    // Retail Concourse Kiosk 1 (West: Sculpted Modern Espresso & Newsstand Kiosk X=-29.2, Z=-181.5)
    {
      const kx = ux - 9.2, kz = uz + 0.5;
      addBox(baseWorld, 'solid', kx, 0.234, kz, 3.65, 0.02, 6.85, [0.08, 0.10, 0.12]); // Contact shadow
      addBox(baseWorld, 'solid', kx, 0.32,  kz, 3.04, 0.18, 6.22, darkSteel);          // Recessed kickplate
      addBox(baseWorld, 'solid', kx, 0.90,  kz, 3.20, 1.02, 6.40, [0.92, 0.93, 0.95], { collide: true });
      for (let sz = kz - 2.8; sz <= kz + 2.8; sz += 0.56) {
        addBox(baseWorld, 'solid', kx + 1.61, 0.90, sz, 0.04, 0.96, 0.08, oak);        // Fluted architectural oak slats
      }
      addBox(baseWorld, 'woodPanel', kx, 1.48, kz, 3.44, 0.12, 6.64, [0.88, 0.78, 0.66]);
      addBox(baseWorld, 'solid', kx - 1.42, 2.25, kz, 0.34, 2.80, 6.20, darkSteel);    // Back service wall
      addBox(baseWorld, 'cafeSign', kx - 1.20, 3.05, kz, 0.10, 1.02, 4.80, [1, 1, 1], { uvStretch: true, emissive: 0.84 });
      addBox(baseWorld, 'solid', kx + 1.56, 0.38, kz, 0.06, 0.05, 6.00, cyanLed, { emissive: 0.72 });
      // Sculpted Dual-Group Espresso Machine + Glass Pastry Case + Stepped Newsstand Magazine Rack!
      addBox(baseWorld, 'solid', kx + 0.52, 1.76, kz - 1.25, 0.56, 0.44, 1.12, [0.78, 0.82, 0.86]); // Chrome espresso body
      addCylinder(baseWorld, 'solid', kx + 0.52, 2.02, kz - 1.25, 0.18, 0.22, 0.16, 8, [0.84, 0.66, 0.26]); // Brass boiler dome
      addBox(baseWorld, 'porticoGlass', kx + 0.66, 1.76, kz + 0.68, 0.62, 0.46, 1.38, [0.74, 0.90, 0.96]); // Pastry case
      for (const pz of [0.28, 0.68, 1.08]) addEllipsoid(baseWorld, 'solid', kx + 0.66, 1.66, kz + pz, 0.12, 0.07, 0.14, 0, [0.78, 0.52, 0.24], 0, 6, 4);
      // Stepped Newsstand Magazine Rack on South Counter End
      for (let ti = 0; ti < 3; ti++) {
        addBox(baseWorld, 'solid', kx + 0.42 - ti * 0.24, 1.64 + ti * 0.14, kz + 2.25, 0.18, 0.22, 1.15, ti % 2 === 0 ? [0.86, 0.22, 0.18] : [0.16, 0.46, 0.78]);
      }
    }

    // Retail Concourse Kiosk 2 (East: MTA Commuter Info Desk, Route Map & Sculpted OMNY Vending Machines X=-10.8, Z=-181.5)
    {
      const kx = ux + 9.2, kz = uz + 0.5;
      addBox(baseWorld, 'solid', kx, 0.234, kz, 3.65, 0.02, 6.85, [0.08, 0.10, 0.12]);
      addBox(baseWorld, 'solid', kx, 0.88,  kz, 3.20, 1.14, 6.40, darkSteel, { collide: true });
      addBox(baseWorld, 'solid', kx, 1.48,  kz, 3.44, 0.12, 6.64, alu);
      addBox(baseWorld, 'porticoGlass', kx - 1.56, 2.02, kz, 0.06, 0.96, 5.8, [0.74, 0.90, 0.96]); // Glass info partition
      for (const pz of [-2.85, 0, 2.85]) addCylinder(baseWorld, 'solid', kx - 1.56, 2.02, kz + pz, 0.035, 0.035, 1.02, 6, alu);
      addBox(baseWorld, 'mtaMap', kx + 1.35, 2.65, kz, 0.14, 2.1, 2.1, [1, 1, 1], { uvStretch: true, emissive: 0.88 });
      addBox(baseWorld, 'qiScreen', kx + 1.35, 2.55, kz - 2.1, 0.12, 1.4, 1.4, [1, 1, 1], { uvStretch: true, emissive: 0.85 });
      // Dual Commuter Info Monitors on Stands
      for (const mz of [-0.9, 1.1]) {
        addCylinder(baseWorld, 'solid', kx - 0.3, 1.66, kz + mz, 0.03, 0.04, 0.26, 6, alu);
        addBox(baseWorld, 'solid', kx - 0.35, 1.88, kz + mz, 0.06, 0.44, 0.68, darkSteel);
        addBox(baseWorld, 'qiScreen', kx - 0.39, 1.88, kz + mz, 0.02, 0.38, 0.60, [1, 1, 1], { uvStretch: true, emissive: 0.82 });
      }
      // Sculpted MTA OMNY Ticket Vending Kiosks (Beveled Hood, Touchscreen, Tap Pad & Coin/Card Slot!)
      for (const vz of [uz + 4.8, uz + 6.4]) {
        addBox(baseWorld, 'solid', ux + 10.8, 0.234, vz, 1.12, 0.02, 1.32, [0.08, 0.10, 0.12]);
        addBox(baseWorld, 'solid', ux + 10.8, 1.24,  vz, 0.88, 2.04, 1.12, [0.10, 0.26, 0.54], { collide: true });
        addBox(baseWorld, 'solid', ux + 10.74, 2.28, vz, 1.02, 0.10, 1.18, alu); // Rain/glare hood
        addBox(baseWorld, 'solid', ux + 10.34, 1.56, vz, 0.06, 0.68, 0.66, [0.08, 0.11, 0.15]); // Screen bezel
        addBox(baseWorld, 'solid', ux + 10.30, 1.56, vz, 0.03, 0.58, 0.58, [0.18, 0.78, 0.96], { emissive: 0.88 }); // OMNY touchscreen
        addBox(baseWorld, 'solid', ux + 10.33, 1.06, vz - 0.24, 0.05, 0.18, 0.22, [0.12, 0.88, 0.44], { emissive: 0.82 }); // Contactless tap pad
        addBox(baseWorld, 'solid', ux + 10.33, 0.74, vz, 0.06, 0.22, 0.52, [0.68, 0.72, 0.78]); // Receipt/MetroCard tray
      }
    }

    // Modern Slatted Oak & Brushed-Steel Concourse Benches + Sculpted Ficus Urn Planters (Zero Green Cubes!)
    for (const [bx, bz] of [[ux - 4.8, uz + 6.5], [ux + 4.8, uz + 6.5]]) {
      addBox(baseWorld, 'solid', bx, 0.234, bz, 3.45, 0.02, 1.08, [0.08, 0.10, 0.12]); // Shadow pad
      for (const lz of [-0.26, 0.0, 0.26]) addBox(baseWorld, 'solid', bx, 0.56, bz + lz, 3.24, 0.07, 0.20, oak); // Slatted oak seat
      for (const lx of [-1.25, 0.0, 1.25]) {
        addBox(baseWorld, 'solid', bx + lx, 0.38, bz, 0.12, 0.32, 0.76, darkSteel);
        addBox(baseWorld, 'solid', bx + lx, 0.64, bz, 0.06, 0.16, 0.80, alu); // Armrest divider loops
      }
    }
    for (const [px, pz] of [[ux - 10.0, uz + 9.4], [ux + 10.0, uz + 9.4]]) {
      addPottedPlant(baseWorld, px, 0.22, pz, { scale: 1.32, pot: 'aluminum', style: 'fiddle', seed: px * 5 });
    }

    addPickup('fuse', ux + 3.5, 0.95, uz + 1.2, 'ELECTRIC FUSE (FULTON CONCOURSE)');
    addCrate(ux - 3.5, 0.22, uz - 1.5, 2);
  }

  // Trinity Church Outpost (Safe Zone + Outdoor Recycler + Grounded Auto-Turret Beacon Post!)
  const tri = MONUMENTS.find(m => m.id === 'trinity');
  addBox(baseWorld, 'marble', tri.x, 10, tri.z, 26, 20, 18, [0.38,0.34,0.32], { collide: true, uvTile: 10 });
  addCylinder(baseWorld, 'marble', tri.x + 10, 36, tri.z, 0.6, 6.2, 46, 8, [0.36,0.32,0.30]);
  addRecyclerModel(-96.0, 0.0, 24.0); // Safe Zone Recycler right beside Trinity Subway Exit!
  addCylinder(baseWorld, 'solid', -99.0, 1.2, 19.0, 0.55, 0.85, 2.4, 8, [0.22, 0.30, 0.26]); // Safe-Zone Turret Tripod!
  addCylinder(baseWorld, 'solid', -99.0, 2.75, 19.0, 0.14, 0.18, 0.85, 8, [0.20, 0.24, 0.26]);
  addEllipsoid(baseWorld, 'solid', -99.0, 3.32, 19.0, 0.32, 0.32, 0.32, 0, [0.18, 0.96, 0.46], 0.95, 8, 5); // Grounded Safe-Zone Emerald Beacon!

  // Sculpted 20-ft Corrugated ISO Intermodal Shipping Container helper (grounded shadow, corner posts, ribs & cargo door rods!)
  const addISOContainer = (group, cx, floorY, cz, rotY, col) => {
    const ca = Math.cos(rotY), sa = Math.sin(rotY);
    const wp = (lx, lz) => [cx + lx * ca + lz * sa, cz - lx * sa + lz * ca];
    const darkIron = [0.16, 0.18, 0.20], galv = [0.68, 0.72, 0.76];
    const ribCol = [col[0] * 0.80, col[1] * 0.80, col[2] * 0.80];
    // Contact shadow pad + base/roof structural steel rails + main corrugated shell
    addBox(group, 'solid', cx, floorY + 0.015, cz, 2.82, 0.03, 6.45, [0.06, 0.07, 0.09], { rotY });
    addBox(group, 'solid', cx, floorY + 1.32,  cz, 2.52, 2.56, 6.12, col, { rotY, collide: true });
    addBox(group, 'solid', cx, floorY + 2.63,  cz, 2.62, 0.12, 6.24, darkIron, { rotY });
    addBox(group, 'solid', cx, floorY + 0.09,  cz, 2.62, 0.16, 6.24, darkIron, { rotY });
    // 4 Corner steel casting posts
    for (const sx of [-1.25, 1.25]) for (const sz of [-3.04, 3.04]) {
      const [px, pz] = wp(sx, sz);
      addBox(group, 'solid', px, floorY + 1.34, pz, 0.14, 2.64, 0.14, darkIron, { rotY });
    }
    // Vertical corrugated sidewall steel ribs + contrast maritime ID stencil plate
    for (let rz = -2.65; rz <= 2.65; rz += 0.53) {
      for (const side of [-1.28, 1.28]) {
        const [rx, rzw] = wp(side, rz);
        addBox(group, 'solid', rx, floorY + 1.34, rzw, 0.07, 2.34, 0.16, ribCol, { rotY });
      }
    }
    for (const side of [-1.31, 1.31]) {
      const [sx, sz] = wp(side, -1.65);
      addBox(group, 'solid', sx, floorY + 2.10, sz, 0.03, 0.28, 1.35, [0.88, 0.86, 0.80], { rotY });
    }
    // Double end cargo doors: center rubber seam + 4 galvanized locking cam rods (both ends!)
    for (const endZ of [-3.09, 3.09]) {
      const [mx, mz] = wp(0, endZ);
      addBox(group, 'solid', mx, floorY + 1.34, mz, 0.06, 2.38, 0.04, [0.08, 0.09, 0.10], { rotY });
      for (const dx of [-0.68, -0.32, 0.32, 0.68]) {
        const [bx, bz] = wp(dx, endZ + (endZ > 0 ? 0.03 : -0.03));
        addCylinder(group, 'solid', bx, floorY + 1.34, bz, 0.028, 0.028, 2.32, 5, galv);
      }
    }
  };

  // Zuccotti Bandit Camp (Sculpted 20-ft Corrugated ISO Shipping Containers + Stone-Ring Campfire!)
  const zuc = MONUMENTS.find(m => m.id === 'zuccotti');
  addISOContainer(rustProps, zuc.x - 7.5, 0.24, zuc.z - 5.5, 0.18, [0.46, 0.26, 0.18]);
  addISOContainer(rustProps, zuc.x + 7.0, 0.24, zuc.z + 6.5, -0.24, [0.24, 0.34, 0.26]);
  // Sculpted stone-ring Rust campfire (cobblestone ring + crossed charred logs + glowing ember core)
  for (let ri = 0; ri < 8; ri++) {
    const a = (ri / 8) * Math.PI * 2;
    addEllipsoid(rustProps, 'solid', zuc.x + Math.cos(a) * 0.72, 0.36, zuc.z + Math.sin(a) * 0.72, 0.24, 0.16, 0.22, a, [0.36, 0.35, 0.33], 0, 7, 4);
  }
  addLimbSegment(rustProps, 'solid', [zuc.x - 0.55, 0.34, zuc.z - 0.30], [zuc.x + 0.52, 0.42, zuc.z + 0.34], 0.075, 0.065, 6, [0.20, 0.14, 0.10]);
  addLimbSegment(rustProps, 'solid', [zuc.x - 0.40, 0.42, zuc.z + 0.44], [zuc.x + 0.46, 0.34, zuc.z - 0.38], 0.075, 0.065, 6, [0.18, 0.12, 0.09]);
  addEllipsoid(rustProps, 'solid', zuc.x, 0.38, zuc.z, 0.42, 0.12, 0.42, 0, [0.95, 0.32, 0.08], 0.92, 8, 4);
  addEllipsoid(rustProps, 'solid', zuc.x, 0.74, zuc.z, 0.24, 0.36, 0.24, 0, [1.0, 0.62, 0.14], 1.0, 7, 5);
  addEllipsoid(rustProps, 'solid', zuc.x + 0.10, 0.62, zuc.z - 0.08, 0.16, 0.26, 0.16, 0, [1.0, 0.84, 0.28], 1.0, 6, 4);

  // Sculpted Arturo Di Modica Wall Street Charging Bull & Authentic Bowling Green Cobblestone Island!
  // Smooth continuous lofted bronze mesh matching real coiled stance (wide braced left leg, dropped turned bovine head,
  // squared snorting muzzle, sweeping upward bull horns, arcing whip tail & burnished golden-bronze lucky rear detail!)
  const bull = MONUMENTS.find(m => m.id === 'bull');
  {
    const bx = bull.x, bz = bull.z, fy = 0.24;
    // Rich Patinated Wall Street Bronze Palette (deep cast bronze -> warm rubbed bronze -> burnished golden highlights)
    const brDeep  = [0.16, 0.12, 0.08];
    const brCast  = [0.25, 0.19, 0.12];
    const brRub   = [0.35, 0.26, 0.15];
    const brGold  = [0.54, 0.41, 0.18]; // Authentic rubbed golden-bronze patina on nose, horns & lucky rear!

    // --- A. AUTHENTIC BOWLING GREEN STREET-LEVEL COBBLESTONE TRAFFIC ISLAND (Curb, Granite Security Boulders, Black Bollards & Twin Flagpoles!) ---
    addCylinder(baseWorld, 'solid', bx, 0.10, bz + 0.4, 5.85, 6.10, 0.20, 24, [0.52, 0.50, 0.48]); // Weathered granite curb ring
    addCylinder(baseWorld, 'solid', bx, 0.22, bz + 0.4, 5.55, 5.58, 0.05, 24, [0.40, 0.39, 0.38]); // Clean matte Belgian-block cobble island (zero radial UV stripes!)
    floorZones.push({ minX: bx - 5.8, maxX: bx + 5.8, minZ: bz - 5.6, maxZ: bz + 6.4, y0: fy, y1: fy, axis: null });
    // Rough-Hewn Weathered Granite Security Boulders lining the Bowling Green island edge (matching real NYC streetscape!)
    for (const [ox, oz, w, h, d, ry] of [
      [-4.9, -2.8, 1.55, 0.68, 0.92, 0.42], [ 4.8, -2.9, 1.48, 0.66, 0.88, -0.38],
      [-5.4,  0.4, 1.42, 0.64, 0.86, 0.12], [ 5.4,  0.6, 1.50, 0.68, 0.90, -0.15],
      [-4.6,  3.8, 1.62, 0.70, 0.94, -0.46],[ 4.6,  3.7, 1.56, 0.66, 0.92, 0.48],
      [ 0.0, -5.5, 1.75, 0.66, 0.88, 0.04]
    ]) {
      addBox(baseWorld, 'marble', bx + ox, fy + h * 0.46, bz + oz, w, h, d, [0.56, 0.54, 0.51], { rotY: ry, collide: true });
      addBox(baseWorld, 'marble', bx + ox, fy + h * 0.90, bz + oz, w * 0.88, h * 0.14, d * 0.84, [0.64, 0.62, 0.58], { rotY: ry });
    }
    // Matte-Black Steel Protective Bollards flanking the bull's front & sides (just like photo!)
    for (const [ox, oz] of [[-2.6, -4.1], [2.7, -4.0], [-3.8, -1.2], [3.9, -1.0], [-3.4, 3.2], [3.5, 3.1]]) {
      addCylinder(baseWorld, 'solid', bx + ox, fy + 0.46, bz + oz, 0.10, 0.11, 0.92, 8, [0.10, 0.11, 0.13]);
      addEllipsoid(baseWorld, 'solid', bx + ox, fy + 0.93, bz + oz, 0.10, 0.06, 0.10, 0, [0.14, 0.15, 0.18], 0, 8, 4);
    }
    // Step 93 (Nano Banana 3 Noir): Iconic Arched NYC Bishop's-Crook Cast-Iron Streetlamp beside the Charging Bull!
    {
      const lx = bx + 3.0, lz = bz - 4.4;
      const castIron = [0.12, 0.14, 0.16];
      addCylinder(baseWorld, 'solid', lx, fy + 0.45, lz, 0.18, 0.26, 0.90, 8, castIron);
      addCylinder(baseWorld, 'solid', lx, fy + 3.15, lz, 0.075, 0.12, 4.60, 8, castIron);
      const crook = [
        [lx, fy + 5.42, lz], [lx - 0.18, fy + 5.95, lz + 0.18], [lx - 0.58, fy + 6.26, lz + 0.55],
        [lx - 1.05, fy + 6.22, lz + 0.95], [lx - 1.28, fy + 5.92, lz + 1.16]
      ];
      for (let ci = 0; ci < crook.length - 1; ci++) {
        addLimbSegment(baseWorld, 'solid', crook[ci], crook[ci + 1], 0.055, 0.048, 6, castIron);
      }
      const lt = crook[crook.length - 1];
      addCylinder(baseWorld, 'solid', lt[0], lt[1] - 0.14, lt[2], 0.20, 0.08, 0.16, 8, castIron);
      addEllipsoid(baseWorld, 'solid', lt[0], lt[1] - 0.36, lt[2], 0.16, 0.22, 0.16, 0, [1.0, 0.90, 0.62], 1.0, 8, 5);
    }
    // Twin Tall Silver Bowling Green Flagpoles rising behind the bull (South side Z = bz + 4.8)
    for (const [fx, useUS] of [[bx - 1.7, true], [bx + 1.9, false]]) {
      addCylinder(baseWorld, 'marble', fx, fy + 0.35, bz + 4.9, 0.28, 0.36, 0.70, 8, [0.68, 0.66, 0.62]);
      addCylinder(baseWorld, 'solid',  fx, fy + 6.80, bz + 4.9, 0.055, 0.11, 13.0, 8, [0.74, 0.77, 0.80]);
      addEllipsoid(baseWorld, 'solid', fx, fy + 13.38, bz + 4.9, 0.14, 0.14, 0.14, 0, brGold, 0, 7, 4);
      addBox(baseWorld, useUS ? 'usFlag' : 'solid', fx + 0.78, fy + 12.1, bz + 4.9, 1.65, 0.96, 0.05, useUS ? [1,1,1] : [0.84, 0.86, 0.90], { rotY: 0.18, uvStretch: useUS });
    }
    // Step 103 (Nano Banana 5 Noir): Sculpted NYC USPS Navy-Blue Corner Mailboxes on clear Lower Manhattan sidewalks!
    {
      const uspsBlue = [0.10, 0.20, 0.38], uspsDark = [0.06, 0.12, 0.24], uspsWhite = [0.88, 0.90, 0.94];
      const addUSPSMailbox = (mx, mz, rotY) => {
        const ca = Math.cos(rotY), sa = Math.sin(rotY);
        const wp = (lx, lz) => [mx + lx * ca + lz * sa, mz - lx * sa + lz * ca];
        addBox(baseWorld, 'solid', mx, fy + 0.012, mz, 0.68, 0.024, 0.64, [0.05, 0.06, 0.08], { rotY }); // Grounded contact shadow
        for (const lx of [-0.24, 0.24]) for (const lz of [-0.22, 0.22]) {
          const [px, pz] = wp(lx, lz);
          addBox(baseWorld, 'solid', px, fy + 0.16, pz, 0.06, 0.32, 0.06, uspsDark, { rotY }); // 4 grounded steel legs
        }
        addBox(baseWorld, 'solid', mx, fy + 0.68, mz, 0.56, 0.76, 0.52, uspsBlue, { rotY, collide: true }); // Main navy steel cabinet
        addBox(baseWorld, 'solid', mx, fy + 0.74, mz, 0.58, 0.08, 0.54, uspsWhite, { rotY }); // Iconic USPS white waist stripe
        addEllipsoid(baseWorld, 'solid', mx, fy + 1.07, mz, 0.29, 0.16, 0.27, rotY, uspsBlue, 0, 10, 5); // Arched rain-hood dome
        const [hx, hz] = wp(0, 0.28);
        addBox(baseWorld, 'solid', hx, fy + 0.94, hz, 0.42, 0.14, 0.08, uspsDark, { rotY }); // Pull-down mail chute hood
        const [chx, chz] = wp(0, 0.32);
        addBox(baseWorld, 'solid', chx, fy + 0.92, chz, 0.24, 0.03, 0.03, [0.78, 0.82, 0.86], { rotY }); // Chrome chute handle
      };
      addUSPSMailbox(-17.8, 46.8,  Math.PI * 0.5); // Café Bellini / Broad St West sidewalk corner
      addUSPSMailbox(-37.8, 132.2, -0.55);         // Bowling Green sidewalk edge overlooking Charging Bull
      addUSPSMailbox( 20.2, 40.5, -Math.PI * 0.5); // Wall & Broad SE sidewalk near QuantHQ
      addUSPSMailbox(-18.2, 18.2,  Math.PI * 0.5); // Broad St West sidewalk near NYSE portico
    }

    // --- B. CONTINUOUS SMOOTH-LOFTED ANATOMICAL BRONZE BULL BODY -> COILED NECK -> DROPPED BOVINE HEAD ---
    // Coordinate reminder when standing North (Z=130) looking South (+Z): +X = Viewer's LEFT, -X = Viewer's RIGHT!
    // Every cross-section ring has M=20 sculpted anatomical points (theta=0 is TOP spine, +pi/2 is +X left, pi is BOTTOM belly/jaw).
    const M = 20;
    const makeRing = (cx, cy, cz, rx, ryTop, ryBot, yaw, pitch, shape, col) => {
      const pts = [];
      const cyw = Math.cos(yaw), syw = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      for (let i = 0; i < M; i++) {
        const th = (i / M) * Math.PI * 2;
        const s = Math.sin(th), c = Math.cos(th); // s = lateral (+X left), c = vertical (+Y up)
        let lx = s * rx;
        let ly = c >= 0 ? c * ryTop : c * ryBot;
        if (shape === 'rump') {
          // Muscular divided gluteal cleft at top + fuller upper haunches
          if (c > 0.3) ly -= Math.pow(c, 3) * 0.06;
          lx *= (1.0 + 0.10 * Math.max(0, c));
        } else if (shape === 'withers') {
          // Tall narrow arched fighting-bull shoulder hump on top + deep keel-like hanging brisket underneath!
          if (c > 0) { ly *= (1.0 + 0.16 * c * c); lx *= (1.0 - 0.18 * Math.pow(c, 2)); }
          else { lx *= (1.0 - 0.28 * Math.pow(-c, 1.6)); ly *= (1.0 + 0.12 * (-c)); }
        } else if (shape === 'neck') {
          // Thick muscular bull crest on top + hanging wrinkled vertical dewlap fold on bottom
          if (c < -0.2) { lx *= (1.0 - 0.42 * (-c)); ly *= (1.0 + 0.22 * (-c)); }
        } else if (shape === 'forehead') {
          // BROAD HEAVY BULL CRANIUM (wide flat-crowned forehead + deep muscular cheeks & jaw — zero thin duckbill!)
          if (c > 0.55) ly = ryTop * (0.88 + 0.08 * Math.cos(s * 2.0));
          if (c > 0.05 && c < 0.55) lx *= 1.08;                        // Subtle integrated supraorbital brow ridge
          if (c < -0.10) { lx *= 0.86; ly *= 1.06; }                   // Deep heavy bovine jaw & cheeks
        } else if (shape === 'nasal') {
          // Deep, tall, muscular bovine face tapering cleanly toward the nose (thick vertical profile!)
          if (c > 0.5) ly = ryTop * 0.92;
          if (c < -0.15) lx *= 0.84;
        } else if (shape === 'muzzle') {
          // THICK, FULL, ROUNDED-SQUARE BOVINE MUZZLE & HEAVY JAW (nearly as tall as wide — zero flat duckbill!)
          const sq = 1.0 + 0.08 * Math.pow(Math.sin(2 * th), 2);
          lx *= sq;
          ly *= sq;
          if (c < -0.35) lx *= 0.86; // Rounded lower lip & chin
        }
        // Apply local pitch (around X) then yaw (around Y) so cross-sections align cleanly along the coiled S-curve!
        const py = ly * cp, pz = ly * sp;
        const wx = cx + lx * cyw + pz * syw;
        const wy = cy + py;
        const wz = cz - lx * syw + pz * cyw;
        pts.push([wx, wy, wz]);
      }
      return { center: [cx, cy, cz], pts, col };
    };

    // 18-Ring Continuous Sculpted S-Curve Body -> Massive Withers -> Dropped Coiled Neck -> Symmetric Bovine Skull & Full Muzzle!
    // Note: makeRing maps lx=+1 -> (cos(yaw), -sin(yaw)), so curving toward -X as z decreases requires POSITIVE yaw!
    const bodySpecs = [
      // Rump / Pelvis (tailhead -> coiled hindquarters angled slightly viewer-left +X)
      [ 0.28, fy+1.84,  2.14, 0.30, 0.26, 0.24, -0.10,  0.22, 'rump',     brCast],
      [ 0.30, fy+1.86,  1.92, 0.62, 0.56, 0.54, -0.06,  0.14, 'rump',     brCast],
      [ 0.26, fy+1.84,  1.52, 0.80, 0.70, 0.68,  0.12,  0.04, 'rump',     brCast],
      [ 0.18, fy+1.80,  1.06, 0.76, 0.64, 0.62,  0.16, -0.02, 'rump',     brCast],
      // Athletic Tucked Loin / Waist (visible lean fighting-bull flank!)
      [ 0.10, fy+1.78,  0.56, 0.70, 0.62, 0.52,  0.14, -0.04, 'rump',     brCast],
      [ 0.04, fy+1.82,  0.08, 0.82, 0.72, 0.64,  0.10, -0.06, 'withers',  brCast],
      // Deep Flared Ribcage & Towering Humped Withers / Shoulder Crest!
      [ 0.00, fy+1.86, -0.42, 0.94, 0.88, 0.78,  0.10, -0.08, 'withers',  brRub],
      [-0.04, fy+1.82, -0.90, 0.96, 0.94, 0.84,  0.16, -0.14, 'withers',  brRub],
      // Massive Thick Charging Neck curving steeply DOWN & twisting toward Viewer's RIGHT (-X)!
      [-0.12, fy+1.68, -1.34, 0.80, 0.84, 0.74,  0.26, -0.28, 'neck',     brCast],
      [-0.24, fy+1.50, -1.68, 0.66, 0.70, 0.66,  0.34, -0.38, 'neck',     brCast],
      [-0.36, fy+1.34, -1.94, 0.56, 0.56, 0.54,  0.40, -0.44, 'neck',     brRub],
      // Broad, Deep, Heavy Bull Cranium & Cheekbones (100% perpendicular to snout axis — zero skew!)
      [-0.45, fy+1.24, -2.14, 0.52, 0.44, 0.46,  0.43, -0.52, 'forehead', brRub],
      [-0.54, fy+1.12, -2.34, 0.45, 0.39, 0.42,  0.43, -0.54, 'forehead', brRub],
      // Thick Muscular Bovine Nasal Bridge & Deep Jaw!
      [-0.63, fy+0.99, -2.53, 0.36, 0.33, 0.35,  0.43, -0.54, 'nasal',    brRub],
      [-0.71, fy+0.88, -2.70, 0.31, 0.29, 0.29,  0.43, -0.50, 'nasal',    brGold],
      // Full, Rounded-Square Snorting Bovine Muzzle & Heavy Chin (Zero Flat Duckbill!)
      [-0.78, fy+0.80, -2.85, 0.29, 0.26, 0.25,  0.43, -0.44, 'muzzle',   brGold],
      [-0.82, fy+0.76, -2.94, 0.23, 0.21, 0.20,  0.43, -0.38, 'muzzle',   brGold],
      [-0.85, fy+0.74, -3.00, 0.13, 0.12, 0.11,  0.43, -0.32, 'muzzle',   brRub]
    ];
    const bodyRings = bodySpecs.map(s => makeRing(bx + s[0], s[1], bz + s[2], s[3], s[4], s[5], s[6], s[7], s[8], s[9]));
    addLoftedSculpt(baseWorld, 'solid', bodyRings, true, true);

    // Sculpted Fierce Facial Details deeply seated INSIDE the Symmetric Skull & Muzzle (Zero Protruding Eyes!)
    // Exact orthonormal frame aligned with yaw = +0.43: f=(-0.372,-0.478,-0.797), r=(+0.906,0,-0.423), u=(-0.202,+0.878,-0.433)
    const hYaw = 0.43;
    const fX = -0.372, fY = -0.478, fZ = -0.797;
    const rX =  0.906, rY =  0.000, rZ = -0.423;
    const uX = -0.202, uY =  0.878, uZ = -0.433;
    const headPt = (lat, up, fwd) => [
      bx - 0.54 + lat * rX + up * uX + fwd * fX,
      fy + 1.12 + lat * rY + up * uY + fwd * fY,
      bz - 2.34 + lat * rZ + up * uZ + fwd * fZ
    ];
    for (const s of [-1, 1]) {
      // Sculpted dark cast-bronze eye seated half-embedded & flush in the orbital socket on BOTH symmetric sides!
      const eP = headPt(s * 0.415, 0.01, 0.10);
      addEllipsoid(baseWorld, 'solid', eP[0], eP[1], eP[2], 0.052, 0.046, 0.062, hYaw, [0.05, 0.04, 0.03], 0, 7, 5);
      // Integrated cast-bronze brow arch flush directly above each eye
      const bP = headPt(s * 0.395, 0.095, 0.08);
      addEllipsoid(baseWorld, 'solid', bP[0], bP[1], bP[2], 0.068, 0.042, 0.11, hYaw, brRub, 0, 7, 5);
      // Crisp snorting bovine nostrils seated flush on the front-side corners of the rounded-square muzzle
      const nP = headPt(s * 0.14, 0.01, 0.70);
      addEllipsoid(baseWorld, 'solid', nP[0], nP[1], nP[2], 0.048, 0.054, 0.045, hYaw, [0.05, 0.04, 0.03], 0, 7, 5);
      // Sculpted Leaf-Shaped Flared Bovine Ears emerging directly from the side of the poll behind the horns
      const ear0 = headPt(s * 0.38, 0.10, -0.22);
      const ear1 = headPt(s * 0.68, 0.04, -0.28);
      const ear2 = headPt(s * 0.88, 0.00, -0.30);
      addLoftedSculpt(baseWorld, 'solid', [
        makeRing(ear0[0], ear0[1], ear0[2], 0.075, 0.055, 0.055, hYaw, 0, '', brCast),
        makeRing(ear1[0], ear1[1], ear1[2], 0.065, 0.085, 0.045, hYaw, 0, '', brRub),
        makeRing(ear2[0], ear2[1], ear2[2], 0.018, 0.028, 0.018, hYaw, 0, '', brCast)
      ], false, true);
    }
    // Lower snorting mouth cleft & heavy bovine chin tucked cleanly beneath the full muzzle
    const mP = headPt(0, -0.10, 0.68);
    addEllipsoid(baseWorld, 'solid', mP[0], mP[1], mP[2], 0.16, 0.038, 0.10, hYaw, [0.06, 0.045, 0.035], 0, 7, 4);
    const chP = headPt(0, -0.16, 0.56);
    addEllipsoid(baseWorld, 'solid', chP[0], chP[1], chP[2], 0.18, 0.08, 0.15, hYaw, brRub, 0, 8, 5);

    // Helper for smooth tangent-oriented tubular lofting (zero pinching on curved horns & high-arcing whip tail!)
    const addSmoothCurvedTube = (pts, radii, cols) => {
      const rings = [];
      for (let k = 0; k < pts.length; k++) {
        const p = pts[k], pPrev = pts[Math.max(0, k - 1)], pNext = pts[Math.min(pts.length - 1, k + 1)];
        let tx = pNext[0] - pPrev[0], ty = pNext[1] - pPrev[1], tz = pNext[2] - pPrev[2];
        const tl = Math.hypot(tx, ty, tz) || 1;
        tx /= tl; ty /= tl; tz /= tl;
        const refX = Math.abs(ty) > 0.9 ? 1 : 0, refY = Math.abs(ty) > 0.9 ? 0 : 1, refZ = 0;
        let ux = refY * tz - refZ * ty, uy = refZ * tx - refX * tz, uz = refX * ty - refY * tx;
        const ul = Math.hypot(ux, uy, uz) || 1;
        ux /= ul; uy /= ul; uz /= ul;
        const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux;
        const r = radii[k], rPts = [];
        for (let i = 0; i < 12; i++) {
          const th = (i / 12) * Math.PI * 2, cs = Math.cos(th), sn = Math.sin(th);
          rPts.push([p[0] + (cs * ux + sn * vx) * r, p[1] + (cs * uy + sn * vy) * r, p[2] + (cs * uz + sn * vz) * r]);
        }
        rings.push({ center: p, pts: rPts, col: cols[k] });
      }
      addLoftedSculpt(baseWorld, 'solid', rings, false, true);
    };

    // --- C. ICONIC SMOOTH-LOFTED WALL STREET FIGHTING-BULL HORNS (Thick Base -> Wide Flare -> Sharp Upward U-Hook!) ---
    const addBullHorn = (side) => {
      const hPts = [], hRad = [], hCol = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const lat = side * (0.34 + Math.sin(t * Math.PI * 0.68) * 0.72);
        const up  = 0.24 + Math.pow(t, 1.85) * 0.92 - Math.sin(t * Math.PI) * 0.05;
        const fwd = -0.16 + Math.pow(t, 1.15) * 0.72 - Math.pow(t, 3.0) * 0.16;
        hPts.push(headPt(lat, up, fwd));
        hRad.push(0.132 * Math.pow(1 - t * 0.89, 0.85));
        hCol.push(t < 0.35 ? brCast : (t < 0.70 ? brRub : brGold));
      }
      addSmoothCurvedTube(hPts, hRad, hCol);
    };
    addBullHorn(-1);
    addBullHorn(1);

    // --- D. FOUR SEAMLESS LOFTED MUSCULAR LEGS — TUCKED CLEANLY INTO SHOULDERS/HAUNCHES & PLANTED ON COBBLESTONES! ---
    const addSculptedLeg = (knots) => {
      const lRings = [];
      for (let k = 0; k < knots.length; k++) {
        const [lx, ly, lz, rx, rz, col] = knots[k];
        const pts = [];
        for (let i = 0; i < M; i++) {
          const th = (i / M) * Math.PI * 2;
          pts.push([bx + lx + Math.cos(th) * rx, fy + ly, bz + lz + Math.sin(th) * rz]);
        }
        lRings.push({ center: [bx + lx, fy + ly, bz + lz], pts, col });
      }
      addLoftedSculpt(baseWorld, 'solid', lRings, true, true);
    };
    // 1. Front-Right Leg (VIEWER'S LEFT +X): Signature WIDE STRAIGHT DIAGONAL BRACED CHARGING LEG!
    addSculptedLeg([
      [ 0.28, 2.08, -0.74, 0.34, 0.42, brRub],  // Tucked seamlessly inside ribcage/shoulder!
      [ 0.64, 1.72, -0.88, 0.38, 0.44, brRub],  // Bulging muscular deltoid
      [ 0.86, 1.32, -1.04, 0.27, 0.31, brCast], // Forearm
      [ 1.08, 0.88, -1.20, 0.19, 0.21, brRub],  // Sculpted braced knee joint
      [ 1.26, 0.42, -1.34, 0.14, 0.15, brCast], // Cannon & fetlock
      [ 1.34, 0.15, -1.40, 0.23, 0.27, brDeep], // Broad flared cloven bronze hoof crown
      [ 1.36, 0.01, -1.42, 0.26, 0.31, brGold]  // Planted flat on cobblestones!
    ]);
    // 2. Front-Left Leg (VIEWER'S RIGHT -X): Planted forward solidly beneath the dropped charging chin!
    addSculptedLeg([
      [-0.30, 1.94, -0.86, 0.32, 0.40, brCast], // Tucked cleanly inside chest!
      [-0.50, 1.58, -1.00, 0.34, 0.40, brCast], // Left shoulder muscle
      [-0.40, 1.20, -1.18, 0.24, 0.28, brCast], // Forearm
      [-0.28, 0.78, -1.38, 0.17, 0.19, brRub],  // Knee
      [-0.22, 0.38, -1.52, 0.14, 0.15, brCast], // Cannon & fetlock
      [-0.18, 0.14, -1.58, 0.22, 0.26, brDeep], // Flared hoof
      [-0.16, 0.01, -1.60, 0.25, 0.30, brDeep]
    ]);
    // 3. Rear-Right Leg (VIEWER'S LEFT REAR +X): Seamless haunch -> sharp Achilles hock -> planted hoof!
    addSculptedLeg([
      [ 0.36, 1.94,  1.24, 0.34, 0.42, brCast], // Tucked seamlessly inside rump!
      [ 0.62, 1.62,  1.44, 0.38, 0.46, brCast], // Muscular upper thigh/haunch
      [ 0.74, 1.26,  1.66, 0.26, 0.32, brCast], // Gaskin
      [ 0.84, 0.88,  1.84, 0.18, 0.23, brRub],  // Pronounced rear hock point!
      [ 0.86, 0.40,  1.72, 0.14, 0.15, brCast], // Rear cannon bone
      [ 0.88, 0.14,  1.66, 0.21, 0.25, brDeep], // Flared hoof
      [ 0.88, 0.01,  1.64, 0.24, 0.28, brDeep]
    ]);
    // 4. Rear-Left Leg (VIEWER'S RIGHT REAR -X): Seamless flank/thigh -> hock -> planted hoof!
    addSculptedLeg([
      [-0.24, 1.90,  1.12, 0.32, 0.40, brCast], // Tucked seamlessly inside rump!
      [-0.48, 1.58,  1.28, 0.35, 0.42, brCast], // Thigh
      [-0.58, 1.22,  1.46, 0.24, 0.30, brCast], // Gaskin
      [-0.64, 0.86,  1.62, 0.17, 0.22, brRub],  // Rear hock point
      [-0.62, 0.40,  1.48, 0.14, 0.15, brCast], // Cannon bone
      [-0.60, 0.14,  1.42, 0.21, 0.25, brDeep], // Flared hoof
      [-0.60, 0.01,  1.40, 0.24, 0.28, brDeep]
    ]);

    // --- E. AUTHENTIC BURNISHED GOLDEN-BRONZE REAR DETAIL (Subtle rubbed brass patina tucked neatly between hind thighs!) ---
    const brLucky = [0.46, 0.35, 0.16];
    addEllipsoid(baseWorld, 'solid', bx + 0.09, fy + 1.22, bz + 1.52, 0.13, 0.16, 0.15, 0.1, brLucky, 0, 9, 6);
    addEllipsoid(baseWorld, 'solid', bx + 0.25, fy + 1.22, bz + 1.54, 0.13, 0.16, 0.15, 0.1, brLucky, 0, 9, 6);

    // --- F. MASSIVE HIGH-ARCING WHIP-LIKE BRONZE TAIL SWEEPING OVER THE BACK (Tangent-Oriented Smooth Tube!) ---
    const tailPts = [
      [bx + 0.26, fy + 2.12, bz + 2.02],
      [bx + 0.32, fy + 2.46, bz + 2.34],
      [bx + 0.42, fy + 2.86, bz + 2.42],
      [bx + 0.30, fy + 3.16, bz + 2.14],
      [bx + 0.00, fy + 3.24, bz + 1.72],
      [bx - 0.38, fy + 3.18, bz + 1.32],
      [bx - 0.66, fy + 3.10, bz + 1.06],
      [bx - 0.78, fy + 3.04, bz + 0.94]
    ];
    addSmoothCurvedTube(tailPts, [0.105, 0.090, 0.080, 0.070, 0.064, 0.058, 0.082, 0.022],
      [brCast, brCast, brCast, brCast, brRub, brRub, brRub, brGold]);

    colliders.push({ minX: bx - 1.6, maxX: bx + 1.6, minZ: bz - 3.3, maxZ: bz + 2.5, minY: fy, maxY: fy + 3.4 });
  }
  addPickup('fuse',  bull.x + 8, 0.85, bull.z - 2, 'STARTER ELECTRIC FUSE');
  addPickup('green', bull.x + 8, 0.85, bull.z + 3, 'STARTER GREEN KEYCARD');
  addCrate(bull.x + 10, 0, bull.z + 6, 1);

  // Step 64: Upgraded Battery Park Harbor Promenade, Weathered Timber Pier Decking, Copper Ferry Pavilion, Dolphins & Detailed NY Harbor Ferry!
  const bat = MONUMENTS.find(m => m.id === 'battery');
  addBox(baseWorld, 'solid',    bat.x, 0.06, bat.z + 24, 22.8, 0.92, 62.6, [0.28, 0.30, 0.33]); // Reinforced pier substructure
  addBox(baseWorld, 'pierDeck', bat.x, 0.72, bat.z + 24, 22.0, 0.55, 62.0, [0.96, 0.94, 0.90], { uvTile: 4 });
  // Pier Edge Curbs, Heavy Timber Rub-Rails, Rubber Dock Fenders, Twin-Horn Iron Bollards & Warm Pier Deck Lamps!
  for (const px of [bat.x - 10.6, bat.x + 10.6]) {
    const outS = px < bat.x ? -1 : 1;
    addBox(baseWorld, 'solid', px, 1.16, bat.z + 24, 0.85, 0.26, 62.2, [0.82, 0.80, 0.75]);
    addBox(baseWorld, 'solid', px + outS * 0.48, 0.38, bat.z + 24, 0.22, 0.44, 61.5, [0.14, 0.16, 0.18]); // Rubber dock fender strip
    // Boardwalk side timber-and-cable safety railing along the North half of the pier
    addBox(baseWorld, 'solid', px - outS * 0.22, 2.02, bat.z + 10, 0.10, 0.08, 30.0, [0.22, 0.24, 0.27]);
    addBox(baseWorld, 'solid', px - outS * 0.22, 1.62, bat.z + 10, 0.06, 0.05, 30.0, [0.68, 0.72, 0.76]);
    for (let pz = bat.z - 4; pz <= bat.z + 52; pz += 7) {
      addCylinder(baseWorld, 'solid', px + outS * 0.25, -0.75, pz, 0.36, 0.42, 4.0, 8, [0.28, 0.22, 0.16]); // Heavy timber piling
      // Twin-horn cast-iron mooring bollard
      addCylinder(baseWorld, 'solid', px, 1.48, pz, 0.20, 0.25, 0.44, 8, [0.18, 0.20, 0.23]);
      addBox(baseWorld, 'solid', px, 1.66, pz, 0.18, 0.10, 0.56, [0.18, 0.20, 0.23]);
      // Warm cast-iron harbor pier lantern posts every 14m + orange rescue lifebuoy rings!
      if (Math.round(pz - bat.z) % 14 === 3) {
        addCylinder(baseWorld, 'solid', px - outS * 0.35, 2.75, pz, 0.07, 0.12, 3.1, 6, [0.15, 0.17, 0.20]);
        addEllipsoid(baseWorld, 'solid', px - outS * 0.35, 4.42, pz, 0.24, 0.30, 0.24, 0, [1.0, 0.88, 0.56], 0.96, 8, 5);
        addEllipsoid(baseWorld, 'solid', px - outS * 0.16, 1.85, pz + 0.5, 0.08, 0.28, 0.28, 0, [0.95, 0.34, 0.12], 0.25, 7, 4);
      }
    }
  }
  // Historic Green-Copper Battery Park Pier Entrance Arch Pavilion (Z = bat.z - 2)
  {
    const pavZ = bat.z - 2.0;
    for (const px of [bat.x - 8.2, bat.x + 8.2]) {
      addBox(baseWorld, 'marble', px, 2.4, pavZ, 1.1, 4.2, 1.1, [0.78, 0.76, 0.71]);
      addCylinder(baseWorld, 'solid', px, 5.2, pavZ, 0.18, 0.22, 2.2, 8, [0.18, 0.22, 0.24]);
    }
    addBox(baseWorld, 'copper', bat.x, 6.25, pavZ, 18.6, 0.85, 3.2, [0.34, 0.62, 0.54], { uvTile: 6 }); // Verdigris copper roof
    addBox(baseWorld, 'solid',  bat.x, 5.65, pavZ, 17.6, 0.36, 2.6, [0.16, 0.20, 0.24]);
    for (const lx of [bat.x - 5.2, bat.x, bat.x + 5.2]) {
      addEllipsoid(baseWorld, 'solid', lx, 5.28, pavZ, 0.26, 0.22, 0.26, 0, [1.0, 0.88, 0.55], 0.98, 7, 4); // Warm pavilion lanterns
    }
  }
  // Waterfront Promenade Benches along Battery Park Esplanade
  for (const bx of [bat.x - 28, bat.x - 16, bat.x + 16, bat.x + 28]) {
    addBox(baseWorld, 'solid', bx, 0.56, bat.z - 8.5, 2.4, 0.14, 0.65, [0.44, 0.30, 0.18]);
    addBox(baseWorld, 'solid', bx, 0.92, bat.z - 8.85, 2.4, 0.48, 0.10, [0.44, 0.30, 0.18]);
    for (const lx of [-1.0, 1.0]) addBox(baseWorld, 'solid', bx + lx, 0.42, bat.z - 8.5, 0.12, 0.72, 0.62, [0.16, 0.18, 0.20]);
  }
  // Timber Ferry Slip Dolphin Clusters (all 100% in open harbor water!) & Floating Red/Green Harbor Channel Buoys
  for (const [dx, dz] of [[bat.x - 15, bat.z + 58], [bat.x + 15, bat.z + 86], [bat.x + 28, bat.z + 75]]) {
    for (const [ox, oz] of [[0,0],[0.65,0],[-0.65,0],[0,0.65],[0,-0.65]]) {
      addCylinder(baseWorld, 'solid', dx + ox, 0.2, dz + oz, 0.26, 0.30, 5.2, 6, [0.30, 0.23, 0.16]);
    }
    addCylinder(baseWorld, 'solid', dx, 1.9, dz, 0.98, 0.98, 0.22, 8, [0.22, 0.24, 0.26]); // Steel cable wrap
  }
  for (const [bx, bz, col] of [[bat.x - 42, bat.z + 78, [0.12, 0.88, 0.38]], [bat.x + 48, bat.z + 82, [0.96, 0.22, 0.16]]]) {
    addCylinder(baseWorld, 'solid', bx, -1.2, bz, 0.95, 1.15, 1.8, 8, col);
    addCylinder(baseWorld, 'solid', bx, 0.55, bz, 0.18, 0.55, 2.1, 6, col);
    addEllipsoid(baseWorld, 'solid', bx, 1.75, bz, 0.26, 0.26, 0.26, 0, col, 0.95, 7, 4); // Glowing channel buoy beacon
  }
  // Step 112: Seaward Timber Ferry Slip Finger Walkway extending out into deep 3D Gerstner Harbor water (X=-24.4, Z=324..354)
  {
    const slX = bat.x + 10.6; // Aligns seamlessly with East edge of Battery Pier (-24.4)
    addBox(baseWorld, 'solid',    slX, 0.06, bat.z + 67.0, 3.6, 0.92, 30.0, [0.28, 0.30, 0.33]);
    addBox(baseWorld, 'pierDeck', slX, 0.72, bat.z + 67.0, 3.2, 0.55, 29.6, [0.96, 0.94, 0.90], { uvTile: 3 });
    addBox(baseWorld, 'solid', slX + 1.65, 0.38, bat.z + 67.0, 0.22, 0.44, 29.2, [0.14, 0.16, 0.18]); // Rubber fender facing ferry
    floorZones.push({ minX: slX - 1.7, maxX: slX + 1.7, minZ: bat.z + 52.0, maxZ: bat.z + 82.0, y0: 1.0, y1: 1.0, axis: null });
    for (let pz = bat.z + 55; pz <= bat.z + 80; pz += 8) {
      addCylinder(baseWorld, 'solid', slX - 1.3, -0.75, pz, 0.30, 0.36, 4.0, 7, [0.28, 0.22, 0.16]);
      addCylinder(baseWorld, 'solid', slX + 1.3, -0.75, pz, 0.30, 0.36, 4.0, 7, [0.28, 0.22, 0.16]);
      addCylinder(baseWorld, 'solid', slX + 1.15, 1.36, pz, 0.18, 0.22, 0.40, 8, [0.18, 0.20, 0.23]); // Mooring bollard
    }
    for (const lz of [bat.z + 60, bat.z + 76]) {
      addCylinder(baseWorld, 'solid', slX - 1.2, 2.55, lz, 0.06, 0.10, 2.9, 6, [0.15, 0.17, 0.20]);
      addEllipsoid(baseWorld, 'solid', slX - 1.2, 4.10, lz, 0.22, 0.26, 0.22, 0, [1.0, 0.88, 0.56], 0.96, 7, 5);
    }
  }
  // Sculpted Double-Ended NYC Staten Island Ferry (M/V NEW YORK — Floating 100% in Open 3D Gerstner Harbor Water at Z=325..355!)
  {
    const fx = bat.x + 19.5, fz = bat.z + 68.0;
    const fHull   = [0.10, 0.14, 0.21]; // Deep marine navy-charcoal topsides
    const fBoot   = [0.54, 0.16, 0.13]; // Anti-fouling red-oxide waterline stripe
    const fOrange = [0.90, 0.40, 0.09]; // Iconic Barberi Staten Island Ferry Orange
    const fOrangeD= [0.76, 0.32, 0.07]; // Shaded orange molding/bulkheads
    const fWhite  = [0.93, 0.94, 0.95]; // Marine superstructure white
    const fDeck   = [0.24, 0.27, 0.31]; // Non-skid grey marine deck
    const fRubber = [0.09, 0.10, 0.12]; // Heavy wrap-around rubber fender belting
    const fGlass  = [0.10, 0.17, 0.25]; // Tinted marine glass

    // 1. Smooth-Lofted Double-Ended Ship Hull (11 cross-section rings from North bow Z-15 -> South stern Z+15)
    const hullStations = [
      [-15.0, 0.16, 0.30], [-13.2, 0.56, 0.22], [-10.8, 0.86, 0.14], [-7.5, 0.98, 0.05],
      [-3.5,  1.00, 0.00], [ 0.0,  1.00, 0.00], [ 3.5,  1.00, 0.00], [ 7.5, 0.98, 0.05],
      [ 10.8, 0.86, 0.14], [ 13.2, 0.56, 0.22], [ 15.0, 0.16, 0.30]
    ];
    const halfBeam = 4.25;
    const hullRings = hullStations.map(([dz, wf, sheer]) => {
      const w = halfBeam * wf;
      const yKeel = -1.20, yBoot = -0.25, yMid = 0.45 + sheer * 0.5, yDeck = 1.12 + sheer;
      const pts = [
        [fx,          yKeel,        fz + dz], // 0: Keel center
        [fx + w*0.62, yBoot,        fz + dz], // 1: Starboard bilge
        [fx + w*0.96, yMid,         fz + dz], // 2: Starboard flare
        [fx + w,      yDeck,        fz + dz], // 3: Starboard gunwale
        [fx + w*0.92, yDeck + 0.06, fz + dz], // 4: Starboard deck edge
        [fx,          yDeck + 0.08, fz + dz], // 5: Centerline deck camber
        [fx - w*0.92, yDeck + 0.06, fz + dz], // 6: Port deck edge
        [fx - w,      yDeck,        fz + dz], // 7: Port gunwale
        [fx - w*0.96, yMid,         fz + dz], // 8: Port flare
        [fx - w*0.62, yBoot,        fz + dz], // 9: Port bilge
      ];
      return { center: [fx, 0.0, fz + dz], pts, col: fHull, em: 0 };
    });
    addLoftedSculpt(baseWorld, 'solid', hullRings, true, true);
    // Red-oxide waterline boot-top & matte-black heavy rubber fender belting along hull flanks
    addBox(baseWorld, 'solid', fx, -0.22, fz, halfBeam * 1.94, 0.28, 22.8, fBoot);
    addBox(baseWorld, 'solid', fx,  1.06, fz, halfBeam * 2.04, 0.24, 24.4, fRubber);
    for (const endS of [-1, 1]) {
      addEllipsoid(baseWorld, 'solid', fx, 1.14, fz + endS * 14.3, 1.55, 0.20, 0.95, 0, fRubber, 0, 10, 4); // Bow/stern rubber docking apron
    }
    // Non-skid dark marine main deck surface + twin tensioned mooring lines tied to Seaward Ferry Slip bollards!
    addBox(baseWorld, 'solid', fx, 1.16, fz, 7.6, 0.08, 25.4, fDeck);
    for (const [mShipZ, mPierZ] of [[fz - 11.2, bat.z + 55], [fz - 5.2, bat.z + 63], [fz + 5.2, bat.z + 71], [fz + 11.2, bat.z + 79]]) {
      addLimbSegment(baseWorld, 'solid', [fx - 3.6, 1.38, mShipZ], [bat.x + 11.75, 1.48, mPierZ], 0.032, 0.032, 5, [0.76, 0.68, 0.52]);
    }

    // 2. Main Deck (Deck 1 — Iconic Barberi Orange Cabin, Open Side Walkaround Promenades & 8 Individual Illuminated Windows per Side!)
    addBox(baseWorld, 'solid', fx, 2.38, fz, 6.2, 2.36, 20.6, fOrange);
    // Chamfered/stepped fore & aft orange cabin ends w/ passenger boarding doors
    for (const endS of [-1, 1]) {
      addBox(baseWorld, 'solid', fx, 2.38, fz + endS * 10.7, 4.8, 2.30, 0.95, fOrangeD);
      addBox(baseWorld, 'solid', fx, 2.24, fz + endS * 11.20, 2.2, 1.86, 0.08, fGlass); // Bow/stern double boarding doors
      addBox(baseWorld, 'solid', fx, 2.24, fz + endS * 11.25, 0.08, 1.86, 0.06, fWhite); // Door center mullion
      // Open fore & aft main-deck perimeter white safety railings
      for (const sx of [-3.35, 3.35]) {
        addBox(baseWorld, 'solid', fx + sx, 1.92, fz + endS * 12.1, 0.07, 0.07, 2.6, fWhite);
        addCylinder(baseWorld, 'solid', fx + sx, 1.56, fz + endS * 13.3, 0.035, 0.035, 0.78, 5, fWhite);
      }
      addBox(baseWorld, 'solid', fx, 1.92, fz + endS * 13.35, 5.4, 0.07, 0.07, fWhite);
    }
    // 8 Individual Warm-Lit Recessed Passenger Windows per Side + White Walkaround Side Railings, Stanchions & Life-Rings!
    for (const side of [-1, 1]) {
      const wx = fx + side * 3.12, rx = fx + side * 3.84;
      // Continuous white deck railing + mid-rail along open side promenade
      addBox(baseWorld, 'solid', rx, 2.02, fz, 0.06, 0.07, 21.8, fWhite);
      addBox(baseWorld, 'solid', rx, 1.62, fz, 0.05, 0.05, 21.8, fWhite);
      for (let wz = -8.4; wz <= 8.4; wz += 2.4) {
        // Dark window bezel + warm glowing passenger cabin glass pane
        addBox(baseWorld, 'solid', wx,             2.52, fz + wz, 0.08, 1.06, 1.66, [0.14, 0.16, 0.20]);
        addBox(baseWorld, 'solid', wx + side*0.03, 2.52, fz + wz, 0.04, 0.90, 1.48, [1.0, 0.90, 0.62], { emissive: 0.64 });
        // Structural support stanchion from promenade rail to upper deck overhang
        addCylinder(baseWorld, 'solid', rx, 2.38, fz + wz, 0.045, 0.045, 2.36, 6, fWhite);
      }
      // Iconic bright-orange marine rescue life-rings mounted on the main promenade rails
      for (const lz of [-6.0, 6.0]) {
        addEllipsoid(baseWorld, 'solid', rx + side * 0.06, 1.88, fz + lz, 0.07, 0.26, 0.26, 0, [1.0, 0.34, 0.10], 0.15, 7, 4);
      }
    }

    // 3. Upper Promenade Deck (Deck 2 — White Superstructure, Open Fore/Aft Viewing Terraces, Mullioned Windows, Life-Rafts & Nameboard!)
    addBox(baseWorld, 'solid', fx, 3.62, fz, 7.85, 0.20, 23.6, fWhite); // Upper deck overhang cornice
    addBox(baseWorld, 'solid', fx, 3.74, fz, 7.55, 0.06, 23.2, fDeck);  // Upper non-skid terrace deck
    addBox(baseWorld, 'solid', fx, 4.78, fz, 5.70, 2.04, 16.4, fWhite); // White upper passenger cabin
    addBox(baseWorld, 'solid', fx, 5.84, fz, 6.15, 0.16, 17.6, fWhite); // Sun-deck roof overhang
    // Open Fore & Aft Upper Viewing Decks w/ White Perimeter Handrails & Slatted Teak Passenger Benches
    for (const endS of [-1, 1]) {
      const tz = fz + endS * 11.45;
      addBox(baseWorld, 'solid', fx, 4.56, tz, 6.8, 0.07, 0.07, fWhite);
      addBox(baseWorld, 'solid', fx, 4.18, tz, 6.8, 0.05, 0.05, fWhite);
      for (const sx of [-3.4, -1.7, 0, 1.7, 3.4]) {
        addCylinder(baseWorld, 'solid', fx + sx, 4.18, tz, 0.032, 0.032, 0.84, 5, fWhite);
      }
      // Outdoor teak viewing benches
      for (const bx of [-1.7, 1.7]) {
        addBox(baseWorld, 'solid', fx + bx, 4.02, fz + endS * 9.8, 1.65, 0.08, 0.46, [0.54, 0.34, 0.18]);
        addBox(baseWorld, 'solid', fx + bx, 4.28, fz + endS * 9.55, 1.65, 0.42, 0.07, [0.54, 0.34, 0.18]);
      }
    }
    // 6 Individual Tinted Upper Cabin Windows per Side, Upper Railings, STATEN ISLAND FERRY Nameboards & White Life-Raft Canisters!
    for (const side of [-1, 1]) {
      const ux = fx + side * 2.86, urx = fx + side * 3.74;
      addBox(baseWorld, 'solid', urx, 4.56, fz, 0.06, 0.07, 23.0, fWhite);
      addBox(baseWorld, 'solid', urx, 4.18, fz, 0.05, 0.05, 23.0, fWhite);
      for (let uz = -6.25; uz <= 6.25; uz += 2.50) {
        addBox(baseWorld, 'solid', ux,             4.86, fz + uz, 0.08, 0.92, 1.75, [0.16, 0.18, 0.22]);
        addBox(baseWorld, 'solid', ux + side*0.02, 4.86, fz + uz, 0.04, 0.78, 1.58, [0.76, 0.64, 0.38], { emissive: 0.36 }); // Warm upper passenger lounge glow
      }
      // Step 99 (Nano Banana 4): Bow/Stern boarding portal arches & subtle white harbor waterline foam strips!
      addBox(baseWorld, 'solid', fx + side * 4.22, 0.12, fz, 0.18, 0.06, 26.5, [0.88, 0.94, 0.98], { emissive: 0.22 });
      // Crisp "STATEN ISLAND FERRY • M/V NEW YORK" nameboard on upper cabin fascia
      addBox(baseWorld, 'ferrySign', fx + side * 3.09, 5.84, fz, 0.04, 0.72, 6.2, [1,1,1], { uvStretch: true, emissive: 0.22 });
      // 3 Cylindrical Inflatable Marine Life-Raft Canisters in steel cradles along each upper deck flank
      for (const lz of [-5.2, 0.0, 5.2]) {
        addBox(baseWorld, 'solid', urx - side * 0.22, 3.92, fz + lz, 0.36, 0.32, 0.95, [0.24, 0.27, 0.30]);
        addLimbSegment(baseWorld, 'solid', [urx - side * 0.22, 4.24, fz + lz - 0.45], [urx - side * 0.22, 4.24, fz + lz + 0.45], 0.26, 0.26, 8, [0.95, 0.96, 0.97]);
      }
    }

    // 4. Twin Double-Ended Barberi-Orange Pilot Houses (Fore & Aft Wheelhouses — Iconic Staten Island Ferry Silhouette!)
    addBox(baseWorld, 'solid', fx, 6.32, fz, 3.6, 0.86, 13.6, fWhite); // Central bridge deckhouse connecting twin pilot houses
    for (const endS of [-1, 1]) {
      const pz = fz + endS * 6.0;
      addBox(baseWorld, 'solid', fx, 6.66, pz, 4.10, 1.50, 3.90, fOrange);      // Pilot house lower/main body
      addBox(baseWorld, 'solid', fx, 7.46, pz, 4.45, 0.14, 4.25, fOrangeD);     // Angled wheelhouse sun-visor roof
      // Panoramic wrap-around bridge windows w/ vertical structural mullions & glowing helm console inside
      addBox(baseWorld, 'solid', fx, 6.90, pz + endS * 1.98, 3.55, 0.66, 0.08, fGlass);
      addBox(baseWorld, 'solid', fx, 6.90, pz,               4.18, 0.66, 2.80, fGlass);
      for (const mx of [-1.1, 0, 1.1]) addBox(baseWorld, 'solid', fx + mx, 6.90, pz + endS * 2.02, 0.08, 0.68, 0.05, fOrange);
      // Bridge wing walkways + authentic Port (Red) & Starboard (Green) Marine Navigation Lights
      addBox(baseWorld, 'solid', fx, 6.02, pz, 6.6, 0.12, 1.25, fWhite);
      addBox(baseWorld, 'solid', fx - 3.22, 6.52, pz + endS * 0.45, 0.16, 0.18, 0.22, [0.98, 0.16, 0.14], { emissive: 0.96 }); // Port Red nav light
      addBox(baseWorld, 'solid', fx + 3.22, 6.52, pz + endS * 0.45, 0.16, 0.18, 0.22, [0.12, 0.95, 0.42], { emissive: 0.96 }); // Starboard Green nav light
    }

    // 5. Step 103 (Nano Banana 5 Harbor): Twin Angled Navy-Black Exhaust Funnels w/ Barberi-Orange Collars + Steel A-Frame Lattice Radar Mast!
    for (const fzOff of [-1.85, 1.05]) {
      const stZ = fz + fzOff;
      addCylinder(baseWorld, 'solid', fx, 7.12, stZ, 0.84, 0.96, 0.86, 10, fOrange);              // Barberi-orange funnel base collar
      addLimbSegment(baseWorld, 'solid', [fx, 7.48, stZ], [fx, 9.48, stZ + 0.42], 0.82, 0.62, 10, fHull); // Raked dark navy-black funnel stack!
      addCylinder(baseWorld, 'solid', fx, 9.52, stZ + 0.43, 0.64, 0.64, 0.14, 10, [0.24, 0.27, 0.32]);    // Machined steel funnel lip
      for (const ex of [-0.22, 0.22]) {
        addCylinder(baseWorld, 'solid', fx + ex, 9.74, stZ + 0.43, 0.13, 0.14, 0.36, 8, [0.16, 0.18, 0.22]); // Inner exhaust pipes
      }
      addCylinder(baseWorld, 'solid', fx, 8.65, stZ - 0.74, 0.055, 0.065, 1.35, 6, [0.82, 0.70, 0.28]); // Brass steam whistle pipe
    }
    // Tapered Steel A-Frame Lattice Radar Mast positioned aft of the twin funnels
    const mz = fz + 3.45;
    for (const mx of [-0.65, 0.65]) {
      addLimbSegment(baseWorld, 'solid', [fx + mx, 6.75, mz - 0.35], [fx + mx * 0.18, 10.65, mz], 0.055, 0.038, 6, fWhite);
    }
    addLimbSegment(baseWorld, 'solid', [fx, 6.75, mz + 0.55], [fx, 10.65, mz], 0.05, 0.035, 6, fWhite); // Aft raked strut
    addLimbSegment(baseWorld, 'solid', [fx - 0.52, 8.20, mz - 0.22], [fx + 0.52, 8.20, mz - 0.22], 0.035, 0.035, 5, fWhite); // Lower spreader
    addLimbSegment(baseWorld, 'solid', [fx - 0.88, 9.45, mz - 0.08], [fx + 0.88, 9.45, mz - 0.08], 0.035, 0.035, 5, fWhite); // Signal yardarm
    // Horizontal Marine Radar Bar Scanner + Masthead All-Round Navigation Light
    addBox(baseWorld, 'solid', fx, 10.78, mz, 1.48, 0.12, 0.18, [0.96, 0.97, 0.98]);
    addCylinder(baseWorld, 'solid', fx, 10.68, mz, 0.16, 0.18, 0.18, 8, [0.22, 0.25, 0.30]);
    addEllipsoid(baseWorld, 'solid', fx, 11.12, mz, 0.12, 0.14, 0.12, 0, [1.0, 0.92, 0.55], 1.0, 7, 5);

    // Step 103 (Nano Banana 5 Harbor): 4 Distant Brooklyn / Red Hook Ship-to-Shore Container Port Gantry Cranes across the Harbor Horizon!
    {
      const craneSteel = [0.64, 0.52, 0.44], craneTrim = [0.80, 0.78, 0.74], quayCol = [0.34, 0.36, 0.38];
      addBox(baseWorld, 'solid', 308, 0.75, 310, 146, 2.2, 118, quayCol); // Distant Brooklyn container terminal quay apron
      for (const [cx, cz, rotC, boomCol] of [
        [252, 268, -0.35, [0.70, 0.36, 0.24]],
        [284, 298, -0.42, craneSteel],
        [318, 326, -0.38, [0.72, 0.38, 0.24]],
        [356, 348, -0.48, craneSteel]
      ]) {
        const ca = Math.cos(rotC), sa = Math.sin(rotC);
        const cp = (lx, lz) => [cx + lx * ca + lz * sa, cz - lx * sa + lz * ca];
        // 4 Tall Tapered Portal Frame Legs (0 -> 24m) + Cross Sill Beams
        for (const [bxL, bzL, txL, tzL] of [
          [-5.2, -4.6, -2.6, -2.4], [5.2, -4.6, 2.6, -2.4],
          [-5.2,  4.6, -2.6,  2.4], [5.2,  4.6, 2.6,  2.4]
        ]) {
          const [p0x, p0z] = cp(bxL, bzL), [p1x, p1z] = cp(txL, tzL);
          addLimbSegment(baseWorld, 'solid', [p0x, 1.8, p0z], [p1x, 24.5, p1z], 0.48, 0.34, 6, boomCol);
        }
        // Horizontal Portal Girders & Elevated Machinery House
        addBox(baseWorld, 'solid', cx, 13.5, cz, 9.6, 0.9, 8.2, craneTrim, { rotY: rotC });
        addBox(baseWorld, 'solid', cx, 24.8, cz, 8.2, 2.8, 6.2, craneTrim, { rotY: rotC });
        // High A-Frame Apex Tower (24.5m -> 38.5m) + Red Aviation Beacon
        const [apx, apz] = cp(0, 0);
        for (const sx of [-2.5, 2.5]) {
          const [ax, az] = cp(sx, 0);
          addLimbSegment(baseWorld, 'solid', [ax, 25.0, az], [apx, 38.5, apz], 0.36, 0.24, 5, boomCol);
        }
        addEllipsoid(baseWorld, 'solid', apx, 39.2, apz, 0.48, 0.48, 0.48, 0, [1.0, 0.20, 0.14], 1.0, 6, 4);
        // Long Horizontal Waterside Cantilever Boom (pointing West-Southwest over the harbor!) + Forestay & Backstay Cables
        const [b0x, b0z] = cp(-22.0, 0), [b1x, b1z] = cp(14.0, 0);
        addLimbSegment(baseWorld, 'solid', [b0x, 23.6, b0z], [b1x, 23.6, b1z], 0.56, 0.52, 6, boomCol);
        addLimbSegment(baseWorld, 'solid', [apx, 38.2, apz], [b0x, 23.9, b0z], 0.14, 0.14, 4, [0.22, 0.24, 0.28]);
        addLimbSegment(baseWorld, 'solid', [apx, 38.2, apz], [b1x, 23.9, b1z], 0.14, 0.14, 4, [0.22, 0.24, 0.28]);
      }
    }
  }
  // Sculpted 20-ft Corrugated Maritime ISO Containers tucked cleanly along outer Battery Pier margins (clear 13m center promenade!)
  addISOContainer(rustProps, bat.x - 7.8, 1.00, bat.z + 18, 0.03,  [0.52, 0.20, 0.16]);
  addISOContainer(rustProps, bat.x + 7.8, 1.00, bat.z + 32, -0.02, [0.16, 0.32, 0.44]);
  addPickup('fuse', bat.x, 0.85, bat.z + 12, 'HARBOR ELECTRIC FUSE');
  addPickup('hw_ram', bat.x, 1.65, bat.z + 18, 'SALVAGE DROP: 256GB ECC DDR5 RAM KIT (FREE HQ LAB INSTALL!)');
  addCrate(bat.x, 0, bat.z + 8, 1);

  // Floating Timber Boat-Launch Finger Dock at South Tip of Battery Pier (Weathered Planks + Rubber Bumpers + Cleats!)
  addBox(baseWorld, 'pierDeck', bat.x, 0.42, bat.z + 57.5, 6.4, 0.42, 5.2, [0.94, 0.90, 0.84], { uvTile: 3 });
  addBox(baseWorld, 'solid', bat.x, 0.40, bat.z + 60.15, 6.4, 0.34, 0.18, [0.12, 0.14, 0.16]);
  for (const cx of [bat.x - 2.6, bat.x + 2.6]) {
    addCylinder(baseWorld, 'solid', cx, 0.74, bat.z + 59.6, 0.12, 0.15, 0.26, 6, [0.20, 0.22, 0.26]);
    addEllipsoid(baseWorld, 'solid', cx, 0.72, bat.z + 55.3, 0.14, 0.14, 0.14, 0, [0.00, 0.95, 1.00], 0.95, 6, 4);
  }
  floorZones.push({ minX: bat.x - 3.2, maxX: bat.x + 3.2, minZ: bat.z + 54.8, maxZ: bat.z + 60.2, y0: 0.62, y1: 0.62, axis: null });
  // Battery Park Waterfront Asphalt Helipad ("H") East of Pier (X=-10.0, Z=258.0) for the Waterfront Minicopter!
  {
    const hx = -10.0, hz = 258.0, hy = 0.28;
    addCylinder(baseWorld, 'solid', hx, hy, hz, 5.4, 5.6, 0.14, 16, [0.16, 0.18, 0.21]);
    addBox(baseWorld, 'solid', hx - 1.35, hy + 0.08, hz, 0.42, 0.04, 3.4, [0.98, 0.80, 0.14], { emissive: 0.72 });
    addBox(baseWorld, 'solid', hx + 1.35, hy + 0.08, hz, 0.42, 0.04, 3.4, [0.98, 0.80, 0.14], { emissive: 0.72 });
    addBox(baseWorld, 'solid', hx,        hy + 0.08, hz, 2.7,  0.04, 0.42,[0.98, 0.80, 0.14], { emissive: 0.72 });
    for (const [bx, bz] of [[-4.1,-4.1],[4.1,-4.1],[-4.1,4.1],[4.1,4.1]]) {
      addEllipsoid(baseWorld, 'solid', hx + bx, hy + 0.22, hz + bz, 0.18, 0.18, 0.18, 0, [0.00, 0.95, 1.00], 1.0, 6, 4);
    }
    floorZones.push({ minX: hx - 5.6, maxX: hx + 5.6, minZ: hz - 5.6, maxZ: hz + 5.6, y0: 0.34, y1: 0.34, axis: null });
  }

  // --- CONED MANHATTAN POWERGRID SUBSTATION HALL (X=78, Z=4, Y=0.24 — Step 108 Architectural Brick Hall, Steel-Truss Roof w/ Clerestory Skylight & 2N ATS/UPS Switchgear!) ---
  {
    const sx = 78.0, sz = 4.0, sy = 0.24;
    const brickTint = [0.76, 0.58, 0.52], stoneTrim = [0.68, 0.66, 0.62], steel = [0.22, 0.26, 0.30];
    const steelDark = [0.13, 0.16, 0.20], galvRoof = [0.46, 0.50, 0.54], copper = [0.84, 0.50, 0.22], hazard = [0.92, 0.68, 0.14];
    const wallH = 6.2;

    // Concrete substation apron slab w/ dark expansion joints & perimeter masonry brick walls (wide 6.0m open South gantry portal!)
    addBox(baseWorld, 'solid', sx, sy + 0.06, sz, 22.2, 0.12, 26.2, [0.34, 0.36, 0.38]);
    addBox(baseWorld, 'cafeBrick', sx, sy + wallH * 0.5, sz - 12.8, 22.0, wallH, 0.65, brickTint, { collide: true, uvTile: 5 }); // North brick wall
    addBox(baseWorld, 'cafeBrick', sx - 10.8, sy + wallH * 0.5, sz, 0.65, wallH, 26.0, brickTint, { collide: true, uvTile: 6 }); // West brick wall
    addBox(baseWorld, 'cafeBrick', sx + 10.8, sy + wallH * 0.5, sz, 0.65, wallH, 26.0, brickTint, { collide: true, uvTile: 6 }); // East brick wall
    addBox(baseWorld, 'cafeBrick', sx - 7.0, sy + wallH * 0.5, sz + 12.8, 8.0, wallH, 0.65, brickTint, { collide: true, uvTile: 3 }); // SW brick wall
    addBox(baseWorld, 'cafeBrick', sx + 7.0, sy + wallH * 0.5, sz + 12.8, 8.0, wallH, 0.65, brickTint, { collide: true, uvTile: 3 }); // SE brick wall
    // South Entry Industrial Gantry Header Lintel (clears 4.3m tall entry!) + Safety-Striped Clearance Beam & Entrance Floodlights
    addBox(baseWorld, 'cafeBrick', sx, sy + 5.25, sz + 12.8, 6.4, 1.9, 0.70, brickTint, { uvTile: 2 });
    addBox(baseWorld, 'solid',     sx, sy + 4.30, sz + 13.12, 6.2, 0.24, 0.16, hazard);
    addBox(baseWorld, 'solid',     sx, sy + 4.72, sz + 13.18, 5.6, 0.54, 0.10, steelDark);
    addBox(baseWorld, 'solid',     sx, sy + 4.72, sz + 13.24, 5.2, 0.08, 0.04, [0.00, 0.94, 1.00], { emissive: 0.95 });
    for (const lx of [sx - 2.4, sx + 2.4]) {
      addBox(baseWorld, 'solid', lx, sy + 4.95, sz + 13.25, 0.36, 0.22, 0.26, steelDark);
      addEllipsoid(baseWorld, 'solid', lx, sy + 4.82, sz + 13.30, 0.14, 0.10, 0.12, 0, [1.0, 0.90, 0.60], 0.98, 6, 4);
    }
    // Limestone parapet coping & architectural steel structural wall pilasters + recessed ventilation louvers
    addBox(baseWorld, 'marble', sx, sy + wallH + 0.12, sz - 12.8, 22.4, 0.24, 0.85, stoneTrim);
    addBox(baseWorld, 'marble', sx - 10.8, sy + wallH + 0.12, sz, 0.85, 0.24, 26.4, stoneTrim);
    addBox(baseWorld, 'marble', sx + 10.8, sy + wallH + 0.12, sz, 0.85, 0.24, 26.4, stoneTrim);
    addBox(baseWorld, 'marble', sx, sy + wallH + 0.12, sz + 12.8, 22.4, 0.24, 0.85, stoneTrim);
    for (let pz = sz - 10.0; pz <= sz + 10.0; pz += 5.0) {
      addBox(baseWorld, 'solid', sx - 10.42, sy + wallH * 0.5, pz, 0.28, wallH, 0.34, steelDark);
      addBox(baseWorld, 'solid', sx + 10.42, sy + wallH * 0.5, pz, 0.28, wallH, 0.34, steelDark);
      // Recessed industrial exhaust louver frames along West/East upper walls
      if (Math.abs(pz - sz) <= 6.0) {
        addBox(baseWorld, 'solid', sx - 11.14, sy + 4.2, pz, 0.10, 1.35, 2.2, steelDark);
        addBox(baseWorld, 'solid', sx + 11.14, sy + 4.2, pz, 0.10, 1.35, 2.2, steelDark);
      }
    }

    // FULL INDUSTRIAL STEEL-TRUSS SUBSTATION ROOF & FROSTED CLERESTORY SKYLIGHT MONITOR (exteriorShell -> hidden cleanly in Int Cutaway!)
    for (let tz = sz - 10.0; tz <= sz + 10.0; tz += 5.0) {
      // Exposed riveted horizontal steel roof truss lower chord + pitched rafters + vertical king-post & diagonal web struts!
      addBox(exteriorShell, 'solid', sx, sy + wallH - 0.18, tz, 21.4, 0.24, 0.22, steelDark, { bottomFace: true });
      addLimbSegment(exteriorShell, 'solid', [sx - 10.6, sy + wallH - 0.10, tz], [sx, sy + wallH + 1.55, tz], 0.14, 0.14, 6, steelDark);
      addLimbSegment(exteriorShell, 'solid', [sx + 10.6, sy + wallH - 0.10, tz], [sx, sy + wallH + 1.55, tz], 0.14, 0.14, 6, steelDark);
      addLimbSegment(exteriorShell, 'solid', [sx, sy + wallH - 0.15, tz], [sx, sy + wallH + 1.50, tz], 0.10, 0.10, 5, steel);
      for (const sgn of [-1, 1]) {
        addLimbSegment(exteriorShell, 'solid', [sx + sgn * 5.2, sy + wallH - 0.12, tz], [sx + sgn * 5.2, sy + wallH + 0.72, tz], 0.08, 0.08, 5, steel);
        addLimbSegment(exteriorShell, 'solid', [sx + sgn * 5.2, sy + wallH - 0.12, tz], [sx, sy + wallH + 1.48, tz], 0.07, 0.07, 5, steel);
      }
      // Hanging warm industrial high-bay pendant fixtures along the truss centerline!
      if (tz >= sz - 6 && tz <= sz + 6) {
        for (const lx of [sx - 4.2, sx + 4.2]) {
          addCylinder(exteriorShell, 'solid', lx, sy + wallH - 0.55, tz, 0.03, 0.03, 0.55, 5, steelDark);
          addCylinder(exteriorShell, 'solid', lx, sy + wallH - 0.90, tz, 0.16, 0.36, 0.24, 8, steel);
          addEllipsoid(exteriorShell, 'solid', lx, sy + wallH - 1.02, tz, 0.22, 0.08, 0.22, 0, [1.0, 0.92, 0.72], 0.95, 7, 4);
        }
      }
    }
    // Pitched Corrugated Galvanized Steel Roof Slabs (West & East wings flanking central Frosted Clerestory Skylight Monitor!)
    addBox(exteriorShell, 'solid', sx - 6.8, sy + wallH + 0.55, sz, 9.2, 0.22, 26.6, galvRoof, { bottomFace: true });
    addBox(exteriorShell, 'solid', sx + 6.8, sy + wallH + 0.55, sz, 9.2, 0.22, 26.6, galvRoof, { bottomFace: true });
    // Raised Clerestory Glass Skylight Monitor running the full ridge length (lets golden light flood the transformers!)
    addBox(exteriorShell, 'porticoGlass', sx - 2.35, sy + wallH + 1.18, sz, 0.10, 1.10, 24.4, [0.76, 0.90, 0.98]);
    addBox(exteriorShell, 'porticoGlass', sx + 2.35, sy + wallH + 1.18, sz, 0.10, 1.10, 24.4, [0.76, 0.90, 0.98]);
    addBox(exteriorShell, 'solid', sx, sy + wallH + 1.76, sz, 5.2, 0.18, 25.0, steelDark, { bottomFace: true });
    // Twin Detailed High-Voltage Step-Down Transformers (Radiator Cooling Fins, Conservator Oil Tanks & Ribbed Porcelain Bushings!)
    for (const tz of [-5.5, 4.5]) {
      addBox(baseWorld, 'solid', 71.2, sy + 0.16, tz, 4.6, 0.22, 5.6, [0.46, 0.48, 0.50]); // Concrete oil containment plinth
      addBox(baseWorld, 'solid', 71.2, sy + 1.92, tz, 3.2, 3.35, 4.4, steel, { collide: true }); // Core oil tank
      addBox(baseWorld, 'solid', 71.2, sy + 3.66, tz, 3.36, 0.14, 4.56, hazard); // Caution steel lid
      // Vertical cooling radiator fin banks flanking West & East faces
      for (let fz = tz - 1.8; fz <= tz + 1.8; fz += 0.45) {
        addBox(baseWorld, 'solid', 69.25, sy + 1.90, fz, 0.65, 2.65, 0.10, [0.20, 0.24, 0.28]);
        addBox(baseWorld, 'solid', 73.15, sy + 1.90, fz, 0.65, 2.65, 0.10, [0.20, 0.24, 0.28]);
      }
      // Overhead cylindrical expansion conservator tank on angled brackets
      addLimbSegment(baseWorld, 'solid', [72.2, sy + 4.32, tz - 1.4], [72.2, sy + 4.32, tz + 1.4], 0.46, 0.46, 10, [0.30, 0.34, 0.38]);
      for (const szB of [-0.95, 0.95]) addLimbSegment(baseWorld, 'solid', [71.8, sy + 3.68, tz + szB], [72.2, sy + 4.02, tz + szB], 0.06, 0.06, 5, steel);
      // 3 Ribbed Porcelain High-Voltage Insulator Stacks w/ Ceramic Skirts & Brass Terminals
      for (const iz of [-1.4, 0, 1.4]) {
        addCylinder(baseWorld, 'solid', 71.0, sy + 4.48, tz + iz, 0.14, 0.24, 1.52, 8, [0.58, 0.38, 0.28]); // Porcelain core
        for (let sk = 0; sk < 4; sk++) {
          addCylinder(baseWorld, 'solid', 71.0, sy + 3.92 + sk * 0.34, tz + iz, 0.28 - sk * 0.02, 0.32 - sk * 0.02, 0.09, 10, [0.76, 0.78, 0.80]);
        }
        addCylinder(baseWorld, 'solid', 71.0, sy + 5.30, tz + iz, 0.08, 0.08, 0.20, 6, copper); // Copper terminal lug
        addEllipsoid(baseWorld, 'solid', 71.0, sy + 5.44, tz + iz, 0.10, 0.10, 0.10, 0, [0.00, 0.94, 1.00], 0.85, 6, 4);
      }
      // Yellow industrial safety pipe bollards around transformer containment pad
      for (const bxP of [73.75]) for (const bzP of [tz - 2.4, tz + 2.4]) {
        addCylinder(baseWorld, 'solid', bxP, sy + 0.56, bzP, 0.06, 0.06, 1.05, 6, hazard);
      }
      addLimbSegment(baseWorld, 'solid', [73.75, sy + 0.95, tz - 2.4], [73.75, sy + 0.95, tz + 2.4], 0.04, 0.04, 5, hazard);
    }
    addLimbSegment(baseWorld, 'solid', [71.0, sy + 5.38, -6.9], [71.0, sy + 5.38, 5.9], 0.08, 0.08, 6, copper);
    addLimbSegment(baseWorld, 'solid', [71.0, sy + 5.38,  4.5], [73.5, sy + 2.60, 14.5], 0.06, 0.06, 6, copper);
    // Sculpted 2N ATS, Online LiFePO4 UPS & Shunt-Trip EPO Switchgear Bank (SE Bay X=80.6..86.6, Z=11.8 — matches Step 106 Inspector!)
    {
      const swZ = 11.8;
      addBox(baseWorld, 'solid', 83.6, sy + 0.08, swZ, 6.4, 0.16, 2.2, [0.16, 0.18, 0.22]); // Raised steel switchgear plinth
      for (let ci = 0; ci < 3; ci++) {
        const cxS = 81.6 + ci * 2.0;
        addBox(baseWorld, 'solid', cxS, sy + 1.56, swZ, 1.82, 2.80, 1.65, steelDark, { collide: true });
        addBox(baseWorld, 'solid', cxS, sy + 1.56, swZ + 0.84, 1.62, 2.55, 0.06, steel);
        addBox(baseWorld, 'solid', cxS, sy + 2.46, swZ + 0.88, 1.15, 0.42, 0.04, [0.06, 0.10, 0.16]); // Meter readout window
        addBox(baseWorld, 'solid', cxS - 0.35, sy + 2.46, swZ + 0.90, 0.30, 0.08, 0.02, [0.14, 0.96, 0.56], { emissive: 0.92 });
        addBox(baseWorld, 'solid', cxS + 0.25, sy + 2.46, swZ + 0.90, 0.34, 0.08, 0.02, [0.00, 0.90, 1.00], { emissive: 0.92 });
        // Copper busbar riser stub up into overhead rack feed
        addCylinder(baseWorld, 'solid', cxS, sy + 3.55, swZ, 0.055, 0.055, 1.25, 6, copper);
      }
      // Iconic Red EPO (Emergency Power Off) Shunt-Trip Mushroom Button beside ATS cabinet!
      addBox(baseWorld, 'solid', 80.52, sy + 1.55, swZ + 0.86, 0.22, 0.28, 0.10, hazard);
      addCylinder(baseWorld, 'solid', 80.52, sy + 1.55, swZ + 0.94, 0.055, 0.055, 0.08, 8, [0.96, 0.16, 0.14], 0.90);
    }
    // Enclosed High-Voltage Powergrid Loot Room Vault (East Bay: X=79.5..88.2, Z=-3.5..7.5 — Armored Steel Frame, Ribbed Walls & Caution Header!)
    addBox(baseWorld, 'solid', 83.8, sy + 2.4, -3.5, 9.0, 4.8, 0.5, steelDark, { collide: true });
    addBox(baseWorld, 'solid', 83.8, sy + 2.4,  7.5, 9.0, 4.8, 0.5, steelDark, { collide: true });
    addBox(baseWorld, 'solid', 83.8, sy + 4.85, 2.0, 9.2, 0.32, 11.4, galvRoof, { bottomFace: true });
    addBox(baseWorld, 'solid', 79.5, sy + 2.4, -1.2, 0.5, 4.8, 4.6, steelDark, { collide: true });
    addBox(baseWorld, 'solid', 79.5, sy + 2.4,  5.2, 0.5, 4.8, 4.6, steelDark, { collide: true });
    // Industrial ribbed door jamb pilasters + caution-striped transom & warning beacon over Loot Room portal
    addBox(baseWorld, 'solid', 79.22, sy + 2.0, 0.85, 0.22, 4.0, 0.24, steel);
    addBox(baseWorld, 'solid', 79.22, sy + 2.0, 3.15, 0.22, 4.0, 0.24, steel);
    addBox(baseWorld, 'solid', 79.5, sy + 4.15, 2.0, 0.56, 1.35, 2.6, steelDark);
    addBox(baseWorld, 'solid', 79.20, sy + 3.62, 2.0, 0.14, 0.24, 2.55, hazard);
    addEllipsoid(baseWorld, 'solid', 79.20, sy + 4.48, 2.0, 0.14, 0.14, 0.14, 0, [0.00, 0.94, 1.00], 0.95, 7, 4);
    // Heavy Fuse Pickups (1 at ConEd Yard, 1 on B2 Sewer Wall St Cross-Trunk!)
    addPickup('hfuse', 70.0, sy + 0.95, 12.2, 'HEAVY FUSE (CONED SUBSTATION YARD)');
    addPickup('hfuse', 40.0, -9.10,     33.5, 'HEAVY FUSE (B2 WALL ST SEWER POWERGRID)');
  }

  // Structured City-Block Financial District Skyscrapers (100% aligned inside city blocks with >= 4.2m sidewalks & ZERO road/intersection overlap!)
  const rng = mulberry32(202612);
  const tints = [[0.88,0.86,0.82],[0.78,0.82,0.86],[0.92,0.85,0.76],[0.70,0.76,0.82],[0.84,0.81,0.77]];
  const HERO_EXCLUSIONS = [
    { x0: -32,  x1: 27,   z0: -26,  z1: 21   }, // NYSE & 11 Wall Complex
    { x0: 25,   x1: 35,   z0: 2,    z1: 21   }, // Wall St MTA Subway Entrance
    { x0: 33,   x1: 63,   z0: -16,  z1: 21   }, // Federal Hall (26 Wall St)
    { x0: 65,   x1: 92,   z0: -18,  z1: 21   }, // ConEd Manhattan Powergrid Substation (Heavy Fuse Compound)
    { x0: 15,   x1: 58,   z0: 40,   z1: 68   }, // QuantInvests.com HQ + West Rust Salvage Yard & East Service Alley
    { x0: 57,   x1: 85,   z0: 41,   z1: 68   }, // FDNY Engine 10 / Ladder 10 Firehouse
    { x0: -200, x1: 128,  z0: -640, z1: -362 }, // Central Park North Sanctuary (Zero skyscrapers inside the park!)
    { x0: -58,  x1: -21,  z0: 43,   z1: 68   }, // Café Bellini Mobster Lounge + West Bandit-Camp Smuggler Yard
    { x0: -47,  x1: -21,  z0: 75,   z1: 101  }, // NYPD 1st Precinct Station House
    { x0: 2,    x1: 26,   z0: 74,   z1: 99   }, // 40 Broad St Spawn Apartment 4B
    { x0: 64,   x1: 124,  z0: -138, z1: -102 }, // Federal Reserve Bullion Vault + Rust Military Perimeter Compound
    { x0: -36,  x1: -3,   z0: -197, z1: -149 }, // Fulton Transit Hub Oculus & B1 North Stairs
    { x0: -133, x1: -85,  z0: 2,    z1: 38   }, // Trinity Church Outpost & B1 West Stairs
    { x0: -131, x1: -100, z0: -85,  z1: -59  }, // Zuccotti Bandit Camp
    { x0: -194, x1: -151, z0: -162, z1: -118 }, // One WTC Spire Plaza
    { x0: -57,  x1: -34,  z0: 126,  z1: 150  }, // Charging Bull Bowling Green Plaza
    { x0: 143,  x1: 215,  z0: -160, z1: -132 }, // Brooklyn Bridge Approach Viaduct & East Anchorage Pier
    { x0: 143,  x1: 215,  z0: -256, z1: -234 }  // Manhattan Bridge Approach Viaduct & North Anchorage Pier
  ];
  const overlapsBox = (ax0, ax1, az0, az1, b) => !(ax1 <= b.x0 || ax0 >= b.x1 || az1 <= b.z0 || az0 >= b.z1);

  for (const blk of STRUCTURED_BLOCKS) {
    // 4.2m crisp pedestrian granite sidewalk margin on all 4 street edges of every city block!
    const pad = (blk.z1 - blk.z0) < 31 ? 3.2 : 4.2;
    const pMinX = blk.x0 + pad, pMaxX = blk.x1 - pad;
    const pMinZ = blk.z0 + pad, pMaxZ = blk.z1 - pad;
    const spanX = pMaxX - pMinX, spanZ = pMaxZ - pMinZ;
    if (spanX < 14 || spanZ < 14) continue;

    // Clean architectural parcel subdivision with crisp 2.6m light-well alleys & zero random position jitter!
    const alley = 2.6;
    const cols = Math.max(1, Math.min(4, Math.round(spanX / 24)));
    const rows = Math.max(1, Math.min(3, Math.round(spanZ / 26)));
    const lotW = (spanX - (cols - 1) * alley) / cols;
    const lotD = (spanZ - (rows - 1) * alley) / rows;
    if (lotW < 11 || lotD < 11) continue;

    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const lx0 = pMinX + c * (lotW + alley);
        const lz0 = pMinZ + r * (lotD + alley);
        const w = Math.min(28, lotW - 0.6);
        const d = Math.min(28, lotD - 0.6);
        const x = lx0 + lotW * 0.5;
        const z = lz0 + lotD * 0.5;
        const bx0 = x - w * 0.5, bx1 = x + w * 0.5, bz0 = z - d * 0.5, bz1 = z + d * 0.5;

        // Every corner (+ 4.5m seawall setback buffer) must sit solidly inside Lower Manhattan & outside Battery Park grass
        let insideAll = true;
        const buf = 4.5;
        for (const [cx, cz] of [[bx0 - buf, bz0 - buf], [bx1 + buf, bz0 - buf], [bx0 - buf, bz1 + buf], [bx1 + buf, bz1 + buf]]) {
          if (!pointInPoly(cx, cz, MANHATTAN_POLY) || Math.hypot(cx + 40, cz - 246) < 76) { insideAll = false; break; }
        }
        if (!insideAll) continue;

        // Guarantee zero overlap with any hero landmark or immediate Apt 4B -> Wall St / HQ sightline
        if (HERO_EXCLUSIONS.some(ex => overlapsBox(bx0, bx1, bz0, bz1, ex))) continue;
        if (z > 40 && z < 84 && x > 6 && x < 28) continue;

        // Cohesive Lower Manhattan Financial District Skyline Envelope:
        // - Mid-rise historic stone scale around Wall St / Broad St hero landmarks (18–30m)
        // - Soaring stepped Financial District core along Broadway / Pine / Liberty / Fulton (50–108m)
        // - Graceful waterfront tapering toward Hudson & East River promenades (24–54m)
        const isWallMidrise = (x > -6 && x < 125 && z > 39 && z < 106);
        const coreDist = Math.hypot((x + 28) * 0.95, (z + 62) * 0.85);
        const envelope = Math.max(0.32, 1.0 - Math.pow(coreDist / 265, 1.45));
        const h = isWallMidrise
          ? 18 + rng() * 11
          : 24 + (32 + rng() * 58) * envelope;
        const tint = tints[Math.floor(rng() * tints.length)];
        const styleRoll = rng();

        // Ground-floor dark granite street-level retail/lobby plinth anchored solidly down to Y=0.0!
        addBox(procCity, 'marble', x, 2.0, z, w + 0.4, 4.0, d + 0.4, [tint[0] * 0.52, tint[1] * 0.52, tint[2] * 0.55], { isProc: true, uvTile: 8 });

        if (!isWallMidrise && h > 56 && styleRoll < 0.52) {
          // Style 1: Iconic Wall St Art-Deco Stepped Setback Tower (40 Wall / 70 Pine silhouette)
          const h1 = h * 0.64, h2 = h * 0.24, h3 = h * 0.12;
          addBox(procCity, 'skyscraper', x, h1 * 0.5 + 0.24, z, w, h1, d, tint, { collide: true, isProc: true, uvTile: 16 });
          addBox(procCity, 'marble',     x, h1 + 0.55, z, w + 0.45, 0.7, d + 0.45, [tint[0] * 0.78, tint[1] * 0.76, tint[2] * 0.72], { isProc: true });
          addBox(procCity, 'skyscraper', x, h1 + h2 * 0.5 + 0.24, z, w * 0.72, h2, d * 0.72, [tint[0] * 0.96, tint[1] * 0.96, tint[2] * 0.98], { isProc: true, uvTile: 14 });
          addBox(procCity, 'towerWin',   x, h1 + h2 + h3 * 0.5 + 0.24, z, w * 0.46, h3, d * 0.46, [tint[0] * 0.92, tint[1] * 0.94, tint[2] * 0.98], { isProc: true, uvTile: 12 });
          if (h > 74) {
            const spH = 14 + rng() * 14;
            addCylinder(procCity, 'solid', x, h + 0.24 + spH * 0.5, z, 0.14, 0.65, spH, 6, [0.70, 0.73, 0.78]);
            addEllipsoid(procCity, 'solid', x, h + 0.45 + spH, z, 0.55, 0.55, 0.55, 0, [1.0, 0.22, 0.18], 1.0, 6, 4);
          }
        } else if (!isWallMidrise && styleRoll >= 0.52) {
          // Style 2: Sleek Modern Glass Financial Curtain-Wall Tower (3 WTC / Brookfield aesthetic)
          const glassTint = [0.64 + rng() * 0.12, 0.74 + rng() * 0.10, 0.86 + rng() * 0.10];
          addBox(procCity, 'towerWin', x, h * 0.5 + 0.24, z, w, h, d, glassTint, { collide: true, isProc: true, uvTile: 16 });
          addBox(procCity, 'solid',    x, h + 0.64, z, w * 0.96, 0.85, d * 0.96, [0.16, 0.22, 0.28], { isProc: true });
          addBox(procCity, 'solid',    x, h + 1.12, z, w * 0.92, 0.18, d * 0.92, [0.42, 0.76, 0.92], { emissive: 0.42, isProc: true });
          if (h > 48) {
            addBox(procCity, 'solid',  x, h + 2.35, z, w * 0.52, 2.6, d * 0.52, [0.22, 0.26, 0.32], { isProc: true });
          }
        } else {
          // Style 3: Historic Lower Manhattan Beaux-Arts Mid-Rise with Projecting Stone Cornice
          addBox(procCity, 'skyscraper', x, h * 0.5 + 0.24, z, w, h, d, tint, { collide: true, isProc: true, uvTile: 14 });
          addBox(procCity, 'marble',     x, h + 0.62, z, w + 0.65, 0.82, d + 0.65, [tint[0] * 0.82, tint[1] * 0.80, tint[2] * 0.76], { isProc: true });
          addBox(procCity, 'solid',      x, h + 2.05, z, w * 0.44, 2.2, d * 0.44, [0.32, 0.33, 0.36], { isProc: true });
        }
        buildingFootprints.push({ x, z, w, d, h });
      }
    }
  }
}

// =========================================================================
// 6B. CAFÉ BELLINI — OLD-SCHOOL WALL STREET MOBSTER CAFÉ & BACK-ROOM LOUNGE
// (SW corner of Broad & Wall St: X: -44..-24, Z: 46..66, Floor Y = 0.40m)
// =========================================================================
function buildMobsterCafe() {
  const cx = -34, cz = 56;
  const mahog = [0.28, 0.14, 0.09], brass = [0.86, 0.68, 0.28], velvet = [0.58, 0.10, 0.14];
  const cream = [0.94, 0.90, 0.82], darkTrim = [0.14, 0.11, 0.10], felt = [0.09, 0.38, 0.20];

  // Checkered terrazzo floor slab (Y=0.40) + gentle sidewalk entry step ramp
  addBox(baseWorld, 'checkFloor', cx, 0.20, cz, 20.4, 0.40, 20.4, [1, 1, 1], { uvTile: 4.5 });
  floorZones.push({ minX: -44.2, maxX: -23.5, minZ: 45.8, maxZ: 66.2, y0: 0.40, y1: 0.40, axis: null });
  floorZones.push({ minX: -23.8, maxX: -22.2, minZ: 53.5, maxZ: 58.5, y0: 0.40, y1: 0.24, axis: 'x' });

  // Outer Red-Brick Walls (East wall facing Broad St has wide 4.4m open entry Z: 53.8..58.2)
  addBox(baseWorld, 'cafeBrick', -44.0, 2.5, cz, 0.8, 4.6, 20.4, [1, 1, 1], { collide: true, uvTile: 5 });
  addBox(baseWorld, 'cafeBrick', cx, 2.5, 46.0, 20.4, 4.6, 0.8, [1, 1, 1], { collide: true, uvTile: 5 });
  addBox(baseWorld, 'cafeBrick', cx, 2.5, 66.0, 20.4, 4.6, 0.8, [1, 1, 1], { collide: true, uvTile: 5 });
  addBox(baseWorld, 'cafeBrick', -24.0, 2.5, 49.9, 0.8, 4.6, 7.8, [1, 1, 1], { collide: true, uvTile: 4 });
  addBox(baseWorld, 'cafeBrick', -24.0, 2.5, 62.1, 0.8, 4.6, 7.8, [1, 1, 1], { collide: true, uvTile: 4 });
  addBox(baseWorld, 'solid', -24.0, 4.15, cz, 0.86, 1.3, 4.6, darkTrim); // Entry lintel
  // Warm mullioned dark-timber storefront display windows facing Broad St (replaces flat yellow box!)
  for (const wz of [50.0, 62.0]) {
    addBox(baseWorld, 'solid',        -23.58, 2.25, wz, 0.12, 2.40, 5.45, darkTrim);
    addBox(baseWorld, 'porticoGlass', -23.54, 2.25, wz, 0.06, 2.12, 5.12, [0.58, 0.44, 0.28], { uvStretch: true, emissive: 0.20 });
    for (const mz of [-1.7, 0.0, 1.7]) {
      addBox(baseWorld, 'solid', -23.50, 2.25, wz + mz, 0.08, 2.24, 0.10, darkTrim);
    }
    addBox(baseWorld, 'solid', -23.50, 2.55, wz, 0.08, 0.10, 5.20, darkTrim);
  }

  // Step 93 (Nano Banana 3 Noir): Forest-Green Enameled Corner Fascia, Dual Crimson/Green-Valance Awnings, Warm Glass Sconce Globes & Cantilevered Neon Blade Sign!
  const bistroGreen = [0.07, 0.21, 0.14];
  addBox(baseWorld, 'solid', -23.54, 5.14, cz,    0.22, 1.56, 20.6, bistroGreen);
  addBox(baseWorld, 'solid', cx,     5.14, 45.54, 20.6, 1.56, 0.22, bistroGreen);
  addBox(baseWorld, 'solid', -23.46, 5.94, cz,    0.34, 0.12, 20.8, brass);
  addBox(baseWorld, 'solid', cx,     5.94, 45.46, 20.8, 0.12, 0.34, brass);
  addBox(baseWorld, 'cafeAwning', -22.35, 3.64, cz,    2.8, 0.34, 18.2, [1, 1, 1], { uvTile: 3.5 });
  addBox(baseWorld, 'cafeAwning', cx,     3.64, 44.35, 18.2, 0.34, 2.8, [1, 1, 1], { uvTile: 3.5 });
  addBox(baseWorld, 'cafeSign', -23.42, 5.14, cz,    0.10, 1.38, 8.2, [1, 1, 1], { uvStretch: true, emissive: 0.96 });
  addBox(baseWorld, 'cafeSign', cx,     5.14, 45.42, 8.2,  1.38, 0.10, [1, 1, 1], { uvStretch: true, emissive: 0.96 });
  for (const sz of [53.4, 58.6]) {
    addBox(baseWorld, 'solid', -23.48, 3.05, sz, 0.24, 0.14, 0.14, darkTrim);
    addEllipsoid(baseWorld, 'solid', -23.22, 3.16, sz, 0.17, 0.19, 0.17, 0, [1.0, 0.88, 0.56], 1.0, 8, 5);
  }
  addLimbSegment(baseWorld, 'solid', [-23.5, 5.48, 46.2], [-21.1, 5.48, 46.2], 0.04, 0.04, 5, darkTrim);
  addLimbSegment(baseWorld, 'solid', [-23.5, 4.62, 46.2], [-21.1, 4.62, 46.2], 0.04, 0.04, 5, darkTrim);
  addBox(baseWorld, 'cafeBladeSign', -22.25, 5.05, 46.2, 2.25, 1.05, 0.16, [1, 1, 1], { uvStretch: true, emissive: 0.96 });

  // Step 93: 45°-Angled Wall Street Architectural Facade American Flags (Café Bellini, Broad St, Wall St & Emergency Stations!)
  const addFacadeFlag = (fx, fy, fz, dirX, dirZ) => {
    const dLen = Math.hypot(dirX, dirZ) || 1;
    const ux = dirX / dLen, uz = dirZ / dLen;
    const poleEnd = [fx + ux * 2.15, fy + 1.85, fz + uz * 2.15];
    addLimbSegment(baseWorld, 'solid', [fx, fy, fz], poleEnd, 0.035, 0.025, 6, [0.76, 0.78, 0.82]);
    addEllipsoid(baseWorld, 'solid', poleEnd[0], poleEnd[1] + 0.04, poleEnd[2], 0.075, 0.075, 0.075, 0, brass, 0.15, 6, 4);
    const fMidX = fx + ux * 1.48, fMidY = fy + 0.84, fMidZ = fz + uz * 1.48;
    const fYaw = Math.atan2(ux, uz);
    addBox(baseWorld, 'usFlag', fMidX, fMidY, fMidZ, 0.05, 1.15, 1.85, [1, 1, 1], { rotY: fYaw, uvStretch: true });
  };
  addFacadeFlag(-23.6, 6.2, 47.4,  1, 0);
  addFacadeFlag(-26.5, 6.2, 45.6,  0,-1);
  addFacadeFlag(-24.0, 5.8, 86.0,  1, 0);
  addFacadeFlag(  4.5, 5.8, 86.0, -1, 0);
  addFacadeFlag( 60.0, 5.8, 45.6,  0,-1);

  // Upper 2-Story Classic NYC Brownstone Tenement Shell (hidden in Int Cutaway so you see inside!)
  addBox(exteriorShell, 'solid', cx, 4.7, cz, 20.6, 0.35, 20.6, darkTrim);
  addBox(exteriorShell, 'cafeBrick', cx, 9.2, cz, 20.2, 8.8, 20.2, [0.95, 0.92, 0.90], { uvTile: 6 });
  addBox(exteriorShell, 'solid', cx, 13.75, cz, 21.0, 0.55, 21.0, [0.24, 0.21, 0.19]); // Ornamental NYC roof cornice
  // Sculpted 2-over-2 NYC Brownstone Tenement Windows w/ Limestone Lintels, Sills, Dark Timber Frames & Warm Interior Glow!
  const brownLintel = [0.56, 0.52, 0.46];
  for (const wy of [7.5, 11.0]) {
    for (const wz of [49.5, 53.8, 58.2, 62.5]) {
      const litW = ((wy > 9 ? 1 : 0) + Math.round(wz)) % 2 === 0;
      addBox(exteriorShell, 'solid', -23.80, wy + 1.04, wz, 0.22, 0.20, 1.56, brownLintel); // Stone lintel
      addBox(exteriorShell, 'solid', -23.80, wy - 1.02, wz, 0.24, 0.14, 1.52, brownLintel); // Stone sill
      addBox(exteriorShell, 'solid', -23.86, wy, wz, 0.10, 1.92, 1.36, darkTrim);           // Timber outer frame
      addBox(exteriorShell, 'solid', -23.82, wy, wz, 0.06, 1.72, 1.16, litW ? [0.88, 0.66, 0.36] : [0.14, 0.17, 0.22], { emissive: litW ? 0.58 : 0.05 });
      addBox(exteriorShell, 'solid', -23.79, wy, wz, 0.05, 0.07, 1.20, darkTrim);           // Sash meeting rail
      addBox(exteriorShell, 'solid', -23.79, wy, wz, 0.05, 1.76, 0.06, darkTrim);           // Vertical center mullion
    }
    for (const wx of [-40.5, -36.2, -31.8, -27.5]) {
      const litW = ((wy > 9 ? 1 : 0) + Math.round(Math.abs(wx))) % 2 === 1;
      addBox(exteriorShell, 'solid', wx, wy + 1.04, 45.80, 1.56, 0.20, 0.22, brownLintel);
      addBox(exteriorShell, 'solid', wx, wy - 1.02, 45.80, 1.52, 0.14, 0.24, brownLintel);
      addBox(exteriorShell, 'solid', wx, wy, 45.86, 1.36, 1.92, 0.10, darkTrim);
      addBox(exteriorShell, 'solid', wx, wy, 45.82, 1.16, 1.72, 0.06, litW ? [0.88, 0.66, 0.36] : [0.14, 0.17, 0.22], { emissive: litW ? 0.58 : 0.05 });
      addBox(exteriorShell, 'solid', wx, wy, 45.79, 1.20, 0.07, 0.05, darkTrim);
      addBox(exteriorShell, 'solid', wx, wy, 45.79, 0.06, 1.76, 0.05, darkTrim);
    }
  }
  // Step 74: Sculpted Art-Deco Brass & Bronze Ceiling Pendant Lamps inside Café Bellini (auto-hidden in Cutaway)
  for (const [lx, lz] of [[-28.0, 52.0], [-28.0, 60.0], [-39.5, 56.0]]) {
    const bronze = [0.20, 0.16, 0.13];
    // Brass ceiling canopy rose + slender downrod + decorative finial + knurled socket
    addCylinder(exteriorShell, 'solid', lx, 4.50, lz, 0.16, 0.18, 0.08, 12, brass);
    addCylinder(exteriorShell, 'solid', lx, 4.10, lz, 0.024, 0.024, 0.76, 8, brass);
    addEllipsoid(exteriorShell, 'solid', lx, 3.74, lz, 0.075, 0.065, 0.075, 0, brass, 0, 8, 5);
    // Flared dark-bronze dome shade + brushed-brass bottom lip + glowing warm Edison globe nestled beneath!
    addCylinder(exteriorShell, 'solid', lx, 3.63, lz, 0.13, 0.34, 0.18, 14, bronze);
    addCylinder(exteriorShell, 'solid', lx, 3.51, lz, 0.34, 0.44, 0.10, 14, bronze);
    addCylinder(exteriorShell, 'solid', lx, 3.455, lz, 0.445, 0.445, 0.024, 14, brass);
    addEllipsoid(exteriorShell, 'solid', lx, 3.47, lz, 0.13, 0.11, 0.13, 0, [1.0, 0.86, 0.56], 0.92, 10, 6);
  }

  // Step 73: Sculpted Italian Sidewalk Bistro Tables, Wrought-Iron Chairs & Terracotta Olive Topiary Planters (X=-21.4, sidewalk Y=0.24)
  {
    const iron = [0.13, 0.14, 0.16], terra = [0.56, 0.28, 0.18], terraDark = [0.42, 0.20, 0.13];
    const swY = 0.24;
    // Helper: Authentic wrought-iron café bistro chair with 4 splayed legs, footrest ring, velvet seat & arched spindle backrest!
    const addBistroChair = (chx, chz, backDirX) => {
      const seatY = swY + 0.46;
      // 4 slightly splayed wrought-iron legs from sidewalk (swY) to seat underside
      for (const [ox, oz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) {
        addLimbSegment(baseWorld, 'solid', [chx + ox * 1.15, swY, chz + oz * 1.15], [chx + ox * 0.92, seatY, chz + oz * 0.92], 0.017, 0.015, 6, iron);
      }
      // Circular iron stretcher ring bracing the legs
      for (let i = 0; i < 8; i++) {
        const a0 = (i / 8) * Math.PI * 2, a1 = ((i + 1) / 8) * Math.PI * 2;
        addLimbSegment(baseWorld, 'solid', [chx + Math.cos(a0) * 0.18, swY + 0.18, chz + Math.sin(a0) * 0.18], [chx + Math.cos(a1) * 0.18, swY + 0.18, chz + Math.sin(a1) * 0.18], 0.011, 0.011, 4, iron);
      }
      // Molded wood rim + plush crimson-velvet seat cushion
      addCylinder(baseWorld, 'solid', chx, seatY + 0.02, chz, 0.23, 0.22, 0.04, 12, mahog);
      addEllipsoid(baseWorld, 'solid', chx, seatY + 0.052, chz, 0.21, 0.036, 0.21, 0, velvet, 0, 10, 5);
      // Curved wrought-iron backrest posts + arched top hoop + 3 vertical spindles (facing away from table)
      const bx0 = chx + backDirX * 0.19;
      const bx1 = chx + backDirX * 0.24;
      for (const sz of [-0.16, 0.16]) {
        addLimbSegment(baseWorld, 'solid', [bx0, seatY + 0.02, chz + sz], [bx1, seatY + 0.44, chz + sz], 0.016, 0.014, 6, iron);
      }
      // Arched top backrest rail (5 segments) + mid horizontal crossbar + 3 slender spindles
      const hoop = [
        [bx1, seatY + 0.44, chz - 0.16], [bx1, seatY + 0.51, chz - 0.09],
        [bx1, seatY + 0.53, chz],        [bx1, seatY + 0.51, chz + 0.09],
        [bx1, seatY + 0.44, chz + 0.16]
      ];
      for (let i = 0; i < hoop.length - 1; i++) {
        addLimbSegment(baseWorld, 'solid', hoop[i], hoop[i + 1], 0.015, 0.015, 5, iron);
      }
      addLimbSegment(baseWorld, 'solid', [bx0 + backDirX * 0.02, seatY + 0.22, chz - 0.16], [bx0 + backDirX * 0.02, seatY + 0.22, chz + 0.16], 0.012, 0.012, 5, iron);
      for (const sz of [-0.08, 0.0, 0.08]) {
        const topH = sz === 0 ? 0.52 : 0.49;
        addLimbSegment(baseWorld, 'solid', [bx0 + backDirX * 0.02, seatY + 0.22, chz + sz], [bx1, seatY + topH, chz + sz], 0.010, 0.010, 4, iron);
      }
    };

    for (const tz of [49.5, 52.5, 60.5]) {
      const tx = -21.4;
      // 3-claw curved wrought-iron pedestal base + slender fluted center pole
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + 0.4;
        addLimbSegment(baseWorld, 'solid', [tx + Math.cos(a) * 0.34, swY + 0.02, tz + Math.sin(a) * 0.34], [tx, swY + 0.16, tz], 0.028, 0.042, 6, iron);
      }
      addCylinder(baseWorld, 'solid', tx, swY + 0.10, tz, 0.08, 0.14, 0.16, 10, iron);
      addCylinder(baseWorld, 'solid', tx, swY + 0.46, tz, 0.045, 0.055, 0.62, 10, iron);
      // Brass-rimmed white Carrara marble tabletop
      addCylinder(baseWorld, 'solid', tx, swY + 0.77, tz, 0.61, 0.61, 0.045, 16, brass);
      addCylinder(baseWorld, 'marble', tx, swY + 0.785, tz, 0.59, 0.59, 0.04, 16, cream);
      // Porcelain espresso saucer + tapered cup + crema + tiny brass menu card
      addCylinder(baseWorld, 'solid', tx + 0.16, swY + 0.812, tz + 0.12, 0.095, 0.075, 0.014, 10, [0.92, 0.91, 0.88]);
      addCylinder(baseWorld, 'solid', tx + 0.16, swY + 0.858, tz + 0.12, 0.055, 0.042, 0.082, 10, [0.95, 0.94, 0.90]);
      addCylinder(baseWorld, 'solid', tx + 0.16, swY + 0.896, tz + 0.12, 0.048, 0.048, 0.010, 8, [0.22, 0.11, 0.06]);
      addBox(baseWorld, 'solid', tx - 0.18, swY + 0.865, tz - 0.10, 0.025, 0.13, 0.10, [0.84, 0.78, 0.66], { rotY: 0.4 });
      addBox(baseWorld, 'solid', tx - 0.18, swY + 0.812, tz - 0.10, 0.045, 0.022, 0.11, brass, { rotY: 0.4 });
      // Pair of sculpted wrought-iron bistro chairs facing the table
      addBistroChair(tx - 0.86, tz, -1);
      addBistroChair(tx + 0.86, tz,  1);
    }

    // Step 107: Universal Default Sculpted Terracotta & Brass-Banded Olive Tree Planters flanking Café Bellini's doorway!
    for (const pz of [53.6, 58.4]) {
      addPottedPlant(baseWorld, -23.1, swY, pz, { scale: 1.04, pot: 'terracotta', style: 'olive', fairyLights: true, collide: true, seed: pz * 7 });
    }
  }

  // Step 75: Open-Concept Sculpted Italian Espresso Bar (X=-30.5, Z: 48.8..57.2) — Fixed Horizontal Footrail, Dual-Group Brass Espresso Machine, Open Pastry Case & Swivel Barstools!
  {
    const flY = 0.40, chrome = [0.76, 0.80, 0.85], iron = [0.13, 0.14, 0.16];
    // Panelled mahogany counter + brass kickplate + fluted front pilasters + brass-trimmed Carrara marble bar top
    addBox(baseWorld, 'woodPanel', -30.5, 0.95, 53.0, 1.15, 1.10, 8.4, [0.85, 0.78, 0.72], { collide: true, uvTile: 2.5 });
    addBox(baseWorld, 'solid',     -29.90, flY + 0.06, 53.0, 0.06, 0.12, 8.42, brass); // Lower brass kickplate
    for (let pz = 49.0; pz <= 57.0; pz += 1.6) {
      addBox(baseWorld, 'solid', -29.90, 0.96, pz, 0.08, 1.06, 0.12, mahog);
    }
    addBox(baseWorld, 'solid',  -30.5, 1.52, 53.0, 1.42, 0.04, 8.76, brass);
    addBox(baseWorld, 'marble', -30.5, 1.56, 53.0, 1.38, 0.10, 8.70, cream);
    // TRUE Horizontal Brushed-Brass Bar Footrail (replaces the accidental 8.2m vertical pole!)
    addLimbSegment(baseWorld, 'solid', [-29.74, flY + 0.18, 49.0], [-29.74, flY + 0.18, 57.0], 0.028, 0.028, 8, brass);
    for (let fz = 49.2; fz <= 56.8; fz += 1.9) {
      addLimbSegment(baseWorld, 'solid', [-29.74, flY, fz], [-29.74, flY + 0.18, fz], 0.020, 0.020, 6, brass);
      addLimbSegment(baseWorld, 'solid', [-29.92, flY + 0.18, fz], [-29.74, flY + 0.18, fz], 0.018, 0.018, 6, brass);
    }
    // 4 Classic Brass & Crimson-Velvet Swivel Barstools in front of the Espresso Bar
    for (const sz of [49.7, 51.5, 53.9, 55.9]) {
      const sx = -29.18;
      addCylinder(baseWorld, 'solid', sx, flY + 0.025, sz, 0.20, 0.24, 0.05, 10, iron);
      addCylinder(baseWorld, 'solid', sx, flY + 0.36, sz, 0.036, 0.046, 0.66, 8, iron);
      addCylinder(baseWorld, 'solid', sx, flY + 0.24, sz, 0.19, 0.19, 0.022, 10, brass); // Footrest ring
      addCylinder(baseWorld, 'solid', sx, flY + 0.70, sz, 0.22, 0.21, 0.04, 12, mahog);
      addEllipsoid(baseWorld, 'solid', sx, flY + 0.74, sz, 0.21, 0.045, 0.21, 0, velvet, 0, 10, 5);
      // Low curved brass & walnut barstool backrest (facing East away from counter)
      addLimbSegment(baseWorld, 'solid', [sx + 0.18, flY + 0.72, sz - 0.12], [sx + 0.22, flY + 0.94, sz - 0.12], 0.014, 0.014, 5, brass);
      addLimbSegment(baseWorld, 'solid', [sx + 0.18, flY + 0.72, sz + 0.12], [sx + 0.22, flY + 0.94, sz + 0.12], 0.014, 0.014, 5, brass);
      addBox(baseWorld, 'solid', sx + 0.22, flY + 0.95, sz, 0.045, 0.11, 0.30, mahog);
    }

    // Sculpted Italian Dual-Group Brass & Chrome Espresso Machine (Z = 52.3)
    const emY = 1.61, emX = -30.52, emZ = 52.3;
    addBox(baseWorld, 'solid', emX, emY + 0.04, emZ, 0.66, 0.08, 1.32, iron);          // Drip tray base
    addBox(baseWorld, 'solid', emX + 0.22, emY + 0.085, emZ, 0.20, 0.02, 1.24, chrome); // Stainless drip grate
    addBox(baseWorld, 'solid', emX - 0.08, emY + 0.34, emZ, 0.50, 0.54, 1.26, chrome);  // Brushed chrome chassis
    addBox(baseWorld, 'solid', emX + 0.18, emY + 0.44, emZ, 0.06, 0.32, 1.18, brass);   // Front brass fascia plate
    // Stepped domed brass boiler crown + iconic Italian eagle finial!
    addCylinder(baseWorld, 'solid', emX - 0.08, emY + 0.68, emZ, 0.20, 0.24, 0.16, 12, brass);
    addEllipsoid(baseWorld, 'solid', emX - 0.08, emY + 0.78, emZ, 0.18, 0.10, 0.18, 0, brass, 0, 10, 5);
    addEllipsoid(baseWorld, 'solid', emX - 0.08, emY + 0.90, emZ, 0.055, 0.075, 0.055, 0, brass, 0.2, 8, 4);
    // Twin brass groupheads, dark portafilter handles, steam wands & glowing pressure dial!
    for (const gz of [emZ - 0.32, emZ + 0.32]) {
      addCylinder(baseWorld, 'solid', emX + 0.24, emY + 0.36, gz, 0.075, 0.065, 0.12, 10, brass);
      addLimbSegment(baseWorld, 'solid', [emX + 0.26, emY + 0.30, gz], [emX + 0.44, emY + 0.27, gz], 0.022, 0.026, 6, iron); // Portafilter handle
      addLimbSegment(baseWorld, 'solid', [emX + 0.20, emY + 0.46, gz + 0.18], [emX + 0.30, emY + 0.16, gz + 0.22], 0.012, 0.010, 5, chrome); // Steam wand
    }
    addCylinder(baseWorld, 'solid', emX + 0.215, emY + 0.47, emZ, 0.065, 0.065, 0.02, 10, [0.96, 0.92, 0.80], 0.55); // Pressure gauge
    // Stacked porcelain demitasse cups on top warming tray
    for (const czOff of [-0.46, -0.34, 0.36, 0.48]) {
      addCylinder(baseWorld, 'solid', emX - 0.06, emY + 0.65, emZ + czOff, 0.045, 0.040, 0.07, 8, [0.95, 0.94, 0.90]);
    }

    // Vintage Brass Cash Register / Espresso POS Terminal (Z = 50.2)
    addBox(baseWorld, 'solid', -30.52, emY + 0.14, 50.2, 0.44, 0.28, 0.48, brass);
    addBox(baseWorld, 'solid', -30.34, emY + 0.28, 50.2, 0.12, 0.22, 0.42, [0.10, 0.12, 0.15]);
    addBox(baseWorld, 'solid', -30.28, emY + 0.30, 50.2, 0.04, 0.14, 0.34, [0.22, 0.86, 0.52], { emissive: 0.68 });

    // Sculpted Open-Frame Brass & Glass Cannoli / Pastry Display Case (Z = 55.2) — ZERO opaque white cube!
    const pcX = -30.48, pcZ = 55.2;
    addBox(baseWorld, 'solid', pcX, emY + 0.04, pcZ, 0.72, 0.08, 1.88, mahog);
    // 4 slender brass corner frame posts + top brass perimeter rails
    for (const ox of [-0.34, 0.34]) for (const oz of [-0.90, 0.90]) {
      addCylinder(baseWorld, 'solid', pcX + ox, emY + 0.32, pcZ + oz, 0.018, 0.018, 0.52, 6, brass);
    }
    addBox(baseWorld, 'solid', pcX, emY + 0.58, pcZ, 0.72, 0.03, 1.88, brass);
    // 2 Tiered Pastry Trays filled with golden Italian cannoli rolls & tarts!
    addBox(baseWorld, 'solid', pcX, emY + 0.11, pcZ, 0.58, 0.025, 1.66, [0.84, 0.80, 0.74]);
    addBox(baseWorld, 'solid', pcX, emY + 0.34, pcZ, 0.52, 0.022, 1.62, [0.84, 0.80, 0.74]);
    for (let pz = pcZ - 0.64; pz <= pcZ + 0.64; pz += 0.26) {
      // Golden Sicilian cannoli cylinders w/ cream ends on lower tray
      addLimbSegment(baseWorld, 'solid', [pcX - 0.12, emY + 0.155, pz], [pcX + 0.12, emY + 0.155, pz], 0.038, 0.038, 6, [0.76, 0.50, 0.22]);
      // Espresso tarts & biscotti on upper tray
      addCylinder(baseWorld, 'solid', pcX, emY + 0.38, pz, 0.085, 0.075, 0.055, 8, [0.64, 0.36, 0.16]);
      addEllipsoid(baseWorld, 'solid', pcX, emY + 0.415, pz, 0.065, 0.026, 0.065, 0, [0.94, 0.90, 0.80], 0, 6, 4);
    }
  }

  // Step 74: Sculpted Tufted Crimson-Velvet Banquette Booths, Cast-Iron Trestle Tables, Art-Deco Lamps & Wall Art (South Wall, floor Y=0.40)
  {
    const flY = 0.40, iron = [0.13, 0.14, 0.16], velDark = [0.42, 0.07, 0.10], velBright = [0.62, 0.12, 0.16];
    for (const bx of [-27.2, -31.8]) {
      // 1. Tufted Velvet Lounge Booth (recessed mahogany kickplate + contoured seat cushion + front bolster + vertical channeled backrest + walnut end wings!)
      addBox(baseWorld, 'solid', bx, flY + 0.18, 64.55, 3.06, 0.36, 0.72, mahog);
      addBox(baseWorld, 'solid', bx, flY + 0.42, 64.45, 3.08, 0.14, 0.84, velvet);
      // Smooth rounded front seat bolster running horizontally along the booth edge
      addLimbSegment(baseWorld, 'solid', [bx - 1.52, flY + 0.44, 64.04], [bx + 1.52, flY + 0.44, 64.04], 0.085, 0.085, 8, velBright);
      // Tall cushioned backrest framed in dark mahogany crown rail & side armrests
      addBox(baseWorld, 'solid', bx, flY + 0.92, 64.86, 3.16, 0.96, 0.24, velDark);
      addBox(baseWorld, 'solid', bx, flY + 1.43, 64.86, 3.28, 0.08, 0.30, mahog); // Top walnut crest rail
      // 6 vertical padded velvet tuft channels across the backrest!
      for (let ti = 0; ti < 6; ti++) {
        const tx = bx - 1.25 + ti * 0.50;
        addEllipsoid(baseWorld, 'solid', tx, flY + 0.94, 64.72, 0.23, 0.43, 0.085, 0, velvet, 0, 8, 5);
        addEllipsoid(baseWorld, 'solid', tx, flY + 1.38, 64.72, 0.025, 0.025, 0.025, 0, brass, 0.25, 5, 3); // Brass upholstery stud
      }
      // Sculpted dark-walnut booth end panels & curved armrests
      for (const sgn of [-1, 1]) {
        const ex = bx + sgn * 1.58;
        addBox(baseWorld, 'solid', ex, flY + 0.48, 64.46, 0.12, 0.96, 0.96, mahog);
        addLimbSegment(baseWorld, 'solid', [ex, flY + 0.68, 64.02], [ex, flY + 0.68, 64.86], 0.068, 0.068, 7, mahog);
      }
      colliders.push({ minX: bx - 1.66, maxX: bx + 1.66, minY: flY, maxY: flY + 1.5, minZ: 63.95, maxZ: 65.10 });

      // 2. Twin Cast-Iron Trestle Booth Table w/ Brass Edge Trim, Linen Runner, Espresso Cups & Sculpted Brass Table Lamp!
      const tz = 62.72;
      for (const ox of [-0.66, 0.66]) {
        // Flared cast-iron T-feet resting flush on the terrazzo floor (flY = 0.40)
        addBox(baseWorld, 'solid', bx + ox, flY + 0.035, tz, 0.14, 0.07, 0.86, iron);
        addCylinder(baseWorld, 'solid', bx + ox, flY + 0.38, tz, 0.048, 0.065, 0.68, 10, iron);
        addBox(baseWorld, 'solid', bx + ox, flY + 0.70, tz, 0.12, 0.05, 0.76, iron);
      }
      // Center iron stretcher bar linking the twin trestle pedestals
      addLimbSegment(baseWorld, 'solid', [bx - 0.66, flY + 0.22, tz], [bx + 0.66, flY + 0.22, tz], 0.026, 0.026, 6, iron);
      // Thick beveled mahogany tabletop + brushed-brass trim + cream linen runner
      addBox(baseWorld, 'solid', bx, flY + 0.75, tz, 2.26, 0.06, 1.14, brass);
      addBox(baseWorld, 'woodPanel', bx, flY + 0.77, tz, 2.20, 0.07, 1.08, [0.58, 0.36, 0.24], { uvTile: 2.0 });
      addBox(baseWorld, 'solid', bx, flY + 0.808, tz, 2.22, 0.012, 0.36, [0.88, 0.84, 0.76]); // Table runner

      // 3. Sculpted Art-Deco Brass Bistro Table Lamp (stepped brass base + turned stem + warm amber pleated shade + glowing bulb!)
      const ly = flY + 0.815;
      addCylinder(baseWorld, 'solid', bx, ly + 0.02, tz, 0.085, 0.115, 0.04, 12, brass);
      addCylinder(baseWorld, 'solid', bx, ly + 0.14, tz, 0.020, 0.026, 0.22, 8, brass);
      addEllipsoid(baseWorld, 'solid', bx, ly + 0.24, tz, 0.055, 0.050, 0.055, 0, [1.0, 0.86, 0.54], 0.94, 8, 5);
      addCylinder(baseWorld, 'solid', bx, ly + 0.30, tz, 0.10, 0.19, 0.15, 14, [0.92, 0.74, 0.40], 0.62);
      addCylinder(baseWorld, 'solid', bx, ly + 0.38, tz, 0.032, 0.032, 0.03, 8, brass);
      // Pair of porcelain espresso cups & saucers flanking the lamp
      for (const [cxOff, czOff] of [[-0.58, 0.22], [0.54, -0.20]]) {
        addCylinder(baseWorld, 'solid', bx + cxOff, ly + 0.008, tz + czOff, 0.085, 0.068, 0.014, 10, [0.92, 0.91, 0.88]);
        addCylinder(baseWorld, 'solid', bx + cxOff, ly + 0.048, tz + czOff, 0.050, 0.038, 0.074, 10, [0.95, 0.94, 0.90]);
        addCylinder(baseWorld, 'solid', bx + cxOff, ly + 0.082, tz + czOff, 0.042, 0.042, 0.008, 8, [0.22, 0.11, 0.06]);
      }

      // 4. Framed Vintage Gold-Leaf Artwork on the South Brick Wall above each booth
      addBox(baseWorld, 'solid', bx, flY + 2.35, 65.54, 1.56, 1.12, 0.07, brass);
      addBox(baseWorld, 'solid', bx, flY + 2.35, 65.51, 1.40, 0.96, 0.05, [0.16, 0.13, 0.11]);
      addBox(baseWorld, 'solid', bx, flY + 2.35, 65.49, 1.24, 0.80, 0.04, [0.32, 0.24, 0.18]);
    }
  }

  // Open-Concept Sightline -> Syndicate Poker Lounge (divider wall removed cleanly; subtle overhead mahogany beam!)
  addBox(exteriorShell, 'solid', -35.0, 4.42, cz, 0.34, 0.28, 19.6, mahog, { bottomFace: true });

  // Back-Room Syndicate Lounge: Burgundy Carpet + Emerald Poker Table + Gold Chips + Safe
  addBox(baseWorld, 'solid', -39.5, 0.42, cz, 7.6, 0.05, 10.4, [0.36, 0.08, 0.11]);
  addCylinder(baseWorld, 'solid', -39.5, 0.78, cz, 0.38, 0.56, 0.76, 10, mahog);
  addCylinder(baseWorld, 'solid', -39.5, 1.18, cz, 1.85, 1.85, 0.16, 14, mahog);
  addCylinder(baseWorld, 'solid', -39.5, 1.27, cz, 1.58, 1.58, 0.04, 14, felt); // Emerald poker felt
  colliders.push({ minX: -41.1, maxX: -37.9, minZ: 54.4, maxZ: 57.6, minY: 0.4, maxY: 1.5 });
  // Poker chip stacks + cash bundles on table
  addCylinder(baseWorld, 'solid', -39.1, 1.38, 55.6, 0.12, 0.12, 0.18, 8, [0.96, 0.78, 0.22], 0.35);
  addCylinder(baseWorld, 'solid', -39.9, 1.36, 56.4, 0.12, 0.12, 0.14, 8, [0.88, 0.18, 0.20], 0.25);
  addBox(baseWorld, 'solid', -39.5, 1.33, 55.9, 0.34, 0.09, 0.20, [0.16, 0.58, 0.26]); // Cash stack
  // Step 76: Café Bellini Interior Architectural Baseboards & Ceiling Crown Molding (clean floor-to-wall outlines!)
  {
    const sk = [0.16, 0.10, 0.08], flY = 0.40;
    addBox(baseWorld, 'solid', -43.54, flY + 0.09, cz, 0.14, 0.18, 19.6, sk);
    addBox(baseWorld, 'solid', cx, flY + 0.09, 46.46, 19.6, 0.18, 0.14, sk);
    addBox(baseWorld, 'solid', cx, flY + 0.09, 65.54, 19.6, 0.18, 0.14, sk);
    addBox(baseWorld, 'solid', -24.46, flY + 0.09, 49.9, 0.14, 0.18, 7.2, sk);
    addBox(baseWorld, 'solid', -24.46, flY + 0.09, 62.1, 0.14, 0.18, 7.2, sk);
    // Subtle dark floor-wall AO outline strips grounding the brick perimeter
    addBox(baseWorld, 'solid', -43.42, flY + 0.008, cz, 0.18, 0.014, 19.6, [0.05, 0.04, 0.04]);
    addBox(baseWorld, 'solid', cx, flY + 0.008, 46.58, 19.6, 0.014, 0.18, [0.05, 0.04, 0.04]);
    addBox(baseWorld, 'solid', cx, flY + 0.008, 65.42, 19.6, 0.014, 0.18, [0.05, 0.04, 0.04]);
    // Ceiling crown molding
    addBox(exteriorShell, 'solid', -43.50, 4.48, cz, 0.22, 0.18, 19.6, sk);
    addBox(exteriorShell, 'solid', cx, 4.48, 46.50, 19.6, 0.18, 0.22, sk);
    addBox(exteriorShell, 'solid', cx, 4.48, 65.50, 19.6, 0.18, 0.22, sk);
  }

  // Step 76: Sculpted Antique Syndicate Cast-Iron Armored Safe (NW corner X=-42.6, Z=48.2 — unmistakable bank vault!)
  {
    const sx = -42.6, sz = 48.2, flY = 0.40;
    const safeBody = [0.14, 0.16, 0.19], safeDoor = [0.10, 0.12, 0.15], steelTrim = [0.24, 0.27, 0.31];
    // Grounded dark floor contact-shadow pad + 4 cast-iron claw feet
    addBox(baseWorld, 'solid', sx, flY + 0.008, sz, 1.66, 0.014, 1.56, [0.04, 0.04, 0.05]);
    for (const ox of [-0.56, 0.56]) for (const oz of [-0.52, 0.52]) {
      addCylinder(baseWorld, 'solid', sx + ox, flY + 0.07, sz + oz, 0.09, 0.12, 0.14, 8, [0.09, 0.10, 0.12]);
    }
    // Heavy riveted safe cabinet + beveled corner armor rails + top cornice crown
    addBox(baseWorld, 'solid', sx, flY + 0.84, sz, 1.42, 1.42, 1.32, safeBody, { collide: true });
    addBox(baseWorld, 'solid', sx, flY + 1.57, sz, 1.50, 0.08, 1.40, steelTrim);
    addBox(baseWorld, 'solid', sx, flY + 0.14, sz, 1.48, 0.08, 1.38, steelTrim);
    for (const ox of [-0.70, 0.70]) for (const oz of [-0.65, 0.65]) {
      addBox(baseWorld, 'solid', sx + ox, flY + 0.85, sz + oz, 0.06, 1.44, 0.06, steelTrim);
    }
    // Recessed East-facing (+X) vault door plate w/ gold pinstripe border & heavy brass hinges!
    const dx = sx + 0.725;
    addBox(baseWorld, 'solid', dx, flY + 0.85, sz, 0.05, 1.18, 1.08, brass);
    addBox(baseWorld, 'solid', dx + 0.015, flY + 0.85, sz, 0.04, 1.10, 1.00, safeDoor);
    // 2 heavy cylindrical brass hinges on the North edge of the vault door
    for (const hy of [0.46, 1.24]) {
      addCylinder(baseWorld, 'solid', dx + 0.03, flY + hy, sz - 0.54, 0.042, 0.042, 0.16, 8, brass);
    }
    // True VERTICAL 4-spoke brushed-brass vault wheel facing East (+X) + brass combination dial + top brass nameplate!
    const wy = flY + 0.82, wz = sz + 0.06;
    addLimbSegment(baseWorld, 'solid', [dx + 0.02, wy, wz], [dx + 0.11, wy, wz], 0.052, 0.048, 8, brass);
    for (let si = 0; si < 4; si++) {
      const a = (si / 4) * Math.PI * 2 + 0.35;
      addLimbSegment(baseWorld, 'solid', [dx + 0.10, wy, wz], [dx + 0.10, wy + Math.sin(a) * 0.24, wz + Math.cos(a) * 0.24], 0.018, 0.015, 5, brass);
    }
    for (let i = 0; i < 12; i++) {
      const a0 = (i / 12) * Math.PI * 2, a1 = ((i + 1) / 12) * Math.PI * 2;
      addLimbSegment(baseWorld, 'solid', [dx + 0.10, wy + Math.sin(a0) * 0.24, wz + Math.cos(a0) * 0.24], [dx + 0.10, wy + Math.sin(a1) * 0.24, wz + Math.cos(a1) * 0.24], 0.018, 0.018, 5, brass);
    }
    // Combination dial above-left of wheel + nameplate plaque + stacked gold bullion & ledger on top of safe
    addLimbSegment(baseWorld, 'solid', [dx + 0.02, flY + 1.12, sz - 0.22], [dx + 0.07, flY + 1.12, sz - 0.22], 0.065, 0.058, 10, [0.76, 0.78, 0.82]);
    addBox(baseWorld, 'solid', dx + 0.035, flY + 1.32, sz, 0.02, 0.10, 0.56, brass);
    addBox(baseWorld, 'solid', sx - 0.10, flY + 1.65, sz - 0.18, 0.42, 0.08, 0.56, [0.36, 0.12, 0.12], { rotY: 0.25 }); // Leather syndicate ledger
    addBox(baseWorld, 'solid', sx + 0.22, flY + 1.64, sz + 0.24, 0.24, 0.08, 0.12, [0.92, 0.74, 0.22], { rotY: -0.2 }); // Gold bar
    addBox(baseWorld, 'solid', sx + 0.22, flY + 1.64, sz + 0.40, 0.24, 0.08, 0.12, [0.92, 0.74, 0.22], { rotY: -0.1 });
  }

  // Step 76: Sculpted Italian Walnut Credenza & Co-Lo Fiber Docking Tray (SW corner X=-42.8, Z=62.5)
  {
    const cx0 = -42.8, cz0 = 62.5, flY = 0.40;
    addBox(baseWorld, 'solid', cx0, flY + 0.008, cz0, 1.28, 0.014, 3.38, [0.04, 0.04, 0.05]); // Floor contact shadow pad
    for (const ox of [-0.42, 0.42]) for (const oz of [-1.42, 1.42]) {
      addCylinder(baseWorld, 'solid', cx0 + ox, flY + 0.10, cz0 + oz, 0.045, 0.032, 0.20, 7, mahog);
      addCylinder(baseWorld, 'solid', cx0 + ox, flY + 0.025, cz0 + oz, 0.034, 0.032, 0.05, 7, brass);
    }
    addBox(baseWorld, 'woodPanel', cx0, flY + 0.56, cz0, 1.04, 0.76, 3.16, [0.76, 0.64, 0.54], { collide: true, uvTile: 2.0 });
    addBox(baseWorld, 'solid',  cx0, flY + 0.96, cz0, 1.12, 0.04, 3.24, brass);
    addBox(baseWorld, 'marble', cx0, flY + 0.99, cz0, 1.08, 0.05, 3.20, cream);
    // 3 recessed front cabinet doors facing East (+X) with brass knobs!
    for (const doz of [-0.96, 0.0, 0.96]) {
      addBox(baseWorld, 'solid', cx0 + 0.53, flY + 0.56, cz0 + doz, 0.03, 0.60, 0.84, mahog);
      addEllipsoid(baseWorld, 'solid', cx0 + 0.56, flY + 0.58, cz0 + doz - 0.30, 0.025, 0.025, 0.025, 0, brass, 0.15, 6, 4);
    }
    // Glowing Cyan Optical Fiber Docking Tray on top so players immediately spot the Co-Lo Fiber pickup!
    addBox(baseWorld, 'solid', -42.5, flY + 1.03, cz0, 0.48, 0.04, 0.68, [0.10, 0.14, 0.20]);
    addBox(baseWorld, 'solid', -42.5, flY + 1.055, cz0, 0.42, 0.015, 0.62, [0.00, 0.86, 1.00], { emissive: 0.65 });
  }
  addPickup('fiber', -42.4, 1.65, 62.5, 'SYNDICATE CO-LO FIBER');
  buildingFootprints.push({ x: cx, z: cz, w: 20, d: 20, h: 14 });
}

// =========================================================================
// 6C. PLAYER SPAWN APARTMENT — 40 BROAD ST LOFT 4B (X: 5..23, Z: 76..96, Y=14.0m)
// Panoramic 4th-floor Wall Street Loft overlooking QuantInvests HQ, Federal
// Reserve Bullion Vault, NYSE Complex & Café Bellini Mobster Corner!
// =========================================================================
function buildPlayerApartment() {
  const ax = 14, az = 86, flY = 14.0;
  const darkSteel = [0.16, 0.19, 0.23], walnut = [0.34, 0.21, 0.13], brass = [0.86, 0.70, 0.30];
  const cream = [0.92, 0.89, 0.83], slate = [0.24, 0.27, 0.32], crimson = [0.64, 0.14, 0.18];

  // Lower 3-Story Classic Financial District Limestone & Brick Base (Y: 0..13.8m)
  addBox(baseWorld, 'towerWin', ax, 6.9, az, 18.0, 13.8, 20.0, [0.84, 0.80, 0.75], { collide: true, uvTile: 8 });

  // Ground-Floor 40 Broad St Pre-War Luxury Residential Entrance Portal & Anchored Marquee Canopy (West face X=5.0, Z=86.0)
  {
    const swY = 0.24;
    const bronze = [0.22, 0.17, 0.12], darkBronze = [0.13, 0.11, 0.09], limestone = [0.84, 0.80, 0.72];
    const granite = [0.28, 0.29, 0.31], warmBrass = [0.84, 0.68, 0.32], lobbyGlass = [0.32, 0.24, 0.15];
    // 1. Grounded contact shadow pad, carved granite threshold step, brass nosing & recessed entry mat
    addBox(baseWorld, 'solid', 4.35, swY + 0.008, az, 1.48, 0.014, 5.45, [0.10, 0.11, 0.12]);
    addBox(baseWorld, 'solid', 4.70, swY + 0.075, az, 0.76, 0.15, 3.64, granite);
    addBox(baseWorld, 'solid', 4.33, swY + 0.145, az, 0.05, 0.03, 3.65, warmBrass); // Brass step nosing
    addBox(baseWorld, 'solid', 4.58, swY + 0.162, az, 0.44, 0.024, 1.98, [0.15, 0.13, 0.12]); // Ribbed welcome mat
    addBox(baseWorld, 'solid', 4.58, swY + 0.166, az, 0.36, 0.022, 1.88, [0.52, 0.41, 0.20]); // Gold mat inlay border
    addBox(baseWorld, 'solid', 4.58, swY + 0.170, az, 0.32, 0.022, 1.82, [0.17, 0.14, 0.13]); // Inner mat field

    // 2. Monumental fluted limestone pilasters, plinth bases, stepped capitals & carved lintel architrave
    for (const s of [-1, 1]) {
      const pz = az + s * 1.86;
      addBox(baseWorld, 'solid', 4.76, swY + 0.26, pz, 0.56, 0.52, 0.64, granite); // Plinth base
      addBox(baseWorld, 'marble', 4.78, swY + 2.08, pz, 0.48, 3.16, 0.54, limestone, { uvTile: 4 }); // Limestone shaft
      addBox(baseWorld, 'solid', 4.53, swY + 2.08, pz, 0.04, 2.94, 0.10, [0.68, 0.64, 0.56]); // Center flute relief
      addBox(baseWorld, 'solid', 4.75, swY + 3.74, pz, 0.56, 0.24, 0.64, limestone); // Stepped Art-Deco capital
      addBox(baseWorld, 'solid', 4.86, swY + 1.92, az + s * 1.50, 0.30, 3.52, 0.14, darkBronze); // Inner bronze jamb reveal
    }
    // Carved limestone entablature & header lintel bridging the pilasters
    addBox(baseWorld, 'marble', 4.76, swY + 4.02, az, 0.54, 0.42, 4.46, limestone, { uvTile: 5 });
    addBox(baseWorld, 'solid', 4.72, swY + 4.26, az, 0.62, 0.10, 4.62, [0.76, 0.72, 0.64]); // Cornice molding

    // 3. Recessed warm-lit lobby vestibule backing & twin sculpted bronze-framed glass double doors
    addBox(baseWorld, 'solid', 4.97, swY + 1.94, az, 0.10, 3.56, 2.92, [0.14, 0.10, 0.07]); // Deep dark vestibule shadow
    addBox(baseWorld, 'solid', 4.94, swY + 1.94, az, 0.06, 3.24, 2.58, [0.88, 0.66, 0.34], { emissive: 0.34 }); // Warm interior lobby light glow
    // Outer bronze door frame head & center astragal mullion
    addBox(baseWorld, 'solid', 4.84, swY + 3.64, az, 0.16, 0.14, 2.92, darkBronze); // Top transom head
    addBox(baseWorld, 'solid', 4.84, swY + 2.74, az, 0.18, 0.14, 2.88, darkBronze); // Transom divider bar
    addBox(baseWorld, 'solid', 4.84, swY + 1.44, az, 0.14, 2.54, 0.08, darkBronze); // Center double-door astragal
    // Twin hinged double-door leaves (Left/North & Right/South)
    for (const s of [-1, 1]) {
      const dz = az + s * 0.71;
      // Warm-tinted bronze lobby glass pane recessed in leaf
      addBox(baseWorld, 'solid', 4.89, swY + 1.62, dz, 0.05, 2.02, 1.18, lobbyGlass, { emissive: 0.16 });
      // Perimeter bronze stiles, bottom kickplate & mid-rail
      addBox(baseWorld, 'solid', 4.85, swY + 1.44, dz - 0.61, 0.12, 2.54, 0.11, bronze); // North stile
      addBox(baseWorld, 'solid', 4.85, swY + 1.44, dz + 0.61, 0.12, 2.54, 0.11, bronze); // South stile
      addBox(baseWorld, 'solid', 4.85, swY + 2.61, dz, 0.12, 0.14, 1.32, bronze); // Top rail
      addBox(baseWorld, 'solid', 4.85, swY + 0.44, dz, 0.13, 0.56, 1.32, bronze); // Solid lower door kick panel
      addBox(baseWorld, 'solid', 4.80, swY + 0.34, dz, 0.04, 0.32, 1.12, warmBrass); // Brushed-brass kickplate
      addBox(baseWorld, 'solid', 4.84, swY + 1.24, dz, 0.13, 0.10, 1.28, bronze); // Horizontal lock mid-rail
      // Decorative vertical bronze glass mullion & diamond transom detail
      addBox(baseWorld, 'solid', 4.85, swY + 1.92, dz, 0.06, 1.28, 0.045, darkBronze);
      addBox(baseWorld, 'solid', 4.85, swY + 1.92, dz, 0.06, 0.045, 1.16, darkBronze);
      // Sculpted vertical brushed-brass push/pull door handle with top & bottom standoffs!
      const hz = az + s * 0.16;
      addBox(baseWorld, 'solid', 4.73, swY + 1.56, hz, 0.14, 0.045, 0.045, warmBrass); // Top standoff
      addBox(baseWorld, 'solid', 4.73, swY + 1.06, hz, 0.14, 0.045, 0.045, warmBrass); // Bottom standoff
      addCylinder(baseWorld, 'solid', 4.66, swY + 1.31, hz, 0.026, 0.026, 0.58, 8, warmBrass); // Vertical brass pull bar
      addCylinder(baseWorld, 'solid', 4.66, swY + 1.61, hz, 0.032, 0.022, 0.04, 8, warmBrass); // Top finial
      addCylinder(baseWorld, 'solid', 4.66, swY + 1.01, hz, 0.022, 0.032, 0.04, 8, warmBrass); // Bottom finial
    }
    // 4-Pane Illuminated Art-Deco Glass Transom Window above doors
    addBox(baseWorld, 'solid', 4.90, swY + 3.19, az, 0.05, 0.78, 2.78, [0.96, 0.78, 0.44], { emissive: 0.48 });
    for (const tz of [-0.90, 0.0, 0.90]) {
      addBox(baseWorld, 'solid', 4.85, swY + 3.19, az + tz, 0.10, 0.80, 0.06, darkBronze);
    }

    // 4. Physically Supported Stepped Art-Deco Marquee Canopy + "40 BROAD STREET" Plaque + Angled Tie-Rods + Downlights
    addBox(baseWorld, 'solid', 3.98, swY + 3.74, az, 2.08, 0.38, 4.46, darkSteel, { bottomFace: true }); // Main canopy fascia
    addBox(baseWorld, 'solid', 4.04, swY + 3.98, az, 1.94, 0.12, 4.30, [0.12, 0.14, 0.18]); // Stepped roof cap
    addBox(baseWorld, 'solid', 3.98, swY + 3.57, az, 2.12, 0.04, 4.50, warmBrass); // Lower brass pinstripe trim
    addBox(baseWorld, 'solid', 3.98, swY + 3.91, az, 2.12, 0.04, 4.50, warmBrass); // Upper brass pinstripe trim
    // Crisp "40 BROAD STREET • RESIDENCES" Front Marquee Plaque (West-facing)
    addBox(baseWorld, 'apt40Sign', 2.93, swY + 3.74, az, 0.04, 0.34, 3.56, [1, 1, 1], { uvStretch: true, emissive: 0.24 });
    // Twin Angled Forged-Iron Suspension Tie-Rods anchoring outer canopy corners to limestone facade!
    for (const s of [-1, 1]) {
      const rz = az + s * 1.96;
      addLimbSegment(baseWorld, 'solid', [3.14, swY + 3.96, rz], [4.96, swY + 5.14, rz], 0.032, 0.032, 8, [0.15, 0.17, 0.20]);
      addCylinder(baseWorld, 'solid', 3.14, swY + 3.96, rz, 0.07, 0.07, 0.06, 8, warmBrass); // Canopy clevis pin
      addBox(baseWorld, 'solid', 4.95, swY + 5.14, rz, 0.10, 0.22, 0.22, warmBrass); // Wall anchor rosette
    }
    // 3 Recessed Warm Under-Canopy Downlight Pucks
    for (const dz of [-1.25, 0.0, 1.25]) {
      addCylinder(baseWorld, 'solid', 4.10, swY + 3.54, az + dz, 0.13, 0.13, 0.04, 10, darkBronze);
      addCylinder(baseWorld, 'solid', 4.10, swY + 3.52, az + dz, 0.09, 0.09, 0.03, 10, [1.0, 0.88, 0.62], 0.92);
    }

    // 5. Flanking Art-Deco Bronze Wall Lantern Sconces & Sleek Brushed-Steel Keycard/Intercom Call Panel
    for (const s of [-1, 1]) {
      const sz = az + s * 1.86;
      addBox(baseWorld, 'solid', 4.53, swY + 2.28, sz, 0.06, 0.44, 0.18, darkBronze); // Wall backplate
      addBox(baseWorld, 'solid', 4.44, swY + 2.48, sz, 0.18, 0.05, 0.18, warmBrass); // Lantern cap
      addBox(baseWorld, 'solid', 4.44, swY + 2.08, sz, 0.18, 0.05, 0.18, warmBrass); // Lantern base
      addCylinder(baseWorld, 'solid', 4.44, swY + 2.28, sz, 0.065, 0.065, 0.34, 8, [1.0, 0.84, 0.48], 0.88); // Warm glass globe
    }
    // Sleek Recessed Brushed-Steel Intercom / RFID Keycard Reader at hand height (replaces floating cyan cube!)
    addBox(baseWorld, 'solid', 4.53, swY + 1.32, az - 1.66, 0.06, 0.34, 0.20, [0.58, 0.62, 0.66]); // Brushed-steel housing
    addBox(baseWorld, 'solid', 4.49, swY + 1.37, az - 1.66, 0.025, 0.12, 0.13, [0.10, 0.14, 0.18]); // Intercom speaker/screen
    addBox(baseWorld, 'solid', 4.49, swY + 1.24, az - 1.66, 0.025, 0.05, 0.09, [0.04, 0.90, 0.86], { emissive: 0.90 }); // Crisp RFID status LED

    // 6. Step 107: Twin Universal Default Grounded Limestone Urn Boxwood Planters flanking 40 Broad St entrance!
    for (const s of [-1, 1]) {
      const pz = az + s * 2.50;
      addPottedPlant(baseWorld, 4.44, swY, pz, { scale: 0.94, pot: 'limestone', style: 'boxwood', seed: pz * 11 });
    }
  }

  // 4th-Floor Panoramic Loft Floor Slab (Y = 14.0m) + Warm Hardwood Flooring
  addBox(baseWorld, 'woodPanel', ax, flY - 0.18, az, 18.2, 0.36, 20.2, [0.96, 0.90, 0.82], { uvTile: 4.5, bottomFace: true });
  floorZones.push({ minX: 5.2, maxX: 22.8, minZ: 76.2, maxZ: 95.8, y0: flY, y1: flY, axis: null });

  // Solid Back South Wall (Z=95.8) & Partial West Wall (X=5.2, with NW corner window looking at Café Bellini & NYSE!)
  addBox(baseWorld, 'marble', ax, flY + 2.2, 95.8, 18.2, 4.4, 0.55, cream, { collide: true, uvTile: 6 });
  addBox(baseWorld, 'marble', 5.2, flY + 2.2, 90.0, 0.55, 4.4, 11.8, cream, { collide: true, uvTile: 5 });
  // Architectural Dark-Walnut Baseboards, Floor-Edge Shadow Trim & Crown Molding along Solid Walls
  const darkWalnut = [0.22, 0.14, 0.09], softShadow = [0.09, 0.08, 0.08], warmBrass = [0.84, 0.68, 0.30];
  addBox(baseWorld, 'solid', ax, flY + 0.09, 95.48, 17.6, 0.18, 0.08, darkWalnut); // South baseboard
  addBox(baseWorld, 'solid', ax, flY + 0.008, 95.40, 17.6, 0.014, 0.14, softShadow); // South floor crease
  addBox(baseWorld, 'solid', ax, flY + 4.28, 95.46, 17.6, 0.16, 0.12, darkWalnut); // South crown molding
  addBox(baseWorld, 'solid', 5.52, flY + 0.09, 90.0, 0.08, 0.18, 11.4, darkWalnut); // West baseboard
  addBox(baseWorld, 'solid', 5.60, flY + 0.008, 90.0, 0.14, 0.014, 11.4, softShadow); // West floor crease
  addBox(baseWorld, 'solid', 5.54, flY + 4.28, 90.0, 0.12, 0.16, 11.4, darkWalnut); // West crown molding

  // Floor-to-Ceiling Panoramic Open Corner View (North Z=76.2 -> NYSE/HQ/Fed Reserve, East X=22.8 -> HQ/Fed, NW X=5.2 -> Café Bellini!)
  // Low waist-high architectural parapet + warm walnut window sills + slim steel mullions & invisible safety colliders!
  addBox(baseWorld, 'solid', ax, flY + 0.45, 76.2, 18.2, 0.90, 0.36, darkSteel, { collide: true });
  addBox(baseWorld, 'solid', ax, flY + 0.92, 76.28, 18.0, 0.06, 0.44, walnut); // North walnut window sill
  addBox(baseWorld, 'solid', 22.8, flY + 0.45, az, 0.36, 0.90, 20.0, darkSteel, { collide: true });
  addBox(baseWorld, 'solid', 22.72, flY + 0.92, az, 0.44, 0.06, 19.8, walnut); // East walnut window sill
  addBox(baseWorld, 'solid', 5.2, flY + 0.45, 80.2, 0.36, 0.90, 8.2, darkSteel, { collide: true });
  addBox(baseWorld, 'solid', 5.28, flY + 0.92, 80.2, 0.44, 0.06, 8.0, walnut); // NW walnut window sill
  // Slim vertical structural pillars + Manhattan industrial-luxury steel window mullions, transom bars & roller-shade valances!
  for (const [px, pz] of [[5.2, 76.2], [11.2, 76.2], [17.2, 76.2], [22.8, 76.2], [22.8, 82.8], [22.8, 89.4], [22.8, 95.8]]) {
    addBox(baseWorld, 'solid', px, flY + 2.2, pz, 0.36, 4.4, 0.36, darkSteel);
  }
  // Fine vertical loft steel window muntins (between structural columns) so the skyline is framed like real NYC loft windows
  for (const mx of [8.2, 14.2, 20.0]) {
    addBox(baseWorld, 'solid', mx, flY + 2.58, 76.22, 0.08, 3.24, 0.12, darkSteel);
  }
  for (const mz of [79.5, 86.1, 92.6]) {
    addBox(baseWorld, 'solid', 22.78, flY + 2.58, mz, 0.12, 3.24, 0.08, darkSteel);
  }
  addBox(baseWorld, 'solid', 5.22, flY + 2.58, 80.2, 0.12, 3.24, 0.08, darkSteel);
  // Horizontal upper transom bar & recessed roller-shade valances at Y=flY+3.32 & Y=flY+4.04
  addBox(baseWorld, 'solid', ax, flY + 3.34, 76.22, 17.6, 0.07, 0.12, darkSteel);
  addBox(baseWorld, 'solid', 22.78, flY + 3.34, az, 0.12, 0.07, 19.4, darkSteel);
  addBox(baseWorld, 'solid', 5.22, flY + 3.34, 80.2, 0.12, 0.07, 8.0, darkSteel);
  addBox(baseWorld, 'solid', ax, flY + 4.02, 76.34, 17.4, 0.16, 0.14, [0.22, 0.24, 0.27]); // North roller-shade valance
  addBox(baseWorld, 'solid', 22.66, flY + 4.02, az, 0.14, 0.16, 19.2, [0.22, 0.24, 0.27]); // East roller-shade valance
  addBox(baseWorld, 'solid', 5.34, flY + 4.02, 80.2, 0.14, 0.16, 7.8, [0.22, 0.24, 0.27]); // NW roller-shade valance
  addBox(baseWorld, 'solid', ax, flY + 4.22, 76.2, 18.0, 0.22, 0.34, darkSteel);
  addBox(baseWorld, 'solid', 22.8, flY + 4.22, az, 0.34, 0.22, 19.8, darkSteel);
  addBox(baseWorld, 'solid', 5.2, flY + 4.22, 80.2, 0.34, 0.22, 8.2, darkSteel);
  colliders.push({ minX: 5.0, maxX: 23.0, minZ: 75.8, maxZ: 76.5, minY: flY, maxY: flY + 4.4 });
  colliders.push({ minX: 22.5, maxX: 23.2, minZ: 76.0, maxZ: 96.0, minY: flY, maxY: flY + 4.4 });
  colliders.push({ minX: 4.8, maxX: 5.5, minZ: 76.0, maxZ: 84.4, minY: flY, maxY: flY + 4.4 });

  // Roof, Exposed Loft Ceiling Beams & Sculpted Brass Linear Pendants (in exteriorShell so Int Cutaway opens the loft!)
  addBox(exteriorShell, 'solid', ax, flY + 4.55, az, 18.8, 0.48, 20.8, [0.22, 0.24, 0.28], { bottomFace: true });
  for (const bz of [80.0, 86.0, 91.5]) {
    addBox(exteriorShell, 'solid', ax, flY + 4.22, bz, 17.6, 0.22, 0.26, darkWalnut);
  }
  for (const [lx, lz] of [[10.5, 82.0], [17.5, 82.0], [14.0, 89.2]]) {
    // Suspended brushed-brass linear pendant fixture w/ twin suspension rods & warm diffuser
    addCylinder(exteriorShell, 'solid', lx - 0.78, flY + 4.06, lz, 0.018, 0.018, 0.44, 6, warmBrass);
    addCylinder(exteriorShell, 'solid', lx + 0.78, flY + 4.06, lz, 0.018, 0.018, 0.44, 6, warmBrass);
    addBox(exteriorShell, 'solid', lx, flY + 3.84, lz, 2.05, 0.09, 0.16, darkSteel);
    addBox(exteriorShell, 'solid', lx, flY + 3.84, lz, 2.10, 0.03, 0.18, warmBrass);
    addBox(exteriorShell, 'solid', lx, flY + 3.79, lz, 1.92, 0.04, 0.11, [1.0, 0.90, 0.68], { emissive: 0.92 });
  }

  // Apartment Elevator Portal (SW Interior Wall X=7.8, Z=95.2 -> Ride Down to Broad St [E]!)
  addBox(baseWorld, 'solid', 7.8, flY + 1.85, 95.38, 3.05, 3.70, 0.40, darkSteel);
  addBox(baseWorld, 'solid', 7.8, flY + 1.72, 95.22, 2.48, 3.32, 0.12, [0.10, 0.11, 0.13]);
  addBox(baseWorld, 'solid', 7.20, flY + 1.66, 95.14, 1.14, 3.24, 0.08, [0.52, 0.43, 0.24]);
  addBox(baseWorld, 'solid', 8.40, flY + 1.66, 95.14, 1.14, 3.24, 0.08, [0.52, 0.43, 0.24]);
  addBox(baseWorld, 'solid', 7.80, flY + 1.66, 95.11, 0.04, 3.24, 0.04, [0.12, 0.10, 0.08]);
  addBox(baseWorld, 'solid', 7.80, flY + 3.48, 95.12, 2.74, 0.26, 0.14, brass);
  addBox(baseWorld, 'solid', 7.80, flY + 3.48, 95.04, 0.44, 0.12, 0.04, [0.10, 0.14, 0.18]);
  addBox(baseWorld, 'solid', 7.80, flY + 3.48, 95.01, 0.22, 0.06, 0.02, [1.0, 0.78, 0.30], { emissive: 0.90 });
  addBox(baseWorld, 'solid', 9.48, flY + 1.32, 95.14, 0.18, 0.32, 0.06, [0.62, 0.65, 0.68]);
  addBox(baseWorld, 'solid', 9.48, flY + 1.37, 95.10, 0.06, 0.06, 0.03, [0.05, 0.90, 0.88], { emissive: 0.92 });
  addBox(baseWorld, 'solid', 9.48, flY + 1.26, 95.10, 0.06, 0.06, 0.03, [0.95, 0.75, 0.28], { emissive: 0.65 });
  // Foyer woven welcome runner & tall brass-framed entryway mirror on West wall
  addBox(baseWorld, 'solid', 7.8, flY + 0.015, 93.7, 2.6, 0.025, 1.35, [0.22, 0.24, 0.28]);
  addBox(baseWorld, 'solid', 7.8, flY + 0.019, 93.7, 2.38, 0.025, 1.14, [0.58, 0.46, 0.24]);
  addBox(baseWorld, 'solid', 7.8, flY + 0.022, 93.7, 2.28, 0.025, 1.04, [0.25, 0.27, 0.31]);
  addBox(baseWorld, 'solid', 5.52, flY + 1.48, 93.6, 0.07, 2.18, 0.96, warmBrass); // Tall mirror brass frame
  addBox(baseWorld, 'solid', 5.56, flY + 1.48, 93.6, 0.03, 2.04, 0.84, [0.68, 0.76, 0.82], { emissive: 0.10 }); // Mirror glass

  // Step 97 + 99 (Nano Banana 4): 40 Broad St Apt 4B Hidden Wall Safe (Solid Machined Brass Combination Dial, Deep Bevel & Hinge Knuckles!)
  {
    const sx = 10.55, sy = flY + 1.56, sz = 95.44;
    // Outer chamfered matte-gunmetal steel surround + recessed shadow flange + brushed-steel armored safe door
    addBox(baseWorld, 'solid', sx, sy, sz + 0.01, 0.92, 0.84, 0.16, [0.14, 0.16, 0.19]); // Outer steel trim flange
    addBox(baseWorld, 'solid', sx, sy, sz - 0.04, 0.80, 0.72, 0.12, [0.07, 0.08, 0.10]); // Deep shadow recess
    addBox(baseWorld, 'solid', sx, sy, sz - 0.08, 0.74, 0.66, 0.08, [0.18, 0.20, 0.23]); // Armored safe door slab
    // Dual solid steel hinge knuckles on the East door edge + brass security trim
    for (const hy of [-0.20, 0.20]) {
      addCylinder(baseWorld, 'solid', sx + 0.35, sy + hy, sz - 0.12, 0.024, 0.024, 0.09, 8, [0.36, 0.39, 0.44]);
    }
    // Solid Capped Machined Brushed-Brass Combination Dial (zero hollow open ring!)
    addEllipsoid(baseWorld, 'solid', sx - 0.10, sy + 0.01, sz - 0.125, 0.105, 0.105, 0.024, 0, [0.32, 0.26, 0.14], 0, 14, 5); // Outer dial bezel ring
    addEllipsoid(baseWorld, 'solid', sx - 0.10, sy + 0.01, sz - 0.145, 0.086, 0.086, 0.022, 0, warmBrass, 0.06, 14, 5);       // Solid brushed-brass dial face
    addEllipsoid(baseWorld, 'solid', sx - 0.10, sy + 0.01, sz - 0.162, 0.046, 0.046, 0.020, 0, [0.64, 0.50, 0.20], 0.05, 10, 4); // Knurled center knob
    addBox(baseWorld, 'solid', sx - 0.10, sy + 0.118, sz - 0.132, 0.016, 0.028, 0.014, [0.92, 0.22, 0.18], { emissive: 0.70 }); // 12 o'clock red index mark
    // Solid Machined Brass T-Handle Vault Latch (East side of door)
    addEllipsoid(baseWorld, 'solid', sx + 0.17, sy - 0.02, sz - 0.128, 0.040, 0.040, 0.022, 0, warmBrass, 0.05, 10, 4);
    addLimbSegment(baseWorld, 'solid', [sx + 0.17, sy - 0.02, sz - 0.125], [sx + 0.17, sy - 0.02, sz - 0.185], 0.020, 0.018, 8, warmBrass);
    addLimbSegment(baseWorld, 'solid', [sx + 0.08, sy - 0.02, sz - 0.185], [sx + 0.26, sy - 0.02, sz - 0.185], 0.016, 0.016, 8, warmBrass);
    // Tiny warm amber lock status micro-LED
    addBox(baseWorld, 'solid', sx, sy + 0.25, sz - 0.125, 0.042, 0.018, 0.012, [0.96, 0.74, 0.20], { emissive: 0.90 });
    // Hinged walnut-and-gold framed painting swung open to the East side revealing the safe!
    addBox(baseWorld, 'solid', sx + 0.72, sy, sz - 0.36, 0.06, 0.88, 0.76, darkWalnut, { rotY: 0.62 });
    addBox(baseWorld, 'solid', sx + 0.70, sy, sz - 0.36, 0.04, 0.74, 0.62, [0.16, 0.20, 0.28], { rotY: 0.62 });
    addBox(baseWorld, 'solid', sx + 0.68, sy + 0.08, sz - 0.37, 0.03, 0.26, 0.34, warmBrass, { rotY: 0.62 });
  }

  // Step 100: Wall Street Blueprint Double-Pedestal Walnut Executive Partner's Desk & Dual Live Monitors (NE Corner facing QuantInvests HQ & Fed Reserve!)
  addExecutivePartnersDesk(baseWorld, 18.8, flY, 80.2, {
    w: 3.24, d: 1.38, h: 0.825, rotY: 0,
    woodCol: walnut, darkCol: darkWalnut, trimCol: [0.30, 0.18, 0.11],
    panelCol: [0.56, 0.38, 0.25], leather: [0.10, 0.13, 0.14], brass: warmBrass
  });
  // Stitched leather desk blotter, Custom 75% Mechanical Keyboard + Wrist Rest + Coiled Aviator Cable, Ergonomic Mouse & Desk Audio DAC!
  {
    const dY = flY + 0.825; // Exact top surface of walnut desktop
    // Large dark-slate stitched desk mat w/ subtle charcoal edge border
    addBox(baseWorld, 'solid', 18.78, dY + 0.006, 80.42, 1.38, 0.012, 0.56, [0.11, 0.12, 0.15]);
    addBox(baseWorld, 'solid', 18.78, dY + 0.008, 80.42, 1.34, 0.010, 0.52, [0.14, 0.15, 0.19]);
    // Sculpted CNC-Aluminum 75% Mechanical Keyboard (TEX.keyboard individual sculpted keys + subtle underglow!)
    addBox(baseWorld, 'solid',    18.62, dY + 0.022, 80.38, 0.48, 0.026, 0.18, [0.15, 0.17, 0.21]); // Machined wedge housing
    addBox(baseWorld, 'keyboard', 18.62, dY + 0.036, 80.38, 0.46, 0.010, 0.165, [1, 1, 1], { uvStretch: true, emissive: 0.18 });
    // Physical knurled brass rotary volume knob on keyboard top-right corner
    addCylinder(baseWorld, 'solid', 18.83, dY + 0.048, 80.315, 0.014, 0.015, 0.016, 10, warmBrass);
    // Beveled Dark-Walnut Ergonomic Wrist Rest tucked in front of keyboard
    addBox(baseWorld, 'solid', 18.62, dY + 0.019, 80.525, 0.48, 0.020, 0.082, darkWalnut);
    // Coiled Braided USB-C Keyboard Cable + Silver GX16 Aviator Connector running to desk grommet!
    addLimbSegment(baseWorld, 'solid', [18.50, dY + 0.022, 80.29], [18.50, dY + 0.020, 80.18], 0.006, 0.006, 6, [0.18, 0.20, 0.24]);
    addLimbSegment(baseWorld, 'solid', [18.50, dY + 0.020, 80.18], [18.70, dY + 0.020, 80.18], 0.014, 0.014, 8, [0.22, 0.25, 0.30]); // Coiled cable section
    addLimbSegment(baseWorld, 'solid', [18.70, dY + 0.020, 80.18], [18.78, dY + 0.020, 80.18], 0.011, 0.011, 8, [0.76, 0.80, 0.84]); // Chrome aviator coupler
    addLimbSegment(baseWorld, 'solid', [18.78, dY + 0.020, 80.18], [18.86, dY + 0.016, 79.88], 0.006, 0.006, 6, [0.18, 0.20, 0.24]);
    // Sculpted Contoured Ergonomic Wireless Quant Mouse (curved palm dome + sloped click buttons + metal scroll wheel!)
    const mx = 19.06, mz = 80.42;
    addEllipsoid(baseWorld, 'solid', mx, dY + 0.024, mz + 0.012, 0.042, 0.024, 0.068, 0, [0.16, 0.18, 0.22], 0, 10, 6); // Palm hump
    addEllipsoid(baseWorld, 'solid', mx, dY + 0.018, mz - 0.032, 0.038, 0.014, 0.038, 0, [0.19, 0.21, 0.26], 0, 8, 5);  // Tapered buttons
    addBox(baseWorld, 'solid',       mx, dY + 0.032, mz - 0.028, 0.010, 0.012, 0.024, [0.68, 0.72, 0.78]);               // Machined scroll wheel
    addBox(baseWorld, 'solid',       mx - 0.040, dY + 0.022, mz - 0.006, 0.008, 0.008, 0.032, [0.28, 0.31, 0.36]);       // Side thumb buttons
    // Sleek Desktop Audio DAC / Headphone Amp w/ Knurled Brass Volume Dial (right of monitor arm)
    addBox(baseWorld, 'solid', 19.72, dY + 0.028, 80.14, 0.18, 0.046, 0.13, [0.12, 0.14, 0.18]);
    addLimbSegment(baseWorld, 'solid', [19.76, dY + 0.030, 80.20], [19.76, dY + 0.030, 80.232], 0.016, 0.016, 10, warmBrass); // Front volume dial
    addBox(baseWorld, 'solid', 19.67, dY + 0.030, 80.208, 0.042, 0.008, 0.004, [0.96, 0.72, 0.22], { emissive: 0.75 });       // VU meter micro-LED

    // Desk-Clamped Dual Articulating VESA Gas-Spring Monitor Arms + Frameless Ultrawide Displays!
    const armX = 18.88, armZ = 79.56;
    addBox(baseWorld, 'solid', armX, dY + 0.024, armZ, 0.16, 0.05, 0.14, [0.14, 0.16, 0.20]); // Heavy desk C-clamp
    addCylinder(baseWorld, 'solid', armX, dY + 0.28, armZ + 0.02, 0.028, 0.032, 0.52, 10, [0.46, 0.50, 0.56]); // Brushed vertical pole
    addCylinder(baseWorld, 'solid', armX, dY + 0.44, armZ + 0.02, 0.044, 0.044, 0.07, 10, [0.16, 0.18, 0.22]); // Dual arm collar hub
    for (const [monX, monZ, monRot, monTex, em] of [
      [18.22, 79.82,  0.09, 'qiScreen',  0.90],
      [19.54, 79.82, -0.09, 'nyseBoard', 0.88]
    ]) {
      const sgn = monX < armX ? -1 : 1;
      const elbX = armX + sgn * 0.38, elbZ = armZ + 0.06, elbY = dY + 0.50;
      // 2-Segment Articulated Gas-Spring Monitor Arm -> Elbow Joint -> Rear VESA Plate!
      addLimbSegment(baseWorld, 'solid', [armX, dY + 0.44, armZ + 0.02], [elbX, elbY, elbZ], 0.022, 0.020, 7, [0.32, 0.36, 0.42]);
      addCylinder(baseWorld, 'solid', elbX, elbY, elbZ, 0.028, 0.028, 0.05, 8, [0.14, 0.16, 0.20]);
      addLimbSegment(baseWorld, 'solid', [elbX, elbY, elbZ], [monX, dY + 0.52, monZ - 0.04], 0.020, 0.018, 7, [0.42, 0.46, 0.52]);
      addBox(baseWorld, 'solid', monX, dY + 0.52, monZ - 0.035, 0.14, 0.14, 0.03, [0.14, 0.16, 0.20], { rotY: monRot }); // VESA mount
      // Ultra-Slim Matte-Obsidian Monitor Housing + Display + Brushed Chin Bar + Tiny Power LED!
      addBox(baseWorld, 'solid',  monX, dY + 0.52, monZ, 1.24, 0.72, 0.038, [0.09, 0.11, 0.14], { rotY: monRot });
      addBox(baseWorld, monTex,   monX + Math.sin(monRot) * 0.022, dY + 0.528, monZ + Math.cos(monRot) * 0.022, 1.19, 0.665, 0.012, [1, 1, 1], { rotY: monRot, uvStretch: true, emissive: em });
      addBox(baseWorld, 'solid',  monX + Math.sin(monRot) * 0.024, dY + 0.172, monZ + Math.cos(monRot) * 0.024, 1.22, 0.024, 0.010, [0.18, 0.20, 0.25], { rotY: monRot });
      addBox(baseWorld, 'solid',  monX + Math.cos(monRot) * 0.54 + Math.sin(monRot) * 0.028, dY + 0.172, monZ - Math.sin(monRot) * 0.54 + Math.cos(monRot) * 0.028, 0.016, 0.008, 0.006, [0.16, 0.92, 0.52], { rotY: monRot, emissive: 0.95 });
    }

    // Custom Liquid-Cooled Quant Workstation PC Tower (X = 17.34, Z = 79.96 — 100% clear of left monitor!)
    // Features 4 machined feet, TEX.pcFront 3x120mm mesh intake fans, AND Open Tempered-Glass Showcase Side revealing internal PCB, 4x DDR5 RAM, AIO CPU Cooler + Tubes & 3-Slot Tensor GPU!
    const px = 17.34, pz = 79.96;
    addBox(baseWorld, 'solid', px, dY + 0.006, pz, 0.30, 0.010, 0.50, softShadow); // Contact shadow
    for (const fx of [-0.10, 0.10]) for (const fz of [-0.19, 0.19]) {
      addCylinder(baseWorld, 'solid', px + fx, dY + 0.014, pz + fz, 0.020, 0.022, 0.024, 8, [0.58, 0.62, 0.68]); // Machined feet
    }
    // Chassis Frame (Back panel, Left steel panel, Top mesh panel, Bottom floor, PSU shroud) leaving Right (+X) glass bay open!
    addBox(baseWorld, 'solid', px,        dY + 0.036, pz,        0.26, 0.024, 0.48, [0.11, 0.13, 0.16]); // Bottom deck
    addBox(baseWorld, 'solid', px,        dY + 0.488, pz,        0.26, 0.024, 0.48, [0.11, 0.13, 0.16]); // Top deck
    addBox(baseWorld, 'grate', px,        dY + 0.502, pz - 0.02, 0.18, 0.008, 0.36, [0.22, 0.25, 0.30], { uvTile: 0.5 }); // Top magnetic dust mesh
    addBox(baseWorld, 'solid', px - 0.118, dY + 0.262, pz,       0.024, 0.44, 0.48, [0.10, 0.12, 0.15]); // Solid left side panel
    addBox(baseWorld, 'solid', px,        dY + 0.262, pz - 0.228, 0.26, 0.44, 0.024, [0.10, 0.12, 0.15]); // Rear I/O panel
    // Front Triple-120mm Mesh Intake Panel (`TEX.pcFront` — Zero crooked cylinders!)
    addBox(baseWorld, 'pcFront', px, dY + 0.262, pz + 0.236, 0.246, 0.442, 0.018, [1, 1, 1], { uvStretch: true, emissive: 0.18 });
    // Recessed Interior Hardware Visible Through Tempered Glass Side Facing User (+X)!
    addBox(baseWorld, 'solid', px - 0.01, dY + 0.095, pz, 0.22, 0.10, 0.43, [0.08, 0.09, 0.12]); // Lower PSU shroud
    addBox(baseWorld, 'solid', px - 0.086, dY + 0.30, pz - 0.04, 0.018, 0.30, 0.26, [0.06, 0.08, 0.11]); // Matte-black ATX Motherboard PCB
    addBox(baseWorld, 'solid', px - 0.068, dY + 0.37, pz - 0.12, 0.032, 0.09, 0.045, [0.28, 0.32, 0.38]); // Brushed VRM heatsink
    // 4 Vertical DDR5 ECC RAM Sticks w/ Crisp Hairline Ice-Cyan Lightbars
    for (let r = 0; r < 4; r++) {
      addBox(baseWorld, 'solid', px - 0.062, dY + 0.35, pz + 0.025 + r * 0.018, 0.038, 0.11, 0.009, [0.16, 0.18, 0.22]);
      addBox(baseWorld, 'solid', px - 0.041, dY + 0.35, pz + 0.025 + r * 0.018, 0.004, 0.10, 0.006, [0.18, 0.88, 0.96], { emissive: 0.82 });
    }
    // AIO Liquid-Cooled CPU Pump Block + Dual Curved Braided Coolant Tubes -> Top 240mm Radiator!
    addLimbSegment(baseWorld, 'solid', [px - 0.080, dY + 0.34, pz - 0.055], [px - 0.026, dY + 0.34, pz - 0.055], 0.042, 0.040, 12, [0.12, 0.14, 0.18]);
    addLimbSegment(baseWorld, 'solid', [px - 0.025, dY + 0.34, pz - 0.055], [px - 0.021, dY + 0.34, pz - 0.055], 0.028, 0.028, 12, [0.06, 0.90, 0.98], 0.92);
    addBox(baseWorld, 'solid', px - 0.01, dY + 0.456, pz - 0.02, 0.18, 0.034, 0.30, [0.14, 0.16, 0.20]); // Top 240mm radiator
    addLimbSegment(baseWorld, 'solid', [px - 0.032, dY + 0.36, pz - 0.015], [px + 0.025, dY + 0.41, pz + 0.07], 0.011, 0.011, 6, [0.14, 0.15, 0.18]);
    addLimbSegment(baseWorld, 'solid', [px + 0.025, dY + 0.41, pz + 0.07],  [px + 0.005, dY + 0.448, pz + 0.11], 0.011, 0.011, 6, [0.14, 0.15, 0.18]);
    addLimbSegment(baseWorld, 'solid', [px - 0.032, dY + 0.32, pz - 0.015], [px + 0.035, dY + 0.38, pz + 0.085], 0.011, 0.011, 6, [0.14, 0.15, 0.18]);
    addLimbSegment(baseWorld, 'solid', [px + 0.035, dY + 0.38, pz + 0.085], [px + 0.010, dY + 0.448, pz + 0.125], 0.011, 0.011, 6, [0.14, 0.15, 0.18]);
    // Massive 3-Slot RTX/Tensor GPU Card mounted horizontally + Braided 12VHPWR Power Cable!
    addBox(baseWorld, 'solid', px - 0.008, dY + 0.228, pz - 0.03, 0.14, 0.056, 0.30, [0.18, 0.21, 0.26]); // Machined GPU shroud
    addBox(baseWorld, 'solid', px - 0.008, dY + 0.258, pz - 0.03, 0.14, 0.008, 0.30, [0.34, 0.38, 0.44]); // Brushed backplate
    addBox(baseWorld, 'solid', px + 0.064, dY + 0.232, pz - 0.02, 0.006, 0.012, 0.11, [0.06, 0.90, 0.98], { emissive: 0.85 }); // GPU edge lightbar
    addLimbSegment(baseWorld, 'solid', [px + 0.045, dY + 0.215, pz + 0.04], [px + 0.052, dY + 0.145, pz + 0.05], 0.012, 0.012, 6, [0.14, 0.16, 0.20]); // 12VHPWR cable
    // Slim Dark-Steel Perimeter Frame for Tempered Glass Showcase Side
    addBox(baseWorld, 'solid', px + 0.122, dY + 0.468, pz, 0.016, 0.026, 0.46, [0.12, 0.14, 0.18]);
    addBox(baseWorld, 'solid', px + 0.122, dY + 0.052, pz, 0.016, 0.026, 0.46, [0.12, 0.14, 0.18]);
    addBox(baseWorld, 'solid', px + 0.122, dY + 0.260, pz - 0.222, 0.016, 0.42, 0.024, [0.12, 0.14, 0.18]);
    addBox(baseWorld, 'solid', px + 0.122, dY + 0.260, pz + 0.222, 0.016, 0.42, 0.024, [0.12, 0.14, 0.18]);

    // Sculpted Miniature Bronze Charging Bull Desk Trophy (Walnut Plinth + Brass Plaque + Mini Sculpted Bull w/ Horns, Legs & Tail!)
    {
      const tx = 20.16, tz = 79.96, mb = [0.46, 0.34, 0.16], mbG = [0.76, 0.60, 0.24];
      addBox(baseWorld, 'solid', tx, dY + 0.022, tz, 0.26, 0.044, 0.15, darkWalnut); // Beveled walnut plinth
      addBox(baseWorld, 'solid', tx, dY + 0.022, tz + 0.077, 0.14, 0.022, 0.005, mbG); // Brass trophy nameplate
      addEllipsoid(baseWorld, 'solid', tx - 0.01, dY + 0.095, tz, 0.072, 0.046, 0.042, 0, mb, 0, 10, 6); // Mini muscular chest
      addEllipsoid(baseWorld, 'solid', tx + 0.048, dY + 0.090, tz, 0.048, 0.038, 0.036, 0, mb, 0, 8, 5); // Hindquarters
      addEllipsoid(baseWorld, 'solid', tx - 0.078, dY + 0.088, tz + 0.012, 0.034, 0.030, 0.028, 0.3, mbG, 0, 8, 5); // Lowered bull head
      addLimbSegment(baseWorld, 'solid', [tx - 0.080, dY + 0.106, tz - 0.008], [tx - 0.104, dY + 0.132, tz - 0.032], 0.008, 0.002, 6, mbG); // Mini horn L
      addLimbSegment(baseWorld, 'solid', [tx - 0.074, dY + 0.106, tz + 0.028], [tx - 0.098, dY + 0.132, tz + 0.052], 0.008, 0.002, 6, mbG); // Mini horn R
      for (const [lx0, lz0, lx1, lz1] of [[-0.052, 0.024, -0.068, 0.034], [-0.046, -0.024, -0.054, -0.024], [0.058, 0.022, 0.066, 0.026], [0.058, -0.022, 0.064, -0.024]]) {
        addLimbSegment(baseWorld, 'solid', [tx + lx0, dY + 0.082, tz + lz0], [tx + lx1, dY + 0.046, tz + lz1], 0.012, 0.007, 6, mb);
      }
      addLimbSegment(baseWorld, 'solid', [tx + 0.088, dY + 0.102, tz], [tx + 0.082, dY + 0.145, tz - 0.012], 0.005, 0.003, 5, mbG); // Whip tail
    }
    // Porcelain Espresso Mug w/ Curved Handle + Ceramic Saucer & Angled Wireless Phone Charging Dock!
    addCylinder(baseWorld, 'solid', 19.36, dY + 0.007, 80.52, 0.072, 0.060, 0.012, 12, [0.92, 0.90, 0.86]); // Ceramic saucer
    addCylinder(baseWorld, 'solid', 19.36, dY + 0.058, 80.52, 0.046, 0.041, 0.096, 12, [0.95, 0.93, 0.88]); // Porcelain mug
    addCylinder(baseWorld, 'solid', 19.36, dY + 0.104, 80.52, 0.039, 0.039, 0.010, 10, [0.22, 0.12, 0.06]); // Rich espresso
    addLimbSegment(baseWorld, 'solid', [19.404, dY + 0.082, 80.52], [19.428, dY + 0.062, 80.52], 0.007, 0.007, 6, [0.93, 0.91, 0.86]); // Mug handle top
    addLimbSegment(baseWorld, 'solid', [19.428, dY + 0.062, 80.52], [19.402, dY + 0.038, 80.52], 0.007, 0.007, 6, [0.93, 0.91, 0.86]); // Mug handle bot
    // Angled Smartphone on Matte-Black Qi Charging Stand (X = 19.96, Z = 80.42)
    addBox(baseWorld, 'solid',    19.96, dY + 0.012, 80.42, 0.085, 0.018, 0.095, [0.12, 0.14, 0.18], { rotY: -0.25 });
    addBox(baseWorld, 'solid',    19.96, dY + 0.082, 80.41, 0.074, 0.142, 0.012, [0.09, 0.11, 0.14], { rotY: -0.25 });
    addBox(baseWorld, 'qiScreen', 19.954, dY + 0.082, 80.418, 0.066, 0.130, 0.006, [1, 1, 1], { rotY: -0.25, uvStretch: true, emissive: 0.72 });
  }
  // Sculpted Executive Swivel Desk Chair (5-star base, gas lift, stitched leather seat, armrests & high headrest)
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.4;
    addLimbSegment(baseWorld, 'solid', [18.8, flY + 0.09, 81.6], [18.8 + Math.cos(a) * 0.34, flY + 0.04, 81.6 + Math.sin(a) * 0.34], 0.028, 0.024, 6, darkSteel);
  }
  addCylinder(baseWorld, 'solid', 18.8, flY + 0.26, 81.6, 0.045, 0.055, 0.38, 8, [0.54, 0.58, 0.62]);
  addBox(baseWorld, 'solid', 18.8, flY + 0.48, 81.6, 0.66, 0.10, 0.62, [0.18, 0.20, 0.24]);
  addBox(baseWorld, 'solid', 18.8, flY + 0.86, 81.88, 0.62, 0.68, 0.10, [0.18, 0.20, 0.24]);
  addBox(baseWorld, 'solid', 18.8, flY + 1.26, 81.89, 0.42, 0.16, 0.09, [0.22, 0.24, 0.29]); // Headrest cushion
  for (const axOff of [-0.34, 0.34]) {
    addBox(baseWorld, 'solid', 18.8 + axOff, flY + 0.58, 81.68, 0.05, 0.20, 0.06, [0.54, 0.58, 0.62]);
    addBox(baseWorld, 'solid', 18.8 + axOff, flY + 0.69, 81.62, 0.08, 0.05, 0.44, darkSteel);
  }

  // Master Bedroom Suite: Layered Rug, Tufted Headboard Platform Bed, Draped Throw, Twin Nightstands & Wall Art Triptych (West Wall X=8.4, Z=89.0)
  // 1. Framed Woven Bedroom Area Rug grounding the bed & nightstands
  addBox(baseWorld, 'solid', 8.75, flY + 0.014, 89.0, 5.4, 0.024, 5.6, [0.24, 0.23, 0.22]); // Charcoal woven rug
  addBox(baseWorld, 'solid', 8.75, flY + 0.018, 89.0, 5.05, 0.024, 5.25, [0.76, 0.72, 0.64]); // Warm cream inner border
  addBox(baseWorld, 'solid', 8.75, flY + 0.021, 89.0, 4.86, 0.024, 5.06, [0.28, 0.27, 0.26]); // Inner rug field
  // 2. Sculpted Walnut Platform Bed lifted on 4 tapered brass-tipped legs (no longer a solid crate!)
  addBox(baseWorld, 'solid', 8.45, flY + 0.03, 89.0, 3.65, 0.016, 2.85, softShadow); // Under-bed contact shadow
  for (const [lx, lz] of [[6.78, 87.74], [6.78, 90.26], [10.08, 87.74], [10.08, 90.26]]) {
    addCylinder(baseWorld, 'solid', lx, flY + 0.10, lz, 0.06, 0.04, 0.18, 8, darkWalnut);
    addCylinder(baseWorld, 'solid', lx, flY + 0.04, lz, 0.045, 0.04, 0.06, 8, warmBrass); // Brass foot ferrule
  }
  addBox(baseWorld, 'solid', 8.45, flY + 0.30, 89.0, 3.56, 0.26, 2.78, walnut, { collide: true }); // Platform side rails
  addBox(baseWorld, 'solid', 8.45, flY + 0.44, 89.0, 3.62, 0.04, 2.84, darkWalnut); // Beveled frame rail lip
  // 3. Tall Channel-Tufted Walnut & Slate-Velvet Headboard against West wall
  addBox(baseWorld, 'solid', 6.56, flY + 1.04, 89.0, 0.18, 1.56, 2.94, darkWalnut); // Walnut outer surround
  addBox(baseWorld, 'solid', 6.66, flY + 1.08, 89.0, 0.06, 1.38, 2.74, warmBrass); // Recessed brass inlay reveal
  for (let ti = 0; ti < 5; ti++) {
    const tz = 87.92 + ti * 0.54;
    addBox(baseWorld, 'solid', 6.72, flY + 1.08, tz, 0.14, 1.32, 0.49, [0.22, 0.24, 0.28]); // Vertical tufted velvet panel
  }
  // 4. Plush Mattress, Layered Cream Duvet & Naturally Draped Crimson Cashmere Throw Blanket
  addBox(baseWorld, 'solid', 8.48, flY + 0.60, 89.0, 3.30, 0.28, 2.52, [0.93, 0.91, 0.86]); // Plush cream mattress
  addBox(baseWorld, 'solid', 8.76, flY + 0.74, 89.0, 2.66, 0.10, 2.56, [0.97, 0.95, 0.91]); // Folded top comforter
  addBox(baseWorld, 'solid', 7.46, flY + 0.78, 89.0, 0.28, 0.08, 2.58, [0.95, 0.93, 0.88]); // Folded duvet cuff
  // Crimson cashmere throw blanket with natural overhang flaps draping down both sides & foot of bed!
  addBox(baseWorld, 'solid', 9.34, flY + 0.81, 89.0, 1.48, 0.06, 2.58, crimson); // Top throw surface
  addBox(baseWorld, 'solid', 9.34, flY + 0.64, 87.70, 1.46, 0.34, 0.05, [0.56, 0.11, 0.15]); // North side drape
  addBox(baseWorld, 'solid', 9.34, flY + 0.64, 90.30, 1.46, 0.34, 0.05, [0.56, 0.11, 0.15]); // South side drape
  addBox(baseWorld, 'solid', 10.11, flY + 0.64, 89.0, 0.06, 0.34, 2.60, [0.54, 0.10, 0.14]); // Foot-end drape
  addBox(baseWorld, 'solid', 8.62, flY + 0.84, 89.0, 0.06, 0.03, 2.58, warmBrass); // Subtle gold woven edge trim
  // 5. Plump Sculpted Sleeping Pillows + Angled Accent Bolsters (Ellipsoids instead of rigid bricks!)
  addEllipsoid(baseWorld, 'solid', 7.08, flY + 0.88, 88.36, 0.32, 0.16, 0.50, 0.04, [0.98, 0.97, 0.94]);
  addEllipsoid(baseWorld, 'solid', 7.08, flY + 0.88, 89.64, 0.32, 0.16, 0.50, -0.04, [0.98, 0.97, 0.94]);
  addEllipsoid(baseWorld, 'solid', 7.42, flY + 0.88, 88.42, 0.18, 0.14, 0.36, 0.10, [0.64, 0.14, 0.18]); // Crimson accent pillow
  addEllipsoid(baseWorld, 'solid', 7.42, flY + 0.88, 89.58, 0.18, 0.14, 0.36, -0.10, [0.78, 0.64, 0.32]); // Gold accent pillow

  // 6. Twin Flanking Walnut Nightstands w/ Brass Pulls, Turned-Brass Lamps, Alarm Clock & Books (North Z=86.85 & South Z=91.15)
  for (const [nsZ, isNorth] of [[86.85, true], [91.15, false]]) {
    addBox(baseWorld, 'solid', 6.96, flY + 0.03, nsZ, 0.86, 0.014, 0.86, softShadow);
    for (const [lx, lz] of [[6.64, nsZ - 0.32], [6.64, nsZ + 0.32], [7.28, nsZ - 0.32], [7.28, nsZ + 0.32]]) {
      addCylinder(baseWorld, 'solid', lx, flY + 0.09, lz, 0.035, 0.025, 0.16, 8, darkWalnut);
      addCylinder(baseWorld, 'solid', lx, flY + 0.03, lz, 0.028, 0.025, 0.04, 8, warmBrass);
    }
    addBox(baseWorld, 'solid', 6.96, flY + 0.44, nsZ, 0.80, 0.56, 0.80, walnut); // Nightstand body
    addBox(baseWorld, 'solid', 6.96, flY + 0.73, nsZ, 0.84, 0.04, 0.84, darkWalnut); // Overhanging top
    for (const dy of [0.31, 0.56]) {
      addBox(baseWorld, 'solid', 7.37, flY + dy, nsZ, 0.03, 0.20, 0.68, [0.30, 0.19, 0.12]); // Drawer front
      addBox(baseWorld, 'solid', 7.39, flY + dy, nsZ, 0.025, 0.025, 0.16, warmBrass); // Brass drawer pull
    }
    // Turned-Brass Nightstand Lamp w/ Warm Drum Shade
    const lmpZ = isNorth ? nsZ - 0.08 : nsZ + 0.08;
    addCylinder(baseWorld, 'solid', 6.86, flY + 0.77, lmpZ, 0.11, 0.14, 0.05, 10, brass);
    addCylinder(baseWorld, 'solid', 6.86, flY + 0.94, lmpZ, 0.028, 0.036, 0.30, 8, brass);
    addCylinder(baseWorld, 'solid', 6.86, flY + 1.15, lmpZ, 0.16, 0.20, 0.26, 12, [0.98, 0.87, 0.64], 0.68);
    if (isNorth) {
      // Digital bedside clock w/ warm amber readout + espresso coaster
      addBox(baseWorld, 'solid', 7.12, flY + 0.80, nsZ + 0.22, 0.12, 0.09, 0.20, [0.12, 0.14, 0.17]);
      addBox(baseWorld, 'solid', 7.19, flY + 0.80, nsZ + 0.22, 0.015, 0.045, 0.13, [1.0, 0.68, 0.22], { emissive: 0.90 });
    } else {
      // Stacked finance hardcover books (Fibonacci Analysis & Market Wizards) + ceramic mug
      addBox(baseWorld, 'solid', 7.08, flY + 0.78, nsZ - 0.18, 0.26, 0.05, 0.19, [0.14, 0.24, 0.38]);
      addBox(baseWorld, 'solid', 7.09, flY + 0.83, nsZ - 0.17, 0.23, 0.045, 0.17, [0.58, 0.14, 0.16], { rotY: 0.18 });
      addCylinder(baseWorld, 'solid', 7.18, flY + 0.81, nsZ + 0.16, 0.045, 0.04, 0.10, 10, [0.95, 0.93, 0.88]);
    }
  }
  // 7. Framed Wall Art Triptych + Brass Gallery Picture Light above the Headboard (West Wall X=5.52, Z=89.0)
  const artPalettes = [
    [[0.12, 0.16, 0.24], [0.84, 0.68, 0.30], [0.20, 0.44, 0.56]],
    [[0.16, 0.12, 0.14], [0.68, 0.16, 0.18], [0.88, 0.74, 0.40]],
    [[0.12, 0.18, 0.20], [0.14, 0.62, 0.60], [0.84, 0.68, 0.30]]
  ];
  for (let ai = 0; ai < 3; ai++) {
    const azArt = 87.72 + ai * 1.28;
    const [bgC, ac1, ac2] = artPalettes[ai];
    addBox(baseWorld, 'solid', 5.52, flY + 2.52, azArt, 0.06, 1.18, 0.96, darkWalnut); // Outer walnut frame
    addBox(baseWorld, 'solid', 5.55, flY + 2.52, azArt, 0.03, 1.06, 0.84, [0.94, 0.91, 0.85]); // Cream mat board
    addBox(baseWorld, 'solid', 5.57, flY + 2.52, azArt, 0.02, 0.86, 0.66, bgC); // Canvas ground
    addBox(baseWorld, 'solid', 5.585, flY + 2.60, azArt - 0.10, 0.015, 0.38, 0.26, ac1); // Abstract geometric accent 1
    addBox(baseWorld, 'solid', 5.585, flY + 2.38, azArt + 0.12, 0.015, 0.26, 0.32, ac2); // Abstract geometric accent 2
  }
  // Slim brushed-brass gallery picture light bar above triptych
  addBox(baseWorld, 'solid', 5.66, flY + 3.24, 89.0, 0.24, 0.04, 0.05, warmBrass);
  addBox(baseWorld, 'solid', 5.76, flY + 3.24, 89.0, 0.07, 0.05, 1.85, warmBrass);
  addBox(baseWorld, 'solid', 5.76, flY + 3.21, 89.0, 0.04, 0.02, 1.72, [1.0, 0.90, 0.66], { emissive: 0.86 });

  // Living Lounge: Framed Woven Rug, Sculpted 3-Seat Mid-Century Sofa, Walnut Coffee Table, Floor Lamp, Wall Credenza & Potted Tree (SE Corner)
  addBox(baseWorld, 'solid', 17.6, flY + 0.015, 89.6, 6.2, 0.026, 5.4, [0.20, 0.23, 0.28]);
  addBox(baseWorld, 'solid', 17.6, flY + 0.019, 89.6, 5.8, 0.026, 5.0, [0.76, 0.72, 0.64]);
  addBox(baseWorld, 'solid', 17.6, flY + 0.022, 89.6, 5.6, 0.026, 4.8, [0.23, 0.26, 0.31]);
  // Sculpted 3-Seat Mid-Century Charcoal Sofa (X=17.5, Z=92.2) w/ walnut plinth, tapered legs, 3 plush cushions & throw pillows
  addBox(baseWorld, 'solid', 17.5, flY + 0.03, 92.2, 4.65, 0.014, 1.38, softShadow);
  for (const [lx, lz] of [[15.36, 91.68], [15.36, 92.72], [19.64, 91.68], [19.64, 92.72]]) {
    addCylinder(baseWorld, 'solid', lx, flY + 0.09, lz, 0.045, 0.03, 0.16, 8, darkWalnut);
    addCylinder(baseWorld, 'solid', lx, flY + 0.03, lz, 0.032, 0.03, 0.04, 8, warmBrass);
  }
  addBox(baseWorld, 'solid', 17.5, flY + 0.22, 92.2, 4.56, 0.14, 1.28, walnut, { collide: true }); // Walnut sofa plinth
  for (let si = 0; si < 3; si++) {
    const sx = 16.08 + si * 1.42;
    addBox(baseWorld, 'solid', sx, flY + 0.42, 92.08, 1.36, 0.26, 1.06, [0.24, 0.27, 0.32]); // Plush seat cushion
    addBox(baseWorld, 'solid', sx, flY + 0.78, 92.64, 1.36, 0.56, 0.28, [0.21, 0.24, 0.29]); // Backrest cushion
  }
  addBox(baseWorld, 'solid', 15.26, flY + 0.52, 92.18, 0.24, 0.52, 1.26, [0.20, 0.23, 0.28]); // Left armrest
  addBox(baseWorld, 'solid', 19.74, flY + 0.52, 92.18, 0.24, 0.52, 1.26, [0.20, 0.23, 0.28]); // Right armrest
  addEllipsoid(baseWorld, 'solid', 15.72, flY + 0.68, 92.34, 0.24, 0.22, 0.16, 0.35, crimson); // Crimson throw pillow
  addEllipsoid(baseWorld, 'solid', 19.28, flY + 0.68, 92.34, 0.24, 0.22, 0.16, -0.35, [0.80, 0.66, 0.32]); // Gold throw pillow

  // Sculpted Mid-Century Walnut Coffee Table w/ Lower Shelf, Finance Art Books, Brass Tray & Crystal Decanter (X=17.5, Z=89.4)
  addBox(baseWorld, 'solid', 17.5, flY + 0.03, 89.4, 2.48, 0.014, 1.32, softShadow);
  for (const [lx, lz] of [[16.45, 88.88], [16.45, 89.92], [18.55, 88.88], [18.55, 89.92]]) {
    addCylinder(baseWorld, 'solid', lx, flY + 0.20, lz, 0.038, 0.026, 0.38, 8, darkWalnut);
    addCylinder(baseWorld, 'solid', lx, flY + 0.04, lz, 0.028, 0.026, 0.06, 8, warmBrass);
  }
  addBox(baseWorld, 'solid', 17.5, flY + 0.18, 89.4, 2.16, 0.04, 1.02, darkWalnut); // Lower shelf
  addBox(baseWorld, 'solid', 17.5, flY + 0.42, 89.4, 2.44, 0.08, 1.26, walnut); // Walnut table top
  // Art-table books + brass tray w/ whiskey decanter & 2 glasses
  addBox(baseWorld, 'solid', 16.92, flY + 0.48, 89.44, 0.44, 0.05, 0.32, [0.14, 0.22, 0.34]);
  addBox(baseWorld, 'solid', 16.94, flY + 0.53, 89.42, 0.38, 0.045, 0.27, [0.88, 0.84, 0.76], { rotY: 0.14 });
  addBox(baseWorld, 'solid', 18.04, flY + 0.48, 89.38, 0.56, 0.03, 0.38, warmBrass); // Brass tray
  addBox(baseWorld, 'solid', 18.04, flY + 0.495, 89.38, 0.50, 0.02, 0.32, [0.16, 0.14, 0.13]); // Dark tray inlay
  addBox(baseWorld, 'solid', 17.92, flY + 0.60, 89.38, 0.12, 0.18, 0.12, [0.76, 0.42, 0.12]); // Amber whiskey decanter
  addCylinder(baseWorld, 'solid', 17.92, flY + 0.73, 89.38, 0.03, 0.035, 0.08, 8, [0.86, 0.90, 0.94]); // Crystal stopper
  addCylinder(baseWorld, 'solid', 18.14, flY + 0.55, 89.30, 0.04, 0.036, 0.09, 8, [0.82, 0.88, 0.92]); // Rocks glass 1
  addCylinder(baseWorld, 'solid', 18.14, flY + 0.55, 89.46, 0.04, 0.036, 0.09, 8, [0.82, 0.88, 0.92]); // Rocks glass 2

  // Brass Arc Floor Lamp beside Sofa (X=20.45, Z=91.85) + Sculpted Potted Fiddle-Leaf Tree (X=21.2, Z=93.4)
  addCylinder(baseWorld, 'solid', 20.45, flY + 0.04, 91.85, 0.22, 0.24, 0.06, 12, [0.18, 0.19, 0.22]); // Marble base
  addCylinder(baseWorld, 'solid', 20.45, flY + 0.98, 91.85, 0.024, 0.028, 1.84, 8, warmBrass); // Tall brass stem
  addLimbSegment(baseWorld, 'solid', [20.45, flY + 1.88, 91.85], [19.95, flY + 1.98, 91.85], 0.022, 0.02, 8, warmBrass); // Lamp arm
  addCylinder(baseWorld, 'solid', 19.92, flY + 1.84, 91.85, 0.18, 0.24, 0.28, 12, [0.98, 0.87, 0.64], 0.72); // Warm drum shade
  // Step 107: Universal Default Potted Fiddle-Leaf Tree in Apt 4B SE Lounge Corner!
  addPottedPlant(baseWorld, 21.2, flY, 93.4, { scale: 1.12, pot: 'terracotta', style: 'fiddle', seed: 404 });

  // Sculpted Espresso Kitchenette Island, Counter Stools, Bar Sink & Floating Backlit Glassware Shelf (Center-South X=13.2, Z=93.6)
  addBox(baseWorld, 'solid', 13.2, flY + 0.008, 93.6, 3.85, 0.014, 1.50, softShadow);
  addBox(baseWorld, 'solid', 13.2, flY + 0.52, 93.6, 3.60, 1.00, 1.26, darkWalnut, { collide: true }); // Fluted walnut island body
  addBox(baseWorld, 'solid', 13.2, flY + 0.06, 93.6, 3.64, 0.10, 1.30, warmBrass); // Brass toe-kick strip
  for (let fi = 0; fi < 7; fi++) {
    addBox(baseWorld, 'solid', 11.68 + fi * 0.50, flY + 0.54, 92.95, 0.06, 0.84, 0.04, walnut); // Fluted front slats
  }
  addBox(baseWorld, 'marble', 13.2, flY + 1.06, 93.56, 3.84, 0.09, 1.48, cream); // Overhanging Carrara marble top
  // Sculpted Chrome & Brass Home Espresso Machine (left side) + Recessed Bar Sink & Brass Gooseneck Faucet (right side)
  addBox(baseWorld, 'solid', 12.18, flY + 1.32, 93.64, 0.54, 0.44, 0.44, [0.76, 0.80, 0.84]); // Brushed stainless body
  addBox(baseWorld, 'solid', 12.18, flY + 1.55, 93.64, 0.52, 0.04, 0.42, warmBrass); // Brass cup-warmer rail
  addBox(baseWorld, 'solid', 12.18, flY + 1.13, 93.44, 0.48, 0.04, 0.16, darkSteel); // Drip tray
  addCylinder(baseWorld, 'solid', 12.18, flY + 1.34, 93.41, 0.055, 0.055, 0.08, 10, warmBrass); // Group head
  addCylinder(baseWorld, 'solid', 12.04, flY + 1.18, 93.44, 0.04, 0.036, 0.08, 8, [0.96, 0.94, 0.90]); // Demitasse cup
  addCylinder(baseWorld, 'solid', 12.32, flY + 1.18, 93.44, 0.04, 0.036, 0.08, 8, [0.96, 0.94, 0.90]); // Demitasse cup 2
  // Wooden fruit/pastry bowl (center)
  addCylinder(baseWorld, 'solid', 13.22, flY + 1.15, 93.56, 0.22, 0.14, 0.10, 12, walnut);
  addEllipsoid(baseWorld, 'solid', 13.16, flY + 1.22, 93.54, 0.065, 0.06, 0.065, 0, [0.84, 0.22, 0.16]); // Apple
  addEllipsoid(baseWorld, 'solid', 13.28, flY + 1.22, 93.58, 0.065, 0.06, 0.065, 0, [0.92, 0.56, 0.14]); // Orange
  addEllipsoid(baseWorld, 'solid', 13.21, flY + 1.23, 93.62, 0.058, 0.055, 0.058, 0, [0.46, 0.68, 0.22]); // Pear
  // Recessed stainless sink basin + curved brass faucet (right side)
  addBox(baseWorld, 'solid', 14.28, flY + 1.11, 93.58, 0.68, 0.02, 0.52, [0.30, 0.34, 0.38]);
  addCylinder(baseWorld, 'solid', 14.28, flY + 1.28, 93.88, 0.024, 0.028, 0.36, 8, warmBrass);
  addLimbSegment(baseWorld, 'solid', [14.28, flY + 1.45, 93.88], [14.28, flY + 1.42, 93.68], 0.02, 0.02, 8, warmBrass);
  // Two Sculpted Velvet & Brass Counter Barstools tucked along North side of island (Z=92.55)
  for (const sx of [12.45, 13.95]) {
    addCylinder(baseWorld, 'solid', sx, flY + 0.04, 92.58, 0.22, 0.24, 0.04, 10, darkSteel);
    addCylinder(baseWorld, 'solid', sx, flY + 0.36, 92.58, 0.032, 0.038, 0.64, 8, warmBrass);
    addCylinder(baseWorld, 'solid', sx, flY + 0.26, 92.58, 0.16, 0.16, 0.025, 10, warmBrass); // Footrest ring
    addCylinder(baseWorld, 'solid', sx, flY + 0.72, 92.58, 0.22, 0.21, 0.10, 12, [0.22, 0.25, 0.30]); // Cushioned seat
    addBox(baseWorld, 'solid', sx, flY + 0.88, 92.38, 0.36, 0.22, 0.07, [0.20, 0.23, 0.28]); // Low backrest
  }
  // Floating Backlit Walnut Bar & Glassware Shelf on South Wall behind Island (X=13.2, Z=95.32)
  addBox(baseWorld, 'solid', 13.2, flY + 2.18, 95.30, 3.4, 0.08, 0.36, walnut);
  addBox(baseWorld, 'solid', 13.2, flY + 2.13, 95.32, 3.1, 0.02, 0.08, [1.0, 0.86, 0.56], { emissive: 0.75 }); // Under-shelf warm LED
  addBox(baseWorld, 'solid', 13.2, flY + 2.84, 95.30, 3.4, 0.08, 0.36, walnut);
  for (const [bx, bc, bh] of [[11.9, [0.16, 0.42, 0.20], 0.34], [12.16, [0.68, 0.36, 0.12], 0.30], [12.42, [0.54, 0.12, 0.16], 0.32], [12.68, [0.84, 0.68, 0.24], 0.28]]) {
    addCylinder(baseWorld, 'solid', bx, flY + 2.22 + bh * 0.5, 95.28, 0.048, 0.052, bh, 8, bc);
    addCylinder(baseWorld, 'solid', bx, flY + 2.22 + bh + 0.05, 95.28, 0.02, 0.03, 0.10, 8, bc);
  }
  for (let gi = 0; gi < 4; gi++) {
    addCylinder(baseWorld, 'solid', 13.55 + gi * 0.24, flY + 2.30, 95.26, 0.045, 0.042, 0.14, 8, [0.84, 0.90, 0.94]);
    addBox(baseWorld, 'solid', 11.95 + gi * 0.72, flY + 3.04, 95.28, 0.44, 0.30, 0.24, gi % 2 === 0 ? [0.16, 0.22, 0.34] : [0.58, 0.16, 0.18]); // Upper shelf books
  }

  buildingFootprints.push({ x: ax, z: az, w: 18, d: 20, h: 19 });
}

// =========================================================================
// 6A-0. DETAILED LOWER MANHATTAN COASTLINE, SEAWALL PROMENADE & FINGER PIERS
// =========================================================================
function buildCoastlineDetails() {
  const copingCol = [0.76, 0.75, 0.71];
  const wallDark  = [0.34, 0.34, 0.32];
  const ironCol   = [0.16, 0.18, 0.20];
  const rockCol   = [0.38, 0.37, 0.34];
  const pilingCol = [0.30, 0.23, 0.17];

  // 1. Continuous Granite Seawall Promenade Coping, Cast-Iron Railing, Waterfront Lamps & Shoreline Boulders
  for (let i = 1; i < MANHATTAN_POLY.length; i++) {
    const a = MANHATTAN_POLY[i];
    const b = MANHATTAN_POLY[(i + 1) % MANHATTAN_POLY.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
    if (len < 10) continue;
    const ang = Math.atan2(dx, dz);
    // Outward normal (pointing toward river) & inward normal (onto promenade)
    const outX = dz / len, outZ = -dx / len;
    const midX = (a[0] + b[0]) * 0.5, midZ = (a[1] + b[1]) * 0.5;
    // Raised granite waterfront esplanade coping + weathered masonry bulkhead cap + waterline rubber fender strip
    addBox(baseWorld, 'sidewalk', midX - outX * 1.9, 0.16, midZ - outZ * 1.9, 3.8, 0.32, len + 1.0, copingCol, { rotY: ang, uvTile: 5 });
    addBox(baseWorld, 'marble',   midX - outX * 0.25, 0.26, midZ - outZ * 0.25, 0.70, 0.48, len + 0.6, [0.80, 0.79, 0.75], { rotY: ang, uvTile: 6 });
    addBox(baseWorld, 'solid',    midX + outX * 0.22, -0.35, midZ + outZ * 0.22, 0.26, 0.38, len, [0.14, 0.16, 0.18], { rotY: ang }); // Dark waterline fender
    // Continuous architectural cast-iron waterfront promenade railing (top rail + mid rail + base shoe)
    addBox(baseWorld, 'solid', midX - outX * 0.42, 1.28, midZ - outZ * 0.42, 0.12, 0.08, len, ironCol, { rotY: ang });
    addBox(baseWorld, 'solid', midX - outX * 0.42, 0.86, midZ - outZ * 0.42, 0.08, 0.06, len, ironCol, { rotY: ang });
    addBox(baseWorld, 'solid', midX - outX * 0.42, 0.54, midZ - outZ * 0.42, 0.08, 0.05, len, ironCol, { rotY: ang });
    // Architectural iron posts every 8m, ornate NYC harbor globe lamps, mooring cleats, timber pilings & multi-rock granite rip-rap!
    const postCount = Math.max(3, Math.floor(len / 8));
    for (let k = 0; k <= postCount; k++) {
      const t = k / postCount;
      const px = a[0] + dx * t, pz = a[1] + dz * t;
      addCylinder(baseWorld, 'solid', px - outX * 0.42, 0.86, pz - outZ * 0.42, 0.055, 0.07, 0.94, 6, ironCol);
      if (k % 3 === 1) {
        // Bundled timber bulkhead fender piling + layered granite rip-rap boulder cluster (more organic than lone brown orbs!)
        addCylinder(baseWorld, 'solid', px + outX * 0.72, -0.68, pz + outZ * 0.72, 0.26, 0.31, 3.3, 7, pilingCol);
        addCylinder(baseWorld, 'solid', px + outX * 0.72,  0.96, pz + outZ * 0.72, 0.29, 0.29, 0.14, 7, [0.18, 0.20, 0.22]); // Iron pile band
        addBox(baseWorld, 'marble', px + outX * 1.45, -1.30, pz + outZ * 1.45, 1.8, 1.05, 1.6, [0.46, 0.45, 0.42], { rotY: ang + k * 0.6, uvTile: 4 });
        addBox(baseWorld, 'marble', px + outX * 2.05, -1.55, pz + outZ * 2.05, 1.4, 0.82, 1.3, [0.36, 0.38, 0.35], { rotY: ang - k * 0.8, uvTile: 4 });
      }
      if (k % 5 === 2) {
        // Ornate NYC cast-iron waterfront harbor streetlamp (pedestal base, tapered post, lantern collar & glowing warm globe!)
        const lx = px - outX * 2.5, lz = pz - outZ * 2.5;
        addCylinder(baseWorld, 'solid', lx, 0.55, lz, 0.18, 0.26, 0.82, 8, ironCol);
        addCylinder(baseWorld, 'solid', lx, 2.35, lz, 0.08, 0.14, 3.6, 7, ironCol);
        addCylinder(baseWorld, 'solid', lx, 4.18, lz, 0.24, 0.14, 0.18, 8, ironCol);
        addEllipsoid(baseWorld, 'solid', lx, 4.52, lz, 0.28, 0.36, 0.28, 0, [1.0, 0.90, 0.60], 0.96, 8, 5);
        addCylinder(baseWorld, 'solid', lx, 4.88, lz, 0.04, 0.22, 0.16, 8, ironCol); // Lantern finial cap
      }
    }
  }

  // 2. Upgraded Hudson & East River Finger Piers (Weathered Boardwalk Timber Decking, Fender Dolphins, Rubber Bumpers, Bollards & Harbor Lamps!)
  WATERFRONT_PIERS.forEach((p, idx) => {
    const rotY = p.rotY || 0;
    const ca = Math.cos(rotY), sa = Math.sin(rotY);
    const wp = (lx, lz) => [p.x + lx * ca + lz * sa, p.z - lx * sa + lz * ca];
    // Concrete pier sub-apron + weathered timber boardwalk deck (TEX.pierDeck!) + safety edge curbs & black rubber dock fenders
    addBox(baseWorld, 'solid',    p.x, -0.15, p.z, p.w, 1.0, p.d, wallDark, { rotY });
    addBox(baseWorld, 'pierDeck', p.x,  0.50, p.z, p.w - 0.5, 0.34, p.d - 0.5, [0.96, 0.94, 0.90], { rotY, uvTile: 4 });
    for (const side of [-p.d * 0.48, p.d * 0.48]) {
      const [cx, cz] = wp(0, side);
      const sgn = side < 0 ? -1 : 1;
      addBox(baseWorld, 'solid', cx, 0.76, cz, p.w, 0.22, 0.45, [0.84, 0.82, 0.78], { rotY });
      const [fx, fz] = wp(0, side + sgn * 0.28);
      addBox(baseWorld, 'solid', fx, 0.30, fz, p.w - 1.2, 0.38, 0.18, [0.13, 0.15, 0.17], { rotY }); // Rubber bumper fender
    }
    // Timber support pilings + twin-horn iron mooring bollards + warm pier deck lamps along pier flanks
    const stepX = Math.max(9, p.w / 6);
    let pIdx = 0;
    for (let lx = -p.w * 0.45; lx <= p.w * 0.46; lx += stepX) {
      for (const lz of [-p.d * 0.46, p.d * 0.46]) {
        const [px, pz] = wp(lx, lz);
        addCylinder(baseWorld, 'solid', px, -0.82, pz, 0.34, 0.38, 3.7, 7, pilingCol);
        addCylinder(baseWorld, 'solid', px,  1.00, pz, 0.16, 0.21, 0.36, 7, ironCol);
        addBox(baseWorld, 'solid', px, 1.16, pz, 0.44, 0.08, 0.14, ironCol, { rotY }); // Twin-horn mooring cleat
      }
      if (pIdx % 2 === 1) {
        const [lxW, lzW] = wp(lx, -p.d * 0.40);
        addCylinder(baseWorld, 'solid', lxW, 2.25, lzW, 0.06, 0.10, 2.9, 6, ironCol);
        addEllipsoid(baseWorld, 'solid', lxW, 3.82, lzW, 0.22, 0.26, 0.22, 0, [1.0, 0.88, 0.54], 0.94, 7, 4);
      }
      pIdx++;
    }
    // Bundled 3-Pile Timber Fender Dolphins guarding both outer river corners of each pier!
    for (const side of [-p.d * 0.54, p.d * 0.54]) {
      const [dxW, dzW] = wp(p.w * 0.49, side);
      for (const [ox, oz] of [[0,0],[0.48,0.28],[-0.42,0.34]]) {
        addCylinder(baseWorld, 'solid', dxW + ox, 0.12, dzW + oz, 0.24, 0.28, 4.6, 6, pilingCol);
      }
      addCylinder(baseWorld, 'solid', dxW, 1.75, dzW + 0.18, 0.72, 0.72, 0.18, 8, [0.22, 0.24, 0.26]); // Steel cable collar
    }
    // Maritime Harbor Navigation Beacon at the outer river tip + Orange Rescue Lifebuoy post!
    const isWest = (p.outX !== undefined) ? (p.outX < 0) : (p.x < 0);
    const [bx, bz] = wp(p.w * 0.47, 0);
    const beaconCol = isWest ? [0.14, 0.96, 0.48] : [1.0, 0.26, 0.20];
    addCylinder(baseWorld, 'solid', bx, 0.95, bz, 0.36, 0.44, 0.65, 8, ironCol);
    addCylinder(baseWorld, 'solid', bx, 2.45, bz, 0.11, 0.16, 3.2, 7, [0.88, 0.88, 0.86]);
    addEllipsoid(baseWorld, 'solid', bx, 4.22, bz, 0.32, 0.34, 0.32, 0, beaconCol, 1.0, 8, 5);
    // Occasional maritime pier warehouse shed with pitched copper roof & warm windows anchored near landward end (-lx)!
    if (idx % 3 === 1) {
      const [sx, sz] = wp(-p.w * 0.22, 0);
      addBox(baseWorld, 'cafeBrick', sx, 2.75, sz, p.w * 0.34, 4.2, p.d * 0.64, [0.56, 0.42, 0.36], { rotY, uvTile: 6 });
      addBox(baseWorld, 'copper',    sx, 5.02, sz, p.w * 0.37, 0.42, p.d * 0.70, [0.34, 0.58, 0.50], { rotY, uvTile: 6 });
    }
  });
}

// =========================================================================
// 6A. REALISTIC NYC STREET FURNITURE, ROAD MARKINGS, SIDEWALKS & PARKED CARS
// (Grouped here so beginners can easily customize street props!)
// =========================================================================
function buildStreetDetails() {
  // 1. Authentic NYC DOT Cantilevered Mast-Arm Traffic Signals (3-Lens Visor Hoods, Black Backplates, Hanger Clamps & Pedestrian Boxes!)
  for (const s of TRAFFIC_SIGNALS) {
    const poleCol = [0.24, 0.26, 0.29], darkMatte = [0.07, 0.08, 0.10], nycYellow = [0.92, 0.68, 0.12];
    // Cast-iron octagonal base plinth, tapered galvanized pole & finial cap
    addCylinder(baseWorld, 'solid', s.x, 0.42, s.z, 0.22, 0.29, 0.68, 8, [0.18, 0.20, 0.23]);
    addCylinder(baseWorld, 'solid', s.x, 3.45, s.z, 0.11, 0.155, 6.2, 8, poleCol);
    addEllipsoid(baseWorld, 'solid', s.x, 6.58, s.z, 0.13, 0.09, 0.13, 0, [0.18, 0.20, 0.23], 0, 8, 4);
    // Horizontal tapered cantilever mast arm + pole collar gusset bracket
    const armLen = Math.hypot(s.armDx, s.armDz);
    const armAng = Math.atan2(s.armDx, s.armDz);
    const mx = s.x + s.armDx * 0.5, mz = s.z + s.armDz * 0.5;
    addCylinder(baseWorld, 'solid', s.x, 6.12, s.z, 0.18, 0.18, 0.36, 8, [0.18, 0.20, 0.23]);
    addLimbSegment(baseWorld, 'solid', [s.x, 6.14, s.z], [s.x + s.armDx, 6.14, s.z + s.armDz], 0.105, 0.072, 8, poleCol);
    addLimbSegment(baseWorld, 'solid', [s.x, 5.72, s.z], [s.x + s.armDx * 0.22, 6.12, s.z + s.armDz * 0.22], 0.045, 0.040, 6, [0.20, 0.22, 0.25]); // Gusset brace

    // Authentic NYC DOT Dual-Faced 3-Lens Traffic Signal Head suspended at tip of mast arm!
    const tx = s.x + s.armDx, tz = s.z + s.armDz;
    const isEW = s.axis === 'ew'; // 'ew' controls East-West Wall St traffic (lenses face ±X); 'ns' controls Broad St (lenses face ±Z)
    addCylinder(baseWorld, 'solid', tx, 6.06, tz, 0.045, 0.045, 0.22, 6, [0.16, 0.18, 0.20]); // Hanger stem & clamp
    // Matte-black aerodynamic backplate frame (helps lenses pop against sky!) + NYC DOT Yellow body
    addBox(baseWorld, 'solid', tx, 5.44, tz, isEW ? 0.14 : 0.56, 1.32, isEW ? 0.56 : 0.14, darkMatte);
    addBox(baseWorld, 'solid', tx, 5.44, tz, isEW ? 0.32 : 0.38, 1.14, isEW ? 0.38 : 0.32, nycYellow);
    // Matte-black recessed signal face & 3 stacked curved tunnel sun-visors on BOTH traffic-facing sides!
    for (const faceDir of [-1, 1]) {
      const fx = isEW ? tx + faceDir * 0.165 : tx;
      const fz = isEW ? tz : tz + faceDir * 0.165;
      addBox(baseWorld, 'solid', fx, 5.44, fz, isEW ? 0.03 : 0.31, 1.06, isEW ? 0.31 : 0.03, darkMatte);
      for (const ly of [5.79, 5.45, 5.11]) {
        // Upper sun-visor hood + left/right side tunnel shields framing each circular lens
        const vx = isEW ? tx + faceDir * 0.25 : tx;
        const vz = isEW ? tz : tz + faceDir * 0.25;
        addBox(baseWorld, 'solid', vx, ly + 0.125, vz, isEW ? 0.18 : 0.25, 0.035, isEW ? 0.25 : 0.18, darkMatte); // Top visor brow
        for (const sideS of [-0.125, 0.125]) {
          addBox(baseWorld, 'solid',
            isEW ? tx + faceDir * 0.22 : tx + sideS,
            ly + 0.04,
            isEW ? tz + sideS : tz + faceDir * 0.22,
            isEW ? 0.12 : 0.025, 0.16, isEW ? 0.025 : 0.12, darkMatte); // Side glare shields
        }
      }
    }

    // Offset NYC Pedestrian Crosswalk Signal Box on side bracket (with dark sun-hood — live WALK/HAND face in js/main.js!)
    const pxOff = isEW ? 0 : (s.armDx >= 0 ? 0.28 : -0.28);
    const pzOff = isEW ? (s.armDz >= 0 ? 0.28 : -0.28) : 0;
    addBox(baseWorld, 'solid', s.x + pxOff * 0.5, 2.78, s.z + pzOff * 0.5, Math.abs(pxOff) + 0.12, 0.08, Math.abs(pzOff) + 0.12, [0.18, 0.20, 0.22]);
    addBox(baseWorld, 'solid', s.x + pxOff, 2.78, s.z + pzOff, 0.34, 0.42, 0.34, darkMatte);
    addBox(baseWorld, 'solid', s.x + pxOff, 3.00, s.z + pzOff, 0.38, 0.04, 0.38, [0.16, 0.18, 0.20]); // Ped visor cap
    // Iconic NYC DOT printed green street-name sign blade ("WALL ST • BROAD") mounted cleanly below mast arm
    addBox(baseWorld, 'streetSign', s.x + s.armDx * 0.38, 5.76, s.z + s.armDz * 0.38, 0.06, 0.34, 1.75, [1, 1, 1], { rotY: armAng, uvStretch: true });
  }

  // 1A. High-Detail Roadway Markings: NYC Green Protected Bike Lanes, ConEd Manholes, Storm Drains & Turn Arrows!
  const bikeGreen = [0.12, 0.54, 0.32], paintW = [0.93, 0.92, 0.88];
  // Protected green bike lane along Broad St West curb (X=-17..-15.2) + crisp white buffer stripe
  addBox(baseWorld, 'solid', -15.8, 0.185, 92.0, 1.8, 0.02, 98.0, bikeGreen);
  addBox(baseWorld, 'solid', -14.8, 0.188, 92.0, 0.20, 0.02, 98.0, paintW);
  // Protected green bike lane along East Wall St South curb (Z=37.2..39.0)
  addBox(baseWorld, 'solid', 92.0, 0.185, 37.8, 62.0, 0.02, 1.8, bikeGreen);
  addBox(baseWorld, 'solid', 92.0, 0.188, 36.8, 62.0, 0.02, 0.18, paintW);
  // Flush 3D Cast-Iron ConEd Manhole Covers across Wall St & Broad St asphalt
  for (const [mhx, mhz] of [[-12, 28], [-2, 33], [28, 30], [56, 31], [-8, 56], [-8, 82], [-8, 102], [-50, 30]]) {
    addCylinder(baseWorld, 'solid', mhx, 0.192, mhz, 0.62, 0.64, 0.03, 10, [0.28, 0.30, 0.33]);
    addCylinder(baseWorld, 'solid', mhx, 0.198, mhz, 0.50, 0.50, 0.02, 10, [0.22, 0.24, 0.27]);
  }
  // Curbside Cast-Iron Storm-Drain Catch Basins along Wall & Broad gutters
  for (const [dx, dz, rotY] of [[-24.0, 21.6, 0], [18.0, 21.6, 0], [52.0, 21.6, 0], [-24.0, 38.4, 0], [36.0, 38.4, 0], [-16.4, 58.0, Math.PI/2], [0.4, 58.0, Math.PI/2]]) {
    addBox(baseWorld, 'grate', dx, 0.195, dz, 1.45, 0.04, 0.72, [0.55, 0.58, 0.62], { rotY, uvTile: 1.5 });
  }
  // Painted White Lane Arrows approaching Broad & Wall St
  const addRoadArrow = (ax, az, rotY) => {
    const ca = Math.cos(rotY), sa = Math.sin(rotY);
    const wp = (lx, lz) => [ax + lx * ca + lz * sa, az - lx * sa + lz * ca];
    addBox(baseWorld, 'solid', ax, 0.196, az, 0.42, 0.02, 2.8, paintW, { rotY });
    const [hx, hz] = wp(0, 1.55);
    addBox(baseWorld, 'solid', hx, 0.196, hz, 1.15, 0.02, 0.45, paintW, { rotY: rotY + 0.55 });
    addBox(baseWorld, 'solid', hx, 0.196, hz, 1.15, 0.02, 0.45, paintW, { rotY: rotY - 0.55 });
  };
  addRoadArrow(-12.0, 50.0, Math.PI);
  addRoadArrow( -4.0, 52.0, 0);
  addRoadArrow( 22.0, 34.0, Math.PI / 2);
  addRoadArrow(-34.0, 26.0, -Math.PI / 2);

  // 1B. Iconic NYC Sidewalk Subway Ventilation Grates & Bright-Yellow ADA Tactile Curb Ramps!
  for (const [gx, gz, gw, gd] of [
    [-25.5, 20.0, 3.6, 1.6], [19.5, 20.0, 3.6, 1.6], [42.0, 20.0, 3.8, 1.6],
    [-42.0, 41.2, 4.2, 1.6], [32.0, 40.8, 3.8, 1.6], [-21.5, 62.0, 1.6, 4.2], [3.0, 60.0, 1.6, 4.2]
  ]) {
    addBox(baseWorld, 'grate', gx, 0.246, gz, gw, 0.02, gd, [0.92, 0.94, 0.96], { uvTile: 1.4 });
  }
  // NYC Signature Bright-Yellow ADA Detectable Warning Tactile Mats aligned flush to every curb corner!
  const adaYellow = [0.95, 0.78, 0.12];
  for (const [ax, az, aw, ad] of [
    [-18.2, 20.4, 2.2, 0.85], [2.4, 20.4, 2.2, 0.85], [-18.2, 39.6, 2.2, 0.85], [2.4, 39.6, 2.2, 0.85],
    [-17.6, 42.2, 0.85, 2.2], [1.6, 42.2, 0.85, 2.2], [38.0, 39.6, 2.4, 0.85], [-64.5, 39.6, 2.2, 0.85]
  ]) {
    addBox(baseWorld, 'solid', ax, 0.252, az, aw, 0.025, ad, adaYellow);
  }

  // 1C. Authentic LinkNYC 5G Sidewalk Wi-Fi Kiosks (Grounded plinths, brushed aluminum chassis, tempered-glass info screen & USB bay!)
  for (const [kx, kz, rotY] of [[25.5, 40.8, 0], [-30.0, 40.8, 0], [3.2, 54.0, Math.PI/2], [68.0, 20.0, 0]]) {
    addBox(baseWorld, 'solid', kx, 0.28, kz, 1.04, 0.10, 0.52, [0.18, 0.20, 0.24], { rotY }); // Grounded sidewalk plinth
    addBox(baseWorld, 'solid', kx, 1.62, kz, 0.86, 2.62, 0.32, [0.76, 0.79, 0.83], { rotY, collide: true }); // Brushed aluminum body
    addBox(baseWorld, 'solid', kx, 2.98, kz, 0.84, 0.16, 0.30, [0.12, 0.14, 0.18], { rotY }); // 5G antenna cap
    addBox(baseWorld, 'solid', kx, 1.72, kz, 0.66, 1.78, 0.35, [0.06, 0.08, 0.12], { rotY }); // Dual-sided recessed bezel
    addBox(baseWorld, 'qiScreen', kx, 1.72, kz, 0.54, 1.56, 0.37, [1, 1, 1], { rotY, uvStretch: true, emissive: 0.76 }); // Live civic info screen
    addBox(baseWorld, 'solid', kx, 2.86, kz, 0.76, 0.05, 0.35, [0.00, 0.90, 0.96], { rotY, emissive: 0.88 }); // Slim LinkNYC cyan beacon strip
  }

  // 1D. Authentic NYC ConEd Roadwork Utility Barricade & Orange Traffic Cones (tucked cleanly against West Broad St curb, clearing X=-12 traffic lane!)
  {
    const rx = -15.6, rz = 65.5;
    for (const [bx, bz, ang] of [[rx, rz - 1.7, 0], [rx, rz + 1.7, 0], [rx + 1.25, rz, Math.PI/2]]) {
      addBox(baseWorld, 'solid', bx, 0.92, bz, 1.55, 0.36, 0.10, [0.96, 0.42, 0.10], { rotY: ang });
      addBox(baseWorld, 'solid', bx, 0.92, bz, 0.48, 0.38, 0.11, [0.95, 0.95, 0.95], { rotY: ang });
      addBox(baseWorld, 'solid', bx, 0.46, bz, 1.40, 0.72, 0.08, [0.22, 0.24, 0.26], { rotY: ang });
    }
    for (const [cx, cz] of [[rx - 1.0, rz - 1.9], [rx + 1.15, rz - 1.9], [rx + 1.15, rz + 1.9], [rx - 1.0, rz + 1.9]]) {
      addBox(baseWorld, 'solid', cx, 0.22, cz, 0.42, 0.06, 0.42, [0.14, 0.14, 0.16]);
      addCylinder(baseWorld, 'solid', cx, 0.56, cz, 0.04, 0.18, 0.64, 7, [0.98, 0.38, 0.08]);
      addCylinder(baseWorld, 'solid', cx, 0.62, cz, 0.09, 0.12, 0.14, 7, [0.96, 0.96, 0.96]); // Reflective collar
    }
  }

  // 2. Iconic Wall Street Anti-Vehicle Steel & Granite Security Bollards (fronting NYSE & 11 Wall north curb!)
  for (let bx = -22.5; bx <= 1.5; bx += 3.0) {
    addCylinder(baseWorld, 'solid', bx, 0.68, 20.6, 0.16, 0.18, 0.92, 8, [0.24, 0.26, 0.28]);
    addCylinder(baseWorld, 'solid', bx, 1.15, 20.6, 0.15, 0.16, 0.08, 8, [0.76, 0.78, 0.80]);
  }
  for (let bx = 9.0; bx <= 23.0; bx += 3.5) {
    addCylinder(baseWorld, 'solid', bx, 0.68, 20.6, 0.16, 0.18, 0.92, 8, [0.24, 0.26, 0.28]);
    addCylinder(baseWorld, 'solid', bx, 1.15, 20.6, 0.15, 0.16, 0.08, 8, [0.76, 0.78, 0.80]);
  }

  // 3. Classic NYC Fire Hydrants (strictly on curb edges!)
  const HYDRANTS = [
    [-21.2, 20.5], [16.5, 20.5], [22.0, 39.6], [58.0, 39.6],
    [-61.5, 39.6], [-18.0, 62.5], [2.0, 62.5], [72.0, 20.5]
  ];
  for (const [hx, hz] of HYDRANTS) {
    addCylinder(baseWorld, 'solid', hx, 0.62, hz, 0.16, 0.19, 0.76, 8, [0.78, 0.16, 0.14]);
    addCylinder(baseWorld, 'solid', hx, 1.06, hz, 0.10, 0.17, 0.18, 8, [0.80, 0.82, 0.85]);
    addBox(baseWorld, 'solid', hx, 0.76, hz, 0.44, 0.14, 0.14, [0.72, 0.14, 0.12]);
  }

  // 4. NYC Corner Wire Trash Cans, Blue USPS Mailboxes, Newspaper Racks & Sidewalk Park Benches!
  for (const [tx, tz] of [[-18.6, 20.4], [3.5, 20.4], [-18.6, 40.2], [3.5, 40.2], [56.0, 40.2], [-63.0, 40.2]]) {
    addCylinder(baseWorld, 'solid', tx, 0.68, tz, 0.28, 0.24, 0.88, 8, [0.14, 0.30, 0.20]);
  }
  for (const [mx, mz] of [[-20.5, 40.4], [24.2, 40.4], [62.5, 20.2]]) {
    addBox(baseWorld, 'solid', mx, 0.86, mz, 0.56, 1.24, 0.54, [0.10, 0.26, 0.58]);
    addBox(baseWorld, 'solid', mx, 1.52, mz, 0.58, 0.18, 0.56, [0.08, 0.20, 0.48]);
  }
  // Classic NYC Corner Newspaper Dispenser Boxes (weathered muted paint — strictly on sidewalks!)
  for (const [nx, nz, rotY] of [[2.8, 45.5, Math.PI/2], [-19.4, 45.5, Math.PI/2], [53.5, 20.2, 0]]) {
    for (const [off, col] of [[-0.55, [0.52, 0.18, 0.17]], [0, [0.16, 0.30, 0.36]], [0.55, [0.56, 0.46, 0.22]]]) {
      const ox = rotY ? nx : nx + off, oz = rotY ? nz + off : nz;
      addBox(baseWorld, 'solid', ox, 0.78, oz, 0.46, 1.08, 0.44, col, { rotY });
      addBox(baseWorld, 'solid', ox, 1.02, oz, 0.38, 0.34, 0.46, [0.68, 0.72, 0.74], { rotY });
    }
  }
  // Classic NYC Cast-Iron & Wood-Slat Sidewalk Benches (Federal Hall & QuantInvests Plaza!)
  for (const [bx, bz, rotY] of [[48.0, 20.2, 0], [56.0, 20.2, 0], [34.0, 41.2, 0], [46.0, 41.2, 0]]) {
    addBox(baseWorld, 'solid', bx, 0.62, bz, 2.1, 0.12, 0.58, [0.42, 0.28, 0.17], { rotY });
    addBox(baseWorld, 'solid', bx, 0.96, bz + (rotY ? 0 : -0.26), 2.1, 0.44, 0.10, [0.42, 0.28, 0.17], { rotY });
    for (const lx of [-0.88, 0.88]) addBox(baseWorld, 'solid', bx + lx, 0.52, bz, 0.10, 0.68, 0.54, [0.16, 0.18, 0.20], { rotY });
  }

  // 5. Sleek Glass & Steel MTA Bus Stop Shelters (strictly on open sidewalk stretches, clear of firehouse bays!)
  const addBusShelter = (cx, cz, rotY) => {
    const ca = Math.cos(rotY), sa = Math.sin(rotY);
    const wp = (lx, lz) => [cx + lx * ca + lz * sa, cz - lx * sa + lz * ca];
    addBox(baseWorld, 'solid', cx, 2.85, cz, 4.4, 0.16, 1.85, [0.20, 0.22, 0.25], { rotY });
    const [bx, bz] = wp(0, -0.78);
    addBox(baseWorld, 'porticoGlass', bx, 1.55, bz, 4.1, 2.4, 0.12, [0.78, 0.88, 0.94], { rotY, uvStretch: true });
    const [sx, sz] = wp(0, -0.35);
    addBox(baseWorld, 'solid', sx, 0.72, sz, 2.8, 0.14, 0.52, [0.46, 0.34, 0.22], { rotY });
    for (const px of [-2.0, 2.0]) {
      const [pxw, pzw] = wp(px, 0.65);
      addCylinder(baseWorld, 'solid', pxw, 1.55, pzw, 0.06, 0.06, 2.6, 6, [0.24, 0.26, 0.28]);
    }
    const [ax, az] = wp(2.05, 0.0);
    addBox(baseWorld, 'solid', ax, 1.55, az, 0.16, 2.2, 1.35, [0.06, 0.16, 0.22], { rotY });
    addBox(baseWorld, 'solid', ax + (ca * 0.09), 1.55, az - (sa * 0.09), 0.06, 1.85, 1.12, [0.00, 0.85, 0.72], { rotY, emissive: 0.75 });
  };
  addBusShelter(-52.0, 41.2, 0);
  addBusShelter(96.0, 41.2, 0);
  addBusShelter(-20.2, 79.0, Math.PI / 2);

  // 6. Step 90: Leafy Alpha-Cutout Manhattan Street Trees, Understory Tree-Pit Greenery & Park Groves!
  const STREET_TREES = [
    // Wall St North & South Sidewalks
    [68.0, 19.8, 1.00], [86.0, 19.8, 1.08], [104.0, 19.8, 0.96], [120.0, 19.8, 1.04],
    [88.0, 41.2, 1.02], [106.0, 41.2, 1.10], [120.0, 41.2, 0.98],
    [-36.0, 41.2, 1.04], [-58.0, 41.2, 1.08],
    // Broad St & Broadway Sidewalks
    [-19.5, 47.0, 0.98], [-19.5, 96.5, 1.05], [3.2, 48.0, 1.02], [3.2, 95.5, 1.06],
    [-64.5, 58.0, 1.04], [-64.5, 84.0, 1.10], [-64.5, 134.0, 1.06],
    // Exchange Pl South Sidewalk (clear of Z=67.75..75.25 roadway!) & South Broad St
    [32.0, 76.8, 0.96], [52.0, 76.8, 1.02], [-19.5, 138.0, 1.06], [3.2, 138.0, 1.04]
  ];
  STREET_TREES.forEach(([tx, tz, sc], idx) => {
    addLeafyTree(baseWorld, tx, 0.24, tz, sc, idx + 1, true);
  });

  // Lush Battery Park Waterfront Esplanade Grove & Park Greenery (100% clear of roads, pier arch, outfall grate & helipad!)
  const PARK_TREES = [
    [-68.0, 248.0, 1.32], [-54.0, 250.0, 1.24], [-44.0, 246.0, 1.18],
    [  8.0, 248.0, 1.28], [ 24.0, 250.0, 1.35], [ 42.0, 248.0, 1.22],
    // Bowling Green Park framing Charging Bull Plaza (-46, 138)
    [-58.0, 126.0, 1.22], [-34.0, 126.0, 1.18], [-58.0, 151.0, 1.24], [-34.0, 151.0, 1.20],
    // Trinity Churchyard Historic Oaks (clear of church nave & West subway stairwell)
    [-98.0,  10.0, 1.28], [-104.0, 42.0, 1.32], [-132.0, 14.0, 1.26],
    // Zuccotti Park Shade Trees (clear of ISO containers & campfire)
    [-102.0, -82.0, 1.24], [-126.0, -60.0, 1.20]
  ];
  PARK_TREES.forEach(([tx, tz, sc], idx) => {
    addLeafyTree(baseWorld, tx, 0.24, tz, sc, 200 + idx, false);
    addGreeneryShrub(baseWorld, tx + 1.4, 0.24, tz + 1.1, 0.95, 0.78, [0.94, 1.04, 0.88], 300 + idx);
    addGreeneryShrub(baseWorld, tx - 1.3, 0.24, tz - 0.9, 0.82, 0.68, [0.86, 0.98, 0.84], 400 + idx);
  });
  // Lush Waterfront Promenade Planter Hedges flanking Battery Park Esplanade Benches (Z = bat.z - 8.5 = 263.5)
  for (const bx of [-63, -51, -19, -7]) {
    addGreeneryShrub(baseWorld, bx - 1.8, 0.24, 263.5, 0.80, 0.65, [0.95, 1.05, 0.88], bx + 500);
    addGreeneryShrub(baseWorld, bx + 1.8, 0.24, 263.5, 0.80, 0.65, [0.90, 1.00, 0.84], bx + 600);
  }

  // 7. Curbside Wall Street Vehicles are now LIVE DRIVABLE VEHICLES managed by DriveSystem (js/movement.js) & drawn dynamically in js/main.js!
}

// =========================================================================
// 6A-1B. CENTRAL PARK NORTH EXPANSION (Z = -366 .. -626 — Step 92!)
// The Mall & American Elm Promenade, Gapstow Stone Arch Bridge & Pond,
// Bethesda Terrace & Angel of the Waters Fountain, The Lake & White Bow Bridge,
// Sheep Meadow, Schist Rock Outcrops & Billionaires' Row Skyline Frame!
// =========================================================================
function buildCentralPark() {
  const turf      = [0.22, 0.38, 0.16];
  const turfLight = [0.27, 0.44, 0.19];
  const pathCol   = [0.54, 0.52, 0.47];
  const schist    = [0.46, 0.45, 0.42];
  const sandstone = [0.76, 0.70, 0.58];
  const parkGreen = [0.12, 0.24, 0.16];
  const waterPond = [0.11, 0.26, 0.34];
  const waterMid  = [0.16, 0.36, 0.44];
  const whiteIron = [0.90, 0.91, 0.88];
  const bronze    = [0.68, 0.52, 0.24];

  // Step 116 (Nano Banana Central Park): Vibrant Emerald & Autumn-Gold Canopy Palette!
  const CP_TINTS = [
    [0.92, 1.12, 0.78], // Lush Central Park emerald oak
    [1.06, 1.18, 0.72], // Sunlit lime American Elm
    [0.82, 1.04, 0.74], // Deep woodland canopy green
    [1.36, 0.94, 0.38], // Golden-hour autumn sugar maple
    [1.28, 0.70, 0.34], // Warm copper-amber oak
    [0.96, 1.14, 0.76]  // Vibrant meadow birch
  ];

  // 1. Expansive Central Park Vibrant Emerald Wilderness Sanctuary (TEX.parkGrass — ZERO flat solid green slab!)
  addBox(baseWorld, 'parkGrass', -36, 0.11, -496, 316, 0.22, 260, [1.02, 1.08, 0.94], { uvTile: 22 });
  // Sunlit Sheep Meadow bright manicured emerald lawn + scattered colorful NYC picnic blankets!
  addBox(baseWorld, 'parkGrass', -120, 0.228, -468, 84, 0.03, 76, [1.14, 1.20, 0.92], { uvTile: 10 });
  const picnicBlankets = [
    [-136, -456, 2.6, 2.0, 0.25, [0.92, 0.34, 0.32]], [-122, -464, 2.4, 2.2, -0.35, [0.34, 0.68, 0.92]],
    [-108, -452, 2.5, 1.9, 0.52, [0.96, 0.84, 0.40]], [-132, -478, 2.4, 2.0, -0.18, [0.96, 0.94, 0.88]],
    [-114, -482, 2.7, 2.1, 0.40, [0.74, 0.48, 0.88]], [-98,  -472, 2.3, 1.9, -0.42, [0.94, 0.54, 0.36]],
    [-142, -468, 2.2, 1.8, 0.15, [0.32, 0.80, 0.62]], [-104, -460, 2.4, 2.0, 0.68, [0.96, 0.44, 0.56]],
    [-126, -448, 2.3, 1.9, -0.22, [0.96, 0.90, 0.72]], [-94,  -484, 2.5, 2.0, 0.12, [0.42, 0.76, 0.92]]
  ];
  for (const [bxP, bzP, bwP, bdP, rotP, colP] of picnicBlankets) {
    addBox(baseWorld, 'solid', bxP, 0.252, bzP, bwP, 0.025, bdP, colP, { rotY: rotP });
    addBox(baseWorld, 'solid', bxP, 0.266, bzP, bwP * 0.62, 0.014, bdP * 0.62, [0.98, 0.96, 0.92], { rotY: rotP });
  }
  // Great Lawn East Meadow + Classic Central Park Softball Diamond (X=56, Z=-494 — clay infield, white chalk baselines & bases!)
  addBox(baseWorld, 'parkGrass', 54, 0.228, -494, 68, 0.03, 58, [1.14, 1.22, 0.92], { uvTile: 8 });
  {
    const dx = 54, dz = -494;
    addBox(baseWorld, 'dirtTrail', dx, 0.246, dz, 17.5, 0.026, 17.5, [1.06, 0.92, 0.74], { rotY: Math.PI / 4, uvTile: 3 });
    addBox(baseWorld, 'parkGrass', dx, 0.256, dz, 11.4, 0.022, 11.4, [1.16, 1.24, 0.92], { rotY: Math.PI / 4, uvTile: 2 });
    addCylinder(baseWorld, 'dirtTrail', dx, 0.278, dz, 1.45, 1.85, 0.04, 10, [1.04, 0.88, 0.70]); // Pitcher's mound
    // White chalk 1st-base & 3rd-base foul lines + crisp base bags!
    addBox(baseWorld, 'solid', dx + 9.2, 0.268, dz - 9.2, 26.0, 0.014, 0.22, [0.96, 0.96, 0.94], { rotY: -Math.PI / 4 });
    addBox(baseWorld, 'solid', dx - 9.2, 0.268, dz - 9.2, 26.0, 0.014, 0.22, [0.96, 0.96, 0.94], { rotY:  Math.PI / 4 });
    for (const [bpx, bpz] of [[dx, dz + 11.2], [dx + 11.2, dz], [dx, dz - 11.2], [dx - 11.2, dz]]) {
      addBox(baseWorld, 'solid', bpx, 0.280, bpz, 0.65, 0.04, 0.65, [0.98, 0.98, 0.96], { rotY: Math.PI / 4 });
    }
  }
  floorZones.push({ minX: -196, maxX: 124, minZ: -628, maxZ: -364, y0: 0.24, y1: 0.24, axis: null });

  // 1B. Step 116 (Nano Banana): Iconic Central Park Loop Drive (Perimeter Asphalt Drive w/ White Dashed Lane & Green Cycling Stripe!)
  {
    const loopAsph = [0.22, 0.23, 0.25], bikeG = [0.16, 0.56, 0.36], dashW = [0.92, 0.92, 0.88];
    // South Drive (Z = -375), West Drive (X = -182), East Drive (X = 110), North Drive (Z = -619)
    addBox(baseWorld, 'solid', -36, 0.248, -375, 298, 0.032, 6.4, loopAsph);
    addBox(baseWorld, 'solid', -36, 0.248, -619, 298, 0.032, 6.2, loopAsph);
    addBox(baseWorld, 'solid', -182, 0.248, -497, 6.4, 0.032, 248, loopAsph);
    addBox(baseWorld, 'solid',  110, 0.248, -497, 6.4, 0.032, 248, loopAsph);
    // Emerald NYC Parks cycling lane stripe & crisp white dashed running/carriage center divider
    addBox(baseWorld, 'solid', -36, 0.266, -372.6, 292, 0.012, 0.95, bikeG);
    addBox(baseWorld, 'solid', -179.6, 0.266, -497, 0.95, 0.012, 242, bikeG);
    addBox(baseWorld, 'solid',  107.6, 0.266, -497, 0.95, 0.012, 242, bikeG);
    for (let dx = -176; dx <= 104; dx += 10) {
      addBox(baseWorld, 'solid', dx, 0.268, -375.6, 4.2, 0.012, 0.16, dashW);
      addBox(baseWorld, 'solid', dx, 0.268, -619.0, 4.2, 0.012, 0.16, dashW);
    }
    for (let dz = -612; dz <= -382; dz += 10) {
      addBox(baseWorld, 'solid', -182.6, 0.268, dz, 0.16, 0.012, 4.2, dashW);
      addBox(baseWorld, 'solid',  110.6, 0.268, dz, 0.16, 0.012, 4.2, dashW);
    }
    // Pedestrian zebra crosswalks at The Mall (-36) & Gapstow (+36) South Drive gateways
    for (const cwX of [-36, 36]) {
      for (let si = -3; si <= 3; si++) {
        addBox(baseWorld, 'solid', cwX + si * 1.15, 0.269, -375, 0.55, 0.012, 5.2, dashW);
      }
    }
  }

  // 2. Historic Cut-Stone Perimeter Park Wall (with wide open pedestrian & carriage gateways!)
  const addParkWall = (cx, cz, w, d) => {
    addBox(baseWorld, 'marble', cx, 0.74, cz, w, 1.02, d, schist, { collide: true, uvTile: 6 });
    addBox(baseWorld, 'solid',  cx, 1.28, cz, w + 0.12, 0.10, d + 0.12, [0.60, 0.59, 0.55]);
  };
  // South Wall along 59th St / Central Park South (Gateways at Columbus Circle X=-142, Mall X=-36, Grand Army X=68)
  addParkWall(-172, -366, 44, 0.75);
  addParkWall( -89, -366, 86, 0.75);
  addParkWall(  16, -366, 84, 0.75);
  addParkWall( 100, -366, 44, 0.75);
  // North Wall along Central Park North (Gateway at X=-36)
  addParkWall(-121, -626, 146, 0.75);
  addParkWall(  49, -626, 146, 0.75);
  // West Wall (Central Park West) & East Wall (Fifth Ave) with mid-park transverse entry gaps
  addParkWall(-194, -432, 0.75, 132);
  addParkWall(-194, -566, 0.75, 120);
  addParkWall( 122, -432, 0.75, 132);
  addParkWall( 122, -566, 0.75, 120);
  // Ornate carved stone gate piers flanking Central Park South Main Mall Entrance (X = -46 and -26)
  for (const gx of [-46, -26, 58, 78, -152, -132]) {
    addBox(baseWorld, 'marble', gx, 1.55, -366, 1.35, 2.65, 1.35, sandstone, { collide: true });
    addBox(baseWorld, 'solid',  gx, 2.94, -366, 1.52, 0.18, 1.52, [0.62, 0.58, 0.50]);
    addEllipsoid(baseWorld, 'solid', gx, 3.25, -366, 0.24, 0.28, 0.24, 0, [1.0, 0.88, 0.55], 0.94, 8, 5);
  }

  // 3. Natural Dirt & Gravel Wilderness Trails + The Mall Ceremonial Promenade (TEX.dirtTrail!)
  addBox(baseWorld, 'dirtTrail', -36, 0.246, -438, 14.2, 0.05, 146, [0.96, 0.94, 0.90], { uvTile: 14 }); // The Mall wide gravel walk
  addBox(baseWorld, 'dirtTrail',   0, 0.246, -456, 86.0, 0.05, 6.8, [0.94, 0.92, 0.88], { uvTile: 10 }); // Trail linking Mall -> Gapstow Pond
  addBox(baseWorld, 'dirtTrail',  36, 0.246, -384,  7.6, 0.05, 36.0,[0.94, 0.92, 0.88], { uvTile: 6 });  // South approach to Gapstow Bridge
  addBox(baseWorld, 'dirtTrail',  36, 0.246, -450,  7.6, 0.05, 32.0,[0.94, 0.92, 0.88], { uvTile: 6 });  // North exit from Gapstow Bridge
  addBox(baseWorld, 'dirtTrail', -84, 0.246, -496, 98.0, 0.05, 6.2, [0.92, 0.90, 0.86], { uvTile: 10 }); // Winding trail to Sheep Meadow
  addBox(baseWorld, 'dirtTrail', -102, 0.246, -536, 7.2, 0.05, 44.0,[0.92, 0.90, 0.86], { uvTile: 6 });  // Approach North to Bow Bridge
  addBox(baseWorld, 'dirtTrail', -126, 0.246, -436, 48.0, 0.04, 5.4,[0.94, 0.90, 0.84], { rotY: 0.42, uvTile: 6 }); // Diagonal dirt trail up toward Ramble Ridge!

  // Classic Central Park Bench & Vintage Cast-Iron Globe Lamp helper
  const addParkBench = (bx, bz, rotY) => {
    const ca = Math.cos(rotY), sa = Math.sin(rotY);
    addBox(baseWorld, 'solid', bx, 0.62, bz, 2.25, 0.10, 0.56, [0.46, 0.30, 0.17], { rotY });
    addBox(baseWorld, 'solid', bx - sa * 0.24, 0.96, bz - ca * 0.24, 2.25, 0.44, 0.09, [0.46, 0.30, 0.17], { rotY });
    for (const lx of [-0.92, 0.0, 0.92]) {
      addBox(baseWorld, 'solid', bx + lx * ca, 0.52, bz - lx * sa, 0.09, 0.64, 0.54, parkGreen, { rotY });
    }
  };
  const addParkLamp = (lx, lz) => {
    addCylinder(baseWorld, 'solid', lx, 0.55, lz, 0.14, 0.20, 0.62, 8, [0.10, 0.14, 0.12]);
    addCylinder(baseWorld, 'solid', lx, 2.25, lz, 0.06, 0.09, 3.25, 8, [0.12, 0.16, 0.14]);
    addEllipsoid(baseWorld, 'solid', lx, 4.08, lz, 0.22, 0.26, 0.22, 0, [1.0, 0.90, 0.62], 0.96, 8, 5);
  };

  // 4. THE MALL & LITERARY WALK — Dense Cathedral Double-Row of Mature Interlocking American Elms, Benches, Lamps & Shrub Beds!
  for (let mz = -382; mz >= -492; mz -= 11) {
    for (const side of [-1, 1]) {
      const ex = -36 + side * 11.4;
      const elmTint = (Math.abs(mz) % 33 === 0) ? CP_TINTS[3] : CP_TINTS[1];
      addLeafyTree(baseWorld, ex, 0.24, mz, 2.38 + (Math.abs(mz) % 7) * 0.04, 1000 + Math.abs(mz) + side * 17, false, elmTint);
      // Outer cathedral companion elm row giving the authentic lush overarching Mall boulevard canopy!
      if (Math.abs(mz) % 22 === 0) {
        addLeafyTree(baseWorld, ex + side * 8.6, 0.24, mz - 4.5, 2.55, 1080 + Math.abs(mz) + side * 23, false, CP_TINTS[(Math.abs(mz) + (side > 0 ? 1 : 4)) % CP_TINTS.length]);
      }
      addGreeneryShrub(baseWorld, ex + side * 1.8, 0.24, mz + 4.5, 1.15, 0.85, [0.94, 1.08, 0.84], 1200 + Math.abs(mz) + side);
      if (Math.abs(mz) % 22 === 0) {
        addParkBench(-36 + side * 8.2, mz + 5.5, side > 0 ? Math.PI / 2 : -Math.PI / 2);
        addParkLamp(-36 + side * 8.0, mz);
      }
    }
  }

  // 5. THE POND & WALKABLE SCULPTED SCHIST-STONE ARCHED GAPSTOW BRIDGE (X = +36, Z = -418)
  {
    const px = 36, pz = -418;
    // Recessed glistening cerulean-emerald Central Park Pond basin + organic curved schist shoreline promontories & lush reeds
    addBox(baseWorld, 'solid', px, 0.245, pz, 62, 0.04, 42, waterPond, { emissive: 0.06 });
    addBox(baseWorld, 'solid', px, 0.258, pz, 55, 0.02, 35, waterMid, { emissive: 0.09 });
    // Soft mossy shoreline turf promontories breaking up rectangular pond corners organically
    for (const [cxP, czP, rxP, rzP] of [[8, -399, 10, 7], [64, -399, 10, 7], [8, -437, 11, 7], [64, -437, 11, 7]]) {
      addEllipsoid(baseWorld, 'parkGrass', cxP, 0.14, czP, rxP, 0.24, rzP, 0.3, [1.04, 1.12, 0.92], 0, 10, 4);
    }
    for (let bi = 0; bi < 16; bi++) {
      const a = (bi / 16) * Math.PI * 2;
      const rx = px + Math.cos(a) * 30.5, rz = pz + Math.sin(a) * 20.5;
      if (Math.abs(rx - px) < 5.5) continue; // Keep bridge approaches open!
      addEllipsoid(baseWorld, 'schistRock', rx, 0.56, rz, 1.8 + (bi % 3) * 0.55, 0.68, 1.4 + (bi % 2) * 0.45, a, [0.92, 0.92, 0.90], 0, 7, 4);
      addCattailCluster(baseWorld, rx - Math.cos(a) * 1.4, 0.24, rz - Math.sin(a) * 1.2, 1.55, 1.65, 1550 + bi);
      addCattailCluster(baseWorld, rx + Math.sin(a) * 1.8, 0.24, rz - Math.cos(a) * 1.6, 1.35, 1.45, 1580 + bi);
      addMeadowTuft(baseWorld, rx + Math.cos(a) * 2.4, 0.24, rz + Math.sin(a) * 2.2, 1.9, 1.05, [0.96, 1.00, 0.84], 1595 + bi);
      if (bi % 2 === 0) addGreeneryShrub(baseWorld, rx + Math.cos(a) * 1.6, 0.24, rz + Math.sin(a) * 1.6, 1.4, 1.0, [0.88, 1.00, 0.82], 1500 + bi);
    }
    // Step 99 + 103 (Nano Banana 5): Smooth 18-Segment Curved Manhattan Schist Gapstow Bridge w/ Solid Spandrel Walls, Crisp Hollow Arch Opening, Corner Bollard Pillars & Draped Dark Ivy!
    const segs = 18, zStart = pz - 18, zEnd = pz + 18, segL = (zEnd - zStart) / segs;
    for (let si = 0; si < segs; si++) {
      const f0 = si / segs, f1 = (si + 1) / segs;
      const y0 = 0.24 + Math.sin(f0 * Math.PI) * 2.30;
      const y1 = 0.24 + Math.sin(f1 * Math.PI) * 2.30;
      const ym = (y0 + y1) * 0.5;
      const za = zStart + si * segL, zb = za + segL, zm = (za + zb) * 0.5;
      addBox(baseWorld, 'dirtTrail',  px, ym - 0.14, zm, 6.2, 0.28, segL + 0.28, [0.84, 0.82, 0.78], { uvTile: 2 });
      addBox(baseWorld, 'schistRock', px - 3.15, ym + 0.48, zm, 0.54, 1.06, segL + 0.26, [0.86, 0.84, 0.80], { collide: true, uvTile: 2 });
      addBox(baseWorld, 'schistRock', px + 3.15, ym + 0.48, zm, 0.54, 1.06, segL + 0.26, [0.86, 0.84, 0.80], { collide: true, uvTile: 2 });
      // Smooth continuous curved sandstone coping on both bridge parapets
      for (const side of [-3.15, 3.15]) {
        addLimbSegment(baseWorld, 'solid', [px + side, y0 + 1.04, za], [px + side, y1 + 1.04, zb], 0.16, 0.16, 6, sandstone);
      }
      // Solid masonry abutments at ends + sculpted hollow arch spandrel walls & curved stone voussoir intrados over the reflective water!
      if (si < 3 || si >= segs - 3) {
        addBox(baseWorld, 'schistRock', px, ym * 0.5 + 0.10, zm, 6.65, Math.max(0.45, ym + 0.15), segL + 0.20, [0.80, 0.78, 0.74], { uvTile: 2 });
      } else {
        const u0 = (si - 3) / 12, u1 = (si + 1 - 3) / 12, um = (u0 + u1) * 0.5;
        const aY0 = 0.22 + Math.sin(u0 * Math.PI) * 1.72;
        const aY1 = 0.22 + Math.sin(u1 * Math.PI) * 1.72;
        const aYm = (aY0 + aY1) * 0.5;
        const spH = Math.max(0.24, (ym - 0.12) - aYm);
        for (const side of [-3.10, 3.10]) {
          addBox(baseWorld, 'schistRock', px + side, aYm + spH * 0.5, zm, 0.62, spH + 0.12, segL + 0.22, [0.82, 0.80, 0.76], { uvTile: 2 });
          addLimbSegment(baseWorld, 'schistRock', [px + side, aY0, za], [px + side, aY1, zb], 0.22, 0.22, 6, [0.72, 0.70, 0.66]);
        }
        // Dark shaded arched stone vault ceiling spanning inside the hollow water passage
        addBox(baseWorld, 'schistRock', px, aYm + 0.10, zm, 5.8, 0.18, segL + 0.24, [0.34, 0.35, 0.33], { bottomFace: true });
      }
      // Trailing emerald-olive ivy clusters draped naturally along the stone parapet flanks!
      if (si >= 2 && si <= segs - 3 && si % 2 === 0) {
        addGreeneryShrub(baseWorld, px - 3.38, ym + 0.35, zm, 0.95, 0.72, [0.58, 0.76, 0.48], 1640 + si);
        addGreeneryShrub(baseWorld, px + 3.38, ym + 0.32, zm, 0.95, 0.72, [0.56, 0.74, 0.46], 1680 + si);
      }
      floorZones.push({ minX: px - 2.9, maxX: px + 2.9, minZ: za - 0.1, maxZ: zb + 0.1, y0, y1, axis: 'z' });
    }
    // 4 Rounded Schist Corner Abutment Pillars w/ Hemispherical Capstones & Extra Foreground Mossy Boulders/Reeds!
    for (const sx of [-3.32, 3.32]) for (const sz of [-18.1, 18.1]) {
      addCylinder(baseWorld, 'schistRock', px + sx, 0.88, pz + sz, 0.46, 0.54, 1.32, 8, [0.82, 0.80, 0.76]);
      addEllipsoid(baseWorld, 'solid', px + sx, 1.62, pz + sz, 0.44, 0.28, 0.44, 0, sandstone, 0, 8, 5);
    }
    for (const [bxR, bzR, rx, ry, rz] of [
      [15.5, -403.5, 2.3, 0.76, 1.6], [22.0, -401.2, 1.8, 0.62, 1.3],
      [51.0, -402.0, 2.1, 0.72, 1.5], [57.5, -405.5, 2.4, 0.82, 1.7]
    ]) {
      addEllipsoid(baseWorld, 'schistRock', bxR, 0.46, bzR, rx, ry, rz, 0.3, [0.76, 0.78, 0.72], 0, 7, 4);
      addCattailCluster(baseWorld, bxR - 1.2, 0.24, bzR - 1.1, 1.6, 1.75, 1710 + Math.round(bxR));
    }
    // Lush multi-tone mature weeping willows & golden autumn maples framing the Gapstow Bridge postcard silhouette!
    for (const [tx, tz, sc, ti] of [
      [68, -404, 2.48, 0], [72, -420, 2.56, 3], [72, -434, 2.44, 1], [58, -442, 2.38, 0],
      [ 4, -402, 2.46, 1], [ 3, -418, 2.58, 4], [ 6, -436, 2.48, 0], [18, -442, 2.34, 3],
      [16, -394, 2.36, 0], [56, -394, 2.42, 1]
    ]) {
      addLeafyTree(baseWorld, tx, 0.24, tz, sc, 1600 + Math.abs(tz) + Math.abs(tx), false, CP_TINTS[ti]);
    }
  }

  // 6. BETHESDA TERRACE 5-BAY CARVED SANDSTONE ARCADE, GRAND TWIN WALKABLE STAIRCASES & SCULPTED ANGEL OF THE WATERS FOUNTAIN (X = -36, Z = -526)
  {
    const bx = -36, bz = -526;
    // Step 103 (Nano Banana 5): Authentic 5-Bay Carved Sandstone Arched Arcade (X = -51..-21) + Flanking Grand Twin Ascending Staircases!
    const oz = -504;
    const sandHi = [0.86, 0.80, 0.68], sandTrim = [0.78, 0.72, 0.59], archShade = [0.16, 0.14, 0.12];
    // 6 Carved Sandstone Arcade Piers creating 5 bays (Center 3 bays open & walkable from The Mall -> Fountain; Outer 2 bays recessed arched alcoves!)
    for (let pi = 0; pi <= 5; pi++) {
      const px = bx - 15.0 + pi * 6.0;
      const isOuter = (pi === 0 || pi === 5);
      addBox(baseWorld, 'marble', px, 2.35, oz, isOuter ? 1.55 : 1.05, 4.30, 6.8, sandstone, { collide: true, uvTile: 3 });
      addBox(baseWorld, 'solid',  px, 0.62, oz - 3.35, isOuter ? 1.72 : 1.24, 0.56, 0.34, sandTrim); // Pier plinth base
      addBox(baseWorld, 'solid',  px, 2.72, oz - 3.35, isOuter ? 1.76 : 1.28, 0.24, 0.38, sandHi);   // Impost spring capital
      addBox(baseWorld, 'solid',  px, 2.72, oz + 3.35, isOuter ? 1.76 : 1.28, 0.24, 0.38, sandHi);
    }
    // 5 Semicircular Carved Sandstone Arches (Front & Back Facades) + Recessed Outer Alcove Shadow Walls
    for (let bi = 0; bi < 5; bi++) {
      const acx = bx - 12.0 + bi * 6.0;
      const rArch = 2.42, archY0 = 2.74;
      for (const fzOff of [-3.22, 3.22]) {
        for (let ai = 0; ai < 8; ai++) {
          const t0 = (ai / 8) * Math.PI, t1 = ((ai + 1) / 8) * Math.PI;
          const x0 = acx - Math.cos(t0) * rArch, y0 = archY0 + Math.sin(t0) * 1.48;
          const x1 = acx - Math.cos(t1) * rArch, y1 = archY0 + Math.sin(t1) * 1.48;
          addLimbSegment(baseWorld, 'solid', [x0, y0, oz + fzOff], [x1, y1, oz + fzOff], 0.24, 0.24, 6, sandHi);
        }
        // Carved spandrel infill panels flanking the arch crown up to cornice
        for (const sgn of [-1, 1]) {
          addBox(baseWorld, 'marble', acx + sgn * 2.15, 4.02, oz + fzOff, 1.35, 0.92, 0.32, sandstone);
        }
      }
      // Outer bays (0 & 4) get recessed dark arched alcove backdrops + sculpted rosette medallions
      if (bi === 0 || bi === 4) {
        addBox(baseWorld, 'solid', acx, 2.35, oz - 1.4, 4.9, 4.15, 0.36, archShade, { collide: true });
        addEllipsoid(baseWorld, 'solid', acx, 2.55, oz - 1.62, 0.56, 0.56, 0.14, 0, sandTrim, 0, 10, 5);
      } else {
        // Center 3 walkable arcade bays have warm glowing brass-hung arcade globe lamps!
        addCylinder(baseWorld, 'solid', acx, 4.02, oz, 0.03, 0.03, 0.56, 6, bronze);
        addEllipsoid(baseWorld, 'solid', acx, 3.68, oz, 0.22, 0.24, 0.22, 0, [1.0, 0.88, 0.56], 0.98, 8, 5);
      }
    }
    // Upper Terrace Walkable Overpass Deck, Carved Cornice Frieze & Rhythmic Stone Balustrades!
    addBox(baseWorld, 'marble', bx, 4.65, oz, 48.0, 0.68, 7.4, sandstone, { bottomFace: true, uvTile: 8 });
    addBox(baseWorld, 'solid',  bx, 4.98, oz - 3.74, 48.4, 0.18, 0.28, sandHi); // Carved North cornice frieze
    addBox(baseWorld, 'solid',  bx, 4.98, oz + 3.74, 48.4, 0.18, 0.28, sandHi); // Carved South cornice frieze
    floorZones.push({ minX: bx - 24.0, maxX: bx + 24.0, minZ: oz - 3.6, maxZ: oz + 3.6, y0: 4.65, y1: 4.65, axis: null });
    // Upper Terrace Top Coping Rail + Baluster Spindles (gap kept cleanly open at the West & East staircase landings!)
    addBox(baseWorld, 'solid', bx, 5.76, oz - 3.55, 31.0, 0.16, 0.38, sandHi);
    addBox(baseWorld, 'solid', bx, 5.76, oz + 3.55, 47.6, 0.16, 0.38, sandHi);
    for (let rx = bx - 14.5; rx <= bx + 14.5; rx += 1.45) {
      addCylinder(baseWorld, 'solid', rx, 5.36, oz - 3.55, 0.08, 0.10, 0.72, 6, sandTrim);
      addCylinder(baseWorld, 'solid', rx, 5.36, oz + 3.55, 0.08, 0.10, 0.72, 6, sandTrim);
    }
    // Grand Twin Walkable Ascending Sandstone Staircases (West X = -55..-49.6 & East X = -22.4..-17, rising South from Plaza Z=-519 -> Upper Terrace Z=-507.6!)
    for (const sSide of [-1, 1]) {
      const stX = bx + sSide * 18.8;
      const stW = 5.4, steps = 16, zBot = -519.2, zTop = -507.6;
      const yBot = 0.42, yTop = 4.65, stepD = (zTop - zBot) / steps, stepH = (yTop - yBot) / steps;
      for (let ti = 0; ti < steps; ti++) {
        const tz = zBot + (ti + 0.5) * stepD;
        const ty = yBot + (ti + 1) * stepH;
        addBox(baseWorld, 'marble', stX, ty - stepH * 0.5, tz, stW, stepH + 0.04, stepD + 0.06, sandstone, { uvTile: 2 });
        if (ti % 2 === 1) {
          addBox(baseWorld, 'marble', stX, (ty - stepH) * 0.5 + 0.18, tz, stW + 0.6, Math.max(0.3, ty - stepH), stepD * 2.05, sandTrim);
        }
      }
      // Walkable sloped floorZone matching the ascending stone steps cleanly!
      floorZones.push({ minX: stX - stW * 0.5, maxX: stX + stW * 0.5, minZ: zBot - 0.25, maxZ: zTop + 0.35, y0: yBot, y1: yTop, axis: 'z' });
      // Sculpted Raking Sandstone Balustrade Cheek Walls + Carved Top & Bottom Newel Urn Plinths!
      for (const wallSide of [-1, 1]) {
        const wx = stX + wallSide * (stW * 0.5 + 0.34);
        addLimbSegment(baseWorld, 'solid', [wx, yBot + 0.98, zBot - 0.2], [wx, yTop + 0.98, zTop + 0.2], 0.24, 0.24, 6, sandHi);
        addLimbSegment(baseWorld, 'marble', [wx, yBot + 0.44, zBot - 0.2], [wx, yTop + 0.44, zTop + 0.2], 0.32, 0.32, 6, sandstone);
        // Bottom & Top Carved Square Newel Posts w/ Classical Sandstone Urns
        addBox(baseWorld, 'marble', wx, yBot + 0.68, zBot - 0.55, 0.92, 1.38, 0.92, sandHi, { collide: true });
        addCylinder(baseWorld, 'solid', wx, yBot + 1.56, zBot - 0.55, 0.28, 0.18, 0.42, 8, sandTrim);
        addBox(baseWorld, 'marble', wx, yTop + 0.62, zTop + 0.35, 0.98, 1.32, 0.98, sandHi, { collide: true });
        addCylinder(baseWorld, 'solid', wx, yTop + 1.48, zTop + 0.35, 0.30, 0.20, 0.44, 8, sandTrim);
      }
    }
    // Grand stepped Bethesda sandstone plaza overlooking The Lake
    addBox(baseWorld, 'marble', bx, 0.20, bz, 48, 0.42, 34, sandstone, { uvTile: 8 });
    floorZones.push({ minX: bx - 24, maxX: bx + 24, minZ: bz - 17, maxZ: bz + 17, y0: 0.42, y1: 0.42, axis: null });
    // Sculpted Sandstone Terrace Balustrades overlooking The Lake (North edge Z = -543)
    for (const side of [-1, 1]) {
      addBox(baseWorld, 'marble', bx + side * 15.5, 0.96, bz - 16.5, 16.5, 1.05, 0.65, sandstone, { collide: true });
      addBox(baseWorld, 'solid',  bx + side * 15.5, 1.52, bz - 16.5, 16.9, 0.12, 0.78, [0.84, 0.79, 0.68]);
      addParkLamp(bx + side * 7.2, bz - 16.5);
      addParkLamp(bx + side * 22.5, bz - 16.5);
    }
    // Iconic Multi-Tiered Bethesda Fountain + Wide Stepped Granite Basin Rim + Shimmering Turquoise Pool + Gilded Bronze Angel of the Waters!
    addCylinder(baseWorld, 'marble', bx, 0.52, bz, 8.45, 8.65, 0.24, 24, sandTrim);        // Wide lower stepped granite apron
    addCylinder(baseWorld, 'marble', bx, 0.76, bz, 7.95, 8.20, 0.54, 24, sandstone);       // Main circular stone basin wall
    addCylinder(baseWorld, 'solid',  bx, 1.06, bz, 8.12, 8.08, 0.12, 24, sandHi);          // Molded classical granite coping lip
    addCylinder(baseWorld, 'solid',  bx, 0.92, bz, 7.45, 7.45, 0.22, 24, [0.09, 0.42, 0.50], 0.26); // Shimmering turquoise pool
    addCylinder(baseWorld, 'marble', bx, 1.65, bz, 2.2, 2.8, 1.45, 14, [0.36, 0.34, 0.30]); // Sculpted lower stone pedestal
    addCylinder(baseWorld, 'solid',  bx, 2.48, bz, 3.1, 1.2, 0.42, 16, bronze);            // Upper bronze water-catch tazza bowl
    addCylinder(baseWorld, 'solid',  bx, 2.66, bz, 2.7, 2.7, 0.08, 16, [0.22, 0.76, 0.86], 0.55); // Bowl water shimmer
    addCylinder(baseWorld, 'solid',  bx, 3.25, bz, 0.52, 0.76, 1.32, 10, bronze);          // Central fluted bronze column
    // Step 99 (Nano Banana 4): Sculpted Smooth-Lofted Cast-Bronze "Angel of the Waters" w/ Draped Robe, Layered Wings & Shimmering Water Curtains!
    {
      const brDark = [0.36, 0.28, 0.16], brGold = [0.68, 0.54, 0.26], brHi = [0.80, 0.64, 0.32];
      // Lower 4 cherub pedestal figures around the fluted central bronze shaft
      for (let ci = 0; ci < 4; ci++) {
        const a = (ci / 4) * Math.PI * 2 + 0.4;
        const cxC = bx + Math.cos(a) * 0.82, czC = bz + Math.sin(a) * 0.82;
        addCylinder(baseWorld, 'solid', cxC, 3.02, czC, 0.14, 0.18, 0.62, 8, brDark);
        addEllipsoid(baseWorld, 'solid', cxC, 3.40, czC, 0.12, 0.14, 0.12, a, brGold, 0.04, 7, 5);
      }
      // Smooth-lofted classical draped bronze robe from pedestal -> waist -> broad shoulders!
      if (typeof addLoftedSculpt === 'function') {
        const robeRings = [];
        const robeProf = [
          [3.88, 0.44, 0.42, brDark], [4.10, 0.36, 0.34, brDark], [4.38, 0.24, 0.22, brGold],
          [4.62, 0.18, 0.17, brGold], [4.86, 0.26, 0.20, brHi],   [5.02, 0.15, 0.14, brGold]
        ];
        for (const [ry, rx, rz, col] of robeProf) {
          const pts = [];
          for (let k = 0; k < 10; k++) {
            const a = (k / 10) * Math.PI * 2;
            const fold = 1.0 + 0.08 * Math.sin(a * 5.0);
            pts.push([bx + Math.cos(a) * rx * fold, ry, bz + Math.sin(a) * rz * fold]);
          }
          robeRings.push({ center: [bx, ry, bz], pts, col, em: 0.04 });
        }
        addLoftedSculpt(baseWorld, 'solid', robeRings, true, true);
      } else {
        addCylinder(baseWorld, 'solid', bx, 4.42, bz, 0.24, 0.40, 1.15, 10, brGold, 0.06);
      }
      // Sculpted head, laurel halo crown & outstretched blessing arms
      addEllipsoid(baseWorld, 'solid', bx, 5.18, bz, 0.15, 0.19, 0.16, 0, brHi, 0.08, 9, 6);
      for (const sgn of [-1, 1]) {
        // Outstretched blessing bronze arm
        addLimbSegment(baseWorld, 'solid', [bx + sgn * 0.22, 4.86, bz], [bx + sgn * 0.56, 4.72, bz + 0.16], 0.055, 0.038, 6, brGold, 0.05);
        // Sculpted 3-tier sweeping arched feathered bronze wings (graceful silhouette!)
        addLimbSegment(baseWorld, 'solid', [bx + sgn * 0.14, 4.92, bz - 0.12], [bx + sgn * 0.84, 5.46, bz - 0.28], 0.11, 0.08, 7, brHi, 0.08);
        addLimbSegment(baseWorld, 'solid', [bx + sgn * 0.84, 5.46, bz - 0.28], [bx + sgn * 1.48, 5.64, bz - 0.40], 0.08, 0.03, 6, brHi, 0.10);
        addLimbSegment(baseWorld, 'solid', [bx + sgn * 0.16, 4.78, bz - 0.13], [bx + sgn * 1.18, 5.12, bz - 0.34], 0.09, 0.04, 6, brGold, 0.06);
        addLimbSegment(baseWorld, 'solid', [bx + sgn * 0.18, 4.62, bz - 0.13], [bx + sgn * 0.88, 4.74, bz - 0.28], 0.07, 0.03, 5, brDark, 0.04);
      }
      // 12 Graceful Translucent Water Curtain Streams cascading around the upper tazza bowl!
      for (let wi = 0; wi < 12; wi++) {
        const a = (wi / 12) * Math.PI * 2;
        const r0 = 2.75, r1 = 3.65;
        addLimbSegment(baseWorld, 'solid',
          [bx + Math.cos(a) * r0, 2.66, bz + Math.sin(a) * r0],
          [bx + Math.cos(a) * r1, 0.94, bz + Math.sin(a) * r1],
          0.032, 0.065, 5, [0.74, 0.94, 1.00], 0.58);
      }
    }
    // Bonus Central Park Exploration Rewards tucked cleanly beside Bethesda Terrace!
    addPickup('gpu', bx + 15.0, 1.10, bz + 8.0, 'CENTRAL PARK BONUS NVDA TENSOR GPU');
    addCrate(bx - 16.0, 0.42, bz + 8.0, 2);
  }

  // 7. THE LAKE, SCULPTED WHITE CAST-IRON BOW BRIDGE (X = -102, Z = -584) & LOEB BOATHOUSE DOCK!
  {
    const lx = -36, lz = -584;
    addBox(baseWorld, 'solid', lx, 0.245, lz, 250, 0.04, 56, waterPond, { emissive: 0.06 });
    addBox(baseWorld, 'solid', lx, 0.258, lz, 236, 0.02, 48, waterMid, { emissive: 0.09 });
    // Natural curved mossy peninsulas softening the Lake's 4 corners & Ramble shore!
    for (const [pxL, pzL, rxL, rzL] of [[-156, -558, 18, 9], [84, -558, 16, 9], [-156, -610, 18, 9], [84, -610, 16, 9], [-72, -556, 14, 6], [18, -556, 16, 6]]) {
      addEllipsoid(baseWorld, 'parkGrass', pxL, 0.16, pzL, rxL, 0.26, rzL, 0.2, [1.02, 1.10, 0.92], 0, 10, 4);
    }
    // Walkable White Cast-Iron Bow Bridge spanning the West Arm of The Lake (X = -102, Z = -608 .. -560)
    const bbx = -102, bSegs = 12, bz0 = -608, bz1 = -560, bLen = (bz1 - bz0) / bSegs;
    for (let si = 0; si < bSegs; si++) {
      const f0 = si / bSegs, f1 = (si + 1) / bSegs, fm = (f0 + f1) * 0.5;
      const y0 = 0.24 + Math.sin(f0 * Math.PI) * 2.65;
      const y1 = 0.24 + Math.sin(f1 * Math.PI) * 2.65;
      const ym = (y0 + y1) * 0.5;
      const za = bz0 + si * bLen, zb = za + bLen, zm = (za + zb) * 0.5;
      addBox(baseWorld, 'pierDeck', bbx, ym - 0.10, zm, 4.8, 0.22, bLen + 0.2, [0.76, 0.64, 0.50], { uvTile: 2 });
      for (const side of [-2.45, 2.45]) {
        addBox(baseWorld, 'solid', bbx + side, ym + 0.88, zm, 0.12, 0.10, bLen + 0.2, whiteIron, { collide: true }); // Top iron rail
        addBox(baseWorld, 'solid', bbx + side, ym + 0.42, zm, 0.08, 0.08, bLen + 0.2, whiteIron); // Mid filigree bar
        addCylinder(baseWorld, 'solid', bbx + side, ym + 0.44, zm, 0.04, 0.04, 0.88, 5, whiteIron);
      }
      floorZones.push({ minX: bbx - 2.3, maxX: bbx + 2.3, minZ: za - 0.1, maxZ: zb + 0.1, y0, y1, axis: 'z' });
      // Step 95: Signature Bow Bridge curved white cast-iron parabolic underside arch ribs!
      for (const side of [-2.42, 2.42]) {
        addLimbSegment(baseWorld, 'solid', [bbx + side, y0 - 0.28, za], [bbx + side, y1 - 0.28, zb], 0.11, 0.11, 6, whiteIron);
      }
    }
    // Bow Bridge 4 Sculpted Stone Abutment Plinths & Decorative Cast-Iron Corner Urns!
    for (const sx of [-2.68, 2.68]) for (const sz of [bz0, bz1]) {
      addBox(baseWorld, 'marble', bbx + sx, 0.85, sz, 0.92, 1.32, 0.92, sandstone, { collide: true });
      addCylinder(baseWorld, 'solid', bbx + sx, 1.72, sz, 0.28, 0.18, 0.46, 8, whiteIron);
      addEllipsoid(baseWorld, 'solid', bbx + sx, 1.98, sz, 0.30, 0.12, 0.30, 0, whiteIron, 0, 8, 4);
    }
    // Step 95: THE LOEB BOATHOUSE LAKESIDE PAVILION, CAFÉ VERANDA & TIMBER ROWBOAT DOCK (X = 64, Z = -544..-558)
    addBox(baseWorld, 'solid', 64, 0.245, -536, 12.0, 0.05, 36.0, pathCol); // Path linking Boathouse to East Park
    addBox(baseWorld, 'solid', 14, 0.245, -536, 98.0, 0.05, 6.5, pathCol);  // Lakeside promenade linking Bethesda -> Boathouse!
    // Loeb Boathouse Classic Brick, Terracotta-Red Hipped Roof & Heritage-Green Timber Lakeside Pavilion (X = 64, Z = -545)
    {
      const lbx = 64, lbz = -545;
      addBox(baseWorld, 'cafeBrick', lbx, 2.35, lbz, 19.5, 4.2, 8.6, [0.88, 0.82, 0.78], { collide: true, uvTile: 5 });
      addBox(baseWorld, 'solid',     lbx, 4.58, lbz - 1.2, 21.6, 0.34, 11.6, [0.92, 0.90, 0.86]); // Crisp white veranda fascia
      // Iconic Nano Banana Terracotta-Red Stepped Hipped Roof + Central Cupola Lantern!
      addBox(baseWorld, 'solid',     lbx, 5.05, lbz - 0.8, 20.8, 0.62, 10.6, [0.68, 0.26, 0.20]);
      addBox(baseWorld, 'solid',     lbx, 5.58, lbz - 0.6, 17.6, 0.56,  8.2, [0.74, 0.30, 0.22]);
      addBox(baseWorld, 'solid',     lbx, 6.02, lbz - 0.6, 13.8, 0.42,  5.6, [0.64, 0.24, 0.18]);
      addBox(baseWorld, 'solid',     lbx, 6.52, lbz - 0.6,  3.2, 0.68,  2.6, [0.92, 0.90, 0.86]); // White roof cupola
      addBox(baseWorld, 'solid',     lbx, 7.02, lbz - 0.6,  3.6, 0.36,  3.0, [0.18, 0.44, 0.36]); // Verdigris cupola cap
      // Warm glowing lakeside veranda windows + timber porch columns + heritage Loeb Boathouse signboard!
      for (const wx of [lbx - 6.0, lbx, lbx + 6.0]) {
        addBox(baseWorld, 'solid', wx, 2.35, lbz - 4.35, 4.2, 2.2, 0.10, [0.10, 0.22, 0.15]);
        addBox(baseWorld, 'porticoGlass', wx, 2.35, lbz - 4.40, 3.8, 1.9, 0.06, [0.85, 0.72, 0.45], { uvStretch: true, emissive: 0.46 });
      }
      for (const px of [lbx - 9.4, lbx - 4.7, lbx, lbx + 4.7, lbx + 9.4]) {
        addCylinder(baseWorld, 'solid', px, 2.35, lbz - 6.4, 0.14, 0.16, 4.25, 8, whiteIron);
      }
      addBox(baseWorld, 'boathouseSign', lbx, 4.66, lbz - 6.94, 7.6, 1.42, 0.12, [1, 1, 1], { uvStretch: true, emissive: 0.85 });
      // Lakeside veranda café bistro tables
      for (const tx of [lbx - 5.2, lbx + 5.2]) {
        addCylinder(baseWorld, 'solid', tx, 0.66, lbz - 5.4, 0.05, 0.08, 0.76, 6, [0.16, 0.18, 0.20]);
        addCylinder(baseWorld, 'solid', tx, 1.06, lbz - 5.4, 0.56, 0.56, 0.06, 10, [0.92, 0.90, 0.85]);
      }
    }
    // Loeb Boathouse Timber Rowboat Dock + 4 Moored Rental Rowboats flanking the LIVE DRIVABLE Rowboat at X=64!
    addBox(baseWorld, 'pierDeck', 64, 0.42, -556, 20.0, 0.34, 5.2, [0.82, 0.74, 0.62], { uvTile: 3 });
    floorZones.push({ minX: 54, maxX: 74, minZ: -559, maxZ: -551, y0: 0.58, y1: 0.58, axis: null });
    for (const [rbx, rbCol] of [[56.2, [0.16, 0.42, 0.28]], [59.4, [0.76, 0.28, 0.22]], [68.6, [0.18, 0.38, 0.58]], [71.8, [0.16, 0.42, 0.28]]]) {
      addEllipsoid(baseWorld, 'solid', rbx, 0.38, -561.5, 0.82, 0.30, 2.15, 0.10, rbCol, 0, 8, 4);
      addBox(baseWorld, 'solid', rbx, 0.48, -561.5, 1.15, 0.06, 0.34, [0.64, 0.46, 0.26]);
    }
  }

  // 8. STEP 96 + 116 (Nano Banana): BELVEDERE CASTLE ON VISTA ROCK, ROLLING HILLS & LUSH MULTI-TONE CENTRAL PARK FOREST!
  // Rolling grassy & rocky terrain hills framing Sheep Meadow, Cedar Hill, Vista Rock & North Woods
  addTerrainKnoll(baseWorld, -154, 0.22, -402, 26, 3.8, 22, 'schistRock', [0.86, 0.86, 0.84], 14); // Vista Rock Schist Outcrop
  addTerrainKnoll(baseWorld, -138, 0.22, -392, 18, 2.4, 15, 'parkGrass',  [1.04, 1.12, 0.92], 12);
  addTerrainKnoll(baseWorld,  -84, 0.22, -442, 24, 2.2, 22, 'parkGrass',  [1.06, 1.14, 0.92], 12); // Central Ramble Grassy Knoll
  addTerrainKnoll(baseWorld,   88, 0.22, -474, 22, 3.0, 20, 'parkGrass',  [1.04, 1.12, 0.92], 14); // Cedar Hill East Knoll
  addTerrainKnoll(baseWorld,   98, 0.22, -482, 12, 3.6, 11, 'schistRock', [0.88, 0.88, 0.86], 10); // Cedar Hill rocky crown
  addTerrainKnoll(baseWorld, -136, 0.22, -616, 26, 4.0, 14, 'schistRock', [0.84, 0.84, 0.82], 14); // North Woods West Cliff Ridge
  addTerrainKnoll(baseWorld,   46, 0.22, -616, 30, 3.8, 14, 'parkGrass',  [1.00, 1.08, 0.90], 14); // North Woods East Ridge

  // ICONIC BELVEDERE CASTLE perched atop Vista Rock (-154, -402, Y = 3.85m — Nano Banana Landmark Overhaul!)
  {
    const cx = -154, cz = -402, baseY = 3.85;
    const castleStone = [0.64, 0.62, 0.58], trimStone = [0.78, 0.75, 0.69], slateRoof = [0.22, 0.26, 0.33], archDark = [0.11, 0.12, 0.15];
    // Walkable X-axis cut-stone grand staircase climbing Vista Rock from East path (-137.0 -> -145.8, Y: 0.24 -> 4.03)
    {
      const steps = 12, xBot = -137.0, xTop = -145.8, yBot = 0.24, yTop = baseY + 0.18;
      const stepW = (xBot - xTop) / steps, stepH = (yTop - yBot) / steps;
      for (let ti = 0; ti < steps; ti++) {
        const sx = xBot - (ti + 0.5) * stepW;
        const sy = yBot + (ti + 1) * stepH;
        addBox(baseWorld, 'marble', sx, sy - stepH * 0.5, cz, stepW + 0.08, stepH + 0.04, 4.4, trimStone, { uvTile: 2 });
        addBox(baseWorld, 'schistRock', sx, (sy - stepH) * 0.5 + 0.10, cz, stepW + 0.10, Math.max(0.25, sy - stepH), 4.7, castleStone, { uvTile: 2 });
      }
      // Solid raking stone cheek walls & carved coping flanking the East castle steps!
      for (const sSide of [-1, 1]) {
        const wz = cz + sSide * 2.42;
        addLimbSegment(baseWorld, 'marble', [xBot + 0.2, yBot + 0.92, wz], [xTop - 0.1, yTop + 0.92, wz], 0.26, 0.26, 6, trimStone);
        addLimbSegment(baseWorld, 'schistRock', [xBot + 0.2, yBot + 0.42, wz], [xTop - 0.1, yTop + 0.42, wz], 0.34, 0.34, 6, castleStone);
        addBox(baseWorld, 'marble', xBot + 0.35, yBot + 0.65, wz, 0.88, 1.32, 0.88, trimStone, { collide: true });
      }
      // Note: floorZone axis='x' interpolates y0 at minX (xTop = -145.8, yTop) -> y1 at maxX (xBot = -137.0, yBot)!
      floorZones.push({ minX: xTop - 0.3, maxX: xBot + 0.3, minZ: cz - 2.2, maxZ: cz + 2.2, y0: yTop, y1: yBot, axis: 'x' });
    }
    // Broad Stone Castle Terrace Platform & Walkable Floor Zone overlooking Central Park
    addBox(baseWorld, 'schistRock', cx, baseY - 0.65, cz, 16.4, 1.35, 13.8, castleStone, { uvTile: 4 });
    addBox(baseWorld, 'marble',     cx, baseY + 0.08, cz, 16.8, 0.20, 14.2, trimStone, { uvTile: 4 });
    floorZones.push({ minX: cx - 8.2, maxX: cx + 8.2, minZ: cz - 6.9, maxZ: cz + 6.9, y0: baseY + 0.18, y1: baseY + 0.18, axis: null });
    // Crenellated Terrace Parapet Battlements (East entry left cleanly open!)
    for (const [bxB, bzB, bwB, bdB] of [
      [cx, cz - 6.7, 16.4, 0.55], [cx, cz + 6.7, 16.4, 0.55], [cx - 7.9, cz, 0.55, 13.4]
    ]) {
      addBox(baseWorld, 'schistRock', bxB, baseY + 0.65, bzB, bwB, 0.95, bdB, castleStone, { collide: true, uvTile: 3 });
    }
    for (let mi = -6; mi <= 6; mi += 2) {
      addBox(baseWorld, 'marble', cx + mi * 1.15, baseY + 1.32, cz - 6.7, 0.95, 0.42, 0.60, trimStone);
      addBox(baseWorld, 'marble', cx + mi * 1.15, baseY + 1.32, cz + 6.7, 0.95, 0.42, 0.60, trimStone);
    }
    // Lower Stone Arched Loggia Pavilion (West-Center Keep) w/ Warm Lit Arched Windows & Upper Viewing Balcony!
    const kx = cx - 1.8, kz = cz + 0.6;
    addBox(baseWorld, 'schistRock', kx, baseY + 2.55, kz, 9.6, 4.8, 7.6, castleStone, { collide: true, uvTile: 4 });
    addBox(baseWorld, 'marble',     kx, baseY + 5.06, kz, 10.2, 0.28, 8.2, trimStone); // Upper cornice belt
    for (const wz of [kz - 2.2, kz, kz + 2.2]) {
      addBox(baseWorld, 'solid', kx + 4.84, baseY + 2.45, wz, 0.14, 2.35, 1.35, archDark);
      addBox(baseWorld, 'porticoGlass', kx + 4.88, baseY + 2.45, wz, 0.06, 2.05, 1.05, [0.92, 0.78, 0.46], { emissive: 0.55 });
    }
    for (const wx of [kx - 2.8, kx, kx + 2.8]) {
      addBox(baseWorld, 'solid', wx, baseY + 2.45, kz - 3.84, 1.45, 2.35, 0.14, archDark);
      addBox(baseWorld, 'porticoGlass', wx, baseY + 2.45, kz - 3.88, 1.15, 2.05, 0.06, [0.92, 0.78, 0.46], { emissive: 0.55 });
    }
    // Upper Balcony Crenellations around Keep Roof
    for (let mi = -4; mi <= 4; mi += 2) {
      addBox(baseWorld, 'marble', kx + mi * 1.1, baseY + 5.55, kz - 3.8, 0.88, 0.72, 0.48, trimStone);
      addBox(baseWorld, 'marble', kx + mi * 1.1, baseY + 5.55, kz + 3.8, 0.88, 0.72, 0.48, trimStone);
    }
    // Signature Tall Square Corner Watchtower + Steep Conical Dark-Slate Spire Turret + Flagstaff!
    const tx = cx - 4.4, tz = cz - 3.2;
    addBox(baseWorld, 'schistRock', tx, baseY + 5.6, tz, 4.6, 11.0, 4.6, castleStone, { collide: true, uvTile: 4 });
    addBox(baseWorld, 'marble',     tx, baseY + 11.2, tz, 5.1, 0.36, 5.1, trimStone); // Corbelled turret cornice
    // Arched turret observation belfry windows on all 4 faces
    for (const [ox, oz, w, d] of [[0, -2.34, 1.4, 0.14], [0, 2.34, 1.4, 0.14], [-2.34, 0, 0.14, 1.4], [2.34, 0, 0.14, 1.4]]) {
      addBox(baseWorld, 'solid', tx + ox, baseY + 9.1, tz + oz, w, 2.1, d, archDark);
      addBox(baseWorld, 'porticoGlass', tx + ox * 1.01, baseY + 9.1, tz + oz * 1.01, w * 0.8, 1.75, d * 0.8, [1.0, 0.86, 0.52], { emissive: 0.65 });
    }
    // Steep Octagonal Dark-Slate Turret Spire + Finial + NYC/US Flag!
    addCylinder(baseWorld, 'solid', tx, baseY + 13.4, tz, 0.18, 3.15, 4.2, 8, slateRoof);
    addCylinder(baseWorld, 'solid', tx, baseY + 16.8, tz, 0.06, 0.09, 3.2, 6, [0.76, 0.78, 0.82]); // Flagpole
    addBox(baseWorld, 'solid', tx + 0.95, baseY + 17.8, tz, 1.85, 1.05, 0.08, [0.84, 0.18, 0.20], { emissive: 0.18 });
    addBox(baseWorld, 'solid', tx + 0.42, baseY + 18.04, tz, 0.75, 0.52, 0.10, [0.14, 0.28, 0.64]);
    addEllipsoid(baseWorld, 'solid', cx + 4.8, baseY + 0.55, cz + 4.2, 0.24, 0.28, 0.24, 0, [1.0, 0.88, 0.52], 0.95, 8, 5); // Warm terrace lantern
  }

  // Dense Multi-Tone Central Park Forest Canopy (Emerald Oaks, Sunlit Elms, Golden-Amber Maples & Copper Oaks!)
  const CP_GROVE = [
    // West Perimeter & Sheep Meadow Western Woodland Wall
    [-176, -396, 1.56], [-174, -424, 1.62], [-174, -452, 1.58], [-172, -482, 1.64], [-172, -512, 1.56], [-168, -542, 1.58],
    [-162, -438, 1.52], [-160, -472, 1.56], [-158, -504, 1.50], [-148, -522, 1.58], [-132, -518, 1.52], [-116, -520, 1.54],
    // South Sheep Meadow & Vista Rock / Belvedere Castle Framing Groves
    [-132, -384, 1.54], [-114, -386, 1.50], [-96, -388, 1.52], [-78, -390, 1.48], [-62, -392, 1.46],
    [-124, -422, 1.52], [-102, -418, 1.54], [-86, -426, 1.56], [-72, -414, 1.48], [-64, -448, 1.54], [-68, -478, 1.52],
    [-82, -464, 1.50], [-88, -506, 1.54], [-72, -516, 1.52], [-140, -536, 1.50], [-118, -544, 1.48], [-86, -546, 1.54],
    // East Central Park, Cedar Hill, Great Lawn Rim & Bethesda-to-Boathouse Woodland Belt
    [ -10, -390, 1.50], [  8, -388, 1.48], [ 76, -388, 1.56], [ 94, -388, 1.58], [ 98, -412, 1.54], [ 98, -438, 1.60],
    [  96, -464, 1.58], [ 98, -496, 1.56], [ 96, -526, 1.54], [ 98, -548, 1.50], [ 84, -528, 1.52], [ 42, -528, 1.50],
    [  22, -528, 1.54], [  2, -524, 1.52], [ -8, -498, 1.48], [ 14, -496, 1.54], [ 24, -468, 1.50], [  8, -468, 1.48],
    [ -12, -468, 1.52], [ 34, -464, 1.46], [ 76, -456, 1.52], [ 84, -482, 1.56], [ 78, -512, 1.50], [ 42, -544, 1.46],
    [  12, -548, 1.52], [ -8, -548, 1.50], [-66, -548, 1.56], [-134, -550, 1.52], [-152, -552, 1.54],
    // Lush North Woods & Far Lake Shoreline Canopy (Framing the entire North side of the Lake!)
    [-162, -612, 1.62], [-142, -614, 1.58], [-122, -614, 1.54], [-82, -614, 1.60], [-62, -614, 1.56],
    [ -42, -614, 1.58], [ -22, -614, 1.54], [  -2, -614, 1.62], [ 18, -614, 1.58], [ 38, -614, 1.56],
    [  58, -614, 1.60], [  78, -614, 1.54], [  96, -610, 1.56]
  ];
  CP_GROVE.forEach(([tx, tz, sc], idx) => {
    const tint = CP_TINTS[(idx * 5 + Math.abs(Math.round(tx))) % CP_TINTS.length];
    addLeafyTree(baseWorld, tx, 0.24, tz, sc * 1.62, 2000 + idx, false, tint);
    if (idx % 2 === 0) {
      addGreeneryShrub(baseWorld, tx + 2.4, 0.24, tz + 1.8, 1.65, 1.12, [0.92, 1.08, 0.80], 2200 + idx);
    }
  });
  // 22 Towering Evergreen Pine & Spruce Conifers adding dramatic vertical contrast & Belvedere Castle framing!
  const CP_CONIFERS = [
    [-176, -388, 14.0], [-164, -418, 13.2], [-142, -416, 12.6], [-174, -468, 14.5], [-156, -534, 13.0],
    [-118, -432, 11.8], [ -74, -434, 13.2], [ -66, -482, 12.0], [ -94, -526, 13.4], [ -72, -552, 12.8],
    [  74, -386, 12.8], [ 104, -448, 14.2], [  86, -492, 13.6], [ 104, -514, 12.4], [  86, -544, 13.0],
    [  10, -478, 12.0], [  26, -544, 12.8], [-146, -614, 15.0], [ -90, -615, 13.8], [ -14, -615, 14.6],
    [  48, -614, 14.0], [  90, -612, 13.6]
  ];
  CP_CONIFERS.forEach(([tx, tz, ht], idx) => {
    addConiferTree(baseWorld, tx, 0.24, tz, ht, 3000 + idx);
    if (idx % 2 === 0) addGreeneryShrub(baseWorld, tx + 1.8, 0.24, tz - 1.4, 1.15, 0.82, [0.86, 0.98, 0.76], 3200 + idx);
  });

  // 120 Lush Wild Meadow Grass, Autumn Ferns & Wildflower Tufts carpeting Sheep Meadow, Cedar Hill, Ramble & Trail Edges!
  const rngMeadow = mulberry32(9655);
  for (let mi = 0; mi < 120; mi++) {
    const mx = -178 + rngMeadow() * 282;
    const mz = -538 + rngMeadow() * 162;
    // Keep clear of The Mall walk, Pond water, Bethesda stone plaza & main dirt cross-paths
    if (Math.abs(mx + 36) < 10.5 && mz > -510) continue;
    if (mx > 3 && mx < 69 && mz > -442 && mz < -394) continue;
    if (mx > -62 && mx < -10 && mz > -544 && mz < -506) continue;
    if (Math.abs(mz + 456) < 5.0 && mx > -45 && mx < 45) continue;
    const w = 1.65 + rngMeadow() * 1.25, h = 0.80 + rngMeadow() * 0.62;
    const warmTint = rngMeadow() > 0.35 ? [0.98, 1.02, 0.88] : [1.08, 0.94, 0.72]; // Olive-meadow + warm russet fern variety!
    addMeadowTuft(baseWorld, mx, 0.24, mz, w, h, warmTint, 4000 + mi);
    if (mi % 5 === 0) addGreeneryShrub(baseWorld, mx + 1.2, 0.24, mz - 0.9, 1.15, 0.72, warmTint, 4500 + mi);
  }
  // 24 Shoreline Cattail & Marsh Reed Clusters lining Central Park Lake & Bow Bridge approaches!
  for (let ci = 0; ci < 24; ci++) {
    const cxLake = -152 + ci * 10.2;
    if (Math.abs(cxLake + 102) < 6.0 || Math.abs(cxLake - 64) < 12.0 || (cxLake > -60 && cxLake < -12)) continue;
    addCattailCluster(baseWorld, cxLake, 0.24, -555.5, 1.45, 1.55, 5000 + ci);
    addCattailCluster(baseWorld, cxLake + 3.2, 0.24, -611.5, 1.35, 1.48, 5200 + ci);
    if (ci % 2 === 0) addEllipsoid(baseWorld, 'schistRock', cxLake + 1.5, 0.48, -554.2, 1.4, 0.55, 1.1, ci, [0.88, 0.88, 0.86], 0, 6, 4);
  }

  // 9. ICONIC BILLIONAIRES' ROW / FIFTH AVE & CENTRAL PARK WEST SKYLINE WALL FRAMING THE PARK!
  const cpTowers = [
    // Slender Modern Glass Supertalls on Billionaires' Row (57th–59th St South of Park, Z = -328, clear of Chambers -305 & CPS -355!)
    [-112, -329, 22, 118, 22, 'skyscraper', [0.76, 0.84, 0.94]],
    [ -36, -329, 18, 146, 18, 'skyscraper', [0.84, 0.88, 0.94]], // 111 W 57th / Steinway-style supertall pencil tower!
    [  24, -329, 26, 108, 24, 'towerWin',   [0.90, 0.86, 0.78]], // Classic Plaza-Hotel / Sherry-Netherland limestone silhouette!
    [  94, -329, 24, 128, 24, 'skyscraper', [0.78, 0.86, 0.92]],
    // Fifth Avenue Museum Mile & Upper East Side Classical Mansions / Towers (East of Fifth Ave X = 158..184)
    [ 166, -405, 28,  74, 34, 'towerWin',   [0.88, 0.84, 0.76]],
    [ 166, -468, 26,  86, 36, 'skyscraper', [0.80, 0.84, 0.88]],
    [ 166, -534, 28,  68, 34, 'towerWin',   [0.90, 0.85, 0.77]],
    [ 166, -596, 26,  78, 32, 'towerWin',   [0.84, 0.80, 0.74]],
    // Central Park West Historic Twin-Towered Pre-War Apartments (San Remo / Dakota vibe, West of CPW X = -236)
    [-234, -418, 24,  76, 36, 'towerWin',   [0.86, 0.80, 0.72]],
    [-234, -496, 24,  84, 38, 'towerWin',   [0.82, 0.77, 0.70]],
    [-234, -578, 24,  72, 36, 'towerWin',   [0.88, 0.82, 0.74]]
  ];
  // Step 99 (Nano Banana 4): Lush Perimeter Treeline Border + Stepped Art-Deco CPW / Fifth Ave Skyline (Zero Flat Moiré Slabs!)
  for (let pti = 0; pti < 12; pti++) {
    const pzLine = -376 - pti * 22.0;
    addLeafyTree(baseWorld, -196, 0.24, pzLine, 1.65, 6100 + pti, false);
    addConiferTree(baseWorld, -186, 0.24, pzLine - 11.0, 14.5, 6200 + pti);
    addLeafyTree(baseWorld,  122, 0.24, pzLine, 1.60, 6300 + pti, false);
    addConiferTree(baseWorld, 114, 0.24, pzLine - 11.0, 13.8, 6400 + pti);
  }
  for (let idx = 0; idx < cpTowers.length; idx++) {
    const [bx, bz, bw, bh, bd, mat, col] = cpTowers[idx];
    const cleanTile = Math.max(4, Math.round(bh / 18)); // Clean architectural window scale (zero moiré!)
    const mainH = bh * 0.74;
    const setH  = bh * 0.26;
    // 1. Limestone Base Plinth + Main Tower Shaft + Decorative Stone Belt Course
    addBox(baseWorld, 'marble', bx, 2.8, bz, bw + 1.4, 5.6, bd + 1.4, [0.84, 0.81, 0.75], { collide: true, uvTile: 4 });
    addBox(baseWorld, mat,      bx, 5.6 + mainH * 0.5, bz, bw, mainH, bd, col, { collide: true, uvTile: cleanTile });
    addBox(baseWorld, 'marble', bx, 5.6 + mainH, bz, bw + 1.0, 1.1, bd + 1.0, [0.82, 0.79, 0.73]); // Art-Deco setback cornice
    // 2. Stepped Upper Art-Deco Setback Crown + Copper/Slate Penthouse (or Twin San Remo Towers on CPW!)
    const isTwinCPW = bx < -200 && idx % 2 === 0;
    if (isTwinCPW) {
      for (const tz of [-bd * 0.26, bd * 0.26]) {
        addBox(baseWorld, mat, bx, 5.6 + mainH + setH * 0.5, bz + tz, bw * 0.62, setH, bd * 0.34, col, { uvTile: 3 });
        addBox(baseWorld, 'copper', bx, 5.6 + mainH + setH + 1.8, bz + tz, bw * 0.54, 3.4, bd * 0.28, [0.24, 0.48, 0.42]);
      }
    } else {
      addBox(baseWorld, mat,    bx, 5.6 + mainH + setH * 0.5, bz, bw * 0.72, setH, bd * 0.72, col, { uvTile: Math.max(3, Math.round(cleanTile * 0.6)) });
      addBox(baseWorld, 'solid',bx, 5.6 + mainH + setH + 0.6, bz, bw * 0.76, 1.2, bd * 0.76, [0.24, 0.27, 0.32]);
      if (mat === 'towerWin') {
        // Classic Plaza / Fifth Ave verdigris-copper chateau mansard crown!
        addBox(baseWorld, 'copper', bx, 5.6 + mainH + setH + 3.2, bz, bw * 0.62, 4.4, bd * 0.62, [0.24, 0.50, 0.44], { uvTile: 4 });
      }
    }
    if (bh > 110) {
      addCylinder(baseWorld, 'solid', bx, 5.6 + mainH + setH + 12.0, bz, 0.25, 1.35, 22.0, 8, [0.76, 0.80, 0.86]); // Supertall spire!
      addEllipsoid(baseWorld, 'solid', bx, 5.6 + mainH + setH + 23.2, bz, 0.45, 0.45, 0.45, 0, [1.0, 0.20, 0.16], 1.0, 6, 4);
    }
  }
}

// =========================================================================
// 6A-2. NYPD 1ST PRECINCT POLICE STATION & FDNY ENGINE 10 / LADDER 10 FIREHOUSE
// Placed directly on the adjacent Broad St & Wall St blocks beside our hero district!
// =========================================================================
function buildEmergencyStations() {
  const stone = [0.84, 0.82, 0.77], darkSlate = [0.22, 0.25, 0.30], brass = [0.88, 0.72, 0.28];
  const nypdBlue = [0.06, 0.30, 0.74], fdRed = [0.76, 0.12, 0.14], white = [0.94, 0.94, 0.92];
  const darkIron = [0.14, 0.16, 0.20], walnut = [0.26, 0.17, 0.11];

  // --- 1. NYPD 1ST PRECINCT STATION HOUSE (X: -44..-24, Z: 78..98 — West Broad St across from Apt 4B!) ---
  {
    const cx = -34.0, cz = 88.0, fy = 0.50;
    // Walkable 1F Precinct Lobby floor slab (Y = 0.50m) + Broad St entry steps + Brass threshold strip
    addBox(baseWorld, 'floorTile', cx, 0.25, cz, 20.0, 0.50, 20.0, [0.72, 0.75, 0.79], { uvTile: 5 });
    floorZones.push({ minX: -43.5, maxX: -24.5, minZ: 78.5, maxZ: 97.5, y0: fy, y1: fy, axis: null });
    addStairs(baseWorld, 'marble', -24.5, -21.2, 85.2, 90.8, 0.24, fy, 3, stone);
    addBox(baseWorld, 'solid', -24.0, fy + 0.015, cz, 0.36, 0.03, 5.2, brass); // Brass entry threshold
    // Ground-floor perimeter limestone walls (wide open East Broad St doorway Z: 85.4..90.6!)
    addBox(baseWorld, 'marble', -44.0, 2.7, cz, 1.0, 4.8, 20.0, stone, { collide: true, uvTile: 8 }); // West back wall
    addBox(baseWorld, 'marble', cx, 2.7, 78.0, 20.0, 4.8, 1.0, stone, { collide: true, uvTile: 8 }); // North wall
    addBox(baseWorld, 'marble', cx, 2.7, 98.0, 20.0, 4.8, 1.0, stone, { collide: true, uvTile: 8 }); // South wall
    addBox(baseWorld, 'marble', -24.0, 2.7, 81.6, 1.0, 4.8, 7.4, stone, { collide: true, uvTile: 6 }); // East-North flank
    addBox(baseWorld, 'marble', -24.0, 2.7, 94.4, 1.0, 4.8, 7.4, stone, { collide: true, uvTile: 6 }); // East-South flank
    addBox(baseWorld, 'marble', -24.0, 4.4, cz,   1.2, 1.6, 5.8, stone);                             // Doorway lintel
    // Interior Oak Baseboards along perimeter walls
    addBox(baseWorld, 'solid', -43.44, fy + 0.11, cz, 0.12, 0.22, 19.0, walnut);
    addBox(baseWorld, 'solid', cx, fy + 0.11, 78.56, 19.0, 0.22, 0.12, walnut);
    addBox(baseWorld, 'solid', cx, fy + 0.11, 97.44, 19.0, 0.22, 0.12, walnut);
    // Pre-War Bronze Doorway Frame, Mullioned Transom & Anchored Navy Precinct Marquee Canopy (w/ Angled Tie-Rods!)
    for (const dz of [85.32, 90.68]) {
      addBox(baseWorld, 'marble', -23.38, 2.45, dz, 0.42, 4.2, 0.46, [0.78, 0.76, 0.70]); // Fluted pilasters
      addBox(baseWorld, 'solid',  -23.76, 2.10, dz, 0.18, 3.2, 0.14, darkIron);           // Bronze door jamb
    }
    addBox(baseWorld, 'solid', -23.76, 3.68, cz, 0.18, 0.12, 5.4, darkIron);              // Transom mullion bar
    addBox(baseWorld, 'porticoGlass', -23.78, 3.35, cz, 0.08, 0.56, 5.1, [0.68, 0.86, 0.94]);
    // Stepped Navy Precinct Marquee Canopy anchored by twin angled forged-iron tie-rods!
    addBox(baseWorld, 'solid', -22.55, 3.92, cz, 2.15, 0.26, 6.2, [0.08, 0.18, 0.36]);
    addBox(baseWorld, 'solid', -22.55, 4.07, cz, 2.24, 0.06, 6.32, brass);
    for (const tz of [85.6, 90.4]) {
      addLimbSegment(baseWorld, 'solid', [-23.48, 5.05, tz], [-21.65, 4.04, tz], 0.032, 0.032, 6, darkIron);
      addCylinder(baseWorld, 'solid', -23.46, 5.05, tz, 0.10, 0.10, 0.08, 8, brass); // Wall rosette
      addEllipsoid(baseWorld, 'solid', -22.35, 3.74, tz === 85.6 ? 86.6 : 89.4, 0.14, 0.06, 0.14, 0, [1.0, 0.92, 0.72], 0.92, 6, 4);
    }
    // Upper 2F–3F Beaux-Arts Precinct Facade, Stone Cornice & Police Radio Mast (exteriorShell for clean Int Cutaway!)
    addBox(exteriorShell, 'towerWin', cx, 9.2, cz, 20.4, 8.4, 20.4, [0.78, 0.80, 0.84], { uvTile: 9, bottomFace: true });
    addBox(exteriorShell, 'marble',   cx, 13.7, cz, 21.4, 0.8, 21.4, stone);
    addBox(exteriorShell, 'solid',    cx, 14.3, cz, 18.8, 0.5, 18.8, [0.24, 0.26, 0.29]);
    addCylinder(exteriorShell, 'solid', -38.0, 17.8, 84.0, 0.09, 0.22, 6.8, 6, [0.72, 0.76, 0.80]);
    addEllipsoid(exteriorShell, 'solid', -38.0, 21.3, 84.0, 0.24, 0.24, 0.24, 0, [0.16, 0.58, 1.0], 1.0, 7, 4);
    // Iconic Illuminated NYPD Fascia Signboard (Raised cleanly above Marquee Canopy & Tie-Rods!) + Twin Emerald-Green Precinct Globes!
    addBox(baseWorld, 'nypdSign', -23.16, 5.75, cz, 0.16, 1.65, 9.4, [1,1,1], { uvStretch: true, emissive: 0.65 });
    for (const lz of [84.4, 91.6]) {
      addCylinder(baseWorld, 'solid', -23.0, 0.42, lz, 0.24, 0.28, 0.36, 8, [0.18, 0.20, 0.24]); // Cast-iron lamp base
      addCylinder(baseWorld, 'solid', -23.0, 1.95, lz, 0.11, 0.16, 2.8, 8, [0.12, 0.15, 0.18]);
      addEllipsoid(baseWorld, 'solid', -23.0, 3.55, lz, 0.34, 0.34, 0.34, 0, [0.10, 0.96, 0.44], 1.0, 10, 6); // Iconic NYPD green precinct globe!
    }
    // NYPD 1F Enterable Lobby Interior: Sculpted Desk Sergeant's High Counter w/ Fluted Panels, Brass Witness Rail, Dual Monitors & Chair!
    addBox(baseWorld, 'solid',     -36.5, fy + 0.014, cz, 2.48, 0.02, 8.05, [0.06, 0.07, 0.09]); // Contact shadow
    addBox(baseWorld, 'solid',     -36.5, fy + 0.09,  cz, 1.94, 0.16, 7.42, walnut);             // Recessed kickplate
    addBox(baseWorld, 'woodPanel', -36.5, fy + 0.88,  cz, 2.10, 1.44, 7.60, [0.74, 0.54, 0.38], { collide: true });
    for (let pz = cz - 3.4; pz <= cz + 3.4; pz += 1.13) {
      addBox(baseWorld, 'solid',   -35.43, fy + 0.88, pz, 0.05, 1.32, 0.09, walnut);             // Fluted wood stiles
    }
    addBox(baseWorld, 'marble',    -36.5, fy + 1.65,  cz, 2.28, 0.10, 7.82, [0.88, 0.86, 0.82]); // Beveled marble top
    addBox(baseWorld, 'solid',     -35.38, fy + 0.90, cz, 0.06, 0.92, 3.70, nypdBlue);
    addCylinder(baseWorld, 'solid',-35.32, fy + 0.92, cz, 0.32, 0.32, 0.05, 8, brass, 0.45);     // Sculpted gold precinct seal
    // Raised Brass Witness/Duty Rail along Sergeant's Counter front edge
    addBox(baseWorld, 'solid',     -35.46, fy + 1.92, cz, 0.05, 0.05, 7.4, brass);
    for (const rz of [cz - 3.5, cz - 1.2, cz + 1.2, cz + 3.5]) {
      addCylinder(baseWorld, 'solid', -35.46, fy + 1.81, rz, 0.025, 0.03, 0.22, 6, brass);
    }
    // Dual Desk Sergeant Monitors on Arms + Banker Lamp + 5-Spoke Swivel Chair behind desk
    for (const mz of [cz - 1.8, cz + 1.6]) {
      addCylinder(baseWorld, 'solid', -36.6, fy + 1.84, mz, 0.03, 0.04, 0.28, 6, darkIron);
      addBox(baseWorld, 'solid',    -36.65, fy + 2.08, mz, 0.06, 0.48, 0.78, [0.09, 0.11, 0.15]);
      addBox(baseWorld, 'qiScreen', -36.60, fy + 2.08, mz, 0.03, 0.42, 0.70, [1,1,1], { uvStretch: true, emissive: 0.78 });
    }
    addCylinder(baseWorld, 'solid', -36.3, fy + 1.74, cz - 0.1, 0.08, 0.12, 0.06, 8, brass);
    addCylinder(baseWorld, 'solid', -36.3, fy + 1.92, cz - 0.1, 0.02, 0.026, 0.32, 6, brass);
    addEllipsoid(baseWorld, 'solid', -36.3, fy + 2.11, cz - 0.1, 0.12, 0.08, 0.19, 0, [0.12, 0.74, 0.38], 0.82, 8, 5);
    // Swivel chair behind Desk Sergeant counter
    addCylinder(baseWorld, 'solid', -38.4, fy + 0.05, cz, 0.30, 0.34, 0.05, 6, darkIron);
    addCylinder(baseWorld, 'solid', -38.4, fy + 0.26, cz, 0.04, 0.04, 0.38, 6, [0.54, 0.58, 0.64]);
    addBox(baseWorld, 'solid', -38.4, fy + 0.48, cz, 0.60, 0.10, 0.60, [0.12, 0.16, 0.24]);
    addBox(baseWorld, 'solid', -38.7, fy + 0.94, cz, 0.10, 0.84, 0.56, [0.12, 0.16, 0.24]);
    // Dispatch Monitor Wall behind Desk Sergeant w/ Bezel Frames + North Wall Precinct Case/Booking Bulletin Board!
    for (const dz of [cz - 2.2, cz + 2.2]) {
      addBox(baseWorld, 'solid',    -43.40, 2.85, dz, 0.12, 1.80, 3.58, darkIron);
      addBox(baseWorld, 'qiScreen', -43.32, 2.85, dz, 0.05, 1.64, 3.38, [1,1,1], { uvStretch: true, emissive: 0.82 });
    }
    // Precinct Case & Wanted Bulletin Board (North Wall Z = 78.6)
    addBox(baseWorld, 'solid', -31.0, 2.45, 78.58, 4.4, 2.0, 0.10, walnut);
    addBox(baseWorld, 'solid', -31.0, 2.45, 78.64, 4.1, 1.72, 0.04, [0.64, 0.48, 0.30]); // Corkboard surface
    for (const [bx, by, col] of [[-32.4, 2.8, [0.94,0.92,0.86]], [-31.5, 2.75, [0.96,0.84,0.44]], [-30.4, 2.85, [0.92,0.92,0.92]], [-29.5, 2.7, [0.88,0.28,0.24]], [-31.8, 2.1, [0.92,0.94,0.96]], [-30.1, 2.08, [0.94,0.90,0.82]]]) {
      addBox(baseWorld, 'solid', bx, by, 78.68, 0.56, 0.44, 0.02, col);
    }
    // Grounded Cast-Iron & Oak Lobby Waiting Bench (FIXED: solid legs, backrest slats, armrests & contact shadow!)
    {
      const bx = -30.5, bz = 95.8;
      addBox(baseWorld, 'solid', bx, fy + 0.014, bz, 5.45, 0.02, 0.98, [0.06, 0.07, 0.09]);
      for (const lx of [bx - 2.35, bx, bx + 2.35]) {
        addBox(baseWorld, 'solid', lx, fy + 0.24, bz - 0.28, 0.09, 0.46, 0.09, darkIron);
        addBox(baseWorld, 'solid', lx, fy + 0.24, bz + 0.28, 0.09, 0.46, 0.09, darkIron);
        addBox(baseWorld, 'solid', lx, fy + 0.54, bz, 0.08, 0.06, 0.66, darkIron); // Arm/seat cradle
        addBox(baseWorld, 'solid', lx, fy + 0.72, bz + 0.34, 0.08, 0.58, 0.08, darkIron); // Backrest upright
      }
      addBox(baseWorld, 'woodPanel', bx, fy + 0.48, bz - 0.14, 5.15, 0.08, 0.26, [0.76, 0.56, 0.36], { collide: true });
      addBox(baseWorld, 'woodPanel', bx, fy + 0.48, bz + 0.14, 5.15, 0.08, 0.26, [0.76, 0.56, 0.36]);
      addBox(baseWorld, 'woodPanel', bx, fy + 0.78, bz + 0.30, 5.15, 0.18, 0.07, [0.72, 0.52, 0.34]); // Lower backrest slat
      addBox(baseWorld, 'woodPanel', bx, fy + 1.00, bz + 0.30, 5.15, 0.18, 0.07, [0.72, 0.52, 0.34]); // Upper backrest slat
    }
    // Recessed Ceiling Troffer Lights (in exteriorShell so Int Cutaway hides ceiling cleanly)
    for (const lz of [cz - 3.6, cz + 3.6]) {
      addBox(exteriorShell, 'solid', -34.0, 4.78, lz, 8.2, 0.10, 0.68, darkIron, { bottomFace: true });
      addBox(exteriorShell, 'solid', -34.0, 4.72, lz, 7.8, 0.05, 0.46, [0.92, 0.96, 1.0], { emissive: 0.88, bottomFace: true });
    }
    addCrate(-30.0, fy, 80.6, 1);

    // Step 97: NYPD 1st Precinct Armored Evidence Safe (NW back corner X=-41.4, Z=79.5, facing South +Z!)
    {
      const sx = -41.4, sz = 79.5;
      addBox(baseWorld, 'solid', sx, fy + 0.008, sz, 1.56, 0.014, 1.38, [0.04, 0.05, 0.07]); // Contact shadow
      addBox(baseWorld, 'solid', sx, fy + 0.09,  sz, 1.34, 0.16,  1.16, darkIron);            // Bolted plinth base
      addBox(baseWorld, 'solid', sx, fy + 0.84,  sz, 1.30, 1.34,  1.12, [0.10, 0.15, 0.24], { collide: true }); // NYPD gunmetal navy safe body
      addBox(baseWorld, 'solid', sx, fy + 1.53,  sz, 1.38, 0.07,  1.20, darkIron);            // Top cornice plate
      const dz = sz + 0.57;
      addBox(baseWorld, 'solid', sx, fy + 0.84,  dz, 1.06, 1.12,  0.05, brass);               // Brass door trim
      addBox(baseWorld, 'solid', sx, fy + 0.84,  dz + 0.018, 0.98, 1.04, 0.04, [0.08, 0.11, 0.17]); // Recessed vault door
      addBox(baseWorld, 'solid', sx, fy + 1.24,  dz + 0.04,  0.52, 0.10, 0.02, brass);        // Precinct evidence plaque
      // Brushed-chrome combination dial + 3-spoke brass vault handle facing South (+Z)
      addLimbSegment(baseWorld, 'solid', [sx - 0.20, fy + 1.00, dz + 0.02], [sx - 0.20, fy + 1.00, dz + 0.08], 0.068, 0.060, 10, [0.76, 0.80, 0.84]);
      addLimbSegment(baseWorld, 'solid', [sx + 0.12, fy + 0.78, dz + 0.02], [sx + 0.12, fy + 0.78, dz + 0.11], 0.045, 0.040, 8, brass);
      for (let si = 0; si < 3; si++) {
        const a = (si / 3) * Math.PI * 2 + 0.4;
        addLimbSegment(baseWorld, 'solid', [sx + 0.12, fy + 0.78, dz + 0.10], [sx + 0.12 + Math.cos(a) * 0.20, fy + 0.78 + Math.sin(a) * 0.20, dz + 0.10], 0.018, 0.014, 5, brass);
      }
      addBox(baseWorld, 'solid', sx + 0.34, fy + 1.24, dz + 0.04, 0.045, 0.026, 0.016, [0.16, 0.68, 1.0], { emissive: 0.90 }); // Precinct security micro-LED
    }
  }

  // --- 2. FDNY ENGINE 10 / LADDER 10 FIREHOUSE (X: 60..82, Z: 44..66 — East of QuantInvests HQ on Wall St!) ---
  {
    const fx = 71.0, fz = 55.0, fy = 0.35;
    // Walkable 1F Concrete Apparatus Bay Floor (Y = 0.35m) + gentle North driveway apron ramp onto Wall St
    addBox(baseWorld, 'floorTile', fx, 0.175, fz, 22.0, 0.35, 22.0, [0.52, 0.54, 0.56], { uvTile: 5 });
    floorZones.push({ minX: 60.5, maxX: 81.5, minZ: 43.2, maxZ: 65.5, y0: fy, y1: fy, axis: null });
    addBox(baseWorld, 'sidewalk', fx, 0.14, 42.6, 20.0, 0.28, 3.2, [0.78, 0.76, 0.72], { uvTile: 4 });
    // Historic Red-Brick Firehouse Perimeter Walls with TWIN WIDE OPEN APPARATUS BAYS facing Wall St (Z = 44.0)!
    addBox(baseWorld, 'cafeBrick', 60.0, 2.9, fz, 1.0, 5.2, 22.0, [0.95, 0.90, 0.86], { collide: true, uvTile: 8 });
    addBox(baseWorld, 'cafeBrick', 82.0, 2.9, fz, 1.0, 5.2, 22.0, [0.95, 0.90, 0.86], { collide: true, uvTile: 8 });
    addBox(baseWorld, 'cafeBrick', fx, 2.9, 66.0, 22.0, 5.2, 1.0, [0.95, 0.90, 0.86], { collide: true, uvTile: 8 });
    // Interior Heavy Industrial Steel Baseboards
    addBox(baseWorld, 'solid', 60.56, fy + 0.11, fz, 0.12, 0.22, 21.0, darkIron);
    addBox(baseWorld, 'solid', 81.44, fy + 0.11, fz, 0.12, 0.22, 21.0, darkIron);
    addBox(baseWorld, 'solid', fx, fy + 0.11, 65.44, 21.0, 0.22, 0.12, darkIron);
    // 3 Crimson-Trimmed Brick Front Piers framing Bay 1 (X: 62..70) & Bay 2 (X: 72..80)
    for (const px of [60.8, 71.0, 81.2]) {
      addBox(baseWorld, 'cafeBrick', px, 2.9, 44.0, 2.0, 5.2, 1.2, [0.95, 0.90, 0.86], { collide: true });
      addBox(baseWorld, 'solid',     px, 2.8, 43.35, 0.32, 4.8, 0.18, fdRed);
      addBox(baseWorld, 'marble',    px, 0.65, 43.38, 2.15, 0.60, 1.32, stone); // Granite pier plinths
    }
    // Rolled-up Segmented White Garage Doors + Anchored Red Steel Rain Canopy w/ Angled Tie-Rods over Apparatus Bays!
    for (const bx of [66.0, 76.0]) {
      addBox(baseWorld, 'solid', bx, 4.85, 44.0, 8.2, 0.88, 0.32, white);
      addBox(baseWorld, 'solid', bx, 5.38, 43.55, 8.8, 0.24, 1.85, fdRed);
      addBox(baseWorld, 'solid', bx, 5.52, 43.55, 8.9, 0.06, 1.92, brass);
      for (const tx of [bx - 3.6, bx + 3.6]) {
        addLimbSegment(baseWorld, 'solid', [tx, 6.45, 43.45], [tx, 5.48, 42.72], 0.03, 0.03, 5, darkIron);
      }
    }
    // Upper 2F–3F Red-Brick Bunkhouse, Mullioned Sash Windows, Limestone Cornice (exteriorShell for Int Cutaway!)
    addBox(exteriorShell, 'cafeBrick', fx, 9.6, fz, 22.4, 8.4, 22.4, [0.95, 0.90, 0.86], { uvTile: 8, bottomFace: true });
    // Sculpted Upper Bunkhouse 6-over-6 Sash Windows w/ Stone Lintels, Keystones & Sills facing Wall St
    for (const wx of [64.0, 68.5, 73.5, 78.0]) {
      for (const [wy, wh] of [[8.6, 2.5], [11.9, 2.1]]) {
        addBox(exteriorShell, 'marble', wx, wy + wh * 0.5 + 0.16, 43.68, 2.45, 0.28, 0.30, stone); // Stone lintel
        addBox(exteriorShell, 'marble', wx, wy + wh * 0.5 + 0.22, 43.60, 0.42, 0.40, 0.36, stone); // Carved keystone
        addBox(exteriorShell, 'marble', wx, wy - wh * 0.5 - 0.14, 43.64, 2.48, 0.24, 0.36, stone); // Protruding sill
        addBox(exteriorShell, 'solid',  wx, wy, 43.76, 2.12, wh, 0.14, [0.14, 0.17, 0.21]);        // Outer sash frame
        addBox(exteriorShell, 'porticoGlass', wx, wy, 43.72, 1.88, wh - 0.22, 0.08, [0.46, 0.56, 0.64]); // Recessed glass
        addBox(exteriorShell, 'solid',  wx, wy, 43.68, 1.92, 0.07, 0.08, white);                   // Horizontal sash bar
        addBox(exteriorShell, 'solid',  wx, wy, 43.68, 0.07, wh - 0.18, 0.08, white);              // Vertical mullion
      }
    }
    addBox(exteriorShell, 'marble', fx, 14.1, fz, 23.4, 0.85, 23.4, stone);
    addBox(exteriorShell, 'solid',  fx, 14.65, fz, 20.6, 0.45, 20.6, darkSlate);
    // Iconic Illuminated FDNY Fascia Signboard (Raised cleanly above Red Marquee & Tie-Rods!) + Flanking Glowing Red Beacons!
    addBox(baseWorld, 'fdnySign', fx, 6.58, 43.22, 12.2, 1.70, 0.18, [1,1,1], { uvStretch: true, emissive: 0.68 });
    for (const bx of [60.8, 71.0, 81.2]) {
      addEllipsoid(baseWorld, 'solid', bx, 4.45, 43.25, 0.26, 0.26, 0.26, 0, [1.0, 0.16, 0.12], 1.0, 8, 5);
    }
    // Step 113: FDNY Engine 10 / Ladder 10 ("Ten House") Full Authentic NYC Firehouse Interior Overhaul!
    const hazYel = [0.94, 0.76, 0.14], chrome = [0.76, 0.80, 0.85], oak = [0.54, 0.34, 0.20];
    // Classic FDNY Crimson-and-Gold Interior Brick Beltline Wainscot Trim wrapping West, East & South walls
    addBox(baseWorld, 'solid', 60.54, fy + 1.18, fz, 0.08, 0.14, 21.0, fdRed);
    addBox(baseWorld, 'solid', 60.55, fy + 1.27, fz, 0.08, 0.04, 21.0, brass);
    addBox(baseWorld, 'solid', 81.46, fy + 1.18, fz, 0.08, 0.14, 21.0, fdRed);
    addBox(baseWorld, 'solid', 81.45, fy + 1.27, fz, 0.08, 0.04, 21.0, brass);
    addBox(baseWorld, 'solid', fx,    fy + 1.18, 65.46, 21.0, 0.14, 0.08, fdRed);
    addBox(baseWorld, 'solid', fx,    fy + 1.27, 65.45, 21.0, 0.04, 0.08, brass);

    // Apparatus Bay High-Visibility Yellow Parking Guide Stripes, Cast-Iron Floor Drainage Trench Grates & Wheel Stops (Bay 1 & Bay 2!)
    for (const bx of [66.0, 75.8]) {
      // Slotted recessed steel floor drainage trench running down center of each truck bay
      addBox(baseWorld, 'solid', bx, fy + 0.008, 53.5, 0.44, 0.016, 15.2, [0.16, 0.18, 0.21]);
      for (let gz = 46.4; gz <= 60.6; gz += 0.55) {
        addBox(baseWorld, 'solid', bx, fy + 0.016, gz, 0.36, 0.008, 0.14, [0.34, 0.37, 0.42]);
      }
      // Twin yellow safety parking bay lane lines + rubber wheel-stop curb at rear of bay
      for (const sx of [-2.45, 2.45]) {
        addBox(baseWorld, 'solid', bx + sx, fy + 0.010, 53.0, 0.14, 0.012, 14.6, hazYel);
      }
      addBox(baseWorld, 'solid', bx, fy + 0.08, 60.2, 3.2, 0.16, 0.28, hazYel);
    }

    // PARKED RESERVE FDNY ENGINE 10 PUMPER TRUCK INSIDE BAY 2 (X=75.8, Z=53.2 — Facing Wall St Ready to Roll!)
    if (typeof drawSculptedVehicle === 'function') {
      drawSculptedVehicle(baseWorld, 75.8, fy + 0.02, 53.2, Math.PI, 'fire', { bodyCol: [0.76, 0.11, 0.12], parked: true });
      colliders.push({ minX: 74.1, maxX: 77.5, minZ: 48.2, maxZ: 58.2, minY: fy, maxY: fy + 3.4 });
      // Yellow rubber wheel chocks tucked snugly against front & rear tires + overhead Plymovent diesel exhaust hose!
      addBox(baseWorld, 'solid', 74.45, fy + 0.10, 50.4, 0.26, 0.18, 0.34, hazYel);
      addBox(baseWorld, 'solid', 77.15, fy + 0.10, 50.4, 0.26, 0.18, 0.34, hazYel);
      addLimbSegment(exteriorShell, 'solid', [75.8, 5.20, 56.2], [77.1, 3.60, 56.8], 0.11, 0.10, 8, [0.88, 0.24, 0.14]);
      addLimbSegment(exteriorShell, 'solid', [77.1, 3.60, 56.8], [76.9, 1.45, 57.1], 0.10, 0.09, 8, hazYel);
    }

    // Enterable Apparatus Bay Interior: Brass Fireman's Pole Flush to Ceiling + Curved Brass Safety Guard Rail + Safety Floor Ring!
    addCylinder(baseWorld, 'solid', 63.0, fy + 0.012, 58.0, 0.96, 0.96, 0.018, 16, hazYel);            // High-vis landing zone ring
    addCylinder(baseWorld, 'solid', 63.0, fy + 0.07, 58.0, 0.68, 0.72, 0.14, 14, [0.14, 0.15, 0.17]);  // Cushioned rubber landing mat
    addCylinder(baseWorld, 'solid', 63.0, 2.98, 58.0, 0.10, 0.10, 5.36, 10, brass, 0.30);              // Gleaming brass fireman's pole!
    addCylinder(baseWorld, 'solid', 63.0, 5.42, 58.0, 0.68, 0.68, 0.24, 12, brass);                    // Flush ceiling pole collar
    {
      const rPts = [Math.PI * 0.55, Math.PI * 0.85, Math.PI * 1.15, Math.PI * 1.45];
      for (let i = 0; i < rPts.length; i++) {
        const px = 63.0 + Math.cos(rPts[i]) * 0.88, pz = 58.0 + Math.sin(rPts[i]) * 0.88;
        addCylinder(baseWorld, 'solid', px, fy + 0.50, pz, 0.03, 0.03, 0.94, 6, [0.84, 0.68, 0.18]);
        if (i > 0) {
          const prevX = 63.0 + Math.cos(rPts[i - 1]) * 0.88, prevZ = 58.0 + Math.sin(rPts[i - 1]) * 0.88;
          addLimbSegment(baseWorld, 'solid', [prevX, fy + 0.95, prevZ], [px, fy + 0.95, pz], 0.03, 0.03, 6, brass);
          addLimbSegment(baseWorld, 'solid', [prevX, fy + 0.52, prevZ], [px, fy + 0.52, pz], 0.022, 0.022, 6, brass);
        }
      }
    }

    // Authentic Glass-Fronted NYC Firehouse Housewatch Dispatch Booth near Bay 1 Entrance (X=62.1, Z=46.2) + Red Alarm Bell!
    addBox(baseWorld, 'solid', 62.1, fy + 0.014, 46.2, 1.85, 0.02, 2.25, [0.06, 0.07, 0.09]);
    addBox(baseWorld, 'woodPanel', 62.1, fy + 0.56, 46.2, 1.56, 1.08, 1.96, [0.56, 0.34, 0.20], { collide: true });
    addBox(baseWorld, 'solid', 62.1, fy + 1.13, 46.2, 1.66, 0.08, 2.06, fdRed);
    // Angled Brass & Glass Housewatch Privacy Partition + Dual Dispatch CAD Monitors + Vintage Red Telegraph Fire Bell!
    addBox(baseWorld, 'porticoGlass', 62.88, fy + 1.58, 46.2, 0.05, 0.82, 1.90, [0.74, 0.88, 0.96]);
    addBox(baseWorld, 'solid', 62.88, fy + 2.01, 46.2, 0.08, 0.06, 1.96, brass);
    for (const mz of [45.85, 46.55]) {
      addCylinder(baseWorld, 'solid', 61.95, fy + 1.30, mz, 0.028, 0.036, 0.26, 6, darkIron);
      addBox(baseWorld, 'solid', 62.00, fy + 1.48, mz, 0.05, 0.36, 0.54, darkIron);
      addBox(baseWorld, 'qiScreen', 62.04, fy + 1.48, mz, 0.025, 0.30, 0.48, [1,1,1], { uvStretch: true, emissive: 0.80 });
    }
    addBox(baseWorld, 'solid', 62.35, fy + 1.20, 46.2, 0.36, 0.04, 0.30, [0.78, 0.14, 0.14]); // Housewatch leather logbook
    // Wall-mounted Red Firehouse Dispatch Alarm Bell & Flashing Klaxon Beacon right beside Watch Booth!
    addEllipsoid(baseWorld, 'solid', 60.56, fy + 2.55, 46.2, 0.05, 0.24, 0.24, 0, fdRed, 0, 10, 6);
    addEllipsoid(baseWorld, 'solid', 60.66, fy + 2.55, 46.2, 0.11, 0.20, 0.20, 0, brass, 0.25, 10, 6);
    addEllipsoid(baseWorld, 'solid', 60.68, fy + 3.02, 46.2, 0.11, 0.14, 0.11, 0, [1.0, 0.18, 0.14], 0.98, 7, 4);

    // Sculpted Open Steel-Mesh Firefighter Turnout Gear Lockers w/ Coats, Rubber Boots & Helmets (West Wall X = 61.2)
    addBox(baseWorld, 'solid', 61.25, fy + 0.014, 51.75, 1.05, 0.02, 8.8, [0.06, 0.07, 0.09]); // Contact shadow strip
    for (let gz = 48.2; gz <= 55.7; gz += 1.5) {
      addBox(baseWorld, 'solid', 61.2, fy + 0.07, gz, 0.76, 0.12, 1.26, [0.16, 0.18, 0.22], { collide: true }); // Locker plinth
      addBox(baseWorld, 'solid', 61.2, fy + 2.16, gz, 0.76, 0.08, 1.26, fdRed);                                  // Top locker cap
      addBox(baseWorld, 'solid', 61.2, fy + 1.78, gz, 0.72, 0.05, 1.22, [0.22, 0.25, 0.29]);                     // Upper helmet shelf
      addBox(baseWorld, 'solid', 60.86, fy + 1.12, gz, 0.06, 2.04, 1.24, [0.20, 0.22, 0.26]);                    // Back steel panel
      for (const sz of [-0.60, 0.60]) {
        addBox(baseWorld, 'solid', 61.2, fy + 1.12, gz + sz, 0.72, 2.04, 0.05, fdRed);                           // Red steel dividers
      }
      // Hanging Yellow Turnout Coat w/ Reflective Lime-Yellow Stripes + Black Rubber Boots + Firefighter Helmet!
      addBox(baseWorld, 'solid', 61.28, fy + 1.14, gz, 0.26, 0.96, 0.58, [0.88, 0.70, 0.14]);
      addBox(baseWorld, 'solid', 61.42, fy + 1.00, gz, 0.03, 0.12, 0.60, [0.72, 0.95, 0.24], { emissive: 0.35 });
      addBox(baseWorld, 'solid', 61.42, fy + 0.76, gz, 0.03, 0.10, 0.60, [0.72, 0.95, 0.24], { emissive: 0.35 });
      for (const bz of [-0.14, 0.14]) {
        addCylinder(baseWorld, 'solid', 61.26, fy + 0.28, gz + bz, 0.09, 0.10, 0.34, 6, [0.10, 0.11, 0.13]);    // Rubber bunker boots
      }
      addEllipsoid(baseWorld, 'solid', 61.26, fy + 1.94, gz, 0.18, 0.14, 0.22, 0, Math.round(gz * 2) % 2 === 0 ? fdRed : [0.92, 0.76, 0.16], 0, 7, 5); // Helmet
    }

    // EAST WALL: SCBA Yellow Breathing-Air Tank Cascade Bank (X=80.8, Z=47.5..51.8) + Red Mechanic Tool Chest & Wall Axe/Halligan Rack (Z=54.5..57.8)!
    {
      // SCBA 6-Cylinder Pressurized Breathing-Air Cascade Rack
      addBox(baseWorld, 'solid', 80.75, fy + 0.014, 49.6, 1.10, 0.02, 4.6, [0.06, 0.07, 0.09]);
      addBox(baseWorld, 'solid', 80.85, fy + 0.14, 49.6, 0.85, 0.26, 4.2, darkIron, { collide: true });
      addBox(baseWorld, 'solid', 80.85, fy + 1.78, 49.6, 0.85, 0.12, 4.2, fdRed);
      for (let ti = 0; ti < 6; ti++) {
        const tz = 47.95 + ti * 0.66;
        addCylinder(baseWorld, 'solid', 80.82, fy + 0.94, tz, 0.16, 0.16, 1.30, 10, hazYel);     // Pressurized yellow SCBA bottle
        addEllipsoid(baseWorld, 'solid', 80.82, fy + 1.60, tz, 0.15, 0.12, 0.15, 0, hazYel, 0, 8, 4);
        addCylinder(baseWorld, 'solid', 80.82, fy + 1.72, tz, 0.045, 0.045, 0.18, 6, brass);     // Brass valve manifold
      }
      // Rolling Red Mechanic's Tool Chest + Wall-Mounted Chrome Fire Axes & Halligan Pry Bars (Z=54.8..57.6)
      addBox(baseWorld, 'solid', 80.75, fy + 0.64, 55.6, 0.82, 1.12, 1.85, fdRed, { collide: true });
      addBox(baseWorld, 'solid', 80.75, fy + 1.24, 55.6, 0.86, 0.08, 1.90, [0.16, 0.18, 0.21]); // Rubber tool mat top
      for (let dy = 0; dy < 4; dy++) {
        addBox(baseWorld, 'solid', 80.32, fy + 0.30 + dy * 0.24, 55.6, 0.04, 0.18, 1.62, [0.64, 0.10, 0.10]);
        addBox(baseWorld, 'solid', 80.29, fy + 0.34 + dy * 0.24, 55.6, 0.03, 0.03, 1.28, chrome); // Chrome drawer pulls
      }
      // Wall Tool Pegboard w/ Crossed Fire Axes & Halligan Bar mounted above chest
      addBox(baseWorld, 'solid', 81.36, fy + 2.05, 55.6, 0.08, 1.25, 2.20, darkIron);
      addLimbSegment(baseWorld, 'solid', [81.28, fy + 1.65, 54.9], [81.28, fy + 2.45, 55.7], 0.028, 0.028, 5, oak);    // Axe handle 1
      addBox(baseWorld, 'solid', 81.26, fy + 2.40, 55.75, 0.04, 0.26, 0.18, fdRed);                                    // Axe head 1
      addLimbSegment(baseWorld, 'solid', [81.28, fy + 1.65, 55.7], [81.28, fy + 2.45, 54.9], 0.028, 0.028, 5, oak);    // Axe handle 2
      addBox(baseWorld, 'solid', 81.26, fy + 2.40, 54.85, 0.04, 0.26, 0.18, chrome);                                   // Chrome axe head 2
      addLimbSegment(baseWorld, 'solid', [81.28, fy + 1.65, 56.25], [81.28, fy + 2.48, 56.25], 0.026, 0.026, 6, chrome); // Halligan bar
    }

    // SOUTH-EAST CREW KITCHEN DINING TABLE & CHAIRS (X=77.6, Z=62.0 — Classic Firehouse Brotherhood Table!)
    {
      const tx = 77.6, tz = 62.2;
      addBox(baseWorld, 'solid', tx, fy + 0.012, tz, 3.6, 0.02, 1.7, [0.06, 0.07, 0.09]);
      addBox(baseWorld, 'woodPanel', tx, fy + 0.78, tz, 3.2, 0.09, 1.25, oak, { collide: true });
      for (const lx of [-1.35, 1.35]) for (const lz of [-0.46, 0.46]) {
        addBox(baseWorld, 'solid', tx + lx, fy + 0.38, tz + lz, 0.09, 0.76, 0.09, darkIron);
      }
      // Stainless coffee percolator & 3 firehouse mugs on the table
      addCylinder(baseWorld, 'solid', tx - 0.85, fy + 1.00, tz, 0.10, 0.12, 0.34, 10, chrome);
      for (const mx of [-0.45, 0.25, 0.85]) addCylinder(baseWorld, 'solid', tx + mx, fy + 0.89, tz + 0.22, 0.045, 0.042, 0.11, 7, fdRed);
      // 4 Crimson-Seat Firehouse Diner Chairs flanking the oak table
      for (const cxC of [tx - 0.85, tx + 0.85]) for (const sgn of [-1, 1]) {
        const czC = tz + sgn * 0.86;
        addBox(baseWorld, 'solid', cxC, fy + 0.46, czC, 0.46, 0.07, 0.46, fdRed);
        addBox(baseWorld, 'solid', cxC, fy + 0.76, czC + sgn * 0.21, 0.46, 0.46, 0.06, fdRed);
        for (const llx of [-0.19, 0.19]) for (const llz of [-0.19, 0.19]) {
          addCylinder(baseWorld, 'solid', cxC + llx, fy + 0.23, czC + llz, 0.02, 0.02, 0.46, 5, chrome);
        }
      }
    }

    // SOUTH-WEST CAST-IRON STAIRCASE UP TO 2F BUNKHOUSE (X=61.4..66.2, Z=63.6) + MALTESE CROSS SHIELD & REAR DISPATCH BOARD!
    for (let si = 0; si < 11; si++) {
      const sxS = 61.5 + si * 0.44, syS = fy + 0.24 + si * 0.42;
      addBox(baseWorld, 'solid', sxS, syS, 64.1, 0.42, 0.09, 1.35, darkIron);
    }
    addLimbSegment(baseWorld, 'solid', [61.3, fy + 1.05, 63.45], [66.2, fy + 5.15, 63.45], 0.035, 0.035, 6, fdRed); // Stair handrail
    // Framed Rear Dispatch Status Screen + Sculpted Brass-and-Crimson FDNY Ten House Shield Emblem above it!
    addBox(baseWorld, 'solid',    71.0, 2.55, 65.42, 4.44, 2.04, 0.14, darkIron);
    addBox(baseWorld, 'qiScreen', 71.0, 2.55, 65.32, 4.20, 1.84, 0.06, [1,1,1], { uvStretch: true, emissive: 0.82 });
    addCylinder(baseWorld, 'solid', 71.0, 4.22, 65.38, 0.54, 0.54, 0.08, 8, brass);
    addCylinder(baseWorld, 'solid', 71.0, 4.22, 65.32, 0.42, 0.42, 0.06, 8, fdRed);
    addEllipsoid(baseWorld, 'solid', 71.0, 4.22, 65.28, 0.18, 0.18, 0.06, 0, brass, 0.35, 8, 5);
    // Wall-Mounted Red Fire Hose Reel Racks (Horizontal Coiled Drums + Brackets + Brass Nozzles!)
    for (const hx of [67.2, 74.8]) {
      addBox(baseWorld, 'solid', hx, 1.50, 65.38, 1.18, 1.18, 0.08, darkIron);
      for (const sx of [-0.46, 0.46]) addBox(baseWorld, 'solid', hx + sx, 1.50, 65.06, 0.08, 0.14, 0.62, [0.22, 0.25, 0.30]);
      addLimbSegment(baseWorld, 'solid', [hx - 0.40, 1.50, 64.94], [hx + 0.40, 1.50, 64.94], 0.36, 0.36, 12, fdRed);
      addLimbSegment(baseWorld, 'solid', [hx - 0.43, 1.50, 64.94], [hx - 0.39, 1.50, 64.94], 0.44, 0.44, 12, [0.24, 0.26, 0.30]);
      addLimbSegment(baseWorld, 'solid', [hx + 0.39, 1.50, 64.94], [hx + 0.43, 1.50, 64.94], 0.44, 0.44, 12, [0.24, 0.26, 0.30]);
      addLimbSegment(baseWorld, 'solid', [hx + 0.28, 1.24, 64.68], [hx + 0.28, 0.96, 64.68], 0.055, 0.032, 8, brass);
    }

    // EXPOSED STEEL I-BEAM CEILING TRUSSES, HORIZONTAL RED SPRINKLER PIPING, ROLLED-UP GARAGE DOORS & ENAMEL PENDANT LAMPS (exteriorShell for Int Cutaway!)
    for (const tz of [47.2, 52.4, 57.6, 62.8]) {
      addBox(exteriorShell, 'solid', fx, 5.26, tz, 21.2, 0.24, 0.26, darkIron, { bottomFace: true }); // Transverse steel I-beam girder
      addLimbSegment(exteriorShell, 'solid', [60.6, 5.06, tz + 0.35], [81.4, 5.06, tz + 0.35], 0.045, 0.045, 6, fdRed); // Horizontal red sprinkler pipe!
      for (const lx of [66.0, 75.8]) {
        if (tz >= 50 && tz <= 60) {
          addCylinder(exteriorShell, 'solid', lx, 4.92, tz, 0.025, 0.025, 0.56, 5, darkIron);
          addCylinder(exteriorShell, 'solid', lx, 4.62, tz, 0.14, 0.34, 0.20, 10, [0.16, 0.30, 0.22]); // Vintage green enamel dome shade
          addEllipsoid(exteriorShell, 'solid', lx, 4.52, tz, 0.18, 0.08, 0.18, 0, [1.0, 0.92, 0.72], 0.96, 7, 4);
        }
      }
    }
    // Overhead Rolled-Up Red Sectional Garage Door Tracks & Glass-Panel Door Leaves tucked beneath ceiling above Bay 1 & Bay 2!
    for (const bx of [66.0, 75.8]) {
      for (const tx of [bx - 4.0, bx + 4.0]) {
        addBox(exteriorShell, 'solid', tx, 4.86, 47.6, 0.08, 0.10, 6.4, chrome);
      }
      addBox(exteriorShell, 'solid', bx, 4.92, 47.2, 7.9, 0.08, 4.6, fdRed, { bottomFace: true });
      addBox(exteriorShell, 'porticoGlass', bx, 4.87, 46.2, 6.8, 0.05, 1.1, [0.70, 0.86, 0.96]);
    }
    addCrate(68.2, fy, 62.6, 1);
  }
}

// =========================================================================
// 6A-2B. RUST-STYLE MONUMENT COMPOUNDS FOR THE 3 HERO BLOCKS
// Transforms QuantInvests HQ, Federal Reserve Vault & Café Bellini Mobster HQ
// from clean boxes into weathered, fortified Rust monuments fused with NYC grit
// (Watchtowers, Barbed-Wire Fencing, Sandbag Bunkers, Fire Barrels, Corrugated
// Shelters, Fire Escapes, Wooden Water Tower, Shipping Containers & Pipe Bridges!)
// =========================================================================
function buildRustHeroCompounds() {
  const rustSteel  = [0.34, 0.24, 0.19];
  const darkIron   = [0.15, 0.17, 0.19];
  const galvSteel  = [0.46, 0.49, 0.52];
  const sandbagCol = [0.54, 0.49, 0.37];
  const concCol    = [0.52, 0.51, 0.48];
  const hazYellow  = [0.92, 0.72, 0.14];
  const oliveMil   = [0.24, 0.29, 0.21];
  const amberGlow  = [1.00, 0.68, 0.20];
  const cyanGlow   = [0.00, 0.95, 1.00];
  const redBeacon  = [1.00, 0.20, 0.16];

  // Helper 1: Galvanized Rust Chain-Link & Barbed-Wire Compound Fence Span
  const addRustFenceSpan = (x0, z0, x1, z1, y = 0.24, h = 2.7) => {
    const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz);
    if (len < 1.0) return;
    const ang = Math.atan2(dx, dz);
    const steps = Math.max(2, Math.round(len / 3.2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + dx * t, pz = z0 + dz * t;
      addCylinder(baseWorld, 'solid', px, y + h * 0.5, pz, 0.055, 0.065, h, 6, galvSteel);
      // Angled top barbed-wire outrigger bracket
      addLimbSegment(baseWorld, 'solid', [px, y + h, pz], [px - (dz / len) * 0.35, y + h + 0.42, pz + (dx / len) * 0.35], 0.025, 0.025, 4, rustSteel);
    }
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    // Lower concrete base sill + horizontal steel rails + taut barbed-wire strands
    addBox(baseWorld, 'solid', mx, y + 0.14, mz, 0.24, 0.28, len, concCol, { rotY: ang, collide: true });
    for (const ry of [0.85, 1.75, h]) {
      addBox(baseWorld, 'solid', mx, y + ry, mz, 0.06, 0.06, len, galvSteel, { rotY: ang });
    }
    // Translucent mesh wire infill (grate texture!)
    addBox(baseWorld, 'grate', mx, y + h * 0.52, mz, 0.05, h - 0.3, len, [0.58, 0.62, 0.65], { rotY: ang, uvTile: Math.max(2, len * 0.6) });
    // Dual top barbed-wire lines
    for (const wy of [h + 0.22, h + 0.40]) {
      const off = (wy - h) * 0.85;
      const wx = mx - (dz / len) * off, wz = mz + (dx / len) * off;
      addBox(baseWorld, 'solid', wx, y + wy, wz, 0.03, 0.03, len, rustSteel, { rotY: ang });
    }
  };

  // Helper 2: Stacked Olive-Drab Rust Sandbag Barricade Wall (organic ellipsoids!)
  const addRustSandbags = (cx, cz, y = 0.24, rotY = 0, count = 4) => {
    const ca = Math.cos(rotY), sa = Math.sin(rotY);
    for (let row = 0; row < 3; row++) {
      const n = count - (row === 2 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const lx = (i - (n - 1) * 0.5) * 0.72 + (row % 2 ? 0.14 : 0);
        const bx = cx + lx * ca, bz = cz - lx * sa;
        const col = (i + row) % 2 ? sandbagCol : [0.46, 0.43, 0.33];
        addEllipsoid(baseWorld, 'solid', bx, y + 0.18 + row * 0.30, bz, 0.38, 0.17, 0.24, rotY, col, 0, 7, 4);
      }
    }
  };

  // Helper 3: Iconic Rust 55-Gallon Oil/Scrap Barrel Cluster + Wooden Salvage Pallet
  const addRustBarrelCluster = (cx, cz, y = 0.24) => {
    addBox(baseWorld, 'woodPanel', cx, y + 0.08, cz, 1.55, 0.14, 1.55, [0.68, 0.56, 0.42]);
    const specs = [
      [-0.36, -0.28, [0.16, 0.36, 0.56], 0.94], // Blue oil barrel
      [ 0.36, -0.24, [0.58, 0.22, 0.16], 0.94], // Red fuel barrel
      [ 0.02,  0.34, [0.38, 0.26, 0.18], 0.94]  // Rusted salvage drum
    ];
    for (const [ox, oz, col, h] of specs) {
      addCylinder(baseWorld, 'solid', cx + ox, y + 0.15 + h * 0.5, cz + oz, 0.29, 0.29, h, 9, col);
      addCylinder(baseWorld, 'solid', cx + ox, y + 0.15 + h * 0.30, cz + oz, 0.305, 0.305, 0.05, 9, darkIron);
      addCylinder(baseWorld, 'solid', cx + ox, y + 0.15 + h * 0.70, cz + oz, 0.305, 0.305, 0.05, 9, darkIron);
    }
  };

  // Helper 4: Burning 55-Gallon Rust Trash-Can Fire Barrel (Warm Atmospheric Beacon!)
  const addFireBarrel = (cx, cz, y = 0.24) => {
    addCylinder(baseWorld, 'solid', cx, y + 0.52, cz, 0.33, 0.31, 1.04, 10, [0.22, 0.17, 0.14]);
    addCylinder(baseWorld, 'solid', cx, y + 0.85, cz, 0.34, 0.34, 0.05, 10, rustSteel);
    addEllipsoid(baseWorld, 'solid', cx, y + 1.04, cz, 0.26, 0.16, 0.26, 0, [1.0, 0.44, 0.10], 1.0, 8, 4);
    addEllipsoid(baseWorld, 'solid', cx, y + 1.24, cz, 0.16, 0.24, 0.16, 0, [1.0, 0.76, 0.18], 1.0, 7, 4);
  };

  // Helper 5: Weathered 20ft Corrugated Rust Shipping Container
  const addRustContainer = (cx, y, cz, rotY, col) => {
    const ca = Math.cos(rotY), sa = Math.sin(rotY);
    const wp = (lx, lz) => [cx + lx * ca + lz * sa, cz - lx * sa + lz * ca];
    addBox(baseWorld, 'solid', cx, y + 1.32, cz, 2.55, 2.64, 6.2, col, { rotY, collide: true });
    addBox(baseWorld, 'solid', cx, y + 2.66, cz, 2.62, 0.10, 6.28, darkIron, { rotY });
    addBox(baseWorld, 'solid', cx, y + 0.08, cz, 2.62, 0.16, 6.28, darkIron, { rotY });
    // Corrugated vertical steel ribs along both flanks
    for (let rz = -2.7; rz <= 2.7; rz += 0.68) {
      for (const side of [-1.29, 1.29]) {
        const [rx, rzw] = wp(side, rz);
        addBox(baseWorld, 'solid', rx, y + 1.32, rzw, 0.08, 2.35, 0.14, [col[0]*0.82, col[1]*0.82, col[2]*0.82], { rotY });
      }
    }
    // End cargo door locking bars
    for (const dx of [-0.55, 0.55]) {
      const [bx, bz] = wp(dx, 3.13);
      addCylinder(baseWorld, 'solid', bx, y + 1.32, bz, 0.035, 0.035, 2.35, 5, galvSteel);
    }
  };

  // Helper 6: Rust Monument Lattice Steel Watchtower / Floodlight Mast
  const addRustWatchtower = (cx, cz, y = 0.24, h = 11.5, lampCol = amberGlow, withGuardBox = true) => {
    const legHalf = withGuardBox ? 1.35 : 0.72;
    for (const lx of [-legHalf, legHalf]) for (const lz of [-legHalf, legHalf]) {
      addLimbSegment(baseWorld, 'solid', [cx + lx, y, cz + lz], [cx + lx * 0.75, y + h, cz + lz * 0.75], 0.10, 0.08, 6, darkIron);
    }
    // Cross-bracing X-struts up the lattice tower
    for (let ly = y + 1.2; ly < y + h - 2.2; ly += 3.2) {
      const f0 = 1 - ((ly - y) / h) * 0.25, f1 = 1 - ((ly + 3.0 - y) / h) * 0.25;
      addLimbSegment(baseWorld, 'solid', [cx - legHalf * f0, ly, cz + legHalf * f0], [cx + legHalf * f1, ly + 3.0, cz + legHalf * f1], 0.045, 0.045, 4, rustSteel);
      addLimbSegment(baseWorld, 'solid', [cx + legHalf * f0, ly, cz - legHalf * f0], [cx - legHalf * f1, ly + 3.0, cz - legHalf * f1], 0.045, 0.045, 4, rustSteel);
    }
    if (withGuardBox) {
      // Elevated Rust corrugated guard deck + waist-high parapet + tin roof + floodlights!
      addBox(baseWorld, 'solid', cx, y + h - 2.4, cz, 3.4, 0.24, 3.4, darkIron);
      addBox(baseWorld, 'solid', cx, y + h - 1.75, cz + 1.62, 3.4, 1.10, 0.14, oliveMil);
      addBox(baseWorld, 'solid', cx, y + h - 1.75, cz - 1.62, 3.4, 1.10, 0.14, oliveMil);
      addBox(baseWorld, 'solid', cx - 1.62, y + h - 1.75, cz, 0.14, 1.10, 3.4, oliveMil);
      addBox(baseWorld, 'solid', cx + 1.62, y + h - 1.75, cz, 0.14, 1.10, 3.4, oliveMil);
      addBox(baseWorld, 'solid', cx, y + h + 0.15, cz, 3.8, 0.20, 3.8, rustSteel);
      for (const fx of [-0.85, 0.85]) {
        addBox(baseWorld, 'solid', cx + fx, y + h - 0.15, cz + 1.85, 0.45, 0.28, 0.24, lampCol, { emissive: 1.0 });
      }
      addCylinder(baseWorld, 'solid', cx, y + h + 1.4, cz, 0.05, 0.08, 2.4, 6, galvSteel);
      addEllipsoid(baseWorld, 'solid', cx, y + h + 2.65, cz, 0.20, 0.20, 0.20, 0, redBeacon, 1.0, 6, 4);
    } else {
      // Tall industrial floodlight crossbar mast
      addBox(baseWorld, 'solid', cx, y + h, cz, 2.8, 0.18, 0.22, darkIron);
      for (const fx of [-1.05, 0, 1.05]) {
        addBox(baseWorld, 'solid', cx + fx, y + h + 0.18, cz, 0.46, 0.28, 0.26, lampCol, { emissive: 1.0 });
      }
    }
  };

  // Helper 7: Weathered Concrete Jersey Security Barrier w/ Yellow/Black Hazard Chevrons
  const addJerseyBarrier = (cx, cz, y = 0.24, rotY = 0) => {
    addBox(baseWorld, 'solid', cx, y + 0.22, cz, 2.4, 0.44, 0.68, concCol, { rotY, collide: true });
    addBox(baseWorld, 'solid', cx, y + 0.68, cz, 2.35, 0.52, 0.34, [0.58, 0.57, 0.54], { rotY });
    addBox(baseWorld, 'solid', cx, y + 0.86, cz, 2.20, 0.14, 0.36, hazYellow, { rotY, emissive: 0.25 });
  };

  // =========================================================================
  // 1. CAFÉ BELLINI MOBSTER HQ BLOCK (X: -58..-21, Z: 43..67 — Bandit Camp × Little Italy!)
  // =========================================================================
  {
    // A. Iconic NYC Black Wrought-Iron Zigzag Fire Escape on North Brick Wall (Z = 45.1)
    for (const fy of [5.2, 9.0]) {
      addBox(baseWorld, 'grate', -34.0, fy, 44.75, 8.6, 0.12, 1.45, darkIron, { uvTile: 4 });
      addBox(baseWorld, 'solid', -34.0, fy + 0.95, 44.04, 8.6, 0.07, 0.07, darkIron);
      for (let bx = -38.1; bx <= -29.9; bx += 0.9) {
        addCylinder(baseWorld, 'solid', bx, fy + 0.48, 44.04, 0.025, 0.025, 0.96, 4, darkIron);
      }
    }
    addLimbSegment(baseWorld, 'solid', [-37.6, 5.2, 44.6], [-30.4, 9.0, 44.6], 0.07, 0.07, 5, darkIron);
    addLimbSegment(baseWorld, 'solid', [-37.6, 6.0, 44.6], [-30.4, 9.8, 44.6], 0.04, 0.04, 5, rustSteel);
    // Drop-down steel ladder from 2F fire escape to sidewalk alley
    addLimbSegment(baseWorld, 'solid', [-38.1, 2.2, 44.6], [-38.1, 5.2, 44.6], 0.05, 0.05, 5, darkIron);
    addLimbSegment(baseWorld, 'solid', [-37.5, 2.2, 44.6], [-37.5, 5.2, 44.6], 0.05, 0.05, 5, darkIron);

    // B. Classic Wooden NYC Rooftop Water Tower + Rusty HVAC Unit atop Café Bellini (exteriorShell!)
    const wtx = -40.2, wtz = 61.2, roofY = 14.05;
    for (const lx of [-1.0, 1.0]) for (const lz of [-1.0, 1.0]) {
      addLimbSegment(exteriorShell, 'solid', [wtx + lx, roofY, wtz + lz], [wtx + lx * 0.72, roofY + 3.2, wtz + lz * 0.72], 0.08, 0.07, 5, rustSteel);
    }
    addCylinder(exteriorShell, 'woodPanel', wtx, roofY + 4.8, wtz, 1.45, 1.52, 3.2, 12, [0.58, 0.44, 0.32]);
    addCylinder(exteriorShell, 'solid', wtx, roofY + 4.1, wtz, 1.53, 1.53, 0.08, 12, darkIron);
    addCylinder(exteriorShell, 'solid', wtx, roofY + 5.4, wtz, 1.49, 1.49, 0.08, 12, darkIron);
    addCylinder(exteriorShell, 'solid', wtx, roofY + 7.1, wtz, 0.12, 1.72, 1.5, 12, [0.22, 0.21, 0.20]); // Conical tar roof
    addBox(exteriorShell, 'solid', -28.5, roofY + 0.9, 51.5, 2.6, 1.6, 2.2, galvSteel); // Rusty rooftop HVAC blower

    // C. West Syndicate Smuggler Yard (X: -57..-44.5, Z: 46..65 — Rust Bandit Camp Atmosphere!)
    addRustContainer(-51.8, 0.24, 49.4, 0.06, [0.54, 0.16, 0.14]); // Crimson smuggling container
    // Corrugated scrap-metal lean-to awning attached to Café Bellini's West brick wall
    for (const pz of [54.2, 59.6, 63.8]) {
      addCylinder(baseWorld, 'solid', -49.2, 1.85, pz, 0.08, 0.10, 3.25, 6, rustSteel);
    }
    addBox(baseWorld, 'solid', -46.8, 3.55, 59.0, 5.4, 0.14, 10.6, rustSteel, { bottomFace: true });
    // Strung Bandit-Camp Warm Amber Festoon Lights across the Smuggler Yard!
    addLimbSegment(baseWorld, 'solid', [-44.2, 3.85, 53.5], [-52.2, 3.45, 53.5], 0.025, 0.025, 4, darkIron);
    for (const lx of [-45.6, -47.6, -49.6, -51.4]) {
      addEllipsoid(baseWorld, 'solid', lx, 3.55, 53.5, 0.12, 0.15, 0.12, 0, amberGlow, 1.0, 6, 4);
    }
    // Burning Fire Barrel + Sandbagged Lookout Cover + Barrels + Chain-Link Perimeter Fence (open North/South alley!)
    addFireBarrel(-47.4, 56.4, 0.24);
    addRustSandbags(-51.2, 58.6, 0.24, Math.PI / 2, 4);
    addRustBarrelCluster(-46.4, 62.6, 0.24);
    addRustFenceSpan(-55.5, 45.2, -55.5, 65.5, 0.24, 2.8);
    addRustFenceSpan(-55.5, 65.5, -44.8, 65.5, 0.24, 2.8);
    addCrate(-46.4, 0.24, 59.2, 2); // Bonus Syndicate Alley Military Crate!
  }

  // =========================================================================
  // 2. QUANTINVESTS.COM HQ COMPOUND BLOCK (X: 16..59, Z: 40.5..67 — Rust Outpost × Tech Bunker!)
  // =========================================================================
  {
    // A. Heavy Industrial Steel Exoskeleton Buttresses & External Conduit Pipes hugging HQ outer brick walls!
    for (const bz of [46.5, 52.0, 58.0, 63.5]) {
      addBox(baseWorld, 'solid', 26.55, 4.3, bz, 0.45, 8.2, 0.48, darkIron);
      addBox(baseWorld, 'solid', 53.45, 4.3, bz, 0.45, 8.2, 0.48, darkIron);
      addBox(baseWorld, 'solid', 26.30, 4.3, bz, 0.08, 7.6, 0.14, cyanGlow, { emissive: 0.75 });
      addBox(baseWorld, 'solid', 53.70, 4.3, bz, 0.08, 7.6, 0.14, cyanGlow, { emissive: 0.75 });
    }
    // External galvanized HVAC exhaust ducts & glowing cyan fiber conduit climbing the West exterior wall
    addLimbSegment(baseWorld, 'solid', [26.4, 0.4, 49.0], [26.4, 8.4, 49.0], 0.22, 0.22, 7, galvSteel);
    addLimbSegment(baseWorld, 'solid', [26.4, 0.4, 55.0], [26.4, 8.4, 55.0], 0.12, 0.12, 6, cyanGlow, 0.90);

    // B. Rust Outpost Overhead Steel Entry Gantry & Sandbagged Turret Defenses (North Plaza Z = 41.2, wide open center!)
    addCylinder(baseWorld, 'solid', 34.4, 3.0, 41.0, 0.16, 0.20, 5.6, 8, darkIron);
    addCylinder(baseWorld, 'solid', 45.6, 3.0, 41.0, 0.16, 0.20, 5.6, 8, darkIron);
    addBox(baseWorld, 'solid', 40.0, 5.75, 41.0, 11.8, 0.34, 0.44, darkIron);
    addBox(baseWorld, 'solid', 40.0, 5.56, 41.0, 10.6, 0.08, 0.48, cyanGlow, { emissive: 1.0 });
    for (const lx of [36.2, 43.8]) {
      addBox(baseWorld, 'solid', lx, 5.45, 40.76, 0.65, 0.20, 0.22, amberGlow, { emissive: 1.0 });
    }
    // Sandbag bunker protecting the HQ Auto-Turret & Concrete Jersey Bumpers flanking the entry steps
    addRustSandbags(31.8, 41.0, 0.24, 0.18, 3);
    addJerseyBarrier(29.2, 40.6, 0.24, 0.0);
    addJerseyBarrier(50.8, 40.6, 0.24, 0.0);

    // C. West QuantInvests Salvage & GPU Logistics Yard (X: 16..26.2, Z: 43..66 — Rust Outpost Yard!)
    addRustContainer(21.4, 0.24, 58.8, -0.05, [0.10, 0.24, 0.34]); // Weathered Navy/Cyan GPU logistics container
    addRustWatchtower(19.6, 46.8, 0.24, 13.5, cyanGlow, false);   // Tall Rust Comms & Floodlight Mast!
    addFireBarrel(23.2, 51.6, 0.24);
    addRustBarrelCluster(24.2, 46.8, 0.24);
    addRustSandbags(22.4, 43.6, 0.24, 0.0, 4);
    addRustFenceSpan(17.2, 43.4, 17.2, 66.2, 0.24, 2.8);
    addRustFenceSpan(17.2, 66.2, 26.8, 66.2, 0.24, 2.8);
    addCrate(20.6, 0.24, 53.2, 2); // Bonus HQ Yard Logistics Crate!

    // D. East Industrial Alley linking QuantInvests HQ to FDNY Ten House (X: 53.8..59.2)
    addLimbSegment(baseWorld, 'solid', [53.2, 6.2, 52.0], [59.8, 6.2, 52.0], 0.16, 0.16, 6, rustSteel);
    addLimbSegment(baseWorld, 'solid', [53.2, 5.7, 52.0], [59.8, 5.7, 52.0], 0.09, 0.09, 6, cyanGlow, 0.85);
    addBox(baseWorld, 'solid', 56.2, 1.35, 61.5, 2.6, 2.2, 3.8, galvSteel, { collide: true }); // External Datacenter Chiller
    addBox(baseWorld, 'grate', 56.2, 2.48, 61.5, 2.2, 0.08, 3.2, darkIron, { uvTile: 2 });
    addRustBarrelCluster(56.4, 55.8, 0.24);
  }

  // =========================================================================
  // 3. FEDERAL RESERVE VAULT FORTRESS COMPOUND (X: 65..123, Z: -136..-102.5 — Tier-3 Rust Military Monument!)
  // =========================================================================
  {
    const fx = 94.0, fz = -120.0;

    // A. Massive Stepped Concrete Blast Buttresses & Rust-Iron Armored Slats breaking up the flat limestone box!
    for (const bx of [fx - 17.5, fx - 9.5, fx + 9.5, fx + 17.5]) {
      addBox(baseWorld, 'solid', bx, 4.8, fz + 15.65, 1.8, 9.2, 1.1, [0.64, 0.62, 0.58]);
      addBox(baseWorld, 'solid', bx, 2.2, fz + 16.25, 2.1, 4.0, 0.8, concCol);
    }
    for (const bz of [fz - 9.0, fz, fz + 9.0]) {
      addBox(baseWorld, 'solid', fx - 22.6, 5.2, bz, 1.2, 10.0, 2.2, [0.64, 0.62, 0.58]);
      addBox(baseWorld, 'solid', fx + 22.6, 5.2, bz, 1.2, 10.0, 2.2, [0.64, 0.62, 0.58]);
    }
    // Overhead Armored Steel Blast-Portico Truss jutting out over the Vault Door (X: 88..100, Z = -104.2)
    addBox(baseWorld, 'solid', fx, 7.6, fz + 16.6, 13.4, 0.55, 3.2, darkIron, { bottomFace: true });
    addBox(baseWorld, 'solid', fx, 7.30, fz + 17.8, 12.6, 0.14, 0.16, redBeacon, { emissive: 1.0 });
    for (const px of [fx - 6.2, fx + 6.2]) {
      addCylinder(baseWorld, 'solid', px, 3.8, fz + 17.8, 0.24, 0.30, 7.4, 8, darkIron);
    }

    // B. Twin 12m Elevated Rust Military Guard Watchtowers flanking the Vault Checkpoint (SW & SE corners!)
    addRustWatchtower(71.5, -104.2, 0.24, 12.0, amberGlow, true);
    addRustWatchtower(116.5, -104.2, 0.24, 12.0, amberGlow, true);

    // C. Fortified Military Checkpoint Barricades (strictly North of Liberty St Z <= -102.5, wide 10m central vault lane!)
    addJerseyBarrier(77.0, -102.8, 0.24, 0.08);
    addJerseyBarrier(80.5, -102.8, 0.24, -0.05);
    addJerseyBarrier(84.2, -103.0, 0.24, 0.12);
    addJerseyBarrier(103.8, -103.0, 0.24, -0.12);
    addJerseyBarrier(107.5, -102.8, 0.24, 0.05);
    addJerseyBarrier(111.0, -102.8, 0.24, -0.08);
    addRustSandbags(84.8, -104.8, 0.24, 0.28, 4);
    addRustSandbags(103.2, -104.8, 0.24, -0.28, 4);
    addFireBarrel(83.2, -105.6, 0.24);
    addFireBarrel(104.8, -105.6, 0.24);

    // Military Checkpoint Boom-Gate Post (open upward at 52° so players walk/drive right in!)
    addBox(baseWorld, 'solid', 87.2, 0.95, -102.8, 0.45, 1.45, 0.45, hazYellow);
    addLimbSegment(baseWorld, 'solid', [87.2, 1.50, -102.8], [91.4, 4.65, -102.8], 0.07, 0.05, 6, [0.95, 0.18, 0.16]);

    // D. East & West Military Aprons (Shipping Containers, Barbed-Wire Compound Fence, Fuel Barrels & Generator!)
    addRustContainer(68.2, 0.24, -118.0, 0.04, oliveMil);        // West Military Container
    addRustContainer(119.8, 0.24, -121.0, -0.04, [0.28, 0.30, 0.26]); // East Military Container
    addRustBarrelCluster(68.8, -111.5, 0.24);
    addRustBarrelCluster(119.2, -113.5, 0.24);
    // Military Barbed-Wire Perimeter Fencing along East & West Compound Boundaries (cleanly inside William St / Water St!)
    addRustFenceSpan(65.4, -135.0, 65.4, -103.2, 0.24, 3.0);
    addRustFenceSpan(122.6, -135.0, 122.6, -103.2, 0.24, 3.0);
    addRustFenceSpan(65.4, -135.0, 122.6, -135.0, 0.24, 3.0);

    // E. Rooftop Military Parabolic Radar Dish & Steel Communications Mast atop Fed Reserve (Y = 37.3m!)
    const rfY = 37.3;
    addCylinder(exteriorShell, 'solid', fx - 12.0, rfY + 4.5, fz - 4.0, 0.16, 0.36, 9.0, 8, galvSteel);
    addEllipsoid(exteriorShell, 'solid', fx - 12.0, rfY + 9.2, fz - 4.0, 0.38, 0.38, 0.38, 0, redBeacon, 1.0, 7, 4);
    addCylinder(exteriorShell, 'solid', fx + 10.5, rfY + 1.8, fz + 2.0, 0.45, 0.65, 3.6, 8, darkIron);
    addEllipsoid(exteriorShell, 'solid', fx + 10.5, rfY + 4.2, fz + 3.2, 2.8, 2.8, 0.65, 0.4, [0.80, 0.82, 0.84], 0, 12, 6);
    addLimbSegment(exteriorShell, 'solid', [fx + 10.5, rfY + 4.2, fz + 3.4], [fx + 11.4, rfY + 4.8, fz + 5.2], 0.12, 0.06, 6, darkIron);
  }
}

// =========================================================================
// 6A-3. LOWER MANHATTAN B2 BRICK-ARCHED SEWER SYSTEM (Y = -10.0m)
// 550m+ continuous brick-vaulted subterranean drainage network linking:
//   1. Battery Park Harbor Outfall Culvert (Smuggling Run)
//   2. Café Bellini Mobster Bootlegger Cellar Hatch
//   3. B1 Wall St Subway Maintenance Bypass Hatch
//   4. 3x Interactive Manhattan Street ConEd Manholes
//   5. Building Sub-Basements (NYSE Sub-Cellar, QuantInvests HQ Fiber Vault & Fed Reserve Culvert)
// =========================================================================
function buildSewerSystem() {
  const flY = -10.0;       // Elevated concrete catwalk & chamber floor
  const watY = -10.26;     // Central flowing storm-water channel surface (walkable shallow channel!)
  const wallH = 2.15;      // Vertical damp brick side wall height (-10.4 -> -8.25)
  const ceilY = -6.92;     // Vaulted brick barrel crown (safely below B1 Subway slab bottom -6.6m!)
  const brickTint = [0.92, 0.88, 0.84];
  const concCol   = [0.46, 0.47, 0.44];
  const ironCol   = [0.24, 0.21, 0.19];
  const rustCol   = [0.44, 0.24, 0.14];
  const amberLamp = [1.00, 0.72, 0.28];
  const mossLamp  = [0.32, 0.94, 0.56];
  const cyanFiber = [0.00, 0.95, 1.00];

  // Helper: High-Visibility Industrial Galvanized-Steel Service Ladder + Overhead Manhole Shaft Collar & Work Light!
  const addSewerLadder = (lx, lz, faceAxis, sign, glowCol = amberLamp) => {
    const railOff = 0.28;
    const h = 3.25;
    const steelRail = [0.54, 0.58, 0.62], safetyYel = [0.88, 0.72, 0.16];
    const offX = faceAxis === 'x' ? sign * 0.18 : 0;
    const offZ = faceAxis === 'z' ? sign * 0.18 : 0;
    for (const r of [-railOff, railOff]) {
      const rx = (faceAxis === 'z' ? lx + r : lx) + offX;
      const rz = (faceAxis === 'x' ? lz + r : lz) + offZ;
      addCylinder(baseWorld, 'solid', rx, flY + h * 0.5, rz, 0.036, 0.036, h, 8, steelRail);
      // Heavy steel wall standoff brackets anchoring ladder rails to brick wall
      for (const by of [flY + 0.55, flY + 1.65, flY + 2.75]) {
        if (faceAxis === 'x') addBox(baseWorld, 'solid', lx + sign * 0.09, by, rz, 0.18, 0.05, 0.05, ironCol);
        else addBox(baseWorld, 'solid', rx, by, lz + sign * 0.09, 0.05, 0.05, 0.18, ironCol);
      }
    }
    // High-contrast safety-yellow horizontal steel climbing rungs
    for (let y = flY + 0.34; y <= flY + h - 0.16; y += 0.34) {
      if (faceAxis === 'z') addBox(baseWorld, 'solid', lx, y, lz + offZ + sign * 0.02, 0.60, 0.042, 0.042, safetyYel);
      else addBox(baseWorld, 'solid', lx + offX + sign * 0.02, y, lz, 0.042, 0.042, 0.60, safetyYel);
    }
    // Recessed Overhead Circular Manhole Exit Shaft Rim + Caged Bulkhead Beacon Lamp
    addCylinder(baseWorld, 'solid', lx + offX, ceilY - 0.04, lz + offZ, 0.78, 0.78, 0.24, 12, ironCol);
    addCylinder(baseWorld, 'solid', lx + offX, ceilY - 0.15, lz + offZ, 0.64, 0.64, 0.05, 12, [0.07, 0.08, 0.10]);
    addEllipsoid(baseWorld, 'solid', lx + (faceAxis === 'x' ? sign * 0.66 : 0), ceilY - 0.22, lz + (faceAxis === 'z' ? sign * 0.66 : 0), 0.14, 0.12, 0.14, 0, glowCol, 0.96, 8, 5);
    // Grounded Dark Steel Diamond-Plate Landing Grate w/ Crisp Safety Edge Bar (replaces loud glowing floor pad!)
    const px = lx + (faceAxis === 'x' ? sign * 0.68 : 0), pz = lz + (faceAxis === 'z' ? sign * 0.68 : 0);
    addBox(baseWorld, 'grate', px, flY + 0.018, pz, 0.96, 0.03, 0.96, [0.42, 0.46, 0.50], { uvTile: 1.5 });
    addBox(baseWorld, 'solid', px, flY + 0.024, pz + (faceAxis === 'z' ? sign * 0.46 : 0) , faceAxis === 'z' ? 0.96 : 0.07, 0.025, faceAxis === 'x' ? 0.96 : 0.07, glowCol, { emissive: 0.65 });
  };

  // Helper: Brick-Arched Vaulted Tunnel Corridor Segment (along 'z' or 'x', interior width 6.8m: ±3.4m)
  const addSewerTunnel = (axis, fixedCoord, c0, c1, opts = {}) => {
    const start = Math.min(c0, c1), end = Math.max(c0, c1), len = end - start;
    if (len < 1) return;
    const mid = (start + end) * 0.5;
    const isZ = (axis === 'z');
    const halfW = 3.4;
    const wallT = 0.55;
    const chanHalf = 1.05;
    const catW = halfW - chanHalf;
    const catOff = chanHalf + catW * 0.5;

    // 1. Walkable floorZones (overlapped by 0.8m at ends so player never hits a floor seam!)
    if (isZ) {
      floorZones.push({ minX: fixedCoord - halfW, maxX: fixedCoord - chanHalf, minZ: start - 0.8, maxZ: end + 0.8, y0: flY, y1: flY, axis: null });
      floorZones.push({ minX: fixedCoord + chanHalf, maxX: fixedCoord + halfW, minZ: start - 0.8, maxZ: end + 0.8, y0: flY, y1: flY, axis: null });
      floorZones.push({ minX: fixedCoord - chanHalf - 0.15, maxX: fixedCoord + chanHalf + 0.15, minZ: start - 0.8, maxZ: end + 0.8, y0: watY, y1: watY, axis: null });
    } else {
      floorZones.push({ minX: start - 0.8, maxX: end + 0.8, minZ: fixedCoord - halfW, maxZ: fixedCoord - chanHalf, y0: flY, y1: flY, axis: null });
      floorZones.push({ minX: start - 0.8, maxX: end + 0.8, minZ: fixedCoord + chanHalf, maxZ: fixedCoord + halfW, y0: flY, y1: flY, axis: null });
      floorZones.push({ minX: start - 0.8, maxX: end + 0.8, minZ: fixedCoord - chanHalf - 0.15, maxZ: fixedCoord + chanHalf + 0.15, y0: watY, y1: watY, axis: null });
    }

    // 2. Elevated Concrete Catwalk Ledges + Dark Flowing Storm-Water Channel Slab
    for (const side of [-1, 1]) {
      const cx = isZ ? fixedCoord + side * catOff : mid;
      const cz = isZ ? mid : fixedCoord + side * catOff;
      addBox(baseWorld, 'sidewalk', cx, flY - 0.22, cz, isZ ? catW : len, 0.44, isZ ? len : catW, concCol, { uvTile: 4 });
      const ex = isZ ? fixedCoord + side * (chanHalf + 0.14) : mid;
      const ez = isZ ? mid : fixedCoord + side * (chanHalf + 0.14);
      addBox(baseWorld, 'solid', ex, flY + 0.03, ez, isZ ? 0.24 : len, 0.08, isZ ? len : 0.24, [0.58, 0.56, 0.50]);
    }
    addBox(baseWorld, 'solid', isZ ? fixedCoord : mid, watY - 0.06, isZ ? mid : fixedCoord, isZ ? chanHalf * 2 + 0.1 : len, 0.12, isZ ? len : chanHalf * 2 + 0.1, [0.10, 0.22, 0.18]);

    // 3. Lower Vertical Brick Walls + Stepped Brick Barrel-Vault Haunches + Crown Ceiling!
    const wCenterY = flY - 0.2 + wallH * 0.5;
    for (const side of [-1, 1]) {
      const wx = isZ ? fixedCoord + side * (halfW + wallT * 0.5) : mid;
      const wz = isZ ? mid : fixedCoord + side * (halfW + wallT * 0.5);
      addBox(baseWorld, 'sewerBrick', wx, wCenterY, wz, isZ ? wallT : len, wallH + 0.4, isZ ? len : wallT, brickTint, { collide: true, uvTile: 4.5 });
      const hx = isZ ? fixedCoord + side * (halfW - 0.55) : mid;
      const hz = isZ ? mid : fixedCoord + side * (halfW - 0.55);
      addBox(baseWorld, 'sewerBrick', hx, ceilY - 0.55, hz, isZ ? 1.25 : len, 0.85, isZ ? len : 1.25, [0.78, 0.74, 0.70], { uvTile: 4, bottomFace: true });
    }
    addBox(baseWorld, 'sewerBrick', isZ ? fixedCoord : mid, ceilY + 0.18, isZ ? mid : fixedCoord, isZ ? (halfW * 2 + 0.8) : len, 0.42, isZ ? len : (halfW * 2 + 0.8), [0.68, 0.64, 0.60], { uvTile: 4.5, bottomFace: true });

    // 4. Continuous Overhead Rusted Cast-Iron Utility Pipes + Optional Cyan Fiber Conduit
    const pipeSide = opts.pipeSide || -1;
    const pOff = pipeSide * (halfW - 0.26);
    if (isZ) {
      addLimbSegment(baseWorld, 'solid', [fixedCoord + pOff, flY + 1.95, start + 0.4], [fixedCoord + pOff, flY + 1.95, end - 0.4], 0.15, 0.15, 6, ironCol);
      addLimbSegment(baseWorld, 'solid', [fixedCoord + pOff, flY + 1.55, start + 0.4], [fixedCoord + pOff, flY + 1.55, end - 0.4], 0.09, 0.09, 6, rustCol);
      if (opts.fiber) addLimbSegment(baseWorld, 'solid', [fixedCoord - pOff, flY + 2.05, start + 0.4], [fixedCoord - pOff, flY + 2.05, end - 0.4], 0.06, 0.06, 6, cyanFiber, 0.92);
    } else {
      addLimbSegment(baseWorld, 'solid', [start + 0.4, flY + 1.95, fixedCoord + pOff], [end - 0.4, flY + 1.95, fixedCoord + pOff], 0.15, 0.15, 6, ironCol);
      addLimbSegment(baseWorld, 'solid', [start + 0.4, flY + 1.55, fixedCoord + pOff], [end - 0.4, flY + 1.55, fixedCoord + pOff], 0.09, 0.09, 6, rustCol);
      if (opts.fiber) addLimbSegment(baseWorld, 'solid', [start + 0.4, flY + 2.05, fixedCoord - pOff], [end - 0.4, flY + 2.05, fixedCoord - pOff], 0.06, 0.06, 6, cyanFiber, 0.92);
    }

    // 5. Brick/Iron Arch Ribs every 8m + Alternating Warm Amber & Moss-Green Caged Tunnel Lamps + Footbridges!
    const step = 8.0;
    let ribIdx = 0;
    for (let c = start + 4.0; c <= end - 3.5; c += step) {
      ribIdx++;
      const a0 = -halfW + 0.08, a1 = -halfW + 1.05, a2 = halfW - 1.05, a3 = halfW - 0.08;
      const yLow = flY + 1.65, yMid = ceilY - 0.35, yTop = ceilY - 0.08;
      if (isZ) {
        addLimbSegment(baseWorld, 'solid', [fixedCoord + a0, flY, c], [fixedCoord + a0, yLow, c], 0.14, 0.14, 5, ironCol);
        addLimbSegment(baseWorld, 'solid', [fixedCoord + a3, flY, c], [fixedCoord + a3, yLow, c], 0.14, 0.14, 5, ironCol);
        addLimbSegment(baseWorld, 'solid', [fixedCoord + a0, yLow, c], [fixedCoord + a1, yMid, c], 0.15, 0.15, 5, [0.34, 0.22, 0.17]);
        addLimbSegment(baseWorld, 'solid', [fixedCoord + a1, yMid, c], [fixedCoord + a2, yTop, c], 0.15, 0.15, 5, [0.34, 0.22, 0.17]);
        addLimbSegment(baseWorld, 'solid', [fixedCoord + a2, yTop, c], [fixedCoord + a3, yLow, c], 0.15, 0.15, 5, [0.34, 0.22, 0.17]);
      } else {
        addLimbSegment(baseWorld, 'solid', [c, flY, fixedCoord + a0], [c, yLow, fixedCoord + a0], 0.14, 0.14, 5, ironCol);
        addLimbSegment(baseWorld, 'solid', [c, flY, fixedCoord + a3], [c, yLow, fixedCoord + a3], 0.14, 0.14, 5, ironCol);
        addLimbSegment(baseWorld, 'solid', [c, yLow, fixedCoord + a0], [c, yMid, fixedCoord + a1], 0.15, 0.15, 5, [0.34, 0.22, 0.17]);
        addLimbSegment(baseWorld, 'solid', [c, yMid, fixedCoord + a1], [c, yTop, fixedCoord + a2], 0.15, 0.15, 5, [0.34, 0.22, 0.17]);
        addLimbSegment(baseWorld, 'solid', [c, yTop, fixedCoord + a2], [c, yLow, fixedCoord + a3], 0.15, 0.15, 5, [0.34, 0.22, 0.17]);
      }
      if (ribIdx % 2 === 1) {
        const lCol = (ribIdx % 4 === 1) ? amberLamp : mossLamp;
        const lx = isZ ? fixedCoord : c, lz = isZ ? c : fixedCoord;
        addBox(baseWorld, 'solid', lx, ceilY - 0.14, lz, 0.34, 0.12, 0.34, ironCol);
        addEllipsoid(baseWorld, 'solid', lx, ceilY - 0.32, lz, 0.22, 0.20, 0.22, 0, lCol, 0.98, 7, 4);
      }
      if (ribIdx % 4 === 2) {
        const bx = isZ ? fixedCoord : c, bz = isZ ? c : fixedCoord;
        addBox(baseWorld, 'grate', bx, flY + 0.02, bz, isZ ? 2.4 : 1.6, 0.08, isZ ? 1.6 : 2.4, [0.58, 0.56, 0.52], { uvTile: 1.5 });
      }
    }
  };

  // Helper: Vaulted Brick Junction or Terminal Chamber (10m x 10m centered at cx, cz, open on specified sides!)
  const addSewerChamber = (cx, cz, openSides = {}, opts = {}) => {
    const hw = opts.hw || 5.0, hd = opts.hd || 5.0;
    const wallT = 0.58;
    const doorHalf = 3.4;
    floorZones.push({ minX: cx - hw - 0.4, maxX: cx + hw + 0.4, minZ: cz - hd - 0.4, maxZ: cz + hd + 0.4, y0: flY, y1: flY, axis: null });
    addBox(baseWorld, 'sidewalk', cx, flY - 0.22, cz, hw * 2 + 0.6, 0.44, hd * 2 + 0.6, concCol, { uvTile: 4 });
    addBox(baseWorld, 'grate', cx, flY + 0.015, cz, 2.6, 0.04, 2.6, [0.46, 0.52, 0.48], { uvTile: 2.0 });
    addBox(baseWorld, 'sewerBrick', cx, ceilY + 0.22, cz, hw * 2 + 0.8, 0.44, hd * 2 + 0.8, [0.66, 0.62, 0.58], { uvTile: 4, bottomFace: true });
    addBox(baseWorld, 'solid', cx, ceilY - 0.14, cz, 0.65, 0.16, 0.65, ironCol);
    addEllipsoid(baseWorld, 'solid', cx, ceilY - 0.36, cz, 0.36, 0.26, 0.36, 0, opts.lampCol || amberLamp, 1.0, 8, 5);

    const wY = flY + 1.55, wH = 3.35;
    const buildWallNS = (zPos, isOpen) => {
      if (!isOpen) {
        addBox(baseWorld, 'sewerBrick', cx, wY, zPos, hw * 2 + wallT, wH, wallT, brickTint, { collide: true, uvTile: 4.5 });
      } else {
        const stub = hw - doorHalf;
        if (stub > 0.2) {
          addBox(baseWorld, 'sewerBrick', cx - doorHalf - stub * 0.5, wY, zPos, stub + 0.3, wH, wallT, brickTint, { collide: true, uvTile: 2 });
          addBox(baseWorld, 'sewerBrick', cx + doorHalf + stub * 0.5, wY, zPos, stub + 0.3, wH, wallT, brickTint, { collide: true, uvTile: 2 });
        }
        addBox(baseWorld, 'sewerBrick', cx, ceilY - 0.18, zPos, doorHalf * 2 + 0.4, 0.62, wallT + 0.12, [0.74, 0.68, 0.62], { uvTile: 3, bottomFace: true });
      }
    };
    const buildWallEW = (xPos, isOpen) => {
      if (!isOpen) {
        addBox(baseWorld, 'sewerBrick', xPos, wY, cz, wallT, wH, hd * 2 + wallT, brickTint, { collide: true, uvTile: 4.5 });
      } else {
        const stub = hd - doorHalf;
        if (stub > 0.2) {
          addBox(baseWorld, 'sewerBrick', xPos, wY, cz - doorHalf - stub * 0.5, wallT, wH, stub + 0.3, brickTint, { collide: true, uvTile: 2 });
          addBox(baseWorld, 'sewerBrick', xPos, wY, cz + doorHalf + stub * 0.5, wallT, wH, stub + 0.3, brickTint, { collide: true, uvTile: 2 });
        }
        addBox(baseWorld, 'sewerBrick', xPos, ceilY - 0.18, cz, wallT + 0.12, 0.62, doorHalf * 2 + 0.4, [0.74, 0.68, 0.62], { uvTile: 3, bottomFace: true });
      }
    };
    buildWallNS(cz - hd, !!openSides.n);
    buildWallNS(cz + hd, !!openSides.s);
    buildWallEW(cx + hw, !!openSides.e);
    buildWallEW(cx - hw, !!openSides.w);

    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      addBox(baseWorld, 'sewerBrick', cx + sx * (hw - 0.35), wY, cz + sz * (hd - 0.35), 0.72, wH, 0.72, [0.78, 0.74, 0.68]);
    }
  };

  // --- 1. BUILD ALL 6 JUNCTION CHAMBERS ---
  addSewerChamber(-8, 31, { n: true, s: true, e: true }, { lampCol: amberLamp });
  addBox(baseWorld, 'sewerSign', -12.62, flY + 1.95, 31.0, 0.12, 1.15, 4.4, [1, 1, 1], { uvStretch: true, emissive: 0.85 });
  addSewerLadder(-12.35, 31.0, 'x', 1, amberLamp);

  addSewerChamber(-8, 56, { n: true, s: true, w: true }, { lampCol: mossLamp });
  addBox(baseWorld, 'solid', -3.38, flY + 1.85, 56.0, 0.10, 0.48, 2.4, [0.92, 0.22, 0.26], { emissive: 0.90 });

  addSewerChamber(-8, -14, { s: true, e: true }, { lampCol: [0.35, 0.85, 1.0] });
  addSewerLadder(-8.0, -18.55, 'z', 1, [0.35, 0.85, 1.0]);
  // Wall-mounted MTA Sump Pump & Drainage Control Cabinet (replaces bare grey+green cube!)
  {
    const cx = -12.52, cz = -14.0;
    addBox(baseWorld, 'solid', cx, flY + 1.50, cz, 0.26, 1.38, 1.85, [0.18, 0.22, 0.26]);
    addBox(baseWorld, 'solid', cx + 0.14, flY + 2.08, cz, 0.04, 0.14, 1.72, [0.92, 0.72, 0.14]); // HV header
    addBox(baseWorld, 'solid', cx + 0.14, flY + 1.55, cz - 0.42, 0.04, 0.46, 0.56, [0.08, 0.10, 0.14]); // Gauge panel
    for (const gz of [-0.56, -0.28]) addCylinder(baseWorld, 'solid', cx + 0.17, flY + 1.62, cz + gz, 0.08, 0.08, 0.04, 8, [0.76, 0.80, 0.84]);
    addBox(baseWorld, 'solid', cx + 0.16, flY + 1.82, cz + 0.36, 0.04, 0.10, 0.44, [0.16, 0.96, 0.52], { emissive: 0.90 }); // Pump status bar
    for (let bi = 0; bi < 4; bi++) addBox(baseWorld, 'solid', cx + 0.15, flY + 1.48 - bi * 0.12, cz + 0.36, 0.05, 0.07, 0.38, [0.30, 0.34, 0.40]);
    addCylinder(baseWorld, 'solid', cx + 0.02, flY + 2.68, cz - 0.55, 0.045, 0.045, 1.1, 6, [0.36, 0.40, 0.44]);
    addCylinder(baseWorld, 'solid', cx + 0.02, flY + 2.68, cz + 0.55, 0.045, 0.045, 1.1, 6, [0.36, 0.40, 0.44]);
  }

  addSewerChamber(40, 31, { w: true, e: true, s: true }, { lampCol: cyanFiber });
  addSewerChamber(94, 31, { w: true, n: true }, { lampCol: amberLamp });
  addCrate(96.8, flY, 33.8, 2);
  addSewerChamber(-8, 252, { n: true, w: true }, { lampCol: mossLamp });

  // --- 2. BUILD ALL 5 TERMINAL DESTINATION CHAMBERS ---
  // T1: Café Bellini Mobster Bootlegger Cellar (-39, 56)
  addSewerChamber(-39, 56, { e: true }, { lampCol: [1.0, 0.62, 0.24] });
  addSewerLadder(-43.45, 56.0, 'x', 1, [1.0, 0.32, 0.36]);
  for (const [bx, bz] of [[-41.5, 52.4], [-39.8, 52.4], [-38.1, 52.4], [-41.5, 59.6], [-39.8, 59.6]]) {
    addCylinder(baseWorld, 'woodPanel', bx, flY + 0.62, bz, 0.52, 0.46, 1.24, 9, [0.76, 0.64, 0.52], 0);
    addCylinder(baseWorld, 'solid', bx, flY + 0.95, bz, 0.53, 0.53, 0.08, 9, ironCol);
    addCylinder(baseWorld, 'solid', bx, flY + 0.32, bz, 0.50, 0.50, 0.08, 9, ironCol);
  }
  // Sculpted Don Sal's Oak Contraband Smuggling Drop Table (4 trestle legs, iron-bound smuggler crate, ledger & warm hurricane lantern!)
  {
    const tx = -37.2, tz = 53.6;
    const oakD = [0.44, 0.28, 0.16], oakT = [0.64, 0.44, 0.26], brass = [0.84, 0.68, 0.26];
    addBox(baseWorld, 'solid', tx, flY + 0.012, tz, 2.38, 0.02, 1.46, [0.05, 0.04, 0.04]); // Contact shadow
    for (const lx of [-0.94, 0.94]) for (const lz of [-0.50, 0.50]) {
      addBox(baseWorld, 'woodPanel', tx + lx, flY + 0.40, tz + lz, 0.11, 0.80, 0.11, oakD); // 4 heavy oak legs
    }
    addBox(baseWorld, 'woodPanel', tx, flY + 0.24, tz, 1.88, 0.06, 0.92, oakD); // Lower oak stretcher shelf
    addBox(baseWorld, 'woodPanel', tx, flY + 0.83, tz, 2.24, 0.09, 1.32, oakT, { collide: true }); // Thick plank tabletop
    // Iron-Bound Contraband Drop Case + Brass Clasps resting on Left Half of Table
    addBox(baseWorld, 'woodPanel', tx - 0.44, flY + 1.07, tz - 0.04, 0.92, 0.38, 0.64, [0.36, 0.22, 0.13]);
    addBox(baseWorld, 'solid', tx - 0.44, flY + 1.27, tz - 0.04, 0.96, 0.04, 0.68, ironCol);
    for (const clx of [-0.68, -0.20]) addBox(baseWorld, 'solid', tx + clx, flY + 1.16, tz + 0.29, 0.08, 0.14, 0.04, brass);
    // Open Smuggler's Manifest Ledger + Warm Glowing Brass Hurricane Lantern on Right Half!
    addBox(baseWorld, 'solid', tx + 0.32, flY + 0.895, tz + 0.14, 0.46, 0.03, 0.36, [0.86, 0.80, 0.66]);
    addBox(baseWorld, 'solid', tx + 0.32, flY + 0.915, tz + 0.14, 0.03, 0.02, 0.36, [0.32, 0.14, 0.10]);
    addCylinder(baseWorld, 'solid', tx + 0.78, flY + 0.93, tz - 0.24, 0.11, 0.13, 0.10, 8, brass); // Lantern base
    addCylinder(baseWorld, 'solid', tx + 0.78, flY + 1.08, tz - 0.24, 0.085, 0.085, 0.22, 8, [1.0, 0.76, 0.28], 0.96); // Glowing glass globe
    addCylinder(baseWorld, 'solid', tx + 0.78, flY + 1.22, tz - 0.24, 0.06, 0.12, 0.08, 8, brass); // Lantern hood
  }
  addCrate(-36.5, flY, 59.4, 2);

  // T2: NYSE / 11 Wall Vault Sub-Cellar (14, -14)
  addSewerChamber(14, -14, { w: true }, { lampCol: [0.35, 0.82, 1.0] });
  addSewerLadder(18.45, -14.0, 'x', -1, [0.35, 0.82, 1.0]);
  // Sculpted Vault Sub-Foundation Hydraulic Conduit Manifold (replaces bare grey block!)
  {
    const vx = 14.0, vz = -18.35;
    addBox(baseWorld, 'solid', vx, flY + 0.14, vz, 4.8, 0.28, 0.86, [0.16, 0.19, 0.24], { collide: true });
    for (const rx of [-1.8, -0.6, 0.6, 1.8]) {
      addCylinder(baseWorld, 'solid', vx + rx, flY + 1.50, vz, 0.18, 0.22, 2.75, 10, [0.24, 0.28, 0.34]); // Vertical hydraulic piers
      addCylinder(baseWorld, 'solid', vx + rx, flY + 1.48, vz, 0.24, 0.24, 0.12, 10, [0.68, 0.54, 0.24]); // Brass pressure collar
    }
    addLimbSegment(baseWorld, 'solid', [vx - 2.2, flY + 2.05, vz + 0.26], [vx + 2.2, flY + 2.05, vz + 0.26], 0.06, 0.06, 8, cyanFiber, 0.90);
    addLimbSegment(baseWorld, 'solid', [vx - 2.2, flY + 1.05, vz + 0.26], [vx + 2.2, flY + 1.05, vz + 0.26], 0.075, 0.075, 8, [0.74, 0.44, 0.22]);
  }
  addCrate(12.2, flY, -10.8, 3);

  // Step 97: NYSE 11 Wall Vault Sub-Cellar Master Bank Safe (South Wall X=15.8, Z=-10.1, facing North -Z!)
  {
    const sx = 15.8, sz = -10.1;
    const safeIron = [0.13, 0.15, 0.18], safeFace = [0.09, 0.11, 0.14], goldTrim = [0.88, 0.72, 0.28];
    addBox(baseWorld, 'solid', sx, flY + 0.008, sz, 1.64, 0.014, 1.48, [0.03, 0.04, 0.05]); // Floor contact shadow
    for (const ox of [-0.54, 0.54]) for (const oz of [-0.46, 0.46]) {
      addCylinder(baseWorld, 'solid', sx + ox, flY + 0.07, sz + oz, 0.08, 0.11, 0.14, 8, [0.08, 0.09, 0.11]); // 4 iron claw feet
    }
    addBox(baseWorld, 'solid', sx, flY + 0.85, sz, 1.44, 1.44, 1.28, safeIron, { collide: true });
    addBox(baseWorld, 'solid', sx, flY + 1.59, sz, 1.52, 0.08, 1.36, [0.24, 0.28, 0.32]);
    const dz = sz - 0.65;
    addBox(baseWorld, 'solid', sx, flY + 0.86, dz, 1.14, 1.16, 0.05, goldTrim);
    addBox(baseWorld, 'solid', sx, flY + 0.86, dz - 0.018, 1.06, 1.08, 0.04, safeFace);
    // 4-spoke brushed-gold vault wheel + chrome combination dial facing North (-Z)
    const wy = flY + 0.82, wx = sx + 0.08;
    addLimbSegment(baseWorld, 'solid', [wx, wy, dz - 0.02], [wx, wy, dz - 0.11], 0.052, 0.046, 8, goldTrim);
    for (let si = 0; si < 4; si++) {
      const a = (si / 4) * Math.PI * 2 + 0.35;
      addLimbSegment(baseWorld, 'solid', [wx, wy, dz - 0.10], [wx + Math.cos(a) * 0.23, wy + Math.sin(a) * 0.23, dz - 0.10], 0.018, 0.015, 5, goldTrim);
    }
    for (let i = 0; i < 12; i++) {
      const a0 = (i / 12) * Math.PI * 2, a1 = ((i + 1) / 12) * Math.PI * 2;
      addLimbSegment(baseWorld, 'solid', [wx + Math.cos(a0) * 0.23, wy + Math.sin(a0) * 0.23, dz - 0.10], [wx + Math.cos(a1) * 0.23, wy + Math.sin(a1) * 0.23, dz - 0.10], 0.018, 0.018, 5, goldTrim);
    }
    addLimbSegment(baseWorld, 'solid', [sx - 0.24, flY + 1.14, dz - 0.02], [sx - 0.24, flY + 1.14, dz - 0.08], 0.070, 0.062, 10, [0.78, 0.80, 0.84]);
    addBox(baseWorld, 'solid', sx, flY + 1.32, dz - 0.036, 0.56, 0.10, 0.02, goldTrim);
    addBox(baseWorld, 'solid', sx + 0.24, flY + 1.66, sz + 0.14, 0.26, 0.08, 0.12, [0.94, 0.76, 0.24], { rotY: 0.22 }); // Stacked bullion bar
    addBox(baseWorld, 'solid', sx - 0.16, flY + 1.66, sz - 0.08, 0.26, 0.08, 0.12, [0.94, 0.76, 0.24], { rotY: -0.18 });
  }

  // T3: QuantInvests.com HQ Basement Fiber Vault (40, 56)
  addSewerChamber(40, 56, { n: true }, { lampCol: cyanFiber });
  addSewerLadder(40.0, 60.45, 'z', -1, cyanFiber);
  // Sculpted Sub-Basement DWDM Optical Fiber Repeater Racks w/ TEX.serverFront, 19" U-Rails & Overhead Aqua Fiber Trunks!
  for (const fx of [35.8, 44.2]) {
    const inS = fx < 40 ? 1 : -1;
    addBox(baseWorld, 'solid', fx, flY + 0.02, 56.0, 1.24, 0.03, 4.35, [0.05, 0.06, 0.09]);
    for (const rz of [54.6, 57.4]) {
      addBox(baseWorld, 'solid', fx, flY + 1.28, rz, 1.06, 2.50, 1.72, [0.09, 0.12, 0.17], { collide: true });
      for (const cx of [-0.52, 0.52]) for (const cz of [-0.84, 0.84]) {
        addBox(baseWorld, 'solid', fx + cx, flY + 1.28, rz + cz, 0.05, 2.54, 0.05, [0.36, 0.42, 0.48]); // 19" U-rails
      }
      for (let su = 0; su < 3; su++) {
        addBox(baseWorld, 'serverFront', fx + inS * 0.535, flY + 0.56 + su * 0.68, rz, 0.03, 0.50, 1.50, [0.90, 0.96, 1.0], { uvStretch: true });
      }
      addBox(baseWorld, 'solid', fx + inS * 0.54, flY + 2.42, rz, 0.03, 0.04, 1.48, cyanFiber, { emissive: 0.85 }); // Crisp fiber rack bar
      addLimbSegment(baseWorld, 'solid', [fx, flY + 2.54, rz], [fx, ceilY - 0.02, rz], 0.055, 0.055, 6, cyanFiber, 0.82); // Vertical fiber riser
    }
  }
  addPickup('fiber', 40.0, flY + 0.95, 56.0, 'B2 BASEMENT CO-LO FIBER');

  // T4: Federal Reserve Bullion Vault Drainage Culvert (94, -118)
  addSewerChamber(94, -118, { s: true }, { lampCol: [1.0, 0.78, 0.24] });
  addSewerLadder(94.0, -122.45, 'z', 1, [1.0, 0.78, 0.24]);
  addBox(baseWorld, 'marble', 90.0, flY + 1.5, -121.0, 1.4, 3.0, 1.4, [0.76, 0.72, 0.65]);
  addBox(baseWorld, 'marble', 98.0, flY + 1.5, -121.0, 1.4, 3.0, 1.4, [0.76, 0.72, 0.65]);
  addBox(baseWorld, 'fedSign', 94.0, flY + 2.25, -122.62, 4.8, 1.1, 0.10, [1, 1, 1], { uvStretch: true, emissive: 0.82 });
  addCrate(91.5, flY, -116.2, 3);
  addPickup('gpu', 96.5, flY + 0.95, -116.2, 'FED CULVERT SPEC-OPS GPU');

  // T5: Battery Park Harbor Outfall Smuggler Culvert (-35, 252)
  addSewerChamber(-35, 252, { e: true }, { hw: 5.0, hd: 5.0, lampCol: mossLamp });
  addSewerLadder(-35.0, 256.35, 'z', -1, mossLamp);
  for (let bx = -38.4; bx <= -31.6; bx += 0.85) {
    addCylinder(baseWorld, 'solid', bx, flY + 1.5, 256.65, 0.06, 0.06, 3.1, 6, ironCol);
  }
  addBox(baseWorld, 'solid', -35.0, flY + 0.12, 255.8, 6.2, 0.16, 1.4, [0.10, 0.26, 0.24]);
  addPickup('cargo', -35.0, flY + 0.92, 253.2, 'SMUGGLED HARBOR TENSOR GPU & CO-LO CARGO');
  addCrate(-38.0, flY, 249.2, 2);

  // --- 3. BUILD ALL 10 STRAIGHT BRICK-ARCHED TUNNEL SEGMENTS ---
  addSewerTunnel('z',  -8,   -9,   26, { pipeSide: -1, fiber: true });
  addSewerTunnel('z',  -8,   36,   51, { pipeSide: -1 });
  addSewerTunnel('z',  -8,   61,  247, { pipeSide: -1 });
  addSewerTunnel('x',  56,  -34,  -13, { pipeSide: -1 });
  addSewerTunnel('x', -14,   -3,    9, { pipeSide:  1, fiber: true });
  addSewerTunnel('x',  31,   -3,   35, { pipeSide: -1, fiber: true });
  addSewerTunnel('z',  40,   36,   51, { pipeSide:  1, fiber: true });
  addSewerTunnel('x',  31,   45,   89, { pipeSide: -1 });
  addSewerTunnel('z',  94, -113,   26, { pipeSide:  1 });
  addSewerTunnel('x', 252,  -30,  -13, { pipeSide:  1 });

  // Mid-tunnel ConEd Access Ladders + Mid-Broad St Bowling Green Loot Alcove + Specialty Personal AI Hardware Drops!
  addSewerLadder(-11.15, 65.5, 'x', 1, amberLamp);
  addSewerLadder(28.0, 27.85, 'z', 1, amberLamp);
  addCrate(-10.1, flY, 140.0, 2);
  addPickup('fuse', -6.0, flY + 0.88, 140.0, 'SEWER SUMP ELECTRIC FUSE');
  addPickup('hw_nvme', -5.8, flY + 0.92, 104.0, 'SALVAGE DROP: ENTERPRISE NVMe Gen5 SSD (FREE HQ LAB INSTALL!)');
  addPickup('hw_240v', 64.0, flY + 0.92, 33.2, 'SALVAGE DROP: 240V / 3-PHASE BREAKER PANEL (FREE HQ LAB INSTALL!)');

  // --- 4. PHYSICAL 3D SURFACE / INTERIOR ACCESS HATCHES & MANHOLE COLLARS ---
  for (const [mx, mz] of [[-12.0, 28.0], [-14.8, 65.5], [28.0, 30.0]]) {
    addCylinder(baseWorld, 'solid', mx, 0.21, mz, 0.72, 0.74, 0.04, 12, [0.95, 0.62, 0.14], 0.75);
    addCylinder(baseWorld, 'solid', mx, 0.22, mz, 0.56, 0.56, 0.03, 12, [0.22, 0.24, 0.27]);
  }
  // Step 76: Sculpted Don Sal's Secret B2 Bootlegger Cellar Trapdoor Hatch (replaces flat glowing yellow block!)
  {
    const hx = -42.2, hz = 52.2, hy = 0.425;
    const ironF = [0.14, 0.15, 0.17], plankW = [0.34, 0.20, 0.12], brassH = [0.86, 0.68, 0.24];
    addBox(baseWorld, 'solid', hx, hy + 0.01, hz, 1.72, 0.03, 1.72, [0.05, 0.04, 0.04]); // Recessed shadow border
    // Heavy forged-iron outer hatch frame (4 separate perimeter bars so the walnut plank door sits cleanly inside!)
    addBox(baseWorld, 'solid', hx, hy + 0.03, hz - 0.78, 1.66, 0.05, 0.12, ironF);
    addBox(baseWorld, 'solid', hx, hy + 0.03, hz + 0.78, 1.66, 0.05, 0.12, ironF);
    addBox(baseWorld, 'solid', hx - 0.78, hy + 0.03, hz, 0.12, 0.05, 1.44, ironF);
    addBox(baseWorld, 'solid', hx + 0.78, hy + 0.03, hz, 0.12, 0.05, 1.44, ironF);
    // Sunken dark walnut timber plank door with visible iron plank seam battens
    addBox(baseWorld, 'woodPanel', hx, hy + 0.025, hz, 1.44, 0.04, 1.44, plankW, { uvTile: 1.5 });
    for (const pzOff of [-0.36, 0.0, 0.36]) {
      addBox(baseWorld, 'solid', hx, hy + 0.048, hz + pzOff, 1.42, 0.012, 0.025, [0.12, 0.08, 0.06]);
    }
    // Twin forged-iron strap hinges on the West edge + raised brushed-brass pull-ring handle on the East edge!
    for (const hzOff of [-0.46, 0.46]) {
      addBox(baseWorld, 'solid', hx - 0.56, hy + 0.055, hz + hzOff, 0.46, 0.025, 0.10, ironF);
      addCylinder(baseWorld, 'solid', hx - 0.76, hy + 0.065, hz + hzOff, 0.035, 0.035, 0.14, 6, ironF);
    }
    addBox(baseWorld, 'solid', hx + 0.50, hy + 0.052, hz, 0.18, 0.02, 0.24, brassH);
    addLimbSegment(baseWorld, 'solid', [hx + 0.50, hy + 0.07, hz - 0.11], [hx + 0.50, hy + 0.14, hz - 0.08], 0.018, 0.018, 6, brassH);
    addLimbSegment(baseWorld, 'solid', [hx + 0.50, hy + 0.07, hz + 0.11], [hx + 0.50, hy + 0.14, hz + 0.08], 0.018, 0.018, 6, brassH);
    addLimbSegment(baseWorld, 'solid', [hx + 0.50, hy + 0.14, hz - 0.08], [hx + 0.50, hy + 0.14, hz + 0.08], 0.018, 0.018, 6, brassH);
    // Subtle glowing amber lock keyhole indicator signaling interactive B2 Sewer entrance!
    addEllipsoid(baseWorld, 'solid', hx + 0.62, hy + 0.065, hz, 0.045, 0.025, 0.045, 0, [0.98, 0.74, 0.22], 0.85, 6, 4);
  }

  // Helper: Sculpted Recessed Floor Access Hatch / Grate w/ 4-Bar Perimeter Frame, Hinges, Pull-Ring & Micro Lock LED!
  const addSculptedFloorHatch = (hx, hy, hz, w, d, lidTex, lidCol, accentCol) => {
    const fSt = [0.16, 0.19, 0.23], bar = 0.11, hw = w * 0.5, hd = d * 0.5;
    addBox(baseWorld, 'solid', hx, hy + 0.010, hz, w + 0.14, 0.02, d + 0.14, [0.05, 0.06, 0.08]); // Contact shadow
    // 4 separate outer steel frame rails (zero Z-fighting with inner grate/plate!)
    addBox(baseWorld, 'solid', hx, hy + 0.028, hz - hd + bar * 0.5, w, 0.045, bar, fSt);
    addBox(baseWorld, 'solid', hx, hy + 0.028, hz + hd - bar * 0.5, w, 0.045, bar, fSt);
    addBox(baseWorld, 'solid', hx - hw + bar * 0.5, hy + 0.028, hz, bar, 0.045, d - bar * 2, fSt);
    addBox(baseWorld, 'solid', hx + hw - bar * 0.5, hy + 0.028, hz, bar, 0.045, d - bar * 2, fSt);
    // Recessed bolted lid or iron floor grate
    addBox(baseWorld, lidTex, hx, hy + 0.022, hz, w - bar * 2, 0.032, d - bar * 2, lidCol, { uvTile: 1.5 });
    // Twin heavy steel strap hinges on West edge + raised pull-ring handle & subtle lock LED on East edge!
    for (const hzOff of [-hd * 0.52, hd * 0.52]) {
      addBox(baseWorld, 'solid', hx - hw + 0.22, hy + 0.046, hz + hzOff, 0.34, 0.022, 0.09, [0.34, 0.38, 0.44]);
    }
    addBox(baseWorld, 'solid', hx + hw - 0.24, hy + 0.044, hz, 0.16, 0.018, 0.22, [0.54, 0.58, 0.64]);
    addLimbSegment(baseWorld, 'solid', [hx + hw - 0.24, hy + 0.055, hz - 0.09], [hx + hw - 0.24, hy + 0.11, hz + 0.09], 0.016, 0.016, 6, [0.76, 0.80, 0.86]);
    addEllipsoid(baseWorld, 'solid', hx + hw - 0.12, hy + 0.055, hz, 0.045, 0.025, 0.045, 0, accentCol, 0.90, 6, 4);
  };

  // B1 Subway Maintenance Bypass Hatch (-25.5, -5.8, -3.0)
  addSculptedFloorHatch(-25.5, -5.80, -3.0, 1.75, 1.75, 'grate', [0.52, 0.55, 0.58], [0.96, 0.72, 0.16]);
  // Battery Park Harbor Outfall Masonry Headwall & Hinged Steel Access Grate (-35.0, 0.24, 263.0)
  addBox(baseWorld, 'sewerBrick', -35.0, 0.72, 263.0, 3.2, 1.15, 2.2, [0.76, 0.72, 0.68], { collide: true, uvTile: 3 });
  addSculptedFloorHatch(-35.0, 1.30, 263.0, 2.4, 1.6, 'grate', [0.54, 0.60, 0.56], mossLamp);
  // QuantInvests HQ 1F Basement Fiber Vault Floor Hatch (34.2, 0.50, 51.5)
  addSculptedFloorHatch(34.2, 0.50, 51.5, 1.65, 1.65, 'grate', [0.36, 0.44, 0.50], cyanFiber);
  // NYSE 11 Wall Lobby Vault Sub-Cellar Service Grate (18.6, 1.20, 10.6)
  addSculptedFloorHatch(18.6, 1.20, 10.6, 1.65, 1.65, 'grate', [0.58, 0.62, 0.68], [0.35, 0.82, 1.0]);
  // Federal Reserve Bullion Vault Floor Drainage Infiltration Grate (94.0, 0.22, -119.5)
  addSculptedFloorHatch(94.0, 0.22, -119.5, 2.05, 2.05, 'grate', [0.52, 0.54, 0.56], [0.96, 0.76, 0.22]);
}

buildManhattanWorld();


const baseDraws = uploadGroup(baseWorld);
const procDraws = uploadGroup(procCity);
const shellDraws = uploadGroup(exteriorShell);
const rustDraws = uploadGroup(rustProps);
const dynBuf = gl.createBuffer();


// =========================================================================
// 6B. REAL-WORLD GEOJSON 3D BUILDING & STREET IMPORTER (NYC OPEN DATA + OSM)
// =========================================================================
const NYSE_LAT = 40.706877, NYSE_LON = -74.011265;
const M_PER_LAT = 111132.0;
const M_PER_LON = 111320.0 * Math.cos(NYSE_LAT * Math.PI / 180);


function parseBuildingHeight(props, unitMode) {
  if (!props) return 28;
  const p = {};
  for (const [k, v] of Object.entries(props)) p[k.toLowerCase()] = v;

  // Detect NYC Open Data attributes (heightroof / bin / cnstrct_yr are in feet)
  const isNYC = p.heightroof !== undefined || p.bin !== undefined || p.cnstrct_yr !== undefined || p.groundelev !== undefined;
  const raw = p.heightroof ?? p.height_roof ?? p.height ?? p.bldg_height ?? p.roof_height;
  if (raw !== undefined && raw !== null && raw !== '') {
    const str = String(raw).trim().toLowerCase();
    const num = parseFloat(str);
    if (Number.isFinite(num) && num > 1) {
      if (str.includes('ft') || str.includes("'")) return Math.min(460, num * 0.3048);
      if (str.includes('m')) return Math.min(460, num);
      if (unitMode === 'ft' || (unitMode === 'auto' && isNYC)) return Math.min(460, num * 0.3048);
      return Math.min(460, num);
    }
  }
  const lvls = parseFloat(p['building:levels'] ?? p.levels ?? p.numfloors ?? p.floors);
  if (Number.isFinite(lvls) && lvls > 0) return Math.min(460, lvls * 3.8);
  return 26;
}


function clearGeoJSON() {
  geoState.draws.forEach(d => gl.deleteBuffer(d.buf));
  geoState.draws = []; geoState.polys = []; geoState.roads = []; geoState.colliders = [];
  geoState.loaded = false; geoState.tris = 0; geoState.bCount = 0; geoState.rCount = 0;
  document.getElementById('geo-badge').textContent = 'CITY: PROCEDURAL';
  document.getElementById('geo-status').textContent = 'Restored procedural Lower Manhattan city blocks.';
  if (mapOpen) drawRustMap();
}

function importGeoJSON(data, sourceLabel = 'GeoJSON') {
  const features = [];
  const collect = obj => {
    if (!obj) return;
    if (obj.type === 'FeatureCollection' && Array.isArray(obj.features)) obj.features.forEach(collect);
    else if (obj.type === 'Feature' && obj.geometry) features.push(obj);
    else if (obj.type && obj.coordinates) features.push({ type: 'Feature', properties: {}, geometry: obj });
  };
  collect(data);
  if (!features.length) { showToast('No valid GeoJSON features found.'); return; }

  // Determine projection origin (default NYSE GPS; auto-center if dataset is outside NYC)
  let sampleLon = NYSE_LON, sampleLat = NYSE_LAT, foundCoord = false;
  const findFirst = c => {
    if (foundCoord || !Array.isArray(c)) return;
    if (typeof c[0] === 'number' && typeof c[1] === 'number') { sampleLon = c[0]; sampleLat = c[1]; foundCoord = true; }
    else c.forEach(findFirst);
  };
  for (const f of features) { findFirst(f.geometry.coordinates); if (foundCoord) break; }

  let refLon = NYSE_LON, refLat = NYSE_LAT, mLon = M_PER_LON, offZ = -6;
  const distFromNYSE = Math.hypot((sampleLon - NYSE_LON) * M_PER_LON, (sampleLat - NYSE_LAT) * M_PER_LAT);
  if (distFromNYSE > 6500) {
    refLon = sampleLon; refLat = sampleLat;
    mLon = 111320.0 * Math.cos(refLat * Math.PI / 180);
    offZ = 0;
  }
  const projPt = ([lon, lat]) => [(lon - refLon) * mLon, -(lat - refLat) * M_PER_LAT + offZ];

  const unitMode = document.getElementById('geo-units').value;
  const cutoutNYSE = document.getElementById('geo-cutout-nyse').checked;
  geoState.replaceProc = document.getElementById('geo-replace-proc').checked;

  const geoGroup = mkGroup();
  const newPolys = [], newRoads = [], newCols = [];
  const tints = [[0.89,0.86,0.80],[0.78,0.83,0.88],[0.93,0.87,0.78],[0.72,0.77,0.83],[0.84,0.82,0.79]];
  let bCount = 0, rCount = 0;

  const handlePolygon = (coords, props) => {
    if (!coords || !coords[0] || coords[0].length < 3) return;
    const ring = coords[0].map(projPt);
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, cx = 0, cz = 0;
    ring.forEach(([x, z]) => {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      cx += x; cz += z;
    });
    cx /= ring.length; cz /= ring.length;
    // Skip footprints that overlap our custom enterable NYSE Complex or QuantInvests.com HQ
    if (cutoutNYSE && ((cx > -32 && cx < 28 && cz > -28 && cz < 22) || (cx > 23 && cx < 57 && cz > 39 && cz < 71))) return;
    // Skip extreme far outliers > 1200m
    if (Math.hypot(cx, cz) > 1200) return;

    const h = parseBuildingHeight(props, unitMode);
    const idx = Math.abs(Math.floor(cx * 3 + cz * 7)) % tints.length;
    const mat = h > 95 ? 'skyscraper' : (idx % 2 === 0 ? 'towerWin' : 'skyscraper');
    extrudeGeoRing(geoGroup, ring, h, mat, tints[idx], [0.42, 0.43, 0.45]);
    newPolys.push(ring);
    newCols.push({ minX, maxX, minZ, maxZ, minY: 0, maxY: h });
    bCount++;
  };

  const handleLine = (coords, props) => {
    if (!coords || coords.length < 2) return;
    const pts = coords.map(projPt);
    const w = (props && props.highway && /primary|secondary|trunk/.test(props.highway)) ? 14 : 9.5;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, z1] = pts[i], [x2, z2] = pts[i + 1];
      const len = Math.hypot(x2 - x1, z2 - z1);
      if (len < 0.5 || Math.hypot(x1, z1) > 1200) continue;
      addBox(geoGroup, 'asphalt', (x1 + x2)/2, 0.14, (z1 + z2)/2, w, 0.12, len + 2, [0.95,0.95,0.95], { rotY: Math.atan2(x2 - x1, z2 - z1), uvTile: 14 });
    }
    newRoads.push(pts);
    rCount++;
  };

  features.forEach(f => {
    const g = f.geometry, pr = f.properties || {};
    if (g.type === 'Polygon') handlePolygon(g.coordinates, pr);
    else if (g.type === 'MultiPolygon') g.coordinates.forEach(poly => handlePolygon(poly, pr));
    else if (g.type === 'LineString') handleLine(g.coordinates, pr);
    else if (g.type === 'MultiLineString') g.coordinates.forEach(line => handleLine(line, pr));
  });

  // Swap GPU buffers cleanly
  geoState.draws.forEach(d => gl.deleteBuffer(d.buf));
  geoState.draws = uploadGroup(geoGroup, false);
  geoState.tris = geoState.draws.reduce((s, d) => s + d.count / 3, 0);
  geoState.polys = newPolys;
  geoState.roads = newRoads;
  geoState.colliders = newCols;
  geoState.loaded = true;

  document.getElementById('geo-badge').textContent = `GEOJSON: ${bCount} BLDG`;
  document.getElementById('geo-status').textContent = `Loaded ${sourceLabel}: ${bCount} extruded buildings, ${rCount} roads (${(geoState.tris/1000).toFixed(1)}k tris). Anchored at ${refLat.toFixed(4)}°N, ${refLon.toFixed(4)}°W.`;
  if (mapOpen) drawRustMap();
  showToast(`GEOJSON LOADED: ${bCount} REAL BUILDINGS & ${rCount} ROADS!`);
}

// Built-In Real Wall Street Landmark Block GeoJSON Sample (Actual GPS Coordinates & Real Heights!)
const REAL_WALL_ST_SAMPLE_GEOJSON = {
  type: 'FeatureCollection',
  features: [
    // 23 Wall Street (House of Morgan — iconic low-rise 4-story marble corner across Broad & Wall!)
    { type:'Feature', properties:{ name:'23 Wall St (House of Morgan)', heightroof: 62 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01085,40.70688],[-74.01038,40.70670],[-74.01055,40.70642],[-74.01102,40.70660],[-74.01085,40.70688]]] } },
    // Federal Hall National Memorial (26 Wall St — right across Wall St north of NYSE!)
    { type:'Feature', properties:{ name:'Federal Hall (26 Wall St)', heightroof: 68 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01056,40.70750],[-74.01012,40.70733],[-74.01030,40.70705],[-74.01074,40.70722],[-74.01056,40.70750]]] } },
    // 14 Wall Street (Bankers Trust Tower — 165m pyramidal landmark directly north of NYSE!)
    { type:'Feature', properties:{ name:'14 Wall St (Bankers Trust)', heightroof: 540 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01122,40.70778],[-74.01075,40.70760],[-74.01095,40.70726],[-74.01142,40.70744],[-74.01122,40.70778]]] } },
    // 40 Wall Street (The Trump Building — 283m iconic green-spired skyscraper!)
    { type:'Feature', properties:{ name:'40 Wall St', heightroof: 927 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01008,40.70724],[-74.00948,40.70701],[-74.00972,40.70662],[-74.01032,40.70685],[-74.01008,40.70724]]] } },
    // 1 Wall Street (Irving Trust Art Deco Landmark — 199m at Broadway & Wall!)
    { type:'Feature', properties:{ name:'1 Wall St', heightroof: 654 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01215,40.70752],[-74.01162,40.70732],[-74.01188,40.70682],[-74.01242,40.70702],[-74.01215,40.70752]]] } },
    // 15 Broad Street (Equitable Trust — 168m south of House of Morgan)
    { type:'Feature', properties:{ name:'15 Broad St', heightroof: 550 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01105,40.70655],[-74.01045,40.70632],[-74.01072,40.70586],[-74.01132,40.70610],[-74.01105,40.70655]]] } },
    // 20 Broad Street (Adjacent south of NYSE Exchange Hall)
    { type:'Feature', properties:{ name:'20 Broad St', heightroof: 365 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01182,40.70652],[-74.01135,40.70634],[-74.01155,40.70596],[-74.01202,40.70614],[-74.01182,40.70652]]] } },
    // 20 Exchange Place (City Bank-Farmers Trust — 226m)
    { type:'Feature', properties:{ name:'20 Exchange Pl', heightroof: 741 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01015,40.70610],[-74.00950,40.70585],[-74.00975,40.70542],[-74.01040,40.70568],[-74.01015,40.70610]]] } },
    // 48 Wall Street (Bank of New York — 156m)
    { type:'Feature', properties:{ name:'48 Wall St', heightroof: 513 },
      geometry:{ type:'Polygon', coordinates:[[[-74.00942,40.70696],[-74.00895,40.70678],[-74.00918,40.70642],[-74.00965,40.70660],[-74.00942,40.70696]]] } },
    // 60 Wall Street (Deutsche Bank — 227m)
    { type:'Feature', properties:{ name:'60 Wall St', heightroof: 745 },
      geometry:{ type:'Polygon', coordinates:[[[-74.00895,40.70675],[-74.00825,40.70648],[-74.00852,40.70602],[-74.00922,40.70628],[-74.00895,40.70675]]] } },
    // 70 Pine Street (Cities Service Building — 290m!)
    { type:'Feature', properties:{ name:'70 Pine St', heightroof: 952 },
      geometry:{ type:'Polygon', coordinates:[[[-74.00815,40.70690],[-74.00752,40.70666],[-74.00780,40.70620],[-74.00842,40.70644],[-74.00815,40.70690]]] } },
    // 28 Liberty Street (One Chase Manhattan Plaza — 248m!)
    { type:'Feature', properties:{ name:'28 Liberty St', heightroof: 813 },
      geometry:{ type:'Polygon', coordinates:[[[-74.00945,40.70822],[-74.00855,40.70788],[-74.00885,40.70738],[-74.00975,40.70772],[-74.00945,40.70822]]] } },
    // 120 Broadway (Equitable Building — 164m)
    { type:'Feature', properties:{ name:'120 Broadway', heightroof: 538 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01142,40.70875],[-74.01058,40.70842],[-74.01092,40.70785],[-74.01176,40.70818],[-74.01142,40.70875]]] } },
    // Expanded Offline Financial District Landmarks (Step 51 — 19 Additional Iconic FiDi Towers & Streets!)
    { type:'Feature', properties:{ name:'140 Broadway (Marine Midland)', heightroof: 688 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01065,40.70942],[-74.00992,40.70914],[-74.01022,40.70860],[-74.01095,40.70888],[-74.01065,40.70942]]] } },
    { type:'Feature', properties:{ name:'100 Wall Street', heightroof: 358 },
      geometry:{ type:'Polygon', coordinates:[[[-74.00742,40.70562],[-74.00682,40.70538],[-74.00708,40.70492],[-74.00768,40.70516],[-74.00742,40.70562]]] } },
    { type:'Feature', properties:{ name:'111 Wall Street', heightroof: 332 },
      geometry:{ type:'Polygon', coordinates:[[[-74.00668,40.70530],[-74.00605,40.70505],[-74.00632,40.70458],[-74.00695,40.70482],[-74.00668,40.70530]]] } },
    { type:'Feature', properties:{ name:'55 Water Street', heightroof: 687 },
      geometry:{ type:'Polygon', coordinates:[[[-74.00920,40.70372],[-74.00805,40.70328],[-74.00848,40.70248],[-74.00962,40.70292],[-74.00920,40.70372]]] } },
    { type:'Feature', properties:{ name:'32 Old Slip (One Financial Sq)', heightroof: 575 },
      geometry:{ type:'Polygon', coordinates:[[[-74.00865,40.70452],[-74.00788,40.70422],[-74.00818,40.70368],[-74.00895,40.70398],[-74.00865,40.70452]]] } },
    { type:'Feature', properties:{ name:'1 New York Plaza', heightroof: 640 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01175,40.70275],[-74.01082,40.70238],[-74.01118,40.70168],[-74.01212,40.70205],[-74.01175,40.70275]]] } },
    { type:'Feature', properties:{ name:'2 Broadway', heightroof: 404 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01295,40.70428],[-74.01215,40.70398],[-74.01245,40.70335],[-74.01325,40.70365],[-74.01295,40.70428]]] } },
    { type:'Feature', properties:{ name:'26 Broadway (Standard Oil)', heightroof: 520 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01318,40.70565],[-74.01245,40.70536],[-74.01275,40.70478],[-74.01348,40.70506],[-74.01318,40.70565]]] } },
    { type:'Feature', properties:{ name:'65 Broadway', heightroof: 295 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01282,40.70715],[-74.01222,40.70692],[-74.01245,40.70646],[-74.01305,40.70668],[-74.01282,40.70715]]] } },
    { type:'Feature', properties:{ name:'111 Broadway (Trinity Bldg)', heightroof: 308 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01218,40.70888],[-74.01158,40.70865],[-74.01182,40.70822],[-74.01242,40.70845],[-74.01218,40.70888]]] } },
    { type:'Feature', properties:{ name:'165 Broadway (One Liberty Plaza)', heightroof: 743 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01125,40.71010],[-74.01035,40.70975],[-74.01070,40.70910],[-74.01160,40.70945],[-74.01125,40.71010]]] } },
    { type:'Feature', properties:{ name:'180 Maiden Lane', heightroof: 554 },
      geometry:{ type:'Polygon', coordinates:[[[-74.00682,40.70692],[-74.00612,40.70665],[-74.00642,40.70608],[-74.00712,40.70635],[-74.00682,40.70692]]] } },
    { type:'Feature', properties:{ name:'100 William Street', heightroof: 318 },
      geometry:{ type:'Polygon', coordinates:[[[-74.00805,40.70858],[-74.00745,40.70835],[-74.00772,40.70785],[-74.00832,40.70808],[-74.00805,40.70858]]] } },
    { type:'Feature', properties:{ name:'85 Broad Street', heightroof: 405 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01145,40.70442],[-74.01068,40.70412],[-74.01098,40.70355],[-74.01175,40.70385],[-74.01145,40.70442]]] } },
    { type:'Feature', properties:{ name:'125 Broad Street', heightroof: 472 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01112,40.70348],[-74.01032,40.70316],[-74.01062,40.70258],[-74.01142,40.70290],[-74.01112,40.70348]]] } },
    { type:'Feature', properties:{ name:'25 Broad Street', heightroof: 278 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01162,40.70582],[-74.01095,40.70556],[-74.01122,40.70505],[-74.01188,40.70532],[-74.01162,40.70582]]] } },
    { type:'Feature', properties:{ name:'30 Broad Street', heightroof: 562 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01215,40.70572],[-74.01155,40.70548],[-74.01182,40.70498],[-74.01242,40.70522],[-74.01215,40.70572]]] } },
    { type:'Feature', properties:{ name:'45 Broadway', heightroof: 410 },
      geometry:{ type:'Polygon', coordinates:[[[-74.01305,40.70642],[-74.01245,40.70618],[-74.01272,40.70568],[-74.01332,40.70592],[-74.01305,40.70642]]] } },
    { type:'Feature', properties:{ name:'125 Maiden Lane', heightroof: 265 },
      geometry:{ type:'Polygon', coordinates:[[[-74.00745,40.70745],[-74.00682,40.70720],[-74.00710,40.70672],[-74.00772,40.70698],[-74.00745,40.70745]]] } },
    // Real Wall St, Broad St, Broadway, Nassau St, William St, Water St, Pine St, Liberty St, Exchange Pl & Beaver St Centerlines
    { type:'Feature', properties:{ highway:'primary', name:'Wall Street' },
      geometry:{ type:'LineString', coordinates:[[-74.0124,40.7075],[-74.0112,40.70705],[-74.0098,40.70652],[-74.0060,40.7050]] } },
    { type:'Feature', properties:{ highway:'primary', name:'Broadway' },
      geometry:{ type:'LineString', coordinates:[[-74.0134,40.7034],[-74.0124,40.7075],[-74.0112,40.7104]] } },
    { type:'Feature', properties:{ highway:'secondary', name:'Broad Street' },
      geometry:{ type:'LineString', coordinates:[[-74.0110,40.7070],[-74.0116,40.7058],[-74.0122,40.7028]] } },
    { type:'Feature', properties:{ highway:'secondary', name:'Nassau Street' },
      geometry:{ type:'LineString', coordinates:[[-74.0110,40.7070],[-74.0102,40.7084],[-74.0094,40.7100]] } },
    { type:'Feature', properties:{ highway:'secondary', name:'William Street' },
      geometry:{ type:'LineString', coordinates:[[-74.0096,40.7052],[-74.0086,40.7072],[-74.0075,40.7094]] } },
    { type:'Feature', properties:{ highway:'primary', name:'Water Street' },
      geometry:{ type:'LineString', coordinates:[[-74.0108,40.7024],[-74.0085,40.7042],[-74.0062,40.7068]] } },
    { type:'Feature', properties:{ highway:'residential', name:'Exchange Place' },
      geometry:{ type:'LineString', coordinates:[[-74.0123,40.7063],[-74.0108,40.7058],[-74.0086,40.7050]] } },
    { type:'Feature', properties:{ highway:'residential', name:'Pine Street' },
      geometry:{ type:'LineString', coordinates:[[-74.0112,40.7079],[-74.0095,40.7072],[-74.0068,40.7062]] } },
    { type:'Feature', properties:{ highway:'secondary', name:'Liberty Street' },
      geometry:{ type:'LineString', coordinates:[[-74.0120,40.7094],[-74.0096,40.7084],[-74.0072,40.7075]] } },
    { type:'Feature', properties:{ highway:'residential', name:'Beaver Street' },
      geometry:{ type:'LineString', coordinates:[[-74.0128,40.7048],[-74.0110,40.7046],[-74.0088,40.7040]] } }
  ]
};

// Unified Modal State & Exclusivity Helpers (prevents modal stacking & input leaks)
function clearHeldKeys() {
  if (typeof keys !== 'undefined') for (const k in keys) keys[k] = false;
  if (typeof dragging !== 'undefined') dragging = false;
  if (typeof hoverLookActive !== 'undefined') hoverLookActive = false;
  if (document.pointerLockElement) { try { document.exitPointerLock(); } catch (_) {} }
}
function isModalOpen() {
  return !!(
    (typeof mapOpen !== 'undefined' && mapOpen) ||
    (typeof roadmapModal !== 'undefined' && roadmapModal && roadmapModal.classList.contains('open')) ||
    (typeof hqModal !== 'undefined' && hqModal && hqModal.classList.contains('open')) ||
    (typeof briefcaseModal !== 'undefined' && briefcaseModal && briefcaseModal.classList.contains('open')) ||
    (typeof geoModal !== 'undefined' && geoModal && geoModal.classList.contains('open')) ||
    (typeof subwayModal !== 'undefined' && subwayModal && subwayModal.classList.contains('open')) ||
    (typeof engModal !== 'undefined' && engModal && engModal.classList.contains('open')) ||
    (typeof humanSimModal !== 'undefined' && humanSimModal && humanSimModal.classList.contains('open')) ||
    (typeof cargoModal !== 'undefined' && cargoModal && cargoModal.classList.contains('open')) ||
    (typeof qiiqModal !== 'undefined' && qiiqModal && qiiqModal.classList.contains('open')) ||
    (typeof safeModal !== 'undefined' && safeModal && safeModal.classList.contains('open')) ||
    (typeof pipelineModal !== 'undefined' && pipelineModal && pipelineModal.classList.contains('open')) ||
    (typeof CompanionSystem !== 'undefined' && CompanionSystem.mode === 'ipad') ||
    (typeof NewsBroadcastSystem !== 'undefined' && NewsBroadcastSystem.open) ||
    (typeof StoryDialogue !== 'undefined' && StoryDialogue.open)
  );
}
function closeAllModals(except) {
  if (except !== 'map' && typeof mapOpen !== 'undefined' && mapOpen) toggleMap(false);
  if (except !== 'roadmap' && typeof roadmapModal !== 'undefined' && roadmapModal && roadmapModal.classList.contains('open')) toggleRoadmap(false);
  if (except !== 'hq' && typeof hqModal !== 'undefined' && hqModal && hqModal.classList.contains('open')) toggleHQModal(false);
  if (except !== 'briefcase' && typeof briefcaseModal !== 'undefined' && briefcaseModal && briefcaseModal.classList.contains('open')) toggleBriefcaseModal(false);
  if (except !== 'geo' && typeof geoModal !== 'undefined' && geoModal && geoModal.classList.contains('open')) geoModal.classList.remove('open');
  if (except !== 'subway' && typeof subwayModal !== 'undefined' && subwayModal && subwayModal.classList.contains('open')) subwayModal.classList.remove('open');
  if (except !== 'eng' && typeof engModal !== 'undefined' && engModal && engModal.classList.contains('open')) engModal.classList.remove('open');
  if (except !== 'humansim' && typeof humanSimModal !== 'undefined' && humanSimModal && humanSimModal.classList.contains('open')) toggleHumanSimModal(false);
  if (except !== 'cargo' && typeof cargoModal !== 'undefined' && cargoModal && cargoModal.classList.contains('open')) toggleCargoModal(false);
  if (except !== 'qiiq' && typeof qiiqModal !== 'undefined' && qiiqModal && qiiqModal.classList.contains('open')) toggleQIIQModal(false);
  if (except !== 'safe' && typeof safeModal !== 'undefined' && safeModal && safeModal.classList.contains('open')) toggleSafeModal(false);
  if (except !== 'pipeline' && typeof pipelineModal !== 'undefined' && pipelineModal && pipelineModal.classList.contains('open')) togglePipelineModal(false);
  if (except !== 'companion' && typeof CompanionSystem !== 'undefined' && CompanionSystem.mode === 'ipad') CompanionSystem.setMode('minimized');
  if (except !== 'news' && typeof NewsBroadcastSystem !== 'undefined' && NewsBroadcastSystem.open) NewsBroadcastSystem.close();
  if (except !== 'story' && typeof StoryDialogue !== 'undefined' && StoryDialogue.open) StoryDialogue.close();
}
function toggleGeoModal(force) {
  const open = typeof force === 'boolean' ? force : !geoModal.classList.contains('open');
  if (open) { closeAllModals('geo'); clearHeldKeys(); }
  geoModal.classList.toggle('open', open);
}

// GeoJSON Modal & Drag-Drop Wiring
const geoModal = document.getElementById('geo-modal');
const geoFileInput = document.getElementById('geo-file');
const geoDropZone = document.getElementById('geo-dropzone');
const dropBanner = document.getElementById('drop-banner');

document.getElementById('btn-geojson').onclick = () => toggleGeoModal(true);
document.getElementById('geo-close').onclick = () => toggleGeoModal(false);
geoDropZone.onclick = () => geoFileInput.click();
document.getElementById('geo-load-sample').onclick = () => {
  if (geoState.loaded) {
    clearGeoJSON();
    const b = document.getElementById('geo-load-sample');
    if (b) b.textContent = '🗽 Load Offline FiDi GeoJSON (32 Landmarks + 10 Streets)';
  } else {
    importGeoJSON(REAL_WALL_ST_SAMPLE_GEOJSON, 'Expanded Offline Financial District (32 Landmarks)');
    const b = document.getElementById('geo-load-sample');
    if (b) b.textContent = '↺ Switch Back to Procedural Manhattan';
  }
  geoModal.classList.remove('open');
};
document.getElementById('geo-clear').onclick = () => {
  clearGeoJSON();
  const b = document.getElementById('geo-load-sample');
  if (b) b.textContent = '🗽 Load Offline FiDi GeoJSON (32 Landmarks + 10 Streets)';
  geoModal.classList.remove('open');
};
document.getElementById('geo-copy-overpass').onclick = () => {
  const ta = document.getElementById('geo-code'); ta.select();
  if (navigator.clipboard) navigator.clipboard.writeText(ta.value);
  showToast('Copied Overpass Turbo query! Paste at overpass-turbo.eu → Export GeoJSON.');
};

function readGeoFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const json = JSON.parse(reader.result);
      importGeoJSON(json, file.name);
      geoModal.classList.remove('open');
    } catch (err) {
      showToast('Invalid JSON/GeoJSON file: ' + err.message);
    }
  };
  reader.readAsText(file);
}
geoFileInput.onchange = e => { readGeoFile(e.target.files[0]); e.target.value = ''; };

let dragDepth = 0;
window.addEventListener('dragenter', e => { e.preventDefault(); dragDepth++; dropBanner.classList.add('show'); });
window.addEventListener('dragover', e => e.preventDefault());
window.addEventListener('dragleave', e => { dragDepth = Math.max(0, dragDepth - 1); if (dragDepth === 0) dropBanner.classList.remove('show'); });
window.addEventListener('drop', e => {
  e.preventDefault(); dragDepth = 0; dropBanner.classList.remove('show');
  if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) readGeoFile(e.dataTransfer.files[0]);
});


// =========================================================================
// 10. RUST G-KEY MAP + CYANOTYPE NYC BLUEPRINT + NYSE ARCHITECTURAL FLOOR PLAN
// =========================================================================
const mapOverlay = document.getElementById('map-overlay');
const mapCanvas = document.getElementById('map-canvas');
const mapCtx = mapCanvas.getContext('2d');
let mapStyle = 'blueprint'; // 'blueprint' | 'rust' | 'nyse'
let showSewerLayer = true;
let mapScale = 0.78, mapPanX = 10, mapPanZ = -20, mDrag = false, mDist = 0, mLX = 0, mLY = 0;

function setMapStyle(style) {
  mapStyle = style;
  document.getElementById('map-style-bp').classList.toggle('active', style === 'blueprint');
  document.getElementById('map-style-rust').classList.toggle('active', style === 'rust');
  document.getElementById('map-style-nyse').classList.toggle('active', style === 'nyse');
  drawRustMap();
}
document.getElementById('map-style-bp').onclick = () => setMapStyle('blueprint');
document.getElementById('map-style-rust').onclick = () => setMapStyle('rust');
document.getElementById('map-style-nyse').onclick = () => setMapStyle('nyse');
const sewerLayerBtn = document.getElementById('map-toggle-sewer');
if (sewerLayerBtn) {
  sewerLayerBtn.onclick = () => {
    showSewerLayer = !showSewerLayer;
    sewerLayerBtn.classList.toggle('active', showSewerLayer);
    sewerLayerBtn.textContent = showSewerLayer ? 'B2 Sewers: ON' : 'B2 Sewers: OFF';
    drawRustMap();
  };
}

function toggleMap(force) {
  const next = typeof force === 'boolean' ? force : !mapOpen;
  if (next) { closeAllModals('map'); clearHeldKeys(); }
  mapOpen = next;
  mapOverlay.classList.toggle('open', mapOpen);
  if (mapOpen) { resizeMap(); renderMapSidebar(); drawRustMap(); }
}
document.getElementById('close-map-btn').onclick = () => toggleMap(false);
function resizeMap() { const w = document.getElementById('map-wrap'); mapCanvas.width = w.clientWidth; mapCanvas.height = w.clientHeight; }
const w2m = (wx, wz) => [mapCanvas.width/2 + (wx - mapPanX)*mapScale, mapCanvas.height/2 + (wz - mapPanZ)*mapScale];
const m2w = (mx, my) => [(mx - mapCanvas.width/2)/mapScale + mapPanX, (my - mapCanvas.height/2)/mapScale + mapPanZ];

function renderMapSidebar() {
  const m = selectedMonument, dist = Math.round(Math.hypot(m.x - player.x, m.z - player.z));
  document.getElementById('selected-card').innerHTML = `
    <div style="font-size:10px;font-weight:800;color:${m.tierColor};letter-spacing:0.7px;">${m.tier} • GRID ${getGridCoord(m.x, m.z)}</div>
    <div style="font-size:14px;font-weight:800;color:#fff;">${m.name}</div>
    <div style="color:#ffd885;font-size:10.5px;font-weight:700;">${m.puzzleSummary}</div>
    <div style="color:#b8b2a6;line-height:1.45;">${m.desc}</div>
    <div style="color:#ded0b2;">Distance: <b>${dist}m</b> • Radiation: <b>${m.rad}</b></div>
    <div class="row" style="margin-top:4px;"><button id="m-go" class="btn active">Fast Travel</button><button id="m-pin" class="btn">Waypoint</button></div>
  `;
  document.getElementById('m-go').onclick = () => travelToMonument(m);
  document.getElementById('m-pin').onclick = () => { activeWaypoint = { x: m.x, z: m.z, name: m.short, color: m.tierColor }; drawRustMap(); showToast(`WAYPOINT: ${m.short}`); };
  const list = document.getElementById('monument-list'); list.innerHTML = '';
  MONUMENTS.forEach(item => {
    const d = Math.round(Math.hypot(item.x - player.x, item.z - player.z));
    const r = document.createElement('div'); r.className = 'mon-row' + (item.id === m.id ? ' active' : '');
    r.innerHTML = `<div><div style="font-size:12px;font-weight:700;">${item.name}</div><div style="font-size:10px;color:#9ea3a8;">${getGridCoord(item.x, item.z)} • ${item.tier}</div></div><div style="font-size:11px;font-weight:700;color:#dfd0b2;">${d}m</div>`;
    r.onclick = () => { selectedMonument = item; mapPanX = item.x; mapPanZ = item.z; if (mapStyle === 'nyse') setMapStyle('blueprint'); renderMapSidebar(); drawRustMap(); };
    list.appendChild(r);
  });
}

// Live 2D Architectural Cyanotype Blueprint of the NYSE Complex (18 Broad St + 11 Wall St)
function drawNYSEFloorBlueprint(ctx) {
  const W = mapCanvas.width, H = mapCanvas.height;
  ctx.fillStyle = '#072a47'; ctx.fillRect(0, 0, W, H);
  // Blueprint drafting grid
  ctx.strokeStyle = 'rgba(135, 205, 255, 0.12)'; ctx.lineWidth = 1;
  for (let gx = 0; gx < W; gx += 24) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
  for (let gy = 0; gy < H; gy += 24) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

  const sc = Math.min(W / 68, H / 56);
  const tx = wx => W / 2 + (wx + 2) * sc;
  const ty = wz => H / 2 + (wz + 2) * sc;
  const box = (x1, z1, x2, z2, fill, stroke, lw = 2) => {
    ctx.fillStyle = fill; ctx.fillRect(tx(x1), ty(z1), (x2 - x1) * sc, (z2 - z1) * sc);
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeRect(tx(x1), ty(z1), (x2 - x1) * sc, (z2 - z1) * sc); }
  };

  // Title block
  ctx.fillStyle = '#d9f0ff'; ctx.font = '800 15px monospace'; ctx.textAlign = 'left';
  ctx.fillText('ARCHITECTURAL FLOOR PLAN // NYSE MONUMENT (18 BROAD ST + 11 WALL ST)', 18, 28);
  ctx.fillStyle = '#8cc8ee'; ctx.font = '600 11px monospace';
  ctx.fillText('REF DIMENSIONS: MAIN HALL 109\'×140\'×72\'H (1903 POST)  |  11 WALL ANNEX "THE GARAGE" 50-80\'×106\'×43\'H (1922)', 18, 46);

  // B1 Subway Tunnel footprints (dashed cyan underneath)
  ctx.save(); ctx.setLineDash([6, 4]);
  box(-38, -4.2, -27.5, 4.2, 'rgba(56,217,255,0.08)', '#38d9ff', 1.5);
  box(-14.2, -32, -5.8, -18, 'rgba(56,217,255,0.08)', '#38d9ff', 1.5);
  ctx.restore();

  // 18 Broad St Main Trading Floor + Portico
  box(-27.5, -23.5, 4.0, 11.2, 'rgba(205,236,255,0.09)', '#e6f5ff', 2.4);
  box(-27.0, 11.2, 4.0, 17.6, 'rgba(205,236,255,0.05)', '#9cd3f5', 1.6);
  // 6 Corinthian Columns
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(tx(-20.5 + i * 3.8), ty(15.6), 0.85 * sc, 0, Math.PI * 2);
    ctx.fillStyle = '#e6f5ff'; ctx.fill();
  }
  // 4 Octagonal Trading Posts
  [[-19,-4],[-5,-4],[-19,4.5],[-5,4.5]].forEach(([px, pz]) => {
    ctx.beginPath(); ctx.arc(tx(px), ty(pz), 2.7 * sc, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(76,217,100,0.16)'; ctx.fill();
    ctx.strokeStyle = '#a8e6ff'; ctx.lineWidth = 1.6; ctx.stroke();
  });

  // 2F Mezzanine & Green Card Security Office
  box(-27.0, -23.0, 3.5, -14.5, 'rgba(255,210,105,0.10)', '#ffd269', 1.4);
  box(-27.0, -23.0, -18.0, -14.5, MonumentSystem.greenOpen ? 'rgba(76,217,100,0.22)' : 'rgba(76,217,100,0.12)', '#4cd964', 2);

  // 11 Wall St Security Lobby + Blue Card Gold Vault + B1 Subway Stairwell
  box(4.0, -11.0, 23.5, 13.6, 'rgba(205,236,255,0.09)', '#e6f5ff', 2.4);
  box(4.0, -23.5, 23.5, -11.0, MonumentSystem.blueOpen ? 'rgba(74,168,255,0.26)' : 'rgba(74,168,255,0.12)', '#4aa8ff', 2.2);
  box(17.6, -8.0, 22.0, 6.0, 'rgba(56,217,255,0.18)', '#38d9ff', 1.6); // Subway stairs
  box(-1.2, -6.5, 3.2, 5.5, 'rgba(255,210,105,0.16)', '#ffd269', 1.5); // 2F stairs

  // Room Labels & Dimension Callouts
  ctx.fillStyle = '#ffffff'; ctx.font = '700 11px monospace'; ctx.textAlign = 'center';
  ctx.fillText('18 BROAD ST • MAIN TRADING FLOOR (1F)', tx(-12), ty(0.5));
  ctx.fillText('6 CORINTHIAN COLUMNS (BROAD ST PORTICO)', tx(-11.5), ty(19.6));
  ctx.fillStyle = '#4cd964'; ctx.fillText('2F GREEN OFFICE', tx(-22.5), ty(-18.5));
  ctx.fillStyle = '#ffd269'; ctx.fillText('2F BELL MEZZANINE', tx(-8), ty(-18.5));
  ctx.fillStyle = '#4aa8ff'; ctx.fillText('1F BLUE CARD GOLD VAULT', tx(13.8), ty(-17.0));
  ctx.fillStyle = '#e6f5ff'; ctx.fillText('11 WALL LOBBY', tx(11.0), ty(2.0));
  ctx.fillText('ELEVATOR → 16F', tx(7.0), ty(10.8));
  ctx.fillStyle = '#38d9ff'; ctx.fillText('B1 STAIRS', tx(19.8), ty(-1.0));
  ctx.fillText('← TUNNEL TO TRINITY', tx(-33), ty(0.3));
  ctx.fillText('↑ TUNNEL TO FULTON', tx(-10), ty(-27.5));

  // Live Player Marker inside Blueprint
  const px = tx(player.x), py = ty(player.z);
  ctx.save(); ctx.translate(px, py); ctx.rotate(-player.yaw);
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(6, 7); ctx.lineTo(0, 3); ctx.lineTo(-6, 7); ctx.closePath();
  ctx.fillStyle = '#fff55c'; ctx.fill(); ctx.strokeStyle = '#072a47'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
}

function drawRustMap() {
  if (!mapOpen) return;
  const ctx = mapCtx;
  if (mapStyle === 'nyse') { drawNYSEFloorBlueprint(ctx); return; }

  const isBP = mapStyle === 'blueprint';
  ctx.fillStyle = isBP ? '#082f4e' : '#172934';
  ctx.fillRect(0, 0, mapCanvas.width, mapCanvas.height);

  // Subtle Blueprint drafting grid over water
  if (isBP) {
    ctx.strokeStyle = 'rgba(130, 200, 245, 0.12)'; ctx.lineWidth = 1;
    for (let i = -500; i <= 500; i += 25) {
      const [xt,yt] = w2m(i,-400), [xb,yb] = w2m(i,400);
      ctx.beginPath(); ctx.moveTo(xt,yt); ctx.lineTo(xb,yb); ctx.stroke();
      const [xl,yl] = w2m(-500,i), [xr,yr] = w2m(500,i);
      ctx.beginPath(); ctx.moveTo(xl,yl); ctx.lineTo(xr,yr); ctx.stroke();
    }
  }

  // Draw Borough Landmasses (Manhattan + Brooklyn + Jersey City)
  const drawPoly = (poly, fill, stroke, halo) => {
    ctx.save(); ctx.beginPath();
    poly.forEach((p, i) => { const [x,y] = w2m(p[0],p[1]); if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); });
    ctx.closePath();
    if (halo) { ctx.lineWidth = 22 * mapScale; ctx.strokeStyle = halo; ctx.stroke(); }
    ctx.fillStyle = fill; ctx.fill();
    ctx.lineWidth = isBP ? 1.8 : 2; ctx.strokeStyle = stroke; ctx.stroke(); ctx.restore();
  };
  drawPoly(BROOKLYN_POLY, isBP ? '#0e426b' : '#737065', isBP ? '#a8ddff' : '#4a473e', null);
  drawPoly(JERSEY_POLY,   isBP ? '#0e426b' : '#737065', isBP ? '#a8ddff' : '#4a473e', null);
  drawPoly(MANHATTAN_POLY, isBP ? '#114d7a' : '#9e9785', isBP ? '#e6f6ff' : '#5c5749', isBP ? 'rgba(110,195,250,0.16)' : 'rgba(42,82,98,0.45)');

  // Finger Piers along Hudson & East Rivers (just like the uploaded blueprint!)
  WATERFRONT_PIERS.forEach(p => {
    const [px, py] = w2m(p.x, p.z);
    ctx.save(); ctx.translate(px, py); ctx.rotate(-(p.rotY || 0));
    ctx.fillStyle = isBP ? '#1b6499' : '#6c6658';
    ctx.strokeStyle = isBP ? '#c7ebff' : '#3d3a33'; ctx.lineWidth = 1;
    ctx.fillRect(-p.w*mapScale/2, -p.d*mapScale/2, p.w*mapScale, p.d*mapScale);
    ctx.strokeRect(-p.w*mapScale/2, -p.d*mapScale/2, p.w*mapScale, p.d*mapScale);
    ctx.restore();
  });

  // Building Footprints in Cyanotype Blueprint Mode (Procedural OR Imported GeoJSON!)
  if (isBP) {
    ctx.fillStyle = 'rgba(215, 242, 255, 0.22)';
    ctx.strokeStyle = 'rgba(225, 246, 255, 0.58)'; ctx.lineWidth = 0.9;
    if (!geoState.loaded || !geoState.replaceProc) {
      buildingFootprints.forEach(b => {
        const [bx, by] = w2m(b.x, b.z);
        ctx.fillRect(bx - b.w*mapScale/2, by - b.d*mapScale/2, b.w*mapScale, b.d*mapScale);
        ctx.strokeRect(bx - b.w*mapScale/2, by - b.d*mapScale/2, b.w*mapScale, b.d*mapScale);
      });
    }
    if (geoState.loaded) {
      ctx.fillStyle = 'rgba(130, 235, 255, 0.28)';
      ctx.strokeStyle = '#d6f7ff'; ctx.lineWidth = 1.1;
      geoState.polys.forEach(ring => {
        ctx.beginPath();
        ring.forEach((pt, idx) => { const [px, py] = w2m(pt[0], pt[1]); if (idx===0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
        ctx.closePath(); ctx.fill(); ctx.stroke();
      });
      ctx.strokeStyle = 'rgba(255, 248, 210, 0.72)'; ctx.lineWidth = 1.4;
      geoState.roads.forEach(line => {
        ctx.beginPath();
        line.forEach((pt, idx) => { const [px, py] = w2m(pt[0], pt[1]); if (idx===0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
        ctx.stroke();
      });
    }
  }

  // Roads + Official NYC Planning Mapped Street Widths in Feet (Step 51!)
  ROADS.forEach(r => {
    const [x1,y1] = w2m(r.x1,r.z1), [x2,y2] = w2m(r.x2,r.z2);
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2);
    ctx.strokeStyle = isBP ? 'rgba(235,248,255,0.78)' : '#47433c';
    ctx.lineWidth = Math.max(2, r.width * mapScale * (isBP ? 0.45 : 0.7));
    ctx.lineCap = 'round'; ctx.stroke();
    if (isBP && mapScale >= 0.62) {
      const mx = (x1 + x2) * 0.5, my = (y1 + y2) * 0.5;
      const ft = Math.round(r.width * 3.28084 / 5) * 5;
      let ang = Math.atan2(y2 - y1, x2 - x1);
      if (ang > Math.PI * 0.5) ang -= Math.PI;
      if (ang < -Math.PI * 0.5) ang += Math.PI;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(ang);
      ctx.font = '700 8.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#072a47';
      ctx.fillText(`${r.name.toUpperCase()}  ${ft}'`, 0, -4);
      ctx.fillStyle = 'rgba(220, 244, 255, 0.88)';
      ctx.fillText(`${r.name.toUpperCase()}  ${ft}'`, 0, -5);
      ctx.restore();
    }
  });

  // Official NYC Dept. of City Planning Parkland Diagonal Hatching (Battery Park, Zuccotti Park & Trinity Churchyard) + Tax Block Numbers!
  if (isBP) {
    const drawParkHatch = (drawPath, minX, minY, maxX, maxY, label, lx, ly) => {
      ctx.save();
      drawPath();
      ctx.fillStyle = 'rgba(74, 222, 128, 0.12)';
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.40)';
      ctx.lineWidth = 1.0;
      const step = 7;
      for (let d = minX - (maxY - minY); d < maxX + (maxY - minY); d += step) {
        ctx.beginPath(); ctx.moveTo(d, minY); ctx.lineTo(d + (maxY - minY), maxY); ctx.stroke();
      }
      ctx.restore();
      ctx.setLineDash([4, 3]); ctx.strokeStyle = 'rgba(134, 239, 172, 0.72)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
      ctx.font = '800 8.5px monospace'; ctx.textAlign = 'center';
      ctx.fillStyle = '#bbf7d0';
      ctx.fillText(label, lx, ly);
      ctx.restore();
    };
    // 1. Battery Park circular green
    const [bpx, bpy] = w2m(-40, 246), bpr = 64 * mapScale;
    drawParkHatch(() => { ctx.beginPath(); ctx.arc(bpx, bpy, bpr, 0, Math.PI * 2); }, bpx - bpr, bpy - bpr, bpx + bpr, bpy + bpr, 'BATTERY PARK (PARKLAND)', bpx, bpy + 3);
    // 2. Zuccotti Park
    const [zx0, zy0] = w2m(-130, -84), [zx1, zy1] = w2m(-101, -60);
    drawParkHatch(() => { ctx.beginPath(); ctx.rect(zx0, zy0, zx1 - zx0, zy1 - zy0); }, zx0, zy0, zx1, zy1, 'ZUCCOTTI PK', (zx0 + zx1) * 0.5, (zy0 + zy1) * 0.5 + 3);
    // 3. Trinity Churchyard
    const [tx0, ty0] = w2m(-131, 4), [tx1, ty1] = w2m(-94, 36);
    drawParkHatch(() => { ctx.beginPath(); ctx.rect(tx0, ty0, tx1 - tx0, ty1 - ty0); }, tx0, ty0, tx1, ty1, 'TRINITY YARD', (tx0 + tx1) * 0.5, (ty0 + ty1) * 0.5 + 3);

    // Authentic Lower Manhattan Tax Block Numbers drafted inside city blocks
    if (mapScale >= 0.55) {
      const NYC_TAX_BLOCKS = [
        [-42, -5, 'BLK 23'], [-10, -6, 'BLK 23A'], [46, -4, 'BLK 26'], [94, -4, 'BLK 27'],
        [-42, 54, 'BLK 24'], [40, 54, 'BLK 25'], [94, 54, 'BLK 28'], [164, 54, 'BLK 32'],
        [-42, 90, 'BLK 22'], [40, 90, 'BLK 21'], [94, 90, 'BLK 29'], [164, 90, 'BLK 33'],
        [-42, 142, 'BLK 11'], [40, 142, 'BLK 10'], [94, 142, 'BLK 12'],
        [-42, -62, 'BLK 44'], [18, -62, 'BLK 46'], [94, -62, 'BLK 42'], [164, -62, 'BLK 39'],
        [-20, -150, 'BLK 64'], [94, -120, 'BLK 67'], [164, -172, 'BLK 73'],
        [-112, -150, 'BLK 63'], [-172, -140, 'BLK 58'], [18, -230, 'BLK 94'], [94, -230, 'BLK 96'],
        [490, -195, 'BK BLK 36']
      ];
      ctx.font = '700 8.5px monospace'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(185, 232, 255, 0.72)';
      for (const [bx, bz, lbl] of NYC_TAX_BLOCKS) {
        const [sx, sy] = w2m(bx, bz);
        ctx.fillText(lbl, sx, sy);
      }
    }
  }

  // East River Bridges (Brooklyn Bridge + Manhattan Bridge)
  BRIDGES.forEach(b => {
    const [x1,y1] = w2m(b.x1,b.z1), [x2,y2] = w2m(b.x2,b.z2);
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2);
    ctx.strokeStyle = isBP ? '#ffffff' : '#c9b898';
    ctx.lineWidth = Math.max(3, b.w * mapScale * 0.45); ctx.stroke();
    ctx.fillStyle = isBP ? '#d9f3ff' : '#eee5d5'; ctx.font = '700 9px monospace'; ctx.textAlign = 'center';
    const lblOffY = b.name === 'BROOKLYN BRIDGE' ? 18 : -10;
    ctx.fillText(b.name, (x1+x2)/2, (y1+y2)/2 + lblOffY);
  });

  // Walkable B1 Subway Tunnels (Dashed Cyan)
  SUBWAY_LINKS.forEach(link => {
    const [x1,y1] = w2m(link.from[0], link.from[1]), [x2,y2] = w2m(link.to[0], link.to[1]);
    ctx.save(); ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2);
    ctx.setLineDash([6, 5]); ctx.strokeStyle = '#38d9ff'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  });

  // Walkable B2 Brick-Arched Sewer Network & Cross-District Manhole / Grate Markers (Dashed Amber!)
  if (showSewerLayer) {
    SEWER_LINKS.forEach(link => {
      const [x1,y1] = w2m(link.from[0], link.from[1]), [x2,y2] = w2m(link.to[0], link.to[1]);
      ctx.save(); ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2);
      ctx.strokeStyle = 'rgba(20, 12, 4, 0.55)'; ctx.lineWidth = 5.2; ctx.stroke();
      ctx.setLineDash([7, 4]); ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.8; ctx.stroke(); ctx.restore();
    });
    SEWER_ACCESS.forEach(acc => {
      const [ax, ay] = w2m(acc.above.x, acc.above.z);
      ctx.save();
      ctx.beginPath(); ctx.arc(ax, ay, 4.8, 0, Math.PI * 2);
      ctx.fillStyle = '#1c1408'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#fbbf24'; ctx.stroke();
      ctx.beginPath(); ctx.arc(ax, ay, 2.0, 0, Math.PI * 2);
      ctx.fillStyle = acc.cat === 'port' ? '#4ade80' : acc.cat === 'cellar' ? '#f87171' : acc.cat === 'subway' ? '#38bdf8' : '#fbbf24';
      ctx.fill();
      if (mapScale >= 0.72) {
        ctx.font = '800 8.5px monospace'; ctx.textAlign = 'center';
        ctx.fillStyle = '#090b0e'; ctx.fillText(acc.short, ax + 1, ay + 13);
        ctx.fillStyle = '#fde68a'; ctx.fillText(acc.short, ax, ay + 12);
      }
      ctx.restore();
    });
  }

  // A1-H8 Rust Grid
  ctx.strokeStyle = isBP ? 'rgba(190, 232, 255, 0.28)' : 'rgba(18,22,26,0.34)'; ctx.lineWidth = 1;
  for (let i=0;i<=8;i++) {
    const g = -WORLD_HALF + i * GRID_SIZE;
    const [xt,yt] = w2m(g,-WORLD_HALF), [xb,yb] = w2m(g,WORLD_HALF);
    ctx.beginPath(); ctx.moveTo(xt,yt); ctx.lineTo(xb,yb); ctx.stroke();
    const [xl,yl] = w2m(-WORLD_HALF,g), [xr,yr] = w2m(WORLD_HALF,g);
    ctx.beginPath(); ctx.moveTo(xl,yl); ctx.lineTo(xr,yr); ctx.stroke();
  }
  ctx.font = `700 ${Math.max(9,11*mapScale)}px monospace`;
  ctx.fillStyle = isBP ? 'rgba(190,232,255,0.65)' : 'rgba(25,28,30,0.58)'; ctx.textAlign = 'left';
  for (let c=0;c<8;c++) for (let r=0;r<8;r++) { const [cx,cy]=w2m(-WORLD_HALF+c*GRID_SIZE+5,-WORLD_HALF+r*GRID_SIZE+14); ctx.fillText(String.fromCharCode(65+c)+(r+1),cx,cy); }

  // Water & Borough Labels
  ctx.font = '700 11px monospace'; ctx.fillStyle = isBP ? 'rgba(170,224,255,0.45)' : 'rgba(170,210,230,0.35)'; ctx.textAlign = 'center';
  ctx.fillText('HUDSON RIVER', ...w2m(-335, 30));
  ctx.fillText('EAST RIVER', ...w2m(315, 50));
  ctx.fillText('BROOKLYN', ...w2m(440, 120));
  ctx.fillText('JERSEY CITY', ...w2m(-445, 30));

  // Monuments
  MONUMENTS.forEach(m => {
    const [mx,my] = w2m(m.x,m.z);
    ctx.beginPath(); ctx.arc(mx,my,m.radius*mapScale,0,Math.PI*2);
    ctx.fillStyle = m.tierColor+'26'; ctx.fill();
    ctx.setLineDash([5,4]); ctx.strokeStyle = m.tierColor; ctx.lineWidth = m.id===selectedMonument.id?2.6:1.4; ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(mx,my,5.5,0,Math.PI*2); ctx.fillStyle = m.tierColor; ctx.fill();
    ctx.font = '800 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#071a2b'; ctx.fillText(m.short,mx+1,my-10); ctx.fillStyle = '#ffffff'; ctx.fillText(m.short,mx,my-11);
  });

  // Live Drivable RHIB Speedboat & Minicopters on 2D Blueprint Map!
  if (typeof DRIVABLE_CARS !== 'undefined') {
    for (const v of DRIVABLE_CARS) {
      if (v.category !== 'water' && v.category !== 'air') continue;
      const [vx, vy] = w2m(v.x, v.z);
      const isAir = v.category === 'air';
      ctx.save();
      ctx.beginPath(); ctx.arc(vx, vy, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = isAir ? 'rgba(250,204,21,0.28)' : 'rgba(56,189,248,0.32)'; ctx.fill();
      ctx.strokeStyle = isAir ? '#facc15' : '#38bdf8'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.font = '900 9px monospace'; ctx.textAlign = 'center';
      const tag = isAir ? '🚁 MINI' : '🚤 RHIB';
      ctx.fillStyle = '#071a2b'; ctx.fillText(tag, vx + 1, vy - 9);
      ctx.fillStyle = isAir ? '#fef08a' : '#7dd3fc'; ctx.fillText(tag, vx, vy - 10);
      ctx.restore();
    }
  }
  // Safe-House Respawn Sleeping Bags (🛏️) & Authorized Syndicate Team Members (green dots) on 2D Map!
  if (typeof SafehouseSystem !== 'undefined') {
    const allBags = [...SafehouseSystem.bags.filter(b => b.owned)];
    if (SafehouseSystem.customBag) allBags.push(SafehouseSystem.customBag);
    for (const b of allBags) {
      const [bx, by] = w2m(b.x, b.z);
      ctx.save();
      ctx.beginPath(); ctx.arc(bx, by, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,242,254,0.28)'; ctx.fill();
      ctx.strokeStyle = '#00f2fe'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.font = '800 8.5px monospace'; ctx.textAlign = 'center';
      ctx.fillStyle = '#e0f2fe'; ctx.fillText('🛏️ BAG', bx, by + 13);
      ctx.restore();
    }
    for (const a of SafehouseSystem.allies) {
      if (!a.auth) continue;
      const [ax, ay] = w2m(a.x, a.z);
      ctx.save();
      ctx.beginPath(); ctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#22c55e'; ctx.fill();
      ctx.strokeStyle = '#dcfce7'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.font = '800 8.5px monospace'; ctx.textAlign = 'center';
      ctx.fillStyle = '#86efac'; ctx.fillText(`● ${a.name.split(' ')[0].toUpperCase()}`, ax, ay - 7);
      ctx.restore();
    }
  }

  // Live Rust Dynamic World Events on 2D Blueprint Map (Cargo Ship, Airdrops, Patrol Heli, Satellite Crash!)
  if (typeof WorldEventSystem !== 'undefined') {
    const cg = WorldEventSystem.cargo;
    if (cg && cg.active) {
      const [cx, cy] = w2m(cg.x, cg.z);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-(cg.yaw || 0));
      ctx.fillStyle = '#0ea5e9'; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.6;
      ctx.fillRect(-7 * mapScale, -24 * mapScale, 14 * mapScale, 48 * mapScale);
      ctx.strokeRect(-7 * mapScale, -24 * mapScale, 14 * mapScale, 48 * mapScale);
      ctx.restore();
      ctx.font = '900 10px monospace'; ctx.textAlign = 'center';
      ctx.fillStyle = '#071a2b'; ctx.fillText(`🚢 CARGO SHIP R${cg.round}/3`, cx + 1, cy - 16);
      ctx.fillStyle = '#38bdf8'; ctx.fillText(`🚢 CARGO SHIP R${cg.round}/3`, cx, cy - 17);
    }
    for (const ad of (WorldEventSystem.airdrops || [])) {
      if (ad.looted) continue;
      const [ax, ay] = w2m(ad.x, ad.z);
      ctx.save();
      ctx.beginPath(); ctx.arc(ax, ay, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(192,132,252,0.32)'; ctx.fill();
      ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = '900 9.5px monospace'; ctx.textAlign = 'center';
      ctx.fillStyle = '#090b0e'; ctx.fillText(ad.landed ? '🪂 AIRDROP' : '🪂 DROPPING', ax + 1, ay - 10);
      ctx.fillStyle = '#e9d5ff'; ctx.fillText(ad.landed ? '🪂 AIRDROP' : '🪂 DROPPING', ax, ay - 11);
      ctx.restore();
    }
    const hl = WorldEventSystem.heli;
    if (hl && hl.active) {
      const [hx, hy] = w2m(hl.x, hl.z);
      ctx.save();
      ctx.beginPath(); ctx.arc(hx, hy, 12, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,77,90,0.22)'; ctx.fill();
      ctx.setLineDash([4, 3]); ctx.strokeStyle = '#ff4d5a'; ctx.lineWidth = 2; ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '900 9.5px monospace'; ctx.textAlign = 'center';
      ctx.fillStyle = '#090b0e'; ctx.fillText('🚁 PATROL HELI', hx + 1, hy - 14);
      ctx.fillStyle = '#ff6b78'; ctx.fillText('🚁 PATROL HELI', hx, hy - 15);
      ctx.restore();
    }
    const sat = WorldEventSystem.satellite;
    if (sat && sat.active && !sat.looted) {
      const [sx, sy] = w2m(sat.x, sat.z);
      ctx.save();
      ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245,158,11,0.30)'; ctx.fill();
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = '900 9.5px monospace'; ctx.textAlign = 'center';
      ctx.fillStyle = '#090b0e'; ctx.fillText('🛰️ SAT CRASH', sx + 1, sy - 11);
      ctx.fillStyle = '#fde68a'; ctx.fillText('🛰️ SAT CRASH', sx, sy - 12);
      ctx.restore();
    }
  }

  const [px,py] = w2m(player.x,player.z);
  ctx.save(); ctx.translate(px,py); ctx.rotate(-player.yaw);
  ctx.beginPath(); ctx.moveTo(0,-10); ctx.lineTo(6,7); ctx.lineTo(0,3); ctx.lineTo(-6,7); ctx.closePath();
  ctx.fillStyle = '#fff55c'; ctx.fill(); ctx.strokeStyle = '#111'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore();

  // Official NYC Planning Drafting Overlays: Compass North Arrow, Dynamic Scale Bar & Topographical Title Block!
  if (isBP) {
    const CW = mapCanvas.width, CH = mapCanvas.height;
    // 1. Top-Right Architectural North Arrow
    const nx = CW - 44, ny = 48;
    ctx.save();
    ctx.beginPath(); ctx.arc(nx, ny, 24, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(7, 42, 71, 0.88)'; ctx.fill();
    ctx.strokeStyle = '#a8ddff'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(nx, ny - 18); ctx.lineTo(nx + 7, ny + 12); ctx.lineTo(nx, ny + 5); ctx.closePath();
    ctx.fillStyle = '#e6f6ff'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(nx, ny - 18); ctx.lineTo(nx - 7, ny + 12); ctx.lineTo(nx, ny + 5); ctx.closePath();
    ctx.strokeStyle = '#e6f6ff'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.font = '900 11px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047';
    ctx.fillText('N', nx, ny - 28);
    ctx.restore();

    // 2. Bottom-Right NYC Dept. of City Planning Topographical Title Block + Live Scale Bar
    const tbW = 316, tbH = 82, tbX = CW - tbW - 14, tbY = CH - tbH - 14;
    ctx.save();
    ctx.fillStyle = 'rgba(6, 34, 58, 0.92)';
    ctx.fillRect(tbX, tbY, tbW, tbH);
    ctx.strokeStyle = '#bfe6ff'; ctx.lineWidth = 1.6;
    ctx.strokeRect(tbX, tbY, tbW, tbH);
    ctx.strokeStyle = 'rgba(191,230,255,0.45)'; ctx.lineWidth = 1;
    ctx.strokeRect(tbX + 3, tbY + 3, tbW - 6, tbH - 6);
    ctx.textAlign = 'left';
    ctx.font = '900 10px monospace'; ctx.fillStyle = '#e6f6ff';
    ctx.fillText('CITY OF NEW YORK • DEPT. OF CITY PLANNING', tbX + 10, tbY + 18);
    ctx.font = '700 9px monospace'; ctx.fillStyle = '#9bd5fa';
    ctx.fillText('BOROUGH OF MANHATTAN • SEC. 1 (FINANCIAL DIST.)', tbX + 10, tbY + 31);
    ctx.fillText(`SHEET 12B • REV. 2026 • ${geoState.loaded ? 'GEOJSON ACTIVE' : 'TAX MAP & STREET PLAN'}`, tbX + 10, tbY + 43);

    // Alternating Graphic Scale Bar (120m ≈ 400 ft, scaled live to mapScale!)
    const barM = 120;
    const barPx = Math.max(60, Math.min(240, barM * mapScale));
    const sx0 = tbX + 10, sy0 = tbY + 56, segs = 4, segW = barPx / segs;
    for (let i = 0; i < segs; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#e6f6ff' : '#0b3c63';
      ctx.fillRect(sx0 + i * segW, sy0, segW, 6);
      ctx.strokeStyle = '#bfe6ff'; ctx.lineWidth = 0.9;
      ctx.strokeRect(sx0 + i * segW, sy0, segW, 6);
    }
    ctx.font = '700 8px monospace'; ctx.fillStyle = '#d8f1ff';
    ctx.fillText('0', sx0, sy0 + 16);
    ctx.fillText("200'", sx0 + barPx * 0.5 - 10, sy0 + 16);
    ctx.fillText("400' FT (120m)", sx0 + barPx - 36, sy0 + 16);
    ctx.restore();
  }
}

mapCanvas.addEventListener('mousedown', e => { if (e.button===0) { mDrag=true; mDist=0; mLX=e.clientX; mLY=e.clientY; } });
window.addEventListener('mousemove', e => { if (!mapOpen||!mDrag) return; const dx=e.clientX-mLX,dy=e.clientY-mLY; mLX=e.clientX; mLY=e.clientY; mDist+=Math.hypot(dx,dy); mapPanX-=dx/mapScale; mapPanZ-=dy/mapScale; drawRustMap(); });
window.addEventListener('mouseup', e => {
  if (!mapOpen||!mDrag) return; mDrag=false;
  if (mDist < 6) {
    const rect = mapCanvas.getBoundingClientRect(), [wx,wz] = m2w(e.clientX-rect.left, e.clientY-rect.top);
    for (const m of MONUMENTS) if (Math.hypot(wx-m.x, wz-m.z) <= Math.max(m.radius, 22/mapScale)) { selectedMonument=m; renderMapSidebar(); drawRustMap(); break; }
  }
});
mapCanvas.addEventListener('wheel', e => { e.preventDefault(); mapScale = Math.max(0.45, Math.min(2.6, mapScale*(e.deltaY<0?1.12:0.89))); drawRustMap(); }, { passive: false });
mapCanvas.addEventListener('contextmenu', e => { e.preventDefault(); const rect=mapCanvas.getBoundingClientRect(), [wx,wz]=m2w(e.clientX-rect.left,e.clientY-rect.top); activeWaypoint={x:wx,z:wz,name:`PIN ${getGridCoord(wx,wz)}`,color:'#ffc83d'}; drawRustMap(); });

