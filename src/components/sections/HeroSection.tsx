import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Box,
  Check,
  Compass,
  Copy,
  Download,
  ExternalLink,
  Layers,
  Mail,
  MapPin,
  Pause,
  Phone,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  EXPENSE_FLOW_STAGES,
  HERO_KPIS,
  IDENTITY,
  PROFILE_IMG,
  PROFILE_IMG_FALLBACK,
  REPORTING_TURNAROUND_DATA,
  SOCIAL_LINKS,
  TOOLS_STRIP,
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
import { HeroFloatingPolyhedrons } from '../three/HeroFloatingPolyhedrons';
import { SlBrandLogo, TECH_ICONS } from '../ui/BrandIcons';
import { Button } from '../ui/Primitives';

const LazyArchitecture3DScene = lazy(() => import('../three/Architecture3DScene'));

interface HeroSectionProps {
  theme: ThemeMode;
  onDownloadCv: () => void;
  onViewProjects: () => void;
  onNotify?: (message: string) => void;
}

type HeroTabId = 'studio3d' | 'overview' | 'impact';

const CAMERA_PRESETS: { id: ArchCameraPreset; label: string }[] = [
  { id: 'overview', label: 'Studio' },
  { id: 'biFocus', label: 'Power BI' },
  { id: 'financeFocus', label: 'Finance' },
  { id: 'automationFocus', label: 'Automate' },
];

export function HeroSection({
  theme,
  onDownloadCv,
  onViewProjects,
  onNotify,
}: HeroSectionProps) {
  const [portraitStage, setPortraitStage] = useState<'studio' | 'backup' | 'hosted' | 'empty'>(
    'studio'
  );
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Interactive BI Console state
  const [activeTab, setActiveTab] = useState<HeroTabId>('studio3d');
  const [selectedKpiId, setSelectedKpiId] = useState<HeroKpiId | null>(null);
  const [selectedDivisionId, setSelectedDivisionId] = useState<string | null>(null);
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);

  // 3D Studio controls
  const caps = useMemo(() => detectRenderCapabilities(), []);
  const reducedMotion = prefersReducedMotion();
  const [cameraPreset, setCameraPreset] = useState<ArchCameraPreset>('overview');
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [isPlaying, setIsPlaying] = useState(() => !reducedMotion);
  const [burstTrigger, setBurstTrigger] = useState(0);
  const [isSceneVisible, setIsSceneVisible] = useState(true);

  const sectionRef = useRef<HTMLElement>(null);
  const studioContainerRef = useRef<HTMLDivElement>(null);
  const pointerNdcRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const divisionNodes = useMemo(() => computeDivisionNodes3D(2.62), []);
  const activeDivision = useMemo(
    () => divisionNodes.find((n) => n.id === selectedDivisionId) ?? null,
    [divisionNodes, selectedDivisionId]
  );
  const kpiHighlight = useMemo(
    () => getHighlightedVisualsForKpi(selectedKpiId),
    [selectedKpiId]
  );

  // Observe 3D canvas viewport visibility to pause offscreen WebGL rendering
  useEffect(() => {
    const el = studioContainerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        setIsSceneVisible(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.02 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [activeTab]);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointerNdcRef.current = { x, y };
  };

  const handleHeroPointerLeave = () => {
    pointerNdcRef.current = { x: 0, y: 0 };
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(IDENTITY.email);
      setCopiedEmail(true);
      onNotify?.('Email address copied to clipboard.');
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      onNotify?.('Unable to access clipboard — copy lysorngsuon@gmail.com manually.');
    }
  };

  const handleSelectKpi = (kpiId: HeroKpiId) => {
    const next = selectedKpiId === kpiId ? null : kpiId;
    setSelectedKpiId(next);
    if (next === 'forms' || next === 'divisions') {
      setCameraPreset('overview');
    } else if (next === 'turnaround') {
      setCameraPreset('biFocus');
    }
    setBurstTrigger((b) => b + 1);
  };

  const handleSelectDivision = (node: DivisionNode3D | null) => {
    setSelectedDivisionId((prev) => (node && prev === node.id ? null : node?.id ?? null));
    setBurstTrigger((b) => b + 1);
  };

  const handleSelectTool = (toolId: string) => {
    setSelectedToolId((prev) => (prev === toolId ? null : toolId));
    if (toolId === 'pbi' || toolId === 'sql') {
      setCameraPreset('biFocus');
    } else if (toolId === 'sap' || toolId === 'excel') {
      setCameraPreset('financeFocus');
    } else if (toolId === 'powerapps' || toolId === 'powerautomate' || toolId === 'sharepoint') {
      setCameraPreset('automationFocus');
    }
    setBurstTrigger((b) => b + 1);
  };

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label="Overview and 3D Executive BI Studio"
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      className="relative overflow-x-clip pt-6 pb-10 sm:pt-9 sm:pb-12 lg:pt-11 lg:pb-14"
    >
      {/* Interactive 3D Floating Polyhedrons Layer */}
      <HeroFloatingPolyhedrons theme={theme} pointerNdcRef={pointerNdcRef} />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          {/* LEFT COLUMN: Executive Identity, Pure-White Portrait, CTAs & Interactive Core Stack */}
          <div className="lg:col-span-5 space-y-4">
            {/* Portrait + Identity Lockup */}
            <div className="hero-stagger-1 flex items-center gap-4">
              <div
                data-testid="hero-studio-portrait-frame"
                className="w-[98px] h-[108px] sm:w-[110px] sm:h-[120px] shrink-0 rounded-[14px] bg-white p-1.5 border border-[#E2E8F0] dark:border-slate-700 shadow-[0_10px_28px_-12px_rgba(15,23,42,0.18)]"
              >
                <div className="w-full h-full overflow-hidden rounded-[9px] bg-white">
                  {portraitStage !== 'empty' ? (
                    <img
                      src={
                        portraitStage === 'studio'
                          ? PROFILE_IMG_FALLBACK
                          : portraitStage === 'backup'
                            ? 'images/Mr_Suon_Lysorng.png'
                            : PROFILE_IMG
                      }
                      alt={`Portrait of ${IDENTITY.name} — ${IDENTITY.heroTitle}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setPortraitStage((prev) =>
                          prev === 'studio'
                            ? 'backup'
                            : prev === 'backup'
                              ? 'hosted'
                              : 'empty'
                        )
                      }
                      className={`h-full w-full bg-white ${
                        portraitStage === 'hosted'
                          ? 'object-cover object-top'
                          : 'object-contain object-bottom pt-0.5'
                      }`}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-white">
                      <SlBrandLogo className="h-11 w-11" />
                    </div>
                  )}
                </div>
              </div>

              <div className="min-w-0 space-y-1">
                <p className="font-mono-data text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-text)]">
                  FINANCE · BI · SAP B1
                </p>
                <h1 className="text-[clamp(1.85rem,3.3vw,2.6rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[var(--text)]">
                  {IDENTITY.name}
                </h1>
                <p className="text-xs sm:text-[13.5px] font-medium text-[var(--muted)] leading-snug">
                  Finance Data Analyst, Comin Asia · Lecturer, IFA
                </p>
              </div>
            </div>

            {/* Positioning & Verified Credentials */}
            <div className="hero-stagger-2 space-y-2.5">
              <p className="text-[15px] sm:text-base leading-[1.6] text-[var(--muted)] max-w-[46ch]">
                Turning complex financial data into automated enterprise systems across Cambodia and Laos.
              </p>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-data text-[11.5px] text-[var(--muted)]">
                <span className="inline-flex items-center gap-1 text-[var(--text)] font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[var(--accent-text)]" strokeWidth={1.7} aria-hidden="true" />
                  <span>{IDENTITY.location}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent-text)]" strokeWidth={1.7} aria-hidden="true" />
                  <span>ACCA / FIA (FA1)</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>BSc SME Management</span>
              </div>
            </div>

            {/* Primary Actions (2 Clean CTAs) */}
            <div className="hero-stagger-3 flex flex-wrap items-center gap-2.5 pt-0.5">
              <Button variant="primary" size="md" onClick={onDownloadCv}>
                <Download className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                <span>{IDENTITY.primaryCtaLabel}</span>
              </Button>

              <Button variant="secondary" size="md" onClick={onViewProjects}>
                <span>View Projects</span>
                <ArrowUpRight className="w-4 h-4 text-[var(--muted)]" strokeWidth={1.7} aria-hidden="true" />
              </Button>
            </div>

            {/* Verified Profiles & Direct Contact */}
            <div className="hero-stagger-3 space-y-2 pt-0.5">
              <div className="flex flex-wrap items-center gap-2">
                {SOCIAL_LINKS.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${item.label} (opens in new tab)`}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--panel)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:border-[var(--accent-border)] hover:text-[var(--accent-text)] transition-colors duration-200 cursor-pointer"
                  >
                    <span>{item.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--muted)]" strokeWidth={1.6} aria-hidden="true" />
                  </a>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label={`Copy email address ${IDENTITY.email}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--panel)] px-3 py-1.5 font-mono-data text-[11.5px] text-[var(--text)] hover:border-[var(--accent-border)] transition-colors duration-200 cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span>{IDENTITY.email}</span>
                  {copiedEmail ? (
                    <Check className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Copy className="w-3 h-3 text-[var(--muted)] shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  )}
                </button>

                <a
                  href={IDENTITY.phoneHref}
                  aria-label={`Call ${IDENTITY.phoneDisplay}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[8px] border border-[var(--border)] bg-[var(--panel)] px-3 py-1.5 font-mono-data text-[11.5px] text-[var(--text)] hover:border-[var(--accent-border)] transition-colors duration-200 cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span>{IDENTITY.phoneDisplay}</span>
                </a>
              </div>
            </div>

            {/* Interactive Core Stack Strip */}
            <div className="hero-stagger-4 pt-2 border-t border-[var(--border)]">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono-data text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                  Core Stack
                </span>
                {selectedToolId && (
                  <button
                    type="button"
                    onClick={() => setSelectedToolId(null)}
                    className="font-mono-data text-[10.5px] text-[var(--accent-text)] hover:underline cursor-pointer"
                  >
                    Clear filter
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TOOLS_STRIP.map((tool) => {
                  const active = selectedToolId === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => handleSelectTool(tool.id)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1.5 rounded-[7px] border px-2.5 py-1.5 text-[11.5px] font-medium transition-colors duration-150 cursor-pointer ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                          : 'border-[var(--border)] bg-[var(--panel)] text-[var(--text)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <span style={{ color: tool.brandColor }} aria-hidden="true">
                        {TECH_ICONS[tool.iconKey].render('w-3.5 h-3.5')}
                      </span>
                      <span>{tool.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Interactive Suon_Lysorng_Portfolio.pbix 3D Ecosystem Studio & BI Canvas */}
          <div className="hero-stagger-2 lg:col-span-7">
            <div
              data-testid="hero-pbix-studio"
              className="exec-card overflow-hidden"
            >
              {/* PBIX Studio Header + Tabs */}
              <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--raised)]/70 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      aria-hidden="true"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] bg-[var(--accent)] text-[var(--accent-contrast)]"
                    >
                      <BarChart3 className="w-3.5 h-3.5" strokeWidth={2} />
                    </span>
                    <span className="font-mono-data text-xs font-semibold text-[var(--text)] truncate">
                      Suon_Lysorng_Portfolio.pbix
                    </span>
                  </div>
                  {(kpiHighlight.filterSummary || activeDivision) && (
                    <span className="font-mono-data text-[10.5px] text-[var(--accent-text)] truncate">
                      {activeDivision
                        ? `${activeDivision.shortCode} · ${activeDivision.metricBadge}`
                        : kpiHighlight.filterSummary}
                    </span>
                  )}
                </div>

                <div
                  role="tablist"
                  aria-label="Portfolio BI Studio views"
                  className="flex flex-wrap items-center gap-1 rounded-[8px] border border-[var(--border)] bg-[var(--panel)] p-1"
                >
                  {[
                    { id: 'studio3d' as const, label: '3D Ecosystem Studio', icon: Box },
                    { id: 'overview' as const, label: 'Executive Overview', icon: BarChart3 },
                    { id: 'impact' as const, label: 'Financial & BI Impact', icon: Layers },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] px-3 py-1 text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold shadow-xs'
                            : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5 Interactive KPI Slicer Tiles */}
              <div className="p-3.5 space-y-3 bg-[var(--panel)]">
                <div
                  role="group"
                  aria-label="Portfolio headline KPI slicers"
                  className="grid grid-cols-2 sm:grid-cols-5 gap-2"
                >
                  {HERO_KPIS.map((kpi) => {
                    const active = selectedKpiId === kpi.id;
                    return (
                      <button
                        key={kpi.id}
                        type="button"
                        onClick={() => handleSelectKpi(kpi.id)}
                        aria-pressed={active}
                        className={`text-left rounded-[8px] border p-2.5 transition-colors duration-150 cursor-pointer ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                            : 'border-[var(--border)] bg-[var(--raised)]/65 hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono-data tabular-nums text-sm sm:text-base font-bold text-[var(--text)]">
                            {kpi.value.toLocaleString('en-US')}
                            {kpi.suffix}
                          </span>
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-[2px] shrink-0"
                            style={{ backgroundColor: kpi.accentColor }}
                          />
                        </div>
                        <div className="mt-0.5 text-[11px] font-semibold text-[var(--text)] leading-tight">
                          {kpi.label}
                        </div>
                        <div className="mt-0.5 text-[10px] text-[var(--muted)] leading-tight truncate">
                          {kpi.source}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Comin Asia 8-Division Slicer Bar */}
                <div className="rounded-[8px] border border-[var(--border)] bg-[var(--raised)]/55 p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-data text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                      Comin Asia 8-Division Slicer (Cambodia &amp; Laos · Synced with 3D &amp; 2D)
                    </span>
                    <span className="font-mono-data text-[11px] font-semibold text-[var(--accent-text)]">
                      {activeDivision
                        ? `${activeDivision.name}: ${activeDivision.metricBadge}`
                        : '36 Total Forms Digitized Across 8 Divisions'}
                    </span>
                  </div>

                  <div
                    role="group"
                    aria-label="Filter by Comin Asia division"
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectDivision(null)}
                      aria-pressed={selectedDivisionId === null}
                      className={`px-2.5 py-1 rounded-[6px] font-mono-data text-[11px] font-semibold transition-colors cursor-pointer ${
                        selectedDivisionId === null
                          ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                          : 'border border-[var(--border)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      All 8 Divisions
                    </button>
                    {divisionNodes.map((node) => {
                      const active = selectedDivisionId === node.id;
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => handleSelectDivision(node)}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] font-mono-data text-[11px] font-medium transition-colors cursor-pointer ${
                            active
                              ? 'border border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)] font-semibold'
                              : 'border border-[var(--border)] bg-[var(--panel)] text-[var(--text)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: node.color }}
                          />
                          <span>{node.shortCode}</span>
                        </button>
                      );
                    })}
                  </div>

                  {activeDivision && (
                    <p className="text-[11.5px] text-[var(--muted)] pt-0.5">
                      <strong className="text-[var(--text)]">{activeDivision.name}:</strong>{' '}
                      {activeDivision.roleSummary}
                    </p>
                  )}
                </div>

                {/* Main Viewport: 3D Studio OR Executive Overview OR Financial & BI Impact */}
                {activeTab === 'studio3d' && (
                  <div
                    ref={studioContainerRef}
                    data-testid="hero-3d-studio-viewport"
                    className="rounded-[10px] border border-[#1E293B] bg-[#090D16] overflow-hidden"
                  >
                    <div className="px-3.5 py-2 border-b border-[#1E293B] bg-[#0B111E] flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono-data">
                      <span className="font-semibold text-emerald-400 tracking-wider">
                        3D POWER PLATFORM &amp; SAP B1 ECOSYSTEM
                      </span>
                      <span className="text-slate-400 hidden sm:inline">
                        Drag to Rotate · Scroll to Zoom · Click Bars/Tiles
                      </span>
                    </div>

                    <div className="relative h-[285px] sm:h-[320px] w-full">
                      {caps.hasWebGL && !caps.isLowEndDevice ? (
                        <Suspense
                          fallback={
                            <div className="h-full w-full flex flex-col items-center justify-center gap-2 text-slate-300 font-mono-data text-xs">
                              <div className="h-6 w-6 rounded-full border-2 border-emerald-400/30 border-t-emerald-400 animate-spin" />
                              <span>Loading 3D Ecosystem Studio…</span>
                            </div>
                          }
                        >
                          <LazyArchitecture3DScene
                            theme={theme}
                            cameraPreset={cameraPreset}
                            selectedDivisionId={selectedDivisionId}
                            onSelectDivision={handleSelectDivision}
                            isVisible={isSceneVisible}
                            isSoftwareGl={caps.isSoftwareGl}
                            reducedMotion={reducedMotion}
                            autoOrbit={autoOrbit}
                            isPlaying={isPlaying}
                            flowSpeed={1}
                            burstTrigger={burstTrigger}
                          />
                        </Suspense>
                      ) : (
                        <div className="h-full w-full p-4 flex flex-col justify-between text-slate-200">
                          <div className="text-xs font-mono-data text-emerald-400">
                            8 Divisions · Power Apps + Automate + SharePoint + SAP B1 API
                          </div>
                          <div className="grid grid-cols-4 gap-2 my-auto">
                            {divisionNodes.map((n) => (
                              <button
                                key={n.id}
                                type="button"
                                onClick={() => handleSelectDivision(n)}
                                className="rounded-lg border border-slate-700 bg-slate-900/90 p-2 text-left hover:border-emerald-500 cursor-pointer"
                              >
                                <div className="font-mono-data text-xs font-bold text-emerald-400">
                                  {n.shortCode}
                                </div>
                                <div className="text-[11px] text-slate-300 truncate">{n.name}</div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Studio Camera & Simulation Bar */}
                    <div className="px-3 py-2 border-t border-[#1E293B] bg-[#0B111E] flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1">
                        {CAMERA_PRESETS.map((preset) => {
                          const active = cameraPreset === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => setCameraPreset(preset.id)}
                              aria-pressed={active}
                              className={`px-2 py-1 rounded-[5px] font-mono-data text-[10.5px] font-semibold transition-colors cursor-pointer ${
                                active
                                  ? 'bg-emerald-500 text-[#04130D]'
                                  : 'bg-[#111827] text-slate-300 hover:bg-slate-800 border border-slate-800'
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setIsPlaying((p) => !p)}
                          aria-pressed={isPlaying}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-[5px] border border-slate-800 bg-[#111827] text-slate-200 hover:bg-slate-800 font-mono-data text-[10.5px] cursor-pointer"
                        >
                          {isPlaying ? (
                            <Pause className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                          ) : (
                            <Play className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                          )}
                          <span>{isPlaying ? 'Pause' : 'Play'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setAutoOrbit((o) => !o)}
                          aria-pressed={autoOrbit}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-[5px] border font-mono-data text-[10.5px] cursor-pointer ${
                            autoOrbit
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                              : 'border-slate-800 bg-[#111827] text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <Compass className="w-3 h-3" aria-hidden="true" />
                          <span>Orbit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setBurstTrigger((b) => b + 1)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] bg-white text-[#090D16] hover:bg-emerald-50 font-mono-data text-[10.5px] font-bold cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                          <span>Pulse</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'overview' && (
                  <div className="rounded-[10px] border border-[var(--border)] bg-[var(--raised)]/60 p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-xs font-mono-data font-semibold uppercase tracking-wider text-[var(--text)]">
                        Phase 1 Expense Claim Automation Flow (SAP B1 Service Layer)
                      </h2>
                      <span className="font-mono-data text-[11px] text-[var(--accent-text)]">
                        Comin Khmere &amp; Comin Laos
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {EXPENSE_FLOW_STAGES.map((stage) => (
                        <div
                          key={stage.id}
                          className={`rounded-[8px] border p-3 transition-colors ${
                            kpiHighlight.highlightFlow
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                              : 'border-[var(--border)] bg-[var(--panel)]'
                          }`}
                        >
                          <div className="flex items-center justify-between font-mono-data text-[10.5px]">
                            <span className="font-semibold text-[var(--accent-text)]">
                              {stage.step}
                            </span>
                            <span style={{ color: stage.color }} aria-hidden="true">
                              {TECH_ICONS[stage.iconKey].render('w-4 h-4')}
                            </span>
                          </div>
                          <div className="mt-1.5 text-xs font-semibold text-[var(--text)]">
                            {stage.title}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                            {stage.subtitle}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[var(--border)]">
                      {divisionNodes.map((node) => {
                        const isSel = selectedDivisionId === node.id;
                        return (
                          <button
                            key={node.id}
                            type="button"
                            onClick={() => handleSelectDivision(node)}
                            className={`text-left rounded-[7px] border p-2.5 transition-colors cursor-pointer ${
                              isSel || kpiHighlight.highlightDivisions
                                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                                : 'border-[var(--border)] bg-[var(--panel)]'
                            }`}
                          >
                            <div className="font-mono-data text-[11px] font-bold text-[var(--accent-text)]">
                              {node.shortCode} · {node.metricBadge}
                            </div>
                            <div className="text-xs font-medium text-[var(--text)] truncate">
                              {node.name}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeTab === 'impact' && (
                  <div className="rounded-[10px] border border-[var(--border)] bg-[var(--raised)]/60 p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-xs font-mono-data font-semibold uppercase tracking-wider text-[var(--text)]">
                        Multi-Entity Reporting Turnaround &amp; Delivery Impact
                      </h2>
                      <span className="font-mono-data text-[11px] font-semibold text-[var(--accent-text)]">
                        -75% Turnaround Reduction
                      </span>
                    </div>

                    <div className="space-y-3">
                      {REPORTING_TURNAROUND_DATA.map((row, idx) => (
                        <div key={row.stage} className="space-y-1">
                          <div className="flex items-center justify-between font-mono-data text-xs">
                            <span className="font-medium text-[var(--text)]">{row.stage}</span>
                            <span className="font-semibold text-[var(--accent-text)] tabular-nums">
                              {row.label}
                            </span>
                          </div>
                          <div className="h-3 w-full rounded-full bg-[var(--border)] overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                idx === 1 ? 'bg-[var(--accent)]' : 'bg-slate-400 dark:bg-slate-600'
                              }`}
                              style={{ width: `${row.index}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[var(--border)]">
                      <div className="rounded-[8px] border border-[var(--border)] bg-[var(--panel)] p-3">
                        <div className="font-mono-data text-sm font-bold text-[var(--text)]">
                          8 Entities
                        </div>
                        <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                          AVR, BSP, Comin KH/LA/VN, EFG &amp; RMA Automotive
                        </div>
                      </div>
                      <div className="rounded-[8px] border border-[var(--border)] bg-[var(--panel)] p-3">
                        <div className="font-mono-data text-sm font-bold text-[var(--text)]">
                          10+ Suites
                        </div>
                        <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                          P&amp;L, GL, AR/AP, HR KPI, Attrition &amp; Payroll C&amp;B
                        </div>
                      </div>
                      <div className="rounded-[8px] border border-[var(--border)] bg-[var(--panel)] p-3">
                        <div className="font-mono-data text-sm font-bold text-[var(--text)]">
                          3,000+ Trained
                        </div>
                        <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                          IFA, EuroCham, THMDehus &amp; RMA Laos workshops
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
