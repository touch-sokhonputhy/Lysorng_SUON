import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ExternalLink, ImagePlus, Maximize2, X } from 'lucide-react';
import { GALLERY, GALLERY_SECTION } from '../../data/content';
import {
  BentoTiltCard,
  EASE_PRODUCT,
  Reveal,
  SectionHeading,
} from '../ui/Primitives';
import { HairlineDivider } from '../ui/ScrollReveal';
import { getCappedStaggerMs, ScrollSlideIn } from '../ui/ScrollSlideIn';

export function GallerySection() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const activeItem = lightboxIndex !== null ? GALLERY[lightboxIndex] : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      dialogRef.current?.querySelector<HTMLElement>('button')?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % GALLERY.length));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + GALLERY.length) % GALLERY.length
        );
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
            eyebrow="07 · Milestones"
            title={GALLERY_SECTION.title}
            subtitle="Keynotes, enterprise launches, and international milestones."
          />
        </Reveal>

        {/* Balanced 3-Column Photo Grid with Bento Tilt + 70ms Stagger (Capped at 280ms) */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5 overflow-x-clip">
          {GALLERY.map((item, idx) => (
            <ScrollSlideIn
              key={item.id}
              delayMs={getCappedStaggerMs(idx)}
              className="h-full"
            >
              <BentoTiltCard
                as="article"
                maxTiltDeg={2.5}
                className="overflow-hidden group h-full flex flex-col"
              >
                {/* Image Slot with focal-point cropping or full-poster contain framing */}
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open ${item.title} in lightbox`}
                  className={`relative aspect-[4/3] w-full ${
                    item.backdropClass ?? 'bg-[var(--raised)]'
                  } border-b border-[var(--border)] overflow-hidden text-left cursor-pointer block`}
                >
                  {item.src ? (
                    <img
                      src={item.src}
                      alt={item.alt}
                      loading="lazy"
                      className={`w-full h-full ${
                        item.fit === 'contain'
                          ? 'object-contain'
                          : `object-cover ${item.objectPosition ?? 'object-top'}`
                      } transition-opacity duration-200 group-hover:opacity-95`}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                      <div className="w-11 h-11 rounded-[8px] border border-[var(--border-strong)] bg-[var(--panel)] flex items-center justify-center text-[var(--muted)]">
                        <ImagePlus className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
                      </div>
                      <span className="mt-3 text-xs font-medium text-[var(--text)]">
                        Add photo
                      </span>
                      <span className="mt-1 font-mono-data text-[11px] text-[var(--muted)]">
                        {item.expectedFilename}
                      </span>
                    </div>
                  )}

                  <span
                    aria-hidden="true"
                    className="absolute top-3 right-3 w-11 h-11 rounded-[8px] border border-[var(--border)] bg-[var(--panel)]/90 text-[var(--muted)] group-hover:text-[var(--text)] group-hover:border-[var(--border-strong)] flex items-center justify-center transition-colors duration-200"
                  >
                    <Maximize2 className="w-4 h-4" strokeWidth={1.6} />
                  </span>
                </button>

                {/* Minimal Caption Bar Below (Full caption shown in Lightbox) */}
                <div className="px-4 py-3 flex items-center justify-between gap-2 flex-1">
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`View caption and details for ${item.title}`}
                    className="min-w-0 min-h-[44px] flex flex-col justify-center text-left cursor-pointer"
                  >
                    <div className="font-mono-data text-[11px] text-[var(--muted)] truncate">
                      {item.location}
                    </div>
                    <h3 className="mt-0.5 text-sm font-semibold leading-snug text-[var(--text)] group-hover:text-[var(--accent-text)] transition-colors duration-200">
                      {item.title}
                    </h3>
                  </button>
                  {item.postUrl && (
                    <a
                      href={item.postUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View LinkedIn post for ${item.title}`}
                      className="shrink-0 min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--raised)] px-3 py-2 font-mono-data text-xs text-[var(--muted)] hover:text-[var(--accent-text)] hover:border-[var(--accent)]/40 transition-colors duration-200 cursor-pointer"
                    >
                      Post
                      <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </BentoTiltCard>
            </ScrollSlideIn>
          ))}
        </div>
      </div>

      {/* Keyboard-Accessible Lightbox */}
      <AnimatePresence>
        {activeItem && lightboxIndex !== null && (
          <div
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
              className="fixed inset-0 bg-black/80"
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
              {/* Lightbox Header */}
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

              {/* Lightbox Body */}
              <div className="aspect-[16/10] w-full bg-[var(--raised)] flex items-center justify-center">
                {activeItem.src ? (
                  <img
                    src={activeItem.src}
                    alt={activeItem.alt}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-8 text-center">
                    <div className="w-12 h-12 rounded-[8px] border border-[var(--border-strong)] bg-[var(--panel)] flex items-center justify-center text-[var(--muted)]">
                      <ImagePlus className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-sm font-medium text-[var(--text)]">
                      Add photo to display full-resolution preview
                    </p>
                    <p className="mt-1 font-mono-data text-xs text-[var(--muted)]">
                      Save image at {activeItem.expectedFilename} and set GALLERY[{lightboxIndex}].src in src/data/content.ts
                    </p>
                  </div>
                )}
              </div>

              {/* Lightbox Footer */}
              <div className="px-5 py-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
                <span>{activeItem.caption}</span>
                <div className="flex items-center gap-3">
                  {activeItem.postUrl && (
                    <a
                      href={activeItem.postUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono-data text-[11px] font-medium text-[var(--accent)] hover:underline"
                    >
                      LinkedIn Post
                      <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  )}
                  <span className="font-mono-data text-[10px]">
                    Keyboard: ← / → navigate · Esc close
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
