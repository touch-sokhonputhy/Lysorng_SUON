import { Building2, GraduationCap, LineChart, Quote } from 'lucide-react';
import { ABOUT, IDENTITY } from '../../data/content';
import { BentoTiltCard, SectionHeading } from '../ui/Primitives';
import { HairlineDivider } from '../ui/ScrollReveal';
import { getCappedStaggerMs, ScrollSlideIn } from '../ui/ScrollSlideIn';

const ABOUT_PILLARS = [
  {
    id: 'sap-power-platform',
    tag: '01 · Comin Asia',
    title: 'SAP & Power Platform',
    summary: '36 workflows digitized across 8 EPC divisions with SAP B1 API.',
    icon: Building2,
    accentClass: 'text-[var(--accent-text)]',
  },
  {
    id: 'corporate-finance-bi',
    tag: '02 · ACCA / FIA (FA1)',
    title: 'Financial Intelligence',
    summary: 'Star-schema Power BI, credit risk engines, and automated P&L.',
    icon: LineChart,
    accentClass: 'text-[#3B82F6]',
  },
  {
    id: 'lecturer-author',
    tag: '03 · IFA · EuroCham',
    title: 'Lecturer & Author',
    summary: '3,000+ trained across IFA & EuroCham; published in Romania.',
    icon: GraduationCap,
    accentClass: 'text-[var(--data-emerald)]',
  },
] as const;

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative py-10 sm:py-16 scroll-mt-24"
    >
      <HairlineDivider className="absolute top-0 left-0 right-0" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-5">
        <ScrollSlideIn direction="up">
          <SectionHeading
            id="about-heading"
            eyebrow="01 · Profile"
            title={ABOUT.title}
          />
        </ScrollSlideIn>

        {/* Alternating Directional 2-Column Slide-In on Desktop (-20px / +20px), Upward 12px on Mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch overflow-x-clip">
          <div className="lg:col-span-6 h-full">
            <ScrollSlideIn direction="left" className="h-full">
              <div className="exec-card h-full p-5 flex flex-col justify-between gap-3 bg-[var(--raised)]/60">
                <div className="flex items-start gap-3">
                  <Quote
                    className="w-5 h-5 text-[var(--accent-text)] shrink-0 mt-1"
                    strokeWidth={1.65}
                    aria-hidden="true"
                  />
                  <blockquote className="text-base leading-[1.65] font-medium text-[var(--text)]">
                    “{IDENTITY.quote}”
                  </blockquote>
                </div>
                <figcaption className="font-mono-data text-xs text-[var(--muted)] pl-8">
                  — {IDENTITY.quoteAttribution}
                </figcaption>
              </div>
            </ScrollSlideIn>
          </div>

          <div className="lg:col-span-6 h-full">
            <ScrollSlideIn direction="right" delayMs={70} className="h-full">
              <div className="exec-card h-full p-5 flex items-center">
                <p className="text-base leading-[1.65] text-[var(--muted)]">
                  <strong className="font-semibold text-[var(--text)]">
                    Finance Analyst at Comin Asia
                  </strong>{' '}
                  and{' '}
                  <strong className="font-semibold text-[var(--text)]">
                    Lecturer at IFA
                  </strong>
                  —bridging accounting rigor with Power Platform, SAP Business One, and executive BI
                  across Cambodia and Laos.
                </p>
              </div>
            </ScrollSlideIn>
          </div>
        </div>

        {/* 3 Razor-Sharp Pillar Cards with 70ms Stagger (Capped at 280ms) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 overflow-x-clip">
          {ABOUT_PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <ScrollSlideIn
                key={pillar.id}
                delayMs={getCappedStaggerMs(idx)}
                className="h-full"
              >
                <BentoTiltCard maxTiltDeg={1.6} className="h-full p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="font-mono-data text-xs text-[var(--muted)]">
                        {pillar.tag}
                      </span>
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--raised)] ${pillar.accentClass}`}
                      >
                        <Icon className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-[var(--text)]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                      {pillar.summary}
                    </p>
                  </div>
                </BentoTiltCard>
              </ScrollSlideIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}
