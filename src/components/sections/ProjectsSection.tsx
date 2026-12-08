import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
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
  PROJECT_SCREENSHOT_ITEMS,
  PROJECT_SCREENSHOTS,
  PROJECTS,
  REPORTING_TURNAROUND_DATA,
  SME_PROJECT_ANATOMY,
  type ProjectCategory,
  type ProjectItem,
} from '../../data/content';
import {
  filterProjectsByCategory,
  filterScreenshotsByCategory,
  isPlaceholderUrl,
  type ThemeMode,
} from '../../utils/portfolioLogic';
import { ProjectGallery } from '../projects/ProjectGallery';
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
  StaggerGroup,
  StaggerItem,
} from '../ui/Primitives';

interface ProjectsSectionProps {
  theme: ThemeMode;
  onNotify: (message: string) => void;
}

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
  'Comin Khmere / Lao / Vietnam',
  'EFG Cambodia',
  'RMA Automotive',
] as const;

function ProjectTileVisual({
  project,
  theme,
  onZoomScreenshot,
}: {
  project: ProjectItem;
  theme: ThemeMode;
  onZoomScreenshot: (src: string, title: string) => void;
}) {
  const screenshot = PROJECT_SCREENSHOTS[project.id];

  if (screenshot) {
    return (
      <div className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] overflow-hidden">
        <div className="flex items-center justify-between px-3 py-1.5 border-b border-[var(--border)] bg-[var(--panel)]">
          <span className="font-mono-data text-[10px] text-[var(--muted)] truncate">
            {project.id}.png
          </span>
          <button
            type="button"
            onClick={() => onZoomScreenshot(screenshot, project.title)}
            aria-label={`Zoom screenshot for ${project.title}`}
            className="inline-flex items-center gap-1 font-mono-data text-[10px] text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" strokeWidth={1.5} />
            <span>Zoom</span>
          </button>
        </div>
        <button
          type="button"
          onClick={() => onZoomScreenshot(screenshot, project.title)}
          className="block w-full aspect-[16/9] overflow-hidden cursor-zoom-in"
        >
          <img
            src={screenshot}
            alt={`Dashboard preview for ${project.title}`}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </button>
      </div>
    );
  }

  if (project.id === 'epc-sap-automation') {
    return (
      <div className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] overflow-hidden">
        <div className="flex items-center justify-between px-3 py-1.5 border-b border-[var(--border)] bg-[var(--panel)]">
          <span className="font-mono-data text-[10px] text-[var(--muted)]">
            comin_asia_epc_architecture
          </span>
          <span className="font-mono-data text-[10px] text-[var(--accent-text)]">
            36 Forms · 8 Divisions
          </span>
        </div>
        <div className="p-3 space-y-2.5">
          <div className="grid grid-cols-2 gap-1.5">
            {COMIN_ASIA_DIVISIONS.map((div) => (
              <div
                key={div}
                className="px-2.5 py-1.5 rounded-[5px] border border-[var(--border)] bg-[var(--panel)] text-[11px] font-medium text-[var(--text)] leading-snug"
              >
                {div}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)] font-mono-data text-[10px] text-[var(--muted)]">
            <span>Power Apps + Power Automate + SharePoint</span>
            <span className="text-[var(--data-green)]">→ SAP B1 Service Layer API</span>
          </div>
        </div>
      </div>
    );
  }

  if (project.id === 'rma-conglomerate-analytics') {
    const axisColor = theme === 'dark' ? '#8B93A5' : '#5A6272';
    const tooltipBg = theme === 'dark' ? '#181C25' : '#FFFFFF';
    const tooltipBorder = theme === 'dark' ? '#343B4D' : '#CBD1DD';

    return (
      <div className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] overflow-hidden">
        <div className="flex items-center justify-between px-3 py-1.5 border-b border-[var(--border)] bg-[var(--panel)]">
          <span className="font-mono-data text-[10px] text-[var(--muted)]">
            reporting_turnaround_benchmark
          </span>
          <span className="font-mono-data text-[10px] font-semibold text-[var(--data-green)]">
            -75% Turnaround
          </span>
        </div>
        <div className="p-3 space-y-2.5">
          <div
            className="h-[88px] w-full"
            role="img"
            aria-label="Bar chart showing weekly and monthly reporting turnaround reduced by 75% from 100% manual baseline to 25% with automated BI."
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={REPORTING_TURNAROUND_DATA}
                layout="vertical"
                margin={{ top: 2, right: 16, left: 0, bottom: 2 }}
              >
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis
                  type="category"
                  dataKey="stage"
                  width={106}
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
                <Bar dataKey="index" radius={[0, 4, 4, 0]} barSize={16}>
                  <Cell fill="#F97362" />
                  <Cell fill="#21A366" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <table className="sr-only">
            <caption>RMA Cambodia Reporting Turnaround Reduction</caption>
            <thead>
              <tr>
                <th>Stage</th>
                <th>Relative Time Index</th>
              </tr>
            </thead>
            <tbody>
              {REPORTING_TURNAROUND_DATA.map((row) => (
                <tr key={row.stage}>
                  <td>{row.stage}</td>
                  <td>{row.label}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border)]">
            {RMA_SUBSIDIARIES.map((sub) => (
              <span
                key={sub}
                className="font-mono-data text-[10px] px-1.5 py-0.5 rounded bg-[var(--panel)] border border-[var(--border)] text-[var(--muted)]"
              >
                {sub}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-[var(--border)] bg-[var(--panel)]">
        <span className="font-mono-data text-[10px] text-[var(--muted)]">
          international_deliverables_log
        </span>
        <span className="font-mono-data text-[10px] text-[var(--muted)]">
          2024 · 3 Entities
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--border)] font-mono-data text-[10px] text-[var(--muted)]">
              <th className="px-3 py-1.5 font-medium">Entity</th>
              <th className="px-3 py-1.5 font-medium">Deliverable</th>
              <th className="px-3 py-1.5 font-medium text-right">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)] text-xs">
            {INTERNATIONAL_BI_DELIVERABLES.map((row) => (
              <tr key={row.client} className="bg-[var(--panel)]/50">
                <td className="px-3 py-2 font-medium text-[var(--text)] whitespace-nowrap">
                  {row.client}
                </td>
                <td className="px-3 py-2 text-[var(--muted)]">
                  <span className="text-[var(--text)]">{row.deliverable}</span>
                  <span className="block text-[11px] text-[var(--muted)]">{row.scope}</span>
                </td>
                <td className="px-3 py-2 font-mono-data text-[11px] text-[var(--muted)] text-right whitespace-nowrap">
                  {row.date}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ProjectsSection({ theme, onNotify }: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [reportModalProject, setReportModalProject] = useState<ProjectItem | null>(null);
  const [activeCheckId, setActiveCheckId] = useState<(typeof IDENTITY_CHECKS)[number]['id']>('balance-sheet');
  const [zoomedImage, setZoomedImage] = useState<{ src: string; title: string } | null>(null);

  const visibleProjects = useMemo(
    () => filterProjectsByCategory(PROJECTS, activeCategory),
    [activeCategory]
  );

  const visibleScreenshots = useMemo(
    () => filterScreenshotsByCategory(PROJECT_SCREENSHOT_ITEMS, activeCategory),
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
      className="py-16 sm:py-20 border-t border-[var(--border)]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            id="projects-heading"
            title="Projects"
            subtitle="Selected enterprise automation architectures, multi-entity BI suites, and quantitative credit risk research."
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
                      className={`relative px-2.5 py-1.5 rounded-[6px] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'text-[var(--accent-contrast)] font-semibold'
                          : 'text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="project-filter-pill"
                          transition={{ duration: 0.35, ease: EASE_PRODUCT }}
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

        <div className="mt-8 space-y-6">
          {visibleProjects.map((project) => {
            if (project.featured) {
              const flagshipShot = PROJECT_SCREENSHOTS[project.id];
              return (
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
                        <div className="flex flex-wrap items-center gap-2 font-mono-data text-[11px]">
                          <span className="px-2 py-0.5 rounded bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold">
                            Flagship Research Portfolio
                          </span>
                          <span className="text-[var(--muted)]">{project.period}</span>
                          <span className="text-[var(--muted)]">·</span>
                          <span className="text-[var(--muted)]">{project.category}</span>
                        </div>
                        <h3 className="mt-2 text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[var(--text)]">
                          {project.title}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => setReportModalProject(project)}
                        >
                          <FileText className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                          <span>Open Research Report (PDF)</span>
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleReportDownload(project)}
                        >
                          <Download className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                          <span>Download ({project.report?.sizeLabel ?? '1.38 MB'})</span>
                        </Button>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 space-y-6">
                      {/* Summary & Benchmarks */}
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <p className="text-sm leading-relaxed text-[var(--muted)] max-w-[74ch]">
                          {project.summary}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          {SME_PROJECT_ANATOMY.benchmarks.map((bm) => (
                            <span
                              key={bm}
                              className="font-mono-data text-[10px] px-2 py-1 rounded border border-[var(--border)] bg-[var(--raised)] text-[var(--muted)]"
                            >
                              {bm}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Project Anatomy Stat Strip (7 verified dimensions) */}
                      <StaggerGroup
                        className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5"
                        staggerDelay={0.04}
                      >
                        {SME_PROJECT_ANATOMY.stats.map((stat) => (
                          <StaggerItem
                            key={stat.label}
                            className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] px-3 py-2.5 transition-colors hover:border-[var(--border-strong)]"
                          >
                            <div className="font-mono-data text-lg font-semibold text-[var(--text)] leading-none">
                              {stat.value}
                            </div>
                            <div className="mt-1.5 text-[11px] text-[var(--muted)] leading-tight">
                              {stat.label}
                            </div>
                          </StaggerItem>
                        ))}
                      </StaggerGroup>

                      {/* Main 12-Col Bento: Pipeline + Identity Check (Left) & 3D Scenario Surface (Right) */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                        <div className="lg:col-span-6 space-y-4">
                          {/* 3-Stage Pipeline */}
                          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] p-4">
                            <div className="font-mono-data text-[11px] text-[var(--muted)] mb-3">
                              End-to-End Analytics Architecture
                            </div>
                            <div className="space-y-2.5">
                              {SME_PROJECT_ANATOMY.pipeline.map((stage, sIdx) => (
                                <div
                                  key={stage.step}
                                  className="flex items-start gap-3 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] p-3 transition-colors hover:border-[var(--border-strong)]"
                                >
                                  <span
                                    className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--raised)]"
                                    style={{ color: TECH_ICONS[stage.iconKey].brandColor }}
                                  >
                                    {TECH_ICONS[stage.iconKey].render('w-4 h-4')}
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-xs font-semibold text-[var(--text)]">
                                        {stage.title}
                                      </span>
                                      <span className="font-mono-data text-[10px] text-[var(--muted)]">
                                        {stage.step}
                                      </span>
                                    </div>
                                    <p className="mt-0.5 text-xs text-[var(--muted)]">
                                      {stage.detail}
                                    </p>
                                  </div>
                                  {sIdx < SME_PROJECT_ANATOMY.pipeline.length - 1 && (
                                    <ArrowRight
                                      className="hidden sm:block w-3.5 h-3.5 text-[var(--muted)] self-center shrink-0"
                                      strokeWidth={1.5}
                                      aria-hidden="true"
                                    />
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Live Accounting Identity Check Explainer */}
                          <div className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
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
                              <div className="flex items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] p-0.5">
                                {IDENTITY_CHECKS.map((chk) => {
                                  const active = chk.id === activeCheck.id;
                                  return (
                                    <button
                                      key={chk.id}
                                      type="button"
                                      onClick={() => setActiveCheckId(chk.id)}
                                      className={`px-2 py-0.5 rounded-[4px] font-mono-data text-[10px] transition-colors cursor-pointer ${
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

                            <div className="rounded-[6px] border border-[var(--border)] bg-[var(--panel)] px-3 py-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <code className="font-mono-data text-xs font-semibold text-[var(--data-green)]">
                                  {activeCheck.formula}
                                </code>
                                <span className="inline-flex items-center gap-1 font-mono-data text-[10px] text-[var(--data-green)]">
                                  <CheckCircle2 className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
                                  <span>Enforced</span>
                                </span>
                              </div>
                              <p className="mt-1.5 text-xs text-[var(--muted)] leading-relaxed">
                                {activeCheck.rule}
                              </p>
                              <p className="mt-1.5 font-mono-data text-[10px] text-[var(--muted)]">
                                Scope: {activeCheck.checksIncluded}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Right Column: Single WebGL 3D Scenario Surface + Optional Real Screenshot */}
                        <div className="lg:col-span-6 space-y-4">
                          <ScenarioChartPanel theme={theme} />

                          {flagshipShot && (
                            <button
                              type="button"
                              onClick={() => setZoomedImage({ src: flagshipShot, title: project.title })}
                              className="group w-full rounded-[8px] border border-[var(--border)] overflow-hidden bg-[var(--raised)] cursor-zoom-in block"
                            >
                              <img
                                src={flagshipShot}
                                alt={`Power BI dashboard screenshot for ${project.title}`}
                                loading="lazy"
                                className="w-full h-40 object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                              />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* 4 Financial Ratio Families */}
                      <div>
                        <div className="font-mono-data text-[11px] text-[var(--muted)] mb-2.5">
                          14 Financial Ratios Across 4 Core Families
                        </div>
                        <StaggerGroup
                          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
                          staggerDelay={0.05}
                        >
                          {SME_PROJECT_ANATOMY.ratioFamilies.map((fam) => (
                            <StaggerItem
                              key={fam.name}
                              className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] px-3.5 py-2.5 transition-colors hover:border-[var(--border-strong)]"
                            >
                              <div className="text-xs font-semibold text-[var(--text)]">
                                {fam.name}
                              </div>
                              <p className="mt-1 text-xs text-[var(--muted)] leading-relaxed">
                                {fam.scope}
                              </p>
                            </StaggerItem>
                          ))}
                        </StaggerGroup>
                      </div>

                      {/* Footer Tags & Details Drawer Trigger */}
                      <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-1.5">
                          {project.tags.map((tag) => (
                            <TechBadge key={tag} label={tag} />
                          ))}
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedProject(project)}
                          >
                            <PanelRightOpen className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                            <span>View details</span>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </BentoTiltCard>
                </Reveal>
              );
            }

            return null;
          })}

          {/* Dashboard Tile Grid for Supporting Projects with Smooth Category Transitions & Interactive Bento Tilt */}
          <motion.div
            layout
            className="grid grid-cols-1 lg:grid-cols-3 gap-5"
          >
            <AnimatePresence mode="popLayout">
              {visibleProjects
                .filter((p) => !p.featured)
                .map((project, idx) => (
                  <motion.div
                    key={project.id}
                    layout
                    initial={{ opacity: 0, y: 14, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.985 }}
                    transition={{
                      duration: 0.4,
                      delay: idx * 0.05,
                      ease: EASE_PRODUCT,
                    }}
                    className="h-full"
                  >
                    <BentoTiltCard
                      as="article"
                      maxTiltDeg={2.4}
                      data-testid={`project-bento-card-${project.id}`}
                      className="bi-panel h-full p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-4">
                        {/* Tile Header */}
                        <div>
                          <div className="flex items-center justify-between gap-2 font-mono-data text-[11px] text-[var(--muted)]">
                            <span>{project.subtitle}</span>
                            <span>{project.period}</span>
                          </div>
                          <h3 className="mt-1.5 text-base font-semibold leading-snug text-[var(--text)]">
                            {project.title}
                          </h3>
                          <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-[var(--muted)]">
                            {project.summary}
                          </p>
                        </div>

                        {/* Real Mini-Visual or Uploaded Screenshot */}
                        <ProjectTileVisual
                          project={project}
                          theme={theme}
                          onZoomScreenshot={(src, title) => setZoomedImage({ src, title })}
                        />

                        {/* KPI Strip (Zero Truncation) */}
                        <div className="grid grid-cols-3 gap-2">
                          {project.kpis.map((kpi) => (
                            <div
                              key={kpi.label}
                              className="rounded-[6px] border border-[var(--border)] bg-[var(--raised)] px-2.5 py-2 flex flex-col justify-between"
                            >
                              <div className="font-mono-data text-xs font-semibold text-[var(--text)] leading-snug">
                                {kpi.value}
                              </div>
                              <div className="mt-0.5 text-[10px] text-[var(--muted)] leading-snug">
                                {kpi.label}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Footer: Tech Badges + View Details Drawer */}
                      <div className="pt-3.5 border-t border-[var(--border)] space-y-3">
                        <div className="flex flex-wrap gap-1.5">
                          {project.tags.map((tag) => (
                            <TechBadge key={tag} label={tag} />
                          ))}
                        </div>
                        <div className="flex justify-end">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setSelectedProject(project)}
                          >
                            <PanelRightOpen className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                            <span>View details</span>
                          </Button>
                        </div>
                      </div>
                    </BentoTiltCard>
                  </motion.div>
                ))}
            </AnimatePresence>
          </motion.div>

          {/* Dedicated Project Screenshots Grid & Full-Size Lightbox */}
          <ProjectGallery items={visibleScreenshots} activeCategory={activeCategory} />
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

            {/* KPIs */}
            <div className="grid grid-cols-3 gap-2.5">
              {selectedProject.kpis.map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] p-3"
                >
                  <div className="font-mono-data text-sm font-semibold text-[var(--text)]">
                    {kpi.value}
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--muted)]">{kpi.label}</div>
                </div>
              ))}
            </div>

            {/* Key Deliverables & Technical Highlights */}
            <div>
              <h4 className="font-mono-data text-[11px] text-[var(--muted)] mb-3">
                Deliverables & Architecture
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

            {/* Technology Stack */}
            <div>
              <h4 className="font-mono-data text-[11px] text-[var(--muted)] mb-2.5">
                Tools & Stack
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
            {/* Toolbar */}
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[var(--border-strong)] bg-[var(--panel)] text-xs font-medium text-[var(--text)] hover:bg-[var(--raised)]"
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

            {/* Embedded PDF or First-Page Thumbnail Frame */}
            {!isPlaceholderUrl(reportModalProject.report?.url) ? (
              <div className="rounded-[8px] border border-[var(--border)] overflow-hidden bg-[var(--raised)] h-[60vh]">
                <iframe
                  src={reportModalProject.report?.url}
                  title={reportModalProject.title}
                  className="w-full h-full"
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                {/* First-Page Document Thumbnail Frame */}
                <div className="md:col-span-5 rounded-[8px] border border-[var(--border-strong)] bg-[var(--raised)] overflow-hidden">
                  {reportModalProject.report?.thumbnailSrc ? (
                    <img
                      src={reportModalProject.report.thumbnailSrc}
                      alt="First page of Cambodia SME Financial Intelligence Report"
                      className="w-full aspect-[3/4] object-cover"
                    />
                  ) : (
                    <div className="aspect-[3/4] p-5 flex flex-col justify-between bg-[var(--panel)]">
                      <div>
                        <div className="flex items-center justify-between font-mono-data text-[10px] text-[var(--muted)] pb-3 border-b border-[var(--border)]">
                          <span>PAGE 01 · COVER</span>
                          <span>OCT 2026</span>
                        </div>
                        <div className="mt-5 text-sm font-semibold text-[var(--text)] leading-snug">
                          {reportModalProject.title}
                        </div>
                        <p className="mt-2 text-xs text-[var(--muted)] leading-relaxed">
                          100 Cambodian SMEs · 300 Firm-Years · 14 Financial Ratios · Base / Bull / Bear Scenarios · Python ETL (12 Checks) · 5-Page Power BI (35+ DAX)
                        </p>
                      </div>

                      <div className="space-y-2 pt-4 border-t border-[var(--border)] font-mono-data text-[10px] text-[var(--muted)]">
                        <div>Benchmarks: NBC · NIS · World Bank</div>
                        <div>Author: Suon Lysorng</div>
                        <div className="pt-1 text-[var(--accent-text)]">
                          Add /public/images/report-cover-page1.png
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Structured Report Spec & Setup Instructions */}
                <div className="md:col-span-7 space-y-4">
                  <div className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] p-4 space-y-2.5">
                    <h4 className="text-sm font-semibold text-[var(--text)]">
                      Report Contents Summary
                    </h4>
                    <ul className="space-y-2 text-xs text-[var(--muted)]">
                      {reportModalProject.highlights.map((h) => (
                        <li key={h.label} className="leading-relaxed">
                          <span className="font-semibold text-[var(--text)]">{h.label}:</span>{' '}
                          {h.text}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-[8px] border border-[var(--border)] bg-[var(--panel)] p-4">
                    <div className="font-mono-data text-[11px] font-semibold text-[var(--text)]">
                      Connect Live PDF File
                    </div>
                    <p className="mt-1.5 text-xs text-[var(--muted)] leading-relaxed">
                      Place the 1.38 MB report PDF at{' '}
                      <code className="font-mono-data text-[var(--text)]">
                        /public/docs/Cambodia-SME-Financial-Intelligence-Report.pdf
                      </code>{' '}
                      and update <code className="font-mono-data text-[var(--text)]">REPORT_URL</code>{' '}
                      in <code className="font-mono-data text-[var(--text)]">src/data/content.ts</code>{' '}
                      to enable inline PDF rendering and direct download.
                    </p>
                  </div>
                </div>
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
