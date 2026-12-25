import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  clampSafeDb,
  dbToLinear,
  DEFAULT_SAFE_DB,
  evaluateBalanceOffset,
  fillPinkNoiseBuffer,
  logSweepFrequency,
  MAX_SAFE_DB,
  RAMP_DURATION_SEC,
} from './logic';

type IemTab = 'lr' | 'balance' | 'phase' | 'bass' | 'sweep';

interface Props {
  initialTab?: IemTab;
  initialPreset?: string;
}

export default function IemDiagnosticIsland({ initialTab, initialPreset }: Props) {
  const [tab, setTab] = useState<IemTab>(initialTab || 'lr');
  const [gainDb, setGainDb] = useState<number>(DEFAULT_SAFE_DB);
  const [activeSound, setActiveSound] = useState<string>('');
  const [balancePan, setBalancePan] = useState<number>(0);
  const [phaseInverted, setPhaseInverted] = useState<boolean>(false);
  const [sweepHz, setSweepHz] = useState<number>(20);
  const [sweepProgress, setSweepProgress] = useState<number>(0);
  const [markedIssues, setMarkedIssues] = useState<Array<{ hz: number; note: string }>>([]);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [audioErr, setAudioErr] = useState<string>('');

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const activeStopRef = useRef<(() => void) | null>(null);
  const pannerRef = useRef<StereoPannerNode | null>(null);
  const sweepRafRef = useRef<number | null>(null);
  const sweepHzRef = useRef<number>(20);

  const balanceEval = useMemo(() => evaluateBalanceOffset(balancePan), [balancePan]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    (window as any).ToolkitAPI = {
      toolId: 'earphone_iem_diagnostic_suite',
      dbToLinear,
      clampSafeDb,
      logSweepFrequency,
      evaluateBalanceOffset,
    };
  }, []);

  const ensureAudioChain = async (): Promise<{
    ctx: AudioContext;
    master: GainNode;
  } | null> => {
    setAudioErr('');
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) {
      setAudioErr('WebAudio API is unavailable in this browser.');
      return null;
    }
    if (!ctxRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(dbToLinear(gainDb), ctx.currentTime);

      // Hard -6 dB safety limiter protecting sensitive IEM drivers & ears
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.setValueAtTime(MAX_SAFE_DB, ctx.currentTime);
      limiter.knee.setValueAtTime(0, ctx.currentTime);
      limiter.ratio.setValueAtTime(20, ctx.currentTime);
      limiter.attack.setValueAtTime(0.002, ctx.currentTime);
      limiter.release.setValueAtTime(0.05, ctx.currentTime);

      master.connect(limiter);
      limiter.connect(ctx.destination);
      ctxRef.current = ctx;
      masterGainRef.current = master;
    }
    if (ctxRef.current.state === 'suspended') {
      await ctxRef.current.resume();
    }
    return { ctx: ctxRef.current, master: masterGainRef.current! };
  };

  const stopAllAudio = () => {
    if (sweepRafRef.current !== null) {
      cancelAnimationFrame(sweepRafRef.current);
      sweepRafRef.current = null;
    }
    if (activeStopRef.current) {
      activeStopRef.current();
      activeStopRef.current = null;
    }
    pannerRef.current = null;
    setActiveSound('');
  };

  useEffect(() => {
    return () => {
      stopAllAudio();
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (ctx && master) {
      master.gain.setTargetAtTime(dbToLinear(gainDb), ctx.currentTime, 0.015);
    }
  }, [gainDb]);

  useEffect(() => {
    const ctx = ctxRef.current;
    if (ctx && pannerRef.current) {
      pannerRef.current.pan.setTargetAtTime(balancePan, ctx.currentTime, 0.015);
    }
  }, [balancePan]);

  const playChannelTone = async (pan: number, label: string, freq = 440, durationSec = 1.4) => {
    stopAllAudio();
    const chain = await ensureAudioChain();
    if (!chain) return;
    const { ctx, master } = chain;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(1.0, now + RAMP_DURATION_SEC);
    env.gain.setValueAtTime(1.0, now + Math.max(RAMP_DURATION_SEC, durationSec - RAMP_DURATION_SEC));
    env.gain.linearRampToValueAtTime(0.0001, now + durationSec);

    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(pan, now);

    osc.connect(env);
    env.connect(panner);
    panner.connect(master);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
    setActiveSound(label);

    const timer = window.setTimeout(() => setActiveSound(''), durationSec * 1000 + 30);
    activeStopRef.current = () => {
      window.clearTimeout(timer);
      try {
        const t = ctx.currentTime;
        env.gain.cancelScheduledValues(t);
        env.gain.setValueAtTime(env.gain.value, t);
        env.gain.linearRampToValueAtTime(0.0001, t + RAMP_DURATION_SEC);
        osc.stop(t + RAMP_DURATION_SEC + 0.01);
      } catch {}
    };
  };

  const playBalanceSignal = async (kind: 'pink' | 'sine') => {
    stopAllAudio();
    const chain = await ensureAudioChain();
    if (!chain) return;
    const { ctx, master } = chain;
    const now = ctx.currentTime;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(1.0, now + RAMP_DURATION_SEC);

    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(balancePan, now);
    pannerRef.current = panner;

    let srcNode: AudioScheduledSourceNode;
    if (kind === 'pink') {
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      fillPinkNoiseBuffer(buf.getChannelData(0));
      const bs = ctx.createBufferSource();
      bs.buffer = buf;
      bs.loop = true;
      srcNode = bs;
    } else {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(500, now);
      srcNode = osc;
    }

    srcNode.connect(env);
    env.connect(panner);
    panner.connect(master);
    srcNode.start(now);
    setActiveSound(kind === 'pink' ? 'Balance Pink Noise' : 'Balance 500 Hz Tone');

    activeStopRef.current = () => {
      try {
        const t = ctx.currentTime;
        env.gain.cancelScheduledValues(t);
        env.gain.setValueAtTime(env.gain.value, t);
        env.gain.linearRampToValueAtTime(0.0001, t + RAMP_DURATION_SEC);
        srcNode.stop(t + RAMP_DURATION_SEC + 0.01);
      } catch {}
    };
  };

  const playPhaseCheck = async (inverted: boolean) => {
    stopAllAudio();
    setPhaseInverted(inverted);
    const chain = await ensureAudioChain();
    if (!chain) return;
    const { ctx, master } = chain;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(1.0, now + RAMP_DURATION_SEC);

    const leftGain = ctx.createGain();
    leftGain.gain.setValueAtTime(1, now);
    const rightGain = ctx.createGain();
    rightGain.gain.setValueAtTime(inverted ? -1 : 1, now);

    const merger = ctx.createChannelMerger(2);
    osc.connect(env);
    env.connect(leftGain);
    env.connect(rightGain);
    leftGain.connect(merger, 0, 0);
    rightGain.connect(merger, 0, 1);
    merger.connect(master);

    osc.start(now);
    setActiveSound(inverted ? 'Out-of-Phase (Inverted Right)' : 'In-Phase (Center Locked)');

    activeStopRef.current = () => {
      try {
        const t = ctx.currentTime;
        env.gain.cancelScheduledValues(t);
        env.gain.setValueAtTime(env.gain.value, t);
        env.gain.linearRampToValueAtTime(0.0001, t + RAMP_DURATION_SEC);
        osc.stop(t + RAMP_DURATION_SEC + 0.01);
      } catch {}
    };
  };

  const startLogSweep = async () => {
    stopAllAudio();
    const chain = await ensureAudioChain();
    if (!chain) return;
    const { ctx, master } = chain;
    const durationSec = 14;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(20, now);
    osc.frequency.exponentialRampToValueAtTime(20000, now + durationSec);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(1.0, now + RAMP_DURATION_SEC);
    env.gain.setValueAtTime(1.0, now + durationSec - RAMP_DURATION_SEC);
    env.gain.linearRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(env);
    env.connect(master);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
    setActiveSound('20 Hz - 20 kHz Log Sweep');

    const startPerf = performance.now();
    const tick = () => {
      const p = Math.min(1, (performance.now() - startPerf) / (durationSec * 1000));
      const hz = logSweepFrequency(p, 20, 20000);
      sweepHzRef.current = hz;
      setSweepProgress(p);
      setSweepHz(hz);
      if (p < 1) {
        sweepRafRef.current = requestAnimationFrame(tick);
      } else {
        setActiveSound('');
      }
    };
    sweepRafRef.current = requestAnimationFrame(tick);

    activeStopRef.current = () => {
      try {
        const t = ctx.currentTime;
        env.gain.cancelScheduledValues(t);
        env.gain.setValueAtTime(env.gain.value, t);
        env.gain.linearRampToValueAtTime(0.0001, t + RAMP_DURATION_SEC);
        osc.stop(t + RAMP_DURATION_SEC + 0.01);
      } catch {}
    };
  };

  const handleMarkIssue = () => {
    setMarkedIssues((prev) => [
      ...prev,
      { hz: sweepHzRef.current, note: 'Buzz / rattle / dip marked' },
    ]);
  };

  const handleExportPng = () => {
    const c = document.createElement('canvas');
    c.width = 760;
    c.height = 300;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(24, 24, 712, 252);
    ctx.fillStyle = '#ee6c4d';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText('TOOLKITGEN.COM - EARPHONE & IEM DIAGNOSTIC REPORT', 48, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(`Channel Balance: ${balanceEval.status.toUpperCase()} (~${balanceEval.estimatedDbDelta} dB)`, 48, 112);
    ctx.fillStyle = '#86efac';
    ctx.font = '16px monospace';
    ctx.fillText(`Output Gain: ${gainDb} dB (Hard -6 dB Limiter Active)`, 48, 152);
    ctx.fillStyle = '#fde68a';
    ctx.fillText(
      markedIssues.length
        ? `Sweep Issues Marked: ${markedIssues.map((m) => `${m.hz} Hz`).join(', ').slice(0, 58)}`
        : 'Sweep Issues Marked: None',
      48,
      192
    );
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(balanceEval.label.slice(0, 88), 48, 236);

    const a = document.createElement('a');
    a.download = 'iem-diagnostic-report.png';
    a.href = c.toDataURL('image/png');
    a.click();
  };

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (initialPreset) url.searchParams.set('preset', initialPreset);
    navigator.clipboard.writeText(url.toString()).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    });
  };

  return (
    <div class="space-y-6" data-testid="iem-suite-root">
      {/* Safety Limiter & Stop All Audio Banner */}
      <div class="rounded-2xl bg-slate-900 text-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div class="space-y-0.5">
          <div class="text-xs font-black uppercase tracking-wider text-emerald-300">
            IEM Safety Limiter Active (Hard -6 dB Cap + 18 ms Click-Free Ramp)
          </div>
          <div class="text-xs text-slate-300">
            {activeSound ? `Playing: ${activeSound}` : 'Audio starts only on tap. Default safe level: -18 dB.'}
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="btn-iem-stop-all"
            onClick={stopAllAudio}
            class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black uppercase tracking-wider"
          >
            Stop All Audio
          </button>
          <button
            type="button"
            onClick={handleExportPng}
            class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700"
          >
            Export PNG
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700"
          >
            {copiedLink ? 'Copied' : 'Share Link'}
          </button>
        </div>
      </div>

      {/* Master Safe Gain Slider */}
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 text-xs">
        <label for="iem-gain-slider" class="font-bold text-slate-700">
          Output Level: <span class="font-mono text-slate-900">{gainDb} dB</span> (max -6 dB)
        </label>
        <input
          id="iem-gain-slider"
          type="range"
          min="-42"
          max="-6"
          step="1"
          value={gainDb}
          onInput={(e) => setGainDb(clampSafeDb(parseInt((e.target as HTMLInputElement).value, 10)))}
          class="w-48"
        />
      </div>

      {audioErr && (
        <p role="alert" class="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3 m-0">
          {audioErr}
        </p>
      )}

      {/* 5-Test Mode Tabs */}
      <div class="flex flex-wrap gap-1.5 border-b border-slate-200 pb-3" role="tablist" aria-label="IEM diagnostic tests">
        {[
          { id: 'lr', label: '1. L / C / R ID' },
          { id: 'balance', label: '2. L/R Balance' },
          { id: 'phase', label: '3. Phase / Polarity' },
          { id: 'bass', label: '4. Bass Rattle' },
          { id: 'sweep', label: '5. 20Hz-20kHz Sweep' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id as IemTab)}
            class={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              tab === t.id ? 'bg-[#C44322] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'lr' && (
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => playChannelTone(-1, 'Left Channel (440 Hz)', 440, 1.4)}
            class="p-5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-sm"
          >
            Play LEFT Only
          </button>
          <button
            type="button"
            onClick={() => playChannelTone(0, 'Center Both (440 Hz)', 440, 1.4)}
            class="p-5 rounded-2xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 font-black text-sm"
          >
            Play CENTER (Both)
          </button>
          <button
            type="button"
            onClick={() => playChannelTone(1, 'Right Channel (440 Hz)', 440, 1.4)}
            class="p-5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-sm"
          >
            Play RIGHT Only
          </button>
        </div>
      )}

      {tab === 'balance' && (
        <div class="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4">
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => playBalanceSignal('pink')}
              class="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
            >
              Play Center Pink Noise
            </button>
            <button
              type="button"
              onClick={() => playBalanceSignal('sine')}
              class="px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-300 text-slate-900 text-xs font-bold"
            >
              Play 500 Hz Reference Tone
            </button>
          </div>
          <div class="space-y-2">
            <div class="flex justify-between text-xs font-mono font-bold text-slate-700">
              <span>Left (-1.0)</span>
              <span data-testid="iem-balance-readout">Pan: {balancePan.toFixed(2)}</span>
              <span>Right (+1.0)</span>
            </div>
            <input
              id="iem-balance-slider"
              type="range"
              min="-1"
              max="1"
              step="0.02"
              value={balancePan}
              onInput={(e) => setBalancePan(parseFloat((e.target as HTMLInputElement).value))}
              class="w-full"
            />
          </div>
          <p class="text-xs font-semibold text-slate-700 m-0">{balanceEval.label}</p>
        </div>
      )}

      {tab === 'phase' && (
        <div class="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4">
          <div class="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => playPhaseCheck(false)}
              class={`px-4 py-3 rounded-xl text-xs font-bold ${
                !phaseInverted ? 'bg-emerald-700 text-white' : 'bg-white border border-slate-300 text-slate-800'
              }`}
            >
              Play In-Phase (Solid Center)
            </button>
            <button
              type="button"
              onClick={() => playPhaseCheck(true)}
              class={`px-4 py-3 rounded-xl text-xs font-bold ${
                phaseInverted ? 'bg-amber-700 text-white' : 'bg-white border border-slate-300 text-slate-800'
              }`}
            >
              Play Inverted Polarity (Diffuse / Hollow)
            </button>
          </div>
          <p class="text-xs text-slate-600 m-0">
            On properly wired IEMs, <strong>In-Phase</strong> locks tightly between your ears with strong bass, while <strong>Inverted Polarity</strong> sounds hollow and pulled outward. If those feel reversed, one 2-pin cable connector is flipped 180 degrees.
          </p>
        </div>
      )}

      {tab === 'bass' && (
        <div class="space-y-3">
          <p class="text-xs text-slate-600 m-0">
            Listen for buzzing, rattling, or metallic driver flex during each short ramped sub-bass pulse:
          </p>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[80, 60, 40, 30].map((hz) => (
              <button
                key={hz}
                type="button"
                onClick={() => playChannelTone(0, `Sub-Bass ${hz} Hz Pulse`, hz, 1.2)}
                class="p-4 rounded-2xl bg-slate-900 hover:bg-[#C44322] text-white font-mono font-black text-base transition-colors"
              >
                {hz} Hz
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'sweep' && (
        <div class="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <button
                type="button"
                onClick={startLogSweep}
                class="px-4 py-2.5 rounded-xl bg-[#C44322] hover:bg-[#A83A20] text-white text-xs font-bold"
              >
                Start 14s Sweep (20 Hz - 20 kHz)
              </button>
              <button
                type="button"
                id="btn-iem-mark-issue"
                onClick={handleMarkIssue}
                class="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Mark Issue ({sweepHz} Hz)
              </button>
            </div>
            <span class="font-mono text-lg font-black text-slate-900">{sweepHz} Hz</span>
          </div>

          <div class="h-2.5 rounded-full bg-slate-200 overflow-hidden">
            <div class="h-full bg-emerald-600 transition-all duration-75" style={{ width: `${sweepProgress * 100}%` }} />
          </div>

          {markedIssues.length > 0 && (
            <div class="space-y-1 text-xs font-mono text-rose-800" data-testid="iem-marked-list">
              {markedIssues.map((m, idx) => (
                <div key={idx}>#{idx + 1}: {m.hz} Hz - {m.note}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
