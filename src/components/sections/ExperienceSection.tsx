import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  CalendarRange,
  ChevronDown,
  ChevronUp,
  Download,
  Globe2,
  GraduationCap,
  MapPin,
} from 'lucide-react';
import {
  CERTIFICATIONS,
  CIVIC_LEADERSHIP,
  CV_URL,
  EXPERIENCE,
  IDENTITY,
  LINKEDIN_ADDITIONAL_CERTIFICATIONS,
  type TimelineEntry,
} from '../../data/content';
import { computeGanttPercentRange } from '../../utils/portfolioLogic';
import { EASE_PRODUCT, Reveal, SectionHeading } from '../ui/Primitives';
import { HairlineDivider } from '../ui/ScrollReveal';
import { getCappedStaggerMs, ScrollSlideIn } from '../ui/ScrollSlideIn';

const GANTT_YEARS = [2021, 2022, 2023, 2024, 2025, 2026];

type ExperienceTabId = 'experience' | 'education' | 'certifications' | 'leadership';

const COMPACT_ROLE_BULLETS: Record<string, string[]> = {
  'comin-asia': [
    '36 forms digitized across 8 divisions (KH & LA).',
    'Power Platform → SAP B1 Service Layer API.',
    'Predictive finance & regional KPI automation.',
  ],
  'ifa-teaching': [
    '3,000+ students trained in Power BI & Excel.',
    'Featured speaker: "Beyond ACAR Reporting".',
    'Project-based financial modeling curriculum.',
  ],
  'rma-group': [
    '75% faster weekly & monthly BI reporting.',
    'P&L, HR & C&B suites across 8+ entities.',
    'Deliverables for Minecorp AU, RMA LA & EFG.',
  ],
};

export function ExperienceSection() {
  const [activeTab, setActiveTab] = useState<ExperienceTabId>('experience');
  const [showTimeline, setShowTimeline] = useState(false);
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [expandedRoles, setExpandedRoles] = useState<Record<string, boolean>>({});

  const allEntries = useMemo<TimelineEntry[]>(
    () => [...EXPERIENCE.professional, ...EXPERIENCE.education],
    []
  );

  const toggleRoleDetails = (id: string) => {
    setExpandedRoles((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative py-10 sm:py-16 scroll-mt-24"
    >
      <HairlineDivider className="absolute top-0 left-0 right-0" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            id="experience-heading"
            eyebrow="06 · Career & Credentials"
            title="Experience & Credentials"
            subtitle="Corporate finance, lecturing, education, and certifications."
            rightSlot={
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowTimeline((prev) => !prev)}
                  aria-expanded={showTimeline}
                  aria-controls="visual-timeline-panel"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3.5 py-2 rounded-[8px] border border-[var(--border-strong)] bg-[var(--panel)] hover:bg-[var(--raised)] text-xs font-medium text-[var(--text)] transition-colors duration-200 cursor-pointer whitespace-nowrap"
                >
                  <CalendarRange className="w-4 h-4 text-[var(--accent-text)]" strokeWidth={1.6} aria-hidden="true" />
                  <span>Visual Timeline (2021–Present)</span>
                  {showTimeline ? (
                    <ChevronUp className="w-4 h-4 text-[var(--muted)]" strokeWidth={1.7} aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[var(--muted)]" strokeWidth={1.7} aria-hidden="true" />
                  )}
                </button>

                <a
                  href={CV_URL}
                  download="SUON_LYSORNG_CV.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 px-4 py-2 rounded-[8px] bg-[var(--cta-bg)] text-[var(--cta-text)] hover:bg-[var(--cta-hover)] text-xs font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>{IDENTITY.primaryCtaLabel}</span>
                </a>
              </div>
            }
          />
        </Reveal>

        {/* Collapsible Chronological Gantt Timeline (Collapsed by Default, Zero Clipped Labels) */}
        <AnimatePresence initial={false}>
          {showTimeline && (
            <motion.div
              id="visual-timeline-panel"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: EASE_PRODUCT }}
              className="overflow-hidden"
            >
              <div className="mt-5 exec-card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-[var(--border)] bg-[var(--raised)]/60">
                  <span className="text-xs font-semibold text-[var(--text)]">
                    Career &amp; Education Timeline (2021 – Present)
                  </span>
                  <div className="flex items-center gap-4 font-mono-data text-xs text-[var(--muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0F2942] dark:bg-emerald-500" aria-hidden="true" />
                      <span>Professional</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0F766E] dark:bg-sky-400" aria-hidden="true" />
                      <span>Education</span>
                    </span>
                  </div>
                </div>

                <div
                  className="p-4 sm:p-5 overflow-x-auto"
                  role="region"
                  aria-label="Chronological timeline of Suon Lysorng's career and education from 2021 to Present"
                >
                  <div className="min-w-[620px]">
                    <div className="grid grid-cols-12 items-center pb-2 mb-2 border-b border-[var(--border)]">
                      <div className="col-span-5 font-mono-data text-xs text-[var(--muted)]">
                        Role / Program &amp; Institution
                      </div>
                      <div className="col-span-7 grid grid-cols-6 font-mono-data tabular-nums text-xs text-[var(--muted)]">
                        {GANTT_YEARS.map((yr) => (
                          <div key={yr} className="border-l border-[var(--border)] pl-1.5">
                            {yr === 2026 ? '2026+' : yr}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {allEntries.map((entry) => {
                        const { leftPct, widthPct } = computeGanttPercentRange(
                          entry.startYear,
                          entry.startMonth,
                          entry.endYear,
                          entry.endMonth,
                          2021,
                          2027
                        );
                        const isSelected = activeEntryId === entry.id;
                        const isProf = entry.track === 'professional';

                        return (
                          <button
                            key={entry.id}
                            type="button"
                            onClick={() =>
                              setActiveEntryId((prev) => (prev === entry.id ? null : entry.id))
                            }
                            onMouseEnter={() => setActiveEntryId(entry.id)}
                            onMouseLeave={() => setActiveEntryId(null)}
                            aria-pressed={isSelected}
                            title={`${entry.title} — ${entry.organization} (${entry.period})`}
                            className={`w-full min-h-[44px] text-left grid grid-cols-12 items-center rounded-[6px] py-2 px-2 transition-colors duration-200 cursor-pointer ${
                              isSelected ? 'bg-[var(--raised)]' : 'hover:bg-[var(--raised)]/60'
                            }`}
                          >
                            {/* Full Unclipped Title + Organization in Left Column */}
                            <div className="col-span-5 pr-4 min-w-0">
                              <div className="text-xs font-semibold text-[var(--text)] leading-snug">
                                {entry.title}
                              </div>
                              <div className="font-mono-data text-[10.5px] text-[var(--muted)] mt-0.5">
                                {entry.organization} · {entry.period}
                              </div>
                            </div>

                            {/* Clean Unclipped Gantt Duration Bar */}
                            <div className="col-span-7 relative h-5 bg-[var(--raised)]/60 rounded-[5px] border border-[var(--border)] overflow-hidden">
                              <div
                                aria-hidden="true"
                                className="absolute inset-0 grid grid-cols-6 pointer-events-none"
                              >
                                {GANTT_YEARS.map((yr) => (
                                  <div key={yr} className="border-l border-[var(--border)]/60" />
                                ))}
                              </div>
                              <div
                                className={`absolute top-1 bottom-1 rounded-[3px] transition-opacity duration-200 ${
                                  isProf
                                    ? 'bg-[#0F2942] dark:bg-emerald-500'
                                    : 'bg-[#0F766E] dark:bg-sky-400'
                                }`}
                                style={{
                                  left: `${leftPct}%`,
                                  width: `${Math.max(widthPct, 3)}%`,
                                  opacity: activeEntryId && !isSelected ? 0.35 : 1,
                                }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ONE Unified Top Tab Bar Replacing 4 Vertically Stacked Sections */}
        <Reveal delay={0.04} className="mt-6">
          <div className="exec-card overflow-hidden">
            <div className="px-4 sm:px-5 py-3 border-b border-[var(--border)] bg-[var(--raised)]/60 overflow-x-auto">
              <div
                role="tablist"
                aria-label="Browse experience, education, certifications, and leadership"
                className="inline-flex items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--panel)] p-1"
              >
                {(
                  [
                    {
                      id: 'experience',
                      label: `Experience (${EXPERIENCE.professional.length})`,
                      icon: Briefcase,
                    },
                    {
                      id: 'education',
                      label: `Education (${EXPERIENCE.education.length})`,
                      icon: GraduationCap,
                    },
                    {
                      id: 'certifications',
                      label: `Certifications (${CERTIFICATIONS.length})`,
                      icon: Award,
                    },
                    {
                      id: 'leadership',
                      label: `Leadership & Civic (${CIVIC_LEADERSHIP.length})`,
                      icon: Globe2,
                    },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3.5 py-2 rounded-[6px] text-xs font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                        active
                          ? 'text-[var(--accent-contrast)] font-semibold'
                          : 'text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="experience-unified-tab"
                          transition={{ duration: 0.26, ease: EASE_PRODUCT }}
                          className="absolute inset-0 rounded-[6px] bg-[var(--accent)]"
                        />
                      )}
                      <Icon className="relative z-10 w-4 h-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-5">
              <AnimatePresence mode="wait">
                {/* TAB 1: EXPERIENCE (3) */}
                {activeTab === 'experience' && (
                  <motion.div
                    key="experience"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: EASE_PRODUCT }}
                    className="grid grid-cols-1 lg:grid-cols-3 gap-4 overflow-x-clip"
                  >
                    {EXPERIENCE.professional.map((entry, idx) => {
                      const compactBullets =
                        COMPACT_ROLE_BULLETS[entry.id] ?? entry.highlights?.slice(0, 3) ?? [];
                      const isExpanded = Boolean(expandedRoles[entry.id]);
                      const hasExtraDetails = Boolean(
                        entry.description || (entry.highlights && entry.highlights.length > 0)
                      );

                      return (
                        <ScrollSlideIn key={entry.id} delayMs={getCappedStaggerMs(idx)} className="h-full">
                        <article
                          className="h-full rounded-[8px] border border-[var(--border)] bg-[var(--raised)]/55 p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-card)] transition-all duration-200"
                        >
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-data text-xs">
                              <span className="text-[var(--accent-text)] font-semibold">
                                {entry.period}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[var(--muted)]">
                                <MapPin className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                                <span>{entry.location}</span>
                              </span>
                            </div>

                            <h3 className="mt-2 text-base font-semibold text-[var(--text)] leading-snug">
                              {entry.title}
                            </h3>
                            <div className="mt-0.5 text-sm font-medium text-[var(--muted)]">
                              {entry.organization}
                            </div>

                            {/* Max 3 Crisp Metric-First Bullets */}
                            <ul className="mt-3 pt-3 border-t border-[var(--border)] space-y-2">
                              {compactBullets.map((bullet) => (
                                <li
                                  key={bullet}
                                  className="flex items-start gap-2 text-sm text-[var(--muted)] leading-relaxed"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-[2px] bg-[var(--accent)]"
                                  />
                                  <span>{bullet}</span>
                                </li>
                              ))}
                            </ul>

                            {/* Optional Progressive Disclosure for Full Role Responsibilities */}
                            <AnimatePresence initial={false}>
                              {isExpanded && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.2, ease: EASE_PRODUCT }}
                                  className="overflow-hidden"
                                >
                                  <div className="mt-3 pt-3 border-t border-[var(--border)] space-y-2 text-sm text-[var(--muted)] leading-relaxed">
                                    {entry.description && <p>{entry.description}</p>}
                                    {entry.highlights && entry.highlights.length > 0 && (
                                      <ul className="space-y-1">
                                        {entry.highlights.map((hl) => (
                                          <li key={hl} className="text-xs">
                                            · {hl}
                                          </li>
                                        ))}
                                      </ul>
                                    )}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>

                          <div className="pt-2.5 border-t border-[var(--border)] flex items-center justify-between gap-2">
                            {hasExtraDetails && (
                              <button
                                type="button"
                                onClick={() => toggleRoleDetails(entry.id)}
                                aria-expanded={isExpanded}
                                className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1 px-2.5 rounded-[6px] text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--panel)] cursor-pointer transition-colors duration-200"
                              >
                                <span>{isExpanded ? 'Hide case study' : 'View case study'}</span>
                                {isExpanded ? (
                                  <ChevronUp className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                                ) : (
                                  <ChevronDown className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                                )}
                              </button>
                            )}
                            {entry.linkHref && entry.linkLabel && (
                              <a
                                href={entry.linkHref}
                                className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1 px-2 rounded-[6px] text-xs font-medium text-[var(--accent-text)] hover:bg-[var(--panel)] transition-colors duration-200 ml-auto cursor-pointer"
                              >
                                <span>{entry.linkLabel}</span>
                                <ArrowUpRight className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        </article>
                        </ScrollSlideIn>
                      );
                    })}
                  </motion.div>
                )}

                {/* TAB 2: EDUCATION (5) */}
                {activeTab === 'education' && (
                  <motion.div
                    key="education"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: EASE_PRODUCT }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-3.5 overflow-x-clip"
                  >
                    {EXPERIENCE.education.map((entry, idx) => (
                      <ScrollSlideIn key={entry.id} delayMs={getCappedStaggerMs(idx)} className="h-full">
                      <article
                        className="h-full rounded-[8px] border border-[var(--border)] bg-[var(--raised)]/55 p-4 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-card)] transition-all duration-200"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono-data text-[10.5px]">
                          <span className="text-[var(--accent-text)] font-semibold">
                            {entry.period}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[var(--muted)]">
                            <MapPin className="w-3 h-3" strokeWidth={1.5} aria-hidden="true" />
                            <span>{entry.location}</span>
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-sm font-semibold text-[var(--text)] leading-snug">
                          {entry.title}
                        </h3>
                        <div className="mt-0.5 text-xs font-medium text-[var(--muted)]">
                          {entry.organization}
                        </div>
                        {entry.description && (
                          <p className="mt-1.5 text-xs text-[var(--muted)] leading-snug line-clamp-2">
                            {entry.description}
                          </p>
                        )}
                      </article>
                      </ScrollSlideIn>
                    ))}
                  </motion.div>
                )}

                {/* TAB 3: CERTIFICATIONS (6) — Clean Compact Grid (No Double-Row Nested Filters) */}
                {activeTab === 'certifications' && (
                  <motion.div
                    key="certifications"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: EASE_PRODUCT }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 overflow-x-clip">
                      {CERTIFICATIONS.map((cert, idx) => (
                        <ScrollSlideIn key={cert.id} delayMs={getCappedStaggerMs(idx)} className="h-full">
                        <article
                          className="h-full rounded-[8px] border border-[var(--border)] bg-[var(--raised)]/55 p-4 flex flex-col justify-between gap-2 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-card)] transition-all duration-200"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 font-mono-data text-[10.5px]">
                              <span className="text-[var(--accent-text)] font-semibold">
                                {cert.category}
                              </span>
                              <span className="text-[var(--muted)]">{cert.date}</span>
                            </div>
                            <h3 className="mt-1.5 text-sm font-semibold text-[var(--text)] leading-snug">
                              {cert.title}
                            </h3>
                            <div className="mt-0.5 text-xs font-medium text-[var(--muted)]">
                              {cert.issuer}
                            </div>
                          </div>
                          <p className="pt-2 border-t border-[var(--border)] text-[11px] text-[var(--muted)] leading-snug line-clamp-2">
                            {cert.detail}
                          </p>
                        </article>
                        </ScrollSlideIn>
                      ))}
                    </div>

                    <div className="rounded-[8px] border border-[var(--border)] bg-[var(--panel)] px-4 py-3">
                      <div className="font-mono-data text-[10px] uppercase tracking-wider text-[var(--muted)] mb-2">
                        Additional LinkedIn Verified Credentials
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[var(--muted)]">
                        {LINKEDIN_ADDITIONAL_CERTIFICATIONS.map((item) => (
                          <span key={item} className="inline-flex items-center gap-1.5">
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-[2px] bg-[var(--accent)] shrink-0"
                            />
                            <span className="text-[var(--text)]/90">{item}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* TAB 4: LEADERSHIP & CIVIC (3) */}
                {activeTab === 'leadership' && (
                  <motion.div
                    key="leadership"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: EASE_PRODUCT }}
                    className="grid grid-cols-1 lg:grid-cols-3 gap-4 overflow-x-clip"
                  >
                    {CIVIC_LEADERSHIP.map((item, idx) => (
                      <ScrollSlideIn key={item.id} delayMs={getCappedStaggerMs(idx)} className="h-full">
                      <article
                        className="h-full rounded-[8px] border border-[var(--border)] bg-[var(--raised)]/55 p-4 flex flex-col justify-between gap-3 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-card)] transition-all duration-200"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-1.5 font-mono-data text-[10.5px]">
                            <span className="text-[var(--accent-text)] font-semibold">
                              {item.period}
                            </span>
                            <span className="text-[var(--muted)]">{item.location}</span>
                          </div>
                          <h3 className="mt-1.5 text-sm font-semibold text-[var(--text)] leading-snug">
                            {item.role}
                          </h3>
                          <div className="mt-0.5 text-xs font-medium text-[var(--muted)]">
                            {item.organization}
                          </div>
                          <p className="mt-1.5 text-xs text-[var(--muted)] leading-snug line-clamp-2">
                            {item.summary}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-[var(--border)] font-mono-data text-[10px] text-[var(--muted)] leading-relaxed">
                          {item.initiatives.join(' · ')}
                        </div>
                      </article>
                      </ScrollSlideIn>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
