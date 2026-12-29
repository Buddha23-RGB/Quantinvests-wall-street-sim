# Contributing & Modding Guide — Wall Street 3D

Welcome! This project is intentionally built with **zero external CDNs, zero bundlers, and zero `npm install` steps** so anyone — from a first-time coder to an experienced graphics programmer — can fork the repo, open `index.html`, tweak a few lines, refresh the browser, and immediately see their 3D creations live on Wall Street.

If you want quick parameter tweaks (colors, walk speed, ticker text, jump spots), also check **[docs/BEGINNER_CUSTOMIZATION_GUIDE.md](docs/BEGINNER_CUSTOMIZATION_GUIDE.md)**, **[docs/ADD_CURRICULUM_SUBJECT.md](docs/ADD_CURRICULUM_SUBJECT.md)** (learn or teach ANY topic!), and **[docs/AI_COMPANION_IPAD.md](docs/AI_COMPANION_IPAD.md)**.

---

## 1. 30-Second Local Dev Setup

1. **Fork & Clone** this repository:
   ```bash
   git clone https://github.com/Buddha23-RGB/Quantinvests-wall-street-sim.git
   cd Quantinvests-wall-street-sim
   ```
2. **Run Locally** (pick either option):
   - **Option A (Zero tools):** Double-click `index.html` to open directly in Chrome, Edge, or Firefox.
   - **Option B (Recommended local server):**
     ```bash
     # Python 3
     python -m http.server 8123
     # OR Node.js
     npx serve -l 8123 .
     ```
     Then visit `http://127.0.0.1:8123/` and press `Ctrl+Shift+R` (`Cmd+Shift+R` on Mac) after edits.
3. **Syntax-Check All 8 JS Modules Before Committing:**
   ```bash
   # macOS / Linux / Git Bash
   for f in js/graphics.js js/world.js js/movement.js js/curriculum.js js/story.js js/pipeline.js js/companion.js js/main.js; do node -c "$f" || exit 1; done && echo "ALL_JS_OK"
   ```
   ```powershell
   # Windows PowerShell
   foreach ($f in @('js/graphics.js','js/world.js','js/movement.js','js/curriculum.js','js/story.js','js/pipeline.js','js/companion.js','js/main.js')) { node -c $f; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }; Write-Output 'ALL_JS_OK'
   ```

---

## 2. How The Engine Works (Under The Hood)

### Exact Script Load Order (`index.html`)
The game uses classic ordered `<script>` tags sharing global scope so `file://` works offline with zero CORS issues:

1. **`js/graphics.js`** — WebGL1 context, `VS_SRC` / `FS_SRC` (w/ `uWeatherWet` Rain neon puddles & Snow mist), `SKY_FS_SRC` sky dome, Rust 3D Gerstner `oceanProg`, procedural `<canvas>` textures (`TEX`, incl. `cargoCrate`, `pierDeck`, `cubicleFabric` & `agentDeskCode`), zero-GC `drawDynamic()` scratch buffer & `bindDraw()` state cache, geometry batchers (`addBox`, `addCylinder`, `addLimbSegment`, `addEllipsoid`), sculpted vehicles (`drawSculptedVehicle`, `drawSculptedRHIB`, `drawSculptedMinicopter`), `showToast`, and procedural Web Audio `SoundFX` (compressor bus, 4-channel `mixer`, 4-tier `ipadAlert`, ambient + rain soundscape).
2. **`js/world.js`** — Lower Manhattan 16-road orthogonal street grid (`ROADS`), `HERO_EXCLUSIONS`, `SIDEWALK_CUTOUTS`, `MONUMENTS`, `SPOTS`, `SEWER_ACCESS`, `TRAFFIC_SIGNALS`, enterable landmarks (Apt 4B, NYSE, Café Bellini, 3-Story QuantHQ w/ 2F Catwalk & 3F Linux Floor, Fed Vault, Fulton Oculus, NYPD, FDNY, ConEd Substation, B1 Subway, 622m B2 Sewers, Architectural Brooklyn Bridge & Enterable Brooklyn DUMBO Empire Stores Loft/Helipad), `buildCoastlineDetails()` (upgraded Battery Pier & 15 finger piers), `buildRustHeroCompounds()`, `isModalOpen()` / `closeAllModals()`, 32-landmark Offline FiDi GeoJSON Importer, and Official NYC Planning `G`-key 2D Blueprint Map.
3. **`js/movement.js`** — `RUST_MOVE` physics (accel, friction, `Ctrl` crouch, air-control, coyote time, smooth stairs, `Alt` Free-Look, independent `bodyYaw`), `HEAD_GLANCE`, `player` & `orbit` state, `getFloorHeight()`, `collidesAt()`, `computeCamera()`, `DRIVABLE_CAR_SPAWNS` & `DriveSystem` (8 NYC cars + Harbor RHIB Speedboat + 3 Minicopters + Low-Grade Fuel `[R]`), elevator & subway transit.
4. **`js/curriculum.js`** — Plug-and-play `CurriculumRegistry`, `registerCurriculumSubject()`, 15 zero-code `WORLD_TRIGGERS`, 4 built-in tracks (*Wall Street Finance*, *Coding/WebGL/AI*, *Personal AI Hardware*, and *Linux Systems & Quant DevOps*), and custom JSON import/export.
5. **`js/story.js`** — 13-step `MissionSystem` (`STORY_MISSIONS`, Acts I–V), `MonumentSystem`, `BriefcaseSystem` (`[Tab]`/`[I]`), `CargoCrateSystem` (`Cargo.toml` / `crates.io`), `SurvivalSystem` (temperature `°C`, vitals, `GEAR_PRESETS`), `HumanSimSystem` (`[O]` 3D Anatomy & Behavior Inspector + Mini Bio-HUD), `EngFloorSystem` (3F Linux/Cargo Bash Terminal & 12 Tasks), `WorldEventSystem`, `PowerGridSystem`, `FishingSystem`, `SafehouseSystem`, `TradeDeskSystem`, `SubwayPicker`, `getInteractable()` / `doInteract()`, `RoadmapSystem`, `QuantHQSystem`, `NPCSystem`, `MarketEventSystem`, `SaveSystem`, and `StoryDialogue` (`[J]` 5-Act chronicle & voiced NPC conversations).
6. **`js/pipeline.js`** — Zero-CDN **`3D Brain Space` (Default)**, `2D Studio Flow`, `Safety Net HUD`, Shock Sandbox, and Time-Travel DVR (100% fictional mock telemetry).
7. **`js/companion.js`** — AI Companion iPad OS (`[C]`), 7-layer 60 FPS `AgentFace`, `HoloMessageCard` hints/announcements + `📋 Log` drawer, `MIND` force-directed constellation, `VOICE` 32-bar/oscilloscope HUD (w/ 4-channel Volume Mixer & 4-tier chime previews), `openPopoutWindow()` (2nd-monitor HUD), `openPrintableDebrief()`, `TelemetryRings`, and live `TEX.ipadScreen` renderer.
8. **`js/main.js`** — Keyboard shortcuts, `WeatherFX` (`Clear`/`Rain`/`Snow`), distance/underground culling, `drawAndroidHumanoid()` (*I, Robot* NS-5 Positronic Android) & `drawRustHumanoid()` (User, Seated Typing HQ AI Agents, Hazmat Scientists, Mobsters, Analysts & 3F Engineers), `drawFPSViewmodel()`, `drawVehicleInterior()`, sculpted land/water/air vehicles, `requestAnimationFrame` `frame()` loop, zone/room HUD, and compass.

### 5 Golden Rules (Avoid Common Bugs!)
1. **Power-of-Two Textures:** Every procedural texture in `buildTextures()` (`js/graphics.js`) MUST have power-of-two dimensions (`128`, `256`, `512`, `1024`) because WebGL1 mipmaps require it.
2. **Never Attach Non-Textures to `TEX`:** `mkGroup()` loops over `Object.keys(TEX)` to create GPU batches. Keep offscreen canvases (like `tickerCanvas` and `ipadScreenCanvas`) as standalone module variables, never as properties on `TEX`.
3. **Cutaway Layering (`baseWorld` vs `exteriorShell`):** Put floors, lower walls, furniture, doors, and props in **`baseWorld`** (always visible). Put roofs, upper stories, and hanging ceiling lights in **`exteriorShell`** so clicking **`Int Cutaway`** cleanly slices the roof off to reveal your interior!
4. **Coordinate System:**
   - **`X`**: West (`-`) → East (`+`) *(NYSE is centered around `X = -2`; QuantInvests HQ is `X = +40`; Café Bellini is `X = -34`)*
   - **`Y`**: B2 Sewer (`-10.0m`) → B1 Subway (`-5.8m`) → Street (`0.0m`) → Sidewalk (`0.24m`) → Apt 4B (`+14.0m`) → Up (`+62.5m` 16F Roof)
   - **`Z`**: North (`-`, uptown toward Fulton/Liberty) → South (`+`, downtown toward Charging Bull & Battery Harbor)
   - **Pro Tip:** Walk anywhere in `Walk [FPS]` and read the live **`XYZ (x, y, z)`** badge in the bottom-left corner to get exact placement coordinates!
5. **Modal Exclusivity:** If you add a new modal overlay, register it inside `isModalOpen()` and `closeAllModals(except)` in `js/world.js` so modals never stack on top of each other and walking/radiation pause automatically.

---

## 3. Step-by-Step Modding Recipes (Down to the Minor Detail)

### Recipe A — Add a Brand-New Enterable Building & Interior (e.g., a Wall St Diner or Bookstore)
Look at `buildMobsterCafe()` in `js/world.js` as a live reference example! Follow these exact 6 steps:

1. **Pick a Vacant Lot:** Walk to an empty corner in `Walk [FPS]` and note the center `(cx, cz)` from the bottom-left `XYZ` readout.
2. **Reserve Clear Space from Procedural Skyscrapers (`js/world.js`):**
   Search for `// Keep Café Bellini` inside `buildManhattanWorld()` and add your footprint clearance:
   ```javascript
   if (x > cx - 18 && x < cx + 18 && z > cz - 18 && z < cz + 18) continue;
   ```
3. **Add Your Builder Function (`js/world.js`):**
   ```javascript
   function buildMyWallStShop() {
     const cx = 74, cz = 56; // Example lot east of QuantInvests HQ
     // 1. Floor slab + walkable floorZone
     addBox(baseWorld, 'checkFloor', cx, 0.20, cz, 16, 0.40, 16, [1, 1, 1], { uvTile: 4 });
     floorZones.push({ minX: cx - 8, maxX: cx + 8, minZ: cz - 8, maxZ: cz + 8, y0: 0.40, y1: 0.40, axis: null });

     // 2. Solid walls with collision (leave a 4m open doorway gap!)
     addBox(baseWorld, 'cafeBrick', cx - 8, 2.5, cz, 0.8, 4.6, 16, [1, 1, 1], { collide: true, uvTile: 4 });
     addBox(baseWorld, 'cafeBrick', cx + 8, 2.5, cz, 0.8, 4.6, 16, [1, 1, 1], { collide: true, uvTile: 4 });
     addBox(baseWorld, 'cafeBrick', cx, 2.5, cz + 8, 16, 4.6, 0.8, [1, 1, 1], { collide: true, uvTile: 4 });
     // North wall split into left & right segments for an open front doorway
     addBox(baseWorld, 'cafeBrick', cx - 5, 2.5, cz - 8, 6, 4.6, 0.8, [1, 1, 1], { collide: true, uvTile: 3 });
     addBox(baseWorld, 'cafeBrick', cx + 5, 2.5, cz - 8, 6, 4.6, 0.8, [1, 1, 1], { collide: true, uvTile: 3 });

     // 3. Roof & upper stories in exteriorShell (hidden in Int Cutaway!)
     addBox(exteriorShell, 'solid', cx, 4.8, cz, 16.4, 0.4, 16.4, [0.22, 0.22, 0.24]);
     buildingFootprints.push({ x: cx, z: cz, w: 16, d: 16, h: 5 });
   }
   ```
   Call `buildMyWallStShop();` right below `buildMobsterCafe();` in `buildManhattanWorld()`.
4. **Add a Map Pin & Jump Spot (`js/world.js` & `index.html`):**
   - Add an entry to `MONUMENTS` (makes it appear on the `G`-key map and HUD grid).
   - Add an entry to `SPOTS` (`js/world.js`) and a `<button class="jump-btn" data-spot="myShop">...</button>` inside `#interior-jumps` (`index.html`).
5. **Optional Warm Interior Lighting (`js/graphics.js`):**
   Inside `FS_SRC`, add a box mask just like `inCafe` and add its tint to `intFill`.
6. **Optional Room Name Banner (`js/main.js`):**
   Search for `// Zone / Room Detection HUD` and add an `else if (rx > ... && rz > ...)` branch setting `roomName = 'MY WALL ST SHOP'`.

---

### Recipe B — Add a New Procedural `<canvas>` Texture
In `js/graphics.js` inside `buildTextures()` (right before `return out;`):
```javascript
{
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128; // Must be powers of two!
  const x = c.getContext('2d');
  x.fillStyle = '#0f172a'; x.fillRect(0, 0, 256, 128);
  x.strokeStyle = '#00f2fe'; x.lineWidth = 4; x.strokeRect(4, 4, 248, 120);
  x.fillStyle = '#ffffff'; x.font = '900 28px sans-serif'; x.textAlign = 'center';
  x.fillText('MY NEON SIGN', 128, 72);
  out.mySign = makeTex(c, true); // true = clamp-to-edge (best for signs); false = repeating tile
}
```
Now pass `'mySign'` as the second argument to any `addBox(baseWorld, 'mySign', ..., { uvStretch: true, emissive: 0.95 })`!

---

### Recipe C — Add a New 3D Character / Mobster / NPC + Interactive `[E]` Dialogue
1. **Spawn the NPC (`js/story.js`):** Add an object to `NPCSystem.mobsters` (or create your own array):
   ```javascript
   {
     id: 'mob_frankie', name: 'Frankie "The Tape" Russo', role: 'Street Broker',
     x: -18.5, y: 0.24, z: 44.0, rotY: 0, patrol: false,
     suit: [0.14, 0.16, 0.22], tie: [0.16, 0.78, 0.48], fedora: [0.12, 0.13, 0.16]
   }
   ```
   *(Set `patrol: true` with `ax, az, bx, bz, t: 0, dir: 1, spd: 0.1` for an automatic walking patrol!)*
2. **Add `[E]` Interaction (`js/story.js`):**
   - In `getInteractable()`, check `Math.hypot(px - npc.x, pz - npc.z) < 3.6` and return `{ type: 'talk-frankie', label: 'TALK TO FRANKIE [E]' }`.
   - In `doInteract()`, handle `t.type === 'talk-frankie'` by calling `StoryDialogue.openSpeaker('frankie')`.
3. **Add Dialogue & Choices (`js/story.js`):**
   Inside `StoryDialogue.render()`, add an `else if (this.speaker === 'frankie')` block setting `portrait`, `accent`, `name`, `role`, `quote`, and `choices`.
4. **Already Drawn Automatically!** Because `js/main.js` loops over `NPCSystem.mobsters` and calls `drawRustHumanoid(..., { isMobster: true })`, your new character renders in full 3D with a tailored suit, silk tie, sunglasses, and fedora immediately!

---

### Recipe D — Add a Brand-New Curriculum Subject (Learn or Teach ANY Topic!)
Want to add a whole new subject (*Python*, *Real Estate*, *Biology*, *US History*, *Spanish*, *Certification Prep*)?
- **Full dedicated guide:** See **[docs/ADD_CURRICULUM_SUBJECT.md](docs/ADD_CURRICULUM_SUBJECT.md)** for both the **Zero-Code In-Game Creator (`Roadmap [T] → + Add / Import Subject`)** and the copy-paste **`registerCurriculumSubject({...})`** code template with all 15 zero-code `WORLD_TRIGGERS`!

### Recipe E — Add an AI Companion iPad Hint, Persona, or Constellation Node
- **New Specialist Persona:** Add an item to `COMPANION_PERSONAS` in `js/companion.js`.
- **New Hint Topic:** Add a keyword check in `CompanionSystem.askPrompt()` and a matching card in `CompanionSystem.buildSmartAnalysis()`.
- **New Mind Graph Node:** Add a node to `MIND_NODES_TEMPLATE` and connect its IDs in `MIND_EDGES` (`js/companion.js`).

---

## 4. Open-Source Guidelines & Pull Request Standards

- **Zero External Dependencies:** Please keep the core game offline-capable (`file://` and `http://`) without adding external CDN scripts or mandatory build steps.
- **100% Fictional / Mock Game Data:** Never commit API keys, credentials, private endpoints, or proprietary financial algorithms. All stock tickers, P&L figures, pipeline telemetry, and AI verdicts in this repository are **purely fictional game simulation data**.
- **Keep Docs Synced:** If you add a new mechanic or tuning knob, add a short bullet to `CHANGELOG.md` and `docs/BEGINNER_CUSTOMIZATION_GUIDE.md` so other community members can build on your work!
- **Before Opening a PR:**
  - [ ] All 8 JS modules pass `node -c` with zero syntax errors.
  - [ ] Tested in Chrome/Edge/Firefox in `Exterior`, `Int Cutaway`, `1ST [V]`, and `3RD [V]`.
  - [ ] No console errors and no modal stacking (`isModalOpen()` / `ESC` works cleanly).
