/**
 * 100% Local Client-Side Financial Intelligence Assistant Engine for Suon Lysorng.
 * Zero external AI API calls or API keys required — runs instantaneously on static hosting.
 *
 * Features:
 * - Weighted multi-topic matcher across 8 real profile topics + 4 related domain knowledge cards
 * - Smooth 2-topic blending when visitor questions span multiple areas
 * - Anti-repetition variation pool (3+ varied executive templates per topic)
 * - Multi-turn topic memory for contextual follow-ups ("more details", "what KPIs?", "show tools", "how is it measured?")
 * - Polite off-topic redirect with clickable prompt chips
 */

export type ProfileTopicId =
  | 'comin_finance_role'
  | 'sap_automation'
  | 'laos_rollout'
  | 'power_bi_dax'
  | 'rma_analytics'
  | 'sme_research'
  | 'ifa_teaching'
  | 'contact_collab';

export type DomainTopicId =
  | 'domain_sap_pbi_connect'
  | 'domain_dax_variance_cashflow'
  | 'domain_finance_audit_trails'
  | 'domain_corporate_excel_training';

export type TopicId = ProfileTopicId | DomainTopicId;

export type FollowUpKind = 'kpis' | 'tools' | 'details';

export interface AssistantMetric {
  label: string;
  value: string;
}

export interface AssistantActionLink {
  label: string;
  sectionId?: string;
  href?: string;
}

export interface AssistantConversationState {
  lastTopic: TopicId | null;
  recentTemplateIds: string[];
  turnCount: number;
}

export interface AssistantReply {
  badge: string;
  text: string;
  metrics: AssistantMetric[];
  followUps: string[];
  actionLink?: AssistantActionLink;
  matchedTopics: TopicId[];
  templateId: string;
  isBlended: boolean;
  isFollowUp: boolean;
  isOffTopic: boolean;
  nextState: AssistantConversationState;
}

interface TopicVariant {
  id: string;
  text: string;
  closingPrompt: string;
}

interface TopicDefinition {
  id: TopicId;
  kind: 'profile' | 'domain';
  badge: string;
  shortLabel: string;
  phrases: { text: string; weight: number }[];
  keywords: { text: string; weight: number }[];
  metrics: AssistantMetric[];
  variants: [TopicVariant, TopicVariant, TopicVariant];
  blendSummary: string;
  followUpDetails: string;
  followUpKpis: string;
  followUpTools: string;
  followUps: string[];
  actionLink?: AssistantActionLink;
}

export const STARTER_PROMPTS: readonly string[] = [
  'SAP Business One + Power BI workflow',
  'Cambodia SME Credit Risk research',
  'IFA Power BI & Excel courses',
  'Collaborate on financial analytics',
] as const;

export const INITIAL_ASSISTANT_STATE: AssistantConversationState = {
  lastTopic: null,
  recentTemplateIds: [],
  turnCount: 0,
};

const TOPIC_DEFINITIONS: Record<TopicId, TopicDefinition> = {
  comin_finance_role: {
    id: 'comin_finance_role',
    kind: 'profile',
    badge: 'Comin Asia · Finance Division',
    shortLabel: 'Comin Asia Finance Role',
    phrases: [
      { text: 'comin asia', weight: 5 },
      { text: 'finance division', weight: 5 },
      { text: 'current role', weight: 4.5 },
      { text: 'what does he do', weight: 4.5 },
      { text: 'what do you do', weight: 4.5 },
      { text: 'people on the move', weight: 5 },
      { text: 'cost-benefit', weight: 4 },
      { text: 'acca', weight: 4 },
      { text: 'fia', weight: 3.5 },
      { text: 'about lysorng', weight: 4.5 },
      { text: 'who is suon lysorng', weight: 5 },
      { text: 'who is lysorng', weight: 5 },
    ],
    keywords: [
      { text: 'comin', weight: 3.5 },
      { text: 'role', weight: 2.5 },
      { text: 'position', weight: 2.5 },
      { text: 'job', weight: 2 },
      { text: 'background', weight: 2.5 },
      { text: 'profile', weight: 2.5 },
      { text: 'bio', weight: 2.5 },
      { text: 'credentials', weight: 3 },
      { text: 'cfo', weight: 2.5 },
      { text: 'finance', weight: 1.5 },
      { text: 'analyst', weight: 2 },
      { text: 'epc', weight: 2.5 },
    ],
    metrics: [
      { value: '8 Divisions', label: 'Cambodia & Laos EPC' },
      { value: '36 Forms', label: 'Digitized in-house' },
      { value: 'FA1 Passed', label: 'ACCA / FIA Track' },
    ],
    variants: [
      {
        id: 'comin_role_v1',
        text: 'Since February 2025, Suon Lysorng has served as Data Analyst in the Finance Division at Comin Asia in Phnom Penh. Operating across Cambodia and Laos for an EPC enterprise, he bridges corporate accounting rigor (ACCA / FIA FA1 passed) with predictive modeling, KPI anomaly detection, and Microsoft Power Platform modernization across 8 business divisions.',
        closingPrompt: 'Would you like to inspect his SAP B1 automation pipeline or the CFO cost-benefit ROI?',
      },
      {
        id: 'comin_role_v2',
        text: 'At Comin Asia, Lysorng leads financial intelligence and enterprise digitization from within the Finance Division. Featured in Comin Asia’s "People on the Move" spotlight, he replaces costly third-party ERP add-ons with governed Power Apps, Power Automate, and Power BI workflows spanning Finance, Procurement, Inventory, IT, QS, HSEQ, Engineering, and Logistics.',
        closingPrompt: 'Ask "what KPIs?" for headline impact figures or explore the Cambodia-to-Laos rollout.',
      },
      {
        id: 'comin_role_v3',
        text: 'Lysorng’s mandate in Comin Asia’s Finance Division combines data governance, regional P&L reporting, and low-code ERP automation. Alongside delivering CFO-level cost-benefit analysis and multi-entity dashboards across Cambodia and Laos, he lectures in Power BI and Financial Analytics at IFA.',
        closingPrompt: 'Curious about the tools powering his finance stack or his cross-border Laos deployment?',
      },
    ],
    blendSummary:
      'In his Finance Division role at Comin Asia (Feb 2025–Present), Lysorng drives data governance, predictive finance modeling, and EPC digital transformation across 8 divisions in Cambodia and Laos.',
    followUpDetails:
      'Day-to-day at Comin Asia, Lysorng runs statistical trend and anomaly analysis on financial and operational datasets, builds predictive resource and project forecasts, enforces data governance standards, and authors CFO-level cost-benefit ROI models comparing in-house Power Platform engineering against commercial SAP add-ons.',
    followUpKpis:
      'Key Comin Asia Finance Division outcomes: 36 manual forms digitized in-house, 8 EPC divisions modernized across 2 countries (Cambodia & Laos), 9+ core finance modules unified, and 8 legacy paper-process bottlenecks eliminated with auditable SLA tracking.',
    followUpTools:
      'Comin Asia Finance Division stack: SAP Business One (Service Layer REST API & SAP SQL), Microsoft Power BI (DAX & Star Schema), Power Apps (V3 portals), Power Automate (multi-level approval routing), SharePoint audit vaults, and Advanced Excel.',
    followUps: ['What KPIs?', 'SAP Business One + Power BI workflow', 'Comin Laos Finance rollout'],
    actionLink: { label: 'Jump to About & Experience', sectionId: 'experience' },
  },

  sap_automation: {
    id: 'sap_automation',
    kind: 'profile',
    badge: 'SAP Business One · Power Platform',
    shortLabel: 'SAP B1 & EPC Automation',
    phrases: [
      { text: 'sap business one', weight: 5 },
      { text: 'sap b1', weight: 5 },
      { text: 'service layer', weight: 5 },
      { text: 'journal entry', weight: 4.5 },
      { text: 'power platform', weight: 4 },
      { text: 'power apps', weight: 4 },
      { text: 'power automate', weight: 4 },
      { text: 'expense claim', weight: 4.5 },
      { text: '36 forms', weight: 4.5 },
      { text: 'digital request form', weight: 4.5 },
      { text: 'sap automation', weight: 5 },
      { text: 'sap workflow', weight: 4.5 },
    ],
    keywords: [
      { text: 'sap', weight: 3.8 },
      { text: 'erp', weight: 3 },
      { text: 'automation', weight: 2.5 },
      { text: 'workflow', weight: 2.5 },
      { text: 'workflows', weight: 2.5 },
      { text: 'forms', weight: 2.5 },
      { text: 'sharepoint', weight: 3 },
      { text: 'digitized', weight: 3 },
      { text: 'digitization', weight: 3 },
      { text: 'api', weight: 2.5 },
      { text: 'v3', weight: 2.5 },
      { text: 'approvals', weight: 2.5 },
    ],
    metrics: [
      { value: '36 Forms', label: 'Digitized across 8 divisions' },
      { value: 'SAP B1 API', label: 'Auto Journal Entry posting' },
      { value: '4.2 hrs', label: 'Avg multi-level approval SLA' },
    ],
    variants: [
      {
        id: 'sap_v1',
        text: 'At Comin Asia, Lysorng engineered an end-to-end Microsoft Power Platform architecture replacing 36 paper and manual forms across 8 EPC divisions. Approved Finance requests flow from Power Apps through Power Automate multi-level routing into a locked SharePoint vault, posting automated Journal Entries directly into SAP Business One via the Service Layer REST API—and streaming live telemetry to Power BI.',
        closingPrompt: 'Want to check the exact KPIs, the 6-stage pipeline tools, or how this scaled to Comin Laos?',
      },
      {
        id: 'sap_v2',
        text: 'Instead of paying recurring license fees for heavy third-party SAP add-ons, Lysorng built Comin Asia’s Enterprise Digital Request Form (V3) natively on Power Apps, Power Automate, and SharePoint. Phase 1 Expense Claim Automation validates attachments, routes Teams approvals, archives PDFs for audit governance, and posts structured JVs directly to SAP Business One.',
        closingPrompt: 'Ask "show tools" to see the full 6-layer data flow or "what KPIs?" for operational impact.',
      },
      {
        id: 'sap_v3',
        text: 'The SAP Business One + Power BI workflow unifies digital intake and ledger visibility: Power Apps captures single-source structured entries, Power Automate enforces amount-based approval thresholds, SharePoint preserves timestamped audit trails, SAP B1 Service Layer automates GL posting, and Power BI DAX dashboards track regional P&L, Gross Profit, and AR/AP aging.',
        closingPrompt: 'Would you like to dive deeper into how Power BI connects to SAP B1 or review the Laos rollout?',
      },
    ],
    blendSummary:
      'His SAP Business One & Power Platform architecture digitized 36 manual forms across 8 EPC divisions, automating approvals through Power Apps, Power Automate, SharePoint, and SAP B1 Service Layer API Journal Entry posting.',
    followUpDetails:
      'The 8 modernized divisions cover Finance, Procurement, Inventory, IT, QS, HSEQ, Design & Engineering, and Logistics. By enforcing structured intake fields and mandatory receipt attachments in Power Apps V3, duplicate re-keying disappears before data ever reaches SAP Business One’s General Ledger.',
    followUpKpis:
      'Measured EPC automation KPIs: 36 legacy forms digitized, 8 divisions onboarded across KH & LA, 95% paper elimination across finance vouchers, 4.2-hour average multi-level approval SLA, and multi-year SAP add-on licensing cost avoidance validated in a CFO cost-benefit study.',
    followUpTools:
      'Pipeline architecture stack: (1) Power Apps Canvas V3 intake, (2) Power Automate Cloud Flows + Teams adaptive approvals, (3) SharePoint Lists & PDF Audit Vault, (4) SAP Business One Service Layer REST API + SAP SQL, and (5) Power BI DAX executive scorecards.',
    followUps: ['What KPIs?', 'Show tools', 'How do you connect Power BI to SAP B1?'],
    actionLink: { label: 'Inspect 3D SAP B1 Pipeline', sectionId: 'regional-rollout' },
  },

  laos_rollout: {
    id: 'laos_rollout',
    kind: 'profile',
    badge: 'Cross-Border Rollout · KH → LA',
    shortLabel: 'Comin Laos Finance Rollout',
    phrases: [
      { text: 'comin laos', weight: 5 },
      { text: 'comin khmere', weight: 5 },
      { text: 'laos rollout', weight: 5 },
      { text: 'laos finance', weight: 5 },
      { text: 'cross-border', weight: 4.5 },
      { text: 'cambodia to laos', weight: 5 },
      { text: 'regional rollout', weight: 4.5 },
      { text: 'digital finance', weight: 3.8 },
    ],
    keywords: [
      { text: 'laos', weight: 4.2 },
      { text: 'lao', weight: 3.5 },
      { text: 'rollout', weight: 3.5 },
      { text: 'regional', weight: 2.5 },
      { text: 'bilingual', weight: 3.5 },
      { text: 'modules', weight: 2.5 },
      { text: 'bottlenecks', weight: 3.5 },
      { text: 'paperless', weight: 3 },
      { text: 'vientiane', weight: 3 },
    ],
    metrics: [
      { value: '2 Countries', label: 'Cambodia → Laos' },
      { value: '9+ Modules', label: 'Transactional & Master Data' },
      { value: '8 Bottlenecks', label: 'Legacy pain points removed' },
    ],
    variants: [
      {
        id: 'laos_v1',
        text: 'In August 2026, Lysorng expanded Comin Khmere’s proven Power Platform Finance Digital Forms across borders to Comin Laos. He led on-site executive alignment, bilingual English & Lao system demos, and team onboarding—standardizing 9+ core finance modules and eliminating 8 legacy paper-based bottlenecks.',
        closingPrompt: 'Want the full list of finance modules or the KPIs measured across Cambodia and Laos?',
      },
      {
        id: 'laos_v2',
        text: 'Guided by the principle that "one successful implementation can become the foundation for the next," Lysorng packaged Comin Khmere’s digital finance system into a repeatable cross-border blueprint for Comin Laos. The rollout unified Expense Claims, Cash Advances, Payment Requests, Petty Cash, Adjustments, and 4 Master Data registries under one 4-tool Microsoft stack.',
        closingPrompt: 'Ask "more details" for the before-and-after transformation matrix or "show tools".',
      },
      {
        id: 'laos_v3',
        text: 'Delivered with executive sponsorship from Top Management, GM Yvan Bolliet, and Line Manager Kelvin Leong, the Comin Laos deployment replaced paper vouchers, scattered email attachments, and manual approvals with real-time SLA tracking, timestamped SharePoint audit logs, and live Power BI visibility across both subsidiaries.',
        closingPrompt: 'Would you like to see the 9+ finance modules or how audit trails are governed?',
      },
    ],
    blendSummary:
      'In August 2026, he scaled Comin Khmere’s digital finance blueprint to Comin Laos through on-site bilingual demos, unifying 9+ core finance modules and removing 8 legacy operational bottlenecks.',
    followUpDetails:
      'The 9+ live KH & LA modules span two groups: Transactional Finance (Expense Claim, Cash Advance, Payment Request, Petty Cash Request, Adjustment Request) and Master Data Governance (Customer, Vendor, Project, and Fixed Asset Registration). All 8 legacy bottlenecks—from paper forms and duplicate re-keying to difficult audits—were mapped directly to governed Power Platform controls.',
    followUpKpis:
      'Cross-border rollout KPIs: 2 countries unified (KH01 & LA01), 9+ live finance & master-data modules, 8 legacy bottlenecks eliminated, 4-tool governed stack (Power Apps, Power Automate, SharePoint, Power BI), and bilingual English/Lao operational adoption.',
    followUpTools:
      '4-tool cross-border stack: Power Apps (multi-country selector + bilingual V3 Finance Hub), Power Automate (multi-level approval routing), SharePoint (centralized documents & timestamped audit registry), and Power BI (live cross-border executive reporting).',
    followUps: ['More details', 'What KPIs?', 'SAP Business One + Power BI workflow'],
    actionLink: { label: 'Open Cross-Border Rollout Section', sectionId: 'regional-rollout' },
  },

  power_bi_dax: {
    id: 'power_bi_dax',
    kind: 'profile',
    badge: 'Power BI · DAX & Financial Modeling',
    shortLabel: 'Power BI & DAX Modeling',
    phrases: [
      { text: 'power bi', weight: 4.5 },
      { text: 'star schema', weight: 4.5 },
      { text: 'star-schema', weight: 4.5 },
      { text: 'dax measures', weight: 4.5 },
      { text: 'financial modeling', weight: 4.5 },
      { text: 'financial ratios', weight: 4.5 },
      { text: 'scenario analysis', weight: 4 },
      { text: 'power query', weight: 4 },
      { text: 'p&l', weight: 3.5 },
      { text: 'ar/ap', weight: 4 },
      { text: 'gross profit', weight: 3.5 },
    ],
    keywords: [
      { text: 'dax', weight: 4 },
      { text: 'dashboards', weight: 3 },
      { text: 'dashboard', weight: 3 },
      { text: 'bi', weight: 2.5 },
      { text: 'excel', weight: 2.5 },
      { text: 'modeling', weight: 3 },
      { text: 'ratios', weight: 3 },
      { text: 'aging', weight: 3 },
      { text: 'forecasting', weight: 3 },
      { text: 'python', weight: 2.5 },
      { text: 'etl', weight: 2.8 },
    ],
    metrics: [
      { value: '35+ DAX', label: 'Measures in flagship model' },
      { value: '14 Ratios', label: '12-tab Excel engine' },
      { value: '-75% Time', label: 'Reporting turnaround cut' },
    ],
    variants: [
      {
        id: 'pbi_v1',
        text: 'Power BI and DAX financial modeling sit at the core of Lysorng’s portfolio. He architects star-schema semantic models with 35+ custom DAX measures and automated Power Query pipelines covering regional P&L, Gross Profit, Project P&L, General Ledger, AR/AP aging, and Base/Bull/Bear sensitivity scenarios.',
        closingPrompt: 'Want to explore his 14-ratio SME model, DAX variance modeling patterns, or RMA’s 75% time cut?',
      },
      {
        id: 'pbi_v2',
        text: 'Lysorng combines disciplined accounting structure with modern BI engineering: 12-tab dynamic Excel models (Liquidity, Solvency, Profitability, Efficiency ratios) paired with Python ETL validation (12 accounting identity checks) and multi-page Star-Schema Power BI executive suites.',
        closingPrompt: 'Ask "show tools" for his full analytics stack or ask about DAX cashflow & variance modeling.',
      },
      {
        id: 'pbi_v3',
        text: 'From direct SAP SQL extraction at Comin Asia to multi-entity conglomerate consolidation at RMA Group, Lysorng builds Power BI systems designed for CFO decisions—not static charts. His reporting architectures cut weekly and monthly turnaround time by 75% while enforcing reconcilable accounting identities.',
        closingPrompt: 'Would you like details on SAP-to-Power BI connectivity or his IFA Power BI courses?',
      },
    ],
    blendSummary:
      'On the BI and modeling side, he builds star-schema Power BI suites with 35+ DAX measures, 12-tab Excel engines (14 ratios & Base/Bull/Bear scenarios), and Python ETL identity validation.',
    followUpDetails:
      'Every BI deliverable follows a strict financial engineering discipline: clean dimensional Star Schema (fact tables separated from Date, Entity, Cost Center, and Account dimensions), Power Query transformations for repeatability, 12 automated Python checks verifying Assets = Liabilities + Equity and cash reconciliation, and executive narratives tailored to CFOs.',
    followUpKpis:
      'Modeling & BI benchmarks: 35+ custom DAX measures in his flagship credit risk suite, 14 core financial ratios across 4 families, 12 automated ETL accounting identity checks, 10 executive dashboards delivered at RMA Group, and a 75% reduction in reporting turnaround.',
    followUpTools:
      'Analytics & BI stack: Microsoft Power BI (Star Schema, DAX, Power Query), Advanced Excel (Dynamic Arrays, Pivot Models, 3-scenario engines), SAP SQL, and Python ETL reconciliation pipelines.',
    followUps: ['How do you model DAX variance & cashflow?', 'Cambodia SME Credit Risk research', 'RMA Conglomerate Analytics'],
    actionLink: { label: 'Explore Skills & BI Stack', sectionId: 'skills' },
  },

  rma_analytics: {
    id: 'rma_analytics',
    kind: 'profile',
    badge: 'RMA Group · Multi-Entity Analytics',
    shortLabel: 'RMA Conglomerate Analytics',
    phrases: [
      { text: 'rma group', weight: 5 },
      { text: 'rma cambodia', weight: 5 },
      { text: 'rma laos', weight: 5 },
      { text: 'minecorp', weight: 5 },
      { text: 'efg cambodia', weight: 5 },
      { text: 'bsp finance', weight: 4.5 },
      { text: 'conglomerate analytics', weight: 5 },
      { text: 'reporting turnaround', weight: 4.5 },
      { text: '75%', weight: 4 },
      { text: 'compensation', weight: 3.5 },
    ],
    keywords: [
      { text: 'rma', weight: 4.5 },
      { text: 'conglomerate', weight: 3.5 },
      { text: 'subsidiaries', weight: 3.5 },
      { text: 'multi-entity', weight: 3.8 },
      { text: 'hr', weight: 2.5 },
      { text: 'payroll', weight: 3 },
      { text: 'attrition', weight: 3.5 },
      { text: 'efg', weight: 3.5 },
      { text: 'australia', weight: 3 },
      { text: 'vietnam', weight: 2.5 },
    ],
    metrics: [
      { value: '-75%', label: 'Reporting turnaround cut' },
      { value: '8 Entities', label: 'KH · LA · VN coverage' },
      { value: '10 Dashboards', label: 'Finance, Sales & HR suites' },
    ],
    variants: [
      {
        id: 'rma_v1',
        text: 'At RMA Group (March 2023 – February 2025), Lysorng built consolidated BI and workforce reporting across 8 entities in Cambodia, Laos, and Vietnam—including AVR, BSP Finance, Comin KH/LA/VN, EFG Cambodia, RMA Cambodia, and RMA Automotive—cutting weekly and monthly reporting turnaround time by 75%.',
        closingPrompt: 'Want to hear about his international BI deliverables for Minecorp Australia, RMA Laos, and EFG?',
      },
      {
        id: 'rma_v2',
        text: 'Lysorng’s RMA Conglomerate Analytics work unified 5 executive suites (P&L, AR, GL, Sales & Marketing, and HR Scorecards) alongside 10 specialized HR & operational dashboards covering Attrition, Recruitment, C&B payroll, CRM, L&D, Training, and Call Center KPIs.',
        closingPrompt: 'Ask "more details" for the Australia/Laos/Cambodia deliverables or "what KPIs?" for impact numbers.',
      },
      {
        id: 'rma_v3',
        text: 'Beyond group-wide reporting optimization (-75% processing time), Lysorng delivered bespoke 2024 Power BI suites for Minecorp Australia (Attrition & Recruitment), RMA Laos (HR & Training across 7,000+ report listings plus corporate Power BI training), and EFG Cambodia (real-time Compensation & Benefits payroll analytics).',
        closingPrompt: 'Would you like to compare this with his current SAP Business One work at Comin Asia?',
      },
    ],
    blendSummary:
      'Previously at RMA Group (2023–2025), he consolidated BI across 8 regional entities (KH/LA/VN), reducing reporting turnaround by 75% and shipping bespoke Power BI suites for Minecorp Australia, RMA Laos, and EFG Cambodia.',
    followUpDetails:
      'International 2024 deliverables included: (1) Minecorp Australia (Dec 2024) — Attrition & Recruitment Dashboard tracking demographic turnover and competencies; (2) RMA Laos (Sep 2024) — HR & Training Performance analyzing 7,000+ report listings alongside hands-on corporate Power BI training; and (3) EFG Cambodia (Jun 2024) — real-time C&B payroll overtime and salary analytics.',
    followUpKpis:
      'RMA & international BI KPIs: 75% reduction in weekly/monthly reporting turnaround, 8 subsidiaries supported across 3 countries (KH, LA, VN), 10 executive HR & operational dashboards built, and 7,000+ report listings analyzed for RMA Laos.',
    followUpTools:
      'RMA Analytics stack: Microsoft Power BI, Excel Power Query & Pivot modeling, structured payroll & HRIS consolidation, and executive KPI scorecard design.',
    followUps: ['More details', 'SAP Business One + Power BI workflow', 'IFA Power BI & Excel courses'],
    actionLink: { label: 'View RMA & International Case Studies', sectionId: 'projects' },
  },

  sme_research: {
    id: 'sme_research',
    kind: 'profile',
    badge: 'Research · DOI 10.5682/9786062822002',
    shortLabel: 'SME Credit Risk & Publications',
    phrases: [
      { text: 'credit risk', weight: 5 },
      { text: 'cambodia sme', weight: 5 },
      { text: 'sme credit', weight: 5 },
      { text: '10.5682/9786062822002', weight: 6 },
      { text: 'editura universitara', weight: 5 },
      { text: 'editura universitară', weight: 5 },
      { text: 'romania and cambodia', weight: 5 },
      { text: 'dimitrie cantemir', weight: 4.5 },
      { text: '2nd prize', weight: 4.5 },
      { text: 'book chapter', weight: 4.5 },
      { text: 'published paper', weight: 4.5 },
      { text: 'firm-years', weight: 4.5 },
    ],
    keywords: [
      { text: 'sme', weight: 4 },
      { text: 'research', weight: 3.8 },
      { text: 'publications', weight: 4 },
      { text: 'publication', weight: 4 },
      { text: 'doi', weight: 4.2 },
      { text: 'bibtex', weight: 4 },
      { text: 'isbn', weight: 4 },
      { text: 'romania', weight: 3.5 },
      { text: 'paper', weight: 3 },
      { text: 'papers', weight: 3 },
      { text: 'academic', weight: 3 },
      { text: 'nbc', weight: 3.5 },
      { text: 'erasmus', weight: 3.2 },
    ],
    metrics: [
      { value: '100 SMEs', label: '300 firm-years modeled' },
      { value: '2 Chapters', label: 'Editura Universitară (2026)' },
      { value: '2nd Prize', label: 'Romania Int’l Conference' },
    ],
    variants: [
      {
        id: 'research_v1',
        text: 'Lysorng’s flagship October 2026 Cambodia SME Financial Intelligence & Credit Risk study models 100 Cambodian SMEs over 300 firm-years, calibrated to National Bank of Cambodia (NBC), NIS, and World Bank benchmarks. On the academic side, he published 2 peer-reviewed chapters in Romania with Editura Universitară (ISBN 978-606-28-2200-2, DOI: 10.5682/9786062822002), winning 2nd Prize at Universitatea Dimitrie Cantemir.',
        closingPrompt: 'Ask "show tools" to see the 3-stage Excel → Python → Power BI pipeline or "what KPIs?" for study metrics.',
      },
      {
        id: 'research_v2',
        text: 'Bridging applied finance and scholarship, Lysorng’s SME Credit Risk portfolio unites a 12-tab Excel engine (14 financial ratios + Base/Bull/Bear stress testing), a Python ETL layer running 12 accounting identity checks, and a 5-page Star-Schema Power BI suite (35+ DAX measures). His comparative Romania–Cambodia trade & education chapters are indexed under DOI: 10.5682/9786062822002.',
        closingPrompt: 'Would you like details on the 4 financial ratio families or the published Romania book chapters?',
      },
      {
        id: 'research_v3',
        text: 'Both peer-reviewed chapters appear in "Digitalization and Knowledge: Ethical Challenges and Impact on Society" (Editura Universitară, 2026, DOI: 10.5682/9786062822002), with the Romania–Cambodia international trade study earning 2nd Prize (May 19–20, 2025). Alongside these publications, his quantitative Cambodia SME Credit Risk report analyzes 300 firm-years with full risk heatmaps.',
        closingPrompt: 'You can copy APA/BibTeX citations directly in the Research section, or ask "more details" here.',
      },
    ],
    blendSummary:
      'In research, his flagship Cambodia SME Credit Risk portfolio models 100 SMEs across 300 firm-years (NBC/NIS/World Bank calibrated), complemented by 2 peer-reviewed 2026 chapters in Editura Universitară (DOI: 10.5682/9786062822002, 2nd Prize Winner).',
    followUpDetails:
      'The Cambodia SME Credit Risk pipeline runs in 3 stages: Stage 1 is a 12-tab Excel model covering 4 ratio families (Liquidity, Solvency, Profitability, Efficiency) with Base/Bull/Bear forecasting; Stage 2 runs 12 automated Python checks enforcing Assets = Liabilities + Equity and cash reconciliation; Stage 3 visualizes credit risk tiers and industry heatmaps in a 5-page Power BI report. His 2 published chapters cover Romania–Cambodia International Trade (2nd Prize) and University English Error Analysis.',
    followUpKpis:
      'Research & publication metrics: 100 Cambodian SMEs, 300 firm-years, 12 Excel tabs, 14 financial ratios, 12 Python ETL checks, 5 Power BI pages, 35+ DAX measures, 2 peer-reviewed chapters (ISBN 978-606-28-2200-2, DOI 10.5682/9786062822002), and 1 international 2nd Prize award.',
    followUpTools:
      'Research engineering stack: Advanced Excel (12-tab financial & scenario modeling), Python ETL (12 automated accounting identity & cash checks), and Power BI (Star Schema + 35+ DAX measures), calibrated against NBC, NIS, and World Bank datasets.',
    followUps: ['Show tools', 'What KPIs?', 'IFA Power BI & Excel courses'],
    actionLink: { label: 'Open DOI 10.5682/9786062822002', href: 'https://doi.org/10.5682/9786062822002' },
  },

  ifa_teaching: {
    id: 'ifa_teaching',
    kind: 'profile',
    badge: 'IFA Lecturer · Executive Training',
    shortLabel: 'IFA Teaching & Seminars',
    phrases: [
      { text: 'institute of finance and accounting', weight: 5 },
      { text: 'beyond acar', weight: 5 },
      { text: '3,000+', weight: 4.5 },
      { text: '3000+', weight: 4.5 },
      { text: 'excel courses', weight: 4.5 },
      { text: 'power bi courses', weight: 4.5 },
      { text: 'public seminar', weight: 4 },
      { text: 'corporate masterclass', weight: 4.5 },
      { text: 'eurocham', weight: 4.5 },
      { text: 'thmdehus', weight: 4.5 },
    ],
    keywords: [
      { text: 'ifa', weight: 4.5 },
      { text: 'teaching', weight: 3.8 },
      { text: 'lecturer', weight: 4 },
      { text: 'courses', weight: 3.5 },
      { text: 'course', weight: 3.2 },
      { text: 'students', weight: 3.5 },
      { text: 'seminar', weight: 3.5 },
      { text: 'speaker', weight: 3.2 },
      { text: 'workshop', weight: 3 },
      { text: 'workshops', weight: 3 },
      { text: 'curriculum', weight: 3.5 },
      { text: 'acar', weight: 4 },
      { text: 'train', weight: 2.2 },
      { text: 'trainer', weight: 3.2 },
    ],
    metrics: [
      { value: '3,000+', label: 'Students & professionals' },
      { value: 'May 2023–Now', label: 'IFA Phnom Penh Lecturer' },
      { value: 'Sept 19, 2026', label: 'Beyond ACAR Keynote' },
    ],
    variants: [
      {
        id: 'ifa_v1',
        text: 'Since May 2023, Lysorng has lectured at the Institute of Finance and Accounting (IFA) in Phnom Penh, training over 3,000 Bachelor, Master, and working finance professionals. His project-based curriculum covers Advanced Excel (Pivot Tables, Power Query, Dynamic Arrays), Power BI (Star Schema & DAX), and Microsoft Power Platform.',
        closingPrompt: 'Ask about his "Beyond ACAR Reporting" seminar or corporate workshops for EuroCham & finance teams.',
      },
      {
        id: 'ifa_v2',
        text: 'At IFA, Lysorng designs hands-on courses that turn accounting graduates and finance managers into BI builders—moving from raw trial balances to automated financial models and executive scorecards. He also leads corporate masterclasses for EuroCham Cambodia, THMDehus, and RMA Laos, and headlined the Sept 19, 2026 "Beyond ACAR Reporting" seminar alongside IFA President Mr. Bun Sundrong.',
        closingPrompt: 'Want to explore corporate Excel/Power BI training options or see his curriculum modules?',
      },
      {
        id: 'ifa_v3',
        text: 'Having trained 3,000+ learners across IFA and corporate masterclasses, Lysorng teaches analytics strictly through real accounting workflows: clean ETL in Power Query, star-schema modeling, DAX financial KPIs, and AI-assisted executive storytelling beyond statutory ACAR statements.',
        closingPrompt: 'Ask "more details" for the full syllabus or "collaborate" to book an executive workshop.',
      },
    ],
    blendSummary:
      'As an IFA Lecturer (May 2023–Present) and corporate trainer for EuroCham, THMDehus, and RMA Laos, he has trained 3,000+ students and finance professionals in Advanced Excel, Power BI, DAX, and AI-assisted BI storytelling.',
    followUpDetails:
      'IFA & Corporate Training modules cover: (1) Advanced Excel Financial Modeling — Pivot Tables, Power Query, Dynamic Arrays, and 3-scenario engines; (2) Power BI Financial Storytelling — Star Schema modeling, DAX variance & KPI measures; (3) Beyond ACAR Reporting — elevating statutory financial statements into live executive BI with AI, Excel, and Power BI.',
    followUpKpis:
      'Teaching & speaking footprint: 3,000+ students and working professionals trained since May 2023, featured speaker at IFA’s Sept 19, 2026 "Beyond ACAR Reporting" public seminar, and corporate BI enablement delivered across EuroCham Cambodia, THMDehus, and RMA Laos.',
    followUpTools:
      'Classroom & workshop toolkit: Microsoft Excel (Power Query, Dynamic Arrays, Pivot Tables), Microsoft Power BI (DAX & Star Schema), Microsoft Power Platform, and AI workflows for financial data analytics.',
    followUps: ['Corporate Excel training for finance teams', 'What KPIs?', 'Collaborate on financial analytics'],
    actionLink: { label: 'View Speaking & Experience', sectionId: 'research' },
  },

  contact_collab: {
    id: 'contact_collab',
    kind: 'profile',
    badge: 'Advisory · Contact & Collaboration',
    shortLabel: 'Contact & Collaboration',
    phrases: [
      { text: 'collaborate on financial analytics', weight: 5 },
      { text: 'get in touch', weight: 5 },
      { text: 'work together', weight: 4.5 },
      { text: 'hire lysorng', weight: 5 },
      { text: 'book a workshop', weight: 4.5 },
      { text: 'contact details', weight: 5 },
      { text: 'email address', weight: 4.5 },
      { text: 'phone number', weight: 4.5 },
      { text: 'download cv', weight: 4.5 },
    ],
    keywords: [
      { text: 'contact', weight: 4.2 },
      { text: 'collaborate', weight: 4.2 },
      { text: 'collaboration', weight: 4 },
      { text: 'email', weight: 3.8 },
      { text: 'phone', weight: 3.5 },
      { text: 'linkedin', weight: 3.5 },
      { text: 'github', weight: 3.2 },
      { text: 'advisory', weight: 3.8 },
      { text: 'consulting', weight: 3.8 },
      { text: 'hire', weight: 3.5 },
      { text: 'cv', weight: 3.5 },
      { text: 'resume', weight: 3.5 },
      { text: 'reach', weight: 2.5 },
    ],
    metrics: [
      { value: 'Phnom Penh', label: 'Cambodia & Regional (KH/LA)' },
      { value: '4 Tracks', label: 'BI · SAP B1 · Training · Research' },
    ],
    variants: [
      {
        id: 'contact_v1',
        text: 'Suon Lysorng is available for regional Power BI & Power Platform advisory, SAP Business One finance automation consulting, corporate Excel/Power BI workshops, and academic research collaborations. Reach him directly at lysorngsuon@gmail.com or (+855) 98 926 775, or connect via LinkedIn.',
        closingPrompt: 'You can jump straight to the Direct Inquiry composer below or ask about corporate training formats.',
      },
      {
        id: 'contact_v2',
        text: 'For financial analytics consulting, SAP B1 digitization blueprints, or executive BI training for your finance team, contact Lysorng directly at lysorngsuon@gmail.com (Tel: +855 98 926 775, Phnom Penh). His full CV PDF is also ready for one-click download in the Hero and Footer.',
        closingPrompt: 'Need a quick brief on his SAP B1 architecture or corporate training track before reaching out?',
      },
      {
        id: 'contact_v3',
        text: 'Whether you are scoping a multi-entity Power BI suite, replacing manual finance vouchers with Power Platform + SAP B1, or planning an IFA/corporate analytics workshop, Lysorng responds directly via lysorngsuon@gmail.com and LinkedIn (1,772+ followers).',
        closingPrompt: 'Click below to open the Direct Inquiry section or ask about his past client deliverables.',
      },
    ],
    blendSummary:
      'For advisory, corporate workshops, or research collaboration, you can reach Lysorng directly at lysorngsuon@gmail.com or (+855) 98 926 775 (Phnom Penh, Cambodia).',
    followUpDetails:
      'Engagement tracks include: (1) Enterprise Power Platform & SAP B1 Finance Automation advisory; (2) Executive Power BI & Financial Modeling architecture; (3) Corporate hands-on Excel & Power BI team workshops (modeled on EuroCham, THMDehus & RMA Laos sessions); and (4) Academic & SME credit risk research collaborations.',
    followUpKpis:
      'Direct reach & credentials: Email lysorngsuon@gmail.com · Phone (+855) 98 926 775 · Based in Phnom Penh, Cambodia (regional delivery across Cambodia & Laos) · 3,000+ professionals trained & 36 enterprise workflows delivered.',
    followUpTools:
      'Use the Direct Inquiry form in Section 08 to pre-fill a structured email, or connect directly on LinkedIn and GitHub from the Hero quick-links bar.',
    followUps: ['Corporate Excel training for finance teams', 'SAP Business One + Power BI workflow', 'Cambodia SME Credit Risk research'],
    actionLink: { label: 'Jump to Direct Inquiry', sectionId: 'contact' },
  },

  /* ==========================================================================
     RELATED DOMAIN KNOWLEDGE CARDS (Out-of-Bio — tied back to Comin Asia & IFA)
     ========================================================================== */

  domain_sap_pbi_connect: {
    id: 'domain_sap_pbi_connect',
    kind: 'domain',
    badge: 'Domain Brief · SAP B1 → Power BI',
    shortLabel: 'Connecting Power BI to SAP B1',
    phrases: [
      { text: 'connect power bi to sap', weight: 6 },
      { text: 'power bi to sap', weight: 5.5 },
      { text: 'sap to power bi', weight: 5.5 },
      { text: 'integrate sap', weight: 5 },
      { text: 'sap sql', weight: 4.5 },
      { text: 'odata', weight: 4.5 },
      { text: 'hana views', weight: 4.5 },
      { text: 'best way to connect', weight: 4 },
      { text: 'how to connect', weight: 4 },
      { text: 'how do you connect', weight: 4.5 },
    ],
    keywords: [
      { text: 'connect', weight: 3.5 },
      { text: 'connector', weight: 3.8 },
      { text: 'odbc', weight: 4 },
      { text: 'hana', weight: 3.8 },
      { text: 'sql', weight: 3 },
      { text: 'rest', weight: 3 },
      { text: 'gateway', weight: 3.8 },
      { text: 'refresh', weight: 3 },
      { text: 'semantic', weight: 3.2 },
    ],
    metrics: [
      { value: 'SAP SQL', label: 'Read-only BI extraction' },
      { value: 'Service Layer', label: 'Transactional REST writes' },
      { value: 'Star Schema', label: 'Governed DAX semantic layer' },
    ],
    variants: [
      {
        id: 'dom_sap_pbi_v1',
        text: 'Best practice separates read analytics from transactional writes: extract SAP Business One ledger tables (OJDT, JDT1, OACT, OCRD) via curated SAP SQL / HANA views through an On-Premises Data Gateway into a Power BI Star Schema, while using the SAP B1 Service Layer REST API exclusively for validated writes like automated Journal Entry posting. This is the exact dual-path pattern Lysorng applies at Comin Asia across Cambodia and Laos.',
        closingPrompt: 'Want to explore DAX variance modeling on top of SAP ledger data or see Comin Asia’s 6-stage pipeline?',
      },
      {
        id: 'dom_sap_pbi_v2',
        text: 'Avoid pointing Power BI directly at raw SAP B1 transactional tables—it slows ERP performance and creates messy many-to-many joins. Instead, build a SQL reporting layer (or staged SharePoint/warehouse views) feeding a clean Star Schema with incremental refresh, and reserve Service Layer REST endpoints for Power Automate voucher posting. Lysorng uses this architecture at Comin Asia to automate P&L, Project P&L, and AR/AP aging.',
        closingPrompt: 'Ask "show tools" to see how Comin Asia pairs SAP SQL with Power Platform, or ask about audit trails.',
      },
      {
        id: 'dom_sap_pbi_v3',
        text: 'A resilient SAP Business One → Power BI bridge combines three layers: (1) SQL query views mapping Chart of Accounts, Cost Centers, and Project Codes; (2) Power Query staging into clean Fact_GL and Dim_Account tables; and (3) Service Layer API hooks for upstream digital approvals. At Comin Asia, Lysorng pairs this with Power Apps V3 so finance data is validated before it even enters the ledger.',
        closingPrompt: 'Would you like to review automated finance audit trails or Comin Asia’s SAP B1 case study?',
      },
    ],
    blendSummary:
      'For SAP B1 → Power BI integration, best practice uses curated SAP SQL / HANA views for Star-Schema reporting alongside the Service Layer REST API for validated Journal Entry posting—the exact architecture Lysorng runs at Comin Asia.',
    followUpDetails:
      'Key architectural guardrails: never run unindexed DirectQuery against production SAP B1 tables during month-end close; map multi-entity company codes (e.g., KH01, LA01) explicitly into an Entity dimension; and validate debit/credit balance before Service Layer POST calls.',
    followUpKpis:
      'Impact of clean SAP B1 → Power BI integration: eliminates manual CSV exports, protects ERP query performance, cuts multi-entity reporting turnaround by up to 75%, and gives leadership live P&L and AR/AP visibility.',
    followUpTools:
      'Recommended stack: SAP Business One SQL/HANA read views + On-Premises Data Gateway + Power Query + Star-Schema Power BI (DAX) for reporting, paired with Power Automate + SAP B1 Service Layer REST API for automated JV posting.',
    followUps: ['Automated finance audit trails', 'SAP Business One + Power BI workflow', 'DAX variance & cashflow modeling'],
    actionLink: { label: 'Inspect Comin Asia SAP B1 Pipeline', sectionId: 'regional-rollout' },
  },

  domain_dax_variance_cashflow: {
    id: 'domain_dax_variance_cashflow',
    kind: 'domain',
    badge: 'Domain Brief · DAX Variance & Cashflow',
    shortLabel: 'DAX Variance & Cashflow Modeling',
    phrases: [
      { text: 'dax variance', weight: 6 },
      { text: 'cashflow modeling', weight: 5.5 },
      { text: 'cash flow modeling', weight: 5.5 },
      { text: 'budget vs actual', weight: 5.5 },
      { text: 'working capital', weight: 4.5 },
      { text: 'cash conversion', weight: 5 },
      { text: 'variance analysis', weight: 5 },
      { text: 'forecasting in power bi', weight: 5 },
      { text: 'time intelligence', weight: 4.5 },
      { text: 'sensitivity analysis', weight: 4 },
    ],
    keywords: [
      { text: 'variance', weight: 4.2 },
      { text: 'cashflow', weight: 4.2 },
      { text: 'cash', weight: 2.5 },
      { text: 'budget', weight: 3.5 },
      { text: 'actual', weight: 3 },
      { text: 'dso', weight: 4 },
      { text: 'dpo', weight: 4 },
      { text: 'liquidity', weight: 3.5 },
      { text: 'solvency', weight: 3.5 },
      { text: 'measures', weight: 3 },
    ],
    metrics: [
      { value: '35+ DAX', label: 'Flagship semantic measures' },
      { value: 'Base/Bull/Bear', label: '3-scenario stress engine' },
      { value: '14 Ratios', label: 'Liquidity to Efficiency' },
    ],
    variants: [
      {
        id: 'dom_dax_v1',
        text: 'Effective DAX variance and cashflow modeling starts with a single Calendar dimension linked to separate Fact_Actuals and Fact_Budget tables (never merged into wide flat sheets). Use DIVIDE() for safe variance percentages, sign-normalized GL multipliers for P&L subtotals, and disconnected parameter tables for Base/Bull/Bear cashflow shocks—patterns Lysorng teaches at IFA and built into his 35+ DAX Cambodia SME Credit Risk model.',
        closingPrompt: 'Want to see how Lysorng applies 14 ratios across 100 SMEs or how he teaches DAX at IFA?',
      },
      {
        id: 'dom_dax_v2',
        text: 'For working capital and cashflow intelligence in Power BI, combine AR/AP aging buckets (0–30, 31–60, 61–90, 90+ days) with DAX Cash Conversion Cycle measures (DSO + DIO − DPO) and rolling 12-month operating cash trends. Lysorng uses these exact patterns across Comin Asia’s regional AR/AP dashboards and his 300 firm-year Cambodia SME financial model.',
        closingPrompt: 'Ask "show tools" for his Excel → Python → Power BI modeling stack or explore IFA’s DAX syllabus.',
      },
      {
        id: 'dom_dax_v3',
        text: 'Clean financial DAX avoids complex row-by-row iterators over raw ledgers: pre-classify your Chart of Accounts into hierarchical reporting lines (Revenue, COGS, OpEx, EBITDA), then write modular base measures (`[Actual]`, `[Budget]`, `[Var $]`, `[Var %]`) plus sensitivity multipliers. That modular structure powers both Lysorng’s Comin Asia P&L reporting and his IFA Financial Analytics courses.',
        closingPrompt: 'Would you like details on automated audit checks or his Cambodia SME Credit Risk research?',
      },
    ],
    blendSummary:
      'For DAX variance and cashflow modeling, separate Fact_Actuals and Fact_Budget around a governed Star Schema with modular DIVIDE() variance measures and disconnected Base/Bull/Bear scenario parameters—techniques Lysorng deploys at Comin Asia and teaches at IFA.',
    followUpDetails:
      'To keep cashflow models audit-proof, Lysorng validates upstream trial balances with 12 automated Python accounting identity checks (Assets = Liabilities + Equity, Net Income tie-out, Cash Reconciliation) before Power BI refreshes the 35+ DAX measures.',
    followUpKpis:
      'Core financial intelligence measures modeled: Gross Margin %, EBITDA Variance %, Current & Quick Ratios, Debt-to-Equity, Cash Conversion Cycle (DSO/DPO/DIO), AR/AP Aging >90d exposure, and Base/Bull/Bear credit risk tier shifts.',
    followUpTools:
      'Modeling toolkit: Power BI Star Schema + DAX (`CALCULATE`, `DIVIDE`, Time Intelligence, Parameter Tables), Advanced Excel 12-tab dynamic models, and Python ETL identity verification.',
    followUps: ['Cambodia SME Credit Risk research', 'IFA Power BI & Excel courses', 'Connecting Power BI to SAP B1'],
    actionLink: { label: 'Explore Cambodia SME Model', sectionId: 'projects' },
  },

  domain_finance_audit_trails: {
    id: 'domain_finance_audit_trails',
    kind: 'domain',
    badge: 'Domain Brief · Automated Finance Audit Trails',
    shortLabel: 'Automated Finance Audit Trails',
    phrases: [
      { text: 'audit trail', weight: 6 },
      { text: 'audit trails', weight: 6 },
      { text: 'finance governance', weight: 5 },
      { text: 'internal controls', weight: 5 },
      { text: 'segregation of duties', weight: 5 },
      { text: 'approval governance', weight: 5 },
      { text: 'paperless finance', weight: 4.5 },
      { text: 'accounting identity', weight: 5 },
      { text: 'compliance', weight: 4 },
    ],
    keywords: [
      { text: 'audit', weight: 4.5 },
      { text: 'governance', weight: 3.8 },
      { text: 'controls', weight: 3.8 },
      { text: 'immutable', weight: 4 },
      { text: 'reconciliation', weight: 3.8 },
      { text: 'voucher', weight: 3.5 },
      { text: 'vouchers', weight: 3.5 },
      { text: 'timestamped', weight: 4 },
      { text: 'fraud', weight: 3.2 },
    ],
    metrics: [
      { value: '8 Bottlenecks', label: 'Removed in KH & LA rollout' },
      { value: '12 Checks', label: 'Python accounting identities' },
      { value: '100% Digital', label: 'Timestamped PDF & SLA vault' },
    ],
    variants: [
      {
        id: 'dom_audit_v1',
        text: 'An audit-ready digital finance trail requires four non-negotiable controls: (1) structured intake with mandatory supporting receipts, (2) rule-based maker-checker approval routing (e.g., escalating claims > $500), (3) an immutable timestamped archive linking approver identity to PDF evidence, and (4) automated ERP reconciliation. At Comin Asia, Lysorng enforces this end-to-end across Power Apps, Power Automate, SharePoint, and SAP Business One.',
        closingPrompt: 'Want to see how Comin Asia eliminated 8 legacy bottlenecks or inspect the 3D SAP B1 audit vault?',
      },
      {
        id: 'dom_audit_v2',
        text: 'Email attachments and wet-ink signatures break auditability because version history and approval timestamps scatter across inboxes. Replacing them with a locked SharePoint Audit Vault driven by Power Automate—and validating downstream financial statements with 12 automated Python accounting identity checks—gives external auditors instant traceability. Lysorng built this exact governance model across Comin Khmere and Comin Laos.',
        closingPrompt: 'Ask "what KPIs?" for rollout audit metrics or explore his SAP Business One workflow.',
      },
      {
        id: 'dom_audit_v3',
        text: 'Strong finance governance pairs ACCA/FIA accounting discipline with workflow engineering: unique Request IDs (e.g., #086 → SAP Doc B1-2026-086), locked read-only permissions once approved, and live Power BI exception monitoring for overdue SLAs. That is how Lysorng transitioned Comin Asia’s Cambodia and Laos finance teams to paperless, audit-ready operations.',
        closingPrompt: 'Would you like to review the Comin Laos rollout or discuss governance advisory?',
      },
    ],
    blendSummary:
      'For automated finance audit trails, combining structured Power Apps intake, threshold-based Power Automate approvals, a locked timestamped SharePoint PDF vault, and automated ERP/Python identity checks ensures full traceability—as deployed by Lysorng across Comin Asia.',
    followUpDetails:
      'Every approved voucher receives a traceable sequence from digital submission through Teams approval timestamp to SharePoint lock and SAP Business One Journal Entry document number—removing missing receipts, duplicate data entry, and manual audit hunting.',
    followUpKpis:
      'Governance & audit outcomes: 8 legacy paper/audit bottlenecks eliminated across Cambodia & Laos, 95% paper reduction, locked PDF + timestamp trail on every request, and 12 automated accounting identity checks in Lysorng’s Python ETL layer.',
    followUpTools:
      'Audit governance stack: Power Apps (mandatory validation), Power Automate (maker-checker routing), SharePoint Vault (versioned, permission-locked PDF & metadata log), SAP B1 Service Layer (JV document linking), and Python reconciliation scripts.',
    followUps: ['Comin Laos Finance rollout', 'SAP Business One + Power BI workflow', 'Collaborate on financial analytics'],
    actionLink: { label: 'See Transformation Matrix (8 Controls)', sectionId: 'regional-rollout' },
  },

  domain_corporate_excel_training: {
    id: 'domain_corporate_excel_training',
    kind: 'domain',
    badge: 'Domain Brief · Corporate Excel & BI Upskilling',
    shortLabel: 'Corporate Excel & BI Training',
    phrases: [
      { text: 'corporate excel training', weight: 6 },
      { text: 'excel training for teams', weight: 6 },
      { text: 'train our team', weight: 5.5 },
      { text: 'corporate training', weight: 5 },
      { text: 'upskill finance team', weight: 5.5 },
      { text: 'finance team training', weight: 5.5 },
      { text: 'team workshop', weight: 5 },
      { text: 'in-house training', weight: 5 },
      { text: 'power bi training', weight: 4.5 },
    ],
    keywords: [
      { text: 'upskill', weight: 4.2 },
      { text: 'training', weight: 3.5 },
      { text: 'corporate', weight: 3.2 },
      { text: 'teams', weight: 3 },
      { text: 'bootcamp', weight: 4 },
      { text: 'syllabus', weight: 3.5 },
      { text: 'enablement', weight: 4 },
      { text: 'masterclass', weight: 4 },
    ],
    metrics: [
      { value: '3,000+', label: 'Professionals & students trained' },
      { value: 'EuroCham · IFA', label: 'THMDehus & RMA Laos' },
      { value: 'Project-Based', label: 'Real finance datasets' },
    ],
    variants: [
      {
        id: 'dom_train_v1',
        text: 'High-impact corporate Excel & Power BI training focuses on your finance team’s actual bottlenecks—not generic formula lists. A proven 3-pillar roadmap moves teams from manual copy-paste spreadsheets to (1) Power Query automated cleanup, (2) Dynamic Array financial models, and (3) Star-Schema Power BI executive scorecards. Lysorng delivers this exact hands-on format across EuroCham Cambodia, THMDehus, RMA Laos, and IFA.',
        closingPrompt: 'Want to book a tailored team workshop or explore Lysorng’s IFA course curriculum?',
      },
      {
        id: 'dom_train_v2',
        text: 'Finance teams see the fastest ROI from corporate analytics training when participants rebuild one live monthly report—such as P&L, AR aging, or payroll C&B—during the workshop itself. Backed by 3,000+ learners trained at IFA and corporate masterclasses in Cambodia and Laos, Lysorng structures every session around measurable time savings and data governance.',
        closingPrompt: 'Ask "more details" for a sample workshop syllabus or jump to Direct Inquiry to schedule a session.',
      },
      {
        id: 'dom_train_v3',
        text: 'Going "Beyond ACAR Reporting" means equipping accountants and managers to pair statutory compliance with interactive Power BI storytelling and AI-assisted Excel workflows. Lysorng’s corporate workshops for executives and finance departments translate complex ledgers into board-ready dashboards without requiring a software engineering background.',
        closingPrompt: 'Would you like to check his IFA teaching credentials or reach out for a corporate proposal?',
      },
    ],
    blendSummary:
      'For corporate finance team upskilling, Lysorng runs project-based Excel (Power Query, Dynamic Arrays) and Power BI (Star Schema, DAX) workshops proven across 3,000+ learners at IFA, EuroCham Cambodia, THMDehus, and RMA Laos.',
    followUpDetails:
      'Typical corporate curriculum tracks: Track A (Excel Automation — Power Query ETL, Pivot Models, Dynamic Arrays, scenario sensitivity); Track B (Power BI for Finance — Star Schema, DAX variance & KPI scorecards); Track C (Executive Governance & AI — Beyond ACAR financial storytelling).',
    followUpKpis:
      'Training track record: 3,000+ students & corporate professionals trained, multi-country delivery (Cambodia & Laos), partners including IFA, EuroCham Cambodia, THMDehus, and RMA Laos, and real client reporting turnaround cuts up to 75%.',
    followUpTools:
      'Hands-on team stack: Microsoft Excel (Power Query, Dynamic Arrays, Pivot Tables), Power BI Desktop & Service (DAX, Star Schema), and practical AI workflows for financial analysis.',
    followUps: ['IFA Power BI & Excel courses', 'Collaborate on financial analytics', 'DAX variance & cashflow modeling'],
    actionLink: { label: 'Request Corporate Workshop', sectionId: 'contact' },
  },
};

const OFF_TOPIC_VARIANTS: readonly TopicVariant[] = [
  {
    id: 'off_topic_v1',
    text: 'I’m focused specifically on Suon Lysorng’s Financial Intelligence portfolio—covering his Finance Division work at Comin Asia, SAP Business One & Power Platform automation, Cambodia SME Credit Risk research, RMA analytics, and IFA Power BI/Excel teaching. Pick a topic below to explore.',
    closingPrompt: '',
  },
  {
    id: 'off_topic_v2',
    text: 'That question falls outside this portfolio brief. I can give you detailed metrics, architecture notes, or methodology insights on SAP Business One + Power BI workflows, the Comin Laos digital finance rollout, Cambodia SME Credit Risk research (DOI: 10.5682/9786062822002), or IFA corporate courses.',
    closingPrompt: '',
  },
  {
    id: 'off_topic_v3',
    text: 'I don’t cover general trivia, but I can walk you through Suon Lysorng’s enterprise finance systems, DAX modeling techniques, published research in Romania, or executive BI workshops. Try one of the curated prompts below.',
    closingPrompt: '',
  },
];

const GREETING_VARIANTS: readonly TopicVariant[] = [
  {
    id: 'greet_v1',
    text: 'Welcome to Suon Lysorng’s Financial Intelligence Brief. Ask about his SAP Business One + Power Platform automation at Comin Asia, the Cambodia-to-Laos finance rollout, his Cambodia SME Credit Risk research (DOI: 10.5682/9786062822002), or IFA Power BI & Excel courses.',
    closingPrompt: '',
  },
  {
    id: 'greet_v2',
    text: 'Hello! I’m a local portfolio brief for Suon Lysorng—Finance Data Analyst at Comin Asia and Lecturer at IFA (3,000+ learners trained). You can ask multi-topic questions, follow up with "what KPIs?" or "show tools", or click a starter prompt below.',
    closingPrompt: '',
  },
  {
    id: 'greet_v3',
    text: 'Good to see you here. Ask me anything about Lysorng’s corporate finance models, Power BI & DAX architecture, RMA multi-entity analytics (-75% reporting time), international publications, or advisory availability.',
    closingPrompt: '',
  },
];

const FOLLOWUP_PATTERNS: Record<FollowUpKind, RegExp[]> = {
  kpis: [
    /\b(what|show|give|share|tell)?\s*(are\s+the\s+)?(kpis?|metrics?|numbers?|stats?|impact|results?|outcomes?|roi)\b/i,
    /\bhow\s+(is|was|are)\s+(it|that|this)\s+measured\b/i,
    /\bmeasured\b/i,
    /\bquantif(y|ied)\b/i,
  ],
  tools: [
    /\b(show|what|which|list)?\s*(are\s+the\s+)?(tools?|tech(\s+stack)?|stack|software|platforms?|technologies)\b/i,
    /\bhow\s+(is|was)\s+(it|that|this)\s+built\b/i,
    /\barchitecture\b/i,
  ],
  details: [
    /^(more\s+details?|tell\s+me\s+more|elaborate|go\s+deeper|deep\s+dive|explain(\s+more)?|details?|continue|and\??|why\??|how\s+does\s+it\s+work\??)$/i,
    /\b(more\s+details?|tell\s+me\s+more|go\s+deeper|deep\s+dive|elaborate|break\s+it\s+down)\b/i,
  ],
};

const GREETING_REGEX =
  /^(hi|hello|hey|greetings|good\s+(morning|afternoon|evening)|welcome|start|help|menu)[!.,?\s]*$/i;

function normalizeInput(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/['’`]/g, "'")
    .replace(/[^a-z0-9\s.+\-/%&]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(normalized: string): Set<string> {
  const parts = normalized.split(/[\s,/?!()]+/).filter(Boolean);
  return new Set(parts);
}

/**
 * Picks a variant from a pool while avoiding recently used template IDs.
 */
function pickFreshVariant<T extends { id: string }>(
  variants: readonly T[],
  recentTemplateIds: string[],
  turnCount: number
): T {
  const fresh = variants.filter((v) => !recentTemplateIds.includes(v.id));
  if (fresh.length > 0) {
    return fresh[turnCount % fresh.length];
  }
  // If all variants are in recent history, pick the least-recently used one
  let oldest = variants[0];
  let oldestIdx = Number.POSITIVE_INFINITY;
  for (const v of variants) {
    const idx = recentTemplateIds.lastIndexOf(v.id);
    if (idx < oldestIdx) {
      oldestIdx = idx;
      oldest = v;
    }
  }
  return oldest;
}

function pushTemplateHistory(history: string[], templateId: string): string[] {
  const next = [...history, templateId];
  return next.slice(-8);
}

/**
 * Detects whether a query is a contextual follow-up to the active lastTopic.
 */
export function detectFollowUpKind(normalizedQuery: string): FollowUpKind | null {
  for (const kind of ['kpis', 'tools', 'details'] as const) {
    if (FOLLOWUP_PATTERNS[kind].some((rx) => rx.test(normalizedQuery))) {
      return kind;
    }
  }
  return null;
}

/**
 * Scores all 12 topics (8 profile + 4 domain knowledge) against a visitor question.
 */
export function scoreTopics(rawQuery: string): { id: TopicId; score: number }[] {
  const normalized = normalizeInput(rawQuery);
  const tokens = tokenize(normalized);

  const isHowToIntent =
    /\b(how\s+(do|can|to|should)|best\s+practice|guide|approach|strategy|recommend|tips?)\b/i.test(
      normalized
    );

  const scores: { id: TopicId; score: number }[] = [];

  for (const def of Object.values(TOPIC_DEFINITIONS)) {
    let score = 0;

    for (const phrase of def.phrases) {
      if (normalized.includes(phrase.text)) {
        score += phrase.weight;
      }
    }

    for (const kw of def.keywords) {
      if (tokens.has(kw.text)) {
        score += kw.weight;
      }
    }

    // Give a small domain-intent boost to out-of-bio domain cards when the visitor asks a "how to / best practice" question
    if (def.kind === 'domain' && score >= 3 && isHowToIntent) {
      score += 2.2;
    }

    if (score > 0) {
      scores.push({ id: def.id, score });
    }
  }

  scores.sort((a, b) => b.score - a.score);
  return scores;
}

/**
 * Computes a realistic 350ms–550ms simulated typing delay (0ms if reduced motion is enabled).
 */
export function computeTypingDelayMs(replyText: string, reducedMotion = false): number {
  if (reducedMotion) return 0;
  const raw = 350 + Math.round(replyText.length * 0.42);
  return Math.min(550, Math.max(350, raw));
}

/**
 * Generates a rich, non-repetitive, context-aware Financial Intelligence Brief reply.
 */
export function generateAssistantReply(
  rawQuery: string,
  state: AssistantConversationState = INITIAL_ASSISTANT_STATE
): AssistantReply {
  const normalized = normalizeInput(rawQuery);
  const nextTurn = state.turnCount + 1;

  // 1. Handle empty or greeting inputs
  if (!normalized || GREETING_REGEX.test(normalized)) {
    const variant = pickFreshVariant(GREETING_VARIANTS, state.recentTemplateIds, state.turnCount);
    return {
      badge: 'Financial Intelligence Brief',
      text: variant.text,
      metrics: [
        { value: '36 Forms', label: 'Comin Asia SAP B1' },
        { value: '3,000+', label: 'IFA Learners Trained' },
        { value: '-75%', label: 'RMA Reporting Time' },
      ],
      followUps: [...STARTER_PROMPTS],
      matchedTopics: [],
      templateId: variant.id,
      isBlended: false,
      isFollowUp: false,
      isOffTopic: false,
      nextState: {
        lastTopic: state.lastTopic,
        recentTemplateIds: pushTemplateHistory(state.recentTemplateIds, variant.id),
        turnCount: nextTurn,
      },
    };
  }

  // 2. Score topics first so we know if the visitor is explicitly switching topics or asking a pure follow-up
  const scored = scoreTopics(normalized);
  const top = scored[0];
  const second = scored[1];
  const followUpKind = detectFollowUpKind(normalized);

  // 3. Multi-Turn Topic Memory: follow-up on active lastTopic when no strong new topic overrides it
  const isStrongTopicSwitch = top !== undefined && top.score >= 5.5 && top.id !== state.lastTopic;

  if (state.lastTopic && followUpKind && !isStrongTopicSwitch) {
    const activeDef = TOPIC_DEFINITIONS[state.lastTopic];
    const templateId = `${activeDef.id}_followup_${followUpKind}_${state.turnCount % 3}`;

    const introByKind: Record<FollowUpKind, readonly string[]> = {
      kpis: [
        `Key measurable outcomes for ${activeDef.shortLabel}:`,
        `Here is how impact is measured on ${activeDef.shortLabel}:`,
        `Verified KPI benchmarks for ${activeDef.shortLabel}:`,
      ],
      tools: [
        `Technical architecture & tools powering ${activeDef.shortLabel}:`,
        `Here is the exact stack behind ${activeDef.shortLabel}:`,
        `End-to-end toolset used in ${activeDef.shortLabel}:`,
      ],
      details: [
        `Going deeper into ${activeDef.shortLabel}:`,
        `Operational & methodology breakdown for ${activeDef.shortLabel}:`,
        `Additional context on ${activeDef.shortLabel}:`,
      ],
    };

    const bodyByKind: Record<FollowUpKind, string> = {
      kpis: activeDef.followUpKpis,
      tools: activeDef.followUpTools,
      details: activeDef.followUpDetails,
    };

    const badgeSuffixByKind: Record<FollowUpKind, string> = {
      kpis: 'KPIs & Impact',
      tools: 'Stack & Architecture',
      details: 'Deep Dive',
    };

    const intro = introByKind[followUpKind][state.turnCount % 3];
    const nextFollowUps =
      followUpKind === 'kpis'
        ? ['Show tools', 'More details', activeDef.followUps[2] ?? STARTER_PROMPTS[0]]
        : followUpKind === 'tools'
          ? ['What KPIs?', 'More details', activeDef.followUps[2] ?? STARTER_PROMPTS[1]]
          : ['What KPIs?', 'Show tools', activeDef.followUps[2] ?? STARTER_PROMPTS[3]];

    return {
      badge: `${activeDef.shortLabel} · ${badgeSuffixByKind[followUpKind]}`,
      text: `${intro} ${bodyByKind[followUpKind]}`,
      metrics: activeDef.metrics,
      followUps: Array.from(new Set(nextFollowUps)).slice(0, 3),
      actionLink: activeDef.actionLink,
      matchedTopics: [activeDef.id],
      templateId,
      isBlended: false,
      isFollowUp: true,
      isOffTopic: false,
      nextState: {
        lastTopic: activeDef.id,
        recentTemplateIds: pushTemplateHistory(state.recentTemplateIds, templateId),
        turnCount: nextTurn,
      },
    };
  }

  // 4. Off-topic check (minimum confidence threshold = 3.0)
  if (!top || top.score < 3) {
    const variant = pickFreshVariant(OFF_TOPIC_VARIANTS, state.recentTemplateIds, state.turnCount);
    return {
      badge: 'Portfolio Scope Guide',
      text: variant.text,
      metrics: [],
      followUps: [...STARTER_PROMPTS],
      matchedTopics: [],
      templateId: variant.id,
      isBlended: false,
      isFollowUp: false,
      isOffTopic: true,
      nextState: {
        lastTopic: state.lastTopic,
        recentTemplateIds: pushTemplateHistory(state.recentTemplateIds, variant.id),
        turnCount: nextTurn,
      },
    };
  }

  const primaryDef = TOPIC_DEFINITIONS[top.id];

  // 5. Multi-Topic Blending: smoothly blend up to 2 matched topics when both score meaningfully
  const shouldBlend =
    second !== undefined &&
    second.score >= 3.5 &&
    second.score >= top.score * 0.55 &&
    second.id !== top.id;

  if (shouldBlend) {
    const secondaryDef = TOPIC_DEFINITIONS[second.id];
    const blendConnectors = [
      'Connecting both areas across Suon Lysorng’s work:',
      'Here is how those two pillars intersect in Lysorng’s portfolio:',
      'Looking across both tracks in parallel:',
    ] as const;

    const blendVariantIdx = state.turnCount % blendConnectors.length;
    const templateId = `blend_${primaryDef.id}_${secondaryDef.id}_v${blendVariantIdx + 1}`;
    const combinedMetrics = [
      primaryDef.metrics[0],
      secondaryDef.metrics[0],
      primaryDef.metrics[1] ?? secondaryDef.metrics[1],
    ].filter((m): m is AssistantMetric => Boolean(m));

    const blendedText = `${blendConnectors[blendVariantIdx]} ${primaryDef.blendSummary} ${secondaryDef.blendSummary} Ask "what KPIs?" or "show tools" to drill deeper into ${primaryDef.shortLabel}.`;

    const blendedFollowUps = Array.from(
      new Set([
        'What KPIs?',
        'Show tools',
        secondaryDef.followUps[0] ?? primaryDef.followUps[0],
      ])
    ).slice(0, 3);

    return {
      badge: `${primaryDef.shortLabel} + ${secondaryDef.shortLabel}`,
      text: blendedText,
      metrics: combinedMetrics,
      followUps: blendedFollowUps,
      actionLink: primaryDef.actionLink ?? secondaryDef.actionLink,
      matchedTopics: [primaryDef.id, secondaryDef.id],
      templateId,
      isBlended: true,
      isFollowUp: false,
      isOffTopic: false,
      nextState: {
        lastTopic: primaryDef.id,
        recentTemplateIds: pushTemplateHistory(state.recentTemplateIds, templateId),
        turnCount: nextTurn,
      },
    };
  }

  // 6. Single-Topic Executive Brief with Anti-Repetition Variation Pool
  const chosenVariant = pickFreshVariant(
    primaryDef.variants,
    state.recentTemplateIds,
    state.turnCount
  );

  const combinedText = chosenVariant.closingPrompt
    ? `${chosenVariant.text} ${chosenVariant.closingPrompt}`
    : chosenVariant.text;

  return {
    badge: primaryDef.badge,
    text: combinedText,
    metrics: primaryDef.metrics,
    followUps: primaryDef.followUps,
    actionLink: primaryDef.actionLink,
    matchedTopics: [primaryDef.id],
    templateId: chosenVariant.id,
    isBlended: false,
    isFollowUp: false,
    isOffTopic: false,
    nextState: {
      lastTopic: primaryDef.id,
      recentTemplateIds: pushTemplateHistory(state.recentTemplateIds, chosenVariant.id),
      turnCount: nextTurn,
    },
  };
}
