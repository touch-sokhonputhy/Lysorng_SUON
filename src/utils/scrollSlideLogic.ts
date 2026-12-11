export type ScrollDirection = 'up' | 'down' | 'left' | 'right';
export type HiddenEdge = 'below' | 'above';

export const MAX_STAGGER_DELAY_MS = 160;
export const STAGGER_STEP_MS = 45;
export const MIN_DURATION_MS = 320;
export const MAX_DURATION_MS = 450;
export const TALL_ELEMENT_VISIBLE_PX = 16;

export interface IntersectionSnapshot {
  isIntersecting: boolean;
  intersectionRatio: number;
  intersectionHeight: number;
  boundingTop: number;
  boundingBottom: number;
  rootTop: number;
  rootBottom: number;
}

export interface ScrollSlideState {
  isVisible: boolean;
  hiddenEdge: HiddenEdge;
}

export function getCappedStaggerMs(index: number, stepMs = STAGGER_STEP_MS): number {
  return Math.min(Math.max(0, index) * stepMs, MAX_STAGGER_DELAY_MS);
}

export function clampDurationMs(durationMs: number): number {
  return Math.min(MAX_DURATION_MS, Math.max(MIN_DURATION_MS, durationMs));
}

/**
 * Computes the next visibility and edge state from an IntersectionObserver entry.
 * Once an element becomes visible, it stays visible (`isVisible: true`) so scrolling
 * back up never hides content or causes blank/laggy cards.
 * For unseen elements approaching from either edge (e.g., jumping down the page and
 * then scrolling back up), any visible overlap (>= threshold or >= 16px) reveals immediately.
 */
export function resolveScrollSlideState(
  snapshot: IntersectionSnapshot,
  current: ScrollSlideState,
  threshold = 0.02
): ScrollSlideState {
  if (current.isVisible) {
    return current;
  }

  if (snapshot.isIntersecting) {
    const meetsThreshold =
      snapshot.intersectionRatio >= threshold ||
      snapshot.intersectionHeight >= TALL_ELEMENT_VISIBLE_PX;

    if (meetsThreshold) {
      const enteredFromAbove =
        snapshot.boundingTop < snapshot.rootTop && snapshot.boundingBottom <= snapshot.rootBottom;
      return {
        isVisible: true,
        hiddenEdge: enteredFromAbove ? 'above' : current.hiddenEdge,
      };
    }
    return current;
  }

  const rootMidpoint = (snapshot.rootTop + snapshot.rootBottom) / 2;
  const elementMidpoint = (snapshot.boundingTop + snapshot.boundingBottom) / 2;

  if (snapshot.boundingBottom <= snapshot.rootTop + 1 || elementMidpoint < rootMidpoint) {
    return { isVisible: false, hiddenEdge: 'above' };
  }

  return { isVisible: false, hiddenEdge: 'below' };
}

/**
 * Returns the effective slide direction and GPU-accelerated translate3d transform
 * for the hidden state. On mobile (< 768px), horizontal slides convert to clean
 * 12px vertical slides to eliminate any risk of horizontal overflow.
 */
export function computeHiddenTransform(
  direction: ScrollDirection,
  hiddenEdge: HiddenEdge,
  isMobile: boolean
): { effectiveDirection: ScrollDirection; transform: string } {
  const effectiveDirection: ScrollDirection =
    isMobile && (direction === 'left' || direction === 'right') ? 'up' : direction;

  const yOffset = isMobile ? 12 : 14;
  const xOffset = 18;

  if (effectiveDirection === 'left') {
    return {
      effectiveDirection,
      transform: `translate3d(-${xOffset}px, 0, 0)`,
    };
  }

  if (effectiveDirection === 'right') {
    return {
      effectiveDirection,
      transform: `translate3d(${xOffset}px, 0, 0)`,
    };
  }

  if (effectiveDirection === 'down') {
    return {
      effectiveDirection,
      transform:
        hiddenEdge === 'above'
          ? `translate3d(0, ${yOffset}px, 0)`
          : `translate3d(0, -${yOffset}px, 0)`,
    };
  }

  return {
    effectiveDirection: 'up',
    transform:
      hiddenEdge === 'above'
        ? `translate3d(0, -${yOffset}px, 0)`
        : `translate3d(0, ${yOffset}px, 0)`,
  };
}
