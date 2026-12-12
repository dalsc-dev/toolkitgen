import fs from 'node:fs';
import path from 'node:path';

// Small high-value top-ups for tools 2-4 so every single Batch 1 tool sits strictly inside 1,250-1,700 words
const TOPUPS_PART1 = {
  visual_acuity_snellen: {
    extraFaq: {
      q: 'Why do optometrists use Sloan letters (C, D, H, K, N, O, R, S, V, Z) instead of the whole alphabet?',
      a: 'Standardized Sloan letters are selected for roughly equal legibility on a 5x5 grid. Letters like I, L, or J are much easier to guess from blur silhouettes, so excluding them prevents artificially inflated acuity scores.',
    },
    extraHtml: `
<h3>Near vs Distance Acuity and Preschool Symbols</h3>
<p>Distance Snellen screening evaluates refractive focus for objects at optical infinity (driving, classroom boards, signage). Near visual acuity (tested at 40 cm with Jaeger or near-LogMAR cards) evaluates reading clarity and age-related presbyopia, which typically begins in the early-to-mid 40s as the crystalline lens loses focusing flexibility. Because young children may not recognize Latin letters reliably, pediatric clinics use LEA symbols (apple, house, square, circle) or Tumbling-E optotypes calibrated to the same 5-arcminute angular geometry.</p>`,
  },
  astigmatism_fan_chart: {
    extraFaq: {
      q: 'What is the difference between corneal astigmatism and lenticular astigmatism?',
      a: 'Corneal astigmatism arises from an asymmetric curve on the front surface of the cornea and accounts for most refractive astigmatism. Lenticular astigmatism comes from curvature or tilt of the internal crystalline lens; both combine into total refractive astigmatism measured during an eye exam.',
    },
    extraHtml: `
<h3>Comparing Glasses, Toric Contacts, and Refractive Corrections</h3>
<p>Regular astigmatism is routinely corrected with cylindrical power ground into eyeglass lenses or stabilized toric soft contact lenses (using prism ballast or thin-zone designs to prevent rotation when blinking). Rigid gas-permeable (RGP) and scleral lenses vault over an irregular cornea so the tear layer itself neutralizes surface distortion. Because axis rotation of even 10 degrees reduces effective cylindrical correction noticeably on high-cylinder prescriptions, follow-up verification by an optometrist ensures crisp meridional alignment.</p>`,
  },
  flicker_fusion_threshold: {
    extraFaq: {
      q: 'Why do gamers and lighting engineers care about temporal light modulation above 60 Hz?',
      a: 'Even when conscious flicker fuses around 45–55 Hz in central vision, rapid eye movements (saccades) across high-contrast PWM-dimmed LEDs or stroboscopic displays can create phantom-array trails at frequencies of several hundred Hertz, contributing to visual discomfort in sensitive viewers.',
    },
    extraHtml: `
<h3>Central Foveal vs Peripheral Flicker Testing</h3>
<p>When documenting your CFF estimate across displays, record four conditions together: monitor refresh rate (Hz), screen brightness percentage, viewing distance (cm), and gaze target (central fixation versus peripheral). Because pupil diameter shrinks in bright rooms—changing retinal illuminance—and dark adaptation shifts rod contribution, consistent viewing geometry is essential for meaningful comparisons between two screens or lighting environments.</p>`,
  },
};

const UPDATES_PART2 = {
  cpr_metronome_bpm: {
    name: 'CPR Metronome (100-120 BPM) & Compression Timer',
    title: 'CPR Metronome (100-120 BPM) & Pacing Timer',
    description:
      'Practice high-quality CPR chest compression pacing at 100-120 BPM with Web Audio pulses, visual beats, and 30:2 rescue cycle cues for training.',
    quickAnswer:
      'This browser CPR metronome generates accurate Web Audio beats between 100 and 120 beats per minute (default 110 BPM) to practice the chest compression cadence published by the American Heart Association (AHA) and ILCOR. It is an educational training pacer only—in a real emergency, call emergency services immediately and follow dispatcher instructions.',
    howTo: [
      {
        name: 'Verify emergency status first (training use)',
        text: 'If you are witnessing a real unresponsive person who is not breathing normally, call emergency services (such as 911, 999, or 112) immediately, put your phone on speaker, send someone for an AED, and follow dispatcher guidance.',
      },
      {
        name: 'Select a cadence between 100 and 120 BPM',
        text: 'Keep the default 110 BPM midpoint or adjust within the AHA-recommended 100 to 120 compressions per minute window.',
      },
      {
        name: 'Choose hands-only or 30:2 training mode',
        text: 'Select continuous compressions (hands-only CPR training) or 30 compressions followed by a brief pause cue for trained rescuers practicing 30:2 ventilation cycles.',
      },
      {
        name: 'Start the Web Audio metronome and turn volume up',
        text: 'Press Start to activate sample-accurate Web Audio click scheduling and the synchronized visual pulse indicator.',
      },
      {
        name: 'Track 2-minute rescuer rotation intervals',
        text: 'Use the elapsed cycle timer during manikin drills to practice swapping compressors every 2 minutes (about 5 cycles of 30:2) to prevent compression-depth fatigue.',
      },
    ],
    faq: [
      {
        q: 'What is the current AHA recommended CPR compression rate for adults?',
        a: 'Published American Heart Association (AHA) and ILCOR guidelines recommend a chest compression rate of 100 to 120 compressions per minute for adults, children, and infants. Setting a metronome near 110 BPM keeps pacing centered safely inside the target band.',
      },
      {
        q: 'How deep should adult chest compressions be during CPR?',
        a: 'For adults, AHA guidelines specify compressing the center of the chest (lower half of the sternum) at least 2 inches (5 cm) while avoiding excessive depth greater than 2.4 inches (6 cm), allowing complete chest recoil after every compression.',
      },
      {
        q: 'Why does going faster than 120 BPM reduce CPR effectiveness?',
        a: 'Compressing faster than 120 BPM often shortens decompression time, preventing full chest recoil and adequate venous return to refill the heart between beats, while also causing rescuer fatigue and shallower depth.',
      },
      {
        q: 'When should rescuers switch roles during CPR?',
        a: 'AHA guidelines recommend switching the person performing chest compressions approximately every 2 minutes (or sooner if fatigued), taking less than 5 seconds for the handoff so chest compression fraction stays high.',
      },
      {
        q: 'What is the difference between Hands-Only CPR and 30:2 CPR?',
        a: 'Hands-Only CPR (continuous chest compressions at 100–120 BPM without rescue breaths) is recommended by the AHA for untrained lay rescuers assisting a teen or adult who suddenly collapses. Trained rescuers who are able to give breaths—and rescuers assisting infants, children, or drowning/asphyxial arrests—use 30 compressions to 2 rescue breaths (or 15:2 for two-rescuer pediatric CPR).',
      },
      {
        q: 'Is this browser metronome a certified medical device?',
        a: 'No. This utility is strictly an educational and practice pacing aid. It cannot assess patient pulse, compression depth, or rhythm, and does not replace certified CPR training, an Automated External Defibrillator (AED), or emergency medical services.',
      },
    ],
    related: [
      { id: 'webcam_heart_rate_ppg', name: 'Webcam Heart Rate (rPPG) Pulse Estimator' },
      { id: 'box_breathing_haptic', name: 'Box Breathing Haptic Pacer' },
      { id: 'audio_latency_loopback', name: 'Audio Latency Loopback Tester' },
    ],
    articleHtml: `
<div class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-950 mb-6">
  <strong>Medical &amp; Emergency Disclaimer:</strong> This CPR metronome is for educational practice and training drills only—not a medical device, clinical diagnosis, or substitute for certified Basic Life Support (BLS) instruction. In any medical emergency, call local emergency services (911 / 999 / 112) immediately, use an AED as soon as available, and follow live dispatcher instructions.
</div>

<h2>Published Resuscitation Pacing Benchmarks (AHA / ILCOR)</h2>
<p>High-quality cardiopulmonary resuscitation depends on maintaining blood flow to the brain and myocardium until defibrillation or advanced care arrives. Across published <strong>American Heart Association (AHA)</strong> and <strong>International Liaison Committee on Resuscitation (ILCOR)</strong> guidelines, five measurable mechanics define effective adult CPR:</p>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">CPR Quality Metric</th>
        <th class="px-4 py-3">Adult Target (AHA)</th>
        <th class="px-4 py-3">Child (1 yr – Puberty)</th>
        <th class="px-4 py-3">Infant (&lt; 1 yr)</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Compression Rate</td>
        <td class="px-4 py-3">100 – 120 / min</td>
        <td class="px-4 py-3">100 – 120 / min</td>
        <td class="px-4 py-3">100 – 120 / min</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Compression Depth</td>
        <td class="px-4 py-3">2 – 2.4 in (5 – 6 cm)</td>
        <td class="px-4 py-3">~1/3 AP depth (~2 in / 5 cm)</td>
        <td class="px-4 py-3">~1/3 AP depth (~1.5 in / 4 cm)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Compression-to-Ventilation</td>
        <td class="px-4 py-3">30:2 (or Hands-Only lay)</td>
        <td class="px-4 py-3">30:2 (1 rescuer) / 15:2 (2)</td>
        <td class="px-4 py-3">30:2 (1 rescuer) / 15:2 (2)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Chest Recoil</td>
        <td class="px-4 py-3">Full recoil, no leaning</td>
        <td class="px-4 py-3">Full recoil, no leaning</td>
        <td class="px-4 py-3">Full recoil, no leaning</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Pause &amp; Rotation</td>
        <td class="px-4 py-3">Pauses &lt; 10 s; swap ~2 min</td>
        <td class="px-4 py-3">Pauses &lt; 10 s; swap ~2 min</td>
        <td class="px-4 py-3">Pauses &lt; 10 s; swap ~2 min</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>How Web Audio Scheduling Achieves Steady Cadence</h2>
<p>Ordinary JavaScript <code>setInterval</code> timers drift under CPU load and browser tab throttling, causing uneven beat spacing. This metronome uses the browser's hardware-clocked <strong>Web Audio API</strong> (<code>AudioContext.currentTime</code>) to schedule short synthesized pulses ahead on the audio render thread. At 110 BPM, the inter-beat interval is exactly <code>60 / 110 = 0.5455 seconds</code> (545.5 ms), keeping cadence consistent during multi-minute manikin practice.</p>
<p>Note that keeping a 110 BPM default provides a 10 BPM safety buffer from both the 100 BPM floor and the 120 BPM ceiling—reducing the tendency of stressed rescuers to accelerate past 130 BPM without noticing.</p>

<h2>Accuracy, Audio Latency, and Limitations</h2>
<ul>
  <li><strong>Rate Only — Not Depth or Recoil:</strong> An audio metronome regulates timing only. It cannot measure compression depth, hand placement on the lower half of the sternum, or whether the rescuer is leaning on the chest between beats. Certified training manikins with force/displacement feedback are required to build muscle memory for depth and recoil.</li>
  <li><strong>Bluetooth Speaker Delay:</strong> While Bluetooth audio introduces a fixed playback latency (typically 50–250 ms), the interval between consecutive beats remains steady once started. Using the phone or laptop built-in speaker eliminates pairing delays during drills.</li>
  <li><strong>Mobile Auto-Lock &amp; Mute Switches:</strong> On iOS and Android, hardware silent switches or screen auto-lock can suspend browser audio playback. Test speaker output before starting a classroom drill.</li>
  <li><strong>AED Voice Prompts Override Metronomes:</strong> Whenever an Automated External Defibrillator (AED) is attached during real resuscitation or simulation, pause external metronomes during rhythm analysis and follow the AED's built-in prompts strictly.</li>
</ul>

<h2>Who Should Use This Pacer and Common Mistakes</h2>
<p>CPR instructors running classroom practice stations, healthcare students refreshing Basic Life Support (BLS) rhythm before recertification, and community members practicing Hands-Only CPR drills on manikins can use this pacer to internalize the 100–120 BPM tempo.</p>
<ul>
  <li><strong>Mistake 1 — Rushing past 120 BPM under adrenaline:</strong> Excessively fast compressions look energetic but reduce diastolic filling and exhaust the rescuer quickly. Lock movements deliberately to the 110 BPM audio click.</li>
  <li><strong>Mistake 2 — Leaning on the chest at the top of each stroke:</strong> Keeping even slight weight on the sternum raises intrathoracic pressure and impairs blood return to the heart. Let hands remain in light contact while allowing the chest wall to rise fully.</li>
  <li><strong>Mistake 3 — Long interruptions for rhythm checks or breaths:</strong> Keep pauses for rescue breaths under 10 seconds and resume compressions immediately after any AED shock delivery.</li>
  <li><strong>Mistake 4 — Relying on an app instead of formal certification:</strong> Hands-on practice with a certified instructor (AHA, Red Cross, ERC, or St John Ambulance) remains essential for safe technique.</li>
</ul>

<h3>Authoritative Resuscitation Sources</h3>
<ul>
  <li><strong>American Heart Association (AHA):</strong> Guidelines for Cardiopulmonary Resuscitation and Emergency Cardiovascular Care (Adult &amp; Pediatric Basic Life Support).</li>
  <li><strong>ILCOR &amp; European Resuscitation Council (ERC):</strong> Consensus on Science with Treatment Recommendations for compression rate (100–120/min) and depth (5–6 cm).</li>
</ul>
`,
  },

  seizure_flash_check: {
    name: 'Video Flashing & Photosensitivity Analyzer',
    title: 'Video Flashing & Photosensitivity Test',
    description:
      'Screen local video files frame-by-frame for photosensitive flash risk (3-60 Hz luminance and saturated red transitions) against WCAG 2.1 and ITU-R BT.1702.',
    quickAnswer:
      'This browser video analyzer scans local MP4 or WebM video frames for rapid brightness flashes and saturated red transitions in the 3 to 60 Hz photosensitive hazard band, referencing W3C WCAG 2.1 Success Criterion 2.3.1 and ITU-R BT.1702 broadcast guidelines. Videos process locally in your browser without uploads; this is a screening aid, not formal broadcast certification.',
    howTo: [
      {
        name: 'Observe the photosensitivity warning before loading media',
        text: 'If you are personally sensitive to flashing lights or have photosensitive epilepsy, do not watch unscreened video playback; keep preview muted/paused or ask a colleague to run the scan.',
      },
      {
        name: 'Select a local video file from your device',
        text: 'Load an MP4, WebM, or MOV clip directly into the browser analyzer. Frames decode locally on your device without uploading media to external servers.',
      },
      {
        name: 'Run frame-by-frame luminance and red-flash scanning',
        text: 'Start the scan so the analyzer computes relative sRGB luminance (Y) and saturated red delta between consecutive decoded frames across the timeline.',
      },
      {
        name: 'Inspect flagged timestamps and flash rates',
        text: 'Review every second where more than 3 opposing luminance transitions or red flashes occur, noting exact timestamps and affected frame area percentages.',
      },
      {
        name: 'Remediate risky edits before publishing',
        text: 'Lower flash contrast, slow strobe cuts below 3 flashes per second, reduce saturated red luminance swings, or add a clear viewer warning before re-scanning.',
      },
    ],
    faq: [
      {
        q: 'What flash rate triggers photosensitive epilepsy risk under WCAG 2.1 and ITU-R BT.1702?',
        a: 'Both W3C WCAG 2.1 (Success Criterion 2.3.1) and ITU-R BT.1702 identify flashes exceeding 3 flashes per second (Hz) within the 3 to 60 Hz range—particularly around 15 to 25 Hz—as the primary hazard band when combined with sufficient luminance change and screen area.',
      },
      {
        q: 'Why are saturated red flashes flagged separately from white flashes?',
        a: 'Published clinical and broadcast standards (Ofcom / ITU-R BT.1702 / WCAG) note that transitions to or from deeply saturated red can provoke photosensitive responses even when overall luminance change appears smaller than a white flash, so saturated red transitions are evaluated with dedicated thresholds.',
      },
      {
        q: 'Does passing this browser scan certify a video for television broadcast?',
        a: 'No. Formal television and theatrical compliance requires accredited PSE testing hardware/software such as Harding FPA or Ofcom-certified spatial-pattern analyzers that also evaluate high-contrast stationary stripes and exact gamma-calibrated nit outputs. Use this browser tool as an early creator pre-screen.',
      },
      {
        q: 'Are my unpublished video files uploaded anywhere during analysis?',
        a: 'No. Video frames are decoded inside your browser via HTML5 video and Canvas pixel buffers in local memory, making it safe for unreleased trailers, game captures, and client edits.',
      },
      {
        q: 'What is the easiest way to fix a flagged flashing segment in a video editor?',
        a: 'Apply one of three edits to the flagged range: reduce peak brightness/contrast of the strobe frames so luminance swing drops below 10–20%, blend adjacent strobe frames with optical flow or a subtle dissolve to keep transitions at or below 3 per second, or desaturate intense red flashes.',
      },
      {
        q: 'Can high-contrast static stripes also trigger photosensitive reactions?',
        a: 'Yes. ITU-R BT.1702 warns that regular high-contrast striped patterns (such as more than 5 light-dark pairs occupying a large portion of the field of view, especially oscillating or scrolling stripes) can pose a pattern-sensitivity hazard even without whole-screen flashing.',
      },
    ],
    related: [
      { id: 'flicker_fusion_threshold', name: 'Critical Flicker Fusion (CFF) Eye Test' },
      { id: 'pwm_flicker_eye_health_scanner', name: 'PWM Flicker Eye Health Scanner' },
      { id: 'oled_burnin_protector', name: 'OLED Burn-In & Gray Uniformity Test' },
    ],
    articleHtml: `
<div class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-950 mb-6">
  <strong>Photosensitivity &amp; Medical Disclaimer:</strong> This video analyzer is an informational pre-screening tool only—it is not a medical device, clinical diagnosis, or accredited broadcast PSE certification. Anyone with photosensitive epilepsy or visually triggered seizures should avoid viewing unscreened flashing footage and consult a neurologist for personal safety guidance.
</div>

<h2>How Luminance and Red-Flash Risk Is Calculated</h2>
<p>International web accessibility and broadcast engineering bodies—specifically <strong>W3C WCAG 2.1 Success Criterion 2.3.1 (Three Flashes or Below Threshold)</strong> and <strong>ITU-R BT.1702 (Guidance for the Reduction of Photosensitive Epileptic Seizures Caused by Television)</strong>—quantify flash hazard using four physical parameters:</p>
<ol>
  <li><strong>Relative Luminance (Y):</strong> Each video frame's sRGB pixels are linearized and weighted to perceptual luminance: <code>Y = 0.2126 R_lin + 0.7152 G_lin + 0.0722 B_lin</code> (scale 0.0 to 1.0).</li>
  <li><strong>Opposing Luminance Delta:</strong> A general flash pair consists of opposing changes in relative luminance of at least <strong>10% of maximum luminance</strong> (WCAG 2.1) or <strong>20 cd/m&sup2;</strong> (ITU-R BT.1702) when the darker frame sits below 0.80 relative luminance (or 160 cd/m&sup2;).</li>
  <li><strong>Flash Frequency Window:</strong> More than <strong>3 flashes within any 1-second rolling window</strong> (exceeding 3 Hz up to ~60 Hz) triggers a warning, with peak human cortical sensitivity typically centered between 15 and 25 Hz.</li>
  <li><strong>Affected Screen Area &amp; Saturated Red:</strong> Hazards escalate when flashes occupy more than 25% of the viewing field (or the WCAG 10-degree combined area threshold) or involve transitions to/from deeply saturated red (<code>R / (R + G + B) &ge; 0.8</code>).</li>
</ol>

<h2>Reference Thresholds Across Standards</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Parameter</th>
        <th class="px-4 py-3">W3C WCAG 2.1 (SC 2.3.1)</th>
        <th class="px-4 py-3">ITU-R BT.1702 / Ofcom</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Max Safe Flash Rate</td>
        <td class="px-4 py-3">&le; 3 flashes in any 1-second period</td>
        <td class="px-4 py-3">&le; 3 flashes in any 1-second period</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Luminance Swing Threshold</td>
        <td class="px-4 py-3">&ge; 10% relative luminance (darker &lt; 0.80)</td>
        <td class="px-4 py-3">&ge; 20 cd/m&sup2; (darker &lt; 160 cd/m&sup2;)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Saturated Red Rule</td>
        <td class="px-4 py-3">Dedicated red-flash chromatic delta check</td>
        <td class="px-4 py-3">Delta CIE u'v' &ge; 0.2 involving saturated red</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Area Threshold</td>
        <td class="px-4 py-3">Combined area &gt; 25% of any 10&deg; visual field</td>
        <td class="px-4 py-3">&gt; 25% of screen area (or 0.006 steradians)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Accuracy, Browser Decoding, and Limitations</h2>
<p>Running video analysis inside a browser sandbox provides rapid, private pre-screening for creators, but carries technical differences compared to certified studio PSE systems:</p>
<ul>
  <li><strong>Frame Sampling Rate &amp; Variable Frame Rate (VFR):</strong> Browser video seeking and <code>requestVideoFrameCallback</code> may skip intermediate frames on heavy 60 fps 4K clips or VFR phone recordings, potentially missing single-frame strobe flashes. Exporting a constant-frame-rate (CFR) 720p or 1080p MP4 proxy yields more reliable frame capture.</li>
  <li><strong>SDR vs HDR Transfer Curves:</strong> Standard Canvas 2D extraction reads 8-bit sRGB pixel values. HDR10 / Dolby Vision clips (PQ / HLG curves) tone-mapped by the browser may have higher physical nit peaks on HDR displays than SDR luminance math reflects.</li>
  <li><strong>Spatial Pattern Sensitivity:</strong> Stationary or oscillating high-contrast parallel stripes can provoke pattern-sensitive responses independently of full-frame flashing; this tool focuses primarily on temporal luminance and red-channel transitions.</li>
</ul>

<h2>Who Should Use It and Common Mistakes</h2>
<p>YouTube and TikTok editors, indie game developers checking muzzle-flash or lightning effects, UI motion designers, and educators preparing classroom media can pre-screen clips before publication to protect viewers and meet WCAG 2.1 accessibility obligations.</p>
<ul>
  <li><strong>Mistake 1 — Assuming a quick warning card makes strobe footage safe:</strong> A viewer warning helps but does not achieve WCAG 2.1 Level A compliance; lowering flash frequency below 3 Hz or dimming flash contrast removes the hazard directly.</li>
  <li><strong>Mistake 2 — Testing only black-and-white strobes while ignoring red HUD alerts:</strong> Deep red explosions, laser sweeps, and damage vignettes frequently trigger red-flash thresholds even at moderate brightness.</li>
  <li><strong>Mistake 3 — Scanning at low resolution without checking fast 60 fps cuts:</strong> Brief 1-frame white flash cuts repeated four times in one second during music edits easily exceed 3 Hz.</li>
</ul>

<h3>Authoritative Standards Referenced</h3>
<ul>
  <li><strong>W3C WCAG 2.1 Success Criterion 2.3.1:</strong> Three Flashes or Below Threshold (Level A) and Understanding General Flash / Red Flash Thresholds.</li>
  <li><strong>ITU-R Recommendation BT.1702:</strong> Guidance for the Reduction of Photosensitive Epileptic Seizures Caused by Television.</li>
</ul>
`,
  },

  webcam_heart_rate_ppg: {
    name: 'Webcam Heart Rate (rPPG) Pulse Estimator',
    title: 'Webcam Heart Rate (rPPG) Pulse Estimator',
    description:
      'Estimate resting heart rate in BPM using your webcam and remote photoplethysmography (rPPG) green-channel facial color analysis in your browser.',
    quickAnswer:
      'Remote photoplethysmography (rPPG) estimates resting heart rate in beats per minute (BPM) by analyzing subtle, invisible periodic green-light absorption shifts in facial skin as blood pulses through capillaries. Sit still in steady diffused daylight facing your webcam for 20 to 30 seconds; results are educational biofeedback estimates only, not a medical diagnosis.',
    howTo: [
      {
        name: 'Choose steady, diffused natural or DC lighting',
        text: 'Face a bright window or steady non-flickering desk lamp so your forehead and cheeks are evenly lit without harsh shadows or 50/60 Hz fluorescent flicker.',
      },
      {
        name: 'Center your face and remain completely still',
        text: 'Position your head upright 40 to 60 cm from the webcam, align your forehead/cheek region inside the sensing frame, and avoid talking, smiling, or nodding during sampling.',
      },
      {
        name: 'Wait for a 15 to 30 second signal stabilization window',
        text: 'Allow the rolling buffer to collect at least 15 seconds of continuous frames so the bandpass filter and Fast Fourier Transform (FFT) can isolate the cardiac pulse frequency cleanly.',
      },
      {
        name: 'Read the BPM estimate and signal-quality trace',
        text: 'Check that the real-time waveform shows smooth, rhythmic peaks before trusting the displayed BPM readout.',
      },
      {
        name: 'Cross-check manually at the wrist if unsure',
        text: 'Count your radial pulse at the wrist for 15 seconds and multiply by 4 to verify how closely your webcam and lighting track your true resting heart rate.',
      },
    ],
    faq: [
      {
        q: 'How can an ordinary webcam detect pulse without touching my skin?',
        a: 'Every heartbeat pushes oxygenated hemoglobin through facial micro-capillaries, slightly increasing absorption of green light (~520–560 nm). Although the brightness shift is far too tiny for the human eye to see, averaging thousands of forehead/cheek pixels over 20–30 seconds and applying bandpass FFT filtering extracts the dominant pulse frequency in Hz (multiplied by 60 for BPM).',
      },
      {
        q: 'What is a typical adult resting heart rate range?',
        a: 'According to the American Heart Association (AHA), a normal resting heart rate for most adults ranges from 60 to 100 beats per minute (BPM). Well-conditioned endurance athletes may have resting rates closer to 40 to 60 BPM.',
      },
      {
        q: 'Why does the BPM reading jump around if I move or talk?',
        a: 'Microscopic head motion shifts facial skin across uneven lighting gradients, creating brightness changes 10 to 100 times larger than the subtle capillary blood-volume pulse. Even chewing, squinting, or laptop screen glare changes can swamp the rPPG signal.',
      },
      {
        q: 'Does skin tone or makeup affect webcam rPPG accuracy?',
        a: 'Yes. Higher melanin concentration absorbs more green light, and heavy matte foundation or dim lighting lowers the optical signal-to-noise ratio (SNR), making stable, even daylight illumination even more important for reliable readings.',
      },
      {
        q: 'Are my webcam video frames uploaded to any server?',
        a: 'No. Camera streams are processed locally inside your browser canvas memory and discarded frame by frame; zero video or biometric data leaves your device.',
      },
      {
        q: 'Can this tool detect arrhythmias like atrial fibrillation or check blood pressure?',
        a: 'No. Consumer webcam rPPG cannot diagnose arrhythmias, skipped beats, atrial fibrillation, oxygen saturation (SpO2), or blood pressure. Use a cleared medical pulse oximeter, ECG monitor, or consult a healthcare clinician for cardiac symptoms.',
      },
    ],
    related: [
      { id: 'hrv_biofeedback_trainer', name: 'HRV Biofeedback Breathing Trainer' },
      { id: 'cpr_metronome_bpm', name: 'CPR Metronome (100-120 BPM)' },
      { id: 'box_breathing_haptic', name: 'Box Breathing Haptic Pacer' },
    ],
    articleHtml: `
<div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 mb-6">
  <strong>Medical &amp; Health Disclaimer:</strong> This webcam rPPG pulse estimator is for educational and wellness demonstration only—it is not a medical device, clinical heart-rate monitor, or diagnostic tool. Do not rely on it for medical decisions; seek immediate professional care for chest pain, dizziness, palpitations, or shortness of breath.
</div>

<h2>How Remote Photoplethysmography (rPPG) Works</h2>
<p>Contact pulse oximeters and smartwatches shine green or infrared LEDs directly into skin and measure reflected light fluctuations caused by arterial blood volume pulses (photoplethysmography, PPG). <strong>Remote PPG (rPPG)</strong> applies the same optical physics at a distance using ambient light and a standard RGB webcam:</p>
<ol>
  <li><strong>Spatial ROI Averaging:</strong> Each video frame samples the forehead or upper cheek region—areas with dense superficial microvasculature—and averages pixel RGB channels to cancel per-pixel camera sensor noise.</li>
  <li><strong>Green-Channel Hemoglobin Sensitivity:</strong> Oxyhemoglobin absorbs green wavelengths (~530–560 nm) strongly compared to red light, giving the green channel (and chrominance combinations such as CHROM or POS) the cleanest pulsatile signal relative to specular surface reflection.</li>
  <li><strong>Bandpass Filtering &amp; FFT:</strong> The detrended time series is filtered to the physiological human heart-rate band (typically <strong>0.7 Hz to 3.0 Hz</strong>, corresponding to <strong>42 to 180 BPM</strong>) and transformed via Fast Fourier Transform (FFT) to identify the peak spectral frequency <code>f_peak</code>, yielding <code>BPM = f_peak &times; 60</code>.</li>
</ol>

<h2>Normal Adult Resting Heart Rate Reference (AHA)</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Category</th>
        <th class="px-4 py-3">Typical Resting Range</th>
        <th class="px-4 py-3">Clinical Context</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Conditioned Endurance Athletes</td>
        <td class="px-4 py-3">40 – 60 BPM</td>
        <td class="px-4 py-3">Higher stroke volume lowers resting rate</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Standard Adult Resting Range</td>
        <td class="px-4 py-3">60 – 100 BPM</td>
        <td class="px-4 py-3">American Heart Association normal baseline</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Elevated Resting (&gt; 100 BPM)</td>
        <td class="px-4 py-3">Tachycardia threshold</td>
        <td class="px-4 py-3">Influenced by stress, caffeine, fever, or illness; consult clinician if persistent</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Accuracy, Signal Noise, and Limitations</h2>
<p>Even under clean desktop conditions, camera-based rPPG has strict physical limits compared to chest-strap ECG or fingertip PPG sensors:</p>
<ul>
  <li><strong>Auto-Exposure &amp; Auto-White-Balance Pumping:</strong> Many laptop webcams continuously adjust exposure and gain every few seconds, injecting low-frequency brightness oscillations right inside the 0.7–2.0 Hz cardiac band.</li>
  <li><strong>Ambient AC Lighting Flicker:</strong> Cheap LED bulbs and fluorescent tubes flicker at 100 Hz or 120 Hz, which can alias with a 30 fps webcam rolling shutter into artificial low-frequency waves. Natural daylight from a window avoids AC flicker completely.</li>
  <li><strong>Motion Artifacts &amp; Compression:</strong> Heavy USB MJPEG compression or head sway drowns out the sub-1% color modulation of capillary blood flow.</li>
  <li><strong>Harmonic Locking:</strong> Weak signals sometimes lock onto the second harmonic (double the true heart rate) or respiratory rate (~0.25 Hz). Always sanity-check unusual readings against a manual wrist pulse count.</li>
</ul>

<h2>Who Should Use It and Common Mistakes</h2>
<p>Biofeedback learners exploring how slow breathing calms heart rate, engineering students studying biomedical signal processing and FFT filtering, and curious users checking rough resting pulse at a desk can enjoy this demonstration. Anyone managing cardiovascular conditions should rely on clinically validated monitors.</p>
<ul>
  <li><strong>Mistake 1 — Testing in a dark room lit only by the computer monitor:</strong> Changing page brightness reflects off your face and masks your pulse signal.</li>
  <li><strong>Mistake 2 — Reading the number after 3 seconds:</strong> Spectral resolution equals <code>1 / T</code> (where <code>T</code> is window duration in seconds). A 20-second window gives 3 BPM frequency resolution; shorter windows are much noisier.</li>
  <li><strong>Mistake 3 — Sitting backlit in front of a bright window:</strong> Backlighting forces your face into dark silhouette; always face the window instead.</li>
</ul>

<h3>Authoritative Medical &amp; Signal References</h3>
<ul>
  <li><strong>American Heart Association (AHA):</strong> Target Heart Rates and Normal Resting Heart Rate Reference (60–100 BPM).</li>
  <li><strong>Verkruysse, Svaasand &amp; Nelson (2008), Optics Express:</strong> Foundational remote photoplethysmographic imaging using ambient light and RGB green-channel extraction.</li>
</ul>
`,
  },

  oled_burnin_protector: {
    name: 'OLED Burn-In & Gray Uniformity Test',
    title: 'OLED Burn-In & Gray Uniformity Test',
    description:
      'Inspect OLED, QD-OLED, and AMOLED displays for burn-in, image retention, gray uniformity banding, and tint shifts using full-screen test patterns.',
    quickAnswer:
      'This full-screen OLED diagnostic displays pure primary colors (red, green, blue, magenta, yellow), 5% to 50% dark gray uniformity slides, and white fields so you can spot permanent pixel burn-in, temporary image retention, and vertical banding on TVs, monitors, and phones. Switch patterns manually and inspect evenly in a dim room.',
    howTo: [
      {
        name: 'Clean the display surface and dim room lighting',
        text: 'Wipe away fingerprints and turn down ambient room lights so faint subpixel wear or 5% gray vertical banding is not hidden by surface reflections.',
      },
      {
        name: 'Enter true full-screen mode (F11 or Fullscreen button)',
        text: 'Expand the test stage to cover browser toolbars, taskbars, and status bars so edge regions—where burn-in occurs most often—are completely visible.',
      },
      {
        name: 'Cycle through solid Red, Magenta, Yellow, Green, and Blue',
        text: 'Examine each pure solid field carefully. Red, yellow, and magenta screens reveal blue/red OLED subpixel degradation fastest (common around news tickers, HUD bars, and browser tabs).',
      },
      {
        name: 'Inspect 5%, 10%, and 20% Dark Gray Uniformity slides',
        text: 'Low-IRE gray slides expose near-black vertical banding, dirty-screen effect (DSE), vignette darkening, and early uneven wear on WOLED and QD-OLED panels.',
      },
      {
        name: 'Distinguish temporary image retention from permanent burn-in',
        text: 'If you spot faint ghosting, run your display built-in pixel refresh / compensation cycle once and re-test after 10 minutes of varied video content before concluding it is permanent burn-in.',
      },
    ],
    faq: [
      {
        q: 'Which solid color reveals OLED burn-in the easiest?',
        a: 'Pure Red, Magenta, and Yellow slides usually reveal OLED burn-in most clearly because red and blue organic emitters degrade at different rates depending on WOLED vs QD-OLED architecture, exposing static logos, taskbars, and chat UI icons immediately.',
      },
      {
        q: 'What is the difference between temporary image retention and permanent burn-in?',
        a: 'Image retention is a temporary electrical charge buildup in thin-film transistor (TFT) backplanes that fades after several minutes of normal moving video or a short pixel-compensation cycle. Permanent burn-in is physical cumulative aging of organic emissive compounds that remains visible across solid color slides even after panel compensation.',
      },
      {
        q: 'Can a flashing color web video repair permanent OLED burn-in?',
        a: 'No browser animation can restore degraded organic emitter chemistry. Flashing high-brightness static-removal videos simply wear the surrounding healthy pixels down faster to mask the contrast step—reducing overall peak luminance and panel lifespan. Always prefer your monitor or TV manufacturer built-in pixel-refresh routine.',
      },
      {
        q: 'Why do OLED panels show faint vertical bands on 5% gray?',
        a: 'Near-black vertical banding at 5% gray (often called low-IRE non-uniformity) stems from minute manufacturing variations in TFT voltage thresholds across columns on large WOLED panels. Mild banding on 5% gray often improves after the first 100–200 hours of normal use and automated compensation cycles.',
      },
      {
        q: 'How can I prevent OLED burn-in on a desktop monitor or laptop?',
        a: 'Auto-hide the OS taskbar, enable dark mode, set a short screen sleep timeout (2–5 minutes), keep SDR desktop brightness moderate (120–200 nits rather than 100%), enable built-in pixel shift and logo dimming, and let standby pixel-cleaning cycles finish without unplugging power.',
      },
      {
        q: 'Is this test safe to leave running for hours on an OLED display?',
        a: 'No—do not leave bright static solid slides paused on an OLED screen for long periods. Inspect each slide for 10 to 30 seconds, note any wear or uniformity issues, and exit full screen promptly.',
      },
    ],
    related: [
      { id: 'oled_burn_in_fixer', name: 'OLED Image Retention & Uniformity Utility' },
      { id: 'dead_pixel_check', name: 'Dead & Stuck Pixel Screen Tester' },
      { id: 'monitor_gamma_calibrator', name: 'Monitor Gamma & Black Level Calibrator' },
    ],
    articleHtml: `
<h2>How OLED Subpixel Degradation and Uniformity Testing Works</h2>
<p>Unlike backlit LCD panels where liquid crystals modulate a shared LED light source, every pixel in an <strong>OLED</strong> (Organic Light-Emitting Diode) display is self-emissive. Over thousands of hours at elevated current density and heat, the organic electroluminescent layers lose luminous efficiency unevenly wherever static high-brightness elements (news chyrons, Windows taskbars, IDE sidebars, or game HUDs) sit repeatedly.</p>
<p>By driving every pixel on the panel to an identical digital RGB code value (for example, <code>#FF0000</code> red or <code>#0D0D0D</code> 5% gray), any localized efficiency drop or TFT voltage drift stands out immediately as a darker shadow, color-tinted imprint, or band.</p>

<h2>What Each Diagnostic Slide Reveals</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Test Pattern</th>
        <th class="px-4 py-3">Subpixels Driven</th>
        <th class="px-4 py-3">Primary Defects Exposed</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Pure Red &amp; Magenta</td>
        <td class="px-4 py-3">Red (+ Blue on Magenta)</td>
        <td class="px-4 py-3">Most sensitive for WOLED red-emitter burn-in &amp; static logos</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Pure Green &amp; Yellow</td>
        <td class="px-4 py-3">Green (+ Red on Yellow)</td>
        <td class="px-4 py-3">Browser tabs, bright HUD gauges, green subpixel dimming</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Pure Blue</td>
        <td class="px-4 py-3">Blue emitter</td>
        <td class="px-4 py-3">Blue organic wear (common on older RGB AMOLED phones)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">5% – 10% Dark Gray</td>
        <td class="px-4 py-3">Low-voltage TFT range</td>
        <td class="px-4 py-3">Vertical banding, near-black chrominance overshoot, vignette</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">50% Gray &amp; 100% White</td>
        <td class="px-4 py-3">All subpixels / W-subpixel</td>
        <td class="px-4 py-3">Pink/green/cyan off-axis tint shifts, dirty-screen effect (DSE)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Accuracy, Panel Architecture Differences, and Limitations</h2>
<ul>
  <li><strong>WOLED vs QD-OLED Behavior:</strong> LG Display WOLED panels add a white subpixel alongside RGB filters; they often exhibit slight near-black vertical banding when brand new and red-channel wear on prolonged red/yellow static graphics. Samsung Display QD-OLED panels use a blue OLED emitter with quantum-dot color converters and typically show cleaner 5% gray uniformity, while displaying faint magenta/green text fringing due to triangular subpixel geometry.</li>
  <li><strong>ABL (Automatic Brightness Limiter):</strong> Full-screen 100% white triggers hardware ABL on almost all OLED TVs and monitors, reducing luminance to protect the power supply and thermals. That dimming is normal protection—not a defect.</li>
  <li><strong>Browser Color Management &amp; Bit Depth:</strong> Standard 8-bit SDR canvas rendering produces coarse luminance steps near black (5% gray = RGB 13/255). Minor posterization on gradients can reflect 8-bit browser output rather than panel failure.</li>
</ul>

<h2>Who Should Use It and Common Mistakes</h2>
<p>Buyers inspecting a brand-new or used OLED monitor, TV, or smartphone within the return/warranty window, and creators checking panel uniformity before color grading, can complete a thorough visual check in under two minutes.</p>
<ul>
  <li><strong>Mistake 1 — Running manual heavy "pixel refresh" cycles every day:</strong> Deep manufacturer compensation cycles recalibrate TFT voltages across the whole panel and are meant for periodic use (typically every 1,000–2,000 hours or when retention appears), not daily manual triggers.</li>
  <li><strong>Mistake 2 — Unplugging an OLED TV immediately after turning it off:</strong> Most OLED TVs and monitors automatically run short 5–10 minute standby compensation routines after 4 cumulative hours of viewing. Cutting wall power interrupts that protection.</li>
  <li><strong>Mistake 3 — Confusing subtle 5% gray banding on a brand-new screen with burn-in:</strong> Give a new panel a few normal viewing cycles plus its first automatic standby compensation before judging mild near-black uniformity.</li>
</ul>

<h3>Authoritative Display Engineering References</h3>
<ul>
  <li><strong>VESA DisplayHDR &amp; True Black Specification:</strong> Near-black luminance uniformity and self-emissive display measurement practices.</li>
  <li><strong>ICDM Information Display Measurements Standard (IDMS):</strong> Standard methods for full-field luminance uniformity, color shift, and image sticking evaluation.</li>
</ul>
`,
  },

  ble_rssi_meter: {
    name: 'Bluetooth LE RSSI Signal & Beacon Meter',
    title: 'Bluetooth LE RSSI Signal & Beacon Meter',
    description:
      'Scan nearby Bluetooth Low Energy (BLE) devices in Chrome or Edge, monitor live RSSI signal strength in dBm, and estimate relative proximity locally.',
    quickAnswer:
      'This Web Bluetooth diagnostic connects to or scans nearby Bluetooth Low Energy (BLE) peripherals in supported Chromium browsers (Chrome, Edge, Opera) to display Received Signal Strength Indicator (RSSI) in dBm, estimate relative distance using the log-distance path-loss model, and inspect GATT service metadata locally with no external server uploads.',
    howTo: [
      {
        name: 'Open in a Web Bluetooth supported browser over HTTPS',
        text: 'Use Google Chrome, Microsoft Edge, or Opera on Windows, macOS, Linux, or Android with system Bluetooth enabled. Note that Safari and Firefox do not support the Web Bluetooth API.',
      },
      {
        name: 'Start a device scan and approve the browser picker',
        text: 'Click Scan to open the browser native Bluetooth security chooser, select the peripheral or beacon you want to inspect, and grant one-time session access.',
      },
      {
        name: 'Hold the device steady and observe live RSSI in dBm',
        text: 'Read the signal level in decibels relative to one milliwatt (dBm)—values closer to 0 dBm (such as -45 dBm) indicate a strong nearby signal, while -85 to -95 dBm indicates a weak or obstructed link.',
      },
      {
        name: 'Calibrate reference TX Power at 1 meter if known',
        text: 'Enter the beacon calibrated 1-meter RSSI (commonly -59 dBm for iBeacon/Eddystone tags) and choose the environmental path-loss exponent (n = 2.0 free space to 3.5 cluttered indoors).',
      },
      {
        name: 'Walk slowly to locate a misplaced tag or dead spot',
        text: 'Rotate your body 360 degrees—because human tissue strongly absorbs 2.4 GHz radio waves—and move toward rising (less negative) dBm readings while watching the smoothed rolling average.',
      },
    ],
    faq: [
      {
        q: 'What is a good Bluetooth LE RSSI value in dBm?',
        a: 'Because RSSI is expressed in negative decibels relative to 1 mW (dBm), higher (less negative) numbers mean stronger signals: -30 to -55 dBm is very close/strong, -56 to -75 dBm is reliable room-range connectivity, and below -85 dBm packets begin dropping frequently.',
      },
      {
        q: 'Why does the estimated distance jump even when my device is sitting still?',
        a: '2.4 GHz BLE signals suffer severe indoor multipath interference from walls, metal desks, Wi-Fi routers, and moving people. Even a stationary tag can fluctuate by +/- 5 to 10 dBm, which translates to large swings in any RSSI-to-distance formula.',
      },
      {
        q: 'Why does Web Bluetooth not work in Safari or on iPhone iOS browsers?',
        a: 'Apple WebKit (Safari and all iOS browsers) does not implement the W3C Web Bluetooth specification for privacy and platform policy reasons. Use Chrome or Edge on desktop (Windows/macOS/Linux) or Chrome on Android instead.',
      },
      {
        q: 'Can this tool find a lost AirTag, earbuds, or smartwatch?',
        a: 'If the device is powered on, within ~10–30 meters, and actively broadcasting BLE advertising packets (not paired/hidden in a closed charging case), you can track rising RSSI as you walk closer. Note that randomized MAC addresses and closed cases prevent detection.',
      },
      {
        q: 'What is the log-distance path-loss formula used to estimate proximity?',
        a: 'Approximate distance is computed as d = 10 ^ ((TxPower - RSSI) / (10 * n)), where TxPower is calibrated RSSI at 1 meter (often -59 dBm) and n is the environmental attenuation exponent (2.0 in open line-of-sight, 2.5 to 4.0 indoors through furniture and walls).',
      },
      {
        q: 'Why does Chrome ask for permission every time I scan?',
        a: 'To protect user privacy against silent proximity tracking, the W3C Web Bluetooth specification requires an explicit user gesture (button click) and native OS/browser device picker confirmation before a webpage can read peripheral metadata.',
      },
    ],
    related: [
      { id: 'web_bluetooth_scan', name: 'Web Bluetooth GATT Service Inspector' },
      { id: 'wifi_speed_stability', name: 'Network Latency & Ping Stability Test' },
      { id: 'usb_c_pd_negotiator_sniffer', name: 'USB-C Power Delivery & Hardware Sniffer' },
    ],
    articleHtml: `
<h2>How BLE RSSI Measurement and Proximity Estimation Work</h2>
<p>Bluetooth Low Energy (BLE) operates in the unlicensed <strong>2.400 – 2.4835 GHz ISM band</strong> across 40 RF channels (3 primary advertising channels—37, 38, and 39—positioned between common Wi-Fi channels 1, 6, and 11). Each time a browser receives an advertising packet or queries a connected peripheral via the <strong>W3C Web Bluetooth API</strong>, the radio chipset reports the <strong>Received Signal Strength Indicator (RSSI)</strong> in <strong>dBm</strong> (decibels relative to 1 milliwatt).</p>
<p>To translate raw dBm into an approximate relative distance in meters, RF engineers apply the <strong>Log-Distance Path-Loss Model</strong>:</p>
<p><code>d (meters) = 10 ^ ((TxPower_1m - RSSI) / (10 &times; n))</code></p>
<ul>
  <li><strong>TxPower_1m:</strong> Calibrated RSSI measured at exactly 1 meter line-of-sight (commonly between -55 and -65 dBm depending on antenna gain and transmit power setting).</li>
  <li><strong>n (Path-Loss Exponent):</strong> Free-space open air approximates <code>n = 2.0</code>; typical offices and homes with drywall and desks fall between <code>2.5</code> and <code>3.5</code>; dense concrete or metal partitions exceed <code>4.0</code>.</li>
</ul>

<h2>BLE Signal Strength Reference Benchmarks</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">RSSI Range (dBm)</th>
        <th class="px-4 py-3">Signal Quality</th>
        <th class="px-4 py-3">Typical Indoor Proximity</th>
        <th class="px-4 py-3">Link Behavior</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">-30 to -50 dBm</td>
        <td class="px-4 py-3">Immediate / Excellent</td>
        <td class="px-4 py-3">&lt; 1 meter</td>
        <td class="px-4 py-3">Maximum throughput, minimal retries</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">-51 to -70 dBm</td>
        <td class="px-4 py-3">Strong / Near</td>
        <td class="px-4 py-3">1 – 5 meters</td>
        <td class="px-4 py-3">Reliable GATT telemetry &amp; audio</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">-71 to -85 dBm</td>
        <td class="px-4 py-3">Moderate / Far</td>
        <td class="px-4 py-3">5 – 15 meters (or 1 wall)</td>
        <td class="px-4 py-3">Noticeable jitter, rising packet retries</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">&lt; -85 dBm</td>
        <td class="px-4 py-3">Weak / Edge of Range</td>
        <td class="px-4 py-3">&gt; 15 meters / obstructed</td>
        <td class="px-4 py-3">Frequent disconnects &amp; timeouts</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Accuracy, RF Multipath, and Browser API Limitations</h2>
<p>RSSI is an uncalibrated relative signal metric—not a laser rangefinder. Four real-world factors cap distance precision:</p>
<ul>
  <li><strong>Human Body Absorption (2.4 GHz):</strong> Water absorbs 2.4 GHz RF energy strongly. Simply turning your back so your torso sits between your laptop and a BLE sensor can drop RSSI by 10 to 20 dBm instantly—making a tag 2 meters away look like it is 10 meters away.</li>
  <li><strong>Antenna Orientation &amp; Enclosure Attenuation:</strong> Small PCB trace antennas radiate unevenly in different directions. Rotating a coin-cell beacon 90 degrees can shift RSSI by 6–12 dBm with zero change in actual distance.</li>
  <li><strong>Platform Web Bluetooth Restrictions:</strong> Continuous background advertisement watching (<code>watchAdvertisements()</code>) requires experimental flags or specific OS permissions on some desktop builds, whereas standard GATT connection mode works broadly in Chrome and Edge over HTTPS.</li>
  <li><strong>Uncalibrated Hardware Offsets:</strong> Different Bluetooth adapters (Intel, Broadcom, Realtek, Qualcomm) report slightly different absolute RSSI scales for the same physical field strength, so treat meter estimates as relative "warmer/colder" trends unless calibrated on your exact adapter.</li>
</ul>

<h2>Who Should Use It and Common Mistakes</h2>
<p>IoT firmware engineers debugging ESP32 / nRF52 beacon advertising intervals, smart-home installers checking sensor placement across drywall, and users locating a broadcasting Bluetooth accessory indoors will get immediate value from live dBm graphs.</p>
<ul>
  <li><strong>Mistake 1 — Treating meter estimates as exact measurements:</strong> Always watch the smoothed dBm trend (warmer = less negative) rather than single-second meter numbers.</li>
  <li><strong>Mistake 2 — Forgetting that paired devices often stop advertising:</strong> Many earbuds and fitness bands stop broadcasting BLE advertisements while actively connected to a phone; disconnect them temporarily to inspect advertisements.</li>
  <li><strong>Mistake 3 — Scanning in Firefox or Safari:</strong> Neither browser ships Web Bluetooth; switch to Chrome or Edge for real radio access.</li>
</ul>

<h3>Authoritative Technical Standards Referenced</h3>
<ul>
  <li><strong>Bluetooth SIG Core Specification (v5.x):</strong> Low Energy Physical Layer (2.4 GHz ISM channels 37/38/39) and HCI RSSI reporting definitions.</li>
  <li><strong>W3C Web Bluetooth Community Group Specification:</strong> Browser security model, user-gesture device chooser, and GATT attribute access APIs.</li>
</ul>
`,
  },
};

const toolsDir = path.resolve('src/content/tools');

// 1. Apply Part 1 top-ups
for (const [slug, topup] of Object.entries(TOPUPS_PART1)) {
  const filePath = path.join(toolsDir, `${slug}.json`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  if (!data.faq.some((f) => f.q === topup.extraFaq.q)) {
    data.faq.push(topup.extraFaq);
  }
  if (!data.articleHtml.includes(topup.extraHtml.trim().slice(0, 40))) {
    data.articleHtml = `${data.articleHtml}\n${topup.extraHtml.trim()}`;
  }
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n');
}

// 2. Apply Part 2 updates (tools 6-10)
for (const [slug, upd] of Object.entries(UPDATES_PART2)) {
  const filePath = path.join(toolsDir, `${slug}.json`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  data.contentPrev = data.articleHtml || '';
  data.version = (data.version || 1) + 1;
  data.name = upd.name;
  data.title = upd.title;
  data.description = upd.description;
  data.quickAnswer = upd.quickAnswer;
  data.howTo = upd.howTo;
  data.faq = upd.faq;
  data.related = upd.related;
  data.articleHtml = upd.articleHtml.trim();
  data.dateModified = '2026-12-11T00:00:00Z';
  data.author = 'ToolkitGen Engineering Team';
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n');
}

// 3. Emit Deliverable 4 JSON + Parameterized Batched Neon SQL for all 10 Batch 1 tools
const BATCH1_ORDER = [
  'pupillary_distance_cam',
  'visual_acuity_snellen',
  'astigmatism_fan_chart',
  'flicker_fusion_threshold',
  'focal_length_sim',
  'cpr_metronome_bpm',
  'seizure_flash_check',
  'webcam_heart_rate_ppg',
  'oled_burnin_protector',
  'ble_rssi_meter',
];

const AD_EXCLUDED = new Set(['cpr_metronome_bpm', 'seizure_flash_check']);
const deliverables = [];

for (const slug of BATCH1_ORDER) {
  const data = JSON.parse(fs.readFileSync(path.join(toolsDir, `${slug}.json`), 'utf8'));
  const combined = [
    data.quickAnswer,
    data.articleHtml,
    ...data.howTo.map((s) => `${s.name} ${s.text}`),
    ...data.faq.map((f) => `${f.q} ${f.a}`),
  ]
    .join(' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const wc = combined.split(' ').length;
  const qaWc = data.quickAnswer.trim().split(/\s+/).length;
  const noAds = AD_EXCLUDED.has(slug);
  const metaTitle = data.title.length <= 46 ? `${data.title} | Toolkit Gen` : data.title;
  const canonicalUrl = `https://toolkitgen.com/tool/${slug}`;
  const catSlug = data.category.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  console.log(`${slug}: title=${data.title.length}c desc=${data.description.length}c qa=${qaWc}w howTo=${data.howTo.length} faq=${data.faq.length} total=${wc}w v=${data.version}`);

  deliverables.push({
    slug,
    meta_title: metaTitle,
    meta_description: data.description,
    word_count: wc,
    answer_block: data.quickAnswer,
    content_html: data.articleHtml,
    faq_json: data.faq,
    schema_json: {
      types: ['WebApplication', 'HowTo', 'FAQPage', 'BreadcrumbList'],
      url: canonicalUrl,
      dateModified: data.dateModified,
      howToSteps: data.howTo.length,
      faqCount: data.faq.length,
    },
    internal_links: {
      category_hub: `/category/${catSlug}`,
      siblings: data.related.map((r) => `/tool/${r.id}`),
    },
    ad_slots: noAds
      ? []
      : ['toolMidBanner (below answer+specs)', 'inArticle1 (mid-content)', 'toolBottomBanner (before FAQ)'],
    support_box_position: noAds
      ? ['post-faq (after #tool-faq)', 'footer']
      : ['post-result (after #tool-app-stage, separated from Slot 1 by Quick Summary + Specs)', 'post-faq (after #tool-faq)', 'footer'],
  });
}

fs.writeFileSync('docs/batch1-upgraded-tools.json', JSON.stringify(deliverables, null, 2) + '\n');

const sql = `-- Parameterized Batched Neon Postgres Update for Batch 1 (10 Tier A Tools)
-- Generated: 2026-12-11 | Zero SELECT * | Reversible via content_prev + version

ALTER TABLE tools
  ADD COLUMN IF NOT EXISTS content_prev TEXT,
  ADD COLUMN IF NOT EXISTS version INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS optimized_at TIMESTAMPTZ;

-- Parameterized batched upsert/update for Batch 1 (bind $1..$9 arrays of length 10)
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

-- Rollback query (restores previous content & decrements version for Batch 1 slugs):
-- UPDATE tools
-- SET content = content_prev, version = GREATEST(version - 1, 1), updated_at = NOW()
-- WHERE slug = ANY($1::text[]) AND content_prev IS NOT NULL;
`;

fs.writeFileSync('docs/neon-batch1-2026-12-11.sql', sql);
console.log('Wrote docs/batch1-upgraded-tools.json and docs/neon-batch1-2026-12-11.sql');
