import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { IDENTITY } from '../../data/content';
import { buildMailtoHref, type MailtoComposerInput } from '../../utils/portfolioLogic';
import { Button, Reveal, SectionHeading } from '../ui/Primitives';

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
      className="py-16 sm:py-20 border-t border-[var(--border)] scroll-mt-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
      <Reveal>
        <SectionHeading
          id="contact-heading"
          title="Direct Inquiry"
          subtitle="Available for corporate BI advisory, executive analytics masterclasses, and academic research collaboration."
        />
      </Reveal>

      <Reveal delay={0.04} className="mt-6">
        <form onSubmit={handleSubmit} noValidate className="exec-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
            <h3 className="text-sm font-semibold text-[var(--text)]">
              Send a message to {IDENTITY.name}
            </h3>
            <span className="font-mono-data text-[11px] text-[var(--muted)]">
              mailto:{IDENTITY.email}
            </span>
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
                className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--raised)] px-3.5 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)]"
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
                className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--raised)] px-3.5 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)]"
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
              className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--raised)] px-3.5 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)]"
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
              className="w-full rounded-[8px] border border-[var(--border)] bg-[var(--raised)] px-3.5 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] resize-y"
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
