import { useState, useEffect } from 'preact/hooks';
import {
  parseSubtitles,
  serializeSubtitles,
  shiftAndRescaleCues,
  auditSubtitleQc,
  cleanTranscript,
  generateYoutubeChapters,
  detectSilenceRegionsFromPcm,
  formatTimestamp,
  type SilenceRegion,
} from './logic';

interface Props {
  initialPreset?: string;
  initialTab?: SubTab;
}

type SubTab = 'convert' | 'shift' | 'qc' | 'chapters' | 'silence';

const SAMPLE_SRT = `1
00:00:00,500 --> 00:00:03,800
Welcome to the local subtitle and caption QC suite.

2
00:00:03,600 --> 00:00:05,200
This cue overlaps slightly and exceeds the standard forty-two character Netflix line width limit!

3
00:01:05,000 --> 00:01:09,500
Speaker 1: Um, here is our chapter two deep dive into audio sync.`;

const PRESET_TABS: Record<string, SubTab> = {
  'srt-to-vtt-subtitle-converter': 'convert',
  'subtitle-time-shifter-fps-sync': 'shift',
  'youtube-chapters-from-transcript': 'chapters',
  'subtitle-cps-reading-speed-checker': 'qc',
};

export default function SubtitleQcIsland({ initialPreset, initialTab }: Props) {
  const [tab, setTab] = useState<SubTab>(
    initialTab || (initialPreset && PRESET_TABS[initialPreset]) || 'convert'
  );
  const [rawSub, setRawSub] = useState(SAMPLE_SRT);
  const [outFormat, setOutFormat] = useState<'vtt' | 'srt' | 'ass'>('vtt');
  const [offsetMs, setOffsetMs] = useState(0);
  const [fromFps, setFromFps] = useState(23.976);
  const [toFps, setToFps] = useState(23.976);
  const [maxChars, setMaxChars] = useState(42);
  const [maxCps, setMaxCps] = useState(20);
  const [chapterInterval, setChapterInterval] = useState(60);
  const [removeFillers, setRemoveFillers] = useState(true);
  const [silenceDb, setSilenceDb] = useState(-40);
  const [minSilenceSec, setMinSilenceSec] = useState(1.0);
  const [silences, setSilences] = useState<SilenceRegion[]>([]);
  const [audioStatus, setAudioStatus] = useState('Drop a local MP3/WAV/M4A file to scan dead air.');
  const [errorMsg, setErrorMsg] = useState('');
  const [copyMsg, setCopyMsg] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const p = params.get('preset') || initialPreset;
    if (p && PRESET_TABS[p]) setTab(PRESET_TABS[p]);
    (window as any).ToolkitAPI = {
      ...(window as any).ToolkitAPI,
      parseSubtitles,
      serializeSubtitles,
      shiftAndRescaleCues,
      auditSubtitleQc,
      cleanTranscript,
      generateYoutubeChapters,
      detectSilenceRegionsFromPcm,
    };
  }, [initialPreset]);

  const parsedCues = parseSubtitles(rawSub);
  const activeCues = shiftAndRescaleCues(parsedCues, offsetMs, fromFps, toFps);
  const convertedText = serializeSubtitles(activeCues, outFormat);
  const qcIssues = auditSubtitleQc(activeCues, maxChars, maxCps);
  const chapters = generateYoutubeChapters(activeCues, chapterInterval);
  const cleanedTranscript = cleanTranscript(rawSub, removeFillers);

  const handleSubUpload = (e: Event) => {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    setErrorMsg('');
    f.text()
      .then((t) => setRawSub(t))
      .catch(() => setErrorMsg('Could not read subtitle file.'));
  };

  const handleAudioUpload = async (e: Event) => {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    setErrorMsg('');
    setAudioStatus(`Decoding ${f.name} locally...`);
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) {
      setErrorMsg('WebAudio API not supported in this browser.');
      return;
    }
    const ctx = new AudioCtx();
    try {
      const buf = await f.arrayBuffer();
      const decoded = await ctx.decodeAudioData(buf);
      const pcm = decoded.getChannelData(0);
      const found = detectSilenceRegionsFromPcm(pcm, decoded.sampleRate, silenceDb, minSilenceSec);
      setSilences(found);
      setAudioStatus(`Scanned ${decoded.duration.toFixed(1)}s locally: found ${found.length} silence region(s).`);
    } catch {
      setErrorMsg('Could not decode audio file locally. Try WAV or MP3.');
      setAudioStatus('Decode failed.');
    } finally {
      // Guardrail #2: always close AudioContext after scan
      await ctx.close().catch(() => {});
    }
  };

  const downloadText = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyShareLink = () => {
    if (typeof window === 'undefined') return;
    const map: Record<SubTab, string> = {
      convert: 'srt-to-vtt-subtitle-converter',
      shift: 'subtitle-time-shifter-fps-sync',
      qc: 'subtitle-cps-reading-speed-checker',
      chapters: 'youtube-chapters-from-transcript',
      silence: 'subtitle-cps-reading-speed-checker',
    };
    const url = `${window.location.origin}/tool/subtitle_caption_qc_suite?preset=${map[tab]}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopyMsg('Share link copied');
      setTimeout(() => setCopyMsg(''), 2200);
    });
  };

  const handleExportAuditPng = () => {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 340;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 760, 340);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.fillText('Toolkit Gen - Subtitle & Caption QC Report', 32, 48);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Local Browser Processing - Media Never Leaves Device | toolkitgen.com', 32, 74);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(`Total Cues: ${activeCues.length} | QC Flags: ${qcIssues.length}`, 32, 130);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(`Shift: ${offsetMs} ms | FPS: ${fromFps} -> ${toFps} | Output: .${outFormat.toUpperCase()}`, 32, 168);
    ctx.fillText(`Limits: Max ${maxChars} chars/line | Max ${maxCps} CPS | Silence Regions: ${silences.length}`, 32, 204);

    const a = document.createElement('a');
    a.download = 'subtitle-qc-report.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  return (
    <div data-testid="subtitle-qc-root" class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div class="bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-extrabold tracking-tight">Subtitle Converter, FPS Sync, CPS QC &amp; Silence Detector</h2>
          <p class="text-xs text-slate-300 mt-0.5">
            Local Browser Processing - SRT / VTT / ASS, Netflix CPS Checks &amp; Audio Dead-Air Scan
          </p>
        </div>
        <label class="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold cursor-pointer">
          Upload SRT / VTT / ASS
          <input type="file" accept=".srt,.vtt,.ass,.txt" onChange={handleSubUpload} class="hidden" />
        </label>
      </div>

      <div class="px-5 pt-4 pb-3 border-b border-slate-100 flex flex-wrap gap-2">
        {(
          [
            ['convert', '1. SRT / VTT / ASS'],
            ['shift', '2. Time-Shift & FPS'],
            ['qc', '3. Line-Length & CPS QC'],
            ['chapters', '4. YT Chapters & Clean'],
            ['silence', '5. Audio Silence Scan'],
          ] as Array<[SubTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            class={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              tab === id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div class="p-5 space-y-5">
        {tab !== 'silence' && (
          <textarea
            value={rawSub}
            onInput={(e) => setRawSub((e.target as HTMLTextAreaElement).value)}
            rows={6}
            class="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs"
            aria-label="Subtitle or transcript input"
          />
        )}

        {tab === 'convert' && (
          <div class="space-y-3 text-xs">
            <div class="flex flex-wrap items-center gap-3">
              <label class="font-bold text-slate-700">
                Output Format:
                <select
                  value={outFormat}
                  onChange={(e) => setOutFormat((e.target as HTMLSelectElement).value as any)}
                  class="ml-2 rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                >
                  <option value="vtt">WebVTT (.vtt — dot decimals)</option>
                  <option value="srt">SubRip (.srt — comma decimals)</option>
                  <option value="ass">Advanced SubStation (.ass)</option>
                </select>
              </label>
              <button
                type="button"
                onClick={() => downloadText(convertedText, `captions.${outFormat}`)}
                class="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold"
              >
                Download .{outFormat.toUpperCase()} ({activeCues.length} cues)
              </button>
            </div>
            <pre class="rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs overflow-x-auto max-h-48">
              {convertedText}
            </pre>
          </div>
        )}

        {tab === 'shift' && (
          <div class="space-y-4 text-xs">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label class="block">
                <span class="font-bold text-slate-700">Offset (+/- ms, clamps at 0)</span>
                <input
                  type="number"
                  step={100}
                  value={offsetMs}
                  onInput={(e) => setOffsetMs(Number((e.target as HTMLInputElement).value))}
                  class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono"
                />
              </label>
              <label class="block">
                <span class="font-bold text-slate-700">Source FPS</span>
                <select value={fromFps} onChange={(e) => setFromFps(Number((e.target as HTMLSelectElement).value))} class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white">
                  <option value={23.976}>23.976 fps</option>
                  <option value={24}>24 fps</option>
                  <option value={25}>25 fps (PAL)</option>
                  <option value={29.97}>29.97 fps (NTSC)</option>
                  <option value={30}>30 fps</option>
                </select>
              </label>
              <label class="block">
                <span class="font-bold text-slate-700">Target FPS</span>
                <select value={toFps} onChange={(e) => setToFps(Number((e.target as HTMLSelectElement).value))} class="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white">
                  <option value={23.976}>23.976 fps</option>
                  <option value={24}>24 fps</option>
                  <option value={25}>25 fps (PAL)</option>
                  <option value={29.97}>29.97 fps (NTSC)</option>
                  <option value={30}>30 fps</option>
                </select>
              </label>
            </div>
            <button
              type="button"
              onClick={() => downloadText(convertedText, `synced.${outFormat}`)}
              class="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold"
            >
              Download Synced .{outFormat.toUpperCase()}
            </button>
          </div>
        )}

        {tab === 'qc' && (
          <div class="space-y-4 text-xs">
            <div class="flex flex-wrap gap-4">
              <label class="font-bold text-slate-700">
                Max Chars/Line:
                <input type="number" value={maxChars} onInput={(e) => setMaxChars(Number((e.target as HTMLInputElement).value))} class="ml-2 w-20 rounded-lg border border-slate-300 px-2 py-1 font-mono" />
              </label>
              <label class="font-bold text-slate-700">
                Max CPS:
                <input type="number" value={maxCps} onInput={(e) => setMaxCps(Number((e.target as HTMLInputElement).value))} class="ml-2 w-20 rounded-lg border border-slate-300 px-2 py-1 font-mono" />
              </label>
            </div>
            <div data-testid="subtitle-qc-stats" class="font-bold text-slate-900">
              Audited {activeCues.length} cue(s): {qcIssues.length} QC issue(s) flagged.
            </div>
            {qcIssues.map((iss, idx) => (
              <div key={idx} class="p-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-900">
                <strong>Cue #{iss.index} ({iss.type})</strong>: {iss.message} (CPS: {iss.cps}, Max Line: {iss.maxLineChars})
              </div>
            ))}
          </div>
        )}

        {tab === 'chapters' && (
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <span class="font-bold text-slate-800">YouTube Chapters</span>
                <label class="text-slate-600">
                  Every (sec):
                  <input type="number" min={10} value={chapterInterval} onInput={(e) => setChapterInterval(Number((e.target as HTMLInputElement).value))} class="ml-1 w-16 rounded border border-slate-300 px-1.5 py-0.5 font-mono" />
                </label>
              </div>
              <pre class="rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono whitespace-pre-wrap">
                {chapters.join('\n') || 'Add cues to generate chapters.'}
              </pre>
            </div>
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <span class="font-bold text-slate-800">Cleaned Plain Transcript</span>
                <label class="flex items-center gap-1.5">
                  <input type="checkbox" checked={removeFillers} onChange={(e) => setRemoveFillers((e.target as HTMLInputElement).checked)} />
                  Strip um/uh
                </label>
              </div>
              <pre class="rounded-xl border border-slate-200 bg-slate-50 p-3 font-sans whitespace-pre-wrap">
                {cleanedTranscript}
              </pre>
            </div>
          </div>
        )}

        {tab === 'silence' && (
          <div class="space-y-4 text-xs">
            <div class="flex flex-wrap items-center gap-3">
              <label class="px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-bold cursor-pointer">
                Select Local Audio (MP3 / WAV / M4A)
                <input type="file" accept="audio/*" onChange={handleAudioUpload} class="hidden" />
              </label>
              <label class="font-bold text-slate-700">
                Threshold (dB):
                <input type="number" value={silenceDb} onInput={(e) => setSilenceDb(Number((e.target as HTMLInputElement).value))} class="ml-1 w-20 rounded-lg border border-slate-300 px-2 py-1 font-mono" />
              </label>
              <label class="font-bold text-slate-700">
                Min Sec:
                <input type="number" step="0.5" min="0.5" value={minSilenceSec} onInput={(e) => setMinSilenceSec(Number((e.target as HTMLInputElement).value))} class="ml-1 w-20 rounded-lg border border-slate-300 px-2 py-1 font-mono" />
              </label>
            </div>
            <div class="font-semibold text-slate-700">{audioStatus}</div>
            {silences.length > 0 && (
              <div class="space-y-1.5">
                {silences.slice(0, 20).map((s, i) => (
                  <div key={i} class="p-2.5 rounded-lg border border-slate-200 bg-slate-50 font-mono">
                    Dead Air #{i + 1}: {formatTimestamp(s.startSec * 1000, 'yt')} -&gt; {formatTimestamp(s.endSec * 1000, 'yt')} ({s.durationSec}s)
                  </div>
                ))}
              </div>
            )}
            <p class="text-slate-600">
              Need EBU R128 / YouTube -14 LUFS loudness metering? Open our dedicated{' '}
              <a href="/tool/lufs_loudness_meter" class="text-indigo-700 font-bold underline">LUFS Loudness Meter</a>.
            </p>
          </div>
        )}

        {errorMsg && (
          <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold">{errorMsg}</div>
        )}

        <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <button type="button" onClick={handleExportAuditPng} class="px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white hover:bg-slate-800">
            Export Audit Card (PNG)
          </button>
          <button type="button" onClick={handleCopyShareLink} class="px-3.5 py-2 rounded-lg text-xs font-bold border border-slate-300 text-slate-700 hover:bg-slate-50">
            Copy Shareable Preset Link
          </button>
          {copyMsg && <span class="text-xs font-semibold text-emerald-700">{copyMsg}</span>}
        </div>

        {!errorMsg && (
          <div class="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-slate-700">
              <strong class="text-slate-900">Need Batch Episode QC, Multi-Language Caption Checks, or Studio Team Access?</strong>{' '}
              Join the early B2B Pro waitlist for podcast &amp; video studios.
            </div>
            <a
              href="mailto:contact@toolkitgen.com?subject=B2B%20Pro%20Waitlist%20-%20Subtitle%20Caption%20QC%20Suite"
              class="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 shrink-0"
            >
              Request Early Pro Access
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
