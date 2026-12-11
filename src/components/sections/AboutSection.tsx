import { Quote } from 'lucide-react';
import { IDENTITY } from '../../data/content';
import { TECH_ICONS, type TechIconKey } from '../ui/BrandIcons';
import { SectionHeading } from '../ui/Primitives';
import { HairlineDivider } from '../ui/ScrollReveal';
import { ScrollSlideIn } from '../ui/ScrollSlideIn';

interface SkillGroupItem {
  name: string;
  scope: string;
  iconKey: TechIconKey;
  brandColor: string;
}

const SKILL_GROUPS: {
  id: string;
  title: string;
  items: SkillGroupItem[];
}[] = [
  {
    id: 'finance-modeling',
    title: 'Financial Intelligence & Modeling',
    items: [
      {
        name: 'Advanced Excel',
        scope: '12-tab financial models, 14 ratios, Base / Bull / Bear scenarios',
        iconKey: 'excel',
        brandColor: '#21A366',
      },
      {
        name: 'Financial Reporting & P&L',
        scope: 'Multi-entity P&L, Gross Profit, Project P&L, AR/AP aging & CFO ROI',
        iconKey: 'financial-modeling',
        brandColor: '#0F766E',
      },
      {
        name: 'Credit Risk & ACCA / FIA',
        scope: 'SME credit risk scorecards, FA1 passed & ACAR-ready governance',
        iconKey: 'credit-risk',
        brandColor: '#0F2942',
      },
    ],
  },
  {
    id: 'bi-platform-erp',
    title: 'BI, Power Platform & SAP ERP',
    items: [
      {
        name: 'Power BI & DAX',
        scope: 'Star-schema models, 35+ DAX measures & automated Power Query',
        iconKey: 'power-bi',
        brandColor: '#D97706',
      },
      {
        name: 'Power Apps & Power Automate',
        scope: 'In-house business portals, SLA approvals & SharePoint audit logs',
        iconKey: 'power-apps',
        brandColor: '#7C3AED',
      },
      {
        name: 'SAP Business One',
        scope: 'Service Layer REST API integration & automated Journal Entries',
        iconKey: 'sap',
        brandColor: '#0284C7',
      },
      {
        name: 'Python & SAP SQL',
        scope: 'ETL pipelines, 12 accounting identity checks & direct ERP querying',
        iconKey: 'python',
        brandColor: '#2563EB',
      },
    ],
  },
];

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative py-12 sm:py-16 scroll-mt-24"
    >
      <HairlineDivider className="absolute top-0 left-0 right-0" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-7">
        <ScrollSlideIn direction="up">
          <SectionHeading
            id="about-heading"
            eyebrow="01 · Profile & Stack"
            title="About & Core Skills"
            subtitle="Corporate financial modeling, business intelligence, and enterprise SAP automation."
          />
        </ScrollSlideIn>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch overflow-x-clip">
          {/* Left: Concise Bio + Signature Quote */}
          <div className="lg:col-span-6 h-full">
            <ScrollSlideIn direction="left" className="h-full">
              <div className="exec-card h-full p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-6">
                <div className="space-y-3 sm:space-y-4 text-sm sm:text-[15px] leading-[1.65] sm:leading-[1.7] text-[var(--muted)]">
                  <p>
                    With{' '}
                    <strong className="font-semibold text-[var(--text)] font-mono-data tabular-nums">
                      7+ years
                    </strong>{' '}
                    across financial &amp; HR analytics, business intelligence, project management,
                    and digital transformation, I serve as a{' '}
                    <strong className="font-semibold text-[var(--text)]">
                      Data Analyst in the Finance Division at Comin Asia
                    </strong>{' '}
                    and a{' '}
                    <strong className="font-semibold text-[var(--text)]">
                      Lecturer in Power BI, Advanced Excel &amp; Data Analytics at IFA
                    </strong>
                    .
                  </p>
                  <p className="hidden sm:block">
                    Across Cambodia and Laos, my work replaces costly third-party ERP add-ons with
                    in-house{' '}
                    <strong className="font-semibold text-[var(--text)]">
                      Microsoft Power Platform
                    </strong>{' '}
                    architectures integrated with{' '}
                    <strong className="font-semibold text-[var(--text)]">
                      SAP Business One
                    </strong>{' '}
                    via the Service Layer API—while training finance leaders and university cohorts
                    in executive data storytelling.
                  </p>
                </div>

                <figure className="pt-4 sm:pt-5 border-t border-[var(--border)]">
                  <div className="flex items-start gap-2.5 sm:gap-3">
                    <Quote
                      className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-1"
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                    <blockquote className="text-xs sm:text-[15px] leading-[1.6] font-medium text-[var(--text)]">
                      “{IDENTITY.quote}”
                    </blockquote>
                  </div>
                  <figcaption className="mt-1.5 sm:mt-2 pl-6 sm:pl-7 font-mono-data text-[11px] sm:text-xs text-[var(--muted)]">
                    — {IDENTITY.quoteAttribution}
                  </figcaption>
                </figure>
              </div>
            </ScrollSlideIn>
          </div>

          {/* Right: Scannable 2-Group Skills & Tools List with Real Brand Icons (2-Col Tiles on Mobile) */}
          <div id="skills" className="lg:col-span-6 h-full scroll-mt-24">
            <ScrollSlideIn direction="right" delayMs={70} className="h-full">
              <div className="exec-card h-full p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5">
                {SKILL_GROUPS.map((group, groupIdx) => (
                  <div
                    key={group.id}
                    className={groupIdx > 0 ? 'pt-4 sm:pt-5 border-t border-[var(--border)]' : ''}
                  >
                    <h3 className="font-mono-data text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)] mb-2.5 sm:mb-3">
                      {group.title}
                    </h3>
                    <ul className="grid grid-cols-2 sm:block gap-2 sm:gap-0 sm:divide-y sm:divide-[var(--border)]">
                      {group.items.map((item) => (
                        <li
                          key={item.name}
                          className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)]/60 p-2 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:py-2.5 sm:first:pt-0 sm:last:pb-0 flex items-center sm:items-start gap-2 sm:gap-3"
                        >
                          <span
                            className="sm:mt-0.5 flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-[7px] border border-[var(--border)] bg-[var(--panel)] sm:bg-[var(--raised)]"
                            style={{ color: item.brandColor }}
                            aria-hidden="true"
                          >
                            {TECH_ICONS[item.iconKey].render('w-3.5 h-3.5 sm:w-4 sm:h-4')}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-semibold text-[var(--text)] leading-snug truncate sm:whitespace-normal">
                              {item.name}
                            </div>
                            <p className="hidden sm:block text-xs text-[var(--muted)] leading-relaxed mt-0.5">
                              {item.scope}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </ScrollSlideIn>
          </div>
        </div>
      </div>
    </section>
  );
}
