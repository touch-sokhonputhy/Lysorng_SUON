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

export const CV_URL = 'https://lysorngsuon.github.io/assets/docs/SUON_LYSORNG_CV.pdf';
export const CV_LOCAL_FALLBACK = 'docs/SUON_LYSORNG_CV.pdf';
export const REPORT_URL =
  'https://lysorngsuon.github.io/assets/docs/Cambodia_SME_Financial_Research_Portfolio.pdf';
export const REPORT_LOCAL_FALLBACK = 'docs/Cambodia_SME_Financial_Research_Portfolio.pdf';
export const REPORT_THUMBNAIL_IMG = '';
export const PROFILE_IMG = 'https://lysorngsuon.github.io/assets/img/profile.jpg';
export const PROFILE_IMG_FALLBACK = 'assets/aistudio/Mr_Suon_Lysorng_3122866c.png';
export const HERO_DASHBOARD_IMG = '';

export const PROJECT_SCREENSHOTS: Record<string, string> = {
  'cambodia-sme-credit-risk': '',
  'epc-sap-automation': 'assets/aistudio/enterprise_digital_request_form_clean_ae97fccf.png',
  'rma-conglomerate-analytics': '',
  'international-bi-deliverables': '',
};

export interface SocialLink {
  id: 'linkedin' | 'github' | 'doi';
  label: string;
  href: string;
}

export const LINKEDIN_URL = 'https://www.linkedin.com/in/lysorng-suon-563a44244';
export const IFA_LECTURER_PROFILE_URL = 'https://lnkd.in/p/g_3XBHVd'; // Official IFA Lecturer Profile post
export const ROMANIA_AWARD_URL = 'https://lnkd.in/p/gwvSTyv4'; // LSi Business School Second Prize award announcement
export const SEMINAR_LINKEDIN_URL = 'https://lnkd.in/p/e8Rzpktq'; // Official IFA "Beyond ACAR Reporting" seminar post
export const ERASMUS_GRADUATION_URL = 'https://lnkd.in/p/gArKZ8kV'; // Erasmus+ Romania graduation verification post
export const IATSS_COMPLETION_URL = 'https://lnkd.in/p/gfAnetaw'; // IATSS Forum Japan completion & RMA Cambodia recognition
export const ROLLOUT_LINKEDIN_URL = 'https://lnkd.in/p/e6Yf7VJE'; // Comin Khmere to Comin Laos rollout post

export interface OfficialVerificationLink {
  id: 'linkedin-activity' | 'facebook-official';
  platform: 'linkedin' | 'facebook';
  label: string;
  sublabel: string;
  href: string;
}

/**
 * Official Social & Activity Verification links (reassign or link to specific cards anytime).
 */
export const OFFICIAL_SOCIAL_VERIFICATION: OfficialVerificationLink[] = [
  {
    // Verified LinkedIn activity post (Sept 2026) — reassign to a specific card when desired
    id: 'linkedin-activity',
    platform: 'linkedin',
    label: 'LinkedIn Activity Post (Sept 2026)',
    sublabel: 'Official LinkedIn post verification',
    href: 'https://lnkd.in/p/g9RtCYnD',
  },
  {
    // Verified official Facebook post — reassign to a specific card when desired
    id: 'facebook-official',
    platform: 'facebook',
    label: 'Facebook Official Post',
    sublabel: 'Official Facebook post verification',
    href: 'https://m.facebook.com/story.php?story_fbid=pfbid0FBN6sEJVvMLtXvqckjoEhkQgbow92sJboHZGXbcGYvvfNcLwWZ6ztU8NGzBpQyiJl&id=100078671706305&mibextid=CDWPTG',
  },
];

/**
 * Verified professional profiles.
 */
export const SOCIAL_LINKS: SocialLink[] = [
  { id: 'linkedin', label: 'LinkedIn', href: 'https://kh.linkedin.com/in/lysorng-suon-563a44244' },
  { id: 'github', label: 'GitHub', href: 'https://github.com/Lysorngsuon' },
  { id: 'doi', label: 'Publisher DOI', href: 'https://doi.org/10.5682/9786062822002' },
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

export interface PublicationAward {
  badge: string;
  conference: string;
  date: string;
  institution: string;
  paperTitle: string;
  representation: string;
  coordinator: string;
  postUrl?: string;
  postLabel?: string;
  imageSrc?: string;
  imageAlt?: string;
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
  coverImageSrc?: string;
  coverImageAlt?: string;
  coverImageCaption?: string;
  award?: PublicationAward;
}

export interface SpeakingSeminarItem {
  id: string;
  title: string;
  role: string;
  demoTitle: string;
  coSpeakers: string;
  date: string;
  schedule: string;
  organizer: string;
  topics: string[];
  posterSrc: string;
  posterAlt: string;
  externalUrl: string;
  externalLabel: string;
}

export interface ThoughtLeadershipHighlight {
  id: string;
  kind: 'Corporate Training' | 'LinkedIn Article';
  title: string;
  subtitle: string;
  summary: string;
  meta: string;
  href?: string;
  linkLabel?: string;
}

export type CertificationCategory = 'All' | 'Data & AI' | 'BI & Finance' | 'Policy & Tech';

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  detail: string;
  category: Exclude<CertificationCategory, 'All'>;
  certificateNumber?: string;
  imageSrc?: string;
  imageAlt?: string;
}

export interface CivicLeadershipItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  location: string;
  summary: string;
  initiatives: string[];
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
  subtitle: string;
  caption: string;
  summary: string;
  category: Exclude<ProjectCategory, 'All'>;
  period: string;
  src: string;
  expectedFilename: string;
  alt: string;
  kpis: { label: string; value: string }[];
  highlights: { label: string; text: string }[];
  tags: string[];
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
  highlights?: string[];
  linkHref?: string;
  linkLabel?: string;
  externalLink?: boolean;
  imageSrc?: string;
  imageAlt?: string;
  imageFit?: 'cover' | 'contain';
  secondaryImageSrc?: string;
  secondaryImageAlt?: string;
  track: 'professional' | 'education';
}

export type GalleryCategory =
  | 'All'
  | 'Teaching & Speaking'
  | 'Awards & Certifications'
  | 'International Programs'
  | 'Enterprise BI';

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Teaching & Speaking',
  'Awards & Certifications',
  'International Programs',
  'Enterprise BI',
];

export interface GalleryItem {
  id: string;
  title: string;
  location: string;
  caption: string;
  category: Exclude<GalleryCategory, 'All'>;
  src: string;
  fallbackSrc?: string;
  expectedFilename: string;
  alt: string;
  objectPosition?: string;
  fit?: 'cover' | 'contain';
  backdropClass?: string;
  postUrl?: string;
  postLabel?: string;
}

export const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'regional-rollout', label: 'Rollout' },
  { id: 'research', label: 'Research' },
  { id: 'experience', label: 'Experience' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Contact' },
] as const;

export type RolloutModuleCategory = 'All' | 'Transactional Finance' | 'Master Data Governance';

export interface RolloutBlueprintStep {
  step: string;
  region: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
}

export interface RolloutTransformationRow {
  index: string;
  before: string;
  after: string;
  layer: string;
}

export interface RolloutFinanceModule {
  id: string;
  name: string;
  category: Exclude<RolloutModuleCategory, 'All'>;
  status: string;
  workflow: string;
}

export interface RolloutPhotoItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  category: 'Live Power Apps UI' | 'On-Site Laos Rollout';
  caption: string;
  aspect: '16/9' | '4/3';
  fit: 'contain' | 'cover';
}

export const REGIONAL_ROLLOUT = {
  id: 'regional-rollout',
  eyebrow: 'CROSS-BORDER ENTERPRISE ROLLOUT · AUG 2026',
  headline: 'From Comin Khmere (KH) to Comin Laos (LA): Scaling Digital Finance Across Borders',
  subheadline:
    'Expanded a proven Microsoft Power Platform Digital Request Form System from Cambodia to Laos—standardizing enterprise finance workflows, eliminating manual bottlenecks, and establishing audit-ready reporting across two countries.',
  ctaLabel: 'View LinkedIn Rollout Post',
  ctaHref: ROLLOUT_LINKEDIN_URL,
  kpis: [
    {
      id: 'countries',
      value: '2 Countries',
      detail: 'Cambodia (KH) → Laos (LA)',
    },
    {
      id: 'modules',
      value: '9+ Core Finance Modules',
      detail: 'Transactional & Master Data',
    },
    {
      id: 'bottlenecks',
      value: '8 Legacy Bottlenecks Eliminated',
      detail: 'Paperless & Audit-Ready',
    },
    {
      id: 'stack',
      value: '4-Tool Stack',
      detail: 'Power Apps · Power Automate · SharePoint · Power BI',
    },
  ],
  architectureStack: [
    { label: 'Power Apps', role: 'Digital Intake', iconKey: 'power-apps' as TechIconKey },
    { label: 'Power Automate', role: 'Approval Routing', iconKey: 'power-automate' as TechIconKey },
    { label: 'SharePoint', role: 'Audit Trail', iconKey: 'sharepoint' as TechIconKey },
    { label: 'Power BI', role: 'Executive Visibility', iconKey: 'power-bi' as TechIconKey },
  ],
  blueprintSteps: [
    {
      step: 'Step 01',
      region: 'Cambodia (KH)',
      title: 'Comin Khmere · Proven Foundation',
      subtitle: 'Validated Production Deployment',
      description:
        'Built and validated the Digital Finance Forms initiative, digitizing finance & operational requests on Microsoft Power Platform.',
      highlights: [
        'Replaced paper-based finance request workflows across operations',
        'Proven adoption across real daily finance approvals in Cambodia',
      ],
    },
    {
      step: 'Step 02',
      region: 'Architecture',
      title: 'Standardization & Architecture Blueprint',
      subtitle: 'Repeatable Governance Model',
      description:
        'Captured operational lessons and packaged a repeatable, governance-ready workflow model uniting Power Apps intake, Power Automate approval routing, SharePoint audit trails, and Power BI executive visibility.',
      highlights: [
        'Power Apps intake → Power Automate routing',
        'SharePoint audit log → Power BI live reporting',
      ],
    },
    {
      step: 'Step 03',
      region: 'Laos (LA)',
      title: 'Comin Laos · Regional Deployment',
      subtitle: 'On-Site Implementation & Onboarding',
      description:
        'Led on-site executive presentations, live system demos, and team onboarding in Laos to unify regional finance operations.',
      highlights: [
        'Executive alignment & live walk-throughs with Laos leadership',
        'Unified cross-border finance governance across KH & LA entities',
      ],
    },
  ] as RolloutBlueprintStep[],
  transformationMatrix: [
    {
      index: '01',
      before: 'Paper Forms',
      after: 'Standardized digital forms in Power Apps',
      layer: 'Power Apps',
    },
    {
      index: '02',
      before: 'Manual Approval',
      after: 'Automated multi-level approval workflows in Power Automate',
      layer: 'Power Automate',
    },
    {
      index: '03',
      before: 'Email Attachments',
      after: 'Centralized document & data storage in SharePoint',
      layer: 'SharePoint',
    },
    {
      index: '04',
      before: 'Low Visibility',
      after: 'Real-time request status & SLA visibility',
      layer: 'Live Tracking',
    },
    {
      index: '05',
      before: 'Duplicate Data Entry',
      after: 'Single-source structured entry (eliminating re-keying)',
      layer: 'Data Integrity',
    },
    {
      index: '06',
      before: 'Long Approval Cycle',
      after: 'Faster end-to-end approval turnaround',
      layer: 'Workflow SLA',
    },
    {
      index: '07',
      before: 'No Reporting',
      after: 'Live Power BI executive reporting & analytics',
      layer: 'Power BI',
    },
    {
      index: '08',
      before: 'Difficult Audit',
      after: 'Complete, timestamped compliance & audit trail',
      layer: 'Audit Governance',
    },
  ] as RolloutTransformationRow[],
  moduleCategories: [
    'All',
    'Transactional Finance',
    'Master Data Governance',
  ] as RolloutModuleCategory[],
  modules: [
    {
      id: 'expense-claim',
      name: 'Expense Claim',
      category: 'Transactional Finance',
      status: 'KH & LA Live',
      workflow: 'Digital Intake → Automated Approval → Audit Log → Power BI',
    },
    {
      id: 'cash-advance',
      name: 'Cash Advance',
      category: 'Transactional Finance',
      status: 'KH & LA Live',
      workflow: 'Digital Intake → Automated Approval → Audit Log → Power BI',
    },
    {
      id: 'payment-request',
      name: 'Payment Request',
      category: 'Transactional Finance',
      status: 'KH & LA Live',
      workflow: 'Digital Intake → Automated Approval → Audit Log → Power BI',
    },
    {
      id: 'petty-cash-request',
      name: 'Petty Cash Request',
      category: 'Transactional Finance',
      status: 'KH & LA Live',
      workflow: 'Digital Intake → Automated Approval → Audit Log → Power BI',
    },
    {
      id: 'adjustment-request',
      name: 'Adjustment Request',
      category: 'Transactional Finance',
      status: 'KH & LA Live',
      workflow: 'Digital Intake → Automated Approval → Audit Log → Power BI',
    },
    {
      id: 'customer-registration',
      name: 'Customer Registration',
      category: 'Master Data Governance',
      status: 'KH & LA Live',
      workflow: 'Structured Intake → Master Data Approval → SharePoint Registry → Power BI',
    },
    {
      id: 'vendor-registration',
      name: 'Vendor Registration',
      category: 'Master Data Governance',
      status: 'KH & LA Live',
      workflow: 'Structured Intake → Master Data Approval → SharePoint Registry → Power BI',
    },
    {
      id: 'project-registration',
      name: 'Project Registration',
      category: 'Master Data Governance',
      status: 'KH & LA Live',
      workflow: 'Structured Intake → Master Data Approval → SharePoint Registry → Power BI',
    },
    {
      id: 'fixed-asset-registration',
      name: 'Fixed Asset Registration',
      category: 'Master Data Governance',
      status: 'KH & LA Live',
      workflow: 'Structured Intake → Master Data Approval → SharePoint Registry → Power BI',
    },
  ] as RolloutFinanceModule[],
  quote: 'One successful implementation can become the foundation for the next.',
  quoteAuthor: 'Suon Lysorng',
  credits:
    'Delivered with executive sponsorship from Top Management, GM Yvan Bolliet, and Line Manager Kelvin Leong · On-site training & implementation across Comin Khmere & Comin Laos (53+ reactions & 13 comments on LinkedIn).',
  photos: [
    {
      id: 'enterprise-digital-form-ui',
      src: 'assets/aistudio/enterprise_digital_request_form_clean_ae97fccf.png',
      alt: 'Enterprise Digital Request Form Version 3 in Microsoft Power Apps showing Finance, Procurement, Logistics, IT, QS, and HSEQ departments with country selector',
      title: 'Enterprise Digital Request Form (V3 Portal)',
      category: 'Live Power Apps UI',
      caption:
        'Unified multi-department Power Apps hub spanning Finance, Procurement, Logistics, IT, QS, and HSEQ with built-in country switching, Approval Guide, and User Manual.',
      aspect: '16/9',
      fit: 'contain',
    },
    {
      id: 'finance-digital-form-ui',
      src: 'assets/aistudio/finance_digital_request_form_clean_f9880494.png',
      alt: 'Finance Digital Request Form Version 3 in Microsoft Power Apps displaying Expense Claim, Cash Advance, Payment Request, Petty Cash, Customer Register, Project Register, Fixed Asset, and Write-Off modules',
      title: 'Finance Digital Request Form (V3 Suite)',
      category: 'Live Power Apps UI',
      caption:
        'Dedicated Finance App covering Expense Claim, Cash Advance, Payment Request, Petty Cash, Customer & Project Registration, Fixed Assets, Write-Offs, and Investment Forms.',
      aspect: '16/9',
      fit: 'contain',
    },
    {
      id: 'laos-onsite-demo-forms',
      src: 'assets/aistudio/lsi_c6b332fb.jpg',
      alt: 'Suon Lysorng presenting the bilingual English and Lao Finance Digital Forms architecture on-site at Comin Laos',
      title: 'On-Site System Demo — Comin Laos',
      category: 'On-Site Laos Rollout',
      caption:
        'Leading a live bilingual (English & Lao) module deep-dive demonstrating how the proven Comin Khmere Finance Digital Forms scale directly into Comin Laos operations.',
      aspect: '4/3',
      fit: 'contain',
    },
    {
      id: 'laos-onsite-transformation-case',
      src: 'assets/aistudio/lsi2_7cedcd0b.jpg',
      alt: 'Suon Lysorng presenting Why Digital Transformation and the legacy paper-based finance bottlenecks on-site at Comin Laos',
      title: 'Executive Alignment — Why Digital Transformation?',
      category: 'On-Site Laos Rollout',
      caption:
        'Presenting the operational business case to Comin Laos teams—mapping paper-form bottlenecks directly to automated Power Platform workflows and audit-ready reporting.',
      aspect: '4/3',
      fit: 'contain',
    },
  ] as RolloutPhotoItem[],
};

export const IDENTITY = {
  monogram: 'SL',
  name: 'Suon Lysorng',
  signature: 'Lysorng Suon',
  experienceYears: '7+ Years',
  fullTitle: 'Data Analyst in Finance Division, Comin Asia · Lecturer, Institute of Finance & Accounting (IFA)',
  heroTitle: 'Data Analyst in Finance Division, Comin Asia · Lecturer, IFA',
  valueStatement:
    '7+ years in financial & HR analytics, business intelligence, project management, and enterprise digital transformation across Cambodia and Laos.',
  location: 'Phnom Penh, Cambodia',
  credentials: ['7+ Years Experience', 'Phnom Penh, Cambodia', 'ACCA / FIA (FA1 passed)', 'BSc SME Management'],
  credentialsLine: '7+ Years Experience | ACCA / FIA (FA1 passed) | BSc SME Management',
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
    value: 75,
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

/** Before/After Reporting Turnaround (reflects the 75% turnaround time reduction). */
export const REPORTING_TURNAROUND_DATA = [
  { stage: 'Manual Baseline', index: 100, label: '100% baseline' },
  { stage: 'Automated BI', index: 25, label: '25% after (-75%)' },
];

export const ABOUT = {
  title: 'About',
  paragraphs: [
    {
      id: 'p1',
      segments: [
        { text: 'With ' },
        { text: '7+ years of experience in financial & HR analytics, business intelligence, project management, and digital transformation', emphasis: true },
        { text: ', I serve as a ' },
        { text: 'Data Analyst in the Finance Division at Comin Asia', emphasis: true },
        { text: ' (EPC sector across Cambodia & Laos; former Human Resource Analyst) and a ' },
        { text: 'Lecturer in Power BI, Advanced Excel & Data Analytics', emphasis: true },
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
      award: {
        badge: '2nd Prize Winner',
        conference:
          'International Scientific Conference: "Digitalization and Knowledge: Ethical Challenges and Impact on Society"',
        date: 'May 19–20, 2025',
        institution: 'Universitatea Dimitrie Cantemir Târgu-Mureș, Romania',
        paperTitle: 'Romania and Cambodia in Global Trade: Similarities and Differences',
        representation: 'Representing LSi Business School of Cambodia',
        coordinator: 'Scientific Coordinator: Reading univ. dr. Andreea Ignat',
        postUrl: ROMANIA_AWARD_URL,
        postLabel: 'Official Award Post',
        imageSrc: 'images/romania-conference-2nd-prize.png',
        imageAlt:
          'LSi Business School Second Prize Award presentation at Universitatea Dimitrie Cantemir International Scientific Conference in Romania (May 2025)',
      },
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
      coverImageSrc: 'assets/aistudio/image_08462f50.png',
      coverImageAlt:
        'Official Editura Universitară publication listing for Digitalization and knowledge: Ethical challenges and impact on society (ISBN 978-606-28-2200-2, DOI 10.5682/9786062822002)',
      coverImageCaption:
        'Editura Universitară Official Volume Listing · 458 Pages · ISBN 978-606-28-2200-2 · DOI 10.5682/9786062822002',
    },
  ] as PublicationItem[],
};

export const SPEAKING_AND_LEADERSHIP = {
  title: 'Speaking, Seminars & Thought Leadership',
  subtitle:
    'Public financial intelligence seminars, corporate Power BI enablement across Cambodia and Laos, and professional writing on career strategy.',
  featuredSeminar: {
    id: 'ifa-acar-seminar-2026',
    title:
      'Beyond ACAR Reporting — From Financial Statements to Business Intelligence (with AI, Excel & Power BI)',
    role: 'Speaker — Mr. Suon Lysorng (IFA Lecturer)',
    demoTitle: 'Live Demo: Financial Dashboard Reporting & Data Storytelling with Excel',
    coSpeakers:
      'Alongside IFA President Mr. Bun Sundrong, Mr. Ban Sethy (Power BI), and Mr. Mam Chandara (AI for Data Analytics)',
    date: '19 September 2026',
    schedule: 'Saturday, 19 September 2026 · 02:00–05:00 PM',
    organizer: 'Institute of Finance and Accounting (IFA)',
    topics: [
      'Beyond ACAR Reporting',
      'Live Demo: Financial Dashboard Reporting & Data Storytelling with Excel',
      'Power BI Financial Dashboards (Mr. Ban Sethy)',
      'AI for Data Analytics (Mr. Mam Chandara)',
    ],
    posterSrc: 'images/ifa-seminar-beyond-acar-2026.png',
    posterAlt:
      'Official IFA Seminar poster for Beyond ACAR Reporting on Saturday, 19 September 2026 (02:00–05:00 PM) featuring Mr. Suon Lysorng, IFA President Mr. Bun Sundrong, Mr. Ban Sethy, and Mr. Mam Chandara',
    externalUrl: SEMINAR_LINKEDIN_URL,
    externalLabel: 'Official Seminar Post',
  } as SpeakingSeminarItem,
  highlights: [
    {
      id: 'corporate-training-rma-ifa',
      kind: 'Corporate Training',
      title: 'Power BI Corporate Trainer — RMA Laos & IFA Seminars',
      subtitle: 'Regional Corporate Enablement · Cambodia & Laos',
      summary:
        'Delivered practical Power BI corporate training for teams at RMA Laos alongside public and corporate seminars at the Institute of Finance and Accounting (IFA), translating operational and financial datasets into executive decision dashboards.',
      meta: 'Hands-on BI & Analytics Workshops · Multi-Entity Teams',
    },
    {
      id: 'linkedin-networking-article',
      kind: 'LinkedIn Article',
      title: 'The Power of Networking: Why Connections Trump Skills in the Job Market',
      subtitle: 'Published on LinkedIn · Thought Leadership',
      summary:
        'Professional commentary examining how strategic relationship-building complements technical data and finance competencies in accelerating career mobility.',
      meta: '1,772+ LinkedIn Followers · 124 Posts',
      href: LINKEDIN_URL,
      linkLabel: 'View LinkedIn Profile',
    },
  ] as ThoughtLeadershipHighlight[],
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
      'Dynamic reporting systems for multiple enterprise subsidiaries (AVR, BSP Finance, Comin Khmere/Lao/Vietnam, EFG Cambodia, RMA Automotive). Reduced weekly and monthly reporting turnaround time by 75%.',
    kpis: [
      { value: '-75%', label: 'Reporting turnaround' },
      { value: 'Multi-Entity', label: 'AVR, BSP, EFG, Comin, RMA' },
      { value: '5 Suites', label: 'P&L, AR, GL, Sales, HR' },
    ],
    highlights: [
      {
        label: 'Multi-Entity Consolidation',
        text: 'Unified dynamic reporting covering AVR, BSP Finance, Comin Khmere/Lao/Vietnam, EFG Cambodia, and RMA Automotive.',
      },
      {
        label: '75% Turnaround Reduction',
        text: 'Cut weekly and monthly reporting processing time by 75% via automated Power BI and Excel workflows.',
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
  subtitle: project.subtitle,
  caption: `${project.subtitle} · ${project.kpis.map((k) => k.value).join(' · ')}`,
  summary: project.summary,
  category: project.category,
  period: project.period,
  src: PROJECT_SCREENSHOTS[project.id] ?? '',
  expectedFilename: `/public/images/project-${project.id}.png`,
  alt: `${project.title} — ${project.subtitle} preview`,
  kpis: project.kpis,
  highlights: project.highlights,
  tags: project.tags,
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
        'Driving digital transformation across 8 EPC business divisions in Cambodia and Laos, modernizing 36 operational forms with Microsoft Power Platform and SAP Business One Service Layer API integration.',
      highlights: [
        'Conduct statistical trend, pattern, and anomaly analysis across financial, operational, and KPI datasets.',
        'Develop predictive models to forecast project outcomes and enterprise resource needs.',
        'Enforce data governance and management best practices to safeguard data integrity and reporting accuracy.',
        'Featured in Comin Asia\'s "People on the Move" spotlight for digital finance transformation leadership.',
      ],
      track: 'professional',
    },
    {
      id: 'ifa-teaching',
      title: 'Lecturer & Trainer: Power BI, Advanced Excel & Data Analytics',
      organization: 'Institute of Finance and Accounting (IFA)',
      location: 'Phnom Penh',
      period: 'May 2023 – Present',
      startYear: 2023,
      startMonth: 5,
      endYear: 2026,
      endMonth: 12,
      ongoing: true,
      description:
        '7+ years of analytics, BI, project management, and digital transformation expertise translated into project-based Power BI, Advanced Excel & Data Analytics curricula for 3,000+ students and working professionals.',
      highlights: [
        'Course Specialization: Power BI, Advanced Excel, Power Query, Microsoft Power Platform & Power Automate.',
        'Featured speaker at IFA public & corporate financial intelligence seminars including "Beyond ACAR Reporting" (19 Sept 2026).',
      ],
      linkHref: IFA_LECTURER_PROFILE_URL,
      linkLabel: 'Official IFA Post',
      externalLink: true,
      imageSrc: 'images/ifa-lecturer-profile.png',
      imageAlt:
        'Official Institute of Finance and Accounting (IFA) Lecturer Profile poster featuring Mr. Lysorng Suon — 7+ years experience in Power BI, Excel & Analytics',
      imageFit: 'contain',
      track: 'professional',
    },
    {
      id: 'rma-cambodia',
      title: 'Human Resources Analyst',
      organization: 'RMA Group Company Limited',
      location: 'Phnom Penh',
      period: 'Mar 2023 – Feb 2025',
      startYear: 2023,
      startMonth: 3,
      endYear: 2025,
      endMonth: 2,
      description:
        'Maintained multi-entity HR databases and executive BI dashboards across Cambodia, Laos, and Vietnam, reducing weekly and monthly reporting turnaround time by 75%.',
      highlights: [
        'Supported 8 entities across Cambodia, Laos & Vietnam: AVR Cambodia, BSP Finance Cambodia, Comin Khmere, Comin Lao, Comin Vietnam, EFG Cambodia, RMA Cambodia, and RMA Automotive Cambodia.',
        'Built 10 executive dashboards: HR KPI, HR Scorecard, Attrition, Recruitment, C&B, CRM, Learning & Development, Training, Call Center, and Internship.',
        'Maintained regularly updated multi-entity organizational charts across Cambodia and Vietnam and delivered Power BI corporate training in RMA Laos.',
      ],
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
      title: 'Erasmus+ Mobility Graduation — Higher Education (EU-Funded)',
      organization: 'Universitatea Dimitrie Cantemir Târgu-Mureș',
      location: 'Târgu-Mureș, Romania',
      period: 'Mar 2025 – Jun 2025',
      startYear: 2025,
      startMonth: 3,
      endYear: 2025,
      endMonth: 6,
      description:
        'Completed EU-funded Erasmus+ Higher Education Mobility in Romania, receiving official graduation certificate at Universitatea Dimitrie Cantemir and earning 2nd Prize at the International Scientific Conference.',
      linkHref: ERASMUS_GRADUATION_URL,
      linkLabel: 'Verify on LinkedIn',
      externalLink: true,
      imageSrc: 'images/erasmus-romania-graduation.png',
      imageAlt:
        'Suon Lysorng holding official Erasmus+ Mobility Certificate of Participation outside Universitatea Dimitrie Cantemir in Romania (2025)',
      imageFit: 'cover',
      track: 'education',
    },
    {
      id: 'iatss-japan',
      title: 'IATSS Forum Completion Ceremony — 65th Batch (59 Days)',
      organization: 'IATSS Forum · RMA Cambodia Recognition',
      location: 'Suzuka, Japan',
      period: 'May 2024 – Jul 2024',
      startYear: 2024,
      startMonth: 5,
      endYear: 2024,
      endMonth: 7,
      description:
        'Completed the 59-day IATSS Forum Leadership Development Program in Japan (65th Batch), delivering the stage presentation "Project Activities and Outputs" and recognized with the IATSS Forum President, Royal Embassy of Cambodia, and RMA Cambodia.',
      linkHref: IATSS_COMPLETION_URL,
      linkLabel: 'Verify on LinkedIn',
      externalLink: true,
      imageSrc: 'images/iatss-japan-completion-2024.png',
      imageAlt:
        'IATSS Forum 65th Batch Completion Ceremony in Suzuka, Japan with delegates, leadership, and RMA Cambodia recognition (2024)',
      imageFit: 'cover',
      secondaryImageSrc: 'images/iatss-japan-stage-presentation-2024.png',
      secondaryImageAlt:
        'Suon Lysorng presenting Project Activities and Outputs on stage during the IATSS Forum Leadership Program in Japan (2024)',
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

export const CERTIFICATION_CATEGORIES: CertificationCategory[] = [
  'All',
  'Data & AI',
  'BI & Finance',
  'Policy & Tech',
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'mofcom-data-security-2024',
    title: 'Training Course on Data Security for Developing Countries (online)',
    issuer:
      "Ministry of Commerce, People's Republic of China (China Aid) · Development and Education Center of the Cyberspace Administration of China",
    date: 'Oct 14–18, 2024',
    detail: 'Certificate No. 24B4048023 (issued Oct 22, 2024) · Enterprise Data Security & Governance',
    category: 'Policy & Tech',
    certificateNumber: '24B4048023',
    imageSrc: 'images/mofcom-data-security-cert-2024.png',
    imageAlt:
      "Official China Aid Ministry of Commerce Data Security Certificate No. 24B4048023 awarded to Mr. Lysorng Suon (Oct 14–18, 2024, issued Oct 22, 2024)",
  },
  {
    id: 'sunrise-data-science',
    title: 'Data Science (Grade: A)',
    issuer: 'Sunrise Institute',
    date: 'Nov 2024 – Jan 2025',
    detail: 'Python, Data Management & Visualization',
    category: 'Data & AI',
  },
  {
    id: 'asean-dse',
    title: 'ASEAN Data Science Explorers (SAP Analytics Cloud & Build Apps)',
    issuer: 'ASEAN Foundation',
    date: 'Mar 2024',
    detail: 'SAP Analytics Cloud & Code / No-Code Application Development',
    category: 'Data & AI',
  },
  {
    id: 'cambodia-40-literacy',
    title: 'General Data Digital Literacy',
    issuer: 'Cambodia 4.0 Center',
    date: 'Jul 2023',
    detail: 'Data Management, Visualization & Regression Analysis',
    category: 'Data & AI',
  },
  {
    id: 'rma-powerbi-excel',
    title: 'Advanced Microsoft Power BI & Advanced Excel',
    issuer: 'RMA Cambodia',
    date: 'May – Nov 2023',
    detail: 'Enterprise BI Modeling, DAX & Advanced Spreadsheet Automation',
    category: 'BI & Finance',
  },
  {
    id: 'ifa-hrm-powerbi',
    title: 'Human Resources Management Certificate & Power BI for Business Analytics',
    issuer: 'Institute of Finance and Accounting (IFA)',
    date: '2023 – 2024',
    detail: 'HR Management Principles & Power BI for Data and Business Analytics',
    category: 'BI & Finance',
  },
  {
    id: 'unitar-climate',
    title: 'Cities and Climate Change',
    issuer: 'UNITAR / United Nations',
    date: 'Sep 2023',
    detail: 'Urban Sustainability & Climate Policy Foundations',
    category: 'Policy & Tech',
  },
];

export const CERTIFICATIONS_HONORS = CERTIFICATIONS.slice(0, 6);

export const LINKEDIN_ADDITIONAL_CERTIFICATIONS: string[] = [
  'Power BI Financial Reporting & Financial Analysis: A to Z',
  'Business Analytics Foundations: Predictive, Prescriptive, and Experimental Analytics',
  'Executive Diploma in Technology Management',
  'Financial Inclusion — A Research Paradigm',
];

export const CIVIC_LEADERSHIP: CivicLeadershipItem[] = [
  {
    id: 'jci-bod',
    role: 'Member, Board of Directors',
    organization: 'JCI (Junior Chamber International)',
    period: 'Jan 2022 – Jan 2023',
    location: 'Phnom Penh, Cambodia',
    summary:
      'Oversaw local chapter administration, financial integrity, constitutional compliance, and long-term member growth strategies.',
    initiatives: [
      'JCI The Next Program',
      'Businesses Dialogue Committee',
      'JCI Chapter Meetings',
    ],
  },
  {
    id: 'yseali-marine',
    role: 'Fellow — Marine Warriors Workshop',
    organization: 'Young Southeast Asian Leaders Initiative (YSEALI)',
    period: 'Dec 2022 – Jan 2023',
    location: 'Nha Trang, Vietnam',
    summary:
      'Selected regional youth leader participating in cross-border environmental leadership and community impact workshops in Vietnam.',
    initiatives: ['Regional ASEAN Youth Leadership', 'Marine Conservation Action Planning'],
  },
  {
    id: 'us-embassy-ayc',
    role: "Member — Ambassador's Youth Council in Cambodia (AYC)",
    organization: 'U.S. Embassy Cambodia',
    period: 'Dec 2022',
    location: 'Phnom Penh, Cambodia',
    summary:
      'Contributed to monthly policy and youth leadership advisory sessions directly with the U.S. Ambassador to Cambodia.',
    initiatives: ['Monthly Policy Advisory Sessions', 'Youth Leadership Dialogue'],
  },
];

export const GALLERY_SECTION = {
  title: 'Field & BI Gallery',
  intro:
    'Live classroom lecturing, corporate Power BI masterclasses, and digital finance rollout snapshots.',
};

export const GALLERY: GalleryItem[] = [
  {
    id: 'ifa-lecture',
    title: 'IFA Classroom Lecture & Mentoring',
    location: 'Institute of Finance & Accounting (IFA)',
    caption:
      'Project-based lecturing in Microsoft Power BI, DAX modeling, and Advanced Excel for finance professionals and university cohorts.',
    category: 'Teaching & Speaking',
    src: 'https://lysorngsuon.github.io/assets/img/training_ifa.jpg',
    fallbackSrc: 'images/1_ifa_lecture_speaking.jpg',
    expectedFilename: 'https://lysorngsuon.github.io/assets/img/training_ifa.jpg',
    alt: 'Suon Lysorng lecturing Power BI, DAX, and Advanced Excel at the Institute of Finance and Accounting (IFA)',
    objectPosition: 'object-top',
    fit: 'cover',
  },
  {
    id: 'eurocham-corporate-training',
    title: 'EuroCham & Corporate BI Masterclass',
    location: 'EuroCham Cambodia & RMA Regional Teams',
    caption:
      'Hands-on executive Power BI enablement, data governance, and financial dashboard storytelling workshops for corporate teams.',
    category: 'Teaching & Speaking',
    src: 'https://lysorngsuon.github.io/assets/img/training_eurocham.jpg',
    fallbackSrc: 'assets/aistudio/133_b7bbb1a4.jpg',
    expectedFilename: 'https://lysorngsuon.github.io/assets/img/training_eurocham.jpg',
    alt: 'Suon Lysorng leading an executive Power BI corporate training workshop for EuroCham and regional teams',
    objectPosition: 'object-top',
    fit: 'cover',
    postUrl: 'https://lnkd.in/p/gv4REAyb',
    postLabel: 'Verify on LinkedIn',
  },
  {
    id: 'digital-finance-transformation',
    title: 'Digital Finance Transformation Rollout',
    location: 'Comin Asia · Cambodia & Laos',
    caption:
      'Presenting standardized Power Apps Finance Digital Forms and automated approval governance across Comin Khmere and Comin Laos.',
    category: 'Enterprise BI',
    src: 'https://lysorngsuon.github.io/assets/img/digital_finance_transform.jpg',
    fallbackSrc: 'images/2_comin_finance_digital_forms.jpg',
    expectedFilename: 'https://lysorngsuon.github.io/assets/img/digital_finance_transform.jpg',
    alt: 'Suon Lysorng presenting Finance Digital Forms on Microsoft Power Apps at Comin Asia',
    objectPosition: 'object-top',
    fit: 'cover',
    postUrl: ROLLOUT_LINKEDIN_URL,
    postLabel: 'View Rollout Post',
  },
  {
    id: 'powerbi-dashboard-preview',
    title: 'Executive Power BI & Digital Finance Suite',
    location: 'Enterprise Financial Intelligence',
    caption:
      'Live executive reporting architecture unifying star-schema Power BI financial dashboards with Power Platform intake portals.',
    category: 'Enterprise BI',
    src: 'https://lysorngsuon.github.io/assets/img/powerbi_dashboard_preview.jpg',
    fallbackSrc: 'assets/aistudio/enterprise_digital_request_form_clean_ae97fccf.png',
    expectedFilename: 'https://lysorngsuon.github.io/assets/img/powerbi_dashboard_preview.jpg',
    alt: 'Executive Power BI and Enterprise Digital Finance Portal preview built by Suon Lysorng',
    objectPosition: 'object-top',
    fit: 'contain',
    backdropClass: 'bg-[var(--raised)]',
  },
];

export const CONTACT = {
  title: 'Contact',
  headline: 'Direct inquiries & collaboration',
  lead: 'Available for corporate BI advisory, executive analytics training, and academic research collaboration in Phnom Penh and across Southeast Asia.',
};

export const FOOTER = {
  copyright: '© 2026 Suon Lysorng · Academic & Industry Portfolio',
  trademarkNote: 'Product names and logos are trademarks of their respective owners.',
};
