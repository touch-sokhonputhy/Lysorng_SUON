import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Download,
  ExternalLink,
  FileText,
  Layers,
  PanelRightOpen,
} from 'lucide-react';
import { FaLinkedin } from 'react-icons/fa6';
import {
  INTERNATIONAL_BI_DELIVERABLES,
  PROJECT_CATEGORIES,
  PROJECT_SCREENSHOTS,
  PROJECTS,
  ROLLOUT_LINKEDIN_URL,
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
import {
  Button,
  EASE_PRODUCT,
  Modal,
  Reveal,
  SectionHeading,
  SideDrawer,
} from '../ui/Primitives';
import { HairlineDivider } from '../ui/ScrollReveal';
import { getCappedStaggerMs, ScrollSlideIn } from '../ui/ScrollSlideIn';

interface ProjectsSectionProps {
  theme: ThemeMode;
  onNotify: (message: string) => void;
  activeCategory?: ProjectCategory;
  onCategoryChange?: (category: ProjectCategory) => void;
}

const CARD_BULLETS: Record<string, string[]> = {
  'cambodia-sme-credit-risk': [
    '100 Cambodian SMEs modeled across 300 firm-years, benchmarked to NBC, NIS & World Bank.',
    '12-tab Excel financial model (14 ratios, Base/Bull/Bear scenarios) + 12 Python ETL identity checks.',
    '5-page star-schema Power BI dashboard with 35+ DAX measures & credit risk heatmaps.',
  ],
  'epc-sap-automation': [
    'Digitized 36 manual forms across 8 EPC divisions in Cambodia (Comin Khmere) & Laos (Comin Laos).',
    'Power Apps intake & Power Automate approvals integrated with SAP Business One Service Layer API.',
    'Automated Journal Entry posting, SharePoint audit logs & regional P&L / AR-AP reporting.',
  ],
  'rma-conglomerate-analytics': [
    'Cut weekly & monthly multi-entity reporting turnaround by 75% across Cambodia, Laos & Vietnam.',
    'Built executive suites for P&L, Accounts Receivable, General Ledger, Sales & HR Scorecards.',
    'Consolidated reporting for AVR, BSP Finance, Comin KH/LA/VN, EFG Cambodia & RMA Automotive.',
  ],
  'international-bi-deliverables': [
    'Minecorp Australia (Dec 2024): Workforce Attrition & Recruitment Dashboard.',
    'RMA Laos (Sep 2024): HR & Training Performance Dashboard across 7,000+ report listings.',
    'EFG Cambodia (Jun 2024): Real-time Compensation & Benefits payroll analytics.',
  ],
};

export function ProjectsSection({
  theme,
  onNotify,
  activeCategory: controlledCategory,
  onCategoryChange,
}: ProjectsSectionProps) {
  const [internalCategory, setInternalCategory] = useState<ProjectCategory>('All');
  const activeCategory = controlledCategory ?? internalCategory;
  const setActiveCategory = (category: ProjectCategory) => {
    setInternalCategory(category);
    onCategoryChange?.(category);
  };
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [reportModalProject, setReportModalProject] = useState<ProjectItem | null>(null);
  const [zoomedImage, setZoomedImage] = useState<{ src: string; title: string } | null>(null);
  const [showPipelineModal, setShowPipelineModal] = useState(false);

  const visibleProjects = useMemo(
    () => filterProjectsByCategory(PROJECTS, activeCategory),
    [activeCategory]
  );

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
    if (url!.startsWith('http://') || url!.startsWith('https://')) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    } else {
      link.download = 'Cambodia_SME_Financial_Research_Portfolio.pdf';
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative py-12 sm:py-16 scroll-mt-24"
    >
      <HairlineDivider className="absolute top-0 left-0 right-0" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            id="projects-heading"
            eyebrow="02 · Selected Work"
            title="Projects"
            subtitle="Quantitative SME credit risk research, SAP Business One automation, and multi-entity BI."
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
                      className={`relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-3 py-2 rounded-[6px] text-xs font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap ${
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
          {/* Card 1 (Flagship): Cambodia SME Financial Intelligence with 3D Base/Bull/Bear Model */}
          {visibleProjects
            .filter((p) => p.featured)
            .map((project) => {
              const bullets = CARD_BULLETS[project.id] ?? [];
              return (
                <Reveal key={project.id} delay={0.04}>
                  <article
                    data-testid="flagship-project-bento-card"
                    className="exec-card overflow-hidden"
                  >
                    <div className="px-5 py-4 sm:px-6 border-b border-[var(--border)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 font-mono-data text-xs text-[var(--muted)]">
                          <span className="font-semibold text-[var(--accent-text)]">
                            Flagship Research
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{project.period}</span>
                          <span aria-hidden="true">·</span>
                          <span>NBC / NIS / World Bank</span>
                        </div>
                        <h3 className="mt-1 text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[var(--text)]">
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
                          <span>Download</span>
                        </Button>
                      </div>
                    </div>

                    <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start overflow-x-clip">
                      <div className="lg:col-span-5 flex flex-col justify-between gap-4 sm:gap-5">
                        <ul className="space-y-2 sm:space-y-2.5 text-[13.5px] sm:text-sm leading-relaxed text-[var(--muted)]">
                          {bullets.map((line, bIdx) => (
                            <li
                              key={line}
                              className={`${bIdx > 0 ? 'hidden sm:flex' : 'flex'} items-start gap-2.5`}
                            >
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--accent)] shrink-0"
                              />
                              <span>{line}</span>
                            </li>
                          ))}
                        </ul>

                        {/* Compact Unboxed Metrics Row */}
                        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[var(--border)]">
                          {project.kpis.map((kpi) => (
                            <div key={kpi.label}>
                              <div className="font-mono-data tabular-nums text-sm sm:text-base font-semibold text-[var(--text)]">
                                {kpi.value}
                              </div>
                              <div className="mt-0.5 text-[11px] text-[var(--muted)] leading-snug">
                                {kpi.label}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono-data text-xs text-[var(--muted)]">
                            Excel · Python ETL · Power BI
                          </span>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setSelectedProject(project)}
                            aria-label={`View full details for ${project.title}`}
                          >
                            <PanelRightOpen className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                            <span>View Details</span>
                          </Button>
                        </div>
                      </div>

                      {/* Interactive 3D Base/Bull/Bear Scenario Console + Automatic 2D Fallback */}
                      <div className="lg:col-span-7">
                        <ScenarioChartPanel theme={theme} />
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}

          {/* Cards 2–4: Clean 3-Column Supporting Projects */}
          <motion.div layout className="grid grid-cols-1 lg:grid-cols-3 gap-5 overflow-x-clip">
            <AnimatePresence mode="popLayout">
              {visibleProjects
                .filter((p) => !p.featured)
                .map((project, idx) => {
                  const bullets = CARD_BULLETS[project.id] ?? [];
                  const screenshot = PROJECT_SCREENSHOTS[project.id];

                  return (
                    <motion.div
                      key={project.id}
                      layout
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25, ease: EASE_PRODUCT }}
                      className="h-full"
                    >
                      <ScrollSlideIn delayMs={getCappedStaggerMs(idx)} className="h-full">
                        <article
                          data-testid={`project-bento-card-${project.id}`}
                          className="exec-card h-full p-5 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-3.5">
                            <div>
                              <div className="flex items-center justify-between gap-2 font-mono-data text-xs text-[var(--muted)]">
                                <span className="text-[var(--accent-text)] font-medium">
                                  {project.subtitle}
                                </span>
                                <span className="tabular-nums">{project.period}</span>
                              </div>
                              <h3 className="mt-1.5 text-base font-semibold leading-snug text-[var(--text)]">
                                {project.title}
                              </h3>
                            </div>

                            {/* Optional Clean Visual for EPC Portal Screenshot */}
                            {project.id === 'epc-sap-automation' && screenshot && (
                              <div className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] overflow-hidden">
                                <button
                                  type="button"
                                  onClick={() => setZoomedImage({ src: screenshot, title: project.title })}
                                  aria-label={`Open full-size screenshot for ${project.title}`}
                                  className="block w-full aspect-[16/9] overflow-hidden cursor-pointer bg-white dark:bg-[#0D1626]"
                                >
                                  <img
                                    src={screenshot}
                                    alt="Enterprise Digital Request Form Version 3 in Microsoft Power Apps at Comin Asia"
                                    loading="lazy"
                                    className="w-full h-full object-contain"
                                  />
                                </button>
                              </div>
                            )}

                            {/* Concise Outcome List (Headline Bullet on Mobile, Full 3 Bullets on Desktop) */}
                            <ul className="space-y-2 text-[13px] sm:text-[13.5px] leading-relaxed text-[var(--muted)]">
                              {bullets.map((line, bIdx) => (
                                <li
                                  key={line}
                                  className={`${bIdx > 0 ? 'hidden sm:flex' : 'flex'} items-start gap-2`}
                                >
                                  <span
                                    aria-hidden="true"
                                    className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--accent)] shrink-0"
                                  />
                                  <span>{line}</span>
                                </li>
                              ))}
                            </ul>

                            {/* Compact Key Metrics Row */}
                            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[var(--border)]">
                              {project.kpis.map((kpi) => (
                                <div key={kpi.label}>
                                  <div className="font-mono-data tabular-nums text-xs font-semibold text-[var(--text)] leading-snug">
                                    {kpi.value}
                                  </div>
                                  <div className="mt-0.5 text-[11px] text-[var(--muted)] leading-tight">
                                    {kpi.label}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Footer Actions */}
                          <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                            {project.id === 'epc-sap-automation' ? (
                              <button
                                type="button"
                                onClick={() => setShowPipelineModal(true)}
                                aria-label="Open 3D Power Platform and SAP Business One Pipeline"
                                className="inline-flex min-h-[44px] items-center gap-1.5 px-2.5 rounded-[8px] font-mono-data text-xs font-medium text-[var(--accent-text)] hover:bg-[var(--raised)] transition-colors cursor-pointer"
                              >
                                <Layers className="w-3.5 h-3.5" strokeWidth={1.7} aria-hidden="true" />
                                <span>3D Pipeline</span>
                              </button>
                            ) : (
                              <span className="font-mono-data text-[11px] text-[var(--muted)] truncate">
                                {project.tags.slice(0, 2).join(' · ')}
                              </span>
                            )}

                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => setSelectedProject(project)}
                              aria-label={`View full details for ${project.title}`}
                            >
                              <PanelRightOpen className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                              <span>View Details</span>
                            </Button>
                          </div>
                        </article>
                      </ScrollSlideIn>
                    </motion.div>
                  );
                })}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      {/* Accessible Project Details Side Drawer (Full Technical Depth On Demand) */}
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
              <div className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[var(--text)]">
                    Cambodia (KH) → Laos (LA) Rollout &amp; 3D Pipeline
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--muted)]">
                    Power Apps → Power Automate → SharePoint → SAP B1 API → Power BI
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={ROLLOUT_LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 px-3 rounded-[8px] border border-[var(--border)] bg-[var(--panel)] text-xs font-medium text-[var(--accent-text)] hover:border-[var(--accent-border)] transition-colors cursor-pointer"
                  >
                    <FaLinkedin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Rollout Post</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  </a>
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
              </div>
            )}

            {selectedProject.id === 'international-bi-deliverables' && (
              <div>
                <h4 className="font-mono-data text-xs text-[var(--muted)] mb-2.5">
                  Client Deliverables Breakdown
                </h4>
                <ul className="divide-y divide-[var(--border)] rounded-[8px] border border-[var(--border)] bg-[var(--raised)] overflow-hidden">
                  {INTERNATIONAL_BI_DELIVERABLES.map((row) => (
                    <li key={row.client} className="p-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[var(--text)]">{row.client}</span>
                        <span className="font-mono-data tabular-nums text-[var(--muted)]">
                          {row.date}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs font-medium text-[var(--accent-text)]">
                        {row.deliverable}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--muted)]">{row.scope}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h4 className="font-mono-data text-xs text-[var(--muted)] mb-2.5">
                Deliverables &amp; Architecture
              </h4>
              <ul className="space-y-2.5">
                {selectedProject.highlights.map((item) => (
                  <li
                    key={item.label}
                    className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] p-3.5"
                  >
                    <div className="text-xs font-semibold text-[var(--text)]">{item.label}</div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{item.text}</p>
                  </li>
                ))}
              </ul>
            </div>

            {selectedProject.id === 'cambodia-sme-credit-risk' && (
              <div>
                <h4 className="font-mono-data text-xs text-[var(--muted)] mb-2.5">
                  Four Financial Ratio Families (14 Ratios)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SME_PROJECT_ANATOMY.ratioFamilies.map((fam) => (
                    <div
                      key={fam.name}
                      className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] p-3"
                    >
                      <div className="text-xs font-semibold text-[var(--text)]">{fam.name}</div>
                      <p className="mt-0.5 text-xs text-[var(--muted)]">{fam.scope}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-[var(--border)] font-mono-data text-xs text-[var(--muted)]">
              Stack: {selectedProject.tags.join(' · ')}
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
