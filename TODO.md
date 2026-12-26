# TODO — QuantInvests // Wall Street 3D Game

Standalone roadmap & backlog for this isolated repository (`quantinvests-wall-street-3d`).  
See [PROJECT_STATUS.md](PROJECT_STATUS.md) for current health & resume notes, [CHANGELOG.md](CHANGELOG.md) for completed step history, [docs/AI_COMPANION_IPAD.md](docs/AI_COMPANION_IPAD.md) for Companion iPad details, and [docs/BEGINNER_CUSTOMIZATION_GUIDE.md](docs/BEGINNER_CUSTOMIZATION_GUIDE.md) for customization recipes.

---

## Priority Queue

### 1. Lower Manhattan Sewer System & Cross-District Mission Network *(NEW!)*
- [ ] **Walkable B2 Brick-Arched Sewer Network (`Y ≈ -9.5m`)**: Brick-vaulted drainage tunnels, central flowing storm-water channel, elevated concrete catwalk ledges, rusted iron service ladders, steam vents, and atmospheric green/amber tunnel lamps connecting all 5 core districts underground.
- [ ] **5 Cross-District Access Points (`[E]` Manholes, Grates & Cellars)**:
  - **Port / Battery Park Harbor Outfall**: River-edge barred sewer discharge culvert near the moored NY Harbor Ferry & finger piers for waterfront smuggling runs.
  - **Café Bellini Mobster Cellar Hatch**: Secret basement trapdoor behind Don Salvatore Bellini's poker room connecting straight into the Broad St main sewer trunk.
  - **B1 Subway Maintenance Bypass**: Locked steel service hatch off the B1 Wall St Subway tunnel allowing stealth bypasses around Hazmat patrols.
  - **Manhattan Street ConEd Manhole Drop-Ins**: Interactive cast-iron manholes along Broad St & Wall St (paired with the ConEd roadwork zone) to drop in/pop out anywhere on the street.
  - **Building Sub-Basements**: Underground utility crawlways tying into the **NYSE Vault / 11 Wall sub-cellar**, **QuantInvests.com HQ basement fiber vault**, and **Federal Reserve drainage culvert**.
- [ ] **Sewer-Linked Story & Progression Missions (`MissionSystem` Act V+)**:
  - **Harbor-to-Bellini Smuggling Run**: Pick up high-grade Tensor GPUs/Co-Lo Fiber off the Battery Park Port outfall, move them unseen through the B2 sewer trunk to Don Sal's cellar, and route them up into QuantInvests HQ.
  - **Subway-to-Street Stealth Bypass**: Route through the sewer maintenance tunnel when Hazmat Scientists lock down Wall St during a Liquidity Flash Crash.
  - **Vault Drainage Infiltration**: Alternate stealth route beneath NYSE & the Federal Reserve for high-tier endgame missions & perpetual progression loops!
- [ ] **2D Blueprint Map Sewer Layer (`G`-Key)**: Add toggleable/dashed amber B2 Sewer Trunk lines and manhole markers to the NYC Blueprint Map.

### 2. Personal AI Hardware Workbench — Iteration 2 ([docs/PERSONAL_AI_HARDWARE_BLUEPRINT.md](docs/PERSONAL_AI_HARDWARE_BLUEPRINT.md))
- [x] **Tiers 1–4 Interactive 18-Part Assembly Workbench inside QuantInvests HQ** *(Completed in Step 28!)*
- [ ] **Interactive 3D Hover/Click Hardware Inspector inside HQ**: Point your crosshair directly at any mounted motherboard/server/rack component on the ESD bench in 3D to pop up an inline spec tooltip without opening `[B]`.
- [ ] **3D Collectible Specialty Part Drops across Port & B2 Sewers**: Add physical collectible `ECC RAM`, `NVMe Gen5`, and `240V Breaker` pickups inside the upcoming B2 Sewer & Harbor missions.

### 3. AI Companion iPad OS — Iteration 2 ([docs/AI_COMPANION_IPAD.md](docs/AI_COMPANION_IPAD.md))
- [ ] **Announcements History Filter Drawer**: Filterable log inside the iPad (`ALL` | `CATALYSTS` | `GPU/LOOT` | `PUZZLES` | `HQ`) with 1-click "Clear Unread" and optional Auto-Speak toggle for market catalysts.
- [ ] **OS Voice Persona Dropdown**: Populate real browser `speechSynthesis.getVoices()` options in `≋ Voice HUD`.
- [ ] **NVDA GPU Overclock & Radar Widget**: Live per-GPU bonus status and 1-click compass waypoint pings for every uncollected NVDA Tensor GPU & Optical Fiber relay.
- [ ] **3D Companion iPad Desk Dock inside QuantInvests HQ**: Glowing angled tablet stand on the Founder's Desk (`[E]` to open iPad physically inside HQ).

### 4. Interactive Manual Trading Desk inside QuantInvests HQ (`[B]`)
- [ ] Add a **`4. Live Trade Desk`** tab inside the **`QI HQ [B]`** terminal.
- [ ] Let the player open timed **LONG** or **SHORT** positions (`$10K`, `$100K`, `25% AUM`, `50% AUM`) that react live to active **Market Catalysts** (`AI Tech Earnings Breakout`, `FOMC 25bps Rate Cut`, `VIX 44 Flash Crash`, `Wall St Gamma Squeeze`) with real-time unrealized P&L and 1-click **Close Position** to accelerate toward `$1B AUM`.

### 5. Map & World Enhancements
- [ ] **Official NYC Planning Drafting Style for `G`-Key 2D Blueprint Map**: Add tax block numbers, mapped street widths in feet, diagonal parkland hatching (Battery Park & Zuccotti), north arrow, scale bar, and topographical title block.
- [ ] **Expanded Offline Financial District GeoJSON**: Bundle a richer local Financial District street & landmark GeoJSON preset with 1-click toggle.

### 6. Movement, Character & Gameplay Polish
- [ ] **Interactive B1 Subway Destination Picker**: Choose a specific stop (Trinity, Fulton, Battery Harbor, or QuantInvests HQ) when boarding the `4/5` Express train.
- [ ] **Custom Outfit Selector**: Switch character preset in HUD/HQ (`Rust Tactical Survivor`, `Wall Street Navy Suit`, `Hazmat Quant Engineer`) using `drawRustHumanoid()` presets.
- [ ] **Optional Ambient City Soundscape Toggle**: Subtle distant Wall Street traffic hum + underground subway rumble when on B1.

---

## Completed Milestones (`Steps 1–31`)
- [x] **Step 1 (`8c31239`)** — Isolated standalone Git baseline & `.gitignore`
- [x] **Step 2 (`572ee9c`)** — Playtest audit polish (modal exclusivity, safe FPS spawn, horizon fog, two-row compass, sticky headers)
- [x] **Step 3 (`cae0443`)** — Procedural sky dome, animated shimmering river water, streetlamps, night glow & NYC traffic
- [x] **Step 4 (`104adc0`)** — Clean flat skyscraper roofs & spires, circular twinkling stars, Brooklyn Bridge stone viaduct & live NYSE LED ticker
- [x] **Step 5 (`1124f2e`)** — Staggered roads, zebra crosswalks, raised granite sidewalks, 3 NYC MTA subway entrances, animated `4/5` train, FPS head-bob, Pointer Lock `[L]` & procedural Web Audio `SoundFX`
- [x] **Step 6 (`d675047`)** — Dynamic Wall Street Market Catalysts (`MarketEventSystem`), live 3D LED ticker redraws & Market Tape HUD
- [x] **Step 7 (`06650b9`)** — Full `localStorage` Save/Load persistence (`SaveSystem`), safe 2-click `Reset Run` guard, `CHANGELOG.md` & `BEGINNER_CUSTOMIZATION_GUIDE.md`
- [x] **Step 8 (`bb32623`)** — `512×512` Manhattan asphalt texture, cantilevered live Red/Amber/Green NYC traffic signals, street furniture (bollards, hydrants, trees, bus shelters, parked cars) & 4 multi-part NYC vehicle types
- [x] **Step 9 (`4a9549c`)** — Interior Design Part 1: NYSE 1F Trading Floor pods, wall market boards, chandeliers, 2F Opening Bell Mezzanine & broadcast rig, 2F Executive Office & 1F Gold Vault
- [x] **Step 10 (`6505b1f`)** — Rust-style articulated user body, 3rd-person `[V]` camera, 1st-person gloved hands & look-down body awareness + upgraded Hazmat Scientist rig
- [x] **Step 11 (`27fc835`)** — Interior Design Part 2: QuantInvests.com HQ Seed Loft & all 6 unlockable build tiers
- [x] **Step 12 (`f097459`)** — Official QuantInvests.com Cyberpunk Tactical branding (`#00F2FE` / `#070B14`) + Giant Interactive HQ `PIPELINE MAP` Cinema Wall Screen & full zero-CDN `2D Flow` / `3D Brain Space` / `Safety Net HUD` / `War Room` visualizer (`js/pipeline.js`)
- [x] **Step 13 (`e796e4b`)** — Interior Design Part 3: 11 Wall Art-Deco Lobby, B1 Wall St Subway Station & interactive `[E]` `4/5` Express train boarding
- [x] **Step 14 (`bd1b097`)** — Craftsmanship detail tweaks (printed `WALL ST • BROAD` street signs, smooth sloped Brooklyn Bridge viaduct roadway/parapets, tuned jump-spot camera angles, sidewalk subway ventilation grates, B1 ceiling I-beams & translucent ConEd Manhattan street steam)
- [x] **Step 15 (`52a45fe`)** — Realistic subtle mouse-driven head & view glance (`HEAD_GLANCE` spring damping + deadzone in `js/movement.js`, articulated 3D survivor head/goggles turn + subtle 1st-person hand lag & patrolling Hazmat head scans in `js/main.js`)
- [x] **Step 16 (`1291259`)** — QuantInvests AI Companion iPad OS (`js/companion.js` — 7-layer 60 FPS `AgentFace`, live Hints/Analysis/Announcements `HoloMessageCard` stream, interactive `MIND` force-directed constellation, 32-bar + oscilloscope `VOICE` HUD, `TelemetryRings`, 7-Persona Roster, draggable/resizable `Float HUD`, Glassmorphic Dimmer, Quant/Retail switcher) + enlarged live `TEX.ipadScreen` 3D held iPad in 1st/3rd person + [docs/AI_COMPANION_IPAD.md](docs/AI_COMPANION_IPAD.md) (`c378496`)
- [x] **Step 17 (`7a75920`)** — **Café Bellini** Mobster Espresso Lounge & Back-Room Poker Room (`js/world.js`), **3 articulated Mobsters** (Don Sal, Marco & Vinny), **Wall Street Noir Story Dialogue & 4-Act Chronicle (`[J]` / `[E]`)**, upgraded WebGL1 lighting (street contact AO, Fresnel rim, warm café/patio glow, filmic contrast & 4 café textures), and **Open-Source Release Package** (`LICENSE` MIT, detailed `CONTRIBUTING.md`, GitHub PR/Issue templates, upgraded `README.md`, and full IP/secret audit)
- [x] **Step 18 (`a9924ed`)** — **Plug-and-Play Curriculum Subjects Engine (`js/curriculum.js`)** with built-in Finance & Coding/WebGL/AI tracks, 15 zero-code `WORLD_TRIGGERS`, live Subject Switcher & zero-code **`+ Add / Import Subject`** builder + `Export JSON` inside `Roadmap [T]`, and full **[docs/ADD_CURRICULUM_SUBJECT.md](docs/ADD_CURRICULUM_SUBJECT.md)** guide
- [x] **Step 19 (`8fbbd47`)** — **Interior Design Part 4**: **Federal Reserve Bullion Vault** (6 barred `999.9 AU` gold depository cages, dynamic Red Keycard biometric laser grid, armored security booth, bullion scale & overhead gantry lights) + **Fulton Transit Hub Oculus Concourse** (12-rib sunlit glass-and-steel oculus dome, double-sided hanging MTA departure boards, retail & OMNY kiosks, twin glass-balustrade escalators to walkable North mezzanine & B1 North Tunnel wayfinding)
- [x] **Step 20 (`35adffe`)** — **Authentic Rust-Style Player Mechanics**: Click-to-lock 360° mouse look, zero-rubber-band drag, `←`/`→` body rotation, **`Alt` Free-Look** (`±115°`), **`Ctrl` Stealth Crouch**, acceleration/friction/air-control physics, landing knee-dip, independent `player.bodyYaw` hip-follow, and **2-segment multi-jointed 3D leg/arm/torso animation** (`js/movement.js`, `js/main.js`)
- [x] **Step 21 (`520a754`)** — **40 Broad St Spawn Apartment 4B** overlooking QuantInvests HQ, Federal Reserve, NYSE & Café Bellini + **10-Step Guided Story Mission Campaign (`MissionSystem`)** + **live rotating directional arrow & 3D-projected screen-space Destination Marker** (`js/world.js`, `js/story.js`, `js/main.js`, `index.html`, `styles.css`)
- [x] **Step 22 (`6705f40`)** — **Character Voice Acting (`VOICE_CAST` & `VoiceActors` in `js/story.js`)** giving Don Sal, Marco, Vinny & the 4-Act Noir Narrator distinct browser TTS voices, auto-speech on `[E]`, `🔊 Replay` / `■ Stop`, `● SPEAKING` badge & `🔊 Voice: ON/OFF` toggle
- [x] **Step 23 (`1c40d8a`)** — **Organic Sculpted Character Body & Anatomical Fingered Hands** (`addLimbSegment` & `addEllipsoid` in `js/graphics.js`, hip/shoulder counter-rotation & smooth tapered limbs in `drawRustHumanoid()`, and angled 1st-person sleeves + 4-fingered gloved hands with opposable thumbs cradling the AI iPad in `drawFPSViewmodel()` / `drawGlovedHand()`)
- [x] **Step 24 (`5bae811`)** — **Actionable Liquidity Event Playbooks, Realistic 4:00 Windows & Perpetual Empire Buffs** (`MARKET_REGIMES` / `MarketEventSystem` upgraded to `4:00` `MM:SS` windows, `WHAT TO DO NEXT` action instructions, `📍 Pin` 3D Destination Marker, `⏸ Hold` (`∞ HELD`) timer lock, and permanent stacked `perpetual` AI/Yield/Scrap/AUM buffs saved in `SaveSystem` & synced to AI Companion iPad)
- [x] **Step 25 (`9c34411`)** — **Detailed Lower Manhattan Coastline, Roads & Sidewalks + Sculpted 3D NYC Vehicles** (`drawSculptedVehicle()` with round cylindrical wheels, sloped hoods/windshields, mirrors & grilles for all moving/parked cars, buses & trucks; granite seawall promenade, railings, rip-rap, lit wooden finger piers & moored NY Harbor Ferry; `512×512` flagstone sidewalks, NYC green bike lanes, ADA yellow curb mats, LinkNYC Wi-Fi kiosks, ConEd manholes/roadwork cones & wrought-iron tree guards)
- [x] **Step 26 (`13527cf`)** — **Authentic NYC MTA Subway Entrances, B1 Wall St Station, Industrial Underground Tunnels & Upgraded R142 `4/5` Train** (`512×512` beveled ceramic mosaic tiles, open cast-iron balustrade entrances with spherical green MTA globes & weather canopies, interactive Token Booth & OMNY vending machines, wooden 600V third-rail board, steel arch-ribbed West/North walkable tunnels with P2P fiber conduits & blue-light emergency phones, plus round-wheeled R142 `4/5` train with physically sliding doors & live 3-aspect track signals)
- [x] **Step 27 (`46d6624`)** — **Personal AI Hardware Blueprint & Built-In 10-Lesson Curriculum (`docs/PERSONAL_AI_HARDWARE_BLUEPRINT.md`, `js/curriculum.js`)** — Full 26-item 4-tier parts list (Motherboard PCB/VRM/CPU/ECC RAM/NVMe → Multi-GPU AI Node → 4U Rack Server & 100GbE Fiber → Private AI Datacenter UPS/CDU/Local LLM Stack) + playable 10-lesson **`🖥️ Personal AI: Motherboards, Servers & Datacenters`** track live inside `Roadmap [T]`!
- [x] **Step 28 (`8ff7c98`)** — **Interactive 3D Personal AI Hardware Workbench & 18-Part Assembly Lab inside QuantInvests HQ (`js/world.js`, `js/story.js`, `index.html`, `styles.css`)** — Physical ESD electronics bench (`[E]` + `hwLab` jump spot) + live 3D assembly of all 18 real-world Motherboard, Multi-GPU Node, 4U Server Rack & Private Datacenter parts on the ESD bench & 42U SE Rack, live `VRAM / tok/s / $/s` telemetry, Online UPS `+25%` Flash-Crash shield & full `localStorage` persistence!
- [x] **Step 29 (`147e0db`)** — **Interactive 3D Office & Datacenter Interior Designer Studio (`3. Interior Designer 🎨` in `QI HQ [B]`)** — 4 curated interior themes, 4 floor finishes (including Raised Datacenter Perf-Tile), 6 LED accent colors, 4 ceiling lighting moods, interactive 8×7 HQ floorplan grid, 12 rotatable 3D Office & Datacenter pieces (desks, glass walls, espresso bars, 42U GPU racks, Cold-Aisle pods, fiber trays, CRAC chillers, UPS banks, NOC kiosks) with 100% Scrap refund on removal, 2 one-click starter templates & `localStorage` persistence!
- [x] **Step 30 (`cc63119`)** — **Drivable NYC Vehicles, Realistic Driving Physics & Detailed 3D Vehicle Cockpit Interiors (`DRIVABLE_CARS` / `DriveSystem` in `js/movement.js`, `drawVehicleInterior()` in `js/main.js`, `#drive-hud`)** — Enter/exit any of 6 Broad St & Wall St Yellow Cabs, Black SUVs & Executive Sedans with `[E]`; throttle/brake/reverse/drift/boost/horn `[H]`, Brooklyn Bridge driveability, full 3D cockpit interior (painted hood, turning steering wheel + gloved 9-and-3 hands, live RPM cluster, Nav screen, TLC taxi meter, gear shifter, A-pillars, rearview & side mirrors, passenger seat) + `3RD [V]` chase camera!
- [x] **Step 31 (`77caf0b`)** — **NYPD 1st Precinct Police Station & FDNY Engine 10 / Ladder 10 Firehouse + Drivable Police Cruiser & Ladder Fire Truck (`js/world.js`, `js/graphics.js`, `js/movement.js`, `js/main.js`, `index.html`)** — Enterable Beaux-Arts NYPD 1st Precinct across Broad St from Apt 4B (emerald precinct globes, Desk Sergeant counter, dispatch screens) + enterable red-brick FDNY Ten House next to QuantInvests HQ (twin open bays, brass fire pole, turnout gear rack) + live flashing-lightbar **NYPD Interceptor Cruiser** & **FDNY Ladder Truck** with siren/air-horn `[H]`!
