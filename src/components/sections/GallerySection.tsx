import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ExternalLink, Maximize2, X } from 'lucide-react';
import { FaFacebook, FaLinkedin } from 'react-icons/fa6';
import {
  GALLERY,
  GALLERY_SECTION,
  OFFICIAL_SOCIAL_VERIFICATION,
} from '../../data/content';
import {
  BentoTiltCard,
  EASE_PRODUCT,
  Reveal,
  SectionHeading,
} from '../ui/Primitives';
import { SafeImage } from '../ui/SafeImage';
import { HairlineDivider } from '../ui/ScrollReveal';
import { getCappedStaggerMs, ScrollSlideIn } from '../ui/ScrollSlideIn';

export function GallerySection() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const activeItem =
    lightboxIndex !== null && lightboxIndex >= 0 && lightboxIndex < GALLERY.length
      ? GALLERY[lightboxIndex]
      : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      dialogRef.current?.querySelector<HTMLElement>('button')?.focus();
    }, 30);

    const len = GALLERY.length;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setLightboxIndex((prev) => (prev === null || len === 0 ? null : (prev + 1) % len));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setLightboxIndex((prev) => (prev === null || len === 0 ? null : (prev - 1 + len) % len));
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [lightboxIndex]);

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="relative py-10 sm:py-16 scroll-mt-24"
    >
      <HairlineDivider className="absolute top-0 left-0 right-0" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            id="gallery-heading"
            eyebrow="06 · Field & BI Gallery"
            title={GALLERY_SECTION.title}
            subtitle={GALLERY_SECTION.intro}
          />
        </Reveal>

        {/* Clean 2-Column Responsive Grid (2x2 on both Mobile and Desktop) */}
        <div
          data-testid="gallery-grid"
          className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 overflow-x-clip"
        >
          {GALLERY.map((item, idx) => (
            <ScrollSlideIn
              key={item.id}
              delayMs={getCappedStaggerMs(idx)}
              className="h-full"
            >
              <BentoTiltCard
                as="article"
                maxTiltDeg={1.8}
                className="overflow-hidden group h-full flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open ${item.title} in full-screen lightbox`}
                  className={`relative aspect-[16/10] w-full ${
                    item.backdropClass ?? 'bg-[var(--raised)]'
                  } border-b border-[var(--border)] overflow-hidden text-left cursor-pointer block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)]`}
                >
                  <SafeImage
                    src={item.src}
                    fallbackSrc={item.fallbackSrc}
                    alt={item.alt}
                    loading="lazy"
                    fallbackLabel={item.title}
                    className={`w-full h-full ${
                      item.fit === 'contain'
                        ? 'object-contain p-1.5 sm:p-2'
                        : `object-cover ${item.objectPosition ?? 'object-top'}`
                    } transition-transform duration-300 group-hover:scale-[1.02]`}
                  />

                  <span
                    aria-hidden="true"
                    className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 w-7 h-7 sm:w-9 sm:h-9 rounded-[6px] sm:rounded-[7px] border border-white/20 bg-slate-950/75 text-white flex items-center justify-center transition-opacity duration-200 group-hover:bg-slate-950"
                  >
                    <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.6} />
                  </span>
                </button>

                <div className="px-2.5 py-2.5 sm:px-4 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 flex-1">
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`View caption and details for ${item.title}`}
                    className="min-w-0 min-h-[38px] sm:min-h-[44px] flex flex-col justify-center text-left cursor-pointer"
                  >
                    <div className="font-mono-data text-[10px] sm:text-[11px] text-[var(--muted)] truncate">
                      {item.location}
                    </div>
                    <h3 className="mt-0.5 text-xs sm:text-sm font-semibold leading-snug text-[var(--text)] group-hover:text-[var(--accent-text)] transition-colors duration-200 line-clamp-2 sm:line-clamp-none">
                      {item.title}
                    </h3>
                  </button>

                  {item.postUrl && (
                    <a
                      href={item.postUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Verify official post for ${item.title}`}
                      className="self-start sm:self-auto shrink-0 min-h-[34px] sm:min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-[7px] border border-[var(--border)] bg-[var(--raised)] px-2.5 py-1.5 sm:px-3 sm:py-2 font-mono-data text-[11px] sm:text-xs font-medium text-[var(--text)] hover:text-[var(--accent-text)] hover:border-[var(--accent-border)] transition-colors duration-200 cursor-pointer"
                    >
                      <FaLinkedin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#0A66C2] dark:text-[#38BDF8] shrink-0" aria-hidden="true" />
                      <span>Post</span>
                      <ExternalLink className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </BentoTiltCard>
            </ScrollSlideIn>
          ))}
        </div>

        {/* Minimal Single-Line "Additional Official Posts" Bar */}
        <ScrollSlideIn delayMs={120}>
          <div
            data-testid="additional-official-posts"
            className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[var(--border)] bg-[var(--panel)] px-4 sm:px-5 py-2.5"
          >
            <span className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
              Additional Official Posts
            </span>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {OFFICIAL_SOCIAL_VERIFICATION.map((item) => {
                const isLinkedin = item.platform === 'linkedin';
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${item.label} (opens in new tab)`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[7px] border border-[var(--border)] bg-[var(--raised)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:border-[var(--accent-border)] hover:text-[var(--accent-text)] transition-colors duration-200 cursor-pointer"
                  >
                    {isLinkedin ? (
                      <FaLinkedin className="w-3.5 h-3.5 text-[#0A66C2] dark:text-[#38BDF8] shrink-0" aria-hidden="true" />
                    ) : (
                      <FaFacebook className="w-3.5 h-3.5 text-[#1877F2] dark:text-[#60A5FA] shrink-0" aria-hidden="true" />
                    )}
                    <span>{item.label}</span>
                    <ExternalLink className="w-3 h-3 text-[var(--muted)] shrink-0" strokeWidth={1.7} aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>
        </ScrollSlideIn>
      </div>

      {/* Shared Keyboard-Accessible Lightbox (Esc, ArrowLeft, ArrowRight) */}
      <AnimatePresence>
        {activeItem && lightboxIndex !== null && (
          <div
            data-testid="gallery-lightbox"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeItem.title} lightbox`}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 bg-black/85"
              onClick={() => setLightboxIndex(null)}
              aria-hidden="true"
            />

            <motion.div
              ref={dialogRef}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2, ease: EASE_PRODUCT }}
              className="relative z-10 w-full max-w-4xl rounded-[10px] border border-[var(--border-strong)] bg-[var(--panel)] overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[var(--border)]">
                <div className="min-w-0">
                  <div className="font-mono-data text-[11px] tabular-nums text-[var(--muted)]">
                    {lightboxIndex + 1} / {GALLERY.length} · {activeItem.location}
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-[var(--text)] truncate">
                    {activeItem.title}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex - 1 + GALLERY.length) % GALLERY.length)
                    }
                    aria-label="Previous photo"
                    className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] transition-colors duration-200 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((lightboxIndex + 1) % GALLERY.length)}
                    aria-label="Next photo"
                    className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] transition-colors duration-200 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(null)}
                    aria-label="Close lightbox"
                    className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] transition-colors duration-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" strokeWidth={1.6} />
                  </button>
                </div>
              </div>

              <div className="aspect-[16/10] max-h-[68vh] w-full bg-slate-950/95 flex items-center justify-center p-2">
                <SafeImage
                  src={activeItem.src}
                  fallbackSrc={activeItem.fallbackSrc}
                  alt={activeItem.alt}
                  loading="eager"
                  fallbackLabel={activeItem.title}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="px-5 py-3.5 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[var(--muted)]">
                <p className="leading-relaxed text-[var(--text)]/90">{activeItem.caption}</p>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {activeItem.postUrl && (
                    <a
                      href={activeItem.postUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-[var(--cta-bg)] text-[var(--cta-text)] hover:bg-[var(--cta-hover)] font-mono-data text-xs font-semibold transition-colors duration-200 cursor-pointer whitespace-nowrap"
                    >
                      <FaLinkedin className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{activeItem.postLabel ?? 'Verify Official Post'}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  )}
                  <span className="font-mono-data text-[10.5px] text-[var(--muted)] whitespace-nowrap">
                    ← / → navigate · Esc close
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
