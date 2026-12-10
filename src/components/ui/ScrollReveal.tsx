import React, { useEffect, useMemo, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../utils/device';

export type ScrollDirection = 'up' | 'left' | 'right';

export interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  /** Stagger or entrance delay in milliseconds (e.g., idx * 60) */
  delayMs?: number;
  /** Animation duration in milliseconds (400–500ms Swiss executive window) */
  durationMs?: number;
  /** Subtle entrance axis: vertical ('up', default) or lateral ('left' | 'right') */
  direction?: ScrollDirection;
  /** IntersectionObserver threshold (defaults to 0.12) */
  threshold?: number;
  as?: 'div' | 'article' | 'li';
}

function useReducedMotionPreference(): boolean {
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

function useIsMobileViewport(): boolean {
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
 * ScrollReveal — Bi-directional, GPU-accelerated Swiss-style scroll entrance.
 * Uses IntersectionObserver (threshold: 0.12) with ONLY transform & opacity.
 * Works smoothly when scrolling both down and up, uses tighter 10px motion on
 * mobile (< 768px), and renders statically when prefers-reduced-motion is active.
 */
export function ScrollReveal({
  children,
  className = '',
  delayMs = 0,
  durationMs = 460,
  direction = 'up',
  threshold = 0.12,
  as: Tag = 'div',
}: ScrollRevealProps) {
  const reduced = useReducedMotionPreference();
  const isMobile = useIsMobileViewport();
  const ref = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(reduced);
  // Tracks which edge the element sits beyond when hidden: 'below' (scroll down) or 'above' (scroll up)
  const [hiddenEdge, setHiddenEdge] = useState<'below' | 'above'>('below');

  useEffect(() => {
    if (reduced) {
      setIsVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setIsVisible(true);
        } else {
          // Reset cleanly when completely out of viewport so scrolling back up re-animates smoothly
          const rect = entry.boundingClientRect;
          if (rect.bottom <= 0) {
            setHiddenEdge('above');
            setIsVisible(false);
          } else if (rect.top >= window.innerHeight) {
            setHiddenEdge('below');
            setIsVisible(false);
          }
        }
      },
      { threshold, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced, threshold]);

  if (reduced) {
    return <Tag className={className}>{children}</Tag>;
  }

  const yOffset = isMobile ? 10 : 14;
  const xOffset = isMobile ? 10 : 12;

  let hiddenTransform =
    hiddenEdge === 'above'
      ? `translate3d(0, -${yOffset}px, 0)`
      : `translate3d(0, ${yOffset}px, 0)`;

  if (direction === 'left') {
    hiddenTransform = `translate3d(-${xOffset}px, 0, 0)`;
  } else if (direction === 'right') {
    hiddenTransform = `translate3d(${xOffset}px, 0, 0)`;
  }

  const needsClip = direction === 'left' || direction === 'right';

  const animatedStyle: React.CSSProperties = {
    opacity: isVisible ? 1 : 0,
    transform: isVisible ? 'translate3d(0, 0, 0)' : hiddenTransform,
    transitionProperty: 'transform, opacity',
    transitionDuration: `${durationMs}ms`,
    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
    transitionDelay: isVisible ? `${delayMs}ms` : '0ms',
    willChange: isVisible ? 'auto' : 'transform, opacity',
  };

  if (needsClip) {
    return (
      <div className="overflow-x-clip">
        <Tag
          ref={ref as React.RefObject<never>}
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
      style={animatedStyle}
      className={className}
    >
      {children}
    </Tag>
  );
}

/**
 * HairlineDivider — Horizontal 1px rule animating scaleX(0) -> scaleX(1)
 * from transform-origin: left as it enters view from either scroll direction.
 */
export function HairlineDivider({
  className = '',
  delayMs = 0,
}: {
  className?: string;
  delayMs?: number;
}) {
  const reduced = useReducedMotionPreference();
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState<boolean>(reduced);

  useEffect(() => {
    if (reduced) {
      setInView(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setInView(true);
        } else {
          const rect = entry.boundingClientRect;
          if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
            setInView(false);
          }
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`h-px w-full bg-[var(--border)] origin-left ${className}`}
      style={
        reduced
          ? undefined
          : {
              transform: inView ? 'scaleX(1)' : 'scaleX(0)',
              opacity: inView ? 1 : 0.25,
              transitionProperty: 'transform, opacity',
              transitionDuration: '500ms',
              transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
              transitionDelay: inView ? `${delayMs}ms` : '0ms',
            }
      }
    />
  );
}

interface ParsedKpi {
  prefix: string;
  target: number;
  decimals: number;
  useCommas: boolean;
  suffix: string;
}

function parseKpiText(raw: string): ParsedKpi | null {
  const match = raw.match(/^([^0-9-]*)?(-?\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const [, prefix = '', numStr, suffix = ''] = match;
  const normalized = numStr.replace(/,/g, '');
  const target = Number(normalized);
  if (!Number.isFinite(target)) return null;
  // Skip years/ranges like "2024–2026" or "KH → LA" so we don't count up calendar years
  if (Math.abs(target) >= 1900 && Math.abs(target) <= 2100 && !numStr.includes(',')) {
    return null;
  }
  const decimalPart = normalized.split('.')[1];
  return {
    prefix,
    target,
    decimals: decimalPart ? decimalPart.length : 0,
    useCommas: numStr.includes(','),
    suffix,
  };
}

/**
 * AnimatedKpiValue — Counts up numeric KPI figures over 700ms ease-out
 * using JetBrains Mono + tabular-nums when scrolled into view (bi-directional).
 */
export function AnimatedKpiValue({
  value,
  durationMs = 700,
  className = '',
}: {
  value: string;
  durationMs?: number;
  className?: string;
}) {
  const reduced = useReducedMotionPreference();
  const parsed = useMemo(() => parseKpiText(value), [value]);
  const ref = useRef<HTMLSpanElement | null>(null);
  const [inView, setInView] = useState<boolean>(reduced);
  const [displayText, setDisplayText] = useState<string>(value);

  useEffect(() => {
    if (reduced || !parsed) {
      setDisplayText(value);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setInView(true);
        } else {
          const rect = entry.boundingClientRect;
          if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
            setInView(false);
          }
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced, parsed, value]);

  useEffect(() => {
    if (reduced || !parsed) {
      setDisplayText(value);
      return;
    }
    if (!inView) {
      return;
    }

    const start = performance.now();
    let rafId = 0;

    const formatNumber = (n: number) => {
      if (parsed.decimals > 0) {
        return n.toLocaleString('en-US', {
          minimumFractionDigits: parsed.decimals,
          maximumFractionDigits: parsed.decimals,
          useGrouping: parsed.useCommas,
        });
      }
      return Math.round(n).toLocaleString('en-US', {
        useGrouping: parsed.useCommas,
      });
    };

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = parsed.target * eased;
      setDisplayText(`${parsed.prefix}${formatNumber(current)}${parsed.suffix}`);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setDisplayText(value);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, reduced, value, durationMs]);

  return (
    <span ref={ref} className={`font-mono-data tabular-nums ${className}`}>
      {displayText}
    </span>
  );
}

export default ScrollReveal;
