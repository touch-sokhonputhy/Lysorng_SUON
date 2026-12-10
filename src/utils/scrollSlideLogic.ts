export type ScrollDirection = 'up' | 'down' | 'left' | 'right';
export type HiddenEdge = 'below' | 'above';

export const MAX_STAGGER_DELAY_MS = 280;
export const STAGGER_STEP_MS = 70;
export const MIN_DURATION_MS = 450;
export const MAX_DURATION_MS = 550;
export const TALL_ELEMENT_VISIBLE_PX = 64;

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
 * Designed for use with `threshold: [0, threshold]` so that:
 * - Entering above the threshold (or showing >= 64px for tall sections/cards) reveals the element.
 * - Fully exiting the root bounds (`!isIntersecting`) deterministically resets `isVisible` to false
 *   and records whether the element exited out the top (`above`) or bottom (`below`), enabling smooth
 *   bi-directional slide-in animations when scrolling either down or back up.
 * - Staying partially intersecting between 0 and `threshold` preserves the current state to prevent
 *   boundary jitter.
 */
export function resolveScrollSlideState(
  snapshot: IntersectionSnapshot,
  current: ScrollSlideState,
  threshold = 0.12
): ScrollSlideState {
  if (snapshot.isIntersecting) {
    const meetsThreshold =
      snapshot.intersectionRatio >= threshold ||
      snapshot.intersectionHeight >= TALL_ELEMENT_VISIBLE_PX;

    if (meetsThreshold) {
      return { isVisible: true, hiddenEdge: current.hiddenEdge };
    }
    return current;
  }

  // Element has fully exited the observed root bounds (intersectionRatio === 0).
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

  const yOffset = isMobile ? 12 : 16;
  const xOffset = 20;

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

  // Default 'up': slides upward from below when scrolling down, and gently downward from above when scrolling back up
  return {
    effectiveDirection: 'up',
    transform:
      hiddenEdge === 'above'
        ? `translate3d(0, -${yOffset}px, 0)`
        : `translate3d(0, ${yOffset}px, 0)`,
  };
}
