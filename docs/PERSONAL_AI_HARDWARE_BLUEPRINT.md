# Personal AI Hardware Blueprint: Motherboards, Servers & Datacenters

A structured, real-world parts list and educational progression tree for **Wall Street 3D** (`quantinvests-wall-street-3d`) teaching players every physical component required to build their own **Personal AI** — from a bare motherboard PCB to a multi-GPU rack server and private 24/7 datacenter.

> **Play this live in-game right now:** Press **`T`** (`Roadmap [T]`) → switch the Curriculum dropdown to **`🤖 Personal AI Hardware: Motherboards, Servers & Datacenters`** to learn all 10 stages with interactive knowledge checks!

---

## Tier 1 — The Motherboard & Bare-Metal Core
*Before an AI model can run a single token, you need a clean, high-bandwidth board that connects silicon, power, memory, and storage.*

| # | Component | What It Actually Does for Your Personal AI | Key Real-World Specs to Learn | Planned In-Game Spawn / Source |
| :--- | :--- | :--- | :--- | :--- |
| 1.1 | **Multi-Layer Motherboard PCB & Chipset** | The copper-trace nervous system connecting CPU, RAM, NVMe drives, and GPUs with impedance-matched high-speed traces. | `ATX` / `E-ATX` / `SSI-EEB`, 8–12 PCB copper layers, PCIe bifurcation support (`x8/x8` or `x16/x16`) | QuantInvests HQ Workbench / Fulton Tech Crate |
| 1.2 | **VRM Power Delivery Stage** *(MOSFETs, Chokes & Solid Capacitors)* | Steps `12V` PSU power down to ultra-clean `~1.0–1.3V` at hundreds of amps so your CPU doesn't crash under AI loads. | `16+2` to `24+2` power phases, `90A–110A` DrMOS stages, finned VRM heatsinks | Scrap Electronics Recycler / B1 Subway Workbench |
| 1.3 | **Host CPU & Socket** | Runs the OS, tokenizes prompts, streams weights from SSD to GPU, and executes CPU-side agent tools/routing. | High **PCIe lane count** (`64–128` lanes on EPYC/Threadripper/Xeon vs `24` on consumer CPUs) | NYSE 2F Green Office / Military Tech Crate |
| 1.4 | **PCIe Gen5 x16 Lanes & Retimer Slots** | The physical high-speed highway moving tensors and model weights between CPU, RAM, storage, and multiple GPUs. | PCIe Gen5 x16 = `~64 GB/s` unidirectional (`~128 GB/s` bidirectional) | Salvaged from Tech Trash / Fulton Oculus |
| 1.5 | **ECC DDR5 System RAM** | Holds active OS processes, context buffers, RAG indexes, and overflow layers when models exceed GPU VRAM. | **ECC (Error-Correcting Code)** prevents silent bit-flips during 24/7 runs; 8-channel or 12-channel memory | Wall St Office Crates / Café Bellini Drop |
| 1.6 | **NVMe Gen5 M.2 / U.2 Enterprise SSDs** | Stores massive `.safetensors` / `GGUF` AI model checkpoints (`40–400 GB+`) and loads them into VRAM in seconds. | `7,000–14,000 MB/s` sequential read, high `TBW` endurance, power-loss protection (PLP) | NYSE 1F Vault / 16F Roof Hack Crate |
| 1.7 | **BIOS/UEFI Flash Chip, CMOS Battery & BMC/IPMI Controller** | Initializes hardware on boot (`POST`), configures `Above 4G Decoding` / `Resizable BAR`, and allows remote out-of-band power/console control. | Redfish / IPMI dedicated management NIC (`BMC`) | B1 Subway Electrical Room |
| 1.8 | **Thermal Interface Material (TIM / PTM7950) & Heatsinks** | Bridges microscopic air gaps between silicon dies and coolers so heat transfers rapidly instead of throttling clocks. | Thermal conductivity (`W/m·K`), phase-change pads don't pump out on 24/7 servers | Starter Loot / Charging Bull & Harbor Crates |

---

## Tier 2 — The Personal AI Compute Node (Multi-GPU Workstation)
*Turn a standard computer into a fast private AI engine capable of running local LLMs, coding agents, voice synthesis, and vision models.*

| # | Component | What It Actually Does for Your Personal AI | Key Real-World Specs to Learn | Planned In-Game Spawn / Source |
| :--- | :--- | :--- | :--- | :--- |
| 2.1 | **High-VRAM Tensor GPUs** *(The #1 AI Bottleneck)* | Performs parallel matrix multiplications (`GEMM`) across thousands of Tensor Cores. **VRAM capacity** decides how large a model fits; **VRAM bandwidth** decides tokens/sec! | `24 GB` – `96 GB+` GDDR6X/GDDR7/HBM3e VRAM, `1–4 TB/s` memory bandwidth | NVDA Tensor GPU Pickups (NYSE, Fulton, Bridge, Fed Vault) |
| 2.2 | **Shielded PCIe Gen5 Riser Cables & GPU Support Brackets** | Lets you space out heavy 3-slot GPUs for airflow inside a workstation or chassis without snapping the motherboard slot. | Double-shielded impedance-controlled Gen5 risers, sag brackets | Harbor Port Cargo / Sewer Relay Cache |
| 2.3 | **Inter-GPU High-Speed Fabric** *(NVLink / PCIe Switch / RDMA)* | Lets 2–8 GPUs pool memory and split huge models (`70B–405B+` parameters) across cards with low-latency tensor parallelism. | `NVLink` (`900 GB/s+`), `PCIe P2P DMA`, or `RDMA over RoCEv2` | Café Bellini Syndicate Cache / NYSE Vault |
| 2.4 | **High-Wattage 80+ Titanium / Platinum PSU & 12V-2x6 Harnesses** | Converts wall AC power to clean DC power (`12V` rails) with `94%+` efficiency and handles transient GPU power spikes safely. | `1600W–3200W`, dedicated `12V-2x6` cables (never daisy-chain!), `20A` / `240V` circuit sizing | B1 Electric Fuses + Power Salvage |
| 2.5 | **CPU & GPU Cooling Loop** *(Air Tower, AIO, or Open Liquid Loop)* | Removes `600W–2,000W+` of sustained heat so GPUs don't thermal-throttle at `85°C+`. | Copper coldplates, `360mm/480mm` radiators, D5 pumps, quick-disconnect (QDC) fittings | Harbor / B2 Sewer Coolant Salvage |
| 2.6 | **High-Static-Pressure Fans & Airflow Shrouds** | Forces cool front-to-back airflow through dense radiator fins and server-style passive GPU heatsinks. | `CFM` (air volume) vs `mmH₂O` (static pressure), PWM thermal curves | Street / Fulton Utility Crates |

---

## Tier 3 — 4U Rackmount AI Server & Multi-Node Cluster
*Move from a noisy desk tower to standardized, maintainable, hot-swappable datacenter servers.*

| # | Component | What It Actually Does for Your Personal AI | Key Real-World Specs to Learn | Planned In-Game Spawn / Source |
| :--- | :--- | :--- | :--- | :--- |
| 3.1 | **4U / 8U Rackmount Server Chassis + Sliding Rail Kit** | Standardized `19-inch` steel enclosure (`1U = 1.75 in`) designed for dense multi-GPU mounting and front-to-back airflow. | `4U` fits 4–8 full-height GPUs; tool-less sliding rails allow live service | QuantInvests HQ Server Build Tier |
| 3.2 | **Dual-Socket Server Board & Hot-Swap Redundant PSUs (`N+1`)** | Doubles CPU cores, memory channels, and PCIe lanes; if one power supply dies, the second keeps your AI online with zero downtime. | `2+1` or `1+1` CRPS Titanium hot-swap power modules | Federal Reserve / M&A Hardware Grant |
| 3.3 | **High-Speed NICs** *(25GbE / 100GbE / 400GbE / InfiniBand)* | Connects multiple AI servers together so distributed inference, training checkpoints, and vector lookups never stall on `1GbE` ethernet. | `RDMA (RoCEv2)` / `InfiniBand`, `SFP28` / `QSFP28` / `QSFP-DD` cages | NYSE Co-Lo Tech Crate / M&A Deal |
| 3.4 | **Optical Fiber Transceivers & LC/MPO Patch Cables** | Uses laser light over glass fiber for ultra-low latency, zero EMI interference, and massive bandwidth between racks. | Single-mode (`OS2`, yellow) for long distance vs Multi-mode (`OM4`, aqua) inside datacenters | Optical Fiber Pickups (Café Bellini, Bridge, Fed Vault) |
| 3.5 | **Top-of-Rack (ToR) Managed Switch & Patch Panel** | Non-blocking L2/L3 switching fabric linking every server node, storage NAS, and management port cleanly. | Cut-through low-latency switching, VLAN isolation (Management vs Compute vs WAN) | QuantInvests HQ Co-Lo Switch Tier |
| 3.6 | **42U Server Rack Cabinet & Metered Vertical PDUs** | Houses servers, switches, UPS batteries, and cable management arms while tracking live kilowatt (`kW`) draw per outlet. | Perforated front/rear doors (`80%+` open area), `A+B` dual-feed PDUs | QuantInvests HQ Server Rack Cluster |
| 3.7 | **Shared NVMe Storage Server / NAS & Vector Database Array** | Centralized redundant storage (`ZFS` / `RAID-Z2`) for datasets, RAG embeddings, model weights, and automated backups. | Enterprise NVMe pool + 100GbE NFS/SMB mount + immutable snapshots | Federal Reserve Vault / HQ Tier 3 |

---

## Tier 4 — Private Personal AI Datacenter (24/7 Autonomous Operations)
*Everything outside the server rack that keeps a private AI empire alive through blackouts, heatwaves, and cyber threats.*

| # | Component | What It Actually Does for Your Personal AI | Key Real-World Specs to Learn | Planned In-Game Gameplay Loop |
| :--- | :--- | :--- | :--- | :--- |
| 4.1 | **Dedicated 240V / 3-Phase Electrical Sub-Panel & Breakers** | Delivers high-amperage clean power (`208V/240V` cuts current in half vs `120V` and raises PSU efficiency!). | Circuit load rule (`80%` continuous max), surge protection, industrial fuses | B1 Substation Fuse Breaker + HQ Power Bus |
| 4.2 | **Online Double-Conversion UPS & Automatic Transfer Switch (ATS)** | Provides zero-millisecond battery failover during grid flickers/blackouts so active AI training & databases never corrupt. | Pure sine-wave `kVA / kW` rating, runtime curve, `NUT` graceful auto-shutdown | Protects HQ during VIX 44 Flash Crash / Blackout |
| 4.3 | **Cooling, Hot/Cold-Aisle Containment & Liquid CDU Chiller** | Rejects kilowatts of server heat outdoors (`1 kW` of IT power = `~3,412 BTU/hr` of heat!) while monitoring temp, humidity & leaks. | PUE (`Power Usage Effectiveness`), Direct-to-Chip Liquid Cooling (DLC), leak rope sensors | HQ Liquid-Cooled Rack + Sewer/Waterfront Cooling |
| 4.4 | **Dual-ISP Fiber Demarc, Hardware Firewall & Zero-Trust Overlay** | Keeps your personal AI private (no third-party cloud leaks!) while letting you reach your AI securely from phone/laptop anywhere. | WireGuard / Tailscale / P2P QUIC relays, hardware firewall rules, local DNS | HQ Co-Lo Fiber + Pipeline Security Shield |
| 4.5 | **Personal AI Software & Orchestration Stack** | Brings the hardware to life: Linux OS → GPU Drivers (`CUDA`/`ROCm`) → Local Inference Server (`vLLM` / `llama.cpp`) → Vector DB → Autonomous Agent Framework. | Quantization (`FP16` / `FP8` / `INT4` Q4_K_M), KV-Cache sizing, tool calling & guardrails | QuantInvests Autonomous AI Model Core (Final Tier!) |

---

## How These Items Map Into Future Wall Street 3D Crafting & Missions
In upcoming steps (tracked in [TODO.md](../TODO.md)), we can evolve the HQ crafting loop from the current 4 base parts (`Scrap`, `Tech`, `GPU`, `Fiber`, `Fuse`) into a **hands-on Personal AI Workbench** inside QuantInvests HQ:
1. **Stage A (Motherboard Bench):** Combine `PCB Board` + `VRM Module` + `Server CPU` + `ECC DDR5 RAM` + `NVMe SSD` → **Craft: Bare-Metal AI Motherboard**
2. **Stage B (Compute Node):** Combine `AI Motherboard` + `Tensor GPU(s)` + `Titanium PSU` + `Liquid Cooling Loop` → **Craft: Personal AI Node**
3. **Stage C (4U Server Rack):** Combine `Personal AI Node` + `4U Chassis` + `100GbE NIC` + `Optical Fiber` + `ToR Switch` → **Craft: Rackmount AI Server Cluster**
4. **Stage D (Private Datacenter):** Combine `AI Server Cluster` + `Online UPS Battery` + `Liquid Chiller (CDU)` + `Local Inference Stack` → **Activate: Sovereign Personal AI Datacenter!**
