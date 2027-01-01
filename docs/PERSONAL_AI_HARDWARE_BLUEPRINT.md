# Personal AI Hardware Blueprint (26-Item, 5-Tier Specification)

> **Scope:** Complete end-to-end GPU compute server, 42U rack, and facility electrical chain manifest for **Wall Street 3D** (`quantinvests-wall-street-3d`) — spanning the **40 Broad St Apt 4B Workstation**, **1F Personal AI Hardware Workbench**, **3F Linux/Cargo Floor**, and **4F QIIQ Tier-4 Glass Cold-Aisle Datacenter**.  
> **Play this live in-game:** Press **`T`** (`Roadmap [T]`) → switch the Curriculum dropdown to **`🤖 Personal AI Hardware: Motherboards, Servers & Datacenters`**, or walk up to the **1F ESD Workbench / 4F Open 4U Server Chassis (`[E]`)**!  
> **Note:** All power draw, wattage, and rack-unit figures are representative engineering targets for simulation and 3D modeling.

---

## Tier 1: Board, Silicon & Local Compute (Items 01–07)

| # | Component | Form Factor / Spec | Est. Power | Primary Role / In-Game Placement |
| :- | :--- | :--- | :--- | :--- |
| **01** | **Dual-Socket Server Motherboard** | E-ATX / SSI-EEB, 128+ PCIe Gen5 lanes, 12-ch DDR5 | ~65 W (board + chipset) | Core PCB backbone on **1F Workbench** & **4F Racks** |
| **02** | **Host Server CPUs (×2)** | Dual x86_64 Server Processors (AMD EPYC / Intel Xeon class) | 2× 240–360 W | Host OS, PCIe lane routing, data preprocessing |
| **03** | **Tensor / AI GPUs (×4–×8)** | Dual-slot PCIe Gen5 (300–600 W) or SXM5/OAM (700–1,000 W) | 1.2–4.8 kW per node | Matrix multiplication, LLM inference & QIIQ mining |
| **04** | **High-Speed GPU Interconnect Bridge** | NVLink / Infinity Fabric / PCIe Gen5 Switch (Broadcom PEX) | ~35–75 W | Direct GPU-to-GPU peer-to-peer DMA memory sharing |
| **05** | **DDR5 ECC RDIMM Memory Kit** | 12× or 24× 64 GB DDR5-5600 Registered ECC (768 GB–1.5 TB) | ~60–120 W | Model weight staging, KV-cache overflow, ZFS ARC |
| **06** | **Enterprise NVMe SSD Array** | 8× Front Hot-Swap U.2/U.3 or E1.S Gen5 NVMe (4–15 TB ea.) | ~80–160 W | Local dataset streaming, model checkpoints, boot RAID |
| **07** | **BMC Out-of-Band Management Module** | ASPEED AST2600 + dedicated 1GbE RJ45 (Redfish / IPMI) | ~10 W | Remote power cycling, fan curves, thermal telemetry |

---

## Tier 2: Internal Power Delivery & Cabling (Items 08–12)

| # | Component | Form Factor / Spec | Rating / Capacity | Primary Role / In-Game Placement |
| :- | :--- | :--- | :--- | :--- |
| **08** | **Redundant CRPS Power Supplies** | 80+ Titanium Hot-Swap (N+1 or 2+2) | 2,000–3,200 W per PSU | Dual A/B power redundancy in every 2U/4U GPU node |
| **09** | **Power Distribution Board (PDB)** | High-current step-down PCB with OR-ing MOSFETs | 12 V / 48 V DC bus | Merges redundant PSU feeds and balances node load |
| **10** | **Multi-Phase Digital VRMs** | DrMOS power stages + solid-state inductors | 0.7–1.0 V core output | Absorbs rapid $\text{d}i/\text{d}t$ spikes next to CPU/GPU sockets |
| **11** | **Braided GPU Power Harnesses** | 12V-2x6 (16-pin) & 8-pin EPS12V, 16 AWG copper | Up to 600 W per lead | Visually draped braided cables on **1F Workbench** |
| **12** | **Solid Copper Busbars** | Tin-plated electrolytic copper bar stock (ORv3 / SXM) | 48–54 V DC, 100+ A | Low-loss blind-mate power distribution in **4F Racks** |

---

## Tier 3: Thermal & Liquid-Cooling Loop (Items 13–17)

| # | Component | Form Factor / Spec | Capacity / Metric | Primary Role / In-Game Placement |
| :- | :--- | :--- | :--- | :--- |
| **13** | **High-Static-Pressure Fan Wall** | 6×–8× Dual-Rotor Counter-Rotating 60mm/80mm PWM | 15,000–25,000 RPM | Cold-aisle intake to hot-aisle exhaust airflow |
| **14** | **Nickel-Plated Copper Cold Plates** | Micro-channel direct-to-chip blocks (CPU + GPU) | 1,000 W+ TDP per block | Direct thermal capture on **1F Workbench** & **4F Nodes** |
| **15** | **480mm Finned Radiator + Fans** | Copper/brass core, 4× 120mm high-airflow fans | ~1.5–2.5 kW heat rejection | Closed-loop heat dissipation (Workstation / Workbench) |
| **16** | **Dual D5 Redundant Pumps & Reservoir** | Acrylic cylinder reservoir + N+1 ceramic-bearing pumps | ~800–1,200 L/h flow | Maintains loop pressure & eliminates single-point failure |
| **17** | **Dripless QDCs & Leak-Detection Rope** | Blind-mate quick-disconnect couplings + EPDM tubing | Zero-drip under disconnect | Safe hot-swap node servicing + automatic shutoff alert |

---

## Tier 4: Rack Enclosure & High-Speed Networking (Items 18–21)

| # | Component | Form Factor / Spec | Capacity / Metric | Primary Role / In-Game Placement |
| :- | :--- | :--- | :--- | :--- |
| **18** | **Extra-Deep 42U Server Cabinet** | 19" EIA-310-E, 48" (1,200 mm) deep, perforated doors | 3,000 lb (1,360 kg) static | Housing all **1F/3F/4F** compute, PDU & cabling |
| **19** | **Tool-Less Sliding Rails & CMA** | Ball-bearing telescopic rails + Cable Management Arm | 100+ lb load per shelf | Live node pull-out without disconnecting fiber/power |
| **20** | **200G / 400G NICs & ToR Leaf Switch** | OSFP / QSFP112 RoCEv2 or InfiniBand NDR (U40–U42) | 400 Gbps per GPU rail | Low-latency multi-node gradient sync & cluster fabric |
| **21** | **OM4 / OS2 Fiber Trunks & Patch Panels** | Overhead yellow OS2 & blue power cable trays, LC/MPO | 100–400G optical links | Connects **HQ Fiber Vault** across 1F–4F and **B2 Sewers** |

---

## Tier 5: Rack & Upstream Facility Electrical Chain (Items 22–26)

| # | Component | Form Factor / Spec | Capacity / Metric | Primary Role / In-Game Placement |
| :- | :--- | :--- | :--- | :--- |
| **22** | **Dual 0U Switched/Metered PDUs** | Rear vertical A-Feed (Red) & B-Feed (Blue), IEC C19/C21 | 208 V / 415 V 3-phase, 30–60 A | Per-outlet kWh metering & remote rebooting per 4F rack |
| **23** | **Copper Grounding Busbar & Straps** | Vertical tin-plated copper bar + braided chassis bonds | Continuous low-impedance | Prevents ESD damage and ground loops across rack rails |
| **24** | **Online Double-Conversion UPS & LiFePO₄** | In-rack BBU shelf (edge) or centralized battery room | 10–15 min ride-through | Bridges utility brownouts until backup generator transfer |
| **25** | **Step-Down Transformer & RPP / Busway** | 480Y/277 V → 415Y/240 V or 208Y/120 V overhead tap-offs | Sized at 80% continuous | Safe high-density power delivery from **ConEd Substation** |
| **26** | **ATS, Backup Generator & EPO System** | Automatic Transfer Switch + Diesel/Gas + Shunt-Trip EPO | 2N A/B fault tolerance | Full blackout resilience + VESDA smoke / clean-agent safety |

---

## Upstream Facility Electrical Chain (Utility Grid to Silicon)

```text
Utility Grid (13.8 kV – 138 kV)
  └─► [25] Medium-Voltage Switchgear & Step-Down Transformer (480Y/277 V 3-Phase)
        └─► [26] Automatic Transfer Switch (ATS) + 2N Backup Generators
              ├─► Mechanical / Perimeter CRAC & Chiller Plant (Non-UPS)
              └─► [24] Centralized Online Double-Conversion UPS + LiFePO4 Battery Bank
                    └─► [25] Floor RPP / Overhead Blue Power Busway (415Y/240 V or 208Y/120 V)
                          └─► [22] Dual 0U Switched Rack PDUs (Feed A Red & Feed B Blue)
                                └─► [08] Redundant 80+ Titanium CRPS PSUs (A/B)
                                      └─► [09] Power Distribution Board (12V/48V DC) + [12] Busbars
                                            └─► [10] Multi-Phase Digital VRMs (0.7–1.0 V Core)
                                                  └─► [02/03] Host CPUs & Tensor GPUs
```

### Key Facility Protection & Thermal Standards
- **80% Continuous Circuit Sizing:** Branch breakers (e.g., 60A 208V 3-phase = `~17.3 kW` continuous) prevent synchronized AI training bursts from tripping feeds.
- **TVSS & Power Factor Correction (PFC):** Suppresses utility switching surges and maintains `~0.99` power factor.
- **Cold-Aisle Containment & CRAC/CDU Loops:** Glass cold-aisle skylights, perforated raised floor tiles, and perimeter CRAC air handlers keep hot exhaust separated from cold intake while direct-to-chip liquid cooling captures `75–100%` of GPU heat.
- **EPO & Clean-Agent Suppression:** Shunt-trip Emergency Power Off controls paired with VESDA laser smoke detection and Novec 1230 / FM-200 suppression.

---

## Wall Street 3D Gameplay & 3D Asset Mapping

- **`TEX.serverFront` (`4F QIIQ` & `1F/3F Racks`):** Items **06** (hot-swap NVMe bays), **13** (perforated intake), **20** (400GbE ToR switches).
- **`TEX.pcFront` (`Apt 4B` & `1F Workbench`):** Items **01**, **03**, **11** (draped 12V-2x6 braided harnesses), **14–16** (cold plates, 480mm radiator, reservoir).
- **`4F QIIQ Tier-4 Datacenter` (`js/world.js` Step 101):** Raised perforated cold-aisle grates, **Glass Cold-Aisle Containment Pods**, **Overhead Yellow OS2 Single-Mode Fiber Raceways** & **Blue 480V Power Trays**, **Dual A/B 0U PDUs + Copper Grounding Busbars**, and **Perimeter CRAC Chillers & Galvanized Supply Ducts**.
- **Inventory / Salvage (`[Tab]` / `[I]`):** Group hardware drops into `Silicon` (01–07), `Power` (08–12, 22–26), `Cooling` (13–17), and `Fiber/Rack` (18–21) tied directly to the **1F Workbench** (`[E]`) & **4F QIIQ Datacenter** (`[Q]`).
