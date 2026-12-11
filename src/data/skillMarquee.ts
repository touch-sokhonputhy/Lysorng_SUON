import type { ProjectCategory } from './content';

export type SkillMarqueeIconId =
  | 'power-bi'
  | 'advanced-excel'
  | 'dax-power-query'
  | 'star-schema'
  | 'python-etl'
  | 'power-apps'
  | 'power-automate'
  | 'sharepoint'
  | 'sap-b1'
  | 'sap-sql'
  | 'financial-modeling'
  | '14-ratios'
  | 'credit-risk'
  | 'scenario-analysis'
  | 'pl-bs'
  | 'ar-ap-aging'
  | 'cfo-cba'
  | 'kpi-storytelling'
  | 'data-security'
  | 'acca-fia';

export interface SkillMarqueeItem {
  id: SkillMarqueeIconId;
  label: string;
  lightColor: string;
  darkColor: string;
  row: 1 | 2;
  category: string;
  projectCategory: ProjectCategory;
  impactSummary: string;
}

/**
 * Row 1 — BI, Automation & Tech Stack (scrolls smoothly right-to-left, 32s linear infinite).
 * Strictly Suon Lysorng's real verified stack across Comin Asia, RMA Group, and IFA.
 */
export const SKILL_MARQUEE_ROW_1: readonly SkillMarqueeItem[] = [
  {
    id: 'power-bi',
    label: 'Microsoft Power BI',
    lightColor: '#D9A700',
    darkColor: '#F2C811',
    row: 1,
    category: 'BI & Tech Stack',
    projectCategory: 'Power BI & Dashboards',
    impactSummary:
      '5-page star-schema SME credit risk dashboard and executive P&L, AR, and HR BI suites.',
  },
  {
    id: 'advanced-excel',
    label: 'Advanced Excel',
    lightColor: '#21A366',
    darkColor: '#21A366',
    row: 1,
    category: 'BI & Tech Stack',
    projectCategory: 'Financial Modeling & Research',
    impactSummary:
      '12-tab dynamic SME financial model (14 ratios, Base/Bull/Bear) and IFA corporate workshops.',
  },
  {
    id: 'dax-power-query',
    label: 'DAX & Power Query',
    lightColor: '#D97706',
    darkColor: '#F59E0B',
    row: 1,
    category: 'BI & Tech Stack',
    projectCategory: 'Power BI & Dashboards',
    impactSummary:
      '35+ custom DAX measures and automated multi-entity Power Query ETL pipelines cutting refresh time by 75%.',
  },
  {
    id: 'star-schema',
    label: 'Star Schema Modeling',
    lightColor: '#3B82F6',
    darkColor: '#60A5FA',
    row: 1,
    category: 'BI & Tech Stack',
    projectCategory: 'Power BI & Dashboards',
    impactSummary:
      'Fact-and-dimension BI architectures consolidating 8 corporate entities across Cambodia, Laos, and Vietnam.',
  },
  {
    id: 'python-etl',
    label: 'Python ETL & Checks',
    lightColor: '#3776AB',
    darkColor: '#4B8BBE',
    row: 1,
    category: 'BI & Tech Stack',
    projectCategory: 'Financial Modeling & Research',
    impactSummary:
      'Automated 12 accounting identity checks across 300 firm-years (Sunrise Institute Data Science Grade A).',
  },
  {
    id: 'power-apps',
    label: 'Microsoft Power Apps',
    lightColor: '#742774',
    darkColor: '#C084FC',
    row: 1,
    category: 'BI & Tech Stack',
    projectCategory: 'Power Platform & SAP',
    impactSummary:
      'Replaced 36 manual paper forms across 8 Comin Asia EPC divisions in Cambodia and Laos with internal portals.',
  },
  {
    id: 'power-automate',
    label: 'Microsoft Power Automate',
    lightColor: '#0066FF',
    darkColor: '#38BDF8',
    row: 1,
    category: 'BI & Tech Stack',
    projectCategory: 'Power Platform & SAP',
    impactSummary:
      'SLA-tracked multi-tier digital approvals orchestrating finance requests directly into SAP Business One.',
  },
  {
    id: 'sharepoint',
    label: 'Microsoft SharePoint',
    lightColor: '#038387',
    darkColor: '#14B8A6',
    row: 1,
    category: 'BI & Tech Stack',
    projectCategory: 'Power Platform & SAP',
    impactSummary:
      'Relational SharePoint data lists and immutable approval audit trails across regional finance teams.',
  },
  {
    id: 'sap-b1',
    label: 'SAP Business One (Service Layer)',
    lightColor: '#0FAAFF',
    darkColor: '#0FAAFF',
    row: 1,
    category: 'BI & Tech Stack',
    projectCategory: 'Power Platform & SAP',
    impactSummary:
      'REST Service Layer API integration posting automated Journal Entries and vendor workflows.',
  },
  {
    id: 'sap-sql',
    label: 'SAP SQL',
    lightColor: '#0D9488',
    darkColor: '#14B8A6',
    row: 1,
    category: 'BI & Tech Stack',
    projectCategory: 'Power Platform & SAP',
    impactSummary:
      'Direct ERP SQL querying for General Ledger, Project P&L, and real-time AR/AP reconciliation.',
  },
] as const;

/**
 * Row 2 — Financial Intelligence & Governance (scrolls smoothly left-to-right, 38s linear infinite).
 */
export const SKILL_MARQUEE_ROW_2: readonly SkillMarqueeItem[] = [
  {
    id: 'financial-modeling',
    label: 'Financial Modeling',
    lightColor: '#21A366',
    darkColor: '#34D399',
    row: 2,
    category: 'Financial Intelligence',
    projectCategory: 'Financial Modeling & Research',
    impactSummary:
      'Dynamic 3-statement and SME credit forecast models benchmarked against NBC, NIS, and World Bank.',
  },
  {
    id: '14-ratios',
    label: '14 Financial Ratios',
    lightColor: '#3B82F6',
    darkColor: '#60A5FA',
    row: 2,
    category: 'Financial Intelligence',
    projectCategory: 'Financial Modeling & Research',
    impactSummary:
      'Liquidity, solvency, profitability, and efficiency scorecard tracking 100 Cambodian SMEs over 300 firm-years.',
  },
  {
    id: 'credit-risk',
    label: 'Credit Risk Scoring',
    lightColor: '#E11D48',
    darkColor: '#F97362',
    row: 2,
    category: 'Financial Intelligence',
    projectCategory: 'Financial Modeling & Research',
    impactSummary:
      'Weighted 4-pillar SME credit risk scorecard (30% LIQ · 25% SOL · 25% PROF · 20% EFF).',
  },
  {
    id: 'scenario-analysis',
    label: 'Scenario Analysis (Base / Bull / Bear)',
    lightColor: '#D9A700',
    darkColor: '#F2C811',
    row: 2,
    category: 'Financial Intelligence',
    projectCategory: 'Financial Modeling & Research',
    impactSummary:
      'FY25–27F stress testing across +8% Base, +15% Bull, and 0% Bear revenue and liquidity cases.',
  },
  {
    id: 'pl-bs',
    label: 'P&L & Balance Sheet',
    lightColor: '#0F766E',
    darkColor: '#10B981',
    row: 2,
    category: 'Financial Intelligence',
    projectCategory: 'Power BI & Dashboards',
    impactSummary:
      'Multi-entity P&L, Gross Profit, EPC Project P&L, and automated General Ledger reporting.',
  },
  {
    id: 'ar-ap-aging',
    label: 'AR / AP Aging',
    lightColor: '#0284C7',
    darkColor: '#38BDF8',
    row: 2,
    category: 'Financial Intelligence',
    projectCategory: 'Power BI & Dashboards',
    impactSummary:
      'Automated Accounts Receivable & Payable aging dashboards tracking DSO and working-capital buffers.',
  },
  {
    id: 'cfo-cba',
    label: 'CFO Cost-Benefit Analysis',
    lightColor: '#D97706',
    darkColor: '#FBBF24',
    row: 2,
    category: 'Financial Intelligence',
    projectCategory: 'Power Platform & SAP',
    impactSummary:
      'Quantified ROI replacing costly third-party ERP add-ons with in-house Microsoft Power Platform systems.',
  },
  {
    id: 'kpi-storytelling',
    label: 'Executive KPI Storytelling',
    lightColor: '#0D9488',
    darkColor: '#14B8A6',
    row: 2,
    category: 'Financial Intelligence',
    projectCategory: 'Power BI & Dashboards',
    impactSummary:
      'Trained 3,000+ IFA students and corporate delegates (EuroCham, THMDehus) in decision-ready BI.',
  },
  {
    id: 'data-security',
    label: 'Data Security & Governance',
    lightColor: '#475569',
    darkColor: '#94A3B8',
    row: 2,
    category: 'Financial Intelligence',
    projectCategory: 'Power Platform & SAP',
    impactSummary:
      'China MOFCOM Data Security certified (No. 24B4048023) and ACAR-ready SharePoint audit governance.',
  },
  {
    id: 'acca-fia',
    label: 'ACCA / FIA (FA1 Passed)',
    lightColor: '#DC2626',
    darkColor: '#F87171',
    row: 2,
    category: 'Financial Intelligence',
    projectCategory: 'Financial Modeling & Research',
    impactSummary:
      'ACCA/FIA FA1 passed at BSA Cambodia alongside BSc in SME Management at LSi Business School.',
  },
] as const;

export const ALL_SKILL_MARQUEE_ITEMS: readonly SkillMarqueeItem[] = [
  ...SKILL_MARQUEE_ROW_1,
  ...SKILL_MARQUEE_ROW_2,
];

export function findSkillMarqueeItemById(
  id: string | null | undefined
): SkillMarqueeItem | null {
  if (!id) return null;
  return ALL_SKILL_MARQUEE_ITEMS.find((item) => item.id === id) ?? null;
}
