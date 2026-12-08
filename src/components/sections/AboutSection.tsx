import { Building2, GraduationCap, LineChart, Quote } from 'lucide-react';
import { ABOUT, IDENTITY } from '../../data/content';
import {
  BentoTiltCard,
  Reveal,
  SectionHeading,
  StaggerGroup,
  StaggerItem,
} from '../ui/Primitives';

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
    accentClass: 'text-[#F2C811]',
  },
] as const;

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="py-12 sm:py-14 border-t border-[var(--border)] scroll-mt-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-5">
        <Reveal>
          <SectionHeading id="about-heading" title={ABOUT.title} />
        </Reveal>

        {/* Minimalist Quote + Single Crisp Positioning Thesis */}
        <Reveal delay={0.04}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-6 exec-card p-5 flex flex-col justify-between gap-3 bg-[var(--raised)]/60">
              <div className="flex items-start gap-3">
                <Quote
                  className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-1"
                  strokeWidth={1.65}
                  aria-hidden="true"
                />
                <blockquote className="text-sm sm:text-[15px] leading-[1.55] font-medium text-[var(--text)]">
                  “{IDENTITY.quote}”
                </blockquote>
              </div>
              <figcaption className="font-mono-data text-[10.5px] text-[var(--muted)] pl-7">
                — {IDENTITY.quoteAttribution}
              </figcaption>
            </div>

            <div className="lg:col-span-6 exec-card p-5 flex items-center">
              <p className="text-sm sm:text-[15px] leading-[1.65] text-[var(--muted)]">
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
          staggerDelay={0.05}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {ABOUT_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <StaggerItem key={pillar.id} className="h-full">
                <BentoTiltCard maxTiltDeg={1.6} className="h-full p-4 sm:p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="font-mono-data text-[10.5px] text-[var(--muted)]">
                        {pillar.tag}
                      </span>
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-[7px] border border-[var(--border)] bg-[var(--raised)] ${pillar.accentClass}`}
                      >
                        <Icon className="w-3.5 h-3.5" strokeWidth={1.7} aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-[15px] font-semibold text-[var(--text)]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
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
