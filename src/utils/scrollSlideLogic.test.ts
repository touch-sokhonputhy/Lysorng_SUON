import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampDurationMs,
  computeHiddenTransform,
  getCappedStaggerMs,
  MAX_STAGGER_DELAY_MS,
  resolveScrollSlideState,
  type ScrollSlideState,
} from './scrollSlideLogic';

test('getCappedStaggerMs applies 70ms increments and caps at 280ms', () => {
  assert.equal(getCappedStaggerMs(0), 0);
  assert.equal(getCappedStaggerMs(1), 70);
  assert.equal(getCappedStaggerMs(2), 140);
  assert.equal(getCappedStaggerMs(4), 280);
  assert.equal(getCappedStaggerMs(10), MAX_STAGGER_DELAY_MS);
  assert.equal(getCappedStaggerMs(-3), 0);
});

test('clampDurationMs keeps durations within the crisp 450ms–550ms window', () => {
  assert.equal(clampDurationMs(200), 450);
  assert.equal(clampDurationMs(500), 500);
  assert.equal(clampDurationMs(900), 550);
});

test('resolveScrollSlideState supports smooth bi-directional scroll down and scroll back up', () => {
  const initial: ScrollSlideState = { isVisible: false, hiddenEdge: 'below' };

  // 1. Scroll down: card enters viewport with >= 12% intersection
  const enteredFromBelow = resolveScrollSlideState(
    {
      isIntersecting: true,
      intersectionRatio: 0.25,
      intersectionHeight: 90,
      boundingTop: 720,
      boundingBottom: 1080,
      rootTop: 0,
      rootBottom: 860,
    },
    initial,
    0.12
  );
  assert.deepEqual(enteredFromBelow, { isVisible: true, hiddenEdge: 'below' });

  // 2. Scroll down past card: exits above viewport -> resets to hidden at top edge ('above')
  const exitedAbove = resolveScrollSlideState(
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
    0.12
  );
  assert.deepEqual(exitedAbove, { isVisible: false, hiddenEdge: 'above' });

  // 3. Scroll back UP: card re-enters from top -> smoothly becomes visible again
  const reEnteredFromAbove = resolveScrollSlideState(
    {
      isIntersecting: true,
      intersectionRatio: 0.2,
      intersectionHeight: 72,
      boundingTop: -288,
      boundingBottom: 72,
      rootTop: 0,
      rootBottom: 860,
    },
    exitedAbove,
    0.12
  );
  assert.deepEqual(reEnteredFromAbove, { isVisible: true, hiddenEdge: 'above' });

  // 4. Keep scrolling UP past card: exits below viewport -> resets to hidden at bottom edge ('below')
  const exitedBelow = resolveScrollSlideState(
    {
      isIntersecting: false,
      intersectionRatio: 0,
      intersectionHeight: 0,
      boundingTop: 880,
      boundingBottom: 1240,
      rootTop: 0,
      rootBottom: 860,
    },
    reEnteredFromAbove,
    0.12
  );
  assert.deepEqual(exitedBelow, { isVisible: false, hiddenEdge: 'below' });
});

test('resolveScrollSlideState prevents boundary flicker and ensures tall sections always reveal', () => {
  // Partially intersecting below threshold while already visible -> stays visible (no jitter)
  const stayVisible = resolveScrollSlideState(
    {
      isIntersecting: true,
      intersectionRatio: 0.05,
      intersectionHeight: 20,
      boundingTop: 840,
      boundingBottom: 1240,
      rootTop: 0,
      rootBottom: 860,
    },
    { isVisible: true, hiddenEdge: 'below' },
    0.12
  );
  assert.equal(stayVisible.isVisible, true);

  // Tall card/section (e.g. 1400px tall on mobile) with ratio 0.06 but 84px visible -> reveals cleanly
  const tallRevealed = resolveScrollSlideState(
    {
      isIntersecting: true,
      intersectionRatio: 0.06,
      intersectionHeight: 84,
      boundingTop: 720,
      boundingBottom: 2120,
      rootTop: 0,
      rootBottom: 804,
    },
    { isVisible: false, hiddenEdge: 'below' },
    0.12
  );
  assert.equal(tallRevealed.isVisible, true);
});

test('computeHiddenTransform adapts desktop directional slides and converts lateral slides to upward on mobile', () => {
  // Desktop vertical bi-directional
  assert.deepEqual(computeHiddenTransform('up', 'below', false), {
    effectiveDirection: 'up',
    transform: 'translate3d(0, 16px, 0)',
  });
  assert.deepEqual(computeHiddenTransform('up', 'above', false), {
    effectiveDirection: 'up',
    transform: 'translate3d(0, -16px, 0)',
  });

  // Desktop lateral slides
  assert.deepEqual(computeHiddenTransform('left', 'below', false), {
    effectiveDirection: 'left',
    transform: 'translate3d(-20px, 0, 0)',
  });
  assert.deepEqual(computeHiddenTransform('right', 'below', false), {
    effectiveDirection: 'right',
    transform: 'translate3d(20px, 0, 0)',
  });

  // Mobile (< 768px) converts left/right to clean 12px vertical slide (zero horizontal overflow)
  assert.deepEqual(computeHiddenTransform('left', 'below', true), {
    effectiveDirection: 'up',
    transform: 'translate3d(0, 12px, 0)',
  });
  assert.deepEqual(computeHiddenTransform('right', 'above', true), {
    effectiveDirection: 'up',
    transform: 'translate3d(0, -12px, 0)',
  });
});
