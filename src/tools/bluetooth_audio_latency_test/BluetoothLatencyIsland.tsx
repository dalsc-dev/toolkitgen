import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  computeTapStats,
  computeVisualFlashTimeMs,
  evaluateLatency,
  normalizeTapOffsetMs,
} from './logic';

type SyncMode = 'slider' | 'tap';

interface Props {
  initialOffsetMs?: number;
  initialPreset?: string;
}

const BEAT_PERIOD_MS = 1000;
const PRESET_OFFSETS: Record<string, number> = {
  'airpods-aac-latency': 140,
  'gaming-earbuds-low-latency': 45,
  'sbc-vs-aptx-ll-delay': 190,
  'le-audio-lc3-sync': 35,
  'soundbar-tv-lipsync': 110,
};

function resolveInitialOffset(props: Props): { offset: number; preset: string } {
  let preset = props.initialPreset || '';
  if (typeof window !== 'undefined') {
    const qp = new URLSearchParams(window.location.search).get('preset');
    const winP = (window as any).__TG_INITIAL_PRESET__?.preset;
    if (qp && qp in PRESET_OFFSETS) preset = qp;
    else if (winP && winP in PRESET_OFFSETS) preset = winP;
  }
  if (preset && preset in PRESET_OFFSETS) {
    return { offset: PRESET_OFFSETS[preset], preset };
  }
  return { offset: props.initialOffsetMs ?? 140, preset: 'airpods-aac-latency' };
}

export default function BluetoothLatencyIsland(props: Props) {
  const init = resolveInitialOffset(props);
  const [mode, setMode] = useState<SyncMode>('slider');
  const [offsetMs, setOffsetMs] = useState<number>(init.offset);
  const [running, setRunning] = useState<boolean>(false);
  const [flashActive, setFlashActive] = useState<boolean>(false);
  const [pendulumPos, setPendulumPos] = useState<number>(0); // -1 to 1
  const [tapSamples, setTapSamples] = useState<number[]>([]);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [audioErr, setAudioErr] = useState<string>('');

  const audioCtxRef = useRef<AudioContext | null>(null);
  const originAudioTimeRef = useRef<number>(0);
  const originPerfTimeRef = useRef<number>(0);
  const lastScheduledBeatRef = useRef<number>(-1);
  const rafRef = useRef<number | null>(null);
  const offsetRef = useRef<number>(offsetMs);
  offsetRef.current = offsetMs;

  const tapStats = useMemo(() => computeTapStats(tapSamples), [tapSamples]);
  const activeMeasuredMs = mode === 'tap' && tapStats.count > 0 ? tapStats.meanMs : offsetMs;
  const verdict = useMemo(() => evaluateLatency(activeMeasuredMs), [activeMeasuredMs]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    (window as any).ToolkitAPI = {
      toolId: 'bluetooth_audio_latency_test',
      evaluateLatency,
      computeTapStats,
      computeVisualFlashTimeMs,
    };
  }, []);

  const stopAudio = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setRunning(false);
    setFlashActive(false);
  };

  useEffect(() => {
    return () => stopAudio();
  }, []);

  const scheduleClick = (ctx: AudioContext, atTimeSec: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1000, atTimeSec);
    gain.gain.setValueAtTime(0.0001, atTimeSec);
    gain.gain.exponentialRampToValueAtTime(0.35, atTimeSec + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, atTimeSec + 0.028);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(atTimeSec);
    osc.stop(atTimeSec + 0.035);
  };

  const startAudio = async () => {
    setAudioErr('');
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) {
      setAudioErr('WebAudio API is not supported in this browser.');
      return;
    }
    try {
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') await ctx.resume();
      audioCtxRef.current = ctx;
      const startDelaySec = 0.2;
      originAudioTimeRef.current = ctx.currentTime + startDelaySec;
      originPerfTimeRef.current = performance.now() + startDelaySec * 1000;
      lastScheduledBeatRef.current = -1;
      setRunning(true);

      const loop = () => {
        const c = audioCtxRef.current;
        if (!c) return;
        const nowAudio = c.currentTime;
        const elapsedSec = nowAudio - originAudioTimeRef.current;
        const lookAheadBeat = Math.floor(elapsedSec + 0.25);

        while (lastScheduledBeatRef.current < lookAheadBeat) {
          lastScheduledBeatRef.current += 1;
          if (lastScheduledBeatRef.current >= 0) {
            scheduleClick(c, originAudioTimeRef.current + lastScheduledBeatRef.current);
          }
        }

        // Visual flash is delayed by +offsetMs so audio fires offsetMs AHEAD of flash.
        // When Bluetooth audio lags by +offsetMs, flash and heard click align!
        const elapsedMs = performance.now() - originPerfTimeRef.current;
        const visualShiftedMs = elapsedMs - offsetRef.current;
        const cyclePosMs = ((visualShiftedMs % BEAT_PERIOD_MS) + BEAT_PERIOD_MS) % BEAT_PERIOD_MS;
        const isFlash = cyclePosMs < 55;
        setFlashActive(isFlash);

        // Smooth triangle pendulum crossing center (0) exactly at cyclePosMs = 0
        const phase = cyclePosMs / BEAT_PERIOD_MS;
        const pos = Math.sin(phase * Math.PI * 2);
        setPendulumPos(pos);

        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    } catch (err: any) {
      setAudioErr(err?.message || 'Unable to start WebAudio playback.');
    }
  };

  const recordTap = () => {
    if (!running) return;
    const nowMs = performance.now();
    const delta = normalizeTapOffsetMs(nowMs, originPerfTimeRef.current, BEAT_PERIOD_MS);
    setTapSamples((prev) => {
      const next = [...prev, delta].slice(-10);
      return next;
    });
  };

  const handleExportPng = () => {
    const c = document.createElement('canvas');
    c.width = 760;
    c.height = 310;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(24, 24, 712, 262);
    ctx.fillStyle = '#ee6c4d';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('TOOLKITGEN.COM - BLUETOOTH AUDIO LATENCY REPORT', 48, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText(`~${verdict.ms} ms Audio Delay`, 48, 120);
    ctx.fillStyle = '#86efac';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(verdict.label, 48, 160);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '14px monospace';
    ctx.fillText(
      mode === 'tap' && tapStats.count > 0
        ? `Mode: Tap-to-Beat (${tapStats.count}/10 taps) | Median: ${tapStats.medianMs} ms | Jitter: +/-${tapStats.jitterStdDevMs} ms`
        : `Mode: Manual A/V Sync Offset Slider (${offsetMs} ms)`,
      48,
      200
    );
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`Gaming: ${verdict.gamingFit}`, 48, 236);
    ctx.fillText('Manual sync & tap-to-beat carry a +/-15-25 ms human reaction margin.', 48, 264);

    const a = document.createElement('a');
    a.download = `bluetooth-latency-${verdict.ms}ms.png`;
    a.href = c.toDataURL('image/png');
    a.click();
  };

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('preset', init.preset);
    navigator.clipboard.writeText(url.toString()).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    });
  };

  return (
    <div class="space-y-6" data-testid="bt-latency-root">
      {/* Mode bar & export */}
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="Bluetooth latency test modes">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'slider'}
            onClick={() => setMode('slider')}
            class={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              mode === 'slider' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            1. Manual A/V Sync Slider
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'tap'}
            onClick={() => setMode('tap')}
            class={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              mode === 'tap' ? 'bg-[#C44322] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            2. Tap-to-Beat Estimator (10 Taps)
          </button>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportPng}
            class="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
          >
            Export Result Card (PNG)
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

      {/* Start / Stop Audio Control (tap-only) */}
      <div class="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          id="btn-bt-audio-toggle"
          onClick={() => (running ? stopAudio() : startAudio())}
          class={`px-5 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-colors ${
            running ? 'bg-slate-900 text-white' : 'bg-[#C44322] hover:bg-[#A83A20] text-white'
          }`}
        >
          {running ? 'Stop Sync Pulse' : 'Start Audio Sync Pulse (1 Hz)'}
        </button>

        <span class="text-xs font-mono text-slate-600">
          {running ? 'WebAudio 1000 Hz click running locally' : 'Tap Start to enable local WebAudio beep'}
        </span>
      </div>

      {audioErr && (
        <p role="alert" class="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3 m-0">
          {audioErr}
        </p>
      )}

      {/* Visual Flash & Pendulum Stage */}
      <div class="rounded-2xl bg-slate-950 border border-slate-800 p-6 space-y-5 text-center">
        <div
          class={`mx-auto w-28 h-28 rounded-full border-4 flex items-center justify-center font-mono text-xs font-black uppercase transition-colors duration-75 ${
            flashActive
              ? 'bg-emerald-400 border-emerald-200 text-slate-950 shadow-lg shadow-emerald-400/50'
              : 'bg-slate-900 border-slate-700 text-slate-400'
          }`}
        >
          {flashActive ? 'BEAT' : 'WAIT'}
        </div>

        {/* Pendulum bar */}
        <div class="relative h-3 max-w-md mx-auto rounded-full bg-slate-800 overflow-hidden">
          <div class="absolute left-1/2 top-0 bottom-0 w-0.5 bg-emerald-400/70 -ml-px" />
          <div
            style={{ left: `${50 + pendulumPos * 45}%` }}
            class="absolute top-0 bottom-0 w-4 -ml-2 rounded-full bg-[#EE6C4D]"
          />
        </div>

        <p class="text-xs text-slate-400 m-0">
          Positive offset (+ms) fires the audio click ahead of the visual flash so lagging Bluetooth earbuds align at your true latency.
        </p>
      </div>

      {mode === 'slider' && (
        <div class="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <label for="bt-offset-slider" class="text-xs font-bold uppercase tracking-wider text-slate-700">
              Audio Lead / Latency Offset
            </label>
            <span class="font-mono text-lg font-black text-slate-900" data-testid="bt-offset-readout">
              {offsetMs >= 0 ? `+${offsetMs}` : offsetMs} ms
            </span>
          </div>

          <input
            id="bt-offset-slider"
            type="range"
            min="-50"
            max="500"
            step="5"
            value={offsetMs}
            onInput={(e) => setOffsetMs(parseInt((e.target as HTMLInputElement).value, 10))}
            class="w-full"
          />

          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              {[-25, -5, 5, 25].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => setOffsetMs((v) => Math.max(-50, Math.min(500, v + delta)))}
                  class="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 font-mono text-xs font-bold text-slate-800"
                >
                  {delta > 0 ? `+${delta} ms` : `${delta} ms`}
                </button>
              ))}
            </div>
            <div class="flex flex-wrap gap-1.5">
              {[
                { label: 'LC3 (35ms)', ms: 35 },
                { label: 'AirPods (140ms)', ms: 140 },
                { label: 'SBC (190ms)', ms: 190 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setOffsetMs(p.ms)}
                  class="px-2.5 py-1 rounded-lg bg-slate-200/80 hover:bg-slate-300 text-[11px] font-bold text-slate-800"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {mode === 'tap' && (
        <div class="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              id="btn-bt-tap-beat"
              disabled={!running}
              onClick={recordTap}
              class="px-6 py-4 rounded-2xl bg-slate-900 hover:bg-[#C44322] disabled:opacity-40 text-white text-sm font-black uppercase tracking-wider transition-colors"
            >
              Tap When You Hear Each Beep ({tapSamples.length}/10)
            </button>
            <button
              type="button"
              onClick={() => setTapSamples([])}
              class="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700"
            >
              Reset Taps
            </button>
          </div>
          {tapStats.count > 0 && (
            <div class="grid grid-cols-3 gap-3 text-center font-mono text-xs">
              <div class="bg-white rounded-xl p-3 border border-slate-200">
                <div class="text-slate-500">Mean</div>
                <div class="text-lg font-black text-slate-900">{tapStats.meanMs} ms</div>
              </div>
              <div class="bg-white rounded-xl p-3 border border-slate-200">
                <div class="text-slate-500">Median</div>
                <div class="text-lg font-black text-slate-900">{tapStats.medianMs} ms</div>
              </div>
              <div class="bg-white rounded-xl p-3 border border-slate-200">
                <div class="text-slate-500">Jitter (SD)</div>
                <div class="text-lg font-black text-slate-900">±{tapStats.jitterStdDevMs} ms</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Verdict Card */}
      <div class="rounded-2xl bg-slate-900 text-white p-5 space-y-2" data-testid="bt-latency-verdict">
        <div class="text-[11px] uppercase tracking-wider font-bold text-emerald-300">
          {verdict.label}
        </div>
        <div class="text-3xl font-black text-white">~{verdict.ms} ms</div>
        <p class="text-xs text-slate-200 m-0">{verdict.summary}</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 text-xs text-slate-300">
          <div><strong>Gaming:</strong> {verdict.gamingFit}</div>
          <div><strong>Video:</strong> {verdict.videoFit}</div>
        </div>
      </div>

      <p class="text-[11px] text-slate-500 m-0 pt-2 border-t border-slate-100">
        Honest accuracy note: manual A/V sync alignment and tap-to-beat estimation carry an approximate ±15–25 ms human perceptual/reaction margin, plus OS audio buffer overhead.
      </p>
    </div>
  );
}
