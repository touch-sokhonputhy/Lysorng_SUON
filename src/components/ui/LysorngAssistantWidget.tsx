import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  MessageSquareText,
  RefreshCw,
  RotateCcw,
  SendHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { prefersReducedMotion } from '../../utils/device';
import {
  DEFAULT_STARTER_PROMPTS,
  type AssistantMetricItem,
  type ChatHistoryTurn,
  type StructuredAssistantResponse,
  type ValidSectionId,
} from '../../utils/assistantPrompt';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  badge?: string;
  text: string;
  metrics?: AssistantMetricItem[];
  followUps?: string[];
  sectionId?: ValidSectionId;
  externalUrl?: string;
  externalLabel?: string;
  isError?: boolean;
  retryQuery?: string;
}

interface LysorngAssistantWidgetProps {
  onNavigate?: (sectionId: string) => void;
}

const SECTION_LABELS: Record<ValidSectionId, string> = {
  about: 'Jump to About',
  skills: 'Explore Skills & Stack',
  research: 'Open Research & Publications',
  'regional-rollout': 'Inspect 3D SAP B1 & Laos Rollout',
  projects: 'View Case Studies',
  experience: 'View Experience & Credentials',
  gallery: 'Open Milestones Gallery',
  contact: 'Jump to Direct Inquiry',
};

function createWelcomeMessage(): ChatMessage {
  return {
    id: 'welcome-brief',
    role: 'assistant',
    badge: 'Mini Lysorng AI · Live Brief',
    text: 'Hi! I’m Mini Lysorng AI. Ask me anything about Suon Lysorng’s Finance Division work at Comin Asia, SAP Business One & Power Platform automation, Cambodia SME Credit Risk research, or IFA courses—or ask related finance, DAX, and BI questions for flexible, tailored advice.',
    metrics: [
      { value: '36 Forms', label: 'SAP B1 & Power Platform' },
      { value: '3,000+', label: 'IFA & Corporate Trainees' },
      { value: '-75%', label: 'RMA Reporting Time' },
    ],
    followUps: [...DEFAULT_STARTER_PROMPTS],
  };
}

export function LysorngAssistantWidget({ onNavigate }: LysorngAssistantWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);

  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<ChatMessage[]>(messages);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Auto-scroll chat feed when messages or typing state changes
  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el || !isOpen) return;
    const rafId = window.requestAnimationFrame(() => {
      el.scrollTo({
        top: messages.length <= 1 && !isTyping ? 0 : el.scrollHeight,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [messages, isTyping, isOpen]);

  // Focus input on desktop open, and close cleanly on Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    if (window.innerWidth >= 768) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleResetChat = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsTyping(false);
    setInputValue('');
    const welcome = createWelcomeMessage();
    setMessages([welcome]);
    messagesRef.current = [welcome];
    inputRef.current?.focus();
  }, []);

  const submitQuery = useCallback(async (rawText: string, isRetry = false) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    // Build clean multi-turn conversation history (excluding welcome placeholder and error bubbles)
    const history: ChatHistoryTurn[] = messagesRef.current
      .filter((m) => m.id !== 'welcome-brief' && !m.isError)
      .slice(-14)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        text: m.text,
      }));

    if (isRetry) {
      // Remove the failed error bubble before retrying
      setMessages((prev) => prev.filter((m) => !m.isError));
    } else {
      const userMsg: ChatMessage = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        text: trimmed,
      };
      setMessages((prev) => [...prev.filter((m) => !m.isError), userMsg]);
    }

    setInputValue('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, history }),
        signal: controller.signal,
      });

      const data = (await response.json().catch(() => null)) as
        | (StructuredAssistantResponse & { error?: string })
        | null;

      if (controller.signal.aborted) return;

      if (!response.ok || !data || !data.reply) {
        const errorMessage =
          data?.error || 'Could not reach Mini Lysorng AI right now. Please try again.';
        setMessages((prev) => [
          ...prev,
          {
            id: `error-${Date.now()}`,
            role: 'assistant',
            badge: 'Connection Notice',
            text: errorMessage,
            isError: true,
            retryQuery: trimmed,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: 'assistant',
          badge: data.badge,
          text: data.reply,
          metrics: data.metrics,
          followUps: data.followUps,
          sectionId: data.sectionId,
          externalUrl: data.externalUrl,
          externalLabel: data.externalLabel,
        },
      ]);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (controller.signal.aborted) return;
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          badge: 'Connection Notice',
          text: 'Network interruption while reaching Mini Lysorng AI. Please check your connection and retry.',
          isError: true,
          retryQuery: trimmed,
        },
      ]);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setIsTyping(false);
      }
    }
  }, []);

  const handleFormSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (isTyping) return;
      void submitQuery(inputValue);
    },
    [inputValue, isTyping, submitQuery]
  );

  const handleActionJump = useCallback(
    (sectionId: ValidSectionId) => {
      onNavigate?.(sectionId);
      if (window.innerWidth < 768) {
        setIsOpen(false);
      }
    },
    [onNavigate]
  );

  return (
    <>
      {/* Mobile Backdrop Overlay (< 768px) */}
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-[2px] md:hidden"
        />
      )}

      {/* Compact Floating Launcher (Zero overlap on 375px mobile & desktop) */}
      {!isOpen && (
        <button
          ref={launcherRef}
          type="button"
          data-testid="assistant-launcher"
          aria-label="Open Mini Lysorng AI Financial Intelligence Assistant"
          aria-haspopup="dialog"
          aria-expanded={false}
          onClick={() => setIsOpen(true)}
          className="fixed right-3.5 bottom-[max(1rem,env(safe-area-inset-bottom))] md:right-6 md:bottom-6 z-40 inline-flex min-h-[48px] min-w-[48px] items-center gap-2.5 rounded-2xl border border-slate-200/90 dark:border-emerald-500/35 bg-white/90 dark:bg-[#0B0D12]/90 backdrop-blur-xl px-3.5 sm:px-4 py-2.5 text-[#0F172A] dark:text-[#F8FAFC] shadow-[0_10px_30px_-10px_rgba(15,23,42,0.28)] dark:shadow-[0_14px_34px_-10px_rgba(0,0,0,0.75)] hover:border-teal-600/50 dark:hover:border-emerald-400/60 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8FAFC] dark:focus-visible:ring-offset-[#070B0D]"
        >
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0F2942] dark:bg-emerald-500/15 border border-transparent dark:border-emerald-400/35 text-white dark:text-emerald-300">
            <Sparkles className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className="flex flex-col items-start text-left leading-tight">
            <span className="font-display text-xs sm:text-[13px] font-semibold tracking-normal whitespace-nowrap">
              <span className="sm:hidden">Mini AI</span>
              <span className="hidden sm:inline">Mini Lysorng AI</span>
            </span>
            <span className="hidden sm:block font-mono-data text-[10px] text-[#475569] dark:text-[#94A3B8]">
              Live AI Brief
            </span>
          </span>
        </button>
      )}

      {/* Assistant Dialog: Desktop Frosted Drawer (max-w-[400px], max-h-[560px]) & Mobile Bottom Sheet (max-h-[82dvh]) */}
      {isOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="Mini Lysorng AI — Financial Intelligence Brief"
          data-testid="assistant-drawer"
          data-lenis-prevent
          className="fixed z-50 inset-x-0 bottom-0 md:inset-x-auto md:right-6 md:bottom-6 w-full md:w-[400px] md:max-w-[400px] h-[min(82dvh,640px)] max-h-[82dvh] md:h-[560px] md:max-h-[560px] flex flex-col overflow-hidden rounded-t-2xl md:rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white/92 dark:bg-[#0B0D12]/92 backdrop-blur-xl text-[#0F172A] dark:text-[#F8FAFC] shadow-[0_-12px_40px_-14px_rgba(15,23,42,0.28)] md:shadow-[0_22px_54px_-16px_rgba(15,23,42,0.34)] dark:shadow-[0_24px_60px_-16px_rgba(0,0,0,0.85)] transition-colors duration-200"
        >
          {/* Mobile Bottom-Sheet Handle Cue */}
          <div aria-hidden="true" className="flex justify-center pt-2 pb-0.5 md:hidden">
            <span className="h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-700" />
          </div>

          {/* Drawer Header */}
          <header className="relative flex items-center justify-between gap-2 px-3.5 py-2.5 md:py-3 border-b border-slate-200/90 dark:border-slate-800/80 bg-gradient-to-r from-teal-500/[0.06] via-transparent to-slate-500/[0.04] dark:from-emerald-500/[0.11] dark:via-transparent dark:to-teal-500/[0.06]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0F2942] dark:bg-emerald-500/15 border border-transparent dark:border-emerald-400/35 text-white dark:text-emerald-300">
                <MessageSquareText className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-sm font-semibold tracking-normal text-[#0F172A] dark:text-[#F8FAFC] leading-tight">
                  Mini Lysorng AI
                </h2>
                <p className="font-mono-data text-[10px] tracking-tight text-[#475569] dark:text-[#94A3B8] whitespace-nowrap">
                  Financial Intelligence Brief
                </p>
              </div>
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                data-testid="assistant-new-chat"
                onClick={handleResetChat}
                aria-label="New chat — reset conversation"
                title="New chat"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-slate-700/80 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 px-2 text-xs font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:focus-visible:ring-emerald-400"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                <span className="hidden sm:inline whitespace-nowrap">New chat</span>
              </button>

              <button
                type="button"
                data-testid="assistant-close"
                onClick={() => {
                  setIsOpen(false);
                  window.setTimeout(() => launcherRef.current?.focus(), 0);
                }}
                aria-label="Close Mini Lysorng AI"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-slate-700/80 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:focus-visible:ring-emerald-400"
              >
                <X className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Message Feed */}
          <div
            ref={scrollAreaRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            data-lenis-prevent
            className="flex-1 overflow-y-auto overscroll-contain px-4 py-3.5 space-y-3.5"
          >
            {messages.map((msg, idx) => {
              const isLatestAssistant =
                msg.role === 'assistant' && !msg.isError && idx === messages.length - 1 && !isTyping;

              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#0F2942] dark:bg-emerald-600 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-white dark:text-[#042016] font-medium shadow-xs">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              if (msg.isError) {
                return (
                  <div
                    key={msg.id}
                    role="alert"
                    data-testid="assistant-error"
                    className="rounded-2xl rounded-bl-sm border border-rose-200 dark:border-rose-500/35 bg-rose-50/90 dark:bg-rose-950/35 px-3.5 py-3 space-y-2"
                  >
                    <div className="flex items-center gap-1.5 font-mono-data text-[10px] font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{msg.badge || 'Connection Notice'}</span>
                    </div>
                    <p className="text-[13px] leading-relaxed text-rose-950 dark:text-rose-100">
                      {msg.text}
                    </p>
                    {msg.retryQuery && (
                      <button
                        type="button"
                        onClick={() => void submitQuery(msg.retryQuery!, true)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-rose-300 dark:border-rose-400/40 bg-white dark:bg-rose-950/60 px-3 py-1 text-xs font-medium text-rose-800 dark:text-rose-200 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Retry</span>
                      </button>
                    )}
                  </div>
                );
              }

              return (
                <article
                  key={msg.id}
                  data-testid="assistant-message"
                  className="rounded-2xl rounded-bl-sm border border-slate-200/90 dark:border-slate-800/85 bg-slate-50/90 dark:bg-[#0E141B]/90 px-3.5 py-3 space-y-2.5 shadow-xs"
                >
                  {msg.badge && (
                    <div className="font-mono-data text-[10px] font-semibold uppercase tracking-wider text-teal-700 dark:text-emerald-300">
                      {msg.badge}
                    </div>
                  )}

                  <p className="text-[13.5px] leading-[1.6] text-[#0F172A] dark:text-[#F8FAFC] whitespace-pre-line">
                    {msg.text}
                  </p>

                  {msg.metrics && msg.metrics.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-0.5">
                      {msg.metrics.map((metric) => (
                        <div
                          key={`${msg.id}-${metric.label}`}
                          className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-[#0B0D12]/80 px-2.5 py-1.5"
                        >
                          <div className="font-mono-data tabular-nums text-xs font-bold text-[#0F172A] dark:text-emerald-300 leading-tight">
                            {metric.value}
                          </div>
                          <div className="text-[10px] text-[#475569] dark:text-[#94A3B8] leading-snug mt-0.5">
                            {metric.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {(msg.sectionId || msg.externalUrl) && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {msg.sectionId && (
                        <button
                          type="button"
                          onClick={() => handleActionJump(msg.sectionId!)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-teal-700/25 dark:border-emerald-400/30 bg-teal-700/[0.07] dark:bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-teal-800 dark:text-emerald-300 hover:bg-teal-700/[0.13] dark:hover:bg-emerald-500/20 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:focus-visible:ring-emerald-400"
                        >
                          <span>{SECTION_LABELS[msg.sectionId]}</span>
                          <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                      {msg.externalUrl && (
                        <a
                          href={msg.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-teal-700/25 dark:border-emerald-400/30 bg-teal-700/[0.07] dark:bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-teal-800 dark:text-emerald-300 hover:bg-teal-700/[0.13] dark:hover:bg-emerald-500/20 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:focus-visible:ring-emerald-400"
                        >
                          <span>{msg.externalLabel || 'Open Reference'}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}

                  {isLatestAssistant && msg.followUps && msg.followUps.length > 0 && (
                    <div
                      aria-label="Suggested follow-up prompts"
                      className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-200/70 dark:border-slate-800/80"
                    >
                      {msg.followUps.map((chip) => (
                        <button
                          key={`${msg.id}-${chip}`}
                          type="button"
                          onClick={() => void submitQuery(chip)}
                          className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#0B0D12] hover:border-teal-600/50 dark:hover:border-emerald-400/60 hover:bg-teal-50/60 dark:hover:bg-emerald-500/10 px-3 py-1.5 text-left text-xs font-medium text-[#0F172A] dark:text-slate-200 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:focus-visible:ring-emerald-400"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}

            {/* Live AI Thinking Indicator */}
            {isTyping && (
              <div
                data-testid="assistant-typing"
                aria-label="Mini Lysorng AI is thinking"
                className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-200/90 dark:border-slate-800/85 bg-slate-50/90 dark:bg-[#0E141B]/90 px-3.5 py-2.5"
              >
                <span className="font-mono-data text-[11px] text-[#475569] dark:text-[#94A3B8]">
                  Thinking
                </span>
                <span className="inline-flex items-center gap-1" aria-hidden="true">
                  <span className="assistant-typing-dot h-1.5 w-1.5 rounded-full bg-teal-600 dark:bg-emerald-400" />
                  <span className="assistant-typing-dot assistant-typing-dot--2 h-1.5 w-1.5 rounded-full bg-teal-600 dark:bg-emerald-400" />
                  <span className="assistant-typing-dot assistant-typing-dot--3 h-1.5 w-1.5 rounded-full bg-teal-600 dark:bg-emerald-400" />
                </span>
              </div>
            )}
          </div>

          {/* Input Bar with 16px Mobile Font Size & Safe-Area Padding */}
          <form
            onSubmit={handleFormSubmit}
            className="border-t border-slate-200/90 dark:border-slate-800/80 bg-white/95 dark:bg-[#0B0D12]/95 px-3.5 pt-2.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
          >
            <label htmlFor="lysorng-assistant-input" className="sr-only">
              Ask Mini Lysorng AI about Suon Lysorng’s work, SAP B1, Power BI, or related finance topics
            </label>
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                id="lysorng-assistant-input"
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask anything about Lysorng, SAP B1, DAX..."
                autoComplete="off"
                className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/90 dark:bg-[#0E141B] px-3.5 py-2 text-[16px] md:text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#64748B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:focus-visible:ring-emerald-400"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping}
                aria-label="Send message to Mini Lysorng AI"
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl bg-[#0F2942] hover:bg-[#173B5E] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-[#042016] disabled:opacity-45 disabled:cursor-not-allowed transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:focus-visible:ring-emerald-400 focus-visible:ring-offset-1"
              >
                <SendHorizontal className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
              </button>
            </div>
          </form>
        </section>
      )}
    </>
  );
}
