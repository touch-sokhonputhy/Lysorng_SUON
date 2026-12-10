import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  getCappedStaggerMs,
  MAX_STAGGER_DELAY_MS,
  ScrollSlideIn,
  STAGGER_STEP_MS,
  useReducedMotionPreference,
  type ScrollDirection,
  type ScrollSlideInProps,
} from './ScrollSlideIn';

export {
  getCappedStaggerMs,
  MAX_STAGGER_DELAY_MS,
  ScrollSlideIn,
  STAGGER_STEP_MS,
  type ScrollDirection,
  type ScrollSlideInProps,
};

export type ScrollRevealProps = ScrollSlideInProps;

/**
 * ScrollReveal — Alias of ScrollSlideIn so all existing section imports
 * automatically inherit the upgraded IntersectionObserver slide-in engine.
 */
export function ScrollReveal(props: ScrollRevealProps) {
  return <ScrollSlideIn {...props} />;
}

/**
 * HairlineDivider — Horizontal rule animating scaleX(0) -> scaleX(1)
 * from transform-origin: left as it enters view from either scroll direction.
 * Pass `accent` for section heading accent divider rules.
 */
export function HairlineDivider({
  className = '',
  delayMs = 0,
  accent = false,
}: {
  className?: string;
  delayMs?: number;
  accent?: boolean;
}) {
  const reduced = useReducedMotionPreference();
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState<boolean>(reduced);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);

  const cappedDelayMs = Math.min(Math.max(0, delayMs), MAX_STAGGER_DELAY_MS);

  useEffect(() => {
    if (reduced) {
      setInView(true);
      setIsAnimating(false);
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
          if (entry.intersectionRatio >= 0.12 || entry.intersectionRect.height >= 1) {
            setIsAnimating(true);
            setInView(true);
          }
        } else {
          setInView(false);
        }
      },
      { threshold: [0, 0.12], rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (!isAnimating) return;
    const timer = window.setTimeout(() => setIsAnimating(false), 550 + cappedDelayMs + 60);
    return () => window.clearTimeout(timer);
  }, [isAnimating, cappedDelayMs]);

  const ruleClasses = accent
    ? 'h-[2px] w-full origin-left bg-gradient-to-r from-[var(--accent)] via-[var(--accent-border)] to-[var(--border)]'
    : 'h-px w-full origin-left bg-[var(--border)]';

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`${ruleClasses} ${className}`}
      style={
        reduced
          ? undefined
          : {
              transform: inView ? 'scaleX(1)' : 'scaleX(0)',
              opacity: inView ? 1 : 0.2,
              transitionProperty: 'transform, opacity',
              transitionDuration: '520ms',
              transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
              transitionDelay: inView ? `${cappedDelayMs}ms` : '0ms',
              willChange: isAnimating ? 'transform, opacity' : 'auto',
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
          if (entry.intersectionRatio >= 0.12 || entry.intersectionRect.height >= 12) {
            setInView(true);
          }
        } else {
          setInView(false);
        }
      },
      { threshold: [0, 0.12], rootMargin: '0px 0px -40px 0px' }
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
  }, [inView, reduced, value, durationMs, parsed]);

  return (
    <span ref={ref} className={`font-mono-data tabular-nums ${className}`}>
      {displayText}
    </span>
  );
}

export default ScrollReveal;
