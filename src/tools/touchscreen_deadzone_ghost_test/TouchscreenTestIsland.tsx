import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  computeGridCoverage,
  getCellIndex,
  summarizeGhostSession,
  type GhostTouchEvent,
} from './logic';

type TouchMode = 'grid' | 'ghost';

interface Props {
  initialMode?: TouchMode;
  initialPreset?: string;
}

const GRID_COLS = 10;
const GRID_ROWS = 16;

function resolveInitialMode(props: Props): TouchMode {
  if (typeof window !== 'undefined') {
    const qp = new URLSearchParams(window.location.search).get('preset') || props.initialPreset || '';
    if (qp.includes('ghost')) return 'ghost';
  }
  return props.initialMode || 'grid';
}

export default function TouchscreenTestIsland(props: Props) {
  const [mode, setMode] = useState<TouchMode>(() => resolveInitialMode(props));
  const [fullscreenGrid, setFullscreenGrid] = useState(false);
  const [touchedCells, setTouchedCells] = useState<Set<number>>(() => new Set());
  const [activePointers, setActivePointers] = useState<number>(0);
  const [peakFingers, setPeakFingers] = useState<number>(0);
  const pointerSetRef = useRef<Set<number>>(new Set());
  const gridContainerRef = useRef<HTMLDivElement | null>(null);

  // 30-second Idle Ghost-Touch Logger state
  const [ghostPhase, setGhostPhase] = useState<'idle' | 'settle' | 'logging' | 'done'>('idle');
  const [secondsLeft, setSecondsLeft] = useState<number>(30);
  const [ghostEvents, setGhostEvents] = useState<GhostTouchEvent[]>([]);
  const ghostStartRef = useRef<number>(0);
  const [copiedLink, setCopiedLink] = useState(false);

  const coverage = useMemo(
    () => computeGridCoverage(touchedCells, GRID_COLS, GRID_ROWS),
    [touchedCells]
  );

  const ghostSummary = useMemo(
    () => summarizeGhostSession(ghostEvents, 30),
    [ghostEvents]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    (window as any).ToolkitAPI = {
      toolId: 'touchscreen_deadzone_ghost_test',
      computeGridCoverage: (indices: number[]) =>
        computeGridCoverage(new Set(indices), GRID_COLS, GRID_ROWS),
      summarizeGhostSession,
    };
  }, []);

  // Lock background scroll & support Escape exit when fullscreen grid is open
  useEffect(() => {
    if (!fullscreenGrid) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreenGrid(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [fullscreenGrid]);

  // Countdown timer for 30s idle ghost-touch logger
  useEffect(() => {
    if (ghostPhase !== 'settle' && ghostPhase !== 'logging') return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (ghostPhase === 'settle') {
            ghostStartRef.current = performance.now();
            setGhostPhase('logging');
            return 30;
          }
          setGhostPhase('done');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [ghostPhase]);

  const markAtClientPoint = (clientX: number, clientY: number) => {
    const el = gridContainerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const idx = getCellIndex(
      clientX - rect.left,
      clientY - rect.top,
      rect.width,
      rect.height,
      GRID_COLS,
      GRID_ROWS
    );
    if (idx >= 0) {
      setTouchedCells((prev) => {
        if (prev.has(idx)) return prev;
        const next = new Set(prev);
        next.add(idx);
        return next;
      });
    }
  };

  const handleGridPointerDown = (e: PointerEvent) => {
    e.preventDefault();
    pointerSetRef.current.add(e.pointerId);
    const count = pointerSetRef.current.size;
    setActivePointers(count);
    setPeakFingers((p) => Math.max(p, count));
    markAtClientPoint(e.clientX, e.clientY);
  };

  const handleGridPointerMove = (e: PointerEvent) => {
    if (e.buttons === 0 && !pointerSetRef.current.has(e.pointerId)) return;
    e.preventDefault();
    markAtClientPoint(e.clientX, e.clientY);
  };

  const handleGridPointerUp = (e: PointerEvent) => {
    pointerSetRef.current.delete(e.pointerId);
    setActivePointers(pointerSetRef.current.size);
  };

  const handleGhostPointerDown = (e: PointerEvent) => {
    if (ghostPhase !== 'logging') return;
    e.preventDefault();
    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    const normX = Math.min(1, Math.max(0, x / Math.max(1, rect.width)));
    const normY = Math.min(1, Math.max(0, y / Math.max(1, rect.height)));
    const timestampMs = Math.round(performance.now() - ghostStartRef.current);
    setGhostEvents((prev) => [
      ...prev,
      { x, y, normX, normY, timestampMs, pointerType: e.pointerType || 'touch' },
    ]);
  };

  const startGhostLogger = () => {
    setGhostEvents([]);
    setSecondsLeft(3);
    setGhostPhase('settle');
  };

  const handleExportPng = () => {
    const c = document.createElement('canvas');
    c.width = 760;
    c.height = 320;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(24, 24, 712, 272);
    ctx.fillStyle = '#ee6c4d';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('TOOLKITGEN.COM - TOUCHSCREEN DEAD-ZONE & GHOST-TOUCH REPORT', 48, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText(
      `Grid Coverage: ${coverage.percent}% (${coverage.touchedCount}/${coverage.totalCells})`,
      48,
      112
    );
    ctx.fillStyle = '#86efac';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(
      `Peak Multi-Touch: ${peakFingers} fingers | Edge Coverage: ${coverage.edgeTouchedPercent}%`,
      48,
      154
    );
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(
      `30s Idle Ghost Touches: ${ghostSummary.totalEvents} (Hotspot: ${ghostSummary.hotspotZone})`,
      48,
      196
    );
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(ghostSummary.verdict.slice(0, 90), 48, 240);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Heuristic browser check - test unplugged and without damaged screen protectors.', 48, 272);

    const a = document.createElement('a');
    a.download = 'touchscreen-diagnostic-report.png';
    a.href = c.toDataURL('image/png');
    a.click();
  };

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('preset', mode === 'ghost' ? 'ghost-touch-logger' : 'android-dead-zone-grid');
    navigator.clipboard.writeText(url.toString()).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    });
  };

  return (
    <div class="space-y-6" data-testid="touchscreen-test-root">
      {/* Mode switcher & export bar */}
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="Touchscreen test modes">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'grid'}
            onClick={() => setMode('grid')}
            class={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              mode === 'grid' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            1. Dead-Zone Grid &amp; Multi-Touch
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'ghost'}
            onClick={() => setMode('ghost')}
            class={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              mode === 'ghost' ? 'bg-[#C44322] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            2. 30-Second Idle Ghost-Touch Logger
          </button>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportPng}
            class="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
          >
            Export Report (PNG)
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-bold"
          >
            {copiedLink ? 'Link Copied' : 'Copy Shareable Link'}
          </button>
        </div>
      </div>

      {/* Live summary metrics (outside fullscreen) */}
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3" data-testid="touchscreen-summary">
        <div class="rounded-2xl bg-slate-50 border border-slate-200 p-4">
          <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Grid Coverage</div>
          <div class="text-2xl font-black text-slate-900 mt-1">{coverage.percent}%</div>
          <div class="text-[11px] text-slate-500">{coverage.touchedCount}/{coverage.totalCells} cells</div>
        </div>
        <div class="rounded-2xl bg-slate-50 border border-slate-200 p-4">
          <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Edge Coverage</div>
          <div class="text-2xl font-black text-slate-900 mt-1">{coverage.edgeTouchedPercent}%</div>
          <div class="text-[11px] text-slate-500">Bezel &amp; corners</div>
        </div>
        <div class="rounded-2xl bg-slate-50 border border-slate-200 p-4">
          <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Peak Multi-Touch</div>
          <div class="text-2xl font-black text-slate-900 mt-1">{peakFingers}</div>
          <div class="text-[11px] text-slate-500">Active now: {activePointers}</div>
        </div>
        <div class="rounded-2xl bg-slate-50 border border-slate-200 p-4">
          <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Ghost Touches (30s)</div>
          <div class="text-2xl font-black text-slate-900 mt-1">{ghostSummary.totalEvents}</div>
          <div class="text-[11px] text-slate-500">Hotspot: {ghostSummary.hotspotZone}</div>
        </div>
      </div>

      {mode === 'grid' && (
        <div class="space-y-4">
          <div class="flex flex-wrap items-center gap-3">
            <button
              type="button"
              id="btn-launch-touch-grid"
              onClick={() => setFullscreenGrid(true)}
              class="px-5 py-3 rounded-xl bg-[#C44322] hover:bg-[#A83A20] text-white text-xs font-black uppercase tracking-wider transition-colors"
            >
              Launch Fullscreen Dead-Zone Grid
            </button>
            <button
              type="button"
              onClick={() => {
                setTouchedCells(new Set());
                setPeakFingers(0);
              }}
              class="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold"
            >
              Reset Grid
            </button>
          </div>
          <p class="text-xs text-slate-600 m-0">
            Tap Launch Fullscreen Dead-Zone Grid, then swipe slowly across every edge, corner, and center row. Place multiple fingers simultaneously to test multi-touch hardware limits. Pull-to-refresh and page scrolling are blocked inside the fullscreen canvas.
          </p>
        </div>
      )}

      {mode === 'ghost' && (
        <div class="space-y-4">
          <div class="flex flex-wrap items-center gap-3">
            {ghostPhase === 'idle' || ghostPhase === 'done' ? (
              <button
                type="button"
                id="btn-start-ghost-logger"
                onClick={startGhostLogger}
                class="px-5 py-3 rounded-xl bg-[#C44322] hover:bg-[#A83A20] text-white text-xs font-black uppercase tracking-wider"
              >
                Start 30-Second Idle Ghost-Touch Test
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setGhostPhase('done')}
                class="px-5 py-3 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Stop &amp; View Summary
              </button>
            )}
          </div>

          <div
            onPointerDown={handleGhostPointerDown}
            style={{ touchAction: 'none', overscrollBehavior: 'none' }}
            class="relative h-64 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center select-none overflow-hidden"
            data-testid="ghost-touch-surface"
          >
            {ghostPhase === 'idle' && (
              <p class="text-sm text-slate-300 m-0">
                Set your phone flat on a desk, tap Start, and do not touch the screen for 30 seconds.
              </p>
            )}
            {ghostPhase === 'settle' && (
              <div class="space-y-1">
                <p class="text-xs uppercase tracking-widest text-amber-300 font-bold m-0">Lift your fingers now</p>
                <p class="text-4xl font-black text-white m-0">{secondsLeft}s</p>
              </div>
            )}
            {ghostPhase === 'logging' && (
              <div class="space-y-1">
                <p class="text-xs uppercase tracking-widest text-emerald-300 font-bold m-0">Monitoring untouched screen...</p>
                <p class="text-4xl font-black text-white m-0">{secondsLeft}s</p>
                <p class="text-xs text-slate-300 m-0">Phantom events logged: {ghostEvents.length}</p>
              </div>
            )}
            {ghostPhase === 'done' && (
              <div class="space-y-2 max-w-lg">
                <p class="text-xs uppercase tracking-widest text-emerald-300 font-bold m-0">30-Second Idle Check Complete</p>
                <p class="text-sm font-semibold text-white m-0">{ghostSummary.verdict}</p>
              </div>
            )}

            {ghostEvents.map((ev, idx) => (
              <span
                key={idx}
                style={{ left: `${ev.x}px`, top: `${ev.y}px` }}
                class="pointer-events-none absolute w-3 h-3 -ml-1.5 -mt-1.5 rounded-full bg-rose-500 ring-2 ring-white"
              />
            ))}
          </div>

          {ghostEvents.length > 0 && (
            <div class="overflow-x-auto rounded-2xl border border-slate-200 max-h-56 overflow-y-auto">
              <table class="min-w-full text-left text-xs">
                <thead class="bg-slate-900 text-white uppercase text-[10px] tracking-wider">
                  <tr>
                    <th class="px-4 py-2">#</th>
                    <th class="px-4 py-2">Time (ms)</th>
                    <th class="px-4 py-2">Coordinates (x, y)</th>
                    <th class="px-4 py-2">Input Type</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 bg-white">
                  {ghostEvents.slice(0, 50).map((ev, i) => (
                    <tr key={i}>
                      <td class="px-4 py-1.5 font-mono">{i + 1}</td>
                      <td class="px-4 py-1.5 font-mono">{ev.timestampMs} ms</td>
                      <td class="px-4 py-1.5 font-mono">({ev.x}, {ev.y})</td>
                      <td class="px-4 py-1.5">{ev.pointerType}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Fullscreen Dead-Zone Grid Overlay (0 ads, touch-action: none, overscroll-behavior: none) */}
      {fullscreenGrid && (
        <div
          class="fixed inset-0 z-[9995] bg-slate-950 flex flex-col select-none"
          style={{ touchAction: 'none', overscrollBehavior: 'none' }}
          data-testid="fullscreen-touch-grid"
        >
          <div class="flex items-center justify-between gap-2 px-4 py-2.5 bg-slate-900 border-b border-slate-800 text-white text-xs shrink-0">
            <div class="font-mono font-bold">
              Covered: {coverage.percent}% ({coverage.touchedCount}/{coverage.totalCells}) | Fingers: {activePointers} (Peak {peakFingers})
            </div>
            <button
              type="button"
              id="btn-exit-touch-grid"
              onClick={() => setFullscreenGrid(false)}
              class="px-4 py-2 rounded-xl bg-[#C44322] hover:bg-[#A83A20] text-white font-black text-xs uppercase tracking-wider"
            >
              Exit &amp; View Summary
            </button>
          </div>
          <div
            ref={gridContainerRef}
            onPointerDown={handleGridPointerDown}
            onPointerMove={handleGridPointerMove}
            onPointerUp={handleGridPointerUp}
            onPointerCancel={handleGridPointerUp}
            style={{
              touchAction: 'none',
              overscrollBehavior: 'none',
              gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${GRID_ROWS}, minmax(0, 1fr))`,
            }}
            class="flex-1 grid gap-px bg-slate-800 p-px"
          >
            {Array.from({ length: GRID_COLS * GRID_ROWS }, (_, idx) => {
              const hit = touchedCells.has(idx);
              return (
                <div
                  key={idx}
                  class={`transition-colors duration-75 ${hit ? 'bg-emerald-500' : 'bg-slate-950'}`}
                />
              );
            })}
          </div>
        </div>
      )}

      <p class="text-[11px] text-slate-500 m-0 pt-2 border-t border-slate-100">
        Heuristic browser diagnostic: OS edge-swipe back gestures can intercept the outermost 1–2 mm bezel pixels. Test unplugged and clean the glass to rule out charger EMI before concluding hardware failure.
      </p>
    </div>
  );
}
