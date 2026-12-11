import React, { useEffect, useRef } from 'react';
import { motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ArrowUp, Download, ExternalLink, Linkedin, Mail } from 'lucide-react';
import {
  CV_URL,
  FOOTER,
  IDENTITY,
  LINKEDIN_URL,
  NAV_LINKS,
} from '../../data/content';
import { prefersReducedMotion } from '../../utils/device';
import { SlBrandLogo } from '../ui/BrandIcons';

interface FooterProps {
  onNavigate: (id: string) => void;
  onDownloadCv: () => void;
}

export function Footer({ onNavigate, onDownloadCv }: FooterProps) {
  const reduced = prefersReducedMotion();
  const footerRef = useRef<HTMLElement>(null);
  const logoSvgRef = useRef<SVGSVGElement>(null);
  const logoInView = useInView(footerRef, { once: true, amount: 0.15 });

  // Continuous scroll-linked footer choreography as visitor scrolls into and down the footer
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 30,
    mass: 0.45,
  });

  const accentScaleX = useTransform(smoothProgress, [0, 0.85, 1], [0.18, 1, 1]);
  const identityY = useTransform(smoothProgress, [0, 0.82, 1], [28, 0, 0]);
  const navY = useTransform(smoothProgress, [0.05, 0.86, 1], [38, 0, 0]);
  const connectY = useTransform(smoothProgress, [0.1, 0.9, 1], [48, 0, 0]);
  const bottomBarY = useTransform(smoothProgress, [0.18, 0.92, 1], [24, 0, 0]);
  const contentOpacity = useTransform(smoothProgress, [0, 0.55, 1], [0.55, 1, 1]);

  // Animate the custom SL brand icon once scrolled into view in the footer
  useEffect(() => {
    const svgEl = logoSvgRef.current;
    if (!svgEl || !logoInView) return;

    if (reduced) {
      gsap.set(svgEl, { clearProps: 'all', opacity: 1, scale: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      const biBars = svgEl.querySelectorAll('[data-logo-part="bi-bar"]');
      const monograms = svgEl.querySelectorAll('[data-logo-part="monogram"], [data-logo-part="trend"]');
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        svgEl,
        { opacity: 0.6, scale: 0.86, rotate: -4, transformOrigin: '50% 50%' },
        { opacity: 1, scale: 1, rotate: 0, duration: 0.5 }
      );

      if (biBars.length > 0) {
        tl.fromTo(
          biBars,
          { scaleY: 0.25, transformOrigin: '50% 100%' },
          { scaleY: 1, duration: 0.42, stagger: 0.05 },
          0.1
        );
      }

      if (monograms.length > 0) {
        tl.fromTo(
          monograms,
          { opacity: 0.5, y: 2 },
          { opacity: 1, y: 0, duration: 0.4, stagger: 0.04 },
          0.14
        );
      }
    }, svgEl);

    return () => ctx.revert();
  }, [logoInView, reduced]);

  return (
    <footer
      ref={footerRef}
      aria-label="Site footer"
      className="relative overflow-hidden border-t border-[var(--border)] bg-[var(--panel)] backdrop-blur-md"
    >
      {/* Scroll-scrubbed top emerald accent hairline */}
      <motion.div
        aria-hidden="true"
        style={reduced ? undefined : { scaleX: accentScaleX }}
        className="h-[2px] w-full origin-left bg-gradient-to-r from-[var(--accent)] via-[var(--accent-border)] to-transparent"
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-10 pb-28 sm:pt-12 sm:pb-28">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Identity Block — Single Custom SL Brand Icon */}
          <motion.div
            style={reduced ? undefined : { y: identityY, opacity: contentOpacity }}
            className="md:col-span-5 space-y-3 will-change-transform"
          >
            <div className="flex items-center gap-3">
              <SlBrandLogo
                svgRef={logoSvgRef}
                dataTestId="footer-brand-logo-svg"
                className="h-10 w-10 shrink-0"
              />
              <div>
                <div className="font-display text-sm font-semibold text-[var(--text)] leading-tight">
                  {IDENTITY.name}
                </div>
                <div className="font-mono-data text-[11px] text-[var(--muted)]">
                  {IDENTITY.location}
                </div>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-[var(--muted)] leading-[1.6] max-w-[40ch]">
              {IDENTITY.heroTitle}
            </p>
          </motion.div>

          {/* Quick Section Navigation */}
          <motion.div
            style={reduced ? undefined : { y: navY, opacity: contentOpacity }}
            className="md:col-span-3 will-change-transform"
          >
            <div className="font-mono-data text-[10px] uppercase tracking-wider text-[var(--muted)] mb-2">
              Navigation
            </div>
            <nav aria-label="Footer quick links" className="grid grid-cols-2 gap-x-4 gap-y-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(link.id);
                  }}
                  className="inline-flex items-center min-h-[44px] text-xs text-[var(--muted)] hover:text-[var(--text)] transition-colors duration-200 cursor-pointer"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </motion.div>

          {/* Direct Links & Resources */}
          <motion.div
            style={reduced ? undefined : { y: connectY, opacity: contentOpacity }}
            className="md:col-span-4 will-change-transform"
          >
            <div className="font-mono-data text-[10px] uppercase tracking-wider text-[var(--muted)] mb-2">
              Connect &amp; Resources
            </div>
            <div className="flex flex-col gap-1 text-xs">
              <a
                href={`mailto:${IDENTITY.email}`}
                aria-label={`Email ${IDENTITY.name} at ${IDENTITY.email}`}
                className="inline-flex items-center gap-2 min-h-[44px] text-[var(--muted)] hover:text-[var(--text)] transition-colors duration-200 w-fit cursor-pointer"
              >
                <Mail className="w-4 h-4 text-[var(--accent-text)]" strokeWidth={1.6} aria-hidden="true" />
                <span className="font-mono-data">{IDENTITY.email}</span>
              </a>

              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open Suon Lysorng LinkedIn Profile"
                className="inline-flex items-center gap-2 min-h-[44px] text-[var(--muted)] hover:text-[var(--text)] transition-colors duration-200 w-fit cursor-pointer"
              >
                <Linkedin className="w-4 h-4 text-[var(--accent-text)]" strokeWidth={1.6} aria-hidden="true" />
                <span>LinkedIn Profile</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-70" strokeWidth={1.6} aria-hidden="true" />
              </a>

              <a
                href={CV_URL}
                download="SUON_LYSORNG_CV.pdf"
                onClick={(e) => {
                  e.preventDefault();
                  onDownloadCv();
                }}
                aria-label="Download Suon Lysorng CV PDF"
                className="inline-flex items-center gap-2 min-h-[44px] text-[var(--accent-text)] font-medium hover:underline transition-colors duration-200 w-fit cursor-pointer"
              >
                <Download className="w-4 h-4" strokeWidth={1.7} aria-hidden="true" />
                <span>{IDENTITY.primaryCtaLabel}</span>
              </a>
            </div>
          </motion.div>
        </div>

        {/* Bottom Copyright Bar */}
        <motion.div
          style={reduced ? undefined : { y: bottomBarY, opacity: contentOpacity }}
          className="mt-8 pt-5 border-t border-[var(--border)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-[11px] text-[var(--muted)] will-change-transform"
        >
          <div className="space-y-0.5">
            <p className="font-mono-data">{FOOTER.copyright}</p>
            <p>{FOOTER.trademarkNote}</p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('top')}
            aria-label="Scroll back to top of page"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] min-w-[44px] rounded-[8px] border border-[var(--border)] bg-[var(--raised)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--text)] transition-colors duration-200 cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0"
          >
            <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
            <span>Back to top</span>
          </button>
        </motion.div>
      </div>
    </footer>
  );
}
