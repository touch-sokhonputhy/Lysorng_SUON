import React from 'react';

/**
 * Living Architectural Grid Background (Pure CSS, GPU-Accelerated, 60fps).
 * - Gentle continuous grid drift on a seamless 24s loop (translate3d 0 -> 48px).
 * - Four faint horizontal & vertical data-signal beams gliding along grid axes
 *   like live financial/BI data pipelines.
 * - Radial vignette mask keeps central typography & white cards 100% crisp.
 * - Completely pauses all motion under `prefers-reduced-motion: reduce`.
 */
export function ArchitecturalGridBackground() {
  return (
    <div
      aria-hidden="true"
      data-testid="architectural-grid-background"
      className="arch-bg-root fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none"
    >
      {/* Subtle ambient corner balance */}
      <div className="arch-bg-glow-tr" />
      <div className="arch-bg-glow-bl" />

      {/* Radial vignette mask keeping edges and center text ultra-legible */}
      <div className="arch-bg-grid-vignette">
        {/* Continuously drifting 48px architectural grid */}
        <div
          data-testid="architectural-grid-layer"
          className="arch-bg-grid arch-grid-drift absolute -inset-[96px]"
        />

        {/* Subtle moving financial/BI data-signal beams aligned to grid lines */}
        <div data-testid="architectural-grid-beams" className="absolute inset-0 overflow-hidden">
          <span className="arch-signal-h arch-signal-h--1" />
          <span className="arch-signal-h arch-signal-h--2" />
          <span className="arch-signal-v arch-signal-v--1" />
          <span className="arch-signal-v arch-signal-v--2" />
        </div>
      </div>
    </div>
  );
}
