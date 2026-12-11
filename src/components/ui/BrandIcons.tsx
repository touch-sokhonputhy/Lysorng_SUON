import React from 'react';
import { SiPython, SiSap } from 'react-icons/si';
import { PiMicrosoftExcelLogoFill } from 'react-icons/pi';
import { FaMicrosoft, FaScaleBalanced } from 'react-icons/fa6';
import { TbSql } from 'react-icons/tb';
import {
  BarChart3,
  Calculator,
  CalendarClock,
  Coins,
  Database,
  FileSpreadsheet,
  FolderKanban,
  GraduationCap,
  Landmark,
  Layers,
  Network,
  Presentation,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Workflow,
} from 'lucide-react';
import type { SkillMarqueeIconId } from '../../data/skillMarquee';

export type TechIconKey =
  | 'power-bi'
  | 'excel'
  | 'power-apps'
  | 'power-automate'
  | 'sharepoint'
  | 'sap'
  | 'python'
  | 'sql'
  | 'dax'
  | 'star-schema'
  | 'financial-modeling'
  | 'credit-risk'
  | 'workforce'
  | 'microsoft';

export interface TechIconMeta {
  label: string;
  brandColor: string;
  render: (className?: string) => React.ReactNode;
}

/**
 * Verified bundled brand icons (react-icons/si, react-icons/pi, react-icons/fa6, react-icons/tb)
 * paired with clean 1.5px Lucide fallbacks where Simple Icons omits Microsoft product marks.
 * No hand-drawn fake logos.
 */
export const TECH_ICONS: Record<TechIconKey, TechIconMeta> = {
  'power-bi': {
    label: 'Microsoft Power BI',
    brandColor: '#F2C811',
    render: (className = 'w-4 h-4') => (
      <BarChart3 className={className} strokeWidth={1.75} aria-hidden="true" />
    ),
  },
  excel: {
    label: 'Microsoft Excel',
    brandColor: '#21A366',
    render: (className = 'w-4 h-4') => (
      <PiMicrosoftExcelLogoFill className={className} aria-hidden="true" />
    ),
  },
  'power-apps': {
    label: 'Microsoft Power Apps',
    brandColor: '#8B5CF6',
    render: (className = 'w-4 h-4') => (
      <Layers className={className} strokeWidth={1.6} aria-hidden="true" />
    ),
  },
  'power-automate': {
    label: 'Microsoft Power Automate',
    brandColor: '#3B82F6',
    render: (className = 'w-4 h-4') => (
      <Workflow className={className} strokeWidth={1.6} aria-hidden="true" />
    ),
  },
  sharepoint: {
    label: 'Microsoft SharePoint',
    brandColor: '#14B8A6',
    render: (className = 'w-4 h-4') => (
      <FolderKanban className={className} strokeWidth={1.6} aria-hidden="true" />
    ),
  },
  sap: {
    label: 'SAP Business One',
    brandColor: '#0FAAFF',
    render: (className = 'w-5 h-5') => (
      <SiSap className={className} aria-hidden="true" />
    ),
  },
  python: {
    label: 'Python',
    brandColor: '#3776AB',
    render: (className = 'w-4 h-4') => (
      <SiPython className={className} aria-hidden="true" />
    ),
  },
  sql: {
    label: 'SAP SQL',
    brandColor: '#3B82F6',
    render: (className = 'w-4 h-4') => (
      <TbSql className={className} aria-hidden="true" />
    ),
  },
  dax: {
    label: 'DAX & Power Query',
    brandColor: '#F2C811',
    render: (className = 'w-4 h-4') => (
      <Calculator className={className} strokeWidth={1.6} aria-hidden="true" />
    ),
  },
  'star-schema': {
    label: 'Star Schema Modeling',
    brandColor: '#14B8A6',
    render: (className = 'w-4 h-4') => (
      <Database className={className} strokeWidth={1.6} aria-hidden="true" />
    ),
  },
  'financial-modeling': {
    label: 'Financial Modeling',
    brandColor: '#21A366',
    render: (className = 'w-4 h-4') => (
      <FileSpreadsheet className={className} strokeWidth={1.6} aria-hidden="true" />
    ),
  },
  'credit-risk': {
    label: 'Credit Risk Analysis',
    brandColor: '#F97362',
    render: (className = 'w-4 h-4') => (
      <ShieldCheck className={className} strokeWidth={1.6} aria-hidden="true" />
    ),
  },
  workforce: {
    label: 'Workforce & C&B Analytics',
    brandColor: '#3B82F6',
    render: (className = 'w-4 h-4') => (
      <TrendingUp className={className} strokeWidth={1.6} aria-hidden="true" />
    ),
  },
  microsoft: {
    label: 'Microsoft Power Platform',
    brandColor: '#00A4EF',
    render: (className = 'w-4 h-4') => (
      <FaMicrosoft className={className} aria-hidden="true" />
    ),
  },
};

export function resolveTagIconKey(tag: string): TechIconKey {
  const lower = tag.toLowerCase();
  if (lower.includes('power bi')) return 'power-bi';
  if (lower.includes('excel')) return 'excel';
  if (lower.includes('power apps')) return 'power-apps';
  if (lower.includes('power automate')) return 'power-automate';
  if (lower.includes('sharepoint')) return 'sharepoint';
  if (lower.includes('sap sql')) return 'sql';
  if (lower.includes('sap')) return 'sap';
  if (lower.includes('python')) return 'python';
  if (lower.includes('dax') || lower.includes('power query')) return 'dax';
  if (lower.includes('star schema')) return 'star-schema';
  if (lower.includes('credit')) return 'credit-risk';
  if (lower.includes('workforce') || lower.includes('c&b') || lower.includes('hr')) return 'workforce';
  if (lower.includes('financial')) return 'financial-modeling';
  return 'power-bi';
}

export function TechBadge({
  label,
  iconKey,
  className = '',
}: {
  label: string;
  iconKey?: TechIconKey;
  className?: string;
}) {
  const key = iconKey ?? resolveTagIconKey(label);
  const meta = TECH_ICONS[key];
  return (
    <span
      className={`group/tag inline-flex items-center gap-1.5 px-2 py-1 rounded-[6px] border border-[var(--border)] bg-[var(--raised)] font-mono-data text-[11px] text-[var(--text)] whitespace-nowrap transition-colors hover:border-[var(--border-strong)] ${className}`}
    >
      <span
        className="text-[var(--muted)] transition-colors duration-150 group-hover/tag:text-[var(--tag-color)] flex items-center"
        style={{ ['--tag-color' as string]: meta.brandColor }}
      >
        {meta.render('w-3.5 h-3.5')}
      </span>
      <span>{label}</span>
    </span>
  );
}

/**
 * Custom engineered 'SL' Financial Intelligence & BI Logo Mark (matches /public/favicon.svg).
 * Combines geometric S + L monogram with ascending 3D-style BI analytics columns and an upward emerald trend trajectory.
 */
export function SlBrandLogo({
  className = 'w-8 h-8',
  svgRef,
  dataTestId,
}: {
  className?: string;
  svgRef?: React.Ref<SVGSVGElement>;
  dataTestId?: string;
}) {
  const uid = React.useId();
  return (
    <svg
      ref={svgRef}
      data-testid={dataTestId}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      role="img"
      aria-label="SL Financial Intelligence Logo"
    >
      <defs>
        <linearGradient id={`slBg-${uid}`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F2942" />
          <stop offset="55%" stopColor="#091929" />
          <stop offset="100%" stopColor="#062E22" />
        </linearGradient>
        <linearGradient
          id={`slEmerald-${uid}`}
          x1="12"
          y1="52"
          x2="54"
          y2="12"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#059669" />
          <stop offset="50%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>
        <linearGradient
          id={`slGold-${uid}`}
          x1="14"
          y1="16"
          x2="50"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
      </defs>

      <rect
        data-logo-part="outer-rect"
        x="2"
        y="2"
        width="60"
        height="60"
        rx="15"
        fill={`url(#slBg-${uid})`}
        stroke={`url(#slEmerald-${uid})`}
        strokeWidth="2.5"
      />
      <rect
        data-logo-part="inner-rect"
        x="6"
        y="6"
        width="52"
        height="52"
        rx="11.5"
        stroke="#34D399"
        strokeOpacity="0.24"
        strokeWidth="1"
      />

      {/* Ascending BI Analytics Columns */}
      <rect
        data-logo-part="bi-bar"
        x="37"
        y="34"
        width="3.8"
        height="13"
        rx="1.5"
        fill="#10B981"
        fillOpacity="0.38"
      />
      <rect
        data-logo-part="bi-bar"
        x="42.5"
        y="27"
        width="3.8"
        height="20"
        rx="1.5"
        fill="#10B981"
        fillOpacity="0.62"
      />
      <rect
        data-logo-part="bi-bar"
        x="48"
        y="19"
        width="3.8"
        height="28"
        rx="1.5"
        fill={`url(#slEmerald-${uid})`}
      />

      {/* Geometric 'S' Monogram */}
      <path
        data-logo-part="monogram"
        d="M28.5 20.5H17.5C15.567 20.5 14 22.067 14 24V27.5C14 29.433 15.567 31 17.5 31H25C26.933 31 28.5 32.567 28.5 34.5V39.5C28.5 41.433 26.933 43 25 43H14"
        stroke={`url(#slGold-${uid})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Geometric 'L' Monogram */}
      <path
        data-logo-part="monogram"
        d="M34 17V43H49.5"
        stroke={`url(#slEmerald-${uid})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Upward Financial Trend Trajectory & Peak Node */}
      <path
        data-logo-part="trend"
        d="M15 16L25 12.5L34 15.5L49.5 11.5"
        stroke="#34D399"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        data-logo-part="trend"
        cx="49.5"
        cy="11.5"
        r="2.6"
        fill="#F8FAFC"
        stroke="#10B981"
        strokeWidth="1.5"
      />
    </svg>
  );
}

/**
 * Full-color 18x18 official brand and financial domain SVG icons for the dual-row skill marquee.
 */
export function SkillMarqueeIcon({
  id,
  className = 'w-[18px] h-[18px] shrink-0',
}: {
  id: SkillMarqueeIconId;
  className?: string;
}) {
  switch (id) {
    case 'power-bi':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="11" width="4.5" height="10" rx="1.2" fill="#C88A04" />
          <rect x="9.75" y="7" width="4.5" height="14" rx="1.2" fill="#E6AD10" />
          <rect x="16.5" y="3" width="4.5" height="18" rx="1.2" fill="#F2C811" />
        </svg>
      );
    case 'advanced-excel':
      return <PiMicrosoftExcelLogoFill className={className} aria-hidden="true" />;
    case 'dax-power-query':
      return <Calculator className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'star-schema':
      return <Network className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'python-etl':
      return <SiPython className={className} aria-hidden="true" />;
    case 'power-apps':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2.5L21 12L12 21.5L3 12L12 2.5Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M12 7L17 12L12 17L7 12L12 7Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'power-automate':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M3.5 6.5H13.2L19.5 12L13.2 17.5H3.5L9.8 12L3.5 6.5Z"
            fill="currentColor"
          />
          <path
            d="M11 6.5H15.5L21.5 12L15.5 17.5H11L17 12L11 6.5Z"
            fill="currentColor"
            fillOpacity="0.45"
          />
        </svg>
      );
    case 'sharepoint':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="11.5" cy="9.5" r="5.5" fill="currentColor" />
          <circle cx="16.5" cy="14" r="4.2" fill="currentColor" fillOpacity="0.72" />
          <circle cx="9.5" cy="16.5" r="3.6" fill="currentColor" fillOpacity="0.52" />
          <rect
            x="2.5"
            y="7.5"
            width="9"
            height="9"
            rx="2"
            fill="#FFFFFF"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M5.6 13.7C5.6 14.3 6.2 14.7 7 14.7C7.9 14.7 8.4 14.2 8.4 13.5C8.4 12.1 5.7 12.4 5.7 10.9C5.7 10.2 6.3 9.7 7.1 9.7C7.8 9.7 8.3 10 8.5 10.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'sap-b1':
      return <SiSap className="w-[22px] h-[18px] shrink-0" aria-hidden="true" />;
    case 'sap-sql':
      return <Database className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'financial-modeling':
      return <FileSpreadsheet className={className} strokeWidth={1.85} aria-hidden="true" />;
    case '14-ratios':
      return <FaScaleBalanced className={className} aria-hidden="true" />;
    case 'credit-risk':
      return <ShieldAlert className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'scenario-analysis':
      return <TrendingUp className={className} strokeWidth={1.9} aria-hidden="true" />;
    case 'pl-bs':
      return <Landmark className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'ar-ap-aging':
      return <CalendarClock className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'cfo-cba':
      return <Coins className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'kpi-storytelling':
      return <Presentation className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'data-security':
      return <ShieldCheck className={className} strokeWidth={1.85} aria-hidden="true" />;
    case 'acca-fia':
      return <GraduationCap className={className} strokeWidth={1.85} aria-hidden="true" />;
  }
}


