import { useState, useEffect, useRef } from 'preact/hooks';
import {
  classifySocd,
  computeStrafeStats,
  computeRapidTriggerCycle,
  normalizeSide,
  type SocdKeyEvent,
} from './logic';

interface Props {
  initialPreset?: string;
}

type TestTab = 'socd' | 'strafe' | 'rapid';

const PRESET_TABS: Record<string, TestTab> = {
  'snap-tap-socd-test': 'socd',
  'cs2-socd-check-online': 'socd',
  'rapid-trigger-reset-test': 'rapid',
  'counter-strafe-overlap-ms': 'strafe',
  'wooting-hall-effect-test': 'socd',
};

export default function HallEffectSocdIsland({ initialPreset }: Props) {
  const [activeTab, setActiveTab] = useState<TestTab>(
    (initialPreset && PRESET_TABS[initialPreset]) || 'socd'
  );
  const [running, setRunning] = useState(false);
  const [leftHeld, setLeftHeld] = useState(false);
  const [rightHeld, setRightHeld] = useState(false);

  const [socdEvents, setSocdEvents] = useState<SocdKeyEvent[]>([]);
  const [strafeTransitions, setStrafeTransitions] = useState<number[]>([]);
  const [rapidEvents, setRapidEvents] = useState<Array<{ type: 'keydown' | 'keyup'; t: number }>>([]);
  const [copyMsg, setCopyMsg] = useState('');

  // Refs for low-latency event tracking without stale closures
  const runningRef = useRef(false);
  const heldRef = useRef<{ left: number | null; right: number | null }>({ left: null, right: null });
  const lastReleaseRef = useRef<{ side: 'left' | 'right'; t: number } | null>(null);
  const pendingOverlapRef = useRef<{ firstSide: 'left' | 'right'; oppDownAt: number } | null>(null);

  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const p = params.get('preset') || initialPreset;
    if (p && PRESET_TABS[p]) {
      setActiveTab(PRESET_TABS[p]);
    }
    (window as any).ToolkitAPI = {
      ...(window as any).ToolkitAPI,
      classifySocd,
      computeStrafeStats,
      computeRapidTriggerCycle,
    };
  }, [initialPreset]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (!runningRef.current) return;
      // Refinement #4: strictly ignore OS auto-repeat events
      if (e.repeat) return;

      const side = normalizeSide(e.code);
      if (!side) return;

      // Refinement #4: preventDefault on ArrowLeft/ArrowRight ONLY while test is actively running
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        e.preventDefault();
      }

      const now = performance.now();
      const opp: 'left' | 'right' = side === 'left' ? 'right' : 'left';

      // Record SOCD event stream
      setSocdEvents((prev) => [...prev.slice(-79), { type: 'keydown', side, t: now }]);
      setRapidEvents((prev) => [...prev.slice(-59), { type: 'keydown', t: now }]);

      // Strafe transition measurement:
      // Case A: opposite key is STILL held -> overlap starts; wait for opposite keyup to compute +overlap ms
      if (heldRef.current[opp] !== null) {
        pendingOverlapRef.current = { firstSide: opp, oppDownAt: now };
      } else if (lastReleaseRef.current && lastReleaseRef.current.side === opp) {
        // Case B: opposite key was already released -> dead gap (-ms)
        const gapMs = -(now - lastReleaseRef.current.t);
        if (Math.abs(gapMs) <= 600) {
          setStrafeTransitions((prev) => [...prev.slice(-19), Number(gapMs.toFixed(1))]);
        }
      }

      heldRef.current[side] = now;
      if (side === 'left') setLeftHeld(true);
      else setRightHeld(true);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (!runningRef.current) return;
      const side = normalizeSide(e.code);
      if (!side) return;

      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        e.preventDefault();
      }

      const now = performance.now();
      setSocdEvents((prev) => [...prev.slice(-79), { type: 'keyup', side, t: now }]);
      setRapidEvents((prev) => [...prev.slice(-59), { type: 'keyup', t: now }]);

      if (pendingOverlapRef.current && pendingOverlapRef.current.firstSide === side) {
        const overlapMs = now - pendingOverlapRef.current.oppDownAt;
        if (overlapMs >= 0 && overlapMs <= 600) {
          setStrafeTransitions((prev) => [...prev.slice(-19), Number(overlapMs.toFixed(1))]);
        }
        pendingOverlapRef.current = null;
      }

      heldRef.current[side] = null;
      lastReleaseRef.current = { side, t: now };
      if (side === 'left') setLeftHeld(false);
      else setRightHeld(false);
    };

    const onBlur = () => {
      heldRef.current = { left: null, right: null };
      setLeftHeld(false);
      setRightHeld(false);
    };

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp, { passive: false });
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  const socdResult = classifySocd(socdEvents);
  const strafeStats = computeStrafeStats(strafeTransitions.slice(-10));
  const rapidStats = computeRapidTriggerCycle(rapidEvents);

  const handleReset = () => {
    heldRef.current = { left: null, right: null };
    lastReleaseRef.current = null;
    pendingOverlapRef.current = null;
    setLeftHeld(false);
    setRightHeld(false);
    setSocdEvents([]);
    setStrafeTransitions([]);
    setRapidEvents([]);
  };

  const handleDemoSample = () => {
    setSocdEvents([
      { type: 'keydown', side: 'left', t: 100 },
      { type: 'keyup', side: 'left', t: 199 },
      { type: 'keydown', side: 'right', t: 200 },
      { type: 'keyup', side: 'right', t: 310 },
      { type: 'keydown', side: 'left', t: 311 },
      { type: 'keyup', side: 'left', t: 420 },
    ]);
    setStrafeTransitions([4.2, -3.5, 6.1, 1.8, -5.0, 2.4, -1.9, 7.2, 0.5, -2.8]);
    setRapidEvents([
      { type: 'keydown', t: 100 },
      { type: 'keyup', t: 124 },
      { type: 'keydown', t: 149 },
      { type: 'keyup', t: 175 },
      { type: 'keydown', t: 203 },
      { type: 'keyup', t: 229 },
      { type: 'keydown', t: 256 },
      { type: 'keyup', t: 282 },
    ]);
  };

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    const presetKey =
      activeTab === 'strafe'
        ? 'counter-strafe-overlap-ms'
        : activeTab === 'rapid'
          ? 'rapid-trigger-reset-test'
          : 'snap-tap-socd-test';
    const url = `${window.location.origin}/tool/hall_effect_socd_tester?preset=${presetKey}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopyMsg('Share link copied');
      setTimeout(() => setCopyMsg(''), 2200);
    });
  };

  const handleExportPng = () => {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 760, 400);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('Toolkit Gen - Hall-Effect SOCD & Rapid-Trigger Report', 32, 48);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('100% Local Browser KeyboardEvent Measurement | toolkitgen.com', 32, 74);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(`SOCD Mode: ${socdResult.label}`, 32, 130);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(
      `Cancel Latency: ${socdResult.cancelLatencyMs !== null ? `${socdResult.cancelLatencyMs} ms` : 'N/A'}`,
      32,
      164
    );
    ctx.fillText(
      `Counter-Strafe (Last ${strafeStats.count}): Mean ${strafeStats.meanMs} ms | Median ${strafeStats.medianMs} ms | Score ${strafeStats.consistencyScore}/100`,
      32,
      204
    );
    ctx.fillText(
      `Rapid-Trigger Cycle: Fastest ${rapidStats.fastestMs !== null ? `${rapidStats.fastestMs} ms` : '--'} | Avg ${rapidStats.averageMs !== null ? `${rapidStats.averageMs} ms` : '--'}`,
      32,
      244
    );

    ctx.fillStyle = '#64748b';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(
      'Note: KeyboardEvent timestamps reflect OS/browser polling granularity and cannot read raw mm switch depth.',
      32,
      364
    );

    const a = document.createElement('a');
    a.download = 'socd-rapid-trigger-report.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  return (
    <div data-testid="socd-tester-root" class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Header Bar */}
      <div class="bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-extrabold tracking-tight">Hall-Effect SOCD &amp; Rapid-Trigger Tester</h2>
          <p class="text-xs text-slate-300 mt-0.5">
            Live Snap Tap / SOCD classification, A &lt;-&gt; D counter-strafe overlap timer, and reset speed
          </p>
        </div>
        <span
          class={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
            running ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-slate-700 text-slate-200'
          }`}
        >
          {running ? 'CAPTURING KEYS' : 'PAUSED'}
        </span>
      </div>

      {/* Mode Tabs */}
      <div class="px-5 pt-4 flex flex-wrap gap-2 border-b border-slate-100 pb-3">
        {(
          [
            ['socd', '1. SOCD / Snap Tap Detector'],
            ['strafe', '2. Counter-Strafe Overlap (10x)'],
            ['rapid', '3. Rapid-Trigger Repeat Speed'],
          ] as Array<[TestTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            class={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === id
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div class="p-5 space-y-5">
        <div class="flex flex-wrap items-center gap-3">
          <button
            type="button"
            id="socd-toggle-btn"
            onClick={() => setRunning((r) => !r)}
            class={`px-5 py-2.5 rounded-xl text-sm font-bold transition ${
              running
                ? 'bg-rose-600 text-white hover:bg-rose-700'
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
          >
            {running ? 'Stop Capture' : 'Start Keyboard Test'}
          </button>
          <button
            type="button"
            id="socd-demo-btn"
            onClick={handleDemoSample}
            class="px-4 py-2.5 rounded-xl text-sm font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200"
          >
            Load Sample Run
          </button>
          <button
            type="button"
            onClick={handleReset}
            class="px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            Reset
          </button>
        </div>

        {/* Live Keycap Visualizer */}
        <div class="grid grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div
            class={`rounded-xl border-2 p-4 text-center transition ${
              leftHeld
                ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            <div class="text-2xl font-black">A / Left</div>
            <div class="text-xs font-semibold uppercase mt-1">{leftHeld ? 'HELD' : 'RELEASED'}</div>
          </div>
          <div
            class={`rounded-xl border-2 p-4 text-center transition ${
              rightHeld
                ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            <div class="text-2xl font-black">D / Right</div>
            <div class="text-xs font-semibold uppercase mt-1">{rightHeld ? 'HELD' : 'RELEASED'}</div>
          </div>
        </div>

        {/* Primary Telemetry Cards */}
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="rounded-xl border border-slate-200 p-4 bg-white">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">SOCD Behavior</div>
            <div id="socd-mode-readout" class="text-base font-extrabold text-slate-900 mt-1">
              {socdResult.label}
            </div>
            <div class="text-xs text-slate-600 mt-1">
              Cancel latency:{' '}
              <strong>
                {socdResult.cancelLatencyMs !== null ? `${socdResult.cancelLatencyMs} ms` : '--'}
              </strong>
            </div>
          </div>

          <div class="rounded-xl border border-slate-200 p-4 bg-white">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Strafe Mean / Median
            </div>
            <div id="strafe-mean-readout" class="text-base font-extrabold text-slate-900 mt-1">
              {strafeStats.count > 0 ? `${strafeStats.meanMs} ms / ${strafeStats.medianMs} ms` : '--'}
            </div>
            <div class="text-xs text-slate-600 mt-1">
              Consistency: <strong>{strafeStats.count > 0 ? `${strafeStats.consistencyScore}/100` : '--'}</strong> (
              {strafeStats.count}/10 strafes)
            </div>
          </div>

          <div class="rounded-xl border border-slate-200 p-4 bg-white">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Fastest Reset Cycle
            </div>
            <div id="rapid-cycle-readout" class="text-base font-extrabold text-slate-900 mt-1">
              {rapidStats.fastestMs !== null ? `${rapidStats.fastestMs} ms` : '--'}
            </div>
            <div class="text-xs text-slate-600 mt-1">
              Average: <strong>{rapidStats.averageMs !== null ? `${rapidStats.averageMs} ms` : '--'}</strong> (
              {rapidStats.cycles.length} cycles)
            </div>
          </div>
        </div>

        {/* Active Tab Details */}
        {activeTab === 'socd' && (
          <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 space-y-2">
            <div class="font-bold text-slate-900">SOCD Resolution Verdict</div>
            <p>{socdResult.summary}</p>
            <p class="text-xs text-slate-500">
              How to test: Click <strong>Start Keyboard Test</strong>, hold <strong>A</strong> (or Left Arrow), then
              press and hold <strong>D</strong> (or Right Arrow) without lifting A.
            </p>
          </div>
        )}

        {activeTab === 'strafe' && (
          <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div class="flex items-center justify-between">
              <div class="font-bold text-sm text-slate-900">Last 10 Counter-Strafe Transitions (+Overlap / -Gap)</div>
              <span class="text-xs text-slate-600">
                Overlaps: {strafeStats.overlapCount} | Gaps: {strafeStats.gapCount}
              </span>
            </div>
            <div class="flex flex-wrap gap-2">
              {strafeTransitions.slice(-10).length === 0 ? (
                <span class="text-xs text-slate-500">Alternate A &lt;-&gt; D 10 times to populate transition bars.</span>
              ) : (
                strafeTransitions.slice(-10).map((ms, idx) => (
                  <span
                    key={idx}
                    class={`px-2.5 py-1 rounded-md text-xs font-mono font-bold ${
                      Math.abs(ms) <= 10
                        ? 'bg-emerald-100 text-emerald-800'
                        : ms > 0
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-sky-100 text-sky-800'
                    }`}
                  >
                    {ms > 0 ? `+${ms}` : ms} ms
                  </span>
                ))
              )}
            </div>
            <p class="text-xs text-slate-600">{strafeStats.verdict}</p>
          </div>
        )}

        {activeTab === 'rapid' && (
          <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div class="font-bold text-sm text-slate-900">Rapid-Trigger Press-Release-Press Timeline</div>
            <div class="flex flex-wrap gap-2">
              {rapidStats.cycles.slice(-12).length === 0 ? (
                <span class="text-xs text-slate-500">
                  Rapidly tap A or D while capture is active to measure fastest reset cadence.
                </span>
              ) : (
                rapidStats.cycles.slice(-12).map((ms, idx) => (
                  <span key={idx} class="px-2.5 py-1 rounded-md text-xs font-mono font-bold bg-indigo-100 text-indigo-800">
                    {ms} ms
                  </span>
                ))
              )}
            </div>
            <p class="text-xs text-slate-600">{rapidStats.verdict}</p>
          </div>
        )}

        {/* Export & Share Actions */}
        <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportPng}
              class="px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800"
            >
              Export Result Card (PNG)
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              class="px-3.5 py-2 rounded-lg text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Copy Shareable Link
            </button>
            {copyMsg && <span class="text-xs font-semibold text-emerald-700 self-center">{copyMsg}</span>}
          </div>
        </div>

        {/* Honest Caveat */}
        <div class="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900">
          <strong>Measurement Boundary:</strong> Browser <code>KeyboardEvent</code> timestamps reflect OS and browser
          event-loop polling granularity (~1 - 8 ms depending on USB polling rate and frame cadence). Standard web APIs
          cannot read raw analog millimeter actuation depth from Hall-Effect magnetic sensors directly.
        </div>
      </div>
    </div>
  );
}
