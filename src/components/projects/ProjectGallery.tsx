import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ImagePlus,
  Maximize2,
  X,
} from 'lucide-react';
import type { ProjectCategory, ProjectScreenshotItem } from '../../data/content';
import { cycleLightboxIndex, isPlaceholderUrl } from '../../utils/portfolioLogic';
import { BentoTiltCard, EASE_PRODUCT, Reveal } from '../ui/Primitives';

export interface ProjectGalleryProps {
  items: ProjectScreenshotItem[];
  title?: string;
  subtitle?: string;
  activeCategory?: ProjectCategory;
}

export function ProjectGallery({
  items,
  title = 'Project Screenshots & Visuals',
  subtitle = 'Dashboard previews, workbook layouts, and enterprise Power Apps captures. Click any frame to inspect full-size.',
  activeCategory = 'All',
}: ProjectGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Close lightbox safely if active items change (e.g., category filter switched)
  useEffect(() => {
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      return prev >= items.length ? null : prev;
    });
  }, [items.length, activeCategory]);

  const activeItem = lightboxIndex !== null ? items[lightboxIndex] ?? null : null;

  const hasLiveImage = (item: ProjectScreenshotItem) =>
    !isPlaceholderUrl(item.src) && !failedImages[item.id];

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
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        e.preventDefault();
        setLightboxIndex((prev) =>
          prev === null ? null : cycleLightboxIndex(prev, 1, items.length)
        );
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        e.preventDefault();
        setLightboxIndex((prev) =>
          prev === null ? null : cycleLightboxIndex(prev, -1, items.length)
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
  }, [lightboxIndex, items.length]);

  if (items.length === 0) return null;

  const liveCount = items.filter((item) => hasLiveImage(item)).length;
  const gridColsClass = items.length === 1 ? 'grid-cols-1 max-w-2xl' : 'grid-cols-1 md:grid-cols-2';

  return (
    <div className="pt-4" aria-labelledby="project-screenshots-heading">
      {/* Header Row */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between pb-4 border-b border-[var(--border)]">
        <div>
          <h3
            id="project-screenshots-heading"
            className="text-base sm:text-lg font-semibold tracking-[-0.02em] text-[var(--text)]"
          >
            {title}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-[var(--muted)] max-w-[68ch]">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono-data text-[11px] text-[var(--muted)] shrink-0">
          <span>
            {items.length} {items.length === 1 ? 'slot' : 'slots'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {liveCount}/{items.length} loaded
          </span>
        </div>
      </div>

      {/* Responsive Screenshot Grid */}
      <div className={`mt-5 grid ${gridColsClass} gap-5`}>
        {items.map((item, idx) => {
          const isLive = hasLiveImage(item);
          return (
            <Reveal key={item.id} delay={0.04 * idx} className="h-full">
              <BentoTiltCard
                as="article"
                maxTiltDeg={2.2}
                className="overflow-hidden group h-full flex flex-col"
              >
                {/* Frame Meta Strip */}
                <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-[var(--border)] bg-[var(--raised)]/60">
                  <span className="font-mono-data text-[10px] text-[var(--muted)] truncate">
                    {item.expectedFilename.replace('/public', '')}
                  </span>
                  <span
                    className={`font-mono-data text-[10px] px-1.5 py-0.5 rounded border shrink-0 ${
                      isLive
                        ? 'border-[var(--data-green)]/40 text-[var(--data-green)] bg-[var(--data-green)]/10'
                        : 'border-[var(--border-strong)] text-[var(--muted)] bg-[var(--panel)]'
                    }`}
                  >
                    {isLive ? 'Live' : 'Add screenshot'}
                  </span>
                </div>

                {/* Clickable Visual Frame */}
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`View ${item.title} screenshot full-size`}
                  className="w-full flex-1 flex flex-col text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)]"
                >
                  <div className="relative aspect-[16/10] w-full bg-[var(--raised)] border-b border-[var(--border)] overflow-hidden">
                    {isLive ? (
                      <img
                        src={item.src}
                        alt={item.alt}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full p-4 flex items-center justify-center">
                        <div className="w-full h-full rounded-[6px] border border-dashed border-[var(--border-strong)] bg-[var(--panel)]/65 flex flex-col items-center justify-center p-5 text-center transition-colors group-hover:border-[var(--accent)]/60">
                          <div className="w-10 h-10 rounded-[8px] border border-[var(--border-strong)] bg-[var(--raised)] flex items-center justify-center text-[var(--muted)] group-hover:text-[var(--accent-text)] transition-colors">
                            <ImagePlus className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
                          </div>
                          <span className="mt-3 text-xs font-semibold text-[var(--text)]">
                            Add screenshot
                          </span>
                          <span className="mt-1 font-mono-data text-[11px] text-[var(--muted)] break-all">
                            {item.expectedFilename}
                          </span>
                          <span className="mt-2 font-mono-data text-[10px] text-[var(--muted)]">
                            PROJECT_SCREENSHOTS[&apos;{item.projectId}&apos;]
                          </span>
                        </div>
                      </div>
                    )}

                    <span
                      aria-hidden="true"
                      className="absolute top-3 right-3 w-8 h-8 rounded-[6px] border border-[var(--border)] bg-[var(--panel)]/90 text-[var(--muted)] group-hover:text-[var(--text)] flex items-center justify-center transition-colors"
                    >
                      <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </span>
                  </div>

                  {/* Card Caption */}
                  <div className="px-4 py-3.5 flex-1 flex flex-col justify-between gap-1.5">
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono-data text-[10px] text-[var(--muted)]">
                        <span className="truncate">{item.category}</span>
                        <span className="shrink-0">{item.period}</span>
                      </div>
                      <h4 className="mt-1 text-sm font-semibold leading-snug text-[var(--text)]">
                        {item.title}
                      </h4>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--muted)]">
                      {item.caption}
                    </p>
                  </div>
                </button>
              </BentoTiltCard>
            </Reveal>
          );
        })}
      </div>

      {/* Full-Size Lightbox Modal */}
      <AnimatePresence>
        {activeItem && lightboxIndex !== null && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeItem.title} full-size preview`}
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
              className="relative z-10 w-full max-w-5xl rounded-[10px] border border-[var(--border-strong)] bg-[var(--panel)] overflow-hidden shadow-2xl"
            >
              {/* Lightbox Header */}
              <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[var(--border)]">
                <div className="min-w-0">
                  <div className="font-mono-data text-[11px] text-[var(--muted)]">
                    {lightboxIndex + 1} / {items.length} · {activeItem.category} · {activeItem.period}
                  </div>
                  <h4 className="text-sm sm:text-base font-semibold text-[var(--text)] truncate">
                    {activeItem.title}
                  </h4>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {hasLiveImage(activeItem) && (
                    <a
                      href={activeItem.src}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open full-resolution screenshot in new tab"
                      className="w-9 h-9 rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)]"
                    >
                      <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
                    </a>
                  )}
                  {items.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxIndex(cycleLightboxIndex(lightboxIndex, -1, items.length))
                        }
                        aria-label="Previous project screenshot"
                        className="w-9 h-9 rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxIndex(cycleLightboxIndex(lightboxIndex, 1, items.length))
                        }
                        aria-label="Next project screenshot"
                        className="w-9 h-9 rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(null)}
                    aria-label="Close project screenshot lightbox"
                    className="w-9 h-9 rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer"
                  >
                    <X className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              {/* Lightbox Stage */}
              <div className="w-full bg-[var(--raised)] flex items-center justify-center min-h-[320px] sm:min-h-[420px] max-h-[72vh] overflow-hidden p-4">
                {hasLiveImage(activeItem) ? (
                  <img
                    src={activeItem.src}
                    alt={activeItem.alt}
                    className="max-h-[68vh] w-auto max-w-full object-contain rounded-[6px] border border-[var(--border)]"
                  />
                ) : (
                  <div className="w-full max-w-xl rounded-[8px] border border-dashed border-[var(--border-strong)] bg-[var(--panel)] p-8 text-center">
                    <div className="mx-auto w-12 h-12 rounded-[8px] border border-[var(--border-strong)] bg-[var(--raised)] flex items-center justify-center text-[var(--accent-text)]">
                      <ImagePlus className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
                    </div>
                    <p className="mt-4 text-sm font-semibold text-[var(--text)]">
                      Add screenshot to enable full-size preview
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                      Drop your Power BI, Excel, or Power Apps capture into the public images folder
                      and register its path in <code className="font-mono-data text-[var(--text)]">src/data/content.ts</code>.
                    </p>
                    <div className="mt-4 rounded-[6px] border border-[var(--border)] bg-[var(--raised)] px-3.5 py-2.5 text-left font-mono-data text-[11px] space-y-1">
                      <div className="text-[var(--muted)]">
                        File path:{' '}
                        <span className="text-[var(--text)]">{activeItem.expectedFilename}</span>
                      </div>
                      <div className="text-[var(--muted)]">
                        Config key:{' '}
                        <span className="text-[var(--accent-text)]">
                          PROJECT_SCREENSHOTS[&apos;{activeItem.projectId}&apos;]
                        </span>
                      </div>
                      <div className="text-[var(--muted)]">
                        Recommended ratio: <span className="text-[var(--text)]">16:10 (e.g. 1600×1000)</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Lightbox Footer */}
              <div className="px-5 py-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
                <span>{activeItem.caption}</span>
                <span className="font-mono-data text-[10px]">
                  {items.length > 1
                    ? 'Keyboard: ← / → navigate · Esc close'
                    : 'Keyboard: Esc close'}
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
