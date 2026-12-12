import fs from 'node:fs';
import path from 'node:path';

const UPDATES_BATCH2_PART1 = {
  haptic_rhythm_designer: {
    name: 'Vibration Pattern Designer & Haptic Sequencer',
    title: 'Haptic Vibration Pattern Designer (Web)',
    description:
      'Design, test, and export millisecond navigator.vibrate() haptic pulse arrays in your browser for Android phones and gamepads.',
    quickAnswer:
      'This browser haptic sequencer lets you compose, preview, and copy alternating vibrate-pause millisecond patterns using the W3C Vibration API (navigator.vibrate). Test pulse feel directly on Android mobile browsers or Web Gamepad actuators, compare Linear Resonant Actuator (LRA) click timing against older ERM motors, and export clean JSON or JavaScript snippets.',
    howTo: [
      {
        name: 'Open on a device with a supported vibration actuator',
        text: 'Use Chrome, Edge, or Firefox on Android for direct phone motor testing via navigator.vibrate(), or connect a dual-rumble controller on desktop Chromium for gamepad haptic previews.',
      },
      {
        name: 'Build alternating vibrate and pause intervals in milliseconds',
        text: 'Enter or tap pulse durations (for example, [25, 40, 25] for a crisp double-tap confirmation) where odd indices represent silent gaps between pulses.',
      },
      {
        name: 'Trigger live playback and tune pulse sharpness',
        text: 'Press Play to feel the physical cadence on your device. Shorten pulses toward 10–30 ms for crisp UI ticks on modern LRA motors, or extend to 80–200 ms for strong alerts.',
      },
      {
        name: 'Compare preset UX interaction signatures',
        text: 'Test distinct tactile patterns for success, warning, error, and timer alarms so users can tell notifications apart without looking at the screen.',
      },
      {
        name: 'Export the JavaScript array for your web app',
        text: 'Copy the ready-to-paste navigator.vibrate([...]) snippet and wrap it in a feature-detection check plus user-gesture handler before deploying.',
      },
    ],
    faq: [
      {
        q: 'Why does navigator.vibrate() not work on iPhone Safari or desktop laptops?',
        a: 'Apple WebKit (Safari and all iOS browsers) does not implement the W3C Vibration API, and most desktop laptops lack haptic actuators. Mobile Chrome, Edge, Samsung Internet, and Firefox on Android support navigator.vibrate() when triggered by a user gesture.',
      },
      {
        q: 'How does the alternating array syntax work in navigator.vibrate()?',
        a: 'In navigator.vibrate([v1, p1, v2, p2, v3]), even-indexed numbers (0, 2, 4) specify vibration duration in milliseconds and odd-indexed numbers (1, 3) specify silent pause durations in milliseconds. Calling navigator.vibrate(0) or navigator.vibrate([]) cancels any active pattern immediately.',
      },
      {
        q: 'What is the difference between LRA and ERM phone vibration motors?',
        a: 'Older Eccentric Rotating Mass (ERM) motors spin an off-center weight and take 40 to 80 ms to spin up and brake, making short pulses feel mushy. Modern Linear Resonant Actuators (LRA) oscillate a magnetic mass along a linear axis at resonance (~150–240 Hz), reaching full force in 5 to 15 ms for crisp, click-like haptics.',
      },
      {
        q: 'Can the W3C Vibration API control vibration amplitude or frequency?',
        a: 'No. Standard navigator.vibrate() controls timing (on/off duration in ms) only; it does not expose amplitude or resonant frequency parameters. Designers approximate softer ticks by using very short pulses (10–20 ms) that end before the actuator reaches steady-state amplitude.',
      },
      {
        q: 'Why did my vibration pattern stop working in a background tab or iframe?',
        a: 'Modern Chromium browsers enforce strict user-activation and visibility rules: navigator.vibrate() only fires inside an active, visible top-level document after a user tap or click, preventing spammy background or cross-origin ad vibrations.',
      },
      {
        q: 'What pulse lengths feel best for UI feedback versus urgent alerts?',
        a: 'For subtle tactile UI confirmation on Android LRA phones, 10 to 25 ms works cleanly. Double-pulse success cues often use [15, 45, 20], warning cues use [40, 60, 40], and urgent error alerts use longer bursts such as [80, 50, 80, 50, 120].',
      },
      {
        q: 'How should I handle accessibility for users sensitive to motion or vibration?',
        a: 'Always pair haptic feedback with clear visual cues, respect Android system vibration/Do-Not-Disturb settings (handled automatically by the OS), and provide an in-app toggle for users who prefer silent interaction.',
      },
    ],
    related: [
      { id: 'vibration_motor_test', name: 'Gamepad & Phone Vibration Motor Tester' },
      { id: 'gamepad_snapback_diagnostic', name: 'Gamepad Snapback & Stick Jitter Test' },
      { id: 'ble_rssi_meter', name: 'Bluetooth LE RSSI Signal Meter' },
    ],
    articleHtml: `
<h2>How the W3C Vibration API and Tactile Timing Work</h2>
<p>The <strong>W3C Vibration API</strong> exposes a single browser entry point, <code>navigator.vibrate(pattern)</code>, that drives a device's built-in tactile actuator directly from JavaScript without native app wrappers. When passed an array of positive integers in milliseconds—<code>[on1, off1, on2, off2, ...]</code>—the browser hands the schedule to the host operating system's haptic subsystem, which toggles the motor on and off in hardware timing.</p>
<p>Because the web standard exposes pulse timing rather than voltage amplitude, perceived intensity is governed by the actuator's physical rise-time curve. On a fast <strong>Linear Resonant Actuator (LRA)</strong>, a 12 ms pulse delivers a sharp mechanical "tick" similar to pressing a physical switch, whereas a 120 ms pulse sustains a full-amplitude buzz. Spacing two pulses by fewer than 30 ms blends them together due to mechanical braking inertia; spacing them by 50 to 90 ms creates crisp, distinguishable double-tap rhythms.</p>

<h2>Actuator Hardware &amp; UX Pattern Reference</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">UX Feedback Type</th>
        <th class="px-4 py-3">Suggested Array (ms)</th>
        <th class="px-4 py-3">Total Duration</th>
        <th class="px-4 py-3">Perceived Tactile Feel</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Light Key / Toggle Tick</td>
        <td class="px-4 py-3"><code>[15]</code></td>
        <td class="px-4 py-3">15 ms</td>
        <td class="px-4 py-3">Subtle mechanical detent on LRA phones</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Confirmation / Success</td>
        <td class="px-4 py-3"><code>[18, 45, 28]</code></td>
        <td class="px-4 py-3">91 ms</td>
        <td class="px-4 py-3">Light-then-firm affirmative double tap</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Validation Error / Reject</td>
        <td class="px-4 py-3"><code>[45, 45, 45, 45, 80]</code></td>
        <td class="px-4 py-3">260 ms</td>
        <td class="px-4 py-3">Staccato triple pulse signaling blocked action</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Timer / Interval Cue</td>
        <td class="px-4 py-3"><code>[120, 80, 120]</code></td>
        <td class="px-4 py-3">320 ms</td>
        <td class="px-4 py-3">Unmistakable pocket alert for timers &amp; pacing</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Browser Compatibility, OS Policies, and Limitations</h2>
<ul>
  <li><strong>No iOS WebKit Support:</strong> Safari on iOS and all third-party iOS browsers (which use WebKit under Apple platform rules) leave <code>navigator.vibrate</code> undefined. Progressive Web Apps targeting iOS must treat vibration strictly as progressive enhancement and always guard calls with <code>if ('vibrate' in navigator)</code>.</li>
  <li><strong>User Activation Requirement:</strong> Chrome requires a recent trusted user gesture (click, tap, or keypress) before accepting <code>navigator.vibrate()</code>; calling it during page load or inside unprompted timers silently returns <code>false</code>.</li>
  <li><strong>Maximum Pattern Caps:</strong> Browsers clamp excessively long single pulses or total array durations (typically around 10 seconds per call) to prevent abusive infinite buzzing and battery drain.</li>
  <li><strong>Hardware Variance Across Android Phones:</strong> Flagship X-axis LRA motors reproduce crisp 10–15 ms clicks reliably, whereas budget ERM coin motors may barely move on pulses shorter than 25–30 ms. Always test on at least one midrange device before shipping very short patterns.</li>
</ul>

<h2>Who Should Use It and Common Mistakes</h2>
<p>Mobile web developers prototyping PWA micro-interactions, game designers authoring controller/phone tactile rhythms, and accessibility engineers designing eyes-free timer cues can iterate on millisecond timing in seconds without recompiling an Android APK.</p>
<ul>
  <li><strong>Mistake 1 — Forgetting the silent pause index:</strong> Writing <code>[50, 50]</code> vibrates for 50 ms and pauses for 50 ms (one pulse, not two). Two pulses require three numbers: <code>[50, 50, 50]</code>.</li>
  <li><strong>Mistake 2 — Overusing haptics on every scroll or hover:</strong> Constant vibration numbs fingertips and drains battery; reserve haptics for meaningful state transitions like form submission, timer completion, or drag snap points.</li>
  <li><strong>Mistake 3 — Skipping feature detection:</strong> Calling <code>navigator.vibrate()</code> directly throws a <code>TypeError</code> on Safari and desktop browsers without a guard check.</li>
  <li><strong>Mistake 4 — Testing in Silent / Battery Saver mode:</strong> Android Battery Saver and system "Touch Feedback Off" settings suppress browser vibration completely—check OS sound &amp; vibration toggles if a phone stays still.</li>
</ul>

<h3>Authoritative Standards Referenced</h3>
<ul>
  <li><strong>W3C Vibration API Specification:</strong> Official interface definition, pattern list clamping, and document visibility security rules.</li>
  <li><strong>Android Haptics UX Guidelines (Material Design):</strong> Differentiating transient ticks, confirm/reject signatures, and actuator rise-time constraints.</li>
</ul>
`,
  },

  gamepad_snapback_diagnostic: {
    name: 'Gamepad Snapback & Stick Jitter Test',
    title: 'Gamepad Snapback & Stick Jitter Test',
    description:
      'Diagnose controller stick snapback, rebound overshoot, deadzone drift, and polling jitter in real time using the browser Gamepad API.',
    quickAnswer:
      'Gamepad stick snapback occurs when a released thumbstick springs back past center and momentarily registers an opposite-direction input, causing unwanted character turnarounds or menu jumps. Connect your controller over USB or Bluetooth, flick each analog stick sharply to the rim and release, and inspect the live X/Y oscillation trace for rebound overshoot beyond your game deadzone.',
    howTo: [
      {
        name: 'Connect your controller via USB or Bluetooth',
        text: 'Plug in your Xbox, PlayStation DualSense/DualShock, Nintendo Switch Pro, or Hall-effect controller and press any face button so the browser Gamepad API enumerates it.',
      },
      {
        name: 'Record your resting center drift baseline first',
        text: 'Leave both thumbsticks untouched for 5 seconds and note the resting X/Y offset (ideal resting offset is under +/- 0.03; values above +/- 0.08 indicate resting stick drift).',
      },
      {
        name: 'Perform crisp flick-and-release snapback trials',
        text: 'Push the left or right stick fully to one cardinal edge (-1.0 or +1.0), release your thumb cleanly so the spring snaps back freely, and repeat 5 times per axis (Up, Down, Left, Right).',
      },
      {
        name: 'Inspect peak opposite-axis overshoot magnitude',
        text: 'Read the opposite-direction peak on the oscilloscope graph (for example, releasing from +1.00 and rebounding to -0.32). Overshoot exceeding 0.25–0.35 commonly triggers accidental reverse inputs in fighting and platform games.',
      },
      {
        name: 'Compare USB wired vs Bluetooth polling jitter',
        text: 'Check the sample interval readout while making smooth circles; wired USB typically reduces report jitter compared to crowded 2.4 GHz Bluetooth links.',
      },
    ],
    faq: [
      {
        q: 'What is the difference between stick drift and stick snapback?',
        a: 'Stick drift is a steady resting offset where an untouched thumbstick fails to return to (0.00, 0.00), caused by worn carbon potentiometers or debris. Snapback is a dynamic mechanical overshoot where a brand-new or stiff centering spring whips the stick past zero into the opposite direction for 10 to 40 ms right after release.',
      },
      {
        q: 'How much snapback overshoot is considered problematic in games?',
        a: 'Small rebounds under 0.15 typically sit harmlessly inside default game deadzones (0.15–0.20). Rebounds above 0.25 to 0.45 frequently register as accidental opposite inputs in precision games like Super Smash Bros., Rocket League, or low-deadzone FPS titles.',
      },
      {
        q: 'Do Hall-effect or TMR thumbsticks still experience snapback?',
        a: 'Yes—while magnetic Hall-effect and Tunnel Magnetoresistance (TMR) sensors eliminate potentiometer carbon wear (stopping most resting drift), snapback comes from the physical centering spring and thumbstick mass, so stiff new magnetic modules can still rebound past center unless damped or filtered in firmware.',
      },
      {
        q: 'Why does a browser Gamepad API test sometimes miss very brief 4 ms spikes?',
        a: 'Standard browser requestAnimationFrame loops sample navigator.getGamepads() once per display frame (every 16.67 ms at 60 Hz or 4.17 ms at 240 Hz). Testing on a 120 Hz or 240 Hz monitor captures much finer snapback peaks than a 60 Hz screen.',
      },
      {
        q: 'Can software deadzones fix stick snapback without opening the controller?',
        a: 'Raising the inner deadzone slightly above your measured rebound peak (for example, from 0.10 to 0.25) masks minor snapback in most games, though competitive players who prefer tight 0.05 deadzones often install a snapback capacitor filter or apply light damping grease.',
      },
      {
        q: 'Why does my brand-new controller have worse snapback than an older broken-in one?',
        a: 'Fresh centering springs have higher tension and less pivot friction, giving the stick shaft higher momentum when released. After several weeks of normal play, spring tension relaxes slightly and snapback amplitude often drops.',
      },
    ],
    related: [
      { id: 'gamepad_button_input_tester', name: 'Gamepad Button & Trigger Input Tester' },
      { id: 'gamepad_drift_visualizer', name: 'Controller Stick Drift & Circularity Visualizer' },
      { id: 'mouse_polling_rate_hz', name: 'Mouse Polling Rate (Hz) & Jitter Test' },
    ],
    articleHtml: `
<h2>Mechanical Physics of Thumbstick Snapback and Axis Jitter</h2>
<p>Every modern analog thumbstick is a two-axis spring-mass oscillator. When you deflect the stick shaft to maximum travel (<code>axis = +1.00</code>) and let go, stored potential energy in the return spring accelerates the stick cap back toward mechanical zero (<code>0.00</code>). Because the stick cap and gimbal carry rotational inertia—and factory lubrication offers low viscous damping—the shaft overshoots zero and swings briefly into negative values (for example, <code>-0.38</code>) before settling.</p>
<p>This diagnostic polls the W3C <strong>Gamepad API</strong> (<code>navigator.getGamepads()</code>) on every animation frame, plotting normalized floating-point coordinates from <code>-1.000</code> to <code>+1.000</code> for both Left Stick (axes 0/1) and Right Stick (axes 2/3) while logging peak rebound magnitude and inter-sample jitter in milliseconds.</p>

<h2>Snapback &amp; Resting Drift Severity Benchmarks</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Measured Metric</th>
        <th class="px-4 py-3">Healthy Range</th>
        <th class="px-4 py-3">Borderline / Noticeable</th>
        <th class="px-4 py-3">Actionable Fault</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Resting Center Offset</td>
        <td class="px-4 py-3">&lt; 0.04 (&lt; 4%)</td>
        <td class="px-4 py-3">0.05 – 0.09 (5–9%)</td>
        <td class="px-4 py-3">&ge; 0.10 (active stick drift)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Flick-Release Overshoot</td>
        <td class="px-4 py-3">&lt; 0.15 (&lt; 15%)</td>
        <td class="px-4 py-3">0.15 – 0.28 (15–28%)</td>
        <td class="px-4 py-3">&gt; 0.30 (unwanted reverse turn)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Resting Signal Jitter (Noise)</td>
        <td class="px-4 py-3">&lt; 0.005</td>
        <td class="px-4 py-3">0.005 – 0.020</td>
        <td class="px-4 py-3">&gt; 0.025 (dirty potentiometer wiper)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Accuracy, Polling Limits, and Browser Constraints</h2>
<ul>
  <li><strong>Frame-Rate Sampling Ceiling:</strong> Browser Gamepad API polling is synchronized to the display compositor refresh rate (16.67 ms at 60 Hz, 8.33 ms at 120 Hz, 4.17 ms at 240 Hz). While a controller connected over USB may report at 250 Hz to 1,000 Hz (1–4 ms), the browser exposes only the latest HID snapshot per frame—meaning very sharp 8 ms snapback spikes can appear slightly attenuated on a 60 Hz display.</li>
  <li><strong>Built-In OS / Driver Deadzones:</strong> Steam Input, DS4Windows, or Xbox firmware may apply hidden inner deadzones or software snapback suppression before values reach the browser. Close third-party remappers for raw hardware telemetry.</li>
  <li><strong>Thumbstick Cap Mass Matters:</strong> Heavy aluminum replacement thumbsticks or tall extender grips increase rotational moment of inertia (<code>I = m r&sup2;</code>), dramatically amplifying mechanical snapback compared to lightweight stock plastic caps.</li>
</ul>

<h2>Who Should Use It and Common Mistakes</h2>
<p>Competitive platform-fighter and FPS players inspecting new DualSense, Xbox Series, Switch Pro, or Hall-effect gamepads, controller modders tuning snapback capacitors, and buyers verifying used controllers before warranty expiration will get clear objective traces in seconds.</p>
<ul>
  <li><strong>Mistake 1 — Guiding the stick back with your thumb:</strong> Real snapback occurs only when you release the stick cleanly from full tilt and let the spring return unassisted.</li>
  <li><strong>Mistake 2 — Testing only one direction:</strong> Asymmetric spring tension or a single worn potentiometer axis often causes snapback only when releasing from Left (-X) or Up (-Y). Always test all four cardinal directions.</li>
  <li><strong>Mistake 3 — Blaming drift on software when wiper noise is jumping:</strong> Rapid micro-spikes while holding the stick steady at 50% deflection point to carbon track oxidation rather than spring rebound.</li>
</ul>

<h3>Authoritative Standards Referenced</h3>
<ul>
  <li><strong>W3C Gamepad API Specification:</strong> Standard Gamepad axis normalization ([-1.0, +1.0]) and browser input security polling model.</li>
  <li><strong>USB-IF HID Usage Tables (Generic Desktop Game Pad):</strong> Raw 8-bit/16-bit analog axis encoding and USB polling interval descriptors.</li>
</ul>
`,
  },

  dark_pattern_simulator: {
    name: 'Dark Pattern UI Simulator & Audit Lab',
    title: 'Dark Pattern UI Simulator & Audit Lab',
    description:
      'Experience and dissect deceptive UX dark patterns (confirmshaming, roach motel, hidden costs, pre-checked boxes) interactively in your browser.',
    quickAnswer:
      'This interactive UX ethics lab demonstrates common deceptive design patterns—including confirmshaming, misdirection, roach motel cancellation flows, drip pricing, and sneaky pre-selected toggles—side by side with transparent ethical alternatives. Designers, product managers, and consumers can test how friction asymmetry manipulates attention and audit interfaces against FTC and EU Digital Services Act rules.',
    howTo: [
      {
        name: 'Select a deceptive pattern module to test',
        text: 'Choose from interactive UI scenarios such as Cookie Consent Obstruction, Roach Motel Cancellation, Drip Checkout Fees, Confirmshaming Modals, or Fake Scarcity Timers.',
      },
      {
        name: 'Interact with the deceptive flow as a real user',
        text: 'Try to complete the user-friendly goal (such as rejecting non-essential cookies or canceling a trial) and note the extra clicks, inverted button contrast, and guilt-tripping copy.',
      },
      {
        name: 'Inspect the cognitive mechanism breakdown',
        text: 'Review which behavioral bias each interface exploits—such as status-quo bias, loss aversion, visual hierarchy skew, or asymmetric click friction.',
      },
      {
        name: 'Compare side-by-side against the compliant ethical design',
        text: 'Toggle to the transparent reference UI to see symmetrical Accept/Reject buttons, upfront total pricing, and clear one-click cancellation.',
      },
      {
        name: 'Apply the audit checklist to your own product screens',
        text: 'Use the structured taxonomy below to flag high-risk consent banners, billing pages, and account-deletion flows before legal or app-store review.',
      },
    ],
    faq: [
      {
        q: 'What is a UX dark pattern (deceptive design pattern)?',
        a: 'Coined by UX researcher Harry Brignull in 2010 and widely termed "deceptive design patterns" by regulators, a dark pattern is an interface intentionally crafted to steer users into actions they did not intend—such as subscribing, sharing extra personal data, or paying hidden fees—by exploiting visual hierarchy, friction asymmetry, or misleading copy.',
      },
      {
        q: 'Are UX dark patterns illegal under FTC, GDPR, and EU DSA regulations?',
        a: 'Many deceptive patterns carry direct enforcement risk. The US Federal Trade Commission (FTC) prosecutes hidden fees, unauthorized recurring billing, and obstructive cancellation flows under Section 5 of the FTC Act and ROSCA; the EU Digital Services Act (Article 25) and GDPR/EDPB guidelines explicitly restrict deceptive consent interfaces and asymmetric opt-out friction.',
      },
      {
        q: 'What makes a cookie banner a dark pattern under GDPR/EDPB guidance?',
        a: 'Common violations include placing a prominent high-contrast "Accept All" button on the first layer while burying "Reject All" two screens deep, pre-ticking non-essential tracking toggles, or using misleading link colors that hide the decline option.',
      },
      {
        q: 'What is a "Roach Motel" pattern in subscription UX?',
        a: 'A Roach Motel makes signing up effortless (one or two clicks online) while making cancellation deliberately hard—forcing phone calls during limited hours, hiding the cancel button across nested menus, or requiring five consecutive retention surveys.',
      },
      {
        q: 'What is the difference between persuasive design and a dark pattern?',
        a: 'Persuasive design clearly communicates genuine value (such as showing real verified stock or highlighting a popular plan transparently) while respecting informed choice. A dark pattern relies on deception, fabricated urgency, hidden costs, or asymmetric friction that works against the user stated intent.',
      },
      {
        q: 'Who benefits from running a dark pattern audit before shipping UI?',
        a: 'Product designers, growth teams, and compliance reviewers reduce chargebacks, customer support volume, app-store rejections, and regulatory fines while building durable long-term user trust.',
      },
    ],
    related: [
      { id: 'color_blindness_sim', name: 'Color Blindness & WCAG Accessibility Simulator' },
      { id: 'css_oklch_palette_studio', name: 'OKLCH Color Palette & WCAG Contrast Studio' },
      { id: 'browser_fingerprint_id', name: 'Browser Fingerprint & Privacy Surface Inspector' },
    ],
    articleHtml: `
<h2>Taxonomy of Deceptive Design Patterns and Cognitive Mechanisms</h2>
<p>Deceptive UI patterns rarely rely on outright broken software; instead, they systematically weaponize predictable human heuristics—bounded attention, default bias, reading speed under time pressure, and social compliance. Both the <strong>OECD Deceptive Commercial Patterns framework</strong> and the <strong>FTC Staff Report on Bringing Dark Patterns to Light</strong> group high-risk patterns into clear operational categories:</p>

<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Pattern Name</th>
        <th class="px-4 py-3">UI Mechanism</th>
        <th class="px-4 py-3">Ethical Alternative</th>
        <th class="px-4 py-3">Primary Regulatory Risk</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Asymmetric Consent</td>
        <td class="px-4 py-3">1-click Accept; multi-layer Reject</td>
        <td class="px-4 py-3">Equal-weight Accept &amp; Reject on layer 1</td>
        <td class="px-4 py-3">GDPR / EDPB / EU DSA Art. 25</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Roach Motel</td>
        <td class="px-4 py-3">Instant signup; buried/phone-only cancel</td>
        <td class="px-4 py-3">Symmetric online cancel in &le; 2 clicks</td>
        <td class="px-4 py-3">FTC Act Sec. 5 / ROSCA / EU CRD</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Drip Pricing / Sneak into Basket</td>
        <td class="px-4 py-3">Mandatory fees added at final payment step</td>
        <td class="px-4 py-3">All-in upfront total before checkout</td>
        <td class="px-4 py-3">FTC junk-fee &amp; consumer law</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Confirmshaming</td>
        <td class="px-4 py-3">Guilt-tripping decline copy ("No, I hate saving")</td>
        <td class="px-4 py-3">Neutral decline ("No thanks" / "Not now")</td>
        <td class="px-4 py-3">EU DSA / brand trust erosion</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Fake Urgency / Scarcity</td>
        <td class="px-4 py-3">Resetting countdown timers &amp; fabricated stock</td>
        <td class="px-4 py-3">Real inventory &amp; truthful promo end times</td>
        <td class="px-4 py-3">FTC / CMA deceptive advertising</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Evaluating Click Symmetry and Visual Hierarchy</h2>
<p>A practical quantitative audit method used by UX compliance teams is the <strong>Click-Depth &amp; Visual-Weight Ratio</strong>:</p>
<ul>
  <li><strong>Click Parity:</strong> Count the exact number of clicks required to opt in (or subscribe) versus opt out (or cancel). Any flow where opting out requires more than 1 extra confirmation step—or forces a channel switch (web signup to phone cancellation)—flags high friction asymmetry.</li>
  <li><strong>Contrast &amp; Target-Size Parity:</strong> Compare WCAG luminance contrast and clickable bounding area between the business-preferred action and the user-protective action. Using muted light-gray 10 px text for "Reject" next to a 48 px solid primary "Accept" button exploits visual salience bias.</li>
  <li><strong>Default-State Integrity:</strong> Audit every checkbox and toggle during checkout and onboarding. Non-essential marketing emails, add-on insurance, and behavioral ad tracking should start unchecked (opt-in) rather than pre-selected.</li>
</ul>

<h2>Scope and Limitations of This Simulator</h2>
<p>This browser lab uses self-contained mock UI widgets to illustrate deceptive mechanics safely—no real accounts, charges, or cookies are created when interacting with the demo cards. Regulatory compliance depends on jurisdiction, industry sector, and full customer-journey context; this educational simulator does not constitute formal legal advice. Consult qualified privacy or consumer-protection counsel for binding compliance sign-off.</p>

<h2>Who Should Use It and Common Mistakes</h2>
<p>UX designers leading team ethics workshops, product managers reviewing A/B test proposals, computer-science/HCI instructors teaching human factors, and everyday consumers learning to spot manipulative checkout prompts can use this lab interactively.</p>
<ul>
  <li><strong>Mistake 1 — Optimizing short-term A/B conversion without tracking churn or chargebacks:</strong> Deceptive pre-checked add-ons spike day-1 conversion while quietly driving refunds, support tickets, and payment-processor disputes.</li>
  <li><strong>Mistake 2 — Treating WCAG contrast solely as readability while ignoring manipulative hierarchy:</strong> Making an "Unsubscribe" link barely pass contrast inside a wall of tiny text still degrades informed consent.</li>
  <li><strong>Mistake 3 — Copying competitor cookie banners blindly:</strong> Many high-traffic websites still run non-compliant legacy consent dialogs that are actively targeted by European data protection authorities.</li>
</ul>

<h3>Authoritative Regulatory &amp; Research References</h3>
<ul>
  <li><strong>US Federal Trade Commission (FTC):</strong> Bringing Dark Patterns to Light (Staff Report, 2022) and ROSCA enforcement guidance.</li>
  <li><strong>European Data Protection Board (EDPB):</strong> Guidelines 03/2022 on Deceptive Design Patterns in Social Media Platform Interfaces.</li>
  <li><strong>EU Digital Services Act (Regulation 2022/2065, Article 25):</strong> Prohibition on deceptive or manipulative online interface design.</li>
</ul>
`,
  },

  spatial_audio_seal_tester: {
    name: 'Earbud Fit & Sub-Bass Acoustic Seal Test',
    title: 'Earbud Fit & Sub-Bass Acoustic Seal Test',
    description:
      'Test in-ear headphone and earbud silicone or foam tip seal using calibrated 50 Hz vs 500 Hz Web Audio tones to spot bass leakage and L/R mismatch.',
    quickAnswer:
      'An in-ear acoustic seal test plays low-frequency sub-bass tones (typically 40–80 Hz) against a mid-frequency reference (500 Hz) in left and right channels so you can verify whether your silicone or foam ear tips seal tightly. A leaky ear tip vents sub-bass pressure out of the ear canal, making 50 Hz sound weak or hollow compared to 500 Hz.',
    howTo: [
      {
        name: 'Lower device volume to a safe moderate level first',
        text: 'Start around 30 to 40% system volume before pressing play to protect your hearing, and disable bass-boost EQ or spatial upmixing temporarily so you hear raw transducer seal.',
      },
      {
        name: 'Insert your earbuds with your current ear tips',
        text: 'Seat both left and right earpieces comfortably in your ear canals without forcing them deeply, and choose a quiet room with minimal fan or traffic rumble.',
      },
      {
        name: 'Compare 50 Hz sub-bass loudness against the 500 Hz reference',
        text: 'Toggle between the low-frequency seal tone and the 500 Hz reference tone. With a complete acoustic seal, the 50 Hz tone should sound full, warm, and clearly audible rather than thin or missing.',
      },
      {
        name: 'Check Left vs Right channel balance',
        text: 'Sweep L/R isolation tones to spot asymmetric fit—many people have slightly different left and right ear canal diameters and need mismatched tip sizes (for example, Medium left, Large right).',
      },
      {
        name: 'Swap silicone or memory-foam tips and re-test',
        text: 'Try one size larger or a foam tip if sub-bass sounds weak or vanishes when you smile or move your jaw, then confirm steady low-frequency pressure.',
      },
    ],
    faq: [
      {
        q: 'Why does a poor earbud seal kill bass while midrange still sounds loud?',
        a: 'Sealed in-ear monitors rely on pressure-chamber coupling inside the closed ear canal to reproduce low frequencies below 100 Hz cleanly. Even a tiny 1 mm air gap acts as an acoustic high-pass vent that leaks low-frequency pressure out while higher frequencies (above 500 Hz) still radiate into the eardrum.',
      },
      {
        q: 'How does ear tip seal affect Active Noise Cancellation (ANC)?',
        a: 'ANC headphones rely on passive seal first to block mid and high frequencies, plus predictable sealed acoustics for feedback microphones to cancel low-frequency rumble accurately. A leaky tip causes ANC hiss, booming artifacts, and poor low-end noise reduction.',
      },
      {
        q: 'Is it normal to need two different ear tip sizes for my left and right ears?',
        a: 'Yes—human ear canals are frequently asymmetric in diameter and bend angle. Using a Small tip in one ear and a Medium in the other is very common and often fixes phantom stereo image drift immediately.',
      },
      {
        q: 'Why does sub-bass change when I open my jaw or walk around?',
        a: 'Moving the temporomandibular joint (TMJ) changes the cross-section of the outer cartilaginous ear canal. If a silicone tip is slightly too small or slippery, jaw motion breaks the acoustic seal; flanged silicone or slow-rebound memory foam tips hold seal better during movement.',
      },
      {
        q: 'Can this browser test measure exact dB SPL inside my ear canal like Apple Ear Tip Fit Test?',
        a: 'No. Built-in smartphone ANC fit tests (like AirPods Pro) use internal feedback microphones facing the eardrum to measure real-time acoustic transfer function automatically. A browser test relies on your subjective perception of calibrated Web Audio sine sweeps—which is still highly sensitive to bass roll-off.',
      },
      {
        q: 'What is a safe listening volume for running low-frequency sine wave tests?',
        a: 'Keep playback strictly at comfortable conversational loudness (well under 75 dB SPL equivalent). Because human hearing is less sensitive to 40–50 Hz tones (ISO 226 equal-loudness contours), never crank volume to maximum trying to hear a missing sub-bass tone—if you cannot hear 50 Hz at moderate volume, fix the tip seal rather than turning volume up.',
      },
    ],
    related: [
      { id: 'hrtf_spatial_audio_profiler', name: 'Spatial Audio HRTF 3D Sound Test' },
      { id: 'hearing_audiogram_test', name: 'Hearing Frequency & Audiogram Screener' },
      { id: 'lufs_loudness_meter', name: 'LUFS Loudness & True Peak Meter' },
    ],
    articleHtml: `
<div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 mb-6">
  <strong>Hearing Safety Notice:</strong> Start every audio test at low volume and increase gradually only to a comfortable level. Pure low-frequency sine waves can drive headphone diaphragms hard even when they sound quiet to human ears. Informational acoustic check only—not an audiology diagnosis.
</div>

<h2>Acoustics of Ear Canal Coupling and Sub-Bass Leakage</h2>
<p>In-ear monitors (IEMs) and true-wireless earbuds use miniature drivers (6–12 mm dynamic or balanced armature transducers) that move tiny volumes of air. In free open air, such a small diaphragm cannot radiate strong 50 Hz waves effectively. Instead, when an ear tip seals the entrance of the roughly 1 to 2 cm&sup3; human ear canal, the transducer drives a <strong>closed pressure chamber</strong>—where acoustic pressure rises directly proportional to diaphragm displacement all the way down to 20 Hz.</p>
<p>When a gap forms between the silicone flange and canal wall, that vent adds an acoustic parallel compliance/inertance leak, creating a steep <strong>high-pass roll-off</strong> below 150–250 Hz. Depending on leak area, 50 Hz output can drop by 10 to 25 dB while 500 Hz midrange remains nearly unchanged.</p>

<h2>Diagnostic Tone Guide &amp; Seal Interpretation</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Test Signal</th>
        <th class="px-4 py-3">Good Sealed Fit</th>
        <th class="px-4 py-3">Partial / Leaky Seal</th>
        <th class="px-4 py-3">Recommended Fix</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">40 – 60 Hz Sub-Bass Tone</td>
        <td class="px-4 py-3">Full, steady, tactile low hum</td>
        <td class="px-4 py-3">Very faint, thin, or buzzes softly</td>
        <td class="px-4 py-3">Step up 1 ear-tip size or switch to foam</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">50 Hz vs 500 Hz Toggle</td>
        <td class="px-4 py-3">Balanced presence (allowing ISO 226 curve)</td>
        <td class="px-4 py-3">500 Hz dominates dramatically over 50 Hz</td>
        <td class="px-4 py-3">Reseat deeper; lift outer ear gently on insert</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">L / R Channel Pan Check</td>
        <td class="px-4 py-3">Centered phantom image at 60–100 Hz</td>
        <td class="px-4 py-3">Bass pulls strongly toward one ear</td>
        <td class="px-4 py-3">Use larger tip on the weaker-bass side</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Open-Back / Non-Sealed Buds</td>
        <td class="px-4 py-3">Naturally rolled-off sub-bass</td>
        <td class="px-4 py-3">Expected open-fit physics</td>
        <td class="px-4 py-3">Evaluate L/R balance rather than sealed sub-bass</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Accuracy, Equal-Loudness Curves, and Limitations</h2>
<ul>
  <li><strong>ISO 226 Equal-Loudness Contours:</strong> Even with a flawless acoustic seal, the human ear is naturally less sensitive to 50 Hz than to 500–1,000 Hz at moderate listening levels (roughly 15–20 dB lower sensitivity at 50 phon). A healthy seal therefore does not mean 50 Hz sounds louder than 500 Hz—rather, 50 Hz should sound clearly present, rich, and balanced between left and right ears, and should not collapse abruptly when you release gentle finger pressure on the earbud shell.</li>
  <li><strong>Finger-Press Reference Trick:</strong> While playing the 50 Hz tone, gently press both earbuds lightly inward with your fingertips for 2 seconds, then let go. If bass suddenly blooms when pressed and vanishes the instant you let go, your current tips are too small or shallow.</li>
  <li><strong>Driver Tuning &amp; Open-Fit Earbuds:</strong> Classic non-silicone semi-open earbuds (such as standard non-Pro AirPods) intentionally leave the canal unsealed; they will always show natural low-bass roll-off compared to sealed IEMs.</li>
  <li><strong>Earphone EQ &amp; Bluetooth Codecs:</strong> Aggressive ANC adaptive EQ on modern wireless buds can automatically boost bass to partially compensate for minor leaks; toggling ANC off during a quick seal check reveals true passive tip fit more clearly.</li>
</ul>

<h2>Who Should Use It and Common Mistakes</h2>
<p>Anyone unboxing new in-ear monitors or ANC wireless earbuds, musicians fitting custom/universal stage monitors, or commuters noticing poor airplane noise isolation can dial in exact left and right tip sizing in under two minutes.</p>
<ul>
  <li><strong>Mistake 1 — Turning volume up to force sub-bass through a leaky tip:</strong> Raising volume exposes your ears to dangerous midrange peaks when you switch tracks and can overdrive tiny drivers into distortion.</li>
  <li><strong>Mistake 2 — Assuming both ears take the same tip size:</strong> Always run the L/R bass balance check; mismatching M/L tips is often the single biggest upgrade in comfort and soundstage imaging.</li>
  <li><strong>Mistake 3 — Wearing tips that are too large:</strong> Over-sized tips fold inside the ear canal, creating a crease that leaks bass even worse than a small tip while causing soreness within 15 minutes.</li>
</ul>

<h3>Authoritative Acoustic Standards Referenced</h3>
<ul>
  <li><strong>ISO 226:2023:</strong> Acoustics — Normal equal-loudness-level contours (human frequency sensitivity curves across 20 Hz to 12.5 kHz).</li>
  <li><strong>IEC 60318-4:</strong> Electroacoustics — Occluded-ear simulator for the measurement of earphones coupled to the ear by means of ear inserts.</li>
</ul>
`,
  },

  hrtf_spatial_audio_profiler: {
    name: 'Spatial Audio HRTF 3D Sound Test',
    title: 'Spatial Audio HRTF 3D Sound Test',
    description:
      'Test headphone 3D binaural imaging, azimuth localization, elevation cues, and front-back separation using the Web Audio API HRTF panner locally.',
    quickAnswer:
      'Head-Related Transfer Function (HRTF) spatial audio uses tiny interaural time delays (ITD), level differences (ILD), and pinna spectral notches so standard stereo headphones render sounds around your head in 3D space. Put on stereo headphones with OS virtual surround disabled, orbit the sound source across 360 degrees, and verify clean left-right, front-back, and elevation imaging.',
    howTo: [
      {
        name: 'Put on stereo headphones and verify L/R orientation',
        text: 'HRTF binaural cues require direct headphone ear-canal isolation—laptop speakers introduce cross-talk that collapses the 3D illusion. Confirm left cup is on your left ear.',
      },
      {
        name: 'Turn off OS or headset virtual 7.1 surround temporarily',
        text: 'Disable Windows Sonic, Dolby Atmos for Headphones, or gaming headset virtual surround software so you do not double-process HRTF filters and muddy spatial localization.',
      },
      {
        name: 'Orbit the sound source across full 360-degree azimuth',
        text: 'Move the virtual source smoothly around the horizontal circle (0 deg front, 90 deg right, 180 deg behind, 270 deg left) and note whether the sound externalizes outside your head.',
      },
      {
        name: 'Test front-to-back and elevation cues with broadband noise',
        text: 'Switch to broadband pink noise or complex percussive clicks (pure sine waves lack high-frequency pinna cues) and test whether front, rear, above, and below feel distinct.',
      },
      {
        name: 'Check distance attenuation and channel-matching balance',
        text: 'Move the source closer and farther along the center line to confirm centered imaging—any sideways pull at 0 degrees signals headphone driver imbalance or asymmetrical ear-tip seal.',
      },
    ],
    faq: [
      {
        q: 'What is a Head-Related Transfer Function (HRTF)?',
        a: 'An HRTF is the direction-dependent acoustic filter created by the physical shape of your head, shoulders, torso, and outer ears (pinnae). As sound arrives from different angles, your body introduces microsecond timing shifts, head-shadow volume drops, and high-frequency spectral notches that the brain decodes as 3D position.',
      },
      {
        q: 'Why does a sound directly in front sometimes feel like it is behind my head (front-back confusion)?',
        a: 'Points directly in front and directly behind share nearly identical Interaural Time Differences (ITD = 0) and Interaural Level Differences (ILD = 0)—known as the Cone of Confusion. Resolving front vs back depends on individual pinna notches above 4–8 kHz and subtle head movement, so generic browser HRTF profiles can occasionally invert front and back.',
      },
      {
        q: 'Why does Web Audio HRTF not work properly over stereo desk speakers?',
        a: 'With loudspeakers, sound from the left speaker also reaches your right ear (acoustic cross-talk), smearing the delicate microsecond ITD and spectral notch cues engineered for isolated headphone playback.',
      },
      {
        q: 'Why should I turn off gaming headset 7.1 surround when testing HRTF?',
        a: 'Running Web Audio HRTF inside an already active 7.1 virtualizer applies two stacked binaural filters on top of each other, producing hollow comb-filtering, smeared directionality, and metallic reverb.',
      },
      {
        q: 'Why is pink noise or clicks easier to localize in 3D than a 500 Hz sine wave?',
        a: 'Outer-ear pinna ridges are only centimeters wide, meaning they diffract short acoustic wavelengths above ~4 kHz. Broadband signals like clicks, speech, or pink noise excite those high-frequency pinna cues, whereas a single low-frequency sine wave gives almost zero elevation or front-back information.',
      },
      {
        q: 'Can browser HRTF replace personalized ear-scan spatial audio profiles?',
        a: 'Standard Web Audio PannerNode uses a generic anthropometric HRTF dataset (such as KEMAR / IRCAM averages). While horizontal left-right localization is immediately accurate for almost everyone, elevation and front-back realism improve further when matched to individual ear geometry.',
      },
    ],
    related: [
      { id: 'spatial_audio_seal_tester', name: 'Earbud Fit & Sub-Bass Acoustic Seal Test' },
      { id: 'audio_latency_loopback', name: 'Audio Latency Loopback Tester' },
      { id: 'hearing_audiogram_test', name: 'Hearing Frequency & Audiogram Screener' },
    ],
    articleHtml: `
<h2>How Binaural 3D Spatial Audio (ITD, ILD, and Pinna Cues) Works</h2>
<p>Humans localize sound in three dimensions using only two ears by combining three distinct physical cues—known in psychoacoustics as the <strong>Duplex Theory</strong> plus spectral pinna filtering—which this tool synthesizes locally using the browser's <strong>Web Audio API <code>PannerNode</code> (<code>panningModel: 'HRTF'</code>)</strong>:</p>
<ul>
  <li><strong>Interaural Time Difference (ITD):</strong> Because the human head is roughly 17–18 cm wide and sound travels at ~343 m/s in air, a sound arriving from 90&deg; to your right reaches your right ear approximately <strong>0.65 milliseconds (650 &mu;s)</strong> before your left ear. ITD dominates horizontal localization for frequencies below ~1,500 Hz.</li>
  <li><strong>Interaural Level Difference (ILD):</strong> Above ~1,500 Hz, acoustic wavelengths become shorter than head diameter, so your skull casts an acoustic shadow that attenuates sound at the far ear by up to <strong>15–20 dB</strong> at high frequencies.</li>
  <li><strong>Pinna Spectral Cues (Elevation &amp; Front/Back):</strong> The ridges of the outer ear (concha, helix, antihelix) create direction-specific reflections that carve narrow spectral notches between <strong>4 kHz and 12 kHz</strong>, allowing your auditory cortex to distinguish above vs below and front vs back.</li>
</ul>

<h2>Psychoacoustic Localization Cue Breakdown</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Spatial Cue</th>
        <th class="px-4 py-3">Primary Frequency Band</th>
        <th class="px-4 py-3">Physical Magnitude</th>
        <th class="px-4 py-3">Axis Resolved</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">ITD (Time Delay)</td>
        <td class="px-4 py-3">&lt; 1,500 Hz</td>
        <td class="px-4 py-3">0 – 650 &mu;s</td>
        <td class="px-4 py-3">Left / Right Azimuth</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">ILD (Head Shadow)</td>
        <td class="px-4 py-3">&gt; 1,500 Hz</td>
        <td class="px-4 py-3">0 – 20 dB</td>
        <td class="px-4 py-3">Left / Right Azimuth</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Pinna Spectral Notches</td>
        <td class="px-4 py-3">4,000 – 12,000 Hz</td>
        <td class="px-4 py-3">-6 to -20 dB narrow dips</td>
        <td class="px-4 py-3">Elevation &amp; Front / Back</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Direct-to-Reverb Ratio</td>
        <td class="px-4 py-3">Full Band</td>
        <td class="px-4 py-3">Inverse-square roll-off</td>
        <td class="px-4 py-3">Perceived Distance</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Accuracy, Generic HRTF Limits, and Headphone Factors</h2>
<ul>
  <li><strong>Non-Individualized HRTF Dataset:</strong> Chromium, Firefox, and Safari embed a generic anthropometric HRTF impulse set (typically derived from dummy-head KEMAR or IRCAM Listen measurements). Because every person's outer ear folds differ slightly, horizontal panning sounds sharp universally while front-back and vertical elevation accuracy varies from listener to listener.</li>
  <li><strong>Headphone Treble Response:</strong> Pinna elevation cues live in the 4–12 kHz treble region. Heavily veiled headphones with steep treble roll-off—or Bluetooth headsets stuck in low-bandwidth Hands-Free (HFP) mono/narrowband call mode—strip away those notches and flatten the 3D field.</li>
  <li><strong>Static Head Limitation:</strong> In real life, tiny subconscious head turns instantly break front-back ambiguity (turning right makes a front sound shift left, whereas a rear sound shifts right). Without a head-tracking gyroscope, stationary headphones rely strictly on static spectral cues.</li>
</ul>

<h2>Who Should Use It and Common Mistakes</h2>
<p>Gamers evaluating headphone soundstage and imaging precision for competitive FPS footsteps, audio engineers testing Web Audio <code>PannerNode</code> behavior, and buyers comparing open-back vs closed-back headphones can quickly benchmark binaural clarity.</p>
<ul>
  <li><strong>Mistake 1 — Leaving Mono Audio enabled in OS Accessibility settings:</strong> Mono downmix collapses ITD and ILD completely, making every 3D position stay stuck in the center of your head.</li>
  <li><strong>Mistake 2 — Double-stacking Dolby Atmos or 7.1 headset software:</strong> Always switch OS spatial enhancers to Off (raw stereo) before evaluating native HRTF rendering.</li>
  <li><strong>Mistake 3 — Wearing headphones backwards:</strong> Swapping L and R cups mirrors the entire 3D soundstage horizontally.</li>
</ul>

<h3>Authoritative Standards &amp; Literature Referenced</h3>
<ul>
  <li><strong>W3C Web Audio API Specification:</strong> <code>PannerNode</code> HRTF binaural convolution and inverse-distance attenuation model.</li>
  <li><strong>Jens Blauert, Spatial Hearing (MIT Press):</strong> Standard psychoacoustic reference for ITD, ILD, and Cone of Confusion localization physics.</li>
</ul>
`,
  },
};

const toolsDir = path.resolve('src/content/tools');
for (const [slug, upd] of Object.entries(UPDATES_BATCH2_PART1)) {
  const fp = path.join(toolsDir, `${slug}.json`);
  const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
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
  fs.writeFileSync(fp, JSON.stringify(data, null, 2) + '\n');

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
  console.log(`${slug}: title=${data.title.length}c desc=${data.description.length}c qa=${qaWc}w howTo=${data.howTo.length} faq=${data.faq.length} total=${wc}w v=${data.version}`);
}

// Also clean box_breathing_haptic sibling ref in Batch 1 if present (replace with live hrv_biofeedback_trainer / vibration_motor_test)
for (const s of ['cpr_metronome_bpm', 'webcam_heart_rate_ppg']) {
  const fp = path.join(toolsDir, `${s}.json`);
  const d = JSON.parse(fs.readFileSync(fp, 'utf8'));
  let changed = false;
  d.related = (d.related || []).map((r) => {
    if (r.id === 'box_breathing_haptic') {
      changed = true;
      return s === 'cpr_metronome_bpm'
        ? { id: 'hrv_biofeedback_trainer', name: 'HRV Biofeedback Breathing Trainer' }
        : { id: 'vibration_motor_test', name: 'Haptic & Vibration Motor Tester' };
    }
    return r;
  });
  if (changed) {
    fs.writeFileSync(fp, JSON.stringify(d, null, 2) + '\n');
    console.log('Fixed related sibling in', s);
  }
}
