import React, { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../utils/device';
import {
  clampDurationMs,
  computeHiddenTransform,
  getCappedStaggerMs,
  MAX_STAGGER_DELAY_MS,
  resolveScrollSlideState,
  STAGGER_STEP_MS,
  type ScrollDirection,
  type ScrollSlideState,
} from '../../utils/scrollSlideLogic';

export {
  getCappedStaggerMs,
  MAX_STAGGER_DELAY_MS,
  STAGGER_STEP_MS,
  type ScrollDirection,
};

export interface ScrollSlideInProps {
  children: React.ReactNode;
  className?: string;
  /** Stagger delay in milliseconds (automatically capped at 280ms max) */
  delayMs?: number;
  /** Animation duration in milliseconds (450ms–550ms crisp executive window) */
  durationMs?: number;
  /**
   * Entrance axis on desktop:
   * - 'up': +16px -> 0 when scrolling down, -16px -> 0 when scrolling back up
   * - 'down': -16px -> 0 when scrolling down, +16px -> 0 when scrolling back up
   * - 'left': -20px -> 0 (auto-converts to 12px vertical slide on mobile < 768px)
   * - 'right': +20px -> 0 (auto-converts to 12px vertical slide on mobile < 768px)
   */
  direction?: ScrollDirection;
  /** IntersectionObserver reveal threshold (defaults to 0.12) */
  threshold?: number;
  /** IntersectionObserver rootMargin (defaults to "0px 0px -40px 0px") */
  rootMargin?: string;
  /** Set true to animate only once instead of bi-directionally (defaults to false) */
  once?: boolean;
  as?: 'div' | 'article' | 'li' | 'section' | 'footer';
}

export function useReducedMotionPreference(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => prefersReducedMotion());

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}

/**
 * ScrollSlideIn — Reusable bi-directional slide-in reveal powered by IntersectionObserver.
 * - Uses dual thresholds `[0, threshold]` + `rootMargin: "0px 0px -40px 0px"` so elements
 *   smoothly reveal on enter AND reliably reset when fully scrolled off either edge.
 * - Animates GPU-only `transform` + `opacity` using `cubic-bezier(0.22, 1, 0.36, 1)` over 450–550ms.
 * - Desktop lateral slides (-20px/+20px) convert to clean 12px vertical slides on mobile (< 768px).
 * - Caps stagger delay at 280ms max and applies `will-change` only during active transitions.
 * - Fully respects `prefers-reduced-motion: reduce`.
 */
export function ScrollSlideIn({
  children,
  className = '',
  delayMs = 0,
  durationMs = 500,
  direction = 'up',
  threshold = 0.12,
  rootMargin = '0px 0px -40px 0px',
  once = false,
  as: Tag = 'div',
}: ScrollSlideInProps) {
  const reduced = useReducedMotionPreference();
  const isMobile = useIsMobileViewport();
  const ref = useRef<HTMLElement | null>(null);
  const [slideState, setSlideState] = useState<ScrollSlideState>(() => ({
    isVisible: reduced,
    hiddenEdge: 'below',
  }));
  const [isAnimating, setIsAnimating] = useState<boolean>(false);

  const cappedDelayMs = Math.min(Math.max(0, delayMs), MAX_STAGGER_DELAY_MS);
  const clampedDurationMs = clampDurationMs(durationMs);

  useEffect(() => {
    if (reduced) {
      setSlideState({ isVisible: true, hiddenEdge: 'below' });
      setIsAnimating(false);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setSlideState({ isVisible: true, hiddenEdge: 'below' });
      return;
    }

    const normalizedThreshold = Math.min(1, Math.max(0.01, threshold));
    const thresholds = normalizedThreshold > 0 ? [0, normalizedThreshold] : [0];

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        const rootTop = entry.rootBounds?.top ?? 0;
        const rootBottom = entry.rootBounds?.bottom ?? window.innerHeight;

        setSlideState((prev) => {
          if (once && prev.isVisible) {
            return prev;
          }

          const next = resolveScrollSlideState(
            {
              isIntersecting: entry.isIntersecting,
              intersectionRatio: entry.intersectionRatio,
              intersectionHeight: entry.intersectionRect.height,
              boundingTop: entry.boundingClientRect.top,
              boundingBottom: entry.boundingClientRect.bottom,
              rootTop,
              rootBottom,
            },
            prev,
            normalizedThreshold
          );

          if (next.isVisible !== prev.isVisible || next.hiddenEdge !== prev.hiddenEdge) {
            return next;
          }
          return prev;
        });

        if (once && entry.isIntersecting && entry.intersectionRatio >= normalizedThreshold) {
          observer.unobserve(el);
        }
      },
      { threshold: thresholds, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced, threshold, rootMargin, once]);

  // Apply will-change only while actively revealing, then release to auto for smooth 60fps
  useEffect(() => {
    if (reduced || !slideState.isVisible) {
      setIsAnimating(false);
      return;
    }
    setIsAnimating(true);
    const timer = window.setTimeout(() => {
      setIsAnimating(false);
    }, clampedDurationMs + cappedDelayMs + 80);
    return () => window.clearTimeout(timer);
  }, [reduced, slideState.isVisible, clampedDurationMs, cappedDelayMs]);

  if (reduced) {
    return (
      <Tag
        data-scroll-slide="true"
        data-state="visible"
        data-direction={direction}
        className={className}
      >
        {children}
      </Tag>
    );
  }

  const { effectiveDirection, transform: hiddenTransform } = computeHiddenTransform(
    direction,
    slideState.hiddenEdge,
    isMobile
  );

  const animatedStyle: React.CSSProperties = {
    opacity: slideState.isVisible ? 1 : 0,
    transform: slideState.isVisible ? 'translate3d(0, 0, 0)' : hiddenTransform,
    transitionProperty: 'transform, opacity',
    transitionDuration: `${clampedDurationMs}ms`,
    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
    transitionDelay: slideState.isVisible ? `${cappedDelayMs}ms` : '0ms',
    willChange: isAnimating ? 'transform, opacity' : 'auto',
  };

  if (direction === 'left' || direction === 'right') {
    return (
      <div className="overflow-x-clip h-full">
        <Tag
          ref={ref as React.RefObject<never>}
          data-scroll-slide="true"
          data-state={slideState.isVisible ? 'visible' : 'hidden'}
          data-edge={slideState.hiddenEdge}
          data-direction={effectiveDirection}
          style={animatedStyle}
          className={className}
        >
          {children}
        </Tag>
      </div>
    );
  }

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      data-scroll-slide="true"
      data-state={slideState.isVisible ? 'visible' : 'hidden'}
      data-edge={slideState.hiddenEdge}
      data-direction={effectiveDirection}
      style={animatedStyle}
      className={className}
    >
      {children}
    </Tag>
  );
}

export default ScrollSlideIn;

