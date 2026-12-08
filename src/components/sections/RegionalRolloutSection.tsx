import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Globe2,
  Maximize2,
  Monitor,
  Quote,
  Users,
  X,
} from 'lucide-react';
import { REGIONAL_ROLLOUT } from '../../data/content';
import { cycleLightboxIndex } from '../../utils/portfolioLogic';
import { PowerPlatformMotionStage } from '../rollout/PowerPlatformMotionStage';
import { TECH_ICONS } from '../ui/BrandIcons';
import {
  EASE_PRODUCT,
  Reveal,
  StaggerGroup,
  StaggerItem,
  TextReveal,
} from '../ui/Primitives';

const SHORT_PHOTO_LABELS: Record<string, string> = {
  'enterprise-digital-form-ui': 'Enterprise Portal V3',
  'finance-digital-form-ui': 'Finance Suite V3',
  'laos-onsite-demo-forms': 'Laos System Demo',
  'laos-onsite-transformation-case': 'Laos Executive Brief',
};

const SHORT_BLUEPRINT_LINES: Record<string, { title: string; line: string }> = {
  'Step 01': {
    title: 'Comin Khmere Foundation',
    line: 'Validated paperless finance across Cambodia operations.',
  },
  'Step 02': {
    title: 'Standardized Blueprint',
    line: 'Unified intake, approval SLA, audit log, and BI layer.',
  },
  'Step 03': {
    title: 'Comin Laos Rollout',
    line: 'On-site leadership demos and cross-border go-live.',
  },
};

function HorizontalFlowConnector() {
  return (
    <div
      aria-hidden="true"
      className="hidden lg:flex items-center justify-center w-7 shrink-0 self-center"
    >
      <svg width="28" height="18" viewBox="0 0 28 18" fill="none" className="w-7 h-4">
        <line
          x1="2"
          y1="9"
          x2="21"
          y2="9"
          stroke="var(--accent)"
          strokeWidth="1.6"
          className="animate-connector-flow"
        />
        <path
          d="M18 5L24 9L18 13"
          stroke="var(--accent)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function RegionalRolloutSection() {
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const availablePhotos = useMemo(
    () => REGIONAL_ROLLOUT.photos.filter((p) => p.src && !failedPhotos[p.id]),
    [failedPhotos]
  );

  const safeSlideIdx =
    availablePhotos.length > 0 ? Math.min(activeSlideIdx, availablePhotos.length - 1) : 0;
  const currentPhoto = availablePhotos[safeSlideIdx] ?? null;

  useEffect(() => {
    if (!lightboxOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      dialogRef.current?.querySelector<HTMLElement>('button')?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight' && availablePhotos.length > 1) {
        e.preventDefault();
        setActiveSlideIdx((prev) => cycleLightboxIndex(prev, 1, availablePhotos.length));
      } else if (e.key === 'ArrowLeft' && availablePhotos.length > 1) {
        e.preventDefault();
        setActiveSlideIdx((prev) => cycleLightboxIndex(prev, -1, availablePhotos.length));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [lightboxOpen, availablePhotos.length]);

  return (
    <section
      id="regional-rollout"
      aria-labelledby="regional-rollout-heading"
      className="py-12 sm:py-16 border-t border-[var(--border)] scroll-mt-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-5">
        {/* 1. COMPACT EXECUTIVE HEADER & 4 KPI STRIP */}
        <Reveal>
          <div className="bi-panel overflow-hidden">
            <div className="px-5 py-4 sm:px-6 border-b border-[var(--border)] bg-[var(--raised)]/65 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-[68ch]">
                <div className="inline-flex items-center gap-2 font-mono-data text-[10.5px] font-semibold tracking-wider text-[var(--accent-text)]">
                  <Globe2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>CAMBODIA 🇰🇭 → LAOS 🇱🇦 · AUG 2026</span>
                </div>
                <h2
                  id="regional-rollout-heading"
                  className="mt-1.5 text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-[var(--text)]"
                >
                  <TextReveal
                    text="Scaling Digital Finance Across Borders"
                    mode="words"
                    staggerStep={0.028}
                  />
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[var(--muted)]">
                  One proven Power Platform system—built at Comin Khmere, deployed across Comin Laos.
                </p>
              </div>

              <a
                href={REGIONAL_ROLLOUT.ctaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-[8px] bg-[var(--cta-bg)] text-[var(--cta-text)] hover:bg-[var(--cta-hover)] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                <span>LinkedIn Rollout</span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.8} aria-hidden="true" />
              </a>
            </div>

            <StaggerGroup
              staggerDelay={0.04}
              className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)] bg-[var(--panel)]"
            >
              {REGIONAL_ROLLOUT.kpis.map((kpi) => (
                <StaggerItem
                  key={kpi.id}
                  className="px-4 py-3 hover:bg-[var(--raised)]/40 transition-colors"
                >
                  <div className="font-mono-data text-sm font-semibold text-[var(--text)]">
                    {kpi.value}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[var(--muted)] truncate">
                    {kpi.detail}
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </Reveal>

        {/* 2. ALL 4 CAPTURES CONSOLIDATED INTO ONE UNIFIED INTERACTIVE SHOWCASE FRAME */}
        {currentPhoto && (
          <Reveal delay={0.04}>
            <div className="exec-card overflow-hidden">
              {/* Top Minimal Bar */}
              <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-[var(--border)] bg-[var(--raised)]/60">
                <div className="flex items-center gap-2 min-w-0">
                  {currentPhoto.category === 'Live Power Apps UI' ? (
                    <Monitor className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" strokeWidth={1.7} aria-hidden="true" />
                  ) : (
                    <Users className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" strokeWidth={1.7} aria-hidden="true" />
                  )}
                  <span className="text-xs sm:text-sm font-semibold text-[var(--text)] truncate">
                    {currentPhoto.title}
                  </span>
                  <span className="hidden sm:inline font-mono-data text-[10.5px] text-[var(--muted)]">
                    · {currentPhoto.category}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono-data text-[11px] text-[var(--muted)] mr-1">
                    0{safeSlideIdx + 1} / 0{availablePhotos.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveSlideIdx((prev) =>
                        cycleLightboxIndex(prev, -1, availablePhotos.length)
                      )
                    }
                    aria-label="Previous rollout capture"
                    className="w-7 h-7 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] text-[var(--text)] hover:border-[var(--border-strong)] flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.7} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveSlideIdx((prev) =>
                        cycleLightboxIndex(prev, 1, availablePhotos.length)
                      )
                    }
                    aria-label="Next rollout capture"
                    className="w-7 h-7 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] text-[var(--text)] hover:border-[var(--border-strong)] flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.7} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label={`Inspect ${currentPhoto.title} full-size`}
                    className="inline-flex items-center gap-1 h-7 px-2.5 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] text-[var(--text)] hover:border-[var(--accent-border)] font-mono-data text-[10.5px] cursor-pointer transition-colors"
                  >
                    <Maximize2 className="w-3 h-3" strokeWidth={1.7} />
                    <span className="hidden sm:inline">Zoom</span>
                  </button>
                </div>
              </div>

              {/* Unified Primary Stage */}
              <div className="relative w-full aspect-[16/9] max-h-[460px] bg-[#F6F8FB] dark:bg-[#0B1422] overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.button
                    key={currentPhoto.id}
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label={`Open ${currentPhoto.title} in full-size view`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22, ease: EASE_PRODUCT }}
                    className="w-full h-full flex items-center justify-center cursor-zoom-in focus-visible:outline-none"
                  >
                    <img
                      src={currentPhoto.src}
                      alt={currentPhoto.alt}
                      onError={() =>
                        setFailedPhotos((prev) => ({ ...prev, [currentPhoto.id]: true }))
                      }
                      className={`w-full h-full ${
                        currentPhoto.fit === 'contain'
                          ? 'object-contain p-2 sm:p-3'
                          : 'object-cover object-top'
                      }`}
                    />
                  </motion.button>
                </AnimatePresence>
              </div>

              {/* Integrated 4-in-1 Thumbnail Selector Bar */}
              <div
                role="tablist"
                aria-label="Select rollout capture"
                className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 border-t border-[var(--border)] bg-[var(--raised)]/50"
              >
                {availablePhotos.map((photo, idx) => {
                  const isActive = idx === safeSlideIdx;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveSlideIdx(idx)}
                      className={`group flex items-center gap-2.5 p-1.5 rounded-[7px] border text-left transition-all cursor-pointer ${
                        isActive
                          ? 'border-[var(--accent)] bg-[var(--panel)] shadow-sm'
                          : 'border-[var(--border)] bg-[var(--panel)]/45 opacity-75 hover:opacity-100 hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="h-10 w-14 shrink-0 rounded-[4px] overflow-hidden border border-[var(--border)] bg-[var(--raised)]">
                        <img
                          src={photo.src}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          className={`w-full h-full ${
                            photo.fit === 'contain'
                              ? 'object-cover object-top'
                              : 'object-cover object-top'
                          }`}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-mono-data text-[9.5px] text-[var(--accent-text)]">
                          0{idx + 1}
                        </div>
                        <div className="text-[11px] font-semibold text-[var(--text)] leading-tight truncate">
                          {SHORT_PHOTO_LABELS[photo.id] ?? photo.title}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>
        )}

        {/* 3. STREAMLINED 3-STEP BLUEPRINT + 4-TOOL STACK */}
        <Reveal delay={0.05}>
          <div className="exec-card p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-col lg:flex-row items-stretch gap-2.5 lg:gap-0">
              {REGIONAL_ROLLOUT.blueprintSteps.map((item, idx) => {
                const concise = SHORT_BLUEPRINT_LINES[item.step];
                return (
                  <React.Fragment key={item.step}>
                    <div className="flex-1 rounded-[8px] border border-[var(--border)] bg-[var(--raised)]/55 px-4 py-3">
                      <div className="flex items-center justify-between gap-2 font-mono-data text-[10.5px]">
                        <span className="font-semibold text-[var(--accent-text)]">
                          {item.step}
                        </span>
                        <span className="text-[var(--muted)]">{item.region}</span>
                      </div>
                      <h3 className="mt-1 text-sm font-semibold text-[var(--text)]">
                        {concise?.title ?? item.title}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--muted)] leading-snug">
                        {concise?.line ?? item.subtitle}
                      </p>
                    </div>
                    {idx < REGIONAL_ROLLOUT.blueprintSteps.length - 1 && (
                      <HorizontalFlowConnector />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Single Horizontal 4-Tool Pipeline */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {REGIONAL_ROLLOUT.architectureStack.map((node, idx) => (
                <div
                  key={node.label}
                  className="flex items-center justify-between gap-2 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] px-3 py-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] border border-[var(--border)] bg-[var(--raised)]"
                      style={{ color: TECH_ICONS[node.iconKey].brandColor }}
                    >
                      {TECH_ICONS[node.iconKey].render('w-3.5 h-3.5')}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[var(--text)] truncate">
                        {node.label}
                      </div>
                      <div className="font-mono-data text-[10px] text-[var(--muted)] truncate">
                        {node.role}
                      </div>
                    </div>
                  </div>
                  {idx < REGIONAL_ROLLOUT.architectureStack.length - 1 && (
                    <ArrowRight
                      className="hidden lg:block w-3.5 h-3.5 text-[var(--muted)] shrink-0"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* 4. INTERACTIVE 5-STAGE 3D POWER PLATFORM PIPELINE MOTION STAGE */}
        <Reveal delay={0.06}>
          <PowerPlatformMotionStage />
        </Reveal>

        {/* 5. MINIMALIST CLOSING QUOTE */}
        <Reveal delay={0.07}>
          <div className="exec-card px-5 py-3.5 bg-[var(--panel)] flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <Quote className="w-4 h-4 text-[var(--accent-text)] shrink-0" strokeWidth={1.7} aria-hidden="true" />
              <p className="text-xs sm:text-sm font-medium italic text-[var(--text)] truncate">
                &ldquo;{REGIONAL_ROLLOUT.quote}&rdquo;
              </p>
            </div>
            <span className="font-mono-data text-[10.5px] text-[var(--muted)] shrink-0">
              Sponsored by GM Yvan Bolliet &amp; Kelvin Leong · KH &amp; LA
            </span>
          </div>
        </Reveal>
      </div>

      {/* Full-Size Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && currentPhoto && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={`${currentPhoto.title} full-size view`}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 bg-black/80"
              onClick={() => setLightboxOpen(false)}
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
              <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-[var(--border)]">
                <div className="min-w-0">
                  <div className="font-mono-data text-[10.5px] text-[var(--muted)]">
                    0{safeSlideIdx + 1} / 0{availablePhotos.length} · {currentPhoto.category}
                  </div>
                  <h4 className="text-sm sm:text-base font-semibold text-[var(--text)] truncate">
                    {currentPhoto.title}
                  </h4>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {availablePhotos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSlideIdx((prev) =>
                            cycleLightboxIndex(prev, -1, availablePhotos.length)
                          )
                        }
                        aria-label="Previous rollout image"
                        className="w-8 h-8 rounded-[7px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" strokeWidth={1.6} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSlideIdx((prev) =>
                            cycleLightboxIndex(prev, 1, availablePhotos.length)
                          )
                        }
                        aria-label="Next rollout image"
                        className="w-8 h-8 rounded-[7px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" strokeWidth={1.6} />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    aria-label="Close rollout lightbox"
                    className="w-8 h-8 rounded-[7px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] cursor-pointer"
                  >
                    <X className="w-4 h-4" strokeWidth={1.6} />
                  </button>
                </div>
              </div>

              <div className="w-full bg-[var(--raised)] flex items-center justify-center p-4 max-h-[76vh] overflow-hidden">
                <img
                  src={currentPhoto.src}
                  alt={currentPhoto.alt}
                  className="max-h-[70vh] w-auto max-w-full object-contain rounded-[6px] border border-[var(--border)]"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
