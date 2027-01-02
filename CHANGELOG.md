# Upgrade Changelog — QuantInvests // Wall Street 3D

Running step-by-step log of every milestone built in this isolated repository (`quantinvests-wall-street-3d`).
For plain-English instructions on how to tweak any visual or gameplay setting added below, see **[docs/BEGINNER_CUSTOMIZATION_GUIDE.md](docs/BEGINNER_CUSTOMIZATION_GUIDE.md)**.

---

## Step 121 — QNN Breaking News Alert Cutscene & Live 512×512 In-Hand 3D iPad TV Broadcast (`?v=152`)
- **What changed:**
  - **Live 512×512 In-Hand 3D iPad TV Mirror (`js/graphics.js`, `js/companion.js`, `js/main.js`):** Upgraded `ipadScreenCanvas` / `TEX.ipadScreen` from `256×256` → **`512×512`** so active Breaking News broadcasts render **Anchor Elena Vance**, live incident schematics, and red/gold `🔴 BREAKING NEWS • QNN` banners directly on the 3D iPad in your right hand—with a smooth spring lift (`newsLift`) whenever a fresh alert fires!
  - **Interactive Breaking News Cutscene Overlay (`NewsBroadcastSystem`, `#news-cutscene-modal` in `index.html`, `styles.css`, `js/world.js`):** Built a 1.15s kinetic broadcast alert stinger + `SoundFX.newsStinger()`, 60-FPS lip-synced female news anchor **Elena Vance** w/ Web Speech TTS (`🔊 Mute/Replay`), **7 full-motion animated schematics** (`🎯 Active Mission Goal`, `⚡ VIX Flash Crash`, `📈 FOMC Liquidity Wave`, `🔌 NYSE 600V Grid Repair`, `⚡ ConEd / 4F 80% Breaker Surge`, `🚁 Patrol Heli Radar`, `🚢 Harbor Cargo Ship`), structured **What's Happening / How to Proceed / Consequences & Reward** tactical cards, 1-click **`📍 Pin on 3D Compass`** & **`🚀 Deploy to Site`**, and auto-triggers wired into `MarketEventSystem` & `WorldEventSystem` (`js/story.js`).
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/story.js`, `js/companion.js`, `js/main.js`, `index.html` (`?v=152`), `styles.css`, `TODO.md`, `CHANGELOG.md`.

---

## Step 120 — Refreshed Cinema Showcase Trailers & Animated GIFs + Cloth-Sway Hotfix (`?v=150`)
- **What changed:**
  - **Refreshed Unobstructed 1280×720 H.264 MP4 Trailers & Bayer-Dithered GIFs (`assets/trailer.gif` `3.47 MB`, `assets/trailer-interiors.gif` `3.30 MB`, `assets/wall-street-3d-trailer.mp4` `2.55 MB`, `assets/wall-street-3d-interiors-trailer.mp4` `2.59 MB`):** Re-recorded both showcase reels live with `0` console/WebGL errors and live `#weather-canvas` rain compositing — showcasing **Brooklyn Bridge Park & Twin Bridges**, **Flush DUMBO Connector w/ Live NYC Signals & Highway Gantry**, **Central Park Belvedere Castle**, **Rainy Noir Charging Bull**, **Deep-Water Staten Island Ferry**, **B1 CAD Blueprint Metro Car**, **FDNY Engine 10 "Ten House"**, **ConEd Brick Hall**, **Apt 4B Partner's Desk & Botanical Loft**, and **4F QIIQ Tier-4 Glass Cold-Aisle Datacenter**.
  - **Humanoid Cloth-Sway Hotfix (`js/main.js?v=150`):** Replaced undefined `spd` with `Math.abs(stride) + lean * 0.6` inside `drawRustHumanoid()` coat-tail/tie wind sway (`0` console errors verified across all 10 live scenes).
- **Files touched:** `assets/trailer.gif`, `assets/trailer-interiors.gif`, `assets/wall-street-3d-trailer.mp4`, `assets/wall-street-3d-interiors-trailer.mp4`, `js/main.js`, `index.html` (`?v=150`), `README.md`, `TODO.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`, `GEMINI.md`.

---

## Step 119 — Nano Banana Brooklyn/Manhattan Bridge Connectors, Brooklyn Bridge Park & WebGL1 PBR/GI/Volumetric/SSR/Cloth Overhaul (`?v=149`)
- **What changed:**
  - **Flush DUMBO Bridge Connectors & Highway Gantries (`js/world.js`, `js/graphics.js`):** Replaced floating DUMBO junction pads with flush crosswalk intersections, crisp white zebra stripes/stop bars, 4 live NYC DOT cantilevered traffic signals, and 4 galvanized overhead highway gantry signs (`TEX.bridgeGantryBK` & `TEX.bridgeGantryMH`).
  - **Manhattan Bridge Re-Grade & Powder-Blue X-Braced Towers (`js/world.js`):** Extended Manhattan Bridge's East approach ramp from `34m` → `57m` (`X = 392..449`) matching Brooklyn Bridge and rebuilt its towers as Powder-Blue Beaux-Arts open steel X-braced suspension towers with corner cupolas.
  - **Brooklyn Bridge Park Waterfront (`js/world.js`, `js/main.js`):** Replaced the bare beige DUMBO slab (`X = 374..449`) with emerald lawns, granite East River seawall & iron railings, harbor globe lamps, 13 multi-tone trees, wooden benches, and 2 walkable waterfront piers (`Z = -172` & `Z = -218`); clamped DUMBO traffic cleanly inside curb bounds.
  - **WebGL1 Cook-Torrance GGX PBR, GI, Bridge AO, Volumetric Mist, Analytical SSR & Cloth (`js/graphics.js`, `js/main.js`):** Added Cook-Torrance GGX microfacet speculars + metallic IBL, multi-bounce hemisphere GI, `bridgeUnderAO`, low-altitude East River volumetric mist + Mie golden sun-shafts, analytical SSR wet-road/bridge reflections, frustum-culled wind-rippling cloth US flags atop Brooklyn Bridge Gothic towers, and coat-tail/tie wind sway (`60 FPS / 3.4–4.6ms`, `0` shader/console errors).
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/main.js`, `index.html` (`?v=149`).

---

## Step 118 — Canonical Default 3D Models Inventory (`DEFAULT_3D_MODELS`) & Blueprint Subway / Metro Car (`addBlueprintSubwayCar()`, `?v=148`)
- **What changed:**
  - **Default Model #3 (`addBlueprintSubwayCar()` in `js/graphics.js`):** Built the CAD cutaway Blueprint Subway / Metro Car as a reusable default 3D model featuring Driver Cabin (sloped cab mask, operator desk glow, route bullet, dual headlights & Scharfenberg coupler), Passenger Saloon (longitudinal blue benches, overhead grab-rails & hanging strap loops), Sliding Pocket Doors w/ overhead pneumatic Door Actuators, twin louvered Rooftop Air Conditioning Units w/ condenser fans, High-Voltage Roof Equipment (ceramic insulators + arrestor box) & articulated Pantograph Assembly, twin Bogie Wheel Trucks w/ coil suspension springs, inline cylindrical Traction Motors, flanged Wheelsets, and a louvered Undercarriage Electrical Bay.
  - **Canonical Registry (`DEFAULT_3D_MODELS` in `js/graphics.js`) & Inventory Doc ([docs/DEFAULT_3D_MODELS_INVENTORY.md](docs/DEFAULT_3D_MODELS_INVENTORY.md)):** Registered all 3 official reusable default 3D models (`partnersDesk`, `pottedPlant`, `subwayCar`) with metadata, dimensions, variants, sub-assembly manifests, in-world placement inventory & copy-paste modding examples, and wired the animated 3-car B1 Wall St MTA `(4)(5)` Subway Train in `js/main.js` directly to `addBlueprintSubwayCar()`.
- **Files touched:** `js/graphics.js`, `js/main.js`, `index.html` (`?v=148`), `docs/DEFAULT_3D_MODELS_INVENTORY.md`, `README.md`, `GEMINI.md`, `CHANGELOG.md`.

---

## Steps 114–117 — HQ 1F Declutter + `[Backspace]` Unstuck, Nano Banana Minicopter Cockpit, Central Park Overhaul & Manhattan Intersections / Street Lights (`?v=147`)
- **What changed:**
  - **Step 114 (`a175a16`):** Decluttered QuantInvests HQ 1F South-East & South-West corners (relocated twin `gpuCluster` towers into sleek low-profile immersion pods flanking the Pipeline Pedestal at `(36.3, 61.6)` & `(43.7, 61.6)`, flush-aligned `fiber`, `servers` & the SE 42U Hardware Lab along the East wall opening a `3.5m` East Cold Aisle & `5.1m` SE viewing promenade, updated `HW_3D_HITBOXES` & `datacenter` preset), and added a 1-key **`[Backspace]`** emergency **`unstuckPlayer()`** safety hotkey (`js/movement.js`, `js/main.js`).
  - **Step 115 (`a338eef`):** Consulted Nano Banana and completely rebuilt the **Rust Minicopter `1ST COCKPIT [V]`** view (`js/main.js`) + added a new `512×256` procedural **`TEX.heliAvionics`** analog/backlit flight instrument cluster (`ALT`, Artificial Horizon, `RPM`, `LGF`/`TMP` dials, 4 toggle switches & master lamp in `js/graphics.js`), wide-splayed welded tubular A-pillars framing only the outer margins, low curved bumper hoop, perforated floorplate (`TEX.grate`), pivoting rudder pedals, cyclic stick & left collective lever w/ gloved pilot hands, and overhead spinning rotor (`60 FPS / 2.5ms`, `0` console errors).
  - **Step 116 (`a683e69`):** Consulted Nano Banana and overhauled **Central Park** (`js/graphics.js`, `js/world.js`, `index.html`) — upgraded `TEX.parkGrass` to vibrant sunlit Central Park emerald turf, added seasonal `tintCol` support to `addLeafyTree()` for mature multi-tone emerald/lime/autumn-gold/copper woodland canopies & double-row cathedral Elm Mall, built **Belvedere Castle on Vista Rock** (`X = -154, Z = -402`) with a walkable X-axis stone grand staircase (`Y = 0.24 → 4.03m`), crenellated terrace, conical slate turret spire & 1-click **`🏰 Belvedere Castle (Vista Rock)`** Jump button, added **Central Park Loop Drive** (asphalt perimeter loop w/ emerald bike lane, dashed lines & crosswalks), **Sheep Meadow** scattered picnic blankets, **Great Lawn** softball diamond, glistening cerulean-emerald Pond & Lake water w/ mossy shoreline peninsulas, and a terracotta-red hipped roof + 4 moored rowboats at **Loeb Boathouse** (`60 FPS / 2.3–5.9ms`, `0` console errors).
  - **Step 117 (`53be600`):** Fixed Manhattan road/intersection elevation overlap & crosswalk Z-fighting (`0.0008m` road stagger keeping all roads ≤ `0.156m` cleanly beneath `0.186m` matte intersection junction pads and `0.209m` zebra crosswalks/stop bars), added **Billionaires' Row granite sidewalks & curbs** (`Z = -346..-313`), and auto-populated curb-aligned live **NYC DOT cantilevered traffic signals** + **cast-iron curbside streetlamps** across Central Park South, Chambers, Fulton, Liberty, Pine, Broadway, Church St, Central Park West, Fifth Ave & Battery Loop (`60 FPS / 3.9–4.0ms`, `0` console errors).
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/movement.js`, `js/story.js`, `js/main.js`, `index.html` (`?v=147`), `README.md`, `GEMINI.md`, `PROJECT_STATUS.md`, `TODO.md`, `CHANGELOG.md`, `IDEAS.md`.

---

## Steps 110–113 — VoiceActors TTS Fix, Minicopter 3RD Pilot, Ferry Deep-Water Relocation & FDNY "Ten House" Firehouse Overhaul (`?v=142`)
- **What changed:**
  - **Step 110 (`d1dd423`):** Made `VoiceActors.speak()` synchronous inside click gestures, wired `CompanionSystem.voiceName` preference, added live `■ Stop` toggle on `🔊 Narrate` buttons, and boosted `SoundFX.voiceCadence()` fallback with clear IDE-tab vs Chrome/Edge voice diagnostic.
  - **Step 111 (`751724b`):** Added live seated pilot rendering inside the Minicopter rear bucket seat during `3RD CHASE [V]` wearing your exact equipped `[K]` gear outfit & turning their head with camera look.
  - **Step 112 (`5886f4c`):** Relocated the **Staten Island Ferry (`M/V NEW YORK`)** and slip dolphins completely south of Battery Park's southern seawall (`Z = 325..355`) so the hull floats 100% in open 3D Gerstner harbor water, added a walkable 30m Seaward Timber Ferry Slip Finger Walkway, and shifted circling harbor seagulls over the water.
  - **Step 113 (`?v=142`):** Overhauled **FDNY Engine 10 / Ladder 10 ("Ten House")** inside `js/world.js` with a **parked Reserve FDNY Engine 10 Pumper Truck** in Bay 2 (w/ wheel chocks & overhead Plymovent diesel exhaust hose), yellow bay parking stripes & cast-iron floor drainage trench grates, glass-fronted Housewatch booth w/ red fire alarm bell & klaxon, 6-cylinder yellow SCBA breathing-air cascade rack, rolling red tool chest w/ crossed fire axes & Halligan bar, oak firehouse crew dining table & chairs, cast-iron 2F bunkhouse staircase, crimson-and-gold brick beltline trim, Maltese Cross shield, and exposed ceiling steel I-beam girders, horizontal red sprinkler pipes, rolled-up red sectional garage doors & vintage green enamel pendant lights (`60 FPS / 5.0ms`, `0` console errors verified live!).
- **Files touched:** `js/world.js`, `js/main.js`, `js/story.js`, `js/graphics.js`, `index.html` (`?v=142`), `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`.

---

## Step 109 — Sculpted 3D "Nano-Banana" EMP Pulse Rifle Viewmodel (`🍌⚡ Nano EMP`, `?v=138`)
- **What changed:**
  - **Custom 3D Nano-Banana EMP Pulse Rifle (`drawFPSViewmodel()` in `js/main.js`, slot `[2]` in `index.html`):** Sculpted the user's Nano-Banana EMP concept art directly into the 1st-person `[2]` tactical belt weapon — featuring curved banana-yellow rear shoulder stock & ergonomic carbon grip, iconic upward-curved rear banana stem w/ woody tip cap, matte-gunmetal holographic reflex sight w/ glowing cyan reticle dot, side capacitor telemetry display, exposed pulsing electric-blue plasma core chamber, 9-ring copper-wound Tesla induction coil barrel, twin circular metallic muzzle emitter rings, signature peeled upward/downward banana armor shrouds w/ carbon inner liners, and live animated crackling blue electric lightning arcs (`60 FPS / 5.2ms`, `0` console errors, toast cleanly 10px above `#equip-belt`!).
- **Files touched:** `js/main.js`, `index.html` (`?v=138`), `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`.

---

## Step 108 — ConEd Substation Industrial Brick Hall & Steel-Truss Roof + Rust 6-Slot Quick-Equip Tactical Belt & 3D EMP Emitter (`?v=137`)
- **What changed:**
  - **ConEd Manhattan Powergrid Substation Overhaul (`js/world.js`):** Replaced the roofless flat-box yard with a full architectural industrial brick substation hall (`cafeBrick` walls, limestone parapet coping, steel I-beam pilasters, recessed louver vents, South entry steel gantry portal w/ clearance lights), an exposed **dark-steel roof truss structure + pitched galvanized roof + raised frosted-glass clerestory skylight monitor + hanging industrial high-bay pendant fixtures** in `exteriorShell` (visible in `Walk [FPS]` & `Exterior` Orbit, cleanly hidden in `Int Cutaway`!), safety pipe bollards around the finned step-down transformers, armored East Loot Room framing, and a physical **2N ATS / Online LiFePO₄ UPS Switchgear Bank** with live meters & red shunt-trip EPO mushroom button.
  - **Rust-Style 6-Slot Quick-Equip Tactical Belt (`#equip-belt` in `index.html`, `styles.css`, `js/movement.js`, `js/main.js`):** Added an interactive `[1]`–`[6]` bottom tactical equipment belt (**`[1] 📱 AI iPad`**, **`[2] ⚡ EMP Pulse`**, **`[3] 💉 Medkit`**, **`[4] 💧 Water`**, **`[5] 🟣 Signal`**, **`[6] 🎣 Rod`**) that physically swaps your 1st-person 3D held item in `drawFPSViewmodel()` — including a **sculpted 3D Handheld Tactical EMP Pulse Emitter** (obsidian receiver, cyan charge strip, titanium barrel, twin copper-wound Tesla induction rings & glowing arc core), 3D medical syringe, canteen, purple smoke flare & fishing rod! Press **`1`–`6`** or click a slot to equip; **Left-Click (in FPS)**, press **`[F]`/`[H]`/`[U]`/`[X]`/`[Y]`**, or click the active slot to fire/use (`60 FPS / 4.5ms / 18.4k dynV` & `0` console errors verified live inside ConEd Hall!).
- **Files touched:** `js/world.js`, `js/movement.js`, `js/main.js`, `index.html` (`?v=137`), `styles.css` (`?v=137`), `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`.

---

## Step 107 — Universal Default 3D Potted Plant Model (`addPottedPlant()`, `?v=136`)
- **What changed:**
  - **Reusable Botanical Plant Builder (`addPottedPlant(group, cx, floorY, cz, opts)` in `js/graphics.js`):** Replaced every lumpy green-ellipsoid potted plant across the game with one universal, high-craftsmanship 3D botanical plant model featuring a grounded contact shadow, multi-tier sculpted urn/pot (`terracotta`, `limestone`, `obsidian`, `aluminum`, `designer`, `ceramic`), river-pebble dark potting soil, curved fissured-bark woody trunks & forked branches (`TEX.treeBark`), and crisp double-sided alpha-cutout leaf-sprig cards (`TEX.leafBranch`) with sunlit depth gradients across 5 botanical styles (`olive`, `fiddle`, `boxwood`, `palm`, and compact multi-ring `succulent` rosettes).
  - **Upgraded All 9 Plant Locations (`js/world.js`, `js/story.js`):** Upgraded **Café Bellini** patio terracotta olive trees (with warm fairy lights), **40 Broad St** portal limestone boxwoods, **Apt 4B Loft** corner fiddle-leaf tree, **NYSE 11 Wall Lobby** limestone urn palms, **QuantInvests HQ 1F** obsidian corner ficus trees & all **1F/3F AI Agent cubicle desk succulents**, **Fulton Oculus Concourse** aluminum urn ficus trees, and the **HQ Interior Designer** `planter` catalog item (`0` console errors, `0 dynV` added, verified live at Café Bellini & QuantHQ!).
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/story.js`, `index.html` (`?v=136`), `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`.

---

## Steps 105 & 106 — Direct Showcase Jump Spots & Interactive 26-Item Facility Electrical Chain Telemetry Inspector (`?v=135`)
- **What changed:**
  - **Step 105 — Showcase Jump List Quick-Spots (`index.html`, `js/world.js`, `js/movement.js`):** Added 1-click **`🐂 Charging Bull (Rainy Noir)`** (`bullNoir`) and **`⛲ Bethesda Terrace & Angel`** (`bethesda`) buttons to `#interior-jumps`, and extended the `.jump-btn` handler in `js/movement.js` to automatically apply optional `preset` (`night`/`sunset`) and `weather` (`rain`/`clear`) showcase moods cleanly on jump.
  - **Step 106 — Live 4F QIIQ & ConEd Substation 26-Item Electrical Chain Inspector (`js/story.js`):** Added 7 physical 3D crosshair telemetry nodes (`FACILITY_CHAIN_NODES`) across **4F QIIQ Datacenter** (West/East 42U Dual 0U A/B Switched PDUs & Copper Grounding Busbar `#18/#22–23`, Overhead Yellow 400G OS2 Fiber Raceway `#20–21`, Perimeter CRAC Chillers & Glass Cold-Aisle Loop `#13–17`, Cobalt-Blue 480V 3-Phase Overhead Busway `#25`) and **ConEd Powergrid Substation** (13.8 kV Step-Down Transformer `#25`, 2N ATS / Online LiFePO₄ UPS / EPO `#24 & #26`). Aiming at any node displays live calculated kW draw, 80% continuous breaker margin, supply °C, 400G optical Tbps, and battery reserve in `#hw-inspector`, and pressing **`[E]`** pushes live telemetry to AI Companion iPad (`[C]`) and opens **`Roadmap [T]` directly onto Track #6 (`⚡ GPU Compute & Facility Electrical Chain`)** (`0` console errors verified live!).
- **Files touched:** `index.html` (`?v=135`), `js/world.js`, `js/movement.js`, `js/story.js`, `GEMINI.md`, `TODO.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`.

---

## Step 104 — `Int Cutaway` & `Exterior` Orbit 60-FPS Multi-Floor Optimization (`?v=134`)
- **What changed:**
  - **Ultra-Lean `drawHumanoidLOD()` (`js/main.js`):** Added a ~360-vertex humanoid LOD renderer (vs ~4,800 vertices for full sculpted limbs) used automatically in `Int Cutaway`, `Exterior` Orbit, and mid-distance views for HQ analysts/engineers, Café Bellini mobsters, and Hazmat scientists while preserving exact suit, fedora, hazmat visor, and seated/walking silhouettes.
  - **Multi-Floor `Int Cutaway` & Underground B1 Subway Culling (`js/main.js`):** Added floor-targeted HQ agent culling when `Int Cutaway` zooms onto a specific story (`orbit.dist < 42`) and skipped rebuilding the underground 3-car R142A B1 subway train (`~25k dynV`) when orbiting above street level (`orbit.targetY >= 2.0`).
  - **Live Verified Telemetry (`0` console errors):** Slashed **HQ `Int Cutaway`** from `74.5k dynV` → **`25.4k dynV` (`5.5ms`)**, **4F QIIQ `Int Cutaway`** to **`9.7k dynV` (`4.6ms`)**, and **Broad & Wall `Exterior` Orbit** from `72.9k dynV / 14.6ms` → **`41.3k dynV` (`7.1ms`)** — locking `Walk [FPS]`, `Int Cutaway`, and `Exterior` Orbit cleanly inside a 60 FPS budget.
- **Files touched:** `js/main.js`, `index.html` (`?v=134`), `GEMINI.md`, `TODO.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`.

---

## Step 103 — Nano Banana 5 Exterior Detail Pass & Refreshed Cinema README Trailers (`?v=133`)
- **What changed:**
  - **Rainy Noir Charging Bull Wet Cobble Reflections (`js/graphics.js`):** Extended `isRoadSurf` in `FS_SRC` with `inBullPlaza` (`X: -57.5..-33.5, Z: 125.5..150.5, Y: 0.18..0.30`), widened the warm amber `bullLampGlow` reach, and added rain-wet cobble darkening so puddles & amber Bishop's-Crook streetlamp speculars reflect directly underneath the cast-bronze Charging Bull.
  - **Central Park Gapstow Bridge & Bethesda Terrace Overhaul (`js/world.js`):**
    - Upgraded **Gapstow Bridge** (`X=36, Z=-418`) with solid rough-hewn schist spandrel side-walls framing a crisp hollow semicircular stone arch & shaded water vault passage, 4 rounded schist corner abutment bollards w/ sandstone capstones, and foreground mossy shoreline boulders & cattail reeds.
    - Rebuilt **Bethesda Terrace** (`X=-36, Z=-504`) into an authentic **5-bay carved sandstone arched arcade** (6 piers w/ plinths & capitals, semicircular stone arch ribs, open walkable center 3 bays w/ hanging brass globe lamps, recessed arched outer niches w/ stone rosettes, cornice frieze & upper baluster parapet) flanked on West & East by **grand twin walkable ascending sandstone staircases** (`floorZones` climbing from `Y=0.42` Plaza up to `Y=4.65` Upper Terrace) w/ raking balustrades & urn newel posts, plus a wider stepped granite Bethesda Fountain basin rim.
  - **Manhattan Streetscape & Harbor Skyline (`js/world.js`, `js/main.js`):** Added 4 grounded **USPS Navy-Blue Corner Mailboxes** on clear sidewalks (Café Bellini, Bowling Green, Wall & Broad, NYSE portico); upgraded **Staten Island Ferry (`M/V NEW YORK`)** to **twin angled navy-black exhaust funnels** w/ Barberi-orange collars & brass steam whistles; built **4 distant Brooklyn / Red Hook Ship-to-Shore Container Port Gantry Cranes** across the harbor horizon (`X=252..356, Z=268..348`); and added **7 animated circling harbor seagulls** (`camZ > 110`, distance-culled).
  - **Refreshed Unobstructed Cinema README Showcase Trailers (`assets/trailer.gif`, `assets/trailer-interiors.gif`, `assets/wall-street-3d-trailer.mp4`, `assets/wall-street-3d-interiors-trailer.mp4`, `README.md`):** Re-shot both exterior (`3.19 MB` GIF / `2.35 MB` 720p H.264 MP4) and interior (`2.97 MB` GIF / `2.36 MB` 720p H.264 MP4) trailers with an unobstructed cinema orbit camera showcasing Steps 99–103 (`0` console/WebGL errors, `5.1–5.2ms` CPU frame times verified live).
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/main.js`, `index.html` (`?v=133`), `assets/trailer.gif`, `assets/trailer-interiors.gif`, `assets/wall-street-3d-trailer.mp4`, `assets/wall-street-3d-interiors-trailer.mp4`, `README.md`, `TODO.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`.

---

## Step 102 — Built-In Curriculum Track #6: GPU Compute & Facility Electrical Chain (26-Item) + Modular JSON Importer (`?v=132`)
- **What changed:**
  - **Modular JSON Importer Support (`js/curriculum.js`):** Upgraded `CurriculumRegistry.normalize()` to natively adapt `{ id, title, description, modules: [{ lessons, quiz: { question, options, answerIndex } }] }` JSON curriculum packs alongside the existing `{ id, name, tasks }` schema, so community JSON packs paste straight into **`+ Add / Import Subject`** inside **`Roadmap [T]`**.
  - **Built-In Curriculum Track #6 (`personal_ai_hardware_26`):** Registered **`⚡ GPU Compute & Facility Electrical Chain (26-Item)`** with 5 progressive ranks, 5 tier quizzes (`Board & Silicon`, `Internal Power CRPS/PDB/VRM`, `Direct-to-Chip Cooling`, `42U & 400G Networking`, and `2N Facility Electrical Chain`), and 1F Workbench / 4F QIIQ landmark bindings.
  - **Downloadable JSON Pack (`docs/personal-ai-hardware-26.curriculum.json`):** Saved the standalone 5-tier JSON curriculum pack for easy sharing, remixing, and testing.
- **Files touched:** `js/curriculum.js`, `index.html` (`?v=132`), `docs/personal-ai-hardware-26.curriculum.json`, `TODO.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`.

---

## Step 101 — Tier-4 Glass Cold-Aisle Datacenter Overhaul & 26-Item 5-Tier Hardware/Electrical Blueprint (`?v=131`)
- **What changed:**
  - **26-Item, 5-Tier GPU Compute & Facility Electrical Blueprint (`docs/PERSONAL_AI_HARDWARE_BLUEPRINT.md`):** Replaced the draft spec with the full end-to-end 26-item 5-tier engineering manifest covering Board & Silicon (01–07), Internal Power Delivery (08–12), Thermal & Liquid-Cooling Loop (13–17), Rack & 400G Networking (18–21), and Rack & Upstream Facility Electrical Chain (22–26) with Utility-to-Silicon power path diagram and Wall Street 3D asset mapping.
  - **4F QIIQ Tier-4 Glass Cold-Aisle Datacenter (`js/world.js`):** Added **Glass Cold-Aisle Containment skylight canopies & open walkable sliding-door portals** (`Y=16.86m`), **bright-yellow overhead OS2 single-mode fiber raceways & cross-aisle bridges**, **cobalt-blue 480V 3-phase perimeter power busways**, **raised perforated brushed-aluminum cold-aisle airflow tiles**, **dual rear 0U Switched/Metered PDUs (Feed A Red & Feed B Blue) + vertical tin-plated copper grounding busbars** on all 8 racks, and **4 perimeter CRAC air-handling chillers w/ galvanized supply plenums & chilled-water manifold lines** (verified live in both `Walk [FPS]` at `60 FPS / 3.2ms / 9.7k dynV` and `Int Cutaway` with `0` console errors!).
- **Files touched:** `js/world.js`, `index.html` (`?v=131`), `docs/PERSONAL_AI_HARDWARE_BLUEPRINT.md`, `TODO.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`.

---

## Step 100 — Blueprint Executive Double-Pedestal Partner's Desk (`?v=130`)
- **What changed:**
  - **Reusable Architectural Desk Builder (`addExecutivePartnersDesk()` in `js/graphics.js`):** Built a blueprint-exact Wall Street Double-Pedestal Executive Partner's Desk helper featuring grounded contact shadows, twin symmetrical deep pedestals with 3-step architectural plinth bases, fluted corner pilasters, raised-panel wainscot outer flanks, recessed 2-bay rear guest modesty facade, wide knee-well pencil drawer with dual handles, graduated 3-drawer stacks (utility, box & double-height legal file) with mitered frame trim and true curved brushed-brass bail drop-pulls (`addLimbSegment`), and a 3-step overhanging cornice desktop inlaid with 3 recessed gold-tooled leather writing panels.
  - **All 3 Hero Desks Upgraded (`js/world.js`):** Replaced the **40 Broad St Apt 4B Home Trading Desk**, **QuantInvests HQ 1F Founder's Desk**, and **NYSE 2F Executive Office Partner's Desk** with custom-toned instances of `addExecutivePartnersDesk()`, preserving exact flush placement of every desktop prop (liquid-cooled Quant PC, dual VESA monitors, 75% keyboard, mini bull trophy, 3D AI iPad Desk Dock & emerald banker's lamp).
  - **HQ Interior Designer Catalog (`js/story.js`):** Added **`🏛️ Wall St Double-Pedestal Partner's Desk`** (`partners_desk`, `35 Scrap`, `+$75/s` HQ yield, paired with a brass emerald banker's lamp & executive leather chair) inside `QI HQ [B] → 3. Interior Designer 🎨` (verified live at locked `60 FPS`, `0` console errors!).
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/story.js`, `index.html` (`?v=130`), `TODO.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`.

---

## Step 99 — Nano Banana 4 Look-Dev & HQ 60-FPS Polish (`?v=129`)
- **What changed:**
  - **WebGL1 Shader & Texture Look-Dev (`js/graphics.js`):** Added an animated reflective **`isParkWater`** branch in `FS_SRC` for Central Park's Pond & Lake (2-wave wind ripples, Schlick Fresnel sunset/sky reflections, sun glint & shoreline bank AO), warm metallic Blinn-Phong speculars on cast-bronze statues & gold bullion (`isWarmMetal`), cool-cyan 4F QIIQ slate floor reflections (`is4FFloor`), Fort Knox overhead Federal Reserve spotlight pools (`fedPool`), and muted realistic brushed metallic bronze-gold **`TEX.fedGold`** ingots with deep cast shadows.
  - **3D Architectural & Sculptural Polish (`js/world.js`):** Upgraded **Gapstow Bridge** to an 18-segment smooth curved schist arch w/ continuous stone voussoir ribs & draped dark ivy; rebuilt **Bethesda Angel of the Waters** with `addLoftedSculpt()` draped bronze robe, 4 cherub pedestal figures, 3-tier swept feathered wings & 12 water curtains; added a lush **Central Park perimeter treeline** and stepped Art-Deco **CPW / Fifth Ave skyline** with clean `uvTile` scaling (zero moiré!) & twin San Remo/verdigris mansard crowns; upgraded the **Apt 4B Hidden Wall Safe** dial to a solid capped machined brushed-brass dial w/ hinge knuckles & T-handle; and added **Staten Island Ferry** warm upper cabin glow & waterline foam strips.
  - **HQ 1F Seated NS-5 Android GPU Caching & Lean Viewmodel (`js/main.js`):** Added `getCachedSeatedAndroidDraws()` (`uModelPosYaw` static GPU VBO for seated NS-5 torso/pelvis/legs, keeping only typing arms & head dynamic) and trimmed 1st-person viewmodel back-face tessellation — lifting QuantInvests HQ 1F from `49 FPS (20.6ms)` to a **locked `60 FPS` (`10.1–11.9ms`)**, Gapstow Bridge to `60 FPS (5.5ms)`, Bethesda Fountain to `60 FPS (4.8ms)`, and Fed Vault to `60 FPS (4.5ms)` with `0` console/shader errors!
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/main.js`, `index.html` (`?v=129`), `TODO.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`.

---

## Step 98 — Static GPU Mesh Caching (Locked 60 FPS) & Refreshed README Showcase Trailers (`?v=127`)
- **What changed:**
  - **Static GPU Vehicle, Crate, Bell & HQ Power Caching (`js/graphics.js`, `js/main.js`):** Added `getCachedVehicleDraws()` (baking sculpted vehicle models once into local-space static GPU VBOs drawn via `uModelPosYaw` for all `TRAFFIC_LANES` and parked `DRIVABLE_CARS`), `getCachedIdleBellDraws()` (zero `dynV` when NYSE Opening Bell is idle), static-cached world `lootCrates` (rebuilt only when a crate is looted), static-cached HQ 1F Battery Bank & LGF Backup Generator (leaving only 6 tiny SoC/running LEDs dynamic), and horizontal frustum culling + lean lenses on `TRAFFIC_SIGNALS`.
  - **Verified 60-FPS Telemetry:** Slashed rainy Broad & Wall St from `92.9k dynV / 46 FPS` down to **`22.6k–31.2k dynV` at a locked `60 FPS` (`6.8–9.9ms`)**, Apt 4B to **`7.3k–42.8k dynV / 60 FPS`**, and Central Park North to **`18.0k dynV / 60 FPS` (`4.8ms`)** with `0` console errors!
  - **Refreshed README Showcase Trailers (`assets/trailer.gif`, `assets/trailer-interiors.gif`, `assets/wall-street-3d-trailer.mp4`, `assets/wall-street-3d-interiors-trailer.mp4`, `README.md`):** Re-shot crisp exterior & interior animated GIFs (`3.30 MB` & `3.32 MB`) and 1280×720 H.264 MP4s (`0.96 MB` & `1.18 MB`) showcasing the Charging Bull, Rainy Wall St Noir & Café Bellini, Staten Island Ferry, Central Park Wilderness/Rowboat/Bethesda Fountain/Carriage, Step 97 Safe Lock-Picking, NYSE Opening Bell, R142A Subway, HQ 1F/4F QIIQ Datacenter & Sealed Fed Bullion Vault.
- **Files touched:** `js/graphics.js`, `js/main.js`, `index.html` (`?v=127`), `README.md`, `assets/trailer.gif`, `assets/trailer-interiors.gif`, `assets/wall-street-3d-trailer.mp4`, `assets/wall-street-3d-interiors-trailer.mp4`, `TODO.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`.

---

## Step 97 — Wall Street Safe Lock-Picking Mini-Game (Starter Seed Capital Heist, `?v=126`)
- **What changed:**
  - **4 Physical 3D Wall Street Safes (`js/world.js`):** Added sculpted grounded 3D safes to **40 Broad St Apt 4B** (recessed steel wall safe behind a hinged Bull Market oil painting on the South wall at `X=10.55, Z=95.44`), **NYPD 1st Precinct** (gunmetal-navy evidence safe w/ 3-spoke brass handle at `X=-41.4, Z=79.5`), and **B2 NYSE 11 Wall Sub-Cellar** (claw-footed cast-steel master bank safe w/ gold vault wheel & bullion at `X=15.8, Z=-10.1`), joining the existing **Café Bellini Syndicate Armored Safe** (`X=-42.6, Z=48.2`).
  - **Tactile Brass Combination Dial & 3-Tumbler Lock-Picking System (`SafeLockSystem` in `js/story.js`, `#safe-modal` in `index.html`, `styles.css`, `js/main.js`):** Added an interactive `290×290` HTML5 canvas brushed-brass combination dial supporting click-and-drag, mouse wheel, `[A]`/`[D]` / `←`/`→` (hold `[Shift]` for fine-tuning), and `[Space]`/`[Enter]` tumbler engagement; live **Acoustic Stethoscope** proximity warmth gauge; bobby-pin tension & snap risk (`3` pins + craftable `+1 Pin` for `15 Scrap`, `25s` tamper lockout); floating 3D `[E] TO CRACK` badges; and `SaveSystem` persistence.
  - **Lock-Picking Web Audio Foley & Ledger-Verified Heist Payouts (`js/graphics.js`, `js/story.js`):** Added `SoundFX.lockTick()`, `lockClick()`, `lockScrape()`, `lockBreak()`, and `safeUnlock()`; cracking safes awards `+$5,000`–`+$25,000` starter seed AUM, `+45`–`+200` Scrap, and bonus Electric Fuse / Green / Blue / Red Keycards logged directly into `PortfolioLedger` (`4/4` accounting invariants preserved; `0` console errors verified live!).
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/story.js`, `js/main.js`, `index.html` (`?v=126`), `styles.css` (`?v=126`), `TODO.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`.

---

## Step 96 — Rust-Style Natural Central Park Wilderness Overhaul (`?v=125`)
- **What changed:**
  - **6 New Natural Wilderness Textures (`js/graphics.js`):** Added `512×512` `TEX.parkGrass` (mottled olive-moss meadow turf w/ soil dapple & clover flecks), `256×256` `TEX.dirtTrail` (compacted sandy-brown gravel footpaths), `256×256` `TEX.schistRock` (fractured mossy Manhattan mica-schist rock), and 3 RGBA alpha-cutout flora textures: `TEX.pineBranch` (drooping evergreen spruce/pine needles), `TEX.meadowGrass` (feathery olive/gold grass blades + daisies/poppies/clover), and `TEX.cattails` (marsh reeds & fuzzy brown cattail heads).
  - **Wilderness Builders (`js/graphics.js`, `js/world.js`):** Added `addFoliageCard()`, `addConiferTree()`, `addMeadowTuft()`, `addCattailCluster()`, and `addTerrainKnoll()` — transforming Central Park with 7 rolling grassy & rocky schist hills, a weathered Rust wooden palisade survival overlook on Ramble Ridge, 18 towering evergreen conifers (`11–15m`), 120 wildflower & russet-fern meadow tufts, dense shoreline cattails & mossy schist boulders around The Pond & Lake, and deep reflective forest-slate water (`0` console errors verified live!).
- **Files touched:** `js/graphics.js`, `js/world.js`, `index.html` (`?v=125`), `TODO.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`.

---

## Step 95 — Central Park Interactive Life & Landmarks (`?v=123`)
- **What changed:**
  - **Drivable Loeb Boathouse Wooden Rowboat (`boat_cp_rowboat` in `js/movement.js`, `drawSculptedRowboat()` in `js/graphics.js`):** Added a sculpted cedar-and-forest-green clinker rowboat moored at Loeb Boathouse Dock (`X=64, Z=-561.5`) with zero fuel burn, animated dipping wooden oars, 1st-person bow view & 3rd-person chase cam, rowing freely across Central Park Lake (including directly under Bow Bridge's center arch!).
  - **Loeb Boathouse Lakeside Café Pavilion (`js/world.js`, `TEX.boathouseSign` in `js/graphics.js`):** Built the classic brick & heritage-green timber boathouse pavilion with verdigris copper roof, glowing veranda windows, bistro tables, `512×128` `TEX.boathouseSign`, and new **`Loeb Boathouse & Rowboat`** jump spot.
  - **Bethesda Terrace Arched Colonnade Overpass & Interactive Fountain Wish (`js/world.js`, `js/story.js`, `js/main.js`, `js/graphics.js`):** Added the sandstone Bethesda Terrace overpass with 3 warm hanging brass arcade globe lanterns, sparkling aqua fountain mist, and interactive **`[E]` Wishing-Coin Toss** (`SoundFX.fountainWish()`, animated golden coin arc & splash ring, `+40 HP / +40 H2O / +35% Comfort / -20 Rad` + `+$2,500` `PortfolioLedger`-logged Lucky Alpha).
  - **Bow Bridge Parabolic Cast-Iron Arches, Horse-Drawn Carriage & Park Joggers (`js/world.js`, `js/graphics.js`, `js/main.js`):** Added Bow Bridge's white cast-iron parabolic underside arch ribs & 4 corner urn finials, a sculpted animated **Central Park Horse-Drawn Victoria Carriage** (`drawCentralParkCarriage`) gliding along Central Park South, and **3 friendly park joggers/strollers** across The Mall, Gapstow Bridge & Bethesda Plaza (`60 FPS / 3.9ms` verified live!).
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/movement.js`, `js/story.js`, `js/main.js`, `index.html` (`?v=123`), `TODO.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`.

---

## Steps 89–94 — Visual Craftsmanship, 60-FPS `dynV` Pass, Central Park North, R142A Subway, Wall Street Noir Look-Dev & Trade Desk SL/TP (`?v=113–?v=122`)
- **Step 89 (NYSE 2F Opening Bell, Harbor/Street Cleanup, Staten Island Ferry, `qiBrand` & NYC Traffic Signals):**
  - Rebuilt **NYSE 2F Opening Bell Mezzanine** with animated smooth-lofted cast-bronze tulip bell (`drawOpeningBell()`), metallic multi-strike `SoundFX.openingBell()`, mahogany/navy balcony podium (`TEX.nyseBellPlaque`), crimson ring button, animated rosewood gavel, sculpted Studio Broadcast ENG Camera, raised East market board, sloped stair handrails, and sculpted armored 2F Green Keycard security door (`PortfolioLedger`-logged honorarium rewards).
  - Removed legacy Wall & Broad street-blocking `rustProps` cubes and upgraded Battery Park Harbor Pier & Zuccotti Park with grounded sculpted 20-ft corrugated ISO shipping containers (`addISOContainer`) + stone-ring campfire.
  - Rebuilt the moored **Staten Island Ferry (`M/V NEW YORK`)** with an 11-station smooth-lofted double-ended hull, open promenades, individual mullioned windows, twin Barberi-orange pilot houses, life-raft canisters, `TEX.ferrySign`, lattice radar mast & mooring lines.
  - Upgraded `TEX.qiBrand` to `1024×512` with zero clipping and official slogan **`WHERE THE QUANT INVESTS FOR YOU`**, and rebuilt all **NYC DOT Traffic Signals** with matte-black backplates, yellow 3-lens housings, sun-visor hoods, circular lit/unlit LEDs & offset pedestrian boxes.
- **Step 90 (Alpha-Cutout Leafy Trees & Manhattan Park Greenery):** Added `FS_SRC` alpha-cutout discard, `256×256` `TEX.treeBark` & RGBA `TEX.leafBranch`, `addLeafyTree()` & `addGreeneryShrub()`, upgrading all 20 street trees + adding 15 park oaks & shrubs across Battery Park, Bowling Green, Trinity Churchyard & Zuccotti Park.
- **Step 91 (Sealed Fed Vault Interior & 60-FPS `dynV` Culling/LOD):** Added South interior armored steel walls, pilasters, gold trim & coffered steel ceiling in `exteriorShell` inside Federal Reserve Vault (zero exterior `towerWin` visible!); added camera horizontal frustum culling, HQ floor culling, `drawAndroidHumanoidLOD()`, `drawVehicleLOD()`, sealed-vault culling & 1st-person body culling — slashing `dynV` from `284k` down to **`4.1k–30k dynV` (`60 FPS` / `2.5–6.9ms`)**!
- **Step 92 (Central Park North Expansion & R142A Subway Train):** Extended Manhattan north (`Z = -340..-660`) with **Central Park North** (The Mall American Elms, walkable stone-arched Gapstow Bridge & Pond, Bethesda Terrace & Angel of the Waters Fountain, The Lake & White Bow Bridge, Loeb Boathouse, Sheep Meadow, Billionaires' Row skyline, `#interior-jumps` & `(4)(5)` Subway stop); rebuilt the **B1 MTA R142A `(4)(5)` Subway Train** (stainless fluting, arched roof/HVAC, rubber-gasketed windows showing interior blue seats & grab poles, sliding doors + amber open lamps, circular `(4)` bullet + amber LCD, sculpted front/rear cabs) and shifted overhead arrival clocks clear of columns.
- **Step 93 (Nano Banana 3 Wall Street Noir Look-Dev Pass):** Enhanced `FS_SRC` rainy puddle mirror reflections (warm café coral-amber + streetlamps + Charging Bull Bishop's-Crook lamp + cyan HQ neon) & Art-Deco spire crown floodlighting; overhauled **Café Bellini** (forest-green enameled corner fascia, coral-amber neon `TEX.cafeSign`, crimson/green-valance awnings, twin doorway sconce globes, cantilevered `TEX.cafeBladeSign` & sculpted 2-over-2 limestone-lintel upper tenement windows); added 45°-angled `TEX.usFlag` facade flags, Charging Bull Bishop's-Crook streetlamp, and drivable **1940s Wall St Noir Sedan** (`type: 'noir'` w/ flush whitewall tires, flared fenders, chrome waterfall grille & round halogen pods).
- **Step 94 (Trade Desk Automated Stop-Loss & Take-Profit Bracket Orders):** Added persisted `stopLossPct` (`Off`/`-15%`/`-25%`) and `takeProfitPct` (`Off`/`+25%`/`+50%`) bracket controls inside `8. Live Trade Desk 📈` with automatic execution, AI Companion alerts, and `4/4` `PortfolioLedger` invariant verification.
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/movement.js`, `js/story.js`, `js/main.js`, `index.html` (`?v=122`), `TODO.md`, `PROJECT_STATUS.md`, `CHANGELOG.md`.

---

## Step 88 — Trade Desk Risk Controls, Passive Dividend Yield Ticks & Catalyst Education (`?v=112`)
- **What changed:**
  - **Configurable Exposure / Risk Cap Guard (`TradeDeskSystem` in `js/story.js`, `styles.css`):** Added persisted `riskCapPct` (`40% Safe` / `75% Balanced` default / `100% Max`), `getExposureStats()`, a color-coded live Exposure Bar with cap marker inside `8. Live Trade Desk 📈`, and pre-order blocking when an order would exceed the chosen Risk Cap.
  - **Passive Dividend Yield Ticks (`TRADE_DESK_ASSETS` & `TradeDeskSystem.tick()` in `js/story.js`):** Added realistic annualized dividend/coupon yields across all 6 tickers (`TLT 4.40%`, `JPM 2.45%`, `SPY 1.35%`, `QQQ 0.62%`, `NVDA 0.04%`, `TSLA 0.00%`) displayed as badges on each ticker card; active `LONG` positions earn passive dividend payouts every `15s` credited directly to Free Cash and logged as signed `PortfolioLedger` `AUM` entries (preserving 4/4 accounting invariants!).
  - **Contextual Finance Catalyst Playbook (`CATALYST_EDUCATION` in `js/story.js`):** Added a live educational brief tied to the active `MarketEventSystem` regime explaining the real-world macro mechanism (inverse bond-yield duration on `TLT`, multiple expansion, VIX correlation-1 flight-to-safety, dealer gamma hedging) and regime-specific risk discipline.
- **Files touched:** `js/story.js`, `styles.css`, `index.html` (`?v=112`), `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`.

---

## Step 87 — Nano Banana Architectural Signage Typography Overhaul & 4F Interactive ESD Hardware Bench Sync (`?v=111`)
- **What changed:**
  - **Nano Banana Look-Dev Signage Upgrade (`js/graphics.js`):** Guided by a custom Nano Banana 3-panel look-dev reference sheet, upgraded three key procedural signs to 4× higher POT resolution with generous margins and zero text overlap:
    - `TEX.mtaMap` (`256×256` → **`512×512`**): Matte charcoal-slate board, crisp Helvetica-style header, full row of circular NYC MTA route bullets (`4`, `5`, `2`, `3`, `A`, `C`, `J`, `Z`), framed Lower Manhattan peninsula landmass with Hudson/East River labels, orthogonal + 45° transit lines, and crisp station nodes (`City Hall`, `Fulton St`, `Wall St`, `Bowling Green`, `Broad St`, `South Ferry`).
    - `TEX.fultonBoard` (`512×128` → **`1024×256`**): Brushed-steel architectural frame around deep obsidian OLED display, golden-amber header + concourse subtitle, hairline dividers, and 3 generously-spaced departure rows with circular MTA route bullets and right-aligned amber ETAs + emerald `ON TIME` status badges.
    - `TEX.linuxFsWall` (`512×256` → **`1024×512`**): Eliminated the header/badge overlap; built a matte deep-slate datacenter wallboard with micro-grid, centered `/` root card branching into 7 generously spaced tree cards (`/bin`, `/etc`, `/var/log`, `/proc`, `/dev`, `/opt/quant`, `/home`) with indented child items, and a restrained 4-stage execution stack footer.
  - **4F Interactive ESD Server Construction Workbench Sync (`js/story.js`):** Added `HW_4F_BENCH_HITBOXES` covering 10 physical components on the open 4U `QIIQ-DGX` server chassis (`chassis4u`, `pcb`, `cpu`, `ram`, `nvme`, `gpuRig`, `psu`, `cooling`, `nic100g`, `localStack`) and extended `QuantHQSystem.raycastHardware()` to 4F (`Y = 14.0m`) so aiming at any component highlights it in 3D, shows live specs + mount status, and opens its matching Tier 1–4 Personal AI Hardware Lab on `[E]`.
- **Files touched:** `js/graphics.js`, `js/story.js`, `index.html` (`?v=111`), `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`.

---

## Step 86 — WebGL1 60-FPS Dynamic/Underground Culling, Buffer State Caching & Live Perf Telemetry HUD (`?v=110`)
- **What changed:**
  - **WebGL1 Buffer & Attrib Pointer Caching (`js/graphics.js`):** Extended `bindDraw()` and `drawDynamic()` with `_lastBoundBuf` and `_lastAttribBuf` caching (invalidated cleanly on `resetMainDrawState()` & `uploadGroup()`) to skip redundant `gl.bindBuffer()` and 5× `gl.vertexAttribPointer()` calls across consecutive dynamic passes.
  - **Zero-GC Persistent Dynamic Vertex Arrays (`js/main.js`):** Replaced per-frame temporary array allocations (`dyn`, `cargoBodyVerts`, `tv`, `bv`, `sv`, `evSmokeV`, `evBeamV`) with reusable module-level scratch arrays reset via `.length = 0`.
  - **Distance & Underground Culling Across All Step 85 High-Poly Props (`js/main.js`):** Added safe distance/floor culling to the Fed Reserve Vault Door & laser grid, Trinity Church & HQ Auto-Turrets, HQ 1F Modular Battery Bank & LGF Generator (culled outside HQ 1F/2F), HBHF sensor, 16F Chinook Crate, HQ AI Core, 4F QIIQ LEDs, ConEd & B2 Sewer Heavy-Fuse Switchgear, ConEd & Fulton Elite Crates, Floating Pickups, Cargo Crates, World Events, Sleeping Bag, 3D Stock Tickers, and Street Steam Vents — plus skipped surface-only `procDraws`, `geoState.draws`, `shellDraws`, `QuantHQSystem.draws*`, and `rustDraws` while deep inside sealed B2 Sewers (`bgSewer`).
  - **Live Click-to-Toggle WebGL1 Perf Telemetry HUD (`js/graphics.js`, `js/main.js`, `styles.css`):** Added `PERF_STATS` tracking live Draw Calls (`DC`), dynamic uploaded vertices (`dynV`), and EMA CPU frame time (`ms`); clicking `#perf-badge` toggles Compact vs. Detailed telemetry (persisted in `localStorage`); and fixed the `4F QIIQ` floor label (previously displaying `BRIDGE` above `Y=12m`).
- **Files touched:** `js/graphics.js`, `js/main.js`, `styles.css`, `index.html` (`?v=110`), `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`.

---

## Step 85 — Volumetric Billboard Steam/Smoke (`TEX.steamPuff`), Sculpted Dynamic/Underground Props & Review Polish (`?v=106–?v=109`)
- **What changed:**
  - **Volumetric Billboard Steam & Smoke (`js/graphics.js`, `js/main.js`):** Added `256×256` RGBA feathered multi-lobe cloud sprite `TEX.steamPuff`, updated `FS_SRC` output alpha to `uAlpha * tex.a`, and replaced blocky rotating steam/smoke cubes across ConEd street vents, B2 Sewers, Supply Signals, Airdrops, and Satellite wrecks with camera-aligned `pushCloudPuff()` billboards (including vertical-look `rLen < 1e-4` collapse guard).
  - **Sculpted Dynamic & Industrial Props (`js/graphics.js`, `js/main.js`, `js/story.js`):** Upgraded `addRecyclerModel()` (hopper funnel, twin grinding rollers, drive motor, scrap chute & E-stop control panel); added shared `drawAutoTurret()`, `drawTacticalCrate()`, and `drawHeavyFuseConsole()` helpers; sculpted the HQ 1F Modular LiFePO4 Battery Bank (5-segment SoC bar, red/blue binding posts, conduits & interactive `[E]` Electricity Grid trigger + 3D badge), LGF Backup Generator (tubular roll-cage, alternator, fuel tank & muffler), HBHF ultrasonic sensor, and quilted field Sleeping Bag.
  - **Underground, Elevator & Portal Polish (`js/world.js`, `js/movement.js`, `js/story.js`, `js/main.js`):** Sculpted brushed-steel 1F Blue / 2F Green / Fed Red keycard swipe terminals with flush aligned LEDs; relocated & rebuilt the B1 Fuse Breaker cabinet (`X = -3.6`, clearing the North Fulton tunnel pilaster) and synced all B1 waypoints (`m6_power`, Vinny, Briefcase, `projTag`); rebuilt B1 Maintenance Workbench, MTA Transit Kiosk, OMNY Vending Machines, LinkNYC 5G Kiosks, HQ 1F/3F/4F & DUMBO Express Elevator stations, B2 Sewer ladders/hatches/DWDM fiber racks/Don Sal drop table; added safe `aboveSpawn` (`z = 260.6`) for the solid Battery Park Harbor Outfall headwall; and removed remaining duplicate `[E]` prompt/badge tags.
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/movement.js`, `js/story.js`, `js/main.js`, `index.html` (`?v=109`), `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`.

---

## Step 84 — 1F Personal AI Hardware Workbench Tier-4 Overhaul, 12 Liquid-Cooled Cubicle PCs & 1F HQ 42U Server Racks (`?v=102–?v=103`)
- **What changed:**
  - **1F Personal AI Hardware Workbench (`QuantHQSystem.rebuild3D()` in `js/story.js` & `js/world.js`):** Replaced the yellow-panel PSU + rigid floating yellow broomstick with a realistic **80+ Titanium Modular Server PSU** (perforated honeycomb grille `TEX.grate`, top Titanium spec plate, IEC C19 inlet, red AC rocker switch, and naturally draped braided 24-pin ATX & `12V-2x6` GPU cables hugging the ESD mat); replaced the glowing cyan radiator wall w/ a **480mm finned dark-aluminum radiator** on steel brackets, **4 circular 120mm fans**, cylindrical acrylic coolant reservoir + D5 pump, CPU waterblock, and arched soft coolant tubes; upgraded the 12-layer server PCB (brass standoffs, multi-fin VRM heatsinks w/ copper heatpipes, CR2032 CMOS battery) & dual 3-slot Tensor GPUs (3 circular fans each, brushed backplates & Titanium NVLink bridge); elevated the `"QUANTINVESTS // CORE"` bench display cleanly above the PSU; and removed duplicate `[E]` badges from workbench & agent prompts.
  - **All 12 AI Agent Cubicle Desk PC Towers & Mechanical Keyboards (`js/world.js`):** Replaced every glowing-bar desk PC across 1F HQ (8 cubicles) and 3F Linux Floor (4 cubicles) via `addCubiclePCTower()` — machined aluminum feet, `TEX.pcFront` triple-120mm mesh intake panels, top magnetic dust mesh, and an open tempered-glass side showcase revealing internal ATX motherboard, 3× DDR5 RAM sticks, circular AIO CPU cooler + tube, horizontal 3-slot GPU & PSU shroud — plus upgraded all 12 cubicle keyboards to `TEX.keyboard`.
  - **1F HQ East-Wall Server Racks, Co-Lo Fiber Cabinet, Twin GPU Superclusters & Designer GPU Racks (`js/story.js`):** Replaced all giant teal/green/blue neon-rectangle cabinets with **Tier-4 42U enterprise racks** (`TEX.serverFront` 4U hot-swap NVMe/GPU blades, brushed 19" U-rails, chrome pull-handles, perforated rear doors, 2U ToR switches, cold-aisle grates, overhead cable ladder & chilled-water CDU pipes, and micro status LEDs).
- **Files touched:** `js/world.js`, `js/story.js`, `index.html` (`?v=102–?v=103`), `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`, `GEMINI.md`, `CONTRIBUTING.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.

---

## Step 83 — Apt 4B Custom Liquid-Cooled Quant Workstation PC, `TEX.pcFront` / `TEX.keyboard` & Sculpted Desk Peripherals (`?v=101`)
- **What changed:**
  - **Procedural Hardware Textures (`js/graphics.js`):** Added `512×256` `TEX.keyboard` (CNC aluminum 75% mechanical keyboard w/ individually shaded PBT keycaps, terracotta `ESC`, amber `ENTER` & subtle key-gap backlight) and `256×512` `TEX.pcFront` (honeycomb airflow mesh front panel w/ 3 glowing 120mm curved-blade intake fans, top front I/O & `QI // WORKSTATION` badge).
  - **Apt 4B Home Trading Desk Overhaul (`js/world.js`):** Shifted the PC tower cleanly left of the displays so `"QUANTINVESTS // CORE"` is 100% unobstructed; built an open tempered-glass showcase PC revealing ATX PCB, VRM heatsink, 4× DDR5 RAM sticks, circular AIO CPU pump block + dual braided tubes to top 240mm radiator, 3-slot GPU + 12VHPWR cable & PSU shroud; mounted both angled slim-bezel displays on a desk-clamped dual articulating VESA gas-spring arm; added `TEX.keyboard` + brass rotary knob + walnut wrist rest + coiled USB-C aviator cable, sculpted ergonomic wireless mouse w/ scroll wheel, desktop Audio DAC w/ brass dial, porcelain espresso mug w/ handle & saucer, angled smartphone Qi dock, and a miniature sculpted bronze Charging Bull trophy.
- **Files touched:** `js/graphics.js`, `js/world.js`, `index.html` (`?v=101`).

---

## Step 82 — Smooth-Lofted Arturo Di Modica Wall Street Charging Bull & Authentic Bowling Green Cobblestone Island (`?v=94–?v=100`)
- **What changed:**
  - **Continuous Smooth-Normal Lofted Mesh Helper (`addLoftedSculpt()` in `js/graphics.js`):** Added an arbitrary cross-section 3D lofted sculpture mesh builder with averaged outward vertex normals and smooth end-caps for organic cast-bronze statues.
  - **Sculpted Charging Bull & Bowling Green Traffic Island (`js/world.js`, `js/main.js`):** Rebuilt the Charging Bull from scratch into a continuous 18-ring coiled S-curve dark patinated cast-bronze sculpture matching the real Wall Street statue — wide braced diagonal front leg + all 4 lofted legs & flared cloven hooves planted on street-level Belgian-block cobblestones, towering arched withers, dropped turned bovine head with symmetric skull cross-sections (`yaw = +0.43`), deeply seated flush dark eyes & cast-bronze brows, full rounded-square snorting muzzle w/ flush nostrils & chin, smooth tangent-oriented upward-hooking bull horns, flared ears, high-arcing whip tail, and subtle rubbed golden-bronze rear patina; replaced the tiered circular pedestal with a street-level granite-curbed Bowling Green island ringed by rough-hewn granite boulders, matte-black bollards & twin flagpoles; and updated `activeWaypoint` in `js/main.js` to fade out the tall sky-beam within `26m` so it never spears through statues up close.
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/main.js`, `index.html` (`?v=94–?v=100`).

---

## Step 81 — Environment-Wide Anti-Cartoon Box-Resolution Overhaul (`?v=93`)
- **What changed:**
  - **Multi-Floor Shader Contact AO Expansion (`FS_SRC` in `js/graphics.js`):** Wired `inNYPD`, `inFDNY`, multi-floor `inDumbo` (1F `0.24m` & 2F `5.64m`), and multi-floor `inFul` (1F `0.22m` & 2F `4.02m`) into `floorCrease` contact AO and tailored interior fills so every interior story across Manhattan & Brooklyn grounds furniture seamlessly to its floor.
  - **QuantInvests HQ 1F/2F & 3F Linux Engineering Floor (`js/world.js`):** Upgraded 1F Reception & Pipeline pedestals with steel lectern legs, monitor arms & keyboards; replaced 1F Founder's Desk & 2-box chair with a recessed-kneehole walnut partner's desk & 5-spoke executive swivel chair; sculpted 1F Executive Ficus urn planters; rebuilt 3F East Production Server Cluster into **4 Tier-4 42U Linux Racks** (`TEX.serverFront`, cold-aisle floor grates, 19" U-rails, perforated rear doors, 2U ToR switches, overhead cable ladder & fiber drops) + welded-steel SysAdmin ESD bench & 5-spoke stool; sculpted 4 directory micro-rack monoliths, dual-leg Root NOC lectern, radial strut Kernel Holo-Table w/ angled touchpads, and exposed 3F ceiling steel trusses.
  - **NYSE 1F Trading Floor, 2F Executive Office, 11 Wall Lobby & 1F Gold Vault (`js/world.js`):** Added grounded shadows, monitor arms, keyboards & 5-spoke backrest stools to all 4 specialist pods; sculpted Art-Deco emerald banker's lamps; added brass Opening Bell arch yoke, walnut gavel & 3-leg broadcast tripod camera; upgraded 2F Executive Desk & 5-spoke leather chair; replaced Lobby marble block bench & cone palms with a carved 3-leg tufted-leather bench & multi-cluster limestone urn planters; upgraded 1F Vault server cubes into armored 42U HFT Server Racks w/ `TEX.serverFront` & slatted forklift bullion pallets.
  - **NYPD 1st Precinct & FDNY Engine 10 Firehouse (`js/world.js`):** Moved upper 2F–3F facades into `exteriorShell` for clean `Int Cutaway`; built NYPD anchored navy marquee w/ angled iron tie-rods, raised unobstructed fascia sign, fluted Desk Sergeant counter w/ brass witness rail & banker's lamp, case bulletin board, and grounded cast-iron & oak waiting bench (fixed floating slab); upgraded FDNY 6-over-6 stone-lintel bunkhouse windows, anchored red bay canopies, raised unobstructed fascia sign, flush brass fire pole w/ curved brass safety rail, Housewatch podium, open-cage turnout gear lockers w/ boots & helmets, and horizontal wall-mounted fire hose reels w/ brass nozzles.
  - **Federal Reserve Vault, Fulton Transit Hub Oculus & ConEd Substation (`js/world.js`):** Upgraded Fed Vault Security Booth (corner mullions, curved 3-monitor console, caged red dome beacon) & precision digital/brass bullion weighing scale; replaced Fulton Oculus rotated green tree cubes with multi-cluster ficus urn planters, sculpted West Espresso/Newsstand kiosk, East Info Desk & OMNY vending machines, and slatted oak benches; upgraded ConEd transformers with side cooling radiator fins, overhead oil conservator tanks & 4-skirt porcelain bushings.
  - **Brooklyn DUMBO Empire Stores Loft & Street Statues (`js/world.js`):** Upgraded DUMBO Espresso Bar (fluted pilasters, brass footrail, 4 stools, dual-group espresso machine, pastry case), sculpted 3-seat mid-century cognac-leather sofas, cast-iron trestle coffee tables, rafter-suspended bronze dome pendants, grounded 1F→2F staircase newel posts & 2F gallery pedestals; replaced the 2-box Charging Bull & cylinder George Washington statues with sculpted anatomical bronze statues on stepped granite plinths.
- **Files touched:** `js/graphics.js`, `js/world.js`, `index.html` (`?v=93`), `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`.

---

## Step 80 — 4F QIIQ Tier-4 Datacenter 42U Server Racks & ESD Server Construction Workbench (`?v=92`)
- **What changed:**
  - **Enterprise 4U Server Front Bezel Texture (`TEX.serverFront`, `512×256` in `js/graphics.js`):** Procedural brushed-steel rack ears, 8 hot-swap U.3 NVMe drive sleds w/ release latches & activity LEDs, OLED temp readout (`34°C OK`), hex-slot high-airflow GPU intake grille, and blue/coral liquid quick-disconnect ports.
  - **Tier-4 42U Datacenter Rack Architecture (`js/world.js`, `js/story.js`, `js/main.js`):** Replaced the open wire shelves & glowing neon blade slabs on HQ 4F (`Y=14.0m`) with 8 grounded 42U cabinets featuring perforated cold-aisle floor grates (`TEX.grate`), matte acoustic side panels, perforated rear exhaust doors, brushed 19-inch vertical U-rails, vertical rear redundant PDU strips, permanently mounted **2U 400GbE InfiniBand Top-of-Rack (ToR) leaf switches** w/ QSFP-DD transceivers, overhead slotted ladder cable trays w/ 480V copper busway ducts & bundled aqua/yellow optical fiber drops, and **chilled-water supply (blue) / warm-return (coral) CDU cooling manifolds** w/ brass shutoff valves piped directly from the twin CRYO cylinders. Mounted QIIQ rigs now render as sculpted 4U blades w/ `TEX.serverFront` bezels, twin chrome rack pull-handles, rear liquid-cooling hoses, and crisp blinking micro NVMe/InfiniBand LEDs.
  - **4F ESD Datacenter Server Construction & Rig Forge Workbench (`X=40.0, Z=61.4` in `js/world.js`, `js/story.js`, `js/main.js`):** Built a full welded-steel ESD workbench w/ lower storage shelf (spare 2U server chassis, 3000W PSU brick, OM4 fiber spool), anti-static mat w/ brass ground lug, an **open 4U AI server chassis mid-build** (dual-socket PCB, copper fin-stack CPU heatsinks, 8× DDR5 ECC RDIMMs, 4× sculpted GPU accelerators w/ one tilted mid-install, 4× mid-chassis cooling fans, redundant Titanium PSUs & braided EPS leads), multi-drawer SMD/SFP28 parts cabinet, digital multimeter, Rig Forge monitor, digital oscilloscope, soldering rework station, steel tool pegboard, cantilevered 5000K LED task light bar, ESD swivel stool, and floating 3D badges.
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/story.js`, `js/main.js`, `index.html` (`?v=92`), `CHANGELOG.md`.

---

## Step 79 — High-Detail 1024×1024 Manhattan Building Facade Windows & Apt 4B Industrial-Luxury Steel Loft Mullions (`?v=91`)
- **What changed:**
  - **1024×1024 Skyscraper Facades (`TEX.skyscraper` in `js/graphics.js`):** Upgraded every Manhattan procedural skyscraper from flat `256×256` squares (16× pixel boost!) to carved ashlar stone coursing, horizontal spandrel ledges, recessed pier ribs, stone header lintels + protruding windowsills w/ drop shadows, bronze sash frames + cross-mullions, diagonal glass sky reflections, partial venetian blinds & side curtains, warm golden executive offices w/ ceiling light strips & desk silhouettes, and cool fluorescent trading desks w/ glowing monitors.
  - **1024×1024 Beaux-Arts Limestone Towers (`TEX.towerWin`), 512×512 Modern Curtain-Wall Glass (`TEX.qiGlass`) & 512×512 Monumental Portico Glazing (`TEX.porticoGlass`):** Added carved Indiana limestone keystones, paired `6-over-6` double-hung sash windows, anodized aluminum curtain-wall sub-mullions, recessed office ceiling lights, and diagonal specular sky sheen.
  - **Apartment 4B Panoramic Steel Loft Windows (`js/world.js`):** Added slim black-steel vertical loft window mullions, upper horizontal transom bars, and recessed roller-shade valances framing the North, East, and NW panoramic views.
- **Files touched:** `js/graphics.js`, `js/world.js`, `index.html` (`?v=91`), `CHANGELOG.md`.

---

## Step 78 — 40 Broad St Apartment 4B Luxury Loft Architectural & Furniture Detail Overhaul (`?v=90`)
- **What changed (`js/world.js`):**
  - **Architectural Trim & Lighting:** Added dark-walnut baseboards, floor-edge shadow trim, crown molding, warm walnut panoramic window sills, exposed dark-walnut ceiling beams, and suspended brushed-brass linear pendant lights (`exteriorShell` cutaway-safe).
  - **Master Bedroom Suite:** Replaced the block platform bed with a framed woven bedroom rug, tapered walnut & brass-tipped legs, 5-channel tufted velvet headboard w/ brass reveal, folded duvet cuff, naturally draped crimson cashmere throw blanket (overhanging sides & foot), plump sculpted pillows + crimson/gold bolsters, **twin walnut nightstands** w/ brass drawer pulls, turned-brass drum lamps, glowing amber digital clock, stacked finance books, ceramic mug, and a **3-piece framed Wall Street gallery art triptych** lit by a brushed-brass picture light.
  - **Executive Trading Desk & Chair:** Added beveled walnut desktop, 3-drawer file pedestal w/ brass pulls, stitched leather desk mat, backlit mechanical keyboard, wireless mouse, dual aluminum monitor arms + slim bezels, obsidian mini-GPU tower, miniature brass bull trophy, espresso mug, and 5-spoke high-back executive swivel chair.
  - **Living Lounge & Espresso Kitchenette:** Sculpted a 3-seat mid-century sofa w/ walnut plinth, tapered legs & throw pillows, walnut coffee table w/ lower shelf, art books, brass tray & whiskey decanter/glasses, brass arc floor lamp, fluted walnut kitchenette island w/ Carrara marble top, chrome/brass espresso machine, fruit bowl, recessed stainless bar sink w/ brass gooseneck faucet, 2 velvet & brass counter barstools, backlit walnut glassware/spirits wall shelf, elevator foyer runner rug, and full-length brass-framed entryway mirror.
- **Files touched:** `js/world.js`, `index.html` (`?v=90`), `CHANGELOG.md`.

---

## Step 77 — Sculpted 40 Broad St Pre-War Residential Entrance Portal, Anchored Marquee Canopy & Apt 4B Loft Polish (`?v=89`)
- **What changed:**
  - **40 Broad St Ground-Floor Street Entrance (`js/world.js`, `js/graphics.js`):** Replaced the flat tan slab, floating black canopy box, and giant cyan cube at `40 Broad St` (`X=5.0, Z=86.0`) with a grounded pre-war NYC luxury residential entrance: granite threshold step w/ brushed-brass nosing & gold-trimmed welcome mat, fluted limestone pilasters & carved architrave, recessed warm-lit lobby vestibule, twin bronze-framed glass double doors w/ vertical brushed-brass push/pull handles, brass kickplates & 4-pane illuminated Art-Deco transom window, physically supported stepped marquee canopy anchored by twin angled forged-iron tie-rods + under-canopy downlights + procedural `512x128` `"40 BROAD STREET • RESIDENCES"` brass-trimmed marquee plaque (`TEX.apt40Sign`), flanking bronze Art-Deco wall sconces, sleek hand-height brushed-steel RFID/intercom call panel, and twin grounded limestone urn planters w/ sculpted boxwood topiaries.
  - **Upstairs Apt 4B Polish (`js/world.js`):** Upgraded the 4th-floor elevator portal (sliding bronze doors, brass lintel w/ floor readout, recessed steel call plate), executive swivel desk chair, turned-brass nightstand lamp, and sculpted multi-cluster indoor tree.
  - **Clear Entrance Interaction & 3D Badge (`js/story.js`, `js/main.js`):** Prioritized the 40 Broad St ground-floor lobby `[E]` prompt (`4.4m` radius) ahead of parked street cabs and added floating 3D badges (`🏢 40 BROAD ST LOBBY → APT 4B • ENTER [E]`).
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/story.js`, `js/main.js`, `index.html` (`?v=89`), `CHANGELOG.md`.

---

## Step 76 — Multi-Floor Contact AO & Baseboards + Sculpted Syndicate Vault, B2 Cellar Trapdoor, Credenza & Interactive 3D Hatch Badges (`?v=88`)
- **What changed:**
  - **Multi-Floor Floor-to-Desk/Wall Contact AO (`FS_SRC` in `js/graphics.js`):** Upgraded `contactAO` from ground-only (`Y=0`) to story-aware local-height `floorCrease` (`0.42 → 1.0` over `0.48m`) across Café Bellini, QuantHQ 1F/2F/3F/4F, NYSE 1F/2F, Apt 4B, Fed Vault, Fulton Oculus, B1 Subway & B2 Sewers so every desk, counter, safe, rack, and wall connects seamlessly to its floor.
  - **Café Bellini Architectural Baseboards & Crown Molding (`js/world.js`):** Added dark walnut baseboards, floor-edge shadow strips, and ceiling crown molding along all interior perimeter brick walls.
  - **Unmistakable Purpose-Built Props (`js/world.js`, `js/main.js`):** Replaced the mystery grey corner box with a sculpted antique **Syndicate Armored Safe** (floor shadow pad, 4 cast-iron feet, riveted corner rails, recessed door w/ gold pinstripe, brass hinges, vertical 4-spoke brass vault wheel, combination dial, nameplate, leather ledger & gold bars on top); replaced the flat yellow carpet slab with a recessed **iron-rimmed walnut B2 Cellar Trapdoor Hatch** (plank grooves, twin strap hinges, arched brass pull-ring & glowing amber keyhole); sculpted the **Walnut Co-Lo Fiber Credenza** on brass-tipped legs with paneled doors & cyan docking tray; and added live floating **3D interactive badges** for nearby `SEWER_ACCESS` hatches so players immediately see what is interactive.
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/main.js`, `index.html` (`?v=88`), `CHANGELOG.md`.

---

## Step 75 — Café Bellini Open-Concept Espresso Bar, Fixed Horizontal Footrail & Upgraded Human Character Rig (`?v=87`)
- **What changed:**
  - **Removed Divider & Accidental Vertical Brass Pole (`js/world.js`):** Removed the wooden divider wall (`X=-35.0`) and back shelf (`X=-34.2`) so Café Bellini opens cleanly straight through to Don Sal's emerald poker lounge, and replaced the accidental 8.2m vertical brass pole with a true horizontal brushed-brass bar footrail & floor-mount brackets.
  - **Sculpted Italian Espresso Bar Desk (`js/world.js`):** Upgraded the bar with brass-trimmed Carrara marble top, fluted mahogany pilasters, 4 brass-and-crimson-velvet swivel barstools, a sculpted brass & chrome dual-group Italian espresso machine (domed brass boiler crown, twin portafilters, steam wands, pressure gauge & warming demitasse cups), an open-frame brass pastry case filled with Sicilian cannoli & espresso tarts, and a vintage brass POS register.
  - **Realistic Human Character Rig Upgrade (`drawRustHumanoid()` in `js/main.js`):** Added a continuous trapezius/shoulder yoke eliminating detached shoulder spheres, tailored Italian suit V-lapels + silk tie knot + brass tie bar + folded pocket square + jacket buttons, and a sculpted human head & face (tapered jawline, ears, nose bridge, tapered hair, eyebrows, twin-lens gold-rimmed sunglasses, and tailored mustache).
- **Files touched:** `js/world.js`, `js/main.js`, `index.html` (`?v=87`), `CHANGELOG.md`.

---

## Step 74 — Café Bellini Interior Tufted Velvet Banquette Booths, Trestle Tables & Art-Deco Lamps (`?v=86`)
- **What changed:**
  - Replaced the placeholder red-brick booths, single-stub tables, rectangular table-lamp blocks, and flat cone pendants inside **Café Bellini** (`js/world.js`) with **sculpted 6-channel tufted crimson-velvet banquette booths** (walnut kickplate, rounded front seat bolster, top crest rail, brass upholstery studs & curved walnut end-wings), **twin cast-iron trestle tables** (flared T-feet, iron stretcher bar, brass-rimmed walnut tops, cream table runner & espresso cups), **sculpted Art-Deco brass bistro table lamps** (stepped base, turned stem, warm amber shade & glowing Edison bulb), **gold-framed wall art**, and **dark-bronze & brass ceiling pendant lamps** with glowing amber Edison globes.
- **Files touched:** `js/world.js`, `index.html` (`?v=86`), `CHANGELOG.md`.

---

## Step 73 — Café Bellini Sculpted Italian Sidewalk Bistro Furniture & Terracotta Olive Topiary Planters (`?v=85`)
- **What changed:**
  - Replaced the placeholder brown cube chairs and green cube planters flanking the **Café Bellini** entrance (`js/world.js`) with sculpted **wrought-iron & crimson-velvet bistro chairs** (4 splayed legs, iron footrest ring, arched spindle backrest), **3-claw brass-rimmed Carrara marble bistro tables** (with porcelain espresso cups, saucers & brass menu easels), and **twin terracotta & brass-banded olive topiary urn planters** (stepped granite plinth, tapered terracotta urn, dark potting soil, woody stems, 9-cluster sculpted olive foliage & warm micro fairy lights).
- **Files touched:** `js/world.js`, `index.html` (`?v=85`), `CHANGELOG.md`.

---

## Steps 71 & 72 — Verified Portfolio & Wallet Accounting Ledger (`9. Portfolio & Ledger 📒`) + Sequential 8-Phase Blueprint & Achievements (`🏆 8-Phase Blueprint`) (`?v=84`)
- **What changed:**
  - **Double-Entry Portfolio & Wallet Accounting Engine (`PortfolioLedger` & upgraded `TradeDeskSystem` in `js/story.js`, `index.html`, `styles.css`):**
    - Fixed Net Liquidation Value accounting (`NLV = Free Cash + Locked Margin + Unrealized Net P&L`) so opening a position never falsely makes HUD AUM look like a loss!
    - Added exact fee-inclusive (`5 bps`), non-recourse Trade Desk settlement math (`netPnl = Math.max(-size, grossPnl - fee)`, `returned = size + netPnl >= 0`, guaranteeing `returned - size === netPnl` & `grossWins - grossLosses === totalRealizedPnl` to the exact dollar!), explicit share count (`shares`), and `40`-trade history.
    - Added **Tab `9. Portfolio & Ledger 📒`** inside `QI HQ [B]` featuring a live **4/4 Mathematical Invariant Reconciliation Audit Bar** (`NLV_IDENTITY`, `TRADE_PNL_IDENTITY`, `WALLET_BOUNDS`, `RECEIPT_SIGS`), 4 multi-wallet KPI cards (`USD NLV/Cash/Locked`, `QIIQ/QST`, `Scrap/Exposure %`, `Peak NLV/Max Drawdown %`), live **NLV Equity Curve SVG**, full **Trade Performance Analytics** (`Win Rate`, `Profit Factor`, `Expectancy`, `Avg Win / Loss`, `Fees Paid`), filterable tabular transaction log (`ALL` / `TRADES` / `USD / AUM` / `QIIQ / QST` / `SCRAP`) with FNV-1a signed receipt IDs (`PLG-...`), and 1-click **`📄 Copy CSV`** + **`📋 Copy Signed JSON`** exports.
    - Added fixed 4-decimal `QIIQSystem.round4()` precision to eliminate IEEE-754 float drift and mirrored `QIIQ`/`QST`/M&A/Mission/Lesson transactions into `PortfolioLedger`.
  - **Sequential 8-Phase Evolution Blueprint & In-Game Achievements (`STORY_MISSIONS` 1→20 + `🏆 8-Phase Blueprint` in `Story [J]` + [docs/PROGRESSION_BLUEPRINT_WALKTHROUGH.md](docs/PROGRESSION_BLUEPRINT_WALKTHROUGH.md)):**
    - Reordered `STORY_MISSIONS` into a strictly sequential **20-step, 8-Phase progression** (fixing the endgame Mission 10 vs. B2 Sewers jump and adding tracked milestones for AI Hardware Lab, ConEd 2/2 Powergrid, 3F Linux/Cargo, 4F QIIQ, Brooklyn DUMBO, Live Trade Desk, Autonomous AI Core, and Tier-4 Sky-Spire) with 100% legacy save ID compatibility.
    - Added the **`🏆 8-Phase Blueprint`** tab inside `Story [J]` with overall progress bar, per-phase achievement badges, and 1-click **`📍 Pin`** + **`Jump →`** buttons.
- **Files touched:** `js/story.js`, `index.html`, `styles.css`, `docs/PROGRESSION_BLUEPRINT_WALKTHROUGH.md`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`.

---

## Step 70 — Nano Banana Anti-Cartoon Realism Pass (`?v=83`)
- **What changed:**
  - **Narkowicz ACES Filmic Tone Mapping, Procedural Micro-Grain & Vertical Weathering (`FS_SRC` in `js/graphics.js`):** Replaced the soft highlight rolloff with Narkowicz ACES Filmic + subtle `-13%` cinematic saturation pull, added lightweight world-space procedural micro-grain & vertical rainwater grime streaks so `TEX.solid` surfaces read with tactile stone/metal variation instead of flat plastic, deepened base contact AO (`0.42`), tightened specular highlights (`pow(..., 42)`), softened flat interior fills, and added subtle Fresnel reflections on QuantInvests HQ slate floors.
  - **Ruggedized Tactical AI iPad & Satin Titanium/Carbon 1st-Person Hands (`js/main.js`, `js/companion.js`):** Replaced the bright neon-cyan tablet perimeter with a rugged matte-obsidian tactical chassis + corner shock bumpers + dark-navy fine-grid HUD screen, and upgraded 1st-person NS-5 android hands from uniform bright white to satin matte-titanium plates over dark carbon-weave palms & gunmetal joints.
  - **Grounded NYC Vehicles w/ Under-Chassis Contact Shadows (`js/graphics.js`, `js/movement.js`):** Added dark under-chassis AO shadow pads beneath every bus, truck, fire truck, cab, cruiser, SUV & sedan; shifted NYC cabs to authentic weathered ochre yellow (`[0.78, 0.56, 0.10]`), darkened reflective car glass, and restrained headlamp/medallion emissive glare.
  - **Naturalistic Street Trees, Mullioned Café Bellini Windows & Moody 4F Industrial Ceiling (`js/world.js`):** Upgraded Manhattan street trees from smooth green balloons to forked dark-bark trunks + 4 wooden limbs + 9 irregular muted-olive leaf clusters with inner-canopy AO; replaced flat yellow Café Bellini windows with recessed dark-timber mullioned amber glass; and upgraded 4F QIIQ ceiling lights to dark steel cross-trusses + clean cool-white industrial linear fixtures & frosted ice-cyan CRYO cores.
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/movement.js`, `js/companion.js`, `js/main.js`, `index.html`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`.

---

## Step 69 — Built-In Curriculum Track #5: `📐 Constance Brown: Fibonacci Analysis (Ch. 1–6)` (`?v=82`)
- **What changed:**
  - **10-Lesson Interactive Fibonacci Analysis Track (`constance_brown_fib` in `js/curriculum.js`):** Added Connie Brown's complete Chapters 1–6 deterministic, risk-first curriculum inside **`Roadmap [T]`** with 5 custom mastery ranks (`Chart Apprentice` → `Swing Analyst` → `Confluence Desk` → `Risk Architect` → `Fib Strategist`) and 10 Wall Street landmark-paired lessons covering:
    1. Linear Y-axis scaling, `BODY_ONLY` / `CLOSE_ONLY` / `WICK_OHLC`, `{0.382, 0.500, 0.618}` & vertical `2.618` exclusion
    2. Support vs. Resistance non-interchangeability & 4:1 MTF ratio
    3. Origin Guards (Double Tops vs. `xyz` traps) & Mandatory Longest Real-Body Rule
    4. Rules A–D range selection & Backward Look-Back Validation (`+5.0` true-gap midpoint bonus)
    5. Nested `M50` Regime Test (`SYMMETRICAL` / `EXPANDING` / `CONTRACTING` / `MIXED`)
    6. Two-Tier `x1`/`x2` confluence, `EQ` reinforcement & `>= 2.5%` Acceleration Voids
    7. Outside odd-cent stops (`1/3/7/9`), `CONGESTION_TRIANGLE`/`STOP_RUN_CHOP` suppression, `>= 3:1` R:R, `8%` NAV cap & `30/50/20` tranches
    8. Mirror Geometry Boxes (with Deep-Tail), `AB = CD` Midpoint Scaling & strictly vertical `AB → X` expansions
    9. `AT_ZONE` vs `MID_AIR` signal gating, Diagonal Parallel Channels (`2.618 * W`), Speed Lines & Range-Based Time Cycles
    10. 9-Angle Gann Fan (`3.75°–86.25°`, `1×1` squaring) & deterministic read-only production guardrails
- **Files touched:** `js/curriculum.js`, `index.html`, `docs/ADD_CURRICULUM_SUBJECT.md`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`, `GEMINI.md`.

---

## Step 68 — `QIIQ` v3 Complete Optimization & Gameplay Suite (Chamfered 3D Bevel, Static GPU Rig Cache, Drag-and-Drop 4F Racks, Rack Skins, 4F Arcade, Rotating Flash Store & Wallet Adapter) (`?v=81`)
- **What changed:**
  - **True 3D Extruded Chamfered Dual-Bevel `QIIQ` Sculpture + Static GPU Buffer (`js/graphics.js`, `js/main.js`):** Added `addBeveledPath2D()` (8-facet octagonal chamfered cross-sections with mitered perpendiculars & end-caps), upgraded `addQIIQEmblem()` into a chamfered metallic-and-cyan-neon sculpture cached ONCE via `getQIIQStatueDraws()`, added lightweight `uModelPosYaw` (world-space rotation/translation) & `uQiiqPulse` (animated neon pulse + Fresnel cyan rim highlight) uniforms to `VS_SRC`/`FS_SRC`, and raised `inQIHQ` interior lighting cap from `15.2m` to `19.6m` so the entire 4F QIIQ Mining Floor receives crisp cyan interior fill!
  - **Static GPU Mesh Caching for 4F Mounted Rigs (`QIIQSystem.getRigDraws()`, `freeDraws()` in `js/graphics.js`, `js/story.js`, `js/main.js`):** Moved mounted ASIC mining blade chassis, faceplates, heatsink rails, and rack-skin trim overlays out of per-frame `dynG` into a cached static GPU buffer rebuilt only on buy/forge/move/skin changes — leaving only tiny pulsing LED strips and fan hubs dynamic!
  - **Drag-and-Drop 4F Racks, `+10%` Matching-Family Rack Set Bonus & 3 Unlockable Rack Finishes (`js/story.js`, `styles.css`):** Added HTML5 drag-and-drop & click-to-move rig rearranging across all 8 4F racks + `✨ Auto-Group Sets` button; placing `2+` rigs of the same family on a rack triggers **`🔥 +10% SET BONUS`**; added 3 visual 3D rack finishes (**Obsidian Stealth**, **Brushed Titanium `+4%`**, **Gold Bullion `+8%`**) rendered live on 4F racks!
  - **Interactive 4F Mini-Game Arcade (`🕹️ 4F Arcade` in `js/story.js`, `index.html`, `styles.css`):** Added two zero-dependency 60-FPS HTML5 Canvas mini-games (**`📈 Orderbook Flappy`** & **`◈ Hash Nonce Catcher`**) with mouse + keyboard (`Space`/`A`/`D`/Arrows) controls awarding 7-day Calibration `TH/s` boosts, `QST`, and `QIIQ`!
  - **Real Persisted 4-Hour Rotating Flash Store (`QIIQ_FLASH_WAVES` in `js/story.js`):** Replaced static timers with a real `localStorage`-persisted 4-hour `HH:MM:SS` countdown cycling across 3 distinct flash waves (**Wave I: Apex Vault**, **Wave II: Quantum Surge**, **Wave III: Syndicate Overclock**) + `🔄 Next Wave` preview toggle.
  - **Isolated Wallet & Receipt-Signing Adapter (`QIIQMockLocalAdapter` & `QIIQSystem.setAdapter()` in `js/story.js`):** Isolated all ledger transactions behind `QIIQSystem.adapter` with deterministic local FNV-1a receipt IDs (`QIIQ-...`), ready for a future opt-in Stripe/IAP backend swap without touching gameplay or WebGL.
  - **Minicopter `[Q]` Flight Keybind Fix (`js/main.js`):** Fixed `DriveSystem.activeCar.kind === 'heli'` → `DriveSystem.activeCar.category === 'air'` so pressing `[Q]` while flying any Minicopter cleanly descends instead of opening the QIIQ modal!
- **Files touched:** `js/graphics.js`, `js/story.js`, `js/main.js`, `index.html`, `styles.css`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`.

---

## Step 67 — `QIIQ` (`QuantInvests IQ`) Simulated Compute Mining, Flash Store, Rig Forge & 4F HQ Mining Floor (`?v=80`)
- **What changed:**
  - **Procedural 3D `QIIQ` Emblem Sculpture (`addQIIQEmblem()` in `js/graphics.js`) & `512×256` `TEX.qiiqWall`:** Faithfully modeled the user's 3D QIIQ design in WebGL1 — brushed-gunmetal outer split `'Q'` ring with curled lower-right hook, inner concentric crescent arc, piercing vertical titanium spine pillar, glowing electric-cyan neon tube channels, and twin arched support stand — rotating live on the 4F obsidian centerpiece plinth (`Y = 14.5m`).
  - **Dedicated 4F `QIIQ` Mining Floor inside QuantInvests HQ (`js/world.js`, `js/story.js`, `js/main.js`):** Added walkable `3F → 4F` glass-and-cyan stairs (West wall clear of 3F cubicles), extended the `1F → 3F → 4F` Express Glass Elevator (`[E]`), built panoramic glass walls, recessed cyan/violet fiber trenches, twin glowing liquid-immersion **CRYO Coolant** cylinders, giant `TEX.qiiqWall` hero wallboard, interactive **Mining & Allocation Terminal** (`[E]`), **Rig Forge & CRYO Console** (`[E]`), and **8 anodized-steel compute rack frames** (`4` West / `4` East × `4` shelf bays = `32` rig slots). Also raised `QuantHQSystem` upper-tier shells and `PowerGridSystem` rooftop Solar/Wind Turbine elevations cleanly above `Y = 19.55m`.
  - **`QIIQSystem` Simulated Tokenomics, Flash Store & Rig Forge (`[Q]` in `js/story.js`, `index.html`, `styles.css`):** Built a 100% offline-simulated, monetization-ready dual-token economy (`QIIQ` utility token + `QST` free-to-earn season token + `CRYO` coolant maintenance sink) with 60s block reward pools, `QIIQ / AUM / Scrap` allocation sliders, **Calibration Burst** (`+350 TH/s`, `7d` boost), **Daily Sprint** claim, RollerCoin-inspired dark-navy **Flash Store** (`-70%` Apex crimson bundle & 3 `-50%` rare blue bundles + `QST` Season Store), **Rig Forge** (`2×` identical merge: `Common → Uncommon → Rare → Epic → Mythic`), live 3D pulsing ASIC mining blades on 4F racks, `localStorage` persistence (`quantinvests_qiiq_v1`), rewards wired into **Desk Reviews** & **Cargo Crates**, and a monetization-ready JSON **Transaction Ledger**.
  - **Minor Fix (`js/story.js`):** Fixed Desk Review reward from unused `QuantHQSystem.fundCash` to `RoadmapSystem.netWorth` + `RoadmapSystem.syncUI()`.
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/story.js`, `js/main.js`, `index.html`, `styles.css`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`, `GEMINI.md`.
- **Verification:** `node -c` passed on all 8 JS modules (`ALL_JS_OK`). *(Live Hub-window browser screenshot pending after server restart.)*
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`, `?v=80`), click **`HQ 4F QIIQ Mining Floor`** (`4F QIIQ`) in the Jump List to see the rotating 3D QIIQ Sculpture & 8 compute racks, and press **`[Q]`** (or click **`◈ QIIQ [Q]`** / the hotbar balance slot) to explore **Mining & Split**, **Flash Store**, **Rig Forge**, **4F Racks**, and **Ledger & Plan**.

---

## Step 66 — Virtual AI Agent Cubicle Studio Office, Seated Typing AI Agents & `[E]` Manager Desk Reviews (`?v=79`)
- **What changed:**
  - **256×256 Office Cubicle & Live AI Code Screen Textures (`TEX.cubicleFabric` & `TEX.agentDeskCode` in `js/graphics.js`):** Added power-of-two woven industrial grey acoustic cubicle fabric with brushed-aluminum trim & pinned sprint sticky notes, plus a crisp live AI IDE/terminal monitor texture (`agent_main.rs • ● AI ACTIVE • cargo build --release [OK]`).
  - **12 Industrial Grey AI Agent Cubicles + Manager's "Performance Review Armory" (`js/world.js`, `js/story.js`):** Replaced the flat 1F and 3F HQ benches with **8 1F + 4 3F enclosed industrial grey acoustic cubicle bays** opening onto the central boss walkway — each equipped with brushed-aluminum frames, color-coded top status LED strips, aisle nameplate indicators, warm matte-oak L-desks with steel legs & drawer pedestals, dual widescreen code/quant monitors, glowing **RGB glass-panel mid-tower PCs**, backlit mechanical keyboards & mice, miniature potted desk succulents, coffee mugs, and ergonomic swivel chairs, plus a playful backlit **"Performance Review Armory"** display case on the 1F NW wall (Motivation Bat, EMP Wand & Review Clipboard) and aligned upper 3rd ultrawide monitors in `QuantHQSystem.built.workstations`.
  - **12 Seated Typing AI Agent Avatars + Live Floating 3D Status Nameplates + `[E]` Manager Desk Reviews (`NPCSystem.hqTraders` in `js/story.js`, `drawAndroidHumanoid()` / `drawRustHumanoid()` & `itemELayer` in `js/main.js`):** Populated all 12 1F & 3F cubicles with live **seated, typing AI Agents** (mixing NS-5 Positronic Androids and Quant Studio leads: `Agent-01 "Vista"`, `Elena Vance`, `Agent-03 "Solaris"`, `Agent-04 "Storm"`, `Agent-05 "Volt"`, `Marcus Chen`, `Agent-07 "Nexus"`, `Agent-08 "Sentinel"`, `Agent-09 "Cargo"`, `Linus Reyes`, `Agent-10 "Docker"`, `Agent-11 "Compiler"`) with floating 3D role/status badges and interactive **`[E]` Manager Desk Reviews** (`OVERCLOCKED ⚡`, `+15 Scrap` & `+$1,500 AUM` per 25s cooldown + AI Companion log feed).
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/story.js`, `js/main.js`, `index.html`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`, `README.md`, `GEMINI.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`, `?v=79`), click **`QuantInvests.com HQ`** (`MY FUND`) or **`HQ 3F Engineering Floor`** (`3F LINUX`) in the Jump List, walk down the central aisle between the grey AI Agent cubicles, and press **`[E]`** at any agent's desk (e.g., `Agent-01 "Vista"` or `Agent-08 "Sentinel"`) to run a live Manager Desk Review — verified live with `0` console errors!

---

## Step 65 — *I, Robot* NS-5 Positronic Android 3D Character Rig & 1st-Person Hands (`?v=78`)
- **What changed:**
  - **Sculpted NS-5 Positronic Android 3D Rig (`drawAndroidHumanoid()` in `js/main.js`):** Built a dedicated high-detail cybernetic android character rig inspired by *I, Robot*'s NS-5 units — featuring a smooth translucent pearlescent white/ice-blue humanoid cranium & sculpted jawline (with recessed icy-blue eyes, brow/nose contour, chrome acoustic ear plates & rear occipital nape telemetry slit), exposed chrome cervical spine & 4 dark hydraulic neck tendons, broad translucent pearlescent front breastplate (w/ glowing soft ice-blue positronic chest core) & twin dorsal scapula shells, an iconic **wasp-narrow exposed mechanical waist** (4-vertebrae articulated chrome spine + glowing blue dorsal telemetry nodes + dual angled hydraulic pistons & dark oblique cables), exposed dark gunmetal carbon-weave upper arms & thighs with slim chrome actuator struts, polished chrome shoulder/elbow/knee/ankle joints, sleek pearlescent white forearm gauntlets & shin greaves, and articulated two-piece android feet.
  - **Matching 1st-Person Viewmodel, Cockpit Hands & Bio-HUD (`drawFPSViewmodel()`, `drawVehicleInterior()` in `js/main.js`, `GEAR_PRESETS` & `HumanSimSystem` in `js/story.js`):** Added **`🤖 NS-5 Positronic Android`** (`id: 'ns5'`, `100% RAD • 45% PROJ`, default chassis) and upgraded the existing `hazmat` slot to **`🤖 NS-5 Rad-Sealed Android`** (`100% RAD • 35% PROJ`, keeping hostile patrolling blue Hazmat Scientists distinct) so existing saves see the NS-5 Android immediately on refresh. Also upgraded 1st-person hands holding the AI iPad, driver hands gripping vehicle steering wheels, and the `[O]` Bio-HUD hologram to match the pearlescent/chrome NS-5 aesthetic.
- **Files touched:** `js/main.js`, `js/story.js`, `index.html`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`, `README.md`, `GEMINI.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`, `?v=78`), press **`[V]`** (`3RD RUST`) to inspect the sculpted NS-5 Positronic Android from behind (and hold **`Alt`** or click `Exterior` to view the front face/chest), press **`[V]`** back to `1ST` to see the pearlescent android hands cradling your AI iPad, or press **`[K]`** (`GEAR`) to cycle all 5 outfits — verified live on Broad St in front of NYSE with `0` console errors!

---

## Step 64 — Sculpted Tactical RHIB Speedboat & High-Detail Waterfront Piers / Seawall (`?v=77`)
- **What changed:**
  - **256×256 Weathered Timber Pier Deck Texture (`TEX.pierDeck` in `js/graphics.js`):** Added a power-of-two weathered boardwalk timber plank texture with wood grain, nail heads, and plank seams for the Battery Park Main Harbor Pier and all 15 Hudson/East River finger piers.
  - **Sculpted Tactical Harbor RHIB Speedboat (`drawSculptedRHIB()` in `js/graphics.js`, `js/main.js`):** Rebuilt the Rust Harbor RHIB with conical stern pontoon end-caps, multi-section charcoal Hypalon sponsons with double black + rescue-orange rub-strakes, white grab-lines & D-ring patches, deep-V navy fiberglass hull & white chine, bow anchor locker, contoured center console with raked stainless-framed windshield, dual glowing cyan chartplotter MFDs, steering wheel + red throttle lever, twin bolster seats + seated live pilot when occupied in `3RD CHASE`, swept-back aluminum A-frame radar arch with spinning white marine radar dome, twin VHF whip antennas, Port/Starboard navigation lamp housings, orange rescue lifebuoy ring, twin sculpted 250HP outboards with cyan racing stripes & cavitation plates, and dynamic multi-ribbon foaming planing V-wake + central prop roostertail.
  - **High-Detail Waterfront Piers & Seawall Promenade (`buildCoastlineDetails()` & Battery Park Main Harbor Pier in `js/world.js`):** Upgraded the Battery Park Main Harbor Pier with `TEX.pierDeck` planking, a historic verdigris green-copper **Battery Park Pier Entrance Arch Pavilion** with warm lanterns, rubber dock fender bumpers, twin-horn cast-iron mooring bollards, timber boardwalk railings, bundled 3-pile timber fender dolphins wrapped in steel cable collars, ornate NYC cast-iron harbor globe lamps, orange rescue lifebuoy rings, brick + copper pier warehouse sheds on major finger piers, and layered granite shoreline rip-rap boulders.
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/main.js`, `index.html`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`, `README.md`, `GEMINI.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`, `?v=77`), jump to **`Battery Pier, RHIB Boat & Ship`** (`RHIB`), inspect the upgraded pier pavilion/bollards/fender dolphins, press **`[E]`** on the South finger dock to board the RHIB, and press **`[V]`** (`3RD CHASE`) + **`W` + `Shift`** to cruise at `43–51 KTS PLANING` — verified live with `0` console errors!

---

## Step 63 — Architectural Brooklyn Bridge & Brooklyn DUMBO Skyline Overhaul (`?v=75`)
- **What changed:**
  - **Architectural Brooklyn Bridge (`js/world.js`):**
    - Replaced opaque flat bridge side walls with low granite curbs + **open steel X-braced side trusses** (with invisible deck guardrails) revealing panoramic views of the East River ocean and bridges.
    - Sculpted **twin Pointed Neo-Gothic Lancet Arches** inside both granite suspension towers (7-step corbelled granite voussoirs, limestone keystones, projecting vertical buttress pilasters, stepped caisson collars & tiered Neo-Gothic cornice crowns).
    - Upgraded to **4 smooth 28-segment catenary main cables**, vertical suspender rods, and the **signature Brooklyn Bridge diagonal fan-stay cable web** radiating from both tower crowns down to the trusses.
  - **Backsight Brooklyn DUMBO Warehouses & Layered Brooklyn Skyline (`js/world.js`):**
    - Removed the flat horizontal yellow stripe slabs on all 3 DUMBO red-brick warehouses and replaced them with **`addDumboLoftWindows()`** (individual recessed cast-iron mullioned industrial loft windows, limestone sills & lintels, varied warm/neutral interior panes, plus rooftop brick bulkheads & cedar NYC water towers).
    - Added a 12-building layered **Brooklyn Heights & Downtown Brooklyn skyline backdrop** behind DUMBO Waterfront Blvd (waterfront brick annexes, mid-rise stepped towers, modern glass high-rises, and a slender dark-bronze **Brooklyn Tower** spire silhouette framed straight through the Gothic arches, `?v=75`).
  - **Federal Reserve Bank Entrance Clarity & Sculpted Bank Vault Door (`js/world.js`, `js/main.js`, `?v=76`):** Raised the `FEDERAL RESERVE BANK` plaque above the overhead blast canopy so it is 100% unobstructed from Liberty St, replaced the flat brown vault door slab with a sculpted brushed-titanium bank vault door (circular 6-spoke chrome/brass locking wheel, 8 horizontal chrome locking bolts, gold-bronze archway trim & glowing Red/Green lock status bar), and added a live floating 3D vault-entrance status tag explaining both entry paths (Red Keycard from NYSE 1F Gold Vault or stealth B2 Sewer Drainage Infiltration Grate).
- **Files touched:** `js/world.js`, `js/main.js`, `index.html`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`, `README.md`, `GEMINI.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`, `?v=75`) and click **`Brooklyn Bridge Deck`** in the Jump List (`Golden` + `Clear` or `Rain`) — verified live at `55–57 FPS` with `0` console errors!

---

## Step 62 — Rust Cargo Crates (`TEX.cargoCrate`, Library `src/lib.rs` & Binary `src/main.rs` 3D Crates, Workspace `Cargo.toml` Modal & 3F `cargo` CLI) (`?v=74`)
- **What changed:**
  - **256×256 Rust Cargo Shipping Crate Texture & Catalog (`TEX.cargoCrate`, `CARGO_CRATE_CATALOG` in `js/graphics.js`, `js/main.js`):** Turned all 30 3D `lootCrates` across Lower Manhattan, NYSE, Fed Vault, B1 Subway, B2 Sewers, Café Bellini, QuantHQ & Brooklyn DUMBO into textured **Rust Cargo Crates** (`RUST CARGO` red stencil, golden `R` cog emblem, `Cargo.toml • CRATE`, `crates.io` barcode) with color-coded glowing top seals (**Amber** = Library `src/lib.rs`, **Cyan** = Binary `src/main.rs`, **Emerald** = Tier-3 Elite `crates.io`) and real crates (`rand`, `serde`, `chrono`, `thiserror`, `log`, `tokio`, `reqwest`, `clap`, `rayon`, `quant_feed`, `orderbook_cli`, `fix_parser`, `market_sim`, `quant_alpha`, `wallst_engine`, `nvda_tensor_rs`, `hft_router`, `fed_vault_crypto`, `dumbo_node`).
  - **Interactive Cargo Crates Registry & Workspace `Cargo.toml` Inspector (`CargoCrateSystem` / `#cargo-modal` in `js/story.js`, `js/world.js`, `index.html`, `styles.css`):** Looting any 3D Cargo Crate (`[E]`) automatically adds it to your live Workspace `Cargo.toml` (`[dependencies]`) alongside all Scrap/Tech/GPU/Fiber/LGF/Water rewards. Open `#cargo-modal` via the new **`Cargo.toml`** Briefcase (`[Tab]`) slot to filter crates (`Library`, `Binary`, `Collected`, `In 3D World`), inspect `Cargo.toml` & `src/lib.rs`/`src/main.rs` snippets, pin uncollected crates in 3D, copy your live `Cargo.toml`, or run **`🚀 cargo publish`** to `crates.io` (`+15 Scrap`, `+$2,500 AUM` per crate, persisted in `wallst3d_cargo_v1`).
  - **Live `cargo` CLI Commands in 3F Bash Terminal (`EngFloorSystem` in `js/story.js`):** Added working `cargo --version`, `cargo new <name> [--lib]` (scaffolding real `Cargo.toml` + `src/lib.rs` / `src/main.rs` inside `this.vfs`), `cargo build` (compiling all collected world crates), `cargo run`, `cargo publish`, and `cargo list` — live-verified on `http://127.0.0.1:8123/` with **0 console errors** (`?v=74`).
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/story.js`, `js/main.js`, `index.html`, `styles.css`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`, `README.md`, `GEMINI.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`, `?v=74`), walk up to any 3D `RUST CARGO` crate (e.g., `tokio v1.41.0` on Brooklyn Bridge Deck or `dumbo` plaza) and press **`[E]`**, open Briefcase **`[Tab]`** → **`Cargo.toml`** → **`📦 Open Cargo Crates & crates.io`**, or run `cargo new my_library --lib && cargo build` in the 3F Bash Terminal!

---

## Step 61 — Nano Banana Look-Dev & 60-FPS WebGL1 Optimization Pass (`?v=70`)
- **What changed:**
  - **Zero-GC Reusable Dynamic Scratch Buffer (`drawDynamic()` in `js/graphics.js`, `js/main.js`):** Replaced all 10 per-frame `new Float32Array(...)` + `gl.bufferData()` allocations in `frame()` (`0` per-frame `Float32Array` allocations left in `js/main.js`) with an auto-growing `_dynScratch` buffer and `gl.bufferSubData()` uploads, eliminating GC pauses and GPU driver reallocations.
  - **WebGL1 State Caching (`bindDraw()` & `resetMainDrawState()` in `js/graphics.js`):** Cached enabled vertex attribute arrays, currently bound texture (`_lastBoundTex`), and `uAlpha` (`_lastBoundAlpha`) across main-pass draw calls, removing ~150+ redundant WebGL state calls per frame while resetting cleanly after `drawSkyDome()` and `drawRustOcean()`.
  - **Distance & Underground Culling + Idle Weather Canvas Skip (`js/main.js`):** Added floor/distance culling for B1 Subway train/signals, 20 moving traffic lanes, traffic signals, distant drivable cars, and off-block articulated NPCs (cutting dynamic CPU vertex work by ~55–75% indoors and underground), plus a `_dirty` gate in `WeatherFX.render()` so clear/underground frames skip 2D canvas clears completely.
  - **Nano Banana Look-Dev Visual Upgrades (`FS_SRC` in `js/graphics.js`, `js/world.js`):**
    - **Rain Neon & Streetlamp Puddle Reflections:** Mirrored QuantInvests cyan neon (`qiGlow`), Café Bellini crimson-amber spill (`cafeGlow`), and streetlamp pools (`lampPool`) directly into wet asphalt puddles during `Rain`.
    - **Winter Snow Atmosphere:** Added cool blue-silver winter atmospheric haze and crisper snow dusting on horizontal roofs, sidewalks, and bridges during `Snow`.
    - **DUMBO Loft Panoramic Windows, Timber Rafters & Dual Helipad Beacons:** Carved two wide mullioned riverfront window bays into the DUMBO Empire Stores West brick wall looking out over Manhattan across the East River, added exposed timber ceiling rafters (in `exteriorShell` for clean `Int Cutaway`), and added 4 warm amber inner touchdown lights alongside the 4 cyan corner beacons on the DUMBO Roof Helipad (`?v=70`).
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/main.js`, `index.html`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`, `README.md`, `GEMINI.md`.
- **How to test:** Hard-refresh (`Ctrl+Shift+R`, `?v=70`), toggle **`🌧️ Rain`** on Wall St / Broad St at **`Golden`** or **`Blackout`** to inspect cyan/amber neon puddle reflections, toggle **`❄️ Snow`** to see winter mist & roof snow, and jump to **`DUMBO Empire Loft & Café`** & **`DUMBO Roof Helipad (Mini)`** to see the panoramic Manhattan window views, timber rafters, and dual cyan+amber helipad beacons!

---

## Steps 57–60 — Complete v2 Backlog Release (Audio Volume Mixer, 2nd-Monitor Pop-Out & Printable Debrief, Dynamic Rain/Snow Weather, Enterable Brooklyn DUMBO Loft + Roof Helipad & Full Rust Temperature/Healing Rules)
- **What changed:**
  - **Step 57 — Independent Sound Volume Mixer Sliders & Second-Monitor Pop-Out / Printable Debrief (`js/graphics.js`, `js/companion.js`, `index.html`, `styles.css`):**
    - Added 4 independent persisted volume mixer channels (`SoundFX.mixer`: **Master**, **Game SFX**, **iPad Chimes**, **City Ambient** — `0%–150%`, saved in `wallst3d_audio_mixer_v1`) right inside `[C]` → `≋ Voice HUD`.
    - Added **`↗ Pop-Out`** in the AI Companion iPad top bar launching a live-synced second-monitor HUD window (`window.open()`, refreshing every `900ms` with Fund AUM, Rank, Scrap, 3F Linux progress, Weather/Time, Mission, Survival/Temp, `Rust_Human` Bio state & Live Announcements).
    - Added **`🖨️ Debrief`** generating a self-contained **Printable / Save-PDF Wall Street Session Debrief Report** covering AUM, Rank, Monuments, AI Hardware Lab, 3F Linux Tasks, Trade Desk Win Rate, Survival Vitals & Temperature, `Rust_Human` `ShowBodyAssembly` dump, and Recent Event Log.
  - **Step 58 — Dynamic Manhattan Weather Overlay & Shader Boost (`js/graphics.js`, `js/movement.js`, `js/main.js`, `index.html`, `styles.css`):**
    - Added a 1-click **`⛅ Clear` / `🌧️ Rain` / `❄️ Snow`** toggle button (`#btn-weather`, persisted in `wallst3d_weather_v1`) paired with a lightweight full-screen `#weather-canvas` precipitation renderer (`WeatherFX`, dimmed indoors and hidden underground in B1/B2).
    - Added `uWeatherWet` to `FS_SRC`: **Rain** amplifies outdoor wet-asphalt & bridge mirror reflections/glints and swells a new procedural `rain` bandpass stem in `SoundFX.amb`; **Snow** dusts upward-facing outdoor streets, sidewalks, roofs, and bridges with winter snow frost.
  - **Step 59 — Enterable Brooklyn DUMBO Empire Stores Loft, Waterfront Café & Illuminated Roof Helipad (`js/world.js`, `js/movement.js`, `js/story.js`, `js/main.js`, `index.html`):**
    - Opened the centerpiece red-brick Brooklyn DUMBO Empire Stores building (`X: 475..509, Z: -217..-173`) into a fully enterable 2-story loft with a `5.6m` arched West riverfront entrance, **DUMBO Roasters Waterfront Espresso Bar (`[E]` +20 HP, +85 Cal, +65 H2O, 100% Comfort & warmth)**, lounge seating, walkable staircase to the **2F Gallery Mezzanine** (with Tier-3 crate & bonus Optical Fiber), and a glowing cyan **Express Roof Elevator (`[E]`)** climbing to the walkable **Roof Terrace & Illuminated `"H"` Helipad (`Y = 22.4m`)**.
    - Parked a **3rd Drivable Rust Minicopter (`heli_dumbo_mini`)** on the DUMBO Roof Helipad overlooking both bridges, shifted the illuminated Clocktower Crown to the North roof terrace for 360° approach clearance, added `inDumbo` warm interior lighting in `FS_SRC`, and added **`DUMBO Empire Loft & Café`** (`LOFT`) & **`DUMBO Roof Helipad (Mini)`** (`HELI`) jump buttons.
  - **Step 60 — Full Rust Temperature (`°C`), Cold/Wetness & Strict Healing / Starvation / Dehydration Rules (`js/story.js`, `index.html`, `styles.css`):**
    - Wired **`GEAR_PRESETS[].cold`** (`Hazmat +50%`, `Tactical +34%`, `Exec Suit +22%`, `Metal Plate -16%`) with time-of-day (`Blackout` chill), `activeWeather` (`Rain -7°C`, `Snow -15°C`), waterfront chill, Zuccotti campfire warmth, and indoor shelter warmth (`Apt 4B`, `HQ`, `Café Bellini`, `DUMBO Loft`) into a live **`#vb-temp`** HUD badge (`🌡️ / ❄️ COLD / 🥶 FREEZING`).
    - Implemented authentic Rust vitals rules: thirst draining faster than hunger, starvation (`0 Cal`) / dehydration (`<25 H2O`) / freezing (`<0°C`) HP drain, and strict passive healing (`Cal > 100`, `H2O > 40`, `Rad < 25`, `Temp ≥ 10°C`, no bleed, `≥ 10s` post-damage cooldown, scaling up to `~7×` at `100%` Comfort and `+50%` at full calories), synced into `HumanSimSystem` (`?v=69`).
- **Files touched:** `index.html`, `styles.css`, `js/graphics.js`, `js/world.js`, `js/movement.js`, `js/story.js`, `js/companion.js`, `js/main.js`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`, `README.md`, `GEMINI.md`.
- **How to test:** Hard-refresh (`Ctrl+Shift+R`, `?v=69`) and test: (1) **`[C]` → `≋ Voice HUD`** 4 volume mixer sliders + **`↗ Pop-Out`** & **`🖨️ Debrief`**; (2) **`⛅ Clear` → `🌧️ Rain` / `❄️ Snow`** weather toggle & live `#vb-temp` temperature badge; (3) **`DUMBO Empire Loft & Café`** & **`DUMBO Roof Helipad (Mini)`** Jump buttons to drink waterfront espresso, ride the Roof Elevator, and fly the 3rd Minicopter back over Brooklyn Bridge!

---

## Step 56 — 3D/HUD Human Anatomy & Behavior Inspector (`HumanSimSystem`, `[O]` + Dockable Mini Bio-HUD)
- **What changed:**
  - **Interactive 3D Hologram Anatomy Stage (`HumanSimSystem` / `#human-sim-modal` in `js/story.js`, `index.html`, `styles.css`):** Inspired by `sisovin/Rust_Human`, added an interactive 3D orbitable/clickable holographic human inspector (`[O]` hotkey, `🧬 Bio [O]` HUD button, and quick-launch inside Briefcase `[Tab]` Vitals) featuring **Auto-Spin**, **X-Ray Organs** (pulsing brain, BPM-synced beating heart, breathing lungs, calorie-colored stomach & spine vertebrae), **Gear Shell** synced to `GEAR_PRESETS`/NPC attire, **Pose modes** (`Live`, `Idle`, `Sprint`, `Crouch`), and a real-time **ECG waveform** + `BPM / RESP / TEMP / STRESS` strip.
  - **Struct-Based Anatomy Tree & `ShowBodyAssembly` Output (`HUMAN_ANATOMY_GROUPS`):** Full clickable `struct Human` hierarchy (`Head` → Cranium, Eyes, Ears, Nose, Mouth & 32 Teeth; `Torso` → Heart, Lungs, Stomach, Spine; `LeftHand` / `RightHand` → Arm, Palm, 5 Articulated Fingers; `LeftLeg` / `RightLeg` → Thigh/Knee, Foot & 5 Toes), live part integrity & armor coverage telemetry, formatted Rust **`ShowBodyAssembly`** dump with 1-click Copy, and a **Survival Sync** tab linking directly to `SurvivalSystem` (with 1-click Gear/Water/Medkit actions).
  - **6-Category `HumanBehavior` Engine & 3D World Link (`HUMAN_BEHAVIORS`, `js/main.js`, `js/world.js`):** Implemented 18 runnable trait actions across **Instinctual**, **Emotional**, **Social**, **Cognitive**, **Learned**, and **Cultural** categories that animate the 3D hologram, update heart rate/stress (with light stamina/comfort/calorie feedback on the player), stream Rust-style trace logs, and project a live **3D holographic bio-scan ring** around the inspected subject (You, Nearest NPC, Don Sal, Elena Vance, Linus Reyes, or Hazmat Scientist) right inside the WebGL scene (`frame()`).
  - **Dockable Mini Bio-HUD (`#human-mini-hud`) & Persistence:** Added a one-click **`📌 Pin Mini Bio-HUD`** overlay showing a live color-coded anatomical silhouette, BPM, O2, stress, and auto-detected `HumanBehavior` state while exploring Lower Manhattan (persisted via `wallst3d_humansim_v1`; registered in `isModalOpen()` / `closeAllModals()`; cache-busted assets bumped to `?v=67`/`?v=68`).
- **Files touched:** `index.html`, `styles.css`, `js/story.js`, `js/world.js`, `js/main.js`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`, `README.md`, `GEMINI.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), press **`[O]`** (or click **`🧬 Bio [O]`**), drag to orbit the 3D hologram, click anatomical parts, switch subjects (e.g. **You**, **Don Sal**, **Hazmat Sci**), view **`📜 ShowBodyAssembly`**, trigger **`360° 3D Spatial Bio-Scan`** or **`Autonomic Box Breath`**, and click **`📌 Pin Mini Bio-HUD`** or **`👁️ 3D Body [V]`**.

---

## Step 55 — Pro Quant Linux Ops Expansion (12 Tasks, Live Pipes & File Redirection `>`/`>>`, `systemd`/`ss`/`curl`/`free`, Pro Cheat Sheet Tab & 4th Curriculum Track)
- **What changed:**
  - **Expanded 3F Bash Shell (`EngFloorSystem` in `js/story.js`):** Added real-world Wall Street Quant Linux production commands (`free -h`, `du -sh`, `top`/`htop`, `ip a`/`ifconfig`, `ping`, `ss -tulnp`/`netstat`, `curl`, `ssh`, `systemctl status|restart`, `journalctl`, `wc -l`, `sort`, `uniq`, `echo`, `env`/`export`, `history`, `chown`, octal `chmod 600/644/700/755`) plus live **`>` / `>>` stdout file redirection** writing directly into the virtual Linux filesystem!
  - **12 Progressive Engineering Floor Tasks (+30% Permanent HQ Yield):** Added 4 advanced Pro Quant Ops tasks (**#9** `chmod 600` private key hardening, **#10** `free -h` ECC RAM + `ss -tulnp` socket audit, **#11** `curl /health` + `sudo systemctl restart quant-router`, and **#12** piped `grep ERROR > /tmp/errors.txt` or `| wc -l` incident export), upgrading 12/12 Principal Quant Systems Architect certification to a permanent **`+30% HQ Engineering Yield`**.
  - **4th Interactive Study Tab (`⚡ Pro Quant Ops & Cheat Sheet` in `index.html`, `js/story.js`):** Interactive playbooks for Octal Permissions (`r=4,w=2,x=1`), Pipes/Redirection/Chaining, PREEMPT_RT 100GbE Wall Street Linux, and `systemd`/`journalctl`/`ss` auditing with 1-click `▶ Run in Bash` buttons.
  - **Built-In 4th Curriculum Track (`🐧 Linux Systems & Quant DevOps` in `js/curriculum.js`):** Added an 8-lesson, 5-rank interactive Linux track (`Shell Intern` → `Principal Quant CTO`) directly inside `Roadmap [T]` with defensive rank fallbacks in `RoadmapSystem.syncUI()`.
  - **`3D Brain Space` Default for QuantInvests Pipeline (`9830c45` in `js/pipeline.js`, `index.html`):** Made **`3D Brain Space`** the active default view whenever opening **`Pipeline [P]`** (with automatic `requestAnimationFrame` `resize3D()` sizing on first open; assets bumped to `?v=68`).
- **Files touched:** `js/story.js`, `js/curriculum.js`, `js/pipeline.js`, `js/main.js`, `index.html`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`, `README.md`, `GEMINI.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`, `?v=68`), jump to **`HQ 3F Engineering Floor`** (`3F LINUX`), press **`[E]`** on the Kernel Holo-Table to test Tasks #9–#12 & **`⚡ Pro Quant Ops & Cheat Sheet`**, press **`[T]`** (`Roadmap`) to switch to **`🐧 Linux Systems & Quant DevOps`**, and press **`[P]`** to open straight into **`3D Brain Space`**!

---

## Step 54 — Dedicated 3F Linux & Systems Engineering Floor inside QuantInvests HQ (Interactive Bash Terminal, Virtual File System & 8 Engineering Tasks)
- **What changed:**
  - **Brand-New Walkable 3rd Story inside QuantInvests.com HQ (`Y = 9.0m..13.8m` in `js/world.js`, `js/graphics.js`, `js/main.js`, `js/story.js`)**:
    - Built a full dedicated **3F Linux & Systems Engineering Floor** right above the 2F Glass Catwalk Atrium, accessible via a walkable **2F → 3F Steel & Emerald-LED Staircase** (NE stairwell cutout + emerald glass guardrails), a glowing **1F ↔ 3F Express Glass Elevator (`[E]`)** in the NW bay, and a new **`HQ 3F Engineering Floor`** (`3F LINUX`) Jump List spot (`SPOTS.qiHQ3F`).
    - Added 2 new `512×256` procedural textures (`TEX.linuxFsWall` — Root `/` File System Hierarchy & Kernel → Shell → Quant Apps stack; `TEX.linuxTermScreen` — live emerald-phosphor Bash terminal) and expanded `inQIHQ` interior lighting to `Y < 15.2m`.
    - Furnished **4 interactive 3F Engineering Bays** + **2 live 3D Systems Engineers** (`Linus Reyes`, `Priya Nair`):
      1. **Bay 1 (South Wall):** Giant `14.8m × 3.7m` **Linux File System Tree Wallboard**, 4 glowing Directory Node Pillars (`/etc`, `/var`, `/home`, `/proc`), and interactive Root `/` Console (`[E]`).
      2. **Bay 2 (West Wing):** **Bash Command-Line Dev Pod** (8 dual-sided workstations with mechanical keyboards, emerald desk spine & ergonomic chairs).
      3. **Bay 3 (East Wing):** **4 Linux Production Cluster Blades (`quant-node-01..04`)** + SysAdmin Ops Terminal (`[E]`).
      4. **Bay 4 (Center Hub):** **Linux Kernel Holo-Table** with levitating emerald Kernel Core orb (`[E]`).
    - Shifted HQ Tier 1–4 rooftop structures and `PowerGridSystem` rooftop solar panels / wind turbines cleanly above the new `Y = 14.0m` 3F roof (`exteriorShell` pops off cleanly in `Int Cutaway`).
  - **Interactive Bash Shell, Virtual Linux File System & 8 Progressive Tasks (`EngFloorSystem` / `#eng-modal` in `js/story.js`, `index.html`, `styles.css`)**:
    - Built a real interactive simulated Linux shell (`quant@wallst-hq:~$`) supporting **all 20 essential commands** (`pwd`, `ls [-la]`, `cd`, `mkdir`, `touch`, `cp`, `mv`, `rm`, `cat`, `less`, `tail`, `head`, `grep`, pipes `|`, `find`, `chmod`, `sudo`, `apt`, `ps [aux]`, `kill`, `df [-h]`, `man`, plus `tree`, `uname`, `whoami`, `&&`, command history `↑`/`↓`, and 1-click Quick-Run chips).
    - Created **8 progressive tasks** covering **Linux Basics & File System (`/` → `/etc`, `/var/log`, `/home/quant`, `/bin`, `/proc`, `/tmp`)** and **20 Must-Know Linux Commands** (including isolating `PID 4092 rogue_arb_bot` via `cat /var/log/trading.log | grep ERROR`, finding hidden `.alpha_key`, `chmod +x deploy.sh`, `kill 4092`, `df -h`, `sudo apt update`, and `man`), awarding Scrap, Tech, NVDA GPUs, Optical Fiber, AUM, and a permanent **`+20% HQ Engineering Yield`** buff on 8/8 certification (persisted in `localStorage`, assets bumped to `?v=65`).
    - Included dedicated **`🌲 Linux File System Tree (Video 1)`** and **`📚 20 Must-Know Commands (Video 2)`** interactive study tabs inside `#eng-modal`.
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/story.js`, `js/main.js`, `index.html`, `styles.css`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`, `?v=65`), click **`HQ 3F Engineering Floor`** (`3F LINUX`) in the Jump List (or take the 1F Express Elevator / 2F NE stairs), walk up to the Central Kernel Holo-Table, press **`[E]`**, and type real Linux commands (`pwd && ls /`, `cat /etc/quant.conf`, `cat /var/log/trading.log | grep ERROR`, `ps aux`, `kill 4092`) or click Quick-Run chips to complete all 8 engineering tasks!

---

## Step 53 — Nano Banana Look-Dev WebGL1 Graphics & Shader Upgrade (Anisotropic Filtering, Wet-Asphalt Reflections, Aerial Scattering, Stylized Cloud Ribbons & Glass Fresnel)
- **What changed:**
  - **Anisotropic Texture Filtering (`makeTex()` in `js/graphics.js`):** Enabled `EXT_texture_filter_anisotropic` (up to `8×`) across all procedural textures, eliminating grazing-angle blur on asphalt lane lines, zebra crosswalks, granite sidewalks, and bridge decks.
  - **Wet-Asphalt Specular Sheen & Micro-Puddle Reflections (`FS_SRC` in `js/graphics.js`):** Added an organic 2-octave procedural puddle roughness mask on outdoor streets & bridge decks (excluded cleanly from all interiors) with grazing Schlick Fresnel sky/sunset reflections and tight sun glints.
  - **Directional Golden-Hour Aerial Perspective & Height Fog (`FS_SRC`, `js/main.js`):** Uploaded `uSunGlowCol` to the main world shader so distant fog scatters warmly toward the sun with subtle altitude falloff—giving One WTC and the Lower Manhattan skyline a backlit golden-hour atmosphere.
  - **Stylized Layered Sunset Cloud Ribbons (`SKY_FS_SRC`):** Upgraded sky-dome clouds into sweeping terraced cloud ribbons with bright backlit golden undersides and dusky violet shaded tops.
  - **Skyscraper Glass Fresnel, Deeper Contact AO & Dead-Branch Removal (`FS_SRC`):** Added grazing sky/sunset Fresnel reflections + specular glints on dark window glass panes, deepened base wall/pier contact AO (`0.76 → 0.58`) with cool shadow-side bounce contrast, expanded Golden Hour streetlamp pools, and removed the unused legacy `isWater` fragment branch (superseded by Step 50 `oceanProg`) for lower per-pixel GPU register pressure (assets bumped to `?v=64`).
- **Files touched:** `js/graphics.js`, `js/main.js`, `index.html`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`, `?v=64`), jump to **`Brooklyn DUMBO Plaza`** or **`QuantInvests.com HQ`**, and toggle **`Golden`**, **`Overcast`**, and **`Blackout`** to inspect the glistening wet-asphalt reflections, backlit golden-hour skyline haze, crisp anisotropic street markings, stylized sunset cloud ribbons, and glass reflections!

---

## Step 52 — Tiered AI Companion iPad Event Sound Alerts & 3D/HUD Urgency Pulses
- **What changed:**
  - **4 Distinct Procedural Web Audio iPad Alert Chimes (`SoundFX.ipadAlert(level, delayOffset)` in `js/graphics.js`)**:
    - **`low` (`INFO`):** Soft crystal glass ping (`C6 → G6`) for routine tips, curriculum switches, and café updates.
    - **`medium` (`MED`):** Rising 3-note modern iPad tri-chime (`E5 → A5 → C#6`) for NVDA GPU pickups, HQ upgrades, Desk Alpha wins, C-130 Airdrops, Cargo Ship arrivals, and positive Market Catalysts (`AI Earnings`, `FOMC Rate Cut`).
    - **`high` (`HIGH`):** Bold ascending 4-note harmonic fanfare (`G5 → B5 → D6 → G6` with octave root) for Rank promotions, Story Mission completions, Monument Vault cracks, `2/2` Powergrid unlocks, Gamma Short Squeezes, Orbital Satellite Crashes, and Perpetual Catalyst masteries.
    - **`critical` (`CRIT`):** Urgent dual-burst tactical red-alert klaxon ping (`Bb5 → Eb5` rapid double pulse × 2 + low `C3` sub-thump) for **VIX 44 Flash Crash**, **Patrol Helicopter Sweep**, radiation/hazmat emergencies, and bleeding/wounded alerts.
  - **Smart Auto-Classification, Anti-Spam Guard & Visual Urgency Feedback (`js/companion.js`, `js/story.js`, `styles.css`, `index.html`)**:
    - Added `CompanionSystem.classifyAlertImportance()` and `triggerAlertChime()` with a `1.25s` anti-duplicate cooldown (higher-priority alerts immediately preempt lower-priority chimes).
    - Added color-coded **`INFO` / `MED` / `HIGH` / `CRIT`** priority pills to the iPad live ticker, Announcements History Drawer, and Feed cards; animated urgency glow rings on the minimized **`AI iPAD [C]`** launcher pill; and real-time pulsing alert borders/banners on the live **3D held iPad screen (`TEX.ipadScreen`)** and HQ Founder's Desk dock.
    - Added a persisted **`🔔 Alert Chimes: ON/OFF`** toggle (in both `#cmp-hist-drawer` and **`≋ Voice HUD`**) plus **4 one-click preview buttons (`• Low`, `● Med`, `★ High`, `⚠ Crit`)** inside **`≋ Voice HUD`**.
  - **Web Audio Reliability & Output Upgrade (`0249a9d`, `?v=63`)**:
    - Added global user-gesture `AudioContext` unlock (`pointerdown`/`mousedown`/`keydown`/`touchstart`) and async `ctx.resume().then(...)` scheduling inside `SoundFX.tone()` so tones never drop on the first click/keypress.
    - Routed all SFX, iPad chimes, and ambient stems through a `1.85×` master gain + `DynamicsCompressorNode` limiter, boosted iPad chime & ambient soundscape volumes for crisp speaker playback, and made chime preview buttons auto-unmute `SFX: ON`.
- **Files touched:** `js/graphics.js`, `js/companion.js`, `js/story.js`, `index.html`, `styles.css`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`, `README.md`, `docs/AI_COMPANION_IPAD.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** in Chrome/Edge (`Ctrl+Shift+R`, `?v=63`), press **`[C]`** → **`≋ Voice HUD`** to audition all 4 **`• Low` / `● Med` / `★ High` / `⚠ Crit`** chimes, or press **`[N]`** / trigger World Events to hear the live iPad chimes and watch both your 3D held iPad screen and corner iPad pill pulse in the event's urgency color!

---

## Step 51 — Map, World & Audio Polish (NYC Planning Drafting Blueprint, 32-Landmark Offline FiDi GeoJSON, B1 `4/5` Subway Picker & Ambient City Soundscape)
- **What changed:**
  - **Official NYC Planning Drafting Style for `G`-Key 2D Blueprint Map (`js/world.js`)**:
    - Added mapped street widths in feet along all 16 Manhattan roads + DUMBO Boulevard (e.g. `WALL ST 60'`, `BROADWAY 75'`, `WATER STREET 60'`, `SOUTH STREET 70'`, `CHAMBERS STREET 50'`, `DUMBO WATERFRONT BLVD 60'`).
    - Added crisp `45°` diagonal emerald parkland hatching over **Battery Park**, **Zuccotti Park**, and **Trinity Churchyard**, plus **27 official NYC Tax Block numbers** (`BLK 23`–`BLK 96`, `BK BLK 36`) across Financial District & DUMBO parcels.
    - Added a top-right architectural **Compass North Arrow** and a bottom-right **NYC Dept. of City Planning Topographical Title Block** with a live zoom-synchronized graphic scale bar (`0 — 200' — 400' FT`), positioned cleanly with zero overlap on `#map-legend`.
  - **Expanded Offline Financial District GeoJSON Preset (`js/world.js`, `index.html`)**:
    - Bundled **32 real Lower Manhattan landmarks** (11 Wall / NYSE, 40 Wall, 14 Wall, 60 Wall, 23 Wall, 33 Liberty Fed Reserve, One WTC, 3/4/7 WTC, Brookfield Place, 28 Liberty, 120 Broadway, 140 Broadway, 20 Exchange Pl, 70 Pine, 55 Water, 111 Wall, 32 Old Slip, 1 NY Plaza, 2 NY Plaza, 17 State St, 40 Broad, Trinity Church, Fulton Center, NYPD 1st Precinct, FDNY Ten House, Empire Stores, etc.) + **10 real FiDi street centerlines** inside `REAL_WALL_ST_SAMPLE_GEOJSON`.
    - Upgraded `#geo-load-sample` inside `Geo` (`#geo-modal`) into a **1-click toggle** between the expanded Offline FiDi GeoJSON (`GEOJSON: 31 BLDG`) and `CITY: PROCEDURAL`.
  - **Interactive B1 Subway `4/5` Express Destination Picker (`#subway-modal` in `js/story.js`, `js/world.js`, `index.html`, `styles.css`)**:
    - Added `SubwayPicker` with MTA green `(4)(5)` circular bullets and 6 selectable express stops (**Trinity Church Safe Zone**, **Fulton Center Oculus Hub**, **Battery Park Harbor & Pier**, **QuantInvests.com HQ**, **Federal Reserve Vault**, and **Brooklyn DUMBO Plaza**) with live distance readouts, `ESC` modal exclusivity, and quick-open from either the B1 platform edge or the B1 Token Booth/Kiosk (`[E]`).
  - **Optional Ambient City Soundscape Toggle (`#btn-ambient` / `SoundFX.ambient` in `js/graphics.js`, `js/movement.js`, `js/story.js`, `js/main.js`, `index.html`)**:
    - Built a 100% procedural zero-asset Web Audio ambient mixer (pink/brown noise stems with bandpass/lowpass filtering + randomized resonant B2 water drops) that smoothly crossfades by live player position: **Wall St traffic hum** on streets, **Hudson/East River harbor surf** near Battery Park & piers, **B1 subway track rumble**, **B2 brick-sewer echoes + water drips**, and quiet attenuated indoors.
    - Starts **OFF** by default via **`🎧 Amb: OFF`** in the left HUD (split into clean 3-button rows so every control fits strictly inside the `316px` panel), automatically silences when `SFX: OFF` is toggled, and saves preference in `SaveSystem` (assets bumped to `?v=60`).
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/movement.js`, `js/story.js`, `js/main.js`, `index.html`, `styles.css`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`, `?v=60`), press **`[G]`** to inspect the NYC Planning Blueprint drafting map (tax blocks, street widths in feet, hatched parks, North arrow & title block), click **`Geo`** → **`🗽 Load Offline FiDi GeoJSON`** to toggle the 32-landmark preset, jump to **`B1 Subway & Fuse Breaker`** and press **`[E]`** on the platform/kiosk to pick any of the 6 `(4)(5)` Express stops, and click **`🎧 Amb: OFF`** to toggle the zone-reactive ambient soundscape!

---

## Step 50 — Rust-Inspired WebGL1 3D Gerstner Ocean, Coastal Subsurface Scattering, Surf Foam & RHIB Buoyancy
- **What changed:**
  - **Dedicated WebGL1 Rust Ocean Shader & LOD Mesh (`oceanProg` / `initRustOceanMesh()` / `drawRustOcean()` in `js/graphics.js`, `js/world.js`, `js/main.js`)**:
    - Replaced the flat 2-triangle water quad with a tessellated multi-ring LOD ocean mesh (`8m` high-detail harbor/rivers grid automatically carving out dry Manhattan/Brooklyn/Jersey interiors so **B1 Subway & B2 Sewers stay 100% dry**, seamlessly stitched to a `±1700m` horizon apron).
    - **4-Wave Trochoidal Gerstner Vertex Displacement (`OCEAN_VS_SRC`):** Real 3D rolling harbor swells, pinched crests, analytical wave normals, and distance/shoreline damping (with matched `highp`/`mediump` precision via `gl.getShaderPrecisionFormat` across VS & FS for strict WebGL1 ANGLE linker compatibility).
    - **Rust Water 2.5 Fragment Look (`OCEAN_FS_SRC`):** Multi-octave scrolling wind ripples (distance-attenuated), **Beer–Lambert coastal depth absorption** (shallow emerald-turquoise + shallow underwater caustics → deep Rust slate-navy using precomputed vertex `aShoreDist` to every seawall & pier!), **backlit emerald Subsurface Scattering (SSS)** through wave crests, **Schlick Fresnel sky reflections + dual-lobe sun/moon glitter path**, warm amber & cyan **Manhattan skyline night water shimmer**, **dynamic open-ocean whitecaps**, and **animated pulsing shoreline & pier-piling surf foam**!
  - **Synchronized RHIB Wave Buoyancy (`getOceanWaveHeight()` in `js/graphics.js` & `js/movement.js`):** The Rust Harbor RHIB Speedboat now samples the exact 4-wave Gerstner height & forward/side slopes so its hull bobs, pitches, and rolls directly on the live 3D swells (assets at `?v=59`).
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/movement.js`, `js/main.js`, `index.html`, `CHANGELOG.md`, `PROJECT_STATUS.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`, `?v=59`), jump to **`Battery Park Pier, RHIB Boat & Cargo Ship`** or **`Brooklyn DUMBO Plaza`**, toggle **`Overcast`**, **`Golden`**, and **`Blackout`** to inspect the 3D Gerstner swells, emerald subsurface crest glow, whitecaps, seawall/pier surf foam, and night skyline reflections — and press **`[E]`** on the RHIB to cruise the live swells!

---

## Step 49 — Continuous Two-Bridge Manhattan ↔ Brooklyn DUMBO Loop & Zero-Dead-End Road Continuity
- **What changed:**
  - **Continuous 4-Ramp East River Bridge Loop (`js/world.js`, `js/movement.js`, `js/main.js`, `index.html`)**:
    - Built a reusable `addBridgeViaductRamp()` builder with sloped asphalt lanes, Romanesque granite buttresses & recessed arches, solid parapet walls, 10-stepped bumper-safe under-ramp colliders, and drivable/walkable `floorZones`.
    - Connected **BOTH ends** of **Brooklyn Bridge** (`Z = -146`: West ramp `X: 143.5→186`, East ramp `X: 392→449`) and **Manhattan Bridge** (`Z = -245`: West ramp `X: 143.5→195` with matching curb cut & `HERO_EXCLUSIONS`, East ramp `X: 415→449`) with shoreline anchorage piers so neither bridge ever terminates in mid-air.
    - Built **Brooklyn DUMBO Waterfront Plaza & Boulevard (`X: 449..516, Z: -275..-115`)** receiving both bridge East ramps seamlessly: paved DUMBO promenade, 3 classic red-brick **Empire Stores & Clocktower** lofts facing Manhattan, waterfront streetlamps, live traffic across both bridges & DUMBO Blvd, a destination **Elite Crate + `DUMBO BROOKLYN TENSOR GPU`**, and a new **`Brooklyn DUMBO Plaza`** Jump List spot!
    - Expanded `DriveSystem` and `collidesAt` so players can drive or walk an uninterrupted two-bridge loop from Lower Manhattan across Brooklyn Bridge, north along DUMBO Waterfront Blvd, and back over Manhattan Bridge into Water Street.
  - **Zero Dead-End Lower Manhattan Street Continuity (`js/world.js`)**:
    - Added **Chambers Street (`Z = -305`)** to cap and connect all 6 North–South avenues cleanly at the North perimeter (nudging northernmost `zBands` to `z0: -296.5` for crisp curb clearance).
    - Connected **Water Street** and **Church Street** cleanly into **Battery Loop (`Z = 228`)**, connected **Exchange Place** & **Beaver Street** cleanly to **West Street (`X = -206`)**, and trimmed dangling **Wall Street** & **West Street** stubs right to their intersections (assets at `?v=57`).
- **Files touched:** `js/world.js`, `js/movement.js`, `js/main.js`, `index.html`, `CHANGELOG.md`, `PROJECT_STATUS.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`, `?v=57`), click **`Brooklyn DUMBO Plaza`** (bottom of Jump List) or **`Brooklyn Bridge Deck`**, press **`[G]`** to inspect the fully connected Manhattan ↔ Brooklyn road grid, or drive any car across **Brooklyn Bridge → DUMBO Waterfront Blvd → Manhattan Bridge → Water St**!

---

## Step 48 — Cohesive Lower Manhattan Skyline, Floating-Structure Cleanup, Seawall-Anchored Piers & 5-Min Pausing Fuse
- **What changed:**
  - **Removed All Disconnected / Floating Structures (`js/world.js`)**:
    - Removed all 9 isolated outer-shore tower boxes floating across the Hudson & East River horizons so zero lone boxes sit out in the water.
    - Removed the floating `2m` neon-green cube hovering `6m` in mid-air beside Trinity Church on Broadway and replaced it with a grounded Safe-Zone emerald beacon post mounted cleanly on the turret tripod (`-99, 3.32, 19`); refined One WTC's top beacon into a sleek glowing aviation sphere.
    - Rebuilt `WATERFRONT_PIERS` mathematically from the exact clockwise `MANHATTAN_POLY` seawall edges so every Hudson & East River finger pier anchors `2.0m` inside the granite bulkhead and projects perpendicular into the river with zero crooked angles, gaps, or inland overhang.
  - **Cohesive Lower Manhattan Skyline Overhaul (`js/world.js`)**:
    - Enforced a `4.5m` inward seawall setback buffer on all 4 corners of every procedural skyscraper, replaced the jagged diagonal northern exclusion trench with a tight local Apt 4B → Wall St sightline, anchored every building's dark-granite plinth solidly to `Y = 0.0`, and introduced 3 cohesive NYC architectural profiles (**Art-Deco Stepped Setback Towers**, **Sleek Modern Glass Curtain-Wall Towers**, and **Historic Beaux-Arts Mid-Rises**) following a natural Financial District skyline envelope.
  - **B1 Fuse QoL & HUD Polish (`js/main.js`, `js/story.js`, `index.html`)**:
    - Extended B1 Electric Fuse grid power from `120s` → **`300s` (5 min, stackable to `480s`)** and paused the countdown whenever any modal (`[G]` Map, `[Tab]` Briefcase, `[C]` iPad, `[B]` HQ, Dialogue) is open.
    - Clamped `#dest-marker` clear of the left & right HUD columns and verified `#perf-badge` sits cleanly above `AI iPAD [C]` at `1280×800` (assets at `?v=56`).
- **Files touched:** `js/world.js`, `js/main.js`, `js/story.js`, `index.html`, `CHANGELOG.md`, `PROJECT_STATUS.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`, `?v=56`), switch to **`Golden`** + **`Exterior`** (or fly either Minicopter) to inspect the clean Hudson/East River horizons, flush perpendicular piers, grounded Trinity beacon, and cohesive stepped Wall Street skyline!

---

## Step 47 — Interactive Manual Trading Desk (`8. Live Trade Desk 📈`) inside QuantInvests HQ (`[B]`)
- **What changed:**
  - Built **`TradeDeskSystem`** (`js/story.js`, `index.html`, `styles.css`, assets bumped to `?v=54`) adding a full **`8. Live Trade Desk 📈`** tab inside **`QI HQ [B]`**:
    - **6 Catalyst-Reactive Wall Street Instruments (`NVDA`, `SPY`, `QQQ`, `JPM`, `TSLA`, `TLT`)** with live 0.45s mark-to-market price ticks, `% change` indicators, inline SVG mini sparklines, and dynamic regime bias badges reacting directly to active **Market Catalysts** (`AI Tech Earnings Breakout`, `FOMC 25bps Rate Cut`, `VIX 44 Flash Crash`, `Wall St Gamma Squeeze`, and `Steady Session`).
    - **Order Ticket (`LONG` / `SHORT`):** Choose **`$10K`**, **`$100K`**, **`25% AUM`**, or **`50% AUM`** sizing + timed **`30s Scalp`**, **`60s Swing`**, or **`120s Catalyst`** hold windows; leverages HQ builds & NVDA Overclock as your **HQ Desk Edge Multiplier** and supports up to 4 simultaneous open positions.
    - **Live Mark-to-Market Open Positions & Settlement:** Real-time unrealized P&L (`$` and `%`), live countdown timers (auto-settling even while walking outside HQ!), 1-click **`Close Position`** & **`Close All Positions`**, `-90%` collateral floor guard, **Recent Settled Trades** log with Win Rate & Realized P&L, `#hq-feedback` + `#toast` confirmations, Companion announcements on `$10K+` wins, and full `localStorage` persistence (`quantinvests_tradedesk_v1`) + `Reset Run` cleanup.
    - Positioned `#perf-badge` at `bottom: 98px; left: 12px` so bottom-left XYZ telemetry clears both the single-row `#inv-strip` hotbar and the `#cmp-launcher-pill` AI iPad badge at `1280×800`.
- **Files touched:** `index.html`, `styles.css`, `js/story.js`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`, `?v=54`), press **`[B]`** → click **`8. Live Trade Desk 📈`**, click **`⚡ Next Catalyst [N]`**, pick a ticker matching the catalyst, select **`25% AUM`**, open **`▲ OPEN LONG`** or **`▼ OPEN SHORT`**, watch live unrealized P&L tick, and click **`Close Position`** to bank profits toward `$1B AUM`!

---

## Step 46 — Playtest Polish Pass (Steps 41–45) & AI Companion iPad OS Iteration 2
- **What changed:**
  - **Priority 0 — Live Playtest Polish (`styles.css`, `js/movement.js`, `js/world.js`, `js/main.js`)**:
    - Kept the bottom `#inv-strip` hotbar on **1 clean row** at `1280×800` (`flex-wrap: nowrap`, compact slot padding) and raised `#perf-badge` (`bottom: 44px`), `#drive-hud` (`bottom: 56px`), and `body.driving #toast` (`bottom: 172px`) so driving gauges, toasts, and telemetry never collide with the hotbar.
    - Reserved a clean top header strip inside Briefcase `.bc-slot` tiles (`padding-top: 18px`) so quantity/status badges (`HELD`, `x370`, `FREE`, `PLACED`) never overlap item icons.
    - Fixed bottom-left XYZ floor telemetry to display **`2F`** on the **HQ 2F Glass Catwalk (`Y = 4.65m`)** and **`4F APT`** inside **40 Broad St Apt 4B (`Y = 14.0m`)**; raised `#dest-marker` top clamp over the top-left HUD cluster.
    - Made **`Int Cutaway`** context-aware in `setMode('cutaway')` so clicking it inside **QuantInvests HQ**, **Café Bellini**, **Apt 4B**, **Federal Reserve**, **NYPD 1st Precinct**, or **FDNY Ten House** centers the cutaway right on that landmark instead of snapping back to NYSE.
    - Adjusted **`SPOTS.fedVault.orbit`** (`[94, 10, -118, -0.32, 0.44, 34]`) so clicking **`Exterior`** at Federal Reserve opens directly over Liberty St with zero building occlusion.
  - **Priority 1 — AI Companion iPad OS Iteration 2 (`index.html`, `styles.css`, `js/companion.js`, `js/world.js`, `js/story.js`, `js/main.js`)**:
    - **Announcements History Filter Drawer (`📋 Log`)**: Collapsible drawer beneath the iPad ticker supporting `ALL` | `CATALYSTS` | `GPU / LOOT` | `PUZZLES` | `HQ` filters, 60-entry history cap, 1-click **`✓ Clear Unread`**, per-row **`🔊`** speak button, and persisted **`🔊 Auto-Speak Catalysts`** toggle.
    - **OS Voice Persona Dropdown (`≋ Voice HUD`)**: Populates live browser `speechSynthesis.getVoices()` options (`#cmp-voice-select`, listening to `voiceschanged`), persists selection in `localStorage`, wires selected voice into `CompanionSystem.speakText()`, and adds a **`🔊 Test`** button.
    - **NVDA Tensor GPU Overclock & Hardware Radar (`◈ Core & Personas`)**: Displays held GPUs, Optical Fibers, HQ Lab VRAM / tok/s, interactive **`⚡ Overclock (+15%)`** boost (wired into live HQ Autonomous AI Core yield in `js/story.js`!), and a distance-sorted radar list of every uncollected NVDA Tensor GPU, Optical Fiber, and Free Field Hardware Salvage across Lower Manhattan with **1-click `📍 Pin` 3D waypoint targeting**.
    - **3D Companion iPad Desk Dock inside QuantInvests HQ**: Sculpted glowing angled obsidian & cyan iPad pedestal on the South-West **Founder's Desk (`X = 32.32, Z = 64.05`)** displaying the live animated `TEX.ipadScreen` texture, floating `[E]` badge, and `[E]` interaction to open AI Companion iPad OS physically inside HQ.
- **Files touched:** `index.html`, `styles.css`, `js/companion.js`, `js/world.js`, `js/story.js`, `js/movement.js`, `js/main.js`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`, `docs/AI_COMPANION_IPAD.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`, scripts & CSS at `?v=53`), press **`[C]`** to inspect **`📋 Log`**, **`≋ Voice HUD`** OS Voice dropdown, and **`◈ Core & Personas`** NVDA GPU Radar (`📍 Pin` + `⚡ Overclock`), and jump to **`QuantInvests.com HQ`** to interact with the glowing **3D AI Companion iPad Desk Dock (`[E]`)** on the Founder's Desk or click **`Int Cutaway`** / **`HQ 2F Glass Catwalk`**.

---

## Step 45 — Precision Bridge Ramp Placement, Street/Traffic Clearances, HQ 2F Screen Alignment & Bold Gold `[KEY]` Badges
- **What changed:**
  - **Brooklyn Bridge Approach Viaduct & Water Street / South Street Traffic Clearance (`js/world.js`, `js/movement.js`, `js/main.js`, `index.html`)**:
    - Relocated the Brooklyn Bridge Approach Viaduct from `X = 118..168` to **`X = 143.5..186.0`**, starting flush at the **East curb of Water Street** so **Water Street (`X: 125..143`) stays 100% open North–South** (zero delivery trucks or cars clipping through the bridge entrance!).
    - Added a matching **`SIDEWALK_CUTOUTS`** curb cut (`X: 142.8..186.5, Z: -154.4..-137.6`) at the ramp mouth for seamless street-to-ramp driving with zero curb z-fighting.
    - Elevated `BRIDGES[0]` start to **`X = 186.0` (`Y = 16.0m`)** cleanly over South Street (`X: 186..202`), placed the Shoreline Anchorage Pier East of South Street at **`X = 206.0`** (`collide: true`), added **10-stepped solid side-parapet & under-ramp masonry colliders** (zero sideways clipping, smooth front-bumper climbing), updated **`SPOTS.bridge`** to `X = 202, Y = 16.02`, synced `DriveSystem` & `collidesAt` ramp bounds, and aligned elevated Brooklyn Bridge `TRAFFIC_LANES` (`X: 192..386`).
    - Audited all 16 roads, 16 `TRAFFIC_LANES`, and 8 land `DRIVABLE_CAR_SPAWNS`: tucked the Broad St ConEd roadwork cones/barricade (`rx = -15.6`), shifted parked Broad St West-curb SUV & NYPD Cruiser (`X = -14.9`), and shifted the FDNY Fire Truck (`Z = 37.2`) so passing traffic never grazes curbside props or parked vehicles.
  - **HQ 2F Glass Catwalk & Telemetry Screen Alignment (`js/world.js`)**:
    - Split QuantInvests HQ West & East telemetry wall screens into crisp **1F (`Y: 1.28..4.22m`)** and **2F (`Y: 5.92..7.52m`)** tiers so the `Y = 4.65m` catwalk deck never slices through screens; grounded 2F analyst desks with steel pedestals, added a NW stairwell glass guardrail, and raised the central jumbotron (`Y: 5.56..7.28m`).
  - **Bold High-Contrast Gold `[KEY]` Hotkey Badges (`styles.css`, `js/graphics.js`, `js/main.js`, `index.html`)**:
    - Added `.hk` & `.hk-e` bright gold monospace keycap badges and `formatHotkeys()` / `setHotkeyText()` helpers so every `[E]`, `[Tab]`, `[B]`, `[C]`, `[G]`, `[P]`, `[J]`, `[K]`, `[V]`, `[F]`, `[H]`, `[U]`, `[X]`, `[Y]` prompt stands out instantly across HUD buttons, bottom prompts, floating 3D `[E]` labels, and toasts.
- **Files touched:** `js/world.js`, `js/movement.js`, `js/main.js`, `js/graphics.js`, `styles.css`, `index.html`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `TODO.md`, `README.md`, `GEMINI.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), check **Fed Reserve Bullion Vault → EXTERIOR** to confirm Water Street runs 100% clear past the relocated Brooklyn Bridge ramp, click **Brooklyn Bridge Deck** or **HQ 2F Glass Catwalk** to verify clean elevated geometry, and spot the bright gold `[KEY]` badges across the HUD.

---

## Step 44 — Rust Monument Compounds for QuantInvests HQ, Federal Reserve & Café Bellini Blocks
- **What changed:**
  - Added **`buildRustHeroCompounds()`** in `js/world.js` with reusable authentic Rust monument geometry helpers (`addRustFenceSpan`, `addRustSandbags`, `addRustBarrelCluster`, `addFireBarrel`, `addRustContainer`, `addRustWatchtower`, `addJerseyBarrier`) and expanded **`HERO_EXCLUSIONS`** so all three hero blocks look like gritty, fortified Rust compounds fused with Lower Manhattan instead of flat rectangular boxes (with zero road or doorway obstruction):
    - **Café Bellini Mobster HQ Block (`X: -58..-21, Z: 43..68`):** 2-tier black wrought-iron exterior fire escape + drop ladder, rooftop wooden NYC water tower & rusty HVAC blower, plus a **West Syndicate Smuggler Yard** (Bandit Camp atmosphere: crimson 20ft shipping container, corrugated scrap lean-to awning, strung warm amber festoon bulbs, burning 55-gallon fire barrel, sandbagged lookout cover, barrel clusters, barbed-wire perimeter fence & bonus alley military crate).
    - **QuantInvests.com HQ Compound Block (`X: 15..58, Z: 40..68`):** External dark-steel exoskeleton buttresses with glowing cyan fiber/HVAC conduits, Rust Outpost overhead steel entry gantry & sandbagged turret bunker flanking Wall St, **West Salvage & GPU Logistics Yard** (weathered navy 20ft GPU container, `13.5m` floodlight/comms mast, fire barrel, oil drums, barbed-wire fence & logistics crate), and an East service alley overhead pipe bridge + external datacenter chiller linking HQ to FDNY Ten House.
    - **Federal Reserve Fortress Compound Block (`X: 64..124, Z: -138..-102`):** Stepped concrete blast buttresses breaking up the limestone box, overhead armored blast-portico truss, **twin `12m` elevated Rust Military Guard Watchtowers** with floodlights & red beacons, angled concrete Jersey barriers & olive sandbag bunkers flanking an open checkpoint boom-gate, twin burning fire barrels, East/West olive military shipping containers, barbed-wire perimeter fencing, and a rooftop parabolic radar dish & steel comms mast!
- **Files touched:** `js/world.js`, `index.html`, `CHANGELOG.md`, `PROJECT_STATUS.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`) and visit **`Café Bellini (Mobsters)`**, **`QuantInvests.com HQ`** (step out to Wall St & the West Salvage Yard), and **`Fed Reserve Bullion Vault`** (step South or toggle **`Exterior`**) to explore all three fortified Rust compounds!

---

## Steps 42 & 43 — Rust-Style Wall Street Executive Briefcase (`[Tab]` / `[I]`), HQ Purchase Verification & Redesigned 2-Story QuantInvests.com HQ Trading Floor
- **What changed:**
  - **Step 42 — Rust-Style Executive Wall Street Briefcase Inventory (`[Tab]` / `[I]`) + HQ Purchase & Mounting Feedback (`js/story.js`, `js/world.js`, `js/main.js`, `index.html`, `styles.css`)**:
    - Built **`BriefcaseSystem`** (`#briefcase-modal`, registered in `isModalOpen()` / `closeAllModals()`): press **`[Tab]`** or **`[I]`** (or click **`💼 Bag [Tab]`** or ANY bottom hotbar slot!) to open a full Rust-style 3-column inventory screen:
      - **Left:** Equipped Attire / Gear switcher (1-click swap between all 4 Rust outfits with live Rad/Proj protection %) + live Health/Stamina/Calories/H2O/Radiation/Comfort vitals.
      - **Center:** **24-Slot Titanium Briefcase Grid** storing every owned item in one place (**Scrap**, **Tensor GPU Chips**, **Tech Trash**, **Optical Fiber Relays**, **Electric Fuses**, **Heavy Fuses**, **Green/Blue/Red Keycards**, **Low-Grade Fuel**, **Supply Signals**, **Large Medkits**, **Pure Water Bottles**, **Smuggled Harbor Cargo**, **Bait Worms**, **Caught Fish Cooler**, **Salvaged FREE 3D Hardware Parts**, and **Field Sleeping Bag**) + **Mounted 3D HQ Rig** summary strip.
      - **Right:** **Item Inspector** showing exact slot number, storage/placement guidance, and 1-click actions (`Mount in AI Lab`, `Install in HQ Tiers`, `Use Now`, `Pin Target`, `Eat / Gut / Sell`, `Deploy Here`).
      - **Bottom:** **6-Slot Rust Quick-Access Tactical Belt** (`AI iPad [C]`, `EMP [F]`, `Medkit [H]`, `Water [U]`, `Signal [X]`, `Fishing Rod [Y]`).
    - Fixed invisible purchase confirmations by raising `#toast` to `z-index: 120` above all modals, adding a live emerald/amber **`#hq-feedback`** confirmation banner inside `#hq-modal` with 1-click **`🔧 Use / Mount →`** and **`💼 Inspect Briefcase [Tab]`** buttons, and making locked `Need Parts` buttons display exact missing resources (`Missing: 1 Tech Trash`, etc.) + a 1-click jump to `5. Parts Supply`.
  - **Step 43 — QuantInvests.com HQ 2-Story Cyber-Wall Street Trading Floor & Walkable 2F Glass Catwalk (`js/graphics.js`, `js/world.js`, `js/story.js`, `js/main.js`, `index.html`)**:
    - Added two new `512×512` power-of-two procedural textures: **`TEX.qiHoloChart`** (glowing cyan/violet candlestick & alpha-flow holographic wall) and **`TEX.qiAmberBoard`** (warm amber/gold macro quote matrix stacked over a cyan order-book depth display).
    - Rebuilt **QuantInvests.com HQ** (`X: 27..53, Z: 43..67`) with twin obsidian continuous quant trading benches + black-leather executive swivel chairs, **twin suspended 360° octagonal overhead ticker ring halos**, a **giant suspended 3-wing central curved market jumbotron**, towering West cyan & East amber telemetry walls, warm architectural **timber-slat ceiling louvers with recessed golden LED strips**, panoramic upper skyline windows, corner Ficus trees, and a **walkable 2F Glass-Railed Catwalk Mezzanine (`Y = 4.65m`)** reached via a sleek steel-and-glass NW staircase (or **`HQ 2F Glass Catwalk`** Jump List button!).
    - Populated HQ with **4 live 3D QuantInvests.com Analysts** (2 operating the 1F trading benches + 2 patrolling the elevated 2F glass catwalk gallery) and aligned `offices`/`workstations` HQ upgrades cleanly with zero overlap.
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/story.js`, `js/main.js`, `index.html`, `styles.css`, `CHANGELOG.md`, `PROJECT_STATUS.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), press **`[Tab]`** (or **`[I]`**) to inspect your 24-slot **Wall Street Executive Briefcase** and click **Tensor GPU Chip** to jump straight to mounting; open **`QI HQ [B]` → `5. Parts Supply`** to see instant green Briefcase storage confirmations; and click **`QuantInvests.com HQ`** or **`HQ 2F Glass Catwalk`** to explore the redesigned 2-story trading floor!

---

## Step 41 — Core Gameplay Mechanics, Vehicle Steering & Fluidity Overhaul
- **What changed:**
  - **Fixed Inverted Car & RHIB Steering Wheels + Live 3D Front Wheels & Body Roll (`js/main.js`, `js/graphics.js`, `js/movement.js`)**:
    - Corrected the steering-wheel sign in `drawVehicleInterior()` for **all drivable NYC cars** (`wheelAngle = -car.steer * 1.40`) and the **Harbor RHIB Speedboat helm** (`wAng = -car.steer * 1.55` + rotating 3-spoke rim & animated 9-and-3 hands), so pressing **`A`** turns the top of the wheel **LEFT** (counter-clockwise) and **`D`** turns **RIGHT** (clockwise) with natural non-crossing hand kinematics.
    - Upgraded `drawSculptedVehicle()` to visibly pivot **front wheels** into turns (`±24°`), apply subtle **chassis suspension pitch & cornering body roll**, and brighten rear LED brake lights when braking/drifting in `3RD CHASE`.
    - Upgraded `DriveSystem` land driving with **substepped collision** (`≤ 0.45m` increments), **smooth oblique wall-sliding** (`0.78×` speed retention instead of abrupt `0.32×` dead-stops), `carStuck` escape, wider multi-candidate exit placement, and **spring-damped `3RD CHASE` camera distance & vertical smoothing** (`smoothCamDist`, `smoothCamY`).
  - **Silky On-Foot Movement, Stairs/Curbs, Doorway Sliding & `3RD [V]` Camera (`js/movement.js`)**:
    - Added **`player.smoothFootY`** vertical interpolation so climbing/descending stairs (NYSE, MTA Subways, Apt 4B, HQ) and `0.24m` sidewalk curbs glides smoothly with zero camera snapping.
    - Added **Coyote Time (`0.12s`)** and **Jump Buffering (`0.12s`)** for crisp, responsive jumping.
    - Tightened on-foot collision radius (`0.58m → 0.42m`) + added **gentle doorway corner-slide nudging** (`±0.22m`) so shoulders never snag on doorframes (Café Bellini, QuantInvests HQ, NYSE, NYPD, FDNY, ConEd).
    - Added spring-damped **`player.smoothCamDist`** in `3RD [V]` so passing near columns/walls never snaps the camera harshly.
  - **Crosshair-Aware `[E]` Targeting, Locked Vault Occlusion & Hazmat 100% Rad Immunity (`js/story.js`, `js/main.js`)**:
    - Upgraded `getInteractable()` from a rigid first-match waterfall to **distance + crosshair facing-dot scoring**, so `[E]` always picks the exact crate, pickup, door, NPC, or vehicle you are looking at on your current floor.
    - Added `isInsideLockedVault()` occlusion across both `getInteractable()` and `#item-e-layer` so items sealed inside locked NYSE/Fed vaults never bleed floating `[E]` badges or trigger through closed walls.
    - Upgraded **Hazmat Quant Suit** (`GEAR_PRESETS`) to **100% Monument Radiation Protection** (`HAZMAT SEALED • 100% RAD IMMUNE`) and softened non-Hazmat rad buildup/decay.
  - **60 FPS Render Loop & HUD DOM Optimization (`js/main.js`, `index.html`)**:
    - Cached hot HUD DOM references (`hudDom`) outside `frame()` and skipped unchanged `compassStrip` / `itemELayer` `innerHTML` writes (quantized to `0.5°` / `2px`) to eliminate per-frame DOM layout thrashing. Bumped script cache-busters to `?v=46`.
- **Files touched:** `js/graphics.js`, `js/movement.js`, `js/story.js`, `js/main.js`, `index.html`, `CHANGELOG.md`, `PROJECT_STATUS.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), press **`[E]`** to enter any curbside NYC car and hold **`W + A`** / **`W + D`** in `1ST COCKPIT` and `3RD CHASE [V]` (steering wheel & front wheels turn cleanly with the car!), walk through Café Bellini & NYSE doorways/stairs, and press **`[K]`** to equip the **Hazmat Suit** inside NYSE (`HAZMAT SEALED • 100% RAD IMMUNE`) with zero badges bleeding through the closed 1F Gold Vault door.

---

## Steps 39 & 40 — Waterfront Fishing Mini-Game (`[Y]`, April 2026 Overfishing Rule) + Safe-House Respawn Bags & Syndicate/HQ Authorization (`7. Team & Bags 🏕️`)
- **What changed:**
  - **Step 39 — Authentic Rust Waterfront Fishing Mini-Game (`FishingSystem` in `js/story.js`, `js/main.js`, `js/graphics.js`, `index.html`, `styles.css`)**:
    - Grounded in `rust-fishing.md`: press **`[Y]`** (or click **`🎣 Fish [Y]`**) at **Battery Park Pier**, any of the **15 Hudson/East River finger piers**, the Battery Seawall, or directly onboard the **RHIB Speedboat** to equip the **Handmade Fishing Rod** (rendered live in 3D with taut fishing line & splashing red/white bobber + `SoundFX.castSplash()` / `SoundFX.fishBite()`!).
    - Authentic **Cast → Bite → Tension Reel Battle** (`#fishing-hud`): hold **`Space`/`S`** (or **`REEL`** button) to reel in while watching the **Line Tension (`0–100%`)** bar, and tap **`A`/`D`** opposite the darting fish direction to tire it out without snapping the line!
    - **9 Authentic Rust Fish Species** (*Anchovy, Herring, Sardines, Yellow Perch, Small Trout, Hudson Catfish, Atlantic Salmon, Orange Roughy & Rare Small Shark*) with 1-click **`🍽️ Eat (+CAL/+H2O/+HP)`**, **`🔪 Gut Stomach (+LGF/+Tech/+GPU/+Heavy Fuse!)`**, and **`💰 Sell at Harbor (+Scrap/+AUM)`**!
    - Implements the **Spring Clean (April 2026) Overfishing Rule**: catching `4+` fish in the same `60m` water zone marks it **`⚠️ OVERFISHED (JUNK)`** for `90s` — pulling up waterlogged Wall Street boots until you rotate piers or sail your RHIB to fresh waters!
  - **Step 40 — Safe-House Respawn Sleeping Bags & Syndicate/HQ Team Authorization (`SafehouseSystem` & `7. Team & Bags 🏕️` tab in `QI HQ [B]` — `js/story.js`, `js/world.js`, `js/main.js`, `index.html`)**:
    - Grounded in `rust-teams-clans.md`: manage **3 Safe-House Respawn Bags** (**40 Broad St Apt 4B**, **Café Bellini Back-Room Cot**, **QuantInvests HQ Server Cot**) plus **1 Field Sleeping Bag** you can physically deploy in 3D anywhere in Lower Manhattan (`25 Scrap`) — each with authentic **45s Rust respawn cooldowns** and live **`🛏️ BAG`** icons on the `G`-Key 2D Map!
    - Interactive **Softcore 4-Member Team / Tool Cupboard (`TC`) & Auto-Turret Authorization** + customizable **4-Digit Rust Code Lock PIN** (`#2026`): authorize **Don Salvatore Bellini** (`+10%` HQ Yield & friendly turret IFF), **Marco Bellini**, and **Vinny "Two-Ticks"** to unlock team perks and display green authorized ally markers (`● DON`, `● MARCO`, `● VINNY`) live on the `G`-Key 2D Map!
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/story.js`, `js/main.js`, `index.html`, `styles.css`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), click **`Battery Pier, RHIB Boat & Ship`** and press **`[Y]`** to cast & reel fish from NY Harbor (Eat/Gut/Sell right from `#fishing-hud`!), then open **`QI HQ [B]` → `7. Team & Bags 🏕️`** to deploy a 3D Field Sleeping Bag, set your 4-digit Code Lock PIN, authorize Don Sal / Marco / Vinny on your HQ Tool Cupboard & Auto-Turret, and press **`[G]`** to see your `🛏️ BAG` and green ally icons on the 2D Map!

---

## Step 38 — Authentic Rust Electricity (Solar `20 rW`, Wind `150 rW`, Batteries `rWm`, Auto-Turret `10 rW`, HBHF `1 rW` & Free `0 rW` Logic) + 2026 Heavy-Fuse Manhattan Powergrid Loot Rooms (`9f8a0fd`)
- **What changed:**
  - **QuantInvests HQ Electricity & Rooftop Power (`PowerGridSystem` & `6. Electricity ⚡` tab in `QI HQ [B]` — `js/story.js`, `js/main.js`, `index.html`)**:
    - Grounded in `rust-electricity-logic.md`: build up to **4 Large Solar Panels (`20 rW` each)** (scales with sun: `100%` Overcast, `65%` Golden Sunset, `0%` Blackout), up to **2 Spinning Rooftop Wind Turbines (`150 rW` each)** running day & night atop QuantInvests HQ, and a **Small LGF Generator (`40 rW`)** fueled by Low-Grade Fuel!
    - Upgradeable **Rechargeable Batteries** inside HQ with authentic Rust `rW` output & `rWm` capacity: **Small (`15 rW / 400 rWm`) → Medium (`50 rW / 9,000 rWm`) → Large (`100 rW / 24,000 rWm`)**, storing surplus daytime/wind energy and seamlessly bridging Blackout nights!
    - Active electrical consumers rendered live in 3D: **HQ Auto-Turret (`10 rW`)** outside the HQ entrance (rotating scanner that auto-neutralizes nearby hostile Hazmat Scientists within `34m` + `+15%` HQ Yield), **HBHF Sensor (`1 rW`, `10m` human proximity)** above the HQ doorway (`+5%` HQ Yield), and **AI Server Rack Power Boost (`25 rW` → `+30%` HQ Yield)**!
    - Implements the **April 2024 Rust Zero-Power Logic Patch**: **Smart Switches** and the automatic **Day/Night Blocker Logic Gate** consume **`0 rW`**, automatically dispatching battery/generator backup during Blackout nights!
  - **2026 Rust Heavy Fuses & ConEd Manhattan Island Powergrid (`js/world.js`, `js/story.js`, `js/main.js`)**:
    - Built the enterable **ConEd Manhattan Powergrid Substation** (`X=78, Z=4`, directly across Wall St from QuantInvests HQ & FDNY Ten House — jump spot **`ConEd Powergrid Substation`**) featuring twin high-voltage step-down transformers, ceramic insulators, overhead copper busbars, a **Heavy-Fuse Breaker Console**, and an enclosed **High-Voltage Powergrid Loot Room** with a sliding electric-cyan force-field door!
    - Added **Heavy Fuses (`heavyFuses`)** (1 starter Heavy Fuse + 2 glowing 3D Heavy Fuse pickups in ConEd Yard & B2 Wall St Sewer + buyable in `QI HQ [B] → Parts Supply` for `65 Scrap`): slot **2 Heavy Fuses** across the **ConEd Substation Console** & **B2 Wall St Sewer Powergrid Box** to energize the **Lower Manhattan Island Powergrid (`2/2`)** and unlock **2 Elite Powergrid Loot Rooms** (**ConEd Substation** & **Fulton Oculus North Vault**) with floating **`PRESS [E]`** badges!
- **Files touched:** `js/world.js`, `js/story.js`, `js/main.js`, `index.html`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), press **`[B]` → `6. Electricity ⚡`** to inspect live `rW / rWm` generation & battery charge and deploy Rooftop Solar Panels, Spinning Wind Turbines, HQ Auto-Turret & HBHF Sensor, then click **`ConEd Powergrid Substation`** in the Jump List, grab the Heavy Fuse in the yard, slot `2/2` Heavy Fuses into the Breaker Console, and loot the unlocked electric-cyan **High-Voltage Powergrid Loot Room**!

---

## Step 37 — Authentic Rust Water & Air Vehicles + Low-Grade Fuel (`RHIB Speedboat`, `2 Minicopters` & `[R]` Refueling) (`b1c8e1b`)
- **What changed:**
  - **Drivable Rust Harbor RHIB Speedboat (`boat_harbor_rhib` in `js/movement.js`, `js/graphics.js`, `js/world.js`, `js/main.js`)**:
    - Sculpted military Rigid-Hulled Inflatable Boat (`drawSculptedRHIB()`) moored at the new floating timber launch dock off the South tip of **Battery Park Pier** (`harbor` jump spot): thick inflatable rubber pontoon tubes with orange rescue stripe, deep-V hull, center helm console with cyan GPS chartplotter, aft stainless radar arch with red/green/amber marine nav beacons, red Low-Grade Fuel jerrycan, twin black outboards, and white foaming wake ribbons at planing speed!
    - Full **Hudson River, East River & Upper NY Bay navigation** (`DriveSystem` water physics with shoreline deflection off Manhattan/Brooklyn/Jersey polygons, wave heave, bow planing pitch, rudder banking, marine air horn `[H]` via `SoundFX.boatHorn()`, and seamless `[E]` disembarking onto Battery Park Pier, any of the 15 finger piers, or directly onto the Docked Cargo Ship deck!).
  - **2 Drivable Rust Minicopters + Painted `H` Helipads (`heli_harbor_mini` & `heli_16f_mini` in `js/movement.js`, `js/graphics.js`, `js/world.js`, `js/main.js`)**:
    - Sculpted open-frame Rust Minicopters (`drawSculptedMinicopter()`) with tubular landing skids, open steel roll-cage, front/pilot bucket seats, rear engine block & red Low-Grade Fuel drum, tail boom + spinning tail rotor, and tall twin spinning main rotor blades (`SoundFX.rotorStart()`).
    - Parked on two newly built illuminated yellow **`H` Helipads**: **Battery Park Waterfront Helipad** (`heliport` jump spot) and **16F 11 Wall Street Rooftop Terrace** (`roof` jump spot)!
    - Full **3D helicopter flight physics** (`Space` Collective Climb up to `152m` over Lower Manhattan skyscrapers, `Ctrl`/`Q` Descend & Land on any roof, street, bridge, or Cargo Ship deck, `W/S` Fly/Hover-Brake, `A/D` Yaw + visual banking roll, `Shift` Rotor Surge, safe auto-hover stabilization, and authentic Rust **autorotation** if fuel runs dry!).
  - **1st-Person 3D Cockpits & Low-Grade Fuel (`LGF`) System (`[R]` Refuel in `js/movement.js`, `js/main.js`, `js/story.js`, `index.html`, `styles.css`)**:
    - Built dedicated 1st-person 3D cockpits inside `drawVehicleInterior()`: **RHIB Helm Cockpit** (bow pontoons, cyan nautical chartplotter, turning stainless wheel & throttle lever) and **Minicopter Open-Frame Cockpit** (roll-cage framing Manhattan, tilting cyclic flight stick, live glowing fuel gauge pod & overhead spinning rotor blades) — toggleable with **`[V]`** (`1ST COCKPIT` ↔ `3RD CHASE`)!
    - Added **Low-Grade Fuel (`LGF`)** inventory (`#slot-lgf`, starts with `150 LGF`, loot crates drop `+35 LGF`, Scientist bags drop `+25 LGF`), live **`⛽ % LGF [R]`** fuel gauge inside `#drive-hud`, and **`[R]` Refuel** (`SoundFX.refuel()`, with emergency `15 Scrap → +50 LGF` synthesis so you're never stranded!).
    - Added live **`🚤 RHIB`** & **`🚁 MINI`** icons on the `G`-Key 2D Blueprint Map and floating 3D **`PRESS [E] TO BOARD / FLY`** badges over nearby boats & helicopters!
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/movement.js`, `js/story.js`, `js/main.js`, `index.html`, `styles.css`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), click **`Battery Park Helipad (Mini)`** (or **`16F Roof Crate & Minicopter`**) and press **`[E]`** to fly over Lower Manhattan (`Space` climb, `Ctrl`/`Q` descend, `W/S/A/D` fly, `[V]` 3rd-person chase, `[R]` refuel LGF), or click **`Battery Pier, RHIB Boat & Ship`** to board the moored **Rust Harbor RHIB Speedboat** and cruise the Hudson & East Rivers!

---

## Step 36 — Rust Survival Vitals (Calories, Hydration, Radiation, Comfort), Bleeding/Wounded + Heartbeat Audio, Wearable Gear/Armor Presets & 36.3% Scientist Keycard Drops (`f6584c2`)
- **What changed:**
  - **Authentic Rust Survival Vitals (`SurvivalSystem` in `js/story.js`, `js/main.js`, `index.html`, `styles.css`)**:
    - Added live **Calories (`0–500`, starts `380`)** and **Hydration (`0–250`, starts `210`)** mini-gauges right under HP & Stamina in `#hud-bars`, implementing the **+10% sprint burn penalty** (Printed & Polished, Nov 2026 Rust spec).
    - Added **Comfort (`0–100%`)** passive HP regeneration (`up to +3.2 HP/s`) in **Safe Zones**, **Apartment 4B**, **Café Bellini**, and near the **Zuccotti Campfire** when fed (`> 40` Cal & `> 40` H2O).
    - Added **`💧 Water [U]`** (`SurvivalSystem.drinkWater()`, starts with `3` bottles; loot crates & Marco's Double Espresso restock Water): drinking restores **`+30` Hydration, `-5` Radiation & `+5` HP** with procedural `SoundFX.drink()` audio!
    - Upgraded **Radiation (`0–100`)** to accumulate inside unshielded irradiated monuments (mitigated by equipped gear's Rad Protection %) and drain HP smoothly when radiation exceeds `5`.
  - **Bleeding, Wounded Crawl State & Pulsing Heartbeat Audio (`SoundFX.heartbeat()` in `js/graphics.js`, `js/story.js`, `index.html`, `styles.css`)**:
    - Hazmat Scientist attacks and Patrol Helicopter spotlight hits pass through `SurvivalSystem.applyCombatDamage()`, applying armor projectile reduction and **Bleeding (`0–100`)** shown on a pulsing crimson `#vb-bleed` HUD badge.
    - Pressing **`[H]`** (`Medkit [H]`) consumes a **Large Medkit** (`-100` Bleeding, `+45` HP, `+15` Hydration). Marco's **Café Bellini Double Espresso** also restores `+120 CAL, +40 H2O, -50 Bleeding & +1 Water`.
    - Dropping to `≤ 0` HP triggers **Rust's Wounded Crawl State** (`#wounded-vignette` crimson pulse, crouched 3D survivor posture, and pulsing procedural `SoundFX.heartbeat()`): carrying a **Large Medkit** automatically triggers Rust's guaranteed **self-revive** after `3.8s` (or press `[H]` immediately); otherwise revives at Apt 4B / Safe Zone!
  - **Wearable Gear / Armor Presets (`GEAR_PRESETS` + `🦺 Gear [K]` in `js/story.js`, `js/main.js`, `index.html`)**:
    - Press **`[K]`** (or click **`🦺 Gear [K]`**) to cycle 4 authentic Rust & Wall Street loadouts with live 3D outfit swaps (`drawRustHumanoid()`):
      1. **Tactical Vest** (`15%` Rad / `20%` Proj) — Balanced Street Ops
      2. **Hazmat Suit** (`50%` Rad / `30%` Proj / `50%` Cold) — Yellow/slate radsuit with full-hood gas mask for Fed Reserve & NYSE Vaults
      3. **Metal Plate / Facemask** (`10%` Rad / `55%` Proj / `-16%` Cold) — Heavy combat armor against Hazmat Scientists & Patrol Helicopter
      4. **Wall St Exec Suit** (`+15%` QuantHQ passive yield / `+35%` Comfort / `10%` Proj) — Navy mobster/executive suit & fedora
  - **36.3% Scientist Green Keycard Drops & Collectible 3D Loot Bags (`SurvivalSystem.sciLootBags` in `js/story.js`, `js/main.js`)**:
    - Stunning/neutralizing Hazmat Scientists with **`[F]` EMP** now drops a physical 3D **Scientist Loot Bag** at their position (with an emerald shimmer if it rolled a **Green Keycard** at the authentic Rust **`36.3%`** drop rate!) plus Scrap, Tech, Water & Medkits — complete with floating 3D **`PRESS [E] TO PICK UP`** badges!
- **Files touched:** `js/graphics.js`, `js/story.js`, `js/main.js`, `index.html`, `styles.css`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), press **`[V]`** for `3RD` person and press **`[K]`** to swap live between **Tactical Vest → Hazmat Suit → Metal Plate → Wall St Exec Suit** in 3D, press **`[U]`** to drink Water (`+30 H2O, -5 Rad`), and stun a Hazmat Scientist with **`[F]`** to inspect and pick up their dropped 3D loot bag (`36.3%` Green Keycard chance)!

---

## Step 35 — Authentic Rust Dynamic World Events (`WorldEventSystem`: C-130 Airdrops, Supply Signal `[X]`, Harbor Cargo Ship, Patrol Helicopter & Orbital Satellite Crash) (`8ccb091`)
- **What changed:**
  - **C-130 Cargo Plane Airdrops & Throwable Purple Smoke Supply Signal (`[X]` / `🟣 Signal` in `js/story.js`, `js/main.js`, `index.html`)**:
    - Sculpted twin-wing, 4-engine **C-130 Cargo Plane** roars across the Manhattan skyline (`SoundFX.planeRoar()`), dropping a **parachuting 14-slot Rust Airdrop Supply Crate** under a billowing canopy with purple smoke plume (`+140 Scrap, +3 Tech, +2 GPU, +1 Fiber, +1 Fuse, +$35K AUM` + chance of a bonus **Supply Signal**!).
    - Players start with `1` **Purple Smoke Supply Signal** (`#slot-signal`, buyable for `120 Scrap` in `QI HQ [B]` → Electronics); pressing **`[X]`** throws a glowing violet smoke flare right at your street to summon a custom C-130 Airdrop!
  - **Harbor Cargo Ship Event (`WorldEventSystem.cargo` in `js/story.js`, `js/movement.js`, `js/main.js`, `js/world.js`)**:
    - Massive `52m` sculpted **Container Cargo Ship** sails around Battery Park, sounds its deep maritime foghorn (`SoundFX.shipHorn()`), and **docks flush alongside Battery Park Harbor Pier** (`harbor` jump spot) with a **walkable cyan-railed wooden boarding gangplank**!
    - Runs **3 authentic Rust timed loot-refresh rounds** (`45s` each) refreshing **2 onboard military deck crates** + **1 timed 12s Hackable Locked Crate** (`+260 Scrap, +3 GPU, +2 Fiber, +1 Supply Signal & +$65K AUM`) before departing!
  - **Patrol Helicopter Sweep (`WorldEventSystem.heli` in `js/story.js`, `js/main.js`)**:
    - Animated twin-rotor **Patrol Helicopter** orbits Lower Manhattan with a sweeping crimson/amber searchlight cone. Being spotted outdoors triggers a radar lock warning (`SoundFX.heliWarning()`) — duck inside ANY building, B1 Subway, or B2 Sewer to immediately break lock, or fire **`[F]` EMP Pulse** to jam its avionics for **`+120 Scrap, +2 Tech, +1 GPU & +$30K AUM`**!
  - **2026 Rust Orbital Quant Satellite Crash Event (`WorldEventSystem.satellite`)**:
    - Blazing orbital satellite streaks across the skyline and crashes into an open Manhattan plaza (`SoundFX.satCrash()`), leaving smoking golden solar-winged wreckage with floating **`PRESS [E] TO PICK UP`** salvage (`+180 Scrap, +2 GPU, +2 Fiber, +2 Tech & +$45K AUM`).
  - **Live `#world-event-panel` HUD, `G`-Key 2D Map Event Icons & Floating `[E] TO PICK UP` Badges**:
    - Added live event tracker (`📍 Pin`, `🟣 Signal [X]`, `⚡ Event`), live `G`-Key 2D Map icons (`🪂`, `🚢`, `🚁`, `🛰️`), and floating 3D **`PRESS [E] TO PICK UP`** badges over every world-event crate & wreck!
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/movement.js`, `js/story.js`, `js/main.js`, `index.html`, `styles.css`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), press **`[X]`** outdoors to throw a **Purple Smoke Supply Signal** and watch the C-130 drop a parachuting crate straight onto your street, or click **`⚡ Event`** in the right-hand Rust World Events panel to cycle through **Airdrop → Harbor Cargo Ship → Patrol Helicopter → Satellite Crash** (and press **`[G]`** to see all active event icons live on the NYC Blueprint Map)!

---

## Step 34 — Structured Orthogonal Manhattan City-Block Grid, Full Block Sidewalks, 44 Intersections & Zero-Overlap Urban Planning (`dd8f49e`)
- **What changed:**
  - **Orthogonal 16-Road Lower Manhattan Street Grid (`ROADS` in `js/world.js`)**:
    - Replaced the old slightly-slanted roads with a razor-sharp, axis-aligned **16-road Lower Manhattan network** (**9 East–West Streets**: *Beekman, Fulton, Liberty, Pine, Wall, Exchange Place, Beaver, Stone, Battery Loop* + **7 North–South Avenues**: *West, Church, Broadway, Broad, William, Water, South*) with exact curb endpoints and zero overhang stubs!
    - Wall Street now terminates authentically at **Broadway & Trinity Church**; **Exchange Place** runs cleanly between Café Bellini/QuantInvests HQ/FDNY Ten House and NYPD 1st Precinct/Apt 4B; **Broad Street** runs dead-center over the B2 Broad St Sewer Trunk!
  - **Automatic 44-Intersection Junction Pads & NYC Zebra Crosswalks (`buildManhattanWorld()` in `js/world.js`)**:
    - Automatically computes every valid `(N–S, E–W)` road crossing inside Manhattan and lays down a flush dark-asphalt intersection pad plus crisp white NYC zebra crosswalks & stop bars on every outgoing arm!
  - **Full City-Block Raised Manhattan Granite Sidewalks & Curbs (`STRUCTURED_BLOCKS` & `addBlockSidewalk()` in `js/world.js`)**:
    - Every single city block across Lower Manhattan now sits on a continuous **walkable `Y = 0.24m` granite flagstone sidewalk** with pale granite curbstones strictly on road-facing edges — zero sidewalks ever cross a street or intersection, and automatic rectangular cutouts keep all 3 sunken B1 subway stairwells and the Federal Reserve / Fulton Oculus interiors 100% unobstructed!
  - **Zero-Overlap Structured City-Block Skyscrapers & Aligned Street Furniture (`js/world.js`, `js/main.js`, `js/movement.js`)**:
    - Replaced random jittered skyscraper scattering with clean architectural lot subdivision inside every city block (`3.2m`–`4.2m` pedestrian sidewalk setback on all 4 street edges, `2.6m` light-well alleys, 1F dark-granite retail/lobby plinths, `0` road/intersection overlaps verified mathematically!).
    - Realigned all `TRAFFIC_SIGNALS`, `STREETLAMPS`, `STREET_TREES`, LinkNYC kiosks, bus shelters, hydrants, ADA tactile curb mats, `TRAFFIC_LANES` (added Liberty St traffic too!), and all 8 `DRIVABLE_CAR_SPAWNS` flush to the exact straight curbs!
- **Files touched:** `js/world.js`, `js/main.js`, `js/movement.js`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `README.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), press **`[G]`** to inspect the structured orthogonal 16-road Blueprint grid, then switch to **`Exterior`** or **`Walk [FPS]`** to walk or drive down Broad St, Wall St, Exchange Place, Pine St, Liberty St, and Broadway — every building sits cleanly on a curbed granite sidewalk with zero road/intersection overlap!

---

## Step 33 — Interactive 3D Hardware Inspector inside HQ & Specialty Field Hardware Drops (`ECC RAM`, `NVMe Gen5`, `240V Breaker`) (`aa87865`)
- **What changed:**
  - **Interactive 3D Crosshair Hover/Click Personal AI Hardware Inspector (`HW_3D_HITBOXES`, `QuantHQSystem.raycastHardware()` in `js/story.js`, `#hw-inspector` in `index.html`/`styles.css`, `js/main.js`, `js/movement.js`)**:
    - Aiming your crosshair directly at any of the **18 mounted 3D Personal AI Hardware components** on the HQ ESD Workbench (E-ATX PCB, VRM, CPU, ECC RAM, NVMe SSDs, BMC/IPMI, Dual Tensor GPUs, NVLink, 2400W PSU, 480mm Liquid Loop) OR the SE 42U Datacenter Rack (4U Chassis, 100GbE QSFP28 Fiber, 400GbE ToR Switch, 24-Bay ZFS Array, 240V Sub-Panel, Online UPS, Liquid CDU Chiller, Sovereign Local AI Beacon) highlights that exact 3D component with a pulsing translucent cyan box and pops up a live inline **`#hw-inspector`** spec tooltip — zero modal needed!
    - Shows Tier badge, `● MOUNTED IN 3D` status, engineering spec, plain-English `"Why AI needs it"`, live `+VRAM / +tok/s / +$/s` contribution, and lets you press **`[E]`** (or click directly in FPS / right-click) to jump straight into that component's Tier in the Personal AI Hardware Lab!
    - Aiming at the empty ESD Mat before mounting parts displays a starter prompt showing how many free field-salvaged parts are ready to mount!
  - **3 Collectible 3D Specialty Hardware Drops across Port & B2 Sewers (`hw_ram`, `hw_nvme`, `hw_240v` in `js/graphics.js`, `js/world.js`, `js/story.js`, `js/main.js`)**:
    - **`256GB ECC DDR5 RAM Kit` (`hw_ram`)** — Sculpted twin cyan-topped DIMMs floating on **Battery Park Harbor Pier** beside the NY Harbor Ferry & shipping containers (`X = -35, Z = 290`).
    - **`Enterprise NVMe Gen5 SSD` (`hw_nvme`)** — Copper-finned M.2 NVMe blade with pulsing emerald PLP LED along the **B2 Broad St Sewer Main Trunk** (`X = -5.8, Y = -10.0, Z = 104`).
    - **`240V / 3-Phase Breaker Panel` (`hw_240v`)** — Industrial amber high-voltage breaker panel along the **B2 Wall St East Sewer Cross-Trunk** toward the Federal Reserve Culvert (`X = 64.0, Y = -10.0, Z = 33.2`).
    - Picking up any drop unlocks a **100% FREE SALVAGE INSTALL (`🎁 FIELD SALVAGE — FREE (0 SCRAP!)`)** in the Personal AI Hardware Lab (bypassing Scrap/Electronics/prereq costs — or converting to `+120 Scrap, +1 Tech & +$15,000 AUM` if already mounted!), persisted in `localStorage` and announced on the AI Companion iPad!
- **Files touched:** `index.html`, `styles.css`, `js/graphics.js`, `js/world.js`, `js/story.js`, `js/main.js`, `js/movement.js`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), click **`AI Hardware Workbench`** in the Jump List and point your crosshair right at the ESD Workbench (or mount the E-ATX PCB / CPU / GPUs and hover each part to inspect live 3D specs without opening `[B]`!), then jump to **`B2 Sewer Hub`** or **Battery Park Harbor** to scavenge the glowing **`ECC RAM`**, **`NVMe Gen5`**, and **`240V Breaker`** drops for free 3D mounting!

---

## Step 32 — Lower Manhattan B2 Brick-Arched Sewer System & Cross-District Act V Mission Network (`477b27b`)
- **What changed:**
  - **Walkable 622m B2 Brick-Arched Lower Manhattan Sewer Network (`buildSewerSystem()` in `js/world.js`, `TEX.sewerBrick` & `TEX.sewerSign` in `js/graphics.js`)**:
    - Built a continuous `622m` underground brick-vaulted drainage grid at **`Y = -10.0m`** (cleanly below B1 Subway at `-5.8m`) spanning **6 vaulted junction chambers**, **5 destination terminal chambers**, and **10 straight barrel-vaulted brick corridors**.
    - Features damp mossy 19th-century Manhattan brickwork (`TEX.sewerBrick`), angled barrel-vault arch ribs every `8m`, **dual elevated concrete catwalk ledges**, a **central animated flowing storm-water channel** (`isSewerWater` shader ripple flow moving south toward NY Harbor + `SoundFX.sewerSplash()` water footsteps!), crossover grate footbridges, overhead cast-iron pipes & glowing cyan fiber conduits, alternating **warm amber & mossy-emerald caged tunnel lamps**, rising **subterranean steam vents** (`js/main.js`), and resonant subterranean footsteps (`SoundFX.step()` / `SoundFX.sewerHatch()`).
  - **9 Interactive Cross-District Access Points (`SEWER_ACCESS` in `js/world.js`, `useSewerAccess()` in `js/movement.js`, `getInteractable()` in `js/story.js`)**:
    - **Port / Battery Park Harbor Outfall Culvert** (`X=-35, Z=263` ↔ B2 Outfall Culvert with barred iron discharge grille & smuggled Tensor GPU cargo).
    - **Café Bellini Mobster Cellar Trapdoor** (`X=-41.4, Z=52.2` behind Don Sal's back-room poker table ↔ B2 Bellini Bootlegger Cellar with oak casks & Contraband Drop Table).
    - **B1 Subway Maintenance Bypass Hatch** (`X=-25.5, Y=-5.8, Z=-3.0` off the B1 West Tunnel mouth ↔ B2 North Maintenance Hub).
    - **3 Interactive Manhattan Street ConEd Manholes** (`Broad & Wall`, `Broad St ConEd Roadwork Barricade`, and `Wall St outside QuantInvests HQ`) highlighted with glowing amber DEP rim collars.
    - **3 Building Sub-Basements**: **QuantInvests.com HQ Basement Fiber Vault** (glowing cyan floor hatch at `X=34.2, Z=51.5`), **NYSE / 11 Wall Vault Sub-Cellar** (`11 Wall Lobby` utility grate), and **Federal Reserve Bullion Vault Drainage Culvert** (stealth floor infiltration grate emerging straight inside the Sovereign Gold Vault!).
  - **Act V Underground Story Missions & 5-Act Noir Chronicle (`STORY_MISSIONS` 11–13 & `StoryDialogue` in `js/story.js`)**:
    - Added **Mission 11 (*Harbor-to-Bellini B2 Sewer Smuggling Run*)**, **Mission 12 (*Subway-to-Street B2 Stealth Sewer Bypass*)**, and **Mission 13 (*Vault Drainage Infiltration Beneath NYSE & Fed Reserve*)**, plus **ACT V** in the Noir Chronicle (`[J]`), voiced Don Sal B2 trapdoor dialogue, and 2 quick-jump buttons (`B2 Sewer Hub` & `B2 Harbor Sewer Outfall`) in `#interior-jumps`.
  - **`G`-Key 2D Blueprint Map B2 Sewer Layer (`drawRustMap()` in `js/world.js`, `index.html`)**:
    - Added toggleable **`B2 Sewers: ON/OFF`** button (`#map-toggle-sewer`), dashed **amber B2 Sewer Trunk lines**, and color-coded circular manhole/grate/cellar/outfall markers across the NYC Blueprint & Rust Map!
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/movement.js`, `js/story.js`, `js/main.js`, `index.html`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), press **`[G]`** to inspect the amber **B2 Sewer Trunk** overlay & manhole markers, then click **`B2 Sewer Hub (Broad & Wall)`** or **`B2 Harbor Sewer Outfall`** in the Jump List (or pry open any glowing amber ConEd Manhole / Don Sal's back-room cellar trapdoor with **`[E]`**) to explore the brick-arched tunnels and run the Act V Harbor-to-Bellini Smuggling Run & Fed Vault Drainage Infiltration!

---

## Step 31 — NYPD 1st Precinct Police Station & FDNY Engine 10 / Ladder 10 Firehouse + Drivable Police Cruiser & Ladder Fire Truck (`77caf0b`)
- **What changed:**
  - **NYPD 1st Precinct Station House (`buildEmergencyStations()` in `js/world.js`, `TEX.nypdSign` in `js/graphics.js`)**:
    - Built on the West Broad St block (`X: -44..-24, Z: 78..98`) directly across from **Apartment 4B** and right down the block from **Café Bellini**!
    - Features 3-story Beaux-Arts limestone facade, rooftop police radio mast, illuminated **`NYPD • 1ST PRECINCT`** fascia plaque, twin iconic glowing **emerald-green NYC precinct lantern globes**, Safe-Zone healing, and an **enterable 1F Precinct Lobby** with mahogany Desk Sergeant's counter, gold precinct shield, live dispatch screens, waiting bench & supply crate.
  - **FDNY Engine 10 / Ladder 10 Firehouse ("Ten House") (`buildEmergencyStations()` in `js/world.js`, `TEX.fdnySign` in `js/graphics.js`)**:
    - Built on the South Wall St block (`X: 60..82, Z: 44..66`) right next door to **QuantInvests.com HQ**!
    - Features 3-story red-brick & limestone Manhattan firehouse architecture, **twin wide-open crimson-framed apparatus bays** with rolled-up white overhead doors, illuminated **`FDNY • ENGINE 10 / LADDER 10`** fascia plaque, red firehouse beacon lanterns, Safe-Zone healing, and an **enterable 1F Apparatus Bay** with a **gleaming brass fireman's pole**, yellow firefighter turnout gear locker rack, coiled red hoses, dispatch board & supply crate!
  - **Drivable NYPD Police Cruiser & FDNY Ladder Fire Truck (`js/graphics.js`, `js/movement.js`, `js/main.js`, `index.html`)**:
    - Parked live out front of each station (`car_nypd_cruiser` on Broad St & `car_fdny_truck` on Wall St — enter/drive anytime with **`[E]`**!):
      - **NYPD 1st Precinct Interceptor (`police`)**: White/NYPD-blue side stripes, push-bar bumper, **live flashing Red/Blue rooftop lightbar**, high-speed `38 m/s` (`~85 MPH`) pursuit tuning, and **`H`** sounds an **NYPD Police Siren Yelp (`SoundFX.sirenPolice()`)**!
      - **FDNY Ladder 10 Fire Truck (`fire`)**: Crimson/white crew cab, silver roll-up equipment doors, **extendable brushed-aluminum rooftop aerial ladder**, chrome front bumper, **live flashing Red/White lightbar**, elevated cab cockpit view, and **`H`** blasts a **deep FDNY Air Horn (`SoundFX.sirenFire()`)**!
    - Added both stations to `MONUMENTS` (`G`-Key Blueprint Map & Compass), `SPOTS`, and `#interior-jumps` (`NYPD 1st Precinct` & `FDNY Engine 10 Firehouse`).
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/movement.js`, `js/main.js`, `index.html`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), click **`NYPD 1st Precinct`** or **`FDNY Engine 10 Firehouse`** in the right Jump List — walk inside the precinct lobby & firehouse apparatus bay (check the brass fireman's pole!), then press **`[E]`** beside the **NYPD Cruiser** or **FDNY Ladder Truck** out front and press **`[H]`** to blast the siren/air horn!

---

## Step 30 — Drivable NYC Vehicles, Arcade-Sim Driving Physics & Detailed 3D Vehicle Cockpit Interiors (`cc63119`)
- **What changed:**
  - **6 Live Drivable NYC Vehicles across Broad St & Wall St (`DRIVABLE_CARS` & `DriveSystem` in `js/movement.js`, `js/world.js`, `js/story.js`)**:
    - Converted all 6 curbside Wall Street & Broad Street vehicles (*Black Wall St Town Car*, *NYC Yellow Medallion Cab*, *Silver Executive Sport Sedan*, *Black Executive SUV* outside Café Bellini, *Navy Wall St Sedan*, and *East Wall St Yellow Cab*) into **live drivable 3D vehicles** you can walk up to and enter/exit anytime with **`[E]`**!
    - Implemented smooth arcade-sim driving physics: torque-curved **`W/S`** throttle/braking/reverse, speed-sensitive **`A/D`** steering (never spins in place), **`Space`** handbrake drift, **`Shift`** Turbo Sport Boost, **`H`** dual-tone NYC Car Horn (`SoundFX.carHorn()` + `SoundFX.engineStart()`), multi-point bumper building collision sliding, and full elevation tracking up the **Brooklyn Bridge Viaduct (`0m → 16m`)**!
  - **Detailed 3D Vehicle Cockpit Interior (`drawVehicleInterior()` in `js/main.js`) & Smooth Chase Camera (`[V]`)**:
    - **`1ST [V]` Interior Cockpit View:** Sits in the US left-side driver seat with your car's painted sloped **hood** visible ahead, sculpted **leather dashboard cowl**, glowing live **digital RPM/speed instrument cluster**, **QuantInvests Nav infotainment screen** (`TEX.qiScreen`), glowing **NYC TLC Taxi Fare Meter** (in Yellow Cabs!), **animated 12-segment 3D steering wheel** with **gloved hands gripping 9-and-3 and rotating smoothly as you steer**, animated **gear shifter stalk**, angled **A-pillars**, roof headliner, **rearview mirror**, side door panels + **wing mirrors**, and **leather passenger seat** when you look around!
    - **`3RD [V]` Smooth Follow Chase Camera:** Trails smoothly behind your sculpted 3D car with mouse-look orbit and live glowing headlights/taillights.
  - **Live Digital Vehicle Speedometer & Gear HUD (`#drive-hud` in `index.html`, `styles.css`)**:
    - Displays live **`MPH`**, automatic **`GEAR` (`P / R / 1–5`)**, glowing **`RPM` rev bar**, `DRIFTING / TURBO BOOST / BRAKING` indicator, and cockpit/chase mode pill!
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/movement.js`, `js/story.js`, `js/main.js`, `index.html`, `styles.css`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), head down to Broad Street (outside Apt 4B, Café Bellini, or QuantInvests HQ), walk up to any parked **Yellow Cab**, **Black SUV**, or **Executive Sedan** and press **`[E]`** to hop into the 3D cockpit — press **`W/S/A/D`** to drive, **`Space`** to drift, **`Shift`** to boost, **`H`** to honk, **`[V]`** to toggle **1st-Person Cockpit ↔ 3rd-Person Chase**, and **`[E]`** to park and step out!

---

## Step 29 — Interactive 3D Office & Datacenter Interior Designer Studio inside QuantInvests HQ (`147e0db`)
- **What changed:**
  - **Live Architectural Material, Theme & Lighting Customizer (`DESIGN_THEMES`, `DESIGN_FLOORS`, `DESIGN_ACCENTS`, `DESIGN_LIGHTS` in `js/story.js`)**:
    - Added **`3. Interior Designer 🎨`** tab inside **`QI HQ [B]`** with **4 one-click interior themes** (*Cyberpunk Quant*, *Wall St Mahogany*, *Clean-Room AI Lab*, *Noir Crimson Lounge*) plus independent mix-and-match controls for **4 Floor Finishes** (*Obsidian Slate*, *Italian Marble*, *Warm Walnut Hardwood*, *Datacenter Perf-Tile*), **6 LED Accent Colors** (Cyan, Emerald, Gold, Violet, Crimson, Arctic White), and **4 Ceiling Lighting Moods** (*Bright Studio*, *Tactical Cyan*, *Warm Executive*, *Moody Cold-Aisle*) — updating the 3D HQ floor overlay, perimeter LED baseboards, overhead light bars & themed props instantaneously!
  - **Interactive 8×7 HQ Floorplan Grid & 12-Piece 3D Office + Datacenter Catalog (`DESIGN_CATALOG` in `js/story.js`, `index.html`, `styles.css`)**:
    - Click any of the 46 open floorplan tiles (with doors, reception, AI workbench, 42U rack & Pipeline Wall cleanly reserved) to place or remove (**100% Scrap refund!**) rotatable (`0° / 90° / 180° / 270°`) 3D props:
      - **6 Office Pieces:** *Executive Glass Desk & Dual Monitors*, *Wall St Leather Lounge & Table*, *Illuminated Indoor Ficus Planter*, *Espresso & Cold-Brew Break Bar*, *Frosted Glass Office Divider Wall*, *Gold Bullion & Holo Pedestal*.
      - **6 Datacenter Pieces:** *42U Liquid-Cooled GPU Server Rack*, *Cold-Aisle Glass Containment Pod*, *Overhead Optical Fiber Cable Tray*, *Datacenter CRAC Thermal Chiller*, *Online UPS Battery Bank Cabinet*, *NOC 3-Screen Telemetry Pillar*.
    - Added **2 one-click layout templates** (*✨ Boutique Quant Office* & *❄️ Hyperscale AI Datacenter*) + `Clear (Refund)`, live passive yield bonuses (`+$15–$110/s` per placed piece), and full `localStorage` persistence!
- **Files touched:** `js/story.js`, `index.html`, `styles.css`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), step inside **QuantInvests.com HQ** and press **`[B]`** → click **`3. Interior Designer 🎨`**, swap themes/floors/LED accents, click tiles on the 8×7 floorplan grid (or click **✨ Boutique Quant Office** / **❄️ Hyperscale AI Datacenter**), close `[B]`, and walk around your custom-designed 3D Office or Datacenter!

---

## Step 28 — Interactive 3D Personal AI Hardware Workbench & 18-Part Assembly Lab inside QuantInvests HQ (`8ff7c98`)
- **What changed:**
  - **Physical 3D ESD Hardware Assembly Workbench inside QuantInvests.com HQ (`js/world.js`, `js/story.js`)**:
    - Built an industrial ESD-safe electronics workbench (`X = 46.2, Z = 47.0, Y = 0.5m`) inside QuantInvests HQ featuring a tubular steel frame, anti-static ESD mat, overhead bright LED electronics task-light gantry, diagnostic oscilloscope screen, magnetic parts tray, direct **`[E]`** interaction, and a 1-click **`AI Hardware Workbench (LAB [E])`** jump button!
    - **Live Piece-by-Piece 3D Hardware Construction (`QuantHQSystem.rebuild3D()`):** Every component you install physically appears in 3D right on the ESD Workbench (Tiers 1–2: `12-Layer E-ATX PCB`, `24+2 VRM Heatsinks & Capacitors`, `Server CPU`, `8× ECC DDR5 Cyan DIMMs`, `Twin Copper Gen5 NVMe SSDs`, `BMC/IPMI Chip`, `Dual Tensor GPUs`, `NVLink Bridge`, `2400W Titanium PSU + Cables`, `480mm Open-Loop Liquid Cooling`) and in the South-East HQ Datacenter Bay (Tiers 3–4: `42U Rack + 4U Chassis`, `100GbE QSFP28 Optical Patch Lines`, `Top-of-Rack 400GbE Switch`, `24-Bay ZFS NVMe Array`, `240V/3-Phase Wall Sub-Panel`, `Online Double-Conversion UPS`, `Liquid CDU Chiller`, and `Local AI Stack Beacon`)!
  - **Interactive `2. Personal AI Hardware Lab (0/18)` Tab inside `QI HQ [B]` (`index.html`, `styles.css`, `js/story.js`)**:
    - Added live rig telemetry (`RIG ASSEMBLY 0/18`, `TOTAL AI VRAM (GB)`, `LOCAL SPEED (tok/s)`, `HARDWARE YIELD (+$/s)`), 4-stage visual blueprint progress bars, tier filter pills (`All` / `1. Motherboard` / `2. Multi-GPU Node` / `3. 4U Rack Server` / `4. Private Datacenter`), real engineering specs, plain-English `"Why AI needs it:"` explanations, logical prerequisite chains, Online UPS `+25%` Flash-Crash yield protection, full `localStorage` persistence, and AI Companion iPad announcements!
- **Files touched:** `js/world.js`, `js/story.js`, `index.html`, `styles.css`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), click **`AI Hardware Workbench`** in the right Jump List, press **`[E]`** at the glowing ESD bench (or **`[B]`** → **`2. Personal AI Hardware Lab`**), install the **E-ATX Motherboard PCB** (`25 Scrap`), **VRM Power Stage**, **CPU**, **ECC RAM**, and **GPUs**, close the modal, and watch every part appear physically in 3D right on your workbench!

---

## Step 27 — Personal AI Hardware Parts Blueprint & Built-In 10-Lesson Curriculum (`46d6624`)
- **What changed:**
  - **Complete Real-World Personal AI Hardware Parts Reference ([docs/PERSONAL_AI_HARDWARE_BLUEPRINT.md](docs/PERSONAL_AI_HARDWARE_BLUEPRINT.md))**:
    - Documented **26 real-world hardware & infrastructure items** across 4 progressive tiers so players can learn exactly how to build their own Personal AI from bare silicon to a 24/7 private datacenter:
      1. **Tier 1 — Motherboard & Bare-Metal Core** (`PCB & Chipset`, `VRM Power Phases`, `High-Lane Server CPU`, `PCIe Gen5 Lanes`, `ECC DDR5 RAM`, `NVMe Gen5 SSDs`, `BIOS/UEFI + BMC/IPMI`, `PTM7950 Thermal Interface`).
      2. **Tier 2 — Multi-GPU AI Compute Node** (`High-VRAM Tensor GPUs`, `Shielded Gen5 Risers`, `NVLink / PCIe / RDMA Fabric`, `80+ Titanium PSUs`, `Liquid Cooling Loops`, `High-Static-Pressure Airflow`).
      3. **Tier 3 — 4U Rackmount Server & Cluster** (`4U/8U Chassis & Rails`, `Dual-Socket & Hot-Swap N+1 PSUs`, `100GbE/400GbE SmartNICs`, `QSFP28 Optical Fiber`, `Top-of-Rack Switch`, `42U Cabinet & Metered PDUs`, `Shared ZFS/NVMe Vector Storage Array`).
      4. **Tier 4 — Private Personal AI Datacenter** (`240V/3-Phase Sub-Panel & Breakers`, `Online Double-Conversion UPS & ATS`, `Hot/Cold-Aisle Liquid CDU Chiller`, `Dual-ISP Zero-Trust Overlay`, `Local Inference Stack: vLLM / llama.cpp / Vector DB / Agents`).
  - **Built-In Playable 3rd Curriculum Subject (`js/curriculum.js`)**:
    - Added **`🖥️ Personal AI: Motherboards, Servers & Datacenters`** (`personal_ai_hardware`) with **6 Hardware Ranks** (`Tinkerer` → `AI Founder`) and **10 interactive lessons + knowledge checks** playable immediately inside **`Roadmap [T]`**.
  - **Crafting Roadmap Queued in `TODO.md`**:
    - Added the **Personal AI Hardware Workbench & Craftable Motherboard/Server/Datacenter Parts** milestone to `TODO.md` alongside the **Lower Manhattan Sewer System**.
- **Files touched:** `docs/PERSONAL_AI_HARDWARE_BLUEPRINT.md`, `js/curriculum.js`, `TODO.md`, `CHANGELOG.md`, `PROJECT_STATUS.md`, `README.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), press **`[T]`** (`Roadmap [T]`), and switch the subject dropdown to **`🖥️ Personal AI: Motherboards, Servers & Datacenters`** to explore all 10 hardware lessons & quizzes!

---

## Step 26 — Authentic NYC MTA Subway Entrances, B1 Wall St Station, Industrial Underground Tunnels & Upgraded R142 `4/5` Train (`13527cf`)
- **What changed:**
  - **Authentic NYC MTA Street Subway Entrances (`addSubwayKiosk()` in `js/world.js`)**:
    - Rebuilt all 3 Manhattan subway entrances (**Wall St & Broad**, **Trinity / Broadway**, **Fulton Hub**) with **raised granite foundation curbs**, **open dark-green cast-iron balustrade railings** (vertical balusters & newel posts), **fluted lamp posts** crowned by **true spherical glowing emerald-green MTA globes** (`addEllipsoid` + white lower glass collar), **sheltering weather canopy hoods**, illuminated double-sided `SUBWAY • WALL ST 4 5 / J Z` archways, yellow ADA curb threshold pads, and **continuous brushed-steel stair handrails**!
  - **Upgraded B1 Wall St Subway Station (`js/graphics.js`, `js/world.js`, `js/story.js`)**:
    - Upgraded `TEX.subwayTile` to crisp **`512×512` glossy white beveled ceramic subway bricks** with the historic IRT emerald-green & gold terra-cotta `"WALL ST • 4 5"` mosaic frieze and lower grime gradient.
    - Added the classic **interactive NYC MTA Station Agent / Token Booth** (armored glass kiosk, green steel base, stainless deal tray, glowing `MTA INFO • OMNY` header & interior desk lamp), **MetroCard/OMNY touch vending machines**, backlit **QuantInvests & Café Bellini** track-wall ad lightboxes, riveted I-beam columns with granite plinths & flared capitals, white stand-back platform edge striping, a **wooden 600V third-rail protection board**, and overhead utility + glowing cyan P2P fiber conduits!
  - **Atmospheric Walkable Underground Tunnels (`West → Trinity` & `North → Fulton` in `js/world.js`)**:
    - Upgraded both walkable tunnels with **structural dark-steel I-beam arch ribs & angled corner haunch struts** (`addLimbSegment`), **wall-mounted industrial pipes, yellow HV power & glowing cyan P2P fiber conduits**, **concrete side curbs + flush center drainage grate trenches**, **caged ceiling lamps**, **glowing green overhead EXIT wayfinding signs**, and iconic **NYC Subway Blue-Light Emergency Phone & Red Fire-Alarm stations**!
  - **Sculpted 3-Car R142 `4/5` Express Subway Train & Live Track Signals (`js/main.js`, `js/story.js`)**:
    - Added **true round cylindrical steel bogie wheels**, **dark rubber accordion gangways** linking cars, **physically sliding stainless passenger doors** that glide open at the platform (revealing glowing warm interiors) and close before departing, rooftop HVAC pods, front operator windshield + round glowing headlights/green `4` route badge, **live 3-aspect Red/Yellow/Green track signals** at both tunnel mouths, and live next-destination display in the `[E]` boarding prompt!
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/main.js`, `js/story.js`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), click **`Wall St MTA Subway Entrance`** to walk down the new cast-iron balustraded entrance with spherical green globes and brushed-steel stair rails into B1 Wall St Station, watch the R142 `4/5` train pull in with round bogie wheels and sliding doors, and walk down either the **West → Trinity** or **North → Fulton** steel-ribbed tunnels!

---

## Step 25 — Detailed Lower Manhattan Coastline, High-Detail Roads & Sidewalks + Sculpted 3D NYC Vehicles (`9c34411`)
- **What changed:**
  - **Sculpted 3D NYC Vehicles — Zero Matchboxes (`drawSculptedVehicle()` in `js/graphics.js`, `js/main.js`, `js/world.js`)**:
    - Replaced boxy matchbox cars and square wheels across **both** live traffic (`js/main.js`) and curbside parked cars (`js/world.js`) with a shared sculpted 3D vehicle engine (`cab`, `suv`, `sedan`, `bus`, `truck`).
    - Features **true round 3D cylindrical tires** with silver alloy rims, center lug hubs & wheel-well arches, **sloped aerodynamic hoods**, **angled windshields & fastback windows** with A/B pillars, **side wing mirrors**, chrome grilles & beltlines, curved glowing headlamps & LED tail-lights, twin chrome exhaust tips, NYC gold license plates, cab checkerboard trim + sculpted medallion dome, MTA bus rooftop HVAC pods, and delivery truck cab wind fairings!
  - **Detailed Lower Manhattan Coastline, Seawall Promenade & Waterfront Piers (`buildCoastlineDetails()` in `js/world.js`)**:
    - Wrapped the entire Manhattan shoreline with a continuous **granite seawall promenade coping**, **cast-iron waterfront railings**, **promenade lantern streetlamps**, **timber fender pilings**, and **granite shoreline rip-rap boulders**.
    - Upgraded all **15 Hudson & East River Finger Piers** with wooden plank decks, white concrete safety curbs, river support pilings, iron mooring bollards, pier warehouse sheds, and glowing maritime channel navigation beacons (green Hudson / red East River).
    - Upgraded **Battery Park Harbor** with harbor-view promenade benches, 5-piling wooden ferry slip dolphins, floating red/green channel buoys, and a **moored 2-deck NY Harbor Ferry (Staten Island orange/navy/white)** with wheelhouse, illuminated passenger cabin windows & radar mast!
  - **High-Detail Manhattan Roads & Sidewalks (`js/graphics.js`, `buildStreetDetails()` in `js/world.js`)**:
    - Upgraded `TEX.sidewalk` to crisp **`512×512` Manhattan bluestone/granite flagstones** with beveled slab joints, broom finish & mica speckle.
    - Added **NYC green protected bike lanes** with white buffer stripes, **3D flush ConEd manhole covers**, **curbside storm-drain catch basins**, **painted white roadway lane arrows**, **bright-yellow ADA tactile curb ramps**, **modern LinkNYC glowing cyan Wi-Fi kiosks**, **ConEd orange/white roadwork barricades & reflective cones**, **corner newspaper boxes**, **sidewalk park benches**, **wrought-iron tree guards**, and **organic multi-cluster tree canopies**!
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/main.js`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`) — step onto Broad & Wall St to inspect the sculpted round-wheeled cars/cabs/SUVs, green bike lane, ADA yellow curb mats, LinkNYC kiosks & ConEd roadwork cones, then jump to **Battery Park Harbor** (or Orbit out) to view the granite seawall promenade, lit waterfront piers & moored NY Harbor Ferry!

---

## Step 24 — Actionable Liquidity Event Playbooks, Realistic 4:00 Windows & Perpetual Empire Buffs (`5bae811`)
- **What changed:**
  - **Realistic Multi-Minute Liquidity Event Windows (`MARKET_REGIMES` in `js/story.js`)**:
    - Expanded every Liquidity / Market Catalyst window from `24–30s` to a realistic, playable **`4:00` (`240s`)** (with a **`1:30` (`90s`)** steady prep window between cycles — or press **`[N]`** anytime to trigger the next catalyst immediately), displayed cleanly in **`MM:SS`** format.
    - Added a **`⏸ Hold` / `▶ Live`** toggle right on `#market-tape` (`∞ HELD`) so you can hold any active Liquidity Event window indefinitely while completing your objective!
  - **Step-by-Step "What To Do Next" Playbooks & 1-Click `📍 Pin` Goal (`index.html`, `styles.css`, `js/story.js`, `js/companion.js`)**:
    - Upgraded `#market-tape` with a plain-English **`WHAT TO DO NEXT:`** action box, live status pill (`ACTION PLAYBOOK` → `✓ KEPT IN PERPETUITY`), and a **`📍 Pin`** button that sets the 3D Destination Marker & top rotating directional arrow directly onto the best landmark for that liquidity event.
    - Wired real completion triggers across all 4 Liquidity Events (*AI Tech Earnings Breakout*, *FOMC 25bps Liquidity Wave*, *VIX 44 Liquidity Flash Crash*, *Wall St Gamma Squeeze*) — e.g., EMP a Hazmat `[F]`, hedge in 2D/3D Pipeline `[P]`, grab Marco's Espresso `[E]`, ring the NYSE 2F Opening Bell `[E]`, loot a crate/pickup `[E]`, visit/upgrade QuantInvests HQ `[B]`, or claim a Roadmap Lesson `[T]`.
  - **Perpetual Empire Buffs Kept Forever (`MarketEventSystem.perpetual` & `SaveSystem`)**:
    - Completing any Liquidity Event awards instant Scrap + AUM Cash **AND permanently stacks a Perpetual Buff** kept in perpetuity across sessions (`+15% AI Core Alpha`, `+12% HQ Yield & Safe Heal`, `+10% Crate Salvage Scrap`, `+12% AUM Dividend`), actively applied across `QuantHQSystem.tick()`, crate looting, safe-zone healing, and event payouts, and displayed live in the `#mkt-perpetual` vault strip and AI Companion iPad (`[C]`).
- **Files touched:** `js/story.js`, `js/pipeline.js`, `js/main.js`, `js/companion.js`, `index.html`, `styles.css`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), press **`[N]`** to trigger a Liquidity Event (`4:00` countdown), read the **`WHAT TO DO NEXT:`** box on the right HUD, click **`📍 Pin`** (or **`⏸ Hold`** if you want unlimited time), complete the action (e.g., open Pipeline `[P]` or drink Marco's Espresso during a Flash Crash), and watch your **`∞ KEPT IN PERPETUITY`** buff lock permanently!

---

## Step 23 — Organic Sculpted Character Body, Smooth Tapered Limbs & Anatomical Fingered Hands (`1c40d8a`)
- **What changed:**
  - **Smooth Organic 3D Primitives (`js/graphics.js`)**:
    - Added **`addLimbSegment(group, mat, p0, p1, r0, r1, segs, col, em)`** — smooth-shaded oriented 3D tapered bone capsules connecting any two 3D joints with curved per-vertex normals (replacing rigid vertical cube limbs!).
    - Added **`addEllipsoid(group, mat, cx, cy, cz, rx, ry, rz, rotY, col, em, segs, rings)`** — smooth-shaded rounded organic 3D ellipsoids for human heads, shoulder deltoids, elbows, knees, palms, helmet domes & Mobster fedora crowns.
  - **Less-Boxy Organic 3D Character Kinematics (`drawRustHumanoid()` in `js/main.js`)**:
    - Replaced blocky limbs and torsos for the **User Survivor**, **3 Café Bellini Mobsters**, and **3 Hazmat Scientists** with athletic tapered torsos, smooth rounded heads/helmets/fedoras, rounded shoulder/elbow/knee joints, angled tapered thighs/shins/biceps/forearms, natural **hip & shoulder counter-rotation** + subtle vertical walk bounce, and **sculpted 3rd-person palms, opposable thumbs & curled finger clusters**.
  - **Anatomical 1st-Person FPS Forearms & Fingered Hands (`drawFPSViewmodel()` & `drawGlovedHand()` in `js/main.js`)**:
    - Replaced blocky FPS rectangle hands with angled organic tapered sleeves coming in from off-screen elbows, rounded cuffs, wrapped glowing cyan tactical watch band, and **fingerless tactical gloved hands** featuring tapered palms, **2-segment opposable thumbs**, and **4 individual 2-segment curled fingers** (Index, Middle, Ring, Pinky with skin fingertips) cradling the live **QuantInvests AI iPad**.
- **Files touched:** `js/graphics.js`, `js/main.js`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`) and look at your **1st-person hands (`1ST [V]`)** holding the AI iPad — then press **`[V]`** to switch to **`3RD [V]`** and walk/sprint/crouch to watch the smooth tapered limbs, counter-rotating hips/shoulders, and rounded character geometry!

---

## Step 22 — Character Voice Acting for NPC Conversations & 4-Act Noir Narration (`6705f40`)
- **What changed:**
  - **Zero-Dependency Character Voice Engine (`VOICE_CAST` & `VoiceActors` in `js/story.js`)**:
    - Added distinct Web Speech API (`speechSynthesis`) voice profiles for every Café Bellini character + the Story Narrator:
      - **Don Salvatore Bellini (`don`)**: Deep, calm godfather cadence (`pitch: 0.72, rate: 0.88`).
      - **Marco Conti (`marco`)**: Warm, energetic NYC barista (`pitch: 1.04, rate: 1.05`) + spoken espresso pour line.
      - **Vinny "Two-Ticks" Moretti (`vinny`)**: Fast-talking Broad St lookout (`pitch: 0.92, rate: 1.16`).
      - **Noir Narrator (`narrator`)**: Documentary-noir narration (`pitch: 0.85, rate: 0.95`) via **`🔊 Narrate`** buttons on each Act card in the 4-Act Chronicle.
  - **Clean Conversation Audio Controls (`index.html`, `js/story.js`)**:
    - Added **`🔊 Voice: ON/OFF`** toggle in `#story-modal` (respects global `SFX: ON/OFF`), **`🔊 Replay Line` / `■ Stop Voice`** button, live **`● SPEAKING`** pill, spoken Don Sal deal replies, and instant auto-stop whenever you close the dialogue or switch speakers.
- **Files touched:** `js/story.js`, `index.html`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`), walk up to **Vinny**, **Marco**, or **Don Sal Bellini** at **Café Bellini** and press **`[E]`** to hear them speak in character — or press **`[J]`** and click **`🔊 Narrate`** on any Act card!

---

## Step 21 — Spawn Apartment 4B Overlooking HQ & Fed Reserve + 10-Step Guided Missions & 3D Destination Marker (`520a754`)
- **What changed:**
  - **40 Broad St — Trader's Loft (Apartment 4B Spawn) (`js/world.js`, `js/graphics.js`, `js/movement.js`)**:
    - Built a furnished 4th-floor panoramic corner loft at **`X: 5..23, Z: 76..96, Y = 14.0m`** with an unobstructed scenic sightline corridor looking directly across **QuantInvests.com HQ**, the **Federal Reserve Bullion Fortress**, **NYSE**, and **Café Bellini Mobster Corner**!
    - Furnished with hardwood flooring, warm loft lighting (`inApt`), floor-to-ceiling panoramic corner windows, dual-monitor Wall Street trading desk, loft bed + warm brass nightstand lamp, sectional sofa lounge, kitchenette espresso bar, and an **interactive Apartment Elevator (`[E]`)** connecting Loft 4B ↔ Broad Street ground-floor lobby.
    - Updated the default new-game spawn (and `Reset`) to start right inside **Apartment 4B** in **`Walk [FPS]`** facing QuantInvests HQ & the Federal Reserve.
  - **10-Step Guided Wall Street Campaign (`MissionSystem` in `js/story.js`)**:
    - Focused on the 4 core hero locations (**Apartment 4B → Café Bellini Mobster Corner → QuantInvests.com HQ → NYSE Complex → Federal Reserve Bullion Vault**) with longer, crystal-clear step-by-step instructions, automatic progress tracking, Scrap/Cash rewards, and live AI Companion iPad announcements.
  - **Live Rotating Directional Indicator & 3D-Projected Destination Marker (`index.html`, `styles.css`, `js/main.js`)**:
    - Added a top-center **Mission HUD Banner** (`#mission-hud`) featuring a **live rotating directional arrow (`➤`)**, real-time distance readout (`m`), plain-English mission instructions, **`📍 Pin Mission`**, and **`Story [J]`** buttons.
    - Added a **3D-projected Screen-Space Destination Marker (`#dest-marker`)** that floats over the exact 3D world coordinate of your objective (or smoothly clamps to screen edges with `◀`/`▶`/`▲`/`▼` directional arrows when behind/beside you), paired with a pulsing 3D glowing target ring & spinning beacon works both outdoors and indoors!
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/movement.js`, `js/story.js`, `js/main.js`, `index.html`, `styles.css`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Hard-refresh **http://127.0.0.1:8123/** (`Ctrl+Shift+R`) and click **`My Apartment (40 Broad 4B)`** (or double-click **`Reset`** for a fresh Apt 4B start) — look out your corner window at QuantInvests HQ & the Federal Reserve, follow the live directional arrow & 3D Destination Marker to your Apartment Elevator `[E]`, and walk straight across Broad Street to Café Bellini!

---

## Step 20 — Authentic Rust-Style Player Mechanics, 360° Turning & Multi-Jointed Humanoid Kinematics (`35adffe`)
- **What changed:**
  - **Fixed Turning & Added True Rust 360° Mouse-Look (`RUST_MOVE` in `js/movement.js`)**:
    - Fixed the unlocked glance-vs-drag rubber-banding bug by folding any subtle unlocked hover glance seamlessly into `player.yaw` on mousedown/lock (`ZERO` snap or fight!).
    - **Click-to-Look (`clickToLock: true`):** Clicking anywhere on the 3D viewport in `Walk [FPS]` now automatically engages 1:1 360° Rust Mouse Look (press **`ESC`** or **`L`** anytime to free your cursor for HUD buttons), while unlocked **Click + Drag** and **`←` / `→` Arrow Keys** also turn smoothly!
    - **Rust `Alt` Free-Look:** Hold **`Alt`** while running or standing to turn ONLY your head/camera up to **`±115°`** (`freeLookYaw`) while your survivor keeps sprinting straight ahead; release `Alt` to glide cleanly back to forward.
  - **Realistic Rust Movement Physics (`js/movement.js`, `js/story.js`)**:
    - Added continuous ground **acceleration** (`15.0`) & **friction** (`11.5`), authentic **mid-air jump momentum & steering** (`airAccel`), **forward-only Sprint (`Shift`)**, **tactile landing knee-dip**, and **`Ctrl` Stealth Crouch** (lowers eye height `1.82m → 1.20m`, reduces speed to `3.4 m/s`, quiets footsteps, and shrinks Hazmat Scientist detection radius from `12m → 7.5m`!).
    - **Independent `player.bodyYaw` Hip-Follow:** When moving forward/diagonal, your hips and legs align naturally with your actual movement velocity vector; when standing still, your head turns freely up to `±35°` before your torso and boots smoothly pivot to follow!
  - **Multi-Jointed 3D Rust Character Animation (`drawRustHumanoid()` in `js/main.js`)**:
    - Upgraded legs into **2-segment articulated thighs, armored knee pads, shins & lifting combat boots** (front foot lifts off the pavement during stride while back foot stays planted; knees bend during jumps and `Ctrl` crouch!).
    - Upgraded arms into **2-segment upper arms, bent elbows & swinging forearms**, added **forward sprint/crouch torso lean**, and expanded neck range to **`±68°`** so your 3D survivor visibly looks over their shoulder during `Alt` Free-Look!
- **Files touched:** `js/movement.js`, `js/main.js`, `js/story.js`, `js/companion.js`, `CHANGELOG.md`, `TODO.md`, `README.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Refresh **http://127.0.0.1:8123/**, switch to **`Walk [FPS]`** (`3RD [V]` to watch your full body!), **click the 3D screen** to turn smoothly 360° with your mouse, sprint (`Shift+W`) while holding **`Alt`** to look over your shoulder, hold **`Ctrl`** to crouch, and jump (`Space`) to feel the landing knee-dip!

---

## Step 19 — Interior Design Part 4: Federal Reserve Bullion Vault & Fulton Oculus Concourse (`8fbbd47`)
- **What changed:**
  - **New Procedural Textures & Interior Shader Lighting (`js/graphics.js`)**:
    - Added **`TEX.fedGold`** (`256×256` stamped `999.9 AU` stacked gold bullion ingots), **`TEX.fedSign`** (`512×128` bronze & crimson Federal Reserve Subterranean Gold Depository plaque), and **`TEX.fultonBoard`** (`512×128` illuminated NYC MTA Fulton Center departure board with `2·3 4·5 A·C J·Z R` route bullets).
    - Added localized **`inFed`** (sovereign vault gold-steel fill) and **`inFul`** (sunlit sky-reflector oculus fill) lighting masks to `FS_SRC`.
  - **Federal Reserve Subterranean Bullion Vault (`fed`, `js/world.js`, `js/main.js`)**:
    - Built an armored dark-slate vault floor with glowing gold central walkway guides, riveted steel interior lining, monumental outer & inner `TEX.fedSign` plaques, and cutaway-friendly overhead **steel gantry trusses & suspended high-bay gantry lights** (`exteriorShell`).
    - Added **6 multi-row Gold Bullion Depository Cages** (heavy vertical iron cage bars, glowing compartment tags, and 3-tier stacked `TEX.fedGold` bullion pallets), an **Armored Security Control Booth** (bulletproof glass windows, twin `TEX.qiScreen` biometric monitors & security beacon), and a central **Bullion Weighing Scale & Inspection Podium**.
    - Added a **Live Dynamic Biometric Red Laser Grid** across the vault entrance threshold (`5` pulsing horizontal beams + `2` oscillating vertical scan beams + flanking emitter towers) that **automatically deactivates** (and flips tower LEDs to `#00E676` emerald) the instant you swipe the Red Keycard!
  - **Fulton Transit Hub Oculus Concourse (`fulton`, `js/world.js`, `js/main.js`)**:
    - Built a **12-rib sunlit glass-and-steel Oculus Skylight Dome** (`exteriorShell`) converging on an illuminated **Sky Reflector-Net aperture ring** over a concentric terrazzo & aluminum concourse compass medallion.
    - Added **twin double-sided hanging MTA Departure Boards (`TEX.fultonBoard`)**, direct **`B1 NORTH SUBWAY TUNNEL ↓`** portal signage & glowing cyan floor wayfinding strips connecting straight to the B1 North Subway stairs.
    - Added **2 Concourse Retail Kiosks** (West modern Espresso & Newsstand counter + East MTA Commuter Info kiosk with illuminated `TEX.mtaMap`, telemetry monitor & dual OMNY ticket vending machines), **twin glass-balustrade escalators** leading up to a **walkable North Viewing Mezzanine (`Y = 4.02m`)**, oak concourse benches, and indoor planters.
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/main.js`, `CHANGELOG.md`, `TODO.md`, `PROJECT_STATUS.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Click **`Fed Reserve Bullion Vault`** in the right-side jump list to inspect the armored facade, biometric laser grid & gold cages (or toggle **`Int Cutaway`** to view the full bullion chamber from above), then click **`Fulton Oculus Concourse`** to look up into the 12-rib sunlit oculus skylight, check the hanging MTA boards, and ride/walk up the glass-balustrade escalators onto the North mezzanine!

---

## Step 18 — Plug-and-Play Curriculum Subjects Engine + Zero-Code In-Game Subject Builder (`fabf010` / `a9924ed`)
- **What changed:**
  - **Modular Curriculum Engine (`js/curriculum.js`)**:
    - Extracted all lessons and ranks into a clean, plug-and-play **`CurriculumRegistry`** + **`registerCurriculumSubject({...})`** API with **15 zero-code `WORLD_TRIGGERS`** (`always_ready`, `visit_cafe`, `visit_hq`, `visit_bull`, `visit_harbor`, `don_deal`, `any_loot`, `recycled`, `walked_tunnel`, `power_on`, `ring_bell`, `green_open`, `blue_open`, `roof_crate`, `fed_vault`) and automatic 4-tier mastery rank generation.
    - Shipped **2 built-in Subject Packs**: **`📈 Wall Street & Quantitative Finance`** (all 10 original lessons preserved!) and **`💻 Coding, WebGL & AI Engineering`** (5-lesson open-source example pack showing how any topic plugs into the 3D city!).
  - **Live Subject Switcher & Zero-Code Subject Creator inside `Roadmap [T]` (`index.html`, `styles.css`, `js/story.js`, `js/main.js`)**:
    - Added an **`ACTIVE SUBJECT`** dropdown to switch subjects instantly with **independent per-subject saved progress** in `localStorage` (existing Finance progress migrates automatically!).
    - Added **`+ Add / Import Subject`** with both a **Quick Form** builder and a **Paste JSON** importer (with 1-click **`Load Starter Template`**), plus **`Export JSON`** (copies clean PR-ready JSON to clipboard) and **`Delete Custom`**.
  - **Full Open-Source Curriculum Guide (`docs/ADD_CURRICULUM_SUBJECT.md`, `README.md`, `CONTRIBUTING.md`)**:
    - Documented both Zero-Code In-Game creation and GitHub PR subject packs down to the minor detail, including a ready-to-copy AI prompt that generates a valid 8-lesson Curriculum JSON pack for any topic in 30 seconds.
- **Files touched:** `js/curriculum.js` (new), `docs/ADD_CURRICULUM_SUBJECT.md` (new), `index.html`, `styles.css`, `js/story.js`, `js/main.js`, `README.md`, `CONTRIBUTING.md`, `PROJECT_STATUS.md`, `TODO.md`, `CHANGELOG.md`.
- **How to test:** Press **`[T]`**, switch the **`ACTIVE SUBJECT`** dropdown between *Wall Street Finance* and *Coding, WebGL & AI Engineering*, then click **`+ Add / Import Subject`** to build a custom subject in the Quick Form or load & import the starter Real Estate JSON template!

---

## Step 17 — Café Bellini Mobster Lounge, Wall Street Noir Storytelling, WebGL1 Graphics Upgrade & Open-Source Release Prep (`7a75920`)
- **What changed:**
  - **Mobster Café ("Café Bellini") & 3 Articulated Mobsters (`js/world.js`, `js/story.js`, `js/main.js`, `js/graphics.js`)**:
    - Built an enterable old-school red-brick Wall Street Mobster Café on the SW corner of Broad & Wall St (`X: -44..-24, Z: 46..66`, directly facing QuantInvests HQ & NYSE) with striped crimson/cream canvas awning (`TEX.cafeAwning`), glowing vintage neon marquees (`TEX.cafeSign`), sidewalk bistro patio tables & espresso cups, black-and-cream checkered terrazzo floor (`TEX.checkFloor`), mahogany espresso bar with gleaming chrome dual-group espresso machine & cannoli display case, red-velvet booths, brass pendant lamps, and a curtained **Back-Room Syndicate Poker Lounge** (emerald felt poker table, chip stacks, armored safe & collectible Syndicate Co-Lo Fiber).
    - Added **3 articulated 3D Mobsters** in tailored charcoal suits, white dress shirts, silk neckties, gold lapel pins, noir sunglasses, and classic fedoras (`drawRustHumanoid(..., { isMobster: true })`): **Don Salvatore Bellini** (back-room poker table), **Marco "Double-Shot" Conti** (espresso bar), and patrolling **Vinny "Two-Ticks" Moretti** (Broad St sidewalk lookout).
  - **Upgraded Wall Street Noir Storytelling (`StoryDialogue` in `js/story.js`, `index.html`, `styles.css`, `js/companion.js`)**:
    - Added an interactive **Story Dialogue & 4-Act Wall Street Chronicle (`[J]` / `[E]`)**: talk to Marco for a **Double Wall Street Espresso** (`+35 HP`, `100% Stamina`), get live street market & Hazmat lookout reports from Vinny, and negotiate a 3-choice **Back-Room Syndicate Deal** with Don Sal (`+75 Scrap`, `+1 B1 Electric Fuse`, `+$5,000 Net Worth`) — synced directly to the AI Companion iPad (`MIND` graph `Café Bellini` node + `cafe` hints + live announcements).
  - **WebGL1 Graphics Upgrade (`FS_SRC` in `js/graphics.js`)**:
    - Added height-based **street contact Ambient Occlusion**, **Fresnel rim lighting** for richer 3D building & character depth, warm **Café Bellini interior & patio neon lighting pools**, gentle **filmic highlight rolloff**, and 4 new procedural textures (`cafeBrick`, `cafeAwning`, `cafeSign`, `checkFloor`).
  - **Open-Source Readiness & IP/Secret Audit (`LICENSE`, `CONTRIBUTING.md`, `.github/`, `README.md`, `docs/`)**:
    - Added **MIT `LICENSE`**, comprehensive beginner-to-advanced **`CONTRIBUTING.md`** (architecture, 5 WebGL1 golden rules, and step-by-step copy-paste modding recipes), GitHub PR & Issue templates, and flagship open-source **`README.md`**.
    - Audited the entire repository to verify **zero API keys, zero backend endpoints, zero external CDNs, and zero QuantInvests.com secrets**, and scrubbed all legacy internal references across docs and comments.
- **Files touched:** `LICENSE` (new), `CONTRIBUTING.md` (new), `.github/PULL_REQUEST_TEMPLATE.md` (new), `.github/ISSUE_TEMPLATE/*` (new), `js/graphics.js`, `js/world.js`, `js/story.js`, `js/companion.js`, `js/main.js`, `index.html`, `styles.css`, `README.md`, `PROJECT_STATUS.md`, `TODO.md`, `CHANGELOG.md`, `docs/*.md`.
- **How to test:** Click **`Café Bellini (Mobsters)`** in the right-side jump list, talk to **Vinny** outside, walk under the crimson-and-cream awning to order a Double Espresso from **Marco** (`[E]`), step past the red velvet curtain to meet **Don Sal Bellini** (`[E]`), and press **`[J]`** anytime to view the 4-Act Wall Street Chronicle.

---

## Step 16 — QuantInvests AI Companion iPad OS + Live 3D Held Tablet Screen (`1291259` + `c378496`)
- **What changed:**
  - **Enlarged Live 3D Held QuantInvests AI iPad (`js/graphics.js`, `js/main.js`)**:
    - Upgraded the player's 1st-person held PDA into a larger obsidian-and-cyan **QuantInvests AI iPad** (`0.29m × 0.34m`) with a live animated **`TEX.ipadScreen`** (`256×256`) glass display rendering the rotating **Holographic `AgentFace`**, mini 16-bar audio waveform, **NVDA GPU link badge**, and live active market catalyst directly in your hand! (Active Green/Blue/Red keycards clip cleanly to the upper-left corner of the bezel; 3rd-person body also holds the enlarged tablet.)
  - **Full Zero-CDN AI Companion iPad Component (`js/companion.js`, `index.html`, `styles.css`)**:
    - **7-Layer 60 FPS Holographic Avatar (`drawAgentFaceCanvas`)**: Ambient radial halo, rotating 28-tick outer tech ring, counter-rotating dual orbital arcs, orbital constellation lattice with proximity synapse lines, 4 expanding acoustic speech/mic ripples, pulsing cybernetic iris (`White -> Primary -> Secondary -> Dark`), and moving cyan scanline sweep — clickable to preview `Bullish` (`#00E676`), `Bearish` (`#FF5252`), and `Neutral` (`#00F2FE`) moods.
    - **Multi-Mode iPad Chrome & Dimmer**: Toggle seamlessly via **`[C]` / `Alt+C`**, **`AI iPad [C]`** HUD button, or the **bottom-right live mini `AgentFace` launcher pill** (with unread announcement counter) between **`iPad Full`** overlay, **`Float HUD`** (draggable header + corner resize grip + `35px` magnetic edge snap so you can keep moving while viewing hints!), and **`Minimized`** pill — plus **`Solid` | `Glass` | `Clear`** dimmer and **`🔬 Quant` vs `🗣️ Retail`** explanation vocabulary switcher.
    - **`Hints & Feed` (`HoloMessageCard` Stream + Live Announcements)**: Automatically captures real-time Wall Street game events (Market Catalysts, NVDA Tensor GPU pickups, Keycards, Fuse Breaker, Chinook Crate, HQ Builds, M&A, Ranks & Alerts) into a live announcement strip and glowing `AI-OS` verdict cards featuring 1-click **`🔊 Read Aloud`**, KPI tiles, **5-step horizontal `S1`–`S5` signal flow**, **`Trace Live in 3D`**, and **1-click Autonomous Navigation** (`Jump to Spot →` / `Pin Waypoint →` / `Open HQ [B]`).
    - **`Mind Graph` (`60 FPS` Force-Directed Constellation)**: Interactive `#060B13` canvas with `40px` cyan grid, 5 radial tiers (`Agents`, `Strategies`, `Monuments`, `Systems`, `GPUs & Loot`), live grab-and-drag nodes, `28` traveling cyan pulse particles, category filter toggles, rotating holographic corner dial (`MIND | CORE | FACE`), and bottom telemetry bar.
    - **`Voice HUD` (`AudioVisualizerHud`)**: `32` rounded neon frequency bars + glowing oscilloscope sine wave (`Hybrid` | `Bars` | `Wave`), Web Speech TTS (`Play Voice` / `Stop Speech`), 4 cadence speeds (`0.85x`–`1.25x`), 3 pitch presets, and optional live browser **Mic FFT** (`Audio Input`).
    - **`Core & Personas` (`TelemetryRings` + 7-Persona Roster)**: 4-card SVG circular readiness ring & KPI gauges + 7 clickable specialist personas (`Quant Strategist`, `Monument Scout`, `Risk Sentinel`, `HQ Architect`, `Macro Economist`, `NVDA GPU Specialist`, `Subway Navigator`).
- **Files touched:** `js/companion.js` (new), `index.html`, `styles.css`, `js/graphics.js`, `js/world.js`, `js/main.js`, `CHANGELOG.md`, `TODO.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`, `README.md`.
- **How to test:** Press **`[C]`** (or click the bottom-right **AI iPad `[C]`** live hologram pill) to explore **`Hints & Feed`**, **`Mind Graph`** (drag nodes!), **`Voice HUD`**, **`Core & Personas`**, and **`❐ Float HUD`**; switch to **`Walk [FPS]` (`1ST [V]`)** to see the enlarged live holographic iPad right in your right hand.

---

## Step 15 — Realistic Subtle Mouse-Driven Head & View Glance (`52a45fe`)
- **What changed:**
  - **Spring-Damped Head & Eye Glance (`HEAD_GLANCE` in `js/movement.js`)**:
    - Moving the mouse naturally over the screen in `Walk [FPS]` (`1ST [V]` or `3RD [V]`) produces a restrained, realistic head & eye glance (`±13.8°` horizontal, `±7.4°` vertical) with an `8%` calm center deadzone, gentle ease-in curve (`1.25`), and smooth spring damping (`smooth: 5.5`) so the camera never feels twitchy or overdone.
    - **Independent Steering:** Glancing with the cursor never alters your `WASD` walking direction — you can walk straight down Wall Street while naturally glancing left/right at storefronts, traffic, and street signs.
    - **Inertial Turn Lead:** Drag-turning or using Pointer Lock (`Look [L]`) adds a subtle `±5.7°` damped head-lead that relaxes cleanly back to shoulders when you stop turning; glance smoothly centers when opening any modal, switching modes, or moving the cursor off-screen.
  - **Articulated 3D Survivor Head & Damped Viewmodel Lag (`js/main.js`)**:
    - Upgraded `drawRustHumanoid()` so the survivor's head, helmet dome, and glowing goggles rotate horizontally (`±31.5°` human neck clamp) and nod slightly vertically independent of the torso — clearly visible in **`3RD [V]`** mode as your character glances where your mouse looks.
    - Added subtle left/right patrol head-scanning (`±13.8°`) to patrolling Hazmat Scientists.
    - Added gentle velocity-damped hand weight (`±0.022m`) to `drawFPSViewmodel()` in **`1ST [V]`** so your gloved arms and PDA/Keycard follow head turns with natural inertia.
- **Files touched:** `js/movement.js`, `js/main.js`, `CHANGELOG.md`, `TODO.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Switch to **`Walk [FPS]`**, glide your mouse gently across the viewport without clicking to feel the subtle natural look/glance while walking with `WASD`, and press **`[V]`** (`3RD [V]`) to watch your survivor's helmet and goggles physically turn toward where you glance.

---

## Step 14 — Craftsmanship Detail-Tweaking Pass & Project `TODO.md` (`bd1b097`)
- **What changed:**
  - **Project Backlog (`TODO.md`)**: Added a structured [TODO.md](TODO.md) tracking upcoming milestones (Federal Reserve Vault & Fulton Oculus interiors, Manual Trade Desk inside HQ `[B]`, NYC Planning 2D Blueprint drafting style, expanded Financial District GeoJSON, and character outfit presets).
  - **Printed NYC Street-Name Signs & Sidewalk Ventilation Grates** (`js/graphics.js`, `js/world.js`):
    - Added procedural **`TEX.streetSign`** (`256×64` authentic NYC DOT forest-green `WALL ST • BROAD` street sign) applied to all 8 mast-arm traffic signal blades.
    - Added procedural **`TEX.grate`** (`128×128`) flush sidewalk subway iron ventilation grates along Wall St & Broad St curbs, plus riveted dark-steel B1 subway ceiling I-beams.
  - **Smooth Continuous Sloped Brooklyn Bridge Viaduct** (`js/world.js`):
    - Replaced stair-stepped ramp blocks with continuous sloped `pushQ` asphalt roadway, outer granite masonry walls, and smooth sloped granite side parapets from `X = 118 (Y = 0)` to `X = 168 (Y = 16)`.
  - **Translucent ConEd Manhattan Street Steam Wisps** (`js/main.js`):
    - Added soft alpha-blended (`alpha = 0.22`) rising manhole steam vapor along Wall St & Broad St for authentic Lower Manhattan street atmosphere.
  - **Tuned Jump-Spot Camera Headings & NYSE Board Margin Polish** (`js/world.js`, `js/graphics.js`):
    - Adjusted `2F Bell & Green Office` (faces directly over the Opening Bell Podium toward the trading floor), `1F Gold Vault Door` (steps back cleanly to frame the blue card reader & armored door), `11 Wall Lobby`, and `B1 Subway` (faces across the platform toward the benches, MTA clock & `4/5` train); tightened `TEX.nyseBoard` header margins and updated its accent to `#00F2FE`.
- **Files touched:** `TODO.md` (new), `js/graphics.js`, `js/world.js`, `js/main.js`, `CHANGELOG.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`, `README.md`.

---

## Step 13 — Interior Design Part 3: 11 Wall Art-Deco Lobby, B1 Wall St Subway Station & Interactive `4/5` Train Boarding (`e796e4b`)
- **What changed:**
  - **Procedural MTA Subway Platform Textures** (`js/graphics.js`):
    - **`TEX.mtaClock`** (`512×128`): Authentic glowing NYC MTA overhead LED arrival countdown clock (`4 WALL ST -> FULTON / TRINITY • EXPRESS • PRESS [E] TO BOARD`).
    - **`TEX.mtaMap`** (`256×256`): Illuminated Lower Manhattan MTA subway route map lightbox showing the `4/5` green, `2/3` red, `A/C` blue, `J/Z` brown, and `R/W` yellow lines + transfer stations.
  - **11 Wall Street Art-Deco Lobby (`js/world.js`)**:
    - Upgraded the **11 Wall Service Elevator Portal** (`X = 6.2, Z = 10.45`) with fluted brushed-brass Art-Deco pilasters, bronze split doors, brass lintel, and a glowing amber floor-dial indicator arc.
    - Upgraded the **Security Reception Desk** (`X = 13.2, Z = 4.5`) with mahogany paneling, marble countertop, brass kickplate, and twin glowing `TEX.qiScreen` security monitors.
    - Added **4 Art-Deco Optical Security Speed-Gate Turnstiles** with glowing `#00E676` pass-through arrows, an illuminated East-Wall **Lobby Directory** (`TEX.nyseBoard`), **brass wall sconces**, a marble waiting bench, and potted lobby palms.
  - **B1 Wall St Subway Station Interior (`js/world.js`)**:
    - Added **3 classic wooden & cast-iron NYC subway platform benches**, **stainless-steel platform trash bins**, **green `WALL ST` tile column plaques**, **2 hanging illuminated MTA LED countdown clocks (`TEX.mtaClock`)**, **3 illuminated Lower Manhattan subway route map lightboxes (`TEX.mtaMap`)**, and a **brushed-steel MTA Turnstile Bank** with glowing `#00F2FE` OMNY tap scanners.
  - **Interactive B1 `4/5` Express Subway Boarding (`js/main.js`, `js/story.js`)**:
    - Exposed live `window.subwayTrainState = { x, atPlatform }` from the animated 3-car `4/5` train.
    - Standing along the B1 Wall St yellow tactile platform edge (`Z: 1.5..5.8`) when the `4/5` train is stopped displays **`PRESS [E] — BOARD 4/5 EXPRESS SUBWAY TRAIN (RIDE TO NEXT STATION)`** and rides you smoothly with the MTA arrival chime between **Trinity Outpost → Fulton Transit Hub → Battery Park Harbor → QuantInvests.com HQ**!
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/story.js`, `js/main.js`, `CHANGELOG.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Jump to **`11 Wall Lobby & Elevator [GREEN]`** to inspect the Art-Deco lobby, then jump to **`B1 Subway & Fuse Breaker [POWER]`** (or walk down the green Wall St MTA street stairs), step to the yellow platform edge, and press **`[E]`** when the `4/5` Express train stops to board!

---

## Step 12 — Official QuantInvests.com Branding + Giant Interactive 2D / 3D Pipeline Map Wall Screen (`f097459`)
- **What changed:**
  - **Official QuantInvests.com Cyberpunk Tactical Branding** (`styles.css`, `index.html`, `js/graphics.js`, `js/world.js`, `js/story.js`, `js/main.js`):
    - Updated all QuantInvests surfaces, billboards, plaza bollards, HQ floor LEDs, reception monitors, and modals to the official palette: **`#070B14` / `#080A0F`** deep void, **`#0F131E`** frosted glass cards, **`#00F2FE`** Electric Cyan primary accent, **`#00E676`** Neon Emerald, **`#D4AF37`** Amber Gold, **`#FF1744`** Crimson Rose, and **`#A855F7`** Violet.
  - **Giant Interactive `PIPELINE MAP` Cinema Wall Screen inside QuantInvests.com HQ** (`js/graphics.js`, `js/world.js`, `js/story.js`):
    - Added procedural **`TEX.pipelineWall`** (`1024×512`) mounted on a `15.6m × 5.2m` dark-obsidian & cyan/violet cinema frame on the HQ South Hero Wall (`X = 40, Z = 65.82`), with a glowing walk-up pedestal at `X = 40, Z = 61.4` (`PRESS [E] — ENTER QUANTINVESTS 2D / 3D PIPELINE MAP SCREEN [P]`) plus **`HQ Pipeline Wall Screen [2D/3D [P]]`** in the jump list and **`Pipeline [P]`** in the top-left HUD.
  - **Full Zero-CDN Interactive Pipeline & 3D Neural Brain Engine (`js/pipeline.js`)**:
    - 100% proprietary-safe mock game telemetry (`17` synthetic grid nodes across `5` stages, `25` conduits, `0` backend calls).
    - **Section A — Top Command Header & Filter Strip**: `Overload Trace` / `Boost Trace`, `SHOCK` toggle, 3-way switcher (**`2D Studio Flow` | `3D Brain Space` | `Safety Net HUD`**), `0.5x | 1x | 2x` sim speed, Stream/Pause, Step, Scope chips (`ALL`, `HUBS`, `CORE`, `ENERGY`, `DEFENSE`, `AGENTS`), Baseline vs Campaign Loadout.
    - **Section B — Shock Sandbox + 5-Stage Lanes + Interactive Viewport**: Collapsible Shock Injector (`4` one-click presets + `4` live sliders + breach counter), 2D animated Bezier schematic with `Fit Plane` auto-scaling, interactive **3D Neural Brain** (`#070B14` void, 350 stars, floor grid, undulating cyan wave mesh, hot-swappable `CONVEYOR` ↔ `SPHERE` topologies, `TENSION` & `BREATHE`, `PHOTONS`, `60s Guided TOUR`, **`WAR ROOM`** 3-column Dialectic Arena with live manual **`VETO`**, and clickable projected DOM node pills), plus **Safety Net HUD** matrix.
    - **Section C — Time-Travel DVR Bar**: 4 scripted scenarios (`Standard Cycle`, `Blackout Crisis`, `Overload Spike`, `Trap Event`) with `T+00` → `T+08` scrubber & playback controls.
    - **Section D — Bottom Full-Width Node Forensic Inspector**: Node search, Web Speech `Vocalize`, quick `War Room` & `3D Sphere` jumps, constituent chips, live **Signal Gain vs Shield Floor** chart, and Event Audit Ledger.
- **Files touched:** `js/pipeline.js` (new), `index.html`, `styles.css`, `js/graphics.js`, `js/world.js`, `js/story.js`, `js/main.js`, `CHANGELOG.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`, `README.md`.
- **How to test:** Click **`HQ Pipeline Wall Screen [2D/3D [P]]`** in the jump list and press **`E`** (or press **`P`** anywhere) to enter the full QuantInvests Pipeline Map, then switch between **`2D Studio Flow`**, **`3D Brain Space`** (`CONVEYOR`/`SPHERE` + `WAR ROOM`), and **`Safety Net HUD`**.

---

## Step 11 — Interior Design Part 2: QuantInvests.com HQ Interior (Seed Loft & All 6 Upgrade Tiers) (`27fc835`)
- **What changed:**
  - **Day-1 Seed Loft Interior (`js/world.js`)**:
    - Upgraded the entrance vestibule with brushed-steel mullions and a `#00F2C3` teal transom bar.
    - Added recessed glowing `#00F2C3` **floor runway LED channels** leading from the entrance past the reception console to a central **octagonal AI Core sanctuary hub**.
    - Upgraded the interactive `[E]` **Reception / Architect M&A Control Console** with an obsidian desk, quartz countertop, under-counter teal LED strips, and **triple angled live `TEX.qiScreen` command monitors**.
    - Furnished the **North-West Executive Client Lounge** (charcoal rug, leather sofa, walnut/teal coffee table, potted indoor ficus tree), **South-West Founder's Seed Desk & chair**, wall-mounted `QUANTINVESTS.COM` & `NYSE` displays, vertical walnut acoustic wall slats, and linear overhead architectural LED ceiling strips (auto-hidden in `Int Cutaway`).
  - **All 6 Unlockable HQ Interior Build Tiers (`QuantHQSystem.rebuild3D()` in `js/story.js`)**:
    - **`offices`**: Frameless glass executive conference room with teal LED header rail, long walnut boardroom table, 6 leather conference chairs, glowing `TEX.nyseBoard` presentation screen, and South `QUANTINVESTS.COM` feature wall with steel columns.
    - **`workstations`**: 4 ergonomic **6-monitor** quant trading pods (3 lower + 3 upper screens), glowing teal desktop tower PCs, under-desk LED strips, and high-back chairs.
    - **`fiber`**: Co-Lo optical switch cabinet with overhead glowing `#00F2C3` ceiling fiber conduits routing straight to the server bay and AI hub.
    - **`servers`**: 4 liquid-cooled server cabinets with 3-band telemetry LED rows, top coolant manifolds, and floor teal strip lighting.
    - **`gpuCluster`**: Twin monolithic Tensor Superclusters with live `TEX.qiScreen` status panels, liquid-cooling towers, and an optical floor bus feeding the AI Core.
    - **`aiCore`**: 4 obsidian energy pylons with glowing `#00F2C3` rings framing the floating rotating Autonomous AI Model Core.
- **Files touched:** `js/world.js`, `js/story.js`, `CHANGELOG.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Click **`QuantInvests.com HQ [MY FUND]`** in the top-right jump list (try **`Blackout`** lighting!) to explore the upgraded lobby, lounge, reception console, and wall displays — then press **`[B]`** to inspect/build the 6 interior upgrades.

---

## Step 10 — Rust-Style Articulated User Body, 3rd-Person `[V]` Camera, FPS Hands Viewmodel & Upgraded Hazmat Rig (`6505b1f`)
- **What changed:**
  - **Articulated Rust Humanoid Character Rig (`drawRustHumanoid()` in `js/main.js`)**:
    - Built the **user's own Rust-style survivor body**: heavy combat boots, striding cargo pants with knee pads, utility belt, roadsign/kevlar chest vest with QuantInvests `#00F2C3` chest indicator, tactical survival backpack with rolled bedroll, articulated swinging arms & gloves holding your active Keycard / EMP PDA, and tactical helmet with glowing teal goggles.
    - Upgraded all **Hazmat Scientists** onto the same articulated Rust rig (striding blue Hazmat legs/boots, twin yellow oxygen tanks, hooded yellow respirator helmet with cyan visor & side filter canisters, and held tactical LR-300 carbine).
  - **3rd-Person Over-the-Shoulder Rust Camera (`[V]` / `1ST [V]` → `3RD [V]`)** (`js/movement.js`, `index.html`, `js/main.js`):
    - Press **`V`** or click **`1ST [V]`** to toggle smoothly between 1st-person FPS and a collision-safe Rust-style over-the-shoulder 3rd-person body camera (`3RD BODY`).
    - Your full user body is also visible in **`Exterior`** and **`Int Cutaway`** modes.
  - **1st-Person Gloved Arms Viewmodel & Look-Down Body Awareness (`drawFPSViewmodel()` in `js/main.js`)**:
    - In `1ST [V]` mode, Rust-style gloved forearms & hands sway with your walking stride while holding your active Keycard (Green/Blue/Red) or the glowing `#00F2C3` QuantInvests EMP PDA, with recoil kick on `[E]` / `[F]` / `[H]` (depth-cleared so hands never clip into walls).
    - Pitching down in 1st-person reveals your own chest, belt, striding legs, and combat boots directly beneath you.
- **Files touched:** `index.html`, `js/movement.js`, `js/main.js`, `CHANGELOG.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`, `README.md`.
- **How to test:** Click **`Walk [FPS]`** to see your Rust 1st-person gloved hands + EMP PDA (and pitch down to look at your body), then press **`V`** (or click **`1ST [V]`**) to switch to **`3RD [V]`** over-the-shoulder view and run around Wall St or the NYSE Trading Floor with `WASD` + `Shift` + `Space`.

---

## Step 9 — Interior Design Part 1: NYSE 1F Trading Floor, 2F Mezzanine, Executive Office & 1F Gold Vault (`4a9549c`)
- **What changed:**
  - **Procedural NYSE Interior Textures** (`js/graphics.js`): Added `TEX.nyseBoard` (`512×256` glowing institutional quote table, sector heatmap tiles, and live intraday curve) and `TEX.woodPanel` (`256×256` warm Wall Street mahogany wainscoting).
  - **1F Main Trading Floor** (`js/world.js`):
    - Added a ceremonial **navy & brushed-brass center floor medallion**.
    - Upgraded all 4 octagonal **Specialist Trading Pods** with mahogany counters, marble countertops, brass footrails, 4 outward-facing glowing candlestick monitors (`TEX.qiScreen`), 4 ergonomic swivel stools, and navy/brass/cyan-underlit overhead canopies wrapped with glowing `TEX.nyseBoard` displays.
    - Added monumental framed **West & East Wall Market Boards**, classical marble pilasters with gilded capitals, 4 perimeter **floor-broker mahogany telephone booths** with emerald-green banker's desk lamps, and **2 suspended brass chandeliers** (`exteriorShell`, automatically hidden in `Int Cutaway`).
  - **2F Opening Bell Mezzanine & Green Card Executive Office** (`js/world.js`):
    - Upgraded the mezzanine railing with an ornate **brushed-brass balustrade** (`18` balusters) and mahogany **Opening Bell Podium** with twin microphones, gleaming brass bell, ceremonial crimson/navy drapery, glowing wall market board, and a **broadcast TV camera rig** with red ON-AIR tally light.
    - Furnished the **2F Green Keycard Executive Office** with a plush navy executive rug, mahogany desk, leather executive swivel chair, glowing terminal monitor, green banker's desk lamp, and a floor-to-ceiling mahogany library bookshelf.
  - **1F Gold Vault** (`js/world.js`) & **NPC Patrol Polish** (`js/story.js`):
    - Upgraded the vault with entry hazard stripes, 2-tier stacked gleaming gold bullion pallets, steel security cage posts, overhead vault spotlights, and multi-LED armored server cabinets; centered the 1F Hazmat Scientist patrol cleanly along the main medallion aisle.
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/story.js`, `CHANGELOG.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Click **`Int Cutaway`** to inspect the entire NYSE complex from above, then jump to **`NYSE Trading Floor (1F)`** and **`2F Bell & Green Office`** in `Walk [FPS]` mode.

---

## Step 8 — Realistic NYC Roads, Street Furniture, Live Traffic Signals & Multi-Part Vehicles (`bb32623`)
- **What changed:**
  - **High-Detail `512×512` Manhattan Asphalt Texture** (`js/graphics.js`): Upgraded `TEX.asphalt` with dark tire-wear lane tracks, gutter shadows, fine tar seams, cast-iron ConEd manhole covers, white edge lines, dashed inner lane dividers, and NYC double-yellow centerlines.
  - **NYC Street Furniture (`buildStreetDetails()` in `js/world.js`)**:
    - Added 8 cantilevered mast-arm NYC traffic signal poles (`TRAFFIC_SIGNALS`) with yellow housings, corner pedestrian signal boxes, and green street-name sign blades.
    - Added pale granite curb lips (`0.27m`) along every raised sidewalk and crisp white stop bars behind crosswalks.
    - Added iconic Wall Street steel & granite anti-vehicle security bollards fronting NYSE & 11 Wall, red cast-iron NYC fire hydrants, green corner wire trash bins, blue USPS mailboxes, 3 glass & steel MTA bus shelters, 14 Manhattan street trees in granite tree pits, and 6 multi-part curbside parked cars.
  - **Live Cycling Traffic Signals & Multi-Part NYC Vehicles (`drawVehicle()` in `js/main.js`)**:
    - Added a 12-second perpendicular Wall St (`ew`) vs Broad St (`ns`) Red/Amber/Green traffic light cycle with synced eye-level pedestrian `WALK` / `DON'T WALK` indicators.
    - Replaced simple box cars with 14 multi-part vehicles across 4 authentic NYC types: **Yellow Medallion Cabs (`cab`)** with glowing rooftop `TAXI` signs, **Black Executive SUVs (`suv`)**, **White & MTA-Blue City Buses (`bus`)** with glowing amber destination LEDs, and **Delivery Box Trucks (`truck`)** — all with 4 rubber tires, silver alloy rims, dark glass cabins, headlights, and red taillights.
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/main.js`, `CHANGELOG.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`.
- **How to test:** Click **`Walk [FPS]`** in **`Golden`** lighting at Broad & Wall St — look straight across the zebra crosswalk to see double-yellow lines, live Red/Green mast-arm traffic lights, NYSE security bollards, street trees, and multi-part Yellow Cabs / SUVs / MTA Buses / Delivery Trucks passing at 60 FPS.

---

## Step 7 — Full `localStorage` Save/Load Persistence & Beginner Guides (`06650b9`)
- **What changed:**
  - Added **`SaveSystem`** (`js/story.js`) using `localStorage` key `quantinvests_wallst_save_v1`: automatically saves every `4s`, on key interactions (`E`), lighting changes, and page close (`beforeunload`).
  - Saves and restores: player position `(x, footY, z, yaw, pitch)`, `HP`, `Stamina`, `Scrap`, camera mode (`orbit`/`cutaway`/`fps`), lighting preset (`Overcast`/`Golden`/`Blackout`), `SFX` mute state, unlocked monument doors (`2F Green Office`, `1F Gold Vault`, `Fed Reserve Vault`), inventory cards/electronics, taken pickups, looted crates, disrupted Hazmat Scientists, and active Market Catalyst + timer.
  - Upgraded **`Reset Run`** (`js/movement.js`) to a safe **2-click confirmation guard** (`Reset Run` → `Confirm Reset?` within `4s`) so you never wipe your saved session by accident.
  - Added this running **`CHANGELOG.md`** and **[docs/BEGINNER_CUSTOMIZATION_GUIDE.md](docs/BEGINNER_CUSTOMIZATION_GUIDE.md)**, and updated **`README.md`**.
- **Files touched:** `js/story.js`, `js/movement.js`, `js/main.js`, `CHANGELOG.md`, `docs/BEGINNER_CUSTOMIZATION_GUIDE.md`, `README.md`.
- **How to test:** Change lighting to `Golden`, jump to `Wall St MTA Subway Entry`, press `N`, and refresh the browser — your exact position, lighting, and catalyst restore automatically. Click `Reset Run` twice to start fresh.

---

## Step 6 — Dynamic Wall Street Market Events & Live 3D LED Ticker (`d675047`)
- **What changed:**
  - Made the `1024×64` 3D LED ticker texture dynamically updatable via **`updateTickerTexture(borderCol, items)`** (`js/graphics.js`).
  - Built **`MARKET_REGIMES`** and **`MarketEventSystem`** (`js/story.js`) with 4 live Wall Street catalysts that cycle automatically (or on demand via **`Next [N]`** / **`N` key**) and pause cleanly while any modal is open:
    1. **AI Tech Earnings Breakout** (`#46d278` green): `2.2×` AI Core LONG P&L, `+35%` Crate Scrap bonus.
    2. **FOMC 25bps Rate Cut** (`#f5c841` gold): `1.8×` AI Core P&L, `2×` HQ Passive Yield, `2×` Safe-Zone Healing.
    3. **VIX 44 Liquidity Flash Crash** (`#ff5240` crimson): AI Core flips `85% SHORT` for `2.6×` Short-Alpha P&L; Hazmat Scientists move `1.35×` faster and drop `+1` bonus Tensor GPU + `+20` extra Scrap when EMP'd.
    4. **Wall St Gamma Squeeze** (`#38d9ff` cyan): `2.5×` AI Core P&L; ringing the 2F NYSE Opening Bell pays `+$25,000` AUM & `+25` Scrap (`15s` cooldown).
  - Added the **`#market-tape`** live catalyst HUD widget (`index.html`, `styles.css`) and market bull/crash Web Audio cues (`SoundFX.marketBull()`, `SoundFX.marketCrash()`).
- **Files touched:** `index.html`, `styles.css`, `js/graphics.js`, `js/story.js`, `js/main.js`.
- **How to test:** Press **`N`** (or click **`Next [N]`** top-right) and watch the top-right Market Tape card and the 3D NYSE portico LED marquee switch live across all 4 catalysts.

---

## Step 5 — Clean Roads, Sidewalks, Crosswalks, MTA Subway Entrances, Moving `4/5` Train & FPS Feel (`1124f2e`)
- **What changed:**
  - **Clean Roads & Crosswalks** (`js/world.js`): Staggered road heights by index to remove intersection z-fighting; added dark asphalt junction pads and white NYC zebra crosswalks (`addCrosswalk`).
  - **Raised Granite Sidewalks** (`js/graphics.js`, `js/world.js`): Added procedural `TEX.sidewalk` granite pavement tiles and walkable `0.24m` raised sidewalks bordering NYSE, Federal Hall, QuantInvests HQ, Wall St, and Broad St.
  - **Iconic NYC MTA Subway Entrances** (`js/graphics.js`, `js/world.js`): Added procedural `TEX.mtaSign` (`SUBWAY WALL ST • BROAD ST 4 5 J Z`) and 3 dark-green wrought-iron NYC subway kiosks with glowing green MTA globe lamps (`Wall St & Broad St`, `Trinity/Broadway`, `Fulton Hub`), including a **physically walkable street-to-B1 staircase** right beside 11 Wall St & Federal Hall (plus **`Wall St MTA Subway Entry [4·5 MTA]`** in the jump list).
  - **Animated 3-Car MTA `4/5` Subway Train** (`js/world.js`, `js/main.js`): Upgraded B1 tracks with twin steel rails, third rail, wooden crossties, tunnel portals, and green signals; added a 3-car stainless-steel train with lit passenger windows, blue stripe, headlights, and red tail markers that arrives, stops at the platform with a chime, and departs on a `20s` cycle.
  - **FPS Feel & Zero-Dependency Web Audio (`SoundFX`)** (`js/graphics.js`, `js/movement.js`, `js/story.js`, `js/main.js`, `index.html`): Added smooth FPS walking/sprinting head-bob, optional **`Look [L]`** Pointer Lock mouse-look, live **`XYZ (x, y, z) FLOOR • LOD • FPS`** readout, and procedural Web Audio SFX (`SFX: ON/OFF` toggle).
- **Files touched:** `index.html`, `js/graphics.js`, `js/world.js`, `js/movement.js`, `js/story.js`, `js/main.js`.

---

## Step 4 — 3D Detail Polish: Flat Skyscraper Roofs, Round Stars, Brooklyn Bridge Viaduct & Live NYSE Ticker (`104adc0`)
- **What changed:**
  - **Live Scrolling LED Stock Ticker Marquee** (`js/graphics.js`, `js/world.js`, `js/main.js`): Replaced the flat red bar on NYSE with a `1024×64` scrolling LED stock ticker across the NYSE 18 Broad St portico, NYSE 2F Mezzanine balcony, and QuantInvests HQ front facade.
  - **Clean Flat Skyscraper Rooftops & Spires** (`js/graphics.js`, `js/world.js`): Routed top roof faces of `skyscraper`, `towerWin`, and `qiGlass` boxes to dark gravel/concrete (`solid`) so window grids no longer render on roofs; added rooftop mechanical penthouses, antenna spires, and glowing red aviation beacons on tall towers.
  - **Brooklyn Bridge Solid Stone Viaduct** (`js/world.js`): Replaced the floating stair-step underside on the Manhattan approach ramp with grounded granite masonry walls, buttress piers, recessed archway panels, stone parapet curbs, and a shoreline anchorage pier.
  - **Smooth Circular Night Stars** (`js/graphics.js`): Replaced blocky grid-cell star squares with sub-cell circular pinpoint distance shading in `Blackout` mode.
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/main.js`.

---

## Step 3 — 3D Visual & World Upgrades: Sky Dome, Animated Water, Streetlamps & NYC Traffic (`cae0443`)
- **What changed:**
  - **Procedural Fullscreen Sky Dome Shader (`SKY_FS_SRC` / `drawSkyDome`)** (`js/graphics.js`, `js/main.js`): Seamless zenith-to-horizon sky gradients matching `uFogCol`, drifting procedural cloud wisps, warm sunset sun disc & corona in `Golden`, and moonlight + twinkling starfield in `Blackout`.
  - **Animated Shimmering River Water** (`js/graphics.js`, `js/world.js`): Added 3-wave animated normal perturbation, Schlick Fresnel reflections, and sun/moon specular glitter across the East River, Hudson River, and NY Harbor.
  - **Streetlamps & Night Glow** (`js/graphics.js`, `js/world.js`): Expanded to 22 cast-iron streetlamps with amber lanterns, QuantInvests `#00F2C3` teal plaza bollards, warm dusk/night streetlamp ground light pools, and boosted office + teal glass glow.
  - **Animated NYC Traffic Stream** (`js/main.js`): Added 9 low-poly yellow NYC cabs and black executive town cars with glowing headlights and red taillights cruising Wall St, Broad St, Broadway, Water St, and the Brooklyn Bridge deck.
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/main.js`.

---

## Step 2 — Playtest Audit Bug-Fix & UI Polish Pass (`572ee9c`)
- **What changed:**
  - **Modal Exclusivity & Shortcut Isolation** (`js/world.js`, `js/story.js`, `js/movement.js`, `js/main.js`): Added `isModalOpen()`, `closeAllModals()`, and `clearHeldKeys()` so modals (`Map [G/M]`, `Roadmap [T]`, `QI HQ [B]`, `GeoJSON`) never stack, single `Esc` always returns to gameplay, and gameplay keys (`WASD`, `E`, `F`, `H`) ignore input while a modal is open.
  - **Safe FPS Spawn & Modal Damage Pause** (`js/movement.js`, `js/world.js`, `js/main.js`, `js/story.js`): Moved Broad & Wall spawn to `z = 46` (outside NYSE's `46m` radiation radius so `WALK [FPS]` starts at `100 HP` / `0 RAD/S`) and paused radiation + scientist damage while reading modals.
  - **Fixed Black Horizon Band** (`js/graphics.js`): Scoped `isSubway` darkening strictly to underground subway bounds so distant harbor water blends smoothly into atmospheric fog.
  - **Compass, Sticky Headers & Map Polish** (`styles.css`, `js/world.js`, `js/main.js`): Two-row compass so `◆ NYSE 97m` never overlaps bearings; single-line `INT CUTAWAY` and `NYC BLUEPRINT` buttons; sticky headers & `ESC` buttons on Roadmap and QI HQ modals; separated `BROOKLYN BRIDGE` and `BK BRIDGE` map labels; immediate `LOD` triangle count on startup.
- **Files touched:** `js/graphics.js`, `js/world.js`, `js/movement.js`, `js/story.js`, `js/main.js`, `styles.css`.

---

## Step 1 — Clean Standalone Project Baseline (`8c31239`)
- **What changed:**
  - Locked in the standalone 3D game baseline inside its own isolated Git repository (`quantinvests-wall-street-3d`) with zero external dependencies or backend bridges.
  - Updated `.gitignore` to exclude `.localminds/`, OS noise, and logs.
