# NYSE & Lower Manhattan 3D Architecture Specification

**Status:** Open-Source Zero-CDN Native WebGL1 Standalone 3D Game (`index.html` + `js/*.js`)  
**Primary Modules:** `js/graphics.js`, `js/world.js`, `js/movement.js`, `js/story.js`, `js/main.js`

---

## 1. Architectural Reference & Real-World Dimensions

Rather than downloading heavy external meshes (`3.8M` triangles view-only Sketchfab reference `ec4d13cb606b4e6095e5df000c336f5c` by `nuralam018`), the 3D landmark is procedurally modeled at game-ready LOD (`~12–15k` tris) matching both the **Sketchfab exterior proportions** and **historic NYSE architectural blueprints**:

| Wing / Space | Real-World Blueprint Reference | Mockup World Bounds (`X, Y, Z`) | Key Architectural Elements |
| :--- | :--- | :--- | :--- |
| **18 Broad St Exchange Hall (1903, George B. Post)** | `109 ft × 140 ft` (`33.2m × 42.7m`), `72 ft` (`22m`) ceiling, `50 ft` windows + skylight | `X: -27.5..+4.0`, `Z: -23.5..+17.6`, Roof `25m`, Pediment Peak `31.2m` | 6 walkable Corinthian columns (`3.8m` spacing), recessed 5-bay vertical glass curtain, sculpted triangular pediment (*Integrity Protecting the Works of Man*), verdigris green copper pitched roof + skylight, rear-left clerestory mechanical box |
| **11 Wall St Tower & "The Garage" Annex (1922, Trowbridge & Livingston)** | `50–80 ft × 106 ft`, `43 ft` hall ceiling; 20-story stepped Beaux-Arts corner tower | `X: +4.0..+23.5`, `Z: -23.5..+13.6`, Height `86.5m` (Crown) | 6-story podium flush with Exchange Hall, monumental corner portal, paired Beaux-Arts windows on cream Georgia marble, 16F setback terracotta roof terrace (`Y = 62.5m`), 2nd setback, verdigris copper hipped crown |
| **Main Trading Floor (`1F`)** | Column-free marble & terrazzo floor | `X: -27.5..+4.0`, `Z: -23.5..+11.2`, `Y = +1.2m` | Checkered marble/terrazzo floor, 4 octagonal trading posts with glowing green/red market display rings, open Broad St portico entry (`X: -16.5..-5.5`) and east interior archway (`Z: -4..+6`) |
| **Opening Bell Mezzanine & Green Office (`2F`)** | Elevated north gallery overlooking floor | `X: -27.0..+3.5`, `Z: -23.0..-14.2`, `Y = +7.2m` | Grand marble east staircase (`Z: +5.5 → -6.5`), brass balcony rail, interactive golden **Opening Bell** podium (`X = -11.5, Z = -15.4`), partitioned **Green Keycard Security Office** (`X: -27..-18`) |
| **11 Wall St Lobby & Gold Vault (`1F`)** | Ground security foyer + restricted vault | Lobby `Z: -11..+13.6`, Vault `Z: -23.5..-11.0`, `Y = +1.2m` | Security desk with Green Keycard, powered Service Elevator (`X = 6.2, Z = 10.8`), Blue Keycard sliding steel Vault Door (`X: 11.5..15.5, Z = -11.0`), bullion stacks, glowing server racks, 3 Elite Military Crates |
| **Wall St Subway Station & Tunnels (`B1`)** | Underground Broad/Wall MTA subway | Platform `X: -28..+24`, `Z: -18..+6`, `Y = -5.8m` | Lobby descent stairs (`X: 17.6..22.0, Z: +6 → -8`), white/green MTA wall tiles, steel I-beams, parked stainless railcar, **Electric Fuse Breaker Box**, **B1 Recycler**, Fast-Travel Kiosk, plus **2 physical walkable tunnels** |

---

## 2. Rust Monument System (`MonumentSystem`)

Implemented as a resettable, data-driven state machine inside `js/story.js` (`Reset` respawns all pickups, crates, timers, and locks doors):

### Progression Chain (5 Tracked Stages)
1. **Stage 1 — Restore NYSE Grid Power (`B1 Subway`)**
   - Pick up an **Electric Fuse** (`E`) on the B1 workbench (`X = -16, Z = -14.5`) or at Tier 1 **Charging Bull Plaza**, **Battery Harbor**, or **Fulton Hub**.
   - Insert into the **B1 Breaker Box** (`X = -6, Z = -17.3`) → powers card readers & service elevator for **`120s`** (live HUD countdown).
2. **Stage 2 — 2F Green Keycard Security Office**
   - Pick up the **Green Keycard** on the **11 Wall St Lobby Desk** (`X = 13.8, Z = 4.5`) or at **Charging Bull Plaza**.
   - Climb to `2F Mezzanine`, swipe the powered **Green Reader** (`X = -17.4, Z = -16.4`) → door slides open to 2 Military Crates + **Blue Keycard**.
3. **Stage 3 — 1F Blue Keycard Gold Vault**
   - Return to `1F Lobby`, swipe the powered **Blue Reader** (`X = 10.6, Z = -10.3`) → steel Vault Blast Door slides open to bullion, server racks, 3 Elite Military Crates + **Red Keycard**.
4. **Stage 4 — Powered Service Elevator → 16F Roof Hackable Chinook Crate**
   - Ride the powered **11 Wall St Service Elevator** (`X = 6.2, Z = 9.8`) up to the **16F Roof Terrace** (`Y = 62.5m`, stone parapet rails).
   - Swipe the **Red Keycard** (`E`) on the **Locked Chinook Crate** (`X = 14.0, Z = 8.5`) → starts **`15s` live hack countdown** (flashing amber → green) → claim `+250 Scrap` + `4 Tech Trash`.
5. **Stage 5 — Cross-District Monument Links**
   - **Federal Reserve Red Vault (`Tier 3`)**: Swipe Red Keycard at south hatch (`X = 94, Z = -104`) → `+300 Scrap` + `5 Tech Trash`.
   - **Recyclers (`E`)**: Located at **B1 NYSE Subway** (`X = -23.5, Z = -13.5`) and **Trinity Church Safe Zone** (`X = -96, Z = 24`) converting `Tech Trash` → `+40 Scrap` each.
   - **Physical Underground Subway Tunnels (`B1`)**:
     - **West Line (`X: -28 → -93, Z: -4..+4`)** with exit stairs rising into **Trinity Church Safe Zone** courtyard (`X: -92..-86, Z: +4 → +18`).
     - **North Line (`Z: -18 → -153, X: -14..-6`)** with exit stairs rising into **Fulton Transit Hub Plaza** (`Z: -152 → -166`).

### District Monuments (`9` Total)
| # | Monument | Grid | Tier | Radiation / Role |
| :- | :--- | :-: | :-: | :--- |
| 1 | **NYSE (18 Broad & 11 Wall)** | `D4/E4` | Tier 3 | Rad 2 • Flagship enterable exterior/interior/roof/subway monument |
| 2 | **Federal Reserve Vault** | `E3` | Tier 3 | Rad 3 • Red Keycard exterior bullion hatch |
| 3 | **One WTC Spire** | `C3` | Tier 3 | Rad 3 • NW monolith + red aviation beacon |
| 4 | **Fulton Transit Hub** | `D3` | Tier 2 | Rad 1 • Linked via B1 North Subway Tunnel + spare Fuse |
| 5 | **Brooklyn Bridge Crossing** | `G3` | Tier 2 | Rad 1 • East River twin-tower suspension bridge choke point |
| 6 | **Trinity Church Outpost** | `C5` | Safe Zone | Healing + Outdoor Recycler + B1 West Subway exit |
| 7 | **Zuccotti Bandit Camp** | `C4` | Safe Zone | Healing campfire + trader camp |
| 8 | **Charging Bull Plaza** | `D6` | Tier 1 | Starter Fuse + Green Keycard spawn |
| 9 | **Battery Park Harbor** | `D7` | Tier 1 | Southern waterfront pier + shipping containers + starter Fuse |

---

## 3. Cyanotype Blueprint Map & Real-World GeoJSON 3D Importer

### Map Views (`G` / `M` Key)
- **`NYC Blueprint`**: Deep Prussian cyanotype style matching the user's Lower Manhattan reference blueprint—white drafting grid, Hudson & East River finger piers, Brooklyn & Manhattan Bridges, Jersey City & Brooklyn shorelines, dashed cyan B1 subway tunnels, and live extruded building footprints.
- **`Rust Map`**: Classic parchment survival map with `A1`–`H8` grid and dashed radiation/safe rings.
- **`NYSE Plan`**: Live 2D architectural floor-plan blueprint (`18 Broad St` + `11 Wall St`) showing real dimensions, columns, 4 trading posts, staircases, puzzle door unlock states, subway portals, and live rotating player marker.

### GeoJSON 3D Importer (`+ Import GeoJSON` / Window Drag-and-Drop)
- **GPS Projection Origin**: Anchored at real **NYSE (`40.706877° N, -74.011265° W`)** → World `(0, -6)` (`111,132 m/deg` lat, `84,388 m/deg` lon), with automatic re-centering if a dataset is > `6.5 km` away.
- **Supported Formats**: `FeatureCollection`, `Feature`, `Polygon`, `MultiPolygon` (buildings), `LineString`, `MultiLineString` (streets).
- **Height Parsing**: Auto-detects NYC Open Data (`heightroof` in feet → meters), OSM (`height` in meters/feet, `building:levels × 3.8m`), or manual `Feet`/`Meters` override.
- **Mesh & Collision Pipeline**: 2D ear-clipping roof triangulation (`triangulateRing2D`) for concave/L-shaped NYC footprints, textured facades (`towerWin`/`skyscraper`), dynamic GPU buffer swap (`gl.deleteBuffer` cleanup), AABB walk colliders, optional **NYSE Monument Cutout** (`X: -32..+28, Z: -28..+22`), and live rendering onto the **`NYC Blueprint`** map.
- **Built-In 1-Click Sample**: Verified 13 real Wall St landmark footprints (`23 Wall St`, `Federal Hall`, `14 Wall St`, `40 Wall St`, `1 Wall St`, `15 Broad St`, `20 Broad St`, `20 Exchange Pl`, `48/60 Wall St`, `70 Pine St`, `28 Liberty St`, `120 Broadway`) + 5 street centerlines (`0` overlaps with NYSE cutout).
- **External Data Sources**: NYC Open Data `BUILDING` Footprints (`MN CD 01`), OpenStreetMap Overpass Turbo (1-click query copy in modal), NYPL Digital Collections Sanborn/Robinson Fire Insurance Maps, Library of Congress Geography & Map Division.

---

## 4. Detailed Status & Upcoming TODOs (Mockup Track)

### Completed (2026-12-15)
- [x] Inspected Sketchfab NYSE reference (`ec4d13c`) and built game-ready LOD exterior matching exact 2-wing massing (`18 Broad St` + `11 Wall St`).
- [x] Built enterable multi-level interior (`1F` Trading Floor + 4 posts, `1F` 11 Wall Security Lobby + Vault, `2F` Opening Bell Mezzanine + Green Office, `16F` Roof Terrace, `B1` Wall St Subway Station) with `Int Cutaway` dollhouse mode and multi-level stair/ramp physics.
- [x] Implemented full data-driven `MonumentSystem` (Fuses, `120s` B1 Power Breaker, Green → Blue → Red keycard progression, powered elevator, `15s` 16F Chinook hackable crate, Fed Reserve Red Vault, 2 Recyclers, `Reset Run`).
- [x] Built physical walkable underground `B1` Subway Tunnels connecting NYSE → Trinity Church (West) and NYSE → Fulton Hub (North).
- [x] Added Hudson & East River finger piers, Brooklyn & Manhattan Bridges, Jersey City & Brooklyn shorelines, `NYC Blueprint` cyanotype map mode, and live `NYSE Plan` 2D floor blueprint.
- [x] Built real-world **NYC Open Data / OSM GeoJSON 3D Importer** with ear-clipping polygon extrusion, drag-and-drop, built-in 13-building Wall St sample, and Overpass Turbo query exporter.
- [x] Added **10-Stage Lesson-Linked Task & User Evolution Roadmap (`Roadmap [T]`)** inside `js/story.js` (detailed in `USER_EVOLUTION_ROADMAP.md`), pairing 10 financial literacy topics & 6 career ranks (`Street Intern` → `Quant Partner`) with live auto-tracked 3D monument objectives, interactive quiz checks, 1-click zone jumps, SCRAP/Net Worth rewards, and `localStorage` persistence.
- [x] Built enterable **QuantInvests.com Brick-and-Mortar HQ (`QI HQ [B]`)** at Wall & Broad (`X: 27..53, Z: 43..67`, Safe Zone) with procedural billboard/monitor/glass textures, scavengable **Tensor GPU Chips** & **Optical Fiber Relays**, 6 physical 3D interior office/computer/server/AI-Core builds, 4 **Mergers & Acquisitions** deals evolving the HQ from a 2F brick loft to a 24F **Futuristic QuantInvests Spire** with re-branded rival landmarks, and a fictional mock **Autonomous AI Investing Engine** feed.
- [x] **Exterior & District Detail Pass**: Added **Federal Hall National Memorial (26 Wall St)** (8-column Greek Revival portico + George Washington bronze statue on steps), **walkable Brooklyn Bridge** approach ramp (`X: 118 → 168`, `Y = 0 → 16m`) & elevated East River deck (`X: 168 → 315`) with Tier 2 checkpoint loot, Wall/Broad St streetlamps, 11 Wall St rooftop HVAC units, and NYSE Trading Floor coffered ceiling beams + skylight glow.
- [x] **Enterable Federal Reserve Vault, Fulton Transit Hub & Café Bellini**: Hollowed out **Federal Reserve Bank (`X = 94, Z = -120`)** behind an animated sliding Red-Keycard armored vault door, hollowed out **Fulton Transit Hub (`X = -20, Z = -182`)** into an enterable Glass Oculus Concourse, and added **Café Bellini (SW Broad & Wall)** with Mobster NPCs & interactive story dialogue.
- [x] **Monument NPCs, Safe-Zone Turret, EMP Combat (`F`) & Medkit (`H`)**: Added 3 patrolling **Hazmat Scientists** (NYSE `1F`, `16F` Roof, Fed Reserve Plaza), friendly rotating **Trinity Church Safe-Zone Auto-Turret**, **`EMP Pulse [F]`** disruptor, and **`Heal [H]`** Medkit.

### Next Priorities — Community Modding & Future Architecture
- [ ] **Interior Design Part 4**: Deep Federal Reserve Vault biometric laser grid & Fulton Oculus concourse kiosks.
- [ ] **Act I–IV Historical Era Quests**: Expand Café Bellini & Lower Manhattan storylines with community-contributed NPCs and buildings.
- [ ] *(Optional)* Export the NYSE complex + `MonumentSystem` + `QuantHQSystem` blueprint dimensions to Unity C# / Godot if moving to a native game engine.
