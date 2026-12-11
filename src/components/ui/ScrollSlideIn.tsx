import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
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
  /** Stagger delay in milliseconds (automatically capped at 160ms max; 0ms when revealing from above) */
  delayMs?: number;
  /** Animation duration in milliseconds (320ms–450ms crisp executive window) */
  durationMs?: number;
  /**
   * Entrance axis on desktop:
   * - 'up': +14px -> 0 when scrolling down, -14px -> 0 if first seen scrolling up
   * - 'down': -14px -> 0
   * - 'left': -18px -> 0 (auto-converts to 12px vertical slide on mobile < 768px)
   * - 'right': +18px -> 0 (auto-converts to 12px vertical slide on mobile < 768px)
   */
  direction?: ScrollDirection;
  /** IntersectionObserver reveal threshold (defaults to 0.02) */
  threshold?: number;
  /** IntersectionObserver rootMargin (defaults to "140px 0px 80px 0px" for instant scroll-up readiness) */
  rootMargin?: string;
  /** Once revealed, stay visible permanently so scrolling back up is 100% responsive (defaults to true) */
  once?: boolean;
  as?: 'div' | 'article' | 'li' | 'section' | 'footer';
}

function createMediaQueryStore(query: string, getServerSnapshot: () => boolean) {
  let mq: MediaQueryList | null = null;
  const listeners = new Set<() => void>();
  const onChange = () => {
    listeners.forEach((cb) => cb());
  };

  const subscribe = (cb: () => void) => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return () => {};
    }
    if (!mq) {
      mq = window.matchMedia(query);
    }
    if (listeners.size === 0) {
      mq.addEventListener('change', onChange);
    }
    listeners.add(cb);
    return () => {
      listeners.delete(cb);
      if (listeners.size === 0 && mq) {
        mq.removeEventListener('change', onChange);
      }
    };
  };

  const getSnapshot = () => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return getServerSnapshot();
    }
    if (!mq) {
      mq = window.matchMedia(query);
    }
    return mq.matches;
  };

  return { subscribe, getSnapshot, getServerSnapshot };
}

const reducedMotionStore = createMediaQueryStore(
  '(prefers-reduced-motion: reduce)',
  () => prefersReducedMotion()
);

const mobileViewportStore = createMediaQueryStore('(max-width: 767px)', () => false);

export function useReducedMotionPreference(): boolean {
  return useSyncExternalStore(
    reducedMotionStore.subscribe,
    reducedMotionStore.getSnapshot,
    reducedMotionStore.getServerSnapshot
  );
}

export function useIsMobileViewport(): boolean {
  return useSyncExternalStore(
    mobileViewportStore.subscribe,
    mobileViewportStore.getSnapshot,
    mobileViewportStore.getServerSnapshot
  );
}

/**
 * ScrollSlideIn — Crisp, responsive GPU-accelerated slide-in reveal.
 * - Pre-triggers via generous `140px 0px 80px 0px` rootMargin + passive scroll/mount safety check
 *   so fast trackpad flicks, anchor jumps, and scrolling back UP always show data immediately.
 * - Keeps content permanently visible once revealed (zero blank lag on scroll-up).
 * - Animates GPU-only `transform` + `opacity` using `cubic-bezier(0.22, 1, 0.36, 1)`.
 */
export function ScrollSlideIn({
  children,
  className = '',
  delayMs = 0,
  durationMs = 380,
  direction = 'up',
  threshold = 0.02,
  rootMargin = '140px 0px 80px 0px',
  once = true,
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

  const cappedDelayMs =
    slideState.hiddenEdge === 'above'
      ? 0
      : Math.min(Math.max(0, delayMs), MAX_STAGGER_DELAY_MS);
  const clampedDurationMs = clampDurationMs(durationMs);

  useEffect(() => {
    if (reduced) {
      setSlideState({ isVisible: true, hiddenEdge: 'below' });
      setIsAnimating(false);
      return;
    }

    const el = ref.current;
    if (!el) {
      setSlideState({ isVisible: true, hiddenEdge: 'below' });
      return;
    }

    const revealIfReachedOrAbove = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      if (rect.top <= vh + 140) {
        const passedAbove = rect.bottom < 0;
        setSlideState((prev) =>
          prev.isVisible
            ? prev
            : { isVisible: true, hiddenEdge: passedAbove ? 'above' : 'below' }
        );
        return true;
      }
      return false;
    };

    if (revealIfReachedOrAbove()) {
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      setSlideState({ isVisible: true, hiddenEdge: 'below' });
      return;
    }

    const normalizedThreshold = Math.min(1, Math.max(0.01, threshold));
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        const rootTop = entry.rootBounds?.top ?? -140;
        const rootBottom = entry.rootBounds?.bottom ?? (window.innerHeight || 900) + 80;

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

        if (once && entry.isIntersecting) {
          observer.unobserve(el);
        }
      },
      { threshold: [0, normalizedThreshold], rootMargin }
    );

    observer.observe(el);

    let rafId = 0;
    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        if (revealIfReachedOrAbove() && once) {
          observer.disconnect();
          window.removeEventListener('scroll', onScrollOrResize);
          window.removeEventListener('resize', onScrollOrResize);
        }
      });
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [reduced, threshold, rootMargin, once]);

  const caughtFromAbove = slideState.isVisible && slideState.hiddenEdge === 'above';

  useEffect(() => {
    if (reduced || !slideState.isVisible || caughtFromAbove) {
      setIsAnimating(false);
      return;
    }
    setIsAnimating(true);
    const timer = window.setTimeout(() => {
      setIsAnimating(false);
    }, clampedDurationMs + cappedDelayMs + 60);
    return () => window.clearTimeout(timer);
  }, [reduced, slideState.isVisible, caughtFromAbove, clampedDurationMs, cappedDelayMs]);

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
    transitionProperty: caughtFromAbove ? 'none' : 'transform, opacity',
    transitionDuration: caughtFromAbove ? '0ms' : `${clampedDurationMs}ms`,
    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
    transitionDelay: slideState.isVisible && !caughtFromAbove ? `${cappedDelayMs}ms` : '0ms',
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
