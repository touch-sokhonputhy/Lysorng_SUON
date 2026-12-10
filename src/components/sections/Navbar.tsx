import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { Download, Menu, X } from 'lucide-react';
import { CV_URL, IDENTITY, NAV_LINKS } from '../../data/content';
import { prefersReducedMotion } from '../../utils/device';
import type { ThemeMode } from '../../utils/portfolioLogic';
import { SlBrandLogo } from '../ui/BrandIcons';
import { ThemeToggle } from '../ui/Primitives';

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: (e: React.MouseEvent<HTMLButtonElement>) => void;
  activeSection: string;
  scrollProgress: number;
  onNavigate: (id: string) => void;
  onDownloadCv?: () => void;
}

export function Navbar({
  theme,
  onToggleTheme,
  activeSection,
  scrollProgress,
  onNavigate,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const brandLinkRef = useRef<HTMLAnchorElement>(null);
  const logoSvgRef = useRef<SVGSVGElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);

  // GSAP entrance animation for the site logo in the header when the page first loads
  useEffect(() => {
    const linkEl = brandLinkRef.current;
    const svgEl = logoSvgRef.current;
    const wordmarkEl = wordmarkRef.current;
    if (!linkEl || !svgEl) return;

    if (prefersReducedMotion()) {
      gsap.set([svgEl, wordmarkEl], { clearProps: 'all', opacity: 1, scale: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      const outerRect = svgEl.querySelector('[data-logo-part="outer-rect"]');
      const innerRect = svgEl.querySelector('[data-logo-part="inner-rect"]');
      const biBars = svgEl.querySelectorAll('[data-logo-part="bi-bar"]');
      const monograms = svgEl.querySelectorAll('[data-logo-part="monogram"], [data-logo-part="trend"]');

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        svgEl,
        { opacity: 0, scale: 0.72, rotate: -6, transformOrigin: '50% 50%' },
        { opacity: 1, scale: 1, rotate: 0, duration: 0.62 }
      );

      if (outerRect) {
        tl.fromTo(
          outerRect,
          { opacity: 0, scale: 0.84, transformOrigin: '50% 50%' },
          { opacity: 1, scale: 1, duration: 0.52 },
          0
        );
      }

      if (innerRect) {
        tl.fromTo(
          innerRect,
          { opacity: 0, scale: 0.88, transformOrigin: '50% 50%' },
          { opacity: 1, scale: 1, duration: 0.48 },
          0.08
        );
      }

      if (biBars.length > 0) {
        tl.fromTo(
          biBars,
          { opacity: 0, scaleY: 0.2, transformOrigin: '50% 100%' },
          { opacity: 1, scaleY: 1, duration: 0.44, stagger: 0.055 },
          0.14
        );
      }

      if (monograms.length > 0) {
        tl.fromTo(
          monograms,
          { opacity: 0, y: 2 },
          { opacity: 1, y: 0, duration: 0.42, stagger: 0.04 },
          0.18
        );
      }

      if (wordmarkEl) {
        tl.fromTo(
          wordmarkEl,
          { opacity: 0, x: -8 },
          { opacity: 1, x: 0, duration: 0.5 },
          0.16
        );
      }
    }, linkEl);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header className="sticky top-3 z-40 px-3 sm:px-4 pt-1">
        <div className="relative mx-auto flex h-15 max-w-6xl items-center justify-between gap-3 sm:gap-6 rounded-[12px] border border-[var(--border)] bg-[var(--nav-bg)] px-3.5 sm:px-6 shadow-[var(--shadow-card)] backdrop-blur-md">
          {/* Subtle Scroll Progress Line */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-3 right-3 h-[2px] origin-left rounded-full bg-[var(--accent)]"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />

          {/* Zone 1: Single-line Brand Wordmark with GSAP Entrance Animation */}
          <a
            ref={brandLinkRef}
            href="#top"
            onClick={(e) => handleLinkClick(e, 'top')}
            className="flex min-w-0 min-h-[44px] items-center gap-2.5 cursor-pointer group rounded-[8px] px-1 transition-colors duration-200"
            aria-label="Suon Lysorng — Return to top of portfolio"
          >
            <SlBrandLogo
              svgRef={logoSvgRef}
              dataTestId="header-brand-logo-svg"
              className="h-8 w-8 shrink-0 transition-opacity duration-200 group-hover:opacity-90"
            />
            <div ref={wordmarkRef} className="min-w-0 flex flex-col leading-none">
              <span className="font-display text-sm font-semibold tracking-[-0.02em] text-[var(--text)] truncate">
                {IDENTITY.name}
              </span>
              <span className="font-mono-data text-[10px] text-[var(--accent-text)] mt-0.5 truncate">
                FINANCE · BI · SAP B1
              </span>
            </div>
          </a>

          {/* Zone 2: Clean Single-Line Navigation Links with 44x44px Touch Targets */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => handleLinkClick(e, link.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-3 rounded-[8px] text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 ${
                    isActive
                      ? 'text-[var(--text)] font-semibold bg-[var(--raised)]/70'
                      : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)]/50'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      aria-hidden="true"
                      className="absolute left-3 right-3 bottom-1 h-[2px] rounded-full bg-[var(--accent)]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle + Mobile Menu Button */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="lg:hidden w-11 h-11 min-w-[44px] min-h-[44px] rounded-[8px] border border-[var(--border)] bg-[var(--panel)] text-[var(--text)] hover:bg-[var(--raised)] hover:border-[var(--border-strong)] transition-colors duration-200 flex items-center justify-center cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[var(--bg)] p-5 lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3.5">
              <div className="flex items-center gap-2.5">
                <SlBrandLogo className="h-8 w-8 shrink-0" />
                <span className="font-display text-sm font-semibold text-[var(--text)]">
                  {IDENTITY.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[8px] border border-[var(--border)] bg-[var(--panel)] text-[var(--text)] hover:bg-[var(--raised)] transition-colors duration-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile sections" className="my-auto flex flex-col py-4">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    onClick={(e) => handleLinkClick(e, link.id)}
                    className={`flex items-center justify-between py-3.5 border-b border-[var(--border)] text-base font-medium min-h-[48px] ${
                      isActive ? 'text-[var(--accent-text)] font-semibold' : 'text-[var(--text)]'
                    }`}
                  >
                    <span>{link.label}</span>
                  </a>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-[var(--border)] space-y-2.5">
              <a
                href={CV_URL}
                download="SUON_LYSORNG_CV.pdf"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[8px] bg-[var(--cta-bg)] text-[var(--cta-text)] text-sm font-semibold"
              >
                <Download className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                <span>{IDENTITY.primaryCtaLabel}</span>
              </a>
              <p className="font-mono-data text-xs text-center text-[var(--muted)]">
                {IDENTITY.location} · {IDENTITY.email}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
