import { Building2, GraduationCap, LineChart, Quote } from 'lucide-react';
import { ABOUT, IDENTITY } from '../../data/content';
import {
  BentoTiltCard,
  Reveal,
  SectionHeading,
  StaggerGroup,
  StaggerItem,
} from '../ui/Primitives';
import { HairlineDivider } from '../ui/ScrollReveal';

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
        <Reveal>
          <SectionHeading id="about-heading" title={ABOUT.title} />
        </Reveal>

        {/* Minimalist Quote + Single Crisp Positioning Thesis */}
        <Reveal delay={0.04}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-6 exec-card p-5 flex flex-col justify-between gap-3 bg-[var(--raised)]/60">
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

            <div className="lg:col-span-6 exec-card p-5 flex items-center">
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
          </div>
        </Reveal>

        {/* 3 Razor-Sharp Pillar Cards */}
        <StaggerGroup
          staggerDelay={0.06}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {ABOUT_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <StaggerItem key={pillar.id} className="h-full">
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
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
