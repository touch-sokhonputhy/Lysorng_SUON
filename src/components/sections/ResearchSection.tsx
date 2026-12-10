import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  Mic,
} from 'lucide-react';
import { RESEARCH, SPEAKING_AND_LEADERSHIP, type PublicationItem } from '../../data/content';
import {
  BentoTiltCard,
  EASE_PRODUCT,
  SectionHeading,
} from '../ui/Primitives';
import { HairlineDivider } from '../ui/ScrollReveal';
import { getCappedStaggerMs, ScrollSlideIn } from '../ui/ScrollSlideIn';

interface ResearchSectionProps {
  onNotify: (message: string) => void;
}

export function ResearchSection({ onNotify }: ResearchSectionProps) {
  const [expandedBibtex, setExpandedBibtex] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleBibtex = (id: string) => {
    setExpandedBibtex((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyText = async (paper: PublicationItem, mode: 'apa' | 'bibtex') => {
    const text = mode === 'bibtex' ? paper.bibtex : paper.apaCitation;
    const key = `${paper.id}-${mode}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      onNotify(
        mode === 'bibtex'
          ? 'BibTeX entry copied to clipboard.'
          : 'APA citation copied to clipboard.'
      );
      window.setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      onNotify('Unable to access clipboard — select and copy manually.');
    }
  };

  const seminar = SPEAKING_AND_LEADERSHIP.featuredSeminar;
  const articleHighlight = SPEAKING_AND_LEADERSHIP.highlights.find(
    (h) => h.kind === 'LinkedIn Article'
  );
  const trainingHighlight = SPEAKING_AND_LEADERSHIP.highlights.find(
    (h) => h.kind === 'Corporate Training'
  );

  return (
    <section
      id="research"
      aria-labelledby="research-heading"
      className="relative py-10 sm:py-16 scroll-mt-24"
    >
      <HairlineDivider className="absolute top-0 left-0 right-0" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScrollSlideIn direction="up">
          <SectionHeading
            id="research-heading"
            eyebrow="03 · Publications & Speaking"
            title="Research & Speaking"
            subtitle="Peer-reviewed chapters, keynote seminars, and corporate BI enablement."
            rightSlot={
              <a
                href={RESEARCH.book.doiUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open volume DOI ${RESEARCH.book.doi} in a new tab`}
                className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3.5 py-2 rounded-[8px] border border-[var(--border)] bg-[var(--panel)] hover:border-[var(--accent-border)] hover:bg-[var(--raised)] font-mono-data text-xs font-medium text-[var(--accent-text)] transition-colors duration-200 whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                <span>DOI {RESEARCH.book.doi}</span>
                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
              </a>
            }
          />
        </ScrollSlideIn>

        {/* Balanced 2x2 Bento Grid: 2 Academic Chapters + Featured IFA Seminar + Thought Leadership & Training */}
        <div className="mt-7 grid grid-cols-1 lg:grid-cols-2 gap-4 overflow-x-clip">
          {/* Cards 1 & 2: Peer-Reviewed Book Chapters */}
          {RESEARCH.papers.map((paper, idx) => {
            const isOpen = Boolean(expandedBibtex[paper.id]);
            const copiedApa = copiedId === `${paper.id}-apa`;
            const copiedBib = copiedId === `${paper.id}-bibtex`;

            return (
              <ScrollSlideIn
                key={paper.id}
                delayMs={getCappedStaggerMs(idx)}
                className="h-full"
              >
                <BentoTiltCard
                  as="article"
                  maxTiltDeg={1.5}
                  className="p-5 h-full flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono-data text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-text)]">
                        {paper.award ? (
                          <>
                            <Award className="w-4 h-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                            <span>{paper.award.badge} · {paper.publisher.split(',')[0]}</span>
                          </>
                        ) : (
                          <>
                            <BookOpen className="w-4 h-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                            <span>Peer-Reviewed Chapter · {paper.year}</span>
                          </>
                        )}
                      </span>
                      <span className="text-[var(--muted)] tabular-nums">{paper.year}</span>
                    </div>

                    <h3 className="text-base font-semibold leading-snug text-[var(--text)]">
                      {paper.title}
                    </h3>

                    <p className="text-sm text-[var(--muted)] leading-relaxed">
                      {paper.award
                        ? `2nd Prize · Universitatea Dimitrie Cantemir (${paper.award.date}) · LSI Business School.`
                        : `Published in Editura Universitară, Romania · ISBN ${paper.isbn}.`}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => copyText(paper, 'apa')}
                          aria-label={`Copy APA citation for ${paper.title}`}
                          className={`inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3 py-2 rounded-[8px] border text-xs font-medium transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                            copiedApa
                              ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                              : 'border-[var(--border)] bg-[var(--raised)] hover:border-[var(--border-strong)] hover:bg-[var(--panel)] text-[var(--text)]'
                          }`}
                        >
                          {copiedApa ? (
                            <>
                              <Check className="w-4 h-4 text-[var(--accent-text)]" strokeWidth={2} aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4 text-[var(--muted)]" strokeWidth={1.6} aria-hidden="true" />
                              <span>Copy Citation</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleBibtex(paper.id)}
                          aria-expanded={isOpen}
                          aria-controls={`bibtex-${paper.id}`}
                          aria-label={`Toggle BibTeX citation for ${paper.title}`}
                          className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3 py-2 rounded-[8px] border border-[var(--border)] bg-[var(--panel)] hover:bg-[var(--raised)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--text)] transition-all duration-200 active:scale-[0.98] cursor-pointer"
                        >
                          <Code2 className="w-4 h-4 text-[var(--muted)]" strokeWidth={1.6} aria-hidden="true" />
                          <span>BibTeX</span>
                          {isOpen ? (
                            <ChevronUp className="w-3.5 h-3.5 text-[var(--muted)]" strokeWidth={1.6} aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-[var(--muted)]" strokeWidth={1.6} aria-hidden="true" />
                          )}
                        </button>
                      </div>

                      <a
                        href={paper.doiUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open DOI link for ${paper.title} in a new tab`}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-2.5 py-2 rounded-[8px] text-xs font-medium text-[var(--accent-text)] hover:bg-[var(--raised)] transition-colors duration-200 whitespace-nowrap cursor-pointer"
                      >
                        <span>View DOI</span>
                        <ExternalLink className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                      </a>
                    </div>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`bibtex-${paper.id}`}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: EASE_PRODUCT }}
                          className="overflow-hidden"
                        >
                          <div className="rounded-[8px] border border-[var(--border-strong)] bg-[var(--raised)] overflow-hidden">
                            <div className="flex items-center justify-between px-3 py-1 border-b border-[var(--border)] bg-[var(--panel)]">
                              <span className="font-mono-data text-xs text-[var(--muted)]">
                                {paper.id}.bib
                              </span>
                              <button
                                type="button"
                                onClick={() => copyText(paper, 'bibtex')}
                                aria-label={`Copy BibTeX entry for ${paper.title}`}
                                className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] font-mono-data text-xs text-[var(--accent-text)] hover:bg-[var(--raised)] transition-colors duration-200 cursor-pointer"
                              >
                                {copiedBib ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                                    <span>Copy BibTeX</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <pre className="p-3 text-xs leading-relaxed font-mono-data text-[var(--text)] overflow-x-auto">
                              <code>{paper.bibtex}</code>
                            </pre>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </BentoTiltCard>
              </ScrollSlideIn>
            );
          })}

          {/* Card 3: Featured IFA Seminar */}
          <ScrollSlideIn delayMs={getCappedStaggerMs(2)} className="h-full">
            <BentoTiltCard
              as="article"
              maxTiltDeg={1.5}
              className="p-5 h-full flex flex-col justify-between gap-4"
            >
              <div id="speaking-leadership" className="space-y-2.5 scroll-mt-24">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono-data text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-text)]">
                    <Mic className="w-4 h-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                    <span>Featured Seminar · {seminar.date}</span>
                  </span>
                  <span className="text-[var(--muted)]">IFA</span>
                </div>

                <h3 className="text-base font-semibold leading-snug text-[var(--text)]">
                  {seminar.title}
                </h3>

                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  Featured Speaker with IFA President — AI, Excel &amp; Power BI storytelling.
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-data text-xs text-[var(--muted)]">
                  Beyond ACAR · AI &amp; BI
                </span>
                <a
                  href={seminar.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View LinkedIn announcement for ${seminar.title}`}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-[var(--cta-bg)] text-[var(--cta-text)] hover:bg-[var(--cta-hover)] text-xs font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer"
                >
                  <span>View Post</span>
                  <ExternalLink className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
                </a>
              </div>
            </BentoTiltCard>
          </ScrollSlideIn>

          {/* Card 4: Thought Leadership & Corporate BI Enablement */}
          <ScrollSlideIn delayMs={getCappedStaggerMs(3)} className="h-full">
            <BentoTiltCard
              as="article"
              maxTiltDeg={1.5}
              className="p-5 h-full flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono-data text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-text)]">
                    <FileText className="w-4 h-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                    <span>Thought Leadership &amp; Training</span>
                  </span>
                  <span className="text-[var(--muted)] tabular-nums">1,772+ Followers</span>
                </div>

                <h3 className="text-base font-semibold leading-snug text-[var(--text)]">
                  {articleHighlight?.title ??
                    'The Power of Networking & Regional BI Corporate Enablement'}
                </h3>

                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  {trainingHighlight
                    ? 'Strategic career essays alongside Power BI corporate training for RMA Laos & IFA.'
                    : 'Strategic career commentary connecting relationship-building with technical mastery.'}
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-data text-xs tabular-nums text-[var(--muted)]">
                  RMA Laos Trainer · 124 LinkedIn Posts
                </span>
                {articleHighlight?.href && (
                  <a
                    href={articleHighlight.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Read "${articleHighlight.title}" on LinkedIn`}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-2.5 py-2 rounded-[8px] text-xs font-medium text-[var(--accent-text)] hover:bg-[var(--raised)] transition-colors duration-200 whitespace-nowrap cursor-pointer"
                  >
                    <span>Read on LinkedIn</span>
                    <ExternalLink className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                  </a>
                )}
              </div>
            </BentoTiltCard>
          </ScrollSlideIn>
        </div>
      </div>
    </section>
  );
}
