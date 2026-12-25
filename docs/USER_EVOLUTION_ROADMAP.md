# User Evolution Roadmap & Lesson-Linked Tasks (3D Wall Street World)

**Scope:** Unified standalone player progression linking **10 Market Lessons**, **6 Career Ranks & 4 Historical Eras**, and the **3D NYSE / Lower Manhattan Monument System** (`js/story.js`).  
**Interactive In-World Tracker:** Press **`T`** (or click **`Roadmap [T]`** / the gold rank bar) inside the game — progress persists automatically in browser `localStorage`.

---

## 1. Six-Rank User Evolution Track

| Rank | Title | Era Unlocked | Tasks Required | Core Financial Mastery |
| :-: | :--- | :--- | :-: | :--- |
| **1** | **Street Intern** *(Scrap & Coffee Runner)* | Modern Street | `0` | Sector grouping, index weighting, basic long paper execution |
| **2** | **Junior Exchange Clerk** | Trading Desk | `2` | Short-selling mechanics, encumbered short proceeds, safe-zone recycling |
| **3** | **1800s Pier & Fish-Market Founder** | `PierFishMarket1800` | `4` | 1792 Buttonwood spreads (`~125 bps`), Working Capital `CCC = DIO + DSO - DPO`, execution friction |
| **4** | **1867 Ticker-Tape & Railroad Baron** | `TelegraphRailroad1867` | `6` | Hard desk risk limits (`95%` stop-out), 5-pillar valuation (`EV/EBITDA`, `Net Debt`, `P/E`) |
| **5** | **Open-Outcry Floor Specialist** | `OpenOutcry1929` | `8` | Options Greeks (`Delta`, `Gamma`, `Theta`, `Vega`), Beta hedging, `1 / vol` Risk Parity |
| **6** | **Wall Street Quant Managing Partner** | `Modern2026` → `$1B` Prestige | `10` | Hedge fund scaling (`$500K → $1B AUM`), High-Water Marks, `$50M` Prime & `$110M` SEC RIA milestones |

---

## 2. Ten-Stage Lesson-Linked Task Chain (Implemented in `js/story.js`)

Every stage pairs **Part A (Live 3D In-World Monument Objective)** with **Part B (Interactive Market Lesson License Check)**:

| Stage | Linked Lesson | 3D World Monument / Zone | Part A — 3D Field Task (Auto-Tracked) | Part B — License Check Concept | Reward & Unlock |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **1** | **Lesson 1:** *What is a Sector?* | Charging Bull Plaza (`D6`, T1) | Visit Bowling Green & loot starter **Fuse** or **Green Keycard** | Shared macro drivers & correlated sector risk | `+50 SCRAP`, `+$1,500`, **Sector Lens** |
| **2** | **Lesson 2:** *What is an Index Stock?* | Battery Park Harbor (`D7`, T1) | Visit Battery Park Pier & loot harbor supply crate/fuse | Cap-weighted (`SPY`) vs price-weighted & equal-weight | `+75 SCRAP`, `+$2,500`, **Index Analyst** → **Rank 2** |
| **3** | **Lesson 3:** *Long vs. Short* | Trinity Church Safe Zone (`C5`) | Recycle `Tech Trash` at Trinity or B1 Subway Recycler (`E`) | Encumbered short-sale cash collateral & upside liability | `+75 SCRAP`, `+$3,000`, **Short-Selling License** |
| **4** | **Lesson 10:** *Wall St History (1792 → Quant)* | B1 West Subway Tunnel (`NYSE ↔ Trinity`) | Physically walk underground through B1 Subway Tunnel | 234-year spread compression (`125 bps` → `<1 bps`) | `+100 SCRAP`, `+$4,000`, **Wall St Historian** → **Rank 3** |
| **5** | **Lesson 9:** *Execution, CCC & Accounting* | NYSE `B1` Subway Breaker Room | Insert **Electric Fuse** into B1 Breaker Box (`120s` Power ON) | Negative Cash Conversion Cycle (`CCC < 0`) float & `bps` spread | `+100 SCRAP`, `+$5,000`, **Execution Desk License** |
| **6** | **Lesson 4:** *Trading Floor Ladder* | NYSE `1F` Trading Floor & `2F` Balcony | Walk through 6 Corinthian columns, climb to `2F`, ring **Opening Bell** | Hard desk daily loss limits (`95%` cut-at-limit) | `+150 SCRAP`, `+$7,500`, **Desk Risk-Limit Badge** → **Rank 4** |
| **7** | **Lesson 8:** *Financial Ratios (P/E, EBITDA)* | NYSE `2F` Green Keycard Security Office | Swipe powered **Green Card** at `2F` Office → unlock **Blue Card** | Capital-structure neutrality of `EV / EBITDA` vs `P/E` | `+150 SCRAP`, `+$10,000`, **Valuation Analyst** |
| **8** | **Lesson 6:** *Options, Greeks & Beta* | NYSE `1F` Blue Keycard Gold Vault | Swipe powered **Blue Card** at `1F` Vault → open door & grab **Red Card** | Delta-neutral (`Δ ≈ 0`) positive Gamma (`+Γ`) vs Theta decay | `+200 SCRAP`, `+$15,000`, **Derivatives Specialist** → **Rank 5** |
| **9** | **Lesson 5:** *Risk Parity Hedge Fund* | NYSE `16F` Roof Terrace (Chinook Crate) | Ride powered Elevator to `16F` & hack **`15s` Red-Card Chinook Crate** | `60/40` equity-variance dominance vs `1 / vol` Risk Parity | `+250 SCRAP`, `+$25,000`, **Risk Parity Allocator** |
| **10** | **Lesson 7:** *Launching a Hedge Fund ($0 → $1B)* | Federal Reserve Red Vault (`E3`, T3) | Bring **Red Card** to Fed Reserve south hatch & crack vault | High-Water Mark (HWM) LP protection & AUM scaling | `+300 SCRAP`, `+$50,000`, **$1B Quant Partner** → **Rank 6** |

---

## 3. Endgame Architecture — Brick-and-Mortar **QuantInvests.com HQ** → Autonomous AI Spire (`QI HQ [B]`)

**Theme Palette:** `QUANTINVESTS.COM` • Electric Cyan `#00F2FE` + Slate `#94A3B8` (100% fictional in-game simulation).  
**HQ Location:** Enterable building at **`X: 27..53, Z: 43..67` (`Y = 0.5m`)**, directly across Wall Street & Broad Street from the NYSE complex (`Jump: QuantInvests.com HQ` or walk across Wall St; press **`B`** or interact `[E]` at the interior HQ Console).

### A. Collectible Electronic Parts & Interior Build Tree (6 Physical 3D Builds)
Players scavenge **Tech Trash**, **Tensor GPU Chips** (`#00F2C3`), **Optical Fiber Relays** (`#38D9FF`), and **Electric Fuses** across NYSE (`1F`/`2F`/Vault/`16F`), B1 Subway Tunnels, Fulton Hub, Fed Reserve & Charging Bull (or procure extras with SCRAP in the HQ Hardware Supply tab):

| # | Interior Build | Electronics & Scrap Cost | 3D Visual Result Inside HQ | Passive / AI Unlock |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Executive Glass Offices & Branded Lobby** | `80 Scrap`, `1 Tech` | Glass-walled west suites, executive desks, illuminated **`QUANTINVESTS.COM — Where The Quant Invests For You`** back feature wall | `+15%` AI Readiness |
| **2** | **Quant Trading Workstations (6-Monitor PCs)** | `120 Scrap`, `2 Tech`, `1 GPU` | 4 triple-screen trading desks displaying live `QI TERMINAL // LIVE CI` candlestick/multiplier charts | `+$350/sec` Desk Alpha • `+15%` AI Compute |
| **3** | **Co-Lo Optical Fiber Switch & NYSE Feed** | `160 Scrap`, `1 Tech`, `2 Fiber`, `1 Fuse` | Cyan optical switch rack & illuminated ceiling conduit linking HQ across Wall St to NYSE | `1.5×` Desk Yield • `+15%` AI Compute |
| **4** | **Liquid-Cooled Server Rack Cluster (4x Blades)** | `240 Scrap`, `3 Tech`, `2 GPU`, `1 Fiber` | 4 obsidian server blades with glowing `#00F2C3` telemetry LEDs along the east wall | `+25%` AI Compute |
| **5** | **Tensor GPU Quant Supercluster** | `360 Scrap`, `4 Tech`, `3 GPU`, `2 Fiber` | Twin neon-teal GPU compute monoliths in the rear server bay | `+30%` AI Compute |
| **6** | **Autonomous QuantInvests AI Model Core** | `450 Scrap`, `4 Tech`, `3 GPU`, `2 Fiber`, `1 Fuse` *(+ all 5 above + 2 M&A deals)* | Floating rotating holographic `#00F2C3` **AI Neural Core** in HQ center | **AUTONOMOUS AI INVESTS FOR YOU** — Live auto-trading feed (`LONG`/`SHORT` + `CI`/`Mult`) compounding AUM automatically! |

### B. Mergers & Acquisitions (M&A) — 4 Rival Acquisitions & 4 Exterior HQ Tiers
| Deal | Target Firm & Landmark | Cost | Hardware & Yield Grant | 3D HQ Evolution & Re-Branding |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Bowling Green Retail Brokerage** | `$15,000` + `100 Scrap` | `+2 GPU`, `+1 Fiber`, `+2 Tech`, `+$450/s` | Evolves HQ → **Tier 2: 6-Story Boutique Quant Glass Tower** + QuantInvests billboard over Bowling Green |
| **2** | **Fulton Clearing & Fiber Exchange** | `$40,000` + `200 Scrap` | `+1 GPU`, `+3 Fiber`, `+2 Tech`, `+$1,200/s` | Evolves HQ → **Tier 3: 14-Story Obsidian Institutional Tower** with glowing `#00F2C3` vertical fins + Fulton re-brand |
| **3** | **Wall Street Prop Market Maker** (`One WTC`) | `$85,000` + `300 Scrap` | `+4 GPU`, `+2 Fiber`, `+4 Tech`, `+$2,800/s` | Re-brands WTC + fulfills 2-deal M&A requirement for **Autonomous AI Core** |
| **4** | **Mega-Merger: Lower Manhattan Institutional Bank** (`Fed Reserve`) | `$175,000` + `450 Scrap` *(+ AI Core Online)* | `+4 GPU`, `+4 Fiber`, `+6 Tech`, `+$9,500/s` + **`5×` AI AUM multiplier** | Evolves HQ → **Tier 4: Futuristic 24-Story QuantInvests Spire** (`108m` Quantum Antenna + Neural Dome + dual giant **`QUANTINVESTS.COM — WHERE THE QUANT INVESTS FOR YOU`** sky-billboards!) |

---

## 4. Implementation Status & Next Evolution TODOs

### Completed
- [x] Mapped all **10 Market Lessons** + **6 Career Ranks** onto the **3D NYSE / Lower Manhattan Monument System** in `js/story.js`.
- [x] Built interactive **`Roadmap [T]`** modal + live top-left **Evolution Rank & Active Task** HUD strip with 6-rank progress track, live 3D objective auto-detection, interactive 3-choice Lesson License Checks with explanations, 1-click **`Jump to Zone`**, rank-up celebration toasts, SCRAP + Career Net Worth rewards, and `localStorage` persistence.
- [x] Built the enterable **QuantInvests.com Brick-and-Mortar HQ** (`QI HQ [B]`, `X: 27..53, Z: 43..67`) with collectible **Tensor GPU Chips** & **Optical Fiber Relays**, 6 physical 3D interior builds, 4 **M&A Acquisitions** evolving HQ across **4 architectural skyscraper tiers**, rival landmark re-branding, and the fictional **Autonomous AI Investing Engine** (`localStorage` persisted).
- [x] Added **Café Bellini (Mobster Espresso Lounge)**, **3 articulated Mobsters**, and the **4-Act Wall Street Noir Story Chronicle & Interactive NPC Dialogue (`[J]` / `[E]`)**.

### Upcoming Community Evolution Ideas (Backlog)
- [ ] **Historical Era Scenario Quests**:
  - [ ] *1800s Harbor*: Perishable cargo runs between Battery Harbor, Fulton Pier & NYSE.
  - [ ] *1929 Café Bellini Syndicate*: Multi-part back-room Wall Street noir questline.
  - [ ] *`$1B` Hedge Fund Prestige*: Post-Rank 6 prestige challenge with scripted market crashes.
