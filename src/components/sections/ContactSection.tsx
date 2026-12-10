import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Linkedin, Mail, Send } from 'lucide-react';
import { IDENTITY, LINKEDIN_URL } from '../../data/content';
import { buildMailtoHref, type MailtoComposerInput } from '../../utils/portfolioLogic';
import { Button, Reveal, SectionHeading } from '../ui/Primitives';
import { HairlineDivider } from '../ui/ScrollReveal';

interface ContactSectionProps {
  onNotify: (message: string) => void;
  onDownloadCv?: () => void;
  onScrollTop?: () => void;
}

export function ContactSection({ onNotify }: ContactSectionProps) {
  const [form, setForm] = useState<MailtoComposerInput>({
    name: '',
    organization: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof MailtoComposerInput, string>>>({});
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(IDENTITY.email);
      setCopiedEmail(true);
      onNotify('Email address copied to clipboard.');
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      onNotify('Unable to access clipboard — copy lysorngsuon@gmail.com manually.');
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = buildMailtoHref(IDENTITY.email, form);
    if (!result.valid || !result.href) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    window.location.href = result.href;
    onNotify('Opening your default email client with a pre-filled inquiry.');
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative py-10 sm:py-16 scroll-mt-24"
    >
      <HairlineDivider className="absolute top-0 left-0 right-0" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            id="contact-heading"
            title="Direct Inquiry"
            subtitle="Advisory, executive BI workshops, and research collaboration."
          />
        </Reveal>

        <Reveal delay={0.04} className="mt-6">
          <form onSubmit={handleSubmit} noValidate className="exec-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[var(--border)]">
              <div>
                <h3 className="text-sm font-semibold text-[var(--text)]">
                  Send a message to {IDENTITY.name}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--muted)]">
                  <a
                    href={`mailto:${IDENTITY.email}`}
                    aria-label={`Email ${IDENTITY.name} at ${IDENTITY.email}`}
                    className="inline-flex items-center gap-1.5 min-h-[44px] py-1 font-mono-data text-xs text-[var(--accent-text)] hover:underline cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                    <span>{IDENTITY.email}</span>
                  </a>
                  <span aria-hidden="true">·</span>
                  <span>{IDENTITY.location}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label={`Copy email address ${IDENTITY.email} to clipboard`}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] min-w-[44px] rounded-[8px] border text-xs font-medium transition-all duration-200 active:scale-[0.98] cursor-pointer whitespace-nowrap ${
                    copiedEmail
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                      : 'border-[var(--border-strong)] bg-[var(--raised)] hover:bg-[var(--panel)] text-[var(--text)]'
                  }`}
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--accent-text)]" strokeWidth={2} aria-hidden="true" />
                      <span>Copied Email</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[var(--muted)]" strokeWidth={1.6} aria-hidden="true" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>

                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Visit Suon Lysorng on LinkedIn (opens in new tab)"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] min-w-[44px] rounded-[8px] border border-[var(--border-strong)] bg-[var(--panel)] hover:bg-[var(--raised)] text-xs font-medium text-[var(--text)] transition-colors duration-200 cursor-pointer whitespace-nowrap"
                >
                  <Linkedin className="w-3.5 h-3.5 text-[var(--accent-text)]" strokeWidth={1.7} aria-hidden="true" />
                  <span>LinkedIn</span>
                  <ExternalLink className="w-3 h-3 text-[var(--muted)]" strokeWidth={1.6} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-medium text-[var(--text)] mb-1.5"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Your full name"
                  aria-invalid={Boolean(errors.name)}
                  className="w-full min-h-[44px] rounded-[8px] border border-[var(--border)] bg-[var(--raised)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text)] placeholder:text-[var(--muted)]/70 focus:border-[var(--accent)] transition-colors duration-200"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-[var(--data-coral)]">{errors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-org"
                  className="block text-xs font-medium text-[var(--text)] mb-1.5"
                >
                  Organization <span className="text-[var(--muted)]">(optional)</span>
                </label>
                <input
                  id="contact-org"
                  type="text"
                  value={form.organization}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, organization: e.target.value }))
                  }
                  placeholder="Company or university"
                  className="w-full min-h-[44px] rounded-[8px] border border-[var(--border)] bg-[var(--raised)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text)] placeholder:text-[var(--muted)]/70 focus:border-[var(--accent)] transition-colors duration-200"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="block text-xs font-medium text-[var(--text)] mb-1.5"
              >
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                value={form.subject}
                onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
                placeholder="Corporate BI training, advisory, or academic research"
                aria-invalid={Boolean(errors.subject)}
                className="w-full min-h-[44px] rounded-[8px] border border-[var(--border)] bg-[var(--raised)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text)] placeholder:text-[var(--muted)]/70 focus:border-[var(--accent)] transition-colors duration-200"
              />
              {errors.subject && (
                <p className="mt-1 text-xs text-[var(--data-coral)]">{errors.subject}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-medium text-[var(--text)] mb-1.5"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={form.message}
                onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
                placeholder="Share details about your project, executive workshop, or research collaboration..."
                aria-invalid={Boolean(errors.message)}
                className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--raised)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--text)] placeholder:text-[var(--muted)]/70 focus:border-[var(--accent)] transition-colors duration-200 resize-y"
              />
              {errors.message && (
                <p className="mt-1 text-xs text-[var(--data-coral)]">{errors.message}</p>
              )}
            </div>

            <div className="flex justify-end pt-1">
              <Button type="submit" variant="primary" size="md">
                <Send className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Compose Email</span>
              </Button>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
