// ============================================================================
// PLUG-AND-PLAY CURRICULUM SUBJECTS REGISTRY (js/curriculum.js)
// Want to learn or teach ANY topic inside Wall Street 3D (Finance, Coding,
// Real Estate, History, Biology, Languages, Exam Prep)?
//
// Add a subject in 2 ways:
//   1. IN-GAME (Zero Code): Press [T] -> click "+ Add Subject" to build or
//      import a JSON Curriculum Pack directly in the browser!
//   2. IN CODE (Open-Source PR): Call registerCurriculumSubject({ ... })
//      below or in a new script file loaded right after js/curriculum.js.
//
// Full step-by-step guide: docs/ADD_CURRICULUM_SUBJECT.md
// ============================================================================

// Built-in 3D World Triggers (use any string below as `worldTrigger` in a task
// so you never have to write custom JS unless you want to!)
const WORLD_TRIGGERS = {
  always_ready:  () => true,
  any_loot:      (ev, ms) => (typeof player !== 'undefined' && player.scrap > 0) || ms.inv.fuses > 0 || ms.inv.green || ms.inv.gpu > 0 || ms.inv.fiber > 0 || ms.inv.tech > 0,
  visit_bull:    (ev, ms) => !!(ev.bullLoot || ev.visitedBull || ms.inv.fuses > 0 || ms.inv.green),
  visit_harbor:  (ev)     => !!(ev.harborLoot || ev.visitedHarbor),
  visit_cafe:    (ev)     => !!(ev.visitedCafe || (typeof StoryDialogue !== 'undefined' && (StoryDialogue.espressosDrunk > 0 || StoryDialogue.donDealDone))),
  don_deal:      ()       => !!(typeof StoryDialogue !== 'undefined' && StoryDialogue.donDealDone),
  visit_hq:      (ev)     => !!(ev.visitedHQ || (typeof QuantHQSystem !== 'undefined' && Object.values(QuantHQSystem.built).some(Boolean))),
  recycled:      (ev)     => !!ev.recycled,
  walked_tunnel: (ev)     => !!ev.walkedTunnel,
  power_on:      (ev, ms) => !!(ms.powerTimer > 0 || ms.greenOpen || ms.blueOpen),
  ring_bell:     (ev, ms) => !!(ev.bell || ms.bellCount > 0),
  green_open:    (ev, ms) => !!ms.greenOpen,
  blue_open:     (ev, ms) => !!ms.blueOpen,
  roof_crate:    (ev, ms) => ms.hackState === 'looted',
  fed_vault:     (ev, ms) => !!ms.fedCracked
};

const CUSTOM_CURRICULA_KEY = 'wallst3d_custom_curricula_v1';

const CurriculumRegistry = {
  subjects: [],
  activeId: 'wall_street_finance',

  normalize(raw, isCustom = false) {
    if (!raw || !raw.id || !raw.name || !Array.isArray(raw.tasks) || !raw.tasks.length) {
      throw new Error('Subject must include id, name, and a non-empty tasks array.');
    }
    const id = String(raw.id).trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '_');
    const tasks = raw.tasks.map((t, idx) => ({
      id: t.id ? String(t.id) : `${id}_t${idx + 1}`,
      stage: t.stage || (idx + 1),
      lesson: String(t.lesson || `Lesson ${idx + 1}`),
      spot: String(t.spot || 'cafe'),
      monument: String(t.monument || 'Lower Manhattan'),
      worldGoal: String(t.worldGoal || 'Explore the target landmark or take the Lesson Check right away'),
      worldTrigger: t.worldTrigger || (typeof t.checkWorld === 'function' ? null : 'always_ready'),
      checkWorld: typeof t.checkWorld === 'function' ? t.checkWorld : null,
      rewardScrap: Number.isFinite(Number(t.rewardScrap)) ? Number(t.rewardScrap) : 75,
      rewardCash: Number.isFinite(Number(t.rewardCash)) ? Number(t.rewardCash) : 2500,
      badge: String(t.badge || `Stage ${idx + 1} Mastery`),
      quiz: {
        q: String((t.quiz && t.quiz.q) || 'Ready to check your understanding?'),
        opts: Array.isArray(t.quiz && t.quiz.opts) && t.quiz.opts.length >= 2
          ? t.quiz.opts.map(String)
          : ['Option A (Correct)', 'Option B', 'Option C'],
        ans: Math.max(0, Math.min(((t.quiz && t.quiz.opts) ? t.quiz.opts.length - 1 : 2), Number((t.quiz && t.quiz.ans) || 0))),
        why: String((t.quiz && t.quiz.why) || 'Great work mastering this concept!')
      }
    }));

    // Auto-generate clean 4-tier mastery ranks if the creator didn't specify custom ranks
    const n = tasks.length;
    const ranks = (Array.isArray(raw.ranks) && raw.ranks.length >= 2) ? raw.ranks : [
      { id: 1, short: '1. Novice',     title: `Rank 1: ${raw.name} Apprentice`,  minDone: 0,                  era: 'Foundation' },
      { id: 2, short: '2. Analyst',    title: `Rank 2: ${raw.name} Practitioner`, minDone: Math.max(1, Math.ceil(n * 0.34)), era: 'Core Skills' },
      { id: 3, short: '3. Specialist', title: `Rank 3: ${raw.name} Specialist`,   minDone: Math.max(2, Math.ceil(n * 0.67)), era: 'Advanced' },
      { id: 4, short: '4. Master',     title: `Rank 4: ${raw.name} Master`,       minDone: n,                  era: 'Mastery' }
    ];

    return {
      id,
      name: String(raw.name),
      icon: String(raw.icon || '📚'),
      tagline: String(raw.tagline || `Master ${raw.name} through interactive 3D exploration & quizzes`),
      author: String(raw.author || 'Community Contributor'),
      isCustom: !!isCustom,
      ranks,
      tasks
    };
  },

  register(raw, isCustom = false) {
    const sub = this.normalize(raw, isCustom);
    const existing = this.subjects.findIndex(s => s.id === sub.id);
    if (existing >= 0) this.subjects[existing] = sub;
    else this.subjects.push(sub);
    return sub;
  },

  getActive() {
    return this.subjects.find(s => s.id === this.activeId) || this.subjects[0];
  },

  setActive(id) {
    const found = this.subjects.find(s => s.id === id);
    if (!found) return null;
    this.activeId = found.id;
    try { localStorage.setItem('wallst3d_active_subject_v1', found.id); } catch (_) {}
    return found;
  },

  checkTaskWorld(task, ev, ms) {
    if (typeof task.checkWorld === 'function') return !!task.checkWorld(ev, ms);
    const fn = WORLD_TRIGGERS[task.worldTrigger || 'always_ready'] || WORLD_TRIGGERS.always_ready;
    return !!fn(ev, ms);
  },

  loadCustomSubjects() {
    try {
      const savedActive = localStorage.getItem('wallst3d_active_subject_v1');
      const raw = localStorage.getItem(CUSTOM_CURRICULA_KEY);
      if (raw) {
        const list = JSON.parse(raw);
        if (Array.isArray(list)) list.forEach(item => { try { this.register(item, true); } catch (_) {} });
      }
      if (savedActive && this.subjects.some(s => s.id === savedActive)) {
        this.activeId = savedActive;
      }
    } catch (_) {}
  },

  saveCustomSubject(raw) {
    const sub = this.register(raw, true);
    const customs = this.subjects.filter(s => s.isCustom).map(s => this.toSerializable(s));
    try { localStorage.setItem(CUSTOM_CURRICULA_KEY, JSON.stringify(customs)); } catch (_) {}
    return sub;
  },

  deleteCustomSubject(id) {
    const idx = this.subjects.findIndex(s => s.id === id && s.isCustom);
    if (idx < 0) return false;
    this.subjects.splice(idx, 1);
    const customs = this.subjects.filter(s => s.isCustom).map(s => this.toSerializable(s));
    try { localStorage.setItem(CUSTOM_CURRICULA_KEY, JSON.stringify(customs)); } catch (_) {}
    if (this.activeId === id) this.setActive(this.subjects[0].id);
    return true;
  },

  toSerializable(sub) {
    return {
      id: sub.id,
      name: sub.name,
      icon: sub.icon,
      tagline: sub.tagline,
      author: sub.author,
      ranks: sub.ranks,
      tasks: sub.tasks.map(t => ({
        id: t.id,
        stage: t.stage,
        lesson: t.lesson,
        spot: t.spot,
        monument: t.monument,
        worldGoal: t.worldGoal,
        worldTrigger: t.worldTrigger || 'always_ready',
        rewardScrap: t.rewardScrap,
        rewardCash: t.rewardCash,
        badge: t.badge,
        quiz: t.quiz
      }))
    };
  },

  getStarterTemplateJSON() {
    return JSON.stringify({
      id: 'my_custom_topic',
      name: 'Real Estate & NYC Architecture 101',
      icon: '🏙️',
      tagline: 'Learn cap rates, zoning & historic Manhattan landmarks while walking Wall Street',
      author: 'Your Name',
      tasks: [
        {
          lesson: 'Lesson 1: What Is a Cap Rate?',
          spot: 'cafe',
          monument: 'Café Bellini (SW Broad & Wall)',
          worldGoal: 'Walk into Café Bellini or take the Lesson Check immediately',
          worldTrigger: 'always_ready',
          rewardScrap: 75,
          rewardCash: 3000,
          badge: 'Cap Rate Pro',
          quiz: {
            q: 'How is a property\'s Capitalization Rate (Cap Rate) calculated?',
            opts: [
              'Net Operating Income (NOI) divided by Property Market Value',
              'Total Square Footage multiplied by the number of floors',
              'Monthly rent divided by the local subway fare'
            ],
            ans: 0,
            why: 'Cap Rate = NOI / Current Property Value, giving investors a quick unlevered yield benchmark.'
          }
        },
        {
          lesson: 'Lesson 2: Zoning Setbacks & Skyscrapers',
          spot: 'street',
          monument: 'Broad & Wall Exterior',
          worldGoal: 'Inspect the stepped Beaux-Arts setback on 11 Wall Street',
          worldTrigger: 'always_ready',
          rewardScrap: 100,
          rewardCash: 5000,
          badge: 'NYC Zoning Architect',
          quiz: {
            q: 'Why did NYC\'s 1916 Zoning Resolution create iconic stepped "wedding-cake" skyscraper setbacks?',
            opts: [
              'To allow natural sunlight and air to reach narrow Manhattan streets below',
              'Because elevators could not travel higher than 10 floors in 1916',
              'To save paint on upper building facades'
            ],
            ans: 0,
            why: 'The 1916 Zoning Resolution required buildings to step back above street-width height limits to preserve sunlight.'
          }
        }
      ]
    }, null, 2);
  }
};

// Public global helper for open-source contributors & drop-in subject files!
function registerCurriculumSubject(subjectObj) {
  return CurriculumRegistry.register(subjectObj, false);
}

// =========================================================================
// BUILT-IN SUBJECT 1 (DEFAULT): WALL STREET & QUANTITATIVE FINANCE (10 LESSONS)
// =========================================================================
registerCurriculumSubject({
  id: 'wall_street_finance',
  name: 'Wall Street & Quantitative Finance',
  icon: '📈',
  tagline: 'Complete 3D Monument Objectives + Market Lesson Checks (Lessons 1–10) to evolve from Intern → Quant Partner',
  author: 'Core Curriculum',
  ranks: [
    { id: 1, short: '1. Intern',        title: 'Rank 1: Street Intern (Scrap & Coffee Runner)', minDone: 0,  era: 'Modern Street' },
    { id: 2, short: '2. Clerk',         title: 'Rank 2: Junior Exchange Clerk',                 minDone: 2,  era: 'Trading Desk' },
    { id: 3, short: '3. 1800s Pier',    title: 'Rank 3: 1800s Pier & Fish-Market Founder',      minDone: 4,  era: '1800s Harbor' },
    { id: 4, short: '4. 1867 Baron',    title: 'Rank 4: 1867 Ticker-Tape & Railroad Baron',     minDone: 6,  era: '1867 Telegraph' },
    { id: 5, short: '5. Specialist',    title: 'Rank 5: Open-Outcry Floor Specialist',          minDone: 8,  era: '1929 Outcry' },
    { id: 6, short: '6. Quant Partner', title: 'Rank 6: Wall Street Quant Managing Partner',    minDone: 10, era: '2026 Quant ($1B)' }
  ],
  tasks: [
    {
      id: 't1', stage: 1, lesson: 'Lesson 1: What is a Sector?',
      spot: 'bull', monument: 'Charging Bull Plaza (D6)',
      worldGoal: 'Collect the starter Fuse or Green Card at Charging Bull Plaza',
      worldTrigger: 'visit_bull',
      rewardScrap: 50, rewardCash: 1500, badge: 'Sector Lens',
      quiz: {
        q: 'Why do institutional desks group stocks into sectors (Tech, Energy, Financials)?',
        opts: [
          'To isolate shared macro drivers and manage correlated risk exposure',
          'Because exchanges only allow trading one sector per weekday',
          'To guarantee every stock in a sector has the exact same P/E ratio'
        ],
        ans: 0,
        why: 'Sector grouping reveals shared economic/rate drivers so portfolios avoid hidden concentration risk.'
      }
    },
    {
      id: 't2', stage: 2, lesson: 'Lesson 2: What is an Index Stock?',
      spot: 'battery', monument: 'Battery Park Harbor (D7)',
      worldGoal: 'Visit Battery Park Harbor Pier & loot a harbor supply crate or fuse',
      worldTrigger: 'visit_harbor',
      rewardScrap: 75, rewardCash: 2500, badge: 'Index Analyst',
      quiz: {
        q: 'In a market-cap weighted index like the S&P 500 (SPY), which companies move the index most?',
        opts: [
          'Companies with the highest nominal share price regardless of shares outstanding',
          'Companies with the largest total market capitalization (Price × Shares)',
          'Every constituent moves the index equally by 0.20%'
        ],
        ans: 1,
        why: 'Cap-weighted indices weight each stock by Market Cap, whereas price-weighted (Dow) uses share price.'
      }
    },
    {
      id: 't3', stage: 3, lesson: 'Lesson 3: Long vs. Short',
      spot: 'tunnelWest', monument: 'Trinity Church Safe Zone (C5)',
      worldGoal: 'Use a Recycler (Trinity Safe Zone or B1 Subway) to convert Tech Trash into Scrap',
      worldTrigger: 'recycled',
      rewardScrap: 75, rewardCash: 3000, badge: 'Short-Selling License',
      quiz: {
        q: 'When you SHORT a stock, why are short-sale cash proceeds encumbered (not free to withdraw)?',
        opts: [
          'Because you owe borrowed shares back and must cover unlimited upside liability',
          'Because exchanges hold short proceeds for 30 calendar days by law',
          'Short sales never generate cash proceeds until you close the trade'
        ],
        ans: 0,
        why: 'Short proceeds act as collateral against the open share-borrowing liability.'
      }
    },
    {
      id: 't4', stage: 4, lesson: 'Lesson 10: Wall St History (1792 → Quant)',
      spot: 'tunnelWest', monument: 'B1 West Subway Tunnel (NYSE ↔ Trinity)',
      worldGoal: 'Traverse the physical B1 Underground Subway Tunnel between NYSE and Trinity',
      worldTrigger: 'walked_tunnel',
      rewardScrap: 100, rewardCash: 4000, badge: 'Wall St Historian',
      quiz: {
        q: 'How did Wall Street bid-ask spreads evolve from the 1792 Buttonwood coffeehouse era to 2026 quant venues?',
        opts: [
          'Widened from 1 bps to 125 bps as more stocks listed',
          'Compressed from ~125 bps manual trust spreads down to sub-1 bps electronic liquidity',
          'Stayed fixed at 12.5 cents (1/8th dollar) across all centuries'
        ],
        ans: 1,
        why: 'Telegraph, May Day deregulation, decimalization (penny ticks), and electronic market making compressed spreads >100x.'
      }
    },
    {
      id: 't5', stage: 5, lesson: 'Lesson 9: Execution, CCC & Accounting',
      spot: 'subway', monument: 'NYSE B1 Subway Breaker Room',
      worldGoal: 'Insert an Electric Fuse into the B1 Subway Breaker Box to power the NYSE Grid (120s)',
      worldTrigger: 'power_on',
      rewardScrap: 100, rewardCash: 5000, badge: 'Execution Desk License',
      quiz: {
        q: 'What does a NEGATIVE Cash Conversion Cycle (CCC = DIO + DSO - DPO < 0) signify?',
        opts: [
          'The company is losing cash on every sale and faces imminent default',
          'Customers pay the company before it has to pay its suppliers—creating free working-capital float',
          'Inventory is sitting unsold in warehouses longer than industry peers'
        ],
        ans: 1,
        why: 'Negative CCC means cash arrives from customers faster than supplier payables come due.'
      }
    },
    {
      id: 't6', stage: 6, lesson: 'Lesson 4: Trading Floor Ladder',
      spot: 'mezzanine', monument: 'NYSE 1F Trading Floor & 2F Opening Bell',
      worldGoal: 'Walk through the NYSE Trading Floor up to 2F Mezzanine and ring the Opening Bell [E]',
      worldTrigger: 'ring_bell',
      rewardScrap: 150, rewardCash: 7500, badge: 'Desk Risk-Limit Badge',
      quiz: {
        q: 'Why do institutional trading desks enforce hard daily loss limits (cutting risk at 95% of limit)?',
        opts: [
          'To prevent a single rogue or tilt trade from causing a catastrophic firm-wide blowup',
          'Because regulators ban holding any position overnight',
          'To maximize brokerage commissions paid to the exchange'
        ],
        ans: 0,
        why: 'Hard risk limits cap tail drawdowns and prevent unhedged blowups as capital scales.'
      }
    },
    {
      id: 't7', stage: 7, lesson: 'Lesson 8: Financial Ratios (P/E, EBITDA)',
      spot: 'mezzanine', monument: 'NYSE 2F Green Keycard Security Office',
      worldGoal: 'Swipe the powered Green Keycard at the 2F Mezzanine Office to unlock the Blue Keycard',
      worldTrigger: 'green_open',
      rewardScrap: 150, rewardCash: 10000, badge: 'Valuation Analyst',
      quiz: {
        q: 'Why is Enterprise Value / EBITDA often preferred over P/E when comparing firms with different debt loads?',
        opts: [
          'EBITDA ignores revenue completely so all sectors match',
          'EV includes both equity and net debt, making the multiple capital-structure neutral',
          'P/E cannot be computed for companies with positive earnings'
        ],
        ans: 1,
        why: 'EV = Market Cap + Debt - Cash captures the full capital claim on operating cash flow (EBITDA).'
      }
    },
    {
      id: 't8', stage: 8, lesson: 'Lesson 6: Options, Greeks & Beta',
      spot: 'vault', monument: 'NYSE 1F Blue Keycard Gold Vault',
      worldGoal: 'Swipe the powered Blue Keycard at the 1F Gold Vault to open the blast door & claim Red Card',
      worldTrigger: 'blue_open',
      rewardScrap: 200, rewardCash: 15000, badge: 'Derivatives Specialist',
      quiz: {
        q: 'A market maker is Delta-neutral (Δ ≈ 0) but holds positive Gamma (+Γ). What happens on a sharp price move?',
        opts: [
          'Delta shifts favorably in the direction of the move, creating convex gains (offset by Theta decay)',
          'The option immediately expires worthless regardless of direction',
          'Implied volatility drops to zero automatically'
        ],
        ans: 0,
        why: 'Positive Gamma means Delta becomes longer as price rises and shorter as price falls—paid for via daily Theta.'
      }
    },
    {
      id: 't9', stage: 9, lesson: 'Lesson 5: Risk Parity Hedge Fund',
      spot: 'roof', monument: 'NYSE 16F Roof Terrace (Chinook Crate)',
      worldGoal: 'Ride the powered Elevator to 16F & claim the 15s Red-Keycard Hackable Chinook Crate',
      worldTrigger: 'roof_crate',
      rewardScrap: 250, rewardCash: 25000, badge: 'Risk Parity Allocator',
      quiz: {
        q: 'Why does a traditional 60/40 portfolio NOT have balanced risk, and how does Risk Parity fix it?',
        opts: [
          'Equities drive ~90% of 60/40 variance; Risk Parity weights inversely to volatility (1 / vol) so each asset contributes equal risk',
          'Bonds are riskier than stocks; Risk Parity holds 100% equities',
          'Risk Parity buys only the single lowest-volatility stock in the S&P 500'
        ],
        ans: 0,
        why: 'Inverse-volatility risk budgeting equalizes risk contribution across uncorrelated macro buckets.'
      }
    },
    {
      id: 't10', stage: 10, lesson: 'Lesson 7: Launching a Hedge Fund ($0 → $1B)',
      spot: 'fedVault', monument: 'Federal Reserve Red Vault (E3)',
      worldGoal: 'Bring the Red Keycard to the Federal Reserve Vault & crack the reserve (+300 Scrap)',
      worldTrigger: 'fed_vault',
      rewardScrap: 300, rewardCash: 50000, badge: '$1B Quant Partner',
      quiz: {
        q: 'What does a Hedge Fund High-Water Mark (HWM) guarantee to Limited Partners (LPs)?',
        opts: [
          'The fund can never experience a negative monthly return',
          'Performance fees are only charged on NEW net profits above the fund\'s previous peak NAV',
          'Management fees increase whenever the fund has a drawdown'
        ],
        ans: 1,
        why: 'High-Water Marks align GP/LP incentives: after a drawdown, the manager must recover prior peak NAV before earning incentive fees.'
      }
    }
  ]
});

// =========================================================================
// BUILT-IN SUBJECT 2 (EXAMPLE MOD PACK): CODING, WEBGL & AI ENGINEERING
// Shows followers how ANY subject plugs into the 3D Lower Manhattan world!
// =========================================================================
registerCurriculumSubject({
  id: 'coding_ai_cs',
  name: 'Coding, WebGL & AI Engineering',
  icon: '💻',
  tagline: 'Learn real game-dev, JavaScript, WebGL1 shaders & AI architecture by exploring the city you are standing in!',
  author: 'Open-Source Example Pack',
  ranks: [
    { id: 1, short: '1. Scripter',   title: 'Rank 1: Junior JavaScript Scripter',     minDone: 0, era: 'HTML & JS' },
    { id: 2, short: '2. Builder',    title: 'Rank 2: 3D World & Physics Builder',     minDone: 2, era: '3D Engine' },
    { id: 3, short: '3. Shader Dev', title: 'Rank 3: WebGL Shader Graphics Engineer', minDone: 4, era: 'GPU Shaders' },
    { id: 4, short: '4. Architect',  title: 'Rank 4: Full-Stack AI Systems Architect',minDone: 5, era: 'Open Source' }
  ],
  tasks: [
    {
      id: 'cs1', stage: 1, lesson: 'Lesson 1: Game Loops & Delta Time (dt)',
      spot: 'cafe', monument: 'Café Bellini (SW Broad & Wall)',
      worldGoal: 'Visit Café Bellini (or take the Lesson Check immediately to practice!)',
      worldTrigger: 'always_ready',
      rewardScrap: 60, rewardCash: 2500, badge: 'Frame-Rate Pro',
      quiz: {
        q: 'Why do 3D games multiply movement speed by delta time (`dt`, seconds since the last frame)?',
        opts: [
          'So the character moves at the exact same speed on 60Hz, 120Hz, and 144Hz monitors',
          'To make the game run twice as fast on gaming monitors',
          'Because JavaScript cannot add numbers without multiplying by `dt`'
        ],
        ans: 0,
        why: 'Multiplying velocity by `dt` makes movement frame-rate independent across every display refresh rate.'
      }
    },
    {
      id: 'cs2', stage: 2, lesson: 'Lesson 2: 3D Coordinates & AABB Collisions',
      spot: 'trading', monument: 'NYSE 1F Trading Floor',
      worldGoal: 'Explore the 1F Trading Floor & observe how walls block movement smoothly along X and Z',
      worldTrigger: 'always_ready',
      rewardScrap: 80, rewardCash: 4000, badge: 'Collision Solver',
      quiz: {
        q: 'Why does `js/movement.js` test X-axis and Z-axis wall collisions separately?',
        opts: [
          'So your player slides smoothly along diagonal walls instead of getting stuck dead on contact',
          'Because WebGL1 only supports 2D collisions',
          'To let the player walk through locked keycard doors'
        ],
        ans: 0,
        why: 'Resolving X and Z independently lets one axis keep moving when the other touches a wall, creating smooth wall-sliding.'
      }
    },
    {
      id: 'cs3', stage: 3, lesson: 'Lesson 3: WebGL1 Vertex vs. Fragment Shaders',
      spot: 'street', monument: 'Broad & Wall Exterior',
      worldGoal: 'Switch lighting (Overcast / Golden / Blackout) and see how `FS_SRC` lights every pixel',
      worldTrigger: 'always_ready',
      rewardScrap: 100, rewardCash: 6000, badge: 'Shader Crafter',
      quiz: {
        q: 'In WebGL, what is the difference between a Vertex Shader and a Fragment Shader?',
        opts: [
          'The Vertex Shader positions 3D corners (`gl_Position`); the Fragment Shader computes each pixel\'s final color (`gl_FragColor`)',
          'The Vertex Shader plays audio; the Fragment Shader reads keyboard input',
          'They are identical and only run on the CPU'
        ],
        ans: 0,
        why: 'Vertex shaders transform 3D geometry onto the screen; fragment shaders run per pixel for lighting, textures, fog, and glow.'
      }
    },
    {
      id: 'cs4', stage: 4, lesson: 'Lesson 4: Power-of-Two Procedural Textures',
      spot: 'subway', monument: 'B1 Wall St Subway Station',
      worldGoal: 'Inspect the procedural MTA clocks, tiles & signs generated on offscreen HTML5 canvases',
      worldTrigger: 'always_ready',
      rewardScrap: 120, rewardCash: 8000, badge: 'Texture Engineer',
      quiz: {
        q: 'Why must WebGL1 repeating/mipmapped textures use power-of-two dimensions (like `256×256` or `512×128`)?',
        opts: [
          'WebGL1 hardware requires power-of-two sizes for `generateMipmap()` and `REPEAT` wrapping without falling back to black textures',
          'Browsers cannot draw odd-numbered rectangles on HTML5 canvases',
          'Because PNG files only support 256 pixels'
        ],
        ans: 0,
        why: 'WebGL1 mandates power-of-two textures for mipmapping and tiled UV repeat.'
      }
    },
    {
      id: 'cs5', stage: 5, lesson: 'Lesson 5: Modular Open-Source Architecture',
      spot: 'qiHQ', monument: 'QuantInvests.com HQ',
      worldGoal: 'Step inside HQ and press [C] or [P] to inspect how independent UI modules talk to the 3D engine',
      worldTrigger: 'always_ready',
      rewardScrap: 150, rewardCash: 12000, badge: 'Open-Source Architect',
      quiz: {
        q: 'Why is this game split into clean modules (`graphics`, `world`, `movement`, `curriculum`, `story`, `companion`, `main`)?',
        opts: [
          'So contributors can add a new curriculum subject, building, or NPC without breaking unrelated systems',
          'Because browsers only allow 100 lines of JavaScript per file',
          'So the game requires an internet CDN to load'
        ],
        ans: 0,
        why: 'Separation of concerns keeps each file easy to read, debug, fork, and expand in community pull requests.'
      }
    }
  ]
});

CurriculumRegistry.loadCustomSubjects();
