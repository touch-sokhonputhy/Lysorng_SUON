import React, { useState } from 'react';
import { ArrowUpRight, Quote, X } from 'lucide-react';
import { IDENTITY, type ProjectCategory } from '../../data/content';
import {
  findSkillMarqueeItemById,
  SKILL_MARQUEE_ROW_1,
  SKILL_MARQUEE_ROW_2,
  type SkillMarqueeItem,
} from '../../data/skillMarquee';
import { SkillMarqueeIcon } from '../ui/BrandIcons';
import { SectionHeading } from '../ui/Primitives';
import { HairlineDivider } from '../ui/ScrollReveal';
import { ScrollSlideIn } from '../ui/ScrollSlideIn';

interface AboutSectionProps {
  onSelectProjectCategory?: (category: ProjectCategory) => void;
}

function SkillMarqueePill({
  item,
  isSelected,
  isDuplicate = false,
  onSelect,
}: {
  item: SkillMarqueeItem;
  isSelected: boolean;
  isDuplicate?: boolean;
  onSelect: (item: SkillMarqueeItem) => void;
}) {
  return (
    <button
      type="button"
      tabIndex={isDuplicate ? -1 : 0}
      aria-pressed={isDuplicate ? undefined : isSelected}
      onClick={() => onSelect(item)}
      className={`group/pill inline-flex items-center gap-2.5 rounded-full px-4 py-2.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
        isSelected
          ? 'border border-[var(--accent)] bg-white text-[#0F172A] shadow-sm ring-1 ring-[var(--accent-border)] dark:bg-[#141821] dark:text-[#E6E9F0]'
          : 'border border-[#E2E8F0] bg-white text-[#0F172A] shadow-xs hover:border-[#CBD5E1] dark:border-[#262C3A] dark:bg-[#141821] dark:text-[#E6E9F0] dark:hover:border-[#3B4459]'
      }`}
    >
      <span
        className="skill-pill-icon inline-flex items-center justify-center w-[18px] h-[18px] shrink-0"
        style={
          {
            '--skill-icon-light': item.lightColor,
            '--skill-icon-dark': item.darkColor,
          } as React.CSSProperties
        }
        aria-hidden="true"
      >
        <SkillMarqueeIcon id={item.id} className="w-[18px] h-[18px] shrink-0" />
      </span>
      <span className="text-[14px] leading-none font-medium tracking-[-0.01em] font-sans">
        {item.label}
      </span>
    </button>
  );
}

export function AboutSection({ onSelectProjectCategory }: AboutSectionProps) {
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const selectedSkill = findSkillMarqueeItemById(selectedSkillId);

  const handleToggleSkill = (item: SkillMarqueeItem) => {
    setSelectedSkillId((prev) => (prev === item.id ? null : item.id));
  };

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

        {/* Top Executive Summary: Concise Bio + Signature Quote */}
        <ScrollSlideIn direction="up" delayMs={40}>
          <div className="exec-card p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
            <div className="lg:col-span-7 space-y-3 text-sm sm:text-[15px] leading-[1.65] sm:leading-[1.7] text-[var(--muted)]">
              <p>
                With{' '}
                <strong className="font-semibold text-[var(--text)] font-mono-data tabular-nums">
                  7+ years
                </strong>{' '}
                across financial &amp; HR analytics, business intelligence, project management, and
                digital transformation, I serve as a{' '}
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
                via the Service Layer API—while training finance leaders and university cohorts in
                executive data storytelling.
              </p>
            </div>

            <figure className="lg:col-span-5 pt-4 lg:pt-0 lg:pl-7 border-t lg:border-t-0 lg:border-l border-[var(--border)]">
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
              <figcaption className="mt-2 pl-6 sm:pl-7 font-mono-data text-[11px] sm:text-xs text-[var(--muted)]">
                — {IDENTITY.quoteAttribution}
              </figcaption>
            </figure>
          </div>
        </ScrollSlideIn>

        {/* Bottom Core Stack & Capabilities: Dual-Row Infinite Horizontal Marquee */}
        <div id="skills" className="scroll-mt-24 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-2.5">
              <h3 className="font-mono-data text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent-text)]">
                Core Stack &amp; Capabilities
              </h3>
              <span
                className="hidden sm:inline font-mono-data text-[11px] text-[var(--muted)]"
                aria-hidden="true"
              >
                ·
              </span>
              <span className="hidden sm:inline font-mono-data text-[11px] text-[var(--muted)]">
                BI, Power Platform, SAP B1 &amp; Financial Intelligence
              </span>
            </div>
            <span className="font-mono-data text-[11px] text-[var(--muted)]">
              Hover to pause · Click any skill
            </span>
          </div>

          <div
            className="skill-marquee-viewport space-y-3 py-1"
            data-testid="skills-marquee-viewport"
          >
            {/* Row 1: BI, Automation & Tech Stack (Right-to-Left, 32s linear infinite) */}
            <div
              className="skill-marquee-row skill-marquee-row--rtl"
              role="region"
              aria-label="BI, Automation and Tech Stack"
              data-testid="skills-marquee-row-1"
            >
              <div className="skill-marquee-track">
                <div className="skill-marquee-segment">
                  {SKILL_MARQUEE_ROW_1.map((item) => (
                    <SkillMarqueePill
                      key={item.id}
                      item={item}
                      isSelected={selectedSkillId === item.id}
                      onSelect={handleToggleSkill}
                    />
                  ))}
                </div>
                <div
                  className="skill-marquee-segment skill-marquee-duplicate"
                  aria-hidden="true"
                >
                  {SKILL_MARQUEE_ROW_1.map((item) => (
                    <SkillMarqueePill
                      key={`${item.id}-dup`}
                      item={item}
                      isSelected={selectedSkillId === item.id}
                      isDuplicate
                      onSelect={handleToggleSkill}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Row 2: Financial Intelligence & Governance (Left-to-Right, 38s linear infinite) */}
            <div
              className="skill-marquee-row skill-marquee-row--ltr"
              role="region"
              aria-label="Financial Intelligence and Governance"
              data-testid="skills-marquee-row-2"
            >
              <div className="skill-marquee-track">
                <div className="skill-marquee-segment">
                  {SKILL_MARQUEE_ROW_2.map((item) => (
                    <SkillMarqueePill
                      key={item.id}
                      item={item}
                      isSelected={selectedSkillId === item.id}
                      onSelect={handleToggleSkill}
                    />
                  ))}
                </div>
                <div
                  className="skill-marquee-segment skill-marquee-duplicate"
                  aria-hidden="true"
                >
                  {SKILL_MARQUEE_ROW_2.map((item) => (
                    <SkillMarqueePill
                      key={`${item.id}-dup`}
                      item={item}
                      isSelected={selectedSkillId === item.id}
                      isDuplicate
                      onSelect={handleToggleSkill}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Lightweight Interactive Skill Highlight Strip (shown on pill click) */}
          {selectedSkill && (
            <div
              role="status"
              data-testid="skill-highlight-panel"
              className="exec-card px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <span
                  className="skill-pill-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] bg-white dark:border-[#262C3A] dark:bg-[#141821]"
                  style={
                    {
                      '--skill-icon-light': selectedSkill.lightColor,
                      '--skill-icon-dark': selectedSkill.darkColor,
                    } as React.CSSProperties
                  }
                  aria-hidden="true"
                >
                  <SkillMarqueeIcon id={selectedSkill.id} className="w-[18px] h-[18px]" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[var(--text)]">
                      {selectedSkill.label}
                    </span>
                    <span className="font-mono-data text-[11px] text-[var(--accent-text)]">
                      {selectedSkill.category}
                    </span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-[var(--muted)] leading-snug mt-0.5">
                    {selectedSkill.impactSummary}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                {onSelectProjectCategory && (
                  <button
                    type="button"
                    onClick={() => onSelectProjectCategory(selectedSkill.projectCategory)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1.5 font-mono-data text-xs font-semibold text-[var(--accent-text)] hover:bg-[var(--raised)] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>View in {selectedSkill.projectCategory}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedSkillId(null)}
                  aria-label="Clear selected skill"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
