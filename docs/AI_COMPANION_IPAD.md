# QuantInvests AI Companion iPad OS — Design, Reference & Customization Guide

Dedicated documentation, architecture index, customization cookbook, and feature tracker for the **QuantInvests AI Companion iPad** inside `quantinvests-wall-street-3d`.

- **Primary Module:** [js/companion.js](../js/companion.js)
- **3D Held Tablet Screen & Viewmodel:** [js/graphics.js](../js/graphics.js) (`TEX.ipadScreen`) & [js/main.js](../js/main.js) (`drawFPSViewmodel`, `drawRustHumanoid`)
- **Markup & Frosted Glass Theme:** [index.html](../index.html) (`#cmp-launcher-pill`, `#cmp-ipad-shell`) & [styles.css](../styles.css)
- **Project Changelog & Backlog:** [CHANGELOG.md](../CHANGELOG.md) • [TODO.md](../TODO.md) • [BEGINNER_CUSTOMIZATION_GUIDE.md](BEGINNER_CUSTOMIZATION_GUIDE.md)

---

## 1. Quick Controls & Window Modes

| Action | How To Trigger | Behavior |
| :--- | :--- | :--- |
| **Open / Minimize iPad** | Press **`C`** or **`Alt + C`**, click **`AI iPad [C]`** (top-left HUD), or click the bottom-right live **`AI iPAD [C]`** hologram pill | Toggles smoothly between full landscape iPad view and minimized corner pill. |
| **Detach to Floating HUD** | Click **`❐ Float HUD`** in the iPad top bar | Converts the iPad into a **draggable** (drag top bar) and **resizable** (drag bottom-right cyan corner hatch) glass overlay with `35px` magnetic edge snapping. Lets you keep walking around Wall Street while reading hints! |
| **Dock Back to Full iPad** | Click **`⬚ Dock iPad`** in the Floating HUD top bar | Centers the full landscape iPad bezel cleanly and pauses walking/radiation. |
| **Glassmorphic Dimmer** | Click **`Solid`** \| **`Glass`** \| **`Clear`** | Adjusts backdrop opacity so you can see the 3D Wall Street scene behind the tablet. |
| **Vocabulary Switcher** | Click **`🔬 Quant`** \| **`🗣️ Retail`** | Switches Companion analysis, prompt placeholder, and quick chips between institutional quant language (`Cyan`) and plain-English game tips (`Emerald`). |
| **Cycle Avatar Mood** | Click the rotating **Holographic `AgentFace`** (header or `FACE` showcase) | Cycles live preview moods: **Auto-Sync** → **Bullish (`#00E676`)** → **Bearish (`#FF5252`)** → **Neutral (`#00F2FE`)**. |
| **Pop-Out 2nd-Monitor HUD** | Click **`↗ Pop-Out`** in the iPad top bar | Opens a live-synced companion HUD window on a second monitor displaying real-time AUM, HP/Temperature, active Market Catalyst, pinned mission, and live announcements stream (`openPopoutWindow()`). |
| **Printable Session Debrief** | Click **`🖨️ Debrief`** in the iPad top bar | Generates a clean, formatted printable/PDF Wall Street Session Debrief Report summarizing rank, AUM, monument clears, HQ upgrades, Cargo crates, and recent announcements (`openPrintableDebrief()`). |
| **Close / Minimize** | Press **`ESC`** or click **`✕`** | Minimizes iPad/Floating HUD back to the corner launcher pill without losing chat history. |

---

## 2. Visual & Interactive Component Architecture

### A. 7-Layer 60 FPS Holographic Avatar (`drawAgentFaceCanvas` in `js/companion.js`)
Rendered dynamically on 4 live canvases at once (**Minimized Launcher Pill `48px`**, **iPad Hero Header `84px`**, **`MIND -> FACE` Showcase `240px`**, and the **3D Held iPad Glass Texture `TEX.ipadScreen`**):

1. **Ambient Radial Halo:** Soft color glow (`1.18×` radius) tinted to the active regime.
2. **Rotating Outer Tech Ring:** Clockwise ring with `28` inward ticks (major accents every 7th tick).
3. **Counter-Rotating Orbital Arcs:** Dual glowing secondary-color arcs (`0.78×` radius) accelerating by activity state (`0.38×` idle → `0.95×` speaking → `1.55×` thinking).
4. **Orbital Constellation Lattice:** `14–38` orbiting particles connected by proximity synapse lines (`0.38×` radius; speeds up `2.8×` while thinking).
5. **Acoustic Speech / Mic Ripples:** `4` expanding concentric rings emitted during **`speaking`**, **`listening`**, or **`alert`** states.
6. **Pulsing Cybernetic Iris:** Multi-stop radial sphere (`White` → `Primary Neon` → `Secondary Accent` → `Dark Rim`) with glowing neon bezel and rotating neural sparkle core.
7. **Holographic Scanline Sweep:** Continuous horizontal cyan scan bar gliding across the avatar.

### B. Enlarged Live 3D Held QuantInvests AI iPad (`TEX.ipadScreen` + `drawFPSViewmodel`)
- **In `1ST [V]` (First-Person FPS):** Your right hand holds a `0.29m × 0.34m` anodized obsidian & electric cyan iPad displaying the live `256×256` `TEX.ipadScreen` texture (refreshed ~9×/sec with the live `AgentFace`, 16-bar waveform, NVDA GPU link indicator, and active market catalyst).
- **Security Keycard Clip:** Holding a Green, Blue, or Red keycard clips it visibly onto the upper-left corner of the iPad bezel so your live AI screen always remains readable.
- **In `3RD [V]` (Rust 3rd-Person Body):** Your articulated survivor body holds the enlarged glowing tablet in its right hand.

### C. `✦ Hints & Feed` — `HoloMessageCard` Stream & Live Announcements
- **Auto-Captured Live Announcements:** Every major game event routed through `showToast()` in `js/graphics.js` automatically feeds `CompanionSystem.announce(cat, text, tone)` and updates the header ticker + unread red badge on the minimized corner pill:
  - **`CATALYST`**: Earnings Breakout, FOMC Rate Cut, Flash Crash, Gamma Squeeze
  - **`GPU`**: NVDA Tensor GPU & hardware pickups
  - **`PUZZLE`**: Electric Fuse Breaker, Green/Blue/Red Keycards, Gold Vault, Chinook Crate, Fed Vault
  - **`RANK`**: Evolution Rank promotions & Lesson Task completions
  - **`HQ`**: QuantInvests HQ builds, AI Core activation & M&A deals
  - **`ALERT`**: Radiation warnings, Hazmat encounters & EMP pulses
- **Holographic Verdict Cards (`AI-OS`):** Each card includes a pulsing emerald live dot (latest card), timestamp, **`🔊` Read Aloud** button, 4-column **KPI strip**, **5-step horizontal `S1`–`S5` signal flow**, **`◎ Trace Live in 3D`** CTA (launches the 3D Pipeline Brain), and a **1-click Autonomous Navigation Pill** (`Jump to Spot →`, `Pin Waypoint →`, `Open HQ [B]`, or `Open Blueprint Map [G]`).

### D. `◎ Mind Graph` — Interactive 60 FPS Force-Directed Neural Constellation
- **Canvas:** `#060B13` dark void with `40px` cyan grid, `28` traveling `#00F2FE` pulse particles, gentle centering gravity, pairwise node repulsion, and `0.88` velocity damping.
- **5 Radial Tiers (`MIND_NODES_TEMPLATE`):**
  1. **Agents (`#A855F7` Violet):** `AI Arbitrator`, `Alpha Hunter`, `Risk Guardian`
  2. **Strategies (`#F59E0B` Gold):** `Monument Chain`, `HQ Scale-Up`, `M&A Flywheel`
  3. **Monuments (`#00E676` Emerald):** `NYSE Complex`, `QuantInvests HQ`, `Federal Reserve`, `B1 Subway Hub`, `Trinity Safe`
  4. **Systems (`#00F2FE` Cyan):** `Pipeline Brain`, `Market Tape`, `EMP & Medkit`, `10-Stage Tasks`
  5. **GPUs & Loot (`#38BDF8` Sky Blue):** `NVDA Tensor GPU`, `Keycards G/B/R`, `Optical Fiber`, `Electric Fuse`
- **Interactions:** Grab & drag any node in real time, click a node to illuminate all connected edges, filter tiers with top-right legend pills, click **`↺ Reset Orbit`**, or use the **rotating holographic corner dial** to switch between **`MIND` | `CORE` | `FACE`**.

### E. `≋ Voice HUD` — Audio Reactive Visualizer (`drawAudioHud`)
- **`32` Rounded-Top Neon Frequency Bars** + smooth glowing **Oscilloscope Sine Wave** over a `16px` cyber grid.
- Switch cleanly between **`Hybrid`** | **`Bars`** | **`Wave`**.
- **Web Speech TTS (`🔊 Play Voice` / `■ Stop Speech`):** Reads the latest AI Companion verdict card aloud with OS Voice Persona selection, `4` cadence speeds (`Deep 0.85x`, `Std 1.0x`, `Crisp 1.1x`, `Fast 1.25x`), and `3` pitch settings (`Deep 0.85`, `Natural 1.0`, `Crisp 1.15`).
- **Independent 4-Channel Audio Volume Mixer (`SoundFX.mixer`):** Adjust **`Master`**, **`Game SFX`**, **`iPad Chimes`**, and **`City Ambient`** sliders independently (`0–100%`), persisted automatically in `localStorage` and routed through the Web Audio `DynamicsCompressorNode` master bus.
- **Tiered iPad Event Sound Alerts (`🔔 Alert Chimes: ON/OFF` + 4 Live Previews):** Plays distinct procedural Web Audio chimes (`SoundFX.ipadAlert`) scaled by event urgency — **`• Low`** (`INFO` crystal glass ping), **`● Med`** (`MED` rising 3-note tri-chime), **`★ High`** (`HIGH` 4-note executive harmonic fanfare), and **`⚠ Crit`** (`CRIT` dual-burst tactical red-alert klaxon) — while pulsing both the live **3D held iPad screen (`TEX.ipadScreen`)** and the minimized **`AI iPAD [C]`** corner pill.
- **Live Browser Mic FFT (`🎙 Audio Input`):** Requests microphone access strictly inside the button click handler (autoplay-safe) and drives the 32 bars + wave directly from your live voice!

### F. `◈ Core & Personas` — `TelemetryRings` & 7-Persona Roster
- **4-Card `TelemetryRings` Grid:**
  1. **Readiness Index (`0–10`):** Animated SVG circular progress ring combining Monument completion, HQ builds, NVDA GPUs, and player HP.
  2. **Signal & Gain:** Live market direction (`+1 BULL` / `0 FLAT` / `-1 STRESS`) + active AI P&L multiplier.
  3. **Drift & CapEx:** `OPTIMAL` (Green) / `DRIFT` (Gold — HQ upgrades ready to craft!) / `REBALANCE` (Red — low HP alert).
  4. **Volatility & Edge:** Live VIX/Hazmat threat level + AI Model Win Rate %.
- **7 Clickable Specialist Personas (`COMPANION_PERSONAS`):** `Quant Strategist`, `Monument Scout`, `Risk Sentinel`, `HQ Architect`, `Macro Economist`, `NVDA GPU Specialist`, and `Subway Navigator` — clicking any card instantly generates a fresh analysis card in `✦ Hints & Feed`.

---

## 3. Beginner Customization Cookbook

### 1. Change Hologram & Glow Theme Colors
- **File:** `js/companion.js` → top of file (`const COMPANION_PALETTES = {`).
- Edit `primary`, `secondary`, `dark`, and `rgb` for `neutral`, `bullish`, or `bearish`. Every `AgentFace` canvas (launcher pill, header, XL showcase, and 3D held iPad) updates automatically!

### 2. Add or Edit a Specialist Persona
- **File:** `js/companion.js` → `const COMPANION_PERSONAS = [`.
- Duplicate any object and set `icon`, `title`, `sub`, `col`, `badge`, and `query` (`'hint' | 'market' | 'threats' | 'hq' | 'briefing' | 'loot' | 'subway'`).

### 3. Add a Custom Hint or Analysis Topic
- **File:** `js/companion.js` → search for `buildSmartAnalysis(topic = 'hint')` and `askPrompt(rawText)`.
- Add a keyword check in `askPrompt()` (e.g., `else if (ql.includes('bridge')) topic = 'bridge';`) and return a card object with `{ title, body, kpis, steps, nav }` inside `buildSmartAnalysis()`.

### 4. Add a Node to the `MIND` Neural Constellation
- **File:** `js/companion.js` → `const MIND_NODES_TEMPLATE = [` and `const MIND_EDGES = [`.
- Add `{ id: 'sec-oculus', label: 'Fulton Oculus', tier: 'sectors', col: '#00e676', r: 15, ring: 240, ang: 3.5, desc: '...', spot: 'fultonInt', query: 'hint' }` and connect it with `['st-mon', 'sec-oculus']` in `MIND_EDGES`.

### 5. Resize or Reposition the 3D Held iPad in 1st-Person Hand
- **File:** `js/main.js` → search for `Enlarged QuantInvests AI Companion iPad` inside `drawFPSViewmodel()`.
  - `0.29, 0.34` = tablet body width & height in meters.
  - `sw = 0.255 * 0.5, sh = 0.305 * 0.5` = live glass display size.
  - `padX = rxOff - 0.04, padY = ryOff + 0.15` = horizontal & vertical position in your right hand.
- **Refresh Rate of Live 3D Screen:** `js/companion.js` → search for `if (!force && now - this.lastIpadTexTime < 110)` (`110` ms ≈ 9 FPS; lower to `50` for 20 FPS).

### 6. Customize Which Game Events Trigger Live Announcements
- **File:** `js/graphics.js` → search for `function showToast(msg)`.
- Edit the keyword checks (`CATALYST`, `GPU`, `KEYCARD`, `HQ`, `RANK`, `RADIATION`) or call `CompanionSystem.announce('CUSTOM', 'Your announcement text!', 'cyan', true)` directly from any module (pass `true` as the 4th argument to also speak it aloud!).

---

## 4. Companion Upgrade Log & Planned Next Features

### Completed
- [x] **Step 16 (`1291259`)** — Initial launch of **QuantInvests AI Companion iPad OS** (`js/companion.js`): 7-layer 60 FPS `AgentFace`, enlarged live `TEX.ipadScreen` 3D held iPad, `HoloMessageCard` hints/analysis/announcements stream, interactive `MIND` force-directed constellation, 32-bar + oscilloscope `VOICE` HUD with TTS & Mic FFT, `TelemetryRings`, 7-Persona Roster, draggable/resizable `Float HUD`, Glassmorphic Dimmer, and `Quant` / `Retail` vocabulary switcher.
- [x] **Step 46** — **AI Companion iPad OS — Iteration 2**: Added collapsible **Announcements History Filter Drawer (`📋 Log`)** (`ALL` | `CATALYSTS` | `GPU / LOOT` | `PUZZLES` | `HQ`, 1-click `✓ Clear Unread`, persisted `Auto-Speak Catalysts`), **OS Voice Persona Dropdown** (`speechSynthesis.getVoices()` + `🔊 Test`) in `≋ Voice HUD`, **NVDA Tensor GPU Overclock (`+15%` HQ AI yield) & Lower Manhattan Hardware Radar** (`📍 Pin` 3D waypoints) in `◈ Core & Personas`, and the physical **3D Companion iPad Desk Dock (`[E]`)** on the QuantInvests HQ Founder's Desk.
- [x] **Step 52 (`f66f3e4`, `0249a9d`)** — **Tiered Event Sound Alerts & Urgency Pulses**: Added 4 importance-tiered procedural Web Audio chimes (`low`, `medium`, `high`, `critical`) routed through a `DynamicsCompressorNode` master bus with async `AudioContext.resume()` unlock, smart auto-classification + anti-spam preemption, `INFO`/`MED`/`HIGH`/`CRIT` priority pills across the ticker/log/feed, real-time pulsing 3D `TEX.ipadScreen` & `#cmp-launcher-pill` glow rings, persisted `🔔 Alert Chimes: ON/OFF` toggle, and 4 one-click audition buttons inside `≋ Voice HUD`.

- [x] **Step 57 (`bb094be`)** — **Second-Monitor Pop-Out HUD, Printable Debrief & 4-Channel Volume Mixer**: Added **`↗ Pop-Out`** live-synced 2nd-monitor Companion HUD (`openPopoutWindow()`), **`🖨️ Debrief`** printable/PDF Wall Street Session Debrief Report (`openPrintableDebrief()`), and 4 independent persisted audio mixer sliders (**`Master`**, **`Game SFX`**, **`iPad Chimes`**, **`City Ambient`**) inside `≋ Voice HUD`.

### Planned Companion Upgrades (v3 Ideas)
- *(All v1 & v2 Companion iPad milestones are complete! Community ideas welcome via GitHub Issues/PRs.)*
