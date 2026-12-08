/**
 * Single Source of Truth for Suon Lysorng's Portfolio Content.
 * Every fact below is verified from Section 1. Do not add unverified claims.
 *
 * ASSET SLOTS TO REPLACE (drop files into /public/ and update paths below):
 * 1. CV_URL                — '/docs/Suon-Lysorng-CV.pdf'
 * 2. REPORT_URL            — '/docs/Cambodia-SME-Financial-Intelligence-Report.pdf'
 * 3. REPORT_THUMBNAIL_IMG  — '/images/report-cover-page1.png' (optional first-page thumbnail)
 * 4. PROFILE_IMG           — '/images/profile-suon-lysorng.jpg' (4:5 portrait)
 * 5. HERO_DASHBOARD_IMG    — '/images/hero-powerbi-dashboard.png' (optional real screenshot for hero canvas)
 * 6. PROJECT_SCREENSHOTS   — Per-project real Power BI / Excel / Power Apps screenshots
 * 7. GALLERY[].src         — Four real event & dashboard photos in /public/images/
 * 8. SOCIAL_LINKS          — Uncomment and add verified LinkedIn / GitHub URLs when ready
 */

import type { TechIconKey } from '../components/ui/BrandIcons';

export const CV_URL = '/docs/SUON_LYSORNG_CV.pdf';
export const REPORT_URL = '/docs/Cambodia_SME_Financial_Research_Portfolio.pdf';
export const REPORT_THUMBNAIL_IMG = '';
export const PROFILE_IMG = '/images/4_profile_headshot.jpg';
export const HERO_DASHBOARD_IMG = '';

export const PROJECT_SCREENSHOTS: Record<string, string> = {
  'cambodia-sme-credit-risk': '',
  'epc-sap-automation': '',
  'rma-conglomerate-analytics': '',
  'international-bi-deliverables': '',
};

export interface SocialLink {
  label: string;
  href: string;
}

/**
 * Optional social profiles — rendered ONLY when a valid URL is provided.
 * Uncomment and replace with your verified URLs when ready.
 */
export const SOCIAL_LINKS: SocialLink[] = [
  // { label: 'LinkedIn', href: 'https://www.linkedin.com/in/your-handle' },
  // { label: 'GitHub', href: 'https://github.com/your-handle' },
];

export type ProjectCategory =
  | 'All'
  | 'Financial Modeling & Research'
  | 'Power BI & Dashboards'
  | 'Power Platform & SAP';

export type HeroKpiId = 'students' | 'forms' | 'divisions' | 'turnaround' | 'papers';

export interface HeroKpi {
  id: HeroKpiId;
  value: number;
  suffix: string;
  label: string;
  source: string;
  accentColor: string;
}

export interface ToolStripItem {
  id: string;
  name: string;
  iconKey: TechIconKey;
  brandColor: string;
  category: string;
}

export interface SkillRow {
  tool: string;
  iconKey: TechIconKey;
  pillar: string;
  description: string;
}

export interface PublicationItem {
  id: string;
  title: string;
  authors: string;
  year: string;
  doiUrl: string;
  doiDisplay: string;
  isbn: string;
  publisher: string;
  bookTitle: string;
  bibtex: string;
  apaCitation: string;
}

export interface TeachingItem {
  id: string;
  role: string;
  organization: string;
  location?: string;
  period: string;
  highlightBadge: string;
  summary: string;
  details: { label: string; value: string }[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  period: string;
  category: Exclude<ProjectCategory, 'All'>;
  featured?: boolean;
  summary: string;
  kpis: { label: string; value: string }[];
  highlights: { label: string; text: string }[];
  tags: string[];
  report?: {
    url: string;
    sizeLabel: string;
    thumbnailSrc: string;
  };
}

export interface ProjectScreenshotItem {
  id: string;
  projectId: string;
  title: string;
  caption: string;
  category: Exclude<ProjectCategory, 'All'>;
  period: string;
  src: string;
  expectedFilename: string;
  alt: string;
}

export interface TimelineEntry {
  id: string;
  title: string;
  organization: string;
  location: string;
  period: string;
  startYear: number;
  startMonth: number; // 1-12
  endYear: number;
  endMonth: number; // 1-12
  ongoing?: boolean;
  description?: string;
  track: 'professional' | 'education';
}

export interface GalleryItem {
  id: string;
  title: string;
  location: string;
  caption: string;
  src: string;
  expectedFilename: string;
  alt: string;
  objectPosition?: string;
}

export const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'research', label: 'Research' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Contact' },
] as const;

export const IDENTITY = {
  monogram: 'SL',
  name: 'Suon Lysorng',
  signature: 'Lysorng Suon',
  fullTitle: 'Data Analyst in Finance Division, Comin Asia · Lecturer, Institute of Finance & Accounting (IFA)',
  heroTitle: 'Data Analyst in Finance Division, Comin Asia · Lecturer, IFA',
  valueStatement:
    'Work at the intersection of corporate finance, business intelligence, and enterprise automation.',
  location: 'Phnom Penh, Cambodia',
  credentials: ['Phnom Penh, Cambodia', 'ACCA / FIA (FA1 passed)', 'BSc SME Management'],
  credentialsLine: 'ACCA / FIA (FA1 passed) | BSc SME Management',
  email: 'lysorngsuon@gmail.com',
  phoneDisplay: '(+855) 98 926 775',
  phoneHref: 'tel:+85598926775',
  primaryCtaLabel: 'Download Full CV',
  quote:
    'Data without financial context is just noise. Financial analysis without automated architecture is an operational bottleneck.',
  quoteAttribution: 'Lysorng Suon',
};

/** Real headline KPIs rendered inside the interactive Hero Report Canvas & About metrics. */
export const HERO_KPIS: HeroKpi[] = [
  {
    id: 'students',
    value: 3000,
    suffix: '+',
    label: 'Students Trained',
    source: 'IFA & Corporate Masterclasses',
    accentColor: '#F2C811',
  },
  {
    id: 'forms',
    value: 36,
    suffix: '',
    label: 'Forms Digitized',
    source: 'Comin Asia EPC',
    accentColor: '#3B82F6',
  },
  {
    id: 'divisions',
    value: 8,
    suffix: '',
    label: 'Divisions',
    source: 'Cambodia & Laos',
    accentColor: '#14B8A6',
  },
  {
    id: 'turnaround',
    value: 50,
    suffix: '%',
    label: 'Reporting Time Cut',
    source: 'RMA Multi-Entity BI',
    accentColor: '#21A366',
  },
  {
    id: 'papers',
    value: 2,
    suffix: '',
    label: 'Publications',
    source: 'Editura Universitară',
    accentColor: '#8B5CF6',
  },
];

/** Exact 4 headline metrics for the About section. */
export const METRICS = [
  { id: 'students', value: 3000, suffix: '+', label: 'Students Trained', context: 'IFA & Corporate Masterclasses' },
  { id: 'forms', value: 36, suffix: '', label: 'Forms Digitized', context: 'Comin Asia EPC Modernization' },
  { id: 'divisions', value: 8, suffix: '', label: 'Divisions Transformed', context: 'Cambodia & Laos Operations' },
  { id: 'papers', value: 2, suffix: '', label: 'Published Papers', context: 'Editura Universitară, Romania' },
] as const;

/** Monochrome-to-brand-color Tools Strip. */
export const TOOLS_STRIP: ToolStripItem[] = [
  { id: 'pbi', name: 'Power BI', iconKey: 'power-bi', brandColor: '#F2C811', category: 'BI & DAX' },
  { id: 'excel', name: 'Excel', iconKey: 'excel', brandColor: '#21A366', category: 'Financial Modeling' },
  { id: 'powerapps', name: 'Power Apps', iconKey: 'power-apps', brandColor: '#8B5CF6', category: 'Low-Code' },
  { id: 'powerautomate', name: 'Power Automate', iconKey: 'power-automate', brandColor: '#3B82F6', category: 'Workflows' },
  { id: 'sharepoint', name: 'SharePoint', iconKey: 'sharepoint', brandColor: '#14B8A6', category: 'Data Lists' },
  { id: 'sap', name: 'SAP Business One', iconKey: 'sap', brandColor: '#0FAAFF', category: 'Service Layer API' },
  { id: 'python', name: 'Python', iconKey: 'python', brandColor: '#3776AB', category: 'ETL & Checks' },
  { id: 'sql', name: 'SAP SQL', iconKey: 'sql', brandColor: '#3B82F6', category: 'Querying' },
];

/** The 8 real Comin Asia divisions integrated with Microsoft Power Platform & SAP Business One. */
export const COMIN_ASIA_DIVISIONS = [
  'Finance',
  'Procurement',
  'Inventory',
  'IT',
  'QS',
  'HSEQ',
  'Design & Engineering',
  'Logistics',
] as const;

/** Real Phase 1 Expense Claim Automation flow stages. */
export const EXPENSE_FLOW_STAGES = [
  {
    id: 'power-apps',
    step: '01',
    title: 'Power Apps Form',
    subtitle: 'Digital claim capture',
    iconKey: 'power-apps' as TechIconKey,
    color: '#8B5CF6',
  },
  {
    id: 'power-automate',
    step: '02',
    title: 'Power Automate',
    subtitle: 'Finance approval flow',
    iconKey: 'power-automate' as TechIconKey,
    color: '#3B82F6',
  },
  {
    id: 'sap-api',
    step: '03',
    title: 'SAP B1 Service Layer',
    subtitle: 'REST API integration',
    iconKey: 'sap' as TechIconKey,
    color: '#0FAAFF',
  },
  {
    id: 'journal-entry',
    step: '04',
    title: 'Journal Entry Posted',
    subtitle: 'Automated GL governance',
    iconKey: 'financial-modeling' as TechIconKey,
    color: '#21A366',
  },
] as const;

/** Before/After Reporting Turnaround (strictly reflects the real "reduced by 50%" claim). */
export const REPORTING_TURNAROUND_DATA = [
  { stage: 'Manual Baseline', index: 100, label: '100% baseline' },
  { stage: 'Automated BI', index: 50, label: '50% after (-50%)' },
];

export const ABOUT = {
  title: 'About',
  paragraphs: [
    {
      id: 'p1',
      segments: [
        { text: 'I am a ' },
        { text: 'Data Analyst in the Finance Division at Comin Asia', emphasis: true },
        { text: ' and a ' },
        { text: 'Lecturer in Advanced Excel, Power BI & Data Analytics', emphasis: true },
        { text: ' at the Institute of Finance and Accounting (IFA). Currently pursuing ' },
        { text: 'ACCA / FIA at BSA Cambodia (FA1 passed)', emphasis: true },
        {
          text: ', my focus lies at the intersection of corporate finance, business intelligence, and enterprise automation.',
        },
      ],
    },
    {
      id: 'p2',
      segments: [
        { text: 'At Comin Asia, I lead digital transformation across ' },
        {
          text: '8 business divisions (Finance, Procurement, Inventory, IT, QS, HSEQ, Design & Engineering, and Logistics)',
          emphasis: true,
        },
        {
          text: ' for an Engineering, Procurement, and Construction (EPC) firm spanning Cambodia and Laos. My work replaces expensive SAP add-on modules with modern ',
        },
        {
          text: 'Microsoft Power Platform architectures (Power Apps, Power Automate, SharePoint, Power BI)',
          emphasis: true,
        },
        {
          text: ', integrated into SAP Business One via the Service Layer API for automated Journal Entry posting and workflow governance.',
        },
      ],
    },
    {
      id: 'p3',
      segments: [
        { text: 'As an educator, I have trained ' },
        { text: 'over 3,000 students and professionals', emphasis: true },
        {
          text: ' in project-based courses connecting Financial Modeling, DAX measures, star-schema data modeling, and executive storytelling. My academic research on international trade and higher-education error analysis is published internationally with ',
        },
        { text: 'Editura Universitară in Romania (ISBN 978-606-28-2200-2)', emphasis: true },
        { text: '.' },
      ],
    },
  ],
};

/** Five factual capability pillars + two structured skill tables (no fake proficiency bars). */
export const SKILLS_DATA = {
  title: 'Skills',
  pillars: [
    {
      name: 'Financial Intelligence',
      summary: '14 financial ratios, credit risk scoring, Base/Bull/Bear scenario analysis, AR/AP aging, cost-benefit analysis.',
    },
    {
      name: 'Business Intelligence',
      summary: 'Executive reporting for P&L, Gross Profit, Project P&L, General Ledger, AR/AP, and workforce & C&B scorecards.',
    },
    {
      name: 'Power BI',
      summary: 'Star-schema data modeling, 35+ DAX measures, Power Query pipelines, and interactive KPI reporting.',
    },
    {
      name: 'Data Analytics',
      summary: 'Python ETL pipelines with 12 automated accounting identity checks and multi-entity data reconciliation.',
    },
    {
      name: 'Microsoft Power Platform',
      summary: 'Power Apps, Power Automate, and SharePoint integrated with SAP Business One via the Service Layer API.',
    },
  ],
  tableA: {
    title: 'Financial Modeling & Intelligence',
    subtitle: 'Excel focus',
    rows: [
      {
        tool: '14 Financial Ratios',
        iconKey: 'excel' as TechIconKey,
        pillar: 'Financial Intelligence',
        description: 'Liquidity, solvency, profitability, and efficiency ratio frameworks across 12-tab workbooks.',
      },
      {
        tool: 'Credit Risk Scoring',
        iconKey: 'credit-risk' as TechIconKey,
        pillar: 'Financial Intelligence',
        description: 'SME credit risk tiers and industry heatmaps benchmarked to NBC, NIS, and World Bank data.',
      },
      {
        tool: 'Scenario Analysis (Base / Bull / Bear)',
        iconKey: 'financial-modeling' as TechIconKey,
        pillar: 'Financial Intelligence',
        description: '3-scenario forecasting engines with dynamic sensitivity testing in Advanced Excel.',
      },
      {
        tool: 'P&L & Balance Sheet',
        iconKey: 'excel' as TechIconKey,
        pillar: 'Business Intelligence',
        description: 'Regional P&L, Gross Profit, Project P&L, and General Ledger reporting across subsidiaries.',
      },
      {
        tool: 'AR / AP Aging',
        iconKey: 'financial-modeling' as TechIconKey,
        pillar: 'Business Intelligence',
        description: 'Automated receivables/payables aging schedules and working capital cycle tracking.',
      },
      {
        tool: 'Cost-Benefit Analysis',
        iconKey: 'dax' as TechIconKey,
        pillar: 'Financial Intelligence',
        description: 'CFO-level multi-year cost avoidance and enterprise ROI modeling for SAP digitization.',
      },
      {
        tool: 'ACCA / FIA (FA1 Passed)',
        iconKey: 'credit-risk' as TechIconKey,
        pillar: 'Financial Intelligence',
        description: 'Foundations in financial accounting, management reporting, and international standards at BSA Cambodia.',
      },
    ] as SkillRow[],
  },
  tableB: {
    title: 'Analytics & Low-Code Engineering',
    subtitle: 'Power BI focus',
    rows: [
      {
        tool: 'Microsoft Power BI',
        iconKey: 'power-bi' as TechIconKey,
        pillar: 'Power BI',
        description: 'Executive multi-page dashboards for finance, operations, HR, and compensation & benefits.',
      },
      {
        tool: 'DAX & Power Query',
        iconKey: 'dax' as TechIconKey,
        pillar: 'Power BI',
        description: 'Custom DAX measures (35+ in flagship model) and automated Power Query transformations.',
      },
      {
        tool: 'Star Schema Modeling',
        iconKey: 'star-schema' as TechIconKey,
        pillar: 'Power BI',
        description: 'Dimensional fact-and-dimension modeling for fast, governable multi-entity reporting.',
      },
      {
        tool: 'Python (ETL & Checks)',
        iconKey: 'python' as TechIconKey,
        pillar: 'Data Analytics',
        description: 'Automated ETL pipelines running 12 accounting identity checks (Assets = Liabilities + Equity).',
      },
      {
        tool: 'Power Apps',
        iconKey: 'power-apps' as TechIconKey,
        pillar: 'Microsoft Power Platform',
        description: 'In-house business apps replacing 36 manual forms across 8 EPC divisions at Comin Asia.',
      },
      {
        tool: 'Power Automate',
        iconKey: 'power-automate' as TechIconKey,
        pillar: 'Microsoft Power Platform',
        description: 'Automated finance approval routing and workflow governance across Cambodia and Laos.',
      },
      {
        tool: 'SharePoint',
        iconKey: 'sharepoint' as TechIconKey,
        pillar: 'Microsoft Power Platform',
        description: 'Structured data storage and document governance backing Power Platform applications.',
      },
      {
        tool: 'SAP Business One (Service Layer)',
        iconKey: 'sap' as TechIconKey,
        pillar: 'Microsoft Power Platform',
        description: 'REST API integration posting automated Journal Entries from approved expense claims.',
      },
      {
        tool: 'SAP SQL',
        iconKey: 'sql' as TechIconKey,
        pillar: 'Data Analytics',
        description: 'Direct query extraction from SAP Business One tables into automated Power BI reporting.',
      },
    ] as SkillRow[],
  },
};

export const RESEARCH = {
  title: 'Research & Publications',
  subtitle:
    'Peer-reviewed international book chapters published with Editura Universitară, Romania, complete with DOI verification and BibTeX citations.',
  badge: '2 Papers · 1 Book',
  book: {
    title: 'Digitalization and Knowledge: Ethical Challenges and Impact on Society',
    publisher: 'Editura Universitară, Romania',
    year: '2026',
    isbn: '978-606-28-2200-2',
    doi: '10.5682/9786062822002',
    doiUrl: 'https://doi.org/10.5682/9786062822002',
  },
  papers: [
    {
      id: 'lysorng2026trade',
      title:
        'Romania and Cambodia: A Comparative Analysis of International Trade: Similarities and Differences',
      authors: 'Suon Lysorng, Co-Authors',
      year: '2026',
      doiUrl: 'https://doi.org/10.5682/9786062822002',
      doiDisplay: '10.5682/9786062822002',
      isbn: '978-606-28-2200-2',
      publisher: 'Editura Universitară, Romania',
      bookTitle: 'Digitalization and Knowledge: Ethical Challenges and Impact on Society',
      bibtex: `@incollection{lysorng2026trade,
  title = {Romania and Cambodia: A Comparative Analysis of International Trade: Similarities and Differences},
  author = {Lysorng, Suon and Co-Authors},
  booktitle = {Digitalization and Knowledge: Ethical Challenges and Impact on Society},
  publisher = {Editura Universitar{\\u{a}}},
  year = {2026},
  isbn = {978-606-28-2200-2},
  doi = {10.5682/9786062822002}
}`,
      apaCitation:
        'Lysorng, S., & Co-Authors. (2026). Romania and Cambodia: A Comparative Analysis of International Trade: Similarities and Differences. In Digitalization and Knowledge: Ethical Challenges and Impact on Society (ISBN 978-606-28-2200-2). Editura Universitară, Romania. https://doi.org/10.5682/9786062822002',
    },
    {
      id: 'lysorng2026errors',
      title:
        'Common English Errors Among University Students: A Comparative Analysis of Romania and Cambodia',
      authors: 'Suon Lysorng',
      year: '2026',
      doiUrl: 'https://doi.org/10.5682/9786062822002',
      doiDisplay: '10.5682/9786062822002',
      isbn: '978-606-28-2200-2',
      publisher: 'Editura Universitară, Romania',
      bookTitle: 'Digitalization and Knowledge: Ethical Challenges and Impact on Society',
      bibtex: `@incollection{lysorng2026errors,
  title = {Common English Errors Among University Students: A Comparative Analysis of Romania and Cambodia},
  author = {Lysorng, Suon},
  booktitle = {Digitalization and Knowledge: Ethical Challenges and Impact on Society},
  publisher = {Editura Universitar{\\u{a}}},
  year = {2026},
  isbn = {978-606-28-2200-2},
  doi = {10.5682/9786062822002}
}`,
      apaCitation:
        'Lysorng, S. (2026). Common English Errors Among University Students: A Comparative Analysis of Romania and Cambodia. In Digitalization and Knowledge: Ethical Challenges and Impact on Society (ISBN 978-606-28-2200-2). Editura Universitară, Romania. https://doi.org/10.5682/9786062822002',
    },
  ] as PublicationItem[],
};

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Financial Modeling & Research',
  'Power BI & Dashboards',
  'Power Platform & SAP',
];

/** Flagship Cambodia SME project anatomy (verified numbers only). */
export const SME_PROJECT_ANATOMY = {
  stats: [
    { value: '100', label: 'SMEs Modeled' },
    { value: '300', label: 'Firm-Years' },
    { value: '12', label: 'Excel Tabs' },
    { value: '14', label: 'Financial Ratios' },
    { value: '12', label: 'ETL Checks' },
    { value: '5', label: 'BI Pages' },
    { value: '35+', label: 'DAX Measures' },
  ],
  benchmarks: ['National Bank of Cambodia (NBC)', 'National Institute of Statistics (NIS)', 'World Bank'],
  ratioFamilies: [
    { name: 'Liquidity', scope: 'Short-term obligations & working capital coverage' },
    { name: 'Solvency', scope: 'Leverage, capital structure & debt-service resilience' },
    { name: 'Profitability', scope: 'Operating margin, return on assets & earnings quality' },
    { name: 'Efficiency', scope: 'Asset turnover & cash conversion cycle velocity' },
  ],
  pipeline: [
    {
      step: 'Stage 1',
      title: '12-Tab Excel Financial Model',
      detail: '14 ratios · Base / Bull / Bear scenarios · Sensitivity analysis',
      iconKey: 'excel' as TechIconKey,
    },
    {
      step: 'Stage 2',
      title: 'Python ETL Pipeline',
      detail: '12 automated integrity checks · Accounting identities & cash reconciliation',
      iconKey: 'python' as TechIconKey,
    },
    {
      step: 'Stage 3',
      title: '5-Page Star-Schema Power BI',
      detail: '35+ DAX measures · Credit risk tiers & industry risk heatmaps',
      iconKey: 'power-bi' as TechIconKey,
    },
  ],
};

/** Real international BI deliverables table. */
export const INTERNATIONAL_BI_DELIVERABLES = [
  {
    client: 'Minecorp Australia',
    date: 'Dec 2024',
    deliverable: 'Attrition & Recruitment Dashboard',
    scope: 'Demographic turnover and competency requirements',
  },
  {
    client: 'RMA Laos',
    date: 'Sep 2024',
    deliverable: 'HR & Training Performance Dashboard',
    scope: '7,000+ report listings analyzed',
  },
  {
    client: 'EFG Cambodia',
    date: 'Jun 2024',
    deliverable: 'Compensation & Benefits (C&B) Dashboard',
    scope: 'Payroll integration for real-time overtime & salary distribution',
  },
] as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'cambodia-sme-credit-risk',
    title: 'Cambodia SME Financial Intelligence & Credit Risk Analysis',
    subtitle: 'Flagship Research Portfolio',
    period: 'October 2026',
    category: 'Financial Modeling & Research',
    featured: true,
    summary:
      'Quantitative research portfolio modeling 100 Cambodian SMEs over 300 firm-years, calibrated to National Bank of Cambodia (NBC), National Institute of Statistics (NIS), and World Bank benchmarks.',
    kpis: [
      { value: '100 SMEs', label: '300 firm-years' },
      { value: '14 Ratios', label: '12-tab Excel model' },
      { value: '35+ DAX', label: '5-page Power BI' },
    ],
    highlights: [
      {
        label: '12-Tab Excel Financial Model',
        text: '14 financial ratios (Liquidity, Solvency, Profitability, Efficiency), 3-scenario forecasting engine (Base, Bull, Bear), and dynamic sensitivity analysis.',
      },
      {
        label: 'Python ETL Pipeline',
        text: '12 automated integrity checks enforcing accounting identities (Assets = Liabilities + Equity, Cash Reconciliation).',
      },
      {
        label: '5-Page Star-Schema Power BI Dashboard',
        text: '35+ DAX measures evaluating credit risk tiers, working capital cycles, and industry risk heatmaps.',
      },
    ],
    tags: ['Excel Financial Modeling', 'Power BI', 'DAX', 'Python ETL', 'Credit Risk Scorecards'],
    report: {
      url: REPORT_URL,
      sizeLabel: '1.38 MB',
      thumbnailSrc: REPORT_THUMBNAIL_IMG,
    },
  },
  {
    id: 'epc-sap-automation',
    title: 'EPC Enterprise Digitization & SAP Business One Automation',
    subtitle: 'Enterprise Digital Transformation',
    period: 'Feb 2025 – Present',
    category: 'Power Platform & SAP',
    summary:
      'Modernization of 36 manual and paper-based business forms across 8 departments at Comin Asia (Cambodia & Laos), replacing external SAP add-on licensing with in-house Microsoft Power Platform applications.',
    kpis: [
      { value: '36 Forms', label: 'Digitized in-house' },
      { value: '8 Divisions', label: 'Cambodia & Laos' },
      { value: 'SAP B1 API', label: 'Auto Journal Entries' },
    ],
    highlights: [
      {
        label: 'SAP Service Layer API Integration',
        text: 'Phase 1 Expense Claim Automation with automated finance approval workflows and automatic Journal Entry posting.',
      },
      {
        label: 'CFO Cost-Benefit Analysis',
        text: 'Quantified multi-year cost avoidance and enterprise ROI presented to executive finance leadership.',
      },
      {
        label: 'Regional Financial Dashboards',
        text: 'Automated regional reporting across Cambodia and Laos for P&L, Gross Profit, Project P&L, and AR/AP Aging.',
      },
    ],
    tags: ['Power Apps', 'Power Automate', 'SAP Business One API', 'SharePoint', 'Power BI'],
  },
  {
    id: 'rma-conglomerate-analytics',
    title: 'RMA Cambodia Conglomerate Analytics & Reporting Optimization',
    subtitle: 'Multi-Entity Analytics',
    period: '2023 – 2025',
    category: 'Power BI & Dashboards',
    summary:
      'Dynamic reporting systems for multiple enterprise subsidiaries (AVR, BSP Finance, Comin Khmere/Lao/Vietnam, EFG Cambodia, RMA Automotive). Reduced weekly and monthly reporting turnaround time by 50%.',
    kpis: [
      { value: '-50%', label: 'Reporting turnaround' },
      { value: 'Multi-Entity', label: 'AVR, BSP, EFG, Comin, RMA' },
      { value: '5 Suites', label: 'P&L, AR, GL, Sales, HR' },
    ],
    highlights: [
      {
        label: 'Multi-Entity Consolidation',
        text: 'Unified dynamic reporting covering AVR, BSP Finance, Comin Khmere/Lao/Vietnam, EFG Cambodia, and RMA Automotive.',
      },
      {
        label: '50% Turnaround Reduction',
        text: 'Cut weekly and monthly reporting processing time by 50% via automated Power BI and Excel workflows.',
      },
      {
        label: 'Executive Scorecard Suite',
        text: 'Executive dashboards for P&L, Accounts Receivable, General Ledger, Sales & Marketing, and HR Scorecards.',
      },
    ],
    tags: ['Power BI', 'Excel Pivot/Query', 'Financial Reporting', 'HR Analytics'],
  },
  {
    id: 'international-bi-deliverables',
    title: 'Minecorp Australia, RMA Laos & EFG Compensation Dashboards',
    subtitle: 'International BI Deliverables',
    period: '2024',
    category: 'Power BI & Dashboards',
    summary:
      'Custom BI dashboards delivered for international and regional clients covering workforce attrition, HR training performance across 7,000+ report listings, and real-time payroll compensation analytics.',
    kpis: [
      { value: '3 Clients', label: 'AU · LA · KH' },
      { value: '7,000+', label: 'Report listings (RMA Laos)' },
      { value: 'Real-Time', label: 'C&B payroll analytics' },
    ],
    highlights: [
      {
        label: 'Minecorp Australia (Dec 2024)',
        text: 'Attrition & Recruitment Dashboard examining demographic turnover and competency requirements.',
      },
      {
        label: 'RMA Laos (Sep 2024)',
        text: 'Human Resource and Training Performance Dashboard analyzing 7,000+ report listings.',
      },
      {
        label: 'EFG Cambodia (Jun 2024)',
        text: 'Compensation & Benefits (C&B) Dashboard integrating payroll data for real-time overtime and salary distribution insights.',
      },
    ],
    tags: ['Power BI', 'Workforce Planning', 'C&B Analytics'],
  },
];

export const PROJECT_SCREENSHOT_ITEMS: ProjectScreenshotItem[] = PROJECTS.map((project) => ({
  id: `screenshot-${project.id}`,
  projectId: project.id,
  title: project.title,
  caption: `${project.subtitle} · ${project.kpis.map((k) => k.value).join(' · ')}`,
  category: project.category,
  period: project.period,
  src: PROJECT_SCREENSHOTS[project.id] ?? '',
  expectedFilename: `/public/images/project-${project.id}.png`,
  alt: `${project.title} — ${project.subtitle} screenshot`,
}));

export const TEACHING: TeachingItem[] = [
  {
    id: 'ifa-lecturer',
    role: 'Lecturer & Course Designer: Financial Analytics & BI',
    organization: 'Institute of Finance and Accounting (IFA)',
    location: 'Phnom Penh',
    period: 'May 2023 – Present',
    highlightBadge: '3,000+ students',
    summary:
      'Lead instructor delivering practical courses connecting Accounting & Finance with Business Intelligence, automated reporting, and interactive dashboard storytelling.',
    details: [
      {
        label: 'Curriculum',
        value:
          'Advanced Excel (Pivot Tables, Power Query, Dynamic Arrays), Power BI (DAX metrics, star-schema data modeling), Microsoft Power Platform.',
      },
      {
        label: 'Audiences',
        value:
          '3,000+ Bachelor and Master students, finance managers, accountants, and working industry professionals.',
      },
      {
        label: 'Pedagogy',
        value:
          'Project-based: students build end-to-end automated financial models, executive dashboards, and KPI scorecards from scratch.',
      },
    ],
  },
  {
    id: 'executive-masterclasses',
    role: 'Executive Corporate Masterclasses & Workshops',
    organization: 'European Chamber of Commerce in Cambodia (EuroCham) & THMDehus',
    period: '2023 – Present',
    highlightBadge: 'Corporate Workshops',
    summary:
      'Corporate masterclasses for multinational executives, business owners, and department heads on digital finance optimization and data governance.',
    details: [
      {
        label: 'Partners',
        value: 'European Chamber of Commerce in Cambodia (EuroCham) & THMDehus.',
      },
      {
        label: 'Topics',
        value: 'Digital finance optimization, executive BI reporting, and enterprise data governance.',
      },
    ],
  },
];

export const EXPERIENCE = {
  title: 'Experience & Education',
  subtitle:
    'Concurrent corporate finance & BI roles, university lecturing at IFA, and international academic programs across Cambodia, Japan, and Romania.',
  professional: [
    {
      id: 'comin-asia',
      title: 'Data Analyst in Finance Division',
      organization: 'Comin Asia',
      location: 'Phnom Penh',
      period: 'Feb 2025 – Present',
      startYear: 2025,
      startMonth: 2,
      endYear: 2026,
      endMonth: 12,
      ongoing: true,
      description:
        'Driving digital transformation, Power Platform low-code development, SAP Business One integration, and regional financial reporting across Cambodia and Laos.',
      track: 'professional',
    },
    {
      id: 'ifa-teaching',
      title: 'Lecturer: Excel, Power BI & Data Analytics',
      organization: 'Institute of Finance and Accounting (IFA)',
      location: 'Phnom Penh',
      period: 'May 2023 – Present',
      startYear: 2023,
      startMonth: 5,
      endYear: 2026,
      endMonth: 12,
      ongoing: true,
      description:
        'Designing project-based curricula connecting accounting, financial modeling, and business intelligence for 3,000+ students and professionals.',
      track: 'professional',
    },
    {
      id: 'rma-cambodia',
      title: 'Human Resource Analyst',
      organization: 'RMA Cambodia Group',
      location: 'Phnom Penh',
      period: 'Mar 2023 – Jan 2025',
      startYear: 2023,
      startMonth: 3,
      endYear: 2025,
      endMonth: 1,
      description:
        'Maintained multi-entity reporting dashboards, cutting reporting processing time by 50% across P&L, AR, GL, C&B, and workforce metrics.',
      track: 'professional',
    },
  ] as TimelineEntry[],
  education: [
    {
      id: 'acca-fia',
      title: 'ACCA / FIA / CAT (In Progress, FA1 Passed)',
      organization: 'BSA Cambodia · ACCA Global Pathway',
      location: 'Cambodia',
      period: '2026 – Present',
      startYear: 2026,
      startMonth: 1,
      endYear: 2026,
      endMonth: 12,
      ongoing: true,
      description:
        'Foundations in financial accounting, management reporting, and international accounting standards alongside full-time work.',
      track: 'education',
    },
    {
      id: 'lsi-bsc',
      title: "Bachelor's Degree in SME Management",
      organization: 'LSI Business School',
      location: 'Cambodia',
      period: 'Graduated 2025',
      startYear: 2022,
      startMonth: 1,
      endYear: 2025,
      endMonth: 10,
      track: 'education',
    },
    {
      id: 'erasmus-romania',
      title: 'Erasmus+ Mobility for Higher Education',
      organization: 'Universitatea Dimitrie Cantemir',
      location: 'Târgu Mureș, Romania',
      period: '2025',
      startYear: 2025,
      startMonth: 2,
      endYear: 2025,
      endMonth: 7,
      track: 'education',
    },
    {
      id: 'iatss-japan',
      title: 'Leadership Development Program Graduate',
      organization: 'IATSS Forum',
      location: 'Suzuka, Japan',
      period: '2024',
      startYear: 2024,
      startMonth: 4,
      endYear: 2024,
      endMonth: 8,
      track: 'education',
    },
    {
      id: 'puc-english',
      title: 'Diploma in General English (3-Year, 1,308 Hours)',
      organization: 'Paññāsāstra University of Cambodia (PUC)',
      location: 'Phnom Penh',
      period: 'Graduated 2021',
      startYear: 2021,
      startMonth: 1,
      endYear: 2021,
      endMonth: 12,
      track: 'education',
    },
  ] as TimelineEntry[],
};

export const GALLERY_SECTION = {
  title: 'Gallery',
  intro:
    'Highlights from classroom lectures at IFA, enterprise digital adoption at Comin Asia, and Erasmus+ academic mobility in Romania.',
};

export const GALLERY: GalleryItem[] = [
  {
    id: 'ifa-lecture',
    title: 'IFA Institute Lecture',
    location: 'IFA Institute of Finance & Accounting',
    caption: 'Lecturing Power BI, DAX & Advanced Excel',
    src: '/images/1_ifa_lecture_speaking.jpg',
    expectedFilename: '/public/images/1_ifa_lecture_speaking.jpg',
    alt: 'Suon Lysorng speaking at IFA Institute of Finance and Accounting while lecturing Power BI, DAX, and Advanced Excel',
    objectPosition: 'object-top',
  },
  {
    id: 'digital-finance-transformation',
    title: 'Digital Finance Transformation',
    location: 'Comin Asia Enterprise Adoption',
    caption: 'Presenting Finance Digital Forms on Power Apps',
    src: '/images/2_comin_finance_digital_forms.jpg',
    expectedFilename: '/public/images/2_comin_finance_digital_forms.jpg',
    alt: 'Suon Lysorng presenting Finance Digital Forms built on Microsoft Power Apps at Comin Asia',
    objectPosition: 'object-[50%_20%]',
  },
  {
    id: 'erasmus-romania',
    title: 'Erasmus+ Mobility in Romania',
    location: 'Dimitrie Cantemir University, Târgu Mureș',
    caption: 'International Academic Exchange (2025)',
    src: '/images/3_erasmus_romania_university.jpg',
    expectedFilename: '/public/images/3_erasmus_romania_university.jpg',
    alt: 'Suon Lysorng during Erasmus+ Higher Education Mobility at Dimitrie Cantemir University in Târgu Mureș, Romania',
    objectPosition: 'object-[50%_20%]',
  },
];

export const CONTACT = {
  title: 'Contact',
  headline: 'Direct inquiries & collaboration',
  lead: 'Available for corporate BI advisory, executive analytics training, and academic research collaboration in Phnom Penh and across Southeast Asia.',
};

export const FOOTER = {
  copyright: '© 2026 Suon Lysorng · Hosted on GitHub Pages · Academic & Industry Portfolio',
  trademarkNote: 'Product names and logos are trademarks of their respective owners.',
};
