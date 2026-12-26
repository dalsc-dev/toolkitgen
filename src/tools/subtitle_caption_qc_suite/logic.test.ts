import { describe, it, expect } from 'vitest';
import {
  parseSubtitles,
  serializeSubtitles,
  shiftAndRescaleCues,
  auditSubtitleQc,
  cleanTranscript,
  generateYoutubeChapters,
  detectSilenceRegionsFromPcm,
} from './logic';

describe('subtitle_caption_qc_suite logic', () => {
  it('converts SRT comma decimals cleanly to WebVTT dot decimals and ASS', () => {
    const srt = `1
00:00:01,500 --> 00:00:04,250
Hello world!

2
00:00:04,500 --> 00:00:07,000
Second cue line.`;
    const cues = parseSubtitles(srt);
    expect(cues.length).toBe(2);
    expect(cues[0].startMs).toBe(1500);

    const vtt = serializeSubtitles(cues, 'vtt');
    expect(vtt).toContain('WEBVTT');
    expect(vtt).toContain('00:00:01.500 --> 00:00:04.250');

    const ass = serializeSubtitles(cues, 'ass');
    expect(ass).toContain('Dialogue: 0,0:00:01.50,0:00:04.25');
  });

  it('clamps negative time-shifts to 00:00:00.000 and rescales 23.976 to 25 fps', () => {
    const cues = parseSubtitles(`1\n00:00:02,000 --> 00:00:05,000\nOpening`);
    const shifted = shiftAndRescaleCues(cues, -5000, 23.976, 23.976);
    expect(shifted[0].startMs).toBe(0);
    expect(shifted[0].endMs).toBe(0);

    const rescaled = shiftAndRescaleCues(
      [{ index: 1, startMs: 100000, endMs: 105000, text: 'Sync' }],
      0,
      23.976,
      25
    );
    expect(rescaled[0].startMs).toBe(Math.round((100000 * 23.976) / 25));
  });

  it('flags overlapping cues, >42-char lines, and >20 CPS reading speed', () => {
    const issues = auditSubtitleQc([
      { index: 1, startMs: 0, endMs: 2000, text: 'This single subtitle line is definitely longer than forty two characters' },
      { index: 2, startMs: 1500, endMs: 2500, text: 'Overlapping fast cue text with way too many words' },
    ]);
    expect(issues.some((i) => i.type === 'line-length')).toBe(true);
    expect(issues.some((i) => i.type === 'overlap')).toBe(true);
    expect(issues.some((i) => i.type === 'cps')).toBe(true);
  });

  it('cleans transcripts, generates YouTube chapters, and detects dead-air silence in PCM', () => {
    const cleaned = cleanTranscript('[00:01] Um, welcome to the uh podcast!', true);
    expect(cleaned).toBe('welcome to the podcast!');

    const chapters = generateYoutubeChapters(
      [
        { index: 1, startMs: 0, endMs: 5000, text: 'Intro Overview' },
        { index: 2, startMs: 65000, endMs: 70000, text: 'Deep Dive Demo' },
      ],
      60
    );
    expect(chapters[0]).toBe('00:00 Intro Overview');
    expect(chapters[1]).toBe('01:05 Deep Dive Demo');

    // 3 seconds at 1000 Hz: 0..1s loud, 1..2.5s silent, 2.5..3s loud
    const pcm = new Float32Array(3000);
    for (let i = 0; i < 1000; i++) pcm[i] = 0.5;
    for (let i = 2500; i < 3000; i++) pcm[i] = 0.5;
    const silences = detectSilenceRegionsFromPcm(pcm, 1000, -40, 1.0);
    expect(silences.length).toBe(1);
    expect(silences[0].durationSec).toBeGreaterThanOrEqual(1.4);
  });
});
