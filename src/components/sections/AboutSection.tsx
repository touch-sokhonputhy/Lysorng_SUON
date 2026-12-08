import { useState } from 'react';
import { Building2, GraduationCap } from 'lucide-react';
import { ABOUT, IDENTITY, METRICS, PROFILE_IMG } from '../../data/content';
import { isPlaceholderUrl } from '../../utils/portfolioLogic';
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
          {/* Left Column: 4:5 Portrait Slot + Quote */}
          <div className="lg:col-span-4 space-y-4">
            <Reveal>
              <BentoTiltCard maxTiltDeg={2.2} className="p-3 group">
                <div className="relative aspect-[4/5] w-full rounded-[6px] overflow-hidden border border-[var(--border)] bg-[var(--raised)]">
                  {showPortrait ? (
                    <img
                      src={PROFILE_IMG}
                      alt={`${IDENTITY.name} — ${IDENTITY.heroTitle}`}
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      className="h-full w-full flex flex-col items-center justify-center p-6 text-center"
                      role="img"
                      aria-label={`Portrait placeholder for ${IDENTITY.name}`}
                    >
                      <div className="flex h-20 w-20 items-center justify-center rounded-[10px] border border-[var(--border-strong)] bg-[var(--panel)]">
                        <span className="font-mono-data text-2xl font-semibold text-[var(--text)]">
                          {IDENTITY.monogram}
                        </span>
                      </div>
                      <p className="mt-4 text-sm font-semibold text-[var(--text)]">
                        {IDENTITY.name}
                      </p>
                      <p className="mt-1 font-mono-data text-[11px] text-[var(--muted)]">
                        {IDENTITY.location}
                      </p>
                      <span className="mt-4 px-2.5 py-1 rounded border border-[var(--border)] bg-[var(--panel)] font-mono-data text-[10px] text-[var(--muted)]">
                        Add portrait: /public/images/profile-suon-lysorng.jpg
                      </span>
                    </div>
                  )}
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

          {/* Right Column: Biography, Roles & Verified Metrics */}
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

            {/* Exact 4 Headline Metrics Strip with Scroll-Triggered Stagger */}
            <StaggerGroup
              staggerDelay={0.07}
              className="bi-panel grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)] overflow-hidden"
            >
              {METRICS.map((metric) => (
                <StaggerItem
                  key={metric.id}
                  className="p-4 sm:p-5 hover:bg-[var(--raised)]/50 transition-colors duration-150"
                >
                  <MetricCount
                    value={metric.value}
                    suffix={metric.suffix}
                    className="text-2xl font-semibold text-[var(--text)]"
                  />
                  <div className="mt-1 text-xs font-semibold text-[var(--text)]">
                    {metric.label}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                    {metric.context}
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </div>
    </section>
  );
}
