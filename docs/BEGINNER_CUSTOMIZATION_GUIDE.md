# Beginner's Guide to Customizing Code & Visualizations

This guide explains **where every visual and gameplay setting lives** in `quantinvests-wall-street-3d`, and how to safely adjust colors, lighting, speed, buildings, stock tickers, traffic, subway trains, and HUD styles yourself — **no build tools or frameworks required**.

## Quick Index (Jump to Any Topic)
- **[0. Your 3-Step Safe Editing & Undo Workflow](#0-your-3-step-workflow-for-making-safe-personal-adjustments)**
- **[1. Plain-English File Map](#1-plain-english-file-map-which-file-controls-what)**
- **[2. Visual Customization Recipes](#2-visual-customization-recipes)**
  - [2A. Sky Colors, Sunset Glow, Fog & Water Tint](#a-sky-colors-sunset-glow-fog--water-tint)
  - [2B. Clouds, Stars & River Wave Speed](#b-clouds-stars--river-wave-speed)
  - [2C. 3D Scrolling LED Stock Ticker Quotes & Speed](#c-3d-scrolling-led-stock-ticker-quotes--speed)
  - [2D. Roads, Crosswalks, Sidewalks, Streetlamps & MTA Subways](#d-roads-crosswalks-sidewalks-streetlamps--mta-subways)
  - [2E. NYC Traffic Lights, Bollards, Hydrants, Trees, Bus Shelters & Parked Cars](#e-nyc-traffic-lights-bollards-hydrants-trees-bus-shelters--parked-cars)
  - [2F. Skyscraper Heights, Roof Color & Red Aviation Beacons](#f-skyscraper-heights-roof-color--red-aviation-beacons)
  - [2G. Multi-Part NYC Vehicles (Cabs, SUVs, Buses, Trucks) & B1 Subway Train](#g-multi-part-nyc-vehicles-cabs-suvs-buses-trucks--b1-subway-train)
  - [2H. NYSE Interior Design (1F Trading Floor, 2F Mezzanine, Office & Gold Vault)](#h-nyse-interior-design-1f-trading-floor-2f-mezzanine-office--gold-vault)
  - [2I. Rust-Style User Body, 3rd-Person `[V]` Camera & FPS Hands Viewmodel](#i-rust-style-user-body-3rd-person-v-camera--fps-hands-viewmodel)
  - [2J. QuantInvests.com HQ Interior (Seed Loft & All 6 Build Tiers)](#j-quantinvestscom-hq-interior-seed-loft--all-6-build-tiers)
  - [2K. Official QuantInvests.com Branding & Interactive 2D/3D Pipeline Map](#k-official-quantinvestscom-branding--interactive-2d3d-pipeline-map)
  - [2L. 11 Wall Street Art-Deco Lobby, B1 Subway Station & Interactive `4/5` Boarding](#l-11-wall-street-art-deco-lobby-b1-subway-station--interactive-45-boarding)
- **[3. Gameplay, Movement & Audio Recipes](#3-gameplay-movement--audio-customization-recipes)**
  - [3A. Walk/Sprint Speed, Jump Height & Head-Bob](#a-walking-speed-sprint-jump-height--head-bob)
  - [3B. Starting Spawn & Fast-Travel Jump Spots](#b-starting-spawn-point--fast-travel-jump-spots)
  - [3C. Radiation, Safe Zones & Market Catalysts](#c-radiation-safe-zones--market-catalysts)
  - [3D. Sound Effects Volume & Pitch](#d-sound-effects-volume--pitch)
  - [3E. HUD Colors, Fonts & Layout](#e-hud-colors-fonts--layout)
  - [3F. Save / Load & Clearing Local Data](#f-save--load--clearing-local-data)

---

## 0. Your 3-Step Workflow for Making Safe Personal Adjustments

1. **Edit any file** (`index.html`, `styles.css`, or one of the 8 classic scripts inside `js/`) and press **`Ctrl + S`** to save.
2. **Hard-refresh your browser** (`Ctrl + Shift + R` on Windows) to see your change immediately.
   - If you run from a local server: open `http://127.0.0.1:8123/`.
   - You can also double-click `index.html` directly to run offline (`file://`).
3. **If you ever break something or want to undo:**
   - Open a terminal inside `quantinvests-wall-street-3d` and check for syntax errors:
     ```powershell
     node -c js/graphics.js
     ```
   - See every line you changed since your last saved checkpoint:
     ```powershell
     git diff
     ```
   - Undo changes to a single file (restores the last working Git commit):
     ```powershell
     git checkout -- js/graphics.js
     ```
   - Save a new checkpoint once you love your tweaks:
     ```powershell
     git add -A
     git commit -m "my custom sunset colors and faster sprint"
     ```

> **Tip on 3D Color Numbers:** Inside `js/graphics.js`, `js/world.js`, and `js/main.js`, 3D WebGL colors use `[R, G, B]` decimals from **`0.0` to `1.0`** (instead of `0–255`).
> - White = `[1.0, 1.0, 1.0]` • Black = `[0.0, 0.0, 0.0]`
> - Bright Red = `[1.0, 0.2, 0.2]` • QuantInvests Teal (`#00F2C3`) = `[0.0, 0.95, 0.76]` • Gold = `[0.96, 0.78, 0.22]`
> - To convert any RGB `0–255` color to WebGL, just divide each number by `255`!

---

## 1. Plain-English File Map (Which File Controls What?)

| File | Open this file when you want to change... |
| :--- | :--- |
| **`index.html`** | HUD buttons, jump-list monument entries, modal text/layout, hotbar slot names |
| **`styles.css`** | HUD colors, button sizes, compass position, panel transparency, modal widths |
| **`js/graphics.js`** | Sky dome, sun/moon/stars, fog density, ACES Filmic lighting presets (`Overcast`/`Golden`/`Blackout`), multi-floor `floorCrease` contact AO (`inNYPD`/`inFDNY`/`inDumbo`/`inFul`), Rust 3D Gerstner ocean (`oceanProg`), rain puddles & snow mist (`uWeatherWet`), smooth-normal `addLoftedSculpt()`, sculpted vehicles (`drawSculptedVehicle`, `drawSculptedRHIB`, `drawSculptedMinicopter`), procedural textures (`TEX`, incl. `1024×1024` `skyscraper`/`towerWin`, `512×256` `serverFront`/`qiiqWall`/`keyboard`, `256×512` `pcFront`, `512×128` `apt40Sign`/`cafeSign`, `cargoCrate`, `pierDeck`, `cubicleFabric`, `agentDeskCode`), 4-channel `SoundFX` mixer & ambient soundscape |
| **`js/world.js`** | Lower Manhattan 16-road orthogonal grid, crosswalks, sidewalks, streetlamps, MTA subway entrances, B2 sewers, Architectural Brooklyn Bridge, Enterable Brooklyn DUMBO Loft/Helipad, Battery Pier & 15 finger piers, **Smooth-Lofted Wall Street Charging Bull & Bowling Green Cobblestone Island**, Fed Vault entrance/booth/scale, Fulton Oculus kiosks/planters, ConEd radiator transformers, NYPD & FDNY portals/interiors, **40 Broad St Pre-War Portal & Luxury Apt 4B Loft w/ Liquid-Cooled Quant PC**, **Sculpted Café Bellini Bistro/Espresso/Safe**, **4-Story QuantHQ (1F Liquid-Cooled Cubicles, 3F Linux Tier-4 Racks, 4F QIIQ Datacenter 42U Racks & ESD Server Construction Workbench)**, skyscrapers, monument zones, fast-travel `SPOTS`, 32-landmark FiDi GeoJSON, Official NYC Planning `G`-key map |
| **`js/movement.js`** | Walking/sprint/crouch speed, jump height, gravity, `HEAD_GLANCE`, mouse sensitivity, starting player spawn, Pointer Lock (`L`), and `DriveSystem` (8 NYC cars, Harbor RHIB Speedboat, 3 Minicopters & Low-Grade Fuel `[R]`) |
| **`js/curriculum.js`** | Plug-and-play `CurriculumRegistry`, `registerCurriculumSubject()`, 15 `WORLD_TRIGGERS`, 5 built-in learning tracks (Finance, Coding/WebGL/AI, Personal AI Hardware, Linux Systems & Quant DevOps, & Constance Brown Fibonacci Analysis Ch. 1–6) & JSON import/export |
| **`js/story.js`** | Market Catalysts (`MARKET_REGIMES`), 3D LED ticker headlines, QuantInvests HQ builds/Trade Desk/`PortfolioLedger` (`9. Portfolio & Ledger 📒`), `QIIQSystem` (`[Q]` 4F mining, static-cached 4U server blades, 4F Arcade & Flash Store), Powergrid/3F Linux & `cargo` CLI (`EngFloorSystem`), Rust Cargo Crates (`CargoCrateSystem`), 3D Human Bio-Sim (`HumanSimSystem`), Survival (`SurvivalSystem`), Briefcase (`[Tab]`), World Events, Fishing, Safehouses, Mobsters/Hazmats & `SaveSystem` |
| **`js/pipeline.js`** | Full-screen QuantInvests Cyberpunk Tactical Pipeline Visualizer (**`3D Brain Space` Default** Conveyor/Sphere + 60s Tour + War Room, `2D Studio Flow`, `Safety Net HUD`, Shock Sandbox, Time-Travel DVR & Forensic Inspector) |
| **`js/companion.js`** | AI Companion iPad OS (`[C]`), 7-layer 60 FPS `AgentFace`, live Hints/Announcements/`📋 Log`, `MIND` constellation, `VOICE` HUD (4-channel Volume Mixer + 4-tier chime previews), `↗ Pop-Out` 2nd-monitor HUD, `🖨️ Debrief`, and live `TEX.ipadScreen` |
| **`js/main.js`** | Main animation loop (distance/underground culling), `WeatherFX` (`Clear`/`Rain`/`Snow`), NYC traffic lanes, animated `4/5` B1 subway train, 3D cockpits, world events, keyboard shortcuts (`Tab`, `O`, `C`, `G`, `T`, `B`, `P`, `V`, `N`, `L`, `E`, `F`, `H`, `U`, `K`, `R`, `X`, `Y`) & HUD updates |

---

## 2. Visual Customization Recipes

### A. Sky Colors, Sunset Glow, Fog & Water Tint
- **File:** `js/graphics.js` → search for `const PRESETS = {` (near line 21).
- Each lighting button (`overcast`, `sunset` = *Golden*, `night` = *Blackout*) has its own settings:
  ```javascript
  sunset: {
    sunDir: [-0.72, 0.26, 0.64],   // Direction of the sun [X, Height Y, Z]
    sunCol: [1.20, 0.72, 0.40],    // Brightness & color of sunlight on buildings
    fogCol: [0.66, 0.45, 0.35],    // Horizon fog color (also bottom of sky gradient)
    skyTop: [0.16, 0.18, 0.34],    // Zenith color straight overhead
    skyMid: [0.44, 0.30, 0.38],    // Mid-sky blend color
    sunGlowCol: [1.0, 0.72, 0.34], // Color of sun disc & sunset halo
    waterCol: [0.12, 0.19, 0.26],  // Base river water color
    fogDensity: 0.0022,            // Lower = clearer view (0.0012), Higher = thicker fog (0.0040)
    night: 0.38                    // 0.0 = daytime, 1.0 = full night window glow + stars
  }
  ```
- **Try it:** Lower `fogDensity` from `0.0022` to `0.0014` to see farther across the Hudson & East Rivers, or raise `sunDir[1]` from `0.26` to `0.45` to move the golden sun higher in the sky.

### B. Clouds, Stars, Dynamic Weather & Rust 3D Gerstner Ocean Waves
- **File:** `js/graphics.js`:
  - **Rust 3D Gerstner Ocean wave speed & height:** search for `const OCEAN_VS_SRC` and `const OCEAN_FS_SRC` (`oceanProg`). Adjust Gerstner wave amplitudes/speeds, Beer–Lambert coastal depth tint, whitecaps, or surf foam!
  - **Rain neon puddle reflections & Snow frosting:** search for `uWeatherWet` inside `FS_SRC` (positive values boost rain wet-asphalt/neon reflections; negative values dust outdoor horizontal surfaces with winter snow & cool mist).
  - **Cloud drift speed:** search for `cuv` inside `SKY_FS_SRC`. Change `uTime * 0.007` to speed up or slow down sunset cloud ribbons.
  - **Star density in Blackout mode:** search for `if (r > 0.986)` inside `SKY_FS_SRC`. Lower `0.986` to `0.975` for MORE stars, or raise to `0.992` for fewer stars.
- **File:** `js/main.js` → search for `const WeatherFX = {` to adjust Rain streak count, Snow flake speed, or default starting weather (`'clear' | 'rain' | 'snow'`).

### C. 3D Scrolling LED Stock Ticker Quotes & Speed
- **File:** `js/story.js` → search for `const MARKET_REGIMES = {` (near line 1130).
- Every market event has a `ticker` list of `[text, hexColor]` pairs and a `scrollSpd`:
  ```javascript
  scrollSpd: 0.085, // Higher = faster scrolling marquee across NYSE & QuantInvests HQ
  ticker: [
    ['NYSE LIVE', '#f5c841'],
    ['NVDA +4.3%', '#46d278'],
    ['MY CUSTOM TICKER +99%', '#00f2c3']
  ]
  ```
- **Try it:** Add your own favorite stock tickers or brand slogans right inside `MARKET_REGIMES.NORMAL.ticker` — they automatically scroll across **18 Broad St NYSE**, the **2F Mezzanine balcony**, and **QuantInvests HQ**!

### D. Roads, Crosswalks, Sidewalks, Streetlamps & MTA Subways
- **Road asphalt texture (`512×512`):** `js/graphics.js` → search for `out.asphalt=makeTex(c)`. Adjust lane stripe opacity, yellow centerline color (`rgba(222,178,54,0.82)`), tire tracks, or manhole position.
- **Road routes & widths:** `js/world.js` → `const ROADS = [`.
- **Crosswalks & white stop bars:** `js/world.js` → `addCrosswalk(centerX, centerZ, isHorizontal, width, stopSide)`. Set `stopSide` to `-1`, `1`, or `0` (no stop bar).
- **Sidewalks & granite curb edges:** `js/world.js` → `const SIDEWALKS = [`. Each row is `[centerX, centerZ, width, depth, curbSide]` where `curbSide` is `'n'`, `'s'`, `'e'`, or `'w'`.
- **Streetlamps:** `js/world.js` → `const STREETLAMPS = [`. Each `[x, z]` spawns a cast-iron lamppost. *(Tip: use the live `XYZ` readout in the bottom-left corner of the game to find the exact `[x, z]` of any corner!)*
- **MTA Subway Entrances:** `js/world.js` → `addSubwayKiosk(centerX, centerZ, width, depth, rotationRadians)`.

### E. NYC Traffic Lights, Bollards, Hydrants, Trees, Bus Shelters & Parked Cars
All street props are grouped cleanly inside **`function buildStreetDetails()`** in **`js/world.js`** (search for `6A. REALISTIC NYC STREET FURNITURE`):
- **Traffic signal pole locations & direction:** `js/world.js` → `const TRAFFIC_SIGNALS = [` (`{ x, z, armDx, armDz, axis: 'ew' | 'ns' }`). Street-name blade text (`WALL ST • BROAD`) lives in `js/graphics.js` → `out.streetSign`.
- **Sidewalk subway ventilation grates:** `js/world.js` → search for `1B. Iconic NYC Sidewalk Subway Ventilation Grates` inside `buildStreetDetails()`.
- **ConEd Manhattan Street Steam Wisps:** `js/main.js` → search for `Soft Translucent ConEd Manhattan Street Steam Wisps` — add/move `[x, z, seed]` manhole vents or change `0.22` alpha to make the steam thicker or subtler!
- **Traffic light timing (Red/Amber/Green cycle):** `js/main.js` → search for `const phase = timeSec % 12.0;` (`12.0` = total seconds per full cycle).
- **Wall Street NYSE security bollards:** `for (let bx = -22.5; bx <= 1.5; bx += 3.0)` inside `buildStreetDetails()`.
- **Fire hydrants:** `const HYDRANTS = [ [x, z], ... ]`.
- **Street trees:** `const STREET_TREES = [ [x, z], ... ]`. Change `[0.18, 0.34, 0.19]` to autumn orange `[0.78, 0.38, 0.14]` for a fall Wall Street look!
- **MTA Bus Shelters:** `addBusShelter(x, z, rotY)`.
- **Curbside parked cars:** `addParkedCar(x, z, rotY, [r, g, b], isCab)`.

### F. Skyscraper Heights, `1024×1024` Building Windows, Roof Color & Red Aviation Beacons
- **`1024×1024` Manhattan Skyscraper & Limestone Tower Windows (`js/graphics.js`):** Search for `out.skyscraper=makeTex(c)` (Art-Deco/pre-war stone piers, lintels, sills, mullions, blinds & lit offices), `out.towerWin=makeTex(c)` (Beaux-Arts keystoned paired `6-over-6` sash windows), and `out.qiGlass=makeTex(c)` (modern obsidian curtain-wall glass). Tweak the `r < 0.16` / `r < 0.25` probabilities to make more or fewer Manhattan offices glow at dusk/night!
- **40 Broad St Pre-War Portal, Apt 4B Loft, Café Bellini & 4F Datacenter Props (`js/world.js` & `js/graphics.js`):**
  - **40 Broad St Marquee & Apt 4B Loft:** `out.apt40Sign` in `js/graphics.js` edits the brass canopy plaque text (`40 BROAD STREET`); `buildPlayerApartment()` in `js/world.js` contains the bedroom suite, gallery triptych, SE lounge, kitchenette bar, trading desk & steel loft mullions.
  - **Café Bellini Patio, Espresso Bar & Safe/Trapdoor:** `buildMobsterCafe()` in `js/world.js` contains the sidewalk bistro tables/chairs, olive topiary urns, tufted banquettes, dual-group espresso bar, antique Syndicate Armored Safe & B2 Cellar Trapdoor.
  - **4F Tier-4 Datacenter Racks & ESD Server Workbench:** `out.serverFront` in `js/graphics.js` controls the 4U NVMe/GPU server bezel; search `8 Tier-4 Enterprise 42U Datacenter Server Racks` & `7B. PRECISION DATACENTER SERVER CONSTRUCTION` in `js/world.js` (and `rebuildRigDraws()` in `js/story.js`) to tune rack colors, CDU coolant pipe colors, or open-server workbench components!
- **Flat Rooftop Color (`js/graphics.js`):** Search for `const isFacadeMat =` inside `addBox()`. Change `[0.28, 0.29, 0.31]` to lighten or darken all flat skyscraper rooftops at once.
- **Skyscraper Spires & Beacons (`js/world.js`):** Search for `// Procedural Financial District Skyscrapers`.
  - `if (h > 44)` controls when rooftop mechanical penthouses appear.
  - `if (h > 68)` controls when tall towers get antenna spires + glowing red aviation beacons.

### G. Multi-Part NYC Vehicles (Cabs, SUVs, Buses, Trucks) & B1 Subway Train
- **File:** `js/main.js`:
  - **Traffic fleet & routes:** search for `const TRAFFIC_LANES = [`. Each entry has `{ x1, z1, x2, z2, y, spd, phase, type }`, where `type` can be **`'cab'`** (Yellow Medallion Taxi), **`'suv'`** (Black Wall St SUV), **`'bus'`** (White & Blue MTA City Bus), or **`'truck'`** (White Delivery Box Truck). Duplicate a line with a new `phase` (`0.0–1.0`) to add more vehicles!
  - **Vehicle appearance/colors:** search for `function drawVehicle(` right below `TRAFFIC_LANES`.
  - **B1 `4/5` Subway Train schedule:** search for `const cyc = timeSec % 20.0;`.
    - `20.0` = full train cycle in seconds (`0–6s` arriving, `6–10.5s` stopped at platform, `10.5–16.5s` departing, `16.5–20s` in tunnel).

### H. NYSE Interior Design (1F Trading Floor, 2F Mezzanine, Office & Gold Vault)
- **NYSE Market Board quotes & heatmap tiles:** `js/graphics.js` → search for `out.nyseBoard = makeTex(c, true)` (right above `out.woodPanel`). Edit the `rows` array (`NVDA`, `AAPL`, `MSFT`, etc.) or `tiles` (`TECH +3.4%`, `AI +6.2%`) to show your own live-style market board on the walls and trading pods!
- **Mahogany wood paneling color:** `js/graphics.js` → search for `out.woodPanel = makeTex(c)`. Change `#4a2c1a` for lighter oak (`#7a5230`) or darker espresso (`#2c1910`).
- **NYSE 1F Pods, Medallion, Chandeliers, 2F Mezzanine & Office furniture:** `js/world.js` → search for `// --- D. TRADING FLOOR, MEZZANINE & 2F GREEN KEYCARD OFFICE`.
  - `const brass = [0.82, 0.66, 0.28], darkSteel = [0.16, 0.19, 0.23], navy = [0.09, 0.16, 0.28];` — change these 3 palette variables to re-theme the entire NYSE interior at once!
  - **Specialist Pods:** `[[-19,-4],[-5,-4],[-19,4.5],[-5,4.5]]` — change pod canopy glow `[0.00, 0.92, 0.76]` or monitor textures (`qiScreen` / `nyseBoard`).
  - **Suspended Chandeliers:** search for `Ornate Suspended Brass & Warm-Glow Chandeliers` (in `exteriorShell`, automatically hidden in `Int Cutaway` so you get an unobstructed cutaway view!).
  - **2F Executive Office & 1F Gold Vault:** right below the Opening Bell Podium — adjust rug color, banker lamp glow `[0.14, 0.88, 0.44]`, bookshelf colors, or gold bullion tint `[1.00, 0.84, 0.26]`.

### I. Rust-Style User Body, 3rd-Person `[V]` Camera & FPS Hands Viewmodel
- **Customize your sculpted organic user body & gear (`drawRustHumanoid`):** `js/main.js` → search for `function drawRustHumanoid(`.
  - Built with smooth-shaded tapered bone capsules (`addLimbSegment()`) and rounded ellipsoids (`addEllipsoid()` in `js/graphics.js`), with automatic hip & shoulder counter-rotation (`hipRotY` / `upperRotY`) during stride!
  - `jacketCol`, `vestCol`, `pantCol`, `bootCol`, `skinCol`, `gloveCol`, `accentCol` control every piece of your survivor outfit (default: olive/charcoal tactical Rust gear with QuantInvests `#00F2C3` teal accent).
  - Example: want a sleek Wall Street Navy Suit survivor? Change `jacketCol` to `[0.10, 0.14, 0.24]` and `pantCol` to `[0.09, 0.12, 0.20]`!
  - Rounded backpack & rolled bedroll colors live under `// 3. Organic Survival Backpack`.
- **Customize anatomical 1st-Person FPS forearms, fingered hands & held iPad (`drawFPSViewmodel` / `drawGlovedHand`):** `js/main.js` → search for `function drawFPSViewmodel(`.
  - `sleeve`, `cuff`, `glove`, `skin` control your angled tapered forearms, fingerless tactical gloves, opposable thumbs, and 4 individual curled fingers (`fingerSpecs`); `[0.00, 0.95, 0.76]` controls the glowing tactical watch strip.
  - To hide 1st-person hands completely, comment out the `drawFPSViewmodel(...)` call near the end of `frame()`.
- **Adjust 3rd-Person `[V]` Camera Distance & Shoulder Offset:** `js/movement.js` → search for `if (player.thirdPerson)` inside `computeCamera()`.
  - `let camDist = 3.85;` → increase to `5.5` for a wider pull-back, or lower to `2.6` for a tight over-the-shoulder Rust view.
  - `rgtX * 0.55` → horizontal right-shoulder offset (set to `0.0` to center the camera directly behind your back).

### J. QuantInvests.com HQ Interior (Seed Loft & All 6 Build Tiers)
- **Day-1 Seed Loft Interior (Reception, Lounge, LED Runway & Ceiling Lights):** `js/world.js` → search for `QUANTINVESTS.COM BRICK-AND-MORTAR HQ SHELL & DAY-1 SEED LOFT INTERIOR`.
  - `const qiTeal = [0.00, 0.95, 0.76], qiObs = [0.09, 0.13, 0.18], qiSteel = [0.24, 0.28, 0.34];` — edit these 3 colors to instantly re-brand the HQ lobby, floor runway LEDs, reception desk, and ceiling glow!
  - Lounge sofa, coffee table, ficus tree, and Founder's Seed Desk all live right inside that same block.
- **Unlockable HQ Build Interiors (`offices`, `workstations`, `fiber`, `servers`, `gpuCluster`, `aiCore`):** `js/story.js` → search for `rebuild3D() {`.
  - Each `if (this.built.<name>)` block builds the matching 3D room/furniture dynamically the moment you buy it in the **`QI HQ [B]`** terminal.
  - **Personal AI Hardware Lab (18 Real-World Parts):** `js/story.js` → search for `const AI_HW_PARTS = [` (customize costs, VRAM/tok/s stats, specs & `"why"` educational blurbs for all 18 Motherboard/Server/Datacenter items!) and `PHYSICAL 3D PERSONAL AI HARDWARE ASSEMBLY` inside `rebuild3D()` to tweak the 3D parts on the HQ ESD Workbench (`X=46.2, Z=47.0`) and 42U Rack (`X=50.6, Z=63.6`).
  - **Interactive 3D Office & Datacenter Interior Designer:** `js/story.js` → search for `const DESIGN_THEMES = {` and `const DESIGN_CATALOG = [` to add new floor finishes, LED accent colors, 1-click starter layout templates, or custom placeable 3D Office/Datacenter furniture & server rack props!
  - Want to preview every build unlocked right away? In `js/story.js` search for `built: { offices: false,` and temporarily change `false` to `true` (then clear `localStorage` or click `Reset Run` twice)!

### K. Official QuantInvests.com Branding & Interactive 2D/3D Pipeline Map
- **Official Brand Palette Reference:**
  - Deep Void: `#070B14` / `#080A0F` • Frosted Glass Card: `#0F131E`
  - Electric Cyan (Primary Focus): `#00F2FE` (`[0.00, 0.95, 1.00]` in 3D WebGL)
  - Neon Emerald (Synced / Boost): `#00E676` • Amber Gold (Command Core): `#D4AF37`
  - Crimson Rose (Breach / Overload): `#FF1744` • Violet (Arbitrator / Topology): `#A855F7`
- **Giant 3D HQ Pipeline Wall Screen Artwork:** `js/graphics.js` → search for `out.pipelineWall = makeTex(c, true)`. Edit the screen title, stage labels, or bottom prompt text directly on the `1024×512` offscreen canvas!
- **Pipeline Nodes, Stages, Traces, Shock Presets & Time-Travel Scenarios:** `js/pipeline.js` (top of file):
  - `PIPELINE_STAGES` — stage names & top-bar accent colors.
  - `PIPELINE_NODES` — add, rename, or adjust `x2d`/`y2d`, `gain`, `floor`, or `hero: 'arbitrator' | 'offense' | 'defense'`.
  - `PIPELINE_EDGES` — list of `[fromId, toId]` glowing conduits.
  - `TRACE_CHAINS` — edit the `red` Overload or `gold` Boost multi-node paths.
  - `SHOCK_PRESETS` & `TIMELINE_SCENARIOS` — edit stress slider values or add your own custom DVR replay frames.
  - `TOUR_STOPS` — edit the `60s` 3D Guided Tour camera angles (`yaw`, `pitch`, `dist`) and caption narration!
- **Pipeline Modal Colors & Glassmorphism:** `styles.css` → search for `QUANTINVESTS.COM CYBERPUNK TACTICAL PIPELINE`.

### L. 11 Wall Street Art-Deco Lobby, B1 Subway Station & Interactive `4/5` Boarding
- **MTA Ceramic Mosaic Tiles, Platform Clock & Subway Route Map Artwork:** `js/graphics.js` → search for `out.subwayTile=`, `out.mtaClock =`, and `out.mtaMap =`. Edit destination text, station mosaic name (`WALL ST • 4 5`), or colored subway lines right on those canvases!
- **11 Wall Art-Deco Lobby Props:** `js/world.js` → search for `Powered 11 Wall St Art-Deco Brass Service Elevator Portal` and `11 Wall Art-Deco Security Reception Desk`. Adjust `decoBrass` or add/move speed-gates, sconces, benches, and potted palms.
- **NYC Subway Street Entrances, B1 Station Token Booth, Steel-Ribbed Tunnels & Sliding-Door `4/5` Train:**
  - Street entrances (granite curb, open cast-iron balusters, spherical green MTA globes & weather canopies): `js/world.js` → search for `const addSubwayKiosk =`.
  - B1 Station Token Booth, OMNY vending machines, third-rail board & steel arch-ribbed West/North walkable tunnels: `js/world.js` → search for `Classic NYC MTA Station Agent / Token Booth` and `PHYSICAL WALKABLE UNDERGROUND TUNNEL`.
  - Round-wheeled R142 `4/5` train, sliding door timing & live 3-aspect track signals: `js/main.js` → search for `Animated 3-Car Sculpted R142 NYC MTA Subway Train`.
- **Interactive `4/5` Train Route Stops:** `js/story.js` → search for `t.type === 'board-train'`. Edit `const stops = ['trinity', 'fulton', 'battery', 'qihq'];` to customize which Manhattan monuments the `4/5` Express train cycles through when you press `[E]` on the platform!

### M. QuantInvests AI Companion iPad OS (`[C] / Alt+C`) & Enlarged 3D Held Tablet
- **Holographic Avatar Colors (`COMPANION_PALETTES`):** `js/companion.js` (top of file) → edit `neutral` (`#00f2fe`), `bullish` (`#00e676`), or `bearish` (`#ff5252`) hex colors to re-theme the 7-layer `AgentFace` iris, rings, and held 3D iPad glow!
- **AI Personas & Mind Constellation Nodes:** `js/companion.js` → edit `COMPANION_PERSONAS` (7 specialist cards in the `Core & Personas` tab) or `MIND_NODES_TEMPLATE` / `MIND_EDGES` (add new nodes or change tier colors in the interactive `Mind Graph`).
- **Custom Hints, Analysis Text & Quick Prompts:** `js/companion.js` → search for `buildSmartAnalysis(topic` (live hints, market analysis, NVDA GPU radar, HQ CapEx advisor, threat scanner) and `renderFollowupChips()`.
- **Enlarged 3D Held iPad Size & Live Glass Screen:**
  - **Size / Position in 1st-Person Hand:** `js/main.js` → search for `Enlarged QuantInvests AI Companion iPad` inside `drawFPSViewmodel()` (`0.29, 0.34` = tablet width & height in meters; `sw = 0.255 * 0.5, sh = 0.305 * 0.5` = glass display size).
  - **Live Glass Screen Layout & Refresh Rate:** `js/companion.js` → search for `updateHeldIpadTexture(` (`110` ms = ~9 FPS live update; lower to `50` for 20 FPS).
- **iPad Bezel, Dimmer & Launcher Pill Styling:** `styles.css` → search for `QUANTINVESTS AI COMPANION iPAD OS`.

### N. Café Bellini Mobster Lounge, Mobsters & Noir Story Dialogue (`[J]` / `[E]`)
- **Café Bellini Neon Sign, Awning, Brick & Checkered Floor Textures:** `js/graphics.js` → search for `out.cafeBrick`, `out.cafeAwning`, `out.cafeSign`, and `out.checkFloor`. Edit `'CAFÉ BELLINI'` on `out.cafeSign` to rename the café!
- **Café Architecture, Patio Tables, Espresso Bar & Back-Room Poker Table:** `js/world.js` → search for `function buildMobsterCafe()`.
- **Mobster Roster (Outfits, Fedoras & Patrol Routes):** `js/story.js` → search for `mobsters: [` inside `NPCSystem`. Change `suit`, `tie`, or `fedora` RGB values, or set `patrol: true` with `ax, az, bx, bz` to make any mobster patrol!
- **Interactive Dialogue Quotes, Voice Acting Profiles, Espresso Rewards & 4-Act Story Chronicle:** `js/story.js` → search for `const VOICE_CAST = {` (tune `pitch`, `rate`, and OS voice preference for `don`, `marco`, `vinny`, and `narrator`) and `const StoryDialogue = {` (edit Marco's espresso heal amount, Don Sal's Syndicate Deal reward, or add new story acts inside `getActs()`).

### O. Federal Reserve Bullion Vault & Fulton Transit Hub Oculus Concourse
- **Gold Bullion Ingots, Fed Depository Plaque & Fulton MTA Departure Board Artwork:** `js/graphics.js` → search for `out.fedGold`, `out.fedSign`, and `out.fultonBoard`. Edit train arrival times, subway route bullets, or bullion gold gradients right on those canvases!
- **Federal Reserve Gold Cages, Security Booth & Overhead Gantry Lights:** `js/world.js` → search for `ENTERABLE FEDERAL RESERVE SUBTERRANEAN BULLION VAULT`. Add/move cages inside `for (const [cx, cz, fs] of [...])` or tweak `vaultSteel` / `goldTrim`.
- **Dynamic Biometric Red Laser Grid:** `js/main.js` → search for `Active Biometric Red Laser Grid`. Adjust beam heights (`[0.95, 1.85, 2.75, 3.65, 4.55]`), scan speeds (`1.9` / `1.6`), or laser color (`[1.0, 0.08, 0.14]`).
- **Fulton Oculus Skylight Ribs, Hanging Boards, Escalators & Kiosks:** `js/world.js` → search for `ENTERABLE FULTON TRANSIT HUB OCULUS CONCOURSE`. Change `for (let ri = 0; ri < 12; ri++)` to add more or fewer radial skylight ribs!

### P. Spawn Apartment 4B, Guided Story Missions & 3D Destination Marker
- **Customize Your Spawn Apartment Furnishings:** `js/world.js` → search for `function buildPlayerApartment()`. Edit bed/sofa/desk colors, window pillar layout, or floor height (`flY = 14.0`).
- **Edit or Add Guided Story Missions & Destination Markers:** `js/story.js` → search for `const STORY_MISSIONS = [`. Each mission has `{ title, instruction, dest: { x, y, z, name, color }, rewardScrap, rewardCash, check() }`.
- **Customize Mission Bar & 3D Marker Appearance:** `styles.css` → search for `#mission-hud` and `#dest-marker`.

### Q. Coastline Promenade, Upgraded Piers, Sculpted Harbor RHIB & NYC Vehicles
- **Coastline Seawall, Battery Park Main Pier Pavilion, 15 Finger Piers & Fender Dolphins:** `js/graphics.js` → `out.pierDeck` (`256×256` weathered boardwalk timber plank texture); `js/world.js` → search for `function buildCoastlineDetails()` and `Battery Park Main Harbor Pier` to customize the verdigris green-copper entrance arch pavilion, bundled 3-pile timber fender dolphins, cast-iron mooring bollards, ornate NYC harbor globe lamps, rubber bumpers, brick+copper pier sheds, layered shoreline rip-rap boulders, or the **Moored 2-Deck NY Harbor Ferry**.
- **Sculpted Tactical Harbor RHIB Speedboat:** `js/graphics.js` → search for `function drawSculptedRHIB(` to tweak Hypalon pontoon/orange rub-strake colors, radar arch & spinning dome speed, twin 250HP outboard accents, or planing V-wake & central roostertail foam!
- **Architectural Brooklyn Bridge, Brooklyn DUMBO Empire Stores Loft & Skyline:** `js/world.js` → search for `BROOKLYN BRIDGE`, `addDumboLoftWindows()`, and `buildDumboPlaza()` to customize the Pointed Neo-Gothic twin-arch granite bridge towers, open steel X-braced trusses, diagonal fan-stay cables, mullioned DUMBO warehouses, the enterable 2-story Empire Stores Loft/Café + Roof Helipad (`Y = 22.4m`), or the 12-building Brooklyn Heights / Downtown Brooklyn skyline.
- **NYC Bike Lanes, ADA Curb Mats, LinkNYC Kiosks, Manholes & ConEd Roadwork:** `js/world.js` → search for `function buildStreetDetails()` (grouped cleanly into sections `1A`–`7`).
- **Sculpted 3D Cars, SUVs, Sedans, Police Cruisers, Fire Trucks & Buses:** `js/graphics.js` → search for `function drawSculptedVehicle(`. Shared by both live traffic (`TRAFFIC_LANES` in `js/main.js`) and all 8 live drivable curbside vehicles (types: `'cab' | 'suv' | 'sedan' | 'police' | 'fire' | 'bus' | 'truck'`)!
- **NYPD 1st Precinct & FDNY Engine 10 / Ladder 10 Firehouse:** `js/world.js` → search for `function buildEmergencyStations()` (plus `out.nypdSign` / `out.fdnySign` in `js/graphics.js`) to customize station signs, precinct lobby, brass fireman's pole, or apparatus bays.
- **Drivable NYC Vehicles, Sirens, Top Speeds & 3D Cockpit Interiors:**
  - Edit or add drivable cars (including `car_nypd_cruiser` & `car_fdny_truck`), paint colors, `maxSpd` (`m/s`), `accel`, or `seatH`: `js/movement.js` → search for `const DRIVABLE_CAR_SPAWNS = [` and `const DriveSystem = {`.
  - Customize the 1st-person 3D dashboard, steering wheel, Nav screen, taxi meter & passenger cabin: `js/main.js` → search for `function drawVehicleInterior(`.

### R. Lower Manhattan B2 Brick-Arched Sewer Network & Act V Missions
- **Sewer Brick Texture, Plaque & Flowing Storm-Water Shader:** `js/graphics.js` → search for `out.sewerBrick`, `out.sewerSign`, and `else if (isSewerWater > 0.5)` inside `FS_SRC` (adjust water ripple speed, moss/amber lamp colors, or subterranean fog density `0.014`).
- **B2 Tunnel Network, Chambers & Cross-District Access Hatches:** `js/world.js` → edit `SEWER_LINKS` (amber lines on the `G`-Key 2D Map), `SEWER_ACCESS` (all 9 interactive manholes, grates, cellar trapdoor & sub-basement ladders), and `function buildSewerSystem()` (adjust `flY = -10.0`, `watY = -10.26`, or add new side chambers/crates).
- **Act V Smuggling, Stealth Bypass & Vault Drainage Missions:** `js/story.js` → search for `m11_smuggle`, `m12_bypass`, `m13_vault_drain`, and `t.type === 'sewer-drop'` to tweak contraband cargo rewards or add new underground quests!
- **3D Crosshair Hardware Inspector & Specialty Port/Sewer Salvage Drops:** `js/story.js` → edit `HW_3D_HITBOXES` or `QuantHQSystem.raycastHardware()` to tune inline 3D inspection ranges/priorities; `js/world.js` → search for `hw_ram`, `hw_nvme`, and `hw_240v` to reposition or add new free-install field hardware drops!
- **Orthogonal 16-Road City-Block Grid, Intersections & Block Sidewalks:** `js/world.js` → edit `ROADS` (straight N–S / E–W street definitions), `SIDEWALK_CUTOUTS` (stairwell/low-floor cutouts), `zBands` (`STRUCTURED_BLOCKS`), and `HERO_EXCLUSIONS` (guaranteed clearance boxes so procedural skyscrapers never overlap roads, intersections, or hero landmarks).
- **Rust Dynamic World Events (Airdrops, Cargo Ship, Patrol Helicopter & Satellite Crash):** `js/story.js` → search for `const WorldEventSystem = {` to adjust drop zones (`AIRDROP_ZONES`, `SAT_ZONES`), Cargo Ship round timers (`roundTimer = 45`), Patrol Heli damage/EMP jam range, or airdrop loot rewards; `js/main.js` → search for `3D Sculpted Rust Dynamic World Events` to restyle the C-130, Cargo Ship containers, Patrol Helicopter, or Satellite Wreck!

### S. Rust Cargo Crates (`Cargo.toml`), 3F Linux Engineering Floor, 3D Bio-Sim (`[O]`), NS-5 Android & AI Agent Cubicles
- **Rust Cargo Crates (`TEX.cargoCrate`, Library & Binary Crates):** `js/graphics.js` → search for `out.cargoCrate` (`256×256` shipping crate texture) and `const CARGO_CRATE_CATALOG = [` (edit/add Library `src/lib.rs` or Binary `src/main.rs` crate metadata); `js/story.js` → `const CargoCrateSystem = {` (`#cargo-modal` and `cargo publish` Scrap/AUM rewards).
- **3F Linux Engineering Floor & Bash/`cargo` CLI:** `js/story.js` → search for `const EngFloorSystem = {` to add custom virtual files (`this.vfs`), shell/`cargo` commands, or progressive engineering tasks.
- **3D Human Anatomy & Behavior Inspector (`[O]`):** `js/story.js` → search for `const HUMAN_ANATOMY_GROUPS = [` and `const HUMAN_BEHAVIORS = [` (`HumanSimSystem`) to add anatomical struct nodes, physiological behaviors, or inspectable NPCs.
- ***I, Robot* NS-5 Positronic Android Rig & 1st-Person Hands (`[K]`):** `js/main.js` → search for `function drawAndroidHumanoid(` (tune `pearl`, `coreBlue`, `chrome`, `myoDark` palette or dorsal/chest glow) and `isAndroidVM` inside `drawFPSViewmodel()`; `js/story.js` → `GEAR_PRESETS` (`ns5` & `hazmat` presets).
- **Virtual AI Agent Cubicle Studio Office & `[E]` Manager Desk Reviews:** `js/graphics.js` → `out.cubicleFabric` & `out.agentDeskCode`; `js/world.js` → search for `STEP 66 — TWIN ROWS OF INDUSTRIAL GREY AI AGENT CUBICLES` & `Performance Review Armory`; `js/story.js` → `NPCSystem.hqTraders` (edit agent names, roles, tasks, `seated: true`, `isAndroid: true`, or `[E]` review cooldown/rewards).

---

## 3. Gameplay, Movement & Audio Customization Recipes

### A. Rust Movement Physics, Sprint, Crouch, Free-Look & Head Glance
- **File:** `js/movement.js` → search for `const RUST_MOVE = {` (top of file) to tune every Rust movement & turning parameter:
  - `walkSpeed: 11.8`, `sprintSpeed: 18.5`, `crouchSpeed: 5.5` → walking, sprinting (`Shift`), and crouch (`Ctrl`) speeds in m/s.
  - `groundAccel: 15.0`, `groundFriction: 11.5`, `airAccel: 3.8` → ground acceleration, stop grip, and mid-air jump steering.
  - `jumpVel: 8.4`, `gravity: 23.0` → jump height and gravity weight.
  - `freeMouseTurn: false`, `edgeTurnSpeed: 0.0`, `clickToLock: false` → keeps your mouse cursor 100% steady so you can click any HUD tab without spinning the camera; hold Left/Right-Drag (or `←`/`→`) to turn, or press **`[L]`** for optional 360° Pointer Lock.
  - `mouseSensLock: 0.0020`, `mouseSensDrag: 0.0034`, `turnKeySpeed: 2.25` → mouse look & `←`/`→` arrow turning sensitivity.
  - `freeLookMax: 2.0` (`±115°`) → how far you can look over your shoulder when holding **`Alt`**.
  - `bodyTurnLimit: 0.62` (`~35°`) & `bodyFollowSpeed: 10.0` → how far your head turns before your standing feet/hips pivot to follow!
- **Unlocked Hover Glance (`HEAD_GLANCE`):** right below `RUST_MOVE` in `js/movement.js` — tune `enabled`, `maxYaw`, `maxPitch`, `deadzone`, and `smooth`.
- **Land, Water (RHIB) & Air (Minicopter) Vehicles + Low-Grade Fuel:** `js/movement.js` → search for `const DRIVABLE_CAR_SPAWNS = [`.
  - Edit `maxSpd`, `accel`, `fuelBurn` (set `fuelBurn: 0` for infinite fuel!), or spawn positions `(x, y, z)` for any of the 8 NYC cars, the **Rust Harbor RHIB Speedboat**, or the **3 Rust Minicopters** (`Battery Park Helipad`, `16F 11 Wall Roof Terrace`, and `Brooklyn DUMBO Empire Roof Helipad`). Press **`[R]`** anytime inside a vehicle to refuel with Low-Grade Fuel (`LGF`)!

### B. Starting Spawn Point & Fast-Travel Jump Spots
- **Starting FPS Spawn:** `js/movement.js` → search for `const player = {`:
  ```javascript
  const player = { x: -11, footY: 0.0, z: 46, ... };
  ```
- **Jump-List Spots:** `js/world.js` → `const SPOTS = { ... }`. To add a new jump button:
  1. Walk to your favorite spot in FPS mode and read `XYZ (x, y, z)` in the bottom-left corner.
  2. Add a new entry to `SPOTS` in `js/world.js`.
  3. Add a matching `<button class="jump-btn" data-spot="mySpot">...</button>` inside `#interior-jumps` in `index.html`.

### C. Radiation, Survival Vitals, Wearable Gear & Market Catalysts
- **Survival Vitals, Body Temperature (`°C`), Armor Presets & Scientist Keycard Drop Chance:** `js/story.js` → search for `const GEAR_PRESETS = [` and `const SurvivalSystem = {`.
  - Tune any gear preset's `radProt` (e.g., Hazmat Suit `1.0` = **100% rad immune**), `projProt` (Metal Plate `0.55` = 55% projectile armor), `cold` (cold weather insulation), `yieldBonus` (Wall St Exec Suit `0.15` = +15% HQ yield), or its 3D outfit colors (`jacket`, `vest`, `pants`, `isHazmat`, `isMobster`).
  - Adjust starting `calories` (`380/500`), `hydration` (`210/250`), `temperature` (`°C`), strict Rust healing thresholds (`CAL > 100`, `H2O > 40`, `temp ≥ 10°C`, `10s` damage cooldown, `~7×` comfort multiplier), `water` (`3`), `medkits` (`3`), or the Scientist Green Keycard drop rate (`Math.random() < 0.363` inside `SurvivalSystem.dropScientistLoot()`).
- **Monument Radiation & Safe Zones:** `js/world.js` → `const MONUMENTS = [ ... ]`.
  - Set `rad: 0` on any monument to remove radiation, or `safe: true` to turn it into a healing Safe Zone.
- **Liquidity Event Timers, Playbook Instructions & Perpetual Buffs:** `js/story.js` → search for `const MARKET_REGIMES = {`.
  - Edit `duration` (default `240` seconds = `4:00` per Liquidity Event, `90` seconds = `1:30` for Steady Session), `playbook.nextStep` (the plain-English **`WHAT TO DO NEXT`** instructions), `playbook.dest` (where **`📍 Pin`** drops the 3D Destination Marker), or `playbook.permStep` (the permanent percentage buff stacked in perpetuity when completed!).
  - Players can also click **`⏸ Hold`** on the right-hand Market Tape card to freeze any Liquidity Event window indefinitely (`∞ HELD`).
- **HQ Electricity (`rW` / `rWm`) & 2026 Island Powergrid:** `js/story.js` → search for `const BATTERY_SPECS = {` and `const PowerGridSystem = {` to adjust Solar (`20 rW`), Wind Turbine (`150 rW`), Generator (`40 rW`), Battery `rWm` capacities, Auto-Turret range (`34m`), or Heavy Fuse requirements!
- **Waterfront Fishing (`[Y]`) & Safe-House Respawn Bags / Team Auth:** `js/story.js` → search for `const FISH_SPECIES = [` (`FishingSystem`) and `const SafehouseSystem = {` to tune fish catch scrap/calorie rewards, overfishing limits (`4` catches / `90s`), sleeping bag respawn cooldowns (`45s`), or authorized ally bonuses!
- **QuantInvests HQ Build Costs & AI Trade Speed:** `js/story.js`:
  - `const HQ_BUILDS = [ ... ]` → change `cost: { scrap, tech, gpu, fiber, fuse }` to make HQ progression faster or harder.
  - Search for `if (this.aiTickTimer >= 2.4)` → lower `2.4` to `1.0` for rapid-fire Autonomous AI Core trades!

### D. Sound Effects, 4-Channel Volume Mixer & Ambient City Soundscape
- **File:** `js/graphics.js` → search for `const SoundFX = {`.
  - **4-Channel Volume Mixer (`SoundFX.mixer`):** Adjust defaults for `master`, `sfx`, `chime`, and `ambient` (also tunable live via sliders inside **`AI iPad [C]` → `≋ Voice HUD`**).
  - Every sound effect calls `this.tone(startHz, endHz, durationSec, waveType, volume)`. Lower `volume` (e.g., `0.045` → `0.02`) for quieter footsteps, or toggle `ambient` (`🎧 Amb` in HUD) for Wall St traffic, harbor surf, Rain, B1 subway, and B2 sewer ambience.

### E. HUD Colors, Fonts & Layout
- **File:** `styles.css`:
  - QuantInvests brand teal accent: `#00f2c3`
  - Rust survival red accent: `#cd412b`
  - `#hud-left` width (`316px`), `#market-tape` / `#interior-jumps` width (`238px`), `#compass-wrap` height (`48px`).

### F. Save / Load & Clearing Local Data
- **File:** `js/story.js` → search for `const SAVE_KEY = 'quantinvests_wallst_save_v1';`.
- Auto-saves every `4.0` seconds (`if (this.timer >= 4.0)`).
- To completely clear saved data in the browser: click **`Reset Run`** twice in the HUD, or run `localStorage.clear()` in DevTools Console (`F12`).
