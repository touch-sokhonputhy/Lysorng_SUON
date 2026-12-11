import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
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
  Compass,
  Eye,
  Layers,
  TrendingUp,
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
import type { SelectedScenarioCell } from './ScenarioSurface3D';

const LazyScenarioSurface3D = lazy(() => import('./ScenarioSurface3D'));

export interface SelectedScenarioRatio {
  code: 'LIQ' | 'SOL' | 'PROF' | 'EFF';
  dimension: string;
  metricName: string;
  y1Metric: string;
  y2Metric: string;
  y3Metric: string;
  y1: number;
  y2: number;
  y3: number;
  scorecardWeight: string;
  thresholdRule: string;
  scenario: ScenarioKey;
}

export function ScenarioStaticChart({
  scenario,
  theme,
  selectedCode,
}: {
  scenario: ScenarioKey;
  theme: ThemeMode;
  selectedCode?: 'LIQ' | 'SOL' | 'PROF' | 'EFF' | null;
}) {
  const allRows = useMemo(() => getIllustrativeScenarioData(scenario), [scenario]);
  const data = useMemo(
    () => (selectedCode ? allRows.filter((r) => r.code === selectedCode) : allRows),
    [allRows, selectedCode]
  );

  const axisColor = theme === 'dark' ? '#94A3B8' : '#475569';
  const gridColor = theme === 'dark' ? '#1E293B' : '#E2E8F0';
  const tooltipBg = theme === 'dark' ? '#0F172A' : '#FFFFFF';
  const tooltipBorder = theme === 'dark' ? '#334155' : '#CBD5E1';

  const colors =
    scenario === 'Bull'
      ? ['#14B8A6', '#10B981', '#22C55E']
      : scenario === 'Bear'
      ? ['#3B82F6', '#F97362', '#EF4444']
      : ['#3B82F6', '#14B8A6', '#10B981'];

  return (
    <div
      data-testid="scenario-interactive-chart"
      className="h-full w-full p-3 bg-[var(--panel)]"
      role="img"
      aria-label={`Interactive forecast chart for ${scenario} scenario across Liquidity (CR), Solvency (D/E), Profitability (NPM), and Efficiency (T/O) over FY25 to FY27F.`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 14, left: -12, bottom: 2 }}>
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
          <Bar dataKey="y1" name="2025 Base" fill={colors[0]} radius={[3, 3, 0, 0]} maxBarSize={36} />
          <Bar dataKey="y2" name="2026 Forecast" fill={colors[1]} radius={[3, 3, 0, 0]} maxBarSize={36} />
          <Bar dataKey="y3" name="2027 Forecast" fill={colors[2]} radius={[3, 3, 0, 0]} maxBarSize={36} />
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

const CAMERA_PRESETS: { key: ScenarioCameraPreset; label: string }[] = [
  { key: 'iso', label: 'Isometric' },
  { key: 'front', label: 'Front' },
  { key: 'top', label: 'Top-Down' },
];

export function ScenarioChartPanel({ theme }: ScenarioChartPanelProps) {
  const caps = useMemo(() => detectRenderCapabilities(), []);
  const reducedMotion = prefersReducedMotion();
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobileViewport(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const canRender3D =
    caps.hasWebGL && !caps.isLowEndDevice && !reducedMotion && !isMobileViewport;

  const [scenario, setScenario] = useState<ScenarioKey>('Base');
  const [viewMode, setViewMode] = useState<'studio3d' | 'chart2d'>(() =>
    canRender3D ? 'studio3d' : 'chart2d'
  );

  useEffect(() => {
    if (!canRender3D && viewMode === 'studio3d') {
      setViewMode('chart2d');
    }
  }, [canRender3D, viewMode]);

  const [chartMode, setChartMode] = useState<'trajectory' | 'comparison'>('trajectory');
  const [selectedRatio, setSelectedRatio] = useState<SelectedScenarioRatio | null>(null);
  const [selectedCell, setSelectedCell] = useState<SelectedScenarioCell | null>(null);

  // 3D Command Room Controls
  const [cameraPreset, setCameraPreset] = useState<ScenarioCameraPreset>('iso');
  const [showRibbons, setShowRibbons] = useState<boolean>(true);
  const [autoOrbit, setAutoOrbit] = useState<boolean>(false);
  const [burstTrigger, setBurstTrigger] = useState<number>(0);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        setIsVisible(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const scenarioData = useMemo(() => getIllustrativeScenarioData(scenario), [scenario]);
  const macroSummary = useMemo(() => getScenarioMacroSummary(scenario), [scenario]);

  // Cross-scenario comparison data for 2027F across Base / Bull / Bear
  const comparisonData = useMemo(() => {
    const baseRows = getIllustrativeScenarioData('Base');
    const bullRows = getIllustrativeScenarioData('Bull');
    const bearRows = getIllustrativeScenarioData('Bear');
    const rows = baseRows.map((b, idx) => ({
      code: b.code,
      dimension: b.dimension,
      metricName: b.metricName,
      Bear: bearRows[idx]?.y3 ?? 0,
      Base: b.y3,
      Bull: bullRows[idx]?.y3 ?? 0,
      bearMetric: bearRows[idx]?.y3Metric ?? '',
      baseMetric: b.y3Metric,
      bullMetric: bullRows[idx]?.y3Metric ?? '',
    }));
    return selectedRatio ? rows.filter((r) => r.code === selectedRatio.code) : rows;
  }, [selectedRatio]);

  // Keep selected ratio & 3D cell synchronized when switching Base / Bull / Bear
  useEffect(() => {
    setSelectedRatio((prev) => {
      if (!prev) return null;
      const row = scenarioData.find((r) => r.code === prev.code);
      if (!row) return null;
      return {
        ...row,
        scenario,
      };
    });
    setSelectedCell((prev) => {
      if (!prev) return null;
      const row = scenarioData.find((r) => r.dimension === prev.dimension);
      if (!row) return null;
      return {
        ...prev,
        metricLabel: row.y3Metric,
        value: row.y3,
        scenario,
      };
    });
  }, [scenario, scenarioData]);

  const handleSelectRatioButton = (row: (typeof scenarioData)[number]) => {
    const isAlready = selectedRatio?.code === row.code;
    if (isAlready) {
      setSelectedRatio(null);
      setSelectedCell(null);
    } else {
      setSelectedRatio({ ...row, scenario });
      setSelectedCell({
        key: `${row.dimension}-y3`,
        dimension: row.dimension,
        metricName: row.metricName,
        metricLabel: row.y3Metric,
        scorecardWeight: row.scorecardWeight,
        thresholdRule: row.thresholdRule,
        yearLabel: '2027 Forecast',
        value: row.y3,
        scenario,
      });
    }
    setBurstTrigger((b) => b + 1);
  };

  const handleSelect3DCell = (cell: SelectedScenarioCell | null) => {
    setSelectedCell(cell);
    if (!cell) {
      setSelectedRatio(null);
      return;
    }
    const found = scenarioData.find((r) => r.dimension === cell.dimension);
    if (found) {
      setSelectedRatio({ ...found, scenario });
    }
  };

  const axisColor = theme === 'dark' ? '#94A3B8' : '#475569';
  const gridColor = theme === 'dark' ? '#1E293B' : '#E2E8F0';
  const tooltipBg = theme === 'dark' ? '#0F172A' : '#FFFFFF';
  const tooltipBorder = theme === 'dark' ? '#334155' : '#CBD5E1';

  return (
    <div
      ref={containerRef}
      data-testid="scenario-forecast-console"
      className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)] overflow-hidden flex flex-col"
    >
      {/* Panel Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b border-[var(--border)] bg-[var(--panel)]">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="text-xs font-semibold text-[var(--text)]">
            3-Scenario Forecast Console
          </span>
          <span
            data-testid="scenario-illustrative-label"
            className="font-mono-data text-[10px] px-2 py-0.5 rounded border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)] font-medium shrink-0"
          >
            Illustrative sample — 3-scenario model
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
            {SCENARIOS.map(({ key, shortRate }) => {
              const active = scenario === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setScenario(key)}
                  aria-pressed={active}
                  className={`px-2 py-0.5 rounded-[4px] font-mono-data text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#10B981] text-[#04130D] font-semibold'
                      : 'text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {key} ({shortRate})
                </button>
              );
            })}
          </div>

          {/* 3D Studio vs 2D Chart Mode Toggle (Desktop WebGL, Non-Low-End, Motion Allowed) */}
          {canRender3D && (
            <div
              role="group"
              aria-label="Toggle between 3D Command Room and 2D Analytical Chart"
              className="flex items-center gap-0.5 rounded-[6px] border border-[var(--border)] bg-[var(--raised)] p-0.5"
            >
              <button
                type="button"
                onClick={() => setViewMode('studio3d')}
                aria-pressed={viewMode === 'studio3d'}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] font-mono-data text-[10px] transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'studio3d'
                    ? 'bg-[#10B981] text-[#04130D] font-semibold'
                    : 'text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                <Box className="w-3 h-3" strokeWidth={1.7} />
                <span>3D Studio</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('chart2d')}
                aria-pressed={viewMode === 'chart2d'}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] font-mono-data text-[10px] transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'chart2d'
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                    : 'text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                <BarChart2 className="w-3 h-3" strokeWidth={1.7} />
                <span>2D Chart</span>
              </button>
            </div>
          )}

          {/* 2D Sub-Mode: Trajectory vs Cross-Scenario Comparison */}
          {viewMode === 'chart2d' && (
            <button
              type="button"
              onClick={() =>
                setChartMode((m) => (m === 'trajectory' ? 'comparison' : 'trajectory'))
              }
              className="inline-flex items-center gap-1 px-2 py-1 rounded-[6px] border border-[var(--border)] bg-[var(--panel)] font-mono-data text-[10px] text-[var(--muted)] hover:text-[var(--text)] cursor-pointer whitespace-nowrap"
            >
              {chartMode === 'trajectory' ? (
                <>
                  <Layers className="w-3 h-3" strokeWidth={1.6} />
                  <span>Compare All 3</span>
                </>
              ) : (
                <>
                  <BarChart2 className="w-3 h-3" strokeWidth={1.6} />
                  <span>FY25–27F View</span>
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

      {/* Interactive 3D Command Room OR 2D Recharts Forecast Chart Viewport */}
      <div className="relative h-[300px] sm:h-[340px] w-full bg-[#0A101D]">
        {viewMode === 'studio3d' && canRender3D ? (
          <>
            <div data-testid="scenario-3d-viewport" className="h-full w-full">
              <Suspense
                fallback={
                  <div className="h-full w-full flex flex-col items-center justify-center gap-2 bg-[#0A101D] text-slate-300 font-mono-data text-xs">
                    <div className="h-6 w-6 rounded-full border-2 border-emerald-400/30 border-t-emerald-400 animate-spin" />
                    <span>Loading 3D scenario console…</span>
                  </div>
                }
              >
                <LazyScenarioSurface3D
                  scenario={scenario}
                  theme={theme}
                  cameraPreset={cameraPreset}
                  showRibbons={showRibbons}
                  autoOrbit={autoOrbit}
                  selectedCellKey={selectedCell?.key ?? null}
                  onSelectCell={handleSelect3DCell}
                  isVisible={isVisible && viewMode === 'studio3d'}
                  isSoftwareGl={caps.isSoftwareGl}
                  reducedMotion={reducedMotion}
                  burstTrigger={burstTrigger}
                />
              </Suspense>
            </div>

            {/* Unified Collapsible Bottom Control Dock (Zero Backdrop-Filter Over WebGL) */}
            <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-10 w-[96%] max-w-[660px] flex flex-col items-center">
              <button
                type="button"
                onClick={() => setDockCollapsed((c) => !c)}
                aria-expanded={!dockCollapsed}
                className="pointer-events-auto mb-1 inline-flex items-center gap-1 rounded-t-[6px] border border-b-0 border-[#1E293B] bg-[#0A101D]/95 px-2.5 py-0.5 font-mono-data text-[10px] text-[#94A3B8] hover:text-white cursor-pointer"
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="w-3 h-3 text-[#10B981]" />
                    <span>Show 3D Forecast Controls</span>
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
                  data-testid="scenario-3d-control-dock"
                  className="pointer-events-auto w-full rounded-[9px] border border-[#1E293B] bg-[#0A101D]/95 px-2.5 py-1.5 shadow-xl flex flex-wrap items-center justify-between gap-1.5"
                >
                  <div
                    role="group"
                    aria-label="3D scenario camera presets"
                    className="flex items-center gap-1"
                  >
                    {CAMERA_PRESETS.map((p) => {
                      const active = cameraPreset === p.key;
                      return (
                        <button
                          key={p.key}
                          type="button"
                          onClick={() => setCameraPreset(p.key)}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] font-mono-data text-[10px] font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#10B981] text-[#04130D]'
                              : 'bg-[#111827] text-[#CBD5E1] hover:bg-[#1E293B] border border-[#1E293B]'
                          }`}
                        >
                          <Eye className="w-3 h-3" />
                          <span>{p.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1 ml-auto">
                    <button
                      type="button"
                      onClick={() => setShowRibbons((r) => !r)}
                      aria-pressed={showRibbons}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] font-mono-data text-[10px] font-semibold border transition-colors cursor-pointer ${
                        showRibbons
                          ? 'border-[#10B981] bg-[#10B981]/20 text-[#34D399]'
                          : 'border-[#1E293B] bg-[#111827] text-[#94A3B8] hover:text-white'
                      }`}
                    >
                      <TrendingUp className="w-3 h-3" />
                      <span>Trajectory</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAutoOrbit((o) => !o)}
                      aria-pressed={autoOrbit}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] font-mono-data text-[10px] font-semibold border transition-colors cursor-pointer ${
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
                      onClick={() => setBurstTrigger((b) => b + 1)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] bg-white hover:bg-[#ECFDF5] text-[#090D16] font-mono-data text-[10px] font-bold transition-colors cursor-pointer"
                    >
                      <Zap className="w-3 h-3 text-[#059669]" />
                      <span>Stress-Test</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : chartMode === 'trajectory' ? (
          <ScenarioStaticChart
            scenario={scenario}
            theme={theme}
            selectedCode={selectedRatio?.code ?? null}
          />
        ) : (
          <div
            data-testid="scenario-comparison-chart"
            className="h-full w-full p-3 bg-[var(--panel)]"
            role="img"
            aria-label="Interactive bar chart comparing 2027 forecast ratio scorecard indices across Bear, Base, and Bull scenarios."
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={comparisonData}
                margin={{ top: 10, right: 14, left: -12, bottom: 2 }}
              >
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
                      | { bearMetric?: string; baseMetric?: string; bullMetric?: string }
                      | undefined;
                    const metric =
                      name === 'Bear (0%)'
                        ? payload?.bearMetric
                        : name === 'Base (+8%)'
                        ? payload?.baseMetric
                        : payload?.bullMetric;
                    return [
                      `${metric ?? ''} (Index ${value ?? 0}/100)`,
                      `2027F ${String(name ?? '')}`,
                    ];
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'JetBrains Mono' }} />
                <Bar dataKey="Bear" name="Bear (0%)" fill="#F97362" radius={[3, 3, 0, 0]} maxBarSize={34} />
                <Bar dataKey="Base" name="Base (+8%)" fill="#3B82F6" radius={[3, 3, 0, 0]} maxBarSize={34} />
                <Bar dataKey="Bull" name="Bull (+15%)" fill="#10B981" radius={[3, 3, 0, 0]} maxBarSize={34} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Interactive 4-Ratio Quick Readout Buttons (LIQ / SOL / PROF / EFF) */}
      <div
        role="group"
        aria-label="Filter by financial ratio family"
        className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 px-3.5 py-2 border-t border-[var(--border)] bg-[var(--raised)]"
      >
        {scenarioData.map((row) => {
          const isSelected = selectedRatio?.code === row.code;
          return (
            <button
              key={row.code}
              type="button"
              onClick={() => handleSelectRatioButton(row)}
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

      {/* Selected Ratio or Scenario Status Readout Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-t border-[var(--border)] bg-[var(--panel)] font-mono-data text-[10px] text-[var(--muted)]">
        {selectedRatio ? (
          <div className="flex flex-wrap items-center gap-2 text-[var(--text)]">
            <span className="font-semibold text-[#10B981]">
              {selectedRatio.dimension} ({selectedRatio.metricName}):
            </span>
            <span className="font-semibold">
              {selectedRatio.y1Metric} (FY25) → {selectedRatio.y2Metric} (FY26F) →{' '}
              {selectedRatio.y3Metric} (FY27F)
            </span>
            <span className="text-[var(--muted)]">
              · {selectedRatio.thresholdRule}
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedRatio(null);
                setSelectedCell(null);
              }}
              className="text-[var(--accent-text)] hover:underline cursor-pointer"
            >
              Show all 4 ratios
            </button>
          </div>
        ) : (
          <span>
            Status: <strong className="text-[var(--text)]">{macroSummary.status}</strong> (Table 6 ·
            Page 13)
          </span>
        )}
        <span>Click Base / Bull / Bear, 3D bars, or LIQ / SOL / PROF / EFF to inspect</span>
      </div>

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
