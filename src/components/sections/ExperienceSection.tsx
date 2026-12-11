import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Briefcase,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  GraduationCap,
  Maximize2,
  X,
} from 'lucide-react';
import { FaLinkedin } from 'react-icons/fa6';
import {
  CERTIFICATIONS,
  CIVIC_LEADERSHIP,
  ERASMUS_GRADUATION_URL,
  IATSS_COMPLETION_URL,
  IFA_LECTURER_PROFILE_URL,
  LINKEDIN_URL,
  ROLLOUT_LINKEDIN_URL,
} from '../../data/content';
import { EASE_PRODUCT, Reveal, SectionHeading } from '../ui/Primitives';
import { SafeImage } from '../ui/SafeImage';
import { HairlineDivider } from '../ui/ScrollReveal';
import { getCappedStaggerMs, ScrollSlideIn } from '../ui/ScrollSlideIn';

type ExperienceTrackFilter = 'all' | 'work' | 'credentials';

interface CredentialPreview {
  src: string;
  fallbackSrc?: string;
  alt: string;
  title: string;
  caption: string;
  postUrl?: string;
  postLabel?: string;
}

interface WorkRoleCard {
  id: string;
  period: string;
  location: string;
  title: string;
  organization: string;
  impactLabel: string;
  imageSrc: string;
  fallbackSrc?: string;
  imageAlt: string;
  imageFitClass: string;
  imageBackdropClass: string;
  postUrl: string;
  postLabel: string;
  bullets: string[];
}

const TRAINING_POST_URL = 'https://lnkd.in/p/gv4REAyb';

const WORK_ROLES: WorkRoleCard[] = [
  {
    id: 'comin-asia',
    period: 'Feb 2025 – Present',
    location: 'Phnom Penh',
    title: 'Data Analyst in Finance Division',
    organization: 'Comin Asia · EPC (Cambodia & Laos)',
    impactLabel: '36 Forms · 8 Divisions',
    imageSrc: 'images/2_comin_finance_digital_forms.jpg',
    fallbackSrc: 'assets/aistudio/enterprise_digital_request_form_clean_ae97fccf.png',
    imageAlt:
      'Suon Lysorng presenting Finance Digital Forms and SAP Business One workflow automation at Comin Asia',
    imageFitClass: 'object-cover object-center',
    imageBackdropClass: 'bg-[var(--raised)]',
    postUrl: ROLLOUT_LINKEDIN_URL,
    postLabel: 'Rollout Post',
    bullets: [
      'Digitized 36 operational forms across 8 divisions in Cambodia & Laos on Microsoft Power Platform.',
      'Integrated approved finance workflows with SAP Business One Service Layer API for automated Journal Entries.',
      'Built regional P&L, Gross Profit, Project P&L, and AR/AP aging dashboards with anomaly detection.',
    ],
  },
  {
    id: 'ifa-teaching',
    period: 'May 2023 – Present',
    location: 'Phnom Penh',
    title: 'Lecturer & Trainer: Power BI & Analytics',
    organization: 'Institute of Finance and Accounting (IFA)',
    impactLabel: '3,000+ Students Trained',
    imageSrc: 'images/ifa-lecturer-profile.png',
    imageAlt:
      'Official Institute of Finance and Accounting (IFA) Lecturer Profile poster featuring Mr. Lysorng Suon — 7+ years experience in Power BI, Excel & Analytics',
    imageFitClass: 'object-contain object-center',
    imageBackdropClass: 'bg-[#031B3E]',
    postUrl: IFA_LECTURER_PROFILE_URL,
    postLabel: 'Official IFA Post',
    bullets: [
      'Trained 3,000+ students and working professionals in Power BI, DAX modeling, and Advanced Excel.',
      'Designed project-based curricula bridging financial statements with star-schema BI storytelling.',
      'Delivered corporate BI enablement for EuroCham, THMDehus, and RMA Laos teams.',
    ],
  },
  {
    id: 'rma-cambodia',
    period: 'Mar 2023 – Feb 2025',
    location: 'Phnom Penh',
    title: 'Human Resources Analyst',
    organization: 'RMA Group Company Limited',
    impactLabel: '75% Reporting Time Cut',
    imageSrc: 'assets/aistudio/133_b7bbb1a4.jpg',
    fallbackSrc: 'https://lysorngsuon.github.io/assets/img/training_eurocham.jpg',
    imageAlt:
      'Suon Lysorng leading hands-on Microsoft Power BI coaching and multi-entity analytics training',
    imageFitClass: 'object-cover object-[center_35%]',
    imageBackdropClass: 'bg-[var(--raised)]',
    postUrl: TRAINING_POST_URL,
    postLabel: 'Training Post',
    bullets: [
      'Cut weekly and monthly BI reporting turnaround by 75% across 8 entities (Cambodia, Laos, Vietnam).',
      'Built 10 executive dashboards: HR KPI, Scorecard, Attrition, Recruitment, C&B, CRM, and Training.',
      'Delivered international BI suites for Minecorp Australia, RMA Laos (7,000+ listings), and EFG Cambodia.',
    ],
  },
];

const ACADEMIC_FOUNDATIONS = [
  {
    id: 'acca-fia',
    period: '2026 – Present',
    title: 'ACCA / FIA / CAT (FA1 Passed)',
    institution: 'BSA Cambodia · Financial Accounting & Management Reporting',
  },
  {
    id: 'lsi-bsc',
    period: 'Graduated 2025',
    title: 'BSc in SME Management',
    institution: 'LSi Business School, Cambodia · Applied SME Finance',
  },
  {
    id: 'puc-english',
    period: 'Graduated 2021',
    title: 'Diploma in General English (3-Year, 1,308 Hours)',
    institution: 'Paññāsāstra University of Cambodia (PUC)',
  },
] as const;

export function ExperienceSection() {
  const [trackFilter, setTrackFilter] = useState<ExperienceTrackFilter>('all');
  const [previewModal, setPreviewModal] = useState<CredentialPreview | null>(null);
  const [showMobileCerts, setShowMobileCerts] = useState(false);

  const mofcomCert = CERTIFICATIONS.find((c) => c.id === 'mofcom-data-security-2024');
  const additionalCerts = CERTIFICATIONS.filter((c) => c.id !== 'mofcom-data-security-2024');

  const showWork = trackFilter === 'all' || trackFilter === 'work';
  const showCredentials = trackFilter === 'all' || trackFilter === 'credentials';

  useEffect(() => {
    if (!previewModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setPreviewModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [previewModal]);

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative py-12 sm:py-16 scroll-mt-24"
    >
      <HairlineDivider className="absolute top-0 left-0 right-0" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            id="experience-heading"
            eyebrow="05 · Career & Credentials"
            title="Experience & Credentials"
            subtitle="7+ years across corporate finance, HR analytics, university lecturing, international mobility, and verified certifications."
            rightSlot={
              <div
                role="tablist"
                aria-label="Filter experience and credentials track"
                className="inline-flex items-center gap-1 p-1 rounded-[9px] border border-[var(--border)] bg-[var(--panel)]"
              >
                {[
                  { id: 'all' as const, label: 'All Tracks' },
                  { id: 'work' as const, label: 'Work Experience' },
                  { id: 'credentials' as const, label: 'Global & Certs' },
                ].map((tab) => {
                  const active = trackFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTrackFilter(tab.id)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-[7px] text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                        active
                          ? 'bg-[var(--cta-bg)] text-[var(--cta-text)] font-semibold'
                          : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            }
          />
        </Reveal>

        <div className="mt-8 space-y-10 overflow-x-clip">
          {/* TIER 1: WORK EXPERIENCE — 3 Balanced Editorial Media Cards */}
          {showWork && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <Briefcase
                    className="w-4 h-4 text-[var(--accent-text)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-semibold tracking-tight text-[var(--text)]">
                    Work Experience
                  </h3>
                </div>
                <span className="font-mono-data text-xs text-[var(--muted)] tabular-nums">
                  3 Core Roles · Cambodia &amp; Laos
                </span>
              </div>

              <div
                data-testid="work-roles-grid"
                className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 lg:gap-6 items-stretch"
              >
                {WORK_ROLES.map((role, idx) => {
                  const isThirdMobileHorizontal = idx === 2;
                  return (
                    <ScrollSlideIn
                      key={role.id}
                      delayMs={getCappedStaggerMs(idx)}
                      className={`h-full ${isThirdMobileHorizontal ? 'col-span-2 lg:col-span-1' : ''}`}
                    >
                      <article className="exec-card h-full flex flex-col justify-between overflow-hidden hover:border-[var(--border-strong)] transition-colors duration-200">
                        <div
                          className={
                            isThirdMobileHorizontal
                              ? 'flex-1 grid grid-cols-2 lg:block items-stretch'
                              : 'flex-1 flex flex-col'
                          }
                        >
                          {/* Clickable Visual Frame */}
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewModal({
                                src: role.imageSrc,
                                fallbackSrc: role.fallbackSrc,
                                alt: role.imageAlt,
                                title: `${role.title} — ${role.organization}`,
                                caption: `${role.period} · ${role.location} · ${role.impactLabel}`,
                                postUrl: role.postUrl,
                                postLabel: role.postLabel,
                              })
                            }
                            aria-label={`Inspect photo for ${role.title}`}
                            className={`group relative block w-full shrink-0 ${
                              isThirdMobileHorizontal
                                ? 'h-full min-h-[136px] sm:min-h-[210px] lg:h-auto lg:min-h-0 lg:aspect-[16/10] border-r lg:border-r-0 lg:border-b'
                                : 'aspect-[16/10] border-b'
                            } overflow-hidden border-[var(--border)] ${role.imageBackdropClass} cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]`}
                          >
                            <SafeImage
                              src={role.imageSrc}
                              fallbackSrc={role.fallbackSrc}
                              alt={role.imageAlt}
                              className={`absolute inset-0 w-full h-full ${role.imageFitClass} transition-transform duration-300 group-hover:scale-[1.03]`}
                              fallbackLabel={role.organization}
                            />
                            <span
                              aria-hidden="true"
                              className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 z-10 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-[6px] sm:rounded-[7px] border border-white/25 bg-slate-950/75 text-white transition-colors group-hover:bg-slate-900"
                            >
                              <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.7} />
                            </span>
                          </button>

                          {/* Clean Unboxed Metadata & Role Body */}
                          <div
                            className={`p-2.5 sm:p-5 space-y-1.5 sm:space-y-3 flex flex-col ${
                              isThirdMobileHorizontal ? 'justify-center lg:justify-start' : 'flex-1'
                            }`}
                          >
                            <div className="flex flex-wrap items-center gap-x-1.5 sm:gap-x-2 gap-y-0.5 font-mono-data text-[10px] sm:text-xs text-[var(--muted)] tabular-nums">
                              <span className="font-semibold text-[var(--accent-text)]">
                                {role.period}
                              </span>
                              <span className="hidden sm:inline" aria-hidden="true">·</span>
                              <span className="hidden sm:inline">{role.location}</span>
                              <span className="hidden sm:inline" aria-hidden="true">·</span>
                              <span className="hidden sm:inline">{role.impactLabel}</span>
                            </div>

                            <div>
                              <h4 className="text-xs sm:text-base font-semibold text-[var(--text)] leading-snug line-clamp-2 sm:line-clamp-none">
                                {role.title}
                              </h4>
                              <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs font-medium text-[var(--muted)] truncate sm:whitespace-normal">
                                {role.organization}
                              </p>
                              <div className="mt-1 sm:hidden font-mono-data text-[10px] font-semibold text-[var(--accent-text)]">
                                {role.impactLabel}
                              </div>
                            </div>

                            <ul className="hidden sm:block pt-3 border-t border-[var(--border)] space-y-2">
                              {role.bullets.map((bullet) => (
                                <li
                                  key={bullet}
                                  className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[var(--muted)] leading-relaxed"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]"
                                  />
                                  <span>{bullet}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Aligned Action Footer with Direct Post Link */}
                        <div
                          className={`px-2.5 py-2 sm:px-5 sm:py-3.5 border-t border-[var(--border)] flex items-center gap-2 sm:gap-3 ${
                            isThirdMobileHorizontal
                              ? 'justify-between'
                              : 'justify-center sm:justify-between'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewModal({
                                src: role.imageSrc,
                                fallbackSrc: role.fallbackSrc,
                                alt: role.imageAlt,
                                title: `${role.title} — ${role.organization}`,
                                caption: `${role.period} · ${role.location} · ${role.impactLabel}`,
                                postUrl: role.postUrl,
                                postLabel: role.postLabel,
                              })
                            }
                            className={`${
                              isThirdMobileHorizontal ? 'inline-flex' : 'hidden sm:inline-flex'
                            } min-h-[34px] sm:min-h-[44px] items-center gap-1.5 text-[11px] sm:text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] transition-colors cursor-pointer whitespace-nowrap shrink-0`}
                          >
                            <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.6} aria-hidden="true" />
                            <span>Zoom Photo</span>
                          </button>

                          <a
                            href={role.postUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open LinkedIn post for ${role.title} at ${role.organization}`}
                            className={`inline-flex min-h-[34px] sm:min-h-[44px] items-center justify-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-[7px] sm:rounded-[8px] border border-[var(--accent-border)] bg-[var(--accent-soft)] font-mono-data text-[11px] sm:text-xs font-semibold text-[var(--accent-text)] hover:bg-[var(--raised)] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                              isThirdMobileHorizontal ? '' : 'w-full sm:w-auto'
                            }`}
                          >
                            <FaLinkedin className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                            <span className="sm:hidden">
                              {role.postLabel === 'Official IFA Post' ? 'IFA Post' : role.postLabel}
                            </span>
                            <span className="hidden sm:inline">{role.postLabel}</span>
                            <ExternalLink className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                          </a>
                        </div>
                      </article>
                    </ScrollSlideIn>
                  );
                })}
              </div>
            </div>
          )}

          {/* TIER 2: INTERNATIONAL MOBILITY, PROGRAMS & EDUCATION — Symmetrical 2x2 Grid */}
          {showCredentials && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <GraduationCap
                    className="w-4 h-4 text-[var(--accent-text)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-semibold tracking-tight text-[var(--text)]">
                    Global Mobility, Academic Qualifications &amp; Certificates
                  </h3>
                </div>
                <span className="font-mono-data text-xs text-[var(--muted)]">
                  Romania · Japan · China · Cambodia
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                {/* Card 1: Erasmus+ Romania (2-Photo Visual Showcase + Post Link) */}
                <ScrollSlideIn delayMs={getCappedStaggerMs(0)} className="h-full">
                  <article className="exec-card h-full flex flex-col justify-between overflow-hidden hover:border-[var(--border-strong)] transition-colors duration-200">
                    <div>
                      <div className="grid grid-cols-2 gap-2 p-3 pb-0">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewModal({
                              src: 'images/erasmus-romania-graduation.png',
                              alt: 'Suon Lysorng holding official Erasmus+ Mobility Certificate of Participation outside Universitatea Dimitrie Cantemir in Romania (2025)',
                              title: 'Erasmus+ Mobility Graduation — Romania (2025)',
                              caption:
                                'Universitatea Dimitrie Cantemir Târgu-Mureș, Romania · Mar – Jun 2025',
                              postUrl: ERASMUS_GRADUATION_URL,
                              postLabel: 'Verify on LinkedIn',
                            })
                          }
                          aria-label="Inspect Erasmus+ Mobility Graduation certificate photo in Romania"
                          className="group relative block w-full aspect-[4/3] overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--raised)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        >
                          <SafeImage
                            src="images/erasmus-romania-graduation.png"
                            alt="Suon Lysorng holding official Erasmus+ Mobility Certificate of Participation outside Universitatea Dimitrie Cantemir in Romania (2025)"
                            className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                            fallbackLabel="Erasmus+ Certificate"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-[6px] border border-white/25 bg-slate-950/75 text-white"
                          >
                            <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.7} />
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setPreviewModal({
                              src: 'images/3_erasmus_romania_university.jpg',
                              alt: 'Suon Lysorng alongside European Union and Romanian flags at Dimitrie Cantemir University, Târgu-Mureș',
                              title: 'Dimitrie Cantemir University — Erasmus+ Campus',
                              caption: 'Târgu-Mureș, Romania · EU-Funded Higher Education Mobility',
                              postUrl: ERASMUS_GRADUATION_URL,
                              postLabel: 'Verify on LinkedIn',
                            })
                          }
                          aria-label="Inspect Erasmus+ Romania university portrait"
                          className="group relative block w-full aspect-[4/3] overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--raised)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        >
                          <SafeImage
                            src="images/3_erasmus_romania_university.jpg"
                            alt="Suon Lysorng alongside European Union and Romanian flags at Dimitrie Cantemir University, Târgu-Mureș"
                            className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                            fallbackLabel="Romania Campus"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-[6px] border border-white/25 bg-slate-950/75 text-white"
                          >
                            <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.7} />
                          </span>
                        </button>
                      </div>

                      <div className="p-3.5 sm:p-5 space-y-1.5 sm:space-y-2">
                        <div className="flex flex-wrap items-center gap-2 font-mono-data text-[11px] sm:text-xs text-[var(--muted)] tabular-nums">
                          <span className="font-semibold text-[var(--accent-text)]">
                            Mar – Jun 2025
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Târgu-Mureș, Romania</span>
                        </div>
                        <h4 className="text-sm sm:text-base font-semibold text-[var(--text)] leading-snug">
                          Erasmus+ Mobility Graduation (EU-Funded)
                        </h4>
                        <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed line-clamp-2 sm:line-clamp-none">
                          Completed EU-funded Higher Education Mobility at Universitatea Dimitrie
                          Cantemir, graduating with an official Certificate of Participation.
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-[var(--border)] flex items-center justify-between gap-3">
                      <span className="font-mono-data text-xs text-[var(--muted)]">
                        Click photos to inspect
                      </span>
                      <a
                        href={ERASMUS_GRADUATION_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Verify Erasmus+ Romania graduation on LinkedIn"
                        className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-[8px] border border-[var(--accent-border)] bg-[var(--accent-soft)] font-mono-data text-xs font-semibold text-[var(--accent-text)] hover:bg-[var(--raised)] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <FaLinkedin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Verify on LinkedIn</span>
                        <ExternalLink className="w-3 h-3 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                </ScrollSlideIn>

                {/* Card 2: IATSS Forum Japan (2-Photo Visual Showcase + Post Link) */}
                <ScrollSlideIn delayMs={getCappedStaggerMs(1)} className="h-full">
                  <article className="exec-card h-full flex flex-col justify-between overflow-hidden hover:border-[var(--border-strong)] transition-colors duration-200">
                    <div>
                      <div className="grid grid-cols-2 gap-2 p-3 pb-0">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewModal({
                              src: 'images/iatss-japan-completion-2024.png',
                              alt: 'IATSS Forum 65th Batch Completion Ceremony in Suzuka, Japan (2024)',
                              title: 'IATSS Forum 65th Batch — Completion Ceremony',
                              caption: 'Suzuka, Japan · May – Jul 2024 · RMA Cambodia Recognition',
                              postUrl: IATSS_COMPLETION_URL,
                              postLabel: 'Verify on LinkedIn',
                            })
                          }
                          aria-label="Inspect IATSS Forum Japan Completion Ceremony photo"
                          className="group relative block w-full aspect-[4/3] overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--raised)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        >
                          <SafeImage
                            src="images/iatss-japan-completion-2024.png"
                            alt="IATSS Forum 65th Batch Completion Ceremony in Suzuka, Japan (2024)"
                            className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                            fallbackLabel="IATSS Ceremony"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-[6px] border border-white/25 bg-slate-950/75 text-white"
                          >
                            <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.7} />
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setPreviewModal({
                              src: 'images/iatss-japan-stage-presentation-2024.png',
                              alt: 'Suon Lysorng presenting Project Activities and Outputs on stage at IATSS Forum Japan (2024)',
                              title: 'IATSS Forum Japan — Stage Presentation',
                              caption: 'Project Activities and Outputs · Suzuka, Japan (2024)',
                              postUrl: IATSS_COMPLETION_URL,
                              postLabel: 'Verify on LinkedIn',
                            })
                          }
                          aria-label="Inspect IATSS Forum Japan stage presentation photo"
                          className="group relative block w-full aspect-[4/3] overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--raised)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                        >
                          <SafeImage
                            src="images/iatss-japan-stage-presentation-2024.png"
                            alt="Suon Lysorng presenting Project Activities and Outputs on stage at IATSS Forum Japan (2024)"
                            className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                            fallbackLabel="IATSS Presentation"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-[6px] border border-white/25 bg-slate-950/75 text-white"
                          >
                            <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.7} />
                          </span>
                        </button>
                      </div>

                      <div className="p-3.5 sm:p-5 space-y-1.5 sm:space-y-2">
                        <div className="flex flex-wrap items-center gap-2 font-mono-data text-[11px] sm:text-xs text-[var(--muted)] tabular-nums">
                          <span className="font-semibold text-[var(--accent-text)]">
                            May – Jul 2024 · 59 Days
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Suzuka, Japan</span>
                        </div>
                        <h4 className="text-sm sm:text-base font-semibold text-[var(--text)] leading-snug">
                          IATSS Forum Japan — 65th Batch Leadership Program
                        </h4>
                        <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed line-clamp-2 sm:line-clamp-none">
                          Selected ASEAN delegate presenting &ldquo;Project Activities and Outputs&rdquo; on
                          stage; recognized by the IATSS Forum President, Royal Embassy of Cambodia,
                          and RMA Cambodia.
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-[var(--border)] flex items-center justify-between gap-3">
                      <span className="font-mono-data text-xs text-[var(--muted)]">
                        Click photos to inspect
                      </span>
                      <a
                        href={IATSS_COMPLETION_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Verify IATSS Forum Japan completion on LinkedIn"
                        className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-[8px] border border-[var(--accent-border)] bg-[var(--accent-soft)] font-mono-data text-xs font-semibold text-[var(--accent-text)] hover:bg-[var(--raised)] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <FaLinkedin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Verify on LinkedIn</span>
                        <ExternalLink className="w-3 h-3 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                </ScrollSlideIn>

                {/* Card 3: China MOFCOM Data Security Certificate */}
                {mofcomCert && (
                  <ScrollSlideIn delayMs={getCappedStaggerMs(2)} className="h-full">
                    <article className="exec-card h-full flex flex-col justify-between overflow-hidden hover:border-[var(--border-strong)] transition-colors duration-200">
                      <div>
                        <div className="p-3 pb-0">
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewModal({
                                src: mofcomCert.imageSrc!,
                                alt: mofcomCert.imageAlt ?? mofcomCert.title,
                                title: mofcomCert.title,
                                caption: `${mofcomCert.issuer} · Certificate No. ${mofcomCert.certificateNumber}`,
                              })
                            }
                            aria-label="Inspect China MOFCOM Data Security Certificate No. 24B4048023"
                            className="group relative block w-full aspect-[16/9] overflow-hidden rounded-[8px] border border-[var(--border)] bg-white p-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                          >
                            <SafeImage
                              src={mofcomCert.imageSrc!}
                              alt={mofcomCert.imageAlt ?? mofcomCert.title}
                              className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                              fallbackLabel="MOFCOM Certificate"
                            />
                            <span
                              aria-hidden="true"
                              className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-[6px] border border-slate-300 bg-slate-900/80 text-white"
                            >
                              <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.7} />
                            </span>
                          </button>
                        </div>

                        <div className="p-3.5 sm:p-5 space-y-1.5 sm:space-y-2">
                          <div className="flex flex-wrap items-center gap-2 font-mono-data text-[11px] sm:text-xs text-[var(--muted)] tabular-nums">
                            <span className="font-semibold text-[var(--accent-text)]">
                              Oct 14–18, 2024
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>Cert No. {mofcomCert.certificateNumber}</span>
                          </div>
                          <h4 className="text-sm sm:text-base font-semibold text-[var(--text)] leading-snug">
                            China MOFCOM — Data Security for Developing Countries
                          </h4>
                          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed line-clamp-2 sm:line-clamp-none">
                            Sponsored by the Ministry of Commerce, People&apos;s Republic of China
                            (China Aid) and organized by the Cyberspace Administration of China.
                          </p>
                        </div>
                      </div>

                      <div className="px-5 py-3.5 border-t border-[var(--border)] flex items-center justify-between gap-3">
                        <span className="font-mono-data text-xs text-[var(--muted)] tabular-nums">
                          Issued Oct 22, 2024
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewModal({
                              src: mofcomCert.imageSrc!,
                              alt: mofcomCert.imageAlt ?? mofcomCert.title,
                              title: mofcomCert.title,
                              caption: `${mofcomCert.issuer} · Certificate No. ${mofcomCert.certificateNumber}`,
                            })
                          }
                          className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-[8px] border border-[var(--border-strong)] bg-[var(--raised)] font-mono-data text-xs font-semibold text-[var(--text)] hover:border-[var(--accent-border)] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Maximize2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                          <span>Inspect Certificate</span>
                        </button>
                      </div>
                    </article>
                  </ScrollSlideIn>
                )}

                {/* Card 4: Academic Degrees & Civic Leadership (Clean Unboxed Hairline Rows) */}
                <ScrollSlideIn delayMs={getCappedStaggerMs(3)} className="h-full">
                  <article className="exec-card h-full flex flex-col justify-between overflow-hidden">
                    <div className="p-5 space-y-5">
                      <div>
                        <div className="font-mono-data text-xs font-semibold text-[var(--accent-text)]">
                          Academic Pathways
                        </div>
                        <div className="mt-2.5 divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
                          {ACADEMIC_FOUNDATIONS.map((edu) => (
                            <div
                              key={edu.id}
                              className="py-2.5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1"
                            >
                              <div className="min-w-0">
                                <h4 className="text-sm font-semibold text-[var(--text)] leading-snug">
                                  {edu.title}
                                </h4>
                                <p className="text-xs text-[var(--muted)] leading-snug">
                                  {edu.institution}
                                </p>
                              </div>
                              <span className="font-mono-data text-[11px] font-semibold text-[var(--accent-text)] tabular-nums shrink-0">
                                {edu.period}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="font-mono-data text-xs font-semibold text-[var(--text)]">
                          Civic &amp; Youth Leadership
                        </div>
                        <div className="mt-2 divide-y divide-[var(--border)] border-t border-[var(--border)]">
                          {CIVIC_LEADERSHIP.map((item) => (
                            <div
                              key={item.id}
                              className="py-2 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1"
                            >
                              <span className="text-xs sm:text-[13px] font-medium text-[var(--text)]">
                                {item.role}
                              </span>
                              <span className="font-mono-data text-[11px] text-[var(--muted)] tabular-nums shrink-0">
                                {item.organization} · {item.period}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-[var(--border)] flex items-center justify-between gap-3">
                      <span className="font-mono-data text-xs text-[var(--muted)]">
                        ACCA · LSi · PUC · JCI · YSEALI
                      </span>
                      <a
                        href={LINKEDIN_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Verify academic and leadership credentials on LinkedIn"
                        className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-[8px] border border-[var(--accent-border)] bg-[var(--accent-soft)] font-mono-data text-xs font-semibold text-[var(--accent-text)] hover:bg-[var(--raised)] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <FaLinkedin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>LinkedIn Profile</span>
                        <ExternalLink className="w-3 h-3 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                </ScrollSlideIn>
              </div>
            </div>
          )}

          {/* TIER 3: VERIFIED CERTIFICATIONS DIRECTORY — Clean Hairline Rows */}
          {showCredentials && (
            <ScrollSlideIn delayMs={getCappedStaggerMs(2)}>
              <div className="exec-card p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
                  <div className="inline-flex items-center gap-2">
                    <Award
                      className="w-4 h-4 text-[var(--accent-text)]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold tracking-tight text-[var(--text)]">
                      Additional Verified Certifications
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono-data text-xs text-[var(--muted)] tabular-nums">
                      {additionalCerts.length} Verified Programs
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowMobileCerts((v) => !v)}
                      aria-expanded={showMobileCerts}
                      className="sm:hidden inline-flex min-h-[36px] items-center gap-1 rounded-[7px] border border-[var(--border-strong)] bg-[var(--raised)] px-2.5 py-1 font-mono-data text-[11px] font-medium text-[var(--text)] cursor-pointer"
                    >
                      <span>{showMobileCerts ? 'Hide' : 'View'}</span>
                      {showMobileCerts ? (
                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <div
                  className={`${
                    showMobileCerts ? 'grid' : 'hidden'
                  } sm:grid mt-2 grid-cols-1 md:grid-cols-2 gap-x-8 divide-y divide-[var(--border)] md:divide-y-0`}
                >
                  {additionalCerts.map((cert) => (
                    <div
                      key={cert.id}
                      className="py-2.5 sm:py-3 md:border-b md:border-[var(--border)] flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1"
                    >
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-semibold text-[var(--text)] leading-snug">
                          {cert.title}
                        </div>
                        <div className="text-xs text-[var(--muted)]">
                          {cert.issuer} · {cert.detail}
                        </div>
                      </div>
                      <span className="font-mono-data text-[11px] font-medium text-[var(--accent-text)] tabular-nums shrink-0">
                        {cert.date}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollSlideIn>
          )}
        </div>
      </div>

      {/* Shared Keyboard-Accessible Zoom Lightbox for Photos, Certificates & Direct Post Links */}
      <AnimatePresence>
        {previewModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={previewModal.title}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 bg-black/80"
              onClick={() => setPreviewModal(null)}
              aria-hidden="true"
            />

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2, ease: EASE_PRODUCT }}
              className="relative z-10 w-full max-w-4xl rounded-[10px] border border-[var(--border-strong)] bg-[var(--panel)] overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[var(--border)]">
                <h3 className="text-sm sm:text-base font-semibold text-[var(--text)] truncate">
                  {previewModal.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setPreviewModal(null)}
                  aria-label="Close credential preview"
                  className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[8px] border border-[var(--border)] bg-[var(--raised)] text-[var(--text)] flex items-center justify-center hover:border-[var(--border-strong)] transition-colors duration-200 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" strokeWidth={1.6} />
                </button>
              </div>

              <div className="max-h-[70vh] w-full bg-slate-950/95 flex items-center justify-center p-2">
                <SafeImage
                  src={previewModal.src}
                  fallbackSrc={previewModal.fallbackSrc}
                  alt={previewModal.alt}
                  className="max-h-[66vh] w-auto max-w-full object-contain"
                />
              </div>

              <div className="px-5 py-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
                <span>{previewModal.caption}</span>
                {previewModal.postUrl && (
                  <a
                    href={previewModal.postUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-[8px] border border-[var(--accent-border)] bg-[var(--accent-soft)] font-mono-data text-xs font-semibold text-[var(--accent-text)] hover:bg-[var(--raised)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FaLinkedin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{previewModal.postLabel ?? 'Verify Official Post'}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
