import React, { useMemo, useState } from 'react';
import { Briefcase, Download, GraduationCap, MapPin } from 'lucide-react';
import { CV_URL, EXPERIENCE, IDENTITY, type TimelineEntry } from '../../data/content';
import { computeGanttPercentRange } from '../../utils/portfolioLogic';
import { BentoTiltCard, Reveal, SectionHeading } from '../ui/Primitives';

const GANTT_YEARS = [2021, 2022, 2023, 2024, 2025, 2026];

export function ExperienceSection() {
  const [mobileTrack, setMobileTrack] = useState<'professional' | 'education'>('professional');
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);

  const allEntries = useMemo<TimelineEntry[]>(
    () => [...EXPERIENCE.professional, ...EXPERIENCE.education],
    []
  );

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="py-16 sm:py-20 border-t border-[var(--border)] scroll-mt-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
      <Reveal>
        <SectionHeading
          id="experience-heading"
          title={EXPERIENCE.title}
          subtitle={EXPERIENCE.subtitle}
          rightSlot={
            <a
              href={CV_URL}
              download="SUON_LYSORNG_CV.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[38px] rounded-[8px] bg-[var(--cta-bg)] text-[var(--cta-text)] hover:bg-[var(--cta-hover)] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{IDENTITY.primaryCtaLabel}</span>
            </a>
          }
        />
      </Reveal>

      {/* Chronological Career & Education Gantt Timeline (2021 – Present) */}
      <Reveal delay={0.04} className="mt-6">
        <BentoTiltCard enableTilt={false} className="exec-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[var(--border)] bg-[var(--raised)]/60">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text)]">
                Career & Education Timeline (2021 – Present)
              </h3>
              <p className="text-xs text-[var(--muted)]">
                Concurrent finance analytics roles, university lecturing, and international programs.
              </p>
            </div>
            <div className="flex items-center gap-4 font-mono-data text-[11px] text-[var(--muted)]">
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
            <div className="min-w-[580px]">
              <div className="grid grid-cols-12 items-center pb-2.5 mb-2 border-b border-[var(--border)]">
                <div className="col-span-4 font-mono-data text-[10px] text-[var(--muted)]">
                  Organization / Program
                </div>
                <div className="col-span-8 grid grid-cols-6 font-mono-data text-[10px] text-[var(--muted)]">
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
                      className={`w-full text-left grid grid-cols-12 items-center rounded-[6px] py-1.5 px-1 transition-colors cursor-pointer ${
                        isSelected ? 'bg-[var(--raised)]' : 'hover:bg-[var(--raised)]/60'
                      }`}
                    >
                      <div className="col-span-4 pr-3 min-w-0">
                        <div className="text-xs font-medium text-[var(--text)] truncate">
                          {entry.organization}
                        </div>
                        <div className="font-mono-data text-[10px] text-[var(--muted)] truncate">
                          {entry.period}
                        </div>
                      </div>
                      <div className="col-span-8 relative h-6 bg-[var(--raised)]/60 rounded-[5px] border border-[var(--border)] overflow-hidden">
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 grid grid-cols-6 pointer-events-none"
                        >
                          {GANTT_YEARS.map((yr) => (
                            <div key={yr} className="border-l border-[var(--border)]/60" />
                          ))}
                        </div>
                        <div
                          className={`absolute top-1 bottom-1 rounded-[3px] flex items-center px-2 overflow-hidden transition-opacity ${
                            isProf
                              ? 'bg-[#0F2942] text-white dark:bg-emerald-500 dark:text-[#042016]'
                              : 'bg-[#0F766E] text-white dark:bg-sky-400 dark:text-[#061A2B]'
                          }`}
                          style={{
                            left: `${leftPct}%`,
                            width: `${widthPct}%`,
                            opacity: activeEntryId && !isSelected ? 0.45 : 1,
                          }}
                        >
                          <span className="font-mono-data text-[10px] font-semibold truncate">
                            {entry.title}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <table className="sr-only">
            <caption>Career and Education Chronological Timeline</caption>
            <thead>
              <tr>
                <th>Track</th>
                <th>Title</th>
                <th>Organization</th>
                <th>Location</th>
                <th>Period</th>
              </tr>
            </thead>
            <tbody>
              {allEntries.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.track}</td>
                  <td>{entry.title}</td>
                  <td>{entry.organization}</td>
                  <td>{entry.location}</td>
                  <td>{entry.period}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </BentoTiltCard>
      </Reveal>

      {/* Mobile Track Tabs */}
      <div className="mt-5 flex xl:hidden rounded-[10px] border border-[var(--border)] bg-[var(--panel)] p-1">
        <button
          type="button"
          onClick={() => setMobileTrack('professional')}
          className={`flex-1 py-2 rounded-[7px] text-xs font-medium cursor-pointer ${
            mobileTrack === 'professional'
              ? 'bg-[var(--cta-bg)] text-[var(--cta-text)] font-semibold'
              : 'text-[var(--muted)]'
          }`}
        >
          Professional ({EXPERIENCE.professional.length})
        </button>
        <button
          type="button"
          onClick={() => setMobileTrack('education')}
          className={`flex-1 py-2 rounded-[7px] text-xs font-medium cursor-pointer ${
            mobileTrack === 'education'
              ? 'bg-[var(--cta-bg)] text-[var(--cta-text)] font-semibold'
              : 'text-[var(--muted)]'
          }`}
        >
          Education ({EXPERIENCE.education.length})
        </button>
      </div>

      {/* Detailed 2-Column Track Cards */}
      <div className="mt-5 grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className={mobileTrack === 'professional' ? 'block' : 'hidden xl:block'}>
          <Reveal delay={0.07}>
            <BentoTiltCard maxTiltDeg={1.4} className="exec-card overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)] bg-[var(--raised)]/60">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[var(--accent-text)]" strokeWidth={1.6} aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-[var(--text)]">
                    Professional Experience
                  </h3>
                </div>
                <span className="font-mono-data text-[11px] text-[var(--muted)]">
                  {EXPERIENCE.professional.length} roles
                </span>
              </div>

              <div className="divide-y divide-[var(--border)]">
                {EXPERIENCE.professional.map((entry) => {
                  const highlighted = activeEntryId === entry.id;
                  return (
                    <div
                      key={entry.id}
                      className={`p-5 transition-colors ${highlighted ? 'bg-[var(--raised)]' : ''}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-data text-[11px]">
                        <span className="text-[var(--accent-text)] font-medium">
                          {entry.period}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[var(--muted)]">
                          <MapPin className="w-3 h-3" strokeWidth={1.5} aria-hidden="true" />
                          <span>{entry.location}</span>
                        </span>
                      </div>
                      <h4 className="mt-1.5 text-sm font-semibold text-[var(--text)]">
                        {entry.title}
                      </h4>
                      <div className="text-xs font-medium text-[var(--muted)] mt-0.5">
                        {entry.organization}
                      </div>
                      {entry.description && (
                        <p className="mt-2 text-xs text-[var(--muted)] leading-relaxed">
                          {entry.description}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </BentoTiltCard>
          </Reveal>
        </div>

        <div className={mobileTrack === 'education' ? 'block' : 'hidden xl:block'}>
          <Reveal delay={0.09}>
            <BentoTiltCard maxTiltDeg={1.4} className="exec-card overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)] bg-[var(--raised)]/60">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[var(--accent-text)]" strokeWidth={1.6} aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-[var(--text)]">
                    Education & International Mobility
                  </h3>
                </div>
                <span className="font-mono-data text-[11px] text-[var(--muted)]">
                  {EXPERIENCE.education.length} credentials
                </span>
              </div>

              <div className="divide-y divide-[var(--border)]">
                {EXPERIENCE.education.map((entry) => {
                  const highlighted = activeEntryId === entry.id;
                  return (
                    <div
                      key={entry.id}
                      className={`p-5 transition-colors ${highlighted ? 'bg-[var(--raised)]' : ''}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-data text-[11px]">
                        <span className="text-[var(--accent-text)] font-medium">
                          {entry.period}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[var(--muted)]">
                          <MapPin className="w-3 h-3" strokeWidth={1.5} aria-hidden="true" />
                          <span>{entry.location}</span>
                        </span>
                      </div>
                      <h4 className="mt-1.5 text-sm font-semibold text-[var(--text)]">
                        {entry.title}
                      </h4>
                      <div className="text-xs font-medium text-[var(--muted)] mt-0.5">
                        {entry.organization}
                      </div>
                      {entry.description && (
                        <p className="mt-2 text-xs text-[var(--muted)] leading-relaxed">
                          {entry.description}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </BentoTiltCard>
          </Reveal>
        </div>
      </div>
      </div>
    </section>
  );
}
