import fs from 'node:fs';
import path from 'node:path';

const DATE_MODIFIED = '2026-12-11T00:00:00Z';

const CATEGORY_HUB_MAP = {
  'Vision / Optometry': '/category/vision-optometry',
  'Audio / Sound': '/category/audio-sound',
  'Display / Screen': '/category/display-screen',
};

const UPDATES_BATCH3_PART2 = {
  tinnitus_frequency_matcher: {
    name: 'Tinnitus Frequency & Pitch Matcher',
    title: 'Tinnitus Frequency & Pitch Matcher',
    description:
      'Match your tonal tinnitus pitch in Hertz (Hz) safely in the browser with fine sine-wave controls, octave checks, and masking noise options.',
    quickAnswer:
      'Identify the approximate center pitch (in Hertz) of tonal ear ringing using a precision Web Audio API sine oscillator with coarse and fine Hz controls, plus octave-confusion checks (half and double frequency). Keep headphone volume low (under 25%)—this tool is for educational pitch logging to share with an audiologist, not medical treatment.',
    howTo: [
      {
        name: 'Lower headphone volume below 25% in a quiet room',
        text: 'Use comfortable open or closed wired headphones at a gentle, soft volume slightly below or equal to the perceived loudness of your ringing—never play loud masking tones.',
      },
      {
        name: 'Sweep coarsely to locate the general frequency zone',
        text: 'Slide the frequency control slowly from low to high (most tonal tinnitus clusters between 3,000 Hz and 10,000 Hz, though lower hums occur too) until the tone feels closest in pitch.',
      },
      {
        name: 'Fine-tune in small 50–100 Hz increments',
        text: 'Nudge frequency up and down in narrow steps until the external sine wave blends cleanly with your perceived ringing pitch.',
      },
      {
        name: 'Perform an octave-confusion check (0.5x and 2x)',
        text: 'Briefly compare half your matched frequency and double your matched frequency; human ears frequently confuse octaves on pure high-pitched sine tones.',
      },
      {
        name: 'Record your matched Hz range for your audiologist or ENT',
        text: 'Log the frequency, affected ear, and whether the sound feels tonal (pure sine) or noisy (hiss/static) to help a hearing specialist guide sound therapy or clinical evaluation.',
      },
    ],
    faq: [
      {
        q: 'What is octave confusion during tinnitus pitch matching and how do I avoid it?',
        a: 'Listeners matching a pure sine wave frequently pick a tone exactly one octave too low (half the Hz) or one octave too high (double the Hz) because harmonics share the same musical pitch class. For example, 4000 Hz and 8000 Hz can sound surprisingly similar on brief listening. Always toggle between f/2, f, and 2f before writing down your final match.',
      },
      {
        q: 'What frequency range does tonal tinnitus most commonly fall into?',
        a: 'Subjective tonal tinnitus frequently maps near the frequency region where cochlear outer hair cells show early high-frequency threshold shifts—commonly between 3,000 Hz and 10,000 Hz (often resembling a high electronic whine or cricket chirp). Low-frequency hums (100–500 Hz) and broadband hiss or static also occur and have different clinical patterns.',
      },
      {
        q: 'Why can I not match my ringing to a single pure sine wave?',
        a: 'Not all tinnitus is tonal. Many people experience narrowband or broadband noise tinnitus (sounding like steam, television static, rushing wind, or cicadas), pulsing tinnitus synchronized with their heartbeat, or multiple simultaneous pitches. Broadband or pulsatile tinnitus cannot be matched accurately with a single sine oscillator.',
      },
      {
        q: 'Can listening to notched noise or matched tones cure tinnitus?',
        a: 'No browser sound generator cures tinnitus. Sound enrichment (such as gentle pink noise, brown noise, or audiologist-guided notched sound therapy) is used to reduce contrast between silence and ringing or support habituation, but evidence varies widely by individual. Never use loud tones to "drown out" ringing—excess sound energy can worsen inner-ear fatigue.',
      },
      {
        q: 'What is residual inhibition after listening to a matched sound?',
        a: 'Some listeners experience brief temporary quieting of their ringing for seconds to minutes after listening to a soft narrowband sound near their tinnitus pitch—a known psychoacoustic phenomenon called residual inhibition. It is temporary and varies from person to person.',
      },
      {
        q: 'When does ringing in the ears require prompt medical evaluation?',
        a: 'Schedule prompt evaluation by an ENT specialist or physician if tinnitus starts suddenly after acoustic trauma, occurs strictly in one ear (unilateral), pulses rhythmically with your heartbeat (pulsatile tinnitus), or accompanies sudden hearing loss, dizziness/vertigo, or facial numbness.',
      },
      {
        q: 'Does headphone quality affect the accuracy of a browser pitch match?',
        a: 'Frequency accuracy (Hz) generated by the Web Audio API oscillator is crystal-clock accurate to within fractions of a Hertz regardless of headphones. However, cheap earbuds with steep treble roll-off above 8–10 kHz may sound much quieter at 10–12 kHz, making high pitches harder to compare accurately without raising volume.',
      },
    ],
    related: [
      { id: 'hearing_audiogram_test', name: 'Online Hearing Audiogram Screen' },
      { id: 'hearing_age_test', name: 'High-Frequency Hearing Age Test' },
      { id: 'spatial_audio_seal_tester', name: 'Headphone Seal & Bass Leakage Test' },
    ],
    articleHtml: `
<h2>How Psychoacoustic Pitch Matching Maps Tonal Tinnitus</h2>
<p><strong>Tinnitus pitch matching</strong> is a standard psychoacoustic assessment used in audiology clinics to document the subjective frequency (in <strong>Hertz, Hz</strong>) and timbre of internal ear ringing. Because tinnitus is generated within the auditory pathway rather than by an external acoustic source, clinicians cannot measure it directly with a microphone; instead, the listener compares their internal percept against calibrated external sine tones or narrowband noise until both align in perceived pitch.</p>
<p>In the browser, the <strong>Web Audio API</strong> drives a floating-point <code>OscillatorNode</code> locked to your audio DAC sample clock (typically 44.1 kHz or 48 kHz), allowing smooth single-Hertz tuning across the entire human hearing span up to half the sample rate (<code>Nyquist = fs / 2</code>). Matching your pitch conservatively at soft mixing levels—just audible alongside the ringing rather than loud enough to mask it—gives you a concrete Hz log to share with an audiologist or ENT.</p>

<h2>Common Tinnitus Sound Profiles &amp; Clinical Categories</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Perceived Character</th>
        <th class="px-4 py-3">Typical Frequency Band</th>
        <th class="px-4 py-3">Pitch-Match Notes</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">High pure whistle / electronic whine</td>
        <td class="px-4 py-3">4,000 – 10,000 Hz</td>
        <td class="px-4 py-3">Matches sine wave well; always run octave check (0.5x / 2x)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Mid-high ringing or chime</td>
        <td class="px-4 py-3">1,500 – 4,000 Hz</td>
        <td class="px-4 py-3">Often pairs with a 4 kHz noise-exposure notch on audiogram</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Low mechanical hum or drone</td>
        <td class="px-4 py-3">80 – 500 Hz</td>
        <td class="px-4 py-3">Rule out real environmental hum (HVAC/mains) by moving rooms</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Broadband hiss / static / crickets</td>
        <td class="px-4 py-3">Wide spectrum (3 – 12 kHz)</td>
        <td class="px-4 py-3">No single sine pitch; compare soft pink or narrowband noise</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Rhythmic whooshing with heartbeat</td>
        <td class="px-4 py-3">Pulsatile (vascular/somatic)</td>
        <td class="px-4 py-3">Do not self-treat—warrants direct physician/ENT workup</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Safe Mixing-Point Practice &amp; Octave Verification</h2>
<p>When adjusting pitch or testing gentle background masking noise, audiology protocols emphasize staying at or just below the <strong>mixing point</strong>—the soft level where the external sound blends gently with the ringing without overpowering it. Trying to blast louder tones to erase tinnitus can cause temporary threshold shifts (TTS) and make ringing spike afterward. Equally important, always test <code>0.5×</code> and <code>2×</code> your candidate frequency: up to a third of first-time listeners pick an adjacent octave on pure sine waves before verifying with octave toggling.</p>

<h2>Hearing Safety &amp; Medical Disclaimer</h2>
<ul>
  <li><strong>Strict Volume Caution:</strong> Start with system audio below 25% volume and increase slowly. Stop immediately if you experience loudness hyperacusis, ear pressure, discomfort, or increased ringing.</li>
  <li><strong>Educational Logging Only:</strong> This browser oscillator is not a medical device, does not diagnose underlying causes of tinnitus, and does not constitute clinical tinnitus retraining or sound therapy.</li>
  <li><strong>Red-Flag Symptoms:</strong> Seek prompt medical evaluation from an ENT physician or audiologist for sudden-onset tinnitus, strictly unilateral (one-sided) ringing, pulsatile (heartbeat-synced) whooshing, accompanying hearing loss, or vertigo.</li>
</ul>
`,
  },

  hearing_age_test: {
    name: 'High-Frequency Hearing Age Test',
    title: 'High-Frequency Hearing Age Test',
    description:
      'Test your upper audible frequency limit from 8 kHz to 20 kHz in your browser and learn how presbycusis and speaker roll-off work.',
    quickAnswer:
      'Sweep high-frequency pure sine tones from 8,000 Hz up to 20,000 Hz directly in your browser to find your upper audible pitch cutoff. Because normal age-related high-frequency roll-off (presbycusis) varies widely with noise exposure—and phone speakers or Bluetooth codecs often filter tones above 15–16 kHz—treat "hearing age" labels as rough educational benchmarks.',
    howTo: [
      {
        name: 'Switch to wired headphones and keep volume moderate (25%–35%)',
        text: 'Avoid tiny laptop speakers or low-bitrate Bluetooth audio where high frequencies drop off early, and keep volume comfortable before starting any sweep.',
      },
      {
        name: 'Verify audibility on an easy 8,000 Hz reference tone',
        text: 'Start at 8 kHz (audible to almost all listeners without severe high-frequency loss) so you know your headphones and browser audio output are active.',
      },
      {
        name: 'Step upward from 10 kHz toward 20 kHz in discrete increments',
        text: 'Test 10, 12, 14, 15, 16, 17, 18, and 20 kHz one tone at a time without cranking system volume when a pitch disappears.',
      },
      {
        name: 'Watch for false clicks vs. continuous high-pitched whistle',
        text: 'Listen for a steady continuous pitch rather than the tiny start/stop pop when pressing Play; toggling Play/Pause quietly confirms whether you truly hear the tone.',
      },
      {
        name: 'Compare against general presbycusis ranges—not as a clinical grade',
        text: 'Note your highest clearly audible frequency and pair with a 250–8000 Hz speech-band check if you notice everyday speech-in-noise trouble.',
      },
    ],
    faq: [
      {
        q: 'Why do humans gradually lose the ability to hear frequencies above 15–17 kHz with age?',
        a: 'High-frequency sound waves are detected by microscopic hair cells near the rigid basal end of the spiral cochlea, where incoming acoustic vibrations pass first and experience the greatest mechanical wear over decades. Gradual loss of these basal hair cells—known as presbycusis—slowly lowers your upper audible frequency ceiling starting in young adulthood.',
      },
      {
        q: 'Why can I not hear 16 kHz or 18 kHz on Bluetooth headphones or a laptop speaker?',
        a: 'Hardware and codecs often cap high frequencies before your ears do. Older Bluetooth SBC/AAC profiles, voice-call HFP modes, and small phone or laptop speakers roll off steeply between 14 kHz and 17 kHz—or emit intermodulation distortion at lower audible frequencies if pushed too loud. Always test with quality wired headphones rated to 20 kHz.',
      },
      {
        q: 'Does failing to hear 17 kHz or 18 kHz mean I need a hearing aid?',
        a: 'No. Everyday human speech intelligibility sits almost entirely between 250 Hz and 8,000 Hz. Losing sensitivity at 16–18 kHz is completely normal by your late 20s or 30s and has virtually zero impact on understanding conversation, music fundamentals, or warning alarms.',
      },
      {
        q: 'Why is turning the volume all the way up dangerous when testing 16–20 kHz tones?',
        a: 'Even when your cochlea cannot perceive an 18 kHz sine wave, cranking headphone volume to 100% still pumps intense acoustic energy and lower-frequency amplifier/driver harmonic distortion directly onto your eardrum and inner ear. Keep volume fixed at a gentle 8 kHz comfort level and never raise it to chase higher tones.',
      },
      {
        q: 'What is the "Mosquito" 17.4 kHz tone and why do mostly teenagers hear it?',
        a: 'The 17.4 kHz deterrent tone exploits natural basal cochlear aging: children and teenagers typically retain sensitivity up to 17.5–20 kHz, whereas most adults over 25–30 have an upper threshold below 16–17 kHz, making 17.4 kHz inaudible to older bystanders at moderate sound levels.',
      },
      {
        q: 'Why can two 35-year-olds have completely different upper frequency cutoffs?',
        a: 'Genetics, lifetime loud-music or occupational noise exposure, ototoxic medications, and earwax buildup all shift high-frequency sensitivity dramatically. A 45-year-old who protected their ears may hear 15.5 kHz clearly while a 22-year-old frequent club-goer may roll off at 13.5 kHz—which is why "hearing age" is only a rough population average.',
      },
      {
        q: 'What sampling rate does my browser need to reproduce 20,000 Hz cleanly?',
        a: 'By the Nyquist-Shannon sampling theorem, reproducing a 20 kHz sine wave requires an audio output sample rate above 40 kHz (standard 44.1 kHz or 48 kHz DAC output). At 44.1 kHz, tones right near 20–21 kHz sit close to the DAC reconstruction low-pass filter, which can attenuate output slightly.',
      },
    ],
    related: [
      { id: 'hearing_audiogram_test', name: 'Online Hearing Audiogram Screen' },
      { id: 'tinnitus_frequency_matcher', name: 'Tinnitus Frequency & Pitch Matcher' },
      { id: 'spatial_audio_seal_tester', name: 'Headphone Seal & Bass Leakage Test' },
    ],
    articleHtml: `
<h2>Cochlear Tonotopy &amp; High-Frequency Presbycusis Explained</h2>
<p>Inside the inner ear, the fluid-filled <strong>cochlea</strong> works like a biological spectrum analyzer organized by pitch (<strong>tonotopic mapping</strong>). High-frequency vibrations (8,000 Hz to 20,000 Hz) peak immediately at the stiff entrance (base) of the basilar membrane, whereas low frequencies (20 Hz to 500 Hz) travel all the way to the flexible apex. Because every incoming sound passes across the basal turn first, high-frequency outer hair cells accumulate mechanical and metabolic stress earlier in life than mid-frequency speech cells.</p>
<p>This gradual downward shift of your upper pitch ceiling is called <strong>presbycusis</strong> (age-related hearing change). While healthy newborns and children often perceive pure tones up to <strong>19,000–20,000 Hz</strong>, the upper limit typically declines progressively across adulthood—even in people who have crisp, completely healthy conversation hearing across the core 250–8,000 Hz speech band.</p>

<h2>Approximate Upper Audible Frequency by Age Group (Population Averages)</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Test Frequency</th>
        <th class="px-4 py-3">Typical Audibility Range</th>
        <th class="px-4 py-3">Practical Acoustic Context</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">8,000 Hz</td>
        <td class="px-4 py-3">Audible to most healthy adults of all ages</td>
        <td class="px-4 py-3">Top end of standard clinical speech audiometry</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">10,000 – 12,000 Hz</td>
        <td class="px-4 py-3">Commonly audible through ages 50–60+</td>
        <td class="px-4 py-3">Cymbal shimmer, acoustic guitar harmonics, airiness</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">14,000 – 15,000 Hz</td>
        <td class="px-4 py-3">Commonly audible under ~40–50 years</td>
        <td class="px-4 py-3">Old CRT television horizontal flyback whine (~15.7 kHz)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">16,000 – 17,400 Hz</td>
        <td class="px-4 py-3">Commonly audible under ~25–30 years</td>
        <td class="px-4 py-3">Youth-only mosquito deterrent frequency range</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">18,000 – 20,000 Hz</td>
        <td class="px-4 py-3">Mainly teenagers &amp; young adults under ~20–24</td>
        <td class="px-4 py-3">Upper boundary of human hearing &amp; 44.1 kHz DAC filters</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Why Hardware Bottlenecks Skew "Hearing Age" Results</h2>
<p>Before assuming your ears rolled off early at 14 kHz, check your playback chain. Many Bluetooth headphones running compressed SBC or hands-free HFP profiles apply an aggressive brick-wall low-pass filter around <strong>14–16 kHz</strong>; tiny smartphone earpiece tweeters lose 15+ dB of sensitivity above 15 kHz; and low-cost DACs running at 44.1 kHz start rolling off gently near 19 kHz. Conversely, pushing cheap speakers too loud can create audible lower-frequency <strong>intermodulation distortion</strong> that tricks you into thinking you heard an 18 kHz tone when you actually heard a 6 kHz distortion product.</p>

<h2>Volume Safety &amp; Medical Disclaimer</h2>
<ul>
  <li><strong>Never Crank Volume on Inaudible High Tones:</strong> Set a soft, comfortable volume at 8 kHz and keep it locked there as you step upward. Pushing volume high on ultrasonic or near-ultrasonic tones risks inner-ear stress and speaker tweeter damage.</li>
  <li><strong>Not a Clinical Hearing Test:</strong> Upper-frequency cutoffs above 8 kHz are educational and playful benchmarks only—clinical hearing health depends primarily on calibrated thresholds between 250 Hz and 8,000 Hz measured by a licensed audiologist.</li>
  <li><strong>Protect Your Ears Daily:</strong> Using certified earplugs at loud concerts (&gt;85 dBA) and keeping personal headphone listening below 60%–70% volume preserves basal hair cells far better than any single test can predict.</li>
</ul>
`,
  },

  audio_latency_loopback: {
    name: 'Audio Round-Trip Latency Tester',
    title: 'Audio Round-Trip Latency Tester',
    description:
      'Measure microphone-to-speaker and Bluetooth audio round-trip latency in milliseconds directly in your browser via Web Audio API.',
    quickAnswer:
      'Measure total round-trip audio latency (in milliseconds) between your browser audio output and microphone input using a sharp acoustic impulse click and Web Audio API cross-correlation. Compare wired USB audio interfaces, built-in laptop speakers, and Bluetooth earbuds to diagnose lip-sync drift, DAW monitoring echo, and gaming sound delay.',
    howTo: [
      {
        name: 'Grant microphone permission and place mic near your speaker',
        text: 'Allow browser microphone access in a quiet room and hold your microphone or phone 5 to 15 cm from your speaker (or press one headphone earcup gently against the mic).',
      },
      {
        name: 'Disable OS echo cancellation and noise suppression if possible',
        text: 'The tool requests raw audio constraints (echoCancellation: false, noiseSuppression: false) so browser voice filters do not erase or delay the test click.',
      },
      {
        name: 'Set speaker volume to a clear medium level (40%–60%)',
        text: 'Ensure the acoustic click is loud enough above room noise to trigger clean peak detection without clipping your microphone preamp.',
      },
      {
        name: 'Trigger the acoustic loopback pulse and run 3 to 5 repeats',
        text: 'Fire multiple consecutive pings and inspect the median millisecond round-trip delay plus jitter spread across runs.',
      },
      {
        name: 'Compare wired vs. Bluetooth or adjust OS buffer size',
        text: 'Test wired headphones against Bluetooth SBC/AAC/aptX-LL headsets, or tighten DAW buffer sizes (64–128 samples) to verify real latency reductions.',
      },
    ],
    faq: [
      {
        q: 'What does round-trip audio latency actually include?',
        a: 'Acoustic loopback round-trip latency measures the complete end-to-end chain: browser Web Audio render quantum (128 samples ≈ 2.67 ms at 48 kHz), OS audio mixer and driver output buffer (WASAPI, CoreAudio, PipeWire/ALSA), DAC conversion, wireless Bluetooth encoding/transmission (if used), sound travel through air (~0.3 ms per 10 cm), microphone ADC conversion, and OS input capture buffer back to JavaScript.',
      },
      {
        q: 'What audio latency is acceptable for music recording, gaming, and video calls?',
        a: 'For real-time vocal or guitar monitoring in a DAW, total round-trip latency should stay under 10–15 ms (above ~20 ms creates distracting comb-filtering or slapback echo). For competitive gaming and video lip-sync, one-way output latency under 40–50 ms feels tight, whereas typical Bluetooth SBC/AAC audio (150–250 ms) produces obvious gun-shot or lip-sync lag.',
      },
      {
        q: 'Why does browser Web Audio latency usually measure higher than native ASIO drivers?',
        a: 'Desktop browsers route audio through shared OS mixing pipelines (Windows WASAPI Shared Mode, macOS CoreAudio, or Linux PulseAudio/PipeWire) rather than exclusive hardware-bypass ASIO drivers. Shared OS mixers typically add 15 to 45 ms of safety buffering to prevent audio crackles across background tabs.',
      },
      {
        q: 'How much latency does distance between my speaker and microphone add?',
        a: 'Sound travels through room-temperature air at roughly 343 meters per second (34.3 cm per millisecond). Holding your microphone 10 cm from the speaker adds only ~0.29 ms of acoustic flight time, whereas testing from 1 meter away adds ~2.9 ms.',
      },
      {
        q: 'Why does Bluetooth latency jump dramatically when I enable the headset microphone?',
        a: 'Standard Bluetooth headsets switch from high-quality one-way A2DP stereo mode to bidirectional Hands-Free Profile (HFP/SCO, 8–16 kHz mono) whenever the built-in mic opens. Testing a Bluetooth headphone with an external wired laptop mic measures true A2DP playback latency without forcing HFP fallback.',
      },
      {
        q: 'How can I verify browser-reported outputLatency vs. measured acoustic loopback?',
        a: 'Modern browsers expose AudioContext.baseLatency and AudioContext.outputLatency estimates, which reflect known OS buffer sizes but frequently ignore external Bluetooth codec queues, HDMI receiver processing, or TV soundbar DSP delays. Acoustic loopback captures the entire physical delay from code to eardrum.',
      },
      {
        q: 'Why did the impulse test fail to detect a peak or give erratic numbers?',
        a: 'Background noise, overly quiet speaker volume, OS-level hardware AEC (Acoustic Echo Cancellation) that actively strips speaker audio out of laptop mics, or severe room reverb can obscure the click peak. Move the mic closer to the speaker, disable vendor "AI Noise Canceling" utilities, and repeat 3–5 times.',
      },
    ],
    related: [
      { id: 'mic_latency_loopback', name: 'Microphone & Monitor Latency Loopback' },
      { id: 'av_sync_flash_tool', name: 'Audio-Video (AV) Lip-Sync Flash Test' },
      { id: 'lufs_loudness_meter', name: 'LUFS Broadcast Loudness Meter' },
    ],
    articleHtml: `
<h2>How Acoustic Loopback Measures End-to-End Audio Latency</h2>
<p>Software buffer readouts inside operating systems and audio drivers tell only half the story: they report how many samples sit inside the host ring buffer (<code>Buffer Delay = Buffer Size / Sample Rate</code>, for example <code>256 / 48,000 Hz = 5.33 ms</code>), while remaining completely blind to downstream delays inside USB DACs, Bluetooth codec packets, HDMI TV audio pipelines, and soundbar DSP engines. An <strong>acoustic loopback test</strong> closes the physical loop by emitting a sharp broadband impulse click through the Web Audio API and timing the exact sample offset at which your microphone captures that click returning through the air.</p>
<p>Total measured round-trip delay equals <code>T_total = T_js_out + T_os_out + T_dac_wireless + T_air + T_adc_in + T_os_in</code>. Because sound travels at <strong>343 m/s</strong> (~0.29 ms per 10 cm), keeping the microphone 10 cm from the speaker makes acoustic flight time negligible and isolates pure electronic and wireless latency cleanly.</p>

<h2>Typical Real-World Audio Latency Benchmarks</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Audio Path / Hardware</th>
        <th class="px-4 py-3">Typical Latency Range</th>
        <th class="px-4 py-3">Real-World Experience</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Native ASIO / CoreAudio USB Interface (64–128 buf)</td>
        <td class="px-4 py-3">5 – 12 ms (round-trip)</td>
        <td class="px-4 py-3">Imperceptible delay for live vocals &amp; guitar tracking</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Browser Web Audio Wired (macOS / Linux / Windows)</td>
        <td class="px-4 py-3">20 – 65 ms (round-trip)</td>
        <td class="px-4 py-3">Tight for gaming &amp; video; slight echo on live mic monitoring</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">2.4 GHz Gaming Wireless / aptX Low Latency</td>
        <td class="px-4 py-3">25 – 55 ms (one-way)</td>
        <td class="px-4 py-3">Responsive FPS footsteps and lip-sync</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Standard Bluetooth AAC / SBC Earbuds</td>
        <td class="px-4 py-3">140 – 260 ms (one-way)</td>
        <td class="px-4 py-3">Noticeable rhythm-game and uncompensated video lag</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Bluetooth + TV Soundbar / HDMI eARC Chain</td>
        <td class="px-4 py-3">180 – 350+ ms</td>
        <td class="px-4 py-3">Clear lip-sync offset unless media player applies A/V delay</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Separating Output Delay From Microphone Input Delay</h2>
<p>Because an acoustic loopback includes both playback (output) and capture (input), use a quick <strong>A/B substitution method</strong> to isolate wireless headphone or soundbar output latency precisely. First run a baseline loopback using your laptop's built-in wired speaker and built-in microphone (for example, <code>38 ms</code>). Next, switch ONLY the playback device to your Bluetooth headphones—keeping the exact same wired laptop microphone pressed against the earcup—and re-measure (for example, <code>218 ms</code>). Subtracting the baseline immediately isolates the extra <code>+180 ms</code> introduced purely by the Bluetooth output link, without triggering Bluetooth HFP mic-mode degradation.</p>

<h2>Browser Measurement Scope &amp; Limitations</h2>
<ul>
  <li><strong>Hardware Echo Cancellation Interference:</strong> Some Windows laptops run driver-level Acoustic Echo Cancellation (Realtek/Intel Smart Sound) outside the browser's control, which can attenuate or reject speaker clicks entering the internal mic. Plugging in an external USB mic or disabling "Audio Enhancements" in Windows Sound settings resolves this cleanly.</li>
  <li><strong>Shared OS Mixer Floor:</strong> Chrome, Firefox, and Safari use shared OS audio endpoints rather than exclusive ASIO mode, so browser loopback readings always include OS mixer safety buffers alongside hardware latency.</li>
  <li><strong>Audio Privacy:</strong> Microphone capture stays strictly in browser Web Audio memory to detect click timing and is never recorded, saved, or uploaded.</li>
</ul>
`,
  },

  monitor_gamma_calibrator: {
    name: 'Monitor Gamma & Contrast Calibrator',
    title: 'Monitor Gamma & Contrast Calibrator',
    description:
      'Check monitor gamma (2.2 sRGB target), black crush, white clipping, and grayscale neutrality visually in your browser with reference charts.',
    quickAnswer:
      'Calibrate your desktop monitor or laptop display visually against the standard 2.2 sRGB gamma curve using dithered mid-gray blending patches, near-black shadow steps, and near-white highlight ramps. Ensure browser zoom is locked at 100% and OS night filters are disabled—for print or HDR color grading, follow up with a hardware colorimeter.',
    howTo: [
      {
        name: 'Warm up your display for 15 minutes and lock browser zoom to 100%',
        text: 'Display pixel blending tests break completely under non-100% browser scaling or OS fractional DPI scaling (125%/150%); set browser zoom to exactly 100% and match native resolution.',
      },
      {
        name: 'Disable Night Shift, f.lux, Windows Night Light, and HDR tone-mapping',
        text: 'Turn off warm color shifts, dynamic contrast, and auto-brightness in both your OS and monitor OSD menu so raw RGB signals pass through unaltered.',
      },
      {
        name: 'Set black level (Brightness) using the near-black shadow steps',
        text: 'Adjust your monitor Brightness / Black Level control until RGB 0 looks deep black while dark gray steps (RGB 6–12) remain faintly but distinctly visible without crushing into black.',
      },
      {
        name: 'Set white clipping (Contrast) without blowing out bright highlights',
        text: 'Inspect the 240–255 white ramp and lower monitor Contrast if the brightest light-gray steps merge into pure RGB 255 white or pick up a pink/green tint.',
      },
      {
        name: 'Check the 2.2 gamma blending bars from arm length',
        text: 'Step back slightly and squint at the alternating black-and-white horizontal stripes beside solid gray blocks; adjust your monitor OSD Gamma preset until the stripes blend smoothly at the 2.2 mark.',
      },
    ],
    faq: [
      {
        q: 'Why must browser zoom be exactly 100% for gamma blending charts to work?',
        a: 'Visual gamma charts rely on alternating 1-pixel horizontal black (0) and white (255) scanlines whose physical average light output is 50% luminance. If browser zoom or Windows/macOS fractional scaling resamples those 1-pixel lines across 1.25 or 1.5 physical pixels, bilinear filtering creates gray interpolation moire and destroys the 50% physical luminance reference.',
      },
      {
        q: 'Why is Gamma 2.2 the standard target for sRGB web and desktop displays?',
        a: 'Human vision perceives brightness nonlinearly (roughly following a power law where small luminance steps in dark shadows look much larger than equal steps in bright highlights). Encoding images with an inverse gamma curve (~1/2.2) and decoding them on a Gamma 2.2 display allocates far more of an 8-bit signal (256 steps) to shadow detail, preventing ugly dark-scene banding.',
      },
      {
        q: 'What does it mean if my monitor measures closer to Gamma 1.8 vs. Gamma 2.4?',
        a: 'A display running too low (Gamma 1.8–2.0) lifts midtones and shadows, making photos and games look washed out, hazy, and low-contrast. A display running too high (Gamma 2.4–2.6) deepens shadows dramatically—useful in pitch-black home theater rooms (BT.1886), but prone to crushing dark shadow details in normally lit daytime offices.',
      },
      {
        q: 'Why do vertical viewing angles shift gamma on TN and VA monitors?',
        a: 'Twisted Nematic (TN) and Vertical Alignment (VA) LCD panels exhibit noticeable off-axis gamma shift—looking from slightly above washes out dark tones, while looking from below crushes shadows. Keep your eyes directly level with the vertical center of the gamma chart when judging the 2.2 blend point.',
      },
      {
        q: 'What is the difference between monitor Brightness and Contrast controls?',
        a: 'On modern LCD/LED monitors, Brightness primarily dims or raises the LED backlight intensity (affecting overall luminance in nits), whereas Contrast scales the video gain toward peak white (255). Raising Contrast too high clips subtle cloud or snow highlights into flat white and often introduces color tinting at the top of the ramp.',
      },
      {
        q: 'Can visual browser calibration replace a hardware colorimeter like a Spyder or Calibrite?',
        a: 'No. Visual calibration catches severe factory errors—such as crushed blacks, clipped whites, wrong OSD gamma presets (1.8 vs. 2.2), and obvious color casts—in minutes for free. However, human eyes adapt quickly to white-point shifts (chromatic adaptation), so professional photography, print proofing, and cinema color grading still require a hardware colorimeter or spectrophotometer generating an ICC profile.',
      },
      {
        q: 'Should I calibrate in SDR mode or HDR mode on Windows and macOS?',
        a: 'Always run standard sRGB / Gamma 2.2 visual charts in SDR mode. HDR uses the Perceptual Quantizer (PQ / ST 2084) transfer function rather than a 2.2 power curve, and OS SDR-in-HDR compositors apply piecewise sRGB approximations that make traditional 2.2 stripe tests read slightly off.',
      },
    ],
    related: [
      { id: 'display_color_gamut_visualizer', name: 'Display Color Gamut Visualizer' },
      { id: 'oled_burnin_protector', name: 'OLED Burn-In & Gray Uniformity Test' },
      { id: 'contrast_sensitivity_function', name: 'Contrast Sensitivity Function Test' },
    ],
    articleHtml: `
<h2>The Math of Display Gamma (2.2) &amp; Why 50% Light Equals ~186 RGB</h2>
<p>A common misconception in digital imaging is that mid-gray pixel value <code>RGB(128, 128, 128)</code> emits 50% of a monitor's peak white brightness. Under a standard <strong>Gamma 2.2</strong> electro-optical transfer function (<code>L = V^γ</code>, where normalized signal <code>V = RGB / 255</code>), a pixel value of <code>128</code> (<code>V = 0.502</code>) outputs only <code>0.502^2.2 ≈ 22%</code> of peak physical luminance. To emit true <strong>50% physical light</strong>, a Gamma 2.2 monitor requires an input code value of <code>V = 0.5^(1 / 2.2) ≈ 0.7297</code>, which maps to <strong>RGB 186</strong>.</p>
<p>Visual gamma charts exploit this exact relationship cleverly without a light meter. Alternating 1-pixel pure white (<code>100%</code> light) and pure black (<code>0%</code> light) stripes emit an exact <strong>50% physical average luminance</strong> regardless of the monitor's gamma curve. When viewed from slightly further back so your eyes spatially blend the stripes, the solid gray patch whose code value matches <code>0.5^(1 / γ_actual)</code> disappears seamlessly into the striped background—revealing your monitor's true effective gamma immediately.</p>

<h2>Target Display Calibration Benchmarks by Use Case</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Workflow / Environment</th>
        <th class="px-4 py-3">Target Gamma</th>
        <th class="px-4 py-3">White Point</th>
        <th class="px-4 py-3">Recommended SDR Luminance</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Web Design, Office &amp; General Use</td>
        <td class="px-4 py-3">2.2 (sRGB)</td>
        <td class="px-4 py-3">D65 (6500K)</td>
        <td class="px-4 py-3">120 – 160 cd/m² (nits)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Print &amp; Photo Editing (Dim Room)</td>
        <td class="px-4 py-3">2.2</td>
        <td class="px-4 py-3">D65 (or D50 for soft-proof)</td>
        <td class="px-4 py-3">80 – 120 cd/m² (nits)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Dark-Room Movies / Rec.709 Video</td>
        <td class="px-4 py-3">2.4 (BT.1886)</td>
        <td class="px-4 py-3">D65 (6500K)</td>
        <td class="px-4 py-3">100 cd/m² (SDR reference)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Bright Sunlight / Daytime Gaming</td>
        <td class="px-4 py-3">2.2</td>
        <td class="px-4 py-3">D65 (6500K)</td>
        <td class="px-4 py-3">200 – 300+ cd/m² (nits)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Catching Black Crush, White Clipping &amp; Banding in One Pass</h2>
<ul>
  <li><strong>Black Crush Check (RGB 0–16):</strong> If your HDMI GPU driver mistakenly outputs Full Range (0–255) to a TV expecting Limited Range (16–235), every shadow step below RGB 16 collapses into solid black. Verify GPU output range matches your display's HDMI Black Level setting first.</li>
  <li><strong>White Clipping Check (RGB 235–255):</strong> Over-aggressive monitor Contrast or "Vivid/Dynamic" picture modes compress bright grays into uniform white, destroying cloud textures and highlight roll-off. Switch to your monitor's Standard, Custom, or sRGB preset before adjusting.</li>
  <li><strong>Grayscale Neutrality Check:</strong> Scan a smooth 0–255 gray ramp for green, magenta, or blue tint bands—uneven tints across shadows vs. highlights indicate uncalibrated RGB gain/bias tracking rather than a single white-point error.</li>
</ul>

<h2>Accuracy Scope &amp; Limitations</h2>
<p>Browser visual gamma patterns depend critically on 1:1 native pixel mapping (100% browser zoom and integer OS display scaling) and head-on viewing angle. They cannot measure absolute white-point Kelvin temperature or Delta-E color accuracy numerically; pair this quick visual tune-up with a hardware colorimeter whenever strict color-critical reproduction is required.</p>
`,
  },

  display_color_gamut_visualizer: {
    name: 'Display Color Gamut Visualizer',
    title: 'Display Color Gamut Visualizer',
    description:
      'Test whether your screen and browser support sRGB, Display-P3, or Rec.2020 wide color gamuts using CSS Color 4 and CIE 1931 gamut plots.',
    quickAnswer:
      'Inspect your browser and monitor wide-color capabilities across sRGB, Display-P3, and Rec.2020 using CSS Media Queries Level 5 (color-gamut), high-chroma CSS Color 4 comparison patches, and interactive CIE 1931 chromaticity diagrams. Reveal whether your display renders true saturated P3 reds and greens or clips wide-gamut colors back into standard sRGB.',
    howTo: [
      {
        name: 'Read the automated CSS color-gamut & color-depth capability probe',
        text: 'Inspect whether your active browser and OS report sRGB, Display-P3, or Rec.2020 support via CSS media queries and screen colorDepth metadata.',
      },
      {
        name: 'Compare side-by-side sRGB vs. Display-P3 saturation patches',
        text: 'Examine the hidden logo or inner square rendered in wide-gamut color(display-p3 1 0 0) inside a pure sRGB rgb(255, 0, 0) border—a visible step proves active wide-gamut rendering.',
      },
      {
        name: 'Explore the CIE 1931 xy chromaticity gamut comparison map',
        text: 'Overlay sRGB, Adobe RGB, DCI-P3 / Display-P3, and Rec.2020 triangles to see exactly which saturated greens, cyans, and deep reds each standard covers.',
      },
      {
        name: 'Test across SDR, HDR, and browser color-management settings',
        text: 'Check whether toggling Windows HDR, macOS Display P3 profiles, or external monitor sRGB-clamp modes changes the visibility of the P3 test patches.',
      },
      {
        name: 'Use verified gamut findings for web CSS and photography exports',
        text: 'Confirm whether your workflow needs @media (color-gamut: p3) progressive CSS enhancement or strict sRGB conversion before exporting assets for general web audiences.',
      },
    ],
    faq: [
      {
        q: 'Why do the sRGB red and Display-P3 red squares look completely identical on my monitor?',
        a: 'If the inner Display-P3 square disappears into the outer sRGB red box, at least one link in your chain is clamped to sRGB: either your monitor panel itself only covers ~100% sRGB, your monitor OSD is locked to an sRGB emulation clamp, your OS display profile is sRGB, or your browser color management is clipping color(display-p3 ...) to sRGB.',
      },
      {
        q: 'How much larger is Display-P3 than standard sRGB?',
        a: 'Display-P3 uses the wider red and green primaries of cinema DCI-P3 paired with the sRGB transfer curve and D65 white point, covering roughly 25% to 26% more chromaticity area in CIE 1931 xy space than sRGB (about 45.5% of the visible CIE 1931 horseshoe compared to ~35.9% for sRGB).',
      },
      {
        q: 'What is the difference between Display-P3, Adobe RGB, and Rec.2020?',
        a: 'Display-P3 expands strongly into saturated cinema reds, oranges, and greens and is the default wide gamut on modern Apple screens, OLED smartphones, and CSS Color 4 web design. Adobe RGB stretches deeper into cyan-green tones tailored for CMYK print proofing. Rec.2020 (BT.2020) is an ultra-wide UHD/HDR broadcast container covering ~75.8% of CIE 1931 space—most consumer monitors still cover 70%–90% of Rec.2020.',
      },
      {
        q: 'Why can an unmanaged wide-gamut monitor make normal sRGB websites look neon or oversaturated?',
        a: 'If a wide-gamut QD-OLED or Nano-IPS monitor runs in its native wide gamut on Windows without active OS/browser ICC color management (such as Windows Auto Color Management or a proper ICC profile), standard sRGB web colors like rgb(255, 0, 0) get stretched straight to the panel native P3/Rec.2020 primaries, making skin tones and red buttons glow unnaturally.',
      },
      {
        q: 'How can web developers safely use Display-P3 colors in CSS without breaking sRGB screens?',
        a: 'Use CSS Color Module Level 4 progressive enhancement: declare an sRGB hex or rgb() fallback first, then override inside @media (color-gamut: p3) using oklch() or color(display-p3 r g b). Browsers on sRGB monitors gracefully keep the sRGB fallback while P3 screens unlock vivid accents.',
      },
      {
        q: 'Does a browser media query (color-gamut: p3) guarantee 100% hardware Display-P3 coverage?',
        a: 'No. CSS Media Queries Level 5 reports what the OS and graphics stack claim the output pipeline supports—it does not run a physical spectrometer on your panel. An uncalibrated monitor reporting a generic wide-gamut EDID or an OS virtual display can trigger (color-gamut: p3) even if physical coverage is only 85%–90% P3.',
      },
      {
        q: 'Does 10-bit color depth automatically mean wider color gamut?',
        a: 'No—bit depth and color gamut are independent properties. Color gamut defines how saturated the outermost red, green, and blue primaries are (the size of the triangle), whereas bit depth (8-bit vs. 10-bit) defines how many finely spaced intermediate steps exist inside that triangle to prevent gradient banding.',
      },
    ],
    related: [
      { id: 'monitor_gamma_calibrator', name: 'Monitor Gamma & Contrast Calibrator' },
      { id: 'color_blindness_sim', name: 'Color Blindness & WCAG Simulator' },
      { id: 'oled_burnin_protector', name: 'OLED Burn-In & Gray Uniformity Test' },
    ],
    articleHtml: `
<h2>CIE 1931 Chromaticity &amp; How Wide-Gamut Web Color Works</h2>
<p>Every digital display produces color by mixing three primary light emitters—Red, Green, and Blue—whose exact spectral coordinates sit as three vertices inside the horseshoe-shaped <strong>CIE 1931 xy chromaticity diagram</strong> (representing all colors visible to the standard human observer). The triangle connecting those three vertices defines the display's <strong>color gamut</strong>: any color inside the triangle can be reproduced accurately, while more saturated real-world colors outside the triangle must be clipped or compressed inward.</p>
<p>For decades, the web was effectively locked to <strong>sRGB (IEC 61966-2-1)</strong>, which covers roughly <strong>35.9%</strong> of the CIE 1931 xy diagram. Modern <strong>CSS Color Module Level 4</strong> unlocks wide-gamut color spaces directly in the browser via <code>color(display-p3 r g b)</code>, <code>color(rec2020 r g b)</code>, and perceptually uniform <code>oklch()</code> syntax—letting capable OLED, Mini-LED, and quantum-dot displays render visibly deeper crimsons, emeralds, and cyans that legacy <code>#RRGGBB</code> hex codes cannot address.</p>

<h2>Major Display Color Space Reference Table</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Color Space</th>
        <th class="px-4 py-3">CIE 1931 xy Area</th>
        <th class="px-4 py-3">White Point / Gamma</th>
        <th class="px-4 py-3">Primary Use Case</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">sRGB / Rec.709</td>
        <td class="px-4 py-3">~35.9%</td>
        <td class="px-4 py-3">D65 / ~2.2 (sRGB)</td>
        <td class="px-4 py-3">Universal web baseline, HD SDR video, legacy apps</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Display-P3 (DCI-P3 D65)</td>
        <td class="px-4 py-3">~45.5%</td>
        <td class="px-4 py-3">D65 / sRGB TRC</td>
        <td class="px-4 py-3">Modern OLED phones, Mac/iPad displays, CSS Color 4 web</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Adobe RGB (1998)</td>
        <td class="px-4 py-3">~52.1%</td>
        <td class="px-4 py-3">D65 / 2.2</td>
        <td class="px-4 py-3">Fine-art photography &amp; wide cyan-green print proofing</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Rec.2020 (BT.2020)</td>
        <td class="px-4 py-3">~75.8%</td>
        <td class="px-4 py-3">D65 / PQ or HLG</td>
        <td class="px-4 py-3">4K/8K HDR broadcast, UHD Blu-ray, laser/QD-OLED mastering</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>How the Hidden-Logo P3 Patch Test Reveals True Pipeline Support</h2>
<p>CSS capability queries (<code>@media (color-gamut: p3)</code>) report OS metadata, whereas a <strong>perceptual out-of-sRGB patch test</strong> verifies the actual rendering pipeline end to end. By placing an inner shape styled in <code>color(display-p3 1 0 0)</code> directly inside a background of maximum sRGB red <code>rgb(255, 0, 0)</code>, both shapes collapse to the exact same red pixel values on an sRGB-clamped display (making the inner symbol vanish). On a properly color-managed Display-P3 display, the browser maps sRGB red inward to roughly <code>color(display-p3 0.918 0.201 0.139)</code> while driving the inner symbol to full P3 red—making the hidden contrast jump off the screen clearly.</p>

<h2>Measurement Scope &amp; Browser Limitations</h2>
<ul>
  <li><strong>No Physical Spectrometer Access:</strong> Browsers cannot measure true CIE xy light emission or exact percentage coverage (e.g., 94% vs. 99% DCI-P3) without an external hardware colorimeter.</li>
  <li><strong>OS Color Management Dependencies:</strong> On Windows 11, enabling <em>Automatically manage color for apps (ACM)</em> or loading a valid monitor ICC profile ensures Chromium and Firefox map sRGB and P3 patches cleanly without oversaturating everyday websites.</li>
  <li><strong>Browser Engine Variance:</strong> Safari, Chrome, Edge, and Firefox all support CSS Color 4 <code>color(display-p3 ...)</code>, though remote desktop sessions, screen-capture tools, and hardware video encoders frequently downsample frames back to 8-bit sRGB/Rec.709.</li>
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

for (const [slug, upd] of Object.entries(UPDATES_BATCH3_PART2)) {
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

const BATCH3_SLUGS = [
  'amsler_grid_macular',
  'color_blindness_sim',
  'contrast_sensitivity_function',
  'duochrome_vision_balance',
  'hearing_audiogram_test',
  'tinnitus_frequency_matcher',
  'hearing_age_test',
  'audio_latency_loopback',
  'monitor_gamma_calibrator',
  'display_color_gamut_visualizer',
];

const report = [];
let hasFailure = false;

console.log('\n=== BATCH 3 QUALITY VALIDATION ===');
for (const slug of BATCH3_SLUGS) {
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
    `${issues.length ? 'FAIL' : 'PASS'} | ${slug.padEnd(30)} | title:${String(metaTitle.length).padStart(2)}c | desc:${String(data.description.length).padStart(3)}c | qa:${String(qaWords).padStart(2)}w | howTo:${data.howTo.length} | faq:${data.faq.length} | words:${totalWords}${issues.length ? ' | ISSUES: ' + issues.join('; ') : ''}`,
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
fs.writeFileSync(path.resolve('docs/batch3-upgraded-tools.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

const neonSql = `-- Parameterized Batched Neon Postgres Update for Batch 3 (10 Tier B Vision/Audio/Display Tools)
-- Generated: 2026-12-11 | Zero SELECT * | Reversible via content_prev + version
-- Slugs: ${BATCH3_SLUGS.join(', ')}

ALTER TABLE tools
  ADD COLUMN IF NOT EXISTS content_prev TEXT,
  ADD COLUMN IF NOT EXISTS version INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS optimized_at TIMESTAMPTZ;

-- Parameterized batched update for Batch 3 (bind $1..$6 arrays of length 10)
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

-- Rollback query (restores previous content & decrements version for Batch 3 slugs):
-- UPDATE tools
-- SET content = content_prev, version = GREATEST(version - 1, 1), updated_at = NOW()
-- WHERE slug = ANY($1::text[]) AND content_prev IS NOT NULL;
`;

fs.writeFileSync(path.resolve('docs/neon-batch3-2026-12-11.sql'), neonSql, 'utf8');
console.log('\nWrote docs/batch3-upgraded-tools.json and docs/neon-batch3-2026-12-11.sql');

if (hasFailure) {
  process.exit(1);
}
