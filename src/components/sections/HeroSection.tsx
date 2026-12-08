import React, { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Building2,
  Check,
  Copy,
  Download,
  ExternalLink,
  GraduationCap,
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
  onNotify?: (message: string) => void;
}

export function HeroSection({
  theme,
  onDownloadCv,
  onViewProjects,
  onNotify,
}: HeroSectionProps) {
  const reduced = prefersReducedMotion();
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

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Executive Keynote Portrait Identity & Primary Actions */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              {/* Bloomberg-Style Executive Keynote Portrait Card */}
              <motion.div {...enter(0)} className="mb-5">
                <BentoTiltCard
                  dataTestId="hero-executive-portrait-card"
                  maxTiltDeg={2.2}
                  className="p-3.5"
                >
                  <div className="flex items-center gap-4">
                    {/* Transparent Studio Portrait Over Deep-Navy-to-Emerald Radial Studio Frame */}
                    <div
                      data-testid="hero-studio-portrait-frame"
                      className="group relative h-24 w-24 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-[12px] border border-[#10B981]/60 ring-1 ring-white/10 bg-gradient-to-br from-[#0B1F33] via-[#102E4A] to-[#0D3B3E] shadow-md"
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(circle at 50% 28%, rgba(16, 185, 129, 0.28) 0%, rgba(16, 46, 74, 0.1) 58%, transparent 80%)',
                        }}
                      />
                      {showPortrait ? (
                        <img
                          src={PROFILE_IMG}
                          alt={`${IDENTITY.name} — ${IDENTITY.heroTitle}`}
                          referrerPolicy="no-referrer"
                          onError={() => setPortraitError(true)}
                          className="relative z-10 h-full w-full object-contain object-bottom pt-1 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="relative z-10 flex h-full w-full items-center justify-center">
                          <SlBrandLogo className="h-12 w-12" />
                        </div>
                      )}
                      {/* Clean Bottom Fade / Mask */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-5 bg-gradient-to-t from-[#081523]/80 via-[#081523]/25 to-transparent"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <SlBrandLogo className="h-5 w-5 shrink-0" />
                        <span className="font-mono-data text-[10px] font-semibold uppercase tracking-wider text-[#10B981]">
                          Finance &amp; BI Specialist
                        </span>
                      </div>

                      <div className="mt-1 text-base sm:text-lg font-bold tracking-[-0.02em] text-[var(--text)]">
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

              {/* Primary CTAs */}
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

              {/* Executive Quick-Links Strip (LinkedIn, GitHub, Copy Email, Phone, Publisher DOI) */}
              <motion.div
                {...enter(0.28)}
                data-testid="hero-quick-links"
                className="mt-4 flex flex-wrap items-center gap-2"
              >
                {SOCIAL_LINKS.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] hover:border-[var(--accent-border)] hover:bg-[var(--raised)] font-mono-data text-[11px] font-medium text-[var(--text)] transition-colors"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="w-3 h-3 text-[var(--muted)]" strokeWidth={1.6} aria-hidden="true" />
                  </a>
                ))}

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label={`Copy email address ${IDENTITY.email}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] hover:border-[var(--accent-border)] hover:bg-[var(--raised)] font-mono-data text-[11px] font-medium text-[var(--text)] transition-colors cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3 h-3 text-[#10B981]" strokeWidth={2} aria-hidden="true" />
                      <span>Copied Email</span>
                    </>
                  ) : (
                    <>
                      <Mail className="w-3 h-3 text-[var(--accent-text)]" strokeWidth={1.6} aria-hidden="true" />
                      <span>{IDENTITY.email}</span>
                      <Copy className="w-2.5 h-2.5 text-[var(--muted)]" strokeWidth={1.6} aria-hidden="true" />
                    </>
                  )}
                </button>

                <a
                  href={IDENTITY.phoneHref}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] hover:border-[var(--accent-border)] hover:bg-[var(--raised)] font-mono-data text-[11px] font-medium text-[var(--text)] transition-colors"
                >
                  <Phone className="w-3 h-3 text-[var(--accent-text)]" strokeWidth={1.6} aria-hidden="true" />
                  <span>{IDENTITY.phoneDisplay}</span>
                </a>
              </motion.div>
            </div>

            {/* Verified Tools Strip (Zero Truncation) */}
            <div className="mt-6 pt-5 border-t border-[var(--border)]">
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
                      <span className="text-xs font-medium text-[var(--text)] leading-snug">
                        {tool.name}
                      </span>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </div>
          </div>

          {/* Right: Interactive Power BI Executive Console */}
          <motion.div {...enter(0.12)} className="lg:col-span-7">
            <HeroReportCanvas theme={theme} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
