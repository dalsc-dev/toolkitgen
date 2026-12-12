import fs from 'node:fs';
import path from 'node:path';

const DATE_NOW = '2026-12-11T00:00:00Z';

const NEW_TOOLS = [
  {
    id: 'eye_dominance_test',
    name: 'Eye Dominance Test (Miles & Porta)',
    title: 'Eye Dominance Test (Miles & Porta)',
    description:
      'Find your dominant eye in 60 seconds using interactive Miles triangle and Porta pointing targets for photography, archery, and vision checks.',
    category: 'Vision / Optometry',
    tags: [
      'eye dominance test',
      'dominant eye test online',
      'miles test',
      'porta test',
      'ocular dominance',
      'cross dominance',
      'monovision screening',
    ],
    featured: true,
    noindex: false,
    version: 2,
    datePublished: DATE_NOW,
    dateModified: DATE_NOW,
    author: 'ToolkitGen Engineering Team',
    quickAnswer:
      'Determine whether your brain prioritizes your left or right eye for spatial alignment using guided Miles (hand-triangle) and Porta (thumb-pointing) browser sighting targets. Log 3 quick trials from 1.5 to 3 meters away to reveal right, left, or mixed ocular dominance—helpful context for photography, archery, golf, and optometric monovision discussions.',
    features: [
      'Guided Miles Triangle & Porta Pointing Protocols',
      'High-Contrast Bullseye, Crosshair & Ring Targets',
      '3-Trial Consistency & Cross-Dominance Tally',
      'Works Locally in Browser Without Camera Access',
    ],
    howTo: [
      {
        name: 'Sit or stand 1.5 to 3 meters back from the centered target',
        text: 'Choose a clear high-contrast target (Bullseye, Crosshair, or Ring) and wear your regular distance glasses or contact lenses.',
      },
      {
        name: 'Extend both arms fully and form a small hand triangle (Miles Test)',
        text: 'Overlap your palms at full arm length leaving a small 2 to 3 cm triangular opening between your thumbs and index fingers.',
      },
      {
        name: 'Center the screen target inside the triangle with both eyes open',
        text: 'Keep both eyes open and relaxed while framing the central dot dead-center inside your hand aperture.',
      },
      {
        name: 'Close one eye at a time and note which eye keeps the target centered',
        text: 'Close your left eye first—if the target stays centered inside the opening, your right eye is sighting; if it jumps outside, your left eye is sighting.',
      },
      {
        name: 'Repeat 3 trials (including Porta pointing) to confirm consistency',
        text: 'Record at least two Miles trials and one Porta thumb-pointing trial to distinguish strong unilateral dominance from mixed or alternating ocular dominance.',
      },
    ],
    faq: [
      {
        q: 'Does being right-handed automatically mean I am right-eye dominant?',
        a: 'No. While roughly two-thirds of people share matching hand and eye dominance (for example, right-handed and right-eye dominant), a substantial minority exhibit cross-dominance (right-handed with a dominant left eye, or vice versa). Because ocular dominance is wired in the visual cortex independently of motor handedness, you must test it directly.',
      },
      {
        q: 'What is the difference between the Miles test and the Porta test?',
        a: 'In the Miles test, you extend both hands to create a small triangular peephole around a distant target and alternate closing each eye to see which eye maintains alignment. In the Porta test, you extend one arm and align your thumb or index finger directly over a distant object with both eyes open, then check which eye keeps the finger aligned.',
      },
      {
        q: 'Why does my dominant eye seem to switch when I test very close vs. far away?',
        a: 'Near-distance sighting (under 60 cm) introduces strong binocular convergence and parallax angle shifts, which can make weak or mixed ocular dominance appear to flip. Testing from 2 to 3 meters away with relaxed distance focus produces the cleanest sighting-dominance reading.',
      },
      {
        q: 'Why do optometrists check eye dominance before fitting monovision contact lenses?',
        a: 'In monovision correction for presbyopia, one eye is fitted for clear distance vision and the fellow eye is fitted for near reading. Optometrists typically test sensory and sighting dominance first—often assigning distance focus to the dominant eye—because the brain suppresses mild near blur in the non-dominant eye more comfortably.',
      },
      {
        q: 'What does it mean if my trials split between left and right eye (mixed dominance)?',
        a: 'Mixed or weak ocular dominance is completely normal and not an eye defect. People with alternating dominance rely flexibly on either eye depending on gaze angle and target distance, though optometrists note mixed dominance carefully during monovision contact lens trials or cataract lens planning.',
      },
      {
        q: 'How does eye dominance affect photography, archery, golf, and microscopy?',
        a: 'Photographers align optical viewfinders more naturally with their dominant eye without squinting fatigue; archers and clay-target shooters often match bow or stock side to eye dominance (or use slight tape occlusion if cross-dominant); and golfers use eye dominance to refine putter head alignment over the ball.',
      },
      {
        q: 'Can my dominant eye be the eye with weaker visual acuity?',
        a: 'Yes. Sighting dominance and sharpness (visual acuity) are separate traits. Although many people favor their sharper eye, a mild refractive change or uncorrected astigmatism can leave your neurologically dominant eye slightly blurrier until updated with an optometric exam.',
      },
      {
        q: 'Does eye dominance ever change over a person lifetime?',
        a: 'In most adults with balanced vision, sighting dominance stays stable for decades. However, significant visual changes in the dominant eye—such as a cataract, macular change, or a new monovision contact lens prescription—can gradually shift functional sighting preference toward the clearer fellow eye over time.',
      },
    ],
    related: [
      { id: 'visual_acuity_snellen', name: 'Snellen Visual Acuity Eye Chart' },
      { id: 'near_vision_jaeger_chart', name: 'Near Vision Reading & Jaeger Chart' },
      { id: 'pupillary_distance_cam', name: 'Pupillary Distance (PD) Measurement Tool' },
    ],
    adSlots: { top: true, sidebar: true, bottom: true },
    externalScripts: [],
    articleHtml: `
<h2>What Ocular Dominance Means in Neuroscience &amp; Optometry</h2>
<p>Just as most people favor a left or right hand for writing, the human visual system typically prioritizes spatial position input from one eye over the other—a neurological preference called <strong>ocular dominance</strong> (or sighting dominance). Even though both retinas capture overlapping stereo views that merge seamlessly inside the primary visual cortex (<strong>V1 ocular dominance columns</strong>), when an object sits near your line of sight and forces a geometric parallax choice—such as sighting through a camera viewfinder, pointing a finger at a distant sign, or framing a dot through your hands—one eye consistently supplies the governing alignment ray.</p>
<p>Vision scientists distinguish two related forms of dominance. <strong>Sighting (motor) dominance</strong>, measured by the <strong>Miles</strong> and <strong>Porta</strong> protocols in this tool, determines which eye controls spatial alignment during binocular aiming. <strong>Sensory dominance</strong>, tested clinically using rivalry filters or a +1.50 D fogging lens in an optometry lane, reveals which eye's blurred image the brain suppresses more easily during monovision contact lens or intraocular lens (IOL) adaptation.</p>

<h2>Miles vs. Porta vs. Clinical Dominance Protocols</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Protocol</th>
        <th class="px-4 py-3">How It Works</th>
        <th class="px-4 py-3">Type Measured</th>
        <th class="px-4 py-3">Best Use Case</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">Miles Test (Hand Triangle)</td>
        <td class="px-4 py-3">Frame target through two-hand aperture, close one eye at a time</td>
        <td class="px-4 py-3">Sighting dominance</td>
        <td class="px-4 py-3">Fast self-check; minimizes single-hand bias</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Porta Test (Pointing Thumb)</td>
        <td class="px-4 py-3">Align extended thumb over target with both eyes open, then alternate</td>
        <td class="px-4 py-3">Sighting dominance</td>
        <td class="px-4 py-3">Cross-verification; archery &amp; aiming alignment</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">Dolman Hole-in-Card</td>
        <td class="px-4 py-3">Sight Snellen letter through a 3 cm hole in a rigid card held in both hands</td>
        <td class="px-4 py-3">Clinical sighting</td>
        <td class="px-4 py-3">Standardized optometry exam-room confirmation</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">+1.50 D Sensory Blur Test</td>
        <td class="px-4 py-3">Optometrist alternates a mild blur lens over each eye while viewing distance</td>
        <td class="px-4 py-3">Sensory dominance</td>
        <td class="px-4 py-3">Monovision contact lenses &amp; refractive surgery planning</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Why Running Both Miles and Porta Trials Prevents Handedness Bias</h2>
<p>A frequent pitfall of testing with a single pointing finger (Porta test alone) is subtle arm-alignment bias: right-handed testers instinctively raise their right arm slightly closer to their right visual axis, nudging ambiguous cases toward false right-eye readings. Starting with the symmetrical two-handed <strong>Miles triangle</strong> and then running a Porta check with <em>both</em> your left and right arms eliminates arm-side skew and clearly separates strong unilateral dominance from genuine mixed dominance.</p>

<h2>Practical Applications: Cross-Dominance, Photography &amp; Sports</h2>
<ul>
  <li><strong>Cross-Dominance (Right Hand / Left Eye or Vice Versa):</strong> Common and completely healthy. In archery or target sports, knowing cross-dominance early lets coaches select left-hand equipment or gentle sighting adjustments instead of fighting persistent parallax error.</li>
  <li><strong>Camera Viewfinders &amp; Microscopes:</strong> Framing an optical viewfinder with your dominant eye keeps your non-dominant eye relaxed and reduces nose-smudge strain on compact camera bodies.</li>
  <li><strong>Optometric Monovision Discussions:</strong> While sighting dominance gives a helpful starting point, never select monovision contact lens powers on your own—an optometrist checks sensory blur tolerance alongside exact distance and near refraction before prescribing.</li>
</ul>

<h2>Educational Scope &amp; Clinical Disclaimer</h2>
<p>This browser sighting target is strictly an educational self-observation aid and does not diagnose amblyopia, strabismus, binocular vision dysfunction, or refractive error. If you experience double vision (diplopia), sudden loss of depth perception, persistent eye strain, or noticeably blurred vision in one eye during alternate-eye checks, schedule a comprehensive eye exam with a licensed optometrist or ophthalmologist.</p>
`,
    toolHtml: `<section class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
  <div class="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
    <div>
      <h2 class="text-xl font-extrabold text-slate-900 tracking-tight">Interactive Miles &amp; Porta Sighting Stage</h2>
      <p class="text-sm text-slate-600 mt-1">Sit 1.5–3 m back, frame the center dot with both eyes open, then close one eye at a time.</p>
    </div>
    <div class="flex flex-wrap gap-2">
      <button type="button" id="ed-mode-bullseye" class="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-900 text-white">Bullseye</button>
      <button type="button" id="ed-mode-cross" class="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200">Crosshair</button>
      <button type="button" id="ed-mode-ring" class="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200">Ring</button>
    </div>
  </div>
  <div class="p-6">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
      <label class="flex items-center gap-2 font-semibold">
        <span>Target Size</span>
        <input id="ed-size" type="range" min="48" max="140" value="88" class="accent-teal-600" />
        <span id="ed-size-val" class="font-mono text-slate-900">88 px</span>
      </label>
      <span id="ed-step-badge" class="font-bold text-teal-700 bg-teal-50 px-3 py-1 rounded-full">Trial 1 of 3 — Miles Hand Triangle</span>
    </div>
    <div id="ed-stage" class="relative w-full h-72 rounded-2xl bg-slate-950 flex items-center justify-center overflow-hidden select-none">
      <svg id="ed-svg" width="88" height="88" viewBox="0 0 100 100" aria-label="Eye dominance sighting target">
        <circle cx="50" cy="50" r="44" fill="none" stroke="#ffffff" stroke-width="4" />
        <circle cx="50" cy="50" r="24" fill="none" stroke="#14b8a6" stroke-width="4" />
        <circle cx="50" cy="50" r="8" fill="#f43f5e" />
      </svg>
    </div>
    <div class="mt-6">
      <p class="text-sm font-bold text-slate-800 text-center mb-3">Which open eye kept the target centered inside your hand triangle or behind your thumb?</p>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button type="button" id="ed-log-left" class="py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition">Left Eye Stayed Centered</button>
        <button type="button" id="ed-log-center" class="py-3.5 px-4 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 font-bold text-sm transition">Both Shifted Equally</button>
        <button type="button" id="ed-log-right" class="py-3.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm transition">Right Eye Stayed Centered</button>
      </div>
    </div>
    <div id="ed-results" class="mt-6 p-5 rounded-xl bg-slate-50 border border-slate-200">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Dominance Tally</span>
        <button type="button" id="ed-reset" class="text-xs font-bold text-slate-500 hover:text-slate-800 underline">Reset Trials</button>
      </div>
      <div id="ed-result-title" class="text-2xl font-black text-slate-900">Waiting for Trial 1</div>
      <p id="ed-result-desc" class="text-sm text-slate-600 mt-1">Record 3 quick sightings (2 Miles hand-triangle + 1 Porta thumb-pointing) for a consistent reading.</p>
      <div id="ed-trial-chips" class="mt-3 flex flex-wrap gap-2 text-xs"></div>
    </div>
  </div>
</section>`,
    toolScript: `(function() {
  var trials = [];
  var stepLabels = [
    'Trial 1 of 3 — Miles Hand Triangle (Arm Length)',
    'Trial 2 of 3 — Miles Hand Triangle (Repeat)',
    'Trial 3 of 3 — Porta Pointing Thumb Check'
  ];
  var svg = document.getElementById('ed-svg');
  var sizeInput = document.getElementById('ed-size');
  var sizeVal = document.getElementById('ed-size-val');
  var stepBadge = document.getElementById('ed-step-badge');
  var titleEl = document.getElementById('ed-result-title');
  var descEl = document.getElementById('ed-result-desc');
  var chipsEl = document.getElementById('ed-trial-chips');

  function setTarget(mode) {
    var modes = ['bullseye', 'cross', 'ring'];
    modes.forEach(function(m) {
      var btn = document.getElementById('ed-mode-' + m);
      if (!btn) return;
      btn.className = m === mode
        ? 'px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-900 text-white'
        : 'px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200';
    });
    if (mode === 'bullseye') {
      svg.innerHTML = '<circle cx="50" cy="50" r="44" fill="none" stroke="#ffffff" stroke-width="4" /><circle cx="50" cy="50" r="24" fill="none" stroke="#14b8a6" stroke-width="4" /><circle cx="50" cy="50" r="8" fill="#f43f5e" />';
    } else if (mode === 'cross') {
      svg.innerHTML = '<line x1="50" y1="6" x2="50" y2="94" stroke="#ffffff" stroke-width="4" /><line x1="6" y1="50" x2="94" y2="50" stroke="#ffffff" stroke-width="4" /><circle cx="50" cy="50" r="9" fill="#f43f5e" />';
    } else {
      svg.innerHTML = '<circle cx="50" cy="50" r="38" fill="none" stroke="#38bdf8" stroke-width="7" /><circle cx="50" cy="50" r="6" fill="#ffffff" />';
    }
  }

  function renderSummary() {
    var right = 0, left = 0, center = 0;
    trials.forEach(function(t) {
      if (t === 'right') right++;
      else if (t === 'left') left++;
      else center++;
    });
    var total = trials.length;
    stepBadge.textContent = total < 3 ? stepLabels[total] : ('Completed ' + total + ' Trials — You may log more or reset');

    chipsEl.innerHTML = trials.map(function(t, i) {
      var label = t === 'right' ? 'Right Eye' : (t === 'left' ? 'Left Eye' : 'Balanced');
      return '<span class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700">#' + (i + 1) + ': ' + label + '</span>';
    }).join('');

    if (!total) {
      titleEl.textContent = 'Waiting for Trial 1';
      descEl.textContent = 'Record 3 quick sightings (2 Miles hand-triangle + 1 Porta thumb-pointing) for a consistent reading.';
      return;
    }

    var pct = Math.round((Math.max(right, left) / total) * 100);
    if (right > left && right / total >= 0.6) {
      titleEl.textContent = 'Right-Eye Dominant (' + pct + '% consistency)';
      descEl.textContent = 'Your visual system prioritized right-eye alignment across ' + right + ' of ' + total + ' trials. Educational sighting result only; confirm sensory dominance with an optometrist for monovision lenses.';
    } else if (left > right && left / total >= 0.6) {
      titleEl.textContent = 'Left-Eye Dominant (' + pct + '% consistency)';
      descEl.textContent = 'Your visual system prioritized left-eye alignment across ' + left + ' of ' + total + ' trials. Right-handed users with left-eye dominance have cross-dominance—helpful for camera viewfinders and aiming.';
    } else {
      titleEl.textContent = 'Mixed / Alternating Dominance';
      descEl.textContent = 'Trials split between left (' + left + '), right (' + right + '), and balanced (' + center + '). Repeat from 2 to 3 meters with relaxed distance gaze to verify.';
    }
  }

  if (sizeInput) {
    sizeInput.addEventListener('input', function() {
      var v = sizeInput.value;
      svg.setAttribute('width', v);
      svg.setAttribute('height', v);
      sizeVal.textContent = v + ' px';
    });
  }
  document.getElementById('ed-mode-bullseye').addEventListener('click', function() { setTarget('bullseye'); });
  document.getElementById('ed-mode-cross').addEventListener('click', function() { setTarget('cross'); });
  document.getElementById('ed-mode-ring').addEventListener('click', function() { setTarget('ring'); });
  document.getElementById('ed-log-left').addEventListener('click', function() { trials.push('left'); renderSummary(); });
  document.getElementById('ed-log-center').addEventListener('click', function() { trials.push('center'); renderSummary(); });
  document.getElementById('ed-log-right').addEventListener('click', function() { trials.push('right'); renderSummary(); });
  document.getElementById('ed-reset').addEventListener('click', function() { trials = []; renderSummary(); });
})();`,
  },

  {
    id: 'near_vision_jaeger_chart',
    name: 'Near Vision Reading & Jaeger Chart',
    title: 'Near Vision Reading & Jaeger Chart',
    description:
      'Test near reading acuity (Jaeger J1 to J10) in your browser using ISO 7810 ID-1 card physical screen calibration at 35 cm reading distance.',
    category: 'Vision / Optometry',
    tags: [
      'near vision test',
      'jaeger eye chart',
      'reading vision test',
      'presbyopia test online',
      'j1 near acuity',
      'reading glasses check',
    ],
    featured: true,
    noindex: false,
    version: 2,
    datePublished: DATE_NOW,
    dateModified: DATE_NOW,
    author: 'ToolkitGen Engineering Team',
    quickAnswer:
      'Screen your close-up reading sharpness from Jaeger J1 (20/20 near equivalent) to J10 (20/70) directly in your browser. Calibrate your screen pixel density first against a standard 85.6 mm payment card, hold or sit at 35 cm (14 inches), and test each eye separately—educational presbyopia screening only, never a clinical reading prescription.',
    features: [
      'ISO 7810 ID-1 (85.6 mm) Physical Screen Calibration',
      'Scaled Jaeger J1 through J10 Reading Paragraphs',
      'Near Snellen Equivalent (20/20 to 20/70 at 35 cm)',
      'Left, Right & Both-Eyes Recording Summary',
    ],
    howTo: [
      {
        name: 'Calibrate physical screen scale with a standard 85.6 mm card',
        text: 'Hold any standard credit card, debit card, or driver license (ISO 7810 ID-1 width = 85.60 mm) flat against the calibration bar and drag the slider until the bar matches the card width exactly.',
      },
      {
        name: 'Wear your usual reading glasses (or test unaided to check bare near focus)',
        text: 'Sit in a brightly and evenly lit room without screen glare, wearing the near eyewear you want to evaluate.',
      },
      {
        name: 'Maintain an exact 35 cm (14 inch) reading distance',
        text: 'Measure roughly 35 to 40 cm from your eyes to the screen—leaning closer magnifies angular letter size and skews your Jaeger line result.',
      },
      {
        name: 'Read downward from J10 toward J1, testing each eye separately',
        text: 'Cover one eye gently without pressing the eyelid and identify the smallest paragraph you can read smoothly without squinting or guessing words.',
      },
      {
        name: 'Log your smallest crisp line and consult an optometrist if print blurs',
        text: 'Select your clearest line for left, right, and both eyes; if J1–J2 requires holding the screen beyond arm length, book a comprehensive near-refraction eye exam.',
      },
    ],
    faq: [
      {
        q: 'What is a Jaeger eye chart and what does J1 vs. J5 mean?',
        a: 'Introduced by Viennese ophthalmologist Eduard Jaeger in 1854, the Jaeger chart grades near reading acuity across progressively smaller text paragraphs labeled J1 (smallest fine print, roughly 20/20 near equivalent at 35–40 cm) through J10+ (large book print, roughly 20/70 to 20/100). Reading J1 or J2 comfortably at 35 cm corresponds to sharp functional near vision.',
      },
      {
        q: 'Why must I calibrate the screen with an 85.6 mm card before reading?',
        a: 'Phones, tablets, laptops, and 4K desktop monitors have wildly different pixel densities (from 92 PPI up to 460+ PPI) and OS zoom factors. Without matching an ISO 7810 ID-1 card (85.60 mm) to calculate exact CSS pixels per millimeter, a browser J1 line could render twice as large or half as small as real clinical print.',
      },
      {
        q: 'At what age does presbyopia typically start affecting J1–J3 near reading?',
        a: 'Presbyopia—the natural stiffening of the eye crystalline lens that reduces close-focusing amplitude—typically becomes noticeable between ages 40 and 45. Early signs include holding menus or phone screens farther away, needing brighter lamp light to read small print, and eye fatigue during evening reading.',
      },
      {
        q: 'Can this online Jaeger test tell me which +1.00 or +2.00 reading glasses strength to buy?',
        a: 'No. Reading add power depends on your underlying distance prescription (myopia, hyperopia, and astigmatism), eye-to-eye differences (anisometropia), working distance, and binocular convergence—none of which an online reading chart can measure. Always have a licensed optometrist verify your distance and near refraction before buying eyewear.',
      },
      {
        q: 'Why can standard monitors struggle to render crisp J1 (0.5 mm) print cleanly?',
        a: 'At 35 cm, J1 letters measure only ~0.5 mm tall. On a low-PPI 1080p 24-inch desktop monitor (~92 PPI, 0.27 mm per pixel), a 0.5 mm letter spans barely 2 to 3 physical pixels and becomes pixelated due to screen resolution rather than your eyes. High-PPI smartphones, Retina laptops, and 4K displays render J1–J2 text far more cleanly.',
      },
      {
        q: 'Why does dim room lighting make small Jaeger lines suddenly harder to read?',
        a: 'Bright illumination constricts your pupils (the pinhole effect), which deepens optical depth of focus and sharpens near print dramatically. Dim lighting dilates pupils, widening blur circles and exposing early presbyopia or mild uncorrected astigmatism immediately.',
      },
      {
        q: 'What is the difference between a Jaeger chart and an M-unit or N-notation near chart?',
        a: 'Because historical Jaeger font sizes varied slightly among printers, modern optometry often pairs Jaeger labels with standardized metric M-units (where 1.0M print subtends 5 arcminutes at 1 meter, so 0.4M at 40 cm equals exact 20/20 near acuity) or UK N-point notation (N5 ≈ J1/J2, N8 ≈ newspaper print).',
      },
      {
        q: 'Why does the 20-20-20 rule help reduce eye fatigue during close screen reading?',
        a: 'Sustained near reading at 35–40 cm holds your ciliary focusing muscle contracted continuously and cuts blink rate in half, drying the tear film. Looking at an object at least 20 feet (6 meters) away for 20 seconds every 20 minutes relaxes accommodation and restores natural tear distribution.',
      },
    ],
    related: [
      { id: 'visual_acuity_snellen', name: 'Snellen Visual Acuity Eye Chart' },
      { id: 'eye_dominance_test', name: 'Eye Dominance Test (Miles & Porta)' },
      { id: 'duochrome_vision_balance', name: 'Duochrome Red-Green Vision Test' },
    ],
    adSlots: { top: true, sidebar: true, bottom: true },
    externalScripts: [],
    articleHtml: `
<h2>How Calibrated Near Vision Screening &amp; Jaeger Sizing Work</h2>
<p>Whereas a distance <strong>Snellen chart</strong> evaluates how clearly your eyes resolve details at optical infinity (6 meters / 20 feet), a <strong>near vision Jaeger chart</strong> measures functional reading resolution at everyday book and smartphone distance—typically <strong>35 to 40 cm (14 to 16 inches)</strong>. Focusing at 35 cm demands approximately <code>1 / 0.35 m = +2.86 diopters (D)</code> of ciliary accommodation beyond relaxed distance vision, making near-acuity charts the fastest way to observe age-related focusing loss (<strong>presbyopia</strong>) or near-eyewear blur.</p>
<p>Because CSS pixels have no fixed real-world millimeter size across different monitors and smartphones, this chart anchors physical scale directly to the global <strong>ISO/IEC 7810 ID-1</strong> card standard (<code>85.60 mm × 53.98 mm</code>). Dividing your calibrated card width in CSS pixels by <code>85.6</code> yields your exact local <code>px/mm</code> ratio, scaling every paragraph from J10 down to J1 proportionally to physical millimeter letter heights.</p>

<h2>Jaeger Near Acuity Equivalence Reference (at 35–40 cm)</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Jaeger Grade</th>
        <th class="px-4 py-3">Approx. Near Snellen</th>
        <th class="px-4 py-3">Approx. Print Size</th>
        <th class="px-4 py-3">Everyday Reading Equivalent</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">J1</td>
        <td class="px-4 py-3">20/20 (0.4M)</td>
        <td class="px-4 py-3">~3.5 pt (~0.52 mm)</td>
        <td class="px-4 py-3">Fine medication inserts, stock tables</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">J2</td>
        <td class="px-4 py-3">20/25 (0.5M)</td>
        <td class="px-4 py-3">~4.5 pt (~0.65 mm)</td>
        <td class="px-4 py-3">Prescription bottle labels, fine footnotes</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">J3</td>
        <td class="px-4 py-3">20/30 (0.6M)</td>
        <td class="px-4 py-3">~5.5 pt (~0.80 mm)</td>
        <td class="px-4 py-3">Compact paperback books &amp; phone captions</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">J5</td>
        <td class="px-4 py-3">20/40 (0.8M)</td>
        <td class="px-4 py-3">~7.0 pt (~1.05 mm)</td>
        <td class="px-4 py-3">Standard newspaper columns &amp; receipts</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">J7</td>
        <td class="px-4 py-3">20/50 (1.0M)</td>
        <td class="px-4 py-3">~9.0 pt (~1.35 mm)</td>
        <td class="px-4 py-3">Trade paperback books &amp; magazine articles</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">J10</td>
        <td class="px-4 py-3">20/70 (1.4M)</td>
        <td class="px-4 py-3">~12.0 pt (~1.85 mm)</td>
        <td class="px-4 py-3">Large-print books &amp; desktop document text</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Why Screen Pixel Density (PPI) Limits J1 Rendering on Low-DPI Monitors</h2>
<p>Real printed Jaeger cards are typeset at 600 to 1,200 DPI, rendering razor-sharp serifs down to 0.37 mm tall. Digital displays sample letters onto discrete pixel grids: on a 400+ PPI smartphone or 220+ PPI Retina laptop, J1 text spans 10–14 physical pixels and looks crisp; on a standard 96 PPI office desktop monitor, J1 spans barely 2–3 pixels and softens from pixel aliasing regardless of how healthy your eyes are. For the cleanest J1–J2 near check, calibrate on a high-PPI phone, tablet, or 4K display.</p>

<h2>Medical Disclaimer, Accuracy Scope &amp; Limitations</h2>
<ul>
  <li><strong>Not a Clinical Refraction or Prescription Tool:</strong> This browser Jaeger chart is strictly an educational near-vision self-observation aid. Never self-prescribe reading glasses, progressive lenses, or contact lens add powers from screen readings alone.</li>
  <li><strong>Distance &amp; Calibration Sensitivity:</strong> Moving 10 cm closer than 35 cm increases retinal letter size by nearly 40%, artificially improving your grade by one to two lines; keep a measured 35 cm viewing distance and verify your 85.6 mm card match carefully.</li>
  <li><strong>When to Schedule a Full Eye Exam:</strong> If close-up print feels noticeably blurrier in one eye than the other, causes brow headaches during computer work, or requires holding screens beyond arm length, book a dilated exam with a licensed optometrist or ophthalmologist to evaluate presbyopia, astigmatism, and ocular health accurately.</li>
</ul>
`,
    toolHtml: `<section class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
  <div class="p-6 border-b border-slate-100 bg-slate-50/70">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-xl font-extrabold text-slate-900 tracking-tight">1. Calibrate Physical Scale (85.6 mm Card)</h2>
        <p class="text-sm text-slate-600 mt-1">Hold a standard payment card or ID flat against the blue bar and adjust until widths match.</p>
      </div>
      <div class="text-xs font-mono bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-slate-700">
        Scale: <strong id="jg-pxmm">3.78</strong> px/mm
      </div>
    </div>
    <div class="mt-4 overflow-x-auto">
      <div id="jg-card-bar" class="h-10 rounded-lg bg-gradient-to-r from-sky-600 to-teal-600 text-white text-xs font-bold flex items-center justify-center shadow-inner max-w-full" style="width: 324px;">
        ISO 7810 ID-1 Card Width (85.60 mm)
      </div>
    </div>
    <div class="mt-3 flex flex-wrap items-center gap-3">
      <input id="jg-slider" type="range" min="180" max="540" value="324" class="flex-1 min-w-[200px] accent-teal-600" />
      <span id="jg-bar-px" class="text-xs font-mono text-slate-700 w-16 text-right">324 px</span>
    </div>
  </div>
  <div class="p-6">
    <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
      <div class="text-sm font-bold text-slate-800">2. Read from 35 cm (14 in) &amp; click the smallest crisp line</div>
      <div class="flex gap-2">
        <button type="button" id="jg-eye-both" class="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-900 text-white">Both Eyes</button>
        <button type="button" id="jg-eye-left" class="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200">Left Eye</button>
        <button type="button" id="jg-eye-right" class="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200">Right Eye</button>
      </div>
    </div>
    <div id="jg-rows" class="space-y-3"></div>
    <div id="jg-summary" class="mt-6 p-5 rounded-xl bg-teal-50/60 border border-teal-200">
      <div class="text-xs font-bold uppercase tracking-wider text-teal-800">Recorded Near Reading Observations</div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3 text-sm">
        <div class="bg-white p-3 rounded-lg border border-slate-200">
          <div class="text-xs text-slate-500">Both Eyes</div>
          <div id="jg-res-both" class="font-black text-slate-900 text-lg">Not logged</div>
        </div>
        <div class="bg-white p-3 rounded-lg border border-slate-200">
          <div class="text-xs text-slate-500">Left Eye</div>
          <div id="jg-res-left" class="font-black text-slate-900 text-lg">Not logged</div>
        </div>
        <div class="bg-white p-3 rounded-lg border border-slate-200">
          <div class="text-xs text-slate-500">Right Eye</div>
          <div id="jg-res-right" class="font-black text-slate-900 text-lg">Not logged</div>
        </div>
      </div>
      <p class="text-xs text-slate-600 mt-3">Educational screening aid only — low-PPI desktop screens can blur J1/J2 due to pixel size. Always consult a licensed optometrist for reading glasses or presbyopia care.</p>
    </div>
  </div>
</section>`,
    toolScript: `(function() {
  var MM_PER_PT = 25.4 / 72;
  var levels = [
    { code: 'J10', snellen: '20/70', pt: 12.0, text: 'Clear daylight and comfortable posture make long reading sessions noticeably easier on your focusing muscles.' },
    { code: 'J7', snellen: '20/50', pt: 9.0, text: 'Standard paperback books and printed magazines use crisp mid-sized typography designed for relaxed reading at thirty-five centimeters.' },
    { code: 'J5', snellen: '20/40', pt: 7.0, text: 'Newspaper columns, store receipts, and compact travel timetables rely on clean contrast to stay sharp without squinting.' },
    { code: 'J3', snellen: '20/30', pt: 5.5, text: 'Pocket paperbacks and compact smartphone labels test steady near accommodation and balanced binocular focus.' },
    { code: 'J2', snellen: '20/25', pt: 4.5, text: 'Fine prescription bottle instructions and detailed footnotes require sharp close-range clarity and even room lighting.' },
    { code: 'J1', snellen: '20/20', pt: 3.5, text: 'Microscopic fine print and stock tables represent crisp twenty-twenty near reading acuity on high-density displays.' }
  ];
  var activeEye = 'both';
  var logged = { both: null, left: null, right: null };
  var slider = document.getElementById('jg-slider');
  var bar = document.getElementById('jg-card-bar');
  var barPx = document.getElementById('jg-bar-px');
  var pxmmEl = document.getElementById('jg-pxmm');
  var rowsEl = document.getElementById('jg-rows');

  function setEye(eye) {
    activeEye = eye;
    ['both', 'left', 'right'].forEach(function(e) {
      var btn = document.getElementById('jg-eye-' + e);
      btn.className = e === eye
        ? 'px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-900 text-white'
        : 'px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200';
    });
    renderRows();
  }

  function renderRows() {
    var w = parseFloat(slider.value || '324');
    var pxPerMm = w / 85.6;
    bar.style.width = w + 'px';
    barPx.textContent = Math.round(w) + ' px';
    pxmmEl.textContent = pxPerMm.toFixed(2);

    rowsEl.innerHTML = levels.map(function(lvl) {
      var fs = Math.max(5, lvl.pt * MM_PER_PT * pxPerMm).toFixed(2);
      var selected = logged[activeEye] === lvl.code;
      var borderCls = selected ? 'border-teal-600 bg-teal-50/40 ring-2 ring-teal-500/20' : 'border-slate-200 bg-white hover:border-slate-300';
      return '<button type="button" data-code="' + lvl.code + '" data-snellen="' + lvl.snellen + '" class="jg-pick w-full text-left p-4 rounded-xl border transition ' + borderCls + '">' +
        '<div class="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">' +
        '<span>' + lvl.code + ' <span class="font-normal text-slate-400">(' + lvl.snellen + ' near equiv. · ' + lvl.pt + ' pt)</span></span>' +
        '<span class="font-mono text-slate-400">' + fs + ' px</span>' +
        '</div>' +
        '<p class="text-slate-900 leading-snug font-serif" style="font-size:' + fs + 'px;">' + lvl.text + '</p>' +
        '</button>';
    }).join('');

    rowsEl.querySelectorAll('.jg-pick').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var code = btn.getAttribute('data-code');
        var snellen = btn.getAttribute('data-snellen');
        logged[activeEye] = code;
        document.getElementById('jg-res-' + activeEye).textContent = code + ' (' + snellen + ')';
        renderRows();
      });
    });
  }

  slider.addEventListener('input', renderRows);
  document.getElementById('jg-eye-both').addEventListener('click', function() { setEye('both'); });
  document.getElementById('jg-eye-left').addEventListener('click', function() { setEye('left'); });
  document.getElementById('jg-eye-right').addEventListener('click', function() { setEye('right'); });
  renderRows();
})();`,
  },

  {
    id: 'ppi_viewing_distance_calc',
    name: 'Monitor PPI & Retina Distance Calc',
    title: 'Monitor PPI & Retina Distance Calc',
    description:
      'Calculate exact screen PPI, pixel pitch (mm), 20/20 Retina viewing distance, and OS scaling for 4K, 1440p, ultrawide, and laptop displays.',
    category: 'Display / Screen',
    tags: [
      'ppi calculator',
      'pixel density calculator',
      'retina viewing distance',
      '4k 27 inch ppi',
      'monitor pixel pitch',
      'os display scaling calculator',
    ],
    featured: true,
    noindex: false,
    version: 2,
    datePublished: DATE_NOW,
    dateModified: DATE_NOW,
    author: 'ToolkitGen Engineering Team',
    quickAnswer:
      'Calculate exact Pixels Per Inch (PPI), millimeter pixel pitch, total megapixels, physical width/height, recommended Windows or macOS UI scaling, and optical 20/20 Retina resolving distance (3438 / PPI inches) for any monitor, TV, laptop, or phone. Compare common 24-inch 1080p, 27-inch 1440p, 27-inch 4K, and 32-inch 4K presets instantly.',
    features: [
      'Exact PPI, Dot Pitch (mm) & Physical Dimensions',
      '20/20 Snellen Retina Viewing Distance (Inches & cm)',
      '1-Click Presets for 1080p, 1440p, 4K, 5K & Ultrawide',
      'Recommended Windows / macOS UI Scaling Guidance',
    ],
    howTo: [
      {
        name: 'Select a display preset or enter custom pixel resolution',
        text: 'Pick a popular screen (such as 27" 1440p, 27" 4K, 32" 4K, or 34" Ultrawide) or type any custom horizontal and vertical pixel dimensions.',
      },
      {
        name: 'Enter the screen diagonal size in inches',
        text: 'Input the advertised viewable diagonal (for example, 27.0, 31.5, 14.2, or 6.7 inches) to compute exact diagonal PPI and dot pitch.',
      },
      {
        name: 'Read your exact PPI, dot pitch, and Retina viewing distance',
        text: 'Check how far back your eyes must sit for individual pixels to drop below the 1-arcminute Snellen 20/20 resolution threshold (3438 / PPI inches).',
      },
      {
        name: 'Review recommended OS display scaling for crisp desktop text',
        text: 'See whether 100%, 125%, 150%, or 200% (HiDPI 2x) scaling keeps fonts comfortable at desk distance without fractional rendering blur.',
      },
      {
        name: 'Compare desk seating distance against your Retina threshold',
        text: 'If your typical desk distance (60–75 cm) sits closer than the Retina distance, upgrading resolution or choosing a smaller diagonal produces noticeably sharper text.',
      },
    ],
    faq: [
      {
        q: 'How is display PPI (Pixels Per Inch) calculated mathematically?',
        a: 'PPI equals the diagonal pixel count divided by the physical diagonal in inches: PPI = sqrt(width_px^2 + height_px^2) / diagonal_inches. For a 27-inch 4K (3840 x 2160) monitor, diagonal pixels equal sqrt(3840^2 + 2160^2) = 4405.81 px, divided by 27 = 163.18 PPI.',
      },
      {
        q: 'How is the 20/20 Retina viewing distance formula (3438 / PPI) derived?',
        a: 'Standard 20/20 human visual acuity resolves details subtending 1 arcminute (1/60 of a degree). Setting one pixel pitch (1 / PPI inches) equal to an angular width of 1 arcminute gives distance = 1 / (2 × PPI × tan(0.5 / 60°)) ≈ 3437.75 / PPI inches (or 8732 / PPI centimeters). Beyond that distance, individual pixels blur smoothly into a continuous image for 20/20 vision.',
      },
      {
        q: 'Why do macOS designers prefer 110 PPI or 220 PPI (27-inch 5K) monitors?',
        a: 'macOS renders UI elements natively at 1x (~110 PPI, like 27" 1440p) or integer 2x Retina HiDPI (~220 PPI, like 27" 5K 5120x2880 or 32" 6K). Running a 27" 4K monitor (163 PPI) at "Looks like 1440p" forces macOS to render an internal 5K framebuffer and downsample to 4K, which still looks very sharp but uses slightly more GPU memory than native 2x integer scaling.',
      },
      {
        q: 'Is 27-inch 4K (163 PPI) noticeably sharper than 32-inch 4K (138 PPI) or 27-inch 1440p (109 PPI)?',
        a: 'Yes at normal desk distances (60–70 cm / 24–28 inches). At 65 cm, a 27" 1440p monitor (Retina distance ~80 cm) still reveals visible pixel edges on fine text, whereas a 27" 4K monitor (Retina distance ~54 cm) sits well past the 20/20 threshold for razor-sharp typography. A 32" 4K screen (Retina distance ~63 cm) hits the threshold right at typical desk depth.',
      },
      {
        q: 'What is pixel pitch (dot pitch) in millimeters?',
        a: 'Pixel pitch is the physical center-to-center distance between two adjacent pixels in millimeters, calculated simply as 25.4 / PPI. Smaller pixel pitch means denser, finer detail—for example, 0.276 mm on a 24" 1080p screen vs. 0.156 mm on a 27" 4K display.',
      },
      {
        q: 'Does OLED subpixel layout (QD-OLED triangular / WOLED RWBG) affect perceived PPI?',
        a: 'Yes. Standard ClearType and macOS font smoothing assume vertical RGB stripes. Triangular QD-OLED and RWBG WOLED subpixel layouts can introduce subtle colored text fringing at 110 PPI (such as 27" 1440p or 34" ultrawide OLED), whereas stepping up to 140–166 PPI (32" 4K or 27" 4K OLED) makes subpixel fringing virtually invisible at desk distance.',
      },
      {
        q: 'Can people with better than 20/20 vision (20/15) still see pixels beyond the standard Retina distance?',
        a: 'Yes. Young healthy eyes frequently resolve 20/15 or even 20/12 visual acuity (~0.75 to 0.6 arcminutes), meaning they can detect fine diagonal stair-stepping or subpixel edges about 25% to 35% farther back than the classic 20/20 Retina distance formula predicts.',
      },
    ],
    related: [
      { id: 'monitor_refresh_tester', name: 'Monitor Refresh Rate & Hz Tester' },
      { id: 'visual_acuity_snellen', name: 'Snellen Visual Acuity Eye Chart' },
      { id: 'display_color_gamut_visualizer', name: 'Display Color Gamut Visualizer' },
    ],
    adSlots: { top: true, sidebar: true, bottom: true },
    externalScripts: [],
    articleHtml: `
<h2>The Optics of Pixel Density (PPI) &amp; the 1-Arcminute Retina Threshold</h2>
<p>Buying a monitor by resolution label alone ("4K" or "1440p") hides half of the optical equation: physical screen size determines how densely those pixels pack onto glass, and your desk seating distance determines how wide each pixel appears on your retina. Combining resolution and diagonal gives <strong>Pixels Per Inch</strong> via <code>PPI = √(W² + H²) / Diagonal</code> and physical dot spacing via <code>Pixel Pitch (mm) = 25.4 / PPI</code>.</p>
<p>Optical sharpness connects directly to clinical <strong>Snellen 20/20 acuity</strong>, which defines the standard resolving limit of human foveal cones as <strong>1 arcminute</strong> (<code>1/60°</code>). Setting one pixel pitch equal to 1 arcminute of visual angle yields the exact <strong>Retina viewing distance</strong>: <code>d_inches = 1 / (2 × PPI × tan(0.5 / 60°)) ≈ 3437.75 / PPI</code> (or <code>8732 / PPI</code> in centimeters). Sit farther away than <code>d</code>, and individual square pixels blend smoothly below the 20/20 resolving threshold; sit closer, and jagged font edges and subpixel structure become visible.</p>

<h2>Popular Monitor &amp; Device PPI Benchmark Table</h2>
<div class="overflow-x-auto my-6">
  <table class="min-w-full text-left text-sm border border-slate-200 rounded-xl overflow-hidden">
    <thead class="bg-slate-900 text-white text-xs uppercase">
      <tr>
        <th class="px-4 py-3">Display Format</th>
        <th class="px-4 py-3">Resolution</th>
        <th class="px-4 py-3">Exact PPI</th>
        <th class="px-4 py-3">20/20 Retina Distance</th>
        <th class="px-4 py-3">Typical OS Scale</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-slate-200 bg-white text-slate-700">
      <tr>
        <td class="px-4 py-3 font-semibold">24" Full HD Desktop</td>
        <td class="px-4 py-3">1920 × 1080</td>
        <td class="px-4 py-3">91.79 PPI</td>
        <td class="px-4 py-3">37.5 in (95.1 cm)</td>
        <td class="px-4 py-3">100%</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">27" QHD / 34" Ultrawide</td>
        <td class="px-4 py-3">2560 × 1440 / 3440 × 1440</td>
        <td class="px-4 py-3">108.8 – 109.7 PPI</td>
        <td class="px-4 py-3">31.6 in (80.3 cm)</td>
        <td class="px-4 py-3">100%</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">32" 4K UHD Monitor</td>
        <td class="px-4 py-3">3840 × 2160</td>
        <td class="px-4 py-3">137.68 PPI</td>
        <td class="px-4 py-3">25.0 in (63.4 cm)</td>
        <td class="px-4 py-3">125% – 150%</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">27" 4K UHD Monitor</td>
        <td class="px-4 py-3">3840 × 2160</td>
        <td class="px-4 py-3">163.18 PPI</td>
        <td class="px-4 py-3">21.1 in (53.5 cm)</td>
        <td class="px-4 py-3">150%</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">27" 5K Studio / 14" Laptop</td>
        <td class="px-4 py-3">5120 × 2880 / 3024 × 1964</td>
        <td class="px-4 py-3">217.6 – 254.0 PPI</td>
        <td class="px-4 py-3">13.5 – 15.8 in (34–40 cm)</td>
        <td class="px-4 py-3">200% (2× HiDPI)</td>
      </tr>
      <tr>
        <td class="px-4 py-3 font-semibold">6.7" Flagship OLED Phone</td>
        <td class="px-4 py-3">2796 × 1290</td>
        <td class="px-4 py-3">460.0 PPI</td>
        <td class="px-4 py-3">7.5 in (19.0 cm)</td>
        <td class="px-4 py-3">300% (3×)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Choosing Between 27-Inch 1440p, 27-Inch 4K &amp; 32-Inch 4K</h2>
<p>Most desktop desks place your eyes <strong>60 to 75 cm (24 to 30 inches)</strong> from the monitor glass. At that depth, <strong>27-inch 1440p (109 PPI)</strong> gives crisp 100% native UI sizing and high gaming frame rates, though eagle-eyed readers still spot subtle stair-stepping on small serif fonts. Stepping up to <strong>32-inch 4K (138 PPI)</strong> aligns right with the 20/20 Retina threshold (~63 cm) while expanding physical workspace dramatically, whereas <strong>27-inch 4K (163 PPI)</strong> delivers noticeably tighter print-like typography—especially valuable on QD-OLED and WOLED panels where higher pixel density eliminates subpixel text fringing completely.</p>

<h2>Understanding Windows Fractional Scaling vs. macOS Integer 2× HiDPI</h2>
<p>High PPI displays require UI scaling so buttons and text do not shrink to microscopic size. Modern Windows 11 renders vector UI cleanly at fractional percentages (<code>125%</code>, <code>150%</code>, <code>175%</code>), making 27" and 32" 4K screens effortless out of the box. macOS scales cleanest at exact <code>2×</code> integer ratios (~218–226 PPI on 27" 5K or 32" 6K), though Apple Silicon GPUs also render downsampled "Looks like 1440p" on 27" 4K smoothly for everyday productivity.</p>

<h2>Calculation Scope &amp; Practical Limitations</h2>
<ul>
  <li><strong>Advertised vs. Exact Viewable Diagonal:</strong> Many "32-inch" monitors actually measure <code>31.5 inches</code> diagonally (making 4K 139.9 PPI instead of 137.7 PPI); enter the manufacturer exact viewable diagonal for sub-percent precision.</li>
  <li><strong>Individual Visual Acuity Variance:</strong> The 3438 / PPI Retina constant assumes 20/20 acuity (1 arcminute). Observers with 20/15 vision or high-contrast black-on-white vector diagonals can perceive sharper pixels well above 160–200 PPI.</li>
</ul>
`,
    toolHtml: `<section class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
  <div class="p-6 border-b border-slate-100">
    <h2 class="text-xl font-extrabold text-slate-900 tracking-tight">Screen Pixel Density &amp; Retina Distance Calculator</h2>
    <p class="text-sm text-slate-600 mt-1">Click a popular display preset or enter any custom resolution and diagonal size.</p>
    <div class="mt-4 flex flex-wrap gap-2" id="ppi-presets">
      <button type="button" data-w="1920" data-h="1080" data-d="24" class="ppi-preset px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800">24" 1080p</button>
      <button type="button" data-w="2560" data-h="1440" data-d="27" class="ppi-preset px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800">27" 1440p</button>
      <button type="button" data-w="3840" data-h="2160" data-d="27" class="ppi-preset px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-900 text-white">27" 4K</button>
      <button type="button" data-w="3840" data-h="2160" data-d="31.5" class="ppi-preset px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800">32" 4K</button>
      <button type="button" data-w="3440" data-h="1440" data-d="34" class="ppi-preset px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800">34" Ultrawide</button>
      <button type="button" data-w="5120" data-h="2880" data-d="27" class="ppi-preset px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800">27" 5K</button>
      <button type="button" data-w="3024" data-h="1964" data-d="14.2" class="ppi-preset px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800">14" Laptop</button>
    </div>
  </div>
  <div class="p-6">
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <label class="block">
        <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Width (px)</span>
        <input id="ppi-w" type="number" min="320" max="15360" value="3840" class="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-mono font-bold text-slate-900" />
      </label>
      <label class="block">
        <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Height (px)</span>
        <input id="ppi-h" type="number" min="240" max="8640" value="2160" class="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-mono font-bold text-slate-900" />
      </label>
      <label class="block">
        <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Diagonal (inches)</span>
        <input id="ppi-d" type="number" min="1" max="120" step="0.1" value="27" class="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-mono font-bold text-slate-900" />
      </label>
    </div>
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-4 rounded-xl bg-slate-900 text-white">
        <div class="text-xs uppercase tracking-wider text-slate-400">Pixel Density</div>
        <div id="ppi-out-ppi" class="text-3xl font-black mt-1">163.18</div>
        <div class="text-xs text-teal-300 font-semibold mt-0.5">PPI</div>
      </div>
      <div class="p-4 rounded-xl bg-teal-50 border border-teal-200">
        <div class="text-xs uppercase tracking-wider text-teal-800">20/20 Retina Distance</div>
        <div id="ppi-out-retina" class="text-2xl font-black text-slate-900 mt-1">21.1 in</div>
        <div id="ppi-out-retina-cm" class="text-xs text-teal-700 font-semibold mt-0.5">53.5 cm</div>
      </div>
      <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
        <div class="text-xs uppercase tracking-wider text-slate-500">Pixel Pitch</div>
        <div id="ppi-out-pitch" class="text-2xl font-black text-slate-900 mt-1">0.1557 mm</div>
        <div id="ppi-out-mp" class="text-xs text-slate-500 mt-0.5">8.29 Megapixels</div>
      </div>
      <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
        <div class="text-xs uppercase tracking-wider text-slate-500">Recommended Scale</div>
        <div id="ppi-out-scale" class="text-2xl font-black text-slate-900 mt-1">150%</div>
        <div id="ppi-out-dims" class="text-xs text-slate-500 mt-0.5">23.5" × 13.2"</div>
      </div>
    </div>
    <div class="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700" id="ppi-verdict">
      At typical 65 cm (25.6 in) desk seating, this display exceeds the 20/20 Retina resolving threshold for crisp typography.
    </div>
  </div>
</section>`,
    toolScript: `(function() {
  var wEl = document.getElementById('ppi-w');
  var hEl = document.getElementById('ppi-h');
  var dEl = document.getElementById('ppi-d');

  function update() {
    var w = Math.max(1, parseFloat(wEl.value) || 1920);
    var h = Math.max(1, parseFloat(hEl.value) || 1080);
    var d = Math.max(0.5, parseFloat(dEl.value) || 27);

    var ppi = Math.hypot(w, h) / d;
    var pitch = 25.4 / ppi;
    var mp = (w * h) / 1000000;
    var wIn = w / ppi;
    var hIn = h / ppi;
    var retIn = 3437.75 / ppi;
    var retCm = retIn * 2.54;

    var scale = 100;
    if (ppi >= 200) scale = 200;
    else if (ppi >= 175) scale = 175;
    else if (ppi >= 145) scale = 150;
    else if (ppi >= 120) scale = 125;

    document.getElementById('ppi-out-ppi').textContent = ppi.toFixed(2);
    document.getElementById('ppi-out-retina').textContent = retIn.toFixed(1) + ' in';
    document.getElementById('ppi-out-retina-cm').textContent = retCm.toFixed(1) + ' cm';
    document.getElementById('ppi-out-pitch').textContent = pitch.toFixed(4) + ' mm';
    document.getElementById('ppi-out-mp').textContent = mp.toFixed(2) + ' Megapixels';
    document.getElementById('ppi-out-scale').textContent = scale + '%';
    document.getElementById('ppi-out-dims').textContent = wIn.toFixed(1) + '" x ' + hIn.toFixed(1) + '"';

    var verdict = document.getElementById('ppi-verdict');
    if (retCm <= 60) {
      verdict.textContent = 'Retina-class sharpness at standard desk distance (60–75 cm): individual pixels drop below the 1-arcminute 20/20 acuity limit at ' + retCm.toFixed(1) + ' cm.';
    } else if (retCm <= 82) {
      verdict.textContent = 'Balanced desktop clarity: pixels blend cleanly past ' + retCm.toFixed(1) + ' cm (' + retIn.toFixed(1) + ' in). Comfortable native scaling with low GPU overhead.';
    } else {
      verdict.textContent = 'Standard-DPI screen: at close desk seating (<70 cm), individual pixels remain visible; sit past ' + retCm.toFixed(1) + ' cm (' + retIn.toFixed(1) + ' in) for seamless 20/20 blending.';
    }
  }

  document.querySelectorAll('.ppi-preset').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.ppi-preset').forEach(function(b) {
        b.className = 'ppi-preset px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800';
      });
      btn.className = 'ppi-preset px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-900 text-white';
      wEl.value = btn.getAttribute('data-w');
      hEl.value = btn.getAttribute('data-h');
      dEl.value = btn.getAttribute('data-d');
      update();
    });
  });

  [wEl, hEl, dEl].forEach(function(el) { el.addEventListener('input', update); });
  update();
})();`,
  },
];

function stripHtml(html) {
  return (html || '')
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
  const s = stripHtml(str);
  return s ? s.split(/\s+/).length : 0;
}

const toolsDir = path.resolve('src/content/tools');
for (const tool of NEW_TOOLS) {
  fs.writeFileSync(path.join(toolsDir, `${tool.id}.json`), JSON.stringify(tool, null, 2) + '\n', 'utf8');
}

// Add bidirectional internal links from top-performing Vision & Display sibling tools
const SIBLING_BACKLINKS = [
  { target: 'visual_acuity_snellen', add: { id: 'near_vision_jaeger_chart', name: 'Near Vision Reading & Jaeger Chart' } },
  { target: 'pupillary_distance_cam', add: { id: 'eye_dominance_test', name: 'Eye Dominance Test (Miles & Porta)' } },
  { target: 'monitor_refresh_tester', add: { id: 'ppi_viewing_distance_calc', name: 'Monitor PPI & Retina Distance Calc' } },
];
for (const { target, add } of SIBLING_BACKLINKS) {
  const tp = path.join(toolsDir, `${target}.json`);
  const tj = JSON.parse(fs.readFileSync(tp, 'utf8'));
  if (!tj.related.some((r) => r.id === add.id)) {
    tj.related.push(add);
    fs.writeFileSync(tp, JSON.stringify(tj, null, 2) + '\n', 'utf8');
  }
}

const CATEGORY_HUB_MAP = {
  'Vision / Optometry': '/category/vision-optometry',
  'Display / Screen': '/category/display-screen',
};

let hasFailure = false;
const report = [];
console.log('\n=== STEP 5 NEW TOOLS VALIDATION ===');
for (const tool of NEW_TOOLS) {
  const metaTitle = `${tool.name} | Toolkit Gen`;
  const qaWords = countWords(tool.quickAnswer);
  const howToWords = tool.howTo.reduce((a, s) => a + countWords(s.name) + countWords(s.text), 0);
  const faqWords = tool.faq.reduce((a, f) => a + countWords(f.q) + countWords(f.a), 0);
  const artWords = countWords(tool.articleHtml);
  const totalWords = qaWords + howToWords + faqWords + artWords;

  const badRel = tool.related.filter((r) => !fs.existsSync(path.join(toolsDir, `${r.id}.json`)));
  const issues = [];
  if (metaTitle.length > 60) issues.push(`title=${metaTitle.length}c`);
  if (tool.description.length > 155) issues.push(`desc=${tool.description.length}c`);
  if (qaWords < 40 || qaWords > 60) issues.push(`qa=${qaWords}w`);
  if (totalWords < 1200 || totalWords > 1800) issues.push(`words=${totalWords}`);
  if (badRel.length) issues.push(`badRel=${badRel.map((r) => r.id).join(',')}`);
  if (issues.length) hasFailure = true;

  console.log(
    `${issues.length ? 'FAIL' : 'PASS'} | ${tool.id.padEnd(28)} | title:${metaTitle.length}c | desc:${tool.description.length}c | qa:${qaWords}w | howTo:${tool.howTo.length} | faq:${tool.faq.length} | words:${totalWords}${issues.length ? ' | ' + issues.join('; ') : ''}`,
  );

  report.push({
    slug: tool.id,
    category: tool.category,
    meta_title: metaTitle,
    meta_description: tool.description,
    word_count: totalWords,
    answer_block: tool.quickAnswer,
    content_html: tool.articleHtml,
    faq_json: tool.faq,
    schema_json: {
      types: ['WebApplication', 'HowTo', 'FAQPage', 'BreadcrumbList'],
      url: `https://toolkitgen.com/tool/${tool.id}`,
      dateModified: tool.dateModified,
      howToSteps: tool.howTo.length,
      faqCount: tool.faq.length,
    },
    internal_links: {
      category_hub: CATEGORY_HUB_MAP[tool.category],
      siblings: tool.related.map((r) => `/tool/${r.id}`),
    },
    ad_slots: ['toolMidBanner', 'inArticle1', 'toolBottomBanner'],
    support_box_position: ['post-result', 'post-faq', 'footer'],
  });
}

fs.writeFileSync(path.resolve('docs/step5-new-tools.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');

const neonSql = `-- Parameterized Batched Neon Postgres Upsert for Step 5 (3 New High-RPM Vision & Display Sibling Tools)
-- Generated: 2026-12-11 | Zero SELECT * | Reversible via status/archive rollback
-- Slugs: ${NEW_TOOLS.map((t) => t.id).join(', ')}

INSERT INTO tools (
  slug, title, category, meta_title, meta_description,
  content, faq_json, schema_json, status, version, updated_at, optimized_at
)
SELECT
  u.slug, u.title, u.category, u.meta_title, u.meta_description,
  u.content, u.faq_json::jsonb, u.schema_json::jsonb, 'published', 2, NOW(), NOW()
FROM UNNEST(
  $1::text[], -- slug
  $2::text[], -- title
  $3::text[], -- category
  $4::text[], -- meta_title
  $5::text[], -- meta_description
  $6::text[], -- content
  $7::text[], -- faq_json
  $8::text[]  -- schema_json
) AS u(slug, title, category, meta_title, meta_description, content, faq_json, schema_json)
ON CONFLICT (slug) DO UPDATE SET
  content_prev     = tools.content,
  version          = COALESCE(tools.version, 1) + 1,
  title            = EXCLUDED.title,
  category         = EXCLUDED.category,
  meta_title       = EXCLUDED.meta_title,
  meta_description = EXCLUDED.meta_description,
  content          = EXCLUDED.content,
  faq_json         = EXCLUDED.faq_json,
  schema_json      = EXCLUDED.schema_json,
  status           = 'published',
  updated_at       = NOW(),
  optimized_at     = NOW();

-- Reversible rollback (marks Step 5 tools as draft/noindex without hard-deleting rows):
-- UPDATE tools SET status = 'draft', updated_at = NOW()
-- WHERE slug = ANY($1::text[]);
`;

fs.writeFileSync(path.resolve('docs/neon-step5-new-tools-2026-12-11.sql'), neonSql, 'utf8');
console.log('\nWrote docs/step5-new-tools.json and docs/neon-step5-new-tools-2026-12-11.sql');
if (hasFailure) process.exit(1);
