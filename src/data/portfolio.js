/* ==========================================================================
   portfolio.js — Single source of truth for all content in Retro Room OS.
   Kept in step with the three résumés (Data Science, Supply Chain, Core
   Production, Dec 2026). Every project figure below comes from the project's
   own code/outputs (rechecked 22 Dec 2026); NxtWave figures are platform-level team results.
   ========================================================================== */

export const profile = {
  name: 'Adarsh Sahu',
  handle: 'addaarrssh',
  avatar: '/avatar.jpg',
  role: "Growth & Strategy Intern @ NxtWave | NIT Jamshedpur '28",
  positioning:
    'Production and Industrial Engineering student at NIT Jamshedpur. I build things that get used: ML models with honest evaluation, optimisation models for supply chains, and live platforms that ran real student competitions.',
  summary:
    'Production and Industrial Engineering student at NIT Jamshedpur working across data science, supply chain and operations. Growth & Strategy Intern at NxtWave, on a placement-prep platform used by 27K+ students.',
  location: 'Jamshedpur, Jharkhand, India',
  phone: '92040 88891',
  email: 'adarshprivate678@gmail.com',
  github: 'https://github.com/addaarrssh',
  linkedin: 'https://linkedin.com/in/addaarrssh',
  twitter: null,
  availability: 'Open to Data Science, Supply Chain and Production / Operations internships',
}

/* Three tailored résumés. The reader view in Resume.app is built from this
   data, so the site and the PDFs say the same thing. */
export const resumes = [
  {
    id: 'datascience',
    label: 'Data Science',
    badge: 'Data Science / ML',
    filename: 'Adarsh_Sahu_Resume_DataScience.pdf',
    url: '/Adarsh_Sahu_Resume_DataScience.pdf',
    description: 'Applied ML, risk modelling, survival analysis, ML competition platform',
    headline: 'Data Science | Applied Machine Learning | Analytics',
    summary:
      'Production and Industrial Engineering undergraduate at NIT Jamshedpur who builds and ships end-to-end ML projects: leakage-audited risk models, uncertainty-aware classifiers that abstain when unsure, and a live ML competition platform used by student teams.',
    experience: ['growth', 'ai', 'reports'],
    projectIds: ['collections-intelligence', 'railcross', 'code-and-convey'],
  },
  {
    id: 'supplychain',
    label: 'Supply Chain',
    badge: 'Supply Chain / Logistics',
    filename: 'Adarsh_Sahu_Resume_SupplyChain.pdf',
    url: '/Adarsh_Sahu_Resume_SupplyChain.pdf',
    description: 'Network design (MILP), vehicle routing, live warehouse-operations contest',
    headline: 'Supply Chain | Logistics | Operations Research',
    summary:
      'Production and Industrial Engineering undergraduate at NIT Jamshedpur. I build working optimisation models for distribution problems (network design, vehicle routing, lead-time analysis) and designed and ran a live warehouse-operations contest for students.',
    experience: ['growth', 'pipeline', 'reports'],
    projectIds: ['fmcg-network-optimizer', 'fmcg-milkrun-route-optimizer', 'dark-store-blitz'],
  },
  {
    id: 'production',
    label: 'Core Production',
    badge: 'Production / Operations',
    filename: 'Adarsh_Sahu_Resume_Production.pdf',
    url: '/Adarsh_Sahu_Resume_Production.pdf',
    description: 'Facility layout & material handling, plant-to-market optimisation',
    headline: 'Production & Industrial Engineering | Operations | Optimisation',
    summary:
      'Production and Industrial Engineering undergraduate at NIT Jamshedpur with a strong base in operations research, production planning and facility layout. I build optimisation models for plant-to-market operations and designed and ran a live warehouse layout and material-handling contest.',
    experience: ['growth', 'pipeline', 'reports'],
    projectIds: ['dark-store-blitz', 'fmcg-network-optimizer', 'fmcg-milkrun-route-optimizer'],
  },
]

/* Internship. `bullets` are keyed so each résumé can pick its own angle. */
export const experience = {
  title: 'Growth & Strategy Intern',
  org: 'NxtWave',
  context: 'Placement-prep platform used by 27K+ students',
  period: 'Jul 2026 – Present',
  location: 'Remote',
  bullets: {
    growth:
      'Contributed to a team that grew the platform 3.5× in 5 months (7.9K to 27K+ users) and ~10× monthly revenue.',
    ai: 'Supported the launch and rollout of an AI helper that reached 18K+ runs within 4 months, and data work behind a 14K+ question bank.',
    pipeline:
      'Run the contributor submission pipeline end to end (intake, review, quality control, turnaround tracking), helping grow the question bank to 14K+ OA questions and 31K+ placement records.',
    reports:
      "Build recurring activity reports in SQL and Excel, grouped by college and date, for the team's weekly planning.",
    mock: 'Assisted with a mock OA platform that served 5K+ timed assessment attempts; supported community features that reached 36K+ messages in 3 months.',
  },
}

export const disks = [
  { id: 'showcase', label: 'Showcase.app', appId: 'showcase', color: '#6f6d69' },
  { id: 'about', label: 'About.app', appId: 'about', color: '#6f6d69' },
  { id: 'projects', label: 'Projects.app', appId: 'projects', color: '#6f6d69' },
  { id: 'resume', label: 'Resume.pdf', appId: 'resume', color: '#6f6d69' },
  { id: 'contact', label: 'Contact.app', appId: 'contact', color: '#6f6d69' },
  { id: 'music', label: 'Music.app', appId: 'music', color: '#6f6d69' },
  { id: 'arcade', label: 'Arcade.app', appId: 'arcade', color: '#6f6d69' },
]

export const hardware = [
  { part: 'CORE', label: 'Python · SQL', detail: 'Analysis, modelling and automation' },
  { part: 'ML', label: 'scikit-learn · XGBoost', detail: 'Classification, ranking & SHAP explanations' },
  { part: 'OPT', label: 'PuLP · MILP', detail: 'Network design & vehicle routing' },
  { part: 'WEB', label: 'Node.js · Flask', detail: 'Live platforms for real events' },
  { part: 'DB', label: 'PostgreSQL · SQLite', detail: 'CTEs, window functions & logistics analysis' },
]

export const education = {
  institution: 'National Institute of Technology Jamshedpur',
  shortName: 'NIT Jamshedpur',
  degree: 'B.Tech, Production and Industrial Engineering',
  startYear: 2024,
  endYear: 2028,
  cgpa: '7.45',
  location: 'Jamshedpur, Jharkhand',
  school: 'Class XII (CBSE): 88.4% | Class X (CBSE): 90.4%',
  coursework:
    'Operations Research, Production Planning & Control, Facility Layout & Material Handling, Supply Chain Management, Statistical Quality Control, Probability & Statistics, Optimization, DBMS',
  note: 'Industrial engineering gives me the operations side (planning, layout, quality); the projects add the data and software side.',
}

export const stats = [
  { label: 'INTERN', value: 'NxtWave' },
  { label: 'PLATFORM USERS', value: '27K+' },
  { label: 'LIVE EVENTS RUN', value: '2' },
  { label: 'GRADUATES', value: '2028' },
]

/* Skill groups. No percentage bars: they have no basis and invite the wrong
   questions. Each group is a plain list from projects, work and coursework. */
export const skillGroups = [
  {
    id: 'data-ml',
    label: 'DATA & MACHINE LEARNING',
    skills: [
      { name: 'Python (pandas, NumPy, SciPy)' },
      { name: 'SQL (PostgreSQL: CTEs, window functions)' },
      { name: 'XGBoost, scikit-learn' },
      { name: 'Classification & learning-to-rank' },
      { name: 'Survival analysis' },
      { name: 'SHAP, leakage auditing, calibration' },
      { name: 'RAG, FAISS, embeddings' },
    ],
  },
  {
    id: 'supply-chain',
    label: 'SUPPLY CHAIN & OPERATIONS',
    skills: [
      { name: 'Network design (facility location MILP)' },
      { name: 'Vehicle routing (CVRPTW), milk runs' },
      { name: 'Inventory norms (EOQ, ROP, safety stock)' },
      { name: 'Lead-time & SLA analysis' },
      { name: 'Production planning & control' },
      { name: 'Facility layout & material handling' },
      { name: 'SQC / SPC, lean tools' },
    ],
  },
  {
    id: 'build',
    label: 'BUILDING & TOOLS',
    skills: [
      { name: 'Node.js, Flask, FastAPI' },
      { name: 'Streamlit, React' },
      { name: 'PuLP, Advanced Excel (Solver)' },
      { name: 'Git, Render, Vercel, Cloudflare' },
    ],
  },
]

export const toolbelt = [
  'Python',
  'SQL',
  'PostgreSQL',
  'pandas',
  'scikit-learn',
  'XGBoost',
  'SHAP',
  'PuLP',
  'Excel',
  'Node.js',
  'Flask',
  'Streamlit',
  'Git',
]

export const learningNow = ['Discrete-event simulation (SimPy)', 'Line balancing & OEE analysis', 'Docker']

/* Timeline — newest first */
export const timeline = [
  {
    year: 'Jul 2026 – Present',
    title: 'Growth & Strategy Intern',
    org: 'NxtWave · placement-prep platform used by 27K+ students',
    body: 'Part of the team that grew the platform 3.5× in 5 months (7.9K to 27K+ users) with ~10× monthly revenue growth. I run the contributor submission pipeline, support the AI helper (18K+ runs) and build weekly activity reports in SQL and Excel.',
  },
  {
    year: 'Nov 2026',
    title: 'Dark Store Blitz',
    org: 'Live warehouse-operations contest · designed, built and hosted',
    body: 'Designed the contest and built the platform, then hosted it live, offline. 44 teams joined on their phones and submitted 492 picking routes.',
  },
  {
    year: 'Nov 2026',
    title: 'Code & Convey 2026',
    org: 'Analytics & Consulting Club, NIT Jamshedpur',
    body: "Designed, built and hosted the competition website for the club's ML challenge, with a Kaggle-style scorer and live leaderboard, and ran it through the event.",
  },
  {
    year: '2024 – 2028',
    title: 'B.Tech, Production and Industrial Engineering',
    org: 'NIT Jamshedpur',
    body: 'CGPA 7.45. Operations research, production planning & control, facility layout, supply chain management and statistical quality control.',
  },
]

export const competitionsAndLeadership = {
  competitions: [
    {
      title: 'ET AI Hackathon 2026',
      detail: 'Built PRAHARI (in-browser scam detector for English, Hindi and Hinglish) and EnergyShield AI (LP-based crude-supply disruption planner).',
    },
    {
      title: 'XAVENIR 2026',
      detail: 'Hallucination detection without any pretrained models; hand-built text features reached 0.95 5-fold accuracy.',
    },
    {
      title: 'MOVES 2026',
      detail: "Strategy case on a bank's 2035 operating model; built the impact model behind every figure in the pitch.",
    },
    {
      title: 'Design competitions',
      detail: 'Won the NIT Jamshedpur Post Office poster competition (₹5,000 prize) and the Hindi Month online banner competition.',
    },
  ],
  leadership: [
    { role: 'Core Team Member', org: 'Phocus, NIT Jamshedpur', detail: 'Plan crews, equipment and coverage schedules for campus festivals.' },
    { role: 'Volunteer', org: 'National Service Scheme (NSS)', detail: 'Community outreach and campus social-impact work.' },
  ],
}

export const principles = [
  {
    title: 'Evaluation before accuracy',
    body: 'The first question on any project is what a fair test looks like. Held-out crossings, leakage audits and business-level metrics come before tuning.',
  },
  {
    title: "A model should be able to say 'I don't know'",
    body: 'RailCross answers UNKNOWN when its data is stale. A confident wrong answer is worse than none.',
  },
  {
    title: 'Ship it to real users',
    body: 'Two of my projects ran live events: a Kaggle-style ML competition and a warehouse contest played on phones. Real users find the bugs a notebook never will.',
  },
  {
    title: 'Claim only what the data supports',
    body: 'Simulated data is labelled as simulated, and project results come from code that can be rerun.',
  },
]

export const aboutParagraphs = [
  'I study Production and Industrial Engineering at NIT Jamshedpur and work across three areas: data science, supply chain and production operations.',
  'At NxtWave I am a Growth & Strategy Intern on a placement-prep platform used by 27K+ students. I was part of the team that grew it 3.5× in 5 months, and I run the contributor submission pipeline and the weekly activity reports.',
  'On my own I build projects end to end: a credit-recovery model that splits willingness to pay from ability to pay, optimisation models for FMCG distribution, and two platforms that ran real student competitions, Code & Convey and Dark Store Blitz.',
]

/* --------------------------------------------------------------------------
   Projects. `resumeBullets` feed the Resume.app reader view.
   -------------------------------------------------------------------------- */
export const projects = [
  {
    id: 'dark-store-blitz',
    title: 'Dark Store Blitz',
    subtitle: 'Live Warehouse-Operations Contest',
    year: 2026,
    accent: '#ec4899',
    glyph: '🛒',
    summary:
      'Designed, built and hosted a live offline contest: 44 student teams joined on their phones, stocked a warehouse and raced timed picking orders.',
    description:
      'Designed the contest and built the platform, then hosted it live, offline. 44 teams joined on their phones and submitted 492 picking routes. Teams stock 24 products on a 10×10 warehouse grid under cold-chain, chemical-segregation and weight rules, then plan picking routes for timed orders; a shortest-path solver scores every route against the best possible one. Disruption rounds (blocked and one-way aisles, double orders), a 3D spectator broadcast and an organiser console ran the show. Built for up to 300 teams with zero npm dependencies, load-tested with 300 bot teams, 71 automated tests, and crash recovery that restores a running game without anyone rejoining.',
    metrics: [
      { value: '44', label: 'Teams Joined Live' },
      { value: '492', label: 'Routes Submitted' },
      { value: '71', label: 'Automated Tests' },
      { value: '0', label: 'npm Dependencies' },
    ],
    clip: '/projects/dark-store-loop.mp4',
    image: { src: '/projects/dark-store.webp', alt: 'Dark Store Blitz spectator screen: a 3D warehouse with runners, a countdown and the team standings' },
    video: { src: '/projects/dark-store.mp4', poster: '/projects/dark-store.webp' },
    caseStudy: '/work/dark-store-blitz',
    tech: ['Node.js', 'Server-Sent Events', 'CSS 3D', 'BFS route solver'],
    repo: 'https://github.com/addaarrssh/dark-store-blitz-v2',
    demo: 'https://darkstore.addaarrssh.me',
    resumeBullets: [
      'Designed the contest and built the platform, then hosted it live, offline: 44 teams joined on their phones and submitted 492 picking routes.',
      'Teams stock 24 products on a 10×10 warehouse grid under cold-chain, chemical and weight rules, then plan picking routes for timed orders; a shortest-path solver scores every route against the best possible one.',
      'Added disruption rounds (blocked aisles, one-way aisles, double orders) and an organiser console; load-tested with 300 bot teams.',
    ],
  },
  {
    id: 'collections-intelligence',
    title: 'Collections Intelligence',
    subtitle: 'Credit Recovery Optimizer',
    year: 2026,
    accent: '#10b981',
    glyph: '💎',
    summary:
      'Two models decide which overdue customers to call first. Calling the top 30% reaches 55% of the recoverable money, against 30% for random calling.',
    description:
      'A bank can call only some of its overdue customers. I split the problem in two, who will pay and who can pay, and trained a separate model for each on a 20,000-account capstone dataset. Eight columns that already gave away the answer were removed first. On 5,000 accounts the models had never seen, calling the top 30% reaches 55% of the recoverable money, against 51% for calling the largest balances first and 30% for random calling.',
    metrics: [
      { value: '55%', label: 'Of recoverable money in the top 30% of calls' },
      { value: '0.74', label: 'ROC-AUC, will pay' },
      { value: '0.71', label: 'ROC-AUC, can pay' },
      { value: '8', label: 'Leaky columns removed' },
    ],
    image: { src: '/projects/collections.webp', chart: true, alt: 'Chart: calling 30% of accounts reaches 55% of recoverable money with the model, ahead of calling the largest balances first or calling at random' },
    caseStudy: '/work/collections-intelligence',
    tech: ['Python', 'scikit-learn', 'XGBoost', 'pandas'],
    repo: 'https://github.com/addaarrssh/collections-intelligence',
    demo: null,
    resumeBullets: [
      'Split debt recovery for 20,000 delinquent accounts (capstone dataset) into two models: willingness to pay (behavioural signals) and ability to pay (financial signals).',
      'Audited 102 columns and removed 8 that leaked the outcome; held-out ROC-AUC 0.74 (will pay) and 0.71 (can pay), KS 36% and 32%.',
      'Compared logistic regression with XGBoost by cross-validation; the two were nearly tied, so the extra complexity bought almost nothing.',
      'On 5,000 held-out accounts, calling the top 30% reached 55% of recoverable money, versus 51% for largest-balance-first and 30% for random calling.',
    ],
  },
  {
    id: 'code-and-convey',
    title: 'Code & Convey 2026',
    subtitle: 'ML Competition Platform · ACC, NIT Jamshedpur',
    year: 2026,
    accent: '#f97316',
    glyph: '🏆',
    summary:
      "Designed, built and hosted the club's ML competition website: a Kaggle-style scorer for 500K-row submissions with a public/private leaderboard.",
    description:
      "Designed, built and hosted the competition website for the Analytics & Consulting Club's ML challenge (predict product length from messy catalogue text, 1.5M records), and ran it live through the event. The evaluator scores each 500K-row submission instantly on a hidden test set (R², RMSE tie-break), with a public/private split so teams cannot overfit the leaderboard. Hardened for a live event: 5 submissions per team per day, strict ID matching, NaN/duplicate rejection, and ground truth kept out of the codebase.",
    metrics: [
      { value: '1.5M', label: 'Records' },
      { value: '500K', label: 'Rows per Submission' },
      { value: 'R²', label: 'Scored Live' },
      { value: 'Public/Private', label: 'Leaderboard Split' },
    ],
    image: { src: '/projects/code-and-convey.webp', alt: 'Code & Convey 2026 competition website home page' },
    tech: ['Flask', 'pandas', 'SQLite', 'Render', 'GitHub Actions'],
    repo: null,
    demo: 'https://code-and-convey-v2.onrender.com',
    resumeBullets: [
      "Designed, built and hosted the competition website for the Analytics & Consulting Club's ML challenge (predict product length from messy catalogue text, 1.5M records), and ran it live through the event.",
      'Wrote a Kaggle-style evaluator that scores each 500K-row submission instantly on a hidden test set (R², RMSE tie-break), with a public/private split so teams cannot overfit the leaderboard.',
      'Hardened it for a live event: 5 submissions per team per day, strict ID matching, NaN/duplicate rejection, and ground truth kept out of the codebase.',
    ],
  },
  {
    id: 'railcross',
    title: 'RailCross AI',
    subtitle: 'Railway Crossing Delay Assistant',
    year: 2026,
    accent: '#3b82f6',
    glyph: '🚦',
    summary:
      'Predicts whether a level-crossing gate is open or closed, estimates reopening time with survival analysis, and says UNKNOWN when unsure.',
    description:
      'Predicts whether a level-crossing gate is open or closed from simulated traffic behaviour, and answers UNKNOWN when data is stale or confidence is low instead of guessing. Reopening time is framed as a discrete-time survival problem, giving a median reopening time with 80% confidence intervals. Entire crossings are held out of training (rotated so each is unseen once), with cluster-bootstrap confidence intervals and baseline comparisons. Deployed as a live map on Cloudflare Workers.',
    metrics: [
      { value: 'UNKNOWN', label: 'Abstains When Unsure' },
      { value: 'Survival', label: 'Reopening Model' },
      { value: '14', label: 'Crossing Profiles' },
      { value: 'Live', label: 'Map Demo' },
    ],
    image: { src: '/projects/railcross.webp', alt: 'RailCross AI map of railway crossings around Jamshedpur with a route planner' },
    tech: ['Python', 'scikit-learn', 'TypeScript', 'Cloudflare Workers'],
    repo: 'https://github.com/addaarrssh/railcross-ai',
    demo: 'https://railcross-ai.adarshprivate678.workers.dev',
    resumeBullets: [
      'Predicts whether a level-crossing gate is open or closed from simulated traffic behaviour, and answers UNKNOWN when data is stale or confidence is low instead of guessing.',
      'Framed reopening time as a discrete-time survival analysis problem, giving a median reopening time with 80% confidence intervals.',
      'Held entire crossings out of training (rotated so each is unseen once), with cluster-bootstrap confidence intervals and baseline comparisons; deployed as a live map.',
    ],
  },
  {
    id: 'fmcg-network-optimizer',
    title: 'FMCG Distribution Network Optimizer',
    subtitle: 'Facility Location & Freight Cost MILP',
    year: 2026,
    accent: '#f59e0b',
    glyph: '🏭',
    summary:
      'Two-echelon facility location MILP for a simulated Eastern-India FMCG network: consolidated to 2 hubs and cut total landed cost by 11.8% (~₹1.08 Cr a year).',
    description:
      'Formulated a two-echelon capacitated facility location MILP for a simulated Eastern-India FMCG network: 2 plants, 6 candidate hubs and 25 distributors, with FTL primary and LTL secondary freight. The model balances fixed warehouse cost against inbound and outbound freight under plant capacity, hub throughput and a two-day delivery limit. Against keeping all 6 depots open, it chose 2 hubs (Ranchi, Dankuni) and cut total landed cost by 11.8%, about ₹1.08 Cr a year. Tightening the limit to one day needs 4 hubs and halves the saving to 6.2%.',
    metrics: [
      { value: '11.8%', label: 'Landed Cost Cut' },
      { value: '₹1.08 Cr', label: 'Per Year' },
      { value: '6 → 2', label: 'Candidate Hubs → Chosen' },
      { value: '6.2%', label: 'Saving with 1-Day Delivery' },
    ],
    image: { src: '/projects/network.webp', chart: true, alt: 'Maps of the distribution network before, with 6 depots, and after, with 2 hubs' },
    tech: ['Python', 'PuLP', 'MILP', 'NumPy'],
    repo: 'https://github.com/addaarrssh/fmcg-network-optimizer',
    demo: null,
    resumeBullets: [
      'Formulated a two-echelon capacitated facility location MILP for a simulated Eastern-India FMCG network: 2 plants, 6 candidate hubs, 25 distributors, FTL primary and LTL secondary freight.',
      'Balanced fixed warehouse cost against inbound and outbound freight; the model consolidated to 2 hubs (Ranchi, Dankuni) and cut total landed cost by 11.8% (about ₹1.08 Cr a year); a one-day delivery limit needs 4 hubs and cuts the saving to 6.2%.',
    ],
  },
  {
    id: 'fmcg-milkrun-route-optimizer',
    title: 'Milk-Run Route Optimizer',
    subtitle: 'Secondary Transportation (CVRPTW)',
    year: 2026,
    accent: '#06b6d4',
    glyph: '🚚',
    summary:
      'Clarke-Wright + 2-opt routing coded from scratch: 30 direct trips into 7 milk runs, 63% less distance, every delivery window met.',
    description:
      'Solved a capacitated vehicle routing problem with time windows (CVRPTW) for depot-to-distributor dispatch on simulated data, coding the Clarke-Wright savings heuristic and 2-opt improvement from scratch. Consolidated 30 point-to-point trips into 7 milk runs: distance down from 2,056 km to 768 km (63%) and truck fill up from 19% to 83%, with all 30 stops reached inside their delivery window. The baseline is one truck per customer, so real savings would be smaller.',
    metrics: [
      { value: '63%', label: 'Less Distance' },
      { value: '30 → 7', label: 'Trips → Milk Runs' },
      { value: '19% → 83%', label: 'Truck Fill' },
      { value: '30 / 30', label: 'Delivery Windows Met' },
    ],
    image: { src: '/projects/milk-run.webp', chart: true, alt: 'Route maps before, with 30 direct trips, and after, with 7 milk runs' },
    tech: ['Python', 'Clarke-Wright', '2-opt', 'NumPy'],
    repo: 'https://github.com/addaarrssh/fmcg-milkrun-route-optimizer',
    demo: null,
    resumeBullets: [
      'Solved a capacitated vehicle routing problem with time windows (CVRPTW) for depot-to-distributor dispatch, coding the Clarke-Wright savings heuristic and 2-opt improvement from scratch.',
      'Consolidated 30 point-to-point trips into 7 milk runs: distance down from 2,056 km to 768 km (63%), truck fill up from 19% to 83%, all 30 delivery windows met (simulated data).',
    ],
  },
  {
    id: 'energyshield-ai',
    title: 'EnergyShield AI',
    subtitle: 'Crude-Supply Disruption Planner · ET AI Hackathon 2026',
    year: 2026,
    accent: '#a855f7',
    glyph: '🛢',
    summary:
      'Models refinery-level crude shortfall across six Indian coastal refineries and uses linear programming to plan alternative sourcing and reserve releases.',
    description:
      'Built for the ET AI Hackathon 2026. Models refinery-level crude shortfall across six Indian coastal refineries during a Strait of Hormuz disruption scenario, and uses linear programming (PuLP/CBC) to plan alternative crude sourcing and strategic-reserve releases. Separates observed data from modelled assumptions in an evidence ledger.',
    metrics: [
      { value: '6', label: 'Refinery Nodes' },
      { value: 'LP', label: 'Sourcing Plan' },
      { value: 'FastAPI', label: 'Backend' },
      { value: 'Hackathon', label: 'ET AI 2026' },
    ],
    tech: ['Python', 'PuLP', 'FastAPI', 'React', 'TypeScript'],
    repo: 'https://github.com/addaarrssh/energyshield-ai',
    demo: null,
  },
  {
    id: 'prahari',
    title: 'PRAHARI',
    subtitle: 'Scam Detector · ET AI Hackathon 2026',
    year: 2026,
    accent: '#ef4444',
    glyph: '🛡',
    summary:
      'In-browser scam detector for English, Hindi and Hinglish combining a rule engine with a character-trigram Naive Bayes model; no data leaves the device.',
    description:
      'Built for the ET AI Hackathon 2026: flags digital-arrest and other scam messages in English, Hindi and Hinglish, entirely inside the browser. Two independent detectors (a weighted rule engine and a character-trigram Naive Bayes model) explain each verdict by highlighting suspicious phrases, with explicit false-positive checks on legitimate bank and OTP messages.',
    metrics: [
      { value: '3', label: 'Languages' },
      { value: '2', label: 'Detection Engines' },
      { value: '0', label: 'Data Uploaded' },
      { value: 'Live', label: 'Demo' },
    ],
    tech: ['JavaScript', 'Naive Bayes', 'NLP'],
    repo: 'https://github.com/addaarrssh/prahari',
    demo: 'https://addaarrssh.github.io/prahari/',
  },
  {
    id: 'search-ranking',
    title: 'Search Ranking Model',
    subtitle: 'Learning-to-Rank on MSLR-WEB10K',
    year: 2026,
    accent: '#8b5cf6',
    glyph: '🔍',
    summary: 'XGBoost learning-to-rank model on the MSLR-WEB10K benchmark, reaching NDCG@10 0.558 on held-out queries.',
    description:
      'Built in two stages: a synthetic text version to learn the full ranking workflow (BM25, TF-IDF, relevance labels, ranking metrics), then an XGBoost ranker trained on the MSLR-WEB10K benchmark (111K training pairs) reaching NDCG@10 0.558 on held-out queries.',
    metrics: [
      { value: '0.558', label: 'NDCG@10' },
      { value: '111K', label: 'Training Pairs' },
      { value: 'MSLR', label: 'Benchmark' },
      { value: 'XGBoost', label: 'Ranker' },
    ],
    tech: ['Python', 'XGBoost', 'BM25', 'Learning to Rank'],
    repo: 'https://github.com/addaarrssh/search-ranking-model',
    demo: null,
  },
  {
    id: 'olist-sql',
    title: 'E-commerce SQL Analytics',
    subtitle: 'PostgreSQL on the Olist Marketplace Dataset',
    year: 2026,
    accent: '#14b8a6',
    glyph: '📦',
    summary:
      'PostgreSQL analysis of a Brazilian marketplace: late orders average 2.57 stars against 4.29 for on-time ones, and about 3% of customers buy again.',
    description:
      "PostgreSQL analysis of Brazil's public Olist marketplace dataset, using a relational schema, joins, CTEs and window functions. Late orders average a 2.57 review against 4.29 for on-time ones, only about 3% of customers buy again, and São Paulo is the largest market at R$5.77M of delivered orders.",
    metrics: [
      { value: '2.57 vs 4.29', label: 'Late vs On-Time Rating' },
      { value: '3%', label: 'Repeat Customers' },
      { value: 'R$5.77M', label: 'São Paulo Sales' },
      { value: 'PostgreSQL', label: 'Database' },
    ],
    tech: ['PostgreSQL', 'SQL', 'CTEs', 'Window Functions'],
    repo: 'https://github.com/addaarrssh/olist-sql-commerce-analytics',
    demo: null,
  },
]
