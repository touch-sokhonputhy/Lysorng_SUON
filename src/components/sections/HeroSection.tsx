import React, { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Building2, Download, GraduationCap, MapPin, ShieldCheck } from 'lucide-react';
import { IDENTITY, PROFILE_IMG, TOOLS_STRIP } from '../../data/content';
import { prefersReducedMotion } from '../../utils/device';
import { isPlaceholderUrl, type ThemeMode } from '../../utils/portfolioLogic';
import { HeroReportCanvas } from '../charts/HeroReportCanvas';
import { HeroFloatingPolyhedrons } from '../three/HeroFloatingPolyhedrons';
import { SlBrandLogo, TECH_ICONS } from '../ui/BrandIcons';
import {
  BentoTiltCard,
  Button,
  EASE_PRODUCT,
  StaggerGroup,
  StaggerItem,
  TextReveal,
} from '../ui/Primitives';

interface HeroSectionProps {
  theme: ThemeMode;
  onDownloadCv: () => void;
  onViewProjects: () => void;
}

export function HeroSection({ theme, onDownloadCv, onViewProjects }: HeroSectionProps) {
  const reduced = prefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const pointerNdcRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [portraitError, setPortraitError] = useState(false);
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

  const enter = (delay: number) =>
    reduced
      ? { initial: { opacity: 1 }, animate: { opacity: 1 } }
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.42, delay, ease: EASE_PRODUCT },
        };

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label="Overview"
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      className="relative overflow-hidden pt-8 pb-14 sm:pt-12 sm:pb-18 lg:pt-14 lg:pb-20 border-b border-[var(--border)]"
    >
      {/* Realistic 3D Architectural BI Command Studio Background Layer + Interactive Cursor Spotlight + Three.js Floating Polyhedrons */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {/* Interactive Cursor-Following Spotlight */}
        <div data-testid="hero-cursor-spotlight" className="hero-cursor-spotlight" />

        {/* Lightweight Three.js Interactive Floating 3D Geometric Polyhedrons */}
        <HeroFloatingPolyhedrons theme={theme} pointerNdcRef={pointerNdcRef} />

        {/* Architectural Studio Spotlight & Rim Glow */}
        <div
          className="absolute -top-36 left-1/4 h-[520px] w-[780px] rounded-full opacity-30 blur-3xl"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(circle, rgba(16, 185, 129, 0.24) 0%, rgba(15, 41, 66, 0.14) 48%, transparent 75%)'
                : 'radial-gradient(circle, rgba(16, 185, 129, 0.16) 0%, rgba(15, 41, 66, 0.08) 48%, transparent 75%)',
          }}
        />
        <div
          className="absolute -bottom-40 right-10 h-[480px] w-[680px] rounded-full opacity-25 blur-3xl"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(circle, rgba(56, 189, 248, 0.18) 0%, rgba(16, 185, 129, 0.1) 50%, transparent 75%)'
                : 'radial-gradient(circle, rgba(15, 41, 66, 0.1) 0%, rgba(16, 185, 129, 0.08) 50%, transparent 75%)',
          }}
        />

        {/* Perspective 3D Architectural Studio Floor & Data Grid SVG */}
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.22] dark:opacity-[0.28]"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          viewBox="0 0 1440 800"
        >
          <defs>
            <linearGradient id="heroArchLine" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.05" />
              <stop offset="55%" stopColor="#10B981" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#0F2942" stopOpacity="0.4" />
            </linearGradient>
          </defs>
          {/* Perspective converging 3D room lines */}
          <path
            d="M720 260 L0 780 M720 260 L240 800 M720 260 L480 800 M720 260 L720 800 M720 260 L960 800 M720 260 L1200 800 M720 260 L1440 780"
            stroke="url(#heroArchLine)"
            strokeWidth="1"
          />
          {/* Horizontal depth planes */}
          <line x1="0" y1="380" x2="1440" y2="380" stroke="#10B981" strokeOpacity="0.14" strokeWidth="1" />
          <line x1="0" y1="470" x2="1440" y2="470" stroke="#10B981" strokeOpacity="0.18" strokeWidth="1" />
          <line x1="0" y1="580" x2="1440" y2="580" stroke="#10B981" strokeOpacity="0.22" strokeWidth="1" />
          <line x1="0" y1="710" x2="1440" y2="710" stroke="#10B981" strokeOpacity="0.28" strokeWidth="1" />
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Executive Portrait Identity & Primary Actions */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              {/* Home Page Executive Headshot & Verified Identity Card with Bento Tilt + Spotlight */}
              <motion.div {...enter(0)} className="mb-5">
                <BentoTiltCard
                  dataTestId="hero-executive-portrait-card"
                  maxTiltDeg={2.4}
                  className="p-3.5"
                >
                  <div className="flex items-center gap-4">
                    <div className="group relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-[10px] border-2 border-[#10B981] bg-[var(--raised)] shadow-md">
                      {showPortrait ? (
                        <img
                          src={PROFILE_IMG}
                          alt={`${IDENTITY.name} — ${IDENTITY.heroTitle}`}
                          onError={() => setPortraitError(true)}
                          className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <SlBrandLogo className="h-12 w-12" />
                        </div>
                      )}
                      <span
                        title="Active Executive Portfolio"
                        className="absolute bottom-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-[#10B981] ring-2 ring-[var(--panel)]"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <SlBrandLogo className="h-5 w-5 shrink-0" />
                        <span className="font-mono-data text-[10px] font-semibold uppercase tracking-wider text-[#10B981]">
                          Finance &amp; BI Specialist
                        </span>
                      </div>

                      <div className="mt-1 text-base sm:text-lg font-bold tracking-[-0.02em] text-[var(--text)] truncate">
                        {IDENTITY.name}
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono-data text-[10px] text-[var(--muted)]">
                        <span className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--border)] bg-[var(--raised)] px-1.5 py-0.5 text-[var(--text)]">
                          <Building2 className="h-3 w-3 text-[#10B981]" strokeWidth={1.6} />
                          <span>Comin Asia</span>
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--border)] bg-[var(--raised)] px-1.5 py-0.5 text-[var(--text)]">
                          <GraduationCap className="h-3 w-3 text-[#10B981]" strokeWidth={1.6} />
                          <span>Lecturer, IFA</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </BentoTiltCard>
              </motion.div>

              <p className="font-mono-data text-xs font-medium text-[var(--accent-text)] mb-2.5">
                <TextReveal text={IDENTITY.heroTitle} mode="words" delay={0.04} staggerStep={0.028} immediate />
              </p>

              <h1 className="text-[clamp(2.15rem,4.2vw,3.1rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[var(--text)]">
                <TextReveal text={IDENTITY.name} mode="words" delay={0.08} staggerStep={0.055} immediate />
              </h1>

              <p className="mt-3.5 text-[0.96rem] leading-[1.6] text-[var(--muted)] max-w-[52ch]">
                <TextReveal
                  text={IDENTITY.valueStatement}
                  mode="words"
                  delay={0.14}
                  staggerStep={0.014}
                  immediate
                />
              </p>

              {/* Credentials & Location Row */}
              <motion.div
                {...enter(0.2)}
                className="mt-4 pt-3.5 border-t border-[var(--border)] flex flex-wrap items-center gap-x-2.5 gap-y-1.5 font-mono-data text-xs text-[var(--muted)]"
              >
                <span className="inline-flex items-center gap-1.5 text-[var(--text)]">
                  <MapPin className="w-3.5 h-3.5 text-[var(--accent-text)]" strokeWidth={1.5} aria-hidden="true" />
                  <span>{IDENTITY.location}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[var(--text)]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" strokeWidth={1.6} aria-hidden="true" />
                  <span>ACCA / FIA (FA1 passed)</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>BSc SME Management</span>
              </motion.div>

              {/* CTAs */}
              <motion.div
                {...enter(0.24)}
                className="mt-5 flex flex-wrap items-center gap-3"
              >
                <Button variant="primary" size="lg" onClick={onDownloadCv}>
                  <Download className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>{IDENTITY.primaryCtaLabel}</span>
                </Button>

                <Button variant="secondary" size="lg" onClick={onViewProjects}>
                  <span>View Projects</span>
                  <ArrowUpRight className="w-4 h-4 text-[var(--muted)]" strokeWidth={1.5} aria-hidden="true" />
                </Button>
              </motion.div>
            </div>

            {/* Verified Tools Strip with Scroll-Triggered Stagger & Hover Micro-Interactions */}
            <div className="mt-7 pt-5 border-t border-[var(--border)]">
              <div className="font-mono-data text-[11px] text-[var(--muted)] mb-2.5">
                Core Stack
              </div>
              <StaggerGroup
                as="ul"
                ariaLabel="Core finance and business intelligence tools"
                staggerDelay={0.045}
                delayChildren={0.18}
                className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2"
              >
                {TOOLS_STRIP.map((tool) => (
                  <StaggerItem as="li" key={tool.id}>
                    <div
                      title={`${tool.name} — ${tool.category}`}
                      className="group flex items-center gap-2 px-2.5 py-2 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] hover:border-[var(--accent-border)] hover:bg-[var(--raised)]/60 hover:-translate-y-[1px] transition-all duration-150"
                    >
                      <span
                        className="text-[var(--muted)] transition-transform duration-150 group-hover:scale-110 group-hover:text-[var(--brand)] shrink-0 flex items-center"
                        style={{ ['--brand' as string]: tool.brandColor }}
                      >
                        {TECH_ICONS[tool.iconKey].render('w-4 h-4')}
                      </span>
                      <span className="text-xs font-medium text-[var(--text)] truncate">
                        {tool.name}
                      </span>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </div>
          </div>

          {/* Right: Interactive Power BI-Style Report Canvas */}
          <motion.div {...enter(0.12)} className="lg:col-span-7">
            <HeroReportCanvas theme={theme} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
