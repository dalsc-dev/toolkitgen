import type { PresetConfig } from '../../lib/presets';

function makeTable(ariaLabel: string, heading: string, intro: string, headers: string[], rows: string[][]): string {
  const ths = headers.map((h) => `<th class="px-5 py-3">${h}</th>`).join('');
  const trs = rows
    .map(
      (r) =>
        `<tr>${r
          .map((cell, i) => `<td class="px-5 py-3 ${i === 0 ? 'font-semibold text-slate-900' : ''}">${cell}</td>`)
          .join('')}</tr>`
    )
    .join('\n');
  return `<section class="space-y-4">
  <h2>${heading}</h2>
  <p>${intro}</p>
  <div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-sm" tabindex="0" role="region" aria-label="${ariaLabel}">
    <table class="min-w-full text-left text-sm whitespace-nowrap">
      <thead class="bg-slate-900 text-white uppercase text-[10px] font-black tracking-widest">
        <tr>${ths}</tr>
      </thead>
      <tbody class="divide-y divide-slate-100 bg-white text-slate-700">${trs}</tbody>
    </table>
  </div>
</section>`;
}

export const SUBTITLE_QC_PRESETS: PresetConfig[] = [
  {
    toolId: 'subtitle_caption_qc_suite',
    preset: 'srt-to-vtt-subtitle-converter',
    label: 'SRT -> VTT',
    name: 'SRT to WebVTT & ASS Subtitle Converter',
    title: 'SRT to WebVTT & ASS Subtitle Converter | Toolkit Gen',
    description:
      'Convert SubRip (.srt) to HTML5 WebVTT (.vtt) or ASS (.ass) locally with exact comma-to-dot millisecond decimal conversion.',
    quickAnswer:
      'HTML5 video players require WebVTT (.vtt) with a WEBVTT header and dot-decimal milliseconds (00:01:02.500), whereas SubRip (.srt) uses commas (00:01:02,500). Convert SRT, VTT, and ASS caption files locally in your browser without uploading scripts.',
    queryParams: { preset: 'srt-to-vtt-subtitle-converter', tab: 'convert' },
    howTo: [
      { name: 'Upload or paste your .srt, .vtt, or .ass file', text: 'Load captions locally into browser memory.' },
      { name: 'Pick WebVTT, SRT, or ASS output', text: 'Millisecond separators and headers convert automatically.' },
      { name: 'Download valid caption file', text: 'Export ready-to-embed captions for HTML5, YouTube, or Vimeo.' },
    ],
    faq: [
      {
        q: 'What is the main syntax difference between SRT and WebVTT?',
        a: 'WebVTT files must begin with the WEBVTT header line and use periods (.) instead of commas (,) for milliseconds.',
      },
    ],
    articleHtml: makeTable(
      'SRT vs WebVTT vs ASS syntax table',
      'SRT vs. WebVTT vs. ASS Subtitle Syntax',
      'Compare timestamp formatting across the three major caption standards.',
      ['Format', 'Timestamp Syntax', 'Primary Use'],
      [
        ['SubRip (.srt)', '00:01:02,500 --> 00:01:05,000', 'Desktop players, NLEs, YouTube'],
        ['WebVTT (.vtt)', '00:01:02.500 --> 00:01:05.000', 'HTML5 <track>, HLS/DASH streaming'],
        ['ASS (.ass)', '0:01:02.50,0:01:05.00 (centiseconds)', 'Styled broadcast & fansub authoring'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'subtitle_caption_qc_suite',
    preset: 'subtitle-time-shifter-fps-sync',
    label: 'Time-Shift & FPS',
    name: 'Subtitle Time-Shifter & FPS Drift Sync Fixer',
    title: 'Subtitle Time-Shifter & FPS Drift Sync | Toolkit Gen',
    description:
      'Shift subtitle timing by +/- milliseconds and fix 23.976 / 25 / 29.97 / 30 fps drift locally with negative timestamps clamped at zero.',
    quickAnswer:
      'When captions drift progressively out of sync across a video, the cause is usually a frame-rate mismatch (such as 23.976 fps film vs. 25 fps PAL). Apply a +/- millisecond offset or FPS rescale locally here with negative timestamps safely clamped to 00:00:00.000.',
    queryParams: { preset: 'subtitle-time-shifter-fps-sync', tab: 'shift' },
    howTo: [
      { name: 'Load your out-of-sync subtitle track', text: 'Upload or paste your .srt or .vtt cues locally.' },
      { name: 'Set millisecond offset or source/target FPS', text: 'Use +/- ms for constant delay, or select 23.976 -> 25 fps for progressive drift.' },
      { name: 'Download resynced captions', text: 'Export clean rescaled cues with zero negative timestamps.' },
    ],
    faq: [
      {
        q: 'What happens if a negative shift pushes the first cue below zero?',
        a: 'Any timestamp pushed below zero is safely clamped to 00:00:00.000 so players never reject the track.',
      },
    ],
    articleHtml: makeTable(
      'Common FPS subtitle drift ratios table',
      'Common Frame-Rate Drift Ratios (Per Hour of Video)',
      'Even a tiny FPS mismatch accumulates seconds of visible caption drift over a 60-minute runtime.',
      ['Conversion', 'Scale Ratio', 'Drift Over 60 Minutes'],
      [
        ['23.976 -> 25 fps (PAL speedup)', '0.95904x', '~2 minutes 27 seconds'],
        ['23.976 -> 24.000 fps', '0.99900x', '~3.6 seconds'],
        ['29.97 -> 30.00 fps', '0.99900x', '~3.6 seconds'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'subtitle_caption_qc_suite',
    preset: 'youtube-chapters-from-transcript',
    label: 'YT Chapters',
    name: 'YouTube Chapters & Clean Transcript Generator',
    title: 'YouTube Chapters From SRT & Transcript | Toolkit Gen',
    description:
      'Auto-generate 00:00 YouTube video chapters from SRT/VTT captions and clean raw Whisper/Zoom transcripts locally.',
    quickAnswer:
      'YouTube requires chapter lists to start at 00:00 with at least three timestamps spaced 10+ seconds apart. Paste your SRT/VTT file or raw transcript here to build formatted 00:00 YouTube chapters and strip um/uh filler words locally.',
    queryParams: { preset: 'youtube-chapters-from-transcript', tab: 'chapters' },
    howTo: [
      { name: 'Paste your SRT, VTT, or Zoom transcript', text: 'Load your caption or transcript file locally.' },
      { name: 'Choose chapter spacing interval', text: 'Set interval seconds to sample chapter markers starting at 00:00.' },
      { name: 'Copy chapters or cleaned transcript', text: 'Paste directly into your YouTube video description or show notes.' },
    ],
    faq: [
      {
        q: 'Why do YouTube chapters sometimes fail to appear on a video?',
        a: 'YouTube ignores chapters if the first entry is not exactly 00:00, if there are fewer than 3 chapters, or if any chapter is shorter than 10 seconds.',
      },
    ],
    articleHtml: makeTable(
      'YouTube chapter requirements table',
      'YouTube Video Chapter Formatting Requirements',
      'Ensure your description timestamps meet every YouTube chapter rule.',
      ['Requirement', 'Rule', 'Handled Automatically?'],
      [
        ['First Timestamp', 'Must start at 00:00', 'Yes'],
        ['Minimum Count', 'At least 3 timestamps in ascending order', 'Yes'],
        ['Minimum Length', 'Each chapter >= 10 seconds', 'Yes (configurable interval)'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
  {
    toolId: 'subtitle_caption_qc_suite',
    preset: 'subtitle-cps-reading-speed-checker',
    label: 'CPS & Line QC',
    name: 'Subtitle Reading-Speed (CPS) & Line-Length Checker',
    title: 'Subtitle CPS & Line-Length QC Checker | Toolkit Gen',
    description:
      'Check SRT/VTT captions against Netflix & YouTube 42-character line limits, 17-20 CPS reading speed, and overlapping cue errors locally.',
    quickAnswer:
      'Broadcast and streaming platforms (Netflix, Amazon Prime, YouTube) reject subtitles exceeding 42 characters per line, 20 characters per second (CPS), or overlapping cue timestamps. Audit your SRT/VTT files locally here before delivery.',
    queryParams: { preset: 'subtitle-cps-reading-speed-checker', tab: 'qc' },
    howTo: [
      { name: 'Upload your SRT or VTT captions', text: 'Drop your subtitle file locally into browser memory.' },
      { name: 'Set platform CPS and line-length caps', text: 'Use 42 chars/line and 17-20 CPS for Netflix/broadcast compliance.' },
      { name: 'Fix flagged cues and export QC card', text: 'Resolve overlapping or overly fast cues and download a PNG QC summary.' },
    ],
    faq: [
      {
        q: 'What is a safe subtitle reading speed in CPS?',
        a: 'Netflix specifies up to 20 CPS for adult English programs and 17 CPS for children programs, with a maximum of 42 characters per line.',
      },
    ],
    articleHtml: makeTable(
      'Streaming platform subtitle QC benchmarks table',
      'Streaming & Broadcast Subtitle QC Benchmarks',
      'Standard timed-text delivery thresholds for professional captioning.',
      ['Platform / Standard', 'Max Chars / Line', 'Max Reading Speed (CPS)'],
      [
        ['Netflix (Adult English)', '42 chars', '20 CPS'],
        ['Netflix (Kids / European)', '42 chars', '17 CPS'],
        ['BBC / Broadcast UK', '37 - 42 chars', '15 - 17 CPS'],
      ]
    ),
    schemaMode: 'breadcrumb-only',
  },
];
