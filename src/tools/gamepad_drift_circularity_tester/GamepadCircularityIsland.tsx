import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  computeCircularityError,
  computePollingStats,
  evaluateDrift,
  evaluateSnapback,
  type StickSample,
} from './logic';

interface Props {
  initialPreset?: string;
}

export default function GamepadCircularityIsland({ initialPreset }: Props) {
  const [connectedName, setConnectedName] = useState<string>('');
  const [lx, setLx] = useState(0);
  const [ly, setLy] = useState(0);
  const [rx, setRx] = useState(0);
  const [ry, setRy] = useState(0);
  const [l2, setL2] = useState(0);
  const [r2, setR2] = useState(0);
  const [leftSamples, setLeftSamples] = useState<StickSample[]>([]);
  const [rightSamples, setRightSamples] = useState<StickSample[]>([]);
  const [peakSnapback, setPeakSnapback] = useState(0);
  const [gpTimestamps, setGpTimestamps] = useState<number[]>([]);
  const [hidTimestamps, setHidTimestamps] = useState<number[]>([]);
  const [hidDeviceName, setHidDeviceName] = useState<string>('');
  const [hidSupported, setHidSupported] = useState<boolean>(true);
  const [rumbleStatus, setRumbleStatus] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const leftCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rightCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hidDeviceRef = useRef<any>(null);
  const prevLxRef = useRef<number>(0);

  const leftDrift = useMemo(() => evaluateDrift(lx, ly), [lx, ly]);
  const rightDrift = useMemo(() => evaluateDrift(rx, ry), [rx, ry]);
  const leftCirc = useMemo(() => computeCircularityError(leftSamples), [leftSamples]);
  const rightCirc = useMemo(() => computeCircularityError(rightSamples), [rightSamples]);
  const snapback = useMemo(() => evaluateSnapback(peakSnapback), [peakSnapback]);
  const gpPolling = useMemo(() => computePollingStats(gpTimestamps), [gpTimestamps]);
  const hidPolling = useMemo(() => computePollingStats(hidTimestamps), [hidTimestamps]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setHidSupported(Boolean((navigator as any).hid));
    (window as any).ToolkitAPI = {
      toolId: 'gamepad_drift_circularity_tester',
      evaluateDrift,
      computeCircularityError,
      evaluateSnapback,
      computePollingStats,
    };
  }, []);

  // Poll W3C Gamepad API via requestAnimationFrame
  useEffect(() => {
    if (typeof window === 'undefined' || !navigator.getGamepads) return;
    let rafId = 0;
    let lastTimestamp = 0;

    const poll = () => {
      const pads = navigator.getGamepads();
      const pad = Array.from(pads).find((p) => p && p.connected);
      if (pad) {
        if (pad.id !== connectedName) setConnectedName(pad.id);
        const ax0 = pad.axes[0] ?? 0;
        const ax1 = pad.axes[1] ?? 0;
        const ax2 = pad.axes[2] ?? 0;
        const ax3 = pad.axes[3] ?? 0;
        setLx(ax0);
        setLy(ax1);
        setRx(ax2);
        setRy(ax3);
        setL2(pad.buttons[6]?.value ?? 0);
        setR2(pad.buttons[7]?.value ?? 0);

        // Snapback heuristic: sudden sign flip from >0.75 to opposite side
        if (Math.abs(prevLxRef.current) > 0.75 && Math.sign(ax0) !== Math.sign(prevLxRef.current)) {
          setPeakSnapback((p) => Math.max(p, Math.abs(ax0)));
        }
        prevLxRef.current = ax0;

        if (Math.hypot(ax0, ax1) >= 0.75) {
          setLeftSamples((prev) => (prev.length < 1200 ? [...prev, { x: ax0, y: ax1 }] : prev));
        }
        if (Math.hypot(ax2, ax3) >= 0.75) {
          setRightSamples((prev) => (prev.length < 1200 ? [...prev, { x: ax2, y: ax3 }] : prev));
        }

        if (pad.timestamp && pad.timestamp !== lastTimestamp) {
          lastTimestamp = pad.timestamp;
          setGpTimestamps((prev) => [...prev.slice(-120), performance.now()]);
        }
      }
      rafId = requestAnimationFrame(poll);
    };
    rafId = requestAnimationFrame(poll);
    return () => cancelAnimationFrame(rafId);
  }, [connectedName]);

  // Draw circularity canvas for both sticks
  useEffect(() => {
    const drawStick = (
      canvas: HTMLCanvasElement | null,
      samples: StickSample[],
      curX: number,
      curY: number
    ) => {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const rad = w * 0.38;

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);

      // Axes & unit circle
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, 12);
      ctx.lineTo(cx, h - 12);
      ctx.moveTo(12, cy);
      ctx.lineTo(w - 12, cy);
      ctx.stroke();

      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();

      // Traced samples
      for (const s of samples) {
        const r = Math.hypot(s.x, s.y);
        ctx.fillStyle = Math.abs(r - 1) > 0.08 ? '#f59e0b' : '#34d399';
        ctx.fillRect(cx + s.x * rad - 1.5, cy + s.y * rad - 1.5, 3, 3);
      }

      // Live cursor dot
      ctx.fillStyle = '#ee6c4d';
      ctx.beginPath();
      ctx.arc(cx + curX * rad, cy + curY * rad, 5, 0, Math.PI * 2);
      ctx.fill();
    };

    drawStick(leftCanvasRef.current, leftSamples, lx, ly);
    drawStick(rightCanvasRef.current, rightSamples, rx, ry);
  }, [leftSamples, rightSamples, lx, ly, rx, ry]);

  const handleLoadDemoTrace = () => {
    const demoL: StickSample[] = [];
    const demoR: StickSample[] = [];
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const c = Math.cos(rad);
      const s = Math.sin(rad);
      // Realistic ~4.2% circularity error on Left, ~8.8% on Right
      demoL.push({ x: c * (1 + 0.042 * Math.abs(c * s)), y: s * (1 + 0.042 * Math.abs(c * s)) });
      demoR.push({ x: c * (1 + 0.14 * Math.abs(c * s)), y: s * (1 + 0.14 * Math.abs(c * s)) });
    }
    setLeftSamples(demoL);
    setRightSamples(demoR);
    setLx(0.012);
    setLy(-0.008);
    setRx(0.055);
    setRy(0.018);
    setL2(0.82);
    setR2(1.0);
    setGpTimestamps(Array.from({ length: 61 }, (_, i) => i * 4));
  };

  const handleTestRumble = async () => {
    const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()) : [];
    const pad: any = pads.find((p) => p && p.connected);
    if (!pad?.vibrationActuator?.playEffect) {
      setRumbleStatus('Rumble unavailable (connect a dual-motor controller in Chrome/Edge).');
      return;
    }
    try {
      await pad.vibrationActuator.playEffect('dual-rumble', {
        startDelay: 0,
        duration: 450,
        weakMagnitude: 0.6,
        strongMagnitude: 0.75,
      });
      setRumbleStatus('Dual-motor rumble pulse triggered (450 ms).');
    } catch {
      setRumbleStatus('Controller declined rumble request.');
    }
  };

  const handleConnectWebHid = async () => {
    const navHid = (navigator as any).hid;
    if (!navHid) return;
    try {
      const devices = await navHid.requestDevice({
        filters: [{ usagePage: 1, usage: 5 }, { usagePage: 1, usage: 4 }],
      });
      const dev = devices?.[0];
      if (!dev) return;
      if (!dev.opened) await dev.open();
      hidDeviceRef.current = dev;
      setHidDeviceName(dev.productName || 'WebHID Gamepad');
      setHidTimestamps([]);
      dev.addEventListener('inputreport', () => {
        setHidTimestamps((prev) => [...prev.slice(-250), performance.now()]);
      });
    } catch {
      // User cancelled picker
    }
  };

  const handleReset = () => {
    setLeftSamples([]);
    setRightSamples([]);
    setPeakSnapback(0);
    setGpTimestamps([]);
    setHidTimestamps([]);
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
    ctx.fillText('TOOLKITGEN.COM - GAMEPAD CIRCULARITY & POLLING REPORT', 48, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(
      `Left Circularity Error: ${leftCirc.avgErrorPercent}% | Right: ${rightCirc.avgErrorPercent}%`,
      48,
      110
    );
    ctx.fillStyle = '#86efac';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(
      `Resting Drift: L ${leftDrift.percent}% / R ${rightDrift.percent}% | Snapback: ${snapback.percent}%`,
      48,
      152
    );
    ctx.fillStyle = '#fde68a';
    ctx.fillText(
      `Polling: ${hidPolling.hz > 0 ? `${hidPolling.hz} Hz (WebHID)` : `${gpPolling.hz} Hz (Gamepad API)`} | L2 ${l2.toFixed(2)} / R2 ${r2.toFixed(2)}`,
      48,
      192
    );
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(connectedName ? `Device: ${connectedName.slice(0, 72)}` : 'Device: Demo / Browser Gamepad API', 48, 232);
    ctx.fillText('Measures stick behavior only; browser APIs cannot identify internal sensor hardware.', 48, 260);

    const a = document.createElement('a');
    a.download = 'gamepad-circularity-report.png';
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
    <div class="space-y-6" data-testid="gamepad-circularity-root">
      {/* Status & Actions Bar */}
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div class="text-xs font-semibold text-slate-700">
          {connectedName ? (
            <span class="text-emerald-700 font-bold">Connected: {connectedName}</span>
          ) : (
            <span>Plug in or pair a controller and press any button, or load a demo trace.</span>
          )}
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="btn-gp-demo"
            onClick={handleLoadDemoTrace}
            class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold"
          >
            Load Sample Trace
          </button>
          <button
            type="button"
            onClick={handleReset}
            class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold"
          >
            Reset
          </button>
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
            class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold"
          >
            {copiedLink ? 'Link Copied' : 'Copy Shareable Link'}
          </button>
        </div>
      </div>

      {/* Stage 1 & 2: Dual Stick Circularity Canvases & Drift Metrics */}
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="gamepad-metrics">
        <div class="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
          <div class="flex items-center justify-between text-xs font-bold text-slate-800">
            <span>Left Stick Circularity &amp; Drift</span>
            <span class="font-mono text-emerald-700">Error: {leftCirc.avgErrorPercent}%</span>
          </div>
          <canvas ref={leftCanvasRef} width={280} height={280} class="w-full max-w-[260px] mx-auto rounded-xl block" />
          <div class="text-xs font-mono text-slate-600 flex justify-between">
            <span>Resting: {leftDrift.percent}% ({leftDrift.status.toUpperCase()})</span>
            <span>Sectors: {leftCirc.sectorsCovered}/36</span>
          </div>
        </div>

        <div class="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
          <div class="flex items-center justify-between text-xs font-bold text-slate-800">
            <span>Right Stick Circularity &amp; Drift</span>
            <span class="font-mono text-emerald-700">Error: {rightCirc.avgErrorPercent}%</span>
          </div>
          <canvas ref={rightCanvasRef} width={280} height={280} class="w-full max-w-[260px] mx-auto rounded-xl block" />
          <div class="text-xs font-mono text-slate-600 flex justify-between">
            <span>Resting: {rightDrift.percent}% ({rightDrift.status.toUpperCase()})</span>
            <span>Sectors: {rightCirc.sectorsCovered}/36</span>
          </div>
        </div>
      </div>

      {/* Stage 3: Analog Trigger Linearity, Snapback & Rumble */}
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
          <div class="text-xs font-bold uppercase tracking-wider text-slate-600">
            Analog Trigger Linearity (0.00 - 1.00)
          </div>
          <div class="space-y-2 text-xs font-mono">
            <div>
              <div class="flex justify-between mb-1"><span>L2 / LT</span><span>{l2.toFixed(2)}</span></div>
              <div class="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                <div class="h-full bg-[#C44322]" style={{ width: `${Math.min(100, l2 * 100)}%` }} />
              </div>
            </div>
            <div>
              <div class="flex justify-between mb-1"><span>R2 / RT</span><span>{r2.toFixed(2)}</span></div>
              <div class="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                <div class="h-full bg-slate-900" style={{ width: `${Math.min(100, r2 * 100)}%` }} />
              </div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleTestRumble}
              class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
            >
              Test Dual-Motor Rumble
            </button>
            <span class="text-[11px] text-slate-600">{snapback.label}</span>
          </div>
          {rumbleStatus && <p class="text-[11px] text-slate-600 m-0">{rumbleStatus}</p>}
        </div>

        {/* Stage 4: Polling Rate (Standard Gamepad API + Optional WebHID) */}
        <div class="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-600">
              Polling Rate (Hz) &amp; Jitter
            </span>
            {!hidSupported && (
              <span class="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-bold">
                WebHID requires Chrome/Edge
              </span>
            )}
          </div>
          <div class="grid grid-cols-2 gap-2 font-mono text-xs">
            <div class="bg-white rounded-xl p-3 border border-slate-200">
              <div class="text-slate-500 text-[10px]">Gamepad API (~250 Hz cap)</div>
              <div class="text-xl font-black text-slate-900">{gpPolling.hz} Hz</div>
              <div class="text-[11px] text-slate-500">Jitter: ±{gpPolling.jitterMs} ms</div>
            </div>
            <div class="bg-white rounded-xl p-3 border border-slate-200">
              <div class="text-slate-500 text-[10px]">WebHID Raw (500-8000 Hz)</div>
              <div class="text-xl font-black text-slate-900">{hidPolling.hz} Hz</div>
              <div class="text-[11px] text-slate-500">Jitter: ±{hidPolling.jitterMs} ms</div>
            </div>
          </div>
          {hidSupported ? (
            <button
              type="button"
              onClick={handleConnectWebHid}
              class="px-3.5 py-2 rounded-xl bg-[#C44322] hover:bg-[#A83A20] text-white text-xs font-bold"
            >
              {hidDeviceName ? `WebHID Active: ${hidDeviceName}` : 'Connect WebHID for 1000Hz+ Polling'}
            </button>
          ) : (
            <p class="text-[11px] text-slate-600 m-0">
              High-Hz WebHID mode requires Chrome or Edge. Standard Gamepad API Drift, Circularity, Trigger, and Rumble tests remain fully functional here.
            </p>
          )}
        </div>
      </div>

      <p class="text-[11px] text-slate-500 m-0 pt-2 border-t border-slate-100">
        API boundary note: browser Gamepad APIs measure physical drift, circularity, snapback, and trigger values — they cannot directly detect internal Hall-Effect, TMR, or potentiometer sensor hardware.
      </p>
    </div>
  );
}
