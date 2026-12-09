import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Database,
  Landmark,
  Layers,
  Lock,
  Mail,
  MousePointer2,
  Paperclip,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { prefersReducedMotion } from '../../utils/device';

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
    type: 'Payment Request',
    entity: 'Comin KH',
    amount: '$4,850.00',
    receipt: 'vendor_po_882.pdf',
    sheetsSaved: 7,
  },
  {
    type: 'Expense Claim',
    entity: 'Comin KH',
    amount: '$1,250.00',
    receipt: 'invoice_kh_04.pdf',
    sheetsSaved: 6,
  },
  {
    type: 'Cash Advance',
    entity: 'Comin LA',
    amount: '$2,400.00',
    receipt: 'travel_la_19.pdf',
    sheetsSaved: 8,
  },
  {
    type: 'IT Service Req',
    entity: 'Comin LA',
    amount: '$1,680.00',
    receipt: 'laptop_quote.pdf',
    sheetsSaved: 5,
  },
];

const CHAPTERS = [
  {
    id: 0,
    code: '01',
    label: 'Paperless Shift',
    description: 'Replacing manual paper stacks with digital intake',
    color: '#10b981',
  },
  {
    id: 1,
    code: '02',
    label: 'Power Apps',
    description: 'Capturing validated request data via Canvas App',
    color: '#a855f7',
  },
  {
    id: 2,
    code: '03',
    label: 'Power Automate',
    description: 'Routing multi-level approvals & automated emails',
    color: '#38bdf8',
  },
  {
    id: 3,
    code: '04',
    label: 'SharePoint',
    description: 'Archiving approved record & PDF receipt into SharePoint Vault',
    color: '#14b8a6',
  },
  {
    id: 4,
    code: '05',
    label: 'SAP Finance',
    description: 'Recording approved SharePoint voucher into SAP Finance Ledger',
    color: '#3b82f6',
  },
  {
    id: 5,
    code: '06',
    label: 'Power BI',
    description: 'Syncing live executive analytics from SharePoint & SAP Finance',
    color: '#f59e0b',
  },
] as const;

const INITIAL_SP_ROWS: SharePointRow[] = [
  { id: '#086', pdf: '1 PDF', time: '22:17:59', isNew: true },
  { id: '#085', pdf: '1 PDF', time: '22:13:57', isNew: false },
  { id: '#084', pdf: '1 PDF', time: '22:13:34', isNew: false },
];

const EMERALD_SPARKS = [
  { px: '-38px', py: '-42px', d: '0s' },
  { px: '34px', py: '-50px', d: '0.15s' },
  { px: '50px', py: '-22px', d: '0.3s' },
  { px: '-24px', py: '-58px', d: '0.45s' },
  { px: '14px', py: '-36px', d: '0.2s' },
] as const;

export function PowerPlatformMotionStage() {
  const [activeStage, setActiveStage] = useState(4); // Showcase SAP Finance stage on load, then cycle smoothly
  const [stageProgress, setStageProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(() => !prefersReducedMotion());
  const [isInView, setIsInView] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  // Interactive 3D Orbit Drag State
  const [orbit, setOrbit] = useState({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const draggedDistanceRef = useRef(0);
  const dragStartRef = useRef({ x: 0, y: 0, ox: 0, oy: 0 });

  // Live Request & Counters State
  const [reqIndex, setReqIndex] = useState(0);
  const [currentReq, setCurrentReq] = useState<SampleRequest>(SAMPLE_REQUESTS[0]);
  const [reqSequenceNum, setReqSequenceNum] = useState(86);
  const [sheetsSaved, setSheetsSaved] = useState(14294);
  const [requestsProcessed, setRequestsProcessed] = useState(1484);
  const [spRows, setSpRows] = useState<SharePointRow[]>(INITIAL_SP_ROWS);
  const [spInsertedForCycle, setSpInsertedForCycle] = useState(true);
  const [biUpdatedForCycle, setBiUpdatedForCycle] = useState(false);

  // Responsive 3D stage scale + viewport visibility observer
  const containerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [stageScale, setStageScale] = useState(0.86);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateScale = () => {
      const w = el.clientWidth;
      const scale = Math.min(0.95, Math.max(0.42, w / 1380));
      setStageScale(scale);
    };

    updateScale();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateScale);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  // Pause motion loop when scrolled off-screen to preserve 3D FPS across the page
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsInView(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 60fps Motion Timeline Loop (pure React state + CSS transforms, zero WebGL)
  useEffect(() => {
    if (!isPlaying || !isInView) return;

    const STAGE_DURATION_MS = 4600;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(80, now - lastTime);
      lastTime = now;

      setStageProgress((prev) => {
        const next = prev + (dt / STAGE_DURATION_MS) * 100 * playbackSpeed;
        if (next >= 100) {
          setActiveStage((currStage) => {
            const nextStage = (currStage + 1) % 6;
            if (nextStage === 0) {
              setReqIndex((ri) => {
                const nextRi = (ri + 1) % SAMPLE_REQUESTS.length;
                setCurrentReq(SAMPLE_REQUESTS[nextRi]);
                return nextRi;
              });
              setReqSequenceNum((n) => n + 1);
              setSpInsertedForCycle(false);
              setBiUpdatedForCycle(false);
            }
            return nextStage;
          });
          return 0;
        }
        return next;
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, isInView, playbackSpeed]);

  // Insert new SharePoint Vault row when Stage 3 reaches 25%
  useEffect(() => {
    if (activeStage === 3 && stageProgress >= 25 && !spInsertedForCycle) {
      setSpInsertedForCycle(true);
      const nowStr = new Date().toTimeString().split(' ')[0];
      const newRow: SharePointRow = {
        id: `#0${reqSequenceNum}`,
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

  // Increment Power BI metrics when Stage 5 (Power BI) reaches 25%
  useEffect(() => {
    if (activeStage === 5 && stageProgress >= 25 && !biUpdatedForCycle) {
      setBiUpdatedForCycle(true);
      setRequestsProcessed((c) => c + 1);
      setSheetsSaved((s) => s + (currentReq.sheetsSaved || 6));
    }
  }, [activeStage, stageProgress, biUpdatedForCycle, currentReq]);

  const jumpToStage = (stageId: number) => {
    if (draggedDistanceRef.current > 8) return;
    setActiveStage(stageId);
    setStageProgress(0);
    if (stageId <= 2) {
      setSpInsertedForCycle(false);
      setBiUpdatedForCycle(false);
    }
  };

  const triggerLiveRequest = () => {
    const nextRi = (reqIndex + 1) % SAMPLE_REQUESTS.length;
    setReqIndex(nextRi);
    setCurrentReq(SAMPLE_REQUESTS[nextRi]);
    setReqSequenceNum((n) => n + 1);
    setSpInsertedForCycle(false);
    setBiUpdatedForCycle(false);
    setActiveStage(1);
    setStageProgress(0);
    setIsPlaying(true);
  };

  const handleRestart = () => {
    setSpInsertedForCycle(false);
    setBiUpdatedForCycle(false);
    setActiveStage(0);
    setStageProgress(0);
    setIsPlaying(true);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    draggedDistanceRef.current = 0;
    dragStartRef.current = { x: e.clientX, y: e.clientY, ox: orbit.x, oy: orbit.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    draggedDistanceRef.current = Math.max(draggedDistanceRef.current, Math.hypot(dx, dy));
    setOrbit({
      x: Math.max(-24, Math.min(24, dragStartRef.current.ox + dx * 0.08)),
      y: Math.max(-16, Math.min(16, dragStartRef.current.oy - dy * 0.08)),
    });
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  // Smooth cinematic auto-camera tracking + user drag orbit across 6 stages
  const cameraTransform = useMemo(() => {
    const stagePanX = [710, 426, 142, -142, -426, -710][activeStage];
    const rx = 16 + orbit.y;
    const ry = -14 + activeStage * 4.5 + orbit.x;
    const zoom = stageScale * 1.12;
    return `scale(${zoom}) rotateX(${rx}deg) rotateY(${ry}deg) translate3d(${stagePanX}px, -4px, 30px)`;
  }, [activeStage, orbit, stageScale]);

  const isPaperDissolving = activeStage === 0 && stageProgress > 42;
  const appFieldStep =
    activeStage === 1 ? Math.floor(stageProgress / 18) : activeStage > 1 ? 5 : 0;
  const appSubmitted = (activeStage === 1 && stageProgress >= 72) || activeStage > 1;
  const automateStep =
    activeStage === 2 ? Math.floor(stageProgress / 20) : activeStage > 2 ? 5 : 0;
  const approvalClicked = (activeStage === 2 && stageProgress >= 58) || activeStage > 2;
  const emailSent = (activeStage === 2 && stageProgress >= 78) || activeStage > 2;
  const spLocked = (activeStage === 3 && stageProgress >= 50) || activeStage > 3;
  const sapSynced = (activeStage === 4 && stageProgress >= 28) || activeStage > 4;
  const sapPosted = (activeStage === 4 && stageProgress >= 62) || activeStage > 4;
  const biActive = activeStage === 5 && stageProgress >= 20;

  const activeChapter = CHAPTERS[activeStage];
  const pulseCx = Math.max(
    140,
    Math.min(1620, 140 + activeStage * 296 - (100 - stageProgress) * 1.6)
  );

  return (
    <div
      ref={containerRef}
      data-testid="rollout-motion-stage"
      className="w-full bg-[#0b1120] border border-[var(--border-strong)] dark:border-[#1e293b] rounded-[12px] overflow-hidden shadow-xl text-slate-100"
    >
      {/* 1. TOP STATUS BAR */}
      <div className="px-4 sm:px-5 py-3 border-b border-[#1e293b] bg-[#090f1d] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0 transition-colors duration-300"
            style={{
              backgroundColor: activeChapter.color,
              boxShadow: `0 0 10px ${activeChapter.color}`,
            }}
          />
          <span className="font-mono-data text-xs font-semibold text-white whitespace-nowrap">
            {activeChapter.code} · {activeChapter.label}
          </span>
          <span className="text-xs text-slate-400 truncate hidden sm:inline">
            — {activeChapter.description}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setOrbit({ x: 0, y: 0 })}
          title="Click to reset 3D orbit angle"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[7px] bg-[#0d1526] hover:bg-slate-800/90 border border-slate-700/70 text-[11px] font-medium text-slate-300 transition-colors shrink-0 cursor-pointer"
        >
          <Layers className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
          <span>
            {orbit.x !== 0 || orbit.y !== 0 ? 'Reset 3D orbit' : 'Drag stage to orbit 3D'}
          </span>
        </button>
      </div>

      {/* 2. INTERACTIVE 3D VIRTUAL MOTION STAGE */}
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="pp-perspective-stage touch-none relative w-full h-[380px] sm:h-[440px] bg-[#060a12] overflow-hidden cursor-grab active:cursor-grabbing select-none flex items-center justify-center"
      >
        {/* Ambient Radial Glow behind active station */}
        <div
          className="absolute inset-0 pointer-events-none transition-all duration-700"
          style={{
            background: `radial-gradient(circle at 50% 48%, ${activeChapter.color}1a 0%, transparent 60%)`,
          }}
        />

        {/* 3D WORLD CONTAINER */}
        <div
          className="pp-preserve-3d relative w-[1760px] h-[360px] transition-transform duration-700 ease-out"
          style={{ transform: cameraTransform }}
        >
          {/* Perspective Grid Floor */}
          <div
            className="absolute -inset-x-20 -inset-y-14 rounded-3xl pp-grid-floor border border-slate-800/45 pointer-events-none"
            style={{ transform: 'translateZ(-26px)' }}
          />

          {/* Illuminated Horizontal Connector Track + Traveling Data Pulse */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 1760 360"
            style={{ transform: 'translateZ(-6px)' }}
          >
            <defs>
              <linearGradient id="stageTrackGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="20%" stopColor="#a855f7" />
                <stop offset="40%" stopColor="#38bdf8" />
                <stop offset="60%" stopColor="#14b8a6" />
                <stop offset="80%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
            <path
              d="M 140 180 L 1620 180"
              stroke="#1e293b"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M 140 180 L 1620 180"
              stroke="url(#stageTrackGrad)"
              strokeWidth="3"
              fill="none"
              className="pp-circuit-flow"
              opacity="0.85"
            />
            <circle
              cx={pulseCx}
              cy={180}
              r="7"
              fill={activeChapter.color}
              style={{ filter: `drop-shadow(0 0 12px ${activeChapter.color})` }}
            />
          </svg>

          {/* SIX 3D GLASSMORPHIC STATIONS */}
          <div className="pp-preserve-3d absolute inset-0 flex items-center justify-between px-4 gap-5">
            {/* CARD 01 · PAPERLESS SHIFT (EMERALD) */}
            <div
              onClick={() => jumpToStage(0)}
              className={`pp-preserve-3d relative w-[260px] h-[312px] rounded-2xl p-4 border transition-all duration-500 cursor-pointer flex flex-col justify-between ${
                activeStage === 0
                  ? 'bg-[#0b1626]/95 border-emerald-500/80 shadow-[0_0_38px_rgba(16,185,129,0.28)]'
                  : 'bg-[#0a1120]/85 border-slate-800/90 opacity-80 hover:opacity-100'
              }`}
              style={{ transform: activeStage === 0 ? 'translateZ(26px)' : 'translateZ(0px)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 whitespace-nowrap">
                    01 · Paperless Shift
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
                  0 Paper
                </span>
              </div>

              <div className="pp-preserve-3d relative h-36 flex items-center justify-center my-1">
                <div
                  className={`pp-preserve-3d relative w-36 h-24 transition-all duration-700 ${
                    isPaperDissolving ? 'opacity-20 scale-75 blur-[1px]' : 'opacity-100 scale-100'
                  }`}
                >
                  <div
                    className="absolute inset-0 rounded-lg bg-slate-700/80 border border-slate-500/50"
                    style={{ transform: 'translateZ(0px) rotate(-6deg)' }}
                  />
                  <div
                    className="absolute inset-0 rounded-lg bg-slate-600/85 border border-slate-400/50"
                    style={{ transform: 'translateZ(10px) rotate(4deg)' }}
                  />
                  <div
                    className="absolute inset-0 rounded-lg bg-slate-200 text-slate-900 p-2.5 shadow-xl flex flex-col justify-between"
                    style={{ transform: 'translateZ(22px) rotate(-2deg)' }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold uppercase text-slate-600">
                        Paper Form
                      </span>
                      <Paperclip className="w-3 h-3 text-slate-500" />
                    </div>
                    <div className="space-y-1.5">
                      <div className="h-1 w-full bg-slate-400/70 rounded" />
                      <div className="h-1 w-3/4 bg-slate-400/70 rounded" />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[8px] italic text-slate-500">Manual Sign</span>
                      <span className="px-1.5 py-0.5 rounded text-[7px] font-extrabold border border-rose-500 text-rose-600 -rotate-6">
                        5d DELAY
                      </span>
                    </div>
                  </div>
                </div>

                {isPaperDissolving && (
                  <div className="pp-preserve-3d absolute inset-0 flex items-center justify-center pointer-events-none">
                    {EMERALD_SPARKS.map((sp, i) => (
                      <span
                        key={i}
                        className="pp-emerald-spark absolute w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_#22c55e]"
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
                      className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 text-xs font-bold shadow-[0_0_24px_rgba(16,185,129,0.45)]"
                      style={{ transform: 'translateZ(36px)' }}
                    >
                      Digitized →
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-xl bg-[#070b14] border border-slate-800 px-3 py-2.5 flex items-center justify-between">
                <div>
                  <div className="text-[9px] text-slate-400 uppercase tracking-wider">
                    Paper Eliminated
                  </div>
                  <div className="text-xs font-bold text-emerald-400 tabular-nums">
                    {sheetsSaved.toLocaleString()} Sheets (-95%)
                  </div>
                </div>
                <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
              </div>
            </div>

            {/* CARD 02 · POWER APPS (PURPLE) */}
            <div
              onClick={() => jumpToStage(1)}
              className={`pp-preserve-3d relative w-[265px] h-[312px] rounded-2xl p-4 border transition-all duration-500 cursor-pointer flex flex-col justify-between ${
                activeStage === 1
                  ? 'bg-[#120d22]/95 border-purple-500/80 shadow-[0_0_38px_rgba(168,85,247,0.3)]'
                  : 'bg-[#0a1120]/85 border-slate-800/90 opacity-80 hover:opacity-100'
              }`}
              style={{ transform: activeStage === 1 ? 'translateZ(26px)' : 'translateZ(0px)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-purple-400 shrink-0" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300 whitespace-nowrap">
                    02 · Power Apps
                  </span>
                </div>
                <span className="text-[10px] font-mono text-purple-300/90 whitespace-nowrap">
                  Canvas Form
                </span>
              </div>

              <div
                className="rounded-xl bg-[#070b14] border border-purple-500/30 p-3 space-y-2 shadow-lg"
                style={{ transform: 'translateZ(16px)' }}
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                  <span className="text-[11px] font-bold text-white">New Digital Request</span>
                  <span className="text-[10px] font-mono text-purple-400">#0{reqSequenceNum}</span>
                </div>

                <div className="space-y-1.5 text-[10px]">
                  <div className="flex items-center justify-between gap-3 bg-[#0d1424] px-2.5 py-1.5 rounded-lg border border-slate-800">
                    <span className="text-slate-400 shrink-0">Type</span>
                    <span className="font-semibold text-white truncate">
                      {appFieldStep >= 1 ? currentReq.type : '...'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 bg-[#0d1424] px-2.5 py-1.5 rounded-lg border border-slate-800">
                    <span className="text-slate-400 shrink-0">Entity</span>
                    <span className="font-semibold text-purple-300 truncate">
                      {appFieldStep >= 2 ? currentReq.entity : '...'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 bg-[#0d1424] px-2.5 py-1.5 rounded-lg border border-slate-800">
                    <span className="text-slate-400 shrink-0">Amount</span>
                    <span className="font-bold text-emerald-400 tabular-nums">
                      {appFieldStep >= 3 ? currentReq.amount : '...'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 bg-[#0d1424] px-2.5 py-1.5 rounded-lg border border-slate-800">
                    <span className="text-slate-400 flex items-center gap-1 shrink-0">
                      <Paperclip className="w-3 h-3" />
                      <span>File</span>
                    </span>
                    <span className="text-slate-300 truncate font-mono text-[9.5px]">
                      {appFieldStep >= 4 ? currentReq.receipt : 'Attaching...'}
                    </span>
                  </div>
                </div>

                <div className="relative pt-1">
                  <div
                    className={`w-full py-1.5 rounded-lg text-center text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all duration-300 ${
                      appSubmitted
                        ? 'bg-emerald-500 text-slate-950 shadow-[0_0_16px_rgba(16,185,129,0.45)]'
                        : 'bg-purple-600/90 text-white'
                    }`}
                  >
                    <Send className="w-3 h-3" />
                    <span>{appSubmitted ? 'Request Submitted ✓' : 'Submit Request'}</span>
                  </div>
                  {activeStage === 1 && stageProgress > 58 && stageProgress < 88 && (
                    <MousePointer2 className="w-4 h-4 text-white fill-white absolute -bottom-1 right-6 drop-shadow-md animate-bounce" />
                  )}
                </div>
              </div>

              <div className="text-[10px] text-slate-400 flex items-center justify-between gap-2">
                <span className="whitespace-nowrap">Single-Source Validation</span>
                <span className="text-purple-400 font-semibold whitespace-nowrap">0 Paper</span>
              </div>
            </div>

            {/* CARD 03 · POWER AUTOMATE (CYAN/BLUE) */}
            <div
              onClick={() => jumpToStage(2)}
              className={`pp-preserve-3d relative w-[270px] h-[312px] rounded-2xl p-4 border transition-all duration-500 cursor-pointer flex flex-col justify-between ${
                activeStage === 2
                  ? 'bg-[#091529]/95 border-sky-400/80 shadow-[0_0_38px_rgba(56,189,248,0.28)]'
                  : 'bg-[#0a1120]/85 border-slate-800/90 opacity-80 hover:opacity-100'
              }`}
              style={{ transform: activeStage === 2 ? 'translateZ(26px)' : 'translateZ(0px)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-sky-400 shrink-0" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300 whitespace-nowrap">
                    03 · Power Automate
                  </span>
                </div>
                <span className="text-[10px] font-mono text-sky-300 whitespace-nowrap">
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
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-[10.5px] transition-all duration-300 ${
                        done
                          ? 'bg-sky-500/15 border-sky-400/60 text-white'
                          : 'bg-[#070b14] border-slate-800 text-slate-400'
                      }`}
                    >
                      <span className="flex items-center gap-2 font-medium truncate">
                        <Icon
                          className={`w-3.5 h-3.5 shrink-0 ${done ? 'text-sky-400' : 'text-slate-500'}`}
                        />
                        <span className="truncate">{node.title}</span>
                      </span>
                      {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                    </div>
                  );
                })}
              </div>

              {activeStage === 2 && stageProgress >= 32 && (
                <div className="pp-float-card-z absolute -top-6 -right-4 w-44 rounded-xl bg-[#0f172a] border border-sky-400/70 p-2.5 shadow-2xl shadow-sky-900/50 z-30">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[9px] font-bold text-sky-300 uppercase">
                      Teams Approval
                    </span>
                    {emailSent && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[8px] font-bold">
                        <Mail className="w-2.5 h-2.5" /> Sent
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-200 font-semibold truncate">
                    {currentReq.type} · {currentReq.amount}
                  </div>
                  <div className="mt-1.5 flex gap-1.5">
                    <div
                      className={`flex-1 py-1 rounded text-center text-[9px] font-bold transition-all ${
                        approvalClicked
                          ? 'bg-emerald-500 text-slate-950 scale-105'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {approvalClicked ? 'Approved ✓' : 'Approve'}
                    </div>
                    <div className="px-2 py-1 rounded bg-slate-800/80 text-slate-500 text-[9px]">
                      Reject
                    </div>
                  </div>
                </div>
              )}

              <div className="text-[10px] text-slate-400 flex items-center justify-between gap-2">
                <span className="whitespace-nowrap">Multi-Level Routing</span>
                <span className="text-sky-400 font-semibold whitespace-nowrap">4.2 hrs Avg</span>
              </div>
            </div>

            {/* CARD 04 · SHAREPOINT (TEAL/EMERALD) */}
            <div
              onClick={() => jumpToStage(3)}
              className={`pp-preserve-3d relative w-[275px] h-[312px] rounded-2xl p-4 border transition-all duration-500 cursor-pointer flex flex-col justify-between ${
                activeStage === 3
                  ? 'bg-[#081a1f]/95 border-teal-400/85 shadow-[0_0_40px_rgba(20,184,166,0.34)]'
                  : 'bg-[#0a1120]/85 border-slate-800/90 opacity-80 hover:opacity-100'
              }`}
              style={{ transform: activeStage === 3 ? 'translateZ(26px)' : 'translateZ(0px)' }}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-teal-400 shrink-0" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-teal-300 whitespace-nowrap">
                    04 · SharePoint
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-300 whitespace-nowrap">
                  <Database className="w-3 h-3" />
                  <span>Vault</span>
                </span>
              </div>

              <div
                className="rounded-xl bg-[#070b14] border border-teal-500/30 p-3 space-y-2"
                style={{ transform: 'translateZ(14px)' }}
              >
                <div className="grid grid-cols-[58px_1fr_68px] gap-2 text-[8.5px] uppercase tracking-wider text-slate-400 font-bold pb-1.5 border-b border-slate-800">
                  <span className="whitespace-nowrap">Req ID</span>
                  <span className="whitespace-nowrap">Status</span>
                  <span className="text-right whitespace-nowrap">Audit Time</span>
                </div>

                <div className="space-y-1.5">
                  {spRows.slice(0, 3).map((row) => (
                    <div
                      key={row.id}
                      className={`grid grid-cols-[58px_1fr_68px] gap-2 items-center text-[10px] font-mono px-2 py-1.5 rounded-lg transition-all duration-500 ${
                        row.isNew
                          ? 'bg-teal-500/20 border border-teal-400/50 text-teal-100'
                          : 'bg-[#0d1424]/85 border border-transparent text-slate-400'
                      }`}
                    >
                      <span className="font-semibold whitespace-nowrap">{row.id}</span>
                      <span className="text-emerald-400 font-sans font-semibold whitespace-nowrap">
                        ✓ {row.pdf}
                      </span>
                      <span className="text-right text-[9.5px] tabular-nums whitespace-nowrap">
                        {row.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className={`rounded-xl px-3 py-2 border flex items-center justify-between transition-all ${
                  spLocked
                    ? 'bg-teal-500/15 border-teal-400/50 text-teal-200'
                    : 'bg-[#070b14] border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex items-center gap-2 text-[11px] font-semibold whitespace-nowrap">
                  <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>Audit Trail Locked</span>
                </div>
                <Lock className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              </div>
            </div>

            {/* CARD 05 · SAP FINANCE (ERP LEDGER - SAP BLUE) */}
            <div
              onClick={() => jumpToStage(4)}
              className={`pp-preserve-3d relative w-[275px] h-[312px] rounded-2xl p-4 border transition-all duration-500 cursor-pointer flex flex-col justify-between ${
                activeStage === 4
                  ? 'bg-[#0a152e]/95 border-blue-500/85 shadow-[0_0_40px_rgba(59,130,246,0.34)]'
                  : 'bg-[#0a1120]/85 border-slate-800/90 opacity-80 hover:opacity-100'
              }`}
              style={{ transform: activeStage === 4 ? 'translateZ(26px)' : 'translateZ(0px)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-300 whitespace-nowrap">
                    05 · SAP Finance
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-300 whitespace-nowrap">
                  <Landmark className="w-3 h-3" aria-hidden="true" />
                  <span>ERP Ledger</span>
                </span>
              </div>

              {/* SAP FI Posting Preview Box */}
              <div
                className="rounded-xl bg-[#070b14] border border-blue-500/30 p-3 space-y-2 shadow-lg"
                style={{ transform: 'translateZ(16px)' }}
              >
                <div className="space-y-1.5 text-[10px]">
                  <div className="flex items-center justify-between gap-2 bg-[#0d1424] px-2.5 py-1.5 rounded-lg border border-slate-800">
                    <span className="text-slate-400 shrink-0">SAP Doc</span>
                    <span className="font-mono font-bold text-blue-300 whitespace-nowrap">
                      FI-2026-0{reqSequenceNum}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-[#0d1424] px-2.5 py-1.5 rounded-lg border border-slate-800">
                    <span className="text-slate-400 shrink-0">Co. Code</span>
                    <span className="font-semibold text-white truncate">
                      {currentReq.entity.includes('KH') ? 'KH01 · Comin KH' : 'LA01 · Comin LA'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-[#0d1424] px-2.5 py-1.5 rounded-lg border border-slate-800">
                    <span className="text-slate-400 shrink-0">GL Account</span>
                    <span className="font-mono text-slate-200 whitespace-nowrap">
                      62100 · OpEx
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-[#0d1424] px-2.5 py-1.5 rounded-lg border border-slate-800">
                    <span className="text-slate-400 shrink-0">Posted Amt</span>
                    <span className="font-bold text-emerald-400 tabular-nums whitespace-nowrap">
                      {currentReq.amount}
                    </span>
                  </div>
                </div>

                {/* Two Animated Verification Rows */}
                <div className="pt-1.5 border-t border-slate-800/90 space-y-1.5">
                  <div
                    className={`flex items-center justify-between text-[9.5px] px-2 py-1 rounded-md transition-all duration-300 ${
                      sapSynced
                        ? 'bg-blue-500/15 text-blue-200 border border-blue-500/35'
                        : 'text-slate-500 border border-transparent'
                    }`}
                  >
                    <span className="truncate">Synced from SharePoint Vault</span>
                    {sapSynced && <CheckCircle2 className="w-3 h-3 text-blue-400 shrink-0" />}
                  </div>
                  <div
                    className={`flex items-center justify-between text-[9.5px] px-2 py-1 rounded-md transition-all duration-300 ${
                      sapPosted
                        ? 'bg-emerald-500/15 text-emerald-200 border border-emerald-500/40'
                        : 'text-slate-500 border border-transparent'
                    }`}
                  >
                    <span className="truncate">Finance Posted to SAP Ledger</span>
                    {sapPosted && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 text-[8.5px] font-bold shrink-0">
                        Posted ✓
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-slate-400 flex items-center justify-between gap-2">
                <span className="whitespace-nowrap">Finance Record</span>
                <span className="text-blue-400 font-semibold whitespace-nowrap">SAP FI Synced</span>
              </div>
            </div>

            {/* CARD 06 · POWER BI (AMBER/GOLD) */}
            <div
              onClick={() => jumpToStage(5)}
              className={`pp-preserve-3d relative w-[265px] h-[312px] rounded-2xl p-4 border transition-all duration-500 cursor-pointer flex flex-col justify-between ${
                activeStage === 5
                  ? 'bg-[#1a1508]/95 border-amber-400/80 shadow-[0_0_38px_rgba(245,158,11,0.28)]'
                  : 'bg-[#0a1120]/85 border-slate-800/90 opacity-80 hover:opacity-100'
              }`}
              style={{ transform: activeStage === 5 ? 'translateZ(26px)' : 'translateZ(0px)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 whitespace-nowrap">
                    06 · Power BI
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-300 whitespace-nowrap">
                  <BarChart3 className="w-3 h-3" />
                  <span>Live Sync</span>
                </span>
              </div>

              <div
                className="rounded-xl bg-[#070b14] border border-amber-500/30 p-3 space-y-3"
                style={{ transform: 'translateZ(16px)' }}
              >
                <div className="grid grid-cols-[1fr_76px] gap-3 items-center">
                  <div>
                    <div className="flex items-center justify-between text-[9px] mb-1.5">
                      <span className="uppercase text-slate-400 font-semibold whitespace-nowrap">
                        KH &amp; LA Vol
                      </span>
                      <span className="text-amber-400 font-bold tabular-nums">
                        {requestsProcessed.toLocaleString()}
                      </span>
                    </div>
                    <svg className="w-full h-12" viewBox="0 0 110 46">
                      {[18, 24, 29, 34, 39, biActive ? 44 : 40].map((h, idx) => (
                        <rect
                          key={idx}
                          x={idx * 18 + 2}
                          y={46 - h}
                          width="12"
                          height={h}
                          rx="2"
                          fill={idx >= 4 ? '#f59e0b' : idx >= 2 ? '#10b981' : '#334155'}
                          className="transition-all duration-700"
                        />
                      ))}
                    </svg>
                  </div>

                  <div className="flex flex-col items-center pl-2.5 border-l border-slate-800">
                    <div className="relative w-12 h-12">
                      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                        <circle
                          cx="18"
                          cy="18"
                          r="14"
                          fill="none"
                          stroke="#1e293b"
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
                      <span className="absolute inset-0 flex items-center justify-center text-[9.5px] font-bold text-white">
                        98.4%
                      </span>
                    </div>
                    <span className="text-[8.5px] text-slate-400 mt-1 whitespace-nowrap">
                      On-Time SLA
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                  <div className="bg-[#0d1424] rounded-lg px-2.5 py-1.5">
                    <span className="text-slate-400 block text-[8.5px] whitespace-nowrap">
                      Avg Time
                    </span>
                    <span className="text-emerald-400 text-[11px] font-bold whitespace-nowrap">
                      4.2 hrs
                    </span>
                  </div>
                  <div className="bg-[#0d1424] rounded-lg px-2.5 py-1.5">
                    <span className="text-slate-400 block text-[8.5px] whitespace-nowrap">
                      Paper Saved
                    </span>
                    <span className="text-amber-300 text-[11px] font-bold tabular-nums whitespace-nowrap">
                      {sheetsSaved.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-slate-400 flex items-center justify-between gap-2">
                <span className="whitespace-nowrap">Executive Visibility</span>
                <span className="text-amber-400 font-semibold whitespace-nowrap">SP + SAP Live</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. BOTTOM TIMELINE & PLAYBACK CONTROLS BAR */}
      <div className="px-4 sm:px-5 py-3.5 border-t border-[#1e293b] bg-[#090f1d] space-y-3">
        {/* 6 Clickable Chapter Segments */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {CHAPTERS.map((ch) => {
            const isCurrent = activeStage === ch.id;
            const isPast = activeStage > ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpToStage(ch.id)}
                className="group text-left focus:outline-none cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <span
                    className={`font-semibold truncate transition-colors ${
                      isCurrent ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  >
                    <span className="hidden sm:inline font-mono mr-1.5 opacity-70">{ch.code}</span>
                    {ch.label}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-800/90 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-100"
                    style={{
                      width: isPast ? '100%' : isCurrent ? `${stageProgress}%` : '0%',
                      backgroundColor: ch.color,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Playback Controls + Trigger Live Request CTA */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold bg-[#131c31] hover:bg-slate-800 text-white border border-slate-700/80 transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <Play className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              )}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-medium bg-[#070b14] hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restart</span>
            </button>

            <div className="inline-flex items-center p-0.5 rounded-[8px] bg-[#070b14] border border-slate-800">
              {[0.75, 1, 1.5].map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-2 py-1 rounded-[6px] text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                    playbackSpeed === spd
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'text-slate-500 hover:text-slate-300'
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
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] text-xs font-bold bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-slate-950 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Trigger Live Request</span>
          </button>
        </div>
      </div>
    </div>
  );
}
