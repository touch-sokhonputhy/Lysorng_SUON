import {
  COMIN_ASIA_DIVISIONS,
  PROJECTS,
  RESEARCH,
  SKILLS_DATA,
  type HeroKpiId,
  type ProjectCategory,
  type ProjectItem,
  type ProjectScreenshotItem,
} from '../data/content';

export type ThemeMode = 'dark' | 'light';
export type ScenarioKey = 'Base' | 'Bull' | 'Bear';
export type ScenarioCameraPreset = 'iso' | 'front' | 'top';
export type ArchCameraPreset =
  | 'overview'
  | 'biFocus'
  | 'financeFocus'
  | 'automationFocus'
  | 'iso'
  | 'top'
  | 'core';

export interface DivisionNode3D {
  id: string;
  name: string;
  shortCode: string;
  x: number;
  z: number;
  angle: number;
  height: number;
  color: string;
  roleSummary: string;
  metricBadge: string;
}

const DIVISION_SHORT_CODES: Record<
  string,
  { code: string; color: string; role: string; height: number; badge: string }
> = {
  Finance: {
    code: 'FIN',
    color: '#10B981',
    role: 'Automated GL Journal Entries & Expense Claims via SAP B1 Service Layer',
    height: 1.92,
    badge: 'SAP B1 GL API',
  },
  Procurement: {
    code: 'PROC',
    color: '#34D399',
    role: 'Digital purchase requisitions & vendor approval workflows on Power Apps',
    height: 1.45,
    badge: 'Power Apps PR',
  },
  Inventory: {
    code: 'INV',
    color: '#14B8A6',
    role: 'Stock movement tracking & warehouse form digitization across EPC sites',
    height: 1.18,
    badge: 'Stock Control',
  },
  IT: {
    code: 'IT',
    color: '#10B981',
    role: 'Power Platform governance, SharePoint data lists & REST API connectors',
    height: 1.58,
    badge: 'API Governance',
  },
  QS: {
    code: 'QS',
    color: '#34D399',
    role: 'Quantity surveying cost control & EPC project P&L tracking',
    height: 1.34,
    badge: 'Project P&L',
  },
  HSEQ: {
    code: 'HSEQ',
    color: '#059669',
    role: 'Health, safety, environment & quality digital site inspections',
    height: 1.12,
    badge: 'Site Audits',
  },
  'Design & Engineering': {
    code: 'ENG',
    color: '#10B981',
    role: 'Engineering change approvals & technical document workflows',
    height: 1.66,
    badge: 'Design Flows',
  },
  Logistics: {
    code: 'LOG',
    color: '#34D399',
    role: 'Cross-border Cambodia & Laos fleet and delivery coordination',
    height: 1.84,
    badge: 'KH · LA Fleet',
  },
};

/**
 * Computes deterministic 3D bar & radial positions for Comin Asia's 8 business divisions.
 */
export function computeDivisionNodes3D(radius = 2.65): DivisionNode3D[] {
  const count = COMIN_ASIA_DIVISIONS.length;
  return COMIN_ASIA_DIVISIONS.map((name, idx) => {
    const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
    const meta = DIVISION_SHORT_CODES[name] ?? {
      code: name.slice(0, 3).toUpperCase(),
      color: '#10B981',
      role: 'Integrated Microsoft Power Platform & SAP Business One workflow',
      height: 1.35,
      badge: 'Power Platform',
    };
    return {
      id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name,
      shortCode: meta.code,
      x: Number((Math.cos(angle) * radius).toFixed(3)),
      z: Number((Math.sin(angle) * radius).toFixed(3)),
      angle,
      height: meta.height,
      color: meta.color,
      roleSummary: meta.role,
      metricBadge: meta.badge,
    };
  });
}

export function getScenarioCameraTarget(preset: ScenarioCameraPreset): {
  position: [number, number, number];
  target: [number, number, number];
} {
  switch (preset) {
    case 'front':
      return { position: [0, 1.15, 6.8], target: [0, 0.88, 0] };
    case 'top':
      return { position: [3.2, 6.8, 4.6], target: [0, 0.55, 0] };
    case 'iso':
    default:
      return { position: [0, 1.85, 11.1], target: [0, 0.68, 0] };
  }
}

export function getArchCameraTarget(preset: ArchCameraPreset): {
  position: [number, number, number];
  target: [number, number, number];
} {
  switch (preset) {
    case 'biFocus':
    case 'core':
      return { position: [0, 1.35, 6.2], target: [0, 1.02, 0] };
    case 'financeFocus':
      return { position: [-4.4, 1.3, 5.8], target: [-2.4, 0.15, 0.5] };
    case 'automationFocus':
      return { position: [4.6, 1.45, 5.8], target: [2.4, 0.35, 0.35] };
    case 'iso':
      return { position: [6.8, 4.6, 8.4], target: [0, 0.4, 0.15] };
    case 'top':
      return { position: [0.01, 7.8, 4.2], target: [0, 0.5, 0] };
    case 'overview':
    default:
      return { position: [0, 2.15, 10.8], target: [0, 0.62, 0] };
  }
}

export interface ScenarioDimensionRow {
  dimension: string;
  code: 'LIQ' | 'SOL' | 'PROF' | 'EFF';
  metricName: string;
  scorecardWeight: string;
  thresholdRule: string;
  y1: number;
  y2: number;
  y3: number;
  y1Metric: string;
  y2Metric: string;
  y3Metric: string;
}

export interface ScenarioMacroSummary {
  scenario: ScenarioKey;
  reportLabel: string;
  growthRate: string;
  rev2025: string;
  rev2026: string;
  rev2027: string;
  netIncome2Yr: string;
  currentRatio2027: string;
  highRiskShare: string;
  status: string;
}

/**
 * Exact Table 6 (Page 13 of 15) macro scenario forecast figures from
 * Cambodia_SME_Financial_Research_Portfolio.pdf (2025 Base – 2027 Forecast).
 */
export function getScenarioMacroSummary(scenario: ScenarioKey): ScenarioMacroSummary {
  if (scenario === 'Bull') {
    return {
      scenario: 'Bull',
      reportLabel: 'Optimistic Case',
      growthRate: '+15.0% p.a.',
      rev2025: '$142.8M',
      rev2026: '$164.2M',
      rev2027: '$188.8M',
      netIncome2Yr: '$37.2M',
      currentRatio2027: '1.72x',
      highRiskShare: '19% High-Risk',
      status: 'Strong expansion, expanding CFO',
    };
  }
  if (scenario === 'Bear') {
    return {
      scenario: 'Bear',
      reportLabel: 'Pessimistic Case',
      growthRate: '0.0% p.a.',
      rev2025: '$142.8M',
      rev2026: '$142.8M',
      rev2027: '$142.8M',
      netIncome2Yr: '$12.4M',
      currentRatio2027: '1.02x',
      highRiskShare: '28% High-Risk',
      status: 'Severe margin squeeze, debt distress',
    };
  }
  return {
    scenario: 'Base',
    reportLabel: 'Base Case',
    growthRate: '+8.0% p.a.',
    rev2025: '$142.8M',
    rev2026: '$154.2M',
    rev2027: '$166.5M',
    netIncome2Yr: '$24.8M',
    currentRatio2027: '1.54x',
    highRiskShare: '24% High-Risk',
    status: 'Stable trajectory, debt sustainable',
  };
}

export interface KpiHighlightState {
  highlightFlow: boolean;
  highlightDivisions: boolean;
  highlightTurnaround: boolean;
  filterSummary: string;
}

/**
 * Checks whether a configured asset/document constant is empty or a placeholder marker.
 */
export function isPlaceholderUrl(url: string | undefined | null): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  return trimmed.length === 0 || trimmed.startsWith('#replace-');
}

/**
 * Filters projects by category, keeping featured/flagship projects ordered first.
 */
export function filterProjectsByCategory(
  projects: readonly ProjectItem[],
  category: ProjectCategory
): ProjectItem[] {
  const filtered =
    category === 'All'
      ? [...projects]
      : projects.filter((project) => project.category === category);

  return filtered.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
}

/**
 * Filters project screenshot slots in sync with the active project category.
 */
export function filterScreenshotsByCategory(
  screenshots: readonly ProjectScreenshotItem[],
  category: ProjectCategory
): ProjectScreenshotItem[] {
  if (category === 'All') return [...screenshots];
  return screenshots.filter((item) => item.category === category);
}

/**
 * Wraps lightbox index navigation safely across [0, total - 1].
 */
export function cycleLightboxIndex(
  currentIndex: number,
  delta: 1 | -1,
  total: number
): number {
  if (total <= 0) return 0;
  return (currentIndex + delta + total) % total;
}

/**
 * Resolves cross-highlight states for Hero Report Canvas KPI slicers.
 */
export function getHighlightedVisualsForKpi(selectedKpi: HeroKpiId | null): KpiHighlightState {
  switch (selectedKpi) {
    case 'forms':
      return {
        highlightFlow: true,
        highlightDivisions: true,
        highlightTurnaround: false,
        filterSummary: '36 Forms Digitized · Comin Asia',
      };
    case 'divisions':
      return {
        highlightFlow: true,
        highlightDivisions: true,
        highlightTurnaround: false,
        filterSummary: '8 Divisions · Cambodia & Laos',
      };
    case 'turnaround':
      return {
        highlightFlow: false,
        highlightDivisions: false,
        highlightTurnaround: true,
        filterSummary: '-75% Reporting Turnaround · RMA',
      };
    case 'students':
      return {
        highlightFlow: false,
        highlightDivisions: false,
        highlightTurnaround: false,
        filterSummary: '3,000+ Students Trained · IFA',
      };
    case 'papers':
      return {
        highlightFlow: false,
        highlightDivisions: false,
        highlightTurnaround: false,
        filterSummary: '2 Published Papers · Editura Universitară',
      };
    default:
      return {
        highlightFlow: false,
        highlightDivisions: false,
        highlightTurnaround: false,
        filterSummary: '',
      };
  }
}

/**
 * 3-year financial ratio trajectories (FY25 Base → FY26F → FY27F) calibrated to
 * Table 4, Table 5, and Table 6 of Cambodia_SME_Financial_Research_Portfolio.pdf.
 */
export function getIllustrativeScenarioData(scenario: ScenarioKey): ScenarioDimensionRow[] {
  if (scenario === 'Bull') {
    return [
      {
        dimension: 'Liquidity',
        code: 'LIQ',
        metricName: 'Current Ratio (CR)',
        scorecardWeight: '30% Weight',
        thresholdRule: 'Score 1: CR > 1.50x',
        y1: 68,
        y2: 78,
        y3: 88,
        y1Metric: '1.42x CR',
        y2Metric: '1.58x CR',
        y3Metric: '1.72x CR',
      },
      {
        dimension: 'Solvency',
        code: 'SOL',
        metricName: 'Debt-to-Equity (D/E)',
        scorecardWeight: '25% Weight',
        thresholdRule: 'Score 1: D/E < 1.00x',
        y1: 64,
        y2: 74,
        y3: 84,
        y1Metric: '1.26x D/E',
        y2Metric: '1.04x D/E',
        y3Metric: '0.88x D/E',
      },
      {
        dimension: 'Profitability',
        code: 'PROF',
        metricName: 'Net Profit Margin (NPM)',
        scorecardWeight: '25% Weight',
        thresholdRule: 'Score 1: NPM > 10.0%',
        y1: 60,
        y2: 73,
        y3: 86,
        y1Metric: '7.3% NPM',
        y2Metric: '9.4% NPM',
        y3Metric: '10.5% NPM',
      },
      {
        dimension: 'Efficiency',
        code: 'EFF',
        metricName: 'Asset Turnover (T/O)',
        scorecardWeight: '20% Weight',
        thresholdRule: 'DSO < 40d · IC > 3.0x',
        y1: 66,
        y2: 77,
        y3: 89,
        y1Metric: '1.05x T/O',
        y2Metric: '1.24x T/O',
        y3Metric: '1.35x T/O',
      },
    ];
  }
  if (scenario === 'Bear') {
    return [
      {
        dimension: 'Liquidity',
        code: 'LIQ',
        metricName: 'Current Ratio (CR)',
        scorecardWeight: '30% Weight',
        thresholdRule: 'Score 3: CR < 1.00x',
        y1: 58,
        y2: 52,
        y3: 48,
        y1Metric: '1.42x CR',
        y2Metric: '1.18x CR',
        y3Metric: '1.02x CR',
      },
      {
        dimension: 'Solvency',
        code: 'SOL',
        metricName: 'Debt-to-Equity (D/E)',
        scorecardWeight: '25% Weight',
        thresholdRule: 'Score 3: D/E > 2.00x',
        y1: 55,
        y2: 49,
        y3: 44,
        y1Metric: '1.26x D/E',
        y2Metric: '1.48x D/E',
        y3Metric: '1.65x D/E',
      },
      {
        dimension: 'Profitability',
        code: 'PROF',
        metricName: 'Net Profit Margin (NPM)',
        scorecardWeight: '25% Weight',
        thresholdRule: 'Score 3: NPM < 5.0%',
        y1: 50,
        y2: 43,
        y3: 38,
        y1Metric: '7.3% NPM',
        y2Metric: '4.9% NPM',
        y3Metric: '3.8% NPM',
      },
      {
        dimension: 'Efficiency',
        code: 'EFF',
        metricName: 'Asset Turnover (T/O)',
        scorecardWeight: '20% Weight',
        thresholdRule: 'Working capital drag',
        y1: 54,
        y2: 48,
        y3: 45,
        y1Metric: '1.05x T/O',
        y2Metric: '0.95x T/O',
        y3Metric: '0.88x T/O',
      },
    ];
  }
  return [
    {
      dimension: 'Liquidity',
      code: 'LIQ',
      metricName: 'Current Ratio (CR)',
      scorecardWeight: '30% Weight',
      thresholdRule: 'Score 2: 1.00x–1.50x',
      y1: 64,
      y2: 68,
      y3: 73,
      y1Metric: '1.42x CR',
      y2Metric: '1.48x CR',
      y3Metric: '1.54x CR',
    },
    {
      dimension: 'Solvency',
      code: 'SOL',
      metricName: 'Debt-to-Equity (D/E)',
      scorecardWeight: '25% Weight',
      thresholdRule: 'Score 2: 1.00x–2.00x',
      y1: 61,
      y2: 65,
      y3: 70,
      y1Metric: '1.26x D/E',
      y2Metric: '1.18x D/E',
      y3Metric: '1.10x D/E',
    },
    {
      dimension: 'Profitability',
      code: 'PROF',
      metricName: 'Net Profit Margin (NPM)',
      scorecardWeight: '25% Weight',
      thresholdRule: 'Score 2: 5.0%–10.0%',
      y1: 56,
      y2: 62,
      y3: 68,
      y1Metric: '7.3% NPM',
      y2Metric: '7.8% NPM',
      y3Metric: '8.2% NPM',
    },
    {
      dimension: 'Efficiency',
      code: 'EFF',
      metricName: 'Asset Turnover (T/O)',
      scorecardWeight: '20% Weight',
      thresholdRule: 'Balanced working cap',
      y1: 62,
      y2: 67,
      y3: 72,
      y1Metric: '1.05x T/O',
      y2Metric: '1.12x T/O',
      y3Metric: '1.18x T/O',
    },
  ];
}

/**
 * Resolves initial theme: explicit stored preference wins; otherwise defaults to 'light' (Executive White).
 */
export function resolveInitialTheme(
  stored: string | null | undefined,
  _prefersDark?: boolean
): ThemeMode {
  if (stored === 'light' || stored === 'dark') {
    return stored;
  }
  return 'light';
}

/**
 * Computes left% and width% for a Gantt timeline bar across [minYear, maxYear].
 */
export function computeGanttPercentRange(
  startYear: number,
  startMonth: number,
  endYear: number,
  endMonth: number,
  minYear = 2021,
  maxYear = 2027
): { leftPct: number; widthPct: number } {
  const totalMonths = (maxYear - minYear) * 12;
  const startOffset = (startYear - minYear) * 12 + (startMonth - 1);
  const endOffset = (endYear - minYear) * 12 + endMonth;
  const clampedStart = Math.max(0, Math.min(totalMonths - 1, startOffset));
  const clampedEnd = Math.max(clampedStart + 2, Math.min(totalMonths, endOffset));

  const leftPct = Number(((clampedStart / totalMonths) * 100).toFixed(2));
  const widthPct = Number((((clampedEnd - clampedStart) / totalMonths) * 100).toFixed(2));
  return { leftPct, widthPct };
}

export interface MailtoComposerInput {
  name: string;
  organization: string;
  subject: string;
  message: string;
}

export interface MailtoValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof MailtoComposerInput, string>>;
  href?: string;
}

/**
 * Validates the mailto contact form and constructs a properly encoded mailto: URI.
 */
export function buildMailtoHref(
  recipientEmail: string,
  input: MailtoComposerInput
): MailtoValidationResult {
  const errors: Partial<Record<keyof MailtoComposerInput, string>> = {};
  const name = input.name.trim();
  const organization = input.organization.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (name.length < 2) {
    errors.name = 'Please enter your name.';
  }
  if (subject.length < 3) {
    errors.subject = 'Please enter a subject.';
  }
  if (message.length < 10) {
    errors.message = 'Please enter a message (at least 10 characters).';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const bodyLines = [
    message,
    '',
    '---',
    `From: ${name}`,
    ...(organization ? [`Organization: ${organization}`] : []),
  ];

  const params = new URLSearchParams({
    subject: `[Portfolio Inquiry] ${subject}`,
    body: bodyLines.join('\n'),
  });

  const query = params.toString().replace(/\+/g, '%20');

  return {
    valid: true,
    errors: {},
    href: `mailto:${recipientEmail}?${query}`,
  };
}

/**
 * Verifies core portfolio data integrity against the verified Section 1 brief.
 */
export function verifyContentIntegrity(): {
  projectCount: number;
  paperCount: number;
  pillarCount: number;
  allPapersHaveDoi: boolean;
  allPapersHaveBibtex: boolean;
} {
  return {
    projectCount: PROJECTS.length,
    paperCount: RESEARCH.papers.length,
    pillarCount: SKILLS_DATA.pillars.length,
    allPapersHaveDoi: RESEARCH.papers.every(
      (p) => p.doiUrl === 'https://doi.org/10.5682/9786062822002'
    ),
    allPapersHaveBibtex: RESEARCH.papers.every(
      (p) => p.bibtex.includes('@incollection{') && p.bibtex.includes('978-606-28-2200-2')
    ),
  };
}

export interface CardTiltAndSpotlight {
  rotateX: number;
  rotateY: number;
  spotX: number;
  spotY: number;
  spotXPct: number;
  spotYPct: number;
}

/**
 * Computes bounded 3D perspective tilt angles (in degrees) and spotlight pixel/percentage
 * coordinates from pointer position relative to a card bounding box.
 */
export function computeCardTiltAndSpotlight(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  maxTiltDeg = 3.2
): CardTiltAndSpotlight {
  const safeWidth = Math.max(1, rect.width);
  const safeHeight = Math.max(1, rect.height);
  const spotX = Math.max(0, Math.min(safeWidth, clientX - rect.left));
  const spotY = Math.max(0, Math.min(safeHeight, clientY - rect.top));

  const normX = (spotX / safeWidth) * 2 - 1; // -1 to 1
  const normY = (spotY / safeHeight) * 2 - 1; // -1 to 1

  const clampedMax = Math.max(0, Math.min(12, maxTiltDeg));
  const rotateY = Number((normX * clampedMax).toFixed(2));
  const rotateX = Number((-normY * clampedMax).toFixed(2));

  return {
    rotateX,
    rotateY,
    spotX: Math.round(spotX),
    spotY: Math.round(spotY),
    spotXPct: Number(((spotX / safeWidth) * 100).toFixed(1)),
    spotYPct: Number(((spotY / safeHeight) * 100).toFixed(1)),
  };
}

/**
 * Splits a text string into clean word tokens for masked text-reveal animations.
 */
export function splitTextForReveal(text: string): string[] {
  return text
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 0);
}

/**
 * Computes bounded stagger delay (in seconds) for scroll-triggered item sequences.
 */
export function computeStaggerDelay(
  index: number,
  baseDelay = 0,
  stepSec = 0.055,
  maxDelaySec = 0.45
): number {
  const raw = Math.max(0, baseDelay) + Math.max(0, index) * Math.max(0, stepSec);
  return Number(Math.min(maxDelaySec, raw).toFixed(3));
}

export type PolyhedronKind = 'icosahedron' | 'octahedron' | 'dodecahedron' | 'tetrahedron';

export interface HeroPolyhedronSpec {
  id: string;
  kind: PolyhedronKind;
  basePosition: [number, number, number];
  radius: number;
  depthFactor: number;
  floatSpeed: number;
  floatAmplitude: number;
  phaseOffset: number;
  initialRotation: [number, number, number];
  rotationSpeed: [number, number, number];
  surfaceColor: string;
  wireColor: string;
  opacity: number;
}

export interface PolyhedronFrameState {
  position: [number, number, number];
  rotation: [number, number, number];
}

/**
 * Returns 6 subtle floating geometric polyhedron specifications for the HeroSection
 * Three.js background layer, tuned for dark and light themes.
 */
export function getHeroPolyhedronSpecs(theme: ThemeMode): HeroPolyhedronSpec[] {
  const isDark = theme === 'dark';
  return [
    {
      id: 'poly-nw-icosa',
      kind: 'icosahedron',
      basePosition: [-6.1, 2.35, -1.6],
      radius: 0.42,
      depthFactor: 0.36,
      floatSpeed: 0.72,
      floatAmplitude: 0.14,
      phaseOffset: 0.2,
      initialRotation: [0.35, 0.52, 0.18],
      rotationSpeed: [0.16, 0.24, 0.08],
      surfaceColor: isDark ? '#112638' : '#E2EDF5',
      wireColor: isDark ? '#10B981' : '#0F766E',
      opacity: isDark ? 0.3 : 0.22,
    },
    {
      id: 'poly-sw-octa',
      kind: 'octahedron',
      basePosition: [-5.85, -2.05, -1.2],
      radius: 0.34,
      depthFactor: 0.46,
      floatSpeed: 0.86,
      floatAmplitude: 0.12,
      phaseOffset: 1.4,
      initialRotation: [0.62, 0.21, 0.44],
      rotationSpeed: [-0.21, 0.18, 0.12],
      surfaceColor: isDark ? '#132B3A' : '#E6F2EE',
      wireColor: isDark ? '#34D399' : '#10B981',
      opacity: isDark ? 0.28 : 0.2,
    },
    {
      id: 'poly-mid-dodeca',
      kind: 'dodecahedron',
      basePosition: [-3.8, 2.65, -2.5],
      radius: 0.34,
      depthFactor: 0.22,
      floatSpeed: 0.64,
      floatAmplitude: 0.1,
      phaseOffset: 2.5,
      initialRotation: [0.18, 0.74, 0.29],
      rotationSpeed: [0.12, -0.19, 0.09],
      surfaceColor: isDark ? '#162233' : '#E8EEF5',
      wireColor: isDark ? '#38BDF8' : '#0F2942',
      opacity: isDark ? 0.22 : 0.16,
    },
    {
      id: 'poly-ne-octa',
      kind: 'octahedron',
      basePosition: [6.05, 2.35, -1.65],
      radius: 0.4,
      depthFactor: 0.34,
      floatSpeed: 0.78,
      floatAmplitude: 0.13,
      phaseOffset: 3.6,
      initialRotation: [0.48, 0.31, 0.65],
      rotationSpeed: [0.19, 0.22, -0.11],
      surfaceColor: isDark ? '#122938' : '#E3EFEA',
      wireColor: isDark ? '#10B981' : '#0F766E',
      opacity: isDark ? 0.28 : 0.21,
    },
    {
      id: 'poly-se-icosa',
      kind: 'icosahedron',
      basePosition: [6.15, -2.15, -1.25],
      radius: 0.44,
      depthFactor: 0.42,
      floatSpeed: 0.68,
      floatAmplitude: 0.14,
      phaseOffset: 4.7,
      initialRotation: [0.27, 0.58, 0.41],
      rotationSpeed: [-0.15, 0.21, 0.14],
      surfaceColor: isDark ? '#102436' : '#E1ECF4',
      wireColor: isDark ? '#38BDF8' : '#0284C7',
      opacity: isDark ? 0.26 : 0.19,
    },
    {
      id: 'poly-center-tetra',
      kind: 'tetrahedron',
      basePosition: [3.95, -2.55, -2.4],
      radius: 0.32,
      depthFactor: 0.26,
      floatSpeed: 0.92,
      floatAmplitude: 0.1,
      phaseOffset: 5.4,
      initialRotation: [0.51, 0.19, 0.37],
      rotationSpeed: [0.22, -0.17, 0.15],
      surfaceColor: isDark ? '#182838' : '#EBF1F6',
      wireColor: isDark ? '#F2C811' : '#B8920A',
      opacity: isDark ? 0.22 : 0.16,
    },
  ];
}

/**
 * Deterministically computes a polyhedron's target 3D position and Euler rotation
 * at a given timestamp and normalized pointer position (`[-1, 1]`), respecting
 * `prefers-reduced-motion`.
 */
export function computePolyhedronFrameState(
  spec: HeroPolyhedronSpec,
  elapsedSec: number,
  pointerNdc: { x: number; y: number },
  reducedMotion: boolean
): PolyhedronFrameState {
  const [bx, by, bz] = spec.basePosition;
  const [irx, iry, irz] = spec.initialRotation;

  if (reducedMotion) {
    return {
      position: [bx, by, bz],
      rotation: [irx, iry, irz],
    };
  }

  const clampedX = Math.max(-1, Math.min(1, pointerNdc.x));
  const clampedY = Math.max(-1, Math.min(1, pointerNdc.y));

  const floatY = Math.sin(elapsedSec * spec.floatSpeed + spec.phaseOffset) * spec.floatAmplitude;
  const floatX =
    Math.cos(elapsedSec * (spec.floatSpeed * 0.65) + spec.phaseOffset) *
    (spec.floatAmplitude * 0.45);

  const parallaxX = clampedX * spec.depthFactor;
  const parallaxY = clampedY * spec.depthFactor * 0.75;
  const parallaxZ = (Math.abs(clampedX) + Math.abs(clampedY)) * spec.depthFactor * 0.18;

  const [srx, sry, srz] = spec.rotationSpeed;
  const rx = irx + elapsedSec * srx - clampedY * 0.28 * spec.depthFactor;
  const ry = iry + elapsedSec * sry + clampedX * 0.35 * spec.depthFactor;
  const rz = irz + elapsedSec * srz;

  return {
    position: [
      Number((bx + floatX + parallaxX).toFixed(4)),
      Number((by + floatY + parallaxY).toFixed(4)),
      Number((bz + parallaxZ).toFixed(4)),
    ],
    rotation: [Number(rx.toFixed(4)), Number(ry.toFixed(4)), Number(rz.toFixed(4))],
  };
}


