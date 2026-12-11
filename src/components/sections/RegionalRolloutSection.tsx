import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Globe2,
  Layers,
  Maximize2,
  Monitor,
  Pause,
  Play,
  Quote,
  Users,
  X,
} from 'lucide-react';
import { REGIONAL_ROLLOUT } from '../../data/content';
import { prefersReducedMotion } from '../../utils/device';
import { cycleLightboxIndex, type ThemeMode } from '../../utils/portfolioLogic';
import { PowerPlatformPipeline3D } from '../rollout/PowerPlatformPipeline3D';
import { TECH_ICONS } from '../ui/BrandIcons';
import {
  EASE_PRODUCT,
  Reveal,
  TextReveal,
} from '../ui/Primitives';
import { AnimatedKpiValue, HairlineDivider } from '../ui/ScrollReveal';
import { getCappedStaggerMs, ScrollSlideIn } from '../ui/ScrollSlideIn';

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

const AUTOPLAY_INTERVAL_MS = 5500;

const slideVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? 40 : -40,
    scale: 0.982,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? -40 : 40,
    scale: 0.982,
  }),
};

export function RegionalRolloutSection({ theme = 'light' }: { theme?: ThemeMode }) {
  const [caseStudyTab, setCaseStudyTab] = useState<'all' | 'pipeline' | 'screenshots'>('all');
  const [showBlueprintMobile, setShowBlueprintMobile] = useState(false);
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [slideDirection, setSlideDirection] = useState(1);
  const [isAutoPlaying, setIsAutoPlaying] = useState(() => !prefersReducedMotion());
  const [isStageHovered, setIsStageHovered] = useState(false);
  const [isStageFocused, setIsStageFocused] = useState(false);
  const [isStageVisible, setIsStageVisible] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const availablePhotos = useMemo(
    () => REGIONAL_ROLLOUT.photos.filter((p) => p.src && !failedPhotos[p.id]),
    [failedPhotos]
  );

  const safeSlideIdx =
    availablePhotos.length > 0 ? Math.min(activeSlideIdx, availablePhotos.length - 1) : 0;
  const currentPhoto = availablePhotos[safeSlideIdx] ?? null;
  const reducedMotion = prefersReducedMotion();

  const goToSlide = useCallback(
    (nextIdx: number) => {
      if (availablePhotos.length <= 1) return;
      const bounded = ((nextIdx % availablePhotos.length) + availablePhotos.length) % availablePhotos.length;
      if (bounded === safeSlideIdx) return;
      const delta = bounded - safeSlideIdx;
      const wrapForward = safeSlideIdx === availablePhotos.length - 1 && bounded === 0;
      const wrapBackward = safeSlideIdx === 0 && bounded === availablePhotos.length - 1;
      setSlideDirection(wrapForward ? 1 : wrapBackward ? -1 : delta > 0 ? 1 : -1);
      setActiveSlideIdx(bounded);
    },
    [availablePhotos.length, safeSlideIdx]
  );

  const stepSlide = useCallback(
    (delta: 1 | -1) => {
      if (availablePhotos.length <= 1) return;
      setSlideDirection(delta);
      setActiveSlideIdx((prev) => cycleLightboxIndex(prev, delta, availablePhotos.length));
    },
    [availablePhotos.length]
  );

  // Pause reel autoplay when scrolled off-screen to keep frame budget dedicated to visible scenes
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsStageVisible(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const autoplayActive =
    isAutoPlaying &&
    !isStageHovered &&
    !isStageFocused &&
    !lightboxOpen &&
    isStageVisible &&
    !reducedMotion &&
    availablePhotos.length > 1;

  useEffect(() => {
    if (!autoplayActive) return;
    const timer = window.setTimeout(() => {
      stepSlide(1);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [autoplayActive, safeSlideIdx, stepSlide]);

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
        stepSlide(1);
      } else if (e.key === 'ArrowLeft' && availablePhotos.length > 1) {
        e.preventDefault();
        stepSlide(-1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [lightboxOpen, availablePhotos.length, stepSlide]);

  return (
    <section
      id="regional-rollout"
      aria-labelledby="regional-rollout-heading"
      className="relative py-10 sm:py-16 scroll-mt-24"
    >
      <HairlineDivider className="absolute top-0 left-0 right-0" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-5">
        {/* 1. COMPACT EXECUTIVE HEADER & 4 KPI STRIP */}
        <Reveal>
          <div className="bi-panel overflow-hidden">
            <div className="px-5 py-4 sm:px-6 border-b border-[var(--border)] bg-[var(--raised)]/65 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-[68ch]">
                <div className="inline-flex items-center gap-2 font-mono-data text-xs font-semibold tracking-wider text-[var(--accent-text)]">
                  <span>03 ·</span>
                  <Globe2 className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>CAMBODIA (KH)</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                  <span>LAOS (LA) · AUG 2026</span>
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
                <p className="mt-1 text-base text-[var(--muted)] leading-relaxed">
                  One proven Power Platform system—built at Comin Khmere, deployed across Comin Laos.
                </p>
              </div>

              <a
                href={REGIONAL_ROLLOUT.ctaHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open LinkedIn post on scaling digital finance across Cambodia and Laos"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 px-4 py-2 rounded-[8px] bg-[var(--cta-bg)] text-[var(--cta-text)] hover:bg-[var(--cta-hover)] text-xs font-semibold transition-colors duration-200 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
              >
                <span>LinkedIn Rollout</span>
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
              </a>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border)] bg-[var(--panel)] overflow-x-clip">
              {REGIONAL_ROLLOUT.kpis.map((kpi, idx) => (
                <ScrollSlideIn
                  key={kpi.id}
                  delayMs={getCappedStaggerMs(idx)}
                  className="px-4 py-3.5 hover:bg-[var(--raised)]/40 transition-colors duration-200"
                >
                  <div className="text-sm sm:text-base font-semibold text-[var(--text)]">
                    <AnimatedKpiValue value={kpi.value} />
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--muted)] truncate">
                    {kpi.detail}
                  </div>
                </ScrollSlideIn>
              ))}
            </div>

            {/* Clean Case-Study View Toggle: Finance Digital Form Screenshots + 3D SAP B1 Pipeline */}
            <div className="px-4 sm:px-6 py-2.5 border-t border-[var(--border)] bg-[var(--raised)]/60 flex flex-wrap items-center justify-between gap-2.5">
              <span className="font-mono-data text-xs text-[var(--muted)]">
                Interactive Case Study View
              </span>
              <div
                role="tablist"
                aria-label="Comin Asia SAP Business One and Laos Finance Transformation case study view"
                className="inline-flex flex-wrap items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--panel)] p-1"
              >
                {[
                  { id: 'all' as const, label: 'Split View (All)', icon: Globe2 },
                  { id: 'pipeline' as const, label: '3D SAP B1 Pipeline', icon: Layers },
                  { id: 'screenshots' as const, label: 'Finance Digital Forms (04)', icon: Monitor },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = caseStudyTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Switch case study view to ${tab.label}`}
                      onClick={() => setCaseStudyTab(tab.id)}
                      className={`inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold shadow-xs'
                          : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Reveal>

        {/* 2. ALL 4 CAPTURES CONSOLIDATED INTO ONE EXECUTIVE CINEMA SHOWCASE FRAME */}
        {currentPhoto && caseStudyTab !== 'pipeline' && (
          <Reveal delay={0.04}>
            <div
              ref={stageRef}
              onMouseEnter={() => setIsStageHovered(true)}
              onMouseLeave={() => setIsStageHovered(false)}
              onFocusCapture={() => setIsStageFocused(true)}
              onBlurCapture={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setIsStageFocused(false);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  stepSlide(1);
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  stepSlide(-1);
                }
              }}
              className="rounded-[14px] border border-[var(--border-strong)] bg-[var(--panel)] shadow-[var(--shadow-sidebar)] overflow-hidden"
            >
              {/* Top Executive Command Bar — Clean, Single-Row, De-Duplicated Controls */}
              <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-[var(--border)] bg-[var(--panel)]">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]">
                    {currentPhoto.category === 'Live Power Apps UI' ? (
                      <Monitor className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Users className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </span>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`title-${currentPhoto.id}`}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: EASE_PRODUCT }}
                      className="min-w-0 flex flex-wrap items-baseline gap-x-2 gap-y-0.5"
                    >
                      <h3 className="text-sm sm:text-base font-semibold text-[var(--text)] truncate">
                        {currentPhoto.title}
                      </h3>
                      <span className="hidden sm:inline font-mono-data text-xs text-[var(--muted)] whitespace-nowrap">
                        · {currentPhoto.category}
                      </span>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono-data text-xs tabular-nums text-[var(--muted)] mr-0.5">
                    <span className="text-[var(--text)] font-semibold">0{safeSlideIdx + 1}</span>
                    <span className="opacity-65"> / 0{availablePhotos.length}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => setIsAutoPlaying((prev) => !prev)}
                    aria-label={isAutoPlaying ? 'Pause automatic slideshow' : 'Resume automatic slideshow'}
                    aria-pressed={isAutoPlaying}
                    className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 rounded-[8px] border text-xs font-medium cursor-pointer transition-colors duration-200 whitespace-nowrap ${
                      isAutoPlaying
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                        : 'border-[var(--border)] bg-[var(--raised)] text-[var(--muted)] hover:text-[var(--text)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {isAutoPlaying ? (
                      <Pause className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                    ) : (
                      <Play className="w-4 h-4 translate-x-[0.5px]" strokeWidth={1.8} aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">{isAutoPlaying ? 'Auto' : 'Paused'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label={`Expand ${currentPhoto.title} full-size`}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 rounded-[8px] border border-[var(--border-strong)] bg-[var(--raised)] text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] font-mono-data text-xs font-medium cursor-pointer transition-colors duration-200 whitespace-nowrap"
                  >
                    <Maximize2 className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    <span className="hidden sm:inline">Expand</span>
                  </button>
                </div>
              </div>

              {/* Studio Presentation Stage with Swipe Support, Ambient Reflection & Discoverable Controls */}
              <div
                onPointerDown={(e) => {
                  swipeStartRef.current = { x: e.clientX, y: e.clientY };
                  didSwipeRef.current = false;
                }}
                onPointerUp={(e) => {
                  const start = swipeStartRef.current;
                  swipeStartRef.current = null;
                  if (!start) return;
                  const dx = e.clientX - start.x;
                  const dy = e.clientY - start.y;
                  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                    didSwipeRef.current = true;
                    stepSlide(dx < 0 ? 1 : -1);
                  }
                }}
                onPointerCancel={() => {
                  swipeStartRef.current = null;
                }}
                className="group/stage touch-pan-y relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[500px] bg-[#EBF0F6] dark:bg-[#08111F] overflow-hidden select-none"
              >
                {/* Ambient Color-Matched Blurred Studio Backdrop */}
                <img
                  src={currentPhoto.src}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover blur-3xl opacity-20 dark:opacity-25 transition-opacity duration-300"
                />

                {/* Subtle Architectural Grid & Center Vignette */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-30"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 50% 45%, transparent 35%, rgba(15, 23, 42, 0.14) 100%), linear-gradient(to right, rgba(148, 163, 184, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.08) 1px, transparent 1px)',
                    backgroundSize: '100% 100%, 36px 36px, 36px 36px',
                  }}
                />

                <AnimatePresence mode="wait" custom={slideDirection}>
                  <motion.button
                    key={currentPhoto.id}
                    custom={slideDirection}
                    variants={reducedMotion ? undefined : slideVariants}
                    initial={reducedMotion ? { opacity: 0 } : 'enter'}
                    animate={reducedMotion ? { opacity: 1 } : 'center'}
                    exit={reducedMotion ? { opacity: 0 } : 'exit'}
                    transition={{
                      duration: reducedMotion ? 0.12 : 0.3,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    type="button"
                    onClick={() => {
                      if (didSwipeRef.current) {
                        didSwipeRef.current = false;
                        return;
                      }
                      setLightboxOpen(true);
                    }}
                    aria-label={`Open ${currentPhoto.title} in full-size view`}
                    className="relative z-10 w-full h-full flex items-center justify-center px-14 sm:px-18 py-3 sm:py-5 cursor-pointer"
                  >
                    <img
                      src={currentPhoto.src}
                      alt={currentPhoto.alt}
                      loading="lazy"
                      draggable={false}
                      onError={() =>
                        setFailedPhotos((prev) => ({ ...prev, [currentPhoto.id]: true }))
                      }
                      className={`max-h-full max-w-full rounded-[10px] border border-black/10 dark:border-white/15 shadow-[0_20px_48px_-16px_rgba(15,23,42,0.38)] dark:shadow-[0_24px_56px_-16px_rgba(0,0,0,0.8)] transition-colors duration-200 group-hover/stage:border-[var(--accent-border)] ${
                        currentPhoto.fit === 'contain'
                          ? 'h-full w-auto object-contain bg-white dark:bg-[#0D192B]'
                          : 'w-full h-full object-cover object-top'
                      }`}
                    />
                  </motion.button>
                </AnimatePresence>

                {/* Always-Discoverable Prev / Next Edge Controls (44x44px Touch Targets) */}
                {availablePhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        stepSlide(-1);
                      }}
                      aria-label="Previous rollout capture"
                      className="flex absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 min-w-[44px] min-h-[44px] items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--panel)]/92 backdrop-blur-md text-[var(--text)] shadow-md opacity-85 hover:opacity-100 hover:border-[var(--accent)] hover:text-[var(--accent-text)] transition-colors duration-200 cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" strokeWidth={1.85} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        stepSlide(1);
                      }}
                      aria-label="Next rollout capture"
                      className="flex absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 min-w-[44px] min-h-[44px] items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--panel)]/92 backdrop-blur-md text-[var(--text)] shadow-md opacity-85 hover:opacity-100 hover:border-[var(--accent)] hover:text-[var(--accent-text)] transition-colors duration-200 cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" strokeWidth={1.85} aria-hidden="true" />
                    </button>
                  </>
                )}

                {/* Subtle Bottom-Right Inspect Hint on Hover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none hidden sm:inline-flex items-center gap-1.5 absolute bottom-3 right-4 z-20 px-2.5 py-1 rounded-[6px] border border-[var(--border)] bg-[var(--panel)]/90 backdrop-blur-md font-mono-data text-xs text-[var(--muted)] opacity-0 group-hover/stage:opacity-100 transition-opacity duration-200"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-[var(--accent-text)]" strokeWidth={1.75} />
                  <span>Click image to inspect</span>
                </div>
              </div>

              {/* Unclipped Context Bar + Integrated 4-Channel Interactive Reel Selector Deck */}
              <div className="border-t border-[var(--border)] bg-[var(--raised)]/65">
                {/* Full Unclipped Caption Row */}
                <div className="px-4 sm:px-6 py-3 border-b border-[var(--border)]/80 bg-[var(--panel)]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={`caption-${currentPhoto.id}`}
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -3 }}
                      transition={{ duration: 0.16, ease: EASE_PRODUCT }}
                      className="text-sm leading-relaxed text-[var(--muted)] max-w-[78ch]"
                    >
                      {currentPhoto.caption}
                    </motion.p>
                  </AnimatePresence>
                  <span className="hidden lg:inline font-mono-data text-xs text-[var(--muted)] whitespace-nowrap shrink-0">
                    Swipe or use ← / →
                  </span>
                </div>

                {/* 4-Channel Selector Deck */}
                <div
                  role="tablist"
                  aria-label="Select rollout capture"
                  className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 p-3 sm:p-3.5"
                >
                  {availablePhotos.map((photo, idx) => {
                    const isActive = idx === safeSlideIdx;
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`View slide ${idx + 1}: ${photo.title}`}
                        onClick={() => goToSlide(idx)}
                        className={`group relative overflow-hidden flex items-center gap-3 p-2.5 min-h-[60px] rounded-[9px] border text-left transition-colors duration-200 cursor-pointer ${
                          isActive
                            ? 'border-[var(--accent)] bg-[var(--panel)] shadow-sm ring-1 ring-[var(--accent-soft)]'
                            : 'border-[var(--border)] bg-[var(--panel)]/65 opacity-85 hover:opacity-100 hover:border-[var(--border-strong)] hover:bg-[var(--panel)]'
                        }`}
                      >
                        {/* Animated Top Progress Sweep on Active Card */}
                        {isActive && (
                          <div
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-[2.5px] bg-[var(--accent-soft)] overflow-hidden"
                          >
                            {autoplayActive ? (
                              <motion.div
                                key={`progress-${photo.id}-${safeSlideIdx}`}
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{
                                  duration: AUTOPLAY_INTERVAL_MS / 1000,
                                  ease: 'linear',
                                }}
                                className="h-full w-full origin-left bg-[var(--accent)]"
                              />
                            ) : (
                              <div className="h-full w-full bg-[var(--accent)]" />
                            )}
                          </div>
                        )}

                        <div className="relative h-11 w-16 shrink-0 rounded-[6px] overflow-hidden border border-[var(--border)] bg-[var(--raised)]">
                          <img
                            src={photo.src}
                            alt=""
                            aria-hidden="true"
                            loading="lazy"
                            className="w-full h-full object-cover object-top transition-opacity duration-200 group-hover:opacity-90"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 font-mono-data text-[10.5px] tabular-nums">
                            <span
                              className={
                                isActive
                                  ? 'font-semibold text-[var(--accent-text)]'
                                  : 'text-[var(--muted)]'
                              }
                            >
                              0{idx + 1}
                            </span>
                            <span aria-hidden="true" className="text-[var(--muted)]/55">
                              ·
                            </span>
                            <span className="text-[var(--muted)] truncate">
                              {photo.category === 'Live Power Apps UI' ? 'Live UI' : 'On-Site LA'}
                            </span>
                          </div>
                          <div
                            className={`mt-0.5 text-xs font-semibold leading-tight truncate transition-colors duration-200 ${
                              isActive ? 'text-[var(--text)]' : 'text-[var(--text)]/90'
                            }`}
                          >
                            {SHORT_PHOTO_LABELS[photo.id] ?? photo.title}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </Reveal>
        )}

        {/* 3. STREAMLINED 3-STEP BLUEPRINT + 4-TOOL STACK (Collapsible on mobile via View case study toggle) */}
        <Reveal delay={0.05}>
          <div className="exec-card p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2 md:hidden">
              <span className="text-xs font-semibold text-[var(--text)]">
                3-Step Regional Rollout Blueprint &amp; Stack
              </span>
              <button
                type="button"
                onClick={() => setShowBlueprintMobile((prev) => !prev)}
                aria-expanded={showBlueprintMobile}
                className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[var(--border-strong)] bg-[var(--raised)] text-xs font-medium text-[var(--text)] cursor-pointer transition-colors duration-200"
              >
                <span>{showBlueprintMobile ? 'Hide case study' : 'View case study'}</span>
                {showBlueprintMobile ? (
                  <ChevronUp className="w-4 h-4 text-[var(--muted)]" strokeWidth={1.7} aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[var(--muted)]" strokeWidth={1.7} aria-hidden="true" />
                )}
              </button>
            </div>

            <div className={`${showBlueprintMobile ? 'block' : 'hidden'} md:block space-y-3.5`}>
              <div className="flex flex-col lg:flex-row items-stretch gap-2.5 lg:gap-0 overflow-x-clip">
              {REGIONAL_ROLLOUT.blueprintSteps.map((item, idx) => {
                const concise = SHORT_BLUEPRINT_LINES[item.step];
                return (
                  <React.Fragment key={item.step}>
                    <ScrollSlideIn
                      delayMs={getCappedStaggerMs(idx)}
                      className="flex-1 rounded-[8px] border border-[var(--border)] bg-[var(--raised)]/55 px-4 py-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono-data text-xs">
                        <span className="font-semibold text-[var(--accent-text)]">
                          {item.step}
                        </span>
                        <span className="text-[var(--muted)]">{item.region}</span>
                      </div>
                      <h3 className="mt-1 text-sm sm:text-base font-semibold text-[var(--text)]">
                        {concise?.title ?? item.title}
                      </h3>
                      <p className="mt-1 text-sm text-[var(--muted)] leading-relaxed">
                        {concise?.line ?? item.subtitle}
                      </p>
                    </ScrollSlideIn>
                    {idx < REGIONAL_ROLLOUT.blueprintSteps.length - 1 && (
                      <HorizontalFlowConnector />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Single Horizontal 4-Tool Pipeline */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 overflow-x-clip">
              {REGIONAL_ROLLOUT.architectureStack.map((node, idx) => (
                <ScrollSlideIn
                  key={node.label}
                  delayMs={getCappedStaggerMs(idx)}
                  className="flex items-center justify-between gap-2 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] px-3 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--raised)]"
                      style={{ color: TECH_ICONS[node.iconKey].brandColor }}
                    >
                      {TECH_ICONS[node.iconKey].render('w-4 h-4')}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[var(--text)] truncate">
                        {node.label}
                      </div>
                      <div className="font-mono-data text-[10.5px] text-[var(--muted)] truncate">
                        {node.role}
                      </div>
                    </div>
                  </div>
                  {idx < REGIONAL_ROLLOUT.architectureStack.length - 1 && (
                    <ArrowRight
                      className="hidden lg:block w-4 h-4 text-[var(--muted)] shrink-0"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  )}
                </ScrollSlideIn>
              ))}
              </div>
            </div>
          </div>
        </Reveal>

        {/* 4. INTERACTIVE 6-STAGE 3D POWER PLATFORM & SAP BUSINESS ONE PIPELINE */}
        {caseStudyTab !== 'screenshots' && (
          <Reveal delay={0.04}>
            <PowerPlatformPipeline3D theme={theme} />
          </Reveal>
        )}

        {/* 5. MINIMALIST CLOSING QUOTE */}
        <Reveal delay={0.07}>
          <div className="exec-card px-5 py-3.5 bg-[var(--panel)] flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <Quote className="w-5 h-5 text-[var(--accent-text)] shrink-0" strokeWidth={1.7} aria-hidden="true" />
              <p className="text-sm sm:text-base font-medium italic text-[var(--text)]">
                &ldquo;{REGIONAL_ROLLOUT.quote}&rdquo;
              </p>
            </div>
            <span className="font-mono-data text-xs text-[var(--muted)] shrink-0">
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
                  <div className="font-mono-data text-xs tabular-nums text-[var(--muted)]">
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
                        className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] transition-colors duration-200 cursor-pointer"
                      >
                        <ChevronLeft className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSlideIdx((prev) =>
                            cycleLightboxIndex(prev, 1, availablePhotos.length)
                          )
                        }
                        aria-label="Next rollout image"
                        className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] transition-colors duration-200 cursor-pointer"
                      >
                        <ChevronRight className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    aria-label="Close rollout lightbox"
                    className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] transition-colors duration-200 cursor-pointer"
                  >
                    <X className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="w-full bg-[var(--raised)] flex items-center justify-center p-4 max-h-[76vh] overflow-hidden">
                <img
                  src={currentPhoto.src}
                  alt={currentPhoto.alt}
                  loading="lazy"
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
