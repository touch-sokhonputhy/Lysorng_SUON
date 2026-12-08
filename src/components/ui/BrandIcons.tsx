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
