import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SKILLS_DATA } from '../../data/content';
import { TECH_ICONS, type TechIconKey } from '../ui/BrandIcons';
import {
  BentoTiltCard,
  EASE_PRODUCT,
  Reveal,
  SectionHeading,
} from '../ui/Primitives';

type SkillTabId = 'finance' | 'engineering';

interface CapabilityCardItem {
  id: string;
  title: string;
  metric: string;
  iconKey: TechIconKey;
  tags: string[];
}

const CAPABILITY_MATRIX: Record<
  SkillTabId,
  { label: string; cards: CapabilityCardItem[] }
> = {
  finance: {
    label: 'Financial Intelligence & Modeling',
    cards: [
      {
        id: 'ratios-modeling',
        title: '14-Ratio Financial Engine',
        metric: '12-tab dynamic Excel models across liquidity & margin.',
        iconKey: 'excel',
        tags: ['Dynamic Arrays', '14 Ratios', 'Working Capital'],
      },
      {
        id: 'credit-risk',
        title: 'Credit Risk & Scenarios',
        metric: 'Base / Bull / Bear forecasting tied to NBC & World Bank.',
        iconKey: 'credit-risk',
        tags: ['Risk Tiers', 'Base/Bull/Bear', 'Sensitivity'],
      },
      {
        id: 'pnl-gl',
        title: 'Multi-Entity P&L & GL',
        metric: 'Consolidated regional P&L, GP, and Project P&L.',
        iconKey: 'financial-modeling',
        tags: ['Regional P&L', 'Project P&L', 'GL Controls'],
      },
      {
        id: 'ar-ap-aging',
        title: 'AR / AP & Cash Cycle',
        metric: 'Automated aging schedules and cash conversion velocity.',
        iconKey: 'excel',
        tags: ['AR/AP Aging', 'Cash Flow', 'Reconciliation'],
      },
      {
        id: 'cfo-cba',
        title: 'CFO ROI & Cost Avoidance',
        metric: 'Multi-year business cases for in-house ERP modernization.',
        iconKey: 'dax',
        tags: ['Cost Avoidance', 'CAPEX/OPEX', 'Board ROI'],
      },
      {
        id: 'acca-fia',
        title: 'Audit & Accounting Rigor',
        metric: 'ACCA / FIA (FA1) discipline across every reporting layer.',
        iconKey: 'credit-risk',
        tags: ['ACCA / FIA', 'ACAR Ready', 'Audit Controls'],
      },
    ],
  },
  engineering: {
    label: 'BI, Power Platform & SAP',
    cards: [
      {
        id: 'power-bi-dax',
        title: 'Power BI & DAX Architecture',
        metric: 'Star-schema suites cutting reporting turnaround by 75%.',
        iconKey: 'power-bi',
        tags: ['Power BI', 'Star Schema', '35+ DAX'],
      },
      {
        id: 'power-apps',
        title: 'Microsoft Power Apps',
        metric: 'V3 enterprise portals replacing 36 paper workflows.',
        iconKey: 'power-apps',
        tags: ['Canvas Apps', '36 Forms', 'KH & LA UI'],
      },
      {
        id: 'power-automate',
        title: 'Power Automate Workflows',
        metric: 'Automated multi-level approvals and SLA governance.',
        iconKey: 'power-automate',
        tags: ['Auto Routing', 'SLA Rules', 'Governance'],
      },
      {
        id: 'sap-service-layer',
        title: 'SAP Business One API & SQL',
        metric: 'Automated Journal Entry posting via Service Layer API.',
        iconKey: 'sap',
        tags: ['SAP B1 API', 'SAP SQL', 'Auto GL'],
      },
      {
        id: 'python-etl',
        title: 'Python ETL & QA Rules',
        metric: '12 automated accounting identity & cash checks.',
        iconKey: 'python',
        tags: ['Python ETL', '12 Checks', 'Data QA'],
      },
      {
        id: 'sharepoint-gov',
        title: 'SharePoint Governance',
        metric: 'Centralized document vaults and timestamped audit trails.',
        iconKey: 'sharepoint',
        tags: ['SharePoint', 'Audit Logs', 'Master Data'],
      },
    ],
  },
};

export function ExpertiseSection() {
  const [activeTab, setActiveTab] = useState<SkillTabId>('finance');
  const activeGroup = CAPABILITY_MATRIX[activeTab];

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="py-12 sm:py-14 border-t border-[var(--border)] scroll-mt-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            id="skills-heading"
            title={SKILLS_DATA.title}
            subtitle="Two disciplines. One integrated architecture."
            rightSlot={
              <div
                role="tablist"
                aria-label="Filter capability domains"
                className="flex flex-wrap items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--panel)] p-1"
              >
                {(
                  [
                    { id: 'finance', label: CAPABILITY_MATRIX.finance.label },
                    { id: 'engineering', label: CAPABILITY_MATRIX.engineering.label },
                  ] as const
                ).map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative px-3 py-1.5 rounded-[6px] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'text-[var(--accent-contrast)] font-semibold'
                          : 'text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="skills-matrix-tab"
                          transition={{ duration: 0.26, ease: EASE_PRODUCT }}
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

        <div className="mt-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: EASE_PRODUCT }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
            >
              {activeGroup.cards.map((card, idx) => {
                const iconMeta = TECH_ICONS[card.iconKey];
                return (
                  <BentoTiltCard
                    key={card.id}
                    dataTestId={`skill-bento-pillar-${idx}`}
                    maxTiltDeg={1.6}
                    className="h-full p-4 group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-sm font-semibold text-[var(--text)] leading-snug">
                          {card.title}
                        </h3>
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] border border-[var(--border)] bg-[var(--raised)] text-[var(--muted)] group-hover:text-[var(--brand)] transition-colors duration-150"
                          style={{ ['--brand' as string]: iconMeta.brandColor }}
                        >
                          {iconMeta.render('w-3.5 h-3.5')}
                        </span>
                      </div>

                      <p className="mt-1.5 text-xs leading-snug text-[var(--muted)]">
                        {card.metric}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-[var(--border)] flex flex-wrap gap-1.5">
                      {card.tags.map((tag) => (
                        <span
                          key={tag}
                          className="font-mono-data text-[10px] px-2 py-0.5 rounded-[5px] border border-[var(--border)] bg-[var(--raised)] text-[var(--muted)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </BentoTiltCard>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
