# GEMINI.md — AI Modding & Development Guide for Wall Street 3D

Welcome! This file gives Gemini (and any AI coding assistant) the exact architecture, WebGL1 guardrails, file routing, and verification steps needed to safely tweak existing features or build brand-new concepts, landmarks, vehicles, mechanics, or learning tracks inside **Wall Street 3D** (`quantinvests-wall-street-3d`).

---

## 1. Project Snapshot & Core Philosophy
- **Stack:** Vanilla HTML5, CSS3, and raw **WebGL1** (8 classic global `<script>` files, zero bundler, zero `npm install`, zero external CDNs).
- **Offline First:** Must run cleanly both via double-clicking `index.html` (`file://`) and via a local static server (`python -m http.server 8123` or `npx serve -l 8123 .` → `http://127.0.0.1:8123/`).
- **100% Fictional Simulation Data:** Every stock ticker, market catalyst, AUM figure, AI verdict, and pipeline signal is offline mock game telemetry. Never add API keys, credentials, external API calls, or live brokerage integrations.
- **Deeper Reference Docs:** Before big architectural edits, also check:
  - `CONTRIBUTING.md` — Detailed modding recipes & PR standards
  - `docs/BEGINNER_CUSTOMIZATION_GUIDE.md` — Exact tuning knobs & symbol locations
  - `docs/ADD_CURRICULUM_SUBJECT.md` — Schema & 15 zero-code `WORLD_TRIGGERS` for adding learning tracks
  - `docs/AI_COMPANION_IPAD.md` — AI Companion iPad OS internals
  - `docs/PERSONAL_AI_HARDWARE_BLUEPRINT.md` — 26-item 5-tier GPU compute, rack & facility electrical chain specs
  - `docs/DEFAULT_3D_MODELS_INVENTORY.md` — Canonical inventory of the 3 official default 3D models (`DEFAULT_3D_MODELS`: `partnersDesk`, `pottedPlant`, `subwayCar`)
  - `PROJECT_STATUS.md` & `TODO.md` — Current completed milestones (`Steps 1–120`, `?v=150`, locked `60 FPS` across Walk, `Int Cutaway` & `Exterior` Orbit) & next resume queue (`Steps 121+`)
  - `docs/PROGRESSION_BLUEPRINT_WALKTHROUGH.md` — Sequential 8-Phase / 20-Step progression walkthrough & achievements

---

## 2. Exact Script Load Order (`index.html`)

All 8 scripts share global scope in this exact order — keep helper definitions in earlier files than callers:

| Order | File | Responsibility & Key Symbols |
| :---: | :--- | :--- |
| 1 | `js/graphics.js` | WebGL1 context, `VS_SRC` / `FS_SRC` (Narkowicz ACES Filmic tone mapping, world-space micro-grain/grime, multi-floor `floorCrease` contact AO incl. `inNYPD`/`inFDNY`/`inDumbo`/`inFul`, `uWeatherWet` Rain neon puddles/Snow mist, `uAlpha * tex.a`) / `SKY_FS_SRC` & Rust Gerstner `oceanProg` shaders, `PRESETS` lighting, `buildTextures()` (`TEX`, incl. `1024×1024` `skyscraper`/`towerWin`, `1024×512` `linuxFsWall`, `1024×256` `fultonBoard`, `512×512` `mtaMap`/`qiGlass`/`porticoGlass`/`parkGrass`, `512×256` `serverFront`/`qiiqWall`/`keyboard`/`heliAvionics`, `256×512` `pcFront`, `256×256` `steamPuff`, `512×128` `apt40Sign`/`cafeSign`), `PERF_STATS`, `bindDraw()` buf/attrib/tex state cache & zero-GC `drawDynamic()` scratch buffer, geometry batchers (`addBox`, `addCylinder`, `addLimbSegment`, `addEllipsoid`, `addLoftedSculpt`, `addBeveledPath2D`, `addPottedPlant`, `addExecutivePartnersDesk`, `addBlueprintSubwayCar`, `DEFAULT_3D_MODELS`, `addLeafyTree` w/ seasonal `tintCol`), vehicle models (`drawSculptedVehicle`, `drawSculptedRHIB`, `drawSculptedMinicopter`), `SoundFX` Web Audio, `showToast()`, `formatHotkeys()` / `setHotkeyText()` |
| 2 | `js/world.js` | Lower Manhattan orthogonal 16-road grid (`ROADS`) w/ zero-overlap matte intersection boxes, crosswalks, Billionaires' Row sidewalks & citywide live NYC DOT traffic signals + curbside streetlamps, Chambers St, Battery Loop & continuous two-bridge Brooklyn DUMBO loop, **Central Park Overhaul** (Belvedere Castle on Vista Rock w/ walkable grand stairs, mature emerald/autumn-gold canopy, Park Loop Drive, Great Lawn diamond, Sheep Meadow picnic blankets, Bethesda Terrace 5-Bay Arcade, Gapstow Bridge, Bow Bridge & red-roofed Loeb Boathouse), `HERO_EXCLUSIONS`, `SIDEWALK_CUTOUTS`, `MONUMENTS`, `SPOTS`, `SEWER_ACCESS`, enterable landmarks (**40 Broad St Pre-War Portal & Luxury Apt 4B Loft w/ Partner's Desk & Liquid-Cooled Quant PC**, NYSE 1F/2F/Lobby/Vault, **Sculpted Café Bellini Bistro Patio, Espresso Bar & Syndicate Safe/B2 Hatch**, **4-Story QuantHQ** w/ decluttered 1F SE Promenade & 3.5m East Cold Aisle, 2F Glass Catwalk, 3F Linux Floor & **4F Tier-4 QIIQ Glass Cold-Aisle Datacenter**, Fed Vault, Fulton Oculus, NYPD, **FDNY Ten House w/ Bay 2 Pumper & SCBA Bank**, **ConEd Brick Hall w/ Steel-Truss Skylight Roof**, B1 Subway, 622m B2 Sewers, **Smooth-Lofted Charging Bull**, **Deep-Water Staten Island Ferry & 30m Seaward Slip**), `buildRustHeroCompounds()`, 32-landmark Offline FiDi GeoJSON Importer, Official NYC Planning `G`-key 2D Blueprint Map, `isModalOpen()` / `closeAllModals()` |
| 3 | `js/movement.js` | `RUST_MOVE` physics (walk/sprint/crouch/air-control/free-look/coyote-time/smooth stairs), `unstuckPlayer()` (`[Backspace]`), `HEAD_GLANCE`, `player` & `orbit` state, `getFloorHeight()`, `collidesAt()`, `computeCamera()`, `DRIVABLE_CAR_SPAWNS` & `DriveSystem` (Land cars, Harbor RHIB Speedboat, 3 Minicopters, Rowboat & Low-Grade Fuel `[R]`) |
| 4 | `js/curriculum.js` | Plug-and-play `CurriculumRegistry`, `registerCurriculumSubject()`, 15 `WORLD_TRIGGERS`, **6 built-in tracks** (Finance / Coding / Personal AI Hardware / Linux Systems & Quant DevOps / Constance Brown Fibonacci Analysis Ch. 1–6 / **26-Item GPU Compute & Facility Electrical Chain**), modular JSON import/export |
| 5 | `js/story.js` | Sequential 20-step / 8-Phase `STORY_MISSIONS` & `MissionSystem`, `PortfolioLedger` (`9. Portfolio & Ledger 📒`, 4/4 invariants), `MonumentSystem`, `NPCSystem` (Mobsters + Hazmats + HQ Analysts & 3F Engineers), `StoryDialogue` & synchronous `VOICE_CAST`/`VoiceActors`, `SafeLockSystem`, `BriefcaseSystem` (`[Tab]`/`[I]`), `CargoCrateSystem` (Rust Cargo Crates, `Cargo.toml` & `crates.io`), `QIIQSystem` (`[Q]` Mining, 4F Arcade, 3-Wave Flash Store, Rig Forge, static-cached 4U `serverFront` blades & Ledger), `SurvivalSystem` & `GEAR_PRESETS`, `HumanSimSystem` (`[O]`), `WorldEventSystem`, `PowerGridSystem`, `FishingSystem`, `SafehouseSystem`, `QuantHQSystem` (incl. `HW_3D_HITBOXES`, `HW_4F_BENCH_HITBOXES` & `FACILITY_CHAIN_NODES`), `TradeDeskSystem` (Risk Cap Guards, SL/TP Brackets, `15s` LONG Dividend Ticks & `CATALYST_EDUCATION`), `SubwayPicker`, `EngFloorSystem` (3F Linux/Cargo Bash Terminal & 12 Tasks), `MarketEventSystem`, `SaveSystem`, `getInteractable()` / `doInteract()` |
| 6 | `js/pipeline.js` | Interactive `3D Brain Space` (Default), `2D Studio Flow`, `Safety Net HUD`, Shock Sandbox, War Room & Time-Travel DVR (`PIPELINE_NODES`, `SHOCK_PRESETS`, `TOUR_STOPS`) |
| 7 | `js/companion.js` | AI Companion iPad OS (`[C]`), 7-layer 60 FPS `AgentFace`, `COMPANION_PALETTES`, `COMPANION_PERSONAS`, `MIND_NODES_TEMPLATE`, Voice HUD (w/ 4-channel Volume Mixer), `openPopoutWindow()` (2nd-monitor HUD), `openPrintableDebrief()` & live `TEX.ipadScreen` |
| 8 | `js/main.js` | Keyboard/mouse input (incl. `[1]`–`[6]` Quick-Equip Tactical Belt & `[Backspace]` Unstuck), `frame()` render loop, `drawRustHumanoid()` / `drawHumanoidLOD()`, `drawFPSViewmodel()` (incl. sculpted **`🍌⚡ Nano EMP`** pulse rifle), `drawVehicleInterior()` (incl. Nano Banana open-frame Minicopter cockpit w/ `TEX.heliAvionics`), `TRAFFIC_LANES`, world-event/vehicle/HUD rendering, compass & room banner |
| — | `index.html` & `styles.css` | HUD panels, modals, `#interior-jumps` fast-travel buttons, tactical frosted-glass themes |

---

## 3. Eight Non-Negotiable Engine Rules

1. **Zero External Dependencies / No ES Modules:** Do NOT introduce `import`/`export` syntax, bundlers, npm packages, or external CDN `<script>`/`<link>` tags. Everything must run offline directly from `index.html`.
2. **Power-of-Two Textures Only (`js/graphics.js`):** Every procedural `<canvas>` texture added in `buildTextures()` MUST have power-of-two dimensions (`128`, `256`, `512`, `1024`) for WebGL1 mipmap compatibility.
3. **Never Attach Non-Textures to `TEX`:** `mkGroup()` iterates over `Object.keys(TEX)` to create GPU mesh buckets. Store offscreen canvases (e.g., dynamic screens/tickers) as module-level variables, **never** as properties on `TEX`.
4. **Cutaway Layering (`baseWorld` vs `exteriorShell`):**
   - Put floors, lower walls, doors, stairs, and interior furniture in **`baseWorld`** (always rendered).
   - Put roofs, upper facade stories, and hanging ceiling lights in **`exteriorShell`** so **`Int Cutaway`** cleanly hides roofs to expose interiors.
   - Dynamic/animated objects (vehicles, NPCs, world events, HQ builds, fishing rod) render into per-frame/dynamic groups (`dynG`, `hqGroup`, etc.).
5. **Zero-Overlap Building Placement & Walkable Collision (`js/world.js`):**
   - For any new building or structure, add its bounding footprint to **`HERO_EXCLUSIONS`** inside `buildManhattanWorld()` so procedural skyscrapers never spawn inside it.
   - Add walkable surfaces to **`floorZones`** (`{ minX, maxX, minZ, maxZ, y0, y1, axis }`) and solid walls with `{ collide: true }` — always leave open doorway gaps (`>= 2.6m` wide) so players can walk inside!
6. **Coordinate System & WebGL Color Floats:**
   - **`X`**: West (`-`) → East (`+`) *(Café Bellini `~ -34`, NYSE `~ -2`, QuantInvests HQ `~ +40`, FDNY `~ +71`, ConEd Substation `~ +78`)*
   - **`Y`**: B2 Sewer (`-10.0m`) → B1 Subway (`-5.8m`) → Street (`0.0m`) → Sidewalk (`0.24m`) → Apt 4B (`+14.0m`) → 16F Roof (`+62.5m`)
   - **`Z`**: North (`-`, Fulton/Liberty) → South (`+`, Wall St `~ 35`, Exchange Pl `~ 68`, Battery Park Harbor `~ 260–310`)
   - **Colors:** WebGL geometry helpers take `[R, G, B]` floats from **`0.0` to `1.0`** (divide RGB `0–255` by `255`).
7. **Modal Exclusivity & Save Compatibility:**
   - Register any new modal in **`isModalOpen()`** and **`closeAllModals(except)`** (`js/world.js`) so modals never stack and `ESC` + FPS pointer-lock behave cleanly.
   - When adding persistent player fields to **`SaveSystem`** (`js/story.js`), always provide safe fallback defaults when loading older `localStorage` saves (`SAVE_KEY = 'quantinvests_wallst_save_v1'`).
8. **Anti-Cartoon Visual Craftsmanship & Grounded Props Standard:**
   - **Never ship bare cubes or floating slabs:** Tables/beds/sofas/workbenches need legs or plinths touching exact floor elevation; canopies/shelves need angled tie-rods (`addLimbSegment`) or brackets; doors need frames, mullions, kickplates, pull handles & transoms; plants use multi-cluster `addEllipsoid` foliage in tapered urns; datacenter 42U racks need 19" U-rails, perforated rear doors, ToR switches, overhead cable ladders & CDU cooling manifolds (see `CONTRIBUTING.md` Recipe F).
   - **Ground every floor & prop:** Place thin dark contact shadow pads (`h = 0.014m`) under major furniture/racks/safes, add baseboards to solid interior walls, and wire new story heights into `floorCrease` inside `FS_SRC` (`js/graphics.js`).
   - **Restrained micro-LEDs & clean 3D badges:** Keep status LEDs tiny (`0.02–0.05m`) rather than wide neon blocks; when calling `projTag(...)` in `js/main.js`, remember it prepends `[E]` before `verb` (pass `'TO ENTER'` / `'TO FORGE'`, never `'ENTER [E]'`).

---

## 4. Quick Routing Map (Where to Edit for Common Requests)

| What the User Wants to Tweak or Add | Exact Files & Symbols to Touch |
| :--- | :--- |
| **New enterable building, shop, penthouse, or monument** | `js/world.js` (new `build...()` called in `buildManhattanWorld()`, add to `HERO_EXCLUSIONS`, `MONUMENTS`, `SPOTS`), `index.html` (`#interior-jumps` button), optional warm light mask in `FS_SRC` (`js/graphics.js`), room label in `js/main.js` |
| **New procedural sign, wall, or floor texture** | `js/graphics.js` → `buildTextures()` (`out.myTex = makeTex(c, clampToEdge)`) |
| **New sky/weather theme, fog, water, or sound effect** | `js/graphics.js` → `PRESETS`, `SKY_FS_SRC`, `FS_SRC`, `SoundFX`; HUD toggle button in `index.html` + listener in `js/main.js` |
| **New drivable car, boat, aircraft, or cockpit** | `js/graphics.js` (`drawSculptedVehicle` / custom builder), `js/movement.js` (`DRIVABLE_CAR_SPAWNS` & `DriveSystem`), `js/main.js` (`drawVehicleInterior` & draw loop) |
| **Walk/sprint speed, jump, crouch, camera, or head-glance** | `js/movement.js` → `RUST_MOVE`, `HEAD_GLANCE`, `computeCamera()` |
| **New NPC, voiced dialogue, or story mission** | `js/story.js` → `NPCSystem`, `VOICE_CAST`, `StoryDialogue`, `STORY_MISSIONS`, `getInteractable()` / `doInteract()`; custom rendering in `js/main.js` (`drawRustHumanoid`) |
| **Survival vitals, 3D Bio-Sim (`[O]`), gear/armor outfits, fishing, or safe-house bags** | `js/story.js` → `SurvivalSystem`, `GEAR_PRESETS`, `HumanSimSystem` (`HUMAN_ANATOMY_GROUPS` / `HUMAN_BEHAVIORS`), `FishingSystem` (`FISH_SPECIES`), `SafehouseSystem` |
| **Dynamic world events (Airdrop, Cargo Ship, Heli, Satellite)** | `js/story.js` → `WorldEventSystem`; 3D event visuals in `js/main.js` |
| **HQ upgrades, Personal AI Hardware, Interior Designer, or Electricity** | `js/story.js` → `HQ_BUILDS`, `AI_HW_PARTS`, `DESIGN_THEMES` / `DESIGN_CATALOG`, `PowerGridSystem`, `QuantHQSystem.rebuild3D()` |
| **New learning subject / interactive curriculum track** | `js/curriculum.js` → `registerCurriculumSubject({ id, name, icon, tagline, ranks, tasks })` (see `docs/ADD_CURRICULUM_SUBJECT.md`) |
| **AI Companion iPad personas, hints, or constellation nodes** | `js/companion.js` → `COMPANION_PALETTES`, `COMPANION_PERSONAS`, `MIND_NODES_TEMPLATE`, `buildSmartAnalysis()` |
| **HUD colors, layout, hotbar, or modal styling** | `styles.css` & `index.html` |

---

## 5. Geometry Helper Cheat Sheet (`js/graphics.js`)

```javascript
// Axis-aligned box (supports optional collide, uvTile, uvStretch, emissive, rotY)
addBox(baseWorld, 'cafeBrick', cx, cy, cz, w, h, d, [1, 1, 1], { collide: true, uvTile: 4 });

// Vertical cylinder (columns, poles, wheels, trees)
addCylinder(baseWorld, 'solid', cx, cy, cz, rTop, rBot, height, 12, [0.82, 0.66, 0.28], 0);

// Tapered 3D segment between two arbitrary points [x,y,z] -> [x,y,z] (limbs, struts, rails, pipes)
addLimbSegment(dynG, 'solid', [x0, y0, z0], [x1, y1, z1], r0, r1, 8, [0.2, 0.8, 0.7], 0);

// Smooth ellipsoid (heads, globes, domes, rounded props)
addEllipsoid(baseWorld, 'solid', cx, cy, cz, rx, ry, rz, rotY, [0.1, 0.9, 0.5], 0.95);

// Smooth-normal continuous 3D lofted sculpture mesh (organic bronze statues, coiled horns, tails & anatomy)
addLoftedSculpt(baseWorld, 'solid', rings, true, true);
```

---

## 6. Mandatory Verification Before Reporting Done

1. **Syntax-check all 8 JavaScript modules** (must exit `0` with zero errors):
   - **Windows PowerShell:**
     ```powershell
     foreach ($f in @('js/graphics.js','js/world.js','js/movement.js','js/curriculum.js','js/story.js','js/pipeline.js','js/companion.js','js/main.js')) { node -c $f; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }; Write-Output 'ALL_JS_OK'
     ```
   - **macOS / Linux / Git Bash:**
     ```bash
     for f in js/graphics.js js/world.js js/movement.js js/curriculum.js js/story.js js/pipeline.js js/companion.js js/main.js; do node -c "$f" || exit 1; done && echo "ALL_JS_OK"
     ```
2. **Check WebGL, Road Clearance & UX sanity:**
   - Confirm no new texture has non-power-of-two dimensions and no non-texture property was added to `TEX`.
   - Whenever adding or moving buildings, ramps, props, or spawns, verify zero overlap across **`HERO_EXCLUSIONS`**, **`SIDEWALK_CUTOUTS`**, **`ROADS`**, **`TRAFFIC_LANES`**, and **`DRIVABLE_CAR_SPAWNS`** (and check that sloped-ramp under-colliders clear a car's `1.85m` front bumper).
   - Confirm any new modal closes cleanly on `ESC`, `#toast` stays above modals (`z-index: 120`), and bump `?v=` query strings in `index.html` after editing scripts/styles.
3. **Give clear user test instructions:** Always list the exact files changed and tell the user to hard-refresh (`Ctrl+Shift+R` / `Cmd+Shift+R`) and which hotkey or Jump List spot tests the new feature.
