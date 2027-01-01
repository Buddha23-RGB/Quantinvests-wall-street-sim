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
    // Step 102: Auto-adapt module-based JSON curriculum packs ({ id, title, description, modules: [{ lessons, quiz }] })!
    if (raw && !Array.isArray(raw.tasks) && Array.isArray(raw.modules) && raw.modules.length) {
      const modSpots = [
        { spot: 'hwLab',   monument: 'QuantInvests HQ — 1F Personal AI Hardware Workbench' },
        { spot: 'qiHQ',    monument: 'QuantInvests HQ — 1F Power & Compute Floor' },
        { spot: 'qiHQ4F',  monument: 'QuantInvests HQ — 4F QIIQ Cold-Aisle Datacenter' },
        { spot: 'subway',  monument: 'B1 Wall St Substation & Optical Fiber Conduit' },
        { spot: 'fedVault',monument: 'ConEd Substation / Federal Reserve Sovereign Grid' }
      ];
      raw = {
        id: raw.id || (raw.title ? String(raw.title).toLowerCase().replace(/[^a-z0-9]+/g, '_') : 'custom_pack'),
        name: raw.name || raw.title || raw.shortTitle || 'Imported Curriculum',
        icon: raw.icon || '⚡',
        tagline: raw.tagline || raw.description || 'Imported modular curriculum pack',
        author: raw.author || 'Community JSON Pack',
        ranks: raw.ranks,
        tasks: raw.modules.map((m, idx) => {
          const sp = modSpots[idx % modSpots.length];
          const lessonNotes = Array.isArray(m.lessons) && m.lessons.length
            ? m.lessons.map(l => `${l.title}: ${l.content}`).join(' • ')
            : (m.summary || 'Study the module breakdown and pass the knowledge check.');
          const mq = m.quiz || {};
          return {
            id: m.id || `mod_${idx + 1}`,
            stage: idx + 1,
            lesson: m.title || `Module ${idx + 1}`,
            spot: m.spot || sp.spot,
            monument: m.monument || sp.monument,
            worldGoal: m.summary || lessonNotes,
            worldTrigger: m.worldTrigger || 'always_ready',
            rewardScrap: Number.isFinite(Number(m.rewardScrap)) ? Number(m.rewardScrap) : (90 + idx * 25),
            rewardCash: Number.isFinite(Number(m.rewardCash)) ? Number(m.rewardCash) : (12000 + idx * 6000),
            badge: m.badge || `Tier ${idx + 1} Certified`,
            quiz: {
              q: mq.q || mq.question || `Check your understanding of ${m.title || 'this module'}:`,
              opts: mq.opts || mq.options || ['Option A', 'Option B', 'Option C'],
              ans: Number.isFinite(Number(mq.ans)) ? Number(mq.ans) : (Number.isFinite(Number(mq.answerIndex)) ? Number(mq.answerIndex) : 0),
              why: mq.why || lessonNotes
            }
          };
        })
      };
    }
    if (!raw || !raw.id || !raw.name || !Array.isArray(raw.tasks) || !raw.tasks.length) {
      throw new Error('Subject must include id, name/title, and a non-empty tasks or modules array.');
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

// =========================================================================
// BUILT-IN SUBJECT 3: PERSONAL AI HARDWARE — MOTHERBOARDS, SERVERS & DATACENTERS (10 LESSONS)
// Full real-world hardware reference & crafting blueprint: docs/PERSONAL_AI_HARDWARE_BLUEPRINT.md
// =========================================================================
registerCurriculumSubject({
  id: 'personal_ai_hardware',
  name: 'Personal AI: Motherboards, Servers & Datacenters',
  icon: '🖥️',
  tagline: 'Learn every real-world component needed to build a Motherboard, Multi-GPU AI Server & Private Personal AI Datacenter (10 Lessons)',
  author: 'Core Hardware Curriculum',
  ranks: [
    { id: 1, short: '1. Tinkerer',     title: 'Rank 1: Bare-Metal Hardware Tinkerer',      minDone: 0,  era: 'PCB & Silicon' },
    { id: 2, short: '2. PC Builder',   title: 'Rank 2: Multi-GPU Workstation Builder',     minDone: 2,  era: 'Local Node' },
    { id: 3, short: '3. SysAdmin',     title: 'Rank 3: Linux & Storage Systems Engineer',  minDone: 4,  era: '4U Rack Server' },
    { id: 4, short: '4. GPU Engineer', title: 'Rank 4: Tensor Cluster & Cooling Engineer', minDone: 6,  era: 'Liquid Cluster' },
    { id: 5, short: '5. Net Architect',title: 'Rank 5: 100GbE Fiber & Power Architect',    minDone: 8,  era: 'Private Co-Lo' },
    { id: 6, short: '6. AI Founder',   title: 'Rank 6: Sovereign Personal AI Founder',     minDone: 10, era: '24/7 AI DC' }
  ],
  tasks: [
    {
      id: 'aihw1', stage: 1, lesson: 'Lesson 1: Motherboard PCB, Chipset & VRM Power Phases',
      spot: 'bull', monument: 'Charging Bull Plaza (Starter Tech)',
      worldGoal: 'Collect starter hardware/scrap or inspect the Motherboard blueprint in docs/PERSONAL_AI_HARDWARE_BLUEPRINT.md',
      worldTrigger: 'always_ready',
      rewardScrap: 60, rewardCash: 2500, badge: 'Motherboard Engineer',
      quiz: {
        q: 'What is the job of the VRM (Voltage Regulator Module — MOSFETs, chokes & capacitors) on an AI motherboard?',
        opts: [
          'It steps 12V PSU power down into ultra-clean ~1.0–1.3V at high current so the CPU stays stable under heavy AI loads',
          'It stores AI model weights permanently when the power is turned off',
          'It connects the monitor cable directly to the internet router'
        ],
        ans: 0,
        why: 'Strong, well-cooled VRM phases deliver clean, ripple-free voltage so high-wattage CPUs never throttle or crash.'
      }
    },
    {
      id: 'aihw2', stage: 2, lesson: 'Lesson 2: Host CPU & PCIe Gen5 Lanes (The Data Highway)',
      spot: 'cafe', monument: 'Café Bellini (Broad St Tech Drop)',
      worldGoal: 'Explore Café Bellini or review why server CPUs (EPYC/Threadripper/Xeon) matter for multi-GPU AI rigs',
      worldTrigger: 'always_ready',
      rewardScrap: 70, rewardCash: 3500, badge: 'PCIe Lane Architect',
      quiz: {
        q: 'Why do multi-GPU AI servers prefer server/workstation CPUs (64–128 PCIe lanes) over consumer desktop CPUs (20–24 lanes)?',
        opts: [
          'More PCIe lanes let 4–8 GPUs, NVMe SSDs, and 100GbE NICs run at full bandwidth simultaneously without bottlenecking',
          'Consumer CPUs cannot run Linux or Python',
          'Server CPUs do not require electricity or cooling'
        ],
        ans: 0,
        why: 'Each GPU wants x8 or x16 PCIe lanes; workstation/server CPUs prevent lane starvation across GPUs, NVMe storage, and networking.'
      }
    },
    {
      id: 'aihw3', stage: 3, lesson: 'Lesson 3: GPU VRAM Capacity & Memory Bandwidth (#1 AI Factor)',
      spot: 'qiHQ', monument: 'QuantInvests.com HQ',
      worldGoal: 'Inspect your HQ compute space or collect an NVDA Tensor GPU pickup in Lower Manhattan',
      worldTrigger: 'always_ready',
      rewardScrap: 85, rewardCash: 5000, badge: 'Tensor GPU Specialist',
      quiz: {
        q: 'When running a local Large Language Model (LLM) on your own GPU, what primarily determines maximum model size and generation speed (tokens/sec)?',
        opts: [
          'VRAM capacity determines how large a model fits in GPU memory; VRAM memory bandwidth determines token generation speed',
          'Only the RGB lighting color and fan size on the graphics card',
          'The refresh rate of your desktop monitor'
        ],
        ans: 0,
        why: 'LLM token generation is memory-bandwidth bound: weights must fit in VRAM, and faster VRAM bandwidth directly yields higher tokens/sec.'
      }
    },
    {
      id: 'aihw4', stage: 4, lesson: 'Lesson 4: ECC DDR5 System RAM & Multi-Channel Memory',
      spot: 'lobby', monument: '11 Wall St Tech Lobby',
      worldGoal: 'Walk into 11 Wall St Lobby and learn why 24/7 AI servers rely on ECC memory',
      worldTrigger: 'always_ready',
      rewardScrap: 90, rewardCash: 6000, badge: 'Memory Integrity Pro',
      quiz: {
        q: 'Why do production AI servers use ECC (Error-Correcting Code) DDR5 RAM instead of standard desktop RAM?',
        opts: [
          'ECC automatically detects and corrects single-bit memory flips, preventing silent data corruption and crashes during 24/7 AI runs',
          'ECC RAM makes Wi-Fi signals travel through concrete walls',
          'Standard RAM cannot store numbers larger than 100'
        ],
        ans: 0,
        why: 'On large 128GB–1TB+ server memory pools running 24/7, ECC catches cosmic-ray/electrical bit flips before they corrupt models or crash the OS.'
      }
    },
    {
      id: 'aihw5', stage: 5, lesson: 'Lesson 5: NVMe Gen5 SSDs, RAID/ZFS & Fast Model Loading',
      spot: 'fultonInt', monument: 'Fulton Transit Hub Concourse',
      worldGoal: 'Visit Fulton Oculus or learn how enterprise NVMe storage feeds 70B+ parameter weights & vector databases',
      worldTrigger: 'always_ready',
      rewardScrap: 100, rewardCash: 7500, badge: 'NVMe Storage Builder',
      quiz: {
        q: 'Why are enterprise NVMe M.2 / U.2 SSDs with Power-Loss Protection (PLP) critical for a Personal AI server?',
        opts: [
          'They load 40–400GB AI checkpoints in seconds (7–14 GB/s) and protect databases from corruption if power cuts out',
          'They replace the GPU so you never need VRAM',
          'They are slower than spinning hard drives to save heat'
        ],
        ans: 0,
        why: 'Fast NVMe arrays eliminate cold-start delays when swapping LLMs, while PLP capacitors safely flush in-flight writes during blackouts.'
      }
    },
    {
      id: 'aihw6', stage: 6, lesson: 'Lesson 6: 80+ Titanium PSUs, 240V Circuits & Electrical Fuses',
      spot: 'subway', monument: 'B1 Subway Power Substation',
      worldGoal: 'Visit the B1 Subway Fuse Breaker Box [E] to see why clean power & circuit sizing make or break an AI rig',
      worldTrigger: 'power_on',
      rewardScrap: 120, rewardCash: 9000, badge: 'Power Systems Engineer',
      quiz: {
        q: 'Why do high-wattage multi-GPU AI racks run on 208V/240V circuits with 80+ Titanium PSUs instead of a single standard 120V bedroom outlet?',
        opts: [
          'A standard 120V/15A circuit safely delivers only ~1,440W continuous, whereas 240V doubles power capacity at lower current and higher PSU efficiency',
          'Because GPUs only work when plugged into subway third rails',
          'Because 120V outlets cannot power cooling fans'
        ],
        ans: 0,
        why: 'Following the 80% continuous electrical load rule, a single 120V/15A breaker trips easily with 2+ GPUs; 240V circuits deliver clean, efficient headroom.'
      }
    },
    {
      id: 'aihw7', stage: 7, lesson: 'Lesson 7: Thermal Engineering — Airflow, Liquid Loops & BTUs',
      spot: 'battery', monument: 'Battery Park Harbor Waterfront',
      worldGoal: 'Visit Battery Park Harbor and master how datacenters remove kilowatts of sustained GPU heat',
      worldTrigger: 'always_ready',
      rewardScrap: 130, rewardCash: 10000, badge: 'Thermal & Liquid Pro',
      quiz: {
        q: 'If your Personal AI server rack draws 2,000 Watts continuously under load, roughly how much heat must your room or liquid cooling loop remove?',
        opts: [
          'Virtually all 2,000 Watts (~6,824 BTU/hr) turns directly into heat that must be exhausted or chilled',
          'Zero heat — electricity turns entirely into text tokens',
          'Only about 10 Watts, equal to one LED bulb'
        ],
        ans: 0,
        why: 'By conservation of energy, ~100% of electrical power consumed by silicon becomes heat (~3.412 BTU/hr per Watt), making airflow/cooling essential.'
      }
    },
    {
      id: 'aihw8', stage: 8, lesson: 'Lesson 8: 4U Rackmount Chassis, BMC/IPMI & Hot-Swap Redundancy',
      spot: 'trading', monument: 'NYSE Server & Trading Complex',
      worldGoal: 'Explore the NYSE complex and learn how 4U rackmount servers stay online 24/7 without a monitor attached',
      worldTrigger: 'always_ready',
      rewardScrap: 145, rewardCash: 12500, badge: '4U Rack SysAdmin',
      quiz: {
        q: 'What does an out-of-band BMC / IPMI management chip on a server motherboard allow you to do?',
        opts: [
          'Power-cycle the server, view BIOS screens, mount ISO installers, and monitor fan/temp sensors remotely even if the OS is frozen',
          'Double the physical size of the server rack automatically',
          'Mine gold bullion from the Federal Reserve vault'
        ],
        ans: 0,
        why: 'BMC/IPMI is a tiny independent computer inside the motherboard that lets you recover and manage headless rack servers from anywhere.'
      }
    },
    {
      id: 'aihw9', stage: 9, lesson: 'Lesson 9: 100GbE SmartNICs, Optical Fiber & Top-of-Rack Switches',
      spot: 'bridge', monument: 'Brooklyn Bridge Optical Relay',
      worldGoal: 'Walk the Brooklyn Bridge (or collect Co-Lo Optical Fiber) to learn how multi-node AI clusters move data at light speed',
      worldTrigger: 'always_ready',
      rewardScrap: 160, rewardCash: 15000, badge: 'Optical Fiber Architect',
      quiz: {
        q: 'Why do multi-node AI clusters connect servers with 100GbE / InfiniBand NICs and optical fiber transceivers (QSFP28) instead of 1GbE copper?',
        opts: [
          'Distributed inference, RDMA memory sharing, and syncing 100GB+ weights would stall 100× slower on 1GbE copper',
          'Optical fiber cables also carry 240V AC power to the GPUs',
          '1GbE cables cannot carry JSON text'
        ],
        ans: 0,
        why: 'High-throughput, low-latency optical switching with RDMA lets multiple servers act like a single unified AI supercomputer.'
      }
    },
    {
      id: 'aihw10', stage: 10, lesson: 'Lesson 10: UPS Battery Backup, Zero-Trust Security & Your Local AI Stack',
      spot: 'fedVault', monument: 'Federal Reserve / Sovereign Vault',
      worldGoal: 'Combine Online UPS backup, private Zero-Trust access & local inference (vLLM / llama.cpp) to complete your Sovereign Personal AI Datacenter!',
      worldTrigger: 'visit_hq',
      rewardScrap: 250, rewardCash: 30000, badge: 'Sovereign AI Founder',
      quiz: {
        q: 'What is the main advantage of running your own Private Personal AI stack (Online UPS + Local LLM Inference + Vector DB + Zero-Trust VPN/P2P)?',
        opts: [
          '100% data privacy, zero per-token API lock-in, full model customization, and resilient 24/7 uptime even during cloud outages',
          'It guarantees you never need to update software ever again',
          'It eliminates the need for a motherboard or power supply'
        ],
        ans: 0,
        why: 'Owning your bare-metal AI stack gives complete sovereignty over your private knowledge, agents, costs, and reliability.'
      }
    }
  ]
});

// =========================================================================
// BUILT-IN SUBJECT 4: LINUX SYSTEMS & QUANT DEVOPS ENGINEERING (3F HQ Lab!)
// =========================================================================
registerCurriculumSubject({
  id: 'linux_syseng',
  name: 'Linux Systems & Quant DevOps',
  icon: '🐧',
  tagline: 'Master the Linux Kernel, Root (/) File System, 20 Bash Commands, Octal Permissions, systemd & Low-Latency Networking!',
  author: 'QuantInvests 3F Engineering Floor',
  ranks: [
    { id: 1, short: '1. Shell Intern',  title: 'Rank 1: Junior Shell Intern',       minDone: 0, era: 'Root & Bash' },
    { id: 2, short: '2. Linux Eng',     title: 'Rank 2: Linux Systems Engineer',    minDone: 2, era: 'File Systems' },
    { id: 3, short: '3. SRE Lead',      title: 'Rank 3: SRE Incident Commander',    minDone: 4, era: 'Log Forensics' },
    { id: 4, short: '4. Kernel Arch',   title: 'Rank 4: Kernel & Network Architect',minDone: 6, era: 'PREEMPT_RT' },
    { id: 5, short: '5. Quant CTO',     title: 'Rank 5: Principal Quant CTO',       minDone: 8, era: '100GbE Cluster' }
  ],
  tasks: [
    {
      id: 'lin1', stage: 1, lesson: 'Lesson 1: Linux Kernel, Shell & Distros',
      spot: 'qiHQ3F', monument: 'QuantInvests HQ — 3F Engineering Floor',
      worldGoal: 'Visit the 3F Engineering Floor inside QuantInvests HQ and open the Linux Kernel Hub [E]',
      worldTrigger: 'visit_hq',
      rewardScrap: 60, rewardCash: 10000, badge: 'Kernel Explorer',
      quiz: {
        q: 'In Linux, what is the role of the Kernel compared to the Shell (Bash) and a Distro (Ubuntu/Debian)?',
        opts: [
          'The Kernel manages CPU/RAM/hardware directly; the Shell translates your text commands to the Kernel; a Distro bundles Kernel + tools + package manager',
          'The Kernel is just a desktop wallpaper theme while Bash is the physical CPU',
          'A Distro replaces the Linux Kernel with Windows Registry keys'
        ],
        ans: 0,
        why: 'Linux is technically the Kernel itself — the Shell (like Bash) is your command interface to it, and Distros package them with apt/systemd/apps.'
      }
    },
    {
      id: 'lin2', stage: 2, lesson: 'Lesson 2: Inverted Root (/) Tree — /etc, /var, /home, /proc',
      spot: 'qiHQ3F', monument: '3F South Linux File System Wallboard',
      worldGoal: 'Inspect the 3F South Root (/) Wallboard and audit /etc/quant.conf in Bash',
      worldTrigger: 'always_ready',
      rewardScrap: 75, rewardCash: 15000, badge: 'Filesystem Navigator',
      quiz: {
        q: 'Where do Linux servers store system configuration files vs. continuously growing server logs?',
        opts: [
          'Configs in /tmp and logs in /bin',
          'System configs in /etc (e.g. /etc/quant.conf) and growing logs in /var/log (e.g. /var/log/trading.log)',
          'Both are stored inside C:\\Program Files\\Linux'
        ],
        ans: 1,
        why: '/etc holds host-specific Editable Text Configs, while /var holds Variable runtime data such as /var/log.'
      }
    },
    {
      id: 'lin3', stage: 3, lesson: 'Lesson 3: Navigation & File Ops (pwd, ls, cd, mkdir, touch, cp, mv, rm)',
      spot: 'qiHQ3F', monument: '3F West Bash Command-Line Dev Pod',
      worldGoal: 'Practice pwd, ls -la, cd .., mkdir, touch & cp at the 3F Bash Workbench [E]',
      worldTrigger: 'always_ready',
      rewardScrap: 85, rewardCash: 20000, badge: 'Shell Craftsman',
      quiz: {
        q: 'What does running `ls -la` inside `/home/quant` show that plain `ls` hides?',
        opts: [
          'It deletes every file starting with a dot',
          'Long details (permissions, owner, byte size) PLUS hidden dotfiles starting with `.` (like `.alpha_key` or `.bashrc`)',
          'Only files larger than 1 Gigabyte'
        ],
        ans: 1,
        why: '`-l` enables long permission/size formatting and `-a` reveals hidden dotfiles beginning with a period.'
      }
    },
    {
      id: 'lin4', stage: 4, lesson: 'Lesson 4: Log Forensics with cat, tail, grep, find & Pipes (|)',
      spot: 'qiHQ3F', monument: '3F Production Cluster Logs',
      worldGoal: 'Filter `/var/log/trading.log` using pipes (`cat /var/log/trading.log | grep ERROR`) on 3F',
      worldTrigger: 'always_ready',
      rewardScrap: 100, rewardCash: 25000, badge: 'Log Forensics Analyst',
      quiz: {
        q: 'What does the pipe operator (`|`) do in `cat /var/log/trading.log | grep ERROR | wc -l`?',
        opts: [
          'Runs all three commands in random order with no data shared',
          'Streams the standard output (stdout) of each command directly into the standard input (stdin) of the next command',
          'Reboots the Linux server immediately'
        ],
        ans: 1,
        why: 'Unix pipes let you compose simple utilities into instant real-time data pipelines without temporary files.'
      }
    },
    {
      id: 'lin5', stage: 5, lesson: 'Lesson 5: Permissions & Octal Security (chmod +x, 755, 600 & sudo)',
      spot: 'qiHQ3F', monument: '3F Security & Permissions Bay',
      worldGoal: 'Practice `chmod +x deploy.sh` and `chmod 600 /home/quant/.alpha_key` on 3F',
      worldTrigger: 'always_ready',
      rewardScrap: 115, rewardCash: 30000, badge: 'Unix Security Officer',
      quiz: {
        q: 'Why must private SSH keys and trading API secrets use `chmod 600` (`-rw-------`) instead of `chmod 777`?',
        opts: [
          '600 = Owner Read(4)+Write(2), Group(0), Others(0) — preventing any other user or compromised service from reading your private key',
          '600 makes the file executable by everyone on the internet',
          '777 compresses the key to save disk space'
        ],
        ans: 0,
        why: 'Least-privilege octal `600` restricts sensitive credentials strictly to the owning account; OpenSSH even refuses overly open keys.'
      }
    },
    {
      id: 'lin6', stage: 6, lesson: 'Lesson 6: Process Control & Incident Response (ps aux, top & kill)',
      spot: 'qiHQ3F', monument: '3F East Production Server Blades',
      worldGoal: 'Locate runaway PID 4092 via `ps aux` and terminate it with `kill 4092` on 3F',
      worldTrigger: 'always_ready',
      rewardScrap: 130, rewardCash: 40000, badge: 'SRE Responder',
      quiz: {
        q: 'When a runaway trading bot spikes a server CPU core to 99%, what is the standard Linux diagnosis & recovery sequence?',
        opts: [
          'Unplug the power cord from the entire Wall Street building',
          'Identify the offending PID via `ps aux` or `top`, inspect logs in `/var/log`, and send `kill <PID>` (SIGTERM) to terminate it cleanly',
          'Run `mkdir` until the CPU cools down'
        ],
        ans: 1,
        why: '`ps aux` / `top` exposes exact PIDs & CPU%, and `kill <PID>` sends SIGTERM so the process exits without corrupting state.'
      }
    },
    {
      id: 'lin7', stage: 7, lesson: 'Lesson 7: Storage, ECC RAM, Sockets & systemd (df -h, free -h, ss, systemctl)',
      spot: 'qiHQ3F', monument: '3F Production Cluster Monitoring',
      worldGoal: 'Run `df -h`, `free -h`, `ss -tulnp`, and `sudo systemctl restart quant-router` on 3F',
      worldTrigger: 'always_ready',
      rewardScrap: 150, rewardCash: 55000, badge: 'Production Ops Lead',
      quiz: {
        q: 'What is the difference between `df -h` and `free -h` on a Linux trading host?',
        opts: [
          '`df -h` reports mounted Disk / NVMe storage usage, while `free -h` reports system RAM & Linux page-cache availability',
          'Both commands report only GPU fan speeds',
          '`free -h` deletes unused files from `/tmp`'
        ],
        ans: 0,
        why: 'Disk Full (`/var/log` 100%) and OOM RAM exhaustion are the two #1 production outages — `df -h` and `free -h` catch them in 1 second.'
      }
    },
    {
      id: 'lin8', stage: 8, lesson: 'Lesson 8: Low-Latency Co-Lo Networking & Redirection (ip a, ping, curl, >)',
      spot: 'qiHQ3F', monument: 'QuantInvests HQ — 3F Engineering Floor',
      worldGoal: 'Complete your 3F Linux Systems certification and probe `curl http://localhost:8080/health`!',
      worldTrigger: 'always_ready',
      rewardScrap: 220, rewardCash: 80000, badge: 'Principal Quant CTO',
      quiz: {
        q: 'In production incident forensics, what is the difference between `cmd > report.txt` and `cmd >> report.txt`?',
        opts: [
          '`>` overwrites (creates/replaces) `report.txt`, whereas `>>` appends new lines to the end without erasing previous entries',
          '`>>` sends the file over Bluetooth while `>` emails it',
          'There is no difference'
        ],
        ans: 0,
        why: 'Knowing `>` vs `>>` prevents accidentally wiping an existing audit log or config file during live maintenance.'
      }
    }
  ]
});

// =========================================================================
// BUILT-IN SUBJECT 5: CONSTANCE BROWN — FIBONACCI ANALYSIS (CHAPTERS 1–6)
// Deterministic, risk-first Fibonacci confluence, Rules A–D, M50 Regimes,
// x1/x2 Non-Even Stops, 3:1 R:R Tranches, Mirror Boxes & 9-Angle Gann Fans!
// =========================================================================
registerCurriculumSubject({
  id: 'constance_brown_fib',
  name: 'Constance Brown: Fibonacci Analysis (Ch. 1–6)',
  icon: '📐',
  tagline: 'Master Connie Brown\'s deterministic Fibonacci confluence, Rules A–D, M50 regimes, x1/x2 non-even stops, Mirror Boxes, Speed Lines & 9-Angle Gann Fans!',
  author: 'QuantInvests Research',
  ranks: [
    { id: 1, short: '1. Chart Apprentice', title: 'Rank 1: Fibonacci Chart Apprentice',     minDone: 0,  era: 'Scaling & Ratios' },
    { id: 2, short: '2. Swing Analyst',    title: 'Rank 2: Rules A–D Swing Analyst',        minDone: 2,  era: 'Origin Guards' },
    { id: 3, short: '3. Confluence Desk',  title: 'Rank 3: x1/x2 Confluence Specialist',    minDone: 5,  era: 'M50 & Voids' },
    { id: 4, short: '4. Risk Architect',   title: 'Rank 4: 3:1 R:R & Tranche Architect',    minDone: 8,  era: 'Stops & Sizing' },
    { id: 5, short: '5. Fib Strategist',   title: 'Rank 5: Master Fib & Gann Strategist',   minDone: 10, era: 'Gann & 4:1 MTF' }
  ],
  tasks: [
    {
      id: 'fib1', stage: 1, lesson: 'Lesson 1: Linear Scaling, Price Basis & Curated Ratios',
      spot: 'qiHQ', monument: 'QuantInvests.com HQ — 1F Trading Floor',
      worldGoal: 'Review Linear Y-axis scaling, BODY_ONLY candlesticks & curated ratios {0.382, 0.500, 0.618}',
      worldTrigger: 'always_ready',
      rewardScrap: 75, rewardCash: 12000, badge: 'Linear Ratio Purist',
      quiz: {
        q: 'Under Constance Brown\'s core scaling laws, how must price charts be scaled and which vertical expansion ratio is strictly excluded?',
        opts: [
          'Use Logarithmic Y-axis scaling and rely heavily on 0.236, 0.786, and vertical 2.618 extensions',
          'Use Linear Y-axis scaling only (since harmonic ratios are inherently logarithmic), anchor candlesticks on BODY_ONLY by default, keep {0.382, 0.500, 0.618} retracements, and hard-exclude vertical 2.618',
          'Scale every chart to 0–100 RSI units and always anchor to the highest intraday wick'
        ],
        ans: 1,
        why: 'Harmonic ratios are inherently logarithmic, so price must stay Linear; BODY_ONLY avoids wick distortion, retracements stick to {0.382, 0.500, 0.618}, and vertical 2.618 is excluded (recalculate from newer swings instead).'
      }
    },
    {
      id: 'fib2', stage: 2, lesson: 'Lesson 2: Support vs. Resistance Grids & 4:1 MTF Ratio',
      spot: 'trading', monument: 'NYSE 1F Main Trading Floor',
      worldGoal: 'Master directional grid non-interchangeability and 4:1 Multi-Timeframe pairing',
      worldTrigger: 'always_ready',
      rewardScrap: 85, rewardCash: 16000, badge: 'Directional Grid Architect',
      quiz: {
        q: 'Why can you NEVER reuse a Resistance Fibonacci grid as Support when a market flips trend, and how should multi-timeframe horizons be paired?',
        opts: [
          'Support grids drag DOWN from the exact same High to sequential internal Lows (below price), while Resistance grids drag UP from the exact same Low to sequential internal Highs (above price) — always recalculate on direction flips and pair horizons at a 4:1 ratio (e.g., 60m vs 15m)',
          'Because Resistance grids only work on Mondays and timeframes should be paired at 10:1',
          'Support and Resistance grids are identical; you simply invert the chart colors'
        ],
        ans: 0,
        why: 'Support and Resistance grids share opposite fixed origins and mathematical projections; flipping direction demands recalculating from the new origin, confirmed across a 4:1 horizon pair.'
      }
    },
    {
      id: 'fib3', stage: 3, lesson: 'Lesson 3: Origin Guards — Double Tops vs. xyz Traps & Longest Body',
      spot: 'mezzanine', monument: 'NYSE 2F Opening Bell Mezzanine',
      worldGoal: 'Distinguish preserved Double Tops from truncated xyz traps and apply the Longest Real-Body Rule',
      worldTrigger: 'always_ready',
      rewardScrap: 95, rewardCash: 20000, badge: 'Origin Guard Specialist',
      quiz: {
        q: 'When should Connie Brown\'s Origin Guard truncate an extreme spike into an `xyz` shelf instead of keeping the peak, and which single bar must ALWAYS be included as a range endpoint?',
        opts: [
          'Always delete every double top within 0.6% and pick whichever bar has the smallest volume',
          'Preserve Double Tops (>= 4 bars apart within 0.6%); truncate a single spike ONLY when >= 2 prior pivots form a horizontal shelf (<= 0.6% apart, 0.8%–4.5% inside extreme) and the extreme bar closes back inside it — and ALWAYS force-include the Longest Real-Body bar (max |close - open|)',
          'Truncate every bar whose wick is shorter than 5% and include only Doji candles'
        ],
        ans: 1,
        why: 'Double tops confirm genuine structural supply/demand and must be preserved, whereas an isolated failed breakout closing back inside a multi-pivot `xyz` shelf is a trap spike. The longest real body anchors institutional conviction.'
      }
    },
    {
      id: 'fib4', stage: 4, lesson: 'Lesson 4: Rules A–D Range Selection & Backward Look-Back Validation',
      spot: 'qiHQ2F', monument: 'QuantInvests HQ — 2F Glass Catwalk',
      worldGoal: 'Apply Rules A (True Gaps), B (Conviction), C (No Retraced Pivots) & D (Backward Validation)',
      worldTrigger: 'always_ready',
      rewardScrap: 110, rewardCash: 25000, badge: 'Rules A–D Quant',
      quiz: {
        q: 'In Rules A–D range selection, what makes Rule D (Backward Look-Back Validation) immune to curve-fitting, and what qualifies for Rule A\'s +5.0 gap bonus?',
        opts: [
          'You curve-fit ranges until they touch future bars and count every overnight session break as a gap',
          'You select candidate ranges via Rules A–C FIRST (true OHLC gaps where high[i] < low[i-1] or low[i] > high[i-1], >= P85 conviction bars, un-retraced pivots), THEN extend {38.2%, 50%, 61.8%} BACKWARDS into prior bars — awarding +5.0 when 50% bisects a true gap and pruning candidates with respect_score < 1.5',
          'Rule D only checks the last 2 bars of the chart and ignores 50% midpoints'
        ],
        ans: 1,
        why: 'Picking swings strictly by Rules A–C first and validating backwards against prior history prevents hindsight bias while confirming that real market memory respects the range (especially 50% true-gap bisections).'
      }
    },
    {
      id: 'fib5', stage: 5, lesson: 'Lesson 5: Nested 50% Midpoint (M50) Regime Test',
      spot: 'pipelineWall', monument: 'HQ Pipeline Cinema Wall Screen',
      worldGoal: 'Classify nested ranges narrow → wide into SYMMETRICAL, EXPANDING, CONTRACTING, or MIXED',
      worldTrigger: 'always_ready',
      rewardScrap: 120, rewardCash: 30000, badge: 'M50 Regime Analyst',
      quiz: {
        q: 'When ordering your selected nested ranges from narrow to wide and comparing `M50 = Start + 0.50 * (End - Start)`, in which regime do textbook extreme retracements hold?',
        opts: [
          'SYMMETRICAL only — when (max(M50) - min(M50)) / mean(M50) <= 0.65%; in EXPANDING (increasing M50) extremes miss fills, CONTRACTING signals waning momentum, and MIXED relies strictly on multi-range confluence',
          'EXPANDING only — because monotonically rising midpoints guarantee every 61.8% limit order fills',
          'MIXED only — non-monotonic midpoints always produce textbook rebounds'
        ],
        ans: 0,
        why: 'Only a SYMMETRICAL M50 cluster (<= 0.65% spread) keeps extreme retracements aligned; EXPANDING/CONTRACTING/MIXED regimes require relying on multi-range confluence instead of solo textbook ratios.'
      }
    },
    {
      id: 'fib6', stage: 6, lesson: 'Lesson 6: Two-Tier x1/x2 Confluence, EQ Weighting & Acceleration Voids',
      spot: 'fedVault', monument: 'Federal Reserve Bullion Vault',
      worldGoal: 'Cluster >= 2 validated ranges into x1/x2 zones, spot EQ reinforcement & map >= 2.5% Voids',
      worldTrigger: 'always_ready',
      rewardScrap: 135, rewardCash: 38000, badge: 'Confluence Cartographer',
      quiz: {
        q: 'What separates `x1`, `x2`, and an Acceleration Void on a Connie Brown confluence map?',
        opts: [
          'Standalone solo rays are strongest; x1 is your stop-loss and empty gaps mean low volatility',
          'Non-chaining clusters (<= 1.2%–1.4% wide from >= 2 validated ranges, elevated to HIGH_INSTITUTIONAL by >= 3 hits, gap/body anchors, or EQ 100% equality swings) define x1 (nearest actionable entry) and x2 (outer invalidation zone); empty gaps >= 2.5% wide are Acceleration Voids where price falls "like a rock"',
          'x1 and x2 are always fixed 5% apart regardless of swing structure'
        ],
        ans: 1,
        why: 'Solo rays are muted noise; multi-range clusters form institutional x1 entry and x2 invalidation shelves, while >= 2.5% empty voids lack liquidity support and accelerate price sharply.'
      }
    },
    {
      id: 'fib7', stage: 7, lesson: 'Lesson 7: Non-Even Stops, Skip-List Regimes, >= 3:1 R:R & 30/50/20 Tranches',
      spot: 'cafe', monument: 'Café Bellini — Risk Execution Desk',
      worldGoal: 'Master outside odd-cent stops (1/3/7/9), chop suppression, >= 3:1 R:R & 8% NAV cap sizing',
      worldTrigger: 'always_ready',
      rewardScrap: 150, rewardCash: 46000, badge: 'Risk-First Executor',
      quiz: {
        q: 'Where must a stop-loss sit relative to `x2`, which cent endings are valid, and how are wide-void entries sized under the 3:1 R:R & 8.0% NAV gates?',
        opts: [
          'Place stops on round .00/.50 numbers inside x1 and go 100% NAV on 1.5:1 setups',
          'Place stop strictly OUTSIDE x2 (never inside a zone or void) nudged to odd cents ending in 1, 3, 7, or 9 (reconciled with 3.5x ATR), skip CONGESTION_TRIANGLE / STOP_RUN_CHOP & < 3:1 R:R (0 shares), cap total notional at <= 8.0% NAV, and stage wide-void entries 30% at x1 / 50% at x2 core / 20% at x2 outer edge',
          'Use no stop-loss whenever a 50% retracement is nearby'
        ],
        ans: 1,
        why: 'Outside non-even stops (1, 3, 7, 9) dodge retail stop-hunt pools on .00/.50/even prices, while chop suppression, >= 3:1 R:R, 8% NAV caps, and 30/50/20 tranches enforce institutional survival.'
      }
    },
    {
      id: 'fib8', stage: 8, lesson: 'Lesson 8: Mirror Geometry Boxes, Midpoint Scaling & Vertical AB → X',
      spot: 'qiHQ4F', monument: 'QuantInvests HQ — 4F QIIQ Compute Floor',
      worldGoal: 'Project vertical Mirror Boxes (w/ Deep-Tail), AB = CD midpoint boxes & vertical AB → X expansions',
      worldTrigger: 'always_ready',
      rewardScrap: 165, rewardCash: 55000, badge: 'Projection Engineer',
      quiz: {
        q: 'Using a Mirror Geometry Box from Origin 78.90 to Pivot 45.56 (vertical height H = 33.34), what is the mirrored bottom target, and how must `AB → X` expansions be projected?',
        opts: [
          'Mirrored bottom is 12.22 (45.56 - 33.34), with 38.2%=32.82, 61.8%=24.96, and Deep-Tail 50%=18.59; `AB → X` projects |B - A| strictly parallel to the Y-axis from X at {0.618, 1.000, 1.382, 1.500, 1.618} into target clusters c1/c2',
          'Mirror boxes depend on horizontal calendar width and AB → X must always include vertical 2.618',
          'Mirrored bottom is 45.56 / 2 = 22.78 and AB → X is drawn diagonally'
        ],
        ans: 0,
        why: 'Only vertical height H = |Origin - Pivot| matters in Mirror Geometry Boxes (78.90 -> 45.56 -> 12.22, subdividing deep tails > 10%), and AB -> X projections stay strictly vertical with horizontal zones locked cleanly.'
      }
    },
    {
      id: 'fib9', stage: 9, lesson: 'Lesson 9: Zone-Only Signal Gate, Diagonal Channels, Speed Lines & Time Cycles',
      spot: 'bridge', monument: 'Brooklyn Bridge — Architectural Deck',
      worldGoal: 'Gate AT_ZONE vs MID_AIR signals, project Diagonal Channels (incl. 2.618*W), Speed Lines & Time Cycles',
      worldTrigger: 'always_ready',
      rewardScrap: 185, rewardCash: 68000, badge: 'Harmonic Geometry Master',
      quiz: {
        q: 'Where is the `2.618` multiple permitted in Connie Brown\'s framework, and what rules govern `AT_ZONE` signals and Range-Based Fibonacci Time Cycles?',
        opts: [
          '2.618 is permitted strictly on Diagonal Parallel Channels ([0.618, 1.000, 1.618, 2.618] * W) and forward Time Cycles (pivot-to-pivot delta_t >= 4, never single-bar, <= 3-bar clusters = chop, zero astrology); ignore MID_AIR noise (> 1.5% from key zone) and require >= 2 (4:1) timeframes for full reversals',
          '2.618 is banned everywhere and single-bar astronomical cycles trigger immediate full reversals in MID_AIR',
          'Act on every MID_AIR oscillator crossover without checking key confluence zones'
        ],
        ans: 0,
        why: 'Diagonal channels & range-based pivot time cycles (delta_t >= 4) are the exact domains where 2.618 applies; meanwhile, ignoring MID_AIR noise and requiring >= 2 (4:1) timeframes prevents whipsaw reversals.'
      }
    },
    {
      id: 'fib10', stage: 10, lesson: 'Lesson 10: 9-Angle Gann Fan (1×1 Squaring) & Deterministic Engine Rules',
      spot: 'dumboLoft', monument: 'Brooklyn DUMBO — Empire Stores Loft',
      worldGoal: 'Compute 9-Angle Gann Fan rays (3.75°–86.25°) & enforce deterministic read-only production rules',
      worldTrigger: 'always_ready',
      rewardScrap: 240, rewardCash: 95000, badge: 'Master Fib & Gann Strategist',
      quiz: {
        q: 'Given `pivot = 19.90`, `bars_forward = 10`, `price_per_bar = 0.15`, `dir = +1`, what is the 45.0° (1×1) Gann Fan ray value, and what production guardrails apply to public V6 fib endpoints?',
        opts: [
          '45° ray = 19.90 + tan(45°) * 0.15 * 10 = 21.40 (across all 9 angles 3.75°..86.25° with geometric 1x1 squaring); run strictly deterministic math against real OHLCV CSVs with read-only public routes, zero DB writes, zero synthetic fallbacks, and zero RSI/MACD on public pages',
          '45° ray = 19.90 * 45 = 895.50 and public routes should write directly to the database with synthetic fallback candles',
          'Gann Fans only use 30° and 60° angles and require live RSI/MACD overrides'
        ],
        ans: 0,
        why: 'Since tan(45°) = 1.0, `19.90 + 1.0 * 0.15 * 10 = 21.40` — anchoring the geometric 1×1 ray inside a clean, deterministic, read-only public analysis pipeline.'
      }
    }
  ]
});

// =========================================================================
// BUILT-IN SUBJECT 6 (Step 102): GPU COMPUTE & FACILITY ELECTRICAL CHAIN (26-ITEM, 5-TIER SPEC)
// Mirrors docs/PERSONAL_AI_HARDWARE_BLUEPRINT.md & 4F QIIQ Tier-4 Glass Cold-Aisle Datacenter!
// =========================================================================
registerCurriculumSubject({
  id: 'personal_ai_hardware_26',
  name: 'GPU Compute & Facility Electrical Chain (26-Item)',
  icon: '⚡',
  tagline: 'End-to-end 5-tier manifest: Server Motherboards, Tensor GPUs, CRPS/PDB/VRM Power, Liquid Cooling, 42U 400G Racks & Utility-to-Silicon Electrical Chains!',
  author: 'Wall Street 3D • Tier-4 Datacenter Spec',
  ranks: [
    { id: 1, short: '1. Silicon Tech',   title: 'Rank 1: GPU Node Technician',          minDone: 0, era: 'Tier 1: Compute' },
    { id: 2, short: '2. Power Eng',      title: 'Rank 2: Internal Power & VRM Eng',     minDone: 1, era: 'Tier 2: CRPS/PDB' },
    { id: 3, short: '3. Thermal Pro',    title: 'Rank 3: Direct-to-Chip Thermal Pro',   minDone: 2, era: 'Tier 3: DLC Loop' },
    { id: 4, short: '4. Fabric Arch',    title: 'Rank 4: 42U & 400G Fabric Architect',  minDone: 3, era: 'Tier 4: 400G/OS2' },
    { id: 5, short: '5. Tier-IV Chief',  title: 'Rank 5: Tier-IV Datacenter Chief',     minDone: 5, era: 'Tier 5: 2N Grid' }
  ],
  tasks: [
    {
      id: 'hw26_t1', stage: 1, lesson: 'Tier 1: Board, Silicon & Local Compute (Items 1–7)',
      spot: 'hwLab', monument: 'QuantInvests HQ — 1F Personal AI Hardware Workbench',
      worldGoal: 'Inspect the 1F ESD Workbench [E]: E-ATX/SSI-EEB 128+ Gen5 lane boards, Dual EPYC/Xeon CPUs, PCIe/SXM5 Tensor GPUs, NVLink/PEX, 12-ch DDR5 ECC, U.2 NVMe & ASPEED AST2600 BMC',
      worldTrigger: 'always_ready',
      rewardScrap: 90, rewardCash: 12000, badge: 'Silicon Architect (Items 1–7)',
      quiz: {
        q: 'What is the primary role of the ASPEED AST2600 BMC module in a GPU server node?',
        opts: [
          'Providing high-speed GPU-to-GPU peer-to-peer DMA',
          'Out-of-band remote power cycling, fan control, and thermal telemetry',
          'Stepping 480V 3-phase power down to 12V DC'
        ],
        ans: 1,
        why: 'The ASPEED AST2600 Baseboard Management Controller runs Redfish/IPMI over a dedicated 1GbE RJ45 port for remote power cycling, fan curves, and thermal telemetry even if the host OS is offline.'
      }
    },
    {
      id: 'hw26_t2', stage: 2, lesson: 'Tier 2: Internal Power Delivery & Cabling (Items 8–12)',
      spot: 'hwLab', monument: 'QuantInvests HQ — 1F Workbench & Power Bus',
      worldGoal: 'Master N+1/2+2 80+ Titanium CRPS PSUs (2–3.2kW), PDB OR-ing MOSFETs, multi-phase DrMOS VRMs (0.7–1.0V core), 16 AWG 12V-2x6 braided harnesses & 48–54V ORv3 copper busbars',
      worldTrigger: 'always_ready',
      rewardScrap: 115, rewardCash: 18000, badge: 'Internal Power Engineer (Items 8–12)',
      quiz: {
        q: 'How much power can a single 12V-2x6 (16-pin) braided GPU power harness typically deliver?',
        opts: [
          'Up to 150 W',
          'Up to 300 W',
          'Up to 600 W'
        ],
        ans: 2,
        why: 'Heavy-gauge 16 AWG 12V-2x6 (16-pin) harnesses deliver up to 600 W per lead, while ORv3/SXM baseboards step up to solid tin-plated copper busbars carrying 100+ A at 48–54V DC.'
      }
    },
    {
      id: 'hw26_t3', stage: 3, lesson: 'Tier 3: Thermal & Liquid-Cooling Loop (Items 13–17)',
      spot: 'qiHQ4F', monument: 'QuantInvests HQ — 4F QIIQ CRYO & CDU Loop',
      worldGoal: 'Walk 4F QIIQ Datacenter: 15k–25k RPM counter-rotating PWM fan walls, 1,000W+ nickel-plated copper cold plates, 480mm radiators, dual D5 redundant pumps, dripless QDCs & leak ropes',
      worldTrigger: 'always_ready',
      rewardScrap: 140, rewardCash: 24000, badge: 'Direct-to-Chip Thermal Pro (Items 13–17)',
      quiz: {
        q: 'Why are dripless quick-disconnect couplings (QDCs) used in liquid-cooled server racks?',
        opts: [
          'To increase coolant pressure above 1,200 L/h',
          'To allow safe hot-swap node servicing without spilling coolant',
          'To convert AC power into 48V DC'
        ],
        ans: 1,
        why: 'Blind-mate dripless QDCs seal automatically on disconnect so technicians can slide out and service live GPU nodes without spilling coolant onto energized electronics.'
      }
    },
    {
      id: 'hw26_t4', stage: 4, lesson: 'Tier 4: Rack Enclosure & 400G Networking (Items 18–21)',
      spot: 'qiHQ4F', monument: 'QuantInvests HQ — 4F Glass Cold-Aisle Racks',
      worldGoal: 'Inspect the 4F Glass Cold-Aisle Containment Pods: 48-inch (1,200 mm) extra-deep 42U cabinets, tool-less sliding rails/CMAs, 400G OSFP/QSFP112 ToR leaf switches & yellow OS2 overhead fiber trays',
      worldTrigger: 'always_ready',
      rewardScrap: 165, rewardCash: 32000, badge: '400G Rack Architect (Items 18–21)',
      quiz: {
        q: 'What is the typical depth of an extra-deep 42U cabinet designed for GPU servers and rear PDUs?',
        opts: [
          '24 inches (600 mm)',
          '31.5 inches (800 mm)',
          '48 inches (1,200 mm)'
        ],
        ans: 2,
        why: 'Extra-deep 48-inch (1,200 mm) 42U cabinets (~3,000 lb static rating) provide room for deep multi-GPU chassis, rear cable bend radii, CMAs, and dual vertical 0U PDUs.'
      }
    },
    {
      id: 'hw26_t5', stage: 5, lesson: 'Tier 5: Rack & Upstream Facility Electrical Chain (Items 22–26)',
      spot: 'qiHQ4F', monument: '4F Dual 0U PDUs • HQ Battery Bank • ConEd Substation',
      worldGoal: 'Trace Utility 13.8kV → Step-Down Transformer → ATS + 2N Generators → Online LiFePO4 UPS → Overhead Blue Busway → Dual A/B 0U PDUs & Copper Ground Busbar (80% breaker sizing & EPO)',
      worldTrigger: 'visit_hq',
      rewardScrap: 220, rewardCash: 45000, badge: 'Tier-IV Facility Chief (Items 22–26)',
      quiz: {
        q: 'What is the standard continuous-load sizing threshold for data center branch circuit breakers?',
        opts: [
          '50% of rated capacity',
          '80% of rated capacity',
          '100% of rated capacity'
        ],
        ans: 1,
        why: 'Sizing branch breakers at 80% continuous load (e.g., 60A 208V 3-phase = ~17.3 kW usable) prevents synchronized AI training power spikes from causing nuisance trips across A/B feeds.'
      }
    }
  ]
});

CurriculumRegistry.loadCustomSubjects();
