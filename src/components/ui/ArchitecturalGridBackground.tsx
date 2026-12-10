import React from 'react';

/**
 * Fixed full-viewport pure-CSS architectural grid background.
 * - Dark mode: deep obsidian (#070B0D / #0B0D12) canvas with diagonal emerald-teal
 *   top-right & bottom-left ambient glows and a tilted (-15deg) 48px 1px grid.
 * - Executive Light mode: crisp off-white (#F8FAFC) canvas with subtle mint-teal
 *   & soft slate corner washes and ultra-subtle 1px architectural grid lines.
 * - Uses fixed inset-0 -z-10 pointer-events-none overflow-hidden for 60fps scroll
 *   and zero horizontal overflow at any viewport size.
 */
export function ArchitecturalGridBackground() {
  return (
    <div
      aria-hidden="true"
      data-testid="architectural-grid-background"
      className="arch-bg-root fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none"
    >
      {/* Top-right emerald-teal / mint ambient glow */}
      <div className="arch-bg-glow-tr" />

      {/* Bottom-left deep teal / slate ambient glow */}
      <div className="arch-bg-glow-bl" />

      {/* Soft diagonal obsidian / clean center balance */}
      <div className="arch-bg-diagonal-core" />

      {/* Viewport-aligned radial/edge vignette mask over the oversized tilted (-15deg) 48px grid */}
      <div className="arch-bg-grid-vignette">
        <div
          data-testid="architectural-grid-layer"
          className="arch-bg-grid absolute inset-[-35%] -rotate-[15deg]"
        />
      </div>
    </div>
  );
}
