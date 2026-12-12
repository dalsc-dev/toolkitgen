import fs from 'node:fs';
import path from 'node:path';

const DATE_MODIFIED = '2026-12-11T00:00:00Z';

const CATEGORY_HUB_MAP = {
  'Display / Screen': '/category/display-screen',
  'Gaming / Input': '/category/gaming-input',
  'Audio / Sound': '/category/audio-sound',
  'Hardware / Diagnostics': '/category/hardware-diagnostics',
  'Crypto / Security': '/category/crypto-security',
};

const UPDATES_BATCH4_PART2 = {
  keyboard_latency_test: {
    name: 'Keyboard Latency & Scan Rate Test',
    title: 'Keyboard Latency & Scan Rate Test',
    description:
      'Measure keyboard key-press duration, shortest tap interval, estimated scan rate (Hz), and debounce jitter directly in your browser.',
    quickAnswer:
      'Measure your keyboard minimum key-press duration (keydown to keyup in milliseconds), shortest consecutive tap spacing, and estimated scan rate in Hertz using high-resolution DOM KeyboardEvent timestamps. Compare wired 1000 Hz mechanical, Hall-effect rapid-trigger, laptop scissor, and Bluetooth keyboards to spot sluggish matrix polling or chatter.',
    howTo: [
      {
        name: 'Click inside the test area so keyboard focus stays active',
        text: 'Ensure no browser extensions or IME text interceptors hijack key events, and close heavy background tabs that might delay main-thread event processing.',
      },
      {
        name: 'Tap keys as briskly and lightly as possible for 20 to 30 strokes',
        text: 'Lightly flick the edge of your spacebar, arrow keys, or primary gaming keys to produce ultra-short physical actuations that expose your keyboard minimum scan quantization.',
      },
      {
        name: 'Inspect minimum press duration and timestamp quantization steps',
        text: 'Watch the shortest keydown-to-keyup delta in milliseconds: a 125 Hz office keyboard quantizes durations into multiples of 8 ms, while a 1000 Hz gaming board resolves down to ~1–2 ms steps.',
      },
      {
        name: 'Test rapid alternating two-key bursts and repeat taps',
        text: 'Alternate two adjacent keys rapidly (for example, A and D) to evaluate how cleanly the keyboard matrix resolves fast simultaneous transitions without dropping presses.',
      },
      {
        name: 'Compare wired USB vs. 2.4 GHz wireless vs. Bluetooth modes',
        text: 'Switch connection modes on tri-mode keyboards and re-run 25 brisk taps to verify how much quantization and jitter Bluetooth power-saving adds compared to wired USB.',
      },
    ],
    faq: [
      {
        q: 'Can a browser measure exact physical switch actuation-to-USB latency?',
        a: 'No. Because a browser cannot sense the exact physical moment your finger touches a keycap without an external optical or microphone trigger, it cannot measure absolute finger-to-PC delay in milliseconds. Instead, a browser measures keydown-to-keyup minimum hold duration, timestamp quantization intervals (revealing effective scan/polling rate), and debounce chatter behavior.',
      },
      {
        q: 'How does minimum key-press duration estimate keyboard scan rate in Hertz?',
        a: 'If a keyboard firmware only scans its switch matrix or polls USB every 8 ms (125 Hz), every measured keydown-to-keyup interval clusters around integer multiples of 8 ms (8, 16, 24, 32 ms). Dividing 1000 ms by the smallest consistent quantization step (for example, 1000 / 8 ms = 125 Hz, or 1000 / 1 ms = 1000 Hz) estimates the board effective reporting cadence.',
      },
      {
        q: 'What is switch debounce delay and why does it affect keyboard latency?',
        a: 'Mechanical metal leaf contacts vibrate ("bounce") microscopically for 2 to 5 ms when closing. Keyboard firmware applies either eager debounce (reporting keydown instantly and ignoring bounces afterward—adding ~0 ms press delay) or defer debounce (waiting 5 to 15 ms to confirm stability before reporting keydown—adding measurable input lag). Optical and Hall-effect magnetic switches avoid metal bounce entirely.',
      },
      {
        q: 'What is key chatter and how do I spot it during a latency test?',
        a: 'Key chatter happens when an aging mechanical switch bounces longer than its firmware debounce window, causing a single physical key press to register two rapid keydown events separated by 10 to 40 ms. If you see involuntary double letters or sub-15 ms double triggers on one specific key, that switch leaf is oxidized or failing.',
      },
      {
        q: 'Why do Bluetooth keyboards often show noticeably coarser timing steps than wired USB?',
        a: 'Bluetooth LE HID keyboards conserve battery by grouping keystroke reports into 7.5 ms to 15 ms connection intervals (roughly 66–133 Hz) and entering sleep states after brief inactivity. For competitive gaming or fast rhythm games, wired USB or a dedicated 2.4 GHz receiver provides far tighter 1000 Hz timing.',
      },
      {
        q: 'Do 8000 Hz gaming keyboards feel faster than 1000 Hz boards in practice?',
        a: 'Stepping from 125 Hz (8 ms) to 1000 Hz (1 ms) saves up to 7 ms of worst-case polling wait. Stepping further from 1000 Hz (1 ms) to 8000 Hz (0.125 ms) saves at most 0.875 ms—smaller than human reaction variance—so switch actuation distance, rapid-trigger reset, and eager debounce firmware usually matter far more than 8 kHz USB marketing numbers.',
      },
      {
        q: 'Why does OS key repeat rate not change my single-tap latency measurement?',
        a: 'Operating system "Repeat delay" and "Repeat rate" settings only govern how fast a held-down key emits synthetic repeated characters while you hold it. Physical gaming response depends on hardware matrix scan rate, debounce algorithm, and USB polling rate, not OS character-repeat settings.',
      },
    ],
    related: [
      { id: 'nkey_rollover_tester', name: 'Keyboard Ghosting Test' },
      { id: 'keyboard_chatter_detector', name: 'Mechanical Keyboard Chatter Detector' },
      { id: 'mouse_polling_rate_hz', name: 'Mouse Polling Rate & Hz Jitter Test' },
    ],
    articleHtml: `
<h2>Keyboard Matrix Scanning, Debouncing &amp; USB Polling Explained</h2>
<p>Between pressing a keycap and seeing a character or movement appear on screen, every keyboard passes through four distinct electrical stages: <strong>physical switch actuation travel</strong>, <strong>row-column matrix scanning</strong> by the onboard microcontroller, <strong>contact debounce filtering</strong>, and <strong>USB HID or wireless packet polling</strong>. While a browser cannot attach a strain gauge to your physical keycap, inspecting <code>KeyboardEvent.timeStamp</code> intervals across brisk light taps directly reveals the timing granularity of the firmware and transport pipeline.</p>
<p>When you flick a key rapidly, your physical hold time varies continuously across trials (for example, 14.2 ms, 18.7 ms, 23.1 ms). A sluggish <strong>125 Hz</strong> keyboard snaps all those continuous human taps onto a rigid <code>8 ms</code> grid (<code>16 ms, 24 ms, 32 ms</code>), whereas a true <strong>1000 Hz</strong> board with eager debouncing preserves smooth <code>1 ms</code> granularity all the way down to brief ~10–15 ms flicks.</p>

<h2>Keyboard Architecture &amp; Typical Timing Characteristics</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Keyboard Category</th>
        <th class="px-4 py-3">Typical Polling / Scan</th>
        <th class="px-4 py-3">Debounce Method</th>
        <th class="px-4 py-3">Estimated Quantization Step</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Bluetooth LE Office / Portable</td>
        <td class="px-4 py-3">66 – 133 Hz</td>
        <td class="px-4 py-3">Defer (10–20 ms)</td>
        <td class="px-4 py-3">7.5 – 15.0 ms steps</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Standard Wired Membrane / Laptop</td>
        <td class="px-4 py-3">125 Hz</td>
        <td class="px-4 py-3">Defer (8–16 ms)</td>
        <td class="px-4 py-3">~8.0 ms steps</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Wired / 2.4 GHz Mechanical Gaming</td>
        <td class="px-4 py-3">1000 Hz</td>
        <td class="px-4 py-3">Eager or 5 ms Symmetrical</td>
        <td class="px-4 py-3">~1.0 – 2.0 ms steps</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Hall-Effect / Optical Rapid-Trigger</td>
        <td class="px-4 py-3">1000 – 8000 Hz</td>
        <td class="px-4 py-3">Contactless (near-zero bounce)</td>
        <td class="px-4 py-3">&lt; 1.0 ms (browser-timer floor)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Why Rapid-Trigger &amp; Eager Debounce Matter for Competitive Play</h2>
<p>In tactical shooters (counter-strafing) and rhythm games, release latency—the exact millisecond a key stops registering after your finger begins lifting—often matters more than initial press latency. Traditional mechanical switches must travel back past a fixed physical hysteresis reset point before firing <code>keyup</code>. Analog <strong>Hall-effect magnetic switches</strong> track continuous magnet height and trigger <code>keyup</code> within 0.1 mm of upward motion, producing dramatically shorter and tighter minimum press durations during brisk tap tests.</p>

<h2>Checking Firmware Settings When Scan Rate Looks Low</h2>
<p>If a 1000 Hz QMK/VIA or gaming keyboard measures unexpectedly chunky 8 ms or 16 ms intervals, inspect three quick settings: verify that the keyboard is not accidentally sitting in a 6-key BIOS/Mac compatibility switch mode, check companion software for an inflated "Debounce Time" slider (some hot-swap boards ship conservatively at 10–12 ms defer debounce to prevent chatter), and connect directly to a motherboard USB port instead of a daisy-chained monitor hub.</p>

<h2>Browser Measurement Scope &amp; Limitations</h2>
<ul>
  <li><strong>Relative Cadence vs. Absolute End-to-End Delay:</strong> Browser JavaScript measures elapsed time between received OS events—not physical finger contact time. Measuring absolute switch-to-USB latency requires an external high-speed camera or hardware electrical trigger rig.</li>
  <li><strong>Browser Timer Resolution:</strong> Security coarsening of <code>performance.now()</code> and main-thread event loop scheduling add small sub-millisecond to ~1 ms variance on desktop browsers, so interpret averages over 25+ strokes rather than a single outlier tap.</li>
  <li><strong>Pair With Rollover &amp; Chatter Tests:</strong> To complete a full keyboard health check, verify multi-key simultaneous chords in the <strong>Keyboard Ghosting Test</strong> and isolate flaky double-typing switches in the <strong>Chatter Detector</strong>.</li>
</ul>
`,
  },

  lufs_loudness_meter: {
    name: 'LUFS Loudness & True Peak Meter',
    title: 'LUFS Loudness & True Peak Meter',
    description:
      'Measure ITU-R BS.1770 integrated LUFS, short-term loudness, momentary loudness, and peak levels in your browser for YouTube and podcasts.',
    quickAnswer:
      'Analyze audio files or live microphone input in your browser for ITU-R BS.1770 / EBU R128 loudness metrics—including Momentary (400 ms), Short-Term (3 s), and Integrated LUFS alongside peak headroom. Check whether podcasts, YouTube videos, and music masters hit −14 LUFS or −16 LUFS targets locally without uploading private stems.',
    howTo: [
      {
        name: 'Load a local audio file (WAV, MP3, FLAC, M4A) or select live mic input',
        text: 'Choose a finished mix, podcast episode, or voiceover export from your computer. Decoding and K-weighting filters execute locally via Web Audio API without uploading audio.',
      },
      {
        name: 'Play or analyze the full program to measure Integrated LUFS',
        text: 'Integrated loudness evaluates the entire track with gating (−70 LUFS absolute gate and −10 LU relative gate) so quiet pauses do not skew overall speech or music loudness.',
      },
      {
        name: 'Watch Short-Term (3 s) and Momentary (400 ms) dynamics',
        text: 'Compare loud choruses or energetic voice segments against quieter intros to spot sudden jumps in Loudness Range (LRA) that make listeners reach for the volume knob.',
      },
      {
        name: 'Verify peak headroom (−1.0 to −2.0 dBTP recommended)',
        text: 'Ensure sample peaks and inter-sample peaks stay comfortably below 0 dBFS so lossy AAC/Opus/MP3 streaming encoders do not introduce harsh clipping distortion.',
      },
      {
        name: 'Match your export gain to your target platform standard',
        text: 'Aim near −14 LUFS for YouTube/Spotify, −16 LUFS for stereo podcasts (Apple Podcasts), −19 LUFS for mono podcasts, or −23/−24 LUFS for broadcast television.',
      },
    ],
    faq: [
      {
        q: 'What is the difference between LUFS, RMS, and dBFS peak level?',
        a: 'dBFS Peak measures the highest instantaneous digital sample voltage (with 0 dBFS as hard digital clipping), telling you nothing about perceived loudness. RMS averages signal power equally across all frequencies. LUFS (Loudness Units relative to Full Scale, standardized in ITU-R BS.1770-4 / EBU R128) applies a perceptual K-weighting filter—boosting upper-mid frequencies where human ears are most sensitive and rolling off deep sub-bass—plus silence gating to mirror real human perceived loudness.',
      },
      {
        q: 'What LUFS target should I master to for YouTube, Spotify, and podcasts?',
        a: 'YouTube normalizes loudness down to roughly −14 LUFS (it turns louder videos down but does not boost quiet ones). Spotify defaults to −14 LUFS (−1.0 dBTP, or −2.0 dBTP for loud masters), Apple Music Sound Check targets −16 LUFS, stereo podcasts generally target −16 LUFS (mono podcasts −19 LUFS), and European/US TV broadcast mandates −23 LUFS (EBU R128) or −24 LKFS (ATSC A/85).',
      },
      {
        q: 'What happens if I upload a −8 LUFS loud master to YouTube or Spotify?',
        a: 'Streaming platforms with loudness normalization enabled simply turn your track down by roughly 6 dB during playback so it matches −14 LUFS. Because your −8 LUFS master was heavily brickwall-limited before upload, it ends up sounding quieter and less punchy than a dynamic −12 to −14 LUFS master that preserved transient headroom.',
      },
      {
        q: 'Why does True Peak (dBTP) matter even when sample peaks sit at −0.1 dBFS?',
        a: 'Digital-to-analog converters (DACs) and lossy encoders (MP3, AAC, Opus) reconstruct continuous waveforms between discrete samples. Two adjacent samples at −0.2 dBFS can arc above +0.5 dBTP in the analog domain, causing audible clipping. Leaving −1.0 dBTP (or −1.5 to −2.0 dBTP for podcast MP3s) protects against inter-sample overs.',
      },
      {
        q: 'What is Loudness Gating in ITU-R BS.1770 Integrated LUFS?',
        a: 'Integrated LUFS uses two-stage gating over overlapping 400 ms blocks: first, an absolute gate drops blocks quieter than −70 LUFS (pure silence); second, a relative gate drops blocks more than 10 LU quieter than the ungated mean. That prevents a 30-second quiet fade-out or interview pause from artificially dragging down the measured speech loudness.',
      },
      {
        q: 'What is the difference between LUFS and LKFS?',
        a: 'They are functionally identical units—1 LUFS equals 1 LKFS equals 1 dB of loudness change. EBU R128 (Europe) and streaming platforms use the name LUFS (Loudness Units Full Scale), while ATSC A/85 and ITU-R BS.1770 (North American broadcast) use LKFS (Loudness, K-weighted, relative to Full Scale).',
      },
      {
        q: 'Does browser Web Audio K-weighting match a certified broadcast hardware meter?',
        a: 'ITU-R BS.1770 biquad K-weighting filters and 400 ms / 3 s sliding windows implemented in 32-bit float Web Audio agree closely (typically within ±0.2 to ±0.5 LU) with studio plugins for standard 48 kHz mixes. For strict television broadcast delivery sign-off requiring 4× oversampled True Peak certification, verify final masters in your DAW loudness suite.',
      },
    ],
    related: [
      { id: 'mic_spectrum_analyzer', name: 'Microphone Frequency Analyzer' },
      { id: 'noise_dosimeter_test', name: 'Noise Level Meter (Decibels)' },
      { id: 'audio_latency_loopback', name: 'Audio Round-Trip Latency Tester' },
    ],
    articleHtml: `
<h2>ITU-R BS.1770 K-Weighting &amp; Why LUFS Replaced Peak Metering</h2>
<p>Traditional studio peak meters measure only waveform ceiling (<code>dBFS</code>)—which tells engineers how close a signal is to digital clipping, but fails completely to predict how loud two tracks sound side by side. A dynamic acoustic piano piece peaking at <code>−1 dBFS</code> can sound drastically quieter than a compressed voiceover peaking at <code>−6 dBFS</code>. To solve broadcast volume jumps and the "loudness war," the International Telecommunication Union published <strong>ITU-R BS.1770</strong> (adopted globally as <strong>EBU R128</strong> and <strong>ATSC A/85</strong>), defining perceptual loudness in <strong>LUFS</strong>.</p>
<p>Calculating LUFS passes audio through a two-stage <strong>K-weighting filter</strong>: first, a high-shelf boost (+4 dB above ~1.5 kHz) modeling the acoustic head-diffraction resonance of the human head; second, a gentle high-pass roll-off below ~100 Hz modeling reduced human sensitivity to deep sub-bass. Mean-square energy is then integrated across three time windows—<strong>Momentary (400 ms)</strong>, <strong>Short-Term (3 s)</strong>, and two-stage gated <strong>Integrated (full program)</strong>—yielding an objective loudness score via <code>LUFS = −0.691 + 10 × log10(Σ w_i · z_i)</code>.</p>

<h2>Platform Loudness &amp; Peak Headroom Standards (2026 Reference)</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Platform / Standard</th>
        <th class="px-4 py-3">Target Integrated Loudness</th>
        <th class="px-4 py-3">Recommended Max Peak</th>
        <th class="px-4 py-3">Normalization Behavior</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">YouTube</td>
        <td class="px-4 py-3">−14.0 LUFS</td>
        <td class="px-4 py-3">−1.0 dBTP</td>
        <td class="px-4 py-3">Attenuates louder videos; does not boost quieter ones</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Spotify (Normal mode)</td>
        <td class="px-4 py-3">−14.0 LUFS</td>
        <td class="px-4 py-3">−1.0 dBTP (−2.0 if loud)</td>
        <td class="px-4 py-3">Adjusts both down and up (with limiter on boost)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Apple Music / Apple Podcasts</td>
        <td class="px-4 py-3">−16.0 LUFS (stereo)</td>
        <td class="px-4 py-3">−1.0 dBTP</td>
        <td class="px-4 py-3">Sound Check aligns album/track loudness near −16 LUFS</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Mono Spoken-Word Podcasts</td>
        <td class="px-4 py-3">−19.0 LUFS (AES TD1008)</td>
        <td class="px-4 py-3">−1.5 to −2.0 dBTP</td>
        <td class="px-4 py-3">Matches perceived loudness of −16 LUFS stereo playback</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Broadcast TV (EBU R128 / ATSC A/85)</td>
        <td class="px-4 py-3">−23.0 LUFS / −24.0 LKFS</td>
        <td class="px-4 py-3">−1.0 dBTP (−2.0 US TV)</td>
        <td class="px-4 py-3">Strict ±0.5 to ±1.0 LU delivery compliance</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Managing Loudness Range (LRA) for Spoken Word vs. Music</h2>
<p>Integrated LUFS tells you average loudness, while <strong>Loudness Range (LRA, in LU)</strong> reveals the gap between your quietest and loudest passages (excluding the bottom 10% and top 5%). For YouTube tutorials, voiceovers, and podcasts listened to in cars or noisy commutes, keeping Short-Term readings steady within a tight <strong>4 to 7 LU</strong> range ensures every sentence stays effortlessly audible without blasting listeners on laughter or plosives. Cinematic scores and orchestral recordings naturally span <strong>10 to 18+ LU</strong> to preserve emotional contrast.</p>

<h2>Browser Metering Scope &amp; Limitations</h2>
<ul>
  <li><strong>Sample Rate Filter Precision:</strong> ITU-R BS.1770-4 published standard biquad coefficients specifically for 48 kHz audio; at 44.1 kHz, standard coefficient recalculation keeps error negligible, though studio DAW plugins remain the final authority for legal TV broadcast QC.</li>
  <li><strong>Sample Peak vs. 4× Oversampled True Peak:</strong> Basic Web Audio peak meters detect digital sample peaks (<code>dBFS</code>); inter-sample peaks can exceed sample peaks by 0.5 to 1.5 dB, so always leave at least <code>−1.0 to −1.5 dB</code> of headroom before exporting MP3/AAC files.</li>
  <li><strong>Local Processing Only:</strong> Audio files decode completely in browser memory via <code>AudioContext.decodeAudioData()</code> and never leave your machine.</li>
</ul>
`,
  },

  webgpu_vram_thermal_check: {
    name: 'WebGPU VRAM & Thermal Stress Test',
    title: 'WebGPU VRAM & Thermal Stress Test',
    description:
      'Stress test WebGPU compute shaders, VRAM buffer allocation ceilings, and sustained GPU thermal stability directly in Chrome or Edge.',
    quickAnswer:
      'Benchmark modern graphics cards directly in the browser using native WebGPU compute pipelines (WGSL), buffer allocation probes, and sustained shader throughput tracking. Verify adapter limits (maxBufferSize), detect VRAM allocation pressure, and spot thermal clock throttling over multi-minute compute runs without downloading gigabyte native stress suites.',
    howTo: [
      {
        name: 'Open in a WebGPU-enabled browser (Chrome, Edge, or Safari 26+)',
        text: 'Confirm WebGPU adapter initialization succeeds and inspect reported hardware limits such as maxBufferSize, maxStorageBufferBindingSize, and compute workgroup dimensions.',
      },
      {
        name: 'Start with a conservative VRAM buffer size and shader load',
        text: 'Allocate a modest test buffer first (for example, 128 MB to 512 MB) before stepping higher so integrated GPUs and laptops with shared RAM do not stall the OS compositor.',
      },
      {
        name: 'Record initial compute throughput and frame pacing',
        text: 'Log cold-start performance during the first 30 seconds while boost clocks are cool and steady.',
      },
      {
        name: 'Sustain load for 5 to 10 minutes to expose thermal throttling',
        text: 'Observe whether compute completion times stretch upward or stutter rhythmically as heatsinks, vapor chambers, or laptop fans hit thermal saturation.',
      },
      {
        name: 'Stop promptly if you notice artifacts or a WebGPU device-lost event',
        text: 'Release allocated GPU buffers cleanly when done—a GPU device-lost warning or visual corruption under moderate load often flags unstable VRAM overclocks or outdated drivers.',
      },
    ],
    faq: [
      {
        q: 'Why can WebGPU not display my exact total physical GPU VRAM (e.g., 12 GB vs. 24 GB)?',
        a: 'To protect users against hardware fingerprinting and prevent web pages from crashing the operating system by exhausting all video memory, the W3C WebGPU specification intentionally omits raw total VRAM queries. Instead, adapters expose safe per-allocation ceilings such as maxBufferSize (often capped around 256 MB to 4 GB depending on OS and driver) and maxStorageBufferBindingSize.',
      },
      {
        q: 'How is a WebGPU compute stress test different from a traditional WebGL test?',
        a: 'WebGL is built around legacy OpenGL ES graphics draw calls (vertex and fragment shaders) with significant single-thread CPU driver overhead. WebGPU speaks directly to modern Vulkan, Direct3D 12, and Metal backends using WGSL compute shaders—allowing massively parallel memory-bandwidth and ALU stress workloads closer to real AI inference and 3D rendering.',
      },
      {
        q: 'Why did WebGPU report "adapter unavailable" or fail to initialize in my browser?',
        a: 'Common causes include using an older browser version, running with Hardware Acceleration turned off in browser settings, using a Linux configuration where Vulkan/WebGPU flags are still disabled, or running inside a headless/virtualized GPU environment without Vulkan/D3D12 support.',
      },
      {
        q: 'What happens if I allocate too much VRAM in the browser on an integrated GPU?',
        a: 'Laptops with Apple Silicon unified memory or Intel/AMD integrated graphics share system RAM with the GPU. Over-allocating huge storage buffers can trigger OS memory compression, browser tab termination, or a recoverable WebGPU GPUDevice.lost event—which is why stepping buffer sizes upward gradually is good practice.',
      },
      {
        q: 'Can a WebGPU stress test expose unstable GPU memory (VRAM) overclocks?',
        a: 'Sustained high-bandwidth compute buffer sweeps heat GDDR6/GDDR6X memory modules rapidly and can trigger browser device-lost resets, NaN calculation mismatches, or visual artifacts on aggressive overclocks. However, because browser sandboxes cap total allocation size, always pair with dedicated native VRAM diagnostics if testing an entire 16–24 GB card.',
      },
      {
        q: 'How do I force my dual-GPU Windows laptop to test the discrete NVIDIA or AMD card?',
        a: 'When requesting a WebGPU adapter with powerPreference: "high-performance", browsers ask the OS for the discrete GPU—but Windows power settings sometimes override that hint. Open Windows Settings -> System -> Display -> Graphics, select Chrome or Edge, and assign High Performance manually.',
      },
      {
        q: 'Is running a 5- to 10-minute WebGPU compute test safe for my graphics card?',
        a: 'Modern GPUs enforce hardware thermal and current protection in silicon firmware, stepping clocks down well before damage occurs. Still, keep laptop vents unobstructed on a hard surface, avoid leaving stress loops unattended for hours, and stop immediately if drivers crash or screen artifacts appear.',
      },
    ],
    related: [
      { id: 'gpu_thermal_throttling_test', name: 'Browser GPU Stress & Thermal Test' },
      { id: 'compute_pressure_monitor', name: 'Compute Pressure CPU Monitor' },
      { id: 'battery_discharge_monitor', name: 'Battery Discharge & Drain Curve Monitor' },
    ],
    articleHtml: `
<h2>WebGPU Compute Pipelines, WGSL &amp; Memory Bandwidth Stress</h2>
<p>Unlike WebGL—which emulates graphics-only OpenGL ES 3.0 pipelines—the <strong>W3C WebGPU API</strong> exposes general-purpose <strong>GPU compute shaders (WGSL)</strong> directly on top of Direct3D 12 (Windows), Metal (macOS/iOS), and Vulkan (Linux/Android). Dispatching dense compute workgroups across large <code>GPUBuffer</code> storage arrays pushes both arithmetic logic units (FP32 ALUs) and GDDR/LPDDR memory controllers far more efficiently than drawing triangles alone, exposing power limits and thermal soak behavior quickly inside a single browser tab.</p>
<p>Sustained performance stability is quantified cleanly via the <strong>Thermal Stability Ratio</strong>: <code>Stability (%) = (Sustained Throughput at Minute 5–10 / Peak Cold Throughput) × 100</code>. Healthy desktop cooling towers hold <code>92%–100%</code>, slim ultrabooks commonly settle around <code>75%–88%</code>, and clogged or paste-degraded coolers sag below <code>70%</code> or oscillate rhythmically as firmware repeatedly trips its thermal junction target.</p>

<h2>WebGPU Adapter Capabilities &amp; Thermal Behavior Reference</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Hardware Class</th>
        <th class="px-4 py-3">Typical Backend</th>
        <th class="px-4 py-3">Typical maxBufferSize</th>
        <th class="px-4 py-3">Expected 10-Min Thermal Curve</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Desktop Discrete GPU (NVIDIA / AMD)</td>
        <td class="px-4 py-3">D3D12 / Vulkan</td>
        <td class="px-4 py-3">1 GB – 4 GB per buffer</td>
        <td class="px-4 py-3">Flat 92%–100% after 60 s boost settle</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Apple Silicon (M-Series Unified)</td>
        <td class="px-4 py-3">Metal</td>
        <td class="px-4 py-3">1 GB – 4 GB per buffer</td>
        <td class="px-4 py-3">Flat on Pro/Max fans; gentle 15%–25% taper on fanless Air</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Thin Windows Laptop (iGPU / dGPU)</td>
        <td class="px-4 py-3">D3D12</td>
        <td class="px-4 py-3">256 MB – 2 GB per buffer</td>
        <td class="px-4 py-3">75%–88% normal; &lt;70% flags dust/airflow restriction</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Mobile Flagship SoC</td>
        <td class="px-4 py-3">Vulkan / Metal</td>
        <td class="px-4 py-3">256 MB – 1 GB per buffer</td>
        <td class="px-4 py-3">Reaches passive thermal soak in 2–4 min (60%–75%)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Understanding GPU Device-Lost Errors &amp; OS Watchdog Timeouts (TDR)</h2>
<p>Windows enforces a kernel graphics safety timer called <strong>Timeout Detection and Recovery (TDR)</strong>, defaulting to <strong>2 seconds</strong>. If a single massive compute dispatch locks the GPU shader queue for more than 2 seconds without yielding, Windows resets the graphics driver and fires a WebGPU <code>device.lost</code> event—even on a healthy card. Well-designed browser stress tools break workloads into short sub-50 ms command submissions so your desktop remains responsive while GPU utilization stays continuously saturated.</p>

<h2>Browser Sandbox Scope &amp; Limitations</h2>
<ul>
  <li><strong>Sandboxed Memory Limits:</strong> WebGPU restricts individual buffer sizes and hides total physical VRAM capacity for security, so this tool cannot scan every single physical byte of a 24 GB graphics card.</li>
  <li><strong>No Direct °C or Wattage Telemetry:</strong> Browsers do not expose GPU die temperature, memory junction temperature, or fan RPM; pair with native OS monitors (such as HWiNFO64, Task Manager Performance, or macOS Activity Monitor) whenever diagnosing suspected overheating.</li>
  <li><strong>Stop on Artifacts:</strong> Halt stress runs immediately if you see flickering blocks, corrupted textures, or repeated driver resets, and verify clean GPU drivers and stock clock settings.</li>
</ul>
`,
  },

  battery_discharge_monitor: {
    name: 'Battery Discharge & Drain Monitor',
    title: 'Battery Discharge & Drain Monitor',
    description:
      'Track laptop or Android battery percentage drop, live drain rate (%/hr), and remaining runtime curve in your browser locally.',
    quickAnswer:
      'Monitor your laptop or mobile device live battery percentage, discharge rate (percent per hour), charging velocity, and estimated time remaining directly in Chromium browsers via the W3C Battery Status API. Compare idle vs. high-brightness or CPU/GPU load drain curves locally to diagnose background power hogs and aging lithium-ion cells.',
    howTo: [
      {
        name: 'Open on a Chromium browser (Chrome, Edge, Brave, Opera) on battery',
        text: 'Unplug your AC power adapter so the device enters active discharge mode—note that Firefox and Safari intentionally omit the Battery Status API for privacy.',
      },
      {
        name: 'Record a 10- to 15-minute baseline at your normal screen brightness',
        text: 'Let the logger capture at least two to three 1% integer battery ticks so it can compute a clean real-world drain rate in %/hour rather than noisy short-term estimates.',
      },
      {
        name: 'Compare idle screen-on drain against active workload drain',
        text: 'Log a quiet reading session first, then run video playback or a GPU/CPU task to isolate whether your display backlight, browser tabs, or discrete GPU drives the biggest jump in %/hr.',
      },
      {
        name: 'Watch for sudden percentage cliffs (e.g., 25% dropping straight to 5%)',
        text: 'Abrupt multi-percent drops under moderate load point to elevated internal battery resistance or an uncalibrated battery fuel-gauge controller.',
      },
      {
        name: 'Cross-check full-charge Wh capacity with OS battery diagnostics',
        text: 'If drain stays unusually fast even at idle, run powercfg /batteryreport (Windows) or inspect System Information -> Power (macOS) to check design vs. full-charge capacity wear.',
      },
    ],
    faq: [
      {
        q: 'Why does the Battery Discharge Monitor say "Battery API not supported" in Firefox or Safari?',
        a: 'Mozilla Firefox removed navigator.getBattery() in 2017 and Apple WebKit (Safari and all iOS browsers) never implemented it due to cross-site privacy fingerprinting concerns. Desktop and Android Chromium browsers (Google Chrome, Microsoft Edge, Brave, Samsung Internet) continue supporting the W3C Battery Status API over HTTPS.',
      },
      {
        q: 'Why does my battery percentage take several minutes to update or move in 1% steps?',
        a: 'Operating systems and Chromium round battery level readings to discrete 1% increments (0.01 steps) and throttle event frequency to reduce fingerprinting precision. Measuring across at least 10 to 20 minutes—spanning multiple 1% transitions—smooths out rounding error and produces an accurate %/hour drain curve.',
      },
      {
        q: 'What is a healthy laptop battery drain rate in percent per hour (%/hr)?',
        a: 'During light web browsing or document editing at 40%–50% screen brightness, a modern efficient ultrabook typically drains 8% to 14% per hour (roughly 7 to 12 hours of runtime). Gaming laptops with active discrete GPUs often draw 25% to 50%+ per hour on battery. Idle drain above 20%/hr with nothing open usually signals a runaway background app or a discrete GPU stuck awake.',
      },
      {
        q: 'How can I estimate real Wattage draw from a %/hr battery drain rate?',
        a: 'Multiply your fractional hourly drain rate by your laptop battery capacity in Watt-hours (Wh): Power (W) = (% per hour / 100) × Battery Wh. For example, losing 15% per hour on a 60 Wh battery equals roughly 9.0 Watts of average system draw.',
      },
      {
        q: 'Why does an older laptop suddenly shut down at 20% or 30% battery remaining?',
        a: 'As lithium-ion cells age past 500–800 charge cycles, internal electrical resistance rises. Under a sudden CPU or GPU power spike, battery voltage sags momentarily below the motherboard cutoff threshold (for example, 3.0 V per cell), forcing an instant protective shutdown even though the fuel gauge still reported 25% capacity.',
      },
      {
        q: 'Does keeping a laptop plugged in at 100% all day accelerate battery wear?',
        a: 'Holding lithium-ion cells continuously at 100% state of charge (~4.2 V/cell) combined with warm chassis temperatures accelerates calendar aging over months. Most modern Windows, macOS, and Linux laptops include a built-in charge-limit setting (capping plugged-in charging at 80%) that dramatically extends multi-year battery health.',
      },
      {
        q: 'Can this browser tool read exact battery cycle count or chemical health percentage?',
        a: 'No. The W3C Battery Status API exposes only charging status (boolean), charge level (0.0–1.0), chargingTime, and dischargingTime. To view exact cycle count and design vs. full-charge mWh capacity, run powercfg /batteryreport on Windows, check System Settings -> Battery Health on macOS, or run upower -i on Linux.',
      },
    ],
    related: [
      { id: 'compute_pressure_monitor', name: 'Compute Pressure CPU Monitor' },
      { id: 'gpu_thermal_throttling_test', name: 'Browser GPU Stress & Thermal Test' },
      { id: 'webgpu_vram_thermal_check', name: 'WebGPU VRAM & Thermal Stress Test' },
    ],
    articleHtml: `
<h2>How the W3C Battery Status API Tracks Live Power Drain</h2>
<p>Battery life ratings on laptop spec sheets assume dim screens and carefully tuned local video loops that rarely resemble real-world browser workloads. Using the <strong>W3C Battery Status API</strong> (<code>navigator.getBattery()</code>), this monitor subscribes directly to OS battery state transitions (<code>levelchange</code>, <code>chargingchange</code>, and <code>dischargingtimechange</code>) to plot a clean time-series discharge curve right inside Chromium.</p>
<p>Converting percentage loss into approximate system wattage makes cross-device comparisons intuitive: <code>Average Power (W) = (Δ% / Δhours) × (Current Full Capacity Wh / 100)</code>. On a typical <strong>60 Wh</strong> ultrabook battery, every <strong>10% per hour</strong> of drain represents <strong>6 Watts</strong> of total platform consumption across CPU, display backlight, Wi-Fi radio, SSD, and memory.</p>

<h2>Typical Laptop &amp; Mobile Discharge Rate Reference</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Workload Profile</th>
        <th class="px-4 py-3">Typical Drain (%/hr)</th>
        <th class="px-4 py-3">Approx. Draw (60 Wh Laptop)</th>
        <th class="px-4 py-3">Expected Runtime</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Idle / Light Reading (40% brightness)</td>
        <td class="px-4 py-3">6% – 11% / hr</td>
        <td class="px-4 py-3">3.6 – 6.6 W</td>
        <td class="px-4 py-3">9 – 16 hours</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Mixed Web Browsing + Video Calls</td>
        <td class="px-4 py-3">14% – 22% / hr</td>
        <td class="px-4 py-3">8.4 – 13.2 W</td>
        <td class="px-4 py-3">4.5 – 7 hours</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">High Brightness 120–240 Hz + Heavy Tabs</td>
        <td class="px-4 py-3">22% – 35% / hr</td>
        <td class="px-4 py-3">13 – 21 W</td>
        <td class="px-4 py-3">3 – 4.5 hours</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Discrete GPU Gaming / 3D Rendering</td>
        <td class="px-4 py-3">45% – 85%+ / hr</td>
        <td class="px-4 py-3">27 – 50+ W</td>
        <td class="px-4 py-3">1 – 2 hours</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Isolating Hidden Power Drains With Controlled 15-Minute Comparisons</h2>
<p>When a laptop suddenly loses half its usual battery life, systematic A/B isolation finds the culprit fast. Run a 15-minute baseline at 40% brightness with only this tab open, then test three high-impact toggles one at a time: lowering screen refresh rate from 144–240 Hz down to 60 Hz (often saves 2–4 W on high-refresh gaming panels), checking Task Manager or Activity Monitor for a background app keeping your NVIDIA/AMD discrete GPU awake (an awake dGPU idles at 8–15 W by itself), and dimming an OLED or high-nit Mini-LED screen from 100% down to 50%.</p>

<h2>Browser Compatibility &amp; Measurement Limitations</h2>
<ul>
  <li><strong>Chromium-Only API Support:</strong> <code>navigator.getBattery()</code> works in Chrome, Edge, Brave, Opera, and Android Chromium browsers; Firefox and Safari intentionally block it for privacy.</li>
  <li><strong>Integer Percentage Quantization:</strong> Because OS telemetry rounds levels to 1% steps, short 2-minute observations can look completely flat (0%/hr) or artificially steep; wait for at least 3–5% total drop for stable hourly trend lines.</li>
  <li><strong>OS-Level Health Diagnostics:</strong> Browser APIs cannot read battery cycle count, cell voltage balance, or swelling risk—always use built-in OS battery health tools and discontinue charging immediately if a device chassis begins bulging.</li>
</ul>
`,
  },

  offline_qr_airgap: {
    name: 'Air-Gapped Animated QR Transfer',
    title: 'Air-Gapped Animated QR Transfer',
    description:
      'Transfer text, keys, or small files between air-gapped offline devices using animated fountain-style QR codes in your browser locally.',
    quickAnswer:
      'Send text snippets, configuration files, or small payloads across completely air-gapped devices using animated multi-frame QR codes scanned by a receiving camera—no Wi-Fi, Bluetooth, USB cables, or cloud relays required. Runs locally in browser memory after initial page load; encrypt sensitive secrets before encoding onto a visible screen.',
    howTo: [
      {
        name: 'Open the tool on both the sending screen and receiving camera device',
        text: 'Load the page on both devices (you can even disconnect network interfaces or switch to Airplane Mode once loaded) so data moves solely as optical QR frames.',
      },
      {
        name: 'Enter your text or select a small file on the sending device',
        text: 'Keep payloads compact (under a few dozen kilobytes works briskly) and choose an error-correction level and chunk size matched to your camera sharpness.',
      },
      {
        name: 'Tune frame rate and QR density for clean camera lock',
        text: 'Start around 4 to 8 frames per second with medium QR density (Version 10–15) so autofocus smartphone or laptop webcams capture every chunk reliably without motion blur.',
      },
      {
        name: 'Point the receiving camera squarely at the animated QR sequence',
        text: 'Hold steady in even lighting without overhead screen glare and watch the chunk progress bar collect and reassemble every indexed packet automatically.',
      },
      {
        name: 'Verify checksum integrity and save or copy the reassembled payload',
        text: 'Confirm all frames completed cleanly with matching integrity checks, then clear the screen promptly if transferring sensitive credentials or recovery material.',
      },
    ],
    faq: [
      {
        q: 'How much data can realistically be transferred via animated QR codes?',
        a: 'A single medium-density QR code comfortably carries 150 to 400 bytes for reliable webcam scanning. At 6 frames per second with ~250 bytes per frame, optical QR transfer achieves roughly 1.2 to 1.5 KB/second—making it ideal for PGP keys, SSH public keys, JSON configs, signed hardware-wallet transactions, and short text files up to ~50–100 KB, while impractical for multi-megabyte videos.',
      },
      {
        q: 'Why does lowering QR density and frame rate often speed up total transfer time?',
        a: 'Dense Version 35–40 QR codes cram tiny 2-pixel modules that blur under modest webcam autofocus or slight hand shake, causing 80% of frames to fail decoding. Using smaller, bolder QR modules (150–300 bytes per frame) at 5 to 8 fps lets the camera decode nearly every frame on the first pass—completing faster overall.',
      },
      {
        q: 'What is the advantage of air-gapped optical QR transfer over USB flash drives or Bluetooth?',
        a: 'USB thumb drives and wireless radios expose complex bidirectional OS kernel drivers (USB HID/mass-storage stacks, Bluetooth firmware) that can carry malware or leak data across security boundaries. Optical QR transfer is strictly unidirectional (one-way light emission from screen to camera) and human-inspectable.',
      },
      {
        q: 'How do multi-frame QR transfers handle missed frames during scanning?',
        a: 'Indexed chunk protocols label every QR frame (for example, Frame 4 of 18 plus a payload hash) and loop continuously so the receiver simply waits for any missed index on the next cycle. Advanced fountain-code variants (like Luby Transform / UR) mix chunks mathematically so any sufficient subset of captured frames reconstructs the full file.',
      },
      {
        q: 'Should I encrypt sensitive passwords or private files before displaying them as QR codes?',
        a: 'Yes. Remember that an animated QR code is visible optical data: anyone physically behind you, security cameras, or a compromised screen-recording process could capture the frames. Encrypt sensitive payloads first with strong authenticated encryption (such as AES-256-GCM) so even captured QR frames remain unreadable ciphertext without the passphrase.',
      },
      {
        q: 'Why does QR Error Correction Level (L, M, Q, H) affect chunk size?',
        a: 'QR codes embed Reed-Solomon error correction parity bytes: Level L recovers ~7% damage, Level M ~15%, Level Q ~25%, and Level H ~30%. On crisp backlit monitors, Level L or M maximizes payload bytes per frame while keeping modules large and easy for cameras to lock onto.',
      },
      {
        q: 'Why will my receiving webcam not decode the animated QR code on an OLED or glossy screen?',
        a: 'Glossy screen reflections, aggressive display PWM flicker bands, low screen contrast, or holding the camera too close (closer than minimum autofocus distance, typically 12–20 cm) break QR finder-pattern detection. Tilt the screen slightly away from overhead lamps, raise brightness to 60%–80%, and keep a clean white quiet-zone border around the QR square.',
      },
    ],
    related: [
      { id: 'aes_gcm_vault_local', name: 'File Protection Utility' },
      { id: 'airdrop_web_universal', name: "Universal 'AirDrop' (P2P WebRTC)" },
      { id: 'password_strength_visual_analyzer', name: 'Password Strength Visual Analyzer' },
    ],
    articleHtml: `
<h2>How Unidirectional Optical QR Air-Gap Transfer Works</h2>
<p>High-security engineers, cryptocurrency cold-storage users, and offline system administrators often need to move a small signed payload, SSH key, or encrypted configuration across a strict <strong>air gap</strong>—between two machines that share no Wi-Fi, no Ethernet, no Bluetooth, and no untrusted USB flash drives. Encoding binary or UTF-8 data into a looping sequence of indexed <strong>ISO/IEC 18004 QR codes</strong> turns any display into a one-way optical transmitter and any phone or laptop webcam into an isolated receiver.</p>
<p>Each payload is split into fixed-size chunks, wrapped with Base64/alphanumeric framing, a sequence index (<code>i / N</code>), and an integrity digest, then rendered sequentially with <strong>Reed-Solomon error correction</strong>. Because the data link is strictly one-way (photons leaving screen → camera sensor), no bidirectional protocol handshake occurs and the transmitting machine remains physically isolated from network responses.</p>

<h2>QR Density, Frame Rate &amp; Effective Throughput Guide</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Preset Profile</th>
        <th class="px-4 py-3">Approx. Bytes / Frame</th>
        <th class="px-4 py-3">Frame Rate</th>
        <th class="px-4 py-3">Best Use Case</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">High Reliability (Laptop Webcams)</td>
        <td class="px-4 py-3">120 – 200 B</td>
        <td class="px-4 py-3">3 – 5 fps</td>
        <td class="px-4 py-3">720p fixed-focus webcams, dim rooms, short keys</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Balanced (Modern Smartphones)</td>
        <td class="px-4 py-3">250 – 400 B</td>
        <td class="px-4 py-3">6 – 10 fps</td>
        <td class="px-4 py-3">Autofocus phone cameras, configs &amp; signed JSON (1–30 KB)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">High Density (Tripod / Sharp Glass)</td>
        <td class="px-4 py-3">500 – 800 B</td>
        <td class="px-4 py-3">8 – 12 fps</td>
        <td class="px-4 py-3">Steady macro mount, larger text or encrypted blobs (up to ~100 KB)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Optimizing Lighting, Quiet Zones &amp; Camera Lock Speed</h2>
<p>Optical QR scanning bottlenecks almost always stem from optics rather than CPU decoding speed. Always maintain a bright, uninterrupted white <strong>quiet zone</strong> (at least 4 module widths wide) around all four edges of the QR matrix so the decoder locates the three corner finder squares instantly. Avoid Night Shift warm yellow tints or dark-mode inverted QR codes—high-contrast black modules on a crisp neutral white card decode dramatically faster across every mobile and desktop camera sensor.</p>

<h2>Security &amp; Practical Limitations</h2>
<ul>
  <li><strong>Encrypt Sensitive Data First:</strong> Optical air-gapping blocks network attack vectors, not shoulder-surfing or nearby CCTV cameras. Wrap private keys or confidential notes in authenticated AES-GCM encryption before encoding if operating in a shared room.</li>
  <li><strong>Practical Payload Ceiling:</strong> At ~1–4 KB/s effective throughput, animated QR is ideal for keys, certificates, signed transactions, and small documents (&lt;100 KB). For multi-megabyte local transfers when both devices can share a network, use peer-to-peer WebRTC transfer instead.</li>
  <li><strong>Offline Execution Note:</strong> All chunking, QR rendering, and camera scanning execute locally inside browser JavaScript and Canvas memory after the page has loaded; for strict air-gapped workflows, load once, disable radios, and clear browser memory after transfer.</li>
</ul>
`,
  },
};

function stripHtml(html) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function countWords(str) {
  const s = stripHtml(str || '');
  return s ? s.split(/\s+/).length : 0;
}

const toolsDir = path.resolve('src/content/tools');

for (const [slug, upd] of Object.entries(UPDATES_BATCH4_PART2)) {
  const filePath = path.join(toolsDir, `${slug}.json`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  if (!data.contentPrev) {
    data.contentPrev = data.articleHtml || '';
  }
  data.name = upd.name;
  data.title = upd.title;
  data.description = upd.description;
  data.quickAnswer = upd.quickAnswer;
  data.howTo = upd.howTo;
  data.faq = upd.faq;
  data.related = upd.related;
  data.articleHtml = upd.articleHtml.trim() + '\n';
  data.dateModified = DATE_MODIFIED;
  data.version = 2;
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

const BATCH4_SLUGS = [
  'monitor_refresh_tester',
  'monitor_backlight_bleed',
  'dead_pixel_check',
  'dead_pixel_strobe',
  'mouse_polling_rate_hz',
  'keyboard_latency_test',
  'lufs_loudness_meter',
  'webgpu_vram_thermal_check',
  'battery_discharge_monitor',
  'offline_qr_airgap',
];

const report = [];
let hasFailure = false;

console.log('\n=== BATCH 4 QUALITY VALIDATION ===');
for (const slug of BATCH4_SLUGS) {
  const filePath = path.join(toolsDir, `${slug}.json`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  const metaTitle = `${data.name} | Toolkit Gen`;
  const qaWords = countWords(data.quickAnswer);
  const howToWords = (data.howTo || []).reduce((acc, s) => acc + countWords(s.name) + countWords(s.text), 0);
  const faqWords = (data.faq || []).reduce((acc, f) => acc + countWords(f.q) + countWords(f.a), 0);
  const artWords = countWords(data.articleHtml);
  const totalWords = qaWords + howToWords + faqWords + artWords;

  const badRelated = [];
  for (const rel of data.related || []) {
    const rp = path.join(toolsDir, `${rel.id}.json`);
    if (!fs.existsSync(rp)) {
      badRelated.push(`${rel.id}(missing)`);
    } else {
      const rj = JSON.parse(fs.readFileSync(rp, 'utf8'));
      if (rj.noindex) badRelated.push(`${rel.id}(noindex)`);
    }
  }

  const issues = [];
  if (metaTitle.length > 60) issues.push(`meta_title=${metaTitle.length}c (>60)`);
  if (data.description.length > 155) issues.push(`desc=${data.description.length}c (>155)`);
  if (qaWords < 40 || qaWords > 60) issues.push(`qa=${qaWords}w (40-60)`);
  if (data.howTo.length < 4 || data.howTo.length > 7) issues.push(`howTo=${data.howTo.length}`);
  if (data.faq.length < 5 || data.faq.length > 8) issues.push(`faq=${data.faq.length}`);
  if (totalWords < 1200 || totalWords > 1800) issues.push(`totalWords=${totalWords} (1200-1800)`);
  if (badRelated.length) issues.push(`badRelated=${badRelated.join(',')}`);
  if (typeof data.contentPrev !== 'string' || !data.contentPrev.length) issues.push('invalid contentPrev');
  if (data.version !== 2) issues.push(`version=${data.version}`);

  if (issues.length) hasFailure = true;

  console.log(
    `${issues.length ? 'FAIL' : 'PASS'} | ${slug.padEnd(28)} | title:${String(metaTitle.length).padStart(2)}c | desc:${String(data.description.length).padStart(3)}c | qa:${String(qaWords).padStart(2)}w | howTo:${data.howTo.length} | faq:${data.faq.length} | words:${totalWords}${issues.length ? ' | ISSUES: ' + issues.join('; ') : ''}`,
  );

  report.push({
    slug,
    meta_title: metaTitle,
    meta_description: data.description,
    word_count: totalWords,
    answer_block: data.quickAnswer,
    content_html: data.articleHtml,
    faq_json: data.faq,
    schema_json: {
      types: ['WebApplication', 'HowTo', 'FAQPage', 'BreadcrumbList'],
      url: `https://toolkitgen.com/tool/${slug}`,
      dateModified: data.dateModified,
      howToSteps: data.howTo.length,
      faqCount: data.faq.length,
    },
    internal_links: {
      category_hub: CATEGORY_HUB_MAP[data.category] || '/hubs',
      siblings: (data.related || []).map((r) => `/tool/${r.id}`),
    },
    ad_slots: ['toolMidBanner', 'inArticle1', 'toolBottomBanner'],
    support_box_position: ['post-result', 'post-faq', 'footer'],
  });
}

fs.mkdirSync(path.resolve('docs'), { recursive: true });
fs.writeFileSync(path.resolve('docs/batch4-upgraded-tools.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

const neonSql = `-- Parameterized Batched Neon Postgres Update for Batch 4 (10 Tier B Display/Gaming/Audio/Hardware/Security Tools)
-- Generated: 2026-12-11 | Zero SELECT * | Reversible via content_prev + version | 40 / 40 Hard Run Cap Reached
-- Slugs: ${BATCH4_SLUGS.join(', ')}

ALTER TABLE tools
  ADD COLUMN IF NOT EXISTS content_prev TEXT,
  ADD COLUMN IF NOT EXISTS version INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS optimized_at TIMESTAMPTZ;

-- Parameterized batched update for Batch 4 (bind $1..$6 arrays of length 10)
UPDATE tools AS t
SET
  content_prev     = t.content,
  version          = COALESCE(t.version, 1) + 1,
  meta_title       = u.meta_title,
  meta_description = u.meta_description,
  content          = u.content,
  faq_json         = u.faq_json::jsonb,
  schema_json      = u.schema_json::jsonb,
  updated_at       = NOW(),
  optimized_at     = NOW()
FROM UNNEST(
  $1::text[],   -- slug
  $2::text[],   -- meta_title
  $3::text[],   -- meta_description
  $4::text[],   -- content (answer_block + article_html)
  $5::text[],   -- faq_json
  $6::text[]    -- schema_json
) AS u(slug, meta_title, meta_description, content, faq_json, schema_json)
WHERE t.slug = u.slug;

-- Rollback query (restores previous content & decrements version for Batch 4 slugs):
-- UPDATE tools
-- SET content = content_prev, version = GREATEST(version - 1, 1), updated_at = NOW()
-- WHERE slug = ANY($1::text[]) AND content_prev IS NOT NULL;
`;

fs.writeFileSync(path.resolve('docs/neon-batch4-2026-12-11.sql'), neonSql, 'utf8');
console.log('\nWrote docs/batch4-upgraded-tools.json and docs/neon-batch4-2026-12-11.sql');

if (hasFailure) {
  process.exit(1);
}
