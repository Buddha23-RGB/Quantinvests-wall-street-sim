# Default 3D Models Inventory — Wall Street 3D

Canonical inventory of the **3 Official Reusable Default 3D Models** registered in **`DEFAULT_3D_MODELS`** inside [`js/graphics.js`](../js/graphics.js).  
Whenever adding a new interior, office, storefront, transit station, or architectural scene in **Wall Street 3D**, reuse these 3 blueprint-grade default builders instead of placing raw boxes or primitive placeholders.

---

## Quick Registry Overview (`DEFAULT_3D_MODELS` in `js/graphics.js`)

| # | Registry Key | Model Name | Builder Function | Default Dimensions (`m`) | Active In-World Instances |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **1** | `DEFAULT_3D_MODELS.partnersDesk` | **Executive Double-Pedestal Partner's Desk** | `addExecutivePartnersDesk(group, cx, floorY, cz, opts)` | `2.56 W × 1.24 D × 0.84 H` | 40 Broad St Apt 4B, QuantInvests HQ 1F Founder's Desk, NYSE 2F Executive Office, HQ Interior Designer (`partners_desk`) |
| **2** | `DEFAULT_3D_MODELS.pottedPlant` | **Universal Botanical Potted Plant** | `addPottedPlant(group, cx, floorY, cz, opts)` | `0.90 W × 0.90 D × 1.65 H` *(scalable)* | All 9 Manhattan & HQ locations (Café Bellini, 40 Broad St, Apt 4B, NYSE Lobby, HQ 1F/3F corners & 12 cubicle desks, Fulton Oculus, HQ Interior Designer `planter`) |
| **3** | `DEFAULT_3D_MODELS.subwayCar` | **Blueprint Subway / Metro Rail Car (R142A)** | `addBlueprintSubwayCar(group, cx, railY, cz, opts)` | `13.20 L × 3.00 W × 3.92 H` | B1 Wall St MTA `(4)(5)` Express 3-Car Consist (live animated arrival, sliding doors & departure in `js/main.js`) |

---

## Model 1: Executive Double-Pedestal Partner's Desk (`partnersDesk`)

- **Builder:** `addExecutivePartnersDesk(group, cx, floorY, cz, opts = {})` (`js/graphics.js`)
- **Reference:** Wall Street CAD Isometric Blueprint (Step 100)
- **Architectural Sub-Assemblies (8):**
  1. Grounded dark contact shadow pad (`h = 0.014m`)
  2. Twin symmetrical deep drawer pedestals resting on 3-step architectural plinth bases
  3. Fluted corner pilasters & mitered raised-panel outer flanks
  4. Recessed 2-bay rear guest modesty facade (clean from 360°)
  5. Wide central knee-well pencil drawer with dual handles
  6. Graduated 3-drawer stacks (utility, box & double-height legal file)
  7. Curved brushed-brass bail drop-pulls (`addLimbSegment`)
  8. 3-step overhanging cornice desktop inlaid with **3 recessed gold-tooled leather writing panels**
- **Key Options (`opts`):** `w`, `d`, `h`, `rotY`, `collide`, `woodCol`, `darkCol`, `trimCol`, `panelCol`, `leather`, `brass`
- **Drop-In Example:**
  ```javascript
  addExecutivePartnersDesk(baseWorld, 31.2, 0.50, 64.2, {
    w: 3.12, d: 1.44, h: 0.94, rotY: Math.PI, collide: true
  });
  ```

---

## Model 2: Universal Botanical Potted Plant (`pottedPlant`)

- **Builder:** `addPottedPlant(group, cx, floorY, cz, opts = {})` (`js/graphics.js`)
- **Reference:** Anti-Cartoon Botanical Foliage Standard (Step 107)
- **Botanical Styles (`opts.style`):** `'olive'` (default), `'fiddle'`, `'boxwood'`, `'palm'`, `'succulent'` *(compact desk rosette)*
- **Planter Urns (`opts.pot`):** `'terracotta'`, `'limestone'`, `'obsidian'`, `'aluminum'`, `'designer'`, `'ceramic'`
- **Architectural Sub-Assemblies (5):**
  1. Grounded contact shadow pad
  2. Multi-tier sculpted urn / tapered architectural planter pot (with optional LED accent collar)
  3. Dark river-pebble potting soil bed
  4. Curved gnarled fissured-bark woody trunk & forked branches (`TEX.treeBark`)
  5. Double-sided intersecting alpha-cutout botanical leaf-sprig cards (`TEX.leafBranch`) with sunlit canopy depth gradients — zero ellipsoid blobs
- **Key Options (`opts`):** `scale`, `style`, `pot`, `rotY`, `seed`, `lights` *(warm patio fairy lights)*, `accentCol`, `collide`
- **Drop-In Example:**
  ```javascript
  addPottedPlant(baseWorld, 33.4, 0.50, 44.6, {
    scale: 1.22, pot: 'obsidian', style: 'fiddle', seed: 78
  });
  ```

---

## Model 3: Blueprint Subway / Metro Rail Car (`subwayCar`)

- **Builder:** `addBlueprintSubwayCar(group, cx, railY, cz, opts = {})` (`js/graphics.js`)
- **Reference:** Cutaway Subway / Metro Rail Car CAD Blueprint (Step 118)
- **Blueprint Callout Sub-Assemblies (9):**
  1. **Driver Cabin:** Sloped black fiberglass cab mask, split operator windshields + center end-door window, illuminated operator control desk glow, circular emerald `(4)` bullet, amber LED headsign, twin LED headlights / crimson tail markers, ribbed anti-climber bumper & automatic Scharfenberg coupler
  2. **Passenger Saloon:** Corrugated brushed stainless-steel hull w/ MTA Royal Blue beltline, recessed rubber-gasketed windows showing warm fluorescent cabin ceilings, longitudinal MTA blue benches, overhead grab-rails, **hanging passenger strap loops** & stainless stanchion poles
  3. **Door Actuators & Sliding Pocket Doors:** Twin physically sliding stainless double pocket doors (`doorOpen: 0..1`) with rubber astragals, door vision-lite windows, recessed **overhead pneumatic Door Actuator housings**, and exterior amber door-open lamps
  4. **Air Conditioning Unit:** 3-step arched roof topped with twin louvered rooftop HVAC pods & dual condenser fan grilles
  5. **Pantograph Assembly:** Articulated rooftop single-arm pantograph with carbon collector shoe (supports both `pantographRaised: false` folded tunnel clearance and `pantographRaised: true` surface/elevated catenary contact)
  6. **High-Voltage Roof Equipment:** Roofline arrestor/junction box & ribbed ceramic standoff insulators
  7. **Bogie Wheel Trucks + Wheelset & Suspension:** Twin cast-steel bogie side-frames with primary/secondary **coil suspension springs** and 4 cylindrical steel wheelsets resting cleanly on `railY`
  8. **Traction Motors:** Inline cylindrical traction motor housings mounted inside each bogie truck
  9. **Undercarriage Electrical Bay:** Recessed under-car traction inverter, resistor & battery bay with louvered service hatches (+ pleated rubber accordion gangway & coupler drawbar when `withGangway: true`)
- **Key Options (`opts`):** `doorOpen` (`0..1`), `atPlatform`, `cabEnd` (`-1 | 0 | 1`), `withGangway`, `showPantograph`, `pantographRaised`, `bodyCol`, `stripeCol`
- **Drop-In Example:**
  ```javascript
  addBlueprintSubwayCar(dynG, trainX, -6.94, 10.1, {
    doorOpen: 1.0, atPlatform: true, cabEnd: -1, withGangway: true,
    showPantograph: true, pantographRaised: false
  });
  ```

---

## Programmatic Access

Any module loaded after `js/graphics.js` (or contributor script) can query or instantiate all 3 defaults directly via:

```javascript
Object.values(DEFAULT_3D_MODELS).forEach(m => console.log(m.index, m.id, m.name));
DEFAULT_3D_MODELS.pottedPlant.builder(baseWorld, 10, 0.24, 20, { style: 'olive', pot: 'terracotta' });
```
