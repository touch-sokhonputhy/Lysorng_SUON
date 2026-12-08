import { SKILLS_DATA, type SkillRow } from '../../data/content';
import { TECH_ICONS } from '../ui/BrandIcons';
import {
  BentoTiltCard,
  Reveal,
  SectionHeading,
  StaggerGroup,
  StaggerItem,
} from '../ui/Primitives';

const BENTO_PILLAR_META: Record<
  number,
  { spanClass: string; badge: string; iconKey: keyof typeof TECH_ICONS }
> = {
  0: {
    spanClass: 'sm:col-span-1 lg:col-span-3',
    badge: '01 · Corporate Finance & Modeling',
    iconKey: 'excel',
  },
  1: {
    spanClass: 'sm:col-span-1 lg:col-span-3',
    badge: '02 · Executive BI & Star Schema',
    iconKey: 'power-bi',
  },
  2: {
    spanClass: 'sm:col-span-1 lg:col-span-2',
    badge: '03 · Low-Code Enterprise Suite',
    iconKey: 'power-apps',
  },
  3: {
    spanClass: 'sm:col-span-1 lg:col-span-2',
    badge: '04 · ERP Service Layer API',
    iconKey: 'sap',
  },
  4: {
    spanClass: 'sm:col-span-2 lg:col-span-2',
    badge: '05 · ETL & Econometrics',
    iconKey: 'python',
  },
};

function SkillTablePanel({
  title,
  subtitle,
  rows,
  accentHex,
}: {
  title: string;
  subtitle: string;
  rows: SkillRow[];
  accentHex: string;
}) {
  return (
    <BentoTiltCard enableTilt={false} className="overflow-hidden flex flex-col">
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border)] bg-[var(--raised)]">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-[2px] shrink-0"
            style={{ backgroundColor: accentHex }}
          />
          <h3 className="text-sm font-semibold text-[var(--text)]">{title}</h3>
        </div>
        <span className="font-mono-data text-[11px] text-[var(--muted)]">
          {subtitle}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--border)] text-[11px] font-mono-data text-[var(--muted)] bg-[var(--panel)]">
              <th scope="col" className="py-2.5 px-4 font-medium w-[42%]">
                Tool / Capability
              </th>
              <th scope="col" className="py-2.5 px-4 font-medium">
                Applied Scope
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)] text-xs">
            {rows.map((row) => {
              const iconMeta = TECH_ICONS[row.iconKey];
              return (
                <tr
                  key={row.tool}
                  className="group hover:bg-[var(--raised)]/80 transition-colors duration-150"
                >
                  <td className="py-3 px-4 align-top">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="text-[var(--muted)] group-hover:text-[var(--brand)] group-hover:scale-110 transition-all duration-150 shrink-0 flex items-center"
                        style={{ ['--brand' as string]: iconMeta.brandColor }}
                      >
                        {iconMeta.render('w-4 h-4')}
                      </span>
                      <div>
                        <div className="font-medium text-[var(--text)] leading-snug">
                          {row.tool}
                        </div>
                        <div className="font-mono-data text-[10px] text-[var(--muted)] mt-0.5">
                          {row.pillar}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 align-top text-[var(--muted)] leading-relaxed">
                    {row.description}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </BentoTiltCard>
  );
}

export function ExpertiseSection() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="py-16 sm:py-20 border-t border-[var(--border)]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            id="skills-heading"
            title={SKILLS_DATA.title}
            subtitle="Five core disciplines structured across financial modeling (Excel) and analytics / low-code engineering (Power BI & SAP Business One)."
          />
        </Reveal>

        {/* 5 Featured Pillars Asymmetric Bento Grid with 3D Tilt & Cursor Spotlight */}
        <StaggerGroup
          staggerDelay={0.065}
          className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4"
        >
          {SKILLS_DATA.pillars.map((pillar, idx) => {
            const meta = BENTO_PILLAR_META[idx] ?? {
              spanClass: 'lg:col-span-2',
              badge: `0${idx + 1} · Core Discipline`,
              iconKey: 'power-bi' as const,
            };
            const iconMeta = TECH_ICONS[meta.iconKey];
            return (
              <StaggerItem key={pillar.name} className={meta.spanClass}>
                <BentoTiltCard
                  dataTestId={`skill-bento-pillar-${idx}`}
                  maxTiltDeg={2.8}
                  className="h-full p-5 group"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono-data text-[11px] text-[var(--muted)]">
                      {meta.badge}
                    </span>
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-[7px] border border-[var(--border)] bg-[var(--raised)] text-[var(--muted)] group-hover:text-[var(--brand)] group-hover:scale-110 transition-all duration-200"
                      style={{ ['--brand' as string]: iconMeta.brandColor }}
                    >
                      {iconMeta.render('w-4 h-4')}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text)] tracking-[-0.01em]">
                      {pillar.name}
                    </h3>
                    <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-[var(--muted)]">
                      {pillar.summary}
                    </p>
                  </div>
                </BentoTiltCard>
              </StaggerItem>
            );
          })}
        </StaggerGroup>

        {/* Structured Two-Panel Skill Tables (No fake proficiency bars) */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <Reveal delay={0.08}>
            <SkillTablePanel
              title={SKILLS_DATA.tableA.title}
              subtitle={SKILLS_DATA.tableA.subtitle}
              rows={SKILLS_DATA.tableA.rows}
              accentHex="#21A366"
            />
          </Reveal>

          <Reveal delay={0.12}>
            <SkillTablePanel
              title={SKILLS_DATA.tableB.title}
              subtitle={SKILLS_DATA.tableB.subtitle}
              rows={SKILLS_DATA.tableB.rows}
              accentHex="#F2C811"
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
