import React from 'react';
import { SiPython, SiSap } from 'react-icons/si';
import { PiMicrosoftExcelLogoFill } from 'react-icons/pi';
import { FaMicrosoft } from 'react-icons/fa6';
import { TbSql } from 'react-icons/tb';
import {
  BarChart3,
  Calculator,
  Database,
  FileSpreadsheet,
  FolderKanban,
  Layers,
  ShieldCheck,
  TrendingUp,
  Workflow,
} from 'lucide-react';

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

