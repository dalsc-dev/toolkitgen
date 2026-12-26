export interface SubtitleCue {
  index: number;
  startMs: number;
  endMs: number;
  text: string;
}

export interface CueQcIssue {
  index: number;
  type: 'overlap' | 'line-length' | 'cps' | 'invalid-range';
  message: string;
  cps: number;
  maxLineChars: number;
}

export interface SilenceRegion {
  startSec: number;
  endSec: number;
  durationSec: number;
}

export function parseTimestampMs(raw: string): number {
  const s = (raw || '').trim().replace(',', '.');
  const parts = s.split(':');
  if (parts.length === 3) {
    const h = Number(parts[0]) || 0;
    const m = Number(parts[1]) || 0;
    const sec = Number(parts[2]) || 0;
    return Math.max(0, Math.round((h * 3600 + m * 60 + sec) * 1000));
  }
  if (parts.length === 2) {
    const m = Number(parts[0]) || 0;
    const sec = Number(parts[1]) || 0;
    return Math.max(0, Math.round((m * 60 + sec) * 1000));
  }
  return 0;
}

export function formatTimestamp(ms: number, style: 'srt' | 'vtt' | 'ass' | 'yt'): string {
  const clamped = Math.max(0, Math.round(ms));
  const h = Math.floor(clamped / 3600000);
  const m = Math.floor((clamped % 3600000) / 60000);
  const s = Math.floor((clamped % 60000) / 1000);
  const rem = clamped % 1000;
  const pad2 = (n: number) => String(n).padStart(2, '0');
  const pad3 = (n: number) => String(n).padStart(3, '0');

  if (style === 'yt') {
    return h > 0 ? `${h}:${pad2(m)}:${pad2(s)}` : `${pad2(m)}:${pad2(s)}`;
  }
  if (style === 'ass') {
    const cs = Math.floor(rem / 10);
    return `${h}:${pad2(m)}:${pad2(s)}.${pad2(cs)}`;
  }
  const sep = style === 'srt' ? ',' : '.';
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}${sep}${pad3(rem)}`;
}

export function parseSubtitles(raw: string): SubtitleCue[] {
  const text = (raw || '').replace(/^\uFEFF/, '').trim();
  if (!text) return [];

  // ASS Dialogue lines
  if (/^Dialogue:/m.test(text)) {
    const cues: SubtitleCue[] = [];
    const lines = text.split(/\r?\n/);
    let idx = 1;
    for (const line of lines) {
      if (!line.startsWith('Dialogue:')) continue;
      const parts = line.slice(9).split(',');
      if (parts.length < 10) continue;
      const startMs = parseTimestampMs(parts[1]);
      const endMs = parseTimestampMs(parts[2]);
      const body = parts.slice(9).join(',').replace(/\\N/g, '\n').replace(/\{[^}]*\}/g, '').trim();
      cues.push({ index: idx++, startMs, endMs, text: body });
    }
    return cues;
  }

  // SRT / WebVTT blocks
  const cleaned = text.replace(/^WEBVTT[^\n]*\n*/i, '');
  const blocks = cleaned.split(/\r?\n\r?\n+/);
  const cues: SubtitleCue[] = [];
  let idx = 1;

  for (const block of blocks) {
    const lines = block
      .split(/\r?\n/)
      .map((l) => l.trimEnd())
      .filter(Boolean);
    if (!lines.length) continue;
    const tsIdx = lines.findIndex((l) => l.includes('-->'));
    if (tsIdx === -1) continue;
    const [rawStart, rawEnd] = lines[tsIdx].split('-->').map((s) => s.trim().split(/\s+/)[0]);
    const body = lines.slice(tsIdx + 1).join('\n').trim();
    cues.push({
      index: idx++,
      startMs: parseTimestampMs(rawStart),
      endMs: parseTimestampMs(rawEnd),
      text: body,
    });
  }
  return cues;
}

export function serializeSubtitles(cues: SubtitleCue[], format: 'srt' | 'vtt' | 'ass'): string {
  if (format === 'vtt') {
    const body = cues
      .map((c) => `${formatTimestamp(c.startMs, 'vtt')} --> ${formatTimestamp(c.endMs, 'vtt')}\n${c.text}`)
      .join('\n\n');
    return `WEBVTT\n\n${body}\n`;
  }
  if (format === 'ass') {
    const header = `[Script Info]\nScriptType: v4.00+\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text`;
    const rows = cues.map(
      (c) =>
        `Dialogue: 0,${formatTimestamp(c.startMs, 'ass')},${formatTimestamp(c.endMs, 'ass')},Default,,0,0,0,,${c.text.replace(/\n/g, '\\N')}`
    );
    return `${header}\n${rows.join('\n')}\n`;
  }
  return (
    cues
      .map((c, i) => `${i + 1}\n${formatTimestamp(c.startMs, 'srt')} --> ${formatTimestamp(c.endMs, 'srt')}\n${c.text}`)
      .join('\n\n') + '\n'
  );
}

/**
 * Shifts timestamps by +/- offsetMs and optional FPS drift rescale (fromFps / toFps),
 * clamping any negative timestamp strictly to 00:00:00.000.
 */
export function shiftAndRescaleCues(
  cues: SubtitleCue[],
  offsetMs: number,
  fromFps = 23.976,
  toFps = 23.976
): SubtitleCue[] {
  const ratio = fromFps > 0 && toFps > 0 ? fromFps / toFps : 1;
  return cues.map((c, i) => {
    const startMs = Math.max(0, Math.round(c.startMs * ratio + offsetMs));
    const endMs = Math.max(startMs, Math.round(c.endMs * ratio + offsetMs));
    return { ...c, index: i + 1, startMs, endMs };
  });
}

export function auditSubtitleQc(cues: SubtitleCue[], maxCharsPerLine = 42, maxCps = 20): CueQcIssue[] {
  const issues: CueQcIssue[] = [];
  for (let i = 0; i < cues.length; i++) {
    const c = cues[i];
    const lines = c.text.split('\n');
    const maxLineChars = Math.max(...lines.map((l) => l.replace(/<[^>]+>/g, '').length), 0);
    const plainLen = c.text.replace(/<[^>]+>/g, '').replace(/\n/g, ' ').trim().length;
    const durSec = Math.max(0.001, (c.endMs - c.startMs) / 1000);
    const cps = Number((plainLen / durSec).toFixed(1));

    if (c.endMs <= c.startMs) {
      issues.push({ index: c.index, type: 'invalid-range', message: 'End timestamp <= start timestamp.', cps, maxLineChars });
    }
    if (i > 0 && c.startMs < cues[i - 1].endMs) {
      issues.push({
        index: c.index,
        type: 'overlap',
        message: `Overlaps previous cue #${cues[i - 1].index} by ${cues[i - 1].endMs - c.startMs} ms.`,
        cps,
        maxLineChars,
      });
    }
    if (maxLineChars > maxCharsPerLine) {
      issues.push({
        index: c.index,
        type: 'line-length',
        message: `Line length ${maxLineChars} chars exceeds ${maxCharsPerLine}-char guideline.`,
        cps,
        maxLineChars,
      });
    }
    if (cps > maxCps) {
      issues.push({
        index: c.index,
        type: 'cps',
        message: `Reading speed ${cps} CPS exceeds ${maxCps} CPS threshold.`,
        cps,
        maxLineChars,
      });
    }
  }
  return issues;
}

export function cleanTranscript(raw: string, removeFillers = true): string {
  let out = (raw || '')
    .replace(/^WEBVTT[^\n]*\n*/i, '')
    .replace(/^\d+\s*$/gm, '')
    .replace(/\d{1,2}:\d{2}:\d{2}[,.]\d{3}\s*-->\s*\d{1,2}:\d{2}:\d{2}[,.]\d{3}.*$/gm, '')
    .replace(/\[\d{1,2}:\d{2}(?::\d{2})?\]/g, '');
  if (removeFillers) {
    out = out.replace(/\b(um+|uh+|er+|ah+)\b[,.]?/gi, '');
  }
  return out
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

export function generateYoutubeChapters(cues: SubtitleCue[], intervalSec = 60): string[] {
  if (!cues.length) return [];
  const chapters: string[] = [];
  let nextMarkMs = 0;
  for (const c of cues) {
    if (c.startMs >= nextMarkMs || chapters.length === 0) {
      const snippet = c.text.replace(/\n/g, ' ').replace(/<[^>]+>/g, '').trim().slice(0, 52);
      chapters.push(`${formatTimestamp(chapters.length === 0 ? 0 : c.startMs, 'yt')} ${snippet || 'Section'}`);
      nextMarkMs = c.startMs + Math.max(10, intervalSec) * 1000;
    }
  }
  return chapters;
}

/**
 * Pure PCM RMS silence scanner (used both by WebAudio decodeAudioData in browser and Node unit tests).
 */
export function detectSilenceRegionsFromPcm(
  samples: Float32Array,
  sampleRate: number,
  thresholdDb = -40,
  minSilenceSec = 1.0
): SilenceRegion[] {
  const threshAmp = Math.pow(10, thresholdDb / 20);
  const windowSize = Math.max(1, Math.floor(sampleRate * 0.1)); // 100 ms windows
  const regions: SilenceRegion[] = [];
  let silenceStartSec: number | null = null;

  for (let i = 0; i < samples.length; i += windowSize) {
    const end = Math.min(samples.length, i + windowSize);
    let sumSq = 0;
    for (let j = i; j < end; j++) sumSq += samples[j] * samples[j];
    const rms = Math.sqrt(sumSq / Math.max(1, end - i));
    const tSec = i / sampleRate;

    if (rms < threshAmp) {
      if (silenceStartSec === null) silenceStartSec = tSec;
    } else if (silenceStartSec !== null) {
      const dur = tSec - silenceStartSec;
      if (dur >= minSilenceSec) {
        regions.push({
          startSec: Number(silenceStartSec.toFixed(2)),
          endSec: Number(tSec.toFixed(2)),
          durationSec: Number(dur.toFixed(2)),
        });
      }
      silenceStartSec = null;
    }
  }

  if (silenceStartSec !== null) {
    const endSec = samples.length / sampleRate;
    const dur = endSec - silenceStartSec;
    if (dur >= minSilenceSec) {
      regions.push({
        startSec: Number(silenceStartSec.toFixed(2)),
        endSec: Number(endSec.toFixed(2)),
        durationSec: Number(dur.toFixed(2)),
      });
    }
  }

  return regions;
}
