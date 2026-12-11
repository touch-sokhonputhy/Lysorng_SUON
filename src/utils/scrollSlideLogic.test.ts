import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampDurationMs,
  computeHiddenTransform,
  getCappedStaggerMs,
  MAX_DURATION_MS,
  MAX_STAGGER_DELAY_MS,
  MIN_DURATION_MS,
  resolveScrollSlideState,
  type ScrollSlideState,
} from './scrollSlideLogic';

test('getCappedStaggerMs applies 45ms increments and caps at 160ms', () => {
  assert.equal(getCappedStaggerMs(0), 0);
  assert.equal(getCappedStaggerMs(1), 45);
  assert.equal(getCappedStaggerMs(2), 90);
  assert.equal(getCappedStaggerMs(4), MAX_STAGGER_DELAY_MS);
  assert.equal(getCappedStaggerMs(10), MAX_STAGGER_DELAY_MS);
  assert.equal(getCappedStaggerMs(-3), 0);
});

test('clampDurationMs keeps durations within the responsive 320ms–450ms window', () => {
  assert.equal(clampDurationMs(120), MIN_DURATION_MS);
  assert.equal(clampDurationMs(380), 380);
  assert.equal(clampDurationMs(900), MAX_DURATION_MS);
});

test('resolveScrollSlideState stays visible once revealed (never hides on scroll-up) and handles direct scroll-up entry', () => {
  const initial: ScrollSlideState = { isVisible: false, hiddenEdge: 'below' };

  // 1. Scroll down: card enters viewport -> revealed
  const enteredFromBelow = resolveScrollSlideState(
    {
      isIntersecting: true,
      intersectionRatio: 0.2,
      intersectionHeight: 72,
      boundingTop: 720,
      boundingBottom: 1080,
      rootTop: 0,
      rootBottom: 860,
    },
    initial,
    0.02
  );
  assert.deepEqual(enteredFromBelow, { isVisible: true, hiddenEdge: 'below' });

  // 2. Scroll down past card: remains visible so scrolling back up shows data immediately with 0 lag
  const stayedVisibleAfterExit = resolveScrollSlideState(
    {
      isIntersecting: false,
      intersectionRatio: 0,
      intersectionHeight: 0,
      boundingTop: -360,
      boundingBottom: -10,
      rootTop: 0,
      rootBottom: 860,
    },
    enteredFromBelow,
    0.02
  );
  assert.deepEqual(stayedVisibleAfterExit, { isVisible: true, hiddenEdge: 'below' });

  // 3. Unseen element loaded above viewport -> tracks above edge until scrolled up into view
  const unseenAbove = resolveScrollSlideState(
    {
      isIntersecting: false,
      intersectionRatio: 0,
      intersectionHeight: 0,
      boundingTop: -500,
      boundingBottom: -150,
      rootTop: 0,
      rootBottom: 860,
    },
    initial,
    0.02
  );
  assert.deepEqual(unseenAbove, { isVisible: false, hiddenEdge: 'above' });

  // 4. Scroll back UP: unseen element crosses top root bound -> immediately reveals from above
  const reEnteredFromAbove = resolveScrollSlideState(
    {
      isIntersecting: true,
      intersectionRatio: 0.08,
      intersectionHeight: 28,
      boundingTop: -220,
      boundingBottom: 28,
      rootTop: 0,
      rootBottom: 860,
    },
    unseenAbove,
    0.02
  );
  assert.deepEqual(reEnteredFromAbove, { isVisible: true, hiddenEdge: 'above' });
});

test('resolveScrollSlideState ensures tall sections reveal immediately on partial overlap', () => {
  const tallRevealed = resolveScrollSlideState(
    {
      isIntersecting: true,
      intersectionRatio: 0.015,
      intersectionHeight: 22,
      boundingTop: 780,
      boundingBottom: 2280,
      rootTop: 0,
      rootBottom: 804,
    },
    { isVisible: false, hiddenEdge: 'below' },
    0.02
  );
  assert.equal(tallRevealed.isVisible, true);
});

test('computeHiddenTransform adapts desktop directional slides and converts lateral slides to upward on mobile', () => {
  assert.deepEqual(computeHiddenTransform('up', 'below', false), {
    effectiveDirection: 'up',
    transform: 'translate3d(0, 14px, 0)',
  });
  assert.deepEqual(computeHiddenTransform('up', 'above', false), {
    effectiveDirection: 'up',
    transform: 'translate3d(0, -14px, 0)',
  });

  assert.deepEqual(computeHiddenTransform('left', 'below', false), {
    effectiveDirection: 'left',
    transform: 'translate3d(-18px, 0, 0)',
  });
  assert.deepEqual(computeHiddenTransform('right', 'below', false), {
    effectiveDirection: 'right',
    transform: 'translate3d(18px, 0, 0)',
  });

  assert.deepEqual(computeHiddenTransform('left', 'below', true), {
    effectiveDirection: 'up',
    transform: 'translate3d(0, 12px, 0)',
  });
  assert.deepEqual(computeHiddenTransform('right', 'above', true), {
    effectiveDirection: 'up',
    transform: 'translate3d(0, -12px, 0)',
  });
});
