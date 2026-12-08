import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ImagePlus, Maximize2, X } from 'lucide-react';
import { GALLERY, GALLERY_SECTION } from '../../data/content';
import {
  BentoTiltCard,
  EASE_PRODUCT,
  Reveal,
  SectionHeading,
  StaggerGroup,
  StaggerItem,
} from '../ui/Primitives';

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
      className="py-16 sm:py-20 border-t border-[var(--border)]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            id="gallery-heading"
            title={GALLERY_SECTION.title}
            subtitle={GALLERY_SECTION.intro}
          />
        </Reveal>

        {/* Balanced 3-Column Photo Grid with Bento Tilt + Spotlight + Stagger */}
        <StaggerGroup
          staggerDelay={0.075}
          className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          {GALLERY.map((item, idx) => (
            <StaggerItem key={item.id} className="h-full">
              <BentoTiltCard
                as="article"
                maxTiltDeg={2.5}
                className="overflow-hidden group h-full flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open ${item.title} in lightbox`}
                  className="w-full h-full text-left flex flex-col cursor-pointer"
                >
                  {/* Image Slot with focal-point cropping so faces are never clipped */}
                  <div className="relative aspect-[4/3] w-full bg-[var(--raised)] border-b border-[var(--border)] overflow-hidden">
                    {item.src ? (
                      <img
                        src={item.src}
                        alt={item.alt}
                        loading="lazy"
                        className={`w-full h-full object-cover ${
                          item.objectPosition ?? 'object-top'
                        } transition-transform duration-500 ease-out group-hover:scale-[1.035]`}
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
                      className="absolute top-3 right-3 w-8 h-8 rounded-[6px] border border-[var(--border)] bg-[var(--panel)]/90 text-[var(--muted)] group-hover:text-[var(--text)] group-hover:scale-105 flex items-center justify-center transition-all duration-200"
                    >
                      <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </span>
                  </div>

                  {/* Crisp Caption Bar Below */}
                  <div className="px-4 py-3.5 flex-1 flex flex-col justify-between gap-1.5">
                    <div>
                      <div className="font-mono-data text-[10px] text-[var(--muted)]">
                        {item.location}
                      </div>
                      <h3 className="mt-1 text-sm font-semibold leading-snug text-[var(--text)]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--muted)]">
                      {item.caption}
                    </p>
                  </div>
                </button>
              </BentoTiltCard>
            </StaggerItem>
          ))}
        </StaggerGroup>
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
                  <div className="font-mono-data text-[11px] text-[var(--muted)]">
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
                    className="w-9 h-9 rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((lightboxIndex + 1) % GALLERY.length)}
                    aria-label="Next photo"
                    className="w-9 h-9 rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(null)}
                    aria-label="Close lightbox"
                    className="w-9 h-9 rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer"
                  >
                    <X className="w-4 h-4" strokeWidth={1.5} />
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
                <span className="font-mono-data text-[10px]">
                  Keyboard: ← / → navigate · Esc close
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
