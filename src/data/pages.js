/* ==========================================================================
   pages.js — every address on the site besides the 3D room at "/".
   Plain data with no imports: vite.config.js also reads it at build time to
   give each page its own title, description and sitemap entry.
   ========================================================================== */

export const SITE = 'https://addaarrssh.me'

/* The six projects shown first on the main page; the rest sit behind a button. */
export const FEATURED = [
  'dark-store-blitz',
  'collections-intelligence',
  'code-and-convey',
  'fmcg-network-optimizer',
  'railcross',
  'fmcg-milkrun-route-optimizer',
]

export const rolePages = {
  '/data-science': {
    resumeId: 'datascience',
    label: 'Data Science',
    title: 'Adarsh Sahu — Data Science',
    description: 'Risk models, uncertainty-aware prediction and an ML competition platform, by Adarsh Sahu, NIT Jamshedpur.',
    line: 'I build machine-learning projects end to end, and test them on data they have never seen.',
    featured: ['collections-intelligence', 'railcross', 'code-and-convey', 'search-ranking', 'dark-store-blitz', 'olist-sql'],
  },
  '/supply-chain': {
    resumeId: 'supplychain',
    label: 'Supply Chain',
    title: 'Adarsh Sahu — Supply Chain',
    description: 'Network design, vehicle routing and a live warehouse contest, by Adarsh Sahu, NIT Jamshedpur.',
    line: 'I model distribution networks and delivery routes, and ran a live warehouse contest.',
    featured: ['fmcg-network-optimizer', 'fmcg-milkrun-route-optimizer', 'dark-store-blitz', 'energyshield-ai', 'olist-sql', 'collections-intelligence'],
  },
  '/production': {
    resumeId: 'production',
    label: 'Production',
    title: 'Adarsh Sahu — Production & Operations',
    description: 'Layout, material handling and plant-to-market optimisation, by Adarsh Sahu, NIT Jamshedpur.',
    line: 'I study production engineering, and build models for layout, dispatch and distribution.',
    featured: ['dark-store-blitz', 'fmcg-network-optimizer', 'fmcg-milkrun-route-optimizer', 'energyshield-ai', 'collections-intelligence', 'code-and-convey'],
  },
}

export const caseStudies = {
  '/work/collections-intelligence': {
    projectId: 'collections-intelligence',
    title: 'Which overdue customers should a bank call first?',
    description: 'Case study: two models, one leakage audit and a baseline that was harder to beat than expected.',
    lede: 'A collections team can call only some of its overdue customers. Calling the right 30% reaches 55% of the money that can be recovered.',
    sections: [
      {
        heading: 'The problem',
        body: [
          'Some customers cannot pay. Others can, but will not. A single risk score mixes the two, although one needs a new payment plan and the other needs a phone call.',
          'So I trained two models on a 20,000-account capstone dataset: one for willingness to pay, one for ability to pay.',
        ],
      },
      {
        heading: 'Removing the answers',
        body: [
          'The dataset has 102 columns. Eight of them, such as a ready-made “willingness score”, already contain the outcome in disguise. A model that uses them looks excellent and is useless in practice, so I removed them before training.',
        ],
      },
      {
        heading: 'The result',
        body: [
          'I multiplied the two probabilities by the balance owed and called the highest values first. On 5,000 accounts the models had never seen, the top 30% held 55% of the recoverable money. The 95% interval is 53% to 56%.',
        ],
        image: { src: '/projects/collections.webp', alt: 'Chart of recoverable money reached against accounts called, for the model, largest balance first and random calling' },
        table: {
          head: ['Who gets called', 'Money reached'],
          rows: [['Model order, top 30%', '55%'], ['Largest balances, top 30%', '51%'], ['Random 30%', '30%']],
        },
      },
      {
        heading: 'What surprised me',
        body: [
          'The simple rule was strong. Calling the largest balances first already reaches 51%, so the models add about four points, not twenty-five. Comparing only with random calling would have hidden that.',
          'Logistic regression and XGBoost were also almost tied: 0.737 and 0.732 ROC-AUC for willingness. For a decision that has to be explained to a calling team, I would choose the simpler one.',
        ],
      },
      {
        heading: 'What it does not prove',
        body: [
          'This is a course dataset, not a live bank portfolio. “Recoverable” means the full balance of customers labelled both able and willing to pay, and real collections would recover only part of it. The next step would be a controlled test against the existing call list.',
        ],
      },
    ],
  },
  '/work/dark-store-blitz': {
    projectId: 'dark-store-blitz',
    title: 'Running a warehouse with 44 teams',
    description: 'Case study: designing, building and hosting a live warehouse contest that had to work without the internet.',
    lede: 'Dark Store Blitz is a live contest about warehouse layout and order picking. I designed it, built it and hosted it in November 2026.',
    video: { src: '/projects/dark-store.mp4', poster: '/projects/dark-store.webp', caption: 'Screen recording of a demo game, without sound. The screenshots below are from test games too.' },
    sections: [
      {
        heading: 'The idea',
        body: [
          'Layout and picking are usually taught on paper. I wanted teams to feel the trade-off: stock a store in a hurry, then live with that layout when the orders arrive.',
          'Each team places 24 products on a 10×10 grid. Cold items, chemicals and heavy goods have their own rules. Then timed orders come in, and shorter picking routes score more.',
        ],
        image: { src: '/projects/ds-spectator-stocking-map.webp', alt: 'Spectator view of the store grid while teams stock their shelves' },
      },
      {
        heading: 'Scoring it fairly',
        body: [
          'Every submitted route is compared with the shortest possible route through that team’s own layout, found by a breadth-first search. Nobody has to judge anything by eye.',
          'Later rounds break things on purpose: blocked aisles, one-way aisles and double orders.',
        ],
        image: { src: '/projects/ds-host-order-live.webp', alt: 'Host screen during an order, with the items to pick, a countdown and the teams that have handed in' },
      },
      {
        heading: 'Planning for failure',
        body: [
          'A live event gets one chance. The platform runs offline on a local network and has no npm dependencies. If the server crashes, it restores the running game and nobody has to join again.',
          'I load-tested it with 300 simulated teams. The current version has 71 automated tests.',
        ],
        image: { src: '/projects/ds-host-control-room.webp', alt: 'Organiser control room with round controls, settings and team list' },
      },
      {
        heading: 'On the day',
        body: ['The results file from the event shows how it went.'],
        table: {
          head: ['Event results', ''],
          rows: [['Teams that joined', '44'], ['Teams that submitted at least one order', '32'], ['Picking routes submitted', '492']],
        },
      },
      {
        heading: 'What I would change',
        body: [
          'Twelve teams joined but never submitted an order. The file does not say why. Next time I would add a short practice order before the clock starts, and record where teams stop.',
        ],
      },
    ],
  },
}
