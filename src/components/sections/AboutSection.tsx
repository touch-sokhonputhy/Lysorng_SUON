import { useState } from 'react';
import { Award, Building2, GraduationCap, ShieldCheck, Users } from 'lucide-react';
import { ABOUT, IDENTITY, METRICS, PROFILE_IMG, TEACHING } from '../../data/content';
import { isPlaceholderUrl } from '../../utils/portfolioLogic';
import { SlBrandLogo } from '../ui/BrandIcons';
import {
  BentoTiltCard,
  MetricCount,
  Reveal,
  SectionHeading,
  StaggerGroup,
  StaggerItem,
} from '../ui/Primitives';

export function AboutSection() {
  const [imgError, setImgError] = useState(false);
  const showPortrait = !isPlaceholderUrl(PROFILE_IMG) && !imgError;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="py-16 sm:py-20 border-t border-[var(--border)]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading id="about-heading" title={ABOUT.title} />
        </Reveal>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Keynote Studio Portrait Frame + Signature Quote */}
          <div className="lg:col-span-4 space-y-4">
            <Reveal>
              <BentoTiltCard maxTiltDeg={2.2} className="p-3 group">
                <div
                  data-testid="about-studio-portrait-frame"
                  className="relative aspect-[4/5] w-full rounded-[10px] overflow-hidden border border-[#10B981]/50 ring-1 ring-white/10 bg-gradient-to-br from-[#0B1F33] via-[#102E4A] to-[#0D3B3E] shadow-lg"
                >
                  {/* Radial Studio Keylight Backdrop */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 30%, rgba(16, 185, 129, 0.26) 0%, rgba(16, 46, 74, 0.14) 55%, transparent 82%)',
                    }}
                  />
                  {/* Subtle Executive Studio Grid Lines */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bi-grid-bg opacity-20"
                  />

                  {showPortrait ? (
                    <img
                      src={PROFILE_IMG}
                      alt={`${IDENTITY.name} — ${IDENTITY.heroTitle}`}
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="relative z-10 h-full w-full object-contain object-bottom pt-4 px-2 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      className="relative z-10 h-full w-full flex flex-col items-center justify-center p-6 text-center text-white"
                      role="img"
                      aria-label={`Executive portrait for ${IDENTITY.name}`}
                    >
                      <SlBrandLogo className="h-16 w-16" />
                      <p className="mt-4 text-sm font-semibold">{IDENTITY.name}</p>
                      <p className="mt-1 font-mono-data text-[11px] text-emerald-300">
                        {IDENTITY.location}
                      </p>
                    </div>
                  )}

                  {/* Clean Bottom Fade / Mask & Keynote Nameplate */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24 bg-gradient-to-t from-[#071320] via-[#071320]/75 to-transparent"
                  />
                  <div className="absolute inset-x-3 bottom-3 z-30 flex items-center justify-between gap-2 px-3 py-2 rounded-[8px] border border-white/15 bg-[#091828]/90 text-white">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold tracking-tight">{IDENTITY.name}</div>
                      <div className="font-mono-data text-[10px] text-emerald-300">
                        Comin Asia · IFA Lecturer · ACCA/FIA
                      </div>
                    </div>
                    <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                </div>
              </BentoTiltCard>
            </Reveal>

            <Reveal delay={0.05}>
              <BentoTiltCard maxTiltDeg={2.0} className="p-4">
                <figure>
                  <blockquote className="text-sm leading-[1.6] text-[var(--text)] font-medium">
                    “{IDENTITY.quote}”
                  </blockquote>
                  <figcaption className="mt-3 pt-2.5 border-t border-[var(--border)] font-mono-data text-[11px] text-[var(--muted)] flex items-center justify-between">
                    <span>— {IDENTITY.quoteAttribution}</span>
                    <span>Comin Asia · IFA</span>
                  </figcaption>
                </figure>
              </BentoTiltCard>
            </Reveal>
          </div>

          {/* Right Column: Biography, Roles, Verified Metrics & Teaching/Masterclasses */}
          <div className="lg:col-span-8 space-y-6">
            <Reveal delay={0.05}>
              <BentoTiltCard enableTilt={false} className="p-6 space-y-4">
                {ABOUT.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph.id}
                    className="text-[0.95rem] leading-[1.7] text-[var(--muted)] max-w-[70ch]"
                  >
                    {paragraph.segments.map((seg, idx) =>
                      seg.emphasis ? (
                        <strong key={idx} className="font-semibold text-[var(--text)]">
                          {seg.text}
                        </strong>
                      ) : (
                        <span key={idx}>{seg.text}</span>
                      )
                    )}
                  </p>
                ))}

                {/* Current Roles Summary Grid */}
                <StaggerGroup
                  staggerDelay={0.08}
                  className="pt-4 mt-4 border-t border-[var(--border)] grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <StaggerItem>
                    <div className="bi-panel-raised p-3.5 flex items-start gap-3 hover:border-[var(--accent-border)] transition-colors duration-150">
                      <Building2
                        className="w-4 h-4 text-[var(--accent-text)] mt-0.5 shrink-0"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <div>
                        <div className="text-xs font-semibold text-[var(--text)]">
                          Data Analyst in Finance Division
                        </div>
                        <div className="text-xs text-[var(--muted)] mt-0.5">
                          Comin Asia · Cambodia &amp; Laos (Feb 2025 – Present)
                        </div>
                      </div>
                    </div>
                  </StaggerItem>
                  <StaggerItem>
                    <div className="bi-panel-raised p-3.5 flex items-start gap-3 hover:border-[var(--accent-border)] transition-colors duration-150">
                      <GraduationCap
                        className="w-4 h-4 text-[#3B82F6] mt-0.5 shrink-0"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <div>
                        <div className="text-xs font-semibold text-[var(--text)]">
                          Lecturer: Advanced Excel, Power BI &amp; Analytics
                        </div>
                        <div className="text-xs text-[var(--muted)] mt-0.5">
                          Institute of Finance &amp; Accounting (May 2023 – Present)
                        </div>
                      </div>
                    </div>
                  </StaggerItem>
                </StaggerGroup>
              </BentoTiltCard>
            </Reveal>

            {/* Exact 5 Executive Impact Metrics Strip */}
            <StaggerGroup
              staggerDelay={0.07}
              className="bi-panel grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)] overflow-hidden"
            >
              {METRICS.map((metric) => (
                <StaggerItem
                  key={metric.id}
                  className="p-4 hover:bg-[var(--raised)]/50 transition-colors duration-150"
                >
                  <MetricCount
                    value={metric.value}
                    suffix={metric.suffix}
                    className="text-xl sm:text-2xl font-semibold text-[var(--text)]"
                  />
                  <div className="mt-1 text-xs font-semibold text-[var(--text)]">
                    {metric.label}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                    {metric.context}
                  </div>
                </StaggerItem>
              ))}
              <StaggerItem className="col-span-2 sm:col-span-1 p-4 hover:bg-[var(--raised)]/50 transition-colors duration-150">
                <MetricCount
                  value={75}
                  suffix="%"
                  className="text-xl sm:text-2xl font-semibold text-[#10B981]"
                />
                <div className="mt-1 text-xs font-semibold text-[var(--text)]">
                  Reporting Time Cut
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                  RMA Multi-Entity BI
                </div>
              </StaggerItem>
            </StaggerGroup>

            {/* Academic Teaching & Executive Corporate Masterclasses (IFA, EuroCham Cambodia & THMDehus) */}
            <Reveal delay={0.08}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {TEACHING.map((item, idx) => (
                  <BentoTiltCard
                    key={item.id}
                    maxTiltDeg={1.8}
                    className="p-5 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono-data text-[11px] text-[var(--muted)]">
                        <span className="text-[var(--accent-text)] font-semibold">
                          {item.highlightBadge}
                        </span>
                        <span>{item.period}</span>
                      </div>
                      <div className="mt-2 flex items-start gap-2.5">
                        {idx === 0 ? (
                          <Users className="w-4 h-4 text-[#10B981] mt-0.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                        ) : (
                          <Award className="w-4 h-4 text-[#F2C811] mt-0.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                        )}
                        <div>
                          <h3 className="text-sm font-semibold text-[var(--text)] leading-snug">
                            {item.role}
                          </h3>
                          <div className="text-xs font-medium text-[var(--muted)] mt-0.5">
                            {item.organization}
                          </div>
                        </div>
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-[var(--muted)]">
                        {item.summary}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[var(--border)] space-y-1.5">
                      {item.details.map((d) => (
                        <div key={d.label} className="text-[11px] leading-relaxed text-[var(--muted)]">
                          <strong className="font-semibold text-[var(--text)]">{d.label}:</strong>{' '}
                          {d.value}
                        </div>
                      ))}
                    </div>
                  </BentoTiltCard>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
