import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileText,
  Layers,
  Maximize2,
  PanelRightOpen,
  ShieldCheck,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  COMIN_ASIA_DIVISIONS,
  INTERNATIONAL_BI_DELIVERABLES,
  PROJECT_CATEGORIES,
  PROJECT_SCREENSHOTS,
  PROJECTS,
  REPORTING_TURNAROUND_DATA,
  SME_PROJECT_ANATOMY,
  type ProjectCategory,
  type ProjectItem,
} from '../../data/content';
import {
  filterProjectsByCategory,
  isPlaceholderUrl,
  type ThemeMode,
} from '../../utils/portfolioLogic';
import { PowerPlatformPipeline3D } from '../rollout/PowerPlatformPipeline3D';
import { ScenarioChartPanel } from '../three/ScenarioChartPanel';
import { TECH_ICONS, TechBadge } from '../ui/BrandIcons';
import {
  BentoTiltCard,
  Button,
  EASE_PRODUCT,
  Modal,
  Reveal,
  SectionHeading,
  SideDrawer,
} from '../ui/Primitives';
import { AnimatedKpiValue, HairlineDivider } from '../ui/ScrollReveal';
import { getCappedStaggerMs, ScrollSlideIn } from '../ui/ScrollSlideIn';

interface ProjectsSectionProps {
  theme: ThemeMode;
  onNotify: (message: string) => void;
}

const FLAGSHIP_TOP_KPIS = [
  { value: '100 SMEs', label: '300 Firm-Years' },
  { value: '14 Ratios', label: '12-Tab Excel' },
  { value: '12 Checks', label: 'Python ETL QA' },
  { value: '5 BI Pages', label: '35+ DAX' },
] as const;

const CONCISE_PROJECT_LINES: Record<string, string> = {
  'cambodia-sme-credit-risk':
    '100 Cambodian SMEs modeled across 300 firm-years—benchmarked to NBC, NIS, and World Bank.',
  'epc-sap-automation':
    '36 paper workflows replaced with Power Platform & SAP B1 Service Layer API.',
  'rma-conglomerate-analytics':
    'Multi-entity BI suites cutting weekly & monthly reporting turnaround by 75%.',
  'international-bi-deliverables':
    'Bespoke workforce, training, and payroll analytics across AU, LA, and KH.',
};

const IDENTITY_CHECKS = [
  {
    id: 'balance-sheet',
    label: 'Balance Sheet Identity',
    formula: 'Assets = Liabilities + Equity',
    rule: 'Verifies every firm-year balance sheet balances within zero tolerance across all 300 modeled firm-years before DAX aggregation.',
    checksIncluded: 'Balance check, sign validation, retained earnings roll-forward, equity tie-out',
  },
  {
    id: 'cash-recon',
    label: 'Cash Reconciliation',
    formula: 'Ending Cash = Opening Cash + Net Cash Flows',
    rule: 'Reconciles cash flow statement deltas against balance-sheet cash lines across all 100 SMEs during Python ETL staging.',
    checksIncluded: 'Working capital delta check, debt-service tie-out, ratio denominator guards, missing-value audit',
  },
] as const;

const RMA_SUBSIDIARIES = [
  'AVR',
  'BSP Finance',
  'Comin KH/LA/VN',
  'EFG Cambodia',
  'RMA Auto',
] as const;

function ProjectTileVisual({
  project,
  theme,
  onZoomScreenshot,
  onOpen3DPipeline,
}: {
  project: ProjectItem;
  theme: ThemeMode;
  onZoomScreenshot: (src: string, title: string) => void;
  onOpen3DPipeline?: () => void;
}) {
  const [epcTab, setEpcTab] = useState<'form' | 'divisions'>('form');
  const screenshot = PROJECT_SCREENSHOTS[project.id];

  if (project.id === 'epc-sap-automation') {
    return (
      <div className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] overflow-hidden">
        <div className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 border-b border-[var(--border)] bg-[var(--panel)]">
          <div
            role="tablist"
            aria-label="Comin Asia SAP Business One visual view"
            className="inline-flex items-center gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={epcTab === 'form'}
              onClick={() => setEpcTab('form')}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center px-2.5 rounded-[6px] font-mono-data text-[11px] transition-colors duration-200 cursor-pointer ${
                epcTab === 'form'
                  ? 'bg-[var(--raised)] text-[var(--text)] font-semibold border border-[var(--border-strong)]'
                  : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              Digital Form V3
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={epcTab === 'divisions'}
              onClick={() => setEpcTab('divisions')}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center px-2.5 rounded-[6px] font-mono-data text-[11px] transition-colors duration-200 cursor-pointer ${
                epcTab === 'divisions'
                  ? 'bg-[var(--raised)] text-[var(--text)] font-semibold border border-[var(--border-strong)]'
                  : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              8 Divisions
            </button>
          </div>

          <button
            type="button"
            onClick={onOpen3DPipeline}
            aria-label="Open interactive 3D Power Platform and SAP Business One pipeline"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 px-2.5 rounded-[6px] font-mono-data text-[11px] font-semibold text-[var(--accent-text)] bg-[var(--accent-soft)] border border-[var(--accent-border)] hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] transition-colors duration-200 cursor-pointer shrink-0"
          >
            <Layers className="w-3.5 h-3.5" strokeWidth={1.7} aria-hidden="true" />
            <span>3D Pipeline</span>
          </button>
        </div>

        {epcTab === 'form' && screenshot ? (
          <button
            type="button"
            onClick={() => onZoomScreenshot(screenshot, project.title)}
            aria-label={`Open full-size dashboard preview for ${project.title}`}
            className="block w-full aspect-[16/9] overflow-hidden cursor-pointer bg-[#F6F8FB] dark:bg-[#0D1626]"
          >
            <img
              src={screenshot}
              alt={`Dashboard preview for ${project.title}`}
              loading="lazy"
              className="w-full h-full object-contain"
            />
          </button>
        ) : (
          <div className="p-3 space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              {COMIN_ASIA_DIVISIONS.map((div) => (
                <div
                  key={div}
                  className="px-2.5 py-1.5 rounded-[5px] border border-[var(--border)] bg-[var(--panel)] text-xs font-medium text-[var(--text)] leading-snug"
                >
                  {div}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (screenshot) {
    return (
      <div className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] overflow-hidden">
        <div className="flex items-center justify-between px-3 py-1.5 border-b border-[var(--border)] bg-[var(--panel)]">
          <span className="font-mono-data text-xs text-[var(--muted)] truncate">
            Live Power Apps V3 Portal
          </span>
          <button
            type="button"
            onClick={() => onZoomScreenshot(screenshot, project.title)}
            aria-label={`Zoom screenshot for ${project.title}`}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 px-2 rounded-[6px] font-mono-data text-xs text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)] transition-colors duration-200 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
            <span>Zoom</span>
          </button>
        </div>
        <button
          type="button"
          onClick={() => onZoomScreenshot(screenshot, project.title)}
          aria-label={`Open full-size dashboard preview for ${project.title}`}
          className="block w-full aspect-[16/9] overflow-hidden cursor-pointer bg-[#F6F8FB] dark:bg-[#0D1626]"
        >
          <img
            src={screenshot}
            alt={`Dashboard preview for ${project.title}`}
            loading="lazy"
            className="w-full h-full object-contain"
          />
        </button>
      </div>
    );
  }

  if (project.id === 'rma-conglomerate-analytics') {
    const axisColor = theme === 'dark' ? '#94A3B8' : '#475569';
    const tooltipBg = theme === 'dark' ? '#121620' : '#FFFFFF';
    const tooltipBorder = theme === 'dark' ? '#334155' : '#CBD5E1';

    return (
      <div className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border)] bg-[var(--panel)]">
          <span className="font-mono-data text-xs text-[var(--muted)]">
            Turnaround Benchmark
          </span>
          <span className="font-mono-data tabular-nums text-xs font-semibold text-[var(--data-green)]">
            -75% Reporting Time
          </span>
        </div>
        <div className="p-3 space-y-2">
          <div
            className="h-[82px] w-full"
            role="img"
            aria-label="Bar chart showing weekly and monthly reporting turnaround reduced by 75% from 100% manual baseline to 25% with automated BI."
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={REPORTING_TURNAROUND_DATA}
                layout="vertical"
                margin={{ top: 2, right: 14, left: 0, bottom: 2 }}
              >
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis
                  type="category"
                  dataKey="stage"
                  width={102}
                  tick={{ fill: axisColor, fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [`${value ?? 0}%`, 'Relative time']}
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    border: `1px solid ${tooltipBorder}`,
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontFamily: 'JetBrains Mono',
                  }}
                />
                <Bar dataKey="index" radius={[0, 4, 4, 0]} barSize={15}>
                  <Cell fill="#E11D48" />
                  <Cell fill="#0F766E" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          {/* Accessible tabular data alternative for screen readers & text inspection */}
          <table className="sr-only">
            <caption>RMA Cambodia Reporting Turnaround Comparison</caption>
            <thead>
              <tr>
                <th scope="col">Reporting Stage</th>
                <th scope="col">Relative Turnaround Time</th>
              </tr>
            </thead>
            <tbody>
              {REPORTING_TURNAROUND_DATA.map((row) => (
                <tr key={row.stage}>
                  <td>{row.stage}</td>
                  <td>{row.index}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex flex-wrap gap-1 pt-1.5 border-t border-[var(--border)]">
            {RMA_SUBSIDIARIES.map((sub) => (
              <span
                key={sub}
                className="font-mono-data text-[10.5px] px-1.5 py-0.5 rounded bg-[var(--panel)] border border-[var(--border)] text-[var(--muted)]"
              >
                {sub}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Clean 3-row stacked highlight list
  return (
    <div className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border)] bg-[var(--panel)]">
        <span className="font-mono-data text-xs text-[var(--muted)]">
          Client Deliverables
        </span>
        <span className="font-mono-data tabular-nums text-xs text-[var(--accent-text)]">
          2024 · 3 Entities
        </span>
      </div>
      <ul className="divide-y divide-[var(--border)]">
        {INTERNATIONAL_BI_DELIVERABLES.map((row) => (
          <li
            key={row.client}
            className="px-3 py-2.5 bg-[var(--panel)]/45 hover:bg-[var(--panel)] transition-colors duration-200"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text)] truncate">
                {row.client}
              </span>
              <span className="font-mono-data tabular-nums text-[10.5px] text-[var(--muted)] shrink-0">
                {row.date}
              </span>
            </div>
            <div className="mt-0.5 text-xs text-[var(--muted)] truncate">
              {row.deliverable}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProjectsSection({ theme, onNotify }: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [reportModalProject, setReportModalProject] = useState<ProjectItem | null>(null);
  const [showTechArchitecture, setShowTechArchitecture] = useState(false);
  const [activeCheckId, setActiveCheckId] =
    useState<(typeof IDENTITY_CHECKS)[number]['id']>('balance-sheet');
  const [zoomedImage, setZoomedImage] = useState<{ src: string; title: string } | null>(null);
  const [showPipelineModal, setShowPipelineModal] = useState(false);

  const visibleProjects = useMemo(
    () => filterProjectsByCategory(PROJECTS, activeCategory),
    [activeCategory]
  );

  const activeCheck =
    IDENTITY_CHECKS.find((c) => c.id === activeCheckId) ?? IDENTITY_CHECKS[0];

  const handleReportDownload = (project: ProjectItem) => {
    const url = project.report?.url;
    if (isPlaceholderUrl(url)) {
      onNotify(
        'Report PDF placeholder active — place your PDF in /public/docs/ and update REPORT_URL in src/data/content.ts.'
      );
      return;
    }
    const link = document.createElement('a');
    link.href = url!;
    link.download = 'Cambodia_SME_Financial_Research_Portfolio.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative py-10 sm:py-16 scroll-mt-24"
    >
      <HairlineDivider className="absolute top-0 left-0 right-0" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            id="projects-heading"
            eyebrow="05 · Case Studies"
            title="Projects"
            subtitle="Credit risk research, SAP automation, and multi-entity BI."
            rightSlot={
              <div
                role="tablist"
                aria-label="Filter projects by category"
                className="flex flex-wrap items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--panel)] p-1"
              >
                {PROJECT_CATEGORIES.map((category) => {
                  const isActive = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(category)}
                      className={`relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-3.5 py-2 rounded-[6px] text-xs font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'text-[var(--accent-contrast)] font-semibold'
                          : 'text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="project-filter-pill"
                          transition={{ duration: 0.25, ease: EASE_PRODUCT }}
                          className="absolute inset-0 rounded-[6px] bg-[var(--accent)]"
                        />
                      )}
                      <span className="relative z-10">{category}</span>
                    </button>
                  );
                })}
              </div>
            }
          />
        </Reveal>

        <div className="mt-7 space-y-6">
          {/* Flagship SME Card (3D Scenario Forecast Console 100% Untouched) */}
          {visibleProjects
            .filter((p) => p.featured)
            .map((project) => (
              <Reveal key={project.id} delay={0.04}>
                <BentoTiltCard
                  as="article"
                  enableTilt={false}
                  data-testid="flagship-project-bento-card"
                  className="bi-panel overflow-hidden"
                >
                  {/* Flagship Header Strip */}
                  <div className="px-5 py-4 sm:px-6 border-b border-[var(--border)] bg-[var(--raised)]/60 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 font-mono-data text-xs">
                        <span className="px-2 py-0.5 rounded bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold">
                          Flagship Research
                        </span>
                        <span className="text-[var(--muted)]">{project.period}</span>
                        <span className="text-[var(--muted)]">·</span>
                        <span className="text-[var(--muted)]">NBC · NIS · World Bank</span>
                      </div>
                      <h3 className="mt-1.5 text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[var(--text)]">
                        {project.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setReportModalProject(project)}
                      >
                        <FileText className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                        <span>Open Report (PDF)</span>
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleReportDownload(project)}
                      >
                        <Download className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                        <span>Download ({project.report?.sizeLabel ?? '1.38 MB'})</span>
                      </Button>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-5">
                    {/* Streamlined 12-Col Bento: Directional Left/Right Slide-In on Desktop, Upward 12px on Mobile */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start overflow-x-clip">
                      <div className="lg:col-span-5">
                        <ScrollSlideIn direction="left" className="flex flex-col justify-between gap-4">
                          <p className="text-base leading-relaxed text-[var(--muted)]">
                            {CONCISE_PROJECT_LINES[project.id] ?? project.summary}
                          </p>

                          {/* Top 4 High-Signal KPIs */}
                          <div className="grid grid-cols-2 gap-2.5">
                            {FLAGSHIP_TOP_KPIS.map((stat) => (
                              <div
                                key={stat.value}
                                className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] px-3.5 py-3"
                              >
                                <div className="text-base font-semibold text-[var(--text)] leading-none">
                                  <AnimatedKpiValue value={stat.value} />
                                </div>
                                <div className="mt-1.5 text-xs text-[var(--muted)] leading-tight">
                                  {stat.label}
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Tech Badges */}
                          <div className="flex flex-wrap gap-1.5">
                            {project.tags.map((tag) => (
                              <TechBadge key={tag} label={tag} />
                            ))}
                          </div>

                          {/* Progressive Disclosure Controls */}
                          <div className="pt-2 border-t border-[var(--border)] flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setShowTechArchitecture((prev) => !prev)}
                              aria-expanded={showTechArchitecture}
                              className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3.5 py-2 rounded-[8px] border border-[var(--border-strong)] bg-[var(--raised)] hover:bg-[var(--panel)] text-xs font-medium text-[var(--text)] transition-colors duration-200 cursor-pointer"
                            >
                              <span>
                                {showTechArchitecture
                                  ? 'Hide ETL & 14-Ratio Architecture'
                                  : 'Show Technical ETL & 14-Ratio Architecture'}
                              </span>
                              {showTechArchitecture ? (
                                <ChevronUp className="w-4 h-4 text-[var(--muted)]" strokeWidth={1.7} aria-hidden="true" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-[var(--muted)]" strokeWidth={1.7} aria-hidden="true" />
                              )}
                            </button>

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedProject(project)}
                              aria-label={`View case study details for ${project.title}`}
                            >
                              <PanelRightOpen className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                              <span>View case study</span>
                            </Button>
                          </div>
                        </ScrollSlideIn>
                      </div>

                      {/* Right Column: Interactive 3D Scenario Surface Console — UNTOUCHED */}
                      <div className="lg:col-span-7">
                        <ScrollSlideIn direction="right" delayMs={70}>
                          <ScenarioChartPanel theme={theme} />
                        </ScrollSlideIn>
                      </div>
                    </div>

                    {/* Collapsible Technical Architecture (3-Stage Pipeline + 12-Rule Python ETL + 14 Ratios) */}
                    <AnimatePresence initial={false}>
                      {showTechArchitecture && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25, ease: EASE_PRODUCT }}
                          className="overflow-hidden"
                        >
                          <div className="pt-5 border-t border-[var(--border)] space-y-4">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                              {/* 3-Stage Pipeline */}
                              <div className="lg:col-span-6 rounded-[8px] border border-[var(--border)] bg-[var(--raised)] p-4">
                                <div className="font-mono-data text-xs text-[var(--muted)] mb-2.5">
                                  End-to-End Analytics Architecture
                                </div>
                                <div className="space-y-2">
                                  {SME_PROJECT_ANATOMY.pipeline.map((stage, sIdx) => (
                                    <div
                                      key={stage.step}
                                      className="flex items-start gap-3 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] p-2.5"
                                    >
                                      <span
                                        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] border border-[var(--border)] bg-[var(--raised)]"
                                        style={{ color: TECH_ICONS[stage.iconKey].brandColor }}
                                      >
                                        {TECH_ICONS[stage.iconKey].render('w-4 h-4')}
                                      </span>
                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="text-xs font-semibold text-[var(--text)]">
                                            {stage.title}
                                          </span>
                                          <span className="font-mono-data text-[10.5px] text-[var(--muted)]">
                                            {stage.step}
                                          </span>
                                        </div>
                                        <p className="mt-0.5 text-xs text-[var(--muted)]">
                                          {stage.detail}
                                        </p>
                                      </div>
                                      {sIdx < SME_PROJECT_ANATOMY.pipeline.length - 1 && (
                                        <ArrowRight
                                          className="hidden sm:block w-4 h-4 text-[var(--muted)] self-center shrink-0"
                                          strokeWidth={1.5}
                                          aria-hidden="true"
                                        />
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* 12-Rule Python ETL Inspector */}
                              <div className="lg:col-span-6 rounded-[8px] border border-[var(--border)] bg-[var(--raised)] p-4 flex flex-col justify-between gap-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <ShieldCheck
                                      className="w-4 h-4 text-[var(--data-green)]"
                                      strokeWidth={1.6}
                                      aria-hidden="true"
                                    />
                                    <span className="text-xs font-semibold text-[var(--text)]">
                                      Python ETL Integrity Checks (12 Rules)
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] p-1">
                                    {IDENTITY_CHECKS.map((chk) => {
                                      const active = chk.id === activeCheck.id;
                                      return (
                                        <button
                                          key={chk.id}
                                          type="button"
                                          onClick={() => setActiveCheckId(chk.id)}
                                          className={`inline-flex min-h-[44px] items-center px-2.5 py-1.5 rounded-[5px] font-mono-data text-xs transition-colors duration-200 cursor-pointer ${
                                            active
                                              ? 'bg-[var(--raised)] text-[var(--text)] font-semibold border border-[var(--border-strong)]'
                                              : 'text-[var(--muted)] hover:text-[var(--text)]'
                                          }`}
                                        >
                                          {chk.label}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>

                                <div className="rounded-[6px] border border-[var(--border)] bg-[var(--panel)] px-3.5 py-3 flex-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <code className="font-mono-data text-xs font-semibold text-[var(--data-green)]">
                                      {activeCheck.formula}
                                    </code>
                                    <span className="inline-flex items-center gap-1 font-mono-data text-[10.5px] text-[var(--data-green)]">
                                      <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                                      <span>Enforced</span>
                                    </span>
                                  </div>
                                  <p className="mt-1.5 text-xs text-[var(--muted)] leading-relaxed">
                                    {activeCheck.rule}
                                  </p>
                                  <p className="mt-1.5 font-mono-data text-[10.5px] text-[var(--muted)]">
                                    Scope: {activeCheck.checksIncluded}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* 4 Financial Ratio Families */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                              {SME_PROJECT_ANATOMY.ratioFamilies.map((fam) => (
                                <div
                                  key={fam.name}
                                  className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] px-3.5 py-2.5"
                                >
                                  <div className="text-xs font-semibold text-[var(--text)]">
                                    {fam.name}
                                  </div>
                                  <p className="mt-1 text-xs text-[var(--muted)] leading-relaxed">
                                    {fam.scope}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </BentoTiltCard>
              </Reveal>
            ))}

          {/* Supporting 3-Column Project Grid */}
          <motion.div layout className="grid grid-cols-1 lg:grid-cols-3 gap-5 overflow-x-clip">
            <AnimatePresence mode="popLayout">
              {visibleProjects
                .filter((p) => !p.featured)
                .map((project, idx) => (
                  <motion.div
                    key={project.id}
                    layout
                    exit={{ opacity: 0, y: -8 }}
                    transition={{
                      duration: 0.28,
                      ease: EASE_PRODUCT,
                    }}
                    className="h-full"
                  >
                    <ScrollSlideIn delayMs={getCappedStaggerMs(idx)} className="h-full">
                    <BentoTiltCard
                      as="article"
                      maxTiltDeg={2.0}
                      data-testid={`project-bento-card-${project.id}`}
                      className="bi-panel h-full p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3.5">
                        <div>
                          <div className="flex items-center justify-between gap-2 font-mono-data text-xs text-[var(--muted)]">
                            <span>{project.subtitle}</span>
                            <span>{project.period}</span>
                          </div>
                          <h3 className="mt-1.5 text-base font-semibold leading-snug text-[var(--text)]">
                            {project.title}
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                            {CONCISE_PROJECT_LINES[project.id] ?? project.summary}
                          </p>
                        </div>

                        {/* Real Screenshot / Benchmark Chart / Stacked Client Highlights */}
                        <ProjectTileVisual
                          project={project}
                          theme={theme}
                          onZoomScreenshot={(src, title) => setZoomedImage({ src, title })}
                          onOpen3DPipeline={() => setShowPipelineModal(true)}
                        />

                        {/* 3 Compact KPI Blocks */}
                        <div className="grid grid-cols-3 gap-2">
                          {project.kpis.map((kpi) => (
                            <div
                              key={kpi.label}
                              className="rounded-[6px] border border-[var(--border)] bg-[var(--raised)] px-2.5 py-2 flex flex-col justify-between"
                            >
                              <div className="text-xs font-semibold text-[var(--text)] leading-snug">
                                <AnimatedKpiValue value={kpi.value} />
                              </div>
                              <div className="mt-0.5 text-[10.5px] text-[var(--muted)] leading-tight">
                                {kpi.label}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Footer: Compact Tech Stack + View Details */}
                      <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1 min-w-0">
                          {project.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="font-mono-data text-[10.5px] px-2 py-0.5 rounded-[5px] border border-[var(--border)] bg-[var(--raised)] text-[var(--muted)] truncate"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setSelectedProject(project)}
                          aria-label={`View case study details for ${project.title}`}
                        >
                          <PanelRightOpen className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                          <span>View case study</span>
                        </Button>
                      </div>
                    </BentoTiltCard>
                    </ScrollSlideIn>
                  </motion.div>
                ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      {/* Accessible Project Details Side Drawer */}
      <SideDrawer
        open={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.title ?? ''}
        subtitle={
          selectedProject
            ? `${selectedProject.subtitle} · ${selectedProject.period}`
            : undefined
        }
      >
        {selectedProject && (
          <div className="space-y-6">
            <p className="text-sm leading-relaxed text-[var(--text)]">
              {selectedProject.summary}
            </p>

            <div className="grid grid-cols-3 gap-2.5">
              {selectedProject.kpis.map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] p-3"
                >
                  <div className="font-mono-data tabular-nums text-sm font-semibold text-[var(--text)]">
                    {kpi.value}
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--muted)]">{kpi.label}</div>
                </div>
              ))}
            </div>

            {selectedProject.id === 'epc-sap-automation' && (
              <div className="rounded-[8px] border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[var(--text)]">
                    Interactive 6-Stage 3D Pipeline
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--muted)]">
                    Explore Paperless Shift → Power Apps → Power Automate → SharePoint → SAP B1 → Power BI
                  </div>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setSelectedProject(null);
                    setShowPipelineModal(true);
                  }}
                >
                  <Layers className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Open 3D Pipeline</span>
                </Button>
              </div>
            )}

            <div>
              <h4 className="font-mono-data text-[11px] text-[var(--muted)] mb-3">
                Deliverables &amp; Architecture
              </h4>
              <ul className="space-y-2.5">
                {selectedProject.highlights.map((item) => (
                  <li
                    key={item.label}
                    className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] p-3.5"
                  >
                    <div className="text-xs font-semibold text-[var(--text)]">
                      {item.label}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                      {item.text}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-mono-data text-[11px] text-[var(--muted)] mb-2.5">
                Tools &amp; Stack
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedProject.tags.map((tag) => (
                  <TechBadge key={tag} label={tag} />
                ))}
              </div>
            </div>

            {selectedProject.report && (
              <div className="pt-4 border-t border-[var(--border)] flex flex-wrap gap-2.5">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    const target = selectedProject;
                    setSelectedProject(null);
                    setReportModalProject(target);
                  }}
                >
                  <FileText className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Open Document Viewer</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleReportDownload(selectedProject)}
                >
                  <Download className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                  <span>Download PDF ({selectedProject.report.sizeLabel})</span>
                </Button>
              </div>
            )}
          </div>
        )}
      </SideDrawer>

      {/* Interactive 3D Power Platform & SAP Business One Pipeline Modal */}
      <Modal
        open={showPipelineModal}
        onClose={() => setShowPipelineModal(false)}
        title="Comin Asia SAP Business One & Power Platform 3D Pipeline"
        subtitle="6-stage end-to-end digital finance workflow across Cambodia (KH) and Laos (LA)"
        maxWidthClass="max-w-6xl"
      >
        <PowerPlatformPipeline3D theme={theme} />
      </Modal>

      {/* Flagship Research Report Document Viewer Modal */}
      <Modal
        open={Boolean(reportModalProject)}
        onClose={() => setReportModalProject(null)}
        title={reportModalProject?.title ?? 'Research Report'}
        subtitle={`Research Report PDF · ${reportModalProject?.period ?? 'October 2026'} · ${
          reportModalProject?.report?.sizeLabel ?? '1.38 MB'
        }`}
        maxWidthClass="max-w-4xl"
      >
        {reportModalProject && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[var(--border)] bg-[var(--raised)] px-4 py-3">
              <div className="flex items-center gap-2.5 text-xs text-[var(--muted)] font-mono-data">
                <FileText className="w-4 h-4 text-[var(--accent-text)]" strokeWidth={1.5} />
                <span>Cambodia_SME_Financial_Research_Portfolio.pdf</span>
                <span>·</span>
                <span>{reportModalProject.report?.sizeLabel ?? '1.38 MB'}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {!isPlaceholderUrl(reportModalProject.report?.url) && (
                  <a
                    href={reportModalProject.report?.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[var(--border-strong)] bg-[var(--panel)] text-xs font-medium text-[var(--text)] hover:bg-[var(--raised)]"
                  >
                    <span>Open PDF in new tab</span>
                    <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </a>
                )}
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleReportDownload(reportModalProject)}
                >
                  <Download className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Download ({reportModalProject.report?.sizeLabel ?? '1.38 MB'})</span>
                </Button>
              </div>
            </div>

            {!isPlaceholderUrl(reportModalProject.report?.url) && (
              <div className="rounded-[8px] border border-[var(--border)] overflow-hidden bg-[var(--raised)] h-[60vh]">
                <iframe
                  src={reportModalProject.report?.url}
                  title={reportModalProject.title}
                  className="w-full h-full"
                />
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Screenshot Lightbox Modal */}
      <Modal
        open={Boolean(zoomedImage)}
        onClose={() => setZoomedImage(null)}
        title={zoomedImage?.title ?? 'Dashboard Preview'}
        maxWidthClass="max-w-5xl"
      >
        {zoomedImage && (
          <img
            src={zoomedImage.src}
            alt={zoomedImage.title}
            className="w-full h-auto rounded-[8px] border border-[var(--border)]"
          />
        )}
      </Modal>
    </section>
  );
}
