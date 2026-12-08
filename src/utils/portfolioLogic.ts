import {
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

export interface ScenarioDimensionRow {
  dimension: string;
  y1: number;
  y2: number;
  y3: number;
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
        filterSummary: '-50% Reporting Turnaround · RMA',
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
 * Illustrative 3-year ratio family trajectories for Base / Bull / Bear scenario explorer.
 */
export function getIllustrativeScenarioData(scenario: ScenarioKey): ScenarioDimensionRow[] {
  if (scenario === 'Bull') {
    return [
      { dimension: 'Liquidity', y1: 68, y2: 78, y3: 88 },
      { dimension: 'Solvency', y1: 64, y2: 74, y3: 84 },
      { dimension: 'Profitability', y1: 60, y2: 73, y3: 86 },
      { dimension: 'Efficiency', y1: 66, y2: 77, y3: 89 },
    ];
  }
  if (scenario === 'Bear') {
    return [
      { dimension: 'Liquidity', y1: 58, y2: 52, y3: 48 },
      { dimension: 'Solvency', y1: 55, y2: 49, y3: 44 },
      { dimension: 'Profitability', y1: 50, y2: 43, y3: 38 },
      { dimension: 'Efficiency', y1: 54, y2: 48, y3: 45 },
    ];
  }
  return [
    { dimension: 'Liquidity', y1: 64, y2: 68, y3: 73 },
    { dimension: 'Solvency', y1: 61, y2: 65, y3: 70 },
    { dimension: 'Profitability', y1: 56, y2: 62, y3: 68 },
    { dimension: 'Efficiency', y1: 62, y2: 67, y3: 72 },
  ];
}

/**
 * Resolves initial theme: explicit stored preference wins; otherwise defaults to 'dark'.
 */
export function resolveInitialTheme(
  stored: string | null | undefined,
  _prefersDark?: boolean
): ThemeMode {
  if (stored === 'light' || stored === 'dark') {
    return stored;
  }
  return 'dark';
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
