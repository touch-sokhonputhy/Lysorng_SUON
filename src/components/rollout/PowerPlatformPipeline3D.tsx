import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Check,
  CheckCircle2,
  Mail,
  ShieldCheck,
  Database,
  BarChart3,
  Send,
  Paperclip,
  Layers,
  Zap,
  ArrowRight,
  Lock,
  MousePointer2,
  Landmark,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface SampleRequest {
  type: string;
  entity: string;
  amount: string;
  receipt: string;
  sheetsSaved: number;
}

interface SharePointRow {
  id: string;
  pdf: string;
  time: string;
  isNew: boolean;
}

const SAMPLE_REQUESTS: SampleRequest[] = [
  {
    type: 'Expense Claim',
    entity: 'Comin LA',
    amount: '$1,250.00',
    receipt: 'laos_expense_04.pdf',
    sheetsSaved: 6,
  },
  {
    type: 'Cash Advance',
    entity: 'Comin KH',
    amount: '$2,400.00',
    receipt: 'project_adv_19.pdf',
    sheetsSaved: 8,
  },
  {
    type: 'Petty Cash Proj',
    entity: 'Comin LA',
    amount: '$890.00',
    receipt: 'site_petty_882.pdf',
    sheetsSaved: 7,
  },
  {
    type: 'Supplier Payment',
    entity: 'Comin KH',
    amount: '$4,850.00',
    receipt: 'epc_vendor_po.pdf',
    sheetsSaved: 5,
  },
];

const CHAPTERS = [
  {
    id: 0,
    code: '01',
    label: 'Paperless Shift',
    description: 'Replacing manual finance paper vouchers with digital intake',
    color: '#10b981',
  },
  {
    id: 1,
    code: '02',
    label: 'Power Apps',
    description: 'Capturing validated KH & LA Finance forms via Canvas App',
    color: '#a855f7',
  },
  {
    id: 2,
    code: '03',
    label: 'Power Automate',
    description: 'Routing multi-level finance approvals & Teams notifications',
    color: '#0284c7',
  },
  {
    id: 3,
    code: '04',
    label: 'SharePoint',
    description: 'Archiving approved record & PDF receipt into SharePoint Vault',
    color: '#0d9488',
  },
  {
    id: 4,
    code: '05',
    label: 'SAP B1 Finance',
    description: 'Posting approved SharePoint voucher into SAP Business One Ledger',
    color: '#2563eb',
  },
  {
    id: 5,
    code: '06',
    label: 'Power BI · DAX',
    description: 'Syncing live executive financial intelligence from SharePoint & SAP B1',
    color: '#d97706',
  },
] as const;

const INITIAL_SP_ROWS: SharePointRow[] = [
  { id: '#086', pdf: '1 PDF', time: '22:17:59', isNew: true },
  { id: '#085', pdf: '1 PDF', time: '22:13:57', isNew: false },
  { id: '#084', pdf: '1 PDF', time: '22:13:34', isNew: false },
];

const formatReqId = (num: number) => `#${String(num).padStart(3, '0')}`;

export interface PowerPlatformPipeline3DProps {
  theme?: 'auto' | 'light' | 'dark';
}

export function PowerPlatformPipeline3D({ theme = 'auto' }: PowerPlatformPipeline3DProps) {
  // Sync automatically with lysorngsuon.vercel.app's Executive Light / Dark theme
  const [isDark, setIsDark] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Timeline & Playback State
  const [activeStage, setActiveStage] = useState(4);
  const [stageProgress, setStageProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  // Refs to keep rAF loop pure
  const stageRef = useRef(4);
  const progressRef = useRef(0);
  const reqIndexRef = useRef(0);

  // Interactive 3D Orbit Drag State
  const [orbit, setOrbit] = useState({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, ox: 0, oy: 0 });

  // Live Request & Counters State
  const [reqIndex, setReqIndex] = useState(0);
  const [reqSequenceNum, setReqSequenceNum] = useState(86);
  const [sheetsSaved, setSheetsSaved] = useState(14294);
  const [requestsProcessed, setRequestsProcessed] = useState(1484);
  const [spRows, setSpRows] = useState<SharePointRow[]>(INITIAL_SP_ROWS);
  const [spInsertedForCycle, setSpInsertedForCycle] = useState(true);
  const [biUpdatedForCycle, setBiUpdatedForCycle] = useState(false);

  const currentReq = SAMPLE_REQUESTS[reqIndex];
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [stageScale, setStageScale] = useState(0.85);

  // Watch host document theme (data-theme / .dark)
  useEffect(() => {
    const resolveTheme = () => {
      if (theme === 'dark') {
        setIsDark(true);
        return;
      }
      if (theme === 'light') {
        setIsDark(false);
        return;
      }
      const root = document.documentElement;
      const attr = root.getAttribute('data-theme');
      setIsDark(attr === 'dark' || root.classList.contains('dark'));
    };
    resolveTheme();

    if (theme !== 'auto') return;
    const observer = new MutationObserver(resolveTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });
    return () => observer.disconnect();
  }, [theme]);

  // Respect user's reduced-motion preference
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const applyPref = (matches: boolean) => {
      setPrefersReducedMotion(matches);
      if (matches) setIsPlaying(false);
    };
    applyPref(mq.matches);
    const onChange = (e: MediaQueryListEvent) => applyPref(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Responsive 3D stage scale (md+ viewports)
  useEffect(() => {
    const updateScale = () => {
      if (!viewportRef.current) return;
      const w = viewportRef.current.clientWidth;
      setStageScale(Math.min(0.95, Math.max(0.54, w / 1380)));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  // Pure 60fps Motion Timeline Loop
  useEffect(() => {
    if (!isPlaying || prefersReducedMotion) return;

    const STAGE_DURATION_MS = 4600;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(now - lastTime, 100);
      lastTime = now;

      const nextProgress =
        progressRef.current + (dt / STAGE_DURATION_MS) * 100 * playbackSpeed;

      if (nextProgress >= 100) {
        const nextStage = (stageRef.current + 1) % 6;
        stageRef.current = nextStage;
        progressRef.current = 0;

        setActiveStage(nextStage);
        setStageProgress(0);

        if (nextStage === 0) {
          const nextRi = (reqIndexRef.current + 1) % SAMPLE_REQUESTS.length;
          reqIndexRef.current = nextRi;
          setReqIndex(nextRi);
          setReqSequenceNum((n) => n + 1);
          setSpInsertedForCycle(false);
          setBiUpdatedForCycle(false);
        }
      } else {
        progressRef.current = nextProgress;
        setStageProgress(nextProgress);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, playbackSpeed, prefersReducedMotion]);

  // Insert SharePoint row at 25% of Stage 3
  useEffect(() => {
    if (activeStage === 3 && stageProgress >= 25 && !spInsertedForCycle) {
      setSpInsertedForCycle(true);
      const nowStr = new Date().toTimeString().split(' ')[0];
      const newRow: SharePointRow = {
        id: formatReqId(reqSequenceNum),
        pdf: '1 PDF',
        time: nowStr,
        isNew: true,
      };
      setSpRows((prev) => [
        newRow,
        ...prev.slice(0, 2).map((r) => ({ ...r, isNew: false })),
      ]);
    }
  }, [activeStage, stageProgress, spInsertedForCycle, reqSequenceNum]);

  // Increment Power BI KPIs at 25% of Stage 5
  useEffect(() => {
    if (activeStage === 5 && stageProgress >= 25 && !biUpdatedForCycle) {
      setBiUpdatedForCycle(true);
      setRequestsProcessed((c) => c + 1);
      setSheetsSaved((s) => s + (currentReq.sheetsSaved || 6));
    }
  }, [activeStage, stageProgress, biUpdatedForCycle, currentReq]);

  const jumpToStage = useCallback((stageId: number) => {
    const normalized = ((stageId % 6) + 6) % 6;
    stageRef.current = normalized;
    progressRef.current = 0;
    setActiveStage(normalized);
    setStageProgress(0);
    if (normalized <= 2) {
      setSpInsertedForCycle(false);
      setBiUpdatedForCycle(false);
    }
  }, []);

  const triggerLiveRequest = () => {
    const nextRi = (reqIndexRef.current + 1) % SAMPLE_REQUESTS.length;
    reqIndexRef.current = nextRi;
    stageRef.current = 1;
    progressRef.current = 0;

    setReqIndex(nextRi);
    setReqSequenceNum((n) => n + 1);
    setSpInsertedForCycle(false);
    setBiUpdatedForCycle(false);
    setActiveStage(1);
    setStageProgress(0);
    if (!prefersReducedMotion) setIsPlaying(true);
  };

  const handleRestart = () => {
    stageRef.current = 0;
    progressRef.current = 0;
    setSpInsertedForCycle(false);
    setBiUpdatedForCycle(false);
    setActiveStage(0);
    setStageProgress(0);
    if (!prefersReducedMotion) setIsPlaying(true);
  };

  // Pointer Drag Handlers for 3D Orbit
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    isDraggingRef.current = true;
    dragStartRef.current = { x: e.clientX, y: e.clientY, ox: orbit.x, oy: orbit.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOrbit({
      x: Math.max(-22, Math.min(22, dragStartRef.current.ox + dx * 0.08)),
      y: Math.max(-14, Math.min(14, dragStartRef.current.oy - dy * 0.08)),
    });
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      jumpToStage(activeStage + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      jumpToStage(activeStage - 1);
    }
  };

  const cameraTransform = useMemo(() => {
    const stagePanX = [710, 426, 142, -142, -426, -710][activeStage];
    const rx = prefersReducedMotion ? 0 : 14 + orbit.y;
    const ry = prefersReducedMotion ? 0 : -12 + activeStage * 4.2 + orbit.x;
    const zoom = stageScale * 1.1;
    return `scale(${zoom}) rotateX(${rx}deg) rotateY(${ry}deg) translate3d(${stagePanX}px, -4px, 24px)`;
  }, [activeStage, orbit, stageScale, prefersReducedMotion]);

  const effectiveProgress = prefersReducedMotion ? 100 : stageProgress;
  const isPaperDissolving = activeStage === 0 && effectiveProgress > 42;
  const appFieldStep =
    activeStage === 1 ? Math.floor(effectiveProgress / 18) : activeStage > 1 ? 5 : 0;
  const appSubmitted = (activeStage === 1 && effectiveProgress >= 72) || activeStage > 1;
  const automateStep =
    activeStage === 2 ? Math.floor(effectiveProgress / 20) : activeStage > 2 ? 5 : 0;
  const approvalClicked = (activeStage === 2 && effectiveProgress >= 58) || activeStage > 2;
  const emailSent = (activeStage === 2 && effectiveProgress >= 78) || activeStage > 2;
  const spLocked = (activeStage === 3 && effectiveProgress >= 50) || activeStage > 3;
  const sapSynced = (activeStage === 4 && effectiveProgress >= 28) || activeStage > 4;
  const sapPosted = (activeStage === 4 && effectiveProgress >= 62) || activeStage > 4;
  const biActive = activeStage === 5 && effectiveProgress >= 20;

  const pulseX = Math.min(1620, 140 + (activeStage + effectiveProgress / 100) * 296);
  const activeChapter = CHAPTERS[activeStage];

  // Theme-aware frosted tokens matching Executive Light & Obsidian Dark
  const t = isDark
    ? {
        shell:
          'bg-[#0E141B]/80 backdrop-blur-md text-slate-100 border-slate-800/80 shadow-2xl shadow-black/50',
        bar: 'bg-[#0E141B]/90 border-slate-800/80',
        stageBg: 'bg-[#070B0D]/85',
        title: 'text-[#F8FAFC]',
        muted: 'text-[#94A3B8]',
        btnSecondary: 'bg-[#131B24] hover:bg-slate-800 text-slate-200 border-slate-700/80',
        btnGhost: 'bg-[#0B0F15] hover:bg-slate-800 text-slate-300 border-slate-800/80',
        cardInactive:
          'bg-[#0E141B]/90 border-slate-800/80 opacity-85 hover:opacity-100 hover:border-slate-600',
        innerBox: 'bg-[#070B0D] border-slate-800/80',
        innerRow: 'bg-[#0E141B] border-slate-800/80',
        rowDivider: 'border-slate-800/80',
        trackBase: '#1e293b',
        barLow: '#334155',
        barEmpty: 'bg-slate-800',
      }
    : {
        shell:
          'bg-white/85 backdrop-blur-md text-[#0F172A] border-slate-200/90 shadow-xl shadow-slate-200/70',
        bar: 'bg-slate-50/90 border-slate-200/90',
        stageBg: 'bg-slate-100/75',
        title: 'text-[#0F172A]',
        muted: 'text-[#475569]',
        btnSecondary: 'bg-white hover:bg-slate-100 text-[#0F172A] border-slate-200 shadow-xs',
        btnGhost: 'bg-white hover:bg-slate-100 text-[#475569] border-slate-200',
        cardInactive:
          'bg-white/95 border-slate-200/90 opacity-90 hover:opacity-100 hover:border-slate-300 shadow-sm',
        innerBox: 'bg-slate-50 border-slate-200/90',
        innerRow: 'bg-white border-slate-200/90',
        rowDivider: 'border-slate-200/90',
        trackBase: '#cbd5e1',
        barLow: '#94a3b8',
        barEmpty: 'bg-slate-200',
      };

  const renderStationCard = (stageIdx: number, isMobileView = false) => {
    const isActive = isMobileView || activeStage === stageIdx;
    const baseSize = isMobileView ? 'w-full min-h-[296px]' : 'h-[312px]';
    const cardFocus =
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500';

    if (stageIdx === 0) {
      const activeCard = isDark
        ? 'bg-[#0b1626] border-emerald-500/70 shadow-xl shadow-black/40'
        : 'bg-white border-emerald-500 shadow-lg shadow-emerald-500/10';
      return (
        <div
          key="station-0"
          role="button"
          tabIndex={isMobileView ? -1 : 0}
          aria-label="Stage 01: Paperless Shift"
          onClick={() => !isMobileView && jumpToStage(0)}
          onKeyDown={(e) => !isMobileView && e.key === 'Enter' && jumpToStage(0)}
          className={`preserve-3d relative ${isMobileView ? baseSize : 'w-[260px] ' + baseSize} rounded-2xl p-4 border transition-colors duration-300 cursor-pointer flex flex-col justify-between ${cardFocus} ${
            isActive ? activeCard : t.cardInactive
          }`}
          style={
            !isMobileView
              ? { transform: isActive ? 'translateZ(24px)' : 'translateZ(0px)' }
              : undefined
          }
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <h3
                className={`text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${
                  isDark ? 'text-emerald-400' : 'text-emerald-700'
                }`}
              >
                01 &middot; Paperless Shift
              </h3>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full font-mono-data tabular-nums text-[10px] font-semibold border whitespace-nowrap ${
                isDark
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}
            >
              0 Paper
            </span>
          </div>

          <div className="preserve-3d relative h-36 flex items-center justify-center my-1">
            <div
              className={`preserve-3d relative w-36 h-24 transition-opacity duration-500 ${
                isPaperDissolving ? 'opacity-20 blur-[1px]' : 'opacity-100'
              }`}
            >
              <div
                className="absolute inset-0 rounded-lg bg-slate-300 dark:bg-slate-700 border border-slate-400/50"
                style={{ transform: 'translateZ(0px) rotate(-6deg)' }}
              />
              <div
                className="absolute inset-0 rounded-lg bg-slate-200 dark:bg-slate-600 border border-slate-400/50"
                style={{ transform: 'translateZ(10px) rotate(4deg)' }}
              />
              <div
                className="absolute inset-0 rounded-lg bg-white text-slate-900 border border-slate-200 p-2.5 shadow-md flex flex-col justify-between"
                style={{ transform: 'translateZ(22px) rotate(-2deg)' }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold uppercase text-slate-600">
                    Paper Voucher
                  </span>
                  <Paperclip className="w-3 h-3 text-slate-500" aria-hidden="true" />
                </div>
                <div className="space-y-1.5">
                  <div className="h-1 w-full bg-slate-300 rounded" />
                  <div className="h-1 w-3/4 bg-slate-300 rounded" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[8px] italic text-slate-500">Manual Sign</span>
                  <span className="px-1.5 py-0.5 rounded font-mono-data tabular-nums text-[7px] font-extrabold border border-rose-500 text-rose-600 -rotate-6">
                    5d DELAY
                  </span>
                </div>
              </div>
            </div>

            {isPaperDissolving && (
              <div className="preserve-3d absolute inset-0 flex items-center justify-center pointer-events-none">
                {!prefersReducedMotion &&
                  [
                    { px: '-38px', py: '-42px', d: '0s' },
                    { px: '34px', py: '-50px', d: '0.15s' },
                    { px: '50px', py: '-22px', d: '0.3s' },
                    { px: '-24px', py: '-58px', d: '0.45s' },
                    { px: '14px', py: '-36px', d: '0.2s' },
                  ].map((sp, i) => (
                    <span
                      key={i}
                      className="emerald-spark absolute w-2 h-2 rounded-full bg-emerald-500"
                      style={
                        {
                          '--px': sp.px,
                          '--py': sp.py,
                          animationDelay: sp.d,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                <div
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-bold ${
                    isDark
                      ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-800 shadow-sm'
                  }`}
                  style={{ transform: 'translateZ(32px)' }}
                >
                  <span>Digitized</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </div>
              </div>
            )}
          </div>

          <div
            className={`rounded-xl border px-3 py-2.5 flex items-center justify-between ${t.innerBox}`}
          >
            <div>
              <div className={`text-[10px] uppercase tracking-wider ${t.muted}`}>
                Paper Eliminated
              </div>
              <div
                className={`text-xs font-bold tabular-nums font-mono-data ${
                  isDark ? 'text-emerald-400' : 'text-emerald-700'
                }`}
              >
                {sheetsSaved.toLocaleString()} Sheets (-95%)
              </div>
            </div>
            <Sparkles
              className={`w-4 h-4 shrink-0 ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}
              aria-hidden="true"
            />
          </div>
        </div>
      );
    }

    if (stageIdx === 1) {
      const activeCard = isDark
        ? 'bg-[#120d22] border-purple-500/70 shadow-xl shadow-black/40'
        : 'bg-white border-purple-500 shadow-lg shadow-purple-500/10';
      return (
        <div
          key="station-1"
          role="button"
          tabIndex={isMobileView ? -1 : 0}
          aria-label="Stage 02: Power Apps"
          onClick={() => !isMobileView && jumpToStage(1)}
          onKeyDown={(e) => !isMobileView && e.key === 'Enter' && jumpToStage(1)}
          className={`preserve-3d relative ${isMobileView ? baseSize : 'w-[265px] ' + baseSize} rounded-2xl p-4 border transition-colors duration-300 cursor-pointer flex flex-col justify-between ${cardFocus} ${
            isActive ? activeCard : t.cardInactive
          }`}
          style={
            !isMobileView
              ? { transform: isActive ? 'translateZ(24px)' : 'translateZ(0px)' }
              : undefined
          }
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />
              <h3
                className={`text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${
                  isDark ? 'text-purple-300' : 'text-purple-700'
                }`}
              >
                02 &middot; Power Apps
              </h3>
            </div>
            <span
              className={`text-[10px] font-mono-data whitespace-nowrap ${
                isDark ? 'text-purple-300' : 'text-purple-700'
              }`}
            >
              Canvas Form
            </span>
          </div>

          <div
            className={`rounded-xl border p-3 space-y-2 shadow-sm ${t.innerBox}`}
            style={!isMobileView ? { transform: 'translateZ(14px)' } : undefined}
          >
            <div className={`flex items-center justify-between border-b pb-1.5 ${t.rowDivider}`}>
              <span className={`text-[11px] font-bold ${t.title}`}>Finance Digital Form</span>
              <span
                className={`text-[10px] font-mono-data tabular-nums ${
                  isDark ? 'text-purple-300' : 'text-purple-700'
                }`}
              >
                {formatReqId(reqSequenceNum)}
              </span>
            </div>

            <div className="space-y-1.5 text-[11px]">
              <div
                className={`flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-lg border ${t.innerRow}`}
              >
                <span className={`${t.muted} shrink-0`}>Type</span>
                <span className={`font-semibold truncate ${t.title}`}>
                  {appFieldStep >= 1 ? currentReq.type : '...'}
                </span>
              </div>
              <div
                className={`flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-lg border ${t.innerRow}`}
              >
                <span className={`${t.muted} shrink-0`}>Entity</span>
                <span
                  className={`font-semibold truncate ${
                    isDark ? 'text-purple-200' : 'text-purple-700'
                  }`}
                >
                  {appFieldStep >= 2 ? currentReq.entity : '...'}
                </span>
              </div>
              <div
                className={`flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-lg border ${t.innerRow}`}
              >
                <span className={`${t.muted} shrink-0`}>Amount</span>
                <span
                  className={`font-bold tabular-nums font-mono-data ${
                    isDark ? 'text-emerald-400' : 'text-emerald-700'
                  }`}
                >
                  {appFieldStep >= 3 ? currentReq.amount : '...'}
                </span>
              </div>
              <div
                className={`flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-lg border ${t.innerRow}`}
              >
                <span className={`${t.muted} flex items-center gap-1 shrink-0`}>
                  <Paperclip className="w-3 h-3" aria-hidden="true" />
                  <span>File</span>
                </span>
                <span
                  className={`truncate font-mono-data text-[10px] ${
                    isDark ? 'text-slate-200' : 'text-slate-700'
                  }`}
                >
                  {appFieldStep >= 4 ? currentReq.receipt : 'Attaching...'}
                </span>
              </div>
            </div>

            <div className="relative pt-1">
              <div
                className={`w-full py-1.5 rounded-lg text-center text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors duration-300 ${
                  appSubmitted ? 'bg-emerald-600 text-white' : 'bg-purple-600 text-white'
                }`}
              >
                {appSubmitted ? (
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Send className="w-3 h-3" aria-hidden="true" />
                )}
                <span>{appSubmitted ? 'Request Submitted' : 'Submit Request'}</span>
              </div>
              {!prefersReducedMotion &&
                activeStage === 1 &&
                effectiveProgress > 58 &&
                effectiveProgress < 88 && (
                  <MousePointer2
                    className="w-4 h-4 text-slate-900 dark:text-white fill-current absolute -bottom-1 right-6 drop-shadow-md"
                    aria-hidden="true"
                  />
                )}
            </div>
          </div>

          <div className={`text-[11px] flex items-center justify-between gap-2 ${t.muted}`}>
            <span className="whitespace-nowrap">Single-Source Validation</span>
            <span
              className={`font-mono-data tabular-nums font-semibold whitespace-nowrap ${
                isDark ? 'text-purple-300' : 'text-purple-700'
              }`}
            >
              0 Paper
            </span>
          </div>
        </div>
      );
    }

    if (stageIdx === 2) {
      const activeCard = isDark
        ? 'bg-[#091529] border-sky-400/70 shadow-xl shadow-black/40'
        : 'bg-white border-sky-500 shadow-lg shadow-sky-500/10';
      return (
        <div
          key="station-2"
          role="button"
          tabIndex={isMobileView ? -1 : 0}
          aria-label="Stage 03: Power Automate"
          onClick={() => !isMobileView && jumpToStage(2)}
          onKeyDown={(e) => !isMobileView && e.key === 'Enter' && jumpToStage(2)}
          className={`preserve-3d relative ${isMobileView ? baseSize : 'w-[270px] ' + baseSize} rounded-2xl p-4 border transition-colors duration-300 cursor-pointer flex flex-col justify-between ${cardFocus} ${
            isActive ? activeCard : t.cardInactive
          }`}
          style={
            !isMobileView
              ? { transform: isActive ? 'translateZ(24px)' : 'translateZ(0px)' }
              : undefined
          }
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-500 shrink-0" />
              <h3
                className={`text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${
                  isDark ? 'text-sky-300' : 'text-sky-700'
                }`}
              >
                03 &middot; Power Automate
              </h3>
            </div>
            <span
              className={`text-[10px] font-mono-data whitespace-nowrap ${
                isDark ? 'text-sky-300' : 'text-sky-700'
              }`}
            >
              Cloud Flow
            </span>
          </div>

          <div className="space-y-2 my-1">
            {[
              { step: 1, title: 'Trigger: Request Submitted', icon: Zap },
              { step: 2, title: 'Condition: Amount > $500', icon: ArrowRight },
              { step: 3, title: 'Action: Wait for Approval', icon: CheckCircle2 },
              { step: 4, title: 'Action: Send Email (V2)', icon: Mail },
            ].map((node) => {
              const Icon = node.icon;
              const done = automateStep >= node.step;
              return (
                <div
                  key={node.step}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-[11px] transition-colors duration-300 ${
                    done
                      ? isDark
                        ? 'bg-sky-500/15 border-sky-400/50 text-white'
                        : 'bg-sky-50 border-sky-300 text-slate-900'
                      : `${t.innerBox} ${t.muted}`
                  }`}
                >
                  <span className="flex items-center gap-2 font-medium truncate">
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        done ? (isDark ? 'text-sky-400' : 'text-sky-600') : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{node.title}</span>
                  </span>
                  {done && (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isDark ? 'text-emerald-400' : 'text-emerald-600'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {activeStage === 2 && effectiveProgress >= 32 && (
            <div
              className={`${
                isMobileView
                  ? `mt-1 rounded-xl border p-2.5 ${
                      isDark ? 'bg-[#0f172a] border-sky-400/60' : 'bg-white border-sky-300 shadow-sm'
                    }`
                  : `float-card-z absolute -top-6 -right-4 w-44 rounded-xl border p-2.5 shadow-xl z-30 ${
                      isDark ? 'bg-[#0f172a] border-sky-400/60' : 'bg-white border-sky-400'
                    }`
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span
                  className={`text-[9px] font-bold uppercase ${
                    isDark ? 'text-sky-300' : 'text-sky-700'
                  }`}
                >
                  Teams Approval
                </span>
                {emailSent && (
                  <span
                    className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold ${
                      isDark
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    <Mail className="w-2.5 h-2.5" aria-hidden="true" /> Sent
                  </span>
                )}
              </div>
              <div className={`text-[11px] font-mono-data tabular-nums font-semibold truncate ${t.title}`}>
                {currentReq.type} &middot; {currentReq.amount}
              </div>
              <div className="mt-1.5 flex gap-1.5">
                <div
                  className={`flex-1 py-1 rounded text-center text-[10px] font-bold inline-flex items-center justify-center gap-1 transition-colors ${
                    approvalClicked
                      ? 'bg-emerald-600 text-white'
                      : isDark
                        ? 'bg-slate-800 text-slate-300'
                        : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {approvalClicked && <Check className="w-3 h-3" aria-hidden="true" />}
                  <span>{approvalClicked ? 'Approved' : 'Approve'}</span>
                </div>
                <div
                  className={`px-2 py-1 rounded text-[10px] ${
                    isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  Reject
                </div>
              </div>
            </div>
          )}

          <div className={`text-[11px] flex items-center justify-between gap-2 ${t.muted}`}>
            <span className="whitespace-nowrap">Multi-Level Routing</span>
            <span
              className={`font-mono-data tabular-nums font-semibold whitespace-nowrap ${
                isDark ? 'text-sky-400' : 'text-sky-700'
              }`}
            >
              4.2 hrs Avg
            </span>
          </div>
        </div>
      );
    }

    if (stageIdx === 3) {
      const activeCard = isDark
        ? 'bg-[#081a1f] border-teal-400/75 shadow-xl shadow-black/40'
        : 'bg-white border-teal-500 shadow-lg shadow-teal-500/10';
      return (
        <div
          key="station-3"
          role="button"
          tabIndex={isMobileView ? -1 : 0}
          aria-label="Stage 04: SharePoint"
          onClick={() => !isMobileView && jumpToStage(3)}
          onKeyDown={(e) => !isMobileView && e.key === 'Enter' && jumpToStage(3)}
          className={`preserve-3d relative ${isMobileView ? baseSize : 'w-[275px] ' + baseSize} rounded-2xl p-4 border transition-colors duration-300 cursor-pointer flex flex-col justify-between ${cardFocus} ${
            isActive ? activeCard : t.cardInactive
          }`}
          style={
            !isMobileView
              ? { transform: isActive ? 'translateZ(24px)' : 'translateZ(0px)' }
              : undefined
          }
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0" />
              <h3
                className={`text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${
                  isDark ? 'text-teal-300' : 'text-teal-700'
                }`}
              >
                04 &middot; SharePoint
              </h3>
            </div>
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-semibold whitespace-nowrap ${
                isDark ? 'text-teal-300' : 'text-teal-700'
              }`}
            >
              <Database className="w-3 h-3" aria-hidden="true" />
              <span>Vault</span>
            </span>
          </div>

          <div
            className={`rounded-xl border p-3 space-y-2 ${t.innerBox}`}
            style={!isMobileView ? { transform: 'translateZ(14px)' } : undefined}
          >
            <div
              className={`grid grid-cols-[58px_1fr_68px] gap-2 text-[9px] uppercase tracking-wider font-bold pb-1.5 border-b ${t.muted} ${t.rowDivider}`}
            >
              <span className="whitespace-nowrap">Req ID</span>
              <span className="whitespace-nowrap">Status</span>
              <span className="text-right whitespace-nowrap">Audit Time</span>
            </div>

            <div className="space-y-1.5">
              {spRows.slice(0, 3).map((row) => (
                <div
                  key={row.id}
                  className={`grid grid-cols-[58px_1fr_68px] gap-2 items-center text-[11px] font-mono-data tabular-nums px-2 py-1.5 rounded-lg transition-colors duration-300 ${
                    row.isNew
                      ? isDark
                        ? 'bg-teal-500/20 border border-teal-400/50 text-teal-100'
                        : 'bg-teal-50 border border-teal-300 text-teal-950'
                      : `${t.innerRow} ${t.muted}`
                  }`}
                >
                  <span className="font-semibold whitespace-nowrap">{row.id}</span>
                  <span
                    className={`font-sans font-semibold inline-flex items-center gap-1 whitespace-nowrap ${
                      isDark ? 'text-emerald-400' : 'text-emerald-700'
                    }`}
                  >
                    <Check className="w-3 h-3" aria-hidden="true" />
                    <span>{row.pdf}</span>
                  </span>
                  <span className="text-right text-[10px] tabular-nums whitespace-nowrap">
                    {row.time}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            className={`rounded-xl px-3 py-2 border flex items-center justify-between transition-colors ${
              spLocked
                ? isDark
                  ? 'bg-teal-500/15 border-teal-400/50 text-teal-200'
                  : 'bg-teal-50 border-teal-300 text-teal-900'
                : `${t.innerBox} ${t.muted}`
            }`}
          >
            <div className="flex items-center gap-2 text-[11px] font-semibold whitespace-nowrap">
              <ShieldCheck
                className={`w-4 h-4 shrink-0 ${isDark ? 'text-teal-400' : 'text-teal-600'}`}
                aria-hidden="true"
              />
              <span>Audit Trail Locked</span>
            </div>
            <Lock
              className={`w-3.5 h-3.5 shrink-0 ${isDark ? 'text-teal-400' : 'text-teal-600'}`}
              aria-hidden="true"
            />
          </div>
        </div>
      );
    }

    if (stageIdx === 4) {
      const activeCard = isDark
        ? 'bg-[#0a152e] border-blue-500/75 shadow-xl shadow-black/40'
        : 'bg-white border-blue-600 shadow-lg shadow-blue-500/10';
      return (
        <div
          key="station-4"
          role="button"
          tabIndex={isMobileView ? -1 : 0}
          aria-label="Stage 05: SAP Business One Finance"
          onClick={() => !isMobileView && jumpToStage(4)}
          onKeyDown={(e) => !isMobileView && e.key === 'Enter' && jumpToStage(4)}
          className={`preserve-3d relative ${isMobileView ? baseSize : 'w-[275px] ' + baseSize} rounded-2xl p-4 border transition-colors duration-300 cursor-pointer flex flex-col justify-between ${cardFocus} ${
            isActive ? activeCard : t.cardInactive
          }`}
          style={
            !isMobileView
              ? { transform: isActive ? 'translateZ(24px)' : 'translateZ(0px)' }
              : undefined
          }
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
              <h3
                className={`text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${
                  isDark ? 'text-blue-300' : 'text-blue-700'
                }`}
              >
                05 &middot; SAP B1 Finance
              </h3>
            </div>
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-semibold whitespace-nowrap ${
                isDark ? 'text-blue-300' : 'text-blue-700'
              }`}
            >
              <Landmark className="w-3 h-3" aria-hidden="true" />
              <span>SAP B1</span>
            </span>
          </div>

          <div
            className={`rounded-xl border p-3 space-y-2 shadow-sm ${t.innerBox}`}
            style={!isMobileView ? { transform: 'translateZ(14px)' } : undefined}
          >
            <div className="space-y-1.5 text-[11px]">
              <div
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border ${t.innerRow}`}
              >
                <span className={`${t.muted} shrink-0`}>B1 Doc</span>
                <span
                  className={`font-mono-data tabular-nums font-bold whitespace-nowrap ${
                    isDark ? 'text-blue-300' : 'text-blue-700'
                  }`}
                >
                  B1-2026-{String(reqSequenceNum).padStart(3, '0')}
                </span>
              </div>
              <div
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border ${t.innerRow}`}
              >
                <span className={`${t.muted} shrink-0`}>Co. Code</span>
                <span className={`font-semibold truncate ${t.title}`}>
                  {currentReq.entity.includes('KH') ? 'KH01 · Comin KH' : 'LA01 · Comin LA'}
                </span>
              </div>
              <div
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border ${t.innerRow}`}
              >
                <span className={`${t.muted} shrink-0`}>GL Account</span>
                <span
                  className={`font-mono-data tabular-nums whitespace-nowrap ${
                    isDark ? 'text-slate-200' : 'text-slate-800'
                  }`}
                >
                  62100 · OpEx
                </span>
              </div>
              <div
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border ${t.innerRow}`}
              >
                <span className={`${t.muted} shrink-0`}>Posted Amt</span>
                <span
                  className={`font-bold tabular-nums font-mono-data whitespace-nowrap ${
                    isDark ? 'text-emerald-400' : 'text-emerald-700'
                  }`}
                >
                  {currentReq.amount}
                </span>
              </div>
            </div>

            <div className={`pt-1.5 border-t space-y-1.5 ${t.rowDivider}`}>
              <div
                className={`flex items-center justify-between text-[10px] px-2 py-1 rounded-md border transition-colors duration-300 ${
                  sapSynced
                    ? isDark
                      ? 'bg-blue-500/15 text-blue-200 border-blue-500/35'
                      : 'bg-blue-50 text-blue-800 border-blue-200'
                    : `${t.muted} border-transparent`
                }`}
              >
                <span className="truncate">Synced from SharePoint Vault</span>
                {sapSynced && (
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isDark ? 'text-blue-400' : 'text-blue-600'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </div>
              <div
                className={`flex items-center justify-between text-[10px] px-2 py-1 rounded-md border transition-colors duration-300 ${
                  sapPosted
                    ? isDark
                      ? 'bg-emerald-500/15 text-emerald-200 border-emerald-500/40'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : `${t.muted} border-transparent`
                }`}
              >
                <span className="truncate">Posted to SAP Business One</span>
                {sapPosted && (
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[9px] font-bold shrink-0">
                    <span>Posted</span>
                    <Check className="w-2.5 h-2.5" aria-hidden="true" />
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className={`text-[11px] flex items-center justify-between gap-2 ${t.muted}`}>
            <span className="whitespace-nowrap">SAP Business One</span>
            <span
              className={`font-semibold whitespace-nowrap ${
                isDark ? 'text-blue-400' : 'text-blue-700'
              }`}
            >
              JV Synced
            </span>
          </div>
        </div>
      );
    }

    const activeCard = isDark
      ? 'bg-[#1a1508] border-amber-400/70 shadow-xl shadow-black/40'
      : 'bg-white border-amber-500 shadow-lg shadow-amber-500/10';
    return (
      <div
        key="station-5"
        role="button"
        tabIndex={isMobileView ? -1 : 0}
        aria-label="Stage 06: Power BI and DAX"
        onClick={() => !isMobileView && jumpToStage(5)}
        onKeyDown={(e) => !isMobileView && e.key === 'Enter' && jumpToStage(5)}
        className={`preserve-3d relative ${isMobileView ? baseSize : 'w-[265px] ' + baseSize} rounded-2xl p-4 border transition-colors duration-300 cursor-pointer flex flex-col justify-between ${cardFocus} ${
          isActive ? activeCard : t.cardInactive
        }`}
        style={
          !isMobileView
            ? { transform: isActive ? 'translateZ(24px)' : 'translateZ(0px)' }
            : undefined
        }
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
            <h3
              className={`text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${
                isDark ? 'text-amber-300' : 'text-amber-700'
              }`}
            >
              06 &middot; Power BI &middot; DAX
            </h3>
          </div>
          <span
            className={`inline-flex items-center gap-1 text-[10px] font-semibold whitespace-nowrap ${
              isDark ? 'text-amber-300' : 'text-amber-700'
            }`}
          >
            <BarChart3 className="w-3 h-3" aria-hidden="true" />
            <span>Live Sync</span>
          </span>
        </div>

        <div
          className={`rounded-xl border p-3 space-y-3 ${t.innerBox}`}
          style={!isMobileView ? { transform: 'translateZ(14px)' } : undefined}
        >
          <div className="grid grid-cols-[1fr_76px] gap-3 items-center">
            <div>
              <div className="flex items-center justify-between text-[10px] mb-1.5">
                <span className={`uppercase font-semibold whitespace-nowrap ${t.muted}`}>
                  KH &amp; LA Vol
                </span>
                <span
                  className={`font-bold tabular-nums font-mono-data ${
                    isDark ? 'text-amber-400' : 'text-amber-700'
                  }`}
                >
                  {requestsProcessed.toLocaleString()}
                </span>
              </div>
              <svg
                className="w-full h-12"
                viewBox="0 0 110 46"
                role="img"
                aria-label={`Monthly volume trend reaching ${requestsProcessed.toLocaleString()} processed requests`}
              >
                {[18, 24, 29, 34, 39, biActive ? 44 : 40].map((h, idx) => (
                  <rect
                    key={idx}
                    x={idx * 18 + 2}
                    y={46 - h}
                    width="12"
                    height={h}
                    rx="2"
                    fill={idx >= 4 ? '#f59e0b' : idx >= 2 ? '#10b981' : t.barLow}
                    className="transition-all duration-700"
                  />
                ))}
              </svg>
            </div>

            <div className={`flex flex-col items-center pl-2.5 border-l ${t.rowDivider}`}>
              <div className="relative w-12 h-12" role="img" aria-label="On-Time SLA: 98.4%">
                <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke={t.trackBase}
                    strokeWidth="3.5"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="3.5"
                    strokeDasharray="88"
                    strokeDashoffset={biActive ? '1.4' : '3.5'}
                    strokeLinecap="round"
                    className="transition-all duration-700"
                  />
                </svg>
                <span
                  className={`absolute inset-0 flex items-center justify-center text-[10px] font-bold tabular-nums font-mono-data ${t.title}`}
                >
                  98.4%
                </span>
              </div>
              <span className={`text-[9px] mt-1 whitespace-nowrap ${t.muted}`}>On-Time SLA</span>
            </div>
          </div>

          <div className={`grid grid-cols-2 gap-2 pt-2 border-t ${t.rowDivider}`}>
            <div className={`rounded-lg px-2.5 py-1.5 border ${t.innerRow}`}>
              <span className={`block text-[9px] whitespace-nowrap ${t.muted}`}>Avg Time</span>
              <span
                className={`text-[11px] font-bold font-mono-data tabular-nums whitespace-nowrap ${
                  isDark ? 'text-emerald-400' : 'text-emerald-700'
                }`}
              >
                4.2 hrs
              </span>
            </div>
            <div className={`rounded-lg px-2.5 py-1.5 border ${t.innerRow}`}>
              <span className={`block text-[9px] whitespace-nowrap ${t.muted}`}>Paper Saved</span>
              <span
                className={`text-[11px] font-bold tabular-nums font-mono-data whitespace-nowrap ${
                  isDark ? 'text-amber-300' : 'text-amber-700'
                }`}
              >
                {sheetsSaved.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <div className={`text-[11px] flex items-center justify-between gap-2 ${t.muted}`}>
          <span className="whitespace-nowrap">Financial Intelligence</span>
          <span
            className={`font-semibold whitespace-nowrap ${
              isDark ? 'text-amber-400' : 'text-amber-700'
            }`}
          >
            SP + SAP B1 Live
          </span>
        </div>
      </div>
    );
  };

  return (
    <section
      data-testid="rollout-motion-stage"
      aria-label="Interactive Power Platform to SAP Business One 3D Pipeline"
      onKeyDown={handleStageKeyDown}
      className={`w-full max-w-6xl mx-auto border rounded-2xl overflow-hidden transition-colors duration-300 ${t.shell}`}
    >
      <style>{`
        .preserve-3d { transform-style: preserve-3d; }
        .perspective-stage { perspective: 1550px; }
        .stage-floor {
          background-image: radial-gradient(circle at center, rgba(100, 116, 139, 0.14) 1px, transparent 1px);
          background-size: 28px 28px;
          mask-image: radial-gradient(ellipse at center, black 45%, transparent 80%);
        }
        @keyframes dashFlow {
          to { stroke-dashoffset: -36; }
        }
        .circuit-flow {
          stroke-dasharray: 8 10;
          animation: dashFlow 1.2s linear infinite;
        }
        @keyframes floatZ {
          0%, 100% { transform: translateZ(34px) translateY(0px); }
          50% { transform: translateZ(42px) translateY(-4px); }
        }
        .float-card-z {
          animation: floatZ 3s ease-in-out infinite;
        }
        @keyframes particleRise {
          0% { transform: translate3d(0, 0, 10px) scale(1); opacity: 1; }
          100% { transform: translate3d(var(--px), var(--py), 75px) scale(0.2); opacity: 0; }
        }
        .emerald-spark {
          animation: particleRise 1.3s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .circuit-flow,
          .float-card-z,
          .emerald-spark {
            animation: none !important;
          }
        }
      `}</style>

      {/* 1. TOP STATUS BAR */}
      <div
        className={`px-4 sm:px-5 py-3 border-b flex flex-wrap items-center justify-between gap-3 ${t.bar}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0 transition-colors duration-300"
            style={{ backgroundColor: activeChapter.color }}
          />
          <span className={`font-mono-data text-xs sm:text-sm font-semibold whitespace-nowrap ${t.title}`}>
            {activeChapter.code} &middot; {activeChapter.label}
          </span>
          <span className={`text-xs sm:text-sm truncate hidden sm:inline ${t.muted}`}>
            &mdash; {activeChapter.description}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setOrbit({ x: 0, y: 0 })}
          aria-label={
            orbit.x !== 0 || orbit.y !== 0
              ? 'Reset 3D camera orbit angle'
              : 'Drag stage to orbit 3D camera'
          }
          className={`hidden md:inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${t.btnSecondary}`}
        >
          <Layers className="w-4 h-4 text-emerald-500" aria-hidden="true" />
          <span>{orbit.x !== 0 || orbit.y !== 0 ? 'Reset 3D orbit' : 'Drag stage to orbit'}</span>
        </button>

        <div className="flex md:hidden items-center gap-1.5">
          <button
            type="button"
            aria-label="Previous pipeline stage"
            onClick={() => jumpToStage(activeStage - 1)}
            className={`w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${t.btnGhost}`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Next pipeline stage"
            onClick={() => jumpToStage(activeStage + 1)}
            className={`w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${t.btnGhost}`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2A. MOBILE READABLE CARD VIEW (< 768px) */}
      <div className={`md:hidden p-4 ${t.stageBg}`}>
        <p className={`text-xs mb-3 ${t.muted}`}>{activeChapter.description}</p>
        {renderStationCard(activeStage, true)}
      </div>

      {/* 2B. DESKTOP / TABLET 3D PERSPECTIVE STAGE (>= 768px) */}
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        style={{ touchAction: 'pan-y' }}
        className={`hidden md:flex perspective-stage relative w-full h-[460px] overflow-hidden cursor-grab active:cursor-grabbing select-none items-center justify-center ${t.stageBg}`}
      >
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-500"
          style={{
            background: `radial-gradient(circle at 50% 48%, ${activeChapter.color}18 0%, transparent 62%)`,
          }}
        />

        <div
          className="preserve-3d relative w-[1760px] h-[360px] transition-transform duration-700 ease-out"
          style={{ transform: cameraTransform }}
        >
          <div
            className="absolute -inset-x-20 -inset-y-14 rounded-3xl stage-floor pointer-events-none"
            style={{ transform: 'translateZ(-24px)' }}
          />

          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 1760 360"
            aria-hidden="true"
            style={{ transform: 'translateZ(-6px)' }}
          >
            <defs>
              <linearGradient id="stageTrackGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="20%" stopColor="#a855f7" />
                <stop offset="40%" stopColor="#0284c7" />
                <stop offset="60%" stopColor="#0d9488" />
                <stop offset="80%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
            </defs>
            <path
              d="M 140 180 L 1620 180"
              stroke={t.trackBase}
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M 140 180 L 1620 180"
              stroke="url(#stageTrackGrad)"
              strokeWidth="3"
              fill="none"
              className="circuit-flow"
              opacity="0.85"
            />
            <circle cx={pulseX} cy={180} r="7" fill={activeChapter.color} />
          </svg>

          <div className="preserve-3d absolute inset-0 flex items-center justify-between px-4 gap-5">
            {CHAPTERS.map((ch) => renderStationCard(ch.id, false))}
          </div>
        </div>
      </div>

      {/* 3. BOTTOM TIMELINE & PLAYBACK CONTROLS */}
      <div className={`px-3.5 sm:px-5 py-3.5 sm:py-4 border-t space-y-3 ${t.bar}`}>
        {/* Mobile (< 768px): Compact 1-Row Horizontal Stage Pill Selector */}
        <div
          role="tablist"
          aria-label="Pipeline stages (mobile)"
          className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-1"
        >
          {CHAPTERS.map((ch) => {
            const isCurrent = activeStage === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Stage ${ch.code}: ${ch.label}`}
                onClick={() => jumpToStage(ch.id)}
                className={`inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  isCurrent
                    ? isDark
                      ? 'bg-emerald-500/20 border-emerald-400/60 text-white font-semibold'
                      : 'bg-emerald-50 border-emerald-500 text-[#0F172A] font-semibold'
                    : `${t.btnGhost}`
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: ch.color }}
                />
                <span className="font-mono-data tabular-nums opacity-75">{ch.code}</span>
                <span>{ch.label}</span>
              </button>
            );
          })}
        </div>

        {/* Desktop / Tablet (>= 768px): 6-Column Stage Progress Bar Grid */}
        <div
          role="tablist"
          aria-label="Pipeline stages"
          className="hidden md:grid md:grid-cols-6 gap-2.5"
        >
          {CHAPTERS.map((ch) => {
            const isCurrent = activeStage === ch.id;
            const isPast = activeStage > ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Stage ${ch.code}: ${ch.label}`}
                onClick={() => jumpToStage(ch.id)}
                className="group text-left min-h-[44px] min-w-[44px] px-2.5 py-1.5 rounded-lg hover:bg-slate-500/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span
                    className={`font-semibold truncate transition-colors ${
                      isCurrent ? t.title : `${t.muted} group-hover:opacity-100`
                    }`}
                  >
                    <span className="font-mono-data tabular-nums mr-1.5 opacity-70">{ch.code}</span>
                    {ch.label}
                  </span>
                </div>
                <div className={`h-1.5 w-full rounded-full overflow-hidden ${t.barEmpty}`}>
                  <div
                    className="h-full rounded-full transition-all duration-100"
                    style={{
                      width: isPast ? '100%' : isCurrent ? `${effectiveProgress}%` : '0%',
                      backgroundColor: ch.color,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? 'Pause simulation' : 'Play simulation'}
              className={`inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] px-4 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${t.btnSecondary}`}
            >
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
              ) : (
                <Play className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
              )}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={handleRestart}
              aria-label="Restart pipeline simulation"
              className={`inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${t.btnGhost}`}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restart</span>
            </button>

            <div
              role="group"
              aria-label="Playback speed"
              className={`inline-flex items-center p-1 rounded-xl border ${t.btnGhost}`}
            >
              {[0.75, 1, 1.5].map((spd) => (
                <button
                  key={spd}
                  type="button"
                  aria-pressed={playbackSpeed === spd}
                  aria-label={`Set playback speed to ${spd}x`}
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-lg text-xs font-mono-data tabular-nums font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    playbackSpeed === spd
                      ? isDark
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-emerald-100 text-emerald-800'
                      : t.muted
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={triggerLiveRequest}
            aria-label="Trigger a live finance request through the 6-stage pipeline"
            className="inline-flex items-center gap-2 min-h-[44px] min-w-[44px] px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors shadow-md shadow-emerald-600/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Trigger Live Request</span>
          </button>
        </div>
      </div>
    </section>
  );
}

export default PowerPlatformPipeline3D;
