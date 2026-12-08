import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart2,
  Box,
  ChevronDown,
  ChevronUp,
  Maximize2,
  RotateCw,
  Spline,
  Zap,
} from 'lucide-react';
import { detectRenderCapabilities, prefersReducedMotion } from '../../utils/device';
import {
  getIllustrativeScenarioData,
  getScenarioMacroSummary,
  type ScenarioCameraPreset,
  type ScenarioKey,
  type ThemeMode,
} from '../../utils/portfolioLogic';
import { Modal } from '../ui/Primitives';
import type { SelectedScenarioCell } from './ScenarioSurface3D';

const LazyScenarioSurface3D = lazy(() => import('./ScenarioSurface3D'));

class WebGLErrorBoundary extends React.Component<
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

export function ScenarioStaticChart({
  scenario,
  theme,
}: {
  scenario: ScenarioKey;
  theme: ThemeMode;
}) {
  const data = useMemo(() => getIllustrativeScenarioData(scenario), [scenario]);
  const axisColor = theme === 'dark' ? '#8B93A5' : '#5A6272';
  const gridColor = theme === 'dark' ? '#232835' : '#E3E6EC';
  const tooltipBg = theme === 'dark' ? '#181C25' : '#FFFFFF';
  const tooltipBorder = theme === 'dark' ? '#343B4D' : '#CBD1DD';

  const colors =
    scenario === 'Bull'
      ? ['#14B8A6', '#21A366', '#22C55E']
      : scenario === 'Bear'
      ? ['#3B82F6', '#F97362', '#EF4444']
      : ['#3B82F6', '#14B8A6', '#10B981'];

  return (
    <div
      data-testid="scenario-static-fallback-chart"
      className="h-full w-full p-2.5 bg-[var(--panel)]"
      role="img"
      aria-label={`Static forecast chart for ${scenario} scenario across Liquidity (CR), Solvency (D/E), Profitability (NPM), and Efficiency (T/O) over FY25 to FY27F.`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
          <XAxis
            dataKey="dimension"
            tick={{ fill: axisColor, fontSize: 11 }}
            axisLine={{ stroke: gridColor }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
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
            formatter={(value, name, item) => {
              const payload = item?.payload as
                | { y1Metric?: string; y2Metric?: string; y3Metric?: string }
                | undefined;
              const metricStr =
                name === '2025 Base'
                  ? payload?.y1Metric
                  : name === '2026 Forecast'
                  ? payload?.y2Metric
                  : payload?.y3Metric;
              return [
                `${metricStr ?? ''} (Scorecard Index ${value ?? 0}/100)`,
                String(name ?? ''),
              ];
            }}
          />
          <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'JetBrains Mono' }} />
          <Bar dataKey="y1" name="2025 Base" fill={colors[0]} radius={[3, 3, 0, 0]} />
          <Bar dataKey="y2" name="2026 Forecast" fill={colors[1]} radius={[3, 3, 0, 0]} />
          <Bar dataKey="y3" name="2027 Forecast" fill={colors[2]} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

interface ScenarioChartPanelProps {
  theme: ThemeMode;
}

const SCENARIOS: { key: ScenarioKey; shortRate: string }[] = [
  { key: 'Base', shortRate: '+8%' },
  { key: 'Bull', shortRate: '+15%' },
  { key: 'Bear', shortRate: '0%' },
];

const CAMERA_PRESETS: { id: ScenarioCameraPreset; label: string }[] = [
  { id: 'iso', label: 'Overview' },
  { id: 'front', label: 'Board' },
  { id: 'top', label: 'Angle' },
];

export function ScenarioChartPanel({ theme }: ScenarioChartPanelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scenario, setScenario] = useState<ScenarioKey>('Base');
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [cameraPreset, setCameraPreset] = useState<ScenarioCameraPreset>('iso');
  const [showRibbons, setShowRibbons] = useState(true);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [burstTrigger, setBurstTrigger] = useState(0);
  const [selectedCell, setSelectedCell] = useState<SelectedScenarioCell | null>(null);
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

  useEffect(() => {
    setCapabilities(detectRenderCapabilities());
    setReducedMotion(prefersReducedMotion());

    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => setIsVisible(entries[0]?.isIntersecting ?? true),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Keep selected cell value & real metric label synchronized when switching Base / Bull / Bear
  useEffect(() => {
    setSelectedCell((prev) => {
      if (!prev) return null;
      const rows = getIllustrativeScenarioData(scenario);
      const row = rows.find((r) => r.dimension === prev.dimension);
      if (!row) return null;
      const isY1 = prev.yearLabel === '2025 Base';
      const isY2 = prev.yearLabel === '2026 Forecast';
      const value = isY1 ? row.y1 : isY2 ? row.y2 : row.y3;
      const metricLabel = isY1 ? row.y1Metric : isY2 ? row.y2Metric : row.y3Metric;
      return {
        ...prev,
        value,
        metricLabel,
        thresholdRule: row.thresholdRule,
        scenario,
      };
    });
  }, [scenario]);

  const canUse3D = capabilities.hasWebGL && !capabilities.isLowEndDevice && viewMode === '3d';
  const scenarioData = useMemo(() => getIllustrativeScenarioData(scenario), [scenario]);
  const macroSummary = useMemo(() => getScenarioMacroSummary(scenario), [scenario]);

  return (
    <div
      ref={containerRef}
      data-testid="scenario-3d-panel"
      data-render-mode={canUse3D ? 'webgl' : 'recharts-fallback'}
      className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] overflow-hidden flex flex-col"
    >
      {/* Panel Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b border-[var(--border)] bg-[var(--panel)]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="h-2 w-2 rounded-full bg-[#10B981] shrink-0" />
          <span className="text-xs font-semibold text-[var(--text)] truncate">
            3-Scenario Forecast Console
          </span>
          <span className="font-mono-data text-[10px] px-1.5 py-0.5 rounded border border-[var(--border-strong)] bg-[var(--raised)] text-[var(--muted)] shrink-0">
            Table 6 · FY25–27F
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Base / Bull / Bear Scenario Toggle */}
          <div
            role="group"
            aria-label="Select forecast scenario"
            className="flex items-center gap-0.5 rounded-[6px] border border-[var(--border)] bg-[var(--raised)] p-0.5"
          >
            {SCENARIOS.map(({ key }) => {
              const active = scenario === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setScenario(key)}
                  aria-pressed={active}
                  className={`px-2 py-0.5 rounded-[4px] font-mono-data text-[11px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#10B981] text-[#04130D] font-semibold'
                      : 'text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {key}
                </button>
              );
            })}
          </div>

          {/* 3D Camera Presets + Sync Burst + Ribbon Toggle */}
          {canUse3D && (
            <>
              <div
                role="group"
                aria-label="3D scenario camera angle"
                className="hidden sm:flex items-center gap-0.5 rounded-[6px] border border-[var(--border)] bg-[var(--raised)] p-0.5"
              >
                {CAMERA_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setCameraPreset(preset.id)}
                    aria-pressed={cameraPreset === preset.id}
                    className={`px-1.5 py-0.5 rounded-[4px] font-mono-data text-[10px] transition-colors cursor-pointer ${
                      cameraPreset === preset.id
                        ? 'bg-[var(--panel)] text-[var(--text)] font-semibold border border-[var(--border-strong)]'
                        : 'text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setBurstTrigger((c) => c + 1)}
                title="Trigger holographic forecast pulse"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-[6px] border border-[#10B981]/50 bg-[#10B981]/15 font-mono-data text-[10px] font-semibold text-[#10B981] hover:bg-[#10B981]/25 cursor-pointer"
              >
                <Zap className="w-3 h-3" strokeWidth={1.8} />
                <span className="hidden sm:inline">Sync</span>
              </button>

              <button
                type="button"
                onClick={() => setShowRibbons((v) => !v)}
                aria-pressed={showRibbons}
                title="Toggle 3D trajectory line"
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-[6px] border font-mono-data text-[10px] transition-colors cursor-pointer ${
                  showRibbons
                    ? 'border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]'
                    : 'border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                <Spline className="w-3 h-3" strokeWidth={1.6} />
              </button>

              <button
                type="button"
                data-testid="open-scenario-virtual-studio"
                onClick={() => {
                  setDockCollapsed(false);
                  setStudioOpen(true);
                }}
                aria-label="Open fullscreen 3D Virtual Studio"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--panel)] font-mono-data text-[10px] font-medium text-[var(--text)] hover:bg-[var(--raised)] cursor-pointer"
              >
                <Maximize2 className="w-3 h-3" strokeWidth={1.6} />
                <span>Studio</span>
              </button>
            </>
          )}

          {/* 3D WebGL / 2D Static Chart View Switch */}
          {capabilities.hasWebGL && !capabilities.isLowEndDevice && (
            <button
              type="button"
              data-testid="toggle-scenario-view-mode"
              onClick={() => setViewMode((m) => (m === '3d' ? '2d' : '3d'))}
              aria-label={viewMode === '3d' ? 'Switch to 2D static bar chart' : 'Switch to 3D WebGL scenario surface'}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] font-mono-data text-[10px] text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
            >
              {viewMode === '3d' ? (
                <>
                  <BarChart2 className="w-3 h-3" strokeWidth={1.5} />
                  <span>2D</span>
                </>
              ) : (
                <>
                  <Box className="w-3 h-3" strokeWidth={1.5} />
                  <span>3D</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Real Report Table 6 Macro Forecast Telemetry Strip (Page 13 of 15) */}
      <div
        data-testid="scenario-macro-strip"
        className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 px-3.5 py-2 border-b border-[var(--border)] bg-[var(--raised)]"
      >
        <div className="rounded-[6px] border border-[var(--border)] bg-[var(--panel)] px-2.5 py-1.5">
          <div className="font-mono-data text-[9px] text-[var(--muted)] uppercase">
            {macroSummary.reportLabel}
          </div>
          <div className="font-mono-data text-xs font-semibold text-[#10B981] tabular-nums">
            {macroSummary.growthRate}
          </div>
        </div>
        <div className="rounded-[6px] border border-[var(--border)] bg-[var(--panel)] px-2.5 py-1.5">
          <div className="font-mono-data text-[9px] text-[var(--muted)]">2025 Base Rev</div>
          <div className="font-mono-data text-xs font-semibold text-[var(--text)] tabular-nums">
            {macroSummary.rev2025}
          </div>
        </div>
        <div className="rounded-[6px] border border-[var(--border)] bg-[var(--panel)] px-2.5 py-1.5">
          <div className="font-mono-data text-[9px] text-[var(--muted)]">2027F Rev</div>
          <div className="font-mono-data text-xs font-semibold text-[var(--text)] tabular-nums">
            {macroSummary.rev2027}
          </div>
        </div>
        <div className="rounded-[6px] border border-[var(--border)] bg-[var(--panel)] px-2.5 py-1.5">
          <div className="font-mono-data text-[9px] text-[var(--muted)]">2-Yr Net Income</div>
          <div className="font-mono-data text-xs font-semibold text-[var(--text)] tabular-nums">
            {macroSummary.netIncome2Yr}
          </div>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] px-2.5 py-1.5">
          <div className="font-mono-data text-[9px] text-[var(--muted)]">Risk Tier 3</div>
          <div className="font-mono-data text-xs font-semibold text-[var(--text)] tabular-nums">
            {macroSummary.highRiskShare}
          </div>
        </div>
      </div>

      {/* Viewport (On-Demand WebGL Holographic Console with Static Chart Fallback) */}
      <div
        className={`relative h-[280px] sm:h-[315px] w-full ${
          canUse3D ? 'bg-[#090D16]' : 'bi-grid-bg'
        }`}
      >
        {canUse3D ? (
          !studioOpen ? (
            <WebGLErrorBoundary fallback={<ScenarioStaticChart scenario={scenario} theme={theme} />}>
              <Suspense fallback={<ScenarioStaticChart scenario={scenario} theme={theme} />}>
                <div className="w-full h-full" aria-hidden="true">
                  <LazyScenarioSurface3D
                    scenario={scenario}
                    theme={theme}
                    cameraPreset={cameraPreset}
                    showRibbons={showRibbons}
                    autoOrbit={autoOrbit}
                    selectedCellKey={selectedCell?.key ?? null}
                    onSelectCell={setSelectedCell}
                    isVisible={isVisible}
                    isSoftwareGl={capabilities.isSoftwareGl}
                    reducedMotion={reducedMotion}
                    burstTrigger={burstTrigger}
                  />
                </div>
              </Suspense>
            </WebGLErrorBoundary>
          ) : (
            <div className="w-full h-full flex items-center justify-center font-mono-data text-xs text-[#94A3B8]">
              3D Holographic Studio active in fullscreen modal
            </div>
          )
        ) : (
          <ScenarioStaticChart scenario={scenario} theme={theme} />
        )}
      </div>

      {/* Interactive 4-Ratio Quick Readout Pills (Click to highlight bar in 3D or inspect 2027F target) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 px-3.5 py-2 border-t border-[var(--border)] bg-[var(--raised)]">
        {scenarioData.map((row) => {
          const targetKey = `${row.dimension}-y3`;
          const isSelected = selectedCell?.key === targetKey;
          return (
            <button
              key={row.code}
              type="button"
              onClick={() =>
                setSelectedCell(
                  isSelected
                    ? null
                    : {
                        key: targetKey,
                        dimension: row.dimension,
                        metricName: row.metricName,
                        metricLabel: row.y3Metric,
                        scorecardWeight: row.scorecardWeight,
                        thresholdRule: row.thresholdRule,
                        yearLabel: '2027 Forecast',
                        value: row.y3,
                        scenario,
                      }
                )
              }
              aria-pressed={isSelected}
              className={`text-left rounded-[6px] border px-2.5 py-1.5 transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[#10B981] bg-[#10B981]/15'
                  : 'border-[var(--border)] bg-[var(--panel)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between gap-1 font-mono-data text-[10px]">
                <span className="font-semibold text-[var(--text)]">{row.code}</span>
                <span className="text-[var(--muted)]">{row.scorecardWeight}</span>
              </div>
              <div className="mt-0.5 font-mono-data text-[11px] font-semibold text-[#10B981] tabular-nums">
                {row.y1Metric.split(' ')[0]} → {row.y3Metric}
              </div>
            </button>
          );
        })}
      </div>

      {/* Axis Legend & Selected Bar Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-t border-[var(--border)] bg-[var(--panel)] font-mono-data text-[10px] text-[var(--muted)]">
        {selectedCell ? (
          <div className="flex flex-wrap items-center gap-2 text-[var(--text)]">
            <span className="font-semibold text-[#10B981]">
              {selectedCell.dimension} ({selectedCell.metricName}) · {selectedCell.yearLabel}:
            </span>
            <span className="font-semibold">{selectedCell.metricLabel}</span>
            <span className="text-[var(--muted)]">
              · Scorecard Index {selectedCell.value}/100 ({selectedCell.thresholdRule})
            </span>
            <button
              type="button"
              onClick={() => setSelectedCell(null)}
              className="text-[var(--muted)] hover:text-[var(--text)] underline cursor-pointer"
            >
              Reset
            </button>
          </div>
        ) : (
          <span>
            Status: <strong className="text-[var(--text)]">{macroSummary.status}</strong> (Table 6 ·
            Page 13)
          </span>
        )}
        <span>{canUse3D ? 'On-demand WebGL · Click 3D bars or ratio pills' : '2D Static Fallback'}</span>
      </div>

      {/* Fullscreen 3D Scenario Virtual Studio Modal with Collapsible Bottom Dock */}
      <Modal
        open={studioOpen}
        onClose={() => setStudioOpen(false)}
        title="Cambodia SME 3-Scenario 3D Holographic Forecast Studio (2025–2027F)"
        subtitle={`Table 6 (${macroSummary.reportLabel} ${macroSummary.growthRate}) · 2027F Revenue ${macroSummary.rev2027} · 2-Yr Net Income ${macroSummary.netIncome2Yr}`}
        maxWidthClass="max-w-5xl"
      >
        <div className="space-y-3">
          <div className="relative h-[58vh] min-h-[380px] w-full rounded-[10px] border border-[var(--border)] overflow-hidden bg-[#090D16]">
            {studioOpen && capabilities.hasWebGL && !capabilities.isLowEndDevice && (
              <WebGLErrorBoundary fallback={<ScenarioStaticChart scenario={scenario} theme={theme} />}>
                <Suspense fallback={<ScenarioStaticChart scenario={scenario} theme={theme} />}>
                  <LazyScenarioSurface3D
                    scenario={scenario}
                    theme={theme}
                    cameraPreset={cameraPreset}
                    showRibbons={showRibbons}
                    autoOrbit={autoOrbit}
                    selectedCellKey={selectedCell?.key ?? null}
                    onSelectCell={setSelectedCell}
                    isVisible={studioOpen}
                    isSoftwareGl={capabilities.isSoftwareGl}
                    reducedMotion={reducedMotion}
                    burstTrigger={burstTrigger}
                  />
                </Suspense>
              </WebGLErrorBoundary>
            )}

            {/* Collapsible Bottom Dock Toggle (solid panel, zero backdrop-filter) */}
            <div className="absolute bottom-3 right-3 z-10">
              <button
                type="button"
                data-testid="scenario-studio-dock-toggle"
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
              data-testid="scenario-studio-dock"
              className="rounded-[10px] border border-[var(--border)] bg-[var(--raised)] p-3.5 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-data text-[10px] text-[var(--muted)]">Scenario:</span>
                {SCENARIOS.map(({ key, shortRate }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setScenario(key)}
                    aria-pressed={scenario === key}
                    className={`px-2.5 py-1 rounded-[5px] border font-mono-data text-[11px] cursor-pointer ${
                      scenario === key
                        ? 'border-[#10B981] bg-[#10B981] text-[#04130D] font-semibold'
                        : 'border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {key} ({shortRate})
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-data text-[10px] text-[var(--muted)]">Camera:</span>
                {CAMERA_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setCameraPreset(preset.id)}
                    aria-pressed={cameraPreset === preset.id}
                    className={`px-2.5 py-1 rounded-[5px] border font-mono-data text-[11px] cursor-pointer ${
                      cameraPreset === preset.id
                        ? 'border-[#10B981] bg-[#10B981]/15 text-[var(--text)] font-semibold'
                        : 'border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setBurstTrigger((c) => c + 1)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] border border-[#10B981]/50 bg-[#10B981]/15 font-mono-data text-[11px] font-semibold text-[#10B981] cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" strokeWidth={1.7} />
                  <span>Sync Forecast</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowRibbons((v) => !v)}
                  aria-pressed={showRibbons}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] border font-mono-data text-[11px] cursor-pointer ${
                    showRibbons
                      ? 'border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]'
                      : 'border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <Spline className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>Trajectory</span>
                </button>

                {!capabilities.isSoftwareGl && (
                  <button
                    type="button"
                    onClick={() => setAutoOrbit((v) => !v)}
                    aria-pressed={autoOrbit}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] border font-mono-data text-[11px] cursor-pointer ${
                      autoOrbit
                        ? 'border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]'
                        : 'border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    <RotateCw className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>{autoOrbit ? 'Orbit On' : 'Orbit Off'}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Visually hidden accessible data table */}
      <table className="sr-only">
        <caption>
          Table 6 &amp; 4-Pillar Financial Scorecard Forecast for {scenario} scenario (2025–2027F)
        </caption>
        <thead>
          <tr>
            <th>Ratio Family</th>
            <th>Metric</th>
            <th>2025 Base</th>
            <th>2026 Forecast</th>
            <th>2027 Forecast</th>
          </tr>
        </thead>
        <tbody>
          {scenarioData.map((row) => (
            <tr key={row.dimension}>
              <td>{row.dimension}</td>
              <td>{row.metricName}</td>
              <td>
                {row.y1Metric} ({row.y1}/100)
              </td>
              <td>
                {row.y2Metric} ({row.y2}/100)
              </td>
              <td>
                {row.y3Metric} ({row.y3}/100)
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
