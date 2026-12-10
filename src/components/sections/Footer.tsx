import React from 'react';
import { ArrowUp, Download, ExternalLink, Globe2, Linkedin, Mail, Mic } from 'lucide-react';
import {
  CV_URL,
  FOOTER,
  IDENTITY,
  LINKEDIN_URL,
  NAV_LINKS,
  ROLLOUT_LINKEDIN_URL,
  SEMINAR_LINKEDIN_URL,
} from '../../data/content';
import { getCappedStaggerMs, ScrollSlideIn } from '../ui/ScrollSlideIn';

interface FooterProps {
  onNavigate: (id: string) => void;
  onDownloadCv: () => void;
}

export function Footer({ onNavigate, onDownloadCv }: FooterProps) {
  return (
    <footer
      aria-label="Site footer"
      className="border-t border-[var(--border)] bg-[var(--panel)] backdrop-blur-md"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 overflow-x-clip">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Identity Block */}
          <ScrollSlideIn
            delayMs={getCappedStaggerMs(0)}
            rootMargin="0px 0px 0px 0px"
            className="md:col-span-5 space-y-2.5"
          >
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[7px] bg-[var(--cta-bg)] text-[var(--cta-text)] font-display text-xs font-bold tracking-tight">
                {IDENTITY.monogram}
              </span>
              <div>
                <div className="text-sm font-semibold text-[var(--text)] leading-tight">
                  {IDENTITY.name}
                </div>
                <div className="font-mono-data text-[11px] text-[var(--muted)]">
                  {IDENTITY.location}
                </div>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-[var(--muted)] leading-[1.65] max-w-[44ch]">
              {IDENTITY.heroTitle}. {IDENTITY.credentialsLine}.
            </p>
          </ScrollSlideIn>

          {/* Quick Section Navigation */}
          <ScrollSlideIn
            delayMs={getCappedStaggerMs(1)}
            rootMargin="0px 0px 0px 0px"
            className="md:col-span-3"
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
          </ScrollSlideIn>

          {/* Direct Links & Resources */}
          <ScrollSlideIn
            delayMs={getCappedStaggerMs(2)}
            rootMargin="0px 0px 0px 0px"
            className="md:col-span-4"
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
                href={SEMINAR_LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View IFA Public Seminar Announcement on LinkedIn"
                className="inline-flex items-center gap-2 min-h-[44px] text-[var(--muted)] hover:text-[var(--text)] transition-colors duration-200 w-fit cursor-pointer"
              >
                <Mic className="w-4 h-4 text-[var(--accent-text)]" strokeWidth={1.6} aria-hidden="true" />
                <span>IFA Public Seminar Announcement</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-70" strokeWidth={1.6} aria-hidden="true" />
              </a>

              <a
                href={ROLLOUT_LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View Cambodia to Laos Digital Finance Rollout Post on LinkedIn"
                className="inline-flex items-center gap-2 min-h-[44px] text-[var(--muted)] hover:text-[var(--text)] transition-colors duration-200 w-fit cursor-pointer"
              >
                <Globe2 className="w-4 h-4 text-[var(--accent-text)]" strokeWidth={1.6} aria-hidden="true" />
                <span>KH–LA Digital Finance Rollout Post</span>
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
          </ScrollSlideIn>
        </div>

        {/* Bottom Copyright Bar */}
        <ScrollSlideIn
          delayMs={getCappedStaggerMs(3)}
          rootMargin="0px 0px 0px 0px"
          className="mt-8 pt-5 border-t border-[var(--border)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-[11px] text-[var(--muted)]"
        >
          <div className="space-y-0.5">
            <p className="font-mono-data">{FOOTER.copyright}</p>
            <p>{FOOTER.trademarkNote}</p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('top')}
            aria-label="Scroll back to top of page"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] min-w-[44px] rounded-[8px] border border-[var(--border)] bg-[var(--raised)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--text)] transition-colors duration-200 cursor-pointer self-start sm:self-auto"
          >
            <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
            <span>Back to top</span>
          </button>
        </ScrollSlideIn>
      </div>
    </footer>
  );
}
