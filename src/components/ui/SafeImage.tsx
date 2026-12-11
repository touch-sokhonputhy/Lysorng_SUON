import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';

interface SafeImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  fallbackClassName?: string;
  loading?: 'lazy' | 'eager';
  fallbackLabel?: string;
}

/**
 * Resilient image wrapper that seamlessly cascades from a live hosted URL
 * to a local bundled fallback, and finally to a neutral styled frame if both fail
 * — guaranteeing zero broken image icons.
 */
export function SafeImage({
  src,
  fallbackSrc,
  alt,
  className = 'w-full h-full object-cover',
  fallbackClassName,
  loading = 'lazy',
  fallbackLabel,
}: SafeImageProps) {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'empty'>(() =>
    src ? 'primary' : fallbackSrc ? 'fallback' : 'empty'
  );

  useEffect(() => {
    setStage(src ? 'primary' : fallbackSrc ? 'fallback' : 'empty');
  }, [src, fallbackSrc]);

  if (stage === 'empty') {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[var(--raised)] text-[var(--muted)]"
      >
        <div className="w-10 h-10 rounded-[8px] border border-[var(--border-strong)] bg-[var(--panel)] flex items-center justify-center">
          <ImageOff className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
        </div>
        {fallbackLabel && (
          <span className="mt-2 font-mono-data text-[11px] text-[var(--muted)]">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  const activeSrc = stage === 'primary' ? src : fallbackSrc ?? '';
  const activeClass =
    stage === 'fallback' && fallbackClassName ? fallbackClassName : className;

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => {
        if (stage === 'primary' && fallbackSrc && fallbackSrc !== src) {
          setStage('fallback');
        } else {
          setStage('empty');
        }
      }}
      className={activeClass}
    />
  );
}
