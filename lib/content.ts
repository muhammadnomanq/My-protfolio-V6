export const SITE = {
  ownerName: process.env.NEXT_PUBLIC_OWNER_NAME || 'Muhammad',
  role: 'Business Automation Specialist',
  tagline:
    'I design Google-Sheets-powered and AI-driven systems that replace manual work — from accounting to sales pipelines to real-time dashboards.',
  location: 'Remote · MENA / EU hours',
  email: 'hello@example.com',
};

export const NAV = [
  { href: '/#about', label: 'About' },
  { href: '/#systems', label: 'Systems' },
  { href: '/#case-studies', label: 'Case Studies' },
  { href: '/#work', label: 'Work' },
  {
    href: '/smarthire',
    label: 'SmartHire',
    children: [
      { href: '/smarthire/chatbot', label: 'CV Chatbot' },
      { href: '/smarthire/analyzer', label: 'CV Analyzer' },
      { href: '/smarthire/presence', label: 'Presence Analyzer' },
    ],
  },
  { href: '/ethics', label: 'Ethics' },
  { href: '/#contact', label: 'Contact' },
];

export const SYSTEMS = [
  {
    code: '01',
    title: 'Accounting & Finance',
    description:
      'Auto-generated P&L, cash flow statements, and reconciliation trackers built on Google Sheets and Apps Script — no more manual spreadsheet gymnastics at month-end.',
  },
  {
    code: '02',
    title: 'Sales & Operations',
    description:
      'Central sales databases that consolidate Amazon, Shopify, Facebook Ads, and Meta into a single source of truth — with order-tracking automations on top.',
  },
  {
    code: '03',
    title: 'Real-Time Dashboards',
    description:
      'Custom, embedded dashboards powered by Google Apps Script — KPIs, charts, and drill-downs that refresh live from your operational sheets.',
  },
  {
    code: '04',
    title: 'AI & Hiring Tools',
    description:
      'RAG copilots, CV analyzers, and GitHub-presence checks — practical AI tooling that plugs into real hiring and ops workflows, not shiny demos.',
  },
];

export type CaseStudy = {
  slug: string;
  client: string;
  industry: string;
  title: string;
  summary: string;
  stack: string[];
  metrics: { label: string; value: string }[];
  body: string[];
  image: string;
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'automated-accounting',
    client: 'Mid-size Retailer',
    industry: 'Finance / Retail',
    title: 'Automated Accounting Sheets — P&L and Cash Flow on demand',
    summary:
      'Replaced a 3-day monthly close with a Google-Sheets system that generates Profit & Loss and Cash Flow statements from raw transaction feeds in minutes.',
    stack: ['Google Sheets', 'Apps Script', 'Looker Studio'],
    metrics: [
      { label: 'Close time', value: '3d → 2h' },
      { label: 'Error rate', value: '-94%' },
      { label: 'Entities', value: '6' },
    ],
    body: [
      'The finance team was manually stitching together bank CSVs, invoices, and receipts into separate P&L and cash-flow models for six legal entities. We built a single source of truth: raw transactions flow into a normalized ledger, which drives live P&L and cash-flow dashboards for every entity.',
      'Month-end close dropped from three full days to under two hours. Manual data-entry errors essentially disappeared because the chain of custody from transaction to report is fully traceable.',
    ],
    image: '/images/project-accounting.jpg',
  },
  {
    slug: 'central-sales-database',
    client: 'DTC Brand',
    industry: 'E-commerce',
    title: 'Central sales database for a multi-channel DTC brand',
    summary:
      'Unified Amazon, Shopify, Facebook Ads, and Meta order data into one Google Sheets database — with automated daily refresh and margin-by-channel reporting.',
    stack: ['Google Sheets', 'Apps Script', 'Amazon SP-API', 'Meta Ads API'],
    metrics: [
      { label: 'Channels unified', value: '4' },
      { label: 'Rows / day', value: '12k+' },
      { label: 'Reporting lag', value: 'T+1 → live' },
    ],
    body: [
      'The brand was pulling reports from four separate platforms every morning, pasting them into one mega-sheet by hand. We replaced all of that with a scheduled Apps Script pipeline that hits each platform\'s API nightly and appends to a central sales database.',
      'Leadership now opens a single tab and sees revenue, units, spend, and margin by channel — live. The team got 10+ hours back per week, and ad-spend decisions are now based on same-day data instead of yesterday\'s.',
    ],
    image: '/images/project-sales-db.jpg',
  },
  {
    slug: 'realtime-dashboard',
    client: 'Growing SaaS',
    industry: 'SaaS / Ops',
    title: 'Real-time business dashboard with KPI cards and trends',
    summary:
      'A live KPI dashboard pulling from 5 operational sheets — revenue, sales volume, customer acquisition cost, and campaign performance, all refreshed on demand.',
    stack: ['Google Sheets', 'Apps Script', 'HTML Service', 'Chart.js'],
    metrics: [
      { label: 'KPI widgets', value: '14' },
      { label: 'Refresh time', value: '4s' },
      { label: 'Weekly views', value: '200+' },
    ],
    body: [
      'The leadership team needed a single page they could open at any moment and know the state of the business. We built it entirely on Apps Script — no paid BI tool — with KPI cards up top, trend lines for each metric, and drill-down tables below.',
      'Because it\'s driven by the same sheets the team already edits, there\'s no ETL layer to break. Updates to the source data are visible in the dashboard within seconds.',
    ],
    image: '/images/project-dashboard.jpg',
  },
  {
    slug: 'courier-reconciliation',
    client: 'Logistics Partner',
    industry: 'Logistics / Finance',
    title: 'CN reconciliation tracker — closing the courier billing gap',
    summary:
      'Automated reconciliation of courier-network (CN) invoices against internal shipment records — flagging discrepancies, refund opportunities, and billing errors.',
    stack: ['Google Sheets', 'Apps Script', 'Conditional formatting'],
    metrics: [
      { label: 'Invoices reconciled', value: '8k/mo' },
      { label: 'Recovered revenue', value: '$14k/mo' },
      { label: 'Manual review', value: '-78%' },
    ],
    body: [
      'Courier invoices and internal shipment records rarely match — different rounding, surcharges, and missing deliveries add up fast. The finance team was manually spot-checking a sample and accepting the rest. We built a reconciliation tracker that compares every line against internal records and flags variances, with reconciliation-rate charts on top.',
      'Within three months, the team had recovered enough in billing corrections to cover the entire build cost — and the manual-review load dropped by 78%.',
    ],
    image: '/images/project-cn.jpg',
  },
  {
    slug: 'order-tracking-automation',
    client: 'B2B Distributor',
    industry: 'Operations',
    title: 'Order tracking automation with payment verification',
    summary:
      'Live order-status tracker that auto-verifies payments against bank feeds and moves orders through Pending → Paid → Fulfilled without human touches.',
    stack: ['Google Sheets', 'Apps Script', 'Webhook integrations'],
    metrics: [
      { label: 'Orders / week', value: '1,200+' },
      { label: 'Verification time', value: '6h → instant' },
      { label: 'Disputes', value: '-40%' },
    ],
    body: [
      'The ops team was manually matching bank transfers to invoice numbers — a process that ran hours late and kept paying customers waiting. We built an Apps Script workflow that reads the bank feed, matches references to order IDs, and flips order status automatically.',
      'Customers now see their orders move to "Paid" within minutes instead of half a day. Dispute volume dropped 40% because the "I paid, where\'s my order?" complaint no longer happens.',
    ],
    image: '/images/project-order.jpg',
  },
  {
    slug: 'inventory-logistics',
    client: 'Multi-warehouse Brand',
    industry: 'Inventory / Logistics',
    title: 'Inventory & logistics command center',
    summary:
      'Multi-warehouse inventory tracker with reorder alerts, stock-level charts, and a packing/receiving workflow — all in Google Sheets.',
    stack: ['Google Sheets', 'Apps Script', 'QR integration'],
    metrics: [
      { label: 'SKUs tracked', value: '2,400' },
      { label: 'Stockouts', value: '-63%' },
      { label: 'Warehouses', value: '3' },
    ],
    body: [
      'The client was running three warehouses on three separate sheets and a WhatsApp group. We consolidated it into one command center: central inventory table, per-warehouse views, reorder-point alerts, and a packing workflow that logs outbound shipments with a QR scan.',
      'Stockouts dropped 63% in the first quarter. The packing team stopped arguing about whose spreadsheet was right, because there\'s only one now.',
    ],
    image: '/images/project-inventory.jpg',
  },
];

export const WORK_GALLERY = [
  {
    title: 'Automated Accounting Sheets',
    tag: 'Finance',
    image: '/images/project-accounting.jpg',
    ratio: 'wide',
  },
  {
    title: 'Real-Time Business Dashboard',
    tag: 'Dashboards',
    image: '/images/project-dashboard.jpg',
    ratio: 'tall',
  },
  {
    title: 'Central Sales Database',
    tag: 'Data',
    image: '/images/project-sales-db.jpg',
    ratio: 'square',
  },
  {
    title: 'CN Reconciliation Tracker',
    tag: 'Logistics',
    image: '/images/project-cn.jpg',
    ratio: 'square',
  },
  {
    title: 'Order Tracking Automation',
    tag: 'Ops',
    image: '/images/project-order.jpg',
    ratio: 'wide',
  },
  {
    title: 'Inventory & Logistics System',
    tag: 'Inventory',
    image: '/images/project-inventory.jpg',
    ratio: 'tall',
  },
  {
    title: 'Custom Dashboard Suite',
    tag: 'Apps Script',
    image: '/images/project-custom-dashboard.jpg',
    ratio: 'square',
  },
  {
    title: 'Apps Script Triggers',
    tag: 'Automation',
    image: '/images/project-custom.jpg',
    ratio: 'square',
  },
  {
    title: 'Apps Script Integrations',
    tag: 'API',
    image: '/images/project-apps-script.jpg',
    ratio: 'wide',
  },
];

export const METRICS = [
  { value: '82%', label: 'Manual-work cut' },
  { value: '30+', label: 'Systems shipped' },
  { value: '4.9/5', label: 'Client rating' },
  { value: '24/7', label: 'Uptime' },
];
