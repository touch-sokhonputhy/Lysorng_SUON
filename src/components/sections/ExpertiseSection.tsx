import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SKILLS_DATA, TOOLS_STRIP } from '../../data/content';
import { TECH_ICONS, type TechIconKey } from '../ui/BrandIcons';
import { EASE_PRODUCT, Reveal, SectionHeading } from '../ui/Primitives';
import { AnimatedKpiValue, HairlineDivider } from '../ui/ScrollReveal';
import { getCappedStaggerMs, ScrollSlideIn } from '../ui/ScrollSlideIn';

type FilterMode = 'all' | 'finance' | 'engineering';

interface SkillEntry {
  id: string;
  discipline: 'finance' | 'engineering';
  title: string;
  proof: string;
  metric: string;
  iconKey: TechIconKey;
  toolIds: string[];
}

const DISCIPLINES: Record<
  'finance' | 'engineering',
  { title: string; subtitle: string; items: SkillEntry[] }
> = {
  finance: {
    title: 'Financial Intelligence & Modeling',
    subtitle: 'Corporate finance, credit risk, and executive accounting rigor',
    items: [
      {
        id: 'ratios-modeling',
        discipline: 'finance',
        title: 'Financial Ratio & Cash Modeling',
        proof: '12-tab dynamic Excel engines · Liquidity, solvency & AR/AP aging',
        metric: '14 Ratios',
        iconKey: 'excel',
        toolIds: ['excel'],
      },
      {
        id: 'credit-risk',
        discipline: 'finance',
        title: 'Credit Risk & Scenario Forecasting',
        proof: 'Base / Bull / Bear sensitivity calibrated to NBC, NIS & World Bank',
        metric: '100 SMEs',
        iconKey: 'credit-risk',
        toolIds: ['excel', 'pbi'],
      },
      {
        id: 'pnl-gl',
        discipline: 'finance',
        title: 'Multi-Entity P&L & GL Reporting',
        proof: 'Regional P&L, Gross Profit, Project P&L & CFO cost-benefit ROI',
        metric: '8 Entities',
        iconKey: 'financial-modeling',
        toolIds: ['excel', 'pbi', 'sql'],
      },
      {
        id: 'acca-fia',
        discipline: 'finance',
        title: 'Audit & Accounting Governance',
        proof: 'ACCA / FIA foundation (FA1 passed) · ACAR-ready reconciliation',
        metric: 'ACCA / FIA',
        iconKey: 'dax',
        toolIds: ['excel', 'python'],
      },
    ],
  },
  engineering: {
    title: 'BI, Power Platform & SAP',
    subtitle: 'Automated enterprise workflows, ERP integration, and executive analytics',
    items: [
      {
        id: 'power-bi-dax',
        discipline: 'engineering',
        title: 'Power BI & DAX Architecture',
        proof: 'Star-schema models & 35+ DAX measures for executive decision suites',
        metric: '-75% Time',
        iconKey: 'power-bi',
        toolIds: ['pbi', 'sql'],
      },
      {
        id: 'power-apps',
        discipline: 'engineering',
        title: 'Power Apps & Workflow Automation',
        proof: 'V3 enterprise portals & multi-level SLA approvals across KH & LA',
        metric: '36 Forms',
        iconKey: 'power-apps',
        toolIds: ['powerapps', 'powerautomate'],
      },
      {
        id: 'sap-service-layer',
        discipline: 'engineering',
        title: 'SAP Business One API & SQL',
        proof: 'Service Layer REST integration for automated Journal Entry posting',
        metric: 'SAP B1 API',
        iconKey: 'sap',
        toolIds: ['sap', 'sql', 'powerautomate'],
      },
      {
        id: 'python-etl',
        discipline: 'engineering',
        title: 'Python ETL & SharePoint Governance',
        proof: '12 automated accounting identity checks & timestamped audit vaults',
        metric: '12 Checks',
        iconKey: 'python',
        toolIds: ['python', 'sharepoint'],
      },
    ],
  },
};

const FILTER_TABS: { id: FilterMode; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'finance', label: 'Finance & Modeling' },
  { id: 'engineering', label: 'BI & Automation' },
];

export function ExpertiseSection() {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [activeToolId, setActiveToolId] = useState<string | null>(null);

  const visibleDisciplines: ('finance' | 'engineering')[] =
    filter === 'all' ? ['finance', 'engineering'] : [filter];

  const handleToggleTool = (toolId: string) => {
    setActiveToolId((prev) => (prev === toolId ? null : toolId));
  };

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative py-10 sm:py-16 scroll-mt-24"
    >
      <HairlineDivider className="absolute top-0 left-0 right-0" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            id="skills-heading"
            eyebrow="02 · Capabilities"
            title={SKILLS_DATA.title}
            subtitle="Core finance, BI, and enterprise automation capabilities."
            rightSlot={
              <div
                role="tablist"
                aria-label="Filter skill disciplines"
                className="inline-flex flex-wrap items-center gap-1 rounded-[9px] border border-[var(--border)] bg-[var(--panel)] p-1"
              >
                {FILTER_TABS.map((tab) => {
                  const isActive = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setFilter(tab.id);
                        setActiveToolId(null);
                      }}
                      className={`relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-3.5 py-2 rounded-[6px] text-xs font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'text-[var(--accent-contrast)] font-semibold'
                          : 'text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="skills-discipline-filter"
                          transition={{ duration: 0.22, ease: EASE_PRODUCT }}
                          className="absolute inset-0 rounded-[6px] bg-[var(--accent)]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            }
          />
        </Reveal>

        {/* Airy, Unboxed 2-Column Executive Capability Matrix */}
        <AnimatePresence mode="wait">
          <motion.div
            key={filter}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: EASE_PRODUCT }}
            className={`mt-8 grid grid-cols-1 gap-10 lg:gap-14 overflow-x-clip ${
              filter === 'all' ? 'lg:grid-cols-2' : 'lg:grid-cols-1'
            }`}
          >
            {visibleDisciplines.map((disciplineKey, colIdx) => {
              const group = DISCIPLINES[disciplineKey];
              const colDirection =
                filter === 'all' ? (colIdx === 0 ? 'left' : 'right') : 'up';
              return (
                <ScrollSlideIn
                  key={disciplineKey}
                  direction={colDirection}
                  delayMs={colIdx === 1 ? 70 : 0}
                >
                  {/* Minimal Column Header */}
                  <div className="flex items-baseline justify-between gap-4 pb-3">
                    <div>
                      <h3 className="text-base font-semibold text-[var(--text)] tracking-tight">
                        {group.title}
                      </h3>
                      <p className="mt-0.5 text-sm text-[var(--muted)]">{group.subtitle}</p>
                    </div>
                    <span className="font-mono-data text-xs tabular-nums text-[var(--muted)] shrink-0">
                      0{group.items.length}
                    </span>
                  </div>

                  {/* Clean Hairline Rows — Zero Cards-in-Cards, Zero Pills */}
                  <ul
                    className={`border-t border-[var(--border)] ${
                      filter === 'all'
                        ? 'divide-y divide-[var(--border)]'
                        : 'grid grid-cols-1 md:grid-cols-2 gap-x-10 divide-y md:divide-y-0 border-b border-[var(--border)]'
                    }`}
                  >
                    {group.items.map((item, idx) => {
                      const iconMeta = TECH_ICONS[item.iconKey];
                      const isToolMatched =
                        activeToolId !== null && item.toolIds.includes(activeToolId);
                      const isDimmed = activeToolId !== null && !isToolMatched;

                      return (
                        <ScrollSlideIn
                          key={item.id}
                          as="li"
                          delayMs={getCappedStaggerMs(idx)}
                          className={`group flex items-start justify-between gap-4 py-4 transition-colors duration-200 ${
                            filter !== 'all' ? 'md:border-b md:border-[var(--border)]' : ''
                          } ${
                            isToolMatched
                              ? 'bg-[var(--accent-soft)]/50 -mx-3 px-3 rounded-[8px]'
                              : ''
                          } ${isDimmed ? 'opacity-35' : 'opacity-100'}`}
                        >
                          <div
                            data-testid={`skill-bento-pillar-${idx}`}
                            className="flex items-start gap-3.5 min-w-0"
                          >
                            <span
                              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] transition-colors duration-200 group-hover:border-[var(--accent-border)] group-hover:text-[var(--skill-brand)]"
                              style={{
                                ['--skill-brand' as string]: iconMeta.brandColor,
                                color: isToolMatched ? iconMeta.brandColor : undefined,
                              }}
                            >
                              {iconMeta.render('w-4 h-4')}
                            </span>

                            <div className="min-w-0">
                              <div className="text-sm sm:text-base font-semibold text-[var(--text)] leading-snug transition-colors duration-200 group-hover:text-[var(--accent-text)]">
                                {item.title}
                              </div>
                              <p className="mt-0.5 text-sm text-[var(--muted)] leading-relaxed">
                                {item.proof}
                              </p>
                            </div>
                          </div>

                          <AnimatedKpiValue
                            value={item.metric}
                            className="shrink-0 pt-0.5 text-xs font-semibold text-[var(--accent-text)] whitespace-nowrap"
                          />
                        </ScrollSlideIn>
                      );
                    })}
                  </ul>
                </ScrollSlideIn>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Feather-Light Interactive Core Stack Strip */}
        <Reveal delay={0.04}>
          <div className="mt-8 pt-5 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-[var(--muted)] shrink-0">
              <span className="font-medium text-[var(--text)]">Core Stack</span>
              <span aria-hidden="true">·</span>
              <span>Select a tool to highlight capabilities</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {TOOLS_STRIP.map((tool) => {
                const isSelected = activeToolId === tool.id;
                const iconMeta = TECH_ICONS[tool.iconKey];
                return (
                  <button
                    key={tool.id}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`Filter skills using ${tool.name}`}
                    onClick={() => handleToggleTool(tool.id)}
                    className={`group inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3 py-2 rounded-[8px] text-xs transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 border ${
                      isSelected
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--text)] font-semibold'
                        : 'border-transparent text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)]/70 hover:border-[var(--border)]'
                    }`}
                  >
                    <span
                      className="flex items-center shrink-0 transition-colors duration-200 group-hover:text-[var(--tool-brand)]"
                      style={{
                        ['--tool-brand' as string]: tool.brandColor,
                        color: isSelected ? tool.brandColor : undefined,
                      }}
                    >
                      {iconMeta.render('w-4 h-4')}
                    </span>
                    <span>{tool.name}</span>
                  </button>
                );
              })}
              {activeToolId && (
                <button
                  type="button"
                  onClick={() => setActiveToolId(null)}
                  aria-label="Clear tool capability filter"
                  className="ml-1 inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-3 py-2 rounded-[8px] text-xs font-medium text-[var(--accent-text)] hover:bg-[var(--raised)] transition-colors duration-200 cursor-pointer whitespace-nowrap"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
