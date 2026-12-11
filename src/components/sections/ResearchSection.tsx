import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  ExternalLink,
  GraduationCap,
  Maximize2,
  Mic,
  X,
} from 'lucide-react';
import { FaLinkedin } from 'react-icons/fa6';
import {
  IFA_LECTURER_PROFILE_URL,
  RESEARCH,
  SPEAKING_AND_LEADERSHIP,
  type PublicationItem,
} from '../../data/content';
import { EASE_PRODUCT, SectionHeading } from '../ui/Primitives';
import { SafeImage } from '../ui/SafeImage';
import { HairlineDivider } from '../ui/ScrollReveal';
import { getCappedStaggerMs, ScrollSlideIn } from '../ui/ScrollSlideIn';

interface ResearchSectionProps {
  onNotify: (message: string) => void;
}

interface ZoomPreview {
  src: string;
  alt: string;
  title: string;
  caption: string;
  postUrl?: string;
  postLabel?: string;
}

export function ResearchSection({ onNotify }: ResearchSectionProps) {
  const [expandedBibtex, setExpandedBibtex] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [zoomPreview, setZoomPreview] = useState<ZoomPreview | null>(null);

  useEffect(() => {
    if (!zoomPreview) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setZoomPreview(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [zoomPreview]);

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

  return (
    <section
      id="research"
      aria-labelledby="research-heading"
      className="relative py-12 sm:py-16 scroll-mt-24"
    >
      <HairlineDivider className="absolute top-0 left-0 right-0" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScrollSlideIn direction="up">
          <SectionHeading
            id="research-heading"
            eyebrow="04 · Publications & Speaking"
            title="Research & Speaking"
            subtitle="Peer-reviewed chapters (Editura Universitară), conference awards, IFA keynote seminars, and executive lecturing."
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

        {/* Exact 4 Clean Cards (2x2 on Mobile & Desktop): 2 Papers + Beyond ACAR Seminar + Official IFA Lecturer Profile */}
        <div
          data-testid="research-grid"
          className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 overflow-x-clip"
        >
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
                <article className="exec-card p-2.5 sm:p-5 h-full flex flex-col justify-between gap-2.5 sm:gap-4">
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-1 sm:gap-2 font-mono-data text-[10px] sm:text-xs">
                      <span className="inline-flex items-center gap-1 sm:gap-1.5 font-semibold text-[var(--accent-text)] truncate">
                        {paper.award ? (
                          <>
                            <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                            <span className="truncate">{paper.award.badge}</span>
                            <span className="hidden sm:inline">· Editura Universitară</span>
                          </>
                        ) : (
                          <>
                            <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                            <span className="sm:hidden truncate">Book Chapter</span>
                            <span className="hidden sm:inline">Peer-Reviewed Chapter · Editura Universitară</span>
                          </>
                        )}
                      </span>
                      <span className="text-[var(--muted)] tabular-nums shrink-0">{paper.year}</span>
                    </div>

                    <h3 className="text-xs sm:text-base font-semibold leading-snug text-[var(--text)] line-clamp-2 sm:line-clamp-none">
                      {paper.title}
                    </h3>

                    <p className="hidden sm:block text-sm text-[var(--muted)] leading-relaxed">
                      {paper.award
                        ? `Second Prize · Universitatea Dimitrie Cantemir (${paper.award.date}) · ${paper.award.representation} · ISBN ${paper.isbn}.`
                        : `Published in "${paper.bookTitle}" · Editura Universitară, Romania · ISBN ${paper.isbn}.`}
                    </p>

                    {/* Clickable Romania 2nd Prize Photo Thumbnail (Card 1) */}
                    {paper.award?.imageSrc && (
                      <button
                        type="button"
                        onClick={() =>
                          setZoomPreview({
                            src: paper.award!.imageSrc!,
                            alt: paper.award!.imageAlt ?? paper.title,
                            title: `Second Prize Award — ${paper.award!.institution}`,
                            caption: `${paper.award!.representation} · ${paper.award!.date} · ${paper.award!.coordinator}`,
                            postUrl: paper.award!.postUrl,
                            postLabel: paper.award!.postLabel,
                          })
                        }
                        aria-label="Zoom Second Prize award ceremony photo from Romania International Conference"
                        className="group relative block w-full aspect-[16/10] sm:aspect-[16/9] overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                      >
                        <SafeImage
                          src={paper.award.imageSrc}
                          alt={paper.award.imageAlt ?? paper.title}
                          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                          fallbackLabel="Romania 2nd Prize Award Photo"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-[6px] sm:rounded-[7px] border border-white/20 bg-slate-950/75 text-white transition-colors group-hover:bg-slate-900"
                        >
                          <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.7} />
                        </span>
                      </button>
                    )}

                    {/* Clickable Official Volume Book Cover & Publisher Listing (Card 2) */}
                    {!paper.award?.imageSrc && paper.coverImageSrc && (
                      <button
                        type="button"
                        onClick={() =>
                          setZoomPreview({
                            src: paper.coverImageSrc!,
                            alt: paper.coverImageAlt ?? paper.title,
                            title: paper.bookTitle,
                            caption:
                              paper.coverImageCaption ??
                              `${paper.publisher} · ISBN ${paper.isbn} · DOI ${paper.doiDisplay}`,
                            postUrl: paper.doiUrl,
                            postLabel: 'Open Publisher DOI',
                          })
                        }
                        aria-label={`Zoom official Editura Universitară publication image for ${paper.title}`}
                        className="group relative block w-full aspect-[16/10] sm:aspect-[16/9] overflow-hidden rounded-[8px] border border-[var(--border)] bg-white p-1 sm:p-1.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                      >
                        <SafeImage
                          src={paper.coverImageSrc}
                          alt={paper.coverImageAlt ?? paper.title}
                          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                          fallbackLabel="Editura Universitară Volume"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-[6px] sm:rounded-[7px] border border-slate-300 bg-slate-900/80 text-white transition-colors group-hover:bg-slate-900"
                        >
                          <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.7} />
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="space-y-2.5 sm:space-y-3">
                    <div className="pt-2.5 sm:pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <button
                          type="button"
                          onClick={() => copyText(paper, 'apa')}
                          aria-label={`Copy APA citation for ${paper.title}`}
                          className={`inline-flex min-h-[34px] sm:min-h-[44px] min-w-[36px] sm:min-w-[44px] items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 rounded-[7px] sm:rounded-[8px] border text-[11px] sm:text-xs font-medium transition-all duration-200 cursor-pointer ${
                            copiedApa
                              ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                              : 'border-[var(--border)] bg-[var(--raised)] hover:border-[var(--border-strong)] text-[var(--text)]'
                          }`}
                        >
                          {copiedApa ? (
                            <>
                              <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--accent-text)]" strokeWidth={2} aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--muted)]" strokeWidth={1.6} aria-hidden="true" />
                              <span className="sm:hidden">Cite</span>
                              <span className="hidden sm:inline">Copy Citation</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleBibtex(paper.id)}
                          aria-expanded={isOpen}
                          aria-controls={`bibtex-${paper.id}`}
                          aria-label={`Toggle BibTeX citation for ${paper.title}`}
                          className="hidden sm:inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3 py-2 rounded-[8px] border border-[var(--border)] bg-[var(--panel)] hover:bg-[var(--raised)] text-xs font-medium text-[var(--text)] transition-colors duration-200 cursor-pointer"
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

                      <div className="flex flex-wrap items-center gap-1.5">
                        {paper.award?.postUrl && (
                          <a
                            href={paper.award.postUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Open LSi Business School Official Award Post on LinkedIn"
                            className="inline-flex min-h-[34px] sm:min-h-[44px] min-w-[36px] sm:min-w-[44px] items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 rounded-[7px] sm:rounded-[8px] border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[11px] sm:text-xs font-semibold text-[var(--accent-text)] hover:bg-[var(--raised)] transition-colors duration-200 whitespace-nowrap cursor-pointer"
                          >
                            <FaLinkedin className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                            <span className="sm:hidden">Award</span>
                            <span className="hidden sm:inline">Official Award Post</span>
                            <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                          </a>
                        )}

                        <a
                          href={paper.doiUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open DOI link for ${paper.title} in a new tab`}
                          className={`${
                            paper.award?.postUrl ? 'hidden sm:inline-flex' : 'inline-flex'
                          } min-h-[34px] sm:min-h-[44px] min-w-[36px] sm:min-w-[44px] items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 sm:py-2 rounded-[7px] sm:rounded-[8px] text-[11px] sm:text-xs font-medium text-[var(--accent-text)] hover:bg-[var(--raised)] transition-colors duration-200 whitespace-nowrap cursor-pointer`}
                        >
                          <span>DOI</span>
                          <ExternalLink className="w-3 h-3 sm:w-4 sm:h-4" strokeWidth={1.6} aria-hidden="true" />
                        </a>
                      </div>
                    </div>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`bibtex-${paper.id}`}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: EASE_PRODUCT }}
                          className="overflow-hidden hidden sm:block"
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
                </article>
              </ScrollSlideIn>
            );
          })}

          {/* Card 3: Beyond ACAR Reporting IFA Seminar */}
          <ScrollSlideIn delayMs={getCappedStaggerMs(2)} className="h-full">
            <article
              id="speaking-leadership"
              className="exec-card p-2.5 sm:p-5 h-full flex flex-col justify-between gap-2.5 sm:gap-4 scroll-mt-24"
            >
              <div className="space-y-2 sm:space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-1 sm:gap-2 font-mono-data text-[10px] sm:text-xs">
                  <span className="inline-flex items-center gap-1 sm:gap-1.5 font-semibold text-[var(--accent-text)] truncate">
                    <Mic className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                    <span className="truncate">IFA · {seminar.date}</span>
                  </span>
                  <span className="hidden sm:inline text-[var(--muted)]">02:00–05:00 PM</span>
                </div>

                <h3 className="text-xs sm:text-base font-semibold leading-snug text-[var(--text)] line-clamp-2 sm:line-clamp-none">
                  {seminar.title}
                </h3>

                <button
                  type="button"
                  onClick={() =>
                    setZoomPreview({
                      src: seminar.posterSrc,
                      alt: seminar.posterAlt,
                      title: seminar.title,
                      caption: `${seminar.schedule} · ${seminar.role} — ${seminar.demoTitle}`,
                      postUrl: seminar.externalUrl,
                      postLabel: seminar.externalLabel,
                    })
                  }
                  aria-label="Zoom official IFA Beyond ACAR Reporting seminar poster"
                  className="group relative block w-full aspect-[16/10] overflow-hidden rounded-[8px] border border-[var(--border)] bg-[#021242] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <SafeImage
                    src={seminar.posterSrc}
                    alt={seminar.posterAlt}
                    className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    fallbackLabel="IFA Seminar Poster"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-[6px] sm:rounded-[7px] border border-white/20 bg-slate-950/75 text-white transition-colors group-hover:bg-slate-900"
                  >
                    <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.7} />
                  </span>
                </button>

                <div className="hidden sm:block space-y-1 text-sm text-[var(--muted)] leading-relaxed">
                  <div className="inline-flex items-center gap-1.5 font-mono-data text-xs font-medium text-[var(--text)]">
                    <CalendarClock className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" strokeWidth={1.7} aria-hidden="true" />
                    <span>{seminar.schedule}</span>
                  </div>
                  <p>
                    <strong className="font-semibold text-[var(--text)]">{seminar.demoTitle}.</strong>{' '}
                    {seminar.coSpeakers}.
                  </p>
                </div>
              </div>

              <div className="pt-2.5 sm:pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                <span className="hidden sm:inline font-mono-data text-xs text-[var(--muted)]">
                  Click poster to inspect
                </span>
                <a
                  href={seminar.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open LinkedIn announcement for ${seminar.title}`}
                  className="inline-flex min-h-[34px] sm:min-h-[44px] min-w-[44px] items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-[7px] sm:rounded-[8px] bg-[var(--cta-bg)] text-[var(--cta-text)] hover:bg-[var(--cta-hover)] text-[11px] sm:text-xs font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer"
                >
                  <FaLinkedin className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden">Seminar Post</span>
                  <span className="hidden sm:inline">{seminar.externalLabel}</span>
                  <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                </a>
              </div>
            </article>
          </ScrollSlideIn>

          {/* Card 4: Official IFA Lecturer Profile (Single Home — Not Duplicated Elsewhere) */}
          <ScrollSlideIn delayMs={getCappedStaggerMs(3)} className="h-full">
            <article className="exec-card p-2.5 sm:p-5 h-full flex flex-col justify-between gap-2.5 sm:gap-4">
              <div className="space-y-2 sm:space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-1 sm:gap-2 font-mono-data text-[10px] sm:text-xs">
                  <span className="inline-flex items-center gap-1 sm:gap-1.5 font-semibold text-[var(--accent-text)] truncate">
                    <GraduationCap className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                    <span className="sm:hidden truncate">IFA Lecturer</span>
                    <span className="hidden sm:inline">Official IFA Lecturer Profile</span>
                  </span>
                  <span className="text-[var(--muted)] tabular-nums shrink-0">7+ Yrs</span>
                </div>

                <h3 className="text-xs sm:text-base font-semibold leading-snug text-[var(--text)] line-clamp-2 sm:line-clamp-none">
                  Power BI, Advanced Excel &amp; Data Analytics — IFA &amp; Corporate Masterclasses
                </h3>

                <button
                  type="button"
                  onClick={() =>
                    setZoomPreview({
                      src: 'images/ifa-lecturer-profile.png',
                      alt: 'Official Institute of Finance and Accounting (IFA) Lecturer Profile poster for Mr. Lysorng Suon highlighting 7+ years experience in Power BI, Excel & Analytics',
                      title: 'Official IFA Lecturer Profile — Mr. Lysorng Suon',
                      caption:
                        '7+ Years Experience · Power BI, Advanced Excel & Data Analytics · EuroCham & THMDehus Corporate Masterclasses',
                      postUrl: IFA_LECTURER_PROFILE_URL,
                      postLabel: 'Official IFA Post',
                    })
                  }
                  aria-label="Zoom Official IFA Lecturer Profile poster"
                  className="group relative block w-full aspect-[16/10] overflow-hidden rounded-[8px] border border-[var(--border)] bg-[#031B3E] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <SafeImage
                    src="images/ifa-lecturer-profile.png"
                    alt="Official Institute of Finance and Accounting (IFA) Lecturer Profile poster featuring Mr. Lysorng Suon — 7+ years experience in Power BI, Excel & Analytics"
                    className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    fallbackLabel="Official IFA Lecturer Profile"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-[6px] sm:rounded-[7px] border border-white/20 bg-slate-950/75 text-white transition-colors group-hover:bg-slate-900"
                  >
                    <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.7} />
                  </span>
                </button>

                <p className="hidden sm:block text-sm text-[var(--muted)] leading-relaxed">
                  Lead Lecturer at the Institute of Finance and Accounting (IFA) and corporate BI
                  trainer for <strong className="font-semibold text-[var(--text)]">EuroCham Cambodia</strong>,{' '}
                  <strong className="font-semibold text-[var(--text)]">THMDehus</strong>, and{' '}
                  <strong className="font-semibold text-[var(--text)]">RMA Laos</strong>—delivering
                  hands-on financial dashboarding, DAX, and data governance workshops.
                </p>
              </div>

              <div className="pt-2.5 sm:pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                <span className="hidden sm:inline font-mono-data text-xs text-[var(--muted)]">
                  EuroCham · THMDehus · IFA
                </span>
                <a
                  href={IFA_LECTURER_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Verify Official IFA Lecturer Profile post on LinkedIn"
                  className="inline-flex min-h-[34px] sm:min-h-[44px] min-w-[44px] items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-[7px] sm:rounded-[8px] border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[11px] sm:text-xs font-semibold text-[var(--accent-text)] hover:bg-[var(--raised)] transition-colors duration-200 whitespace-nowrap cursor-pointer"
                >
                  <FaLinkedin className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden">IFA Post</span>
                  <span className="hidden sm:inline">Official IFA Post</span>
                  <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                </a>
              </div>
            </article>
          </ScrollSlideIn>
        </div>
      </div>

      {/* Accessible Zoom Lightbox for Award Photo & Posters */}
      <AnimatePresence>
        {zoomPreview && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={zoomPreview.title}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 bg-black/80"
              onClick={() => setZoomPreview(null)}
              aria-hidden="true"
            />

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2, ease: EASE_PRODUCT }}
              className="relative z-10 w-full max-w-4xl rounded-[10px] border border-[var(--border-strong)] bg-[var(--panel)] overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[var(--border)]">
                <h3 className="text-sm sm:text-base font-semibold text-[var(--text)] truncate">
                  {zoomPreview.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setZoomPreview(null)}
                  aria-label="Close image preview"
                  className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] transition-colors duration-200 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" strokeWidth={1.6} />
                </button>
              </div>

              <div className="max-h-[70vh] w-full bg-slate-950/95 flex items-center justify-center p-2">
                <SafeImage
                  src={zoomPreview.src}
                  alt={zoomPreview.alt}
                  className="max-h-[66vh] w-auto max-w-full object-contain"
                />
              </div>

              <div className="px-5 py-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
                <span>{zoomPreview.caption}</span>
                {zoomPreview.postUrl && (
                  <a
                    href={zoomPreview.postUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-2 rounded-[8px] border border-[var(--accent-border)] bg-[var(--accent-soft)] font-mono-data text-xs font-semibold text-[var(--accent-text)] hover:bg-[var(--raised)] transition-colors cursor-pointer"
                  >
                    {zoomPreview.postUrl.includes('doi.org') ? (
                      <BookOpen className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                    ) : (
                      <FaLinkedin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{zoomPreview.postLabel ?? 'Verify Official Post'}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
