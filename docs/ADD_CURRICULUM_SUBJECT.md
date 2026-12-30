# Learn ANY Topic — How to Add Your Own Curriculum Subject

> **Want to learn (or teach) Python, Real Estate, US History, Biology, Medicine, Spanish, Law, Options Trading, or Certification Prep?**  
> Wall Street 3D has a **plug-and-play Curriculum Engine (`js/curriculum.js`)** so anyone can turn Lower Manhattan into an interactive 3D study world for **any subject they want** — in under 2 minutes, with **zero coding required** (or via a clean Pull Request!).

---

## Method 1 — Zero Code (Build or Import Right Inside the Game!)

You don't even need a code editor to add a new subject:

1. Open the game (`index.html`) and press **`T`** (or click **`Roadmap [T]`** / the top-left gold rank bar).
2. At the top of the Roadmap window, use the **`ACTIVE SUBJECT`** dropdown to try all **5 built-in tracks** right away:
   - `📈 Wall Street & Quantitative Finance` *(10 Lessons)*
   - `💻 Coding, WebGL & AI Engineering` *(5 Lessons — built-in mod example)*
   - `🖥️ Personal AI: Motherboards, Servers & Datacenters` *(10 Lessons)*
   - `🐧 Linux Systems & Quant DevOps` *(8 Lessons — paired with the HQ 3F Bash & `cargo` Engineering Floor)*
   - `📐 Constance Brown: Fibonacci Analysis (Ch. 1–6)` *(10 Lessons — deterministic Fibonacci confluence, Rules A–D, M50 regimes, non-even stops, 3:1 R:R tranches, Mirror Boxes & 9-Angle Gann Fans)*
3. Click **`+ Add / Import Subject`** (green button):
   - **Quick Form Tab (Easiest):**
     1. Type your **Subject Name** (e.g. `Spanish Basics`, `Real Estate 101`, `Anatomy Prep`), choose an **Icon**, and write a short **Tagline**.
     2. Add one or more lessons: pick a **Landmark** (like *Café Bellini* or *NYSE 1F Floor*), choose a **3D Gate** (*Instant Quiz* needs zero walking, or pick a fun exploration goal like *Visit Café Bellini*), enter your **Quiz Question**, **Options A / B / C**, the **Correct Answer**, and a short **Explanation**.
     3. Click **`+ Add Lesson`** for each lesson, then click **`✓ Save & Play Subject`**.
   - **Paste JSON Tab (Fastest for Full 10-Lesson Packs):**
     1. Click **`Load Starter Template`** to see an example 2-lesson JSON pack.
     2. Edit or paste your own JSON Curriculum Pack and click **`✓ Import & Play JSON Subject`**.
4. **Auto-Saved & Shareable:**
   - Custom subjects and per-subject progress save automatically in your browser (`localStorage`). Switching between subjects **never** erases your progress in other subjects!
   - Click **`Export JSON`** anytime to copy your subject pack to your clipboard so you can share it with friends, students, or open a GitHub Pull Request!

---

## Method 2 — Add a Permanent Subject Pack to the Open-Source Repo (GitHub PR)

Want your subject to ship for everyone who forks or plays this game?

### Option A: Add Directly Inside `js/curriculum.js`
Open **`js/curriculum.js`**, scroll to the bottom (above `CurriculumRegistry.loadCustomSubjects();`), and paste:

```javascript
registerCurriculumSubject({
  id: 'my_topic_id',                        // Unique lowercase ID (letters, numbers, underscores)
  name: 'Real Estate & NYC Architecture',   // Display name in Subject Switcher
  icon: '🏙️',                               // Emoji shown in HUD & Roadmap
  tagline: 'Learn cap rates, zoning & historic Manhattan architecture',
  author: 'Your GitHub Handle',
  // Optional: omit `ranks` and the engine auto-creates 4 clean mastery ranks for you!
  ranks: [
    { id: 1, short: '1. Apprentice', title: 'Rank 1: Street Apprentice', minDone: 0, era: 'Basics' },
    { id: 2, short: '2. Broker',     title: 'Rank 2: Midtown Broker',    minDone: 1, era: 'Core' },
    { id: 3, short: '3. Mogul',      title: 'Rank 3: Skyline Mogul',     minDone: 2, era: 'Mastery' }
  ],
  tasks: [
    {
      lesson: 'Lesson 1: What Is a Cap Rate?',
      spot: 'cafe',                         // Landmark jumped to when clicking "Jump to Zone"
      monument: 'Café Bellini (SW Broad & Wall)',
      worldGoal: 'Walk into Café Bellini or take the Lesson Check immediately',
      worldTrigger: 'always_ready',         // See full trigger table below!
      rewardScrap: 75,
      rewardCash: 3000,
      badge: 'Cap Rate Pro',
      quiz: {
        q: 'How is a property\'s Capitalization Rate (Cap Rate) calculated?',
        opts: [
          'Net Operating Income (NOI) divided by Property Market Value',
          'Total Square Footage multiplied by number of floors',
          'Monthly rent divided by the subway fare'
        ],
        ans: 0,                             // 0 = A, 1 = B, 2 = C
        why: 'Cap Rate = NOI / Property Value, giving investors a quick unlevered yield benchmark.'
      }
    }
  ]
});
```

### Option B: Drop In a Separate Subject File (Cleanest for Large Packs!)
1. Create a new file such as `js/subjects/my-subject.js` containing your `registerCurriculumSubject({ ... });` call.
2. Add one `<script>` line in `index.html` right **after** `js/curriculum.js` and **before** `js/story.js`:
   ```html
   <script src="js/curriculum.js"></script>
   <script src="js/subjects/my-subject.js"></script>
   <script src="js/story.js"></script>
   ```
3. Verify syntax (`node -c js/curriculum.js` and your file), refresh the browser, and open a Pull Request!

---

## Reference Tables (All Built-In Triggers & 3D Landmarks)

### A. Built-In `worldTrigger` Keywords (Zero JavaScript Required!)

| `worldTrigger` Value | When the 3D Objective Automatically Completes |
| :--- | :--- |
| `'always_ready'` | **Instant Quiz Mode** — ready immediately with no walking prerequisite (best for pure study decks!) |
| `'visit_cafe'` | Player visits Café Bellini, orders espresso from Marco, or talks to Don Sal |
| `'don_deal'` | Player completes Don Salvatore Bellini's back-room handshake |
| `'visit_hq'` | Player enters QuantInvests.com HQ or builds any HQ upgrade |
| `'visit_bull'` | Player visits or loots Charging Bull Plaza |
| `'visit_harbor'` | Player visits or loots Battery Park Harbor |
| `'any_loot'` | Player collects any Scrap, Fuse, Keycard, GPU, Fiber, or Tech Trash |
| `'recycled'` | Player uses a Recycler (Trinity Safe Zone or B1 Subway) |
| `'walked_tunnel'` | Player walks through an underground B1 Subway Tunnel |
| `'power_on'` | Player inserts an Electric Fuse into the B1 Subway Breaker Box |
| `'ring_bell'` | Player rings the NYSE 2F Opening Bell (`[E]`) |
| `'green_open'` | Player unlocks the NYSE 2F Green Keycard Office |
| `'blue_open'` | Player unlocks the NYSE 1F Blue Keycard Gold Vault |
| `'roof_crate'` | Player hacks & claims the 16F Roof Chinook Crate |
| `'fed_vault'` | Player cracks the Federal Reserve Red Bullion Vault |

*(Developers can also pass a custom `checkWorld: (events, monumentSystem) => true/false` function in JS packs!)*

### B. Valid `spot` Landmark IDs (for "Jump to Zone")
`'apartment'` • `'qiHQ'` • `'qiHQ2F'` • `'qiHQ3F'` • `'qiHQ4F'` • `'hwLab'` • `'pipelineWall'` • `'cafe'` • `'police'` • `'firehouse'` • `'street'` • `'trading'` • `'lobby'` • `'mezzanine'` • `'vault'` • `'roof'` • `'subwayStreet'` • `'subway'` • `'tunnelWest'` • `'tunnelNorth'` • `'sewerHub'` • `'sewerHarbor'` • `'harbor'` • `'heliport'` • `'fedVault'` • `'fultonInt'` • `'fedHall'` • `'substation'` • `'bridge'` • `'dumbo'` • `'dumboLoft'` • `'dumboHeli'`

---

## Bonus: Generate Any 10-Lesson Subject Pack in 30 Seconds with AI
Want to study a brand-new topic right now? Paste this prompt into any AI assistant, copy the JSON it outputs, and paste it straight into **`Roadmap [T] → + Add / Import Subject → Paste JSON`**:

> Create a valid JSON Curriculum Pack for Wall Street 3D to teach me **[YOUR TOPIC HERE]** in 8 short lessons. Use this exact JSON schema:
> `{"id":"topic_slug","name":"Topic Name","icon":"📚","tagline":"1-line summary","author":"Community","tasks":[{"lesson":"Lesson 1: ...","spot":"cafe","monument":"Café Bellini","worldGoal":"Explore landmark or take quiz","worldTrigger":"always_ready","rewardScrap":75,"rewardCash":3000,"badge":"Badge Name","quiz":{"q":"Question?","opts":["Choice A","Choice B","Choice C"],"ans":0,"why":"1-sentence explanation"}}]}`
> Rotate `spot` across `cafe`, `street`, `trading`, `qiHQ`, `subway`, `fedHall`, `bridge`, and `bull`. Return JSON only.
