import React, { useCallback, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { IDENTITY, PROFILE_IMG, SOCIAL_LINKS, TOOLS_STRIP } from '../../data/content';
import { prefersReducedMotion } from '../../utils/device';
import { isPlaceholderUrl, type ThemeMode } from '../../utils/portfolioLogic';
import { HeroReportCanvas } from '../charts/HeroReportCanvas';
import { HeroFloatingPolyhedrons } from '../three/HeroFloatingPolyhedrons';
import { SlBrandLogo, TECH_ICONS } from '../ui/BrandIcons';
import { Button } from '../ui/Primitives';

interface HeroSectionProps {
  theme: ThemeMode;
  onDownloadCv: () => void;
  onViewProjects: () => void;
  onNotify?: (message: string) => void;
}

export function HeroSection({
  theme,
  onDownloadCv,
  onViewProjects,
  onNotify,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pointerNdcRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [portraitError, setPortraitError] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const showPortrait = !isPlaceholderUrl(PROFILE_IMG) && !portraitError;

  const handleHeroPointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;
    const rect = el.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    el.style.setProperty('--hero-spot-x', `${x}px`);
    el.style.setProperty('--hero-spot-y', `${y}px`);
    el.style.setProperty('--hero-spot-opacity', '0.95');

    const safeW = Math.max(1, rect.width);
    const safeH = Math.max(1, rect.height);
    pointerNdcRef.current = {
      x: Math.max(-1, Math.min(1, (x / safeW) * 2 - 1)),
      y: Math.max(-1, Math.min(1, -((y / safeH) * 2 - 1))),
    };
  }, []);

  const handleHeroPointerLeave = useCallback(() => {
    const el = sectionRef.current;
    if (!el) return;
    el.style.setProperty('--hero-spot-opacity', '0.55');
    pointerNdcRef.current = { x: 0, y: 0 };
  }, []);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(IDENTITY.email);
      setCopiedEmail(true);
      onNotify?.(`Copied ${IDENTITY.email} to clipboard.`);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      onNotify?.(`Email: ${IDENTITY.email}`);
    }
  }, [onNotify]);

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label="Overview"
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      className="relative overflow-x-clip pt-6 pb-10 sm:pt-10 sm:pb-16 lg:pt-12 lg:pb-18"
    >
      {/* Clean Subtle Ambient Glow, Architectural Grid & Perimeter 3D Polyhedrons */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        <div data-testid="hero-cursor-spotlight" className="hero-cursor-spotlight" />

        <div
          className="absolute -top-36 left-1/4 h-[520px] w-[780px] rounded-full opacity-25 blur-3xl"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(circle, rgba(16, 185, 129, 0.22) 0%, rgba(15, 41, 66, 0.12) 48%, transparent 75%)'
                : 'radial-gradient(circle, rgba(16, 185, 129, 0.14) 0%, rgba(15, 41, 66, 0.06) 48%, transparent 75%)',
          }}
        />
        <div
          className="absolute -bottom-40 right-10 h-[460px] w-[660px] rounded-full opacity-20 blur-3xl"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(circle, rgba(56, 189, 248, 0.16) 0%, rgba(16, 185, 129, 0.08) 50%, transparent 75%)'
                : 'radial-gradient(circle, rgba(15, 41, 66, 0.08) 0%, rgba(16, 185, 129, 0.06) 50%, transparent 75%)',
          }}
        />

        {/* Subtle Architectural Grid */}
        <div className="absolute inset-0 bi-grid-bg opacity-35 dark:opacity-45" />

        {/* Lightweight Interactive 3D Floating Polyhedrons Along Outer Perimeter */}
        <HeroFloatingPolyhedrons theme={theme} pointerNdcRef={pointerNdcRef} />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Cohesive Executive Header & Primary Actions */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              {/* Unified Executive Portrait + Name + Role Header (Immediate First Paint + Subtle Stagger) */}
              <div
                data-testid="hero-executive-portrait-card"
                className="hero-stagger-1 flex items-center gap-4 sm:gap-5"
              >
                {/* Transparent Studio Portrait Over Clean White Studio Frame */}
                <div
                  data-testid="hero-studio-portrait-frame"
                  className="group relative h-24 w-24 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-[14px] border border-[var(--border-strong)] ring-1 ring-black/5 dark:ring-white/15 bg-white shadow-md transition-colors duration-200 hover:border-[var(--accent-border)]"
                >
                  {showPortrait ? (
                    <img
                      src={PROFILE_IMG}
                      alt={`Portrait of ${IDENTITY.name} — ${IDENTITY.heroTitle} at Comin Asia and IFA in Phnom Penh, Cambodia`}
                      referrerPolicy="no-referrer"
                      onError={() => setPortraitError(true)}
                      className="relative z-10 h-full w-full bg-white object-contain object-bottom pt-1 transition-opacity duration-200"
                    />
                  ) : (
                    <div className="relative z-10 flex h-full w-full items-center justify-center">
                      <SlBrandLogo className="h-12 w-12" />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-mono-data text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                    Finance · BI · SAP B1
                  </p>
                  <h1 className="mt-1 text-[clamp(1.9rem,3.6vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[var(--text)]">
                    {IDENTITY.name}
                  </h1>
                  <p className="mt-1.5 text-sm font-medium text-[var(--muted)] leading-snug">
                    Finance Data Analyst, Comin Asia · Lecturer, IFA
                  </p>
                </div>
              </div>

              {/* High-Impact Single-Line Positioning (Immediate First Paint, 16px+ body, 1.65 line-height) */}
              <p className="hero-stagger-2 mt-4 text-base leading-[1.65] text-[var(--muted)] max-w-[44ch]">
                Turning complex financial data into automated enterprise systems.
              </p>

              {/* Single-Line Credentials & Location Metadata */}
              <div className="hero-stagger-2 mt-4 pt-3.5 border-t border-[var(--border)] flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-data text-xs text-[var(--muted)]">
                <span className="inline-flex items-center gap-1.5 text-[var(--text)]">
                  <MapPin className="w-4 h-4 text-[var(--accent-text)]" strokeWidth={1.6} aria-hidden="true" />
                  <span>{IDENTITY.location}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[var(--text)]">
                  <ShieldCheck className="w-4 h-4 text-[var(--data-green)]" strokeWidth={1.7} aria-hidden="true" />
                  <span>ACCA / FIA (FA1)</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>BSc SME Management</span>
              </div>

              {/* Primary CTAs */}
              <div className="hero-stagger-3 mt-5 flex flex-wrap items-center gap-3">
                <Button variant="primary" size="lg" onClick={onDownloadCv}>
                  <Download className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>{IDENTITY.primaryCtaLabel}</span>
                </Button>

                <Button variant="secondary" size="lg" onClick={onViewProjects}>
                  <span>View Projects</span>
                  <ArrowUpRight className="w-4 h-4 text-[var(--muted)]" strokeWidth={1.6} aria-hidden="true" />
                </Button>
              </div>

              {/* Compact Quick-Links Row with 44x44px Touch Targets & Descriptive aria-labels */}
              <div
                data-testid="hero-quick-links"
                className="hero-stagger-3 mt-4 flex flex-wrap items-center gap-2"
              >
                {SOCIAL_LINKS.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${IDENTITY.name}'s ${link.label} profile in a new tab`}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3 py-2 rounded-[8px] border border-[var(--border)] bg-[var(--panel)] hover:border-[var(--accent-border)] hover:bg-[var(--raised)] font-mono-data text-xs font-medium text-[var(--text)] transition-colors duration-200 cursor-pointer"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--muted)]" strokeWidth={1.6} aria-hidden="true" />
                  </a>
                ))}

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label={`Copy email address ${IDENTITY.email} to clipboard`}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3 py-2 rounded-[8px] border border-[var(--border)] bg-[var(--panel)] hover:border-[var(--accent-border)] hover:bg-[var(--raised)] font-mono-data text-xs font-medium text-[var(--text)] transition-all duration-200 active:scale-[0.98] cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--data-green)]" strokeWidth={2} aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Mail className="w-3.5 h-3.5 text-[var(--accent-text)]" strokeWidth={1.6} aria-hidden="true" />
                      <span>{IDENTITY.email}</span>
                      <Copy className="w-3.5 h-3.5 text-[var(--muted)]" strokeWidth={1.6} aria-hidden="true" />
                    </>
                  )}
                </button>

                <a
                  href={IDENTITY.phoneHref}
                  aria-label={`Call ${IDENTITY.name} at ${IDENTITY.phoneDisplay}`}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-3 py-2 rounded-[8px] border border-[var(--border)] bg-[var(--panel)] hover:border-[var(--accent-border)] hover:bg-[var(--raised)] font-mono-data text-xs font-medium text-[var(--text)] transition-colors duration-200 cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5 text-[var(--accent-text)]" strokeWidth={1.6} aria-hidden="true" />
                  <span>{IDENTITY.phoneDisplay}</span>
                </a>
              </div>
            </div>

            {/* Single Clean Core Stack Row */}
            <div className="hero-stagger-4 mt-6 pt-4 border-t border-[var(--border)]">
              <div className="font-mono-data text-[11px] uppercase tracking-wider text-[var(--muted)] mb-2">
                Core Stack
              </div>
              <ul
                aria-label="Core finance and business intelligence tools"
                className="flex flex-wrap gap-1.5"
              >
                {TOOLS_STRIP.map((tool) => (
                  <li key={tool.id}>
                    <div
                      title={`${tool.name} — ${tool.category}`}
                      className="group inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] hover:border-[var(--accent-border)] hover:bg-[var(--raised)]/60 transition-colors duration-200"
                    >
                      <span
                        className="text-[var(--muted)] transition-colors duration-200 group-hover:text-[var(--brand)] shrink-0 flex items-center"
                        style={{ ['--brand' as string]: tool.brandColor }}
                      >
                        {TECH_ICONS[tool.iconKey].render('w-4 h-4')}
                      </span>
                      <span className="text-xs font-medium text-[var(--text)] leading-none">
                        {tool.name}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Interactive Power BI Executive Console */}
          <div className="hero-stagger-2 lg:col-span-7">
            <HeroReportCanvas theme={theme} />
          </div>
        </div>
      </div>
    </section>
  );
}
