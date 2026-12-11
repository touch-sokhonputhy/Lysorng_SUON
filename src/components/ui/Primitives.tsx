import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { Camera, Check, Moon, Sun, User, X } from 'lucide-react';
import { prefersReducedMotion } from '../../utils/device';
import {
  computeCardTiltAndSpotlight,
  computeStaggerDelay,
  splitTextForReveal,
  type ThemeMode,
} from '../../utils/portfolioLogic';
import { HairlineDivider } from './ScrollReveal';
import { ScrollSlideIn, type ScrollDirection } from './ScrollSlideIn';

export const EASE_PRODUCT = [0.22, 1, 0.36, 1] as const;

/* ============================================================================
   TextReveal — Masked Word / Line Slide-Up & Fade Reveal
   ============================================================================ */
interface TextRevealProps {
  text: string;
  as?: 'span' | 'div' | 'p';
  mode?: 'words' | 'line';
  delay?: number;
  staggerStep?: number;
  className?: string;
  immediate?: boolean;
}

export function TextReveal({
  text,
  as: Tag = 'span',
  mode = 'words',
  delay = 0,
  staggerStep = 0.032,
  className = '',
  immediate = false,
}: TextRevealProps) {
  const reduced = prefersReducedMotion();
  const containerRef = useRef<HTMLElement>(null);
  const inView = useInView(containerRef, { once: true, amount: 'some', margin: '120px 0px 80px 0px' });
  const [reached, setReached] = useState<boolean>(reduced || immediate);

  useEffect(() => {
    if (reduced || immediate || inView || reached) return;
    const el = containerRef.current;
    if (!el) return;
    const check = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= (window.innerHeight || 900) + 140) {
        setReached(true);
        return true;
      }
      return false;
    };
    if (check()) return;
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        if (check()) window.removeEventListener('scroll', onScroll);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reduced, immediate, inView, reached]);

  const shouldReveal = reduced || immediate || inView || reached;

  if (reduced) {
    return <Tag className={className}>{text}</Tag>;
  }

  if (mode === 'line') {
    return (
      <Tag
        ref={containerRef as React.RefObject<never>}
        className={`inline-block overflow-hidden align-bottom ${className}`}
      >
        <motion.span
          className="inline-block will-change-transform"
          initial={{ opacity: 0, y: '80%' }}
          animate={shouldReveal ? { opacity: 1, y: '0%' } : { opacity: 0, y: '80%' }}
          transition={{ duration: 0.36, delay, ease: EASE_PRODUCT }}
        >
          {text}
        </motion.span>
      </Tag>
    );
  }

  const tokens = splitTextForReveal(text);

  return (
    <Tag ref={containerRef as React.RefObject<never>} className={className}>
      {tokens.map((word, idx) => {
        const wordDelay = computeStaggerDelay(idx, delay, Math.min(staggerStep, 0.022), delay + 0.24);
        return (
          <React.Fragment key={`${word}-${idx}`}>
            <span className="inline-block overflow-hidden align-bottom pb-[0.06em]">
              <motion.span
                className="inline-block will-change-transform"
                initial={{ opacity: 0, y: '75%' }}
                animate={shouldReveal ? { opacity: 1, y: '0%' } : { opacity: 0, y: '75%' }}
                transition={{ duration: 0.34, delay: wordDelay, ease: EASE_PRODUCT }}
              >
                {word}
              </motion.span>
            </span>
            {idx < tokens.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
    </Tag>
  );
}

/* ============================================================================
   StaggerGroup & StaggerItem — Bi-Directional 70ms Stagger Reveal
   ============================================================================ */
interface StaggerGroupProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
  delayChildren?: number;
  as?: 'div' | 'ul' | 'ol';
  ariaLabel?: string;
  role?: string;
}

export function StaggerGroup({
  children,
  className = '',
  staggerDelay = 0.045,
  delayChildren = 0.01,
  as = 'div',
  ariaLabel,
  role,
}: StaggerGroupProps) {
  const reduced = prefersReducedMotion();
  const groupRef = useRef<HTMLDivElement>(null);
  const inView = useInView(groupRef, { once: true, amount: 0.02, margin: '120px 0px 80px 0px' });
  const [reached, setReached] = useState<boolean>(reduced);

  useEffect(() => {
    if (reduced || inView || reached) return;
    const el = groupRef.current;
    if (!el) return;
    const check = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= (window.innerHeight || 900) + 140) {
        setReached(true);
        return true;
      }
      return false;
    };
    if (check()) return;
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        if (check()) window.removeEventListener('scroll', onScroll);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reduced, inView, reached]);

  const MotionTag = as === 'ul' ? motion.ul : as === 'ol' ? motion.ol : motion.div;
  const isRevealed = reduced || inView || reached;

  return (
    <MotionTag
      ref={groupRef as React.RefObject<never>}
      aria-label={ariaLabel}
      role={role}
      initial={reduced ? 'visible' : 'hidden'}
      animate={isRevealed ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: reduced ? 0 : staggerDelay,
            delayChildren: reduced ? 0 : delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </MotionTag>
  );
}

interface StaggerItemProps {
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'li' | 'article';
}

export function StaggerItem({ children, className = '', as = 'div' }: StaggerItemProps) {
  const reduced = prefersReducedMotion();
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const MotionTag = as === 'li' ? motion.li : as === 'article' ? motion.article : motion.div;

  return (
    <MotionTag
      variants={{
        hidden: reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: isMobile ? 10 : 12 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.36, ease: EASE_PRODUCT },
        },
      }}
      className={className}
    >
      {children}
    </MotionTag>
  );
}

/* ============================================================================
   BentoTiltCard — Interactive Cursor Spotlight + Subtle 3D Tilt + Micro-Interactions
   ============================================================================ */
interface BentoTiltCardProps {
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'article';
  maxTiltDeg?: number;
  enableTilt?: boolean;
  dataTestId?: string;
}

export function BentoTiltCard({
  children,
  className = '',
  as: Tag = 'div',
  maxTiltDeg = 2.6,
  enableTilt = true,
  dataTestId,
}: BentoTiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = cardRef.current;
      if (!el || prefersReducedMotion()) return;
      const rect = el.getBoundingClientRect();
      const { spotX, spotY } = computeCardTiltAndSpotlight(
        e.clientX,
        e.clientY,
        rect,
        enableTilt ? maxTiltDeg : 0
      );
      el.style.setProperty('--spot-x', `${spotX}px`);
      el.style.setProperty('--spot-y', `${spotY}px`);
      el.style.setProperty('--spot-opacity', '1');
    },
    [enableTilt, maxTiltDeg]
  );

  const handlePointerLeave = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--spot-opacity', '0');
  }, []);

  return (
    <Tag
      ref={cardRef as React.RefObject<HTMLDivElement>}
      data-testid={dataTestId}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`spotlight-bento-card ${className}`}
    >
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </Tag>
  );
}

/* ============================================================================
   SectionHeading — Eyebrow + 16px Slide-Up Heading + Accent Hairline Divider
   ============================================================================ */
interface SectionHeadingProps {
  id?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  className?: string;
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  subtitle,
  rightSlot,
  className = '',
}: SectionHeadingProps) {
  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {eyebrow && (
            <p className="font-mono-data text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)] mb-1">
              {eyebrow}
            </p>
          )}
          <h2
            id={id}
            className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--text)]"
          >
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1.5 text-base text-[var(--muted)] max-w-[68ch] leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
      <HairlineDivider accent delayMs={70} />
    </div>
  );
}

/* ============================================================================
   Button — Executive Navy Primary (Light) / Emerald Primary (Dark)
   Minimum 44x44px touch target & visible focus-visible ring
   ============================================================================ */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const variantClasses =
    variant === 'primary'
      ? 'bg-[var(--cta-bg)] text-[var(--cta-text)] font-semibold border border-transparent hover:bg-[var(--cta-hover)]'
      : variant === 'secondary'
      ? 'bg-[var(--panel)] text-[var(--text)] font-medium border border-[var(--border-strong)] hover:bg-[var(--raised)] hover:border-[var(--accent-border)]'
      : 'bg-transparent text-[var(--muted)] font-medium border border-[var(--border)] hover:text-[var(--text)] hover:bg-[var(--raised)] hover:border-[var(--border-strong)]';

  const sizeClasses =
    size === 'sm'
      ? 'px-3.5 py-2 text-xs min-h-[44px] min-w-[44px]'
      : size === 'lg'
      ? 'px-5 py-2.5 text-sm min-h-[44px] min-w-[44px]'
      : 'px-4 py-2 text-sm min-h-[44px] min-w-[44px]';

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-[8px] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses} ${sizeClasses} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ============================================================================
   AssetImage — Resilient Photo Component with object-cover object-top
   ============================================================================ */
interface AssetImageProps {
  src: string;
  alt: string;
  variant?: 'portrait' | 'gallery' | 'lightbox';
  fallbackTitle: string;
  fallbackSubtitle?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

export function AssetImage({
  src,
  alt,
  variant = 'gallery',
  fallbackTitle,
  fallbackSubtitle,
  className = '',
  imgClassName = 'object-cover object-top',
  priority = false,
}: AssetImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    if (variant === 'portrait') {
      return (
        <div
          role="img"
          aria-label={alt}
          className={`w-full h-full flex flex-col items-center justify-center bg-[#0F2942] text-white select-none ${className}`}
        >
          <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight leading-none">SL</span>
          <span className="mt-1 font-mono-data text-[9px] text-slate-300 tracking-wide">
            Suon Lysorng
          </span>
        </div>
      );
    }

    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#0F2942] via-[#153657] to-[#0E3A47] text-white ${className}`}
      >
        <div className="w-11 h-11 rounded-[10px] border border-white/20 bg-white/10 flex items-center justify-center text-emerald-300">
          {variant === 'lightbox' ? (
            <User className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Camera className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
          )}
        </div>
        <p className="mt-3 text-sm font-semibold text-white max-w-[32ch] leading-snug">
          {fallbackTitle}
        </p>
        {fallbackSubtitle && (
          <p className="mt-1 text-xs text-slate-300 max-w-[38ch] leading-relaxed">
            {fallbackSubtitle}
          </p>
        )}
        <span className="mt-3 font-mono-data text-[10px] text-emerald-200/90 px-2.5 py-1 rounded bg-black/25 border border-white/10">
          {src}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full ${imgClassName} ${className}`}
    />
  );
}

/* ============================================================================
   MetricCount — Animated tabular-nums count-up on view (once)
   ============================================================================ */
interface MetricCountProps {
  value: number;
  suffix?: string;
  className?: string;
}

export function MetricCount({ value, suffix = '', className = '' }: MetricCountProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.05 });
  const [display, setDisplay] = useState<number>(value);

  useEffect(() => {
    if (!inView || prefersReducedMotion()) {
      setDisplay(value);
      return;
    }

    const duration = 700;
    let start: number | null = null;
    let rafId = 0;

    const tick = (now: number) => {
      if (start === null) start = now;
      const progress = Math.max(0, Math.min(1, (now - start) / duration));
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    setDisplay(0);
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, value]);

  return (
    <span ref={ref} className={`font-mono-data tabular-nums ${className}`}>
      {display.toLocaleString('en-US')}
      {suffix}
    </span>
  );
}

/* ============================================================================
   Reveal — Bi-Directional Executive ScrollSlideIn Wrapper (450–550ms)
   ============================================================================ */
interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  direction?: ScrollDirection;
  className?: string;
}

export function Reveal({ children, delay = 0, direction = 'up', className = '' }: RevealProps) {
  return (
    <ScrollSlideIn
      delayMs={Math.round(delay * 1000)}
      direction={direction}
      className={className}
    >
      {children}
    </ScrollSlideIn>
  );
}

/* ============================================================================
   Accessible Side Drawer (for Project Details)
   ============================================================================ */
interface SideDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function SideDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
}: SideDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      drawerRef.current?.querySelector<HTMLElement>('button')?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 bg-slate-950/60"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            ref={drawerRef}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: EASE_PRODUCT }}
            className="relative z-10 w-full max-w-xl h-full overflow-y-auto bg-[var(--panel)] border-l border-[var(--border-strong)] shadow-2xl flex flex-col"
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-6 py-4 bg-[var(--panel)] border-b border-[var(--border)]">
              <div className="min-w-0">
                {subtitle && (
                  <p className="font-mono-data text-[11px] text-[var(--accent-text)] mb-1">
                    {subtitle}
                  </p>
                )}
                <h3 className="text-lg font-semibold text-[var(--text)] leading-snug">
                  {title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={`Close ${title} details panel`}
                className="shrink-0 w-11 h-11 min-w-[44px] min-h-[44px] rounded-[8px] border border-[var(--border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)] transition-colors duration-200 cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>
            <div className="p-6 flex-1">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ============================================================================
   Accessible Modal (for Inline PDF Preview)
   ============================================================================ */
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-4xl',
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      dialogRef.current?.querySelector<HTMLElement>('button')?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 bg-slate-950/70"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: EASE_PRODUCT }}
            className={`relative z-10 w-full ${maxWidthClass} max-h-[88vh] overflow-y-auto rounded-[12px] bg-[var(--panel)] border border-[var(--border-strong)] shadow-2xl`}
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 px-5 py-4 bg-[var(--panel)] border-b border-[var(--border)]">
              <div className="min-w-0">
                {subtitle && (
                  <p className="font-mono-data text-[11px] text-[var(--muted)] mb-0.5">
                    {subtitle}
                  </p>
                )}
                <h3 className="text-base sm:text-lg font-semibold text-[var(--text)] leading-snug">
                  {title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={`Close ${title} modal`}
                className="shrink-0 w-11 h-11 min-w-[44px] min-h-[44px] rounded-[8px] border border-[var(--border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)] transition-colors duration-200 cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>
            <div className="p-5 sm:p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ============================================================================
   Toast Notification
   ============================================================================ */
export function Toast({
  message,
  onDismiss,
}: {
  message: string | null;
  onDismiss: () => void;
}) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.18 }}
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-[10px] bg-[var(--panel)] border border-[var(--border-strong)] shadow-xl max-w-sm"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[var(--accent)] text-white">
            <Check className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="text-sm text-[var(--text)]">{message}</span>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="ml-1 w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[8px] text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)] transition-colors duration-200 cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ============================================================================
   ThemeToggle (Light / Dark Mode with 44x44px Touch Target & Visible Focus Ring)
   ============================================================================ */
export function ThemeToggle({
  theme,
  onToggle,
}: {
  theme: ThemeMode;
  onToggle: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const isDark = theme === 'dark';
  const reduced = prefersReducedMotion();

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={
        isDark
          ? 'Switch to Executive Light theme (currently Dark mode)'
          : 'Switch to Dark theme (currently Executive Light mode)'
      }
      title={isDark ? 'Switch to Executive Light theme' : 'Switch to Dark theme'}
      className="theme-toggle-bloom-btn w-11 h-11 min-w-[44px] min-h-[44px] rounded-[8px] border border-[var(--border)] bg-[var(--panel)] text-[var(--text)] hover:bg-[var(--raised)] hover:border-[var(--accent-border)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] flex items-center justify-center cursor-pointer shrink-0"
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="sun"
            initial={reduced ? false : { opacity: 0, rotate: -75 }}
            animate={{ opacity: 1, rotate: 0 }}
            exit={reduced ? undefined : { opacity: 0, rotate: 75 }}
            transition={{ duration: 0.24, ease: EASE_PRODUCT }}
            className="inline-flex items-center justify-center"
          >
            <Sun className="w-5 h-5 text-emerald-400" strokeWidth={1.75} aria-hidden="true" />
          </motion.span>
        ) : (
          <motion.span
            key="moon"
            initial={reduced ? false : { opacity: 0, rotate: 75 }}
            animate={{ opacity: 1, rotate: 0 }}
            exit={reduced ? undefined : { opacity: 0, rotate: -75 }}
            transition={{ duration: 0.24, ease: EASE_PRODUCT }}
            className="inline-flex items-center justify-center"
          >
            <Moon className="w-5 h-5 text-[#0F2942]" strokeWidth={1.75} aria-hidden="true" />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
