import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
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
  ArrowRight,
  Box,
  ChevronDown,
  ChevronUp,
  Compass,
  FilterX,
  Maximize2,
  Pause,
  Play,
  RotateCw,
  Zap,
} from 'lucide-react';
import {
  COMIN_ASIA_DIVISIONS,
  EXPENSE_FLOW_STAGES,
  HERO_DASHBOARD_IMG,
  HERO_KPIS,
  REPORTING_TURNAROUND_DATA,
  type HeroKpiId,
} from '../../data/content';
import { detectRenderCapabilities, prefersReducedMotion } from '../../utils/device';
import {
  computeDivisionNodes3D,
  getHighlightedVisualsForKpi,
  isPlaceholderUrl,
  type ArchCameraPreset,
  type DivisionNode3D,
  type ThemeMode,
} from '../../utils/portfolioLogic';
import { TECH_ICONS } from '../ui/BrandIcons';
import { MetricCount, Modal } from '../ui/Primitives';

const LazyArchitecture3DScene = lazy(() => import('../three/Architecture3DScene'));

class HeroWebGLErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface HeroReportCanvasProps {
  theme: ThemeMode;
}

const ARCH_CAMERA_PRESETS: { id: ArchCameraPreset; label: string; summary: string }[] = [
  {
    id: 'overview',
    label: 'Overview',
    summary: 'Unified Power Platform, Power BI & SAP Business One Service Layer Ecosystem across 8 Divisions',
  },
  {
    id: 'biFocus',
    label: 'Power BI',
    summary: 'Holographic Executive Dashboard · Real-time DAX KPIs & -50% Reporting Turnaround',
  },
  {
    id: 'financeFocus',
    label: 'Finance',
    summary: 'Cambodia SME Credit Risk & Financial Portfolio ($142.8M FY25 Base → $166.5M–$188.8M FY27F)',
  },
  {
    id: 'automationFocus',
    label: 'Automate',
    summary: 'Power Automate Approval Flows + SAP B1 Service Layer API (36 Forms Digitized)',
  },
];

export function HeroReportCanvas({ theme }: HeroReportCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'3d' | 'summary' | 'divisions'>('3d');
  const [selectedKpi, setSelectedKpi] = useState<HeroKpiId | null>(null);
  const [imgError, setImgError] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  // 3D Holographic Ecosystem state
  const [cameraPreset, setCameraPreset] = useState<ArchCameraPreset>('overview');
  const [selectedDivision, setSelectedDivision] = useState<DivisionNode3D | null>(null);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [flowSpeed, setFlowSpeed] = useState<1 | 2>(1);
  const [burstTrigger, setBurstTrigger] = useState(0);
  const [studioOpen, setStudioOpen] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [capabilities, setCapabilities] = useState(() => ({
    hasWebGL: false,
    isSoftwareGl: false,
    isLowEndDevice: false,
    isTouchDevice: false,
  }));
  const [reducedMotion, setReducedMotion] = useState(false);

  const divisionNodes = useMemo(() => computeDivisionNodes3D(2.62), []);

  useEffect(() => {
    const caps = detectRenderCapabilities();
    setCapabilities(caps);
    setReducedMotion(prefersReducedMotion());
    if (caps.isSoftwareGl) {
      setAutoOrbit(false);
    }

    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => setIsVisible(entries[0]?.isIntersecting ?? true),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const hasCustomScreenshot = !isPlaceholderUrl(HERO_DASHBOARD_IMG) && !imgError;
  const slicerState = getHighlightedVisualsForKpi(selectedKpi);
  const canUse3D = capabilities.hasWebGL && !capabilities.isLowEndDevice;

  const handleKpiClick = (id: HeroKpiId) => {
    const next = selectedKpi === id ? null : id;
    setSelectedKpi(next);
    if (next === 'turnaround') {
      if (activeTab === '3d' && canUse3D) {
        setCameraPreset('biFocus');
        setBurstTrigger((c) => c + 1);
      } else {
        setActiveTab('summary');
      }
    } else if (next === 'divisions') {
      setActiveTab(canUse3D ? '3d' : 'divisions');
      setSelectedDivision(null);
      setCameraPreset('overview');
    } else if (next === 'forms') {
      if (activeTab === '3d' && canUse3D) {
        const financeNode = divisionNodes.find((n) => n.name === 'Finance') ?? null;
        setSelectedDivision(financeNode);
        setCameraPreset('automationFocus');
        setBurstTrigger((c) => c + 1);
      } else {
        setActiveTab('summary');
      }
    }
  };

  const handleSyncPipeline = () => {
    setBurstTrigger((c) => c + 1);
  };

  const activePresetInfo =
    ARCH_CAMERA_PRESETS.find((p) => p.id === cameraPreset) ?? ARCH_CAMERA_PRESETS[0];

  const axisColor = theme === 'dark' ? '#8B93A5' : '#5A6272';
  const gridColor = theme === 'dark' ? '#232835' : '#E3E6EC';
  const tooltipBg = theme === 'dark' ? '#181C25' : '#FFFFFF';
  const tooltipBorder = theme === 'dark' ? '#343B4D' : '#CBD1DD';

  const divisionMapFallback = (
    <div className="rounded-[8px] border border-[var(--border)] bg-[var(--panel)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-xs font-semibold text-[var(--text)]">
            Comin Asia Digital Transformation Map (Cambodia &amp; Laos)
          </h3>
          <p className="text-[11px] text-[var(--muted)]">
            8 business divisions consolidated onto Microsoft Power Platform &amp; SAP Business One
          </p>
        </div>
        <span className="font-mono-data text-[10px] text-[var(--accent-text)]">
          36 Forms Digitized
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        <div className="sm:col-span-6 grid grid-cols-2 gap-1.5">
          {COMIN_ASIA_DIVISIONS.map((division) => (
            <div
              key={division}
              className="px-2.5 py-2 rounded-[6px] border border-[var(--border)] bg-[var(--raised)] text-xs font-medium text-[var(--text)]"
            >
              {division}
            </div>
          ))}
        </div>

        <div className="hidden sm:flex sm:col-span-1 justify-center text-[var(--muted)]">
          <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
        </div>

        <div className="sm:col-span-5 space-y-2">
          <div className="rounded-[6px] border border-[var(--accent-border)] bg-[var(--raised)] p-3">
            <div className="font-mono-data text-[10px] text-[var(--accent-text)]">
              In-House Low-Code Layer
            </div>
            <div className="mt-1 text-xs font-semibold text-[var(--text)]">
              Microsoft Power Platform
            </div>
            <p className="mt-1 text-[11px] text-[var(--muted)]">
              Power Apps · Power Automate · SharePoint · Power BI
            </p>
          </div>
          <div className="rounded-[6px] border border-[var(--border)] bg-[var(--raised)] p-3">
            <div className="font-mono-data text-[10px] text-[#0FAAFF]">
              ERP Core Integration
            </div>
            <div className="mt-1 text-xs font-semibold text-[var(--text)]">
              SAP Business One (Service Layer API)
            </div>
            <p className="mt-1 text-[11px] text-[var(--muted)]">
              Automated Journal Entry posting &amp; regional P&amp;L / AR / AP reporting
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div
      ref={containerRef}
      data-testid="hero-report-canvas"
      className="bi-panel overflow-hidden flex flex-col"
    >
      {/* Power BI / Virtual Analytics App Window Title Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--border)] bg-[var(--raised)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-5 w-5 items-center justify-center rounded bg-[var(--accent)] text-[var(--accent-contrast)] shrink-0">
            {TECH_ICONS['power-bi'].render('w-3.5 h-3.5')}
          </span>
          <span className="font-mono-data text-xs font-medium text-[var(--text)] truncate">
            Suon_Lysorng_Portfolio.pbix
          </span>
        </div>

        {!hasCustomScreenshot && (
          <div
            role="tablist"
            aria-label="Report canvas pages"
            className="flex items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] p-0.5"
          >
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === '3d'}
              onClick={() => setActiveTab('3d')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === '3d'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                  : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              <Box className="w-3 h-3" strokeWidth={1.7} aria-hidden="true" />
              <span>3D Virtual Twin</span>
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === 'summary'}
              onClick={() => setActiveTab('summary')}
              className={`px-2.5 py-1 rounded-[4px] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'summary'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                  : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              Executive Summary
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === 'divisions'}
              onClick={() => setActiveTab('divisions')}
              className={`px-2.5 py-1 rounded-[4px] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'divisions'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                  : 'text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              8-Division Map
            </button>
          </div>
        )}
      </div>

      {/* Main Canvas Body */}
      {hasCustomScreenshot ? (
        <div className="relative bg-[var(--panel)] p-3">
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            aria-label="Expand Power BI dashboard screenshot"
            className="group relative block w-full overflow-hidden rounded-[8px] border border-[var(--border)] cursor-pointer"
          >
            <img
              src={HERO_DASHBOARD_IMG}
              alt="Power BI Executive Financial Dashboard by Suon Lysorng"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-auto object-cover"
            />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] bg-black/75 text-white font-mono-data text-[11px]">
              <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Zoom</span>
            </span>
          </button>
          <Modal
            open={zoomOpen}
            onClose={() => setZoomOpen(false)}
            title="Power BI Dashboard Screenshot"
          >
            <img
              src={HERO_DASHBOARD_IMG}
              alt="Power BI Executive Financial Dashboard by Suon Lysorng"
              referrerPolicy="no-referrer"
              className="w-full h-auto rounded-[6px]"
            />
          </Modal>
        </div>
      ) : (
        <div className="p-4 sm:p-5 space-y-4">
          {/* Interactive KPI Slicer Strip (strictly verified numbers) */}
          <div
            role="group"
            aria-label="Interactive KPI slicers — click to cross-highlight visuals"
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

          {activeTab === '3d' ? (
            /* Tab 1 (Default): Executive Holographic Power Platform Finance & BI 3D Ecosystem */
            <div
              data-testid="hero-3d-twin-panel"
              data-render-mode={canUse3D ? 'webgl' : 'fallback'}
              className="rounded-[8px] border border-[var(--border)] bg-[var(--panel)] overflow-hidden"
            >
              {/* Executive 3D Control Header Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b border-[var(--border)] bg-[var(--raised)]">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="h-2 w-2 rounded-full bg-[#10B981] shrink-0" />
                  <h3 className="text-xs font-semibold text-[var(--text)] truncate">
                    Power Platform · Finance &amp; BI 3D Ecosystem
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {/* 4 Camera Focus Presets from reference */}
                  <div
                    role="group"
                    aria-label="3D camera focus presets"
                    className="flex items-center gap-0.5 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] p-0.5"
                  >
                    {ARCH_CAMERA_PRESETS.map((preset) => {
                      const active = cameraPreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setCameraPreset(preset.id)}
                          aria-pressed={active}
                          className={`px-2 py-0.5 rounded-[4px] font-mono-data text-[10px] transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#10B981] text-[#04130D] font-semibold'
                              : 'text-[var(--muted)] hover:text-[var(--text)]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Play / Pause & 1x / 2x Speed */}
                  {canUse3D && !capabilities.isSoftwareGl && (
                    <>
                      <button
                        type="button"
                        onClick={() => setIsPlaying((v) => !v)}
                        aria-pressed={isPlaying}
                        title={isPlaying ? 'Pause data stream' : 'Resume data stream'}
                        className="inline-flex items-center justify-center p-1 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                      >
                        {isPlaying ? (
                          <Pause className="w-3 h-3" strokeWidth={1.7} />
                        ) : (
                          <Play className="w-3 h-3" strokeWidth={1.7} />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setFlowSpeed((s) => (s === 1 ? 2 : 1))}
                        title="Toggle pipeline flow speed"
                        className="px-1.5 py-0.5 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] font-mono-data text-[10px] text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                      >
                        {flowSpeed}x
                      </button>
                    </>
                  )}

                  {/* Sync Pipeline Burst Button */}
                  {canUse3D && (
                    <button
                      type="button"
                      data-testid="hero-sync-pipeline-btn"
                      onClick={handleSyncPipeline}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-[6px] border border-[#10B981]/50 bg-[#10B981]/15 font-mono-data text-[10px] font-semibold text-[#10B981] hover:bg-[#10B981]/25 cursor-pointer"
                    >
                      <Zap className="w-3 h-3" strokeWidth={1.8} />
                      <span>Sync Pipeline</span>
                    </button>
                  )}

                  {canUse3D && (
                    <button
                      type="button"
                      data-testid="open-hero-virtual-studio"
                      onClick={() => {
                        setDockCollapsed(false);
                        setStudioOpen(true);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--panel)] font-mono-data text-[10px] font-medium text-[var(--text)] hover:bg-[var(--raised)] cursor-pointer"
                    >
                      <Maximize2 className="w-3 h-3" strokeWidth={1.6} />
                      <span>Studio</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Unobstructed 3D Holographic Viewport (Zero backdrop-filter overlays) */}
              {canUse3D ? (
                <div className="relative h-[310px] sm:h-[345px] w-full bg-[#090D16]">
                  {!studioOpen && (
                    <HeroWebGLErrorBoundary fallback={<div className="p-4">{divisionMapFallback}</div>}>
                      <Suspense
                        fallback={
                          <div className="w-full h-full flex items-center justify-center font-mono-data text-xs text-[#94A3B8]">
                            Initializing Holographic Power BI 3D Ecosystem...
                          </div>
                        }
                      >
                        <div className="w-full h-full" aria-hidden="true">
                          <LazyArchitecture3DScene
                            theme={theme}
                            cameraPreset={cameraPreset}
                            selectedDivisionId={selectedDivision?.id ?? null}
                            onSelectDivision={setSelectedDivision}
                            isVisible={isVisible}
                            isSoftwareGl={capabilities.isSoftwareGl}
                            reducedMotion={reducedMotion}
                            autoOrbit={autoOrbit}
                            isPlaying={isPlaying}
                            flowSpeed={flowSpeed}
                            burstTrigger={burstTrigger}
                          />
                        </div>
                      </Suspense>
                    </HeroWebGLErrorBoundary>
                  )}

                  {/* Minimal solid corner telemetry tag */}
                  <div className="pointer-events-none absolute top-2.5 left-3 px-2 py-1 rounded-[5px] bg-[#0F172A] border border-[#1E293B] font-mono-data text-[10px] text-[#94A3B8]">
                    Drag to orbit · Scroll to zoom · Click 3D bars
                  </div>
                </div>
              ) : (
                <div className="p-3">{divisionMapFallback}</div>
              )}

              {/* Bottom Interactive Division Bar Selector & Live Role Readout */}
              <div className="border-t border-[var(--border)] bg-[var(--raised)] px-3.5 py-2.5 space-y-2">
                <div
                  role="group"
                  aria-label="Inspect Comin Asia business divisions"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedDivision(null)}
                    aria-pressed={selectedDivision === null}
                    className={`px-2 py-0.5 rounded-[5px] border font-mono-data text-[10px] transition-colors cursor-pointer ${
                      selectedDivision === null
                        ? 'border-[#10B981] bg-[#10B981] text-[#04130D] font-semibold'
                        : 'border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    All 8 Divisions
                  </button>
                  {divisionNodes.map((node) => {
                    const active = selectedDivision?.id === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedDivision(active ? null : node)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[5px] border font-mono-data text-[10px] transition-colors cursor-pointer ${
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

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-0.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <Compass className="w-3.5 h-3.5 text-[#10B981] shrink-0" strokeWidth={1.6} />
                    <span className="font-semibold text-[var(--text)] shrink-0">
                      {selectedDivision ? selectedDivision.name : activePresetInfo.label}
                    </span>
                    <span className="text-[var(--muted)] truncate">
                      —{' '}
                      {selectedDivision
                        ? selectedDivision.roleSummary
                        : activePresetInfo.summary}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === 'summary' ? (
            <div className="space-y-4">
              {/* Visual 1: Real Expense Claim Automation Flow */}
              <div
                className={`rounded-[8px] border p-3.5 transition-colors duration-150 ${
                  slicerState.highlightFlow
                    ? 'border-[var(--accent)] bg-[var(--panel)]'
                    : 'border-[var(--border)] bg-[var(--panel)]'
                } ${selectedKpi && !slicerState.highlightFlow ? 'opacity-55' : 'opacity-100'}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-xs font-semibold text-[var(--text)]">
                      Phase 1 Expense Claim Automation Architecture
                    </h3>
                    <p className="text-[11px] text-[var(--muted)]">
                      Comin Asia · Replaces external SAP add-on modules (36 forms across 8 divisions)
                    </p>
                  </div>
                  <span className="font-mono-data text-[10px] px-2 py-0.5 rounded bg-[var(--raised)] border border-[var(--border)] text-[var(--muted)]">
                    SAP Service Layer API
                  </span>
                </div>

                {/* 4-Stage Pipeline with Animated Connectors */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 relative">
                  {EXPENSE_FLOW_STAGES.map((stage, idx) => (
                    <div key={stage.id} className="relative flex items-center">
                      <div className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--raised)] p-2.5">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-[var(--panel)] border border-[var(--border)]"
                            style={{ color: stage.color }}
                          >
                            {TECH_ICONS[stage.iconKey].render('w-3.5 h-3.5')}
                          </span>
                          <span className="font-mono-data text-[10px] text-[var(--muted)]">
                            {stage.step}
                          </span>
                        </div>
                        <div className="mt-2 text-xs font-semibold text-[var(--text)] leading-tight">
                          {stage.title}
                        </div>
                        <div className="mt-0.5 text-[10px] text-[var(--muted)]">
                          {stage.subtitle}
                        </div>
                      </div>

                      {idx < EXPENSE_FLOW_STAGES.length - 1 && (
                        <div
                          aria-hidden="true"
                          className="hidden sm:flex items-center justify-center w-4 -mr-2 z-10 shrink-0"
                        >
                          <svg viewBox="0 0 24 12" className="w-4 h-3 overflow-visible">
                            <line
                              x1="0"
                              y1="6"
                              x2="20"
                              y2="6"
                              stroke={stage.color}
                              strokeWidth="1.75"
                              className="animate-connector-flow"
                            />
                            <polygon points="18,3 24,6 18,9" fill={stage.color} />
                          </svg>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Visual 2: Recharts Before / After Reporting Turnaround (Real 50% Reduction) */}
              <div
                className={`rounded-[8px] border p-3.5 transition-colors duration-150 ${
                  slicerState.highlightTurnaround
                    ? 'border-[var(--accent)] bg-[var(--panel)]'
                    : 'border-[var(--border)] bg-[var(--panel)]'
                } ${selectedKpi && !slicerState.highlightTurnaround ? 'opacity-55' : 'opacity-100'}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div>
                    <h3 className="text-xs font-semibold text-[var(--text)]">
                      Reporting Turnaround Time (Before vs. After Automation)
                    </h3>
                    <p className="text-[11px] text-[var(--muted)]">
                      RMA Cambodia multi-entity Power BI &amp; Excel Power Query workflows
                    </p>
                  </div>
                  <span className="font-mono-data text-[11px] font-semibold text-[#21A366]">
                    -50% processing time
                  </span>
                </div>

                <div
                  className="h-[132px] w-full"
                  role="img"
                  aria-label="Bar chart comparing weekly and monthly reporting turnaround time: 100% manual baseline reduced to 50% after Power BI and Excel workflow automation."
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={REPORTING_TURNAROUND_DATA}
                      layout="vertical"
                      margin={{ top: 6, right: 24, left: 10, bottom: 4 }}
                      barCategoryGap={14}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        horizontal={false}
                        stroke={gridColor}
                      />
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
                        width={112}
                        tick={{ fill: axisColor, fontSize: 11, fontFamily: 'Inter' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(15,20,32,0.03)' }}
                        contentStyle={{
                          backgroundColor: tooltipBg,
                          border: `1px solid ${tooltipBorder}`,
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontFamily: 'JetBrains Mono',
                        }}
                        formatter={(value) => [`${value ?? 0}% of baseline`, 'Turnaround']}
                      />
                      <Bar dataKey="index" radius={[0, 4, 4, 0]} maxBarSize={26}>
                        {REPORTING_TURNAROUND_DATA.map((entry, idx) => (
                          <Cell
                            key={entry.stage}
                            fill={idx === 0 ? '#3B82F6' : '#21A366'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Visually hidden accessible data table */}
                <table className="sr-only">
                  <caption>Reporting turnaround before and after Power BI automation</caption>
                  <thead>
                    <tr>
                      <th>Stage</th>
                      <th>Relative Turnaround</th>
                    </tr>
                  </thead>
                  <tbody>
                    {REPORTING_TURNAROUND_DATA.map((row) => (
                      <tr key={row.stage}>
                        <td>{row.stage}</td>
                        <td>{row.label}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Tab 3: Accurate 8-Division → Power Platform + SAP B1 Architecture Diagram */
            divisionMapFallback
          )}
        </div>
      )}

      {/* Report Status Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-t border-[var(--border)] bg-[var(--raised)] text-[11px] text-[var(--muted)]">
        <span className="font-mono-data">
          Interactive 3D Holographic Console built from verified portfolio facts
        </span>
        {selectedKpi ? (
          <button
            type="button"
            onClick={() => setSelectedKpi(null)}
            className="inline-flex items-center gap-1 font-mono-data text-[var(--accent-text)] hover:underline cursor-pointer"
          >
            <FilterX className="w-3 h-3" strokeWidth={1.5} />
            <span>Clear filter ({slicerState.filterSummary})</span>
          </button>
        ) : (
          <span className="font-mono-data text-[10px]">
            Click KPI cards, camera presets, or 3D bars to inspect
          </span>
        )}
      </div>

      {/* Fullscreen Virtual Studio Modal for Hero 3D Enterprise Architecture Twin */}
      <Modal
        open={studioOpen}
        onClose={() => setStudioOpen(false)}
        title="Power Platform · Finance & BI 3D Holographic Ecosystem Studio"
        subtitle="Comin Asia 8 Divisions · 36 Digitized Forms · SAP Business One Service Layer API · -50% Turnaround"
        maxWidthClass="max-w-5xl"
      >
        <div className="space-y-3">
          <div className="relative h-[58vh] min-h-[380px] w-full rounded-[10px] border border-[var(--border)] overflow-hidden bg-[#090D16]">
            {studioOpen && canUse3D && (
              <HeroWebGLErrorBoundary fallback={<div className="p-4">{divisionMapFallback}</div>}>
                <Suspense
                  fallback={
                    <div className="w-full h-full flex items-center justify-center font-mono-data text-xs text-[#94A3B8]">
                      Loading 3D Holographic Virtual Studio...
                    </div>
                  }
                >
                  <LazyArchitecture3DScene
                    theme={theme}
                    cameraPreset={cameraPreset}
                    selectedDivisionId={selectedDivision?.id ?? null}
                    onSelectDivision={setSelectedDivision}
                    isVisible={studioOpen}
                    isSoftwareGl={capabilities.isSoftwareGl}
                    reducedMotion={reducedMotion}
                    autoOrbit={autoOrbit}
                    isPlaying={isPlaying}
                    flowSpeed={flowSpeed}
                    burstTrigger={burstTrigger}
                  />
                </Suspense>
              </HeroWebGLErrorBoundary>
            )}

            {/* Collapsible Bottom Control Dock Toggle (solid surface, zero backdrop-filter) */}
            <div className="absolute bottom-3 right-3 z-10">
              <button
                type="button"
                data-testid="hero-studio-dock-toggle"
                onClick={() => setDockCollapsed((c) => !c)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] border border-[var(--border-strong)] bg-[var(--panel)] font-mono-data text-[11px] font-medium text-[var(--text)] hover:bg-[var(--raised)] cursor-pointer shadow-md"
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.7} />
                    <span>Show Controls</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.7} />
                    <span>Hide Controls</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {!dockCollapsed && (
            <div
              data-testid="hero-studio-dock"
              className="rounded-[10px] border border-[var(--border)] bg-[var(--raised)] p-3.5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono-data text-[10px] text-[var(--muted)] mr-1">
                    Perspective:
                  </span>
                  {ARCH_CAMERA_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setCameraPreset(preset.id)}
                      aria-pressed={cameraPreset === preset.id}
                      className={`px-2.5 py-1 rounded-[5px] border font-mono-data text-[11px] cursor-pointer ${
                        cameraPreset === preset.id
                          ? 'border-[#10B981] bg-[#10B981] text-[#04130D] font-semibold'
                          : 'border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleSyncPipeline}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[5px] border border-[#10B981]/50 bg-[#10B981]/15 font-mono-data text-[11px] font-semibold text-[#10B981] hover:bg-[#10B981]/25 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" strokeWidth={1.7} />
                    <span>Sync Pipeline</span>
                  </button>

                  {!capabilities.isSoftwareGl && (
                    <button
                      type="button"
                      onClick={() => setAutoOrbit((v) => !v)}
                      aria-pressed={autoOrbit}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[5px] border font-mono-data text-[11px] cursor-pointer ${
                        autoOrbit
                          ? 'border-[#10B981] bg-[#10B981]/15 text-[#10B981]'
                          : 'border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      <RotateCw className="w-3.5 h-3.5" strokeWidth={1.6} />
                      <span>{autoOrbit ? 'Orbit On' : 'Orbit Off'}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedDivision(null)}
                  className={`px-2.5 py-1 rounded-[5px] border font-mono-data text-[11px] cursor-pointer ${
                    selectedDivision === null
                      ? 'border-[#10B981] bg-[#10B981] text-[#04130D] font-semibold'
                      : 'border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  All 8 Divisions
                </button>
                {divisionNodes.map((node) => {
                  const active = selectedDivision?.id === node.id;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedDivision(active ? null : node)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[5px] border font-mono-data text-[11px] cursor-pointer ${
                        active
                          ? 'border-[#10B981] bg-[#10B981]/15 text-[var(--text)] font-semibold'
                          : 'border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: node.color }}
                      />
                      <span>{node.name}</span>
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-[var(--muted)] leading-relaxed">
                <strong className="text-[var(--text)]">
                  {selectedDivision ? selectedDivision.name : activePresetInfo.label}:
                </strong>{' '}
                {selectedDivision ? selectedDivision.roleSummary : activePresetInfo.summary}
              </p>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
