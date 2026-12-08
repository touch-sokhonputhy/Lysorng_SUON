import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  Box,
  ChevronDown,
  ChevronUp,
  Compass,
  Cpu,
  DollarSign,
  Eye,
  FilterX,
  Layers,
  Pause,
  Play,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  EXPENSE_FLOW_STAGES,
  HERO_KPIS,
  REPORTING_TURNAROUND_DATA,
  type HeroKpiId,
} from '../../data/content';
import { detectRenderCapabilities, prefersReducedMotion } from '../../utils/device';
import {
  computeDivisionNodes3D,
  getHighlightedVisualsForKpi,
  type ArchCameraPreset,
  type DivisionNode3D,
  type ThemeMode,
} from '../../utils/portfolioLogic';
import Architecture3DScene from '../three/Architecture3DScene';
import { TECH_ICONS } from '../ui/BrandIcons';
import { MetricCount } from '../ui/Primitives';

interface HeroReportCanvasProps {
  theme: ThemeMode;
}

type HeroConsoleTab = 'studio3d' | 'overview' | 'impact';

interface DivisionChartDatum {
  id: string;
  code: string;
  name: string;
  formsDigitized: number;
  automationScore: number;
  color: string;
  roleSummary: string;
  metricBadge: string;
}

const DIVISION_FORM_COUNTS: Record<string, { forms: number; score: number }> = {
  FIN: { forms: 8, score: 96 },
  PROC: { forms: 6, score: 92 },
  INV: { forms: 5, score: 88 },
  IT: { forms: 4, score: 94 },
  QS: { forms: 4, score: 86 },
  HSEQ: { forms: 3, score: 84 },
  ENG: { forms: 3, score: 90 },
  LOG: { forms: 3, score: 89 },
};

const SME_REVENUE_TRAJECTORY = [
  { scenario: 'Bear (0%)', rev2025: 142.8, rev2026: 142.8, rev2027: 142.8, color: '#F97362' },
  { scenario: 'Base (+8%)', rev2025: 142.8, rev2026: 154.2, rev2027: 166.5, color: '#10B981' },
  { scenario: 'Bull (+15%)', rev2025: 142.8, rev2026: 164.2, rev2027: 188.8, color: '#3B82F6' },
];

const ARCH_CAMERA_PRESETS: {
  key: ArchCameraPreset;
  label: string;
  fullTitle: string;
  icon: 'eye' | 'box' | 'trend' | 'dollar' | 'cpu';
}[] = [
  { key: 'overview', label: 'Studio', fullTitle: 'Executive Studio Overview', icon: 'eye' },
  { key: 'iso', label: '3/4 Iso', fullTitle: '3/4 Isometric View', icon: 'box' },
  { key: 'biFocus', label: 'Power BI', fullTitle: 'Power BI Core Dashboard', icon: 'trend' },
  { key: 'financeFocus', label: 'Finance', fullTitle: 'Finance & ACCA Ledger Wing', icon: 'dollar' },
  { key: 'automationFocus', label: 'Platform', fullTitle: 'Power Platform & Automate Wing', icon: 'cpu' },
];

export function HeroReportCanvas({ theme }: HeroReportCanvasProps) {
  const caps = useMemo(() => detectRenderCapabilities(), []);
  const reducedMotion = prefersReducedMotion();

  const [activeTab, setActiveTab] = useState<HeroConsoleTab>('studio3d');
  const [selectedKpi, setSelectedKpi] = useState<HeroKpiId | null>(null);
  const [selectedDivision, setSelectedDivision] = useState<DivisionNode3D | null>(null);

  // 3D Studio Controls
  const [cameraPreset, setCameraPreset] = useState<ArchCameraPreset>('overview');
  const [autoOrbit, setAutoOrbit] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [flowSpeed, setFlowSpeed] = useState<1 | 2>(1);
  const [burstTrigger, setBurstTrigger] = useState<number>(0);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [isViewportVisible, setIsViewportVisible] = useState<boolean>(true);
  const viewportContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = viewportContainerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        setIsViewportVisible(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const divisionNodes = useMemo(() => computeDivisionNodes3D(2.62), []);

  const divisionChartData = useMemo<DivisionChartDatum[]>(
    () =>
      divisionNodes.map((node) => {
        const counts = DIVISION_FORM_COUNTS[node.shortCode] ?? { forms: 4, score: 88 };
        return {
          id: node.id,
          code: node.shortCode,
          name: node.name,
          formsDigitized: counts.forms,
          automationScore: counts.score,
          color: node.color,
          roleSummary: node.roleSummary,
          metricBadge: node.metricBadge,
        };
      }),
    [divisionNodes]
  );

  const slicerState = getHighlightedVisualsForKpi(selectedKpi);

  const handleKpiClick = (id: HeroKpiId) => {
    const next = selectedKpi === id ? null : id;
    setSelectedKpi(next);
    setBurstTrigger((b) => b + 1);

    if (next === 'turnaround') {
      setActiveTab('impact');
    } else if (next === 'divisions') {
      setActiveTab('studio3d');
      setCameraPreset('automationFocus');
      setSelectedDivision(null);
    } else if (next === 'forms') {
      setActiveTab('studio3d');
      setCameraPreset('biFocus');
      const financeNode = divisionNodes.find((n) => n.shortCode === 'FIN') ?? null;
      setSelectedDivision(financeNode);
    } else if (next === 'students' || next === 'papers') {
      setActiveTab('impact');
    }
  };

  const handleDivisionSelect = (shortCode: string | null) => {
    setBurstTrigger((b) => b + 1);
    if (!shortCode) {
      setSelectedDivision(null);
      return;
    }
    const found = divisionNodes.find((n) => n.shortCode === shortCode) ?? null;
    setSelectedDivision((prev) => (prev?.shortCode === shortCode ? null : found));
  };

  const axisColor = theme === 'dark' ? '#94A3B8' : '#475569';
  const gridColor = theme === 'dark' ? '#1E293B' : '#E2E8F0';
  const tooltipBg = theme === 'dark' ? '#0F172A' : '#FFFFFF';
  const tooltipBorder = theme === 'dark' ? '#334155' : '#CBD5E1';

  const activeDivisionMeta = selectedDivision
    ? divisionChartData.find((d) => d.code === selectedDivision.shortCode) ?? null
    : null;

  return (
    <div
      ref={viewportContainerRef}
      data-testid="hero-report-canvas"
      className="bi-panel overflow-hidden flex flex-col"
    >
      {/* Power BI Executive Console Window Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--border)] bg-[var(--raised)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-[var(--accent)] text-[var(--accent-contrast)] shrink-0">
            {TECH_ICONS['power-bi'].render('w-3.5 h-3.5')}
          </span>
          <span className="font-mono-data text-xs font-semibold text-[var(--text)]">
            Suon_Lysorng_Portfolio.pbix
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Power BI Executive Console views"
          className="flex flex-wrap items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] p-0.5"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'studio3d'}
            onClick={() => setActiveTab('studio3d')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'studio3d'
                ? 'bg-[#10B981] text-[#04130D] font-semibold'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <Box className="w-3 h-3" strokeWidth={1.8} aria-hidden="true" />
            <span>3D Ecosystem Studio</span>
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'overview'}
            onClick={() => setActiveTab('overview')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <BarChart3 className="w-3 h-3" strokeWidth={1.7} aria-hidden="true" />
            <span>Executive Overview</span>
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'impact'}
            onClick={() => setActiveTab('impact')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'impact'
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <Layers className="w-3 h-3" strokeWidth={1.7} aria-hidden="true" />
            <span>Financial &amp; BI Impact</span>
          </button>
        </div>
      </div>

      {/* Main Console Body */}
      <div className="p-4 sm:p-5 space-y-3.5">
        {/* Interactive 5-KPI Slicer Strip */}
        <div
          role="group"
          aria-label="Interactive KPI slicers — click to cross-filter console visuals"
          className="grid grid-cols-2 sm:grid-cols-5 gap-2"
        >
          {HERO_KPIS.map((kpi) => {
            const isSelected = selectedKpi === kpi.id;
            return (
              <button
                key={kpi.id}
                type="button"
                onClick={() => handleKpiClick(kpi.id)}
                aria-pressed={isSelected}
                className={`text-left rounded-[8px] border p-2.5 transition-colors duration-150 cursor-pointer ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border)] bg-[var(--raised)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <MetricCount
                    value={kpi.value}
                    suffix={kpi.suffix}
                    className="text-base sm:text-lg font-semibold text-[var(--text)]"
                  />
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-[2px] shrink-0"
                    style={{ backgroundColor: kpi.accentColor }}
                  />
                </div>
                <div className="mt-1 text-[11px] font-medium text-[var(--text)] leading-tight">
                  {kpi.label}
                </div>
                <div className="mt-0.5 text-[10px] text-[var(--muted)] leading-snug">
                  {kpi.source}
                </div>
              </button>
            );
          })}
        </div>

        {/* Clickable 8-Division Slicer Filter Bar (FIN, PROC, INV, IT, QS, HSEQ, ENG, LOG) */}
        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] px-3.5 py-2.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-data text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              Comin Asia 8-Division Slicer (Cambodia &amp; Laos · Synced with 3D &amp; 2D)
            </span>
            <span className="font-mono-data text-[10px] text-[#10B981] font-semibold">
              {activeDivisionMeta
                ? `${activeDivisionMeta.name} (${activeDivisionMeta.code}) · ${activeDivisionMeta.formsDigitized} Forms Digitized`
                : '36 Total Forms Digitized Across 8 Divisions'}
            </span>
          </div>

          <div
            role="group"
            aria-label="Filter by Comin Asia business division"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => handleDivisionSelect(null)}
              aria-pressed={selectedDivision === null}
              className={`px-2.5 py-1 rounded-[5px] border font-mono-data text-[10px] transition-colors cursor-pointer whitespace-nowrap ${
                selectedDivision === null
                  ? 'border-[#10B981] bg-[#10B981] text-[#04130D] font-semibold'
                  : 'border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              All 8 Divisions
            </button>
            {divisionNodes.map((node) => {
              const active = selectedDivision?.shortCode === node.shortCode;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => handleDivisionSelect(node.shortCode)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[5px] border font-mono-data text-[10px] transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-[#10B981] bg-[#10B981]/15 text-[var(--text)] font-semibold'
                      : 'border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: node.color }}
                  />
                  <span>{node.shortCode}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB 1: 3D POWER PLATFORM & FINANCE BI ECOSYSTEM STUDIO */}
        {activeTab === 'studio3d' && (
          <div data-testid="hero-tab-studio3d" className="space-y-3">
            <div className="relative h-[395px] sm:h-[450px] w-full rounded-[10px] border border-[#1E293B] bg-[#090D16] overflow-hidden">
              {/* Top-Left Minimal Studio Spec Badge */}
              <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 flex items-center gap-2 rounded-[6px] border border-[#1E293B] bg-[#090D16]/90 px-2.5 py-1">
                <span className="font-mono-data text-[10px] font-semibold uppercase tracking-wider text-[#34D399]">
                  3D Power Platform &amp; SAP B1 Ecosystem
                </span>
                <span className="hidden sm:inline font-mono-data text-[10px] text-[#94A3B8]">
                  · Drag to Rotate · Scroll to Zoom · Click Bars/Tiles
                </span>
              </div>

              {/* Isolated 3D WebGL Canvas Mount */}
              {caps.hasWebGL ? (
                <div data-testid="hero-3d-ecosystem-viewport" className="h-full w-full">
                  <Architecture3DScene
                    theme={theme}
                    cameraPreset={cameraPreset}
                    selectedDivisionId={selectedDivision?.id ?? null}
                    onSelectDivision={(node) => {
                      setSelectedDivision(node);
                      setBurstTrigger((b) => b + 1);
                    }}
                    isVisible={isViewportVisible && activeTab === 'studio3d'}
                    isSoftwareGl={caps.isSoftwareGl}
                    reducedMotion={reducedMotion}
                    autoOrbit={autoOrbit}
                    isPlaying={isPlaying}
                    flowSpeed={flowSpeed}
                    burstTrigger={burstTrigger}
                  />
                </div>
              ) : (
                <div className="flex h-full w-full items-center justify-center p-6 text-center text-xs text-slate-400">
                  Switch to Executive Overview for 2D analytical charts.
                </div>
              )}

              {/* Unified Collapsible Bottom Control Dock (Zero Backdrop-Filter Over WebGL) */}
              <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-10 w-[96%] max-w-[740px] flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => setDockCollapsed((c) => !c)}
                  aria-expanded={!dockCollapsed}
                  className="pointer-events-auto mb-0.5 inline-flex items-center gap-1 rounded-t-[6px] border border-b-0 border-[#1E293B] bg-[#090D16]/95 px-2.5 py-0.5 font-mono-data text-[10px] text-[#94A3B8] hover:text-white cursor-pointer"
                >
                  {dockCollapsed ? (
                    <>
                      <ChevronUp className="w-3 h-3 text-[#10B981]" />
                      <span>Show 3D Studio Controls</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3 h-3 text-[#10B981]" />
                      <span>Hide Controls</span>
                    </>
                  )}
                </button>

                {!dockCollapsed && (
                  <div
                    data-testid="hero-3d-control-dock"
                    className="pointer-events-auto w-full rounded-[9px] border border-[#1E293B] bg-[#090D16]/95 px-2 py-1.5 shadow-xl flex flex-wrap items-center justify-between gap-1.5"
                  >
                    {/* Camera Perspective Presets */}
                    <div
                      role="group"
                      aria-label="3D camera perspective presets"
                      className="flex flex-wrap items-center gap-1"
                    >
                      {ARCH_CAMERA_PRESETS.map((preset) => {
                        const isSelected = cameraPreset === preset.key;
                        return (
                          <button
                            key={preset.key}
                            type="button"
                            title={preset.fullTitle}
                            onClick={() => setCameraPreset(preset.key)}
                            aria-pressed={isSelected}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-[5px] font-mono-data text-[10px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              isSelected
                                ? 'bg-[#10B981] text-[#04130D]'
                                : 'bg-[#111827] text-[#CBD5E1] hover:bg-[#1E293B] hover:text-white border border-[#1E293B]'
                            }`}
                          >
                            {preset.icon === 'eye' && <Eye className="w-3 h-3" />}
                            {preset.icon === 'box' && <Box className="w-3 h-3" />}
                            {preset.icon === 'trend' && <TrendingUp className="w-3 h-3" />}
                            {preset.icon === 'dollar' && <DollarSign className="w-3 h-3" />}
                            {preset.icon === 'cpu' && <Cpu className="w-3 h-3" />}
                            <span>{preset.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Simulation & Pipeline Sync Controls */}
                    <div className="flex items-center gap-1 ml-auto">
                      <button
                        type="button"
                        onClick={() => setAutoOrbit((o) => !o)}
                        aria-pressed={autoOrbit}
                        title="Toggle Studio Auto-Orbit"
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-[5px] font-mono-data text-[10px] font-semibold border transition-colors cursor-pointer ${
                          autoOrbit
                            ? 'border-[#10B981] bg-[#10B981]/20 text-[#34D399]'
                            : 'border-[#1E293B] bg-[#111827] text-[#94A3B8] hover:text-white'
                        }`}
                      >
                        <Compass className="w-3 h-3" />
                        <span>Orbit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsPlaying((p) => !p)}
                        aria-label={isPlaying ? 'Pause 3D simulation' : 'Resume 3D simulation'}
                        title={isPlaying ? 'Pause Simulation' : 'Resume Simulation'}
                        className="p-1 rounded-[5px] border border-[#1E293B] bg-[#111827] text-[#34D399] hover:bg-[#1E293B] transition-colors cursor-pointer"
                      >
                        {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => setFlowSpeed((s) => (s === 1 ? 2 : 1))}
                        aria-label={`Simulation speed ${flowSpeed}x`}
                        className="px-1.5 py-1 rounded-[5px] border border-[#1E293B] bg-[#111827] hover:bg-[#1E293B] font-mono-data text-[10px] font-semibold text-[#E2E8F0] transition-colors cursor-pointer"
                      >
                        {flowSpeed}x
                      </button>

                      <button
                        type="button"
                        onClick={() => setBurstTrigger((b) => b + 1)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-[5px] bg-white hover:bg-[#ECFDF5] text-[#090D16] font-mono-data text-[10px] font-bold transition-colors cursor-pointer"
                      >
                        <Zap className="w-3 h-3 text-[#059669]" />
                        <span>Sync</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Active 3D Division Telemetry Readout Strip */}
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--panel)] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-start sm:items-center gap-2">
                <Compass
                  className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5 sm:mt-0"
                  strokeWidth={1.7}
                />
                <div>
                  <span className="font-semibold text-[var(--text)]">
                    {activeDivisionMeta
                      ? `${activeDivisionMeta.name} (${activeDivisionMeta.code})`
                      : 'All 8 EPC Business Divisions'}
                  </span>
                  <span className="text-[var(--muted)]">
                    {' — '}
                    {activeDivisionMeta
                      ? activeDivisionMeta.roleSummary
                      : 'Interactive 3D Power BI dashboard, 6 Power Platform & ACCA glass tiles, corporate treasury coin stacks, and Power Automate gears.'}
                  </span>
                </div>
              </div>
              <span className="font-mono-data text-[10px] px-2 py-0.5 rounded bg-[var(--raised)] border border-[var(--border)] text-[var(--accent-text)] shrink-0">
                {activeDivisionMeta ? activeDivisionMeta.metricBadge : '36 Forms · SAP B1 API'}
              </span>
            </div>
          </div>
        )}

        {/* TAB 2: EXECUTIVE OVERVIEW (2D RECHARTS & AUTOMATION FLOW) */}
        {activeTab === 'overview' && (
          <div data-testid="hero-tab-overview" className="space-y-4">
            {/* Interactive Recharts 8-Division Digitized Forms & SAP B1 Workflow Bar Chart */}
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--panel)] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <div>
                  <h3 className="text-xs font-semibold text-[var(--text)]">
                    Digitized Enterprise Forms &amp; Automation Readiness by Division
                  </h3>
                  <p className="text-[11px] text-[var(--muted)]">
                    Click any division bar or slicer chip above to inspect SAP Business One &amp; Power Platform scope
                  </p>
                </div>
                <span className="font-mono-data text-[10px] px-2 py-0.5 rounded border border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981] font-semibold">
                  36 Forms · SAP B1 Service Layer
                </span>
              </div>

              <div
                className="h-[190px] w-full"
                role="img"
                aria-label="Interactive bar chart of 36 digitized business forms across 8 Comin Asia divisions: FIN (8), PROC (6), INV (5), IT (4), QS (4), HSEQ (3), ENG (3), and LOG (3)."
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={divisionChartData}
                    margin={{ top: 8, right: 12, left: -16, bottom: 2 }}
                    barCategoryGap="20%"
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                    <XAxis
                      dataKey="code"
                      tick={{ fill: axisColor, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                      axisLine={{ stroke: gridColor }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 10]}
                      ticks={[0, 2, 4, 6, 8, 10]}
                      tick={{ fill: axisColor, fontSize: 10, fontFamily: 'JetBrains Mono' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{
                        fill: theme === 'dark' ? 'rgba(16, 185, 129, 0.08)' : 'rgba(15, 41, 66, 0.05)',
                      }}
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        border: `1px solid ${tooltipBorder}`,
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontFamily: 'JetBrains Mono',
                      }}
                      formatter={(value, _name, item) => {
                        const payload = item?.payload as DivisionChartDatum | undefined;
                        return [
                          `${value ?? 0} Forms Digitized (${payload?.metricBadge ?? 'Power Platform'})`,
                          payload ? `${payload.name} (${payload.code})` : 'Division',
                        ];
                      }}
                    />
                    <Bar
                      dataKey="formsDigitized"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={38}
                      onClick={(data: unknown) => {
                        const item = data as { code?: string; payload?: { code?: string } } | null;
                        const code = item?.code ?? item?.payload?.code;
                        if (code) {
                          handleDivisionSelect(String(code));
                        }
                      }}
                      className="cursor-pointer"
                    >
                      {divisionChartData.map((entry) => {
                        const isSelected =
                          !selectedDivision || selectedDivision.shortCode === entry.code;
                        return (
                          <Cell
                            key={entry.code}
                            fill={
                              selectedDivision?.shortCode === entry.code
                                ? '#F2C811'
                                : entry.color
                            }
                            fillOpacity={isSelected ? 1 : 0.35}
                          />
                        );
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Phase 1 Expense Claim Automation Pipeline (4 Stages, Zero Truncation) */}
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--panel)] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-xs font-semibold text-[var(--text)]">
                    Phase 1 Expense Claim Automation → SAP Business One Service Layer
                  </h3>
                  <p className="text-[11px] text-[var(--muted)]">
                    End-to-end automated finance approval routing and General Ledger Journal Entry posting
                  </p>
                </div>
                <span className="font-mono-data text-[10px] px-2 py-0.5 rounded bg-[var(--raised)] border border-[var(--border)] text-[var(--muted)]">
                  Auto Journal Entries
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
                {EXPENSE_FLOW_STAGES.map((stage) => (
                  <div
                    key={stage.id}
                    className="rounded-[6px] border border-[var(--border)] bg-[var(--raised)] p-2.5 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-[var(--panel)] border border-[var(--border)] shrink-0"
                        style={{ color: stage.color }}
                      >
                        {TECH_ICONS[stage.iconKey].render('w-3.5 h-3.5')}
                      </span>
                      <span className="font-mono-data text-[10px] text-[var(--muted)]">
                        STEP {stage.step}
                      </span>
                    </div>
                    <div className="mt-2">
                      <div className="text-xs font-semibold text-[var(--text)] leading-snug">
                        {stage.title}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[var(--muted)] leading-snug">
                        {stage.subtitle}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: FINANCIAL & BI IMPACT */}
        {activeTab === 'impact' && (
          <div data-testid="hero-tab-impact" className="space-y-4">
            {/* Visual 1: RMA Multi-Entity 75% Reporting Turnaround Reduction */}
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--panel)] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div>
                  <h3 className="text-xs font-semibold text-[var(--text)]">
                    Multi-Entity Reporting Turnaround Time (Before vs. After BI Automation)
                  </h3>
                  <p className="text-[11px] text-[var(--muted)]">
                    AVR · BSP Finance · Comin Khmere / Lao / Vietnam · EFG Cambodia · RMA Automotive
                  </p>
                </div>
                <span className="font-mono-data text-[11px] font-semibold text-[#10B981]">
                  -75% Turnaround Cut
                </span>
              </div>

              <div
                className="h-[130px] w-full"
                role="img"
                aria-label="Horizontal bar chart comparing reporting turnaround time: 100% manual baseline reduced to 25% with automated Power BI and Excel Power Query (-75%)."
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={REPORTING_TURNAROUND_DATA}
                    layout="vertical"
                    margin={{ top: 6, right: 24, left: 10, bottom: 4 }}
                    barCategoryGap={14}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridColor} />
                    <XAxis
                      type="number"
                      domain={[0, 100]}
                      ticks={[0, 25, 50, 75, 100]}
                      tickFormatter={(v) => `${v}%`}
                      tick={{ fill: axisColor, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                      axisLine={{ stroke: gridColor }}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="stage"
                      width={118}
                      tick={{ fill: axisColor, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        border: `1px solid ${tooltipBorder}`,
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontFamily: 'JetBrains Mono',
                      }}
                      formatter={(value) => [`${value ?? 0}% of baseline`, 'Turnaround Time']}
                    />
                    <Bar dataKey="index" radius={[0, 4, 4, 0]} maxBarSize={24}>
                      {REPORTING_TURNAROUND_DATA.map((entry, idx) => (
                        <Cell
                          key={entry.stage}
                          fill={idx === 0 ? '#3B82F6' : '#10B981'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Visual 2: Cambodia SME 3-Scenario Revenue Forecast (Table 6 · 100 SMEs / 300 Firm-Years) */}
            <div className="rounded-[8px] border border-[var(--border)] bg-[var(--panel)] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div>
                  <h3 className="text-xs font-semibold text-[var(--text)]">
                    Cambodia SME Portfolio Revenue Projection (FY25 Base → FY27F)
                  </h3>
                  <p className="text-[11px] text-[var(--muted)]">
                    100 Cambodian SMEs · 300 Firm-Years · Calibrated to NBC, NIS &amp; World Bank
                  </p>
                </div>
                <span className="font-mono-data text-[10px] px-2 py-0.5 rounded bg-[var(--raised)] border border-[var(--border)] text-[var(--muted)]">
                  $142.8M Base → $188.8M Bull
                </span>
              </div>

              <div
                className="h-[140px] w-full"
                role="img"
                aria-label="Bar chart comparing 2027 forecast revenue across Bear ($142.8M), Base ($166.5M), and Bull ($188.8M) scenarios."
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={SME_REVENUE_TRAJECTORY}
                    margin={{ top: 8, right: 16, left: -8, bottom: 2 }}
                    barCategoryGap="24%"
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                    <XAxis
                      dataKey="scenario"
                      tick={{ fill: axisColor, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                      axisLine={{ stroke: gridColor }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[100, 200]}
                      tickFormatter={(v) => `$${v}M`}
                      tick={{ fill: axisColor, fontSize: 10, fontFamily: 'JetBrains Mono' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        border: `1px solid ${tooltipBorder}`,
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontFamily: 'JetBrains Mono',
                      }}
                      formatter={(value) => [`$${value ?? 0}M USD`, '2027F Aggregate Revenue']}
                    />
                    <Bar dataKey="rev2027" radius={[4, 4, 0, 0]} maxBarSize={42}>
                      {SME_REVENUE_TRAJECTORY.map((entry) => (
                        <Cell key={entry.scenario} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Console Status Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-t border-[var(--border)] bg-[var(--raised)] text-[11px] text-[var(--muted)]">
        <span className="font-mono-data">
          Interactive Power BI Executive Console · 3D &amp; 2D Verified Telemetry
        </span>
        {selectedKpi || selectedDivision ? (
          <button
            type="button"
            onClick={() => {
              setSelectedKpi(null);
              setSelectedDivision(null);
              setCameraPreset('overview');
            }}
            className="inline-flex items-center gap-1 font-mono-data text-[var(--accent-text)] hover:underline cursor-pointer"
          >
            <FilterX className="w-3 h-3" strokeWidth={1.5} />
            <span>
              Reset filter (
              {selectedDivision
                ? `${selectedDivision.name} (${selectedDivision.shortCode})`
                : slicerState.filterSummary}
              )
            </span>
          </button>
        ) : (
          <span className="font-mono-data text-[10px]">
            Click KPI slicers, division chips, or 3D bars to inspect
          </span>
        )}
      </div>
    </div>
  );
}
