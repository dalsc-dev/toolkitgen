import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { decodeCap, decodeSmd } from './logic';

type Mode = 'resistor' | 'capacitor' | 'magnifier';

interface Props {
  initialMode?: Mode;
  initialCode?: string;
  initialPreset?: string;
}

const PRESET_MAP: Record<string, { mode: Mode; code: string }> = {
  '103-smd-resistor': { mode: 'resistor', code: '103' },
  '472-smd-resistor': { mode: 'resistor', code: '472' },
  '102-smd-resistor': { mode: 'resistor', code: '102' },
  '01c-eia-96-resistor': { mode: 'resistor', code: '01C' },
  '104-ceramic-capacitor': { mode: 'capacitor', code: '104' },
  '103-ceramic-capacitor': { mode: 'capacitor', code: '103' },
};

function resolveInitial(props: Props): { mode: Mode; code: string; presetKey: string } {
  let presetKey = props.initialPreset || '';
  if (typeof window !== 'undefined') {
    const winP = (window as any).__TG_INITIAL_PRESET__?.preset;
    const qp = new URLSearchParams(window.location.search).get('preset');
    if (qp && PRESET_MAP[qp]) presetKey = qp;
    else if (winP && PRESET_MAP[winP]) presetKey = winP;
  }
  if (presetKey && PRESET_MAP[presetKey]) {
    return { ...PRESET_MAP[presetKey], presetKey };
  }
  return {
    mode: props.initialMode || 'resistor',
    code: props.initialCode || '103',
    presetKey: '103-smd-resistor',
  };
}

export default function SmdDecoderIsland(props: Props) {
  const init = resolveInitial(props);
  const [mode, setMode] = useState<Mode>(init.mode);
  const [resCode, setResCode] = useState<string>(init.mode === 'resistor' ? init.code : '103');
  const [capCode, setCapCode] = useState<string>(init.mode === 'capacitor' ? init.code : '104');
  const [copiedLink, setCopiedLink] = useState(false);

  // Macro camera magnifier state (tap-only, never auto-starts)
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const [camActive, setCamActive] = useState(false);
  const [camError, setCamError] = useState('');
  const [zoom, setZoom] = useState(2.5);
  const [edgeFilter, setEdgeFilter] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  const resResult = useMemo(() => decodeSmd(resCode), [resCode]);
  const capResult = useMemo(() => decodeCap(capCode), [capCode]);

  // Expose deterministic WebMCP / ToolkitAPI helper
  useEffect(() => {
    if (typeof window === 'undefined') return;
    (window as any).ToolkitAPI = {
      toolId: 'smd_resistor_capacitor_decoder',
      decodeSmd,
      decodeCap,
    };
  }, []);

  const stopCamera = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCamActive(false);
    setFrozen(false);
    setTorchOn(false);
    setTorchSupported(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  // Render live/filtered magnifier frame
  useEffect(() => {
    if (!camActive || frozen) return;
    let cancelled = false;

    const renderFrame = () => {
      if (cancelled) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && video.readyState >= 2 && video.videoWidth > 0) {
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          const vw = video.videoWidth;
          const vh = video.videoHeight;
          const cropW = vw / zoom;
          const cropH = vh / zoom;
          const sx = (vw - cropW) / 2;
          const sy = (vh - cropH) / 2;
          ctx.drawImage(video, sx, sy, cropW, cropH, 0, 0, canvas.width, canvas.height);

          if (edgeFilter) {
            const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const d = img.data;
            for (let i = 0; i < d.length; i += 4) {
              const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
              const boosted = lum > 120 ? Math.min(255, (lum - 120) * 2.2 + 120) : Math.max(0, lum * 0.45);
              d[i] = boosted;
              d[i + 1] = boosted;
              d[i + 2] = boosted;
            }
            ctx.putImageData(img, 0, 0);
          }

          // Subtle center reticle
          ctx.strokeStyle = 'rgba(238, 108, 77, 0.75)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(canvas.width * 0.3, canvas.height * 0.3, canvas.width * 0.4, canvas.height * 0.4);
        }
      }
      rafRef.current = requestAnimationFrame(renderFrame);
    };

    rafRef.current = requestAnimationFrame(renderFrame);
    return () => {
      cancelled = true;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [camActive, frozen, zoom, edgeFilter]);

  const startCamera = async () => {
    setCamError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamError('Camera API is unavailable in this browser or context.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      const track = stream.getVideoTracks()[0];
      const caps = (track as any)?.getCapabilities?.();
      setTorchSupported(Boolean(caps && 'torch' in caps));
      setCamActive(true);
      setFrozen(false);
    } catch (err: any) {
      setCamError(err?.message || 'Camera permission denied or no camera detected.');
    }
  };

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()?.[0];
    if (!track || !torchSupported) return;
    const next = !torchOn;
    try {
      await (track as any).applyConstraints({ advanced: [{ torch: next }] });
      setTorchOn(next);
    } catch {
      setTorchSupported(false);
    }
  };

  const handleExportPng = () => {
    const isRes = mode !== 'capacitor';
    const title = isRes ? 'SMD Resistor Code Result' : 'Ceramic Capacitor Code Result';
    const code = isRes ? resResult.normalized : capResult.normalized;
    const value = isRes ? resResult.formatted || 'Invalid' : capResult.formatted || 'Invalid';
    const detail = isRes ? resResult.breakdown || '' : capResult.breakdown || '';
    const tol = isRes ? resResult.tolerance || '' : capResult.tolerance || '';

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
    ctx.fillText('TOOLKITGEN.COM - SMD COMPONENT DECODER', 48, 62);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px system-ui, sans-serif';
    ctx.fillText(`${code} = ${value}`, 48, 122);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '16px monospace';
    ctx.fillText(detail.slice(0, 74), 48, 168);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(`${title} | ${tol}`, 48, 214);
    ctx.fillText('Verify critical circuits with a calibrated LCR/multimeter.', 48, 248);

    const a = document.createElement('a');
    a.download = `smd-${code.toLowerCase() || 'result'}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
  };

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    const activeCode = mode === 'capacitor' ? capCode.trim().toLowerCase() : resCode.trim().toLowerCase();
    const matchedPreset = Object.entries(PRESET_MAP).find(
      ([, v]) => v.mode === (mode === 'capacitor' ? 'capacitor' : 'resistor') && v.code.toLowerCase() === activeCode
    );
    if (matchedPreset) {
      url.searchParams.set('preset', matchedPreset[0]);
    } else {
      url.searchParams.set('code', activeCode);
    }
    navigator.clipboard.writeText(url.toString()).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    });
  };

  return (
    <div class="space-y-6" data-testid="smd-decoder-root">
      {/* Mode selector */}
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="SMD decoder modes">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'resistor'}
            onClick={() => setMode('resistor')}
            class={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              mode === 'resistor' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            SMD Resistor (3/4-Digit, R, EIA-96)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'capacitor'}
            onClick={() => setMode('capacitor')}
            class={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              mode === 'capacitor' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Ceramic Capacitor (104, 103, 4R7)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'magnifier'}
            onClick={() => setMode('magnifier')}
            class={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              mode === 'magnifier' ? 'bg-[#C44322] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Macro Camera Magnifier
          </button>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportPng}
            class="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
          >
            Export Result Card (PNG)
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-bold transition-colors"
          >
            {copiedLink ? 'Link Copied' : 'Copy Shareable Link'}
          </button>
        </div>
      </div>

      {mode === 'resistor' && (
        <div class="space-y-5">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div class="space-y-3">
              <label for="smd-resistor-input" class="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Enter SMD Resistor Marking
              </label>
              <input
                id="smd-resistor-input"
                type="text"
                value={resCode}
                onInput={(e) => setResCode((e.target as HTMLInputElement).value)}
                placeholder="e.g. 103, 472, 4R7, 01C, 1002, 000"
                class="w-full h-12 px-4 rounded-2xl border border-slate-300 bg-slate-50 font-mono text-lg font-black uppercase text-slate-900 focus:border-[#C44322] focus:bg-white focus:outline-none"
              />
              <div class="flex flex-wrap gap-1.5">
                {['103', '472', '102', '01C', '4R7', '1002', '000'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setResCode(sample)}
                    class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-mono text-xs font-bold text-slate-700"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            <div class="rounded-2xl bg-slate-900 text-white p-5 space-y-2" data-testid="smd-resistor-output">
              {resResult.ok ? (
                <>
                  <div class="flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-300 font-bold">
                    <span>Decoded Resistance</span>
                    <span class="px-2 py-0.5 rounded bg-slate-800 text-emerald-300 font-mono">{resResult.notation}</span>
                  </div>
                  <div class="text-3xl sm:text-4xl font-black tracking-tight text-white">
                    {resResult.formatted}
                  </div>
                  <p class="text-xs font-mono text-emerald-300 m-0">{resResult.breakdown}</p>
                  <p class="text-xs text-slate-300 m-0">Tolerance: {resResult.tolerance}</p>
                </>
              ) : (
                <p class="text-xs font-semibold text-amber-300 m-0">{resResult.error}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {mode === 'capacitor' && (
        <div class="space-y-5">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div class="space-y-3">
              <label for="smd-cap-input" class="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Enter Ceramic Capacitor Code
              </label>
              <input
                id="smd-cap-input"
                type="text"
                value={capCode}
                onInput={(e) => setCapCode((e.target as HTMLInputElement).value)}
                placeholder="e.g. 104, 103K, 474, 1H104K, 4R7"
                class="w-full h-12 px-4 rounded-2xl border border-slate-300 bg-slate-50 font-mono text-lg font-black uppercase text-slate-900 focus:border-[#C44322] focus:bg-white focus:outline-none"
              />
              <div class="flex flex-wrap gap-1.5">
                {['104', '103', '474', '102', '104K', '1H104K', '4R7'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setCapCode(sample)}
                    class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-mono text-xs font-bold text-slate-700"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            <div class="rounded-2xl bg-slate-900 text-white p-5 space-y-2" data-testid="smd-cap-output">
              {capResult.ok ? (
                <>
                  <div class="flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-300 font-bold">
                    <span>Decoded Capacitance</span>
                    {capResult.voltage && (
                      <span class="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-mono">{capResult.voltage}</span>
                    )}
                  </div>
                  <div class="text-2xl sm:text-3xl font-black tracking-tight text-white">
                    {capResult.formatted}
                  </div>
                  <p class="text-xs font-mono text-emerald-300 m-0">{capResult.breakdown}</p>
                  <p class="text-xs text-slate-300 m-0">Tolerance: {capResult.tolerance}</p>
                </>
              ) : (
                <p class="text-xs font-semibold text-amber-300 m-0">{capResult.error}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {mode === 'magnifier' && (
        <div class="space-y-4">
          <div class="flex flex-wrap items-center gap-2">
            {!camActive ? (
              <button
                type="button"
                onClick={startCamera}
                class="px-4 py-2.5 rounded-xl bg-[#C44322] hover:bg-[#A83A20] text-white text-xs font-bold transition-colors"
              >
                Start Rear Camera Magnifier
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={stopCamera}
                  class="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
                >
                  Stop Camera
                </button>
                <button
                  type="button"
                  onClick={() => setFrozen((f) => !f)}
                  class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold"
                >
                  {frozen ? 'Resume Live View' : 'Freeze Frame'}
                </button>
                <button
                  type="button"
                  onClick={() => setEdgeFilter((e) => !e)}
                  class={`px-4 py-2.5 rounded-xl text-xs font-bold border ${
                    edgeFilter
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-slate-100 text-slate-800 border-slate-200'
                  }`}
                >
                  High-Contrast Marking Filter: {edgeFilter ? 'ON' : 'OFF'}
                </button>
                {torchSupported && (
                  <button
                    type="button"
                    onClick={toggleTorch}
                    class="px-3.5 py-2.5 rounded-xl bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold"
                  >
                    Torch: {torchOn ? 'ON' : 'OFF'}
                  </button>
                )}
              </>
            )}
          </div>

          {camActive && (
            <div class="flex items-center gap-3 text-xs text-slate-700">
              <label for="smd-zoom-range" class="font-bold">Digital Zoom ({zoom.toFixed(1)}x):</label>
              <input
                id="smd-zoom-range"
                type="range"
                min="1"
                max="6"
                step="0.5"
                value={zoom}
                onInput={(e) => setZoom(parseFloat((e.target as HTMLInputElement).value))}
                class="w-48"
              />
            </div>
          )}

          {camError && (
            <p role="alert" class="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3 m-0">
              {camError}
            </p>
          )}

          <video ref={videoRef} playsInline muted class="hidden" />
          <canvas
            ref={canvasRef}
            width={720}
            height={405}
            class="w-full rounded-2xl border border-slate-300 bg-slate-950 block"
          />
          <p class="text-xs text-slate-500 m-0">
            Camera video stays strictly in browser memory and is never recorded or uploaded. Use Freeze Frame + High-Contrast Filter to read 0402/0603 silkscreen markings, then enter the code in the Resistor or Capacitor tab.
          </p>
        </div>
      )}

      <p class="text-[11px] text-slate-500 m-0 pt-2 border-t border-slate-100">
        Heuristic code reference: unmarked MLCC capacitors cannot be read optically, and aged/re-labeled parts should be verified with a calibrated multimeter or LCR meter.
      </p>
    </div>
  );
}
