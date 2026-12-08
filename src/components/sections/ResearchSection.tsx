import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Check, ChevronDown, ChevronUp, Code2, Copy, ExternalLink } from 'lucide-react';
import { RESEARCH, type PublicationItem } from '../../data/content';
import {
  BentoTiltCard,
  EASE_PRODUCT,
  Reveal,
  SectionHeading,
  StaggerGroup,
  StaggerItem,
} from '../ui/Primitives';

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

  return (
    <section
      id="research"
      aria-labelledby="research-heading"
      className="py-16 sm:py-20 border-t border-[var(--border)] scroll-mt-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            id="research-heading"
            title={RESEARCH.title}
            subtitle={RESEARCH.subtitle}
          />
        </Reveal>

        {/* Book Publication Metadata Banner */}
        <Reveal delay={0.04} className="mt-6">
          <BentoTiltCard maxTiltDeg={1.8} className="p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--accent-text)]">
                  <BookOpen className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <div>
                  <div className="text-sm font-semibold text-[var(--text)]">
                    {RESEARCH.book.title}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--muted)]">
                    <span>{RESEARCH.book.publisher}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-data">{RESEARCH.book.year}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-data">ISBN {RESEARCH.book.isbn}</span>
                  </div>
                </div>
              </div>

              <a
                href={RESEARCH.book.doiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-mono-data text-xs font-medium text-[var(--accent-text)] hover:underline whitespace-nowrap shrink-0"
              >
                <span>DOI {RESEARCH.book.doi}</span>
                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
              </a>
            </div>
          </BentoTiltCard>
        </Reveal>

        {/* Peer-Reviewed Chapters with Stagger + Spotlight Bento Cards */}
        <StaggerGroup staggerDelay={0.08} className="mt-4 space-y-4">
          {RESEARCH.papers.map((paper) => {
            const isOpen = Boolean(expandedBibtex[paper.id]);
            const copiedApa = copiedId === `${paper.id}-apa`;
            const copiedBib = copiedId === `${paper.id}-bibtex`;

            return (
              <StaggerItem key={paper.id}>
                <BentoTiltCard as="article" maxTiltDeg={1.6} className="p-5 sm:p-6 space-y-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-data text-[11px] text-[var(--muted)]">
                      <span>{paper.year}</span>
                      <span aria-hidden="true">·</span>
                      <span>{paper.publisher}</span>
                      <span aria-hidden="true">·</span>
                      <span>DOI {paper.doiDisplay}</span>
                    </div>
                    <h3 className="mt-1.5 text-base font-semibold leading-snug text-[var(--text)]">
                      {paper.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[var(--accent-text)]">
                      {paper.authors}
                    </p>
                  </div>

                  {/* APA Citation Box */}
                  <div className="exec-surface p-3.5 text-xs leading-relaxed text-[var(--muted)]">
                    {paper.apaCitation}
                  </div>

                  {/* Actions Bar: Expandable BibTeX + One-Click Copy Citation + DOI */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleBibtex(paper.id)}
                        aria-expanded={isOpen}
                        aria-controls={`bibtex-${paper.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[var(--border-strong)] bg-[var(--panel)] hover:bg-[var(--raised)] text-xs font-medium text-[var(--text)] transition-colors cursor-pointer"
                      >
                        <Code2 className="w-3.5 h-3.5 text-[var(--muted)]" strokeWidth={1.6} aria-hidden="true" />
                        <span>{isOpen ? 'Hide BibTeX' : 'BibTeX'}</span>
                        {isOpen ? (
                          <ChevronUp className="w-3.5 h-3.5 text-[var(--muted)]" strokeWidth={1.6} />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-[var(--muted)]" strokeWidth={1.6} />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => copyText(paper, 'apa')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--raised)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--text)] transition-colors cursor-pointer"
                      >
                        {copiedApa ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[var(--accent-text)]" strokeWidth={2} />
                            <span>Copied Citation</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-[var(--muted)]" strokeWidth={1.6} />
                            <span>Copy Citation</span>
                          </>
                        )}
                      </button>
                    </div>

                    <a
                      href={paper.doiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--panel)] hover:bg-[var(--raised)] text-xs font-medium text-[var(--text)] transition-colors"
                    >
                      <span>View DOI</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[var(--muted)]" strokeWidth={1.6} />
                    </a>
                  </div>

                  {/* Expandable BibTeX Code Viewer */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`bibtex-${paper.id}`}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: EASE_PRODUCT }}
                        className="rounded-[8px] border border-[var(--border-strong)] bg-[var(--raised)] overflow-hidden"
                      >
                        <div className="flex items-center justify-between px-3.5 py-2 border-b border-[var(--border)] bg-[var(--panel)]">
                          <span className="font-mono-data text-[11px] text-[var(--muted)]">
                            {paper.id}.bib
                          </span>
                          <button
                            type="button"
                            onClick={() => copyText(paper, 'bibtex')}
                            className="inline-flex items-center gap-1 font-mono-data text-[11px] text-[var(--accent-text)] hover:underline cursor-pointer"
                          >
                            {copiedBib ? (
                              <>
                                <Check className="w-3 h-3" strokeWidth={2} />
                                <span>Copied BibTeX</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" strokeWidth={1.6} />
                                <span>Copy BibTeX</span>
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="p-3.5 text-[11.5px] leading-relaxed font-mono-data text-[var(--text)] overflow-x-auto">
                          <code>{paper.bibtex}</code>
                        </pre>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </BentoTiltCard>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
