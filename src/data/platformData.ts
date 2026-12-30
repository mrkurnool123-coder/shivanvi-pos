export interface OutletFormat {
  id: string;
  label: string;
  headline: string;
  description: string;
  image: string;
  imageAlt: string;
  metricValue: string;
  metricLabel: string;
  capabilities: string[];
  workflowNote: string;
  recommendedModules: string[];
}

export interface CaseStudy {
  id: string;
  client: string;
  city: string;
  format: string;
  outlets: string;
  headlineMetric: string;
  metricContext: string;
  before: string;
  change: string;
  outcome: string;
  quote: string;
  author: string;
  role: string;
}

export interface ResourceItem {
  id: string;
  category: 'Demo Guides' | 'Educational Blogs' | 'Video Tutorials' | 'Help Center';
  title: string;
  summary: string;
  meta: string;
  durationOrRead: string;
  chapters?: string[];
  bodyParagraphs?: string[];
}

export interface PricingTier {
  id: 'core' | 'growth' | 'enterprise';
  name: string;
  audience: string;
  inrMonthly: number;
  usdMonthly: number;
  featured?: boolean;
  ctaLabel: string;
  features: string[];
}

export interface JobRole {
  id: string;
  title: string;
  department: 'Engineering' | 'Marketing & Sales' | 'Product' | 'Hospitality Success';
  location: string;
  type: string;
  experience: string;
  summary: string;
  requirements: string[];
  isMarketingPriority?: boolean;
}

export const GENERATED_IMAGES = {
  hero: '/src/assets/images/hero_live_bar_pos_1798325622742.jpg',
  fineDining: '/src/assets/images/outlet_waiter_mobile_1798325625035.jpg',
  cafeQsr: '/src/assets/images/outlet_cafe_qsr_1798291357450.jpg',
  qsrKds: '/src/assets/images/outlet_qsr_kds_1798373449811.jpg',
  barPos: '/src/assets/images/outlet_bar_pos_close_1798325626161.jpg',
  cloudKds: '/src/assets/images/outlet_cloud_kds_1798373449985.jpg',
  hq: '/src/assets/images/about_pos_command_lab_1798325624500.jpg',
};

export interface SocialChannel {
  id: string;
  name: string;
  handle: string;
  purpose: string;
  url: string;
}

export const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    id: 'youtube',
    name: 'YouTube',
    handle: '@ShivanviGlobal',
    purpose: 'POS setup tutorials, KOT routing demos, and GST billing walkthroughs.',
    url: 'https://youtube.com/@ShivanviGlobal',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@shivanviglobal',
    purpose: 'Live bar & restaurant launches, product reels, and partner venue spotlights.',
    url: 'https://instagram.com/shivanviglobal',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    handle: 'Shivanvi POS & Hospitality Tech',
    purpose: 'Enterprise announcements, engineering posts, and Kurnool HQ hiring updates.',
    url: 'https://linkedin.com/company/shivanvi-pos-hospitality-tech',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    handle: 'Shivanvi POS & Hospitality Tech',
    purpose: 'Regional restaurateur communities, webinar replays, and live Q&A sessions.',
    url: 'https://facebook.com/shivanvipos',
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    handle: '@shivanvipos',
    purpose: 'Release notes, GST compliance alerts, and real-time hospitality tech updates.',
    url: 'https://x.com/shivanvipos',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Channel',
    handle: 'Shivanvi Partner Hub',
    purpose: 'Fast feature announcements, training schedules, and support broadcasts.',
    url: 'https://whatsapp.com/channel/shivanvipos',
  },
];

export const HERO_METRICS = [
  { value: '42,000+', label: 'Active Hospitality Outlets' },
  { value: '99.98%', label: 'Measured Billing Uptime (FY26)' },
  { value: '180+', label: 'Cities & Metro Clusters' },
  { value: '14.2M+', label: 'Orders Routed Every Month' },
];

export const OUTLET_FORMATS: OutletFormat[] = [
  {
    id: 'fine-dining',
    label: 'Fine Dining',
    headline: 'Precision floor pacing, course firing, and effortless split settlement.',
    description:
      'Built for high-cover dining rooms where table turn times, captain handoffs, wine cellar tracking, and quiet split billing shape guest loyalty.',
    image: GENERATED_IMAGES.fineDining,
    imageAlt: 'Hospitality server holding a live handheld waiter ordering tablet showing table bill and modifier screen in a busy dining room',
    metricValue: '24% faster',
    metricLabel: 'Average table turn during Friday–Sunday dinner service',
    capabilities: [
      'Interactive multi-zone floor maps with live occupancy timers',
      'Course-wise KOT hold-and-fire routing across hot, cold, and pastry passes',
      'Seat-level split checks, complimentary approvals, and guest folio history',
      'Offline-first local LAN sync so service never pauses during ISP drops',
    ],
    workflowNote: 'Waiters capture orders via handheld tablets; kitchen passes receive time-stamped tickets with allergen highlights.',
    recommendedModules: ['POS System', 'Invoice (GST)', 'Attendo Payroll'],
  },
  {
    id: 'cafes',
    label: 'Cafes',
    headline: 'Modifier speed for peak morning queues and loyalty-first repeat visits.',
    description:
      'Handle oat-milk swaps, espresso shot modifiers, bakery combos, and takeaway QR pickups in under four taps per ticket without slowing baristas.',
    image: GENERATED_IMAGES.cafeQsr,
    imageAlt: 'Minimalist specialty cafe espresso counter with matte black digital ordering terminal and pale oak cabinetry',
    metricValue: '19 sec',
    metricLabel: 'Median counter order-to-KOT time across specialty coffee chains',
    capabilities: [
      'One-tap drink size, milk base, syrup, and bean-roast modifier matrices',
      'Shelf-life alerts for cold-case pastries and daily batch brew waste logs',
      'Integrated SMS and WhatsApp digital receipts with visit-stamp loyalty',
      'Barista shift tips pooling synced directly into Attendo monthly runs',
    ],
    workflowNote: 'Centralized menu control pushes seasonal drinks to every cafe branch simultaneously with localized pricing.',
    recommendedModules: ['POS System', 'Attendo Payroll', 'Stepwise SOPs'],
  },
  {
    id: 'qsr',
    label: 'QSR',
    headline: 'Sub-second counter billing, kitchen token boards, and combo upsells.',
    description:
      'Engineered for high-velocity burger, wrap, pizza, and food-court brands processing 600+ tickets per shift with strict food-cost controls.',
    image: GENERATED_IMAGES.qsrKds,
    imageAlt: 'Quick-service restaurant counter showing a live dual-screen QSR touchscreen POS terminal with combo tiles, contactless card reader, thermal printer, and wall-mounted token pickup board',
    metricValue: '+14.8%',
    metricLabel: 'Average order value lift from automated combo prompts in 90 days',
    capabilities: [
      'Dynamic customer-facing token display boards with real-time prep statuses',
      'Guided combo builder and high-margin add-on prompts on every bill',
      'Aggregator webhook ingestion without manual re-punching of delivery orders',
      'Recipe-level inventory depletion mapped to every fry basket and sauce cup',
    ],
    workflowNote: 'Standardized cashier layouts allow new seasonal staff to bill accurately after a single 20-minute orientation.',
    recommendedModules: ['POS System', 'Invoice (GST)', 'Stepwise SOPs'],
  },
  {
    id: 'bars',
    label: 'Bars',
    headline: 'Peg-level liquor inventory, open tabs, and automated happy-hour pricing.',
    description:
      'Protect pour margins on top-shelf spirits while running effortless bar tabs, table transfers, and scheduled time-band pricing rules.',
    image: GENERATED_IMAGES.barPos,
    imageAlt: 'Modern cocktail bar counter featuring a live touchscreen Bar POS terminal with beverage category tiles, open tab total, receipt printer, and QR pay stand',
    metricValue: '6.2% lower',
    metricLabel: 'Monthly spirit pouring variance after 60 days of peg reconciliation',
    capabilities: [
      'ML-accurate bottle opening, peg tracking, and closing dip-sheet audits',
      'Scheduled happy-hour and ladies-night price matrices that switch automatically',
      'Instant card pre-authorization, cover charge vouchers, and floor-to-bar transfers',
      'Separate excise-ready liquor GST and VAT tax register segregation',
    ],
    workflowNote: 'Barbacks and managers receive automated variance alerts whenever physical stock deviates from theoretical pours.',
    recommendedModules: ['POS System', 'Invoice (GST)', 'Attendo Payroll'],
  },
  {
    id: 'cloud-kitchens',
    label: 'Cloud Kitchens',
    headline: 'Multi-brand order consolidation on a single dispatch screen.',
    description:
      'Run four virtual brands out of one commissary kitchen with unified inventory, rider handoff tracking, and brand-wise P&L visibility.',
    image: GENERATED_IMAGES.cloudKds,
    imageAlt: 'Modern stainless steel cloud kitchen dispatch pass featuring dual widescreen KDS monitors showing multi-brand order tickets, courier dispatch queue, sealed delivery bags, and label printer',
    metricValue: '31% fewer',
    metricLabel: 'Cancelled and delayed dispatch orders after consolidating KDS screens',
    capabilities: [
      'Single-pane aggregator order intake sorted by SLA prep countdown',
      'Brand-wise packaging material tracking and commissary dispatch indents',
      'Real-time rider wait-time logging and automated dispute evidence export',
      'Consolidated multi-brand GST invoices and channel commission reconciliation',
    ],
    workflowNote: 'Every virtual brand maintains independent menus and tax tags while drawing from shared kitchen pantry inventory.',
    recommendedModules: ['POS System', 'Stepwise SOPs', 'Invoice (GST)'],
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'malabar-house',
    client: 'Malabar Hearth Hospitality',
    city: 'Bengaluru & Kochi',
    format: 'Fine Dining & Cocktail Bars',
    outlets: '14 Outlets',
    headlineMetric: '+22% Table Turnover',
    metricContext: 'Measured across weekend dinner shifts within 4 months',
    before: 'Disconnected billing PCs, handwritten bar KOTs, and 45-minute nightly cash reconciliation across 14 properties.',
    change: 'Unified SHIVANVI POS, table-side captain tablets, peg-level bar inventory, and centralized GST Invoice filing.',
    outcome: 'Cut average closing reconciliation to 11 minutes, reduced liquor variance by 5.8%, and lifted weekend covers by 22%.',
    quote:
      'Replacing three legacy tools with SHIVANVI gave our floor managers calm visibility during 280-cover Saturday services. Month-end GST filings that used to take two full days now finish before lunch.',
    author: 'Rohan Nair',
    role: 'Director of Operations, Malabar Hearth Hospitality',
  },
  {
    id: 'roast-grain',
    client: 'Saffron & Bean Roasters',
    city: 'Mumbai, Pune & Delhi NCR',
    format: 'Specialty Cafes & Bakeries',
    outlets: '27 Outlets',
    headlineMetric: '18 Hrs Saved / Week',
    metricContext: 'Administrative payroll & SOP audit hours saved per cluster manager',
    before: 'Attendance sheets arrived via chat photos, causing overtime payroll disputes and missed bakery opening checklists.',
    change: 'Rolled out Attendo biometric payroll sync alongside Stepwise photo-verified opening and food-safety SOP checklists.',
    outcome: 'Payroll accuracy reached 99.6%, shift onboarding sped up by 40%, and hygiene audit compliance hit 98.2% across all 27 cafes.',
    quote:
      'Attendo ended payday escalations overnight. Baristas check their own hours, tips split automatically, and Stepwise shows me which stores completed espresso calibration by 7:15 AM.',
    author: 'Meera Kulkarni',
    role: 'Co-Founder & COO, Saffron & Bean Roasters',
  },
  {
    id: 'urban-wok',
    client: 'Kora Kitchen Collective',
    city: 'Hyderabad & Chennai',
    format: 'Multi-Brand Cloud Kitchens',
    outlets: '9 Hub Kitchens · 28 Brands',
    headlineMetric: '3.9% Food Cost Drop',
    metricContext: 'Net COGS improvement achieved in the first two quarters',
    before: 'Four separate aggregator tablets per pass created double-punched orders, late rider pickups, and blind ingredient leakage.',
    change: 'Consolidated all 28 virtual brands onto SHIVANVI KDS routing, recipe-level stock depletion, and Invoice commission audits.',
    outcome: 'Eliminated missed tickets completely, shaved 4 minutes off average prep time, and recovered ₹4.6L/month in commission & wastage gaps.',
    quote:
      'Our commissary finally runs on numbers instead of guesswork. Every spice pack and delivery carton maps back to real brand-level contribution margin.',
    author: 'Siddharth Reddy',
    role: 'VP of Supply Chain, Kora Kitchen Collective',
  },
];

export const PARTNER_BRANDS = [
  'Malabar Hearth',
  'Saffron & Bean',
  'Kora Collective',
  'Bramwell Brasserie',
  'Veranda House',
  'Nori & Flame',
];

export const RESOURCES: ResourceItem[] = [
  {
    id: 'demo-multi-outlet',
    category: 'Demo Guides',
    title: 'Multi-Outlet Control Center Walkthrough',
    summary: 'How regional directors configure central menus, tax rules, and live outlet dashboards in under 30 minutes.',
    meta: 'Implementation Guide · Product Team',
    durationOrRead: '12 min guide',
    bodyParagraphs: [
      'Scaling from a flagship dining room to 15+ locations requires strict separation between global brand standards and local store flexibility. SHIVANVI uses a three-tier hierarchy: Enterprise Group, Regional Cluster, and Individual Outlet.',
      'Menu managers push core item recipes, HSN tax codes, and modifier trees from the head office once. Local managers retain controlled overrides for approved 86-d (out-of-stock) items and regional weekend specials without altering parent accounting mappings.',
      'Every price update is version-stamped and queued gracefully to offline terminals so active tables retain the price locked when the guest ordered.',
    ],
  },
  {
    id: 'blog-gst-reconciliation',
    category: 'Educational Blogs',
    title: 'Zero-Penalty Hospitality GST Filing: A Practical Playbook',
    summary: 'Structuring SAC codes, composite vs. regular tax regimes, aggregator TCS credits, and monthly GSTR-1 checks.',
    meta: 'Compliance · Updated Q4 2026',
    durationOrRead: '7 min read',
    bodyParagraphs: [
      'Most hospitality GST notices arise from small mismatches between dining-room tax rates, packed bakery HSN items, and e-commerce aggregator statements.',
      'With SHIVANVI Invoice, every menu category carries an immutable tax profile before going live. dine-in, takeaway, and third-party marketplace channels automatically route into clean taxable buckets during billing.',
      'At month-end, finance teams export pre-validated JSON and Excel summaries aligned directly with GSTR-1 and GSTR-3B structures, cutting chartered accountant review time by more than 65%.',
    ],
  },
  {
    id: 'video-kot-routing',
    category: 'Video Tutorials',
    title: 'Setting Up Dual-Pass KOT Routing & Offline LAN Sync',
    summary: 'YouTube channel walkthrough demonstrating bar, grill, and cold-station printer splits plus automatic offline fallback.',
    meta: 'YouTube Channel · SHIVANVI Academy',
    durationOrRead: '08:42 video',
    chapters: [
      '00:00 — Mapping dining zones to kitchen printer IPs',
      '02:15 — Configuring course-wise Hold & Fire triggers',
      '05:10 — Testing offline local LAN billing during ISP disconnect',
      '07:20 — Verifying automatic cloud sync reconciliation logs',
    ],
  },
  {
    id: 'video-attendo-payroll',
    category: 'Video Tutorials',
    title: 'Automating Shift Rosters & Biometric Payroll in Attendo',
    summary: 'Step-by-step video session on importing fingerprint logs, overtime rules, tip pools, and bank payout files.',
    meta: 'YouTube Channel · SHIVANVI Academy',
    durationOrRead: '11:15 video',
    chapters: [
      '00:00 — Connecting biometric terminals and geofenced app punch-in',
      '03:05 — Configuring split shifts and double-pay holiday multipliers',
      '06:40 — Tip pool distribution across front-of-house and kitchen staff',
      '09:30 — Generating statutory PF/ESI registers and bank transfer sheets',
    ],
  },
  {
    id: 'help-stepwise-sops',
    category: 'Help Center',
    title: 'Stepwise SOP Templates: Opening, Hygiene & Closing Audits',
    summary: 'Ready-to-deploy operational checklists with timestamped photo proof for chefs, cashiers, and floor supervisors.',
    meta: 'Help Center · Operations Library',
    durationOrRead: '5 min setup',
    bodyParagraphs: [
      'Consistent guest experience hinges on disciplined opening and closing routines. Stepwise replaces damp paper clipboards with mobile checklists scoped to each employee role.',
      'Critical checkpoints—such as walk-in chiller temperature checks, oil filtration logs, and safe cash drops—require live camera capture so photos cannot be uploaded from old gallery files.',
      'Regional supervisors view exception-only digests each morning, highlighting only missed or overdue items across all outlets.',
    ],
  },
  {
    id: 'blog-menu-engineering',
    category: 'Educational Blogs',
    title: 'Engineering High-Margin Menus With Real-Time Recipe Costing',
    summary: 'Identifying star dishes, slow-moving inventory drains, and supplier price swings before quarterly margins erode.',
    meta: 'Operations Strategy · Insights',
    durationOrRead: '6 min read',
    bodyParagraphs: [
      'A 14% spike in cooking oil or dairy rarely triggers alarm until month-end financial statements close. By then, thousands of underpriced plates have already left the pass.',
      'Pairing POS item velocity with live purchase-invoice ingredient rates highlights contribution margin shifts on the very day a vendor invoice is entered.',
      'Hospitality groups use these weekly quadrant reports to reposition top-margin items, tighten portion specs, and negotiate forward supply contracts with leverage.',
    ],
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'core',
    name: 'Core Outlet',
    audience: 'Independent cafes, bakeries, QSRs, and single-location restaurants.',
    inrMonthly: 1499,
    usdMonthly: 29,
    ctaLabel: 'Select Core Outlet',
    features: [
      'Cloud POS billing with offline LAN sync',
      'Table management & multi-printer KOT routing',
      'GST-compliant Invoice & daily tax reports',
      'UPI, QR Table Pay & card terminal integration',
      '10 staff seats in Stepwise basic checklists',
      'Standard email & chat support (12×7)',
    ],
  },
  {
    id: 'growth',
    name: 'Growth Chain',
    audience: 'Expanding dining rooms, bars, cloud kitchens, and 2–15 outlet brands.',
    inrMonthly: 3999,
    usdMonthly: 69,
    featured: true,
    ctaLabel: 'Select Growth Chain',
    features: [
      'Everything in Core Outlet',
      'Attendo workforce attendance & payroll (up to 75 staff)',
      'Recipe-level inventory & peg-level bar control',
      'Centralized multi-branch menu & price scheduler',
      'Full Stepwise photo-verified SOP & audit suite',
      'Automated GSTR-1 / GSTR-3B export packages',
      'Priority phone & WhatsApp engineering desk (24×7)',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise Global',
    audience: 'Large restaurant groups, hotel F&B divisions, and international franchises.',
    inrMonthly: 9499,
    usdMonthly: 149,
    ctaLabel: 'Select Enterprise',
    features: [
      'Everything in Growth Chain',
      'Unlimited Attendo staff & custom statutory rules',
      'Commissary procurement & inter-branch indenting',
      'Dedicated API webhooks & ERP (SAP / Tally / Zoho) sync',
      'Custom SLA, white-glove data migration & staff training',
      'Dedicated Customer Success Architect & quarterly reviews',
    ],
  },
];

export const JOB_ROLES: JobRole[] = [
  {
    id: 'mkt-regional-growth',
    title: 'Regional Marketing Manager (Hospitality SaaS)',
    department: 'Marketing & Sales',
    location: 'Kurnool HQ / Hyderabad / Vijayawada',
    type: 'Full-Time · Field & Hybrid',
    experience: '3–6 years',
    isMarketingPriority: true,
    summary:
      'Own regional brand awareness, restaurateur roundtable events, partner channel campaigns, and qualified demo pipeline across Andhra Pradesh, Telangana, and metro hubs.',
    requirements: [
      'Proven B2B SaaS, POS, fintech, or hospitality field marketing track record',
      'Comfort coordinating with city F&B associations, culinary expos, and franchise owners',
      'Strong command of campaign ROI, CRM lead scoring, and territory messaging',
    ],
  },
  {
    id: 'mkt-performance-lead',
    title: 'Performance & Growth Marketing Lead',
    department: 'Marketing & Sales',
    location: 'Kurnool HQ (Hybrid)',
    type: 'Full-Time',
    experience: '4–7 years',
    isMarketingPriority: true,
    summary:
      'Scale paid search, YouTube academy acquisition, Instagram/LinkedIn funnels, SEO authority, and conversion optimization driving enterprise demo bookings.',
    requirements: [
      'Hands-on ownership of high-intent B2B search and social demand funnels',
      'Data-driven attribution experience across long multi-outlet sales cycles',
      'Ability to collaborate closely with video producers and product marketers',
    ],
  },
  {
    id: 'mkt-field-executive',
    title: 'Hospitality Territory Executive',
    department: 'Marketing & Sales',
    location: 'Kurnool / Tirupati / Hyderabad / Bengaluru',
    type: 'Full-Time · On-Site',
    experience: '1–4 years',
    isMarketingPriority: true,
    summary:
      'Meet independent restaurant owners, bar operators, and cafe chains directly, deliver tailored live POS demos, and manage smooth onboarding handoffs.',
    requirements: [
      'High energy, consultative selling style, and fluent English, Telugu, or Hindi',
      'Experience pitching software or payment solutions to SMB merchants',
      'Disciplined daily pipeline updates and territory coverage planning',
    ],
  },
  {
    id: 'eng-distributed-systems',
    title: 'Senior Backend Engineer (Sync & Payments)',
    department: 'Engineering',
    location: 'Kurnool HQ / Remote (India)',
    type: 'Full-Time',
    experience: '5+ years',
    summary:
      'Architect conflict-free offline POS sync engines, real-time kitchen dispatch pipelines, and idempotent payment reconciliation ledgers.',
    requirements: [
      'Deep experience in TypeScript/Node.js, Go, or Rust with PostgreSQL at scale',
      'Prior work on offline-first clients, distributed queues, or financial ledgers',
      'Strong ownership of observability, load testing, and zero-downtime releases',
    ],
  },
  {
    id: 'prod-hospitality-designer',
    title: 'Senior Product Designer (Touch POS)',
    department: 'Product',
    location: 'Kurnool HQ',
    type: 'Full-Time · Hybrid',
    experience: '4–7 years',
    summary:
      'Design ultra-fast, glanceable touchscreen billing flows, KDS layouts, and owner analytics used by thousands of cashiers every hour.',
    requirements: [
      'Portfolio demonstrating complex operational tools or point-of-sale interfaces',
      'Strong typographic craft, touch-target ergonomics, and accessibility discipline',
      'Comfort running live usability tests directly inside busy restaurant kitchens',
    ],
  },
  {
    id: 'cs-implementation-arch',
    title: 'Enterprise Onboarding Architect',
    department: 'Hospitality Success',
    location: 'Kurnool / Hyderabad / Bengaluru',
    type: 'Full-Time',
    experience: '3–5 years',
    summary:
      'Guide multi-outlet hospitality chains through menu migration, staff training, GST verification, and go-live cutover weekends.',
    requirements: [
      'Background in restaurant operations, hospitality IT, or SaaS implementations',
      'Methodical project management skills under live launch timelines',
      'Clear executive communication with CFOs, chefs, and store managers',
    ],
  },
];

export const COMPANY_MILESTONES = [
  {
    year: '2019',
    title: 'Founded in Kurnool, AP',
    detail: 'Launched our first offline-resilient bar & restaurant POS engine built right alongside local dining rooms in Andhra Pradesh.',
  },
  {
    year: '2021',
    title: 'Attendo & Invoice Suite',
    detail: 'Expanded into unified hospitality workforce payroll and automated GST-compliant billing across 40+ regional and metro cities.',
  },
  {
    year: '2023',
    title: 'Stepwise & Multi-Brand KDS',
    detail: 'Released photo-verified SOP audits and single-screen cloud kitchen dispatch while growing to a focused team of 40–50 specialists.',
  },
  {
    year: '2026',
    title: 'Global Hospitality Standard',
    detail: 'Powering 42,000+ outlets across India and global markets with instant UPI/card settlement rails and 24×7 engineering support from Kurnool HQ.',
  },
];
