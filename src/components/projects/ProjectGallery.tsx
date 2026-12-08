import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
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
  title = 'Project Architecture & Visual Previews',
  subtitle = 'Structured KPI architecture summaries and dashboard previews. Select any card to inspect full deliverables.',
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
            {items.length} {items.length === 1 ? 'portfolio module' : 'portfolio modules'}
          </span>
        </div>
      </div>

      {/* Responsive Executive Preview Grid */}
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
                    {item.subtitle}
                  </span>
                  <span
                    className={`font-mono-data text-[10px] shrink-0 ${
                      isLive ? 'text-[var(--data-green)] font-medium' : 'text-[var(--muted)]'
                    }`}
                  >
                    {isLive ? 'Live Capture' : 'Dashboard Preview Coming Soon'}
                  </span>
                </div>

                {/* Clickable Visual Frame */}
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Inspect ${item.title} overview`}
                  className="w-full flex-1 flex flex-col text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)]"
                >
                  <div className="relative w-full bg-[var(--raised)] border-b border-[var(--border)] overflow-hidden">
                    {isLive ? (
                      <div className="aspect-[16/10] w-full overflow-hidden">
                        <img
                          src={item.src}
                          alt={item.alt}
                          loading="lazy"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                          }
                          className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      </div>
                    ) : (
                      <div className="p-4 sm:p-5 flex flex-col justify-between gap-3.5 min-h-[220px] bg-gradient-to-br from-[var(--panel)] via-[var(--raised)] to-[var(--panel)]">
                        {/* KPI Summary Row */}
                        <div className="grid grid-cols-3 gap-2 pr-8">
                          {item.kpis.map((kpi) => (
                            <div
                              key={kpi.label}
                              className="rounded-[6px] border border-[var(--border)] bg-[var(--panel)] px-2.5 py-2"
                            >
                              <div className="font-mono-data text-xs font-semibold text-[var(--text)] truncate">
                                {kpi.value}
                              </div>
                              <div className="mt-0.5 text-[10px] text-[var(--muted)] truncate">
                                {kpi.label}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Architecture Highlights Preview */}
                        <div className="space-y-1.5">
                          {item.highlights.slice(0, 2).map((hl) => (
                            <div
                              key={hl.label}
                              className="rounded-[6px] border border-[var(--border)] bg-[var(--panel)]/85 px-3 py-2"
                            >
                              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text)]">
                                <Layers
                                  className="w-3 h-3 text-[var(--accent-text)] shrink-0"
                                  strokeWidth={1.6}
                                  aria-hidden="true"
                                />
                                <span className="truncate">{hl.label}</span>
                              </div>
                              <p className="mt-0.5 text-[11px] text-[var(--muted)] line-clamp-2 leading-relaxed">
                                {hl.text}
                              </p>
                            </div>
                          ))}
                        </div>

                        {/* Stack Summary Footer */}
                        <div className="pt-2 border-t border-[var(--border)] font-mono-data text-[10px] text-[var(--muted)] truncate">
                          {item.tags.join(' · ')}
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
              className="relative z-10 w-full max-w-4xl rounded-[10px] border border-[var(--border-strong)] bg-[var(--panel)] overflow-hidden shadow-2xl"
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
                      aria-label="Open full-resolution capture in new tab"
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
                        aria-label="Previous project preview"
                        className="w-9 h-9 rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxIndex(cycleLightboxIndex(lightboxIndex, 1, items.length))
                        }
                        aria-label="Next project preview"
                        className="w-9 h-9 rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(null)}
                    aria-label="Close project preview"
                    className="w-9 h-9 rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer"
                  >
                    <X className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              {/* Lightbox Stage */}
              <div className="w-full bg-[var(--raised)] flex items-center justify-center max-h-[72vh] overflow-y-auto p-5 sm:p-6">
                {hasLiveImage(activeItem) ? (
                  <img
                    src={activeItem.src}
                    alt={activeItem.alt}
                    className="max-h-[66vh] w-auto max-w-full object-contain rounded-[6px] border border-[var(--border)]"
                  />
                ) : (
                  <div className="w-full max-w-2xl rounded-[8px] border border-[var(--border-strong)] bg-[var(--panel)] p-6 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
                      <span className="font-mono-data text-[11px] font-medium text-[var(--accent-text)]">
                        {activeItem.subtitle}
                      </span>
                      <span className="font-mono-data text-[11px] text-[var(--muted)]">
                        Dashboard Preview Coming Soon
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                      {activeItem.summary}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {activeItem.kpis.map((kpi) => (
                        <div
                          key={kpi.label}
                          className="rounded-[6px] border border-[var(--border)] bg-[var(--raised)] p-3"
                        >
                          <div className="font-mono-data text-sm font-semibold text-[var(--text)]">
                            {kpi.value}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[var(--muted)]">{kpi.label}</div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2">
                      {activeItem.highlights.map((hl) => (
                        <div
                          key={hl.label}
                          className="rounded-[6px] border border-[var(--border)] bg-[var(--raised)]/75 p-3"
                        >
                          <div className="text-xs font-semibold text-[var(--text)]">{hl.label}</div>
                          <p className="mt-0.5 text-xs text-[var(--muted)] leading-relaxed">
                            {hl.text}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-[var(--border)] font-mono-data text-[11px] text-[var(--muted)]">
                      Stack: {activeItem.tags.join(' · ')}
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
