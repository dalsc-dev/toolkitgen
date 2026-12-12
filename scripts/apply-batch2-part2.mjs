import fs from 'node:fs';
import path from 'node:path';

const DATE_MODIFIED = '2026-12-11T00:00:00Z';

const CATEGORY_HUB_MAP = {
  'Hardware / Diagnostics': '/category/hardware-diagnostics',
  'Gaming / Input': '/category/gaming-input',
  'Brain / Cognition': '/category/brain-cognition',
  'Audio / Sound': '/category/audio-sound',
  'Everyday / Fun': '/category/everyday-fun',
  'Display / Screen': '/category/display-screen',
};

// Substantive technical top-ups for the 4 Part 1 tools that landed at 1,036-1,121w
// (preserves their original contentPrev saved before Part 1)
const PART1_TOPUPS = {
  haptic_rhythm_designer: {
    name: 'Haptic Vibration Pattern Designer',
    extraArticleHtml: `
<h2>Web Gamepad Dual-Rumble Mapping &amp; Feature Detection</h2>
<p>Desktop browsers that support the <strong>W3C Gamepad API</strong> expose dual-motor rumble actuators through <code>gamepad.vibrationActuator.playEffect('dual-rumble', options)</code>. Unlike phone vibration arrays, dual-rumble separates low-frequency heavy mass rotation (<code>strongMagnitude</code>, 0.0 to 1.0) from high-frequency lighter mass buzz (<code>weakMagnitude</code>, 0.0 to 1.0) along with explicit <code>duration</code> and <code>startDelay</code> parameters in milliseconds.</p>
<p>When shipping cross-device haptics in production web applications, wrap every vibration trigger inside a defensive helper that checks <code>typeof navigator.vibrate === 'function'</code>, catches rejected promises or invalid-state exceptions, and respects user preference toggles. Avoid firing vibration inside rapid <code>mousemove</code> or <code>scroll</code> handlers; browsers throttle consecutive calls, and excessive pulsing degrades battery life on mobile devices.</p>
`,
    extraFaq: {
      q: 'How do I safely convert a millisecond pulse array for both Android and Gamepad APIs?',
      a: 'Use navigator.vibrate(pattern) on Android mobile browsers when feature detection succeeds, and translate each vibrate-pause pair into sequential playEffect("dual-rumble", { startDelay, duration, strongMagnitude, weakMagnitude }) calls when an active desktop controller exposes vibrationActuator.',
    },
  },
  gamepad_snapback_diagnostic: {
    extraArticleHtml: `
<h2>Hardware Causes of Stick Snapback &amp; Repair Options</h2>
<p>Snapback is fundamentally a damped spring-oscillation problem inside the analog thumbstick module. Every potentiometer or Hall-effect stick relies on a mechanical centering spring to return the shaft to <code>(0, 0)</code>. When spring tension is high relative to internal grease damping, the shaft carries kinetic momentum past center and briefly registers an opposite-axis spike before settling.</p>
<p>Competitive controller technicians mitigate severe snapback in three ways: adding a small shunt capacitor (commonly 0.1 uF to 1.0 uF across the potentiometer wiper and ground on custom mod boards) to form a low-pass RC filter that absorbs fast bounce spikes, switching from stiff aftermarket springs to balanced OEM tension, or applying a small software center deadzone (typically 0.05 to 0.10 normalized units) inside game settings. Note that a larger deadzone reduces false reversals at the cost of fine micro-aim responsiveness near center, so measuring your exact peak overshoot percentage first prevents over-deadzoning.</p>
`,
    extraFaq: {
      q: 'Do Hall-effect or TMR thumbsticks eliminate controller snapback completely?',
      a: 'No. Hall-effect and TMR magnetic sensors prevent potentiometer wiper wear (stick drift), but snapback is caused by mechanical centering spring rebound rather than carbon-track wear. A stiff new Hall-effect stick can still rebound past center if its spring damping or firmware filtering is loose.',
    },
  },
  dark_pattern_simulator: {
    extraArticleHtml: `
<h2>Audit Checklist for UX Designers, PMs, and Compliance Reviews</h2>
<p>Before launching a pricing modal, cookie consent banner, or subscription cancellation flow, product teams can score every screen against four concrete symmetry tests drawn from <strong>FTC Enforcement Policy</strong>, the <strong>EU Digital Services Act (Article 25)</strong>, and <strong>GDPR Article 7</strong>:</p>
<ul>
  <li><strong>Click-Depth Symmetry:</strong> Count the clicks required to subscribe or accept tracking versus the clicks required to cancel or reject all non-essential cookies. Any ratio worse than 1:1 signals friction asymmetry (Roach Motel risk).</li>
  <li><strong>Visual Prominence Parity:</strong> Compare button contrast ratios (WCAG 2.1 AA minimum 4.5:1 for normal text), font sizes, and placement between affirmative and decline actions so neither option is visually hidden.</li>
  <li><strong>Neutral Label Audit:</strong> Replace emotionally loaded microcopy ("No thanks, I prefer paying full price") with plain, factual button labels ("Continue without discount" or "Reject optional cookies").</li>
  <li><strong>Checkout Total Transparency:</strong> Display mandatory service fees, shipping estimates, and recurring renewal dates on the first price card rather than only on the final payment confirmation step.</li>
</ul>
`,
    extraFaq: {
      q: 'What is the difference between persuasive UX design and an illegal dark pattern?',
      a: 'Persuasive design highlights genuine product value, clear comparisons, or transparent limited-stock facts while keeping opt-out paths equal and obvious. Dark patterns cross into deceptive or unlawful territory when they fabricate urgency, hide mandatory fees until checkout, pre-select paid add-ons, or make cancellation materially harder than enrollment.',
    },
  },
  hrtf_spatial_audio_profiler: {
    extraArticleHtml: `
<h2>Acoustic Anatomy Behind Front-Back Confusion &amp; Elevation Cues</h2>
<p>Human ears solve horizontal left-right localization primarily with two binaural timing and level cues: <strong>Interaural Time Difference (ITD)</strong>, which reaches roughly 0.65 ms when a sound sits 90 degrees to one side of an average 17 cm head, and <strong>Interaural Level Difference (ILD)</strong>, where head shadowing attenuates frequencies above 1.5 kHz at the far ear.</p>
<p>However, every point along a geometric <strong>cone of confusion</strong>—such as directly in front at 0 degrees versus directly behind at 180 degrees, or above versus below—produces nearly identical ITD and ILD values. Your brain resolves front-back and vertical elevation using monaural spectral notches carved by reflections off the outer ear (pinna) ridges, typically between 4 kHz and 12 kHz. Because generic Web Audio HRTF databases average ear shapes across many listeners, switching profiles or nudging virtual source elevation reveals immediately whether your pinna geometry matches the default filter or exhibits front-back reversals.</p>
`,
    extraFaq: {
      q: 'Why does rotating my head slightly immediately fix front-back confusion in real life?',
      a: 'Small head turns dynamically shift ITD and ILD in opposite directions for front versus rear sources. Static browser headphone playback without head tracking cannot react to head motion, which makes pinna spectral notches carry the entire burden of front-back separation.',
    },
  },
};

const UPDATES_BATCH2_PART2 = {
  touchpad_gesture_heatmap: {
    name: 'Touchpad Dead Zone & Gesture Heatmap',
    title: 'Touchpad Dead Zone & Gesture Heatmap',
    description:
      'Test laptop trackpads and touchscreens for dead zones, palm-rejection dropouts, cursor skips, and multi-touch pinch or scroll failures.',
    quickAnswer:
      'Use this browser touchpad heatmap to map responsive and unresponsive areas across your laptop trackpad or touchscreen using real-time Pointer Events. Paint every corner, edge, and diagonal swipe to expose dead capacitive columns, palm-rejection cutouts, cursor jumps, and two-finger scroll or pinch-zoom tracking drop-offs before paying for repairs.',
    howTo: [
      {
        name: 'Clear the test surface and maximize the canvas',
        text: 'Clean skin oils or moisture off your glass or mylar trackpad, then expand the canvas so cursor movement spans the full active surface area.',
      },
      {
        name: 'Sweep slow horizontal and vertical rows across the entire pad',
        text: 'Drag one finger methodically from the top-left corner across every edge and border to reveal dead rows, missing capacitive grid columns, or corner click dead zones.',
      },
      {
        name: 'Draw fast diagonals and smooth circles',
        text: 'Watch the plotted trail for straight-line chord jumps, sudden coordinate teleportation, or gaps where the trackpad digitizer dropped packets mid-stroke.',
      },
      {
        name: 'Test multi-finger gestures and wheel events',
        text: 'Perform two-finger vertical scrolls, horizontal swipes, and pinch-to-zoom motions to confirm smooth delta reporting without erratic direction reversals.',
      },
      {
        name: 'Compare battery versus plugged-in charger behavior',
        text: 'Repeat a slow diagonal swipe while unplugging your AC power adapter; if jitter disappears on battery, an ungrounded charger is injecting electrical noise into the capacitive sensor.',
      },
    ],
    faq: [
      {
        q: 'Why does my laptop touchpad jump erratically only while the charger is plugged in?',
        a: 'Cheap or poorly grounded AC power adapters leak common-mode switching noise (typically 50/60 Hz mains harmonics or high-frequency SMPS ripple) onto the laptop chassis ground, disrupting the micro-picofarad capacitance measurements of the trackpad controller. Testing on battery immediately isolates charger noise from hardware failure.',
      },
      {
        q: 'Why do touchpad edges stop tracking even when the hardware is healthy?',
        a: 'Windows Precision Touchpad drivers, macOS Trackpad firmware, and libinput on Linux intentionally enforce edge palm-rejection zones (often 5 to 12 mm along the left, right, and bottom margins) to stop accidental cursor moves while typing. Start your finger inside the center and drag outward to distinguish palm rejection from a physical dead zone.',
      },
      {
        q: 'Can a browser read raw absolute X/Y finger coordinates from a laptop trackpad?',
        a: 'Browsers receive OS-processed Pointer Events (pointermove, wheel, and touch events on touchscreens) rather than raw I2C/HID finger matrices from a trackpad. That means the heatmap measures the combined behavior of your capacitive digitizer, OS acceleration curve, and driver gesture pipeline.',
      },
      {
        q: 'What causes a straight dead stripe across a touchscreen or trackpad?',
        a: 'Capacitive sensors use an intersecting grid of transmit (TX) and receive (RX) ITO electrode lines. A cracked glass trace, loose ribbon cable pin, or corroded flex connector disables an entire row or column, leaving a sharp, repeatable blank stripe on the coverage map.',
      },
      {
        q: 'How can a swollen laptop battery affect touchpad clicks and tracking?',
        a: 'In most ultrabooks, the lithium-ion battery sits directly beneath the trackpad assembly. Early battery swelling pushes upward on the haptic or dome click plate, eliminating physical click travel and warping the capacitive sensor plane so corners misregister.',
      },
      {
        q: 'What is a healthy cursor event rate for a Windows Precision or MacBook trackpad?',
        a: 'Most modern I2C Windows Precision Touchpads and Apple Force Touch trackpads report pointer updates between 90 Hz and 140 Hz (roughly every 7 to 11 ms). Noticeable stuttering below 60 Hz usually points to CPU throttling, power-saving driver bugs, or Bluetooth interference on external trackpads.',
      },
      {
        q: 'How should I document a touchpad dead zone for a laptop warranty claim?',
        a: 'Sweep the entire pad slowly on battery power until every working area is shaded, leaving the dead strip or unresponsive corner visibly blank. Capture a full-window screenshot alongside a short phone video showing your finger crossing the blank zone on the physical pad; technicians accept that visual evidence quickly because it isolates hardware failure from cursor settings.',
      },
    ],
    related: [
      { id: 'mouse_touch_tester', name: 'Mouse and Touchscreen Tester' },
      { id: 'mouse_polling_rate_hz', name: 'Mouse Polling Rate Test (Hz) & Jitter Benchmark' },
      { id: 'keyboard_latency_test', name: 'Keyboard Latency Test' },
    ],
    articleHtml: `
<h2>How Capacitive Trackpad Sensing and Pointer Events Work</h2>
<p>Modern laptop trackpads and touchscreens operate on <strong>projected mutual capacitance</strong>. Beneath the glass or mylar top layer lies a transparent or PCB-etched grid of orthogonal transmit (TX) and receive (RX) electrodes. When a conductive finger approaches an intersection, it shunts a tiny fraction of the electric field to ground, lowering mutual capacitance at that node. An onboard controller scans the matrix roughly 90 to 140 times per second, calculates each fingertip centroid, filters noise, and sends HID reports over I2C, SPI, or USB to the operating system.</p>
<p>Inside the browser, the <strong>W3C Pointer Events Level 3</strong> specification surfaces those movements through <code>pointermove</code>, <code>pointerdown</code>, <code>wheel</code>, and coalesced sub-frame samples (<code>getCoalescedEvents()</code>). Plotting every reported coordinate onto a continuous coverage canvas makes invisible micro-stutters, dropped frames, and repeating dead strips immediately visible without installing proprietary vendor utilities.</p>

<h2>Touchpad Symptom Diagnostic Reference</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Heatmap Pattern</th>
        <th class="px-4 py-3">Most Likely Root Cause</th>
        <th class="px-4 py-3">First Verification Step</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Sharp vertical or horizontal blank stripe</td>
        <td class="px-4 py-3">Broken TX/RX electrode trace or loose FFC ribbon pin</td>
        <td class="px-4 py-3">Reseat touchpad ribbon cable or test in UEFI/BIOS menu</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Jittery zigzag trail only on AC power</td>
        <td class="px-4 py-3">Ungrounded charger injecting switching noise into chassis</td>
        <td class="px-4 py-3">Unplug power brick and repeat slow diagonal sweep</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Dead 8–10 mm border on left/right edges</td>
        <td class="px-4 py-3">OS palm-rejection zone (normal software filtering)</td>
        <td class="px-4 py-3">Begin drag near center and glide smoothly to edge</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Stiff click + intermittent center touch</td>
        <td class="px-4 py-3">Swollen battery pressing beneath trackpad module</td>
        <td class="px-4 py-3">Inspect chassis seam for bulging; discontinue use if swollen</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Erratic two-finger scroll jumps</td>
        <td class="px-4 py-3">Surface moisture, oil film, or outdated I2C HID driver</td>
        <td class="px-4 py-3">Wipe with 70% isopropyl microfiber cloth and retest</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Isolating Software Drivers From Physical Digitizer Failure</h2>
<p>Before ordering a replacement trackpad assembly, always separate OS driver behavior from hardware faults. First, verify whether the dead region disappears when you start your gesture near the center and sweep outward—that confirms aggressive <strong>Windows Precision Touchpad</strong> or <strong>libinput</strong> palm rejection rather than a broken sensor. Second, check pointer smoothness on battery power to rule out third-party USB-C or barrel-jack charger grounding noise. Third, test in a clean secondary profile or BIOS setup screen if available: if the exact same coordinate band fails outside your desktop operating system, the capacitive matrix or its flex cable is physically damaged.</p>

<h2>Testing Glass vs. Mylar Touchpads &amp; Pre-Repair Checks</h2>
<p>Surface material strongly affects finger friction and capacitive signal-to-noise ratio. Smooth etched-glass trackpads on flagship laptops maintain consistent dielectric thickness and resist moisture pooling, whereas textured mylar/plastic pads wear polished center patches over time that change glide resistance and trap skin oils. Before disassembling a laptop chassis, wipe the surface thoroughly with a barely damp isopropyl microfiber cloth, disable third-party mouse remappers, and verify whether the firmware offers a Windows Precision Touchpad sensitivity setting (Most Sensitive vs. Medium Sensitivity). If dead columns persist identically after cleaning and toggling OS sensitivity—especially in a BIOS or Linux live-USB screen—replace the trackpad module or inspect the motherboards ZIF ribbon latch for bent pins.</p>

<h2>Browser Measurement Scope &amp; Limitations</h2>
<ul>
  <li><strong>Relative Cursor Acceleration:</strong> Desktop browsers map laptop trackpad motion through your OS cursor acceleration curve rather than exposing raw millimeter finger positions on the pad. Set pointer speed to default and disable enhance-pointer-precision for the clearest linear sweep.</li>
  <li><strong>Touchscreen vs. Trackpad Multi-Touch:</strong> On touchscreens, browsers expose individual <code>pointerId</code> contacts for 5- to 10-finger simultaneous mapping. On laptop trackpads, the OS translates multi-finger swipes into synthetic <code>wheel</code> and zoom events instead of separate raw touch contacts.</li>
  <li><strong>Display Refresh Quantization:</strong> Visual rendering updates at your screen refresh rate (60 Hz to 240 Hz), though coalesced pointer events still capture finer intermediate samples between frames in Chromium and Firefox.</li>
  <li><strong>Safety Note on Battery Swelling:</strong> If your trackpad is lifting above the palm rest or refuses to click down physically, stop charging the laptop and have a technician inspect the lithium-ion battery pack promptly.</li>
</ul>
`,
  },

  life_stats_dashboard: {
    name: 'Life in Numbers & Exact Age Calculator',
    title: 'Life in Numbers & Exact Age Calculator',
    description:
      'Calculate exact days lived, live age, estimated heartbeats, breaths, sleep hours, Earth orbital distance, and upcoming milestones locally.',
    quickAnswer:
      'Enter your birth date to calculate your exact calendar age down to the second alongside real-time physiological and astronomical estimates—including total days lived, approximate heartbeats, breaths taken, hours slept, lunar cycles witnessed, and kilometers traveled around the Sun. All date arithmetic runs locally in your browser without storing your birthday.',
    howTo: [
      {
        name: 'Enter your birth date (and optional birth time)',
        text: 'Select your year, month, and day of birth in the date input. Adding your local birth hour sharpens total hours, minutes, and seconds lived.',
      },
      {
        name: 'Inspect exact calendar age and total days lived',
        text: 'Read your leap-year-accurate years, months, days, and cumulative day count updating live every second.',
      },
      {
        name: 'Review physiological lifetime estimates',
        text: 'Explore approximate cumulative heartbeats, breaths, and hours spent sleeping derived from standard adult baseline averages.',
      },
      {
        name: 'Check astronomical and orbital distance counters',
        text: 'See how many synodic lunar months you have lived through and how many billions of kilometers Earth has carried you around the Sun.',
      },
      {
        name: 'Track upcoming round-number life milestones',
        text: 'Note exact calendar dates for major milestones such as 10,000 days, 15,000 days, 500,000 hours, or 1 billion seconds lived.',
      },
    ],
    faq: [
      {
        q: 'How does the calculator account for leap years and varying month lengths?',
        a: 'Calendar age uses exact Gregorian date arithmetic—counting actual 366-day leap years (years divisible by 4, excluding century years not divisible by 400) and the exact 28, 29, 30, or 31 days in each calendar month rather than multiplying by a flat 365.25.',
      },
      {
        q: 'When do you turn 1 billion seconds old or reach 10,000 days lived?',
        a: 'You reach 10,000 days lived at approximately 27 years and 4.5 months old (27.38 years). You turn 1,000,000,000 (1 billion) seconds old at roughly 31 years and 8.2 months old (11,574 days), and 2 billion seconds old at about 63 years and 4.5 months.',
      },
      {
        q: 'How accurate are the lifetime heartbeat and breath counts?',
        a: 'They are population-baseline estimates, not medical measurements. The calculator multiplies elapsed minutes by typical adult resting averages (around 70–72 beats per minute and 14–16 breaths per minute). Infants have higher heart rates (100–140 bpm) while endurance athletes often sit near 45–55 bpm, so personal cumulative totals vary.',
      },
      {
        q: 'How is Earth orbital distance around the Sun calculated?',
        a: 'Earth orbits the Sun at a mean orbital velocity of approximately 29.78 km/s (107,208 km/h), covering roughly 940 million kilometers per sidereal year (365.256 days). Multiplying elapsed seconds by 29.78 km/s gives your cumulative heliocentric travel distance.',
      },
      {
        q: 'Does the tool store or transmit my birth date to a database?',
        a: 'No. Your birth date is evaluated strictly in browser memory via JavaScript Date calculations to render your live counters and disappears as soon as you clear the input or close the tab.',
      },
      {
        q: 'Why does the lunar cycle count differ from my number of calendar months?',
        a: 'A calendar month averages 30.44 days, whereas a synodic lunar month (full moon to full moon) lasts 29.53059 days. Over a 30-year span, you experience roughly 371 full lunar cycles compared to 360 calendar months.',
      },
      {
        q: 'How do leap years affect someone born on February 29?',
        a: 'A person born on Leap Day (February 29) ages at the exact same continuous rate in days, hours, and seconds as anyone else. In non-leap years, chronological age turns over between February 28 and March 1 depending on local legal convention, while exact day counts and milestones like 10,000 days remain unaffected.',
      },
    ],
    related: [
      { id: 'wrist_watch_visualizer', name: 'Watch & Bracelet Sizer' },
      { id: 'chat_timeline_visualizer', name: 'Communication History Graph' },
      { id: 'ig_follower_insights', name: 'Instagram Follower Insights' },
    ],
    articleHtml: `
<h2>The Calendar, Physiological, and Orbital Math Behind Your Life Metrics</h2>
<p>Turning a single birth date into exact chronological, biological, and astronomical numbers blends three different measurement domains: <strong>Gregorian calendar arithmetic</strong>, <strong>human physiological baselines</strong>, and <strong>NASA/IAU solar-system constants</strong>. Rather than dividing milliseconds by a rough 365-day approximation—which drifts by a full week after three decades—exact age engines compute elapsed UTC or local calendar boundaries across real leap years (including century rules under the proleptic Gregorian calendar).</p>
<p>From total elapsed seconds (<code>Δt</code>), every derived counter follows transparent linear constants: orbital travel around the Sun equals <code>Δt × 29.78 km/s</code> (mean Earth heliocentric speed), synodic lunar cycles equal <code>Δt / (29.53059 × 86,400 s)</code>, and cumulative baseline heartbeats scale proportionally to resting beats per minute across elapsed minutes.</p>

<h2>Notable Round-Number Life Milestones Reference</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Milestone</th>
        <th class="px-4 py-3">Approximate Age</th>
        <th class="px-4 py-3">Exact Unit Equivalent</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">10,000 Days</td>
        <td class="px-4 py-3">~27 years, 4.5 months</td>
        <td class="px-4 py-3">240,000 hours / 864,000,000 seconds</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">1 Billion Seconds</td>
        <td class="px-4 py-3">~31 years, 8.2 months</td>
        <td class="px-4 py-3">11,574.07 days</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">15,000 Days</td>
        <td class="px-4 py-3">~41 years, 0.8 months</td>
        <td class="px-4 py-3">360,000 hours / 1.296 billion seconds</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">500,000 Hours</td>
        <td class="px-4 py-3">~57 years, 0.5 months</td>
        <td class="px-4 py-3">20,833.33 days / 1.8 billion seconds</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">2 Billion Seconds</td>
        <td class="px-4 py-3">~63 years, 4.5 months</td>
        <td class="px-4 py-3">23,148.15 days</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">30,000 Days</td>
        <td class="px-4 py-3">~82 years, 1.6 months</td>
        <td class="px-4 py-3">720,000 hours / 2.592 billion seconds</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Physiological Baselines &amp; Reference Constants</h2>
<ul>
  <li><strong>Heartbeats (~70–72 bpm baseline):</strong> Standard adult resting heart rate ranges from 60 to 100 bpm according to the American Heart Association. Over 30 years (~15.78 million minutes), a 72 bpm baseline exceeds 1.13 billion beats.</li>
  <li><strong>Breaths (~15–16 breaths/min baseline):</strong> Typical resting adult respiratory rate sits between 12 and 20 breaths per minute, yielding roughly 21,600 to 23,000 breaths per day.</li>
  <li><strong>Sleep Hours (~8 h/day baseline):</strong> Assuming an average of one-third of each 24-hour day spent asleep (slightly higher in childhood, slightly lower in mid-adulthood), a 30-year-old has spent roughly 87,600 hours—nearly 10 full years—asleep.</li>
  <li><strong>Earth's Motion Through Space:</strong> Beyond Earth's 29.78 km/s solar orbit, our Solar System revolves around the Milky Way galactic center at roughly 220–230 km/s, though most personal dashboards anchor to the well-defined heliocentric orbit.</li>
  <li><strong>Planetary Orbital Years:</strong> Dividing your exact Earth days lived by another planet's sidereal period converts your age across the solar system—for example, one Martian year lasts 686.98 Earth days (~1.88 Earth years) and one Venusian year lasts 224.70 Earth days (~0.615 Earth years).</li>
</ul>

<h2>Why Human Time Perception Compresses &amp; How Leap-Year Math Stays Exact</h2>
<p>Viewing your age in days, hours, or breaths reframes time differently from annual birthdays alone. Psychologists describe this through the <strong>proportionality effect</strong> (often linked to Paul Janet's logarithmic time hypothesis): when you are 5 years old, one additional year equals 20% of your entire lived memory, whereas at age 40, one year represents only 2.5%. Milestone dashboards break that perceptual compression by surfacing concrete intermediate dates—such as your 10,000th day, 250,000th hour, or 1 billionth second—that fall between round-decade birthdays.</p>
<p>Behind the live counters, Gregorian calendar math avoids the silent drift introduced by naive <code>days / 365.25</code> formulas. Because a tropical solar year lasts approximately <strong>365.24219 days</strong>, the Gregorian calendar inserts a leap day on every year divisible by 4, skips century years not divisible by 400 (so 1900 was not a leap year, while 2000 was), and keeps calendar seasons aligned within roughly one day every 3,000 years. Even on a completely quiet day spent sitting indoors, Earth's orbital velocity carries you roughly 2.57 million kilometers along its path around the Sun, while Earth's axial rotation adds up to ~40,000 km per day near the equator (scaled by <code>cos(latitude)</code> at higher latitudes).</p>

<h2>Accuracy Scope &amp; Limitations</h2>
<ul>
  <li><strong>Time-Zone &amp; Birth-Hour Precision:</strong> If you omit your exact birth time, calculations default to 00:00 local time on your birth date, which introduces up to a 24-hour uncertainty on seconds and hours lived (and minor daylight saving shifts of ±1 hour).</li>
  <li><strong>Individual Biological Variance:</strong> Lifetime heartbeat, breath, and sleep numbers are illustrative population averages rather than personalized biometric records; childhood heart rates, fitness levels, altitude, and sleep habits all shift true individual totals significantly.</li>
  <li><strong>Entertainment &amp; Perspective Tool:</strong> These physiological counters are for personal curiosity and milestone celebration only and should not be interpreted as clinical health or lifespan predictions.</li>
</ul>
`,
  },

  oled_burn_in_fixer: {
    name: 'OLED Image Retention Sweep & Refresher',
    title: 'OLED Image Retention Sweep & Refresher',
    description:
      'Run gentle full-screen color uniformity sweeps for temporary OLED image retention and learn what can vs. cannot fix permanent burn-in.',
    quickAnswer:
      'Run full-screen color cycling and moving uniformity sweeps in your browser to help clear temporary OLED or LCD image retention (ghosting) and inspect panel wear. Note an important hardware reality: software color sweeps cannot reverse permanent organic OLED burn-in—use built-in TV or monitor Pixel Refresh cycles for true voltage compensation.',
    howTo: [
      {
        name: 'First confirm whether you have temporary retention or permanent burn-in',
        text: 'Display a flat 50% gray or solid red/magenta screen and inspect the faint ghost logo. Temporary retention fades within minutes of varied content, whereas permanent burn-in stays fixed after power cycles.',
      },
      {
        name: 'Review the photosensitivity notice before starting rapid patterns',
        text: 'Do not run flashing or high-contrast strobing color patterns if you or anyone nearby has photosensitive epilepsy or migraine triggers; choose slow, smooth gradients instead.',
      },
      {
        name: 'Lower display brightness to a moderate level (35%–55%)',
        text: 'Avoid running full-white or full-brightness sweeps on OLED panels, which generates heat and accelerates organic emitter aging without clearing retention faster.',
      },
      {
        name: 'Run a short 5- to 15-minute full-screen uniformity sweep',
        text: 'Press F11 or click Fullscreen and let the moving RGB and smooth sweep exercise stuck subpixels briefly while monitoring panel warmth.',
      },
      {
        name: 'Use your display manufacturer built-in Pixel Refresh for persistent marks',
        text: 'If ghosting remains after 15 minutes, stop browser sweeps and trigger the hardware OLED Pixel Cleaning or Panel Refresh routine inside your TV or monitor OSD menu.',
      },
    ],
    faq: [
      {
        q: 'Can a website or YouTube video truly fix permanent OLED burn-in?',
        a: 'No. Permanent OLED burn-in happens because individual organic light-emitting diodes (especially blue and red subpixels) physically degrade and lose peak luminance faster in areas that showed static bright HUDs or news tickers. No browser color video can regenerate degraded organic material—at best, prolonged aggressive cycling wears down surrounding healthy pixels to make uneven wear slightly less obvious, which shortens total panel lifespan.',
      },
      {
        q: 'What is the difference between temporary image retention and permanent burn-in?',
        a: 'Temporary image retention (also called ghosting) is a short-term charge buildup in the thin-film transistor (TFT) backplane after showing a static high-contrast window. It normally clears within minutes of varied motion or a gentle color sweep. Permanent burn-in is physical luminance decay of the OLED emitters and remains visible even after a full hardware Pixel Refresh.',
      },
      {
        q: 'Why is my TV or monitor built-in Pixel Refresh better than a browser sweep?',
        a: 'Hardware Pixel Cleaning (such as LG OLED Pixel Cleaning, Samsung Panel Care, or Dell/Alienware QD-OLED Pixel Refresh) measures each pixel TFT threshold voltage directly in firmware and recalibrates driving currents across the panel—a hardware-level electrical process that no web page can access.',
      },
      {
        q: 'How long is it safe to run a browser color sweep on an OLED screen?',
        a: 'Keep browser uniformity sweeps short—typically 5 to 15 minutes at moderate brightness (40%–55%)—strictly to exercise temporary image retention or check uniformity. Never leave a browser burn-in video running overnight at 100% HDR brightness, as excess heat accelerates permanent emitter wear.',
      },
      {
        q: 'Does this tool also work for LCD IPS image persistence or stuck pixels?',
        a: 'Yes. On IPS and VA LCD panels, temporary image persistence occurs when liquid crystals remain slightly polarized after hours of static high-contrast borders. Gentle full-screen color sweeps and cycling patterns often clear temporary LCD persistence effectively, and stuck subpixels sometimes respond to localized rapid switching.',
      },
      {
        q: 'What daily settings actually prevent OLED burn-in on desktop monitors and phones?',
        a: 'Enable auto-hide for desktop taskbars, switch to dark mode themes, keep SDR desktop brightness comfortable (100–160 nits), set a 3- to 5-minute blank screensaver, keep built-in Pixel Shift / Logo Luminance Adjustment enabled, and never unplug an OLED TV immediately after turning it off so standby compensation cycles can finish.',
      },
      {
        q: 'Why do red, yellow, and cyan HUD icons burn into OLED panels faster than dark gray elements?',
        a: 'OLED subpixel wear scales nonlinearly with drive current and heat. Saturated bright red, yellow (red + green), and pure white banners hold high voltage on specific emitters continuously, whereas dark gray or translucent HUDs draw a fraction of the current and age far more evenly across the panel.',
      },
    ],
    related: [
      { id: 'oled_burnin_protector', name: 'OLED Burn-In & Gray Uniformity Test' },
      { id: 'dead_pixel_check', name: 'Dead Pixel Checker' },
      { id: 'dead_pixel_strobe', name: 'Stuck Pixel Fixer' },
    ],
    articleHtml: `
<h2>Temporary Image Retention vs. Permanent OLED Burn-In</h2>
<p>Before running any screen refresher, it is essential to separate two look-alike symptoms that have completely different physical mechanisms. <strong>Temporary image retention</strong> occurs in the thin-film transistor (TFT) switching layer when static bright elements leave residual trapped charge, causing a faint ghost outline that typically dissipates after 5 to 20 minutes of varied motion or a gentle uniformity sweep.</p>
<p><strong>Permanent OLED burn-in</strong> (differential emitter aging), by contrast, is cumulative chemical degradation of the organic emissive subpixels themselves. Because every organic diode loses brightness proportionally to cumulative drive current and junction temperature, a static red channel banner or bright white taskbar ages those specific subpixels faster than neighboring pixels. A browser tool can help clear temporary charge retention and reveal subtle wear patterns, but it cannot chemically restore aged organic material.</p>

<h2>What Actually Helps Each Display Issue</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Panel Symptom</th>
        <th class="px-4 py-3">Browser Color Sweep</th>
        <th class="px-4 py-3">Built-In Hardware Pixel Refresh</th>
        <th class="px-4 py-3">Best Recommended Action</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Temporary OLED / LCD Ghosting</td>
        <td class="px-4 py-3">Helpful (5–15 min gentle sweep)</td>
        <td class="px-4 py-3">Effective (short 4-hour standby cycle)</td>
        <td class="px-4 py-3">Run brief varied sweep at medium brightness</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Single Stuck RGB Subpixel (LCD)</td>
        <td class="px-4 py-3">Occasionally helps via fast transitions</td>
        <td class="px-4 py-3">Not applicable on most LCDs</td>
        <td class="px-4 py-3">Test targeted stuck-pixel stimulation briefly</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Mild Permanent OLED Burn-In</td>
        <td class="px-4 py-3">Cannot restore emitters (avoid long runs)</td>
        <td class="px-4 py-3">Compensates TFT voltage unevenness</td>
        <td class="px-4 py-3">Run 1x manufacturer Panel Refresh in OSD</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Severe Logo / Ticker Burn-In</td>
        <td class="px-4 py-3">Ineffective (adds unnecessary wear)</td>
        <td class="px-4 py-3">Partial masking at best</td>
        <td class="px-4 py-3">Check warranty burn-in coverage or panel service</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Safe Usage Guidelines &amp; Photosensitivity Notice</h2>
<ul>
  <li><strong>Photosensitivity &amp; Seizure Caution:</strong> Flashing color cycles and rapid high-contrast patterns can trigger seizures in individuals with photosensitive epilepsy or provoke visual migraines. Avoid fast strobe modes if anyone in the room is sensitive to flashing light, and never stare directly into high-frequency sweeps.</li>
  <li><strong>Do Not Over-Run Aggressive Sweeps:</strong> Running full-brightness white or flashing "burn-in fixer" loops for hours on an OLED TV or smartphone heats the panel and wears down healthy subpixels faster. Limit browser sweeps to 5–15 minutes at 40%–55% brightness.</li>
  <li><strong>Respect Standby Compensation Cycles:</strong> Most WOLED and QD-OLED monitors automatically run a 5- to 7-minute short compensation cycle after every 4 cumulative hours of use when placed in standby. Leaving your display plugged into standby power (rather than cutting power at a wall strip) is the single most effective maintenance habit.</li>
</ul>

<h2>Understanding WOLED vs. QD-OLED Panel Maintenance</h2>
<p>Modern consumer OLED displays primarily fall into two architectures: <strong>WOLED</strong> (white organic emitters filtered through RGB plus an uncolored white subpixel) and <strong>QD-OLED</strong> (blue organic emitters exciting red and green quantum-dot color converters). Both architectures include multi-tier firmware maintenance routines—a quick 5- to 7-minute TFT compensation cycle triggered automatically in standby after roughly 4 hours of cumulative viewing, and a deeper long-interval panel refresh scheduled every 1,500 to 2,000 hours.</p>
<p>Because firmware compensation directly measures electrical drift across every individual pixel transistor, avoid triggering the deep 1-hour manual panel refresh repeatedly out of impatience. Save manual deep refreshes for genuine persistent ghosting that survives ordinary standby cycles and a brief low-brightness uniformity sweep.</p>

<h2>When to Pair With Uniformity Inspection</h2>
<p>To measure whether temporary ghosting actually faded after a short sweep, open the dedicated <strong>OLED Burn-In &amp; Gray Uniformity Test</strong> and inspect flat 5% gray, 10% gray, pure red, and magenta slides in a dim room. Comparing before-and-after inspection frames gives you objective proof of whether retention cleared or whether you should invoke your monitor's hardware Pixel Refresh routine or warranty inspection.</p>
`,
  },

  sensor_dust_visualizer: {
    name: 'Camera Sensor Dust & Spot Visualizer',
    title: 'Camera Sensor Dust Checker & Spot Map',
    description:
      'Upload a stopped-down f/16–f/22 sky or white-wall test photo to map DSLR and mirrorless sensor dust spots clearly in your browser.',
    quickAnswer:
      'Upload a flat-field test photo shot at f/16 to f/22 against a bright sky or white screen to reveal hidden DSLR and mirrorless camera sensor dust. Automated local contrast inversion turns faint gray smudges into high-contrast spot maps inside your browser so you can pinpoint exact debris coordinates before cleaning.',
    howTo: [
      {
        name: 'Shoot a stopped-down flat-field reference photo (f/16–f/22)',
        text: 'Switch your camera to Aperture Priority (Av/A), select f/16 or f/22, set ISO 100–200, and switch your lens to manual focus set at infinity (or completely defocused).',
      },
      {
        name: 'Photograph a uniform bright surface while gently panning',
        text: 'Aim at a cloudless blue sky or a blank white monitor screen from 30 cm away and slightly move the camera during a ~1/15 s exposure so background texture blurs out completely.',
      },
      {
        name: 'Upload the JPEG or PNG test frame to the visualizer',
        text: 'Drop your test image into the browser workspace. Processing happens locally on an HTML5 Canvas without uploading your photos to an external server.',
      },
      {
        name: 'Increase contrast boost or toggle inverted dust-map view',
        text: 'Adjust the auto-levels / contrast stretch slider so subtle 2% luminance dips jump out as crisp dark rings or bright inverted dots across the sensor frame.',
      },
      {
        name: 'Map inverted sensor coordinates before blowing or swabbing',
        text: 'Remember that camera lenses project an upside-down, horizontally flipped image onto the sensor—a dust spot at the top-left of your photo sits physically near the bottom-right of the sensor filter stack.',
      },
    ],
    faq: [
      {
        q: 'Why does sensor dust show up sharply at f/16–f/22 but disappear at f/1.8 or f/2.8?',
        a: 'Dust sits on the protective cover glass roughly 1 to 2 mm in front of the actual silicon photodiodes. At wide apertures like f/1.8, light arrives across a broad cone of angles that wraps around tiny dust specks and blurs their shadows into invisibility. Stopping down to f/16–f/22 narrows the light rays into a nearly collimated beam, casting crisp, dark diffraction shadows onto the sensor pixels.',
      },
      {
        q: 'How do I tell whether a spot is on the sensor versus on my camera lens?',
        a: 'Swap to a second lens and shoot another f/22 sky frame. If the spot stays in the exact same pixel position, it is on the camera sensor cover glass. Front-element lens dust almost never appears as defined dots in photographs; even rear-element dust looks much larger and softer than sensor dust.',
      },
      {
        q: 'Where is a dust spot physically located on the sensor compared to my photo?',
        a: 'Because a camera lens projects an inverted image onto the sensor, coordinates are flipped both vertically and horizontally when facing the exposed sensor from the front mount. A spot near the top of your image sits near the bottom edge of the sensor, and left-right swaps depending on whether you view the sensor from the front or back.',
      },
      {
        q: 'What is the safest order for cleaning camera sensor dust?',
        a: 'Always follow a three-step escalation: (1) run your camera built-in ultrasonic sensor-clean vibration cycle, (2) hold the camera mount facing downward and puff clean air with a filtered rubber rocket blower—never compressed canned air, which can spray liquid propellant—and (3) only if oil or welded spots remain, use a single-use sensor-width wet swab matched to Full-Frame (24 mm), APS-C (16 mm), or Micro Four Thirds (12 mm).',
      },
      {
        q: 'Why do some spots look like faint rings or oily halos instead of sharp dots?',
        a: 'Dark, crisp specks are usually dry lint or dust resting on the optical low-pass / IR-cut cover glass. Translucent spots with softer edges or bright-centered diffraction rings are commonly microscopic shutter-lubricant oil droplets or dried moisture spots that require a proper wet sensor swab rather than an air blower.',
      },
      {
        q: 'Does a raw DNG/CR3/NEF file work directly, or should I export a JPEG/PNG first?',
        a: 'Browsers natively decode standard JPEG, PNG, and WebP images on Canvas. Convert your camera RAW test frame to a full-resolution JPEG or PNG without applying Lens Vignetting Correction or Spot Removal first so every dust shadow remains intact.',
      },
      {
        q: 'Should I ever use compressed air cans or alcohol wipes on a camera sensor?',
        a: 'Never use compressed canned air on a camera sensor—propellant droplets can freeze and leave permanent chemical residue on the cover glass, and high-pressure blasts can damage fragile shutter blades or IBIS stabilizers. Use only a filtered manual hand blower or purpose-made optical sensor fluid with single-use lint-free swabs.',
      },
    ],
    related: [
      { id: 'focal_length_sim', name: 'Focal Length & Depth of Field Simulator' },
      { id: 'exposure_triangle_sim', name: 'Exposure Triangle & ND Filter Long-Exposure Simulator' },
      { id: 'oled_burnin_protector', name: 'OLED Burn-In & Gray Uniformity Test' },
    ],
    articleHtml: `
<h2>Optical Physics of Sensor Dust Shadows &amp; Flat-Field Enhancement</h2>
<p>Camera sensor dust rarely rests directly on the silicon photosites; instead, particles settle on the top surface of the <strong>optical cover-glass stack</strong> (infrared-cut filter, anti-aliasing filter, and ultrasonic piezo element), roughly 0.8 mm to 2.5 mm in front of the imaging plane. According to geometric optics, the penumbra blur diameter of a dust shadow scales inversely with the f-number (<code>d ≈ t / N</code>, where <code>t</code> is cover-glass thickness and <code>N</code> is the aperture f-stop). At <strong>f/2.0</strong>, a 30-micron dust speck casts a diffuse shadow hundreds of microns wide that blends seamlessly into the scene. At <strong>f/22</strong>, that same particle casts a tight, high-contrast spot clearly visible against bright skies or studio backdrops.</p>
<p>Because natural lens vignetting and subtle sky gradients span far wider brightness ranges than a 3% dust shadow, human eyes miss dozens of early spots on an unedited frame. This visualizer applies local contrast stretching and inverted tonal mapping in browser canvas memory, flattening smooth vignetting while amplifying localized luminance dips so every particle stands out like a star chart.</p>

<h2>Sensor Format &amp; Safe Cleaning Reference</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Camera Sensor Format</th>
        <th class="px-4 py-3">Sensor Dimensions</th>
        <th class="px-4 py-3">Matching Wet Swab Width</th>
        <th class="px-4 py-3">Recommended Test Aperture</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Medium Format (44x33)</td>
        <td class="px-4 py-3">43.8 × 32.9 mm</td>
        <td class="px-4 py-3">33 mm swab (or two passes)</td>
        <td class="px-4 py-3">f/22 – f/32</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Full-Frame (35mm)</td>
        <td class="px-4 py-3">36.0 × 24.0 mm</td>
        <td class="px-4 py-3">24 mm swab</td>
        <td class="px-4 py-3">f/16 – f/22</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">APS-C (Canon / Nikon / Sony / Fuji)</td>
        <td class="px-4 py-3">~22.3–23.6 × 14.9–15.7 mm</td>
        <td class="px-4 py-3">16 mm swab</td>
        <td class="px-4 py-3">f/16 – f/22</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Micro Four Thirds (MFT)</td>
        <td class="px-4 py-3">17.3 × 13.0 mm</td>
        <td class="px-4 py-3">12 mm swab</td>
        <td class="px-4 py-3">f/16</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Shooting a Clean Flat-Field Test Frame (Avoiding False Positives)</h2>
<ul>
  <li><strong>Defocus Completely:</strong> Set the lens to manual focus at infinity while aiming at a close white monitor (or close-focus while aiming at a clear sky) so monitor pixel grids, clouds, or dust on your screen never masquerade as sensor spots.</li>
  <li><strong>Use Slight Camera Motion:</strong> A 1/10 s to 1/4 s shutter speed while gently waving the camera across a white wall averages out wall texture while keeping sensor-fixed dust razor sharp.</li>
  <li><strong>Turn Off In-Camera Dust Delete Data:</strong> Disable automatic dust-removal profiles or clone-stamp presets before exporting your test JPEG so you inspect the true physical condition of the cover glass.</li>
  <li><strong>IBIS Caution When Cleaning:</strong> If your mirrorless camera uses In-Body Image Stabilization (IBIS), activate the camera's official Sensor Cleaning Mode before touching the sensor with a wet swab so the floating stabilization stage locks safely in place (or verify your manufacturer's manual first).</li>
</ul>

<h2>Distinguishing Dust Specks From Hot Pixels and Dead Pixels</h2>
<p>A contrast-stretched flat-field image exposes two completely different defects: optical dust shadows and electronic pixel faults. <strong>Sensor dust</strong> always appears slightly soft-edged, spans multiple pixels (often 10 to 80 pixels across at f/22), grows noticeably blurrier when you reopen the lens from f/22 to f/8, and stays invisible in a lens-cap dark frame. <strong>Hot pixels or stuck photosites</strong>, by contrast, are sharp 1-pixel bright dots (often pure red, green, or blue) that remain identical regardless of aperture and show up clearly on a long-exposure black lens-cap frame. Running your camera's built-in Pixel Mapping utility remaps hot pixels in firmware without any physical cleaning.</p>

<h2>Accuracy Scope &amp; Limitations</h2>
<p>Aggressive contrast enhancement amplifies both real sensor dust and genuine optical artifacts such as heavy JPEG compression blocks, monitor moire, or hot pixels. Always shoot at base ISO (ISO 100–200) at high JPEG quality and confirm persistent spots across two slightly shifted test shots before opening your camera body for wet cleaning.</p>
`,
  },

  gpu_thermal_throttling_test: {
    name: 'Browser GPU Stress & Thermal Test',
    title: 'Browser GPU Stress & Thermal Test',
    description:
      'Stress test your GPU in the browser with sustained WebGL shaders to measure frame-rate stability, frame pacing, and thermal throttling.',
    quickAnswer:
      'Run a sustained real-time WebGL fragment-shader workload directly in your browser to evaluate laptop, desktop, or phone GPU thermal stability without installing native benchmarks. Track live FPS and frame-time curves over 5 to 15 minutes to spot clock throttling, cooling-fan lag, or power-limit drops before gaming or rendering.',
    howTo: [
      {
        name: 'Close heavy background tabs and plug in AC power (for laptops)',
        text: 'Exit competing 3D apps, screen recorders, or hardware-accelerated video streams so the browser workload gets clean access to the GPU.',
      },
      {
        name: 'Record your initial baseline FPS during the first 30 seconds',
        text: 'Start the stress shader at your chosen resolution or complexity tier and note the cold-start frame rate and average frame time in milliseconds (1000 / FPS).',
      },
      {
        name: 'Sustain the workload for 5 to 15 minutes to reach thermal soak',
        text: 'Thin laptops and smartphones typically reach heat-pipe or vapor-chamber saturation between minutes 3 and 10, revealing whether sustained clocks hold steady.',
      },
      {
        name: 'Watch the stability curve for sudden step-downs or stutter spikes',
        text: 'A gradual 5%–10% settle is normal boost decay; a steep drop exceeding 20%–30% or rhythmic frame-time sawtoothing indicates thermal or VRM power throttling.',
      },
      {
        name: 'Stop immediately if chassis temperatures feel uncomfortably hot',
        text: 'Click Stop as soon as you finish logging results, especially on fanless phones or tablets, and compare battery vs. plugged-in cooling profiles if needed.',
      },
    ],
    faq: [
      {
        q: 'Can a browser stress test read my exact GPU temperature in degrees Celsius?',
        a: 'No. For hardware fingerprinting and security reasons, web browsers do not expose raw GPU die temperature sensors (such as NVML, AMD ADL, or Apple SMC telemetry). Instead, this test detects thermal throttling indirectly by tracking sustained FPS decay and frame-time variance over time; pair it with an OS overlay like HWiNFO64, Task Manager, or macOS Activity Monitor if you want exact °C readings.',
      },
      {
        q: 'How much FPS drop indicates real GPU thermal throttling?',
        a: 'Modern GPUs automatically boost clocks aggressively for the first 30 to 90 seconds before settling to their sustained TDP envelope, so a 5% to 12% initial drop is normal. A sustained drop greater than 20% to 30%—or repeating high-low sawtooth oscillations where clocks cut sharply and recover—signals thermal throttling, clogged fans, dried thermal paste, or tight laptop chassis airflow.',
      },
      {
        q: 'Why does my browser FPS cap at 60, 120, or 144 FPS during the test?',
        a: 'Browser animation loops driven by requestAnimationFrame() synchronize to your display VSync refresh rate (60 Hz, 120 Hz, 144 Hz, etc.). If a fast discrete desktop GPU stays locked at your monitor refresh cap, raise the shader complexity or render scale so GPU frame time exceeds one refresh interval (for example, >16.67 ms at 60 Hz) and pushes utilization near 100%.',
      },
      {
        q: 'Can a browser GPU stress test damage my graphics card or laptop?',
        a: 'Healthy modern GPUs and SoCs enforce hardware thermal-junction limits (typically 85–105 °C) and automatic voltage/frequency protection long before silicon damage occurs. Still, avoid blocking laptop intake vents, keep sessions sensible (5–15 minutes), and stop immediately if a laptop with clogged fans exhibits visual artifacts or sudden driver resets.',
      },
      {
        q: 'Why is my laptop running on integrated graphics instead of my NVIDIA/AMD discrete GPU?',
        a: 'Windows Optimus and macOS graphics switching often route web browsers to the power-saving integrated GPU by default. On Windows, open Settings -> System -> Display -> Graphics, select your browser executable, and set it to High Performance to stress your discrete GPU.',
      },
      {
        q: 'What is the difference between thermal throttling and power-limit (TDP) throttling?',
        a: 'Power-limit throttling occurs quickly (within seconds) when the GPU hits its firmware wattage cap and stays steady at a smooth lower clock. Thermal throttling appears minutes later as heat accumulates in the heatsink, causing progressively falling FPS or sawtooth dips until fans ramp up or airflow improves.',
      },
      {
        q: 'How does sustained browser GPU load differ on smartphones and tablets vs. desktops?',
        a: 'Smartphones and thin tablets rely on passive chassis conduction rather than active fans, so they reach thermal soak much faster—often within 2 to 4 minutes—and trim GPU clocks by 20% to 40% to keep skin temperatures comfortable under 42–45 °C. Comparing cold-start FPS against minute-5 FPS highlights how well a mobile SoC holds sustained gaming performance.',
      },
    ],
    related: [
      { id: 'webgpu_vram_thermal_check', name: 'WebGPU VRAM & Thermal Stability Stressor' },
      { id: 'compute_pressure_monitor', name: 'Compute Pressure CPU Monitor' },
      { id: 'battery_discharge_monitor', name: 'Battery Discharge & Drain Curve Monitor' },
    ],
    articleHtml: `
<h2>How Sustained WebGL Shader Stress Reveals GPU Thermal Throttling</h2>
<p>Short 10-second graphics benchmarks rarely expose cooling defects because copper heat pipes, vapor chambers, and aluminum laptop shells absorb dozens of watts of thermal energy before reaching steady-state saturation. By running continuous fragment-shader math across every rendered pixel for 5 to 15 minutes, a browser GPU stress test forces the graphics pipeline through its entire <strong>boost-to-sustained thermal envelope</strong>.</p>
<p>Tracking both <strong>frames per second (FPS)</strong> and <strong>frame time</strong> (<code>Frame Time (ms) = 1000 / FPS</code>) reveals how cleanly your cooling system dissipates heat. A 100% stable card draws a flat line after initial boost settle, whereas a dust-clogged laptop cooler or dried thermal interface compound produces a steady downward FPS slope or periodic sawtooth stalls as firmware repeatedly trips its thermal junction target (<code>TjMax</code>).</p>

<h2>Interpreting Thermal Stability Curves</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">10-Minute FPS Behavior</th>
        <th class="px-4 py-3">Stability Ratio</th>
        <th class="px-4 py-3">Likely Hardware State</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Flat line or gentle 3%–10% early settle</td>
        <td class="px-4 py-3">90% – 100%</td>
        <td class="px-4 py-3">Healthy cooling &amp; normal boost-to-TDP transition</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Gradual 15%–25% fade after minute 3</td>
        <td class="px-4 py-3">75% – 85%</td>
        <td class="px-4 py-3">Moderate thermal soak (common in thin-and-light laptops / phones)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Sharp drop &gt;30% or sawtooth cycling</td>
        <td class="px-4 py-3">&lt; 70%</td>
        <td class="px-4 py-3">Active thermal or VRM throttling; inspect vents, dust, or paste</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Flat lock at 60 / 120 / 144 FPS</td>
        <td class="px-4 py-3">VSync-bound</td>
        <td class="px-4 py-3">GPU not fully loaded—increase resolution/complexity slider</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Practical Troubleshooting When Throttling Appears</h2>
<ul>
  <li><strong>Verify Airflow &amp; Intake Clearance:</strong> Running a laptop on a soft mattress or lap blocks bottom intake grilles and can cut sustained GPU clocks in half within two minutes. Elevate the rear edge 2 to 3 cm on a hard desk and retest to compare stability ratios.</li>
  <li><strong>Clean Fan Fins &amp; Check Thermal Paste Age:</strong> After 2 to 4 years of daily thermal cycling, dust mats inside exhaust fins and dried factory paste increase thermal resistance significantly. Measuring your 10-minute stability ratio before and after cleaning gives a clear quantitative confirmation of improvement.</li>
  <li><strong>Check OS Power Plan &amp; GPU Routing:</strong> Confirm your laptop is plugged into its full-wattage AC adapter (low-wattage USB-C chargers frequently lock discrete GPUs to reduced power budgets) and that your browser is assigned to the high-performance GPU in OS graphics settings.</li>
</ul>

<h2>Frame Pacing, 1% Lows, and Sustained Stability Ratio</h2>
<p>Average FPS alone can hide thermal stutter. A laptop GPU that swings rhythmically between 90 FPS and 28 FPS every ten seconds as its VRM or die repeatedly hits its temperature ceiling may still average 60 FPS while feeling noticeably jerky in real games. Watching both the <strong>stability ratio</strong> (<code>Sustained FPS / Initial Peak FPS × 100%</code>) and frame-time spikes above <code>33.3 ms</code> (30 FPS floor) gives a far more honest picture of real-world thermal headroom.</p>
<p>For repeatable before-and-after cooling diagnostics—such as repasting a laptop heatsink, testing a cooling pad, or comparing silent vs. performance fan curves—keep ambient room temperature consistent, hold screen brightness steady, and run the exact same shader complexity preset for a full 10-minute soak each time.</p>

<h2>Browser Sandbox Scope &amp; Limitations</h2>
<ul>
  <li><strong>No Direct Sensor Telemetry:</strong> WebGL and WebGPU do not expose exact die temperature (°C), fan RPM, or board wattage (W). Always treat FPS stability as a behavioral proxy and pair with a native OS sensor monitor when diagnosing severe overheating.</li>
  <li><strong>VSync &amp; Browser Compositor Overhead:</strong> <code>requestAnimationFrame</code> synchronizes to monitor refresh rates, and browser compositing adds slight CPU overhead compared to bare-metal Vulkan or DirectX 12 stress suites.</li>
  <li><strong>Hardware Safety:</strong> If you observe sudden black flashes, checkerboard shader artifacts, or a WebGL context-lost reset, stop the test promptly—visual corruption under load often points to unstable overclocking, failing VRAM, or outdated GPU drivers.</li>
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

// 1. Apply substantive top-ups to the 4 Part 1 tools without clobbering original contentPrev
for (const [slug, topup] of Object.entries(PART1_TOPUPS)) {
  const filePath = path.join(toolsDir, `${slug}.json`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  if (!data.articleHtml.includes(topup.extraArticleHtml.trim().slice(0, 40))) {
    data.articleHtml = `${data.articleHtml.trim()}\n${topup.extraArticleHtml.trim()}\n`;
  }
  if (!data.faq.some((f) => f.q === topup.extraFaq.q)) {
    data.faq.push(topup.extraFaq);
  }
  if (topup.name) {
    data.name = topup.name;
  }
  data.dateModified = DATE_MODIFIED;
  data.version = 2;
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

// 2. Apply Part 2 upgrades (preserving contentPrev and untouched toolHtml/toolScript/id)
for (const [slug, upd] of Object.entries(UPDATES_BATCH2_PART2)) {
  const filePath = path.join(toolsDir, `${slug}.json`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  if (data.contentPrev && typeof data.contentPrev === 'object') {
    data.contentPrev = data.contentPrev.articleHtml || '';
  } else if (!data.contentPrev) {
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

// 3. Validate all 10 Batch 2 tools and emit docs/batch2-upgraded-tools.json + docs/neon-batch2-2026-12-11.sql
const BATCH2_SLUGS = [
  'haptic_rhythm_designer',
  'gamepad_snapback_diagnostic',
  'dark_pattern_simulator',
  'spatial_audio_seal_tester',
  'hrtf_spatial_audio_profiler',
  'touchpad_gesture_heatmap',
  'life_stats_dashboard',
  'oled_burn_in_fixer',
  'sensor_dust_visualizer',
  'gpu_thermal_throttling_test',
];

const report = [];
let hasFailure = false;

console.log('\n=== BATCH 2 QUALITY VALIDATION ===');
for (const slug of BATCH2_SLUGS) {
  const filePath = path.join(toolsDir, `${slug}.json`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  const metaTitle = `${data.name} | Toolkit Gen`;
  const qaWords = countWords(data.quickAnswer);
  const howToWords = (data.howTo || []).reduce((acc, s) => acc + countWords(s.name) + countWords(s.text), 0);
  const faqWords = (data.faq || []).reduce((acc, f) => acc + countWords(f.q) + countWords(f.a), 0);
  const artWords = countWords(data.articleHtml);
  const totalWords = qaWords + howToWords + faqWords + artWords;

  // Verify every related link exists and is indexable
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
  if (!data.contentPrev) issues.push('missing contentPrev');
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
fs.writeFileSync(path.resolve('docs/batch2-upgraded-tools.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

const neonSql = `-- Parameterized Batched Neon Postgres Update for Batch 2 (10 Tier A Tools)
-- Generated: 2026-12-11 | Zero SELECT * | Reversible via content_prev + version
-- Slugs: ${BATCH2_SLUGS.join(', ')}

ALTER TABLE tools
  ADD COLUMN IF NOT EXISTS content_prev TEXT,
  ADD COLUMN IF NOT EXISTS version INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS optimized_at TIMESTAMPTZ;

-- Parameterized batched update for Batch 2 (bind $1..$6 arrays of length 10)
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

-- Rollback query (restores previous content & decrements version for Batch 2 slugs):
-- UPDATE tools
-- SET content = content_prev, version = GREATEST(version - 1, 1), updated_at = NOW()
-- WHERE slug = ANY($1::text[]) AND content_prev IS NOT NULL;
`;

fs.writeFileSync(path.resolve('docs/neon-batch2-2026-12-11.sql'), neonSql, 'utf8');
console.log('\nWrote docs/batch2-upgraded-tools.json and docs/neon-batch2-2026-12-11.sql');

if (hasFailure) {
  process.exit(1);
}
